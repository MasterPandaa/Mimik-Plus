import { useState } from 'react';
import { i18n } from '#imports';
import { CUSTOM_MODEL_VALUE } from '@/core/capture/ai/models';
import { CUSTOM_VOICE_DEFAULT_MODEL, VOICE_PROVIDERS, type VoiceProvider } from '@/core/capture/voice/transcribe';
import { Input } from '@/ui/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/components/ui/select';

interface VoiceEndpointFieldsProps {
  provider: VoiceProvider;
  /** Empty means "the provider's default model". */
  model: string;
  baseUrl: string;
  onModelChange: (model: string) => void;
  onBaseUrlChange: (baseUrl: string) => void;
  /** `lg` matches the onboarding wizard, `sm` the dense settings panel. */
  size?: 'sm' | 'lg';
}

const SIZES = {
  lg: {
    label: 'block text-xs font-semibold text-foreground mb-1.5',
    control: 'w-full h-11 rounded-xl px-4 text-sm focus:border-accent focus:ring-accent/10',
    gap: 'space-y-3',
  },
  sm: {
    label: 'block text-[11px] font-semibold text-foreground mb-1',
    control: 'w-full h-8 text-[13px] rounded-lg border-border',
    gap: 'space-y-3',
  },
} as const;

/**
 * Model (and, for a custom server, base URL) pickers for voice transcription. Mounted with `key={provider}`
 * so the "custom model" toggle resets whenever the provider changes.
 */
export default function VoiceEndpointFields({
  provider,
  model,
  baseUrl,
  onModelChange,
  onBaseUrlChange,
  size = 'lg',
}: VoiceEndpointFieldsProps) {
  const [customModelPicked, setCustomModelPicked] = useState(false);
  const styles = SIZES[size];

  if (provider === 'custom') {
    return (
      <div className={styles.gap}>
        <div>
          <label className={styles.label}>{i18n.t('settings.baseUrl')}</label>
          <Input
            type="text"
            value={baseUrl}
            onChange={(e) => onBaseUrlChange(e.target.value)}
            placeholder="http://localhost:8000/v1"
            aria-label={i18n.t('settings.baseUrl')}
            className={styles.control}
          />
          <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
            {i18n.t('settings.ownServerHintOpenai')}
          </p>
        </div>
        <div>
          <label className={styles.label}>{i18n.t('settings.model')}</label>
          <Input
            type="text"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            placeholder={CUSTOM_VOICE_DEFAULT_MODEL}
            aria-label={i18n.t('settings.model')}
            className={styles.control}
          />
        </div>
      </div>
    );
  }

  const known = VOICE_PROVIDERS[provider] ?? VOICE_PROVIDERS.openai;
  const effectiveModel = model || known.defaultModel;
  const usingCustomModel = customModelPicked || !(known.models as readonly string[]).includes(effectiveModel);

  const handleSelect = (next: string) => {
    if (next === CUSTOM_MODEL_VALUE) {
      setCustomModelPicked(true);
      onModelChange('');
      return;
    }
    setCustomModelPicked(false);
    onModelChange(next);
  };

  return (
    <div>
      <label className={styles.label}>{i18n.t('settings.model')}</label>
      <Select value={usingCustomModel ? CUSTOM_MODEL_VALUE : effectiveModel} onValueChange={handleSelect}>
        <SelectTrigger className={styles.control}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {known.models.map((id) => (
            <SelectItem key={id} value={id}>
              {id}
            </SelectItem>
          ))}
          <SelectItem value={CUSTOM_MODEL_VALUE}>Custom</SelectItem>
        </SelectContent>
      </Select>
      {usingCustomModel && (
        <Input
          type="text"
          value={model}
          onChange={(e) => onModelChange(e.target.value)}
          placeholder={known.defaultModel}
          aria-label={i18n.t('settings.model')}
          className={`mt-1.5 ${styles.control}`}
        />
      )}
    </div>
  );
}
