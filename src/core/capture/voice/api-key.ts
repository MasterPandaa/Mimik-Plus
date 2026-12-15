import { resolveAiKey } from '@/core/capture/ai/keys';
import type { VoiceProvider } from './transcribe';

export const VOICE_KEY_SETTINGS = [
  'voiceProvider',
  'voiceApiKey',
  'voiceBaseUrl',
  'aiProvider',
  'aiApiKey',
  'aiApiKeys',
] as const;

export interface VoiceKeySettings {
  voiceProvider?: unknown;
  voiceApiKey?: unknown;
  voiceBaseUrl?: unknown;
  aiProvider?: unknown;
  aiApiKey?: unknown;
  aiApiKeys?: unknown;
}

export type VoiceApiKeySource = 'voice' | 'ai' | 'none';

export interface ResolvedVoiceApiKey {
  provider: VoiceProvider;
  apiKey: string;
  source: VoiceApiKeySource;
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function normalizeVoiceProvider(value: unknown): VoiceProvider {
  return value === 'groq' || value === 'custom' ? value : 'openai';
}

export function resolveVoiceApiKey(settings: VoiceKeySettings): ResolvedVoiceApiKey {
  const provider = normalizeVoiceProvider(settings.voiceProvider);
  const own = trimmed(settings.voiceApiKey);
  if (own) return { provider, apiKey: own, source: 'voice' };

  const resolved = resolveAiKey(settings);
  const shared = resolved.apiKey;
  const aiProvider = resolved.provider;
  if (provider !== 'openai' || aiProvider !== 'openai' || !shared) {
    return { provider, apiKey: '', source: 'none' };
  }

  return { provider, apiKey: shared, source: 'ai' };
}

/**
 * True when narration can run: a key is available, or a custom server is set up (those often need no key).
 */
export function hasVoiceApiKey(settings: VoiceKeySettings): boolean {
  const resolved = resolveVoiceApiKey(settings);
  if (resolved.apiKey.length > 0) return true;
  return resolved.provider === 'custom' && trimmed(settings.voiceBaseUrl).length > 0;
}
