import { first_row, shifted_first_row } from './keyboard_rows/first_row.js';
import { second_row, shifted_second_row } from './keyboard_rows/second_row.js';
import { third_row, shifted_third_row } from './keyboard_rows/third_row.js';
import { fourth_row, shifted_fourth_row } from './keyboard_rows/fourth_row.js';
import { fifth_row, shifted_fifth_row } from './keyboard_rows/fifth_row.js';
import {
  mobile_first_row,
  shifted_mobile_first_row,
  symbols_mobile_first_row,
} from './mobile_keyboard_rows/mobile_first_row.js';
import {
  mobile_second_row,
  shifted_mobile_second_row,
  symbols_mobile_second_row,
} from './mobile_keyboard_rows/mobile_second_row.js';
import {
  mobile_third_row,
  shifted_mobile_third_row,
  symbols_mobile_third_row,
} from './mobile_keyboard_rows/mobile_third_row.js';
import {
  mobile_fourth_row,
  shifted_mobile_fourth_row,
  symbols_mobile_fourth_row,
} from './mobile_keyboard_rows/mobile_fourth_row.js';

// Single source of truth: derive shifted corner hint on normal desktop rows from shifted rows
function attachShiftedHints(normalRow, shiftedRow) {
  const shiftedByEn = new Map();
  for (const key of shiftedRow) {
    if (key.type !== 'modifier' && key.en) {
      shiftedByEn.set(key.en, key.label || key.fa);
    }
  }
  return normalRow.map((key) => {
    if (key.type === 'modifier') return key;
    const hint = shiftedByEn.get(key.en);
    return hint ? { ...key, shifted: hint } : key;
  });
}

const desktop_first = attachShiftedHints(first_row, shifted_first_row);
const desktop_second = attachShiftedHints(second_row, shifted_second_row);
const desktop_third = attachShiftedHints(third_row, shifted_third_row);
const desktop_fourth = attachShiftedHints(fourth_row, shifted_fourth_row);

// Desktop button groups
export const desktop_button_groups = [
  { name: 'first_row', buttons: desktop_first },
  { name: 'second_row', buttons: desktop_second },
  { name: 'third_row', buttons: desktop_third },
  { name: 'fourth_row', buttons: desktop_fourth },
  { name: 'fifth_row', buttons: fifth_row },
];

export const shifted_desktop_button_groups = [
  { name: 'first_row', buttons: shifted_first_row },
  { name: 'second_row', buttons: shifted_second_row },
  { name: 'third_row', buttons: shifted_third_row },
  { name: 'fourth_row', buttons: shifted_fourth_row },
  { name: 'fifth_row', buttons: shifted_fifth_row },
];

// Mobile Persian button groups (3 clean layers: letters, shifted, sticky symbols)
export const mobile_button_groups = [
  { name: 'first_row_mobile_fa', buttons: mobile_first_row },
  { name: 'second_row_mobile_fa', buttons: mobile_second_row },
  { name: 'third_row_mobile_fa', buttons: mobile_third_row },
  { name: 'fourth_row_mobile', buttons: mobile_fourth_row },
];

export const shifted_mobile_button_groups = [
  { name: 'first_row_mobile_fa', buttons: shifted_mobile_first_row },
  { name: 'second_row_mobile_fa', buttons: shifted_mobile_second_row },
  { name: 'third_row_mobile_fa', buttons: shifted_mobile_third_row },
  { name: 'fourth_row_mobile', buttons: shifted_mobile_fourth_row },
];

export const symbols_mobile_button_groups = [
  { name: 'first_row_mobile', buttons: symbols_mobile_first_row },
  { name: 'second_row_mobile', buttons: symbols_mobile_second_row },
  { name: 'third_row_mobile', buttons: symbols_mobile_third_row },
  { name: 'fourth_row_mobile', buttons: symbols_mobile_fourth_row },
];

