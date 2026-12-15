// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { extractDOMContext, isInternalIdentifier } from '@/core/capture/dom/context';
import { generateCssSelector } from '@/core/capture/dom/element-meta';
import { shouldInterceptClick } from '@/core/capture/events/click-intercept';
import { formatKeyShortcut } from '@/core/capture/events/handlers';
import { buildFallbackDescription } from '@/core/capture/step-description';
import { isInjectableTab } from '@/entrypoints/background/tab-manager';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Phase 3 capture hardening', () => {
  it('filters internal machine IDs while preserving human-readable labels', () => {
    expect(isInternalIdentifier('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isInternalIdentifier(':r0:')).toBe(true);
    expect(isInternalIdentifier('radix-:r1a:')).toBe(true);
    expect(isInternalIdentifier('mui-12345')).toBe(true);
    expect(isInternalIdentifier('8f9a2b3c4d')).toBe(true);

    expect(isInternalIdentifier('Submit')).toBe(false);
    expect(isInternalIdentifier('Search documentation')).toBe(false);
    expect(isInternalIdentifier('Email')).toBe(false);
  });

  it('omits typed input values from DOM context when includeTypedValue is false', () => {
    const input = document.createElement('input');
    input.type = 'text';
    input.setAttribute('aria-label', 'Account number');
    input.value = 'ACC-998877';
    document.body.appendChild(input);

    const visible = extractDOMContext(input, 'input', { includeTypedValue: true });
    expect(visible.target.value).toBe('value=ACC-998877');

    const masked = extractDOMContext(input, 'input', { includeTypedValue: false });
    expect(masked.target.value).toBe('***');
  });

  it('generates CSS selectors quickly for attribute-heavy search inputs without freezing', () => {
    const input = document.createElement('textarea');
    for (let i = 0; i < 25; i++) {
      input.setAttribute(`data-heavy-attr-${i}`, `val-${i}`);
    }
    document.body.appendChild(input);

    const start = performance.now();
    const selector = generateCssSelector(input);
    const elapsed = performance.now() - start;

    expect(selector).toBeTruthy();
    expect(elapsed).toBeLessThan(200);
  });

  it('preserves native drag by never intercepting clicks on draggable elements', () => {
    const card = document.createElement('div');
    card.setAttribute('draggable', 'true');
    const inner = document.createElement('button');
    card.appendChild(inner);
    document.body.appendChild(card);

    const trustedClick = { isTrusted: true, shiftKey: false } as MouseEvent;
    expect(shouldInterceptClick(card, trustedClick)).toBe(false);
    expect(shouldInterceptClick(inner, trustedClick)).toBe(false);
  });

  it('formats keyboard shortcuts and ignores bare modifier presses', () => {
    expect(formatKeyShortcut({ key: 'k', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false })).toBe(
      'Ctrl+K',
    );
    expect(formatKeyShortcut({ key: 'Enter', ctrlKey: false, altKey: true, shiftKey: true, metaKey: false })).toBe(
      'Alt+Shift+Enter',
    );
    expect(formatKeyShortcut({ key: 'Control', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false })).toBe(
      null,
    );
  });

  it('describes right-click actions explicitly', () => {
    const desc = buildFallbackDescription('rightclick', {
      tag: 'button',
      cssSelector: 'button',
      textContent: 'Archive',
      ariaLabel: null,
      placeholder: null,
      altText: null,
      name: null,
      role: 'button',
      href: null,
      inputType: null,
      dataTestId: null,
      rect: { x: 0, y: 0, width: 10, height: 10 },
      devicePixelRatio: 1,
    });
    expect(desc).toBe('Right-click Archive');
  });

  it('blocks Chrome Web Store URLs from content script injection', () => {
    expect(isInjectableTab({ url: 'https://chromewebstore.google.com/detail/mimik/abc' })).toBe(false);
    expect(isInjectableTab({ url: 'https://chrome.google.com/webstore/detail/abc' })).toBe(false);
    expect(isInjectableTab({ url: 'chrome://extensions' })).toBe(false);
    expect(isInjectableTab({ url: 'https://github.com/MasterPandaa/Mimik-Plus' })).toBe(true);
  });
});
