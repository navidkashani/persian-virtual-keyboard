import { describe, it, expect } from 'vitest';
import { keyboardFactory } from '../keyboard.js';

function makeState(overrides = {}) {
  return {
    textValue: '',
    selectionStart: 0,
    selectionEnd: 0,
    langMode: 'fa',
    capsLock: false,
    shift: false,
    mobileLayer: 'letters',
    history: [{ text: '', cursor: 0 }],
    historyIndex: 0,
    lastInputTime: 0,
    groupOpen: false,
    ...overrides,
  };
}

function makeEvent(overrides = {}) {
  return {
    code: 'KeyA',
    key: 'a',
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    isComposing: false,
    repeat: false,
    ...overrides,
  };
}

describe('keyboardFactory', () => {
  it('maps KeyA to ش (Shin)', () => {
    const result = keyboardFactory(makeEvent({ code: 'KeyA' }), makeState());
    expect(result).not.toBeNull();
    expect(result.char).toBe('ش');
  });

  it('maps KeyH to ا (Alef)', () => {
    const result = keyboardFactory(makeEvent({ code: 'KeyH' }), makeState());
    expect(result.char).toBe('ا');
  });

  it('maps Shift+KeyH to آ (Alef with Madda)', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'KeyH', shiftKey: true }),
      makeState(),
    );
    expect(result.char).toBe('آ');
  });

  it('maps Shift+KeyC to ژ (Zhe)', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'KeyC', shiftKey: true }),
      makeState(),
    );
    expect(result.char).toBe('ژ');
  });

  it('returns null for Alt key events', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'KeyA', altKey: true }),
      makeState(),
    );
    expect(result).toBeNull();
  });

  it('returns null during IME composition', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'KeyA', isComposing: true }),
      makeState(),
    );
    expect(result).toBeNull();
  });

  it('returns null for Tab (browser focus navigation)', () => {
    const result = keyboardFactory(makeEvent({ code: 'Tab' }), makeState());
    expect(result).toBeNull();
  });

  it('returns null for arrow keys', () => {
    const result = keyboardFactory(makeEvent({ code: 'ArrowLeft' }), makeState());
    expect(result).toBeNull();
  });

  it('handles Ctrl+Z for undo', () => {
    const state = makeState({
      history: [{ text: '', cursor: 0 }, { text: 'سلام', cursor: 4 }],
      historyIndex: 1,
      textValue: 'سلام',
    });
    const result = keyboardFactory(makeEvent({ code: 'KeyZ', ctrlKey: true }), state);
    expect(result).not.toBeNull();
    expect(result.stateUpdate.textValue).toBe('');
  });

  it('handles Ctrl+Shift+Z for redo', () => {
    const state = makeState({
      history: [{ text: '', cursor: 0 }, { text: 'سلام', cursor: 4 }],
      historyIndex: 0,
    });
    const result = keyboardFactory(
      makeEvent({ code: 'KeyZ', ctrlKey: true, shiftKey: true }),
      state,
    );
    expect(result.stateUpdate.textValue).toBe('سلام');
  });

  it('handles Ctrl+Y for Windows redo', () => {
    const state = makeState({
      history: [{ text: '', cursor: 0 }, { text: 'سلام', cursor: 4 }],
      historyIndex: 0,
    });
    const result = keyboardFactory(
      makeEvent({ code: 'KeyY', ctrlKey: true }),
      state,
    );
    expect(result.stateUpdate.textValue).toBe('سلام');
  });

  it('handles Space', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'Space' }),
      makeState({ textValue: 'سلام', selectionStart: 4, selectionEnd: 4 }),
    );
    expect(result.stateUpdate.textValue).toBe('سلام ');
  });

  it('handles Shift+Space for ZWNJ in Persian mode', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'Space', shiftKey: true }),
      makeState({ textValue: 'می', selectionStart: 2, selectionEnd: 2 }),
    );
    expect(result.stateUpdate.textValue).toContain('\u200C');
  });

  it('inserts regular space on Shift+Space in English mode', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'Space', shiftKey: true }),
      makeState({ langMode: 'en', capsLock: true, textValue: 'hi', selectionStart: 2, selectionEnd: 2 }),
    );
    expect(result.stateUpdate.textValue).toBe('hi ');
  });

  it('does not insert newline on Enter when singleLine option is true', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'Enter' }),
      makeState({ textValue: 'سلام', selectionStart: 4, selectionEnd: 4 }),
      { singleLine: true },
    );
    expect(result.submit).toBe(true);
    expect(result.stateUpdate).toEqual({});
  });

  it('lets Ctrl+C, Ctrl+V, Ctrl+X pass through', () => {
    expect(keyboardFactory(makeEvent({ code: 'KeyC', ctrlKey: true }), makeState())).toBeNull();
    expect(keyboardFactory(makeEvent({ code: 'KeyV', ctrlKey: true }), makeState())).toBeNull();
    expect(keyboardFactory(makeEvent({ code: 'KeyX', ctrlKey: true }), makeState())).toBeNull();
  });

  // English mode (langMode: 'en' or legacy capsLock: true)
  it('types lowercase Latin character by default in English mode', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'KeyA' }),
      makeState({ langMode: 'en', capsLock: true }),
    );
    expect(result.char).toBe('a');
  });

  it('types uppercase Latin character with Shift in English mode', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'KeyA', shiftKey: true }),
      makeState({ langMode: 'en', capsLock: true }),
    );
    expect(result.char).toBe('A');
  });

  it('English mode + Digit1 → English 1 (not ۱)', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'Digit1' }),
      makeState({ langMode: 'en' }),
    );
    expect(result.char).toBe('1');
  });

  it('English mode + Shift+Digit1 → !', () => {
    const result = keyboardFactory(
      makeEvent({ code: 'Digit1', shiftKey: true }),
      makeState({ langMode: 'en' }),
    );
    expect(result.char).toBe('!');
  });

  it('English mode + BracketLeft → [ and Shift → {', () => {
    expect(keyboardFactory(makeEvent({ code: 'BracketLeft' }), makeState({ langMode: 'en' })).char).toBe('[');
    expect(keyboardFactory(makeEvent({ code: 'BracketLeft', shiftKey: true }), makeState({ langMode: 'en' })).char).toBe('{');
  });

  it('English mode + Semicolon/Quote/Comma/Period/Slash/Backquote', () => {
    const enState = makeState({ langMode: 'en' });
    expect(keyboardFactory(makeEvent({ code: 'Semicolon' }), enState).char).toBe(';');
    expect(keyboardFactory(makeEvent({ code: 'Quote' }), enState).char).toBe("'");
    expect(keyboardFactory(makeEvent({ code: 'Quote', shiftKey: true }), enState).char).toBe('"');
    expect(keyboardFactory(makeEvent({ code: 'Comma' }), enState).char).toBe(',');
    expect(keyboardFactory(makeEvent({ code: 'Comma', shiftKey: true }), enState).char).toBe('<');
    expect(keyboardFactory(makeEvent({ code: 'Period', shiftKey: true }), enState).char).toBe('>');
    expect(keyboardFactory(makeEvent({ code: 'Slash', shiftKey: true }), enState).char).toBe('?');
    expect(keyboardFactory(makeEvent({ code: 'Backquote' }), enState).char).toBe('`');
    expect(keyboardFactory(makeEvent({ code: 'Backquote', shiftKey: true }), enState).char).toBe('~');
  });
});
