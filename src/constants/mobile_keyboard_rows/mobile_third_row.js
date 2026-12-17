// Mobile Row 3
// Letters (11): ⇧ چ ظ ط ز ر ذ د پ و ⌫
// Shift   (11): ⇧ { ك ٓ ژ ٰ ٔ ء ، . ⌫
// Symbols (11): - / : _ + = * ٪ × ÷ ⌫

export const mobile_third_row = [
  { fa: 'Shift', en: 'ShiftLeft', label: '⇧', title: 'Shift (extra Persian letters & diacritics)', type: 'modifier', modifierClass: '' },
  { fa: 'چ', en: ']', label: 'چ', title: 'Che', type: 'letter', modifierClass: '' },
  { fa: 'ظ', en: 'z', label: 'ظ', title: 'Za', type: 'letter', modifierClass: '' },
  { fa: 'ط', en: 'x', label: 'ط', title: 'Ta', type: 'letter', modifierClass: '' },
  { fa: 'ز', en: 'c', label: 'ز', title: 'Ze', type: 'letter', modifierClass: '' },
  { fa: 'ر', en: 'v', label: 'ر', title: 'Re', type: 'letter', modifierClass: '' },
  { fa: 'ذ', en: 'b', label: 'ذ', title: 'Zal', type: 'letter', modifierClass: '' },
  { fa: 'د', en: 'n', label: 'د', title: 'Dal', type: 'letter', modifierClass: '' },
  { fa: 'پ', en: 'm', label: 'پ', title: 'Pe', type: 'letter', modifierClass: '' },
  { fa: 'و', en: ',', label: 'و', title: 'Vav', type: 'letter', modifierClass: '' },
  { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: '' },
];

export const shifted_mobile_third_row = [
  { fa: 'Shift', en: 'ShiftLeft', label: '⇧', title: 'Shift', type: 'modifier', modifierClass: 'shift-active' },
  { fa: '{', en: ']', label: '{', title: 'Left brace', type: 'punctuation', modifierClass: '' },
  { fa: 'ك', en: 'z', label: 'ك', title: 'Arabic Kaf', type: 'letter', modifierClass: '' },
  { fa: 'ٓ', en: 'x', label: 'ٓ', title: 'Maddah above', type: 'punctuation', modifierClass: '' },
  { fa: 'ژ', en: 'c', label: 'ژ', title: 'Zhe', type: 'letter', modifierClass: '' },
  { fa: 'ٰ', en: 'v', label: 'ٰ', title: 'Superscript Alef', type: 'punctuation', modifierClass: '' },
  { fa: 'ٔ', en: 'n', label: 'ٔ', title: 'Hamza above', type: 'punctuation', modifierClass: '' },
  { fa: 'ء', en: 'm', label: 'ء', title: 'Hamza', type: 'letter', modifierClass: '' },
  { fa: '،', en: '7', label: '،', title: 'Persian comma', type: 'punctuation', modifierClass: '' },
  { fa: '.', en: '.', label: '.', title: 'Period', type: 'punctuation', modifierClass: '' },
  { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: '' },
];

export const symbols_mobile_third_row = [
  { fa: '-', en: '-', label: '-', title: 'Minus', type: 'punctuation', modifierClass: '' },
  { fa: '/', en: '/', label: '/', title: 'Slash', type: 'punctuation', modifierClass: '' },
  { fa: ':', en: ';', label: ':', title: 'Colon', type: 'punctuation', modifierClass: '' },
  { fa: 'ـ', en: '-', label: 'ـ', title: 'Tatweel (Kashida)', type: 'punctuation', modifierClass: '' },
  { fa: '+', en: '=', label: '+', title: 'Plus', type: 'punctuation', modifierClass: '' },
  { fa: '=', en: '=', label: '=', title: 'Equals', type: 'punctuation', modifierClass: '' },
  { fa: '*', en: '8', label: '*', title: 'Asterisk', type: 'punctuation', modifierClass: '' },
  { fa: '٪', en: '5', label: '٪', title: 'Arabic percent', type: 'punctuation', modifierClass: '' },
  { fa: '×', en: '6', label: '×', title: 'Multiplication sign', type: 'punctuation', modifierClass: '' },
  { fa: '÷', en: '`', label: '÷', title: 'Division sign', type: 'punctuation', modifierClass: '' },
  { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: '' },
];
