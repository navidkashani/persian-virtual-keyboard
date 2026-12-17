import { describe, it, expect } from 'vitest';
import { PERSIAN_ALPHABET, ZWNJ } from '../data.js';
import {
  desktop_button_groups,
  shifted_desktop_button_groups,
  mobile_button_groups,
  shifted_mobile_button_groups,
  symbols_mobile_button_groups,
  mobile_en_button_groups,
  getKeyFromCode,
  getLatinFromEn,
  CODE_TO_EN,
} from '../layout.js';

function collectChars(groupsList) {
  const chars = new Set();
  for (const groups of groupsList) {
    for (const group of groups) {
      for (const btn of group.buttons) {
        if (btn.type !== 'modifier') {
          chars.add(btn.fa);
        }
      }
    }
  }
  return chars;
}

describe('ISIRI 9147 & Mobile Layout Integrity', () => {
  it('contains all 32 Persian letters on desktop (normal + shifted)', () => {
    const chars = collectChars([desktop_button_groups, shifted_desktop_button_groups]);
    for (const letter of PERSIAN_ALPHABET) {
      expect(chars.has(letter), `Desktop layout missing Persian letter "${letter}"`).toBe(true);
    }
  });

  it('contains all 32 Persian letters on mobile (normal + shifted)', () => {
    const chars = collectChars([mobile_button_groups, shifted_mobile_button_groups]);
    for (const letter of PERSIAN_ALPHABET) {
      expect(chars.has(letter), `Mobile layout missing Persian letter "${letter}"`).toBe(true);
    }
  });

  it('includes Persian letter ج (Jim) on the primary mobile layer', () => {
    const primaryMobile = collectChars([mobile_button_groups]);
    expect(primaryMobile.has('ج')).toBe(true);
    expect(primaryMobile.has('چ')).toBe(true);
  });

  it('includes all 10 Persian digits on desktop and mobile symbols layer', () => {
    const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const desktopChars = collectChars([desktop_button_groups]);
    const mobileSymChars = collectChars([symbols_mobile_button_groups]);
    for (const d of digits) {
      expect(desktopChars.has(d)).toBe(true);
      expect(mobileSymChars.has(d)).toBe(true);
    }
  });

  it('keeps desktop shifted hints strictly in sync with shifted rows', () => {
    for (let i = 0; i < 4; i++) {
      const normalButtons = desktop_button_groups[i].buttons;
      const shiftedButtons = shifted_desktop_button_groups[i].buttons;
      const shiftedMap = new Map(
        shiftedButtons.filter((b) => b.type !== 'modifier').map((b) => [b.en, b.label || b.fa]),
      );
      for (const btn of normalButtons) {
        if (btn.type === 'modifier') continue;
        expect(btn.shifted).toBe(shiftedMap.get(btn.en));
      }
    }
  });

  it('matches key official ISIRI 9147 shifted positions', () => {
    expect(getKeyFromCode('Backquote', true)?.fa).toBe('÷');
    expect(getKeyFromCode('Digit4', true)?.fa).toBe('﷼');
    expect(getKeyFromCode('Digit5', true)?.fa).toBe('٪');
    expect(getKeyFromCode('Digit6', true)?.fa).toBe('×');
    expect(getKeyFromCode('Digit7', true)?.fa).toBe('،');
    expect(getKeyFromCode('KeyH', true)?.fa).toBe('آ');
    expect(getKeyFromCode('KeyK', true)?.fa).toBe('»');
    expect(getKeyFromCode('KeyL', true)?.fa).toBe('«');
    expect(getKeyFromCode('KeyC', true)?.fa).toBe('ژ');
    expect(getKeyFromCode('KeyB', true)?.fa).toBe(ZWNJ);
    expect(getKeyFromCode('KeyM', true)?.fa).toBe('ء');
    expect(getKeyFromCode('Slash', true)?.fa).toBe('؟');
    expect(getKeyFromCode('Period', true)?.fa).toBe('<');
    expect(getKeyFromCode('Comma', true)?.fa).toBe('>');
  });

  it('maps every non-Space CODE_TO_EN entry to both Persian and English', () => {
    for (const [code, en] of Object.entries(CODE_TO_EN)) {
      if (en === 'Space') continue;
      expect(getKeyFromCode(code, false), `Missing Persian mapping for ${code}`).not.toBeNull();
      expect(getLatinFromEn(en, false), `Missing English mapping for ${en}`).not.toBeNull();
    }
  });

  it('includes all 26 English letters on mobile English layout', () => {
    const mobileEn = collectChars([mobile_en_button_groups]);
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
      expect(mobileEn.has(ch), `Mobile English layout missing "${ch}"`).toBe(true);
    }
  });
});
