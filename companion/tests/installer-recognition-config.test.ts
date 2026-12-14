import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..', '..');

describe('native host recognition setup contract', () => {
  it('supports AcoustID/fpcalc without embedding or downloading a shared binary/key', async () => {
    const [installer, example, readme] = await Promise.all([
      readFile(resolve(root, 'companion/scripts/install-native-host.ps1'), 'utf8'),
      readFile(resolve(root, 'companion/config.json.example'), 'utf8'),
      readFile(resolve(root, 'README.md'), 'utf8'),
    ]);

    expect(installer).toContain('[string]$AcoustIdClientKey');
    expect(installer).toContain('[string]$FpcalcPath');
    expect(installer).toContain('[switch]$EnableAuddFallback');
    expect(installer).not.toMatch(/Invoke-WebRequest|Start-BitsTransfer|curl\.exe/i);
    expect(example).toContain('"provider": "acoustid"');
    expect(example).toContain('"fpcalcPath"');
    expect(readme).toContain('MUSIC_PORTRAITS_ACOUSTID_CLIENT_KEY');
    expect(readme).toContain('MUSIC_PORTRAITS_FPCALC_PATH');
    expect(readme).toContain('uso no comercial');
  });
});
