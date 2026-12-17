import { describe, it, expect, afterEach, vi } from 'vitest';
import '../persian-keyboard.js';
import { ZWNJ } from '../constants/data.js';

function createKeyboard(attrs = {}) {
  const el = document.createElement('persian-keyboard');
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  document.body.appendChild(el);
  return el;
}

function getTextarea(kb) {
  return kb.shadowRoot.querySelector('textarea');
}

function getKey(kb, selector) {
  return kb.shadowRoot.querySelector(selector);
}

function pointerPress(button, overrides = {}) {
  const down = new Event('pointerdown', { bubbles: true, cancelable: true });
  Object.assign(down, { pointerType: 'mouse', pointerId: 1, clientX: 0, clientY: 0, ...overrides });
  button.dispatchEvent(down);
  const up = new Event('pointerup', { bubbles: true, cancelable: true });
  Object.assign(up, { pointerType: 'mouse', pointerId: 1, clientX: 0, clientY: 0, ...overrides });
  button.dispatchEvent(up);
}

describe('PersianKeyboard Web Component', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('registers custom element and mounts shadow DOM cleanly', () => {
    const kb = createKeyboard();
    expect(customElements.get('persian-keyboard')).toBeDefined();
    expect(kb.shadowRoot.querySelectorAll('.container')).toHaveLength(1);
    expect(getTextarea(kb)).not.toBeNull();
    expect(kb.shadowRoot.querySelector('.keyboard')).not.toBeNull();
  });

  it('does not duplicate Shadow DOM when disconnected and reconnected', () => {
    const kb = createKeyboard();
    kb.remove();
    document.body.appendChild(kb);
    expect(kb.shadowRoot.querySelectorAll('.container')).toHaveLength(1);
    expect(kb.shadowRoot.querySelectorAll('textarea')).toHaveLength(1);
  });

  it('supports standard HTML boolean attributes (show-english-value, show-shifted-value)', () => {
    const kb = createKeyboard({ 'show-english-value': '', 'show-shifted-value': '' });
    expect(kb.shadowRoot.querySelector('.english_value')).not.toBeNull();
    expect(kb.shadowRoot.querySelector('.shifted_value')).not.toBeNull();

    kb.setAttribute('show-english-value', 'false');
    expect(kb.shadowRoot.querySelector('.english_value')).toBeNull();
  });

  it('types Persian via virtual keys and dispatches persian-input & persian-change', () => {
    const kb = createKeyboard();
    const inputSpy = vi.fn();
    const changeSpy = vi.fn();
    kb.addEventListener('persian-input', inputSpy);
    kb.addEventListener('persian-change', changeSpy);

    pointerPress(getKey(kb, '[data-en="s"]')); // س
    pointerPress(getKey(kb, '[data-en="g"]')); // ل
    pointerPress(getKey(kb, '[data-en="h"]')); // ا
    pointerPress(getKey(kb, '[data-en="l"]')); // م

    expect(kb.value).toBe('سلام');
    expect(kb.getTextAreaValue()).toBe('سلام');
    expect(getTextarea(kb).value).toBe('سلام');
    expect(inputSpy).toHaveBeenCalledTimes(4);
    expect(changeSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ detail: { value: 'سلام' } }),
    );
  });

  it('inserts ZWNJ via dedicated desktop ZWNJ button', () => {
    const kb = createKeyboard();
    kb.value = 'می';
    pointerPress(getKey(kb, '[data-fa="ZWNJ"]'));
    pointerPress(getKey(kb, '[data-en="o"]')); // خ
    expect(kb.value).toBe(`می${ZWNJ}خ`);
  });

  it('toggles FA/EN mode, types lowercase English by default, and Shift gives uppercase', () => {
    const kb = createKeyboard();
    const modeSpy = vi.fn();
    kb.addEventListener('persian-mode-change', modeSpy);

    const langBtn = getKey(kb, '[data-fa="LangToggle"]');
    expect(langBtn.getAttribute('aria-pressed')).toBe('false');

    pointerPress(langBtn);
    expect(kb.langMode).toBe('en');
    expect(modeSpy).toHaveBeenCalledWith(expect.objectContaining({ detail: { langMode: 'en' } }));
    expect(langBtn.getAttribute('aria-pressed')).toBe('true');

    // Type lowercase 'h' then Shift + 'i' -> 'hI'
    pointerPress(getKey(kb, '[data-en="h"]'));
    pointerPress(getKey(kb, '[data-en="ShiftLeft"]'));
    pointerPress(getKey(kb, '[data-en="i"]'));
    expect(kb.value).toBe('hI');
  });

  it('flips virtual keyboard while physical Shift is held and restores on keyup', () => {
    const kb = createKeyboard();
    const ta = getTextarea(kb);

    expect(getKey(kb, '[data-en="h"]').dataset.fa).toBe('ا');
    ta.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', shiftKey: true, bubbles: true }));
    expect(getKey(kb, '[data-en="h"]').dataset.fa).toBe('آ');

    ta.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft', shiftKey: false, bubbles: true }));
    expect(getKey(kb, '[data-en="h"]').dataset.fa).toBe('ا');
  });

  it('supports Cut (cut event) without reverting deleted text', () => {
    const kb = createKeyboard();
    kb.value = 'سلام دنیا';
    const ta = getTextarea(kb);
    ta.setSelectionRange(0, 5);

    const clipboardData = {
      data: '',
      setData(type, val) {
        if (type === 'text/plain') this.data = val;
      },
    };
    const cutEvent = new Event('cut', { bubbles: true, cancelable: true });
    Object.defineProperty(cutEvent, 'clipboardData', { value: clipboardData });
    ta.dispatchEvent(cutEvent);

    expect(clipboardData.data).toBe('سلام ');
    expect(kb.value).toBe('دنیا');
    expect(ta.value).toBe('دنیا');
  });

  it('preserves pasted Latin text by default and converts when convert-latin-paste is set', () => {
    const kb = createKeyboard();
    const ta = getTextarea(kb);

    const makePaste = (text) => {
      const ev = new Event('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(ev, 'clipboardData', {
        value: { getData: () => text },
      });
      return ev;
    };

    ta.dispatchEvent(makePaste('https://example.com'));
    expect(kb.value).toBe('https://example.com');

    kb.resetValue();
    kb.setAttribute('convert-latin-paste', '');
    ta.dispatchEvent(makePaste('sghl'));
    expect(kb.value).toBe('سلام');
  });

  it('ignores touch pointerup if finger moved beyond scroll threshold', () => {
    const kb = createKeyboard();
    const btn = getKey(kb, '[data-en="s"]');

    const down = new Event('pointerdown', { bubbles: true, cancelable: true });
    Object.assign(down, { pointerType: 'touch', pointerId: 2, clientX: 10, clientY: 10 });
    btn.dispatchEvent(down);

    // Dragged 30px (scrolling) -> should NOT type
    const upDrag = new Event('pointerup', { bubbles: true, cancelable: true });
    Object.assign(upDrag, { pointerType: 'touch', pointerId: 2, clientX: 10, clientY: 40 });
    btn.dispatchEvent(upDrag);
    expect(kb.value).toBe('');

    // Clean tap (2px move) -> SHOULD type
    btn.dispatchEvent(down);
    const upTap = new Event('pointerup', { bubbles: true, cancelable: true });
    Object.assign(upTap, { pointerType: 'touch', pointerId: 2, clientX: 11, clientY: 11 });
    btn.dispatchEvent(upTap);
    expect(kb.value).toBe('س');
  });

  it('supports hold-to-repeat on virtual Backspace', () => {
    vi.useFakeTimers();
    const kb = createKeyboard();
    kb.value = 'سلام دنیا';

    const bs = getKey(kb, '[data-fa="Backspace"]');
    const down = new Event('pointerdown', { bubbles: true, cancelable: true });
    Object.assign(down, { pointerType: 'mouse', pointerId: 1 });
    bs.dispatchEvent(down);

    // Immediate delete (1 char)
    expect(kb.value).toBe('سلام دنی');

    // Advance past delay (400ms) + 3 repeat intervals (3 * 55ms)
    vi.advanceTimersByTime(400 + 55 * 3);
    const up = new Event('pointerup', { bubbles: true, cancelable: true });
    bs.dispatchEvent(up);

    expect(kb.value).toBe('سلام ');
  });

  it('attaches to an external <input> via target selector and emits native input events', () => {
    const externalInput = document.createElement('input');
    externalInput.id = 'search-box';
    externalInput.type = 'text';
    document.body.appendChild(externalInput);

    const nativeInputSpy = vi.fn();
    const submitSpy = vi.fn();
    externalInput.addEventListener('input', nativeInputSpy);

    const kb = createKeyboard({ target: '#search-box' });
    kb.addEventListener('persian-submit', submitSpy);

    // Built-in textarea should be hidden in target mode
    expect(getTextarea(kb).classList.contains('hidden')).toBe(true);

    pointerPress(getKey(kb, '[data-en="s"]'));
    pointerPress(getKey(kb, '[data-en="g"]'));
    expect(externalInput.value).toBe('سل');
    expect(nativeInputSpy).toHaveBeenCalledTimes(2);

    // Single-line input: Enter submits without inserting newline
    pointerPress(getKey(kb, '[data-fa="Enter"]'));
    expect(externalInput.value).toBe('سل');
    expect(submitSpy).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'سل' } }));
  });

  it('supports dynamically switching targetElement between multiple inputs', () => {
    const inputA = document.createElement('input');
    const inputB = document.createElement('input');
    document.body.append(inputA, inputB);

    const kb = createKeyboard({ 'no-textarea': '' });
    kb.targetElement = inputA;
    pointerPress(getKey(kb, '[data-en="h"]')); // ا
    expect(inputA.value).toBe('ا');

    kb.targetElement = inputB;
    pointerPress(getKey(kb, '[data-en="f"]')); // ب
    expect(inputA.value).toBe('ا');
    expect(inputB.value).toBe('ب');
  });

  it('enforces maxlength attribute on typing and setValue', () => {
    const kb = createKeyboard({ maxlength: '3' });
    kb.value = 'سلام دنیا';
    expect(kb.value).toBe('سلا');

    pointerPress(getKey(kb, '[data-en="l"]')); // blocked by maxlength
    expect(kb.value).toBe('سلا');
  });

  it('renders accessible help dialog with role="dialog" and closes on Escape', () => {
    const kb = createKeyboard({ 'ui-lang': 'en' });
    pointerPress(getKey(kb, '[data-fa="Info"]'));

    const dialog = kb.shadowRoot.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Keyboard Shortcuts');

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(kb.shadowRoot.querySelector('[role="dialog"]')).toBeNull();
  });

  it('blocks interaction when disabled or readonly', () => {
    const kb = createKeyboard({ disabled: '' });
    pointerPress(getKey(kb, '[data-en="s"]'));
    expect(kb.value).toBe('');

    kb.disabled = false;
    kb.readOnly = true;
    pointerPress(getKey(kb, '[data-en="s"]'));
    expect(kb.value).toBe('');
  });

  it('supports theme attribute property reflection', () => {
    const kb = createKeyboard({ theme: 'dark' });
    expect(kb.theme).toBe('dark');
    kb.theme = 'light';
    expect(kb.getAttribute('theme')).toBe('light');
    kb.theme = 'auto';
    expect(kb.hasAttribute('theme')).toBe(false);
  });

  it('supports required validation and formResetCallback', () => {
    const kb = createKeyboard({ required: '', value: 'مقدار اولیه' });
    expect(kb.checkValidity()).toBe(true);

    kb.resetValue();
    expect(kb.checkValidity()).toBe(false);

    kb.formResetCallback();
    expect(kb.value).toBe('مقدار اولیه');
    expect(kb.checkValidity()).toBe(true);
  });

  it('handles mobile layout: typing ج, sticky ۱۲۳ numbers, one-shot Shift (ژ), and English QWERTY', () => {
    let resizeCb = null;
    const OrigRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(cb) {
        resizeCb = cb;
      }
      observe() {}
      disconnect() {}
    };

    try {
      const kb = createKeyboard();
      resizeCb([{ contentRect: { width: 375 } }]);

      // Type ج directly from main mobile layer
      pointerPress(getKey(kb, '[data-fa="ج"]'));
      expect(kb.value).toBe('ج');

      // Tap Shift -> type ژ -> auto-returns to letters
      pointerPress(getKey(kb, '[data-fa="Shift"]'));
      pointerPress(getKey(kb, '[data-fa="ژ"]'));
      expect(kb.value).toBe('جژ');
      expect(getKey(kb, '[data-fa="ض"]')).not.toBeNull();

      // Tap ۱۲۳ -> type multiple digits WITHOUT being kicked back to letters
      pointerPress(getKey(kb, '[data-fa="NumberToggle"]'));
      pointerPress(getKey(kb, '[data-fa="۱"]'));
      pointerPress(getKey(kb, '[data-fa="۲"]'));
      pointerPress(getKey(kb, '[data-fa="۳"]'));
      expect(kb.value).toBe('جژ۱۲۳');
      // Still on symbols layer until user taps ابت
      expect(getKey(kb, '[data-fa="LetterToggle"]')).not.toBeNull();
      pointerPress(getKey(kb, '[data-fa="LetterToggle"]'));
      expect(getKey(kb, '[data-fa="ض"]')).not.toBeNull();

      // Switch to mobile English QWERTY
      pointerPress(getKey(kb, '[data-fa="LangToggle"]'));
      pointerPress(getKey(kb, '[data-fa="h"]'));
      pointerPress(getKey(kb, '[data-fa="i"]'));
      expect(kb.value).toBe('جژ۱۲۳hi');
    } finally {
      globalThis.ResizeObserver = OrigRO;
    }
  });
});
