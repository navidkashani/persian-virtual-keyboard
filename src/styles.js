export const STYLES = `
:host {
  display: block;
  min-width: 280px;
  font-family: var(--font-family, "Tahoma", "Arial", sans-serif);
  font-size: var(--font-size, 18px);
  direction: ltr;
  contain: layout style;

  /* Internal semantic defaults (light theme) */
  --_btn-bg: var(--button-background-color, #f0f0f3);
  --_btn-hover: var(--button-hover-background-color, #e4e4e9);
  --_btn-active: var(--button-active-background-color, #d4d4db);
  --_btn-color: var(--button-color, #1a1a2e);
  --_shifted-color: var(--button-shifted-color, #ad1457);
  --_eng-color: var(--button-eng-color, #3949ab);
  --_textarea-bg: var(--textarea-background-color, #ffffff);
  --_textarea-ro-bg: var(--textarea-background-color, #f5f5f7);
  --_border-color: #d4d4db;
  --_accent-color: #4a6cf7;
  --_accent-ring: rgba(74, 108, 247, 0.25);
}

/* Explicit dark theme */
:host([theme="dark"]) {
  --_btn-bg: var(--button-background-color, #2d2d3a);
  --_btn-hover: var(--button-hover-background-color, #3c3c4d);
  --_btn-active: var(--button-active-background-color, #4a4a5e);
  --_btn-color: var(--button-color, #e2e2ec);
  --_shifted-color: var(--button-shifted-color, #f48fb1);
  --_eng-color: var(--button-eng-color, #9fa8da);
  --_textarea-bg: var(--textarea-background-color, #1e1e2a);
  --_textarea-ro-bg: var(--textarea-background-color, #282835);
  --_border-color: #4a4a5e;
  --_accent-color: #7c8cf8;
  --_accent-ring: rgba(124, 140, 248, 0.3);
}

/* Automatic dark mode unless explicitly forced to light */
@media (prefers-color-scheme: dark) {
  :host(:not([theme="light"])) {
    --_btn-bg: var(--button-background-color, #2d2d3a);
    --_btn-hover: var(--button-hover-background-color, #3c3c4d);
    --_btn-active: var(--button-active-background-color, #4a4a5e);
    --_btn-color: var(--button-color, #e2e2ec);
    --_shifted-color: var(--button-shifted-color, #f48fb1);
    --_eng-color: var(--button-eng-color, #9fa8da);
    --_textarea-bg: var(--textarea-background-color, #1e1e2a);
    --_textarea-ro-bg: var(--textarea-background-color, #282835);
    --_border-color: #4a4a5e;
    --_accent-color: #7c8cf8;
    --_accent-ring: rgba(124, 140, 248, 0.3);
  }
}

/* ── Host Container ── */
.container {
  position: relative;
}

/* ── Textarea ── */
.textarea {
  width: 100%;
  min-height: 120px;
  resize: vertical;
  direction: rtl;
  text-align: right;
  font-family: inherit;
  font-size: inherit;
  padding: 10px;
  border: 1px solid var(--_border-color);
  border-radius: 6px;
  box-sizing: border-box;
  outline: none;
  background: var(--_textarea-bg);
  color: var(--_btn-color);
  line-height: 1.6;
}

.textarea:focus {
  border-color: var(--_accent-color);
  box-shadow: 0 0 0 2px var(--_accent-ring);
}

.textarea[disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}

.textarea[readonly] {
  background: var(--_textarea-ro-bg);
}

.textarea.hidden,
:host([no-textarea]) .textarea {
  display: none;
}

/* ── Keyboard Container ── */
.keyboard {
  margin-top: 8px;
  max-width: var(--max-keyboard-width, 800px);
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

.textarea.hidden + .keyboard,
:host([no-textarea]) .keyboard {
  margin-top: 0;
}

/* ── Keyboard Row ── */
.keyboard_row {
  display: grid;
  gap: var(--keyboard-row-gap, 4px);
  margin-bottom: var(--keyboard-row-gap, 4px);
  height: var(--row-height, 50px);
}

.keyboard_row:last-child {
  margin-bottom: 0;
}

/* Desktop grid layouts */
.keyboard_row.first_row {
  grid-template-columns: repeat(13, 1fr) 2fr;
}
.keyboard_row.second_row {
  grid-template-columns: 2fr repeat(13, 1fr);
}
.keyboard_row.third_row {
  grid-template-columns: 2.2fr repeat(11, 1fr) 2.2fr;
}
.keyboard_row.fourth_row {
  grid-template-columns: 2.5fr repeat(10, 1fr) 2.5fr;
}
.keyboard_row.fifth_row {
  grid-template-columns: 1.2fr 2fr 8.8fr 1.6fr;
}

/* Mobile Persian grid layouts */
.keyboard_row.first_row_mobile_fa,
.keyboard_row.second_row_mobile_fa,
.keyboard_row.third_row_mobile_fa {
  grid-template-columns: repeat(11, 1fr);
}
.keyboard_row.fourth_row_mobile {
  grid-template-columns: 1.6fr 1.3fr 1.5fr 4.4fr 1.6fr;
}

/* Mobile Symbols & English grid layouts */
.keyboard_row.first_row_mobile,
.keyboard_row.second_row_mobile {
  grid-template-columns: repeat(10, 1fr);
}
.keyboard_row.third_row_mobile {
  grid-template-columns: repeat(11, 1fr);
}
.keyboard_row.second_row_mobile_en {
  grid-template-columns: repeat(9, 1fr);
  padding: 0 4%;
}
.keyboard_row.third_row_mobile_en {
  grid-template-columns: 1.4fr repeat(7, 1fr) 1.4fr;
}
.keyboard_row.fourth_row_mobile_en {
  grid-template-columns: 1.6fr 1.3fr 4.8fr 1.1fr 1.6fr;
}

/* ── Button Base ── */
.button {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  height: 100%;
  min-width: 0;
  border: 1px solid transparent;
  border-radius: var(--border-radius, 6px);
  background: var(--_btn-bg);
  color: var(--_btn-color);
  font-family: inherit;
  font-size: inherit;
  cursor: pointer;
  padding: 0;
  margin: 0;
  outline: none;
  transition: background-color 0.1s ease;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.button:hover {
  background: var(--_btn-hover);
}

.button:active,
.button.active {
  background: var(--_btn-active);
}

.button:focus-visible {
  box-shadow: 0 0 0 2px var(--_accent-color);
}

.button[disabled] {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

/* ── Key Labels ── */
.button_value {
  margin: 0;
  font-size: 1em;
  line-height: 1;
}

.button.compact-label .button_value {
  font-size: 0.6em;
  letter-spacing: 0.02em;
}

.shifted_value {
  position: absolute;
  top: 3px;
  right: 5px;
  font-size: 0.55em;
  color: var(--_shifted-color);
  line-height: 1;
  pointer-events: none;
}

.english_value {
  position: absolute;
  top: 3px;
  left: 5px;
  font-size: 0.55em;
  color: var(--_eng-color);
  line-height: 1;
  pointer-events: none;
}

/* ── Modifier Keys ── */
.button.wider {
  font-size: 0.72em;
}

.button.space {
  font-size: 0.72em;
}

.button.info {
  font-size: 0.85em;
}

.button.capslock-active,
.button.lang-active,
.button.shift-active {
  background: var(--_btn-active);
  box-shadow: inset 0 0 0 2px var(--_accent-color);
}

/* ── Key Highlight Animation ── */
@keyframes key-flash {
  0% { background: var(--_btn-active); }
  100% { background: var(--_btn-bg); }
}

.button.highlight {
  animation: key-flash 0.28s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .button.highlight {
    animation: none;
    background: var(--_btn-active);
  }
}

/* ── Disabled / Readonly States ── */
:host([disabled]) .keyboard {
  opacity: 0.4;
  pointer-events: none;
}

:host([readonly]) .keyboard {
  opacity: 0.6;
  pointer-events: none;
}

/* ── Help Modal ── */
.help-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
  z-index: 10;
}

.help-dialog {
  background: var(--_textarea-bg);
  color: var(--_btn-color);
  border: 1px solid var(--_border-color);
  border-radius: 10px;
  padding: 20px;
  max-width: 400px;
  width: 90%;
  font-size: 0.85em;
  direction: rtl;
  text-align: right;
  line-height: 1.8;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
}

.help-dialog[dir="ltr"] {
  direction: ltr;
  text-align: left;
}

.help-dialog h3 {
  margin: 0 0 10px;
  font-size: 1.1em;
}

.help-dialog p {
  margin: 4px 0;
}

.help-dialog kbd {
  background: var(--_btn-bg);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9em;
  border: 1px solid var(--_border-color);
}

.help-dialog .close-btn {
  display: block;
  margin: 12px auto 0;
  padding: 6px 20px;
  border: 1px solid var(--_border-color);
  border-radius: 6px;
  background: var(--_btn-bg);
  color: var(--_btn-color);
  cursor: pointer;
  font-family: inherit;
}

.help-dialog .close-btn:hover {
  background: var(--_btn-hover);
}

/* ── Print ── */
@media print {
  .keyboard {
    display: none !important;
  }
}

/* ── Forced Colors (High Contrast) ── */
@media (forced-colors: active) {
  .button {
    border: 1px solid ButtonText;
  }
}
`;
