import { normalizeBaseUrl } from '@/core/capture/ai/models';
import type { TranscriptionResponse } from './types';

export type VoiceProvider = 'openai' | 'groq' | 'custom';

export interface TranscribeConfig {
  provider: VoiceProvider;
  apiKey: string;
  language?: string;
  /** Overrides the provider's default model. Required in spirit for `custom`, which falls back to `whisper-1`. */
  model?: string;
  /** Only used by the `custom` provider: the root of an OpenAI-compatible server (e.g. `http://localhost:8000/v1`). */
  baseUrl?: string;
}

/**
 * Only models that return `verbose_json` with word timestamps are listed: the narration pipeline cannot
 * align speech to steps without them (the gpt-4o-*-transcribe models only support plain json).
 */
export const VOICE_PROVIDERS = {
  openai: { label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', defaultModel: 'whisper-1', models: ['whisper-1'] },
  groq: {
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'whisper-large-v3',
    models: ['whisper-large-v3', 'whisper-large-v3-turbo'],
  },
} as const;

export const CUSTOM_VOICE_DEFAULT_MODEL = 'whisper-1';

const TRANSCRIPTIONS_PATH = '/audio/transcriptions';
const ERROR_BODY_LIMIT = 200;

export function resolveTranscriptionEndpoint(config: Pick<TranscribeConfig, 'provider' | 'model' | 'baseUrl'>): {
  url: string;
  model: string;
} {
  const model = config.model?.trim();

  if (config.provider === 'custom') {
    const base = normalizeBaseUrl(config.baseUrl ?? '');
    if (!base) throw new Error('Custom transcription server needs a base URL');
    return {
      url: base.endsWith(TRANSCRIPTIONS_PATH) ? base : `${base}${TRANSCRIPTIONS_PATH}`,
      model: model || CUSTOM_VOICE_DEFAULT_MODEL,
    };
  }

  const known = VOICE_PROVIDERS[config.provider] ?? VOICE_PROVIDERS.openai;
  return { url: `${known.baseUrl}${TRANSCRIPTIONS_PATH}`, model: model || known.defaultModel };
}

export function createTranscriber(config: TranscribeConfig): (wav: Blob) => Promise<TranscriptionResponse> {
  return async (wav: Blob): Promise<TranscriptionResponse> => {
    const { url, model } = resolveTranscriptionEndpoint(config);

    const form = new FormData();
    form.append('file', wav, 'audio.wav');
    form.append('model', model);
    form.append('response_format', 'verbose_json');
    form.append('timestamp_granularities[]', 'word');
    form.append('timestamp_granularities[]', 'segment');
    form.append('temperature', '0');
    if (config.language) form.append('language', config.language);

    const response = await fetch(url, {
      method: 'POST',
      // A self-hosted server may not need a key at all, so no empty `Bearer ` header.
      headers: config.apiKey.trim() ? { Authorization: `Bearer ${config.apiKey}` } : {},
      body: form,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Transcription failed with ${response.status}: ${body.slice(0, ERROR_BODY_LIMIT)}`);
    }

    const result = (await response.json()) as TranscriptionResponse;
    if (!Array.isArray(result.segments)) {
      throw new Error('Transcription response has no segments; verbose_json is required');
    }

    return result;
  };
}
