import { describe, expect, it } from 'vitest';
import { diagnosticSummary } from '../src/diagnostics/diagnostic-summary.js';

describe('diagnosticSummary', () => {
  it('explains when the native host is missing', () => {
    expect(diagnosticSummary({ status: 'error', error: 'Specified native messaging host not found.' }))
      .toContain('Native Messaging');
  });

  it('reports a healthy Discord publisher', () => {
    expect(diagnosticSummary({ status: 'connected', publisherMode: 'discord' }))
      .toBe('Discord conectado y listo para publicar.');
  });
});
