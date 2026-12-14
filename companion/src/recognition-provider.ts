import type {
  AudioRecognitionClip,
  RecognitionMatch,
} from '@music-portraits/contracts';

export type RecognitionProviderResult =
  | { status: 'match'; match: RecognitionMatch }
  | { status: 'no_match' }
  | {
    status: 'error';
    code: 'provider_unavailable' | 'provider_not_configured' | 'provider_error' | 'invalid_request' | 'timeout';
    message: string;
  };

export interface RecognitionProvider {
  recognize(clip: AudioRecognitionClip): Promise<RecognitionProviderResult>;
}

export class FallbackRecognitionProvider implements RecognitionProvider {
  constructor(
    private readonly primary: RecognitionProvider,
    private readonly fallback: RecognitionProvider,
  ) {}

  async recognize(clip: AudioRecognitionClip): Promise<RecognitionProviderResult> {
    const primaryResult = await this.primary.recognize(clip);
    if (primaryResult.status === 'match') return primaryResult;
    if (primaryResult.status === 'error' && primaryResult.code === 'invalid_request') return primaryResult;
    return this.fallback.recognize(clip);
  }
}

export class UnavailableRecognitionProvider implements RecognitionProvider {
  constructor(
    private readonly message = 'Configura AcoustID/fpcalc o AudD en config.json del companion.',
  ) {}

  async recognize(): Promise<RecognitionProviderResult> {
    return {
      status: 'error',
      code: 'provider_not_configured',
      message: this.message,
    };
  }
}
