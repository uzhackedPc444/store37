import { describe, expect, it } from 'vitest';
import { toCyrillic, translate } from './i18n';
import { clampFontScale } from './appearance';

describe('i18n', () => {
  it('keeps Uzbek Latin as default source', () => expect(translate('Sozlamalar', 'uz')).toBe('Sozlamalar'));
  it('transliterates to Uzbek Cyrillic', () => expect(toCyrillic('Qarz Daftari')).toBe('Қарз Дафтари'));
  it('handles o‘ and sh', () => expect(toCyrillic('Sho‘x')).toBe('Шўх'));
  it('translates to Russian and English', () => {
    expect(translate('Sozlamalar', 'ru')).toBe('Настройки');
    expect(translate('Sozlamalar', 'en')).toBe('Settings');
  });
});

describe('font scale', () => {
  it('clamps between 50% and 200%', () => {
    expect(clampFontScale(0.3)).toBe(0.5);
    expect(clampFontScale(2.5)).toBe(2);
    expect(clampFontScale(0.51)).toBe(0.51);
  });
});
