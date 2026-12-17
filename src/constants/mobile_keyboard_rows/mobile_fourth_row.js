// Mobile Row 4: Control row (5 keys)
// Normal/Shift: ۱۲۳ | EN | نیم‌فاصله | Space | ↵
// Symbols:      ابت | EN | نیم‌فاصله | Space | ↵

export const mobile_fourth_row = [
  { fa: 'NumberToggle', en: 'NumberToggle', label: '۱۲۳', title: 'Switch to numbers and symbols', type: 'modifier', modifierClass: 'wider' },
  { fa: 'LangToggle', en: 'LangToggle', label: 'EN', title: 'Switch to English', type: 'modifier', modifierClass: 'wider lang-toggle' },
  { fa: 'ZWNJ', en: 'ZWNJ', label: '‌⎵', title: 'Half-Space (ZWNJ)', type: 'modifier', modifierClass: 'wider zwnj' },
  { fa: ' ', en: 'Space', label: 'فاصله', title: 'Space', type: 'modifier', modifierClass: 'space' },
  { fa: 'Enter', en: 'Enter', label: '↵', title: 'Enter', type: 'modifier', modifierClass: 'wider' },
];

export const shifted_mobile_fourth_row = mobile_fourth_row;

export const symbols_mobile_fourth_row = [
  { fa: 'LetterToggle', en: 'LetterToggle', label: 'ابت', title: 'Switch to Persian letters', type: 'modifier', modifierClass: 'wider' },
  { fa: 'LangToggle', en: 'LangToggle', label: 'EN', title: 'Switch to English', type: 'modifier', modifierClass: 'wider lang-toggle' },
  { fa: 'ZWNJ', en: 'ZWNJ', label: '‌⎵', title: 'Half-Space (ZWNJ)', type: 'modifier', modifierClass: 'wider zwnj' },
  { fa: ' ', en: 'Space', label: 'فاصله', title: 'Space', type: 'modifier', modifierClass: 'space' },
  { fa: 'Enter', en: 'Enter', label: '↵', title: 'Enter', type: 'modifier', modifierClass: 'wider' },
];
