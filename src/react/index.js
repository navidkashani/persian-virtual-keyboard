import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import '../persian-keyboard.js';

function setBoolAttr(el, attr, value) {
  if (value) {
    el.setAttribute(attr, '');
  } else {
    el.removeAttribute(attr);
  }
}

function setStrAttr(el, attr, value) {
  if (value != null && value !== '') {
    el.setAttribute(attr, String(value));
  } else {
    el.removeAttribute(attr);
  }
}

const PersianKeyboard = forwardRef(function PersianKeyboard(props, ref) {
  const containerRef = useRef(null);
  const instanceRef = useRef(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const el = document.createElement('persian-keyboard');
    instanceRef.current = el;

    const p = propsRef.current;
    syncAttributes(el, p);

    const initialVal = p.value !== undefined ? p.value : p.defaultValue;
    if (initialVal !== undefined && initialVal !== null) {
      el.setAttribute('value', String(initialVal));
    }

    const onInput = (e) => propsRef.current.onPersianInput?.(e);
    const onChange = (e) => {
      propsRef.current.onPersianChange?.(e);
      propsRef.current.onValueChange?.(e.detail.value);
    };
    const onSubmit = (e) => propsRef.current.onPersianSubmit?.(e);
    const onModeChange = (e) => propsRef.current.onPersianModeChange?.(e);

    el.addEventListener('persian-input', onInput);
    el.addEventListener('persian-change', onChange);
    el.addEventListener('persian-submit', onSubmit);
    el.addEventListener('persian-mode-change', onModeChange);

    containerRef.current.appendChild(el);

    if (p.targetElement) {
      const targetNode = 'current' in p.targetElement ? p.targetElement.current : p.targetElement;
      if (targetNode) el.targetElement = targetNode;
    }

    return () => {
      el.removeEventListener('persian-input', onInput);
      el.removeEventListener('persian-change', onChange);
      el.removeEventListener('persian-submit', onSubmit);
      el.removeEventListener('persian-mode-change', onModeChange);
      el.remove();
      instanceRef.current = null;
    };
  }, []);

  const {
    showEnglishValue,
    showShiftedValue,
    disabled,
    readonly: ro,
    readOnly,
    placeholder,
    rows,
    maxLength,
    name,
    required,
    theme,
    langMode,
    target,
    noTextarea,
    convertLatinPaste,
    normalizeDigits,
    uiLang,
  } = props;

  // Sync attributes when props change
  useEffect(() => {
    const el = instanceRef.current;
    if (!el) return;
    syncAttributes(el, {
      showEnglishValue,
      showShiftedValue,
      disabled,
      readonly: ro,
      readOnly,
      placeholder,
      rows,
      maxLength,
      name,
      required,
      theme,
      langMode,
      target,
      noTextarea,
      convertLatinPaste,
      normalizeDigits,
      uiLang,
    });
  }, [
    showEnglishValue,
    showShiftedValue,
    disabled,
    ro,
    readOnly,
    placeholder,
    rows,
    maxLength,
    name,
    required,
    theme,
    langMode,
    target,
    noTextarea,
    convertLatinPaste,
    normalizeDigits,
    uiLang,
  ]);

  // Sync controlled value without disturbing cursor if already equal
  useEffect(() => {
    const el = instanceRef.current;
    if (!el || props.value === undefined) return;
    const next = props.value == null ? '' : String(props.value);
    if (el.value !== next) {
      el.value = next;
    }
  }, [props.value]);

  // Sync targetElement prop (supports either DOM node or React ref)
  useEffect(() => {
    const el = instanceRef.current;
    if (!el || props.targetElement === undefined) return;
    const targetNode = props.targetElement && 'current' in props.targetElement
      ? props.targetElement.current
      : props.targetElement;
    el.targetElement = targetNode ?? null;
  }, [props.targetElement]);

  useImperativeHandle(ref, () => ({
    get element() {
      return instanceRef.current;
    },
    getValue: () => instanceRef.current?.value ?? '',
    getTextAreaValue: () => instanceRef.current?.getTextAreaValue() ?? '',
    resetValue: () => instanceRef.current?.resetValue(),
    setValue: (text) => instanceRef.current?.setValue(text),
    focus: () => instanceRef.current?.focus(),
    blur: () => instanceRef.current?.blur(),
    checkValidity: () => instanceRef.current?.checkValidity() ?? true,
    reportValidity: () => instanceRef.current?.reportValidity() ?? true,
  }));

  return React.createElement('div', {
    ref: containerRef,
    className: props.className,
    style: props.style,
  });
});

function syncAttributes(el, props) {
  setBoolAttr(el, 'show-english-value', props.showEnglishValue);
  setBoolAttr(el, 'show-shifted-value', props.showShiftedValue);
  setBoolAttr(el, 'disabled', props.disabled);
  setBoolAttr(el, 'readonly', props.readOnly ?? props.readonly);
  setBoolAttr(el, 'required', props.required);
  setBoolAttr(el, 'no-textarea', props.noTextarea);
  setBoolAttr(el, 'convert-latin-paste', props.convertLatinPaste);
  setBoolAttr(el, 'normalize-digits', props.normalizeDigits);

  setStrAttr(el, 'placeholder', props.placeholder);
  setStrAttr(el, 'rows', props.rows);
  setStrAttr(el, 'maxlength', props.maxLength);
  setStrAttr(el, 'name', props.name);
  setStrAttr(el, 'theme', props.theme);
  setStrAttr(el, 'lang-mode', props.langMode);
  setStrAttr(el, 'target', props.target);
  setStrAttr(el, 'ui-lang', props.uiLang);
}

export { PersianKeyboard };
