import { STYLES } from './styles.js';
import {
  desktop_button_groups,
  shifted_desktop_button_groups,
  mobile_button_groups,
  shifted_mobile_button_groups,
  symbols_mobile_button_groups,
  mobile_en_button_groups,
  shifted_mobile_en_button_groups,
  symbols_mobile_en_button_groups,
  getEnFromCode,
  getLatinFromEn,
} from './constants/layout.js';
import { taskMaster } from './factories/index.js';
import { keyboardFactory } from './factories/keyboard.js';
import { letterFactory } from './factories/letter.js';
import { deleteSelection } from './factories/backspace.js';
import { pasteFactory } from './factories/paste.js';
import { pushHistory } from './factories/history.js';
import { TargetAdapter, isEditableTarget } from './target-adapter.js';

const BaseHTMLElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

let cachedSheet = null;
function getStyleSheet() {
  if (cachedSheet) return cachedSheet;
  if (typeof CSSStyleSheet !== 'undefined') {
    try {
      const s = new CSSStyleSheet();
      if (typeof s.replaceSync === 'function') {
        s.replaceSync(STYLES);
        cachedSheet = s;
        return cachedSheet;
      }
    } catch {
      // Fallback to <style> element for environments without constructable stylesheets
    }
  }
  return null;
}

function createInitialState(langMode = 'fa') {
  return {
    textValue: '',
    selectionStart: 0,
    selectionEnd: 0,
    langMode,
    capsLock: langMode === 'en',
    shift: false,
    mobileLayer: 'letters',
    history: [{ text: '', cursor: 0 }],
    historyIndex: 0,
    lastInputTime: 0,
    groupOpen: false,
  };
}

const HELP_STRINGS = {
  fa: {
    dir: 'rtl',
    title: 'راهنمای کلیدهای میانبر',
    close: 'بستن',
    items: [
      ['<kbd>Shift</kbd> + <kbd>Space</kbd>', 'نیم‌فاصله (ZWNJ)'],
      ['<kbd>CapsLock</kbd> / <kbd>EN</kbd>', 'تغییر زبان فارسی / انگلیسی'],
      ['<kbd>Ctrl/⌘</kbd> + <kbd>Z</kbd>', 'واگرد (Undo)'],
      ['<kbd>Ctrl/⌘</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> / <kbd>Ctrl</kbd> + <kbd>Y</kbd>', 'بازگرد (Redo)'],
      ['<kbd>Ctrl/⌘</kbd> + <kbd>A</kbd> / <kbd>C</kbd> / <kbd>V</kbd> / <kbd>X</kbd>', 'انتخاب همه / کپی / چسباندن / برش'],
    ],
  },
  en: {
    dir: 'ltr',
    title: 'Keyboard Shortcuts',
    close: 'Close',
    items: [
      ['<kbd>Shift</kbd> + <kbd>Space</kbd>', 'Insert Half-Space (ZWNJ)'],
      ['<kbd>CapsLock</kbd> / <kbd>EN</kbd>', 'Toggle Persian / English mode'],
      ['<kbd>Ctrl/⌘</kbd> + <kbd>Z</kbd>', 'Undo'],
      ['<kbd>Ctrl/⌘</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> / <kbd>Ctrl</kbd> + <kbd>Y</kbd>', 'Redo'],
      ['<kbd>Ctrl/⌘</kbd> + <kbd>A</kbd> / <kbd>C</kbd> / <kbd>V</kbd> / <kbd>X</kbd>', 'Select All / Copy / Paste / Cut'],
    ],
  },
};

const TOUCH_MOVE_THRESHOLD = 12;
const BACKSPACE_REPEAT_DELAY = 400;
const BACKSPACE_REPEAT_INTERVAL = 55;

class PersianKeyboard extends BaseHTMLElement {
  static formAssociated = true;

  static get observedAttributes() {
    return [
      'show-english-value',
      'show-shifted-value',
      'disabled',
      'readonly',
      'placeholder',
      'rows',
      'maxlength',
      'name',
      'required',
      'value',
      'theme',
      'lang-mode',
      'target',
      'no-textarea',
      'convert-latin-paste',
      'normalize-digits',
      'ui-lang',
    ];
  }

  #state = createInitialState();
  #internals = null;
  #domBuilt = false;
  #ac = null;
  #targetAc = null;
  #resizeObserver = null;
  #container = null;
  #textarea = null;
  #keyboardContainer = null;
  #adapter = null;
  #externalTarget = null;
  /** @type {Map<string, HTMLButtonElement[]>} */
  #keyRefs = new Map();
  /** @type {Map<HTMLButtonElement, import('./constants/types.js').KeyButton>} */
  #buttonData = new Map();
  #isMobile = false;
  #physicalShift = false;
  #showHelp = false;
  #helpOverlay = null;
  #pendingTouch = null;
  #repeatDelayTimer = null;
  #repeatIntervalTimer = null;
  #defaultValue = '';

