// Row 3: Home letter row — ISIRI 9147 standard
// Normal:  FA/EN ش س ی ب ل ا ت ن م ک گ Enter
// Shifted: FA/EN ؤ ئ ي إ أ آ ة » « : ؛ Enter

export const third_row = [
  { fa: 'CapsLock', en: 'CapsLock', label: 'فا / EN', title: 'Toggle Persian / English (CapsLock)', type: 'modifier', modifierClass: 'wider' },
  { fa: 'ش', en: 'a', label: 'ش', title: 'Shin', type: 'letter', modifierClass: '' },
  { fa: 'س', en: 's', label: 'س', title: 'Sin', type: 'letter', modifierClass: '' },
  { fa: 'ی', en: 'd', label: 'ی', title: 'Ye', type: 'letter', modifierClass: '' },
  { fa: 'ب', en: 'f', label: 'ب', title: 'Be', type: 'letter', modifierClass: '' },
  { fa: 'ل', en: 'g', label: 'ل', title: 'Lam', type: 'letter', modifierClass: '' },
  { fa: 'ا', en: 'h', label: 'ا', title: 'Alef', type: 'letter', modifierClass: '' },
  { fa: 'ت', en: 'j', label: 'ت', title: 'Te', type: 'letter', modifierClass: '' },
  { fa: 'ن', en: 'k', label: 'ن', title: 'Nun', type: 'letter', modifierClass: '' },
  { fa: 'م', en: 'l', label: 'م', title: 'Mim', type: 'letter', modifierClass: '' },
  { fa: 'ک', en: ';', label: 'ک', title: 'Kaf', type: 'letter', modifierClass: '' },
  { fa: 'گ', en: "'", label: 'گ', title: 'Gaf', type: 'letter', modifierClass: '' },
  { fa: 'Enter', en: 'Enter', label: 'Enter', title: 'Enter', type: 'modifier', modifierClass: 'wider' },
];

export const shifted_third_row = [
  { fa: 'CapsLock', en: 'CapsLock', label: 'فا / EN', title: 'Toggle Persian / English (CapsLock)', type: 'modifier', modifierClass: 'wider' },
  { fa: 'ؤ', en: 'a', label: 'ؤ', title: 'Waw with Hamza', type: 'letter', modifierClass: '' },
  { fa: 'ئ', en: 's', label: 'ئ', title: 'Yeh with Hamza', type: 'letter', modifierClass: '' },
  { fa: 'ي', en: 'd', label: 'ي', title: 'Arabic Yeh', type: 'letter', modifierClass: '' },
  { fa: 'إ', en: 'f', label: 'إ', title: 'Alef with Hamza below', type: 'letter', modifierClass: '' },
  { fa: 'أ', en: 'g', label: 'أ', title: 'Alef with Hamza above', type: 'letter', modifierClass: '' },
  { fa: 'آ', en: 'h', label: 'آ', title: 'Alef with Madda', type: 'letter', modifierClass: '' },
  { fa: 'ة', en: 'j', label: 'ة', title: 'Teh Marbuta', type: 'letter', modifierClass: '' },
  { fa: '»', en: 'k', label: '»', title: 'Right guillemet', type: 'punctuation', modifierClass: '' },
  { fa: '«', en: 'l', label: '«', title: 'Left guillemet', type: 'punctuation', modifierClass: '' },
  { fa: ':', en: ';', label: ':', title: 'Colon', type: 'punctuation', modifierClass: '' },
  { fa: '؛', en: "'", label: '؛', title: 'Arabic semicolon', type: 'punctuation', modifierClass: '' },
  { fa: 'Enter', en: 'Enter', label: 'Enter', title: 'Enter', type: 'modifier', modifierClass: 'wider' },
];
