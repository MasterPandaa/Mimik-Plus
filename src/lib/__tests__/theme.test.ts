// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { normalizeThemePreference, resolveTheme, theme } from '../theme';

describe('theme system', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    theme.setPreference('light');
  });

  it('normalizes unknown preferences to system', () => {
    expect(normalizeThemePreference('dark')).toBe('dark');
    expect(normalizeThemePreference('light')).toBe('light');
    expect(normalizeThemePreference('system')).toBe('system');
    expect(normalizeThemePreference('neon')).toBe('system');
    expect(normalizeThemePreference(undefined)).toBe('system');
  });

  it('resolves system preference from OS media flag', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('toggles .dark class on documentElement and persists to localStorage', () => {
    theme.setPreference('dark');
    expect(theme.getPreference()).toBe('dark');
    expect(theme.getResolved()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('mimik-ui-theme')).toBe('dark');

    theme.setPreference('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('mimik-ui-theme')).toBe('light');
  });

  it('notifies subscribers on preference change and unsubscribes cleanly', () => {
    let count = 0;
    const off = theme.subscribe(() => {
      count += 1;
    });
    theme.setPreference('dark');
    expect(count).toBe(1);
    off();
    theme.setPreference('light');
    expect(count).toBe(1);
  });
});
