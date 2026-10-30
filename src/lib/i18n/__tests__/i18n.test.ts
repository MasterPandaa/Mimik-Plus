import { describe, expect, it, vi } from 'vitest';

vi.unmock('#i18n');

import { AI_LANGUAGES } from '@/core/capture/ai/prompts';
import { i18n, UI_LANGUAGES } from '../index';

describe('dynamic i18n system', () => {
  it('covers all languages available in AI Description languages', () => {
    const aiCodes = AI_LANGUAGES.map((l) => l.code).sort();
    const uiCodes = UI_LANGUAGES.map((l) => l.code).sort();
    expect(uiCodes).toEqual(aiCodes);
  });

  it('translates correctly in English by default or when set', () => {
    i18n.setLocale('en');
    expect(i18n.t('settings.title')).toBe('Settings');
    expect(i18n.t('common.cancel')).toBe('Cancel');
    expect(i18n.t('common.save')).toBe('Save');
    expect(i18n.t('app.name')).toBe('Mimik-plus');
  });

  it('translates correctly in Bahasa Indonesia when locale is set to id', () => {
    i18n.setLocale('id');
    expect(i18n.t('settings.title')).toBe('Pengaturan');
    expect(i18n.t('common.cancel')).toBe('Batal');
    expect(i18n.t('common.save')).toBe('Simpan');
    expect(i18n.t('settings.uiLanguage')).toBe('Bahasa Antarmuka');
    expect(i18n.t('app.name')).toBe('Mimik-plus');
  });

  it('translates correctly in other supported languages', () => {
    i18n.setLocale('zh-CN');
    expect(i18n.t('common.cancel')).toBe('取消');

    i18n.setLocale('es');
    expect(i18n.t('common.cancel')).toBe('Cancelar');

    i18n.setLocale('fr');
    expect(i18n.t('common.cancel')).toBe('Annuler');

    i18n.setLocale('de');
    expect(i18n.t('common.cancel')).toBe('Abbrechen');
  });

  it('substitutes variables properly', () => {
    i18n.setLocale('id');
    const msg = i18n.t('common.updated', ['1.3.3']);
    expect(msg).toContain('1.3.3');

    i18n.setLocale('en');
    const enMsg = i18n.t('common.updated', ['1.3.3']);
    expect(enMsg).toBe('Updated to v1.3.3');
  });

  it('notifies subscribers on locale change', () => {
    let called = 0;
    const unsubscribe = i18n.subscribe(() => {
      called++;
    });

    i18n.setLocale('id');
    expect(called).toBe(1);

    i18n.setLocale('en');
    expect(called).toBe(2);

    unsubscribe();
    i18n.setLocale('id');
    expect(called).toBe(2);
  });
});
