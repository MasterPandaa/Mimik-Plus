// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { BlurScanner } from '../scanner';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BlurScanner peek privacy', () => {
  it('allows peek while panel is open, clears peeks on detach, and blocks peek while recording', () => {
    document.body.innerHTML = '<p>Email: secret@example.com</p><input id="mail" value="user@example.com" />';
    const scanner = new BlurScanner();
    scanner.start(['email']);

    const span = document.querySelector<HTMLElement>('.mimik-blur');
    const input = document.getElementById('mail') as HTMLInputElement;
    expect(span).not.toBeNull();
    expect(input.style.filter).toContain('blur');

    // While blur panel is open, clicking toggles peek
    span!.click();
    expect(span!.classList.contains('mimik-blur-peek')).toBe(true);
    input.click();
    expect(input.style.filter).toBe('');

    // Closing the blur panel (detach) immediately re-hides all peeked elements
    scanner.detach();
    expect(span!.classList.contains('mimik-blur-peek')).toBe(false);
    expect(input.style.filter).toContain('blur');

    // During recording (detached), clicking blurred elements must NOT uncover them
    span!.click();
    input.click();
    expect(span!.classList.contains('mimik-blur-peek')).toBe(false);
    expect(input.style.filter).toContain('blur');
  });
});
