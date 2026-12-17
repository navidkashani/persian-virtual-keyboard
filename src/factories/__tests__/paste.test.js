import { describe, it, expect } from 'vitest';
import { pasteFactory } from '../paste.js';
import { ZWNJ } from '../../constants/data.js';

const baseState = {
  textValue: '',
  selectionStart: 0,
  selectionEnd: 0,
  langMode: 'fa',
};

describe('pasteFactory', () => {
  it('normalizes Arabic Yeh/Kaf on paste', () => {
    const result = pasteFactory(baseState, 'يك');
    expect(result.textValue).toBe('یک');
  });

  it('normalizes Arabic-Indic digits to Persian digits on paste', () => {
    const result = pasteFactory(baseState, '١٢٣٤٥');
    expect(result.textValue).toBe('۱۲۳۴۵');
  });

  it('optionally normalizes ASCII digits when normalizeAsciiDigits is true', () => {
    const result = pasteFactory(baseState, 'کد 123', { normalizeAsciiDigits: true });
    expect(result.textValue).toBe('کد ۱۲۳');
  });

  it('preserves ZWNJ in pasted text', () => {
    const text = 'می' + ZWNJ + 'خواهم';
    const result = pasteFactory(baseState, text);
    expect(result.textValue).toContain(ZWNJ);
  });

  it('handles multi-line text', () => {
    const result = pasteFactory(baseState, 'خط اول\nخط دوم');
    expect(result.textValue).toContain('\n');
  });

  it('inserts at cursor position', () => {
    const state = { ...baseState, textValue: 'سم', selectionStart: 1, selectionEnd: 1 };
    const result = pasteFactory(state, 'لا');
    expect(result.textValue).toBe('سلام');
  });

  it('preserves pasted Latin text (URLs, emails, English words) by default', () => {
    expect(pasteFactory(baseState, 'https://example.com').textValue).toBe('https://example.com');
    expect(pasteFactory(baseState, 'React').textValue).toBe('React');
  });

  it('converts Latin text to Persian when convertLatinPaste option is enabled', () => {
    const result = pasteFactory(baseState, 'sghl', { convertLatinPaste: true });
    expect(result.textValue).toBe('سلام');
  });

  it('replaces selection', () => {
    const state = { ...baseState, textValue: 'سلام', selectionStart: 0, selectionEnd: 4 };
    const result = pasteFactory(state, 'خداحافظ');
    expect(result.textValue).toBe('خداحافظ');
  });

  it('keeps pasted text as-is in English mode even with convertLatinPaste', () => {
    const state = { ...baseState, langMode: 'en', capsLock: true };
    const result = pasteFactory(state, 'hello', { convertLatinPaste: true });
    expect(result.textValue).toBe('hello');
  });

  it('enforces maxLength when provided', () => {
    const result = pasteFactory(baseState, 'سلام دنیا', { maxLength: 4 });
    expect(result.textValue).toBe('سلام');
  });
});