  constructor() {
    super();
    if (typeof this.attachShadow === 'function') {
      this.attachShadow({ mode: 'open', delegatesFocus: true });
    }
    if (typeof this.attachInternals === 'function') {
      try {
        this.#internals = this.attachInternals();
      } catch {
        this.#internals = null;
      }
    }
  }

  connectedCallback() {
    if (!this.shadowRoot) return;

    if (!this.#domBuilt) {
      this.#mountShadowDOM();
      this.#domBuilt = true;
    }

    // Abort any stale listeners before attaching fresh ones
    this.#ac?.abort();
    this.#ac = new AbortController();
    const signal = this.#ac.signal;

    // Sync initial attributes
    const initialLang = this.getAttribute('lang-mode');
    if (initialLang === 'en' || initialLang === 'fa') {
      this.#state.langMode = initialLang;
      this.#state.capsLock = initialLang === 'en';
    }

    const initialValue = this.getAttribute('value');
    if (initialValue !== null && this.#state.textValue === '') {
      this.#defaultValue = initialValue;
      this.#state.textValue = initialValue;
      this.#state.selectionStart = initialValue.length;
      this.#state.selectionEnd = initialValue.length;
      this.#state.history = [{ text: initialValue, cursor: initialValue.length }];
    }

    this.#syncTextareaAttributes();
    this.#resolveTargetFromAttribute();
    this.#buildKeyboard(this.#getCurrentGroups());
    this.#applyTextState();
    this.#syncFormState();
    this.#syncInputMode();

    this.#keyboardContainer.addEventListener('pointerdown', (e) => this.#handlePointerDown(e), { signal });
    this.#keyboardContainer.addEventListener('pointerup', (e) => this.#handlePointerUp(e), { signal });
    this.#keyboardContainer.addEventListener('pointercancel', () => this.#clearPointerState(), { signal });
    this.#keyboardContainer.addEventListener('pointerleave', () => this.#stopRepeat(), { signal });

    if (typeof window !== 'undefined') {
      window.addEventListener('blur', () => {
        this.#stopRepeat();
        this.#pendingTouch = null;
        if (this.#physicalShift) {
          this.#physicalShift = false;
          if (!this.#isMobile) this.#switchLayout();
        }
      }, { signal });
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.#resizeObserver?.disconnect();
      this.#resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const { width } = entry.contentRect;
        if (width === 0) return;
        const wasMobile = this.#isMobile;
        this.#isMobile = width < 600;
        if (wasMobile !== this.#isMobile) {
          this.#state.mobileLayer = 'letters';
          this.#switchLayout();
        }
      });
      this.#resizeObserver.observe(this);
    }

