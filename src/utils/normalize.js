import { NORMALIZATION_MAP, ASCII_DIGIT_MAP } from '../constants/data.js';

/**
 * Normalize Arabic-form characters and Arabic-Indic digits to Persian equivalents.
 * - Arabic Yeh (U+064A) → Persian Yeh (U+06CC)
 * - Arabic Kaf (U+0643) → Persian Keheh (U+06A9)
 * - Arabic-Indic digits (٠–٩) → Persian digits (۰–۹)
 * Optionally converts ASCII digits (0–9) → Persian digits (۰–۹).
 *
 * @param {string} text
 * @param {{ normalizeAsciiDigits?: boolean }} [options]
 * @returns {string}
 */
export function normalizePersian(text, options = {}) {
  const { normalizeAsciiDigits = false } = options;
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (NORMALIZATION_MAP[ch]) {
      result += NORMALIZATION_MAP[ch];
    } else if (normalizeAsciiDigits && ASCII_DIGIT_MAP[ch]) {
      result += ASCII_DIGIT_MAP[ch];
    } else {
      result += ch;
    }
  }
  return result;
}
