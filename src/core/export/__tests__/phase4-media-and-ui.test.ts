// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FloatingRecordingCard } from '@/core/capture/floating-card';
import { buildTtsRequest, hasTtsConfig, normalizeTtsProvider } from '@/core/export/tts';
import { db } from '@/core/guides/db';
import { appendGuideTranscript, clearGuideTranscript, createGuide, getGuide } from '@/core/guides/service';

describe('Phase 4 — TTS request builder & config', () => {
  it('builds OpenAI, ElevenLabs, and custom OpenAI-compatible TTS requests', () => {
    const openai = buildTtsRequest('Click Submit', {
      provider: 'openai',
      apiKey: 'sk-test',
      voice: 'nova',
      model: 'tts-1',
      baseUrl: '',
    });
    expect(openai.url).toBe('https://api.openai.com/v1/audio/speech');
    expect(openai.headers.Authorization).toBe('Bearer sk-test');
    expect(JSON.parse(openai.body)).toMatchObject({ model: 'tts-1', voice: 'nova', input: 'Click Submit' });

    const eleven = buildTtsRequest('Open settings', {
      provider: 'elevenlabs',
      apiKey: 'el-key',
      voice: '21m00Tcm4TlvDq8ikWAM',
      model: 'eleven_multilingual_v2',
      baseUrl: '',
    });
    expect(eleven.url).toBe('https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM');
    expect(eleven.headers['xi-api-key']).toBe('el-key');

    const custom = buildTtsRequest('Save changes', {
      provider: 'custom',
      apiKey: '',
      voice: 'kokoro',
      model: 'kokoro-v1',
      baseUrl: 'http://localhost:8880/v1/',
    });
    expect(custom.url).toBe('http://localhost:8880/v1/audio/speech');
    expect(custom.headers.Authorization).toBeUndefined();
  });

  it('validates TTS config and provider normalization', () => {
    expect(normalizeTtsProvider('unknown')).toBe('openai');
    expect(normalizeTtsProvider('elevenlabs')).toBe('elevenlabs');
    expect(hasTtsConfig({ provider: 'openai', apiKey: '' })).toBe(false);
    expect(hasTtsConfig({ provider: 'openai', apiKey: 'sk-1' })).toBe(true);
    expect(hasTtsConfig({ provider: 'custom', baseUrl: 'http://localhost:8880/v1', apiKey: '' })).toBe(true);
  });
});

describe('Phase 4 — Floating Recording Card', () => {
  afterEach(() => {
    document.getElementById('mimik-floating-recording-card')?.remove();
  });

  it('mounts with data-mimik-ignore and unmounts cleanly', () => {
    const card = new FloatingRecordingCard();
    expect(card.isMounted).toBe(false);

    card.mount();
    expect(card.isMounted).toBe(true);
    const host = document.getElementById('mimik-floating-recording-card');
    expect(host).not.toBeNull();
    expect(host?.getAttribute('data-mimik-ignore')).toBe('true');

    card.unmount();
    expect(card.isMounted).toBe(false);
    expect(document.getElementById('mimik-floating-recording-card')).toBeNull();
  });
});

describe('Phase 4 — Local Voice Transcript Recovery', () => {
  beforeEach(async () => {
    await db.guides.clear();
    await db.steps.clear();
  });

  it('appends and clears local voice transcripts independently of the guide', async () => {
    await createGuide('g-voice');
    await appendGuideTranscript('g-voice', [{ stepId: 's1', text: 'Open billing settings', timestamp: 100 }]);
    await appendGuideTranscript('g-voice', [{ stepId: 's2', text: 'Click invoices', timestamp: 200 }]);

    const loaded = await getGuide('g-voice');
    expect(loaded?.guide.voiceTranscript).toHaveLength(2);
    expect(loaded?.guide.voiceTranscript?.[1].text).toBe('Click invoices');

    await clearGuideTranscript('g-voice');
    const cleared = await getGuide('g-voice');
    expect(cleared?.guide.voiceTranscript).toBeUndefined();
  });
});
