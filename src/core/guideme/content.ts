import { browser } from '#imports';
import type { Step } from '@/core/guides/types';
import { logger } from '@/lib/logger';
import { sendMessage } from '@/lib/messaging';
import { findElement } from './finder';
import { GuideMeOverlay } from './overlay';
import type { GuideMeSession } from './session';
import { BLOCKED_KEY, MANUAL_KEY, SESSION_KEY, STEP_KEY } from './session';

const MAX_RETRIES = 5;
const RETRY_INTERVAL_MS = 1000;

export class GuideMeController {
  private overlay: GuideMeOverlay | null = null;
  private storageListener: ((changes: Record<string, { newValue?: unknown }>) => void) | null = null;
  private cleanupAction: (() => void) | null = null;
  private currentStepIndex = -1;
  private watchTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    if (window.self !== window.top) return;
    this.storageListener = (changes) => {
      if (changes[SESSION_KEY] || changes[STEP_KEY]) {
        this.onStorageChange();
      }
    };
    browser.storage.local.onChanged.addListener(this.storageListener);
    this.checkForActiveSession();
  }

  dispose() {
    if (this.storageListener) {
      browser.storage.local.onChanged.removeListener(this.storageListener);
      this.storageListener = null;
    }
    this.stopWatching();
    this.removeActionDetection();
    this.destroyOverlay();
  }

  private async checkForActiveSession() {
    const data = await browser.storage.local.get([SESSION_KEY, STEP_KEY, MANUAL_KEY]);
    const session = data[SESSION_KEY] as GuideMeSession | null;
    const step = data[STEP_KEY] as Step | null;
    if (session?.active && step) {
      this.showStep(step, session.activeStepIndex, data[MANUAL_KEY] === true);
    }
  }

  private async onStorageChange() {
    const data = await browser.storage.local.get([SESSION_KEY, STEP_KEY, MANUAL_KEY]);
    const session = data[SESSION_KEY] as GuideMeSession | null;
    const step = data[STEP_KEY] as Step | null;

    if (!session?.active || !step) {
      this.stopWatching();
      this.removeActionDetection();
      this.destroyOverlay();
      return;
    }

    this.showStep(step, session.activeStepIndex, data[MANUAL_KEY] === true);
  }

  private showStep(step: Step, stepIndex: number, requiresManual: boolean) {
    this.removeActionDetection();
    this.destroyOverlay();
    this.stopWatching();
    this.currentStepIndex = stepIndex;

    const meta = step.elementMeta;
    if (!meta || requiresManual) {
      this.setBlocked(stepIndex);
      return;
    }

    let attempts = 0;
    const attach = () => {
      const { element } = findElement(meta);
      if (!element) {
        attempts += 1;
        if (attempts === MAX_RETRIES) this.setBlocked(stepIndex);
        return;
      }
      this.stopWatching();
      this.setBlocked(null);
      this.overlay = new GuideMeOverlay();
      this.overlay.show(step.description, stepIndex + 1, element);
      this.setupActionDetection(step, element);
    };

    attach();
    if (!this.overlay) this.watchTimer = setInterval(attach, RETRY_INTERVAL_MS);
  }

  private setBlocked(stepIndex: number | null) {
    browser.storage.local
      .set({ [BLOCKED_KEY]: stepIndex })
      .catch((err) => logger.warn('Failed to flag guide me roadblock', err));
  }

  private stopWatching() {
    if (this.watchTimer) clearInterval(this.watchTimer);
    this.watchTimer = null;
  }

  private setupActionDetection(step: Step, target: HTMLElement) {
    if (step.action === 'input') {
      target.focus();
      let done = false;
      let typed = false;
      const finish = () => {
        if (done) return;
        done = true;
        this.removeActionDetection();
        this.advanceStep();
      };
      const onInput = () => {
        typed = true;
      };
      const onChange = () => finish();
      const onKeydown = (e: Event) => {
        if ((e as KeyboardEvent).key === 'Enter') finish();
      };
      const onBlur = () => {
        if (typed) finish();
      };
      target.addEventListener('input', onInput);
      target.addEventListener('change', onChange);
      target.addEventListener('keydown', onKeydown);
      target.addEventListener('blur', onBlur);
      this.cleanupAction = () => {
        target.removeEventListener('input', onInput);
        target.removeEventListener('change', onChange);
        target.removeEventListener('keydown', onKeydown);
        target.removeEventListener('blur', onBlur);
      };
      return;
    }

    const onClick = () => {
      this.removeActionDetection();
      this.advanceStep();
    };
    target.addEventListener('click', onClick, { once: true });
    this.cleanupAction = () => {
      target.removeEventListener('click', onClick);
    };
  }

  private advanceStep() {
    sendMessage('guideMeStepCompleted', { stepIndex: this.currentStepIndex }).catch((err) =>
      logger.warn('Failed to advance guide me step', err),
    );
  }

  private removeActionDetection() {
    this.cleanupAction?.();
    this.cleanupAction = null;
  }

  private destroyOverlay() {
    this.overlay?.destroy();
    this.overlay = null;
  }
}
