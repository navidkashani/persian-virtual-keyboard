// Row 5: Control row
// Info, ZWNJ (Half-space), Space, FA/EN language toggle

export const fifth_row = [
  { fa: 'Info', en: 'Info', label: 'ℹ', title: 'Keyboard shortcuts help', type: 'modifier', modifierClass: 'info' },
  { fa: 'ZWNJ', en: 'ZWNJ', label: 'نیم‌فاصله', title: 'Half-Space (ZWNJ — Shift+Space)', type: 'modifier', modifierClass: 'wider zwnj' },
  { fa: ' ', en: 'Space', label: 'فاصله', title: 'Space (Shift+Space for ZWNJ)', type: 'modifier', modifierClass: 'space' },
  { fa: 'LangToggle', en: 'LangToggle', label: 'EN', title: 'Switch Persian / English', type: 'modifier', modifierClass: 'wider lang-toggle' },
];

export const shifted_fifth_row = fifth_row;
