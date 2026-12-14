import { access, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AcoustIdRecognitionProvider,
  FpcalcError,
  FpcalcFingerprinter,
} from '../src/acoustid-recognition-provider.js';

const clip = {
  mimeType: 'audio/webm;codecs=opus' as const,
  durationMs: 30_000,
  byteLength: 3,
  dataBase64: 'YWJj',
};

const temporaryRoots: string[] = [];

const makeTemporaryRoot = async (): Promise<string> => {
  const root = await mkdtemp(join(tmpdir(), 'music-portraits-test-'));
  temporaryRoots.push(root);
  return root;
};

afterEach(async () => {
  vi.useRealTimers();
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe('fpcalc fingerprinter', () => {
  it('runs official fpcalc JSON output and parses duration/fingerprint', async () => {
    const runner = vi.fn().mockResolvedValue({
      stdout: '{"duration": 29.86, "fingerprint": "AQADtMmm..."}\n',
      stderr: '',
    });
    const fingerprinter = new FpcalcFingerprinter('C:\\Tools\\fpcalc.exe', runner, 4_000);

    await expect(fingerprinter.fingerprint('C:\\Temp\\capture.webm')).resolves.toEqual({
      duration: 29.86,
      fingerprint: 'AQADtMmm...',
    });
    expect(runner).toHaveBeenCalledWith(
      'C:\\Tools\\fpcalc.exe',
      ['-json', 'C:\\Temp\\capture.webm'],
      expect.objectContaining({ timeout: 4_000, windowsHide: true }),
    );
  });

  it.each([
    ['process failure', Object.assign(new Error('Command failed'), { stderr: 'decode failed' }), 'failed'],
    ['missing executable', Object.assign(new Error('spawn ENOENT'), { code: 'ENOENT' }), 'unavailable'],
    ['timeout', Object.assign(new Error('Command timed out'), { killed: true }), 'timeout'],
  ])('maps %s deterministically', async (_label, failure, code) => {
    const fingerprinter = new FpcalcFingerprinter('fpcalc', vi.fn().mockRejectedValue(failure), 100);
    await expect(fingerprinter.fingerprint('capture.webm')).rejects.toMatchObject({
      name: 'FpcalcError',
      code,
    });
  });

  it('rejects malformed JSON output deterministically', async () => {
    const fingerprinter = new FpcalcFingerprinter('fpcalc', vi.fn().mockResolvedValue({
      stdout: '{"duration":"unknown"}', stderr: '',
    }));
    await expect(fingerprinter.fingerprint('capture.webm')).rejects.toEqual(
      expect.objectContaining({ name: 'FpcalcError', code: 'malformed_output' }),
    );
  });
});

describe('AcoustID recognition provider', () => {
  it('writes a temporary WebM, sends only its fingerprint, and maps the best trustworthy recording', async () => {
    const tempRoot = await makeTemporaryRoot();
    let capturedPath = '';
    const fingerprinter = {
      fingerprint: vi.fn(async (filePath: string) => {
        capturedPath = filePath;
        await expect(access(filePath)).resolves.toBeUndefined();
        return { duration: 29.86, fingerprint: 'fingerprint-value' };
      }),
    };
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: 'ok',
      results: [
        { score: 0.79, id: 'weak', recordings: [{ title: 'Weak', artists: [{ name: 'Weak Artist' }] }] },
        {
          score: 0.97,
          id: 'acoustid-track-id',
          recordings: [{
            id: 'recording-id',
            title: 'Teardrop',
            artists: [{ id: 'artist-id', name: 'Massive Attack' }],
            releasegroups: [{ id: 'release-group-id', title: 'Mezzanine' }],
          }],
        },
      ],
    }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const provider = new AcoustIdRecognitionProvider('client-key', 'fpcalc', {
      fetchImpl,
      fingerprinter,
      tempRoot,
    });

    await expect(provider.recognize(clip)).resolves.toEqual({
      status: 'match',
      match: {
        provider: 'acoustid',
        artist: 'Massive Attack',
        title: 'Teardrop',
        album: 'Mezzanine',
        acoustid: { id: 'acoustid-track-id', score: 0.97 },
        musicbrainz: {
          recordingId: 'recording-id',
          artistIds: ['artist-id'],
          releaseGroupId: 'release-group-id',
        },
      },
    });
    const [endpoint, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(endpoint).toBe('https://api.acoustid.org/v2/lookup');
    expect(init.method).toBe('POST');
    const body = init.body as URLSearchParams;
    expect(Object.fromEntries(body)).toMatchObject({
      client: 'client-key',
      duration: '30',
      fingerprint: 'fingerprint-value',
      meta: 'recordings recordingids releasegroups releasegroupids',
    });
    expect(body.toString()).not.toContain(clip.dataBase64);
    await expect(access(capturedPath)).rejects.toThrow();
  });

  it('returns no match for empty or low-confidence results', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: 'ok',
      results: [{ score: 0.79, recordings: [{ title: 'Weak', artists: [{ name: 'Artist' }] }] }],
    }), { status: 200 }));
    const provider = new AcoustIdRecognitionProvider('client-key', 'fpcalc', {
      fetchImpl,
      fingerprinter: { fingerprint: vi.fn().mockResolvedValue({ duration: 30, fingerprint: 'fp' }) },
      tempRoot: await makeTemporaryRoot(),
    });

    await expect(provider.recognize(clip)).resolves.toEqual({ status: 'no_match' });
  });

  it('maps HTTP failures without leaking the client key', async () => {
    const provider = new AcoustIdRecognitionProvider('secret-client-key', 'fpcalc', {
      fetchImpl: vi.fn().mockResolvedValue(new Response('busy', { status: 503 })),
      fingerprinter: { fingerprint: vi.fn().mockResolvedValue({ duration: 30, fingerprint: 'fp' }) },
      tempRoot: await makeTemporaryRoot(),
    });

    const result = await provider.recognize(clip);
    expect(result).toEqual({
      status: 'error', code: 'provider_error', message: 'AcoustID respondio HTTP 503.',
    });
    expect(JSON.stringify(result)).not.toContain('secret-client-key');
  });

  it('aborts a slow AcoustID lookup with a deterministic timeout', async () => {
    const fetchImpl = vi.fn((_url: string | URL | Request, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      }));
    const provider = new AcoustIdRecognitionProvider('client-key', 'fpcalc', {
      fetchImpl,
      fingerprinter: { fingerprint: vi.fn().mockResolvedValue({ duration: 30, fingerprint: 'fp' }) },
      tempRoot: await makeTemporaryRoot(),
      lookupTimeoutMs: 10,
    });

    await expect(provider.recognize(clip)).resolves.toEqual({
      status: 'error', code: 'timeout', message: 'AcoustID excedio el tiempo de espera.',
    });
  });

  it.each([
    ['failure', new FpcalcError('failed', 'fpcalc failed'), 'provider_error'],
    ['timeout', new FpcalcError('timeout', 'fpcalc timed out'), 'timeout'],
  ])('always deletes temporary files after fpcalc %s', async (_label, failure, expectedCode) => {
    const tempRoot = await makeTemporaryRoot();
    let capturedPath = '';
    const provider = new AcoustIdRecognitionProvider('client-key', 'fpcalc', {
      fetchImpl: vi.fn(),
      fingerprinter: {
        fingerprint: vi.fn(async (filePath: string) => {
          capturedPath = filePath;
          throw failure;
        }),
      },
      tempRoot,
    });

    await expect(provider.recognize(clip)).resolves.toMatchObject({ status: 'error', code: expectedCode });
    await expect(access(capturedPath)).rejects.toThrow();
  });
});
