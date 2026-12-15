import type { Step } from '@/core/guides/types';
import { localStorage } from '@/lib/browser-api';
import { logger } from '@/lib/logger';

export type TtsProvider = 'openai' | 'elevenlabs' | 'custom';

export const TTS_PROVIDERS: readonly TtsProvider[] = ['openai', 'elevenlabs', 'custom'];

export const OPENAI_TTS_MODELS = ['tts-1', 'tts-1-hd', 'gpt-4o-mini-tts'] as const;
export const OPENAI_TTS_VOICES = ['alloy', 'ash', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer'] as const;

export const ELEVENLABS_TTS_MODELS = ['eleven_multilingual_v2', 'eleven_turbo_v2_5', 'eleven_flash_v2_5'] as const;
export const ELEVENLABS_DEFAULT_VOICES = [
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel' },
  { id: 'AZnzlk1XvdvUeBnXmlld', label: 'Domi' },
  { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Bella' },
  { id: 'ErXwobaYiN019PkySvjV', label: 'Antoni' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', label: 'Josh' },
] as const;

export interface TtsSettings {
  provider: TtsProvider;
  apiKey: string;
  voice: string;
  model: string;
  baseUrl: string;
}

export const TTS_SETTINGS_KEYS = ['ttsProvider', 'ttsApiKey', 'ttsVoice', 'ttsModel', 'ttsBaseUrl'] as const;

export function normalizeTtsProvider(value: unknown): TtsProvider {
  return value === 'elevenlabs' || value === 'custom' ? value : 'openai';
}

export function defaultTtsModel(provider: TtsProvider): string {
  if (provider === 'elevenlabs') return 'eleven_multilingual_v2';
  return 'tts-1';
}

export function defaultTtsVoice(provider: TtsProvider): string {
  if (provider === 'elevenlabs') return ELEVENLABS_DEFAULT_VOICES[0].id;
  return 'alloy';
}

export function hasTtsConfig(settings: Partial<TtsSettings>): boolean {
  const provider = normalizeTtsProvider(settings.provider);
  if (provider === 'custom') {
    return Boolean(settings.baseUrl?.trim());
  }
  return Boolean(settings.apiKey?.trim());
}

export async function loadTtsSettings(): Promise<TtsSettings> {
  const stored = await localStorage.get([...TTS_SETTINGS_KEYS, 'aiProvider', 'aiApiKey']);
  const provider = normalizeTtsProvider(stored.ttsProvider);
  const directKey = typeof stored.ttsApiKey === 'string' ? stored.ttsApiKey.trim() : '';
  const fallbackOpenAi =
    !directKey && provider === 'openai' && stored.aiProvider === 'openai' && typeof stored.aiApiKey === 'string'
      ? stored.aiApiKey.trim()
      : '';
  return {
    provider,
    apiKey: directKey || fallbackOpenAi,
    voice: (typeof stored.ttsVoice === 'string' && stored.ttsVoice.trim()) || defaultTtsVoice(provider),
    model: (typeof stored.ttsModel === 'string' && stored.ttsModel.trim()) || defaultTtsModel(provider),
    baseUrl: typeof stored.ttsBaseUrl === 'string' ? stored.ttsBaseUrl.trim() : '',
  };
}

export function buildTtsRequest(
  text: string,
  settings: TtsSettings,
): { url: string; headers: Record<string, string>; body: string } {
  const cleanText = text.trim();
  const provider = normalizeTtsProvider(settings.provider);
  const voice = settings.voice.trim() || defaultTtsVoice(provider);
  const model = settings.model.trim() || defaultTtsModel(provider);

  if (provider === 'elevenlabs') {
    return {
      url: `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}`,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
        'xi-api-key': settings.apiKey.trim(),
      },
      body: JSON.stringify({
        text: cleanText,
        model_id: model,
      }),
    };
  }

  const base =
    provider === 'custom' && settings.baseUrl.trim()
      ? settings.baseUrl.trim().replace(/\/+$/, '')
      : 'https://api.openai.com/v1';
  const url = base.endsWith('/audio/speech') ? base : `${base}/audio/speech`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (settings.apiKey.trim()) headers.Authorization = `Bearer ${settings.apiKey.trim()}`;

  return {
    url,
    headers,
    body: JSON.stringify({
      model,
      voice,
      input: cleanText,
      response_format: 'mp3',
    }),
  };
}

export async function synthesizeSpeech(
  text: string,
  settings: TtsSettings,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const req = buildTtsRequest(text, settings);
  const res = await fetch(req.url, {
    method: 'POST',
    headers: req.headers,
    body: req.body,
    signal,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`TTS request failed (${res.status})${detail ? `: ${detail.slice(0, 120)}` : ''}`);
  }
  return res.arrayBuffer();
}

export async function testTtsVoice(
  settings: TtsSettings,
  sampleText = 'Hello from Mimik-Plus. Your video voice-over is ready.',
): Promise<void> {
  const bytes = await synthesizeSpeech(sampleText, settings);
  const blob = new Blob([bytes], { type: 'audio/mpeg' });
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.addEventListener('ended', () => URL.revokeObjectURL(url), { once: true });
  audio.addEventListener('error', () => URL.revokeObjectURL(url), { once: true });
  await audio.play();
}

const VOICEOVER_SAMPLE_RATE = 48000;

export async function buildVideoVoiceoverTrack(
  steps: Step[],
  chapters: Array<{ stepId: string; start: number; end: number }>,
  totalDurationSec: number,
  settings: TtsSettings,
  signal?: AbortSignal,
): Promise<AudioBuffer | null> {
  if (!hasTtsConfig(settings) || chapters.length === 0 || totalDurationSec <= 0) return null;
  if (typeof OfflineAudioContext === 'undefined' || typeof AudioContext === 'undefined') return null;

  const stepMap = new Map(steps.map((s) => [s.id, s]));
  const decodeCtx = new AudioContext();
  const clips: Array<{ start: number; buffer: AudioBuffer }> = [];

  try {
    for (const chapter of chapters) {
      if (signal?.aborted) throw new DOMException('TTS synthesis aborted', 'AbortError');
      const step = stepMap.get(chapter.stepId);
      const text = step?.description?.trim();
      if (!text) continue;
      try {
        const bytes = await synthesizeSpeech(text, settings, signal);
        const decoded = await decodeCtx.decodeAudioData(bytes.slice(0));
        clips.push({ start: chapter.start, buffer: decoded });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') throw err;
        logger.warn('TTS clip failed for step, continuing without clip', chapter.stepId, err);
      }
    }
  } finally {
    await decodeCtx.close().catch(() => undefined);
  }

  if (clips.length === 0) return null;

  const maxEnd = Math.max(totalDurationSec, ...clips.map((c) => c.start + c.buffer.duration + 0.1));
  const frameCount = Math.max(1, Math.ceil(maxEnd * VOICEOVER_SAMPLE_RATE));
  const offline = new OfflineAudioContext(2, frameCount, VOICEOVER_SAMPLE_RATE);

  for (const clip of clips) {
    const src = offline.createBufferSource();
    src.buffer = clip.buffer;
    src.connect(offline.destination);
    src.start(Math.max(0, clip.start));
  }

  return offline.startRendering();
}
