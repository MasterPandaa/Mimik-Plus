import { i18n } from '#imports';
import { logger } from '@/lib/logger';
import { sendMessage } from '@/lib/messaging';
import { extractDOMContext } from '../dom/context';
import { extractElementMeta, type FrozenRect, freezeRect } from '../dom/element-meta';
import { getFieldLabel, getFieldValue, isRedactedField, isSensitiveField } from '../dom/element-utils';

export class InputSession {
  stepId: string | null = null;
  target: HTMLElement | null = null;

  private guideId: string;
  private atEvent: FrozenRect | undefined;
  private shouldCaptureText: () => boolean;

  constructor(guideId: string, shouldCaptureText: () => boolean = () => true) {
    this.guideId = guideId;
    this.shouldCaptureText = shouldCaptureText;
  }

  get active() {
    return this.stepId !== null;
  }

  async start(target: HTMLElement, atEvent?: FrozenRect) {
    this.atEvent = atEvent;
    const res = await sendMessage('captureStep', {
      guideId: this.guideId,
      action: 'input',
      elementMeta: extractElementMeta(target, atEvent),
      domContext: extractDOMContext(target, 'input', { includeTypedValue: this.shouldCaptureText() }),
    });
    if ('stepId' in res) {
      this.stepId = res.stepId;
      this.target = target;
    }
  }

  update(target: HTMLElement) {
    if (!this.stepId) return;
    this.atEvent = freezeRect(target);
    const label = getFieldLabel(target);
    if (isSensitiveField(target) || isRedactedField(target) || !this.shouldCaptureText()) {
      const description = isSensitiveField(target) ? i18n.t('steps.typeSecret') : i18n.t('steps.typeInto', [label]);
      sendMessage('updateInputStep', { stepId: this.stepId, description })
        .then((res) => {
          if (res?.deleted) {
            this.stepId = null;
            this.target = null;
          }
        })
        .catch((err) => logger.warn('Failed to update input step', err));
      return;
    }
    const val = getFieldValue(target);
    const desc = val ? `Type "${val}" in ${label}` : `Clear ${label}`;
    sendMessage('updateInputStep', { stepId: this.stepId, description: desc, inputValue: val || undefined })
      .then((res) => {
        if (res?.deleted) {
          this.stepId = null;
          this.target = null;
        }
      })
      .catch((err) => logger.warn('Failed to update input step', err));
  }

  async finalize() {
    if (!this.target || !this.stepId) return;
    const target = this.target;
    const stepId = this.stepId;
    const atEvent = this.atEvent;
    this.stepId = null;
    this.target = null;
    this.atEvent = undefined;
    await sendMessage('finalizeInputStep', {
      stepId,
      elementMeta: extractElementMeta(target, atEvent),
      domContext: extractDOMContext(target, 'input', { includeTypedValue: this.shouldCaptureText() }),
    });
  }
}
