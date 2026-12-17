# Changelog

## 1.0.0

### Added
- **Keyboard-only / external input mode**: Attach `<persian-keyboard>` to any existing `<input>` or `<textarea>` via `target="#selector"`, `.targetElement`, or `no-textarea`, with React/Vue/Angular-compatible native `input` events and single-line `Enter` submit handling
- **Form-Associated Custom Element**: Native `<form>` support (`ElementInternals`) with standard `.value`, `name`, `placeholder`, `rows`, `maxlength`, `required`, `checkValidity()`, `reportValidity()`, and `formResetCallback()`
- **True `FA / EN` language mode**: Dedicated toggle button on desktop and mobile plus `CapsLock` / `Alt+Shift` shortcuts, `lang-mode` attribute, and `persian-mode-change` event
- **Desktop & mobile ZWNJ (`نیم‌فاصله`) buttons** and dedicated mobile English QWERTY layers
- **Explicit theming & `::part()` styling**: `theme="auto" | "light" | "dark"` attribute and Shadow DOM `::part()` selectors (`container`, `textarea`, `keyboard`, `row`, `key`, `key-modifier`, `key-active`)
- **TypeScript declarations**: Bundled `types/index.d.ts` and `types/react.d.ts` exported in `package.json`
- **Upgraded React wrapper**: Controlled `value`, uncontrolled `defaultValue`, `onValueChange`, `targetElement` ref support, `style` forwarding, and synchronous SSR-safe registration
- **Typing UX & accessibility**: Live physical `Shift` key preview, hold-to-repeat virtual `Backspace`, Windows `Ctrl+Y` Redo, scroll-safe touch taps, `aria-pressed` on toggle keys, and accessible bilingual (`ui-lang="fa" | "en"`) help dialog with `Escape`-to-close
- **Testing & CI**: Layout integrity, Web Component DOM, SSR, and React wrapper test suites (121 tests), Biome linting, TypeScript checks, and GitHub Actions CI workflow

### Fixed
- Missing Persian letter `ج` (Jim) on the mobile keyboard
- Mobile `۱۲۳` numbers/symbols mode exiting back to letters after a single key tap
- `Ctrl/⌘+X` (Cut) immediately reverting deleted text
- SSR crashes when imported in Node/Next.js and duplicate registration errors
- Duplicate Shadow DOM rendering when re-attaching the element (e.g., React StrictMode)
- ISIRI 9147 shifted-key and corner-hint mismatches (now derived from a single source of truth)
- Standard HTML boolean attribute support (`<persian-keyboard show-english-value>` without needing `="true"`)
- Demo page `.copy-btn` overlapping code blocks

### Changed (Notable / Breaking from 0.x)
- **English mode defaults to lowercase** (`hello`, with `Shift` for `Hello`) instead of ALL CAPS
- **Pasting Latin text** (URLs, emails, English words) is now preserved as-is by default; set `convert-latin-paste` to opt into converting QWERTY Latin pastes (`sghl` → `سلام`)
- **Arabic-Indic digits (`٠–٩`)** are now normalized to Persian digits (`۰–۹`) on paste alongside Arabic `ي`/`ك` (ASCII `0–9` conversion is opt-in via `normalize-digits`)
- Legacy methods `getTextAreaValue()`, `setValue()`, and `resetValue()` remain supported as backwards-compatible aliases

## 0.2.1
- Fix CapsLock (Latin mode) to switch ALL keys to English — digits, punctuation, brackets, and all other keys now produce their English QWERTY equivalents across physical keyboard, virtual clicks, display labels, and paste

## 0.2.0

- Remove Text-to-Speech feature (no browser ships a Persian voice)
- Add GitHub Actions workflow for automated npm publishing
- Add CDN and npm install snippets to demo
- Add npm version and license badges to README

## 0.1.0

- Initial release
