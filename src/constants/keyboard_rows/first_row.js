import { ZWJ } from '../data.js';

// Row 1: Numbers row — ISIRI 9147 standard
// Normal:  ZWJ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹ ۰ - = Backspace
// Shifted: ÷   ! ٬ ٫ ﷼ ٪ × ، * ) ( ـ + Backspace

export const first_row = [
  { fa: ZWJ, en: '`', label: 'ZWJ', title: 'Zero-Width Joiner (ZWJ)', type: 'punctuation', modifierClass: 'compact-label' },
  { fa: '۱', en: '1', label: '۱', title: 'Persian 1', type: 'number', modifierClass: '' },
  { fa: '۲', en: '2', label: '۲', title: 'Persian 2', type: 'number', modifierClass: '' },
  { fa: '۳', en: '3', label: '۳', title: 'Persian 3', type: 'number', modifierClass: '' },
  { fa: '۴', en: '4', label: '۴', title: 'Persian 4', type: 'number', modifierClass: '' },
  { fa: '۵', en: '5', label: '۵', title: 'Persian 5', type: 'number', modifierClass: '' },
  { fa: '۶', en: '6', label: '۶', title: 'Persian 6', type: 'number', modifierClass: '' },
  { fa: '۷', en: '7', label: '۷', title: 'Persian 7', type: 'number', modifierClass: '' },
  { fa: '۸', en: '8', label: '۸', title: 'Persian 8', type: 'number', modifierClass: '' },
  { fa: '۹', en: '9', label: '۹', title: 'Persian 9', type: 'number', modifierClass: '' },
  { fa: '۰', en: '0', label: '۰', title: 'Persian 0', type: 'number', modifierClass: '' },
  { fa: '-', en: '-', label: '-', title: 'Minus', type: 'punctuation', modifierClass: '' },
  { fa: '=', en: '=', label: '=', title: 'Equals', type: 'punctuation', modifierClass: '' },
  { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: 'wider' },
];

export const shifted_first_row = [
  { fa: '÷', en: '`', label: '÷', title: 'Division sign', type: 'punctuation', modifierClass: '' },
  { fa: '!', en: '1', label: '!', title: 'Exclamation mark', type: 'punctuation', modifierClass: '' },
  { fa: '٬', en: '2', label: '٬', title: 'Thousands separator', type: 'punctuation', modifierClass: '' },
  { fa: '٫', en: '3', label: '٫', title: 'Decimal separator', type: 'punctuation', modifierClass: '' },
  { fa: '﷼', en: '4', label: '﷼', title: 'Rial sign', type: 'punctuation', modifierClass: '' },
  { fa: '٪', en: '5', label: '٪', title: 'Arabic percent', type: 'punctuation', modifierClass: '' },
  { fa: '×', en: '6', label: '×', title: 'Multiplication sign', type: 'punctuation', modifierClass: '' },
  { fa: '،', en: '7', label: '،', title: 'Persian comma', type: 'punctuation', modifierClass: '' },
  { fa: '*', en: '8', label: '*', title: 'Asterisk', type: 'punctuation', modifierClass: '' },
  { fa: ')', en: '9', label: ')', title: 'Right parenthesis', type: 'punctuation', modifierClass: '' },
  { fa: '(', en: '0', label: '(', title: 'Left parenthesis', type: 'punctuation', modifierClass: '' },
  { fa: 'ـ', en: '-', label: 'ـ', title: 'Tatweel (Kashida)', type: 'punctuation', modifierClass: '' },
  { fa: '+', en: '=', label: '+', title: 'Plus', type: 'punctuation', modifierClass: '' },
  { fa: 'Backspace', en: 'Backspace', label: '⌫', title: 'Backspace', type: 'modifier', modifierClass: 'wider' },
];
