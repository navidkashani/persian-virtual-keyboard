import type { CSSProperties, ForwardRefExoticComponent, RefAttributes, RefObject } from 'react';
import type {
  LangMode,
  PersianChangeEvent,
  PersianInputEvent,
  PersianKeyboard as PersianKeyboardElement,
  PersianModeChangeEvent,
  PersianSubmitEvent,
  ThemeMode,
  UILang,
} from './index.js';

export type {
  LangMode,
  ThemeMode,
  UILang,
  PersianInputEvent,
  PersianChangeEvent,
  PersianSubmitEvent,
  PersianModeChangeEvent,
  PersianKeyboardElement,
};

export interface PersianKeyboardProps {
  /** Controlled text value */
  value?: string;
  /** Initial uncontrolled text value */
  defaultValue?: string;
  /** Show QWERTY key hints on desktop keys */
  showEnglishValue?: boolean;
  /** Show shifted character hints on desktop keys */
  showShiftedValue?: boolean;
  /** Disable all interaction */
  disabled?: boolean;
  /** Make text read-only */
  readOnly?: boolean;
  /** @deprecated Use `readOnly` */
  readonly?: boolean;
  /** Textarea placeholder text */
  placeholder?: string;
  /** Textarea visible rows */
  rows?: number;
  /** Maximum character length */
  maxLength?: number;
  /** Form field name */
  name?: string;
  /** Mark field as required for form validation */
  required?: boolean;
  /** Color theme: 'auto' | 'light' | 'dark' */
  theme?: ThemeMode;
  /** Active language mode: 'fa' | 'en' */
  langMode?: LangMode;
  /** CSS selector of an external <input> or <textarea> to control */
  target?: string;
  /** External <input>/<textarea> element or React ref to control */
  targetElement?:
    | HTMLInputElement
    | HTMLTextAreaElement
    | RefObject<HTMLInputElement | HTMLTextAreaElement | null>
    | null;
  /** Hide the built-in textarea (keyboard-only mode) */
  noTextarea?: boolean;
  /** Opt-in: convert Latin-only pasted text to Persian using ISIRI mapping */
  convertLatinPaste?: boolean;
  /** Opt-in: normalize ASCII digits (0-9) to Persian digits on paste */
  normalizeDigits?: boolean;
  /** Language of help dialog UI: 'fa' | 'en' */
  uiLang?: UILang;
  /** CSS class on the wrapper container */
  className?: string;
  /** Inline styles (including CSS custom properties) on the wrapper container */
  style?: CSSProperties;
  /** Fired on every character input */
  onPersianInput?: (event: PersianInputEvent) => void;
  /** Fired whenever the full text value changes */
  onPersianChange?: (event: PersianChangeEvent) => void;
  /** Convenience callback receiving the updated string value directly */
  onValueChange?: (value: string) => void;
  /** Fired when Enter is pressed */
  onPersianSubmit?: (event: PersianSubmitEvent) => void;
  /** Fired when switching between Persian ('fa') and English ('en') mode */
  onPersianModeChange?: (event: PersianModeChangeEvent) => void;
}

export interface PersianKeyboardRef {
  readonly element: PersianKeyboardElement | null;
  getValue(): string;
  getTextAreaValue(): string;
  setValue(text: string): void;
  resetValue(): void;
  focus(): void;
  blur(): void;
  checkValidity(): boolean;
  reportValidity(): boolean;
}

export declare const PersianKeyboard: ForwardRefExoticComponent<
  PersianKeyboardProps & RefAttributes<PersianKeyboardRef>
>;
