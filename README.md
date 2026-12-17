# Persian Virtual Keyboard

[![npm version](https://img.shields.io/npm/v/persian-virtual-keyboard)](https://www.npmjs.com/package/persian-virtual-keyboard)
[![CI](https://github.com/navidkashani/persian-virtual-keyboard/actions/workflows/ci.yml/badge.svg)](https://github.com/navidkashani/persian-virtual-keyboard/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/persian-virtual-keyboard)](./LICENSE)

**[Live Interactive Demo →](https://navidkashani.github.io/persian-virtual-keyboard/)**

A zero-dependency vanilla Web Component for typing Persian (Farsi) text in the browser. Implements the official **ISIRI 9147** standard keyboard layout, with full **TypeScript** definitions and an optional **React** wrapper.

## Features

- **Zero runtime dependencies** — vanilla `HTMLElement` + Shadow DOM + SSR-safe
- **Official ISIRI 9147** standard Persian keyboard layout (single-source-of-truth shifted hints)
- **Built-in textarea OR keyboard-only mode** — attach to any existing `<input>` / `<textarea>` via `target` or `.targetElement`
- **Form-Associated Custom Element** — works natively inside `<form>` (`name`, `value`, `required`, `FormData`, reset & validation)
- **FA / EN language toggle** — lowercase English by default, `Shift` for uppercase; toggle via `EN`/`فا` key, `CapsLock`, or `Alt+Shift`
- **ZWNJ (نیم‌فاصله) support** — dedicated key on desktop & mobile, plus `Shift+Space` and `Shift+B`
- **Physical keyboard interception** — type Persian using any QWERTY keyboard with live Shift preview & key-press highlight
- **Responsive mobile layout (< 600px)** — all 32 Persian letters, sticky `۱۲۳` numbers/symbols layer, mobile English QWERTY, scroll-safe touch taps, hold-to-repeat Backspace
- **Safe paste & normalization** — preserves URLs/emails/Latin text by default, normalizes Arabic `ي`/`ك` and Arabic-Indic digits (`٠–٩` → `۰–۹`), plus opt-in `convert-latin-paste`
- **Undo / Redo** — word-level grouping (50-entry stack), `Ctrl/⌘+Z`, `Ctrl/⌘+Shift+Z`, and Windows `Ctrl+Y`
- **Theming & dark mode** — `theme="auto" | "light" | "dark"`, CSS custom properties, and `::part()` selectors
- **TypeScript + React** — bundled `.d.ts` declarations and controlled/uncontrolled React wrapper

## Installation

### npm
```bash
npm install persian-virtual-keyboard
```

### CDN (jsDelivr)
```html
<script type="module" src="https://cdn.jsdelivr.net/npm/persian-virtual-keyboard/dist/persian-keyboard.js"></script>
```

## Usage

### Standalone Editor (HTML / ES Module)

```javascript
import 'persian-virtual-keyboard';
```

```html
<persian-keyboard
  show-english-value
  show-shifted-value
  placeholder="اینجا بنویسید..."
></persian-keyboard>
```

### Keyboard-Only Mode (Attach to Existing `<input>` / `<textarea>`)

```html
<input id="search" type="search" placeholder="جستجو..." />
<persian-keyboard target="#search" show-english-value></persian-keyboard>
```

Or switch targets dynamically via JavaScript:

```javascript
const kb = document.querySelector('persian-keyboard');
kb.targetElement = document.querySelector('#other-input');
```

### Native `<form>` Integration

```html
<form id="profile-form">
  <persian-keyboard name="bio" required placeholder="بیوگرافی..."></persian-keyboard>
  <button type="submit">Submit</button>
</form>
```

### React (Controlled or Uncontrolled)

```tsx
import { useState } from 'react';
import { PersianKeyboard } from 'persian-virtual-keyboard/react';

function App() {
  const [text, setText] = useState('');

  return (
    <PersianKeyboard
      value={text}
      onValueChange={setText}
      showEnglishValue
      showShiftedValue
      theme="auto"
      placeholder="اینجا بنویسید..."
    />
  );
}
```

## Attributes

| Attribute             | Type                        | Default | Description                                                     |
| --------------------- | --------------------------- | ------- | --------------------------------------------------------------- |
| `value`               | `string`                    | `""`    | Initial or updated text value                                   |
| `placeholder`         | `string`                    | `""`    | Placeholder for built-in textarea                               |
| `rows`                | `number`                    | `5`     | Visible rows for built-in textarea                              |
| `maxlength`           | `number`                    | —       | Maximum character length                                        |
| `name`                | `string`                    | —       | Form field name for `<form>` submission                         |
| `required`            | `boolean`                   | `false` | Marks field as required for constraint validation               |
| `disabled`            | `boolean`                   | `false` | Disables all interaction                                        |
| `readonly`            | `boolean`                   | `false` | Text visible & selectable, not editable                         |
| `show-english-value`  | `boolean`                   | `false` | Show QWERTY key labels on desktop keys                          |
| `show-shifted-value`  | `boolean`                   | `false` | Show shifted character labels on desktop keys                   |
| `theme`               | `'auto' \| 'light' \| 'dark'` | `'auto'` | Explicit theme override (`auto` follows `prefers-color-scheme`) |
| `lang-mode`           | `'fa' \| 'en'`              | `'fa'`  | Active input language                                           |
| `target`              | `string`                    | —       | CSS selector of an external `<input>` / `<textarea>` to control |
| `no-textarea`         | `boolean`                   | `false` | Hide built-in textarea (keyboard-only)                          |
| `convert-latin-paste` | `boolean`                   | `false` | Opt-in: convert Latin-only pasted text (`sghl` → `سلام`)        |
| `normalize-digits`    | `boolean`                   | `false` | Opt-in: convert ASCII digits `0–9` to Persian `۰–۹` on paste    |
| `ui-lang`             | `'fa' \| 'en'`              | `'fa'`  | Language of the shortcuts help dialog                           |

## JavaScript API

```javascript
const kb = document.querySelector('persian-keyboard');

kb.value;               // Get current text (standard property)
kb.value = 'سلام';      // Set text programmatically
kb.langMode = 'en';     // Switch between 'fa' and 'en'
kb.theme = 'dark';      // Switch between 'auto', 'light', 'dark'
kb.targetElement = el;  // Attach to external <input> / <textarea> (or null)
kb.checkValidity();     // Form constraint validation
kb.resetValue();        // Clear all text & reset undo history
kb.focus();             // Focus active input
kb.blur();              // Blur active input

// Backwards-compatible v0.x aliases:
kb.getTextAreaValue();
kb.setValue('سلام');
```

## Events

```javascript
kb.addEventListener('persian-input', (e) => {
  console.log(e.detail.char);           // Character inserted
  console.log(e.detail.cursorPosition); // Cursor position
});

kb.addEventListener('persian-change', (e) => {
  console.log(e.detail.value);          // Full text content
});

kb.addEventListener('persian-submit', (e) => {
  console.log(e.detail.value);          // Text when Enter is pressed
});

kb.addEventListener('persian-mode-change', (e) => {
  console.log(e.detail.langMode);       // 'fa' | 'en'
});
```

## Theming & `::part()` Styling

Customize via CSS custom properties:

```css
persian-keyboard {
  --button-background-color: #f0f0f3;
  --button-active-background-color: #d4d4db;
  --button-hover-background-color: #e4e4e9;
  --button-color: #1a1a2e;
  --button-shifted-color: #ad1457;
  --button-eng-color: #3949ab;
  --font-size: 18px;
  --row-height: 50px;
  --max-keyboard-width: 800px;
  --textarea-background-color: #ffffff;
  --font-family: "Tahoma", "Arial", sans-serif;
  --border-radius: 6px;
  --keyboard-row-gap: 4px;
}
```

Or style internal Shadow DOM parts directly:

```css
persian-keyboard::part(textarea) { border-radius: 12px; }
persian-keyboard::part(key) { font-weight: 500; }
persian-keyboard::part(key-active) { outline: 2px solid #4a6cf7; }
```

Available parts: `container`, `textarea`, `keyboard`, `row`, `key`, `key-modifier`, `key-active`.

## Keyboard Shortcuts

| Shortcut                       | Action                                   |
| ------------------------------ | ---------------------------------------- |
| `Shift+Space` / `Shift+B`      | Insert Half-Space (ZWNJ)                 |
| `CapsLock` / `Alt+Shift`       | Toggle Persian / English mode            |
| `Ctrl/⌘+Z`                     | Undo                                     |
| `Ctrl/⌘+Shift+Z` / `Ctrl+Y`    | Redo                                     |
| `Ctrl/⌘+A / C / V / X`         | Select all / Copy / Paste / Cut          |

## Development

```bash
npm install          # Install devDependencies
npm run dev          # Dev server at localhost:5173
npm run check        # Lint + TypeScript check + Tests + Build
npm run build:demo   # Build GitHub Pages demo
```

## Browser Support

Modern evergreen browsers — last 2 versions of Chrome, Firefox, Safari, and Edge.

## License

MIT
