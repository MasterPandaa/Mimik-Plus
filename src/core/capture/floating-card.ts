import { sendMessage } from '@/lib/messaging';

const HOST_ID = 'mimik-floating-recording-card';

export class FloatingRecordingCard {
  private host: HTMLDivElement | null = null;
  private paused = false;
  private confirmDiscard = false;
  private statusEl: HTMLSpanElement | null = null;
  private dotEl: HTMLSpanElement | null = null;
  private pauseBtn: HTMLButtonElement | null = null;
  private discardBtn: HTMLButtonElement | null = null;
  private cleanupDrag: (() => void) | null = null;

  get isMounted(): boolean {
    return Boolean(this.host?.isConnected);
  }

  mount() {
    if (this.isMounted) return;
    this.paused = false;
    this.confirmDiscard = false;

    const host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('data-mimik-ignore', 'true');
    host.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;font-family:system-ui,sans-serif;';

    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      .card {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #1E1B4B;
        color: #F8FAFC;
        border: 1px solid rgba(199, 210, 254, 0.35);
        border-radius: 9999px;
        padding: 7px 12px;
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.35);
        user-select: none;
        font-size: 12px;
        line-height: 1;
      }
      .grip {
        cursor: grab;
        display: flex;
        align-items: center;
        gap: 7px;
        padding-right: 4px;
      }
      .grip:active { cursor: grabbing; }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 9999px;
        background: #EF4444;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.28);
      }
      .dot.paused {
        background: #F59E0B;
        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.25);
      }
      .label { font-weight: 600; letter-spacing: 0.01em; }
      button {
        border: 1px solid rgba(199, 210, 254, 0.25);
        background: rgba(255, 255, 255, 0.08);
        color: #F8FAFC;
        border-radius: 9999px;
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background 120ms ease;
      }
      button:hover { background: rgba(255, 255, 255, 0.16); }
      button.stop {
        background: #4F46E5;
        border-color: #6366F1;
      }
      button.stop:hover { background: #4338CA; }
      button.danger {
        color: #FCA5A5;
        border-color: rgba(248, 113, 113, 0.35);
      }
      button.danger:hover { background: rgba(239, 68, 68, 0.22); }
    `;

    const card = document.createElement('div');
    card.className = 'card';

    const grip = document.createElement('div');
    grip.className = 'grip';
    grip.title = 'Drag to move';

    const dot = document.createElement('span');
    dot.className = 'dot';
    this.dotEl = dot;

    const status = document.createElement('span');
    status.className = 'label';
    status.textContent = 'Recording';
    this.statusEl = status;

    grip.append(dot, status);

    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.textContent = 'Pause';
    pauseBtn.addEventListener('click', () => void this.togglePause());
    this.pauseBtn = pauseBtn;

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'stop';
    stopBtn.textContent = 'Stop';
    stopBtn.addEventListener('click', () => {
      this.unmount();
      void sendMessage('stopRecording', undefined).catch(() => {});
    });

    const discardBtn = document.createElement('button');
    discardBtn.type = 'button';
    discardBtn.className = 'danger';
    discardBtn.textContent = 'Discard';
    discardBtn.addEventListener('click', () => {
      if (!this.confirmDiscard) {
        this.confirmDiscard = true;
        discardBtn.textContent = 'Confirm?';
        return;
      }
      this.unmount();
      void sendMessage('discardRecording', undefined).catch(() => {});
    });
    this.discardBtn = discardBtn;

    card.append(grip, pauseBtn, stopBtn, discardBtn);
    shadow.append(style, card);
    document.documentElement.appendChild(host);
    this.host = host;

    this.attachDrag(grip, host);
  }

  private async togglePause() {
    this.confirmDiscard = false;
    if (this.discardBtn) this.discardBtn.textContent = 'Discard';
    if (this.paused) {
      this.paused = false;
      this.syncState();
      await sendMessage('resumeRecording', undefined).catch(() => {});
    } else {
      this.paused = true;
      this.syncState();
      await sendMessage('pauseRecording', undefined).catch(() => {});
    }
  }

  private syncState() {
    if (this.statusEl) this.statusEl.textContent = this.paused ? 'Paused' : 'Recording';
    if (this.dotEl) this.dotEl.className = this.paused ? 'dot paused' : 'dot';
    if (this.pauseBtn) this.pauseBtn.textContent = this.paused ? 'Resume' : 'Pause';
  }

  private attachDrag(handle: HTMLElement, host: HTMLDivElement) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      const rect = host.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      host.style.right = 'auto';
      host.style.bottom = 'auto';
      host.style.left = `${rect.left}px`;
      host.style.top = `${rect.top}px`;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const x = Math.max(8, Math.min(window.innerWidth - host.offsetWidth - 8, e.clientX - offsetX));
      const y = Math.max(8, Math.min(window.innerHeight - host.offsetHeight - 8, e.clientY - offsetY));
      host.style.left = `${x}px`;
      host.style.top = `${y}px`;
    };

    const onUp = () => {
      dragging = false;
    };

    handle.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    this.cleanupDrag = () => {
      handle.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }

  unmount() {
    this.cleanupDrag?.();
    this.cleanupDrag = null;
    this.host?.remove();
    this.host = null;
    this.statusEl = null;
    this.dotEl = null;
    this.pauseBtn = null;
    this.discardBtn = null;
  }
}
