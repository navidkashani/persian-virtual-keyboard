import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { StrictMode, createRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PersianKeyboard } from '../index.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('PersianKeyboard React Wrapper', () => {
  let container;
  let root;

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount();
      });
      root = null;
    }
    container?.remove();
    container = null;
  });

  function render(node) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    return act(async () => {
      root.render(node);
    });
  }

  it('mounts cleanly inside React StrictMode without duplicate Shadow DOM', async () => {
    await render(
      React.createElement(
        StrictMode,
        null,
        React.createElement(PersianKeyboard, { showEnglishValue: true, theme: 'dark' }),
      ),
    );
    const kb = container.querySelector('persian-keyboard');
    expect(kb).not.toBeNull();
    expect(kb.shadowRoot.querySelectorAll('.container')).toHaveLength(1);
    expect(kb.getAttribute('theme')).toBe('dark');
  });

  it('supports controlled value prop and onValueChange callback', async () => {
    const onValueChange = vi.fn();
    let setVal;

    function Controlled() {
      const [val, _setVal] = useState('سلام');
      setVal = _setVal;
      return React.createElement(PersianKeyboard, {
        value: val,
        onValueChange: (next) => {
          onValueChange(next);
          _setVal(next);
        },
      });
    }

    await render(React.createElement(Controlled));
    const kb = container.querySelector('persian-keyboard');
    expect(kb.value).toBe('سلام');

    // Simulate virtual key click
    const keyBtn = kb.shadowRoot.querySelector('[data-en="h"]'); // ا
    await act(async () => {
      const down = new Event('pointerdown', { bubbles: true, cancelable: true });
      Object.assign(down, { pointerType: 'mouse', pointerId: 1 });
      keyBtn.dispatchEvent(down);
    });
    expect(onValueChange).toHaveBeenCalledWith('سلاما');

    // Update controlled prop from parent
    await act(async () => {
      setVal('تست');
    });
    expect(kb.value).toBe('تست');
  });

  it('exposes imperative ref API and forwards style/className', async () => {
    const ref = createRef();
    await render(
      React.createElement(PersianKeyboard, {
        ref,
        defaultValue: 'شروع',
        className: 'my-kb',
        style: { maxWidth: '500px' },
      }),
    );

    expect(container.firstChild.className).toBe('my-kb');
    expect(container.firstChild.style.maxWidth).toBe('500px');
    expect(ref.current.getValue()).toBe('شروع');

    await act(async () => {
      ref.current.setValue('جدید');
    });
    expect(ref.current.getTextAreaValue()).toBe('جدید');

    await act(async () => {
      ref.current.resetValue();
    });
    expect(ref.current.getValue()).toBe('');
  });

  it('attaches to an external input via targetElement ref', async () => {
    const inputRef = createRef();
    function WithExternalInput() {
      return React.createElement(
        'div',
        null,
        React.createElement('input', { ref: inputRef, type: 'text' }),
        React.createElement(PersianKeyboard, { targetElement: inputRef }),
      );
    }

    await render(React.createElement(WithExternalInput));
    const kb = container.querySelector('persian-keyboard');
    const keyBtn = kb.shadowRoot.querySelector('[data-en="s"]'); // س

    await act(async () => {
      const down = new Event('pointerdown', { bubbles: true, cancelable: true });
      Object.assign(down, { pointerType: 'mouse', pointerId: 1 });
      keyBtn.dispatchEvent(down);
    });

    expect(inputRef.current.value).toBe('س');
  });
});
