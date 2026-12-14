import { describe, expect, it } from 'vitest';
import {
  parseDiscordConfig,
  parseHostConfig,
  resolveRecognitionConfig,
} from '../src/config.js';

describe('parseDiscordConfig', () => {
  it('accepts a UTF-8 BOM written by Windows PowerShell', () => {
    expect(parseDiscordConfig('\uFEFF{"clientId":"371462324902690826"}')).toEqual({
      clientId: '371462324902690826',
    });
  });

  it('accepts optional AudD recognition config without requiring or returning secrets in errors', () => {
    expect(parseHostConfig(JSON.stringify({
      clientId: '371462324902690826',
      recognition: { provider: 'audd', apiToken: 'secret-token' },
    }))).toEqual({
      clientId: '371462324902690826',
      recognition: { provider: 'audd', apiToken: 'secret-token' },
    });
    expect(() => parseHostConfig('{"clientId":"371462324902690826","recognition":{"provider":"audd"}}'))
      .toThrow('apiToken');
  });

  it('accepts AcoustID with an explicitly configured AudD fallback', () => {
    expect(parseHostConfig(JSON.stringify({
      clientId: '371462324902690826',
      recognition: {
        provider: 'acoustid',
        clientKey: 'registered-app-key',
        fpcalcPath: 'C:\\Tools\\fpcalc.exe',
        fallback: { provider: 'audd', apiToken: 'paid-token' },
      },
    }))).toMatchObject({
      recognition: {
        provider: 'acoustid',
        clientKey: 'registered-app-key',
        fpcalcPath: 'C:\\Tools\\fpcalc.exe',
        fallback: { provider: 'audd', apiToken: 'paid-token' },
      },
    });
  });

  it('prefers environment AcoustID and never enables paid fallback implicitly', () => {
    const hostConfig = parseHostConfig(JSON.stringify({
      clientId: '371462324902690826',
      recognition: { provider: 'audd', apiToken: 'config-paid-token' },
    }));
    const environment = {
      MUSIC_PORTRAITS_ACOUSTID_CLIENT_KEY: 'environment-client-key',
      MUSIC_PORTRAITS_FPCALC_PATH: 'C:\\Tools\\fpcalc.exe',
      MUSIC_PORTRAITS_AUDD_API_TOKEN: 'environment-paid-token',
    };

    expect(resolveRecognitionConfig(hostConfig, environment)).toEqual({
      provider: 'acoustid',
      clientKey: 'environment-client-key',
      fpcalcPath: 'C:\\Tools\\fpcalc.exe',
    });
    expect(resolveRecognitionConfig(hostConfig, {
      ...environment,
      MUSIC_PORTRAITS_RECOGNITION_FALLBACK: 'audd',
    })).toEqual({
      provider: 'acoustid',
      clientKey: 'environment-client-key',
      fpcalcPath: 'C:\\Tools\\fpcalc.exe',
      fallback: { provider: 'audd', apiToken: 'environment-paid-token' },
    });
  });

  it('uses AudD only when it is the explicitly configured provider', () => {
    expect(resolveRecognitionConfig(undefined, {
      MUSIC_PORTRAITS_AUDD_API_TOKEN: 'paid-token',
    })).toEqual({ provider: 'audd', apiToken: 'paid-token' });
  });
});