// Mobile English QWERTY button groups (used when langMode === 'en' on mobile)
function makeLatinRow(chars, upper = false) {
  return chars.map((ch) => {
    const val = upper ? ch.toUpperCase() : ch;
    return { fa: val, en: ch, label: val, title: val, type: 'letter', modifierClass: '' };
  });
}

const mobileEnControlLetters = [
  { fa: 'NumberToggle', en: 'NumberToggle', label: '123', title: 'Switch to numbers and symbols', type: 'modifier', modifierClass: 'wider' },
  { fa: 'LangToggle', en: 'LangToggle', label: 'فا', title: 'Switch to Persian', type: 'modifier', modifierClass: 'wider lang-toggle lang-active' },
  { fa: ' ', en: 'Space', label: 'Space', title: 'Space', type: 'modifier', modifierClass: 'space' },
  { fa: '.', en: '.', label: '.', title: 'Period', type: 'punctuation', modifierClass: '' },
  { fa: 'Enter', en: 'Enter', label: '↵', title: 'Enter', type: 'modifier', modifierClass: 'wider' },
];

const mobileEnControlSymbols = [
  { fa: 'LetterToggle', en: 'LetterToggle', label: 'ABC', title: 'Switch to English letters', type: 'modifier', modifierClass: 'wider' },
  ...mobileEnControlLetters.slice(1),
];

