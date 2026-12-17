export type LangMode = 'fa' | 'en';
export type ThemeMode = 'auto' | 'light' | 'dark';
export type UILang = 'fa' | 'en';

export interface PersianInputEventDetail {
  char: string;
  cursorPosition: number;
}

export interface PersianChangeEventDetail {
  value: string;
}

export interface PersianSubmitEventDetail {
  value: string;
}

export interface PersianModeChangeEventDetail {
  langMode: LangMode;
}

export type PersianInputEvent = CustomEvent<PersianInputEventDetail>;
export type PersianChangeEvent = CustomEvent<PersianChangeEventDetail>;
export type PersianSubmitEvent = CustomEvent<PersianSubmitEventDetail>;
export type PersianModeChangeEvent = CustomEvent<PersianModeChangeEventDetail>;

export interface PersianKeyboardEventMap extends HTMLElementEventMap {
  'persian-input': PersianInputEvent;
  'persian-change': PersianChangeEvent;
  'persian-submit': PersianSubmitEvent;
  'persian-mode-change': PersianModeChangeEvent;
}

export declare class PersianKeyboard extends HTMLElement {
  static readonly formAssociated: true;
  static readonly observedAttributes: readonly string[];

  value: string;
  name: string;
  disabled: boolean;
  readOnly: boolean;
  placeholder: string;
  theme: ThemeMode;
  langMode: LangMode;
  target: string;
  targetElement: HTMLInputElement | HTMLTextAreaElement | null;

  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;

  checkValidity(): boolean;
  reportValidity(): boolean;

  /** Returns the current text value (alias for `.value`). */
  getTextAreaValue(): string;
  /** Sets the text value programmatically and records an undo snapshot. */
  setValue(text: string): void;
  /** Clears all text and resets undo history. */
  resetValue(): void;
  focus(): void;
  blur(): void;

  addEventListener<K extends keyof PersianKeyboardEventMap>(
    type: K,
    listener: (this: PersianKeyboard, ev: PersianKeyboardEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'persian-keyboard': PersianKeyboard;
  }
}
