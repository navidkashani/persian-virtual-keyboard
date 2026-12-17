/** Zero-Width Non-Joiner (نیم‌فاصله) */
export const ZWNJ = '\u200C';

/** Zero-Width Joiner */
export const ZWJ = '\u200D';

/**
 * Normalize Arabic-form letters and Arabic-Indic digits to Persian equivalents:
 * - Arabic Yeh (U+064A) → Persian Yeh (U+06CC)
 * - Arabic Kaf (U+0643) → Persian Keheh (U+06A9)
 * - Arabic-Indic digits (U+0660–U+0669) → Persian digits (U+06F0–U+06F9)
 */
export const NORMALIZATION_MAP = {
  '\u064A': '\u06CC', // ي → ی
  '\u0643': '\u06A9', // ك → ک
  '\u0660': '۰',
  '\u0661': '۱',
  '\u0662': '۲',
  '\u0663': '۳',
  '\u0664': '۴',
  '\u0665': '۵',
  '\u0666': '۶',
  '\u0667': '۷',
  '\u0668': '۸',
  '\u0669': '۹',
};

/** ASCII digits → Persian digits (opt-in via normalize-digits) */
export const ASCII_DIGIT_MAP = {
  '0': '۰',
  '1': '۱',
  '2': '۲',
  '3': '۳',
  '4': '۴',
  '5': '۵',
  '6': '۶',
  '7': '۷',
  '8': '۸',
  '9': '۹',
};

/** Complete 32-letter Persian alphabet */
export const PERSIAN_ALPHABET = [
  'ا', 'ب', 'پ', 'ت', 'ث', 'ج', 'چ', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'ژ',
  'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ک', 'گ', 'ل', 'م',
  'ن', 'و', 'ه', 'ی',
];
