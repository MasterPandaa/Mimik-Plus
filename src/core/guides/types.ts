import type { CustomProviderMap } from '@/core/capture/ai/custom-providers';
import type { AIApiKeys } from '@/core/capture/ai/keys';
import type { AIProviderSelection } from '@/core/capture/ai/models';
import type { VoiceProvider } from '@/core/capture/voice/transcribe';
import type { BrandLogo } from '@/core/export/branding';
import type { ExportOptions } from '@/core/export/options';
import type { GuideMeSession } from '@/core/guideme/session';
import type { ScreenshotEdits } from '@/core/screenshot/types';

export interface VoiceTranscriptEntry {
  stepId?: string;
  text: string;
  timestamp: number;
}

export interface Guide {
  id: string;
  title: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  stepIds: string[];
  starred: boolean;
  deletedAt: number | null;
  staging?: boolean;
  voiceTranscript?: VoiceTranscriptEntry[];
}

export type DescriptionSource = 'narration' | 'ai' | 'heuristic' | 'manual';

export type BlockType = 'heading' | 'callout';

export type CalloutVariant = 'info' | 'warning' | 'error' | 'success' | 'custom';

export interface Step {
  id: string;
  guideId: string;
  index: number;
  description: string;
  action: string;
  url: string;
  timestamp: number;
  screenshotId?: string;
  elementMeta?: ElementMeta;
  inputValue?: string;
  descriptionSource?: DescriptionSource;
  aiPending?: boolean;
  domContext?: string;
  blockType?: BlockType;
  calloutVariant?: CalloutVariant;
  calloutColor?: string;
}

export interface ScreenshotBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Screenshot {
  id: string;
  stepId: string;
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  bounds?: ScreenshotBounds;
  pixelRatio?: number;
  clickPoint?: { x: number; y: number };
  edits?: ScreenshotEdits;
}

export interface Settings {
  aiApiKey: string;
  aiApiKeys: AIApiKeys;
  aiProvider: AIProviderSelection;
  aiModel: string;
  aiBaseUrl: string;
  aiCustomProviders: CustomProviderMap;
  aiLanguage: string;
  aiStepDescriptions?: boolean;
  aiGuideMeta?: boolean;
  aiCustomPrompt?: string;
  uiLanguage?: string;
  uiTheme?: 'system' | 'light' | 'dark';
  recordingUiMode?: 'sidepanel' | 'floating';
  captureKeyboardShortcuts?: boolean;
  captureTypedText?: boolean;
  ttsProvider?: 'openai' | 'elevenlabs' | 'custom';
  ttsApiKey?: string;
  ttsVoice?: string;
  ttsModel?: string;
  ttsBaseUrl?: string;
  voiceEnabled: boolean;
  voiceProvider: VoiceProvider;
  voiceApiKey: string;
  voiceModel: string;
  voiceBaseUrl: string;
  voiceMicrophoneId: string;
  voiceLanguage: string;
  blurPresets: Record<string, boolean>;
  targetColor: string;
  brandLogo: BrandLogo | null;
  brandFooter: string;
  brandAttribution: boolean;
  exportOptions: ExportOptions;
  guideMeSession: GuideMeSession | null;
  guideMeStep: Step | null;
  guideMeBlocked: number | null;
  guideMeManual: boolean;
  mimikBlurMode: boolean;
  onboardingCompleted: boolean;
}

export type SettingsKey = keyof Settings;

export interface ElementMeta {
  tag: string;
  cssSelector: string;
  textContent: string | null;
  ariaLabel: string | null;
  placeholder: string | null;
  altText: string | null;
  name: string | null;
  role: string | null;
  href: string | null;
  inputType: string | null;
  dataTestId: string | null;
  rect: { x: number; y: number; width: number; height: number };
  devicePixelRatio: number;
  clickPoint?: { x: number; y: number };
}

export interface Snapshot {
  id: string;
  guideId: string;
  createdAt: number;
  contentHash: string;
  name?: string;
  title: string;
  stepIds: string[];
  steps: Step[];
  screenshots: Omit<Screenshot, 'blob'>[];
}
