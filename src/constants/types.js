/**
 * @typedef {Object} KeyButton
 * @property {string} fa - Character or modifier action identifier
 * @property {string} en - QWERTY key identifier that maps to this position
 * @property {string} label - Primary display label on the key
 * @property {string} title - Accessibility label / tooltip
 * @property {string} [shifted] - Shifted preview label (auto-populated from shifted row)
 * @property {'letter'|'number'|'punctuation'|'modifier'} type
 * @property {string} [modifierClass] - Optional CSS classes
 */

/**
 * @typedef {Object} ButtonGroup
 * @property {string} name - CSS class name for the row
 * @property {KeyButton[]} buttons - Array of key buttons in this row
 */

/**
 * @typedef {'fa' | 'en'} LangMode
 */

/**
 * @typedef {'letters' | 'shift' | 'symbols'} MobileLayer
 */

/**
 * @typedef {Object} KeyboardState
 * @property {string} textValue - Current text value
 * @property {number} selectionStart - Selection start position
 * @property {number} selectionEnd - Selection end position
 * @property {LangMode} langMode - Active language mode ('fa' or 'en')
 * @property {boolean} capsLock - Legacy alias synced with langMode === 'en'
 * @property {boolean} shift - Virtual shift key state
 * @property {MobileLayer} mobileLayer - Active mobile keyboard layer
 * @property {Array<{text: string, cursor: number}>} history - Undo/redo stack
 * @property {number} historyIndex - Position in undo/redo stack
 * @property {number} lastInputTime - Timestamp of last character input
 * @property {boolean} groupOpen - Whether current undo group is open
 */

export {};