export const mobile_en_button_groups = [
  { name: 'first_row_mobile', buttons: makeLatinRow(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']) },
  { name: 'second_row_mobile_en', buttons: makeLatinRow(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l']) },
  {
    name: 'third_row_mobile_en',
    buttons: [
      { fa: 'Shift', en: 'ShiftLeft', label: '⇧', title: 'Shift', type: 'modifier', modifierClass: '' },
      ...makeLatinRow(['z', 'x', 'c', 'v', 'b', 'n', 'm']),
      { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: '' },
    ],
  },
  { name: 'fourth_row_mobile_en', buttons: mobileEnControlLetters },
];

export const shifted_mobile_en_button_groups = [
  { name: 'first_row_mobile', buttons: makeLatinRow(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], true) },
  { name: 'second_row_mobile_en', buttons: makeLatinRow(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], true) },
  {
    name: 'third_row_mobile_en',
    buttons: [
      { fa: 'Shift', en: 'ShiftLeft', label: '⇧', title: 'Shift', type: 'modifier', modifierClass: 'shift-active' },
      ...makeLatinRow(['z', 'x', 'c', 'v', 'b', 'n', 'm'], true),
      { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: '' },
    ],
  },
  { name: 'fourth_row_mobile_en', buttons: mobileEnControlLetters },
];

export const symbols_mobile_en_button_groups = [
  {
    name: 'first_row_mobile',
    buttons: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => ({
      fa: d, en: d, label: d, title: d, type: 'number', modifierClass: '',
    })),
  },
  {
    name: 'second_row_mobile',
    buttons: ['@', '#', '$', '%', '&', '-', '+', '(', ')', '/'].map((s) => ({
      fa: s, en: s, label: s, title: s, type: 'punctuation', modifierClass: '',
    })),
  },
  {
    name: 'third_row_mobile',
    buttons: [
      ...['*', '"', "'", ':', ';', '!', '?', ',', '_', '~'].map((s) => ({
        fa: s, en: s, label: s, title: s, type: 'punctuation', modifierClass: '',
      })),
      { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: '' },
    ],
  },
  { name: 'fourth_row_mobile_en', buttons: mobileEnControlSymbols },
];

// Map physical event.code → key data for physical keyboard interception
// Based on ISIRI 9147 mapping (QWERTY position → Persian character)
const allRows = [desktop_first, desktop_second, desktop_third, desktop_fourth];
const allShiftedRows = [shifted_first_row, shifted_second_row, shifted_third_row, shifted_fourth_row];

// event.code to English key mapping (exported for paste.js to derive inverse)
export const CODE_TO_EN = {
  Backquote: '`', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4',
  Digit5: '5', Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9', Digit0: '0',
  Minus: '-', Equal: '=',
  KeyQ: 'q', KeyW: 'w', KeyE: 'e', KeyR: 'r', KeyT: 't',
  KeyY: 'y', KeyU: 'u', KeyI: 'i', KeyO: 'o', KeyP: 'p',
  BracketLeft: '[', BracketRight: ']', Backslash: '\\',
  KeyA: 'a', KeyS: 's', KeyD: 'd', KeyF: 'f', KeyG: 'g',
  KeyH: 'h', KeyJ: 'j', KeyK: 'k', KeyL: 'l',
  Semicolon: ';', Quote: "'",
  KeyZ: 'z', KeyX: 'x', KeyC: 'c', KeyV: 'v', KeyB: 'b',
  KeyN: 'n', KeyM: 'm', Comma: ',', Period: '.', Slash: '/',
  Space: 'Space',
};

// Build lookup: en → key data (normal and shifted)
const enToKey = new Map();
const enToShiftedKey = new Map();

for (const row of allRows) {
  for (const key of row) {
    if (key.type !== 'modifier') {
      enToKey.set(key.en, key);
    }
  }
}
for (const row of allShiftedRows) {
  for (const key of row) {
    if (key.type !== 'modifier') {
      enToShiftedKey.set(key.en, key);
    }
  }
}

/**
 * Map event.code to Persian key data.
 * @param {string} code - KeyboardEvent.code
 * @param {boolean} shifted - Whether Shift is held
 * @returns {{ fa: string, type: string } | null}
 */
export function getKeyFromCode(code, shifted) {
  const en = CODE_TO_EN[code];
  if (!en) return null;
  if (en === 'Space') return { fa: ' ', type: 'modifier', en: 'Space' };
  const map = shifted ? enToShiftedKey : enToKey;
  return map.get(en) || null;
}

/**
 * Map event.code to the English key for highlighting virtual keys.
 * @param {string} code - KeyboardEvent.code
 * @returns {string|null}
 */
export function getEnFromCode(code) {
  return CODE_TO_EN[code] || null;
}

// English shifted character mapping (standard US QWERTY)
const SHIFTED_EN = {
  '`': '~', '1': '!', '2': '@', '3': '#', '4': '$',
  '5': '%', '6': '^', '7': '&', '8': '*', '9': '(', '0': ')',
  '-': '_', '=': '+',
  '[': '{', ']': '}', '\\': '|',
  ';': ':', "'": '"',
  ',': '<', '.': '>', '/': '?',
};

// English mode: lowercase letters by default, Shift produces uppercase / shifted symbols
const LATIN_EN_MAP = {};
for (const en of Object.values(CODE_TO_EN)) {
  if (en === 'Space') continue;
  if (en.length === 1 && en >= 'a' && en <= 'z') {
    LATIN_EN_MAP[en] = { normal: en, shifted: en.toUpperCase() };
  } else {
    LATIN_EN_MAP[en] = { normal: en, shifted: SHIFTED_EN[en] || en };
  }
}

/**
 * Get Latin character for English mode by event.code (physical keyboard path).
 * @param {string} code - KeyboardEvent.code
 * @param {boolean} shifted - Whether Shift is held
 * @returns {string|null}
 */
export function getLatinFromCode(code, shifted) {
  const en = CODE_TO_EN[code];
  if (!en) return null;
  return getLatinFromEn(en, shifted);
}

/**
 * Get Latin character for English mode by en key (virtual keyboard path).
 * @param {string} en - The English key identifier (e.g. 'a', '1', '[')
 * @param {boolean} shifted - Whether Shift is active
 * @returns {string|null}
 */
export function getLatinFromEn(en, shifted) {
  const entry = LATIN_EN_MAP[en];
  if (!entry) return null;
  return shifted ? entry.shifted : entry.normal;
}