    if (this.hasAttribute('autofocus') && !this.disabled) {
      queueMicrotask(() => this.focus());
    }
  }

  disconnectedCallback() {
    this.#stopRepeat();
    this.#pendingTouch = null;
    this.#ac?.abort();
    this.#targetAc?.abort();
    this.#resizeObserver?.disconnect();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this.#domBuilt) return;

    switch (name) {
      case 'disabled':
      case 'readonly':
      case 'placeholder':
      case 'rows':
      case 'maxlength':
      case 'required':
      case 'name':
        this.#syncTextareaAttributes();
        this.#syncFormState();
        break;
      case 'show-english-value':
      case 'show-shifted-value':
        this.#updateKeyLabels();
        break;
      case 'lang-mode':
        if (newValue === 'en' || newValue === 'fa') {
          this.#setLangMode(newValue, false);
        }
        break;
      case 'target':
        this.#resolveTargetFromAttribute();
        break;
      case 'no-textarea':
        this.#syncTextareaVisibility();
        break;
      case 'value':
        if (newValue !== null && newValue !== this.#state.textValue) {
          this.setValue(newValue);
        }
        break;
      case 'ui-lang':
        if (this.#showHelp) {
          this.#closeHelp();
          this.#openHelp();
        }
        break;
      default:
        break;
    }
  }

  // ── Form-Associated Custom Element Callbacks ──

  formResetCallback() {
    this.#state = createInitialState(this.#state.langMode);
    if (this.#defaultValue) {
      this.#state.textValue = this.#defaultValue;
      this.#state.selectionStart = this.#defaultValue.length;
      this.#state.selectionEnd = this.#defaultValue.length;
      this.#state.history = [{ text: this.#defaultValue, cursor: this.#defaultValue.length }];
    }
    this.#applyTextState({ notifyExternal: true });
    this.#syncFormState();
    this.#dispatchChange();
  }

  formDisabledCallback(disabled) {
    if (this.#textarea) {
      this.#textarea.disabled = disabled;
    }
    this.toggleAttribute('disabled', disabled);
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') {
      this.setValue(state);
    }
  }

  // ── Public Properties ──

  get value() {
    return this.#state.textValue;
  }

  set value(val) {
    const str = val == null ? '' : String(val);
    if (str === this.#state.textValue && this.#adapter?.getValue() === str) return;
    this.setValue(str);
  }

  get name() {
    return this.getAttribute('name') || '';
  }

  set name(val) {
    if (val == null || val === '') this.removeAttribute('name');
    else this.setAttribute('name', String(val));
  }

  get disabled() {
    return this.#hasBoolAttr('disabled');
  }

  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get readOnly() {
    return this.#hasBoolAttr('readonly');
  }

  set readOnly(val) {
    this.toggleAttribute('readonly', Boolean(val));
  }

  get placeholder() {
    return this.getAttribute('placeholder') || '';
  }

  set placeholder(val) {
    if (val == null) this.removeAttribute('placeholder');
    else this.setAttribute('placeholder', String(val));
  }

  get theme() {
    return this.getAttribute('theme') || 'auto';
  }

  set theme(val) {
    if (!val || val === 'auto') this.removeAttribute('theme');
    else this.setAttribute('theme', String(val));
  }

  get langMode() {
    return this.#state.langMode;
  }

  set langMode(val) {
    if (val === 'fa' || val === 'en') {
      this.#setLangMode(val, true);
    }
  }

  get target() {
    return this.getAttribute('target') || '';
  }

  set target(selector) {
    if (!selector) {
      this.removeAttribute('target');
      this.targetElement = null;
    } else {
      this.setAttribute('target', selector);
    }
  }

  get targetElement() {
    return this.#externalTarget;
  }

  set targetElement(el) {
    if (el == null) {
      this.#externalTarget = null;
      this.#attachAdapter(new TargetAdapter(this.#textarea, false));
      return;
    }
    if (!isEditableTarget(el)) {
      throw new TypeError('targetElement must be an editable <input> or <textarea> element');
    }
    this.#externalTarget = el;
    this.#attachAdapter(new TargetAdapter(el, true));
  }

  get form() {
    return this.#internals?.form ?? null;
  }

  get validity() {
    return this.#internals?.validity;
  }

  get validationMessage() {
    return this.#internals?.validationMessage ?? '';
  }

  get willValidate() {
    return this.#internals?.willValidate ?? false;
  }

  checkValidity() {
    if (this.#internals && typeof this.#internals.checkValidity === 'function') {
      return this.#internals.checkValidity();
    }
    const isRequired = this.#hasBoolAttr('required');
    return !(isRequired && !this.disabled && this.#state.textValue.length === 0);
  }

  reportValidity() {
    if (this.#internals && typeof this.#internals.reportValidity === 'function') {
      return this.#internals.reportValidity();
    }
    return this.checkValidity();
  }

  // ── Public Methods (including v0.x backwards-compatible API) ──

  getTextAreaValue() {
    return this.#state.textValue;
  }

  resetValue() {
    this.#state = createInitialState(this.#state.langMode);
    this.#applyTextState({ notifyExternal: true });
    this.#syncFormState();
    this.#dispatchChange();
  }

  setValue(text) {
    const raw = text == null ? '' : String(text);
    const clamped = this.#clampToMaxLength(raw);
    Object.assign(this.#state, {
      textValue: clamped,
      selectionStart: clamped.length,
      selectionEnd: clamped.length,
    });
    Object.assign(this.#state, pushHistory(this.#state, true));
    this.#applyTextState({ notifyExternal: true });
    this.#syncFormState();
    this.#dispatchChange();
  }

  focus() {
    this.#adapter?.focus();
  }

  blur() {
    this.#adapter?.blur();
  }

  // ── Private: Shadow DOM & Target Setup ──

  #mountShadowDOM() {
    const sheet = getStyleSheet();
    if (sheet && 'adoptedStyleSheets' in this.shadowRoot) {
      this.shadowRoot.adoptedStyleSheets = [sheet];
    } else {
      const styleEl = document.createElement('style');
      styleEl.textContent = STYLES;
      this.shadowRoot.appendChild(styleEl);
    }

    this.#container = document.createElement('div');
    this.#container.className = 'container';
    this.#container.setAttribute('part', 'container');

    this.#textarea = document.createElement('textarea');
    this.#textarea.className = 'textarea';
    this.#textarea.setAttribute('part', 'textarea');
    this.#textarea.setAttribute('lang', 'fa');
    this.#textarea.setAttribute('dir', 'rtl');
    this.#textarea.setAttribute('rows', '5');
    this.#textarea.setAttribute('aria-label', 'Persian text input');
    this.#container.appendChild(this.#textarea);

    this.#keyboardContainer = document.createElement('div');
    this.#keyboardContainer.className = 'keyboard';
    this.#keyboardContainer.setAttribute('part', 'keyboard');
    this.#keyboardContainer.setAttribute('role', 'group');
    this.#keyboardContainer.setAttribute('aria-label', 'Persian virtual keyboard');
    this.#container.appendChild(this.#keyboardContainer);

    this.shadowRoot.appendChild(this.#container);
  }

  #resolveTargetFromAttribute() {
    if (this.#externalTarget?.isConnected) {
      this.#attachAdapter(new TargetAdapter(this.#externalTarget, true));
      return;
    }

    const selector = this.getAttribute('target');
    if (selector && typeof document !== 'undefined') {
      const root = typeof this.getRootNode === 'function' ? this.getRootNode() : document;
      const found = (root && typeof root.querySelector === 'function' ? root.querySelector(selector) : null)
        || document.querySelector(selector);
      if (isEditableTarget(found)) {
        this.#externalTarget = found;
        this.#attachAdapter(new TargetAdapter(found, true));
        return;
      }
    }

    this.#externalTarget = null;
    this.#attachAdapter(new TargetAdapter(this.#textarea, false));
  }

  #attachAdapter(adapter) {
    this.#targetAc?.abort();
    this.#targetAc = new AbortController();
    const signal = this.#targetAc.signal;

    this.#adapter = adapter;
    this.#syncTextareaVisibility();

    if (adapter.isExternal) {
      const val = adapter.getValue();
      const { start, end } = adapter.getSelection();
      this.#state.textValue = val;
      this.#state.selectionStart = start;
      this.#state.selectionEnd = end;
      this.#state.history = [{ text: val, cursor: end }];
      this.#state.historyIndex = 0;
    }

    const el = adapter.element;
    el.addEventListener('keydown', (e) => this.#handleKeydown(e), { signal });
    el.addEventListener('keyup', (e) => this.#handleKeyup(e), { signal });
    el.addEventListener('paste', (e) => this.#handlePaste(e), { signal });
    el.addEventListener('cut', (e) => this.#handleCut(e), { signal });
    el.addEventListener('input', () => this.#handleNativeInput(), { signal });
    el.addEventListener('select', () => this.#syncCursorFromTarget(), { signal });
    el.addEventListener('click', () => this.#syncCursorFromTarget(), { signal });

    this.#syncInputMode();
  }

  #syncTextareaVisibility() {
    if (!this.#textarea) return;
    const hide = Boolean(this.#adapter?.isExternal) || this.#hasBoolAttr('no-textarea');
    this.#textarea.classList.toggle('hidden', hide);
  }

  #syncTextareaAttributes() {
    if (!this.#textarea) return;
    this.#textarea.disabled = this.disabled;
    this.#textarea.readOnly = this.readOnly;

    const placeholder = this.getAttribute('placeholder');
    if (placeholder !== null) this.#textarea.placeholder = placeholder;
    else this.#textarea.removeAttribute('placeholder');

    const rows = this.getAttribute('rows');
    this.#textarea.setAttribute('rows', rows || '5');

    const maxLength = this.getAttribute('maxlength');
    if (maxLength !== null) this.#textarea.setAttribute('maxlength', maxLength);
    else this.#textarea.removeAttribute('maxlength');
  }

  #syncFormState() {
    if (!this.#internals) return;
    if (typeof this.#internals.setFormValue === 'function') {
      this.#internals.setFormValue(this.#state.textValue);
    }

    if (typeof this.#internals.setValidity === 'function') {
      const isRequired = this.#hasBoolAttr('required');
      if (isRequired && !this.disabled && this.#state.textValue.length === 0) {
        this.#internals.setValidity(
          { valueMissing: true },
          'Please fill out this field.',
          this.#textarea || undefined,
        );
      } else {
        this.#internals.setValidity({});
      }
    }
  }

  #syncInputMode() {
    if (!this.#adapter || this.#adapter.isExternal) return;
    if (this.#isMobile) {
      this.#textarea.setAttribute('inputmode', 'none');
    } else {
      this.#textarea.removeAttribute('inputmode');
    }
  }

  #hasBoolAttr(name) {
    return this.hasAttribute(name) && this.getAttribute(name) !== 'false';
  }

  #isInteractionBlocked() {
    return this.disabled || this.readOnly || Boolean(this.#adapter?.isDisabledOrReadOnly);
  }

  #effectiveShift() {
    return this.#state.shift || this.#physicalShift;
  }

  #clampToMaxLength(text) {
    const maxLen = this.#adapter?.maxLength ?? -1;
    if (maxLen >= 0 && text.length > maxLen) {
      return text.slice(0, maxLen);
    }
    return text;
  }

  #applyTextState(options = {}) {
    if (!this.#adapter) return;
    this.#adapter.applyState(
      this.#state.textValue,
      this.#state.selectionStart,
      this.#state.selectionEnd,
      options,
    );
  }

  // ── Private: Keyboard Building & Rendering ──

  #getCurrentGroups() {
    const shifted = this.#effectiveShift();
    if (this.#isMobile) {
      if (this.#state.langMode === 'en') {
        if (this.#state.mobileLayer === 'symbols') return symbols_mobile_en_button_groups;
        return shifted || this.#state.mobileLayer === 'shift'
          ? shifted_mobile_en_button_groups
          : mobile_en_button_groups;
      }
      if (this.#state.mobileLayer === 'symbols') return symbols_mobile_button_groups;
      return shifted || this.#state.mobileLayer === 'shift'
        ? shifted_mobile_button_groups
        : mobile_button_groups;
    }
    return shifted ? shifted_desktop_button_groups : desktop_button_groups;
  }

  #buildKeyboard(groups) {
    this.#keyboardContainer.innerHTML = '';
    this.#keyRefs.clear();
    this.#buttonData.clear();

    const shifted = this.#effectiveShift();
    const isEnglish = this.#state.langMode === 'en';

    for (const group of groups) {
      const row = document.createElement('div');
      row.className = `keyboard_row ${group.name}`;
      row.setAttribute('part', 'row');

      for (const btn of group.buttons) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `button ${btn.modifierClass || ''}`.trim();
        button.title = btn.title || '';
        button.setAttribute('tabindex', '-1');
        button.setAttribute('aria-label', btn.title || btn.label);
        button.setAttribute('part', btn.type === 'modifier' ? 'key key-modifier' : 'key');
        button.dataset.en = btn.en;
        button.dataset.fa = btn.fa;
        button.dataset.type = btn.type;

        this.#buttonData.set(button, btn);
        this.#renderKeyContent(button, btn);

        if (btn.en) {
          const list = this.#keyRefs.get(btn.en) || [];
          list.push(button);
          this.#keyRefs.set(btn.en, list);
        }

        row.appendChild(button);
      }

      this.#keyboardContainer.appendChild(row);
    }

    this.#syncToggleVisuals(isEnglish, shifted);
  }

  #renderKeyContent(button, btn) {
    button.textContent = '';

    const isEnglish = this.#state.langMode === 'en';
    const shifted = this.#effectiveShift();

    if (isEnglish && btn.type !== 'modifier') {
      const main = document.createElement('span');
      main.className = 'button_value';
      if (this.#isMobile) {
        main.textContent = btn.label;
      } else {
        const latin = getLatinFromEn(btn.en, shifted);
        main.textContent = latin || btn.en;
      }
      button.appendChild(main);
      return;
    }

    if (btn.en === 'Space') {
      const main = document.createElement('span');
      main.className = 'button_value';
      main.textContent = isEnglish ? 'Space' : btn.label;
      button.appendChild(main);
      return;
    }

    if (btn.fa === 'LangToggle') {
      const main = document.createElement('span');
      main.className = 'button_value';
      main.textContent = isEnglish ? 'فا' : 'EN';
      button.appendChild(main);
      return;
    }

    if (btn.fa === 'CapsLock') {
      const main = document.createElement('span');
      main.className = 'button_value';
      main.textContent = isEnglish ? 'EN' : 'فا / EN';
      button.appendChild(main);
      return;
    }

    const showShifted = this.#hasBoolAttr('show-shifted-value');
    const showEnglish = this.#hasBoolAttr('show-english-value');

    if (!this.#isMobile && showShifted && btn.shifted && btn.type !== 'modifier') {
      const shiftedSpan = document.createElement('span');
      shiftedSpan.className = 'shifted_value';
      shiftedSpan.setAttribute('aria-hidden', 'true');
      shiftedSpan.textContent = btn.shifted;
      button.appendChild(shiftedSpan);
    }

    if (!this.#isMobile && showEnglish && btn.en && btn.type !== 'modifier') {
      const englishSpan = document.createElement('span');
      englishSpan.className = 'english_value';
      englishSpan.setAttribute('aria-hidden', 'true');
      englishSpan.textContent = btn.en.toUpperCase();
      button.appendChild(englishSpan);
    }

    const main = document.createElement('span');
    main.className = 'button_value';
    main.textContent = btn.label;
    button.appendChild(main);
  }

  #updateKeyLabels() {
    for (const [button, btn] of this.#buttonData) {
      this.#renderKeyContent(button, btn);
    }
    this.#syncToggleVisuals(this.#state.langMode === 'en', this.#effectiveShift());
  }

  #syncToggleVisuals(isEnglish, shifted) {
    for (const keyName of ['CapsLock', 'LangToggle']) {
      const buttons = this.#keyRefs.get(keyName) || [];
      for (const btn of buttons) {
        btn.classList.toggle('capslock-active', isEnglish);
        btn.classList.toggle('lang-active', isEnglish);
        btn.setAttribute('aria-pressed', String(isEnglish));
        btn.setAttribute('part', isEnglish ? 'key key-modifier key-active' : 'key key-modifier');
      }
    }

    for (const shiftName of ['ShiftLeft', 'ShiftRight']) {
      const buttons = this.#keyRefs.get(shiftName) || [];
      for (const btn of buttons) {
        const active = shifted || (this.#isMobile && this.#state.mobileLayer === 'shift');
        btn.classList.toggle('shift-active', active);
        btn.setAttribute('aria-pressed', String(active));
        btn.setAttribute('part', active ? 'key key-modifier key-active' : 'key key-modifier');
      }
    }
  }

  #switchLayout() {
    this.#buildKeyboard(this.#getCurrentGroups());
    this.#syncInputMode();
  }

  // ── Private: Pointer & Hold-to-Repeat Handlers ──

  #handlePointerDown(e) {
    const button = e.target.closest?.('.button');
    if (!button) return;

    e.preventDefault(); // Prevent active input from losing focus

    if (this.#isInteractionBlocked()) return;

    const fa = button.dataset.fa;
    if (fa === 'Backspace') {
      this.#activateKeyButton(button);
      this.#startBackspaceRepeat(button);
      return;
    }

    // On touch devices, wait for pointerup with minimal drag so scrolling doesn't type
    if (e.pointerType === 'touch') {
      this.#pendingTouch = {
        button,
        x: e.clientX,
        y: e.clientY,
        pointerId: e.pointerId,
      };
      return;
    }

    this.#activateKeyButton(button);
  }

  #handlePointerUp(e) {
    this.#stopRepeat();

    if (!this.#pendingTouch) return;
    const pending = this.#pendingTouch;
    this.#pendingTouch = null;

    if (pending.pointerId !== e.pointerId) return;
    const dx = Math.abs(e.clientX - pending.x);
    const dy = Math.abs(e.clientY - pending.y);
    if (dx < TOUCH_MOVE_THRESHOLD && dy < TOUCH_MOVE_THRESHOLD) {
      this.#activateKeyButton(pending.button);
    }
  }

  #clearPointerState() {
    this.#stopRepeat();
    this.#pendingTouch = null;
  }

  #startBackspaceRepeat(button) {
    this.#stopRepeat();
    this.#repeatDelayTimer = setTimeout(() => {
      this.#repeatIntervalTimer = setInterval(() => {
        if (this.#isInteractionBlocked()) {
          this.#stopRepeat();
          return;
        }
        this.#activateKeyButton(button);
      }, BACKSPACE_REPEAT_INTERVAL);
    }, BACKSPACE_REPEAT_DELAY);
  }

  #stopRepeat() {
    if (this.#repeatDelayTimer !== null) {
      clearTimeout(this.#repeatDelayTimer);
      this.#repeatDelayTimer = null;
    }
    if (this.#repeatIntervalTimer !== null) {
      clearInterval(this.#repeatIntervalTimer);
      this.#repeatIntervalTimer = null;
    }
  }

  #activateKeyButton(button) {
    if (this.#isInteractionBlocked()) return;

    const fa = button.dataset.fa;
    const type = button.dataset.type;
    const en = button.dataset.en;

    if (type === 'modifier') {
      if (fa === 'CapsLock' || fa === 'LangToggle') {
        this.#toggleLangMode();
        return;
      }
      if (fa === 'Shift') {
        this.#toggleShift();
        return;
      }
      if (fa === 'Info') {
        this.#toggleHelp();
        return;
      }
      if (fa === 'NumberToggle') {
        this.#state.mobileLayer = 'symbols';
        this.#state.shift = false;
        this.#switchLayout();
        return;
      }
      if (fa === 'LetterToggle') {
        this.#state.mobileLayer = 'letters';
        this.#state.shift = false;
        this.#switchLayout();
        return;
      }
    }

    this.#syncCursorFromTarget();

    const shifted = this.#effectiveShift();
    const isEnglish = this.#state.langMode === 'en';
    let result = null;

    if (isEnglish && type !== 'modifier') {
      if (this.#isMobile) {
        result = { stateUpdate: letterFactory(this.#state, fa), sealGroup: false, char: fa };
      } else {
        const latin = getLatinFromEn(en, shifted);
        if (latin) {
          result = { stateUpdate: letterFactory(this.#state, latin), sealGroup: false, char: latin };
        }
      }
    }

    if (!result) {
      const keyObj = this.#buttonData.get(button);
      if (!keyObj) return;
      result = taskMaster(keyObj, this.#state, shifted, {
        singleLine: Boolean(this.#adapter?.isSingleLine),
      });
    }

    if (!result) return;

    this.#commitResult(result, en);
    this.#adapter?.focus();

    // Auto-release one-shot virtual Shift after typing a character (never affects sticky mobile symbols)
    if (this.#state.shift) {
      this.#state.shift = false;
      if (this.#isMobile && this.#state.mobileLayer === 'shift') {
        this.#state.mobileLayer = 'letters';
      }
      this.#switchLayout();
    } else if (this.#isMobile && this.#state.mobileLayer === 'shift') {
      this.#state.mobileLayer = 'letters';
      this.#switchLayout();
    }
  }

  // ── Private: Physical Keyboard, Paste, Cut & Native Input Handlers ──

  #handleKeydown(e) {
    if (this.#isInteractionBlocked()) return;

    // Alt+Shift shortcut toggles FA/EN language mode
    if (e.altKey && (e.code === 'ShiftLeft' || e.code === 'ShiftRight')) {
      this.#toggleLangMode();
      e.preventDefault();
      return;
    }

    if (e.code === 'CapsLock') {
      this.#toggleLangMode();
      e.preventDefault();
      return;
    }

    // Physical Shift flips virtual keyboard display while held
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) {
      if (!this.#physicalShift) {
        this.#physicalShift = true;
        if (!this.#isMobile) this.#switchLayout();
      }
      return;
    }

    this.#syncCursorFromTarget();

    const result = keyboardFactory(e, this.#state, {
      singleLine: Boolean(this.#adapter?.isSingleLine),
    });
    if (!result) return;

    e.preventDefault();

    const en = getEnFromCode(e.code);
    this.#commitResult(result, en);
  }

  #handleKeyup(e) {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (this.#physicalShift) {
        this.#physicalShift = false;
        if (!this.#isMobile) this.#switchLayout();
      }
    }
  }

  #handlePaste(e) {
    if (this.#isInteractionBlocked()) return;

    const text = e.clipboardData?.getData('text/plain');
    if (text == null) return;

    e.preventDefault();
    if (!text) return;

    this.#syncCursorFromTarget();

    const maxLength = this.#adapter?.maxLength ?? -1;
    const stateUpdate = pasteFactory(this.#state, text, {
      convertLatinPaste: this.#hasBoolAttr('convert-latin-paste'),
      normalizeAsciiDigits: this.#hasBoolAttr('normalize-digits'),
      maxLength: maxLength >= 0 ? maxLength : undefined,
    });

    Object.assign(this.#state, stateUpdate);
    Object.assign(this.#state, pushHistory(this.#state, true));

    this.#applyTextState({ notifyExternal: true, inputData: text });
    this.#syncFormState();
    this.#dispatchChange();
  }

  #handleCut(e) {
    if (this.#isInteractionBlocked()) return;

    this.#syncCursorFromTarget();
    const { textValue, selectionStart, selectionEnd } = this.#state;
    if (selectionStart === selectionEnd) return;

    const selected = textValue.slice(selectionStart, selectionEnd);
    if (e.clipboardData) {
      e.clipboardData.setData('text/plain', selected);
      e.preventDefault();

      const selResult = deleteSelection(this.#state);
      if (selResult) {
        Object.assign(this.#state, selResult);
        Object.assign(this.#state, pushHistory(this.#state, true));
        this.#applyTextState({ notifyExternal: true });
        this.#syncFormState();
        this.#dispatchChange();
      }
    }
    // If clipboardData is unavailable, allow native cut and #handleNativeInput will sync state
  }

  #handleNativeInput() {
    if (!this.#adapter || this.#adapter.suppressInputEvent) return;

    const actualValue = this.#clampToMaxLength(this.#adapter.getValue());
    const { start, end } = this.#adapter.getSelection();

    if (actualValue === this.#state.textValue) {
      this.#state.selectionStart = start;
      this.#state.selectionEnd = end;
      return;
    }

    this.#state.textValue = actualValue;
    this.#state.selectionStart = Math.min(start, actualValue.length);
    this.#state.selectionEnd = Math.min(end, actualValue.length);
    Object.assign(this.#state, pushHistory(this.#state, true));
    this.#applyTextState();
    this.#syncFormState();
    this.#dispatchChange();
  }

  #commitResult(result, highlightEn) {
    const { stateUpdate, sealGroup, char, submit } = result;
    const hasStateChange = Boolean(stateUpdate && Object.keys(stateUpdate).length > 0);

    if (hasStateChange) {
      // Enforce maxLength on text insertions
      if (stateUpdate.textValue !== undefined) {
        const maxLen = this.#adapter?.maxLength ?? -1;
        if (maxLen >= 0 && stateUpdate.textValue.length > maxLen) {
          return;
        }
      }

      Object.assign(this.#state, stateUpdate);

      // Push to history (skip for undo/redo which manage their own historyIndex)
      if (stateUpdate.textValue !== undefined && stateUpdate.historyIndex === undefined) {
        Object.assign(this.#state, pushHistory(this.#state, sealGroup));
      }

      this.#applyTextState({ notifyExternal: true, inputData: char || null });
      this.#syncFormState();

      if (char) this.#dispatchInput(char);
      if (stateUpdate.textValue !== undefined) this.#dispatchChange();
    }

    if (submit || char === '\n') {
      this.#dispatchSubmit();
    }

    if (highlightEn) {
      this.#highlightKey(highlightEn);
    }
  }

  #syncCursorFromTarget() {
    if (!this.#adapter) return;
    const { start, end } = this.#adapter.getSelection();
    const val = this.#adapter.getValue();
    if (val !== this.#state.textValue) {
      this.#state.textValue = val;
    }
    this.#state.selectionStart = start;
    this.#state.selectionEnd = end;
  }

  // ── Private: Language Mode & Shift ──

  #toggleLangMode() {
    const next = this.#state.langMode === 'fa' ? 'en' : 'fa';
    this.#setLangMode(next, true);
  }

  #setLangMode(mode, emitEvent) {
    if (this.#state.langMode === mode) return;
    this.#state.langMode = mode;
    this.#state.capsLock = mode === 'en';
    this.#state.mobileLayer = 'letters';
    this.#state.shift = false;

    if (this.#isMobile) {
      this.#switchLayout();
    } else {
      this.#updateKeyLabels();
    }

    if (emitEvent) {
      this.dispatchEvent(new CustomEvent('persian-mode-change', {
        bubbles: true,
        composed: true,
        detail: { langMode: mode },
      }));
    }
  }

  #toggleShift() {
    if (this.#isMobile) {
      this.#state.mobileLayer = this.#state.mobileLayer === 'shift' ? 'letters' : 'shift';
      this.#state.shift = this.#state.mobileLayer === 'shift';
    } else {
      this.#state.shift = !this.#state.shift;
    }
    this.#switchLayout();
  }

  // ── Private: Key Highlight ──

  #highlightKey(en) {
    const buttons = this.#keyRefs.get(en);
    if (!buttons || buttons.length === 0) return;

    for (const button of buttons) {
      button.classList.remove('highlight');
      void button.offsetWidth;
      button.classList.add('highlight');
      button.addEventListener('animationend', () => {
        button.classList.remove('highlight');
      }, { once: true });
    }
  }

  // ── Private: Accessible Help Dialog ──

  #toggleHelp() {
    if (this.#showHelp) {
      this.#closeHelp();
    } else {
      this.#openHelp();
    }
  }

  #openHelp() {
    this.#showHelp = true;
    const lang = this.getAttribute('ui-lang') === 'en' ? 'en' : 'fa';
    const copy = HELP_STRINGS[lang];
    const titleId = 'pvk-help-title';

    this.#helpOverlay = document.createElement('div');
    this.#helpOverlay.className = 'help-overlay';
    this.#helpOverlay.innerHTML = `
      <div class="help-dialog" role="dialog" aria-modal="true" aria-labelledby="${titleId}" dir="${copy.dir}">
        <h3 id="${titleId}">${copy.title}</h3>
        ${copy.items.map(([keys, desc]) => `<p>${keys} — ${desc}</p>`).join('')}
        <button type="button" class="close-btn">${copy.close}</button>
      </div>
    `;

    this.#helpOverlay.addEventListener('click', (e) => {
      if (e.target === this.#helpOverlay || e.target.classList?.contains('close-btn')) {
        this.#closeHelp();
      }
    }, { signal: this.#ac.signal });

    this.#helpOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.#closeHelp();
      }
    }, { signal: this.#ac.signal });

    this.#container.appendChild(this.#helpOverlay);
    const closeBtn = this.#helpOverlay.querySelector('.close-btn');
    closeBtn?.focus();
  }

  #closeHelp() {
    this.#showHelp = false;
    if (this.#helpOverlay) {
      this.#helpOverlay.remove();
      this.#helpOverlay = null;
    }
    this.focus();
  }

  // ── Private: Custom Events ──

  #dispatchInput(char) {
    this.dispatchEvent(new CustomEvent('persian-input', {
      bubbles: true,
      composed: true,
      detail: { char, cursorPosition: this.#state.selectionEnd },
    }));
  }

  #dispatchChange() {
    this.dispatchEvent(new CustomEvent('persian-change', {
      bubbles: true,
      composed: true,
      detail: { value: this.#state.textValue },
    }));
  }

  #dispatchSubmit() {
    this.dispatchEvent(new CustomEvent('persian-submit', {
      bubbles: true,
      composed: true,
      detail: { value: this.#state.textValue },
    }));
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('persian-keyboard')) {
  customElements.define('persian-keyboard', PersianKeyboard);
}

export { PersianKeyboard };
