import { ZWNJ } from '../data.js';

// Row 4: Bottom letter row — ISIRI 9147 standard
// Normal:  Shift ظ ط ز ر ذ د پ و . / Shift
// Shifted: Shift ك ٓ ژ ٰ ZWNJ ٔ ء > < ؟ Shift

export const fourth_row = [
  { fa: 'Shift', en: 'ShiftLeft', label: 'Shift', title: 'Shift', type: 'modifier', modifierClass: 'wider' },
  { fa: 'ظ', en: 'z', label: 'ظ', title: 'Za', type: 'letter', modifierClass: '' },
  { fa: 'ط', en: 'x', label: 'ط', title: 'Ta', type: 'letter', modifierClass: '' },
  { fa: 'ز', en: 'c', label: 'ز', title: 'Ze', type: 'letter', modifierClass: '' },
  { fa: 'ر', en: 'v', label: 'ر', title: 'Re', type: 'letter', modifierClass: '' },
  { fa: 'ذ', en: 'b', label: 'ذ', title: 'Zal', type: 'letter', modifierClass: '' },
  { fa: 'د', en: 'n', label: 'د', title: 'Dal', type: 'letter', modifierClass: '' },
  { fa: 'پ', en: 'm', label: 'پ', title: 'Pe', type: 'letter', modifierClass: '' },
  { fa: 'و', en: ',', label: 'و', title: 'Vav', type: 'letter', modifierClass: '' },
  { fa: '.', en: '.', label: '.', title: 'Period', type: 'punctuation', modifierClass: '' },
  { fa: '/', en: '/', label: '/', title: 'Slash', type: 'punctuation', modifierClass: '' },
  { fa: 'Shift', en: 'ShiftRight', label: 'Shift', title: 'Shift', type: 'modifier', modifierClass: 'wider' },
];

export const shifted_fourth_row = [
  { fa: 'Shift', en: 'ShiftLeft', label: 'Shift', title: 'Shift', type: 'modifier', modifierClass: 'wider' },
  { fa: 'ك', en: 'z', label: 'ك', title: 'Arabic Kaf', type: 'letter', modifierClass: '' },
  { fa: 'ٓ', en: 'x', label: 'ٓ', title: 'Maddah above', type: 'punctuation', modifierClass: '' },
  { fa: 'ژ', en: 'c', label: 'ژ', title: 'Zhe', type: 'letter', modifierClass: '' },
  { fa: 'ٰ', en: 'v', label: 'ٰ', title: 'Superscript Alef', type: 'punctuation', modifierClass: '' },
  { fa: ZWNJ, en: 'b', label: 'ZWNJ', title: 'Zero-Width Non-Joiner (Half-space)', type: 'punctuation', modifierClass: 'compact-label' },
  { fa: 'ٔ', en: 'n', label: 'ٔ', title: 'Hamza above', type: 'punctuation', modifierClass: '' },
  { fa: 'ء', en: 'm', label: 'ء', title: 'Hamza', type: 'letter', modifierClass: '' },
  { fa: '>', en: ',', label: '>', title: 'Greater than', type: 'punctuation', modifierClass: '' },
  { fa: '<', en: '.', label: '<', title: 'Less than', type: 'punctuation', modifierClass: '' },
  { fa: '؟', en: '/', label: '؟', title: 'Arabic question mark', type: 'punctuation', modifierClass: '' },
  { fa: 'Shift', en: 'ShiftRight', label: 'Shift', title: 'Shift', type: 'modifier', modifierClass: 'wider' },
];
