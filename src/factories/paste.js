import { normalizePersian } from '../utils/normalize.js';
import { isLatin } from '../utils/detect.js';
import { insertAtCursor } from '../utils/cursor.js';
import { getKeyFromCode, CODE_TO_EN } from '../constants/layout.js';

// Derive EN→Code from Code→EN (single source of truth)
const EN_TO_CODE = Object.fromEntries(
  Object.entries(CODE_TO_EN).map(([code, en]) => [en, code]),
);

/**
 * Convert Latin QWERTY text to Persian using ISIRI 9147 mapping.
 * Useful when user typed Persian with English keyboard layout (e.g., "sghl" → "سلام").
 * @param {string} text
 * @returns {string}
 */
export function convertLatinToPersian(text) {
  let result = '';
  for (const ch of text) {
    const lower = ch.toLowerCase();
    const code = EN_TO_CODE[lower];
    if (code) {
      const key = getKeyFromCode(code, false);
      if (key?.fa && key.type !== 'modifier') {
        result += key.fa;
        continue;
      }
    }
    result += ch;
  }
  return result;
}

/**
 * Handle pasted text: normalize Arabic/Persian characters, insert at cursor.
 * By default, pasted Latin text (URLs, emails, English words) is preserved as-is.
 * Set `options.convertLatinPaste = true` to convert Latin-only pastes to Persian.
 * Entire paste = one undo step.
 * @param {import('../constants/types.js').KeyboardState} state
 * @param {string} pastedText - The pasted text (text/plain)
 * @param {{ convertLatinPaste?: boolean, normalizeAsciiDigits?: boolean, maxLength?: number }} [options]
 */
export function pasteFactory(state, pastedText, options = {}) {
  const { convertLatinPaste = false, normalizeAsciiDigits = false, maxLength } = options;
  const isEnglish = state.langMode === 'en' || state.capsLock === true;

  let processed;
  if (isEnglish) {
    processed = pastedText;
  } else if (convertLatinPaste && isLatin(pastedText) && !(/[\u0600-\u06FF]/).test(pastedText)) {
    processed = convertLatinToPersian(pastedText);
  } else {
    processed = normalizePersian(pastedText, { normalizeAsciiDigits });
  }
  return insertAtCursor(state, processed, maxLength);
}
