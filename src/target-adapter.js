/**
 * Adapter that abstracts either the built-in Shadow DOM <textarea> or an external
 * <input> / <textarea> element attached via `target` / `targetElement`.
 */
export class TargetAdapter {
  /** @type {HTMLTextAreaElement | HTMLInputElement} */
  #el;
  /** @type {boolean} */
  #isExternal;
  /** @type {boolean} */
  #suppressInputEvent = false;

  /**
   * @param {HTMLTextAreaElement | HTMLInputElement} el
   * @param {boolean} isExternal
   */
  constructor(el, isExternal = false) {
    this.#el = el;
    this.#isExternal = isExternal;
  }

  get element() {
    return this.#el;
  }

  get isExternal() {
    return this.#isExternal;
  }

  get isSingleLine() {
    return this.#el.tagName === 'INPUT';
  }

  get isDisabledOrReadOnly() {
    return Boolean(this.#el.disabled || this.#el.readOnly);
  }

  get maxLength() {
    return typeof this.#el.maxLength === 'number' && this.#el.maxLength >= 0
      ? this.#el.maxLength
      : -1;
  }

  get suppressInputEvent() {
    return this.#suppressInputEvent;
  }

  getValue() {
    return this.#el.value ?? '';
  }

  getSelection() {
    const val = this.getValue();
    try {
      const start = this.#el.selectionStart;
      const end = this.#el.selectionEnd;
      if (typeof start === 'number' && typeof end === 'number') {
        return { start, end };
      }
    } catch {
      // Some input types (e.g. email/number) don't support selectionStart
    }
    return { start: val.length, end: val.length };
  }

  /**
   * Apply text value and cursor/selection range.
   * For external targets, uses native prototype setter + dispatches `input` event
   * so React / Vue / Angular controlled inputs stay in sync.
   * @param {string} value
   * @param {number} selectionStart
   * @param {number} selectionEnd
   * @param {{ notifyExternal?: boolean, inputData?: string | null }} [options]
   */
  applyState(value, selectionStart, selectionEnd, options = {}) {
    const { notifyExternal = false, inputData = null } = options;
    const changed = this.#el.value !== value;

    if (changed) {
      if (this.#isExternal) {
        setNativeValue(this.#el, value);
      } else {
        this.#el.value = value;
      }
    }

    try {
      this.#el.setSelectionRange(selectionStart, selectionEnd);
    } catch {
      // Ignore for unsupported input types
    }

    if (changed && this.#isExternal && notifyExternal) {
      this.#suppressInputEvent = true;
      try {
        const EventCtor = typeof InputEvent !== 'undefined' ? InputEvent : Event;
        const ev = EventCtor === InputEvent
          ? new InputEvent('input', { bubbles: true, composed: true, data: inputData })
          : new Event('input', { bubbles: true, composed: true });
        this.#el.dispatchEvent(ev);
      } finally {
        this.#suppressInputEvent = false;
      }
    }
  }

  focus() {
    this.#el.focus();
  }

  blur() {
    this.#el.blur();
  }
}

/**
 * Set value via native HTMLInputElement / HTMLTextAreaElement prototype setter
 * so React's internal value tracker detects the mutation.
 * @param {HTMLInputElement | HTMLTextAreaElement} el
 * @param {string} value
 */
function setNativeValue(el, value) {
  const proto = el.tagName === 'TEXTAREA'
    ? (typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null)
    : (typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null);
  const descriptor = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
  if (descriptor && typeof descriptor.set === 'function') {
    descriptor.set.call(el, value);
  } else {
    el.value = value;
  }
}

/**
 * Validate whether an element can be used as an external text target.
 * @param {unknown} el
 * @returns {el is HTMLInputElement | HTMLTextAreaElement}
 */
export function isEditableTarget(el) {
  if (!el || typeof el !== 'object') return false;
  const tag = /** @type {Element} */ (el).tagName;
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const type = (/** @type {HTMLInputElement} */ (el).type || 'text').toLowerCase();
    return ['text', 'search', 'url', 'tel', 'email', 'password'].includes(type);
  }
  return false;
}
