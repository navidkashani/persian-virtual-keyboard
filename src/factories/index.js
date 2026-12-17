import { letterFactory } from './letter.js';
import { numberFactory } from './number.js';
import { backspaceFactory } from './backspace.js';
import { spaceFactory } from './space.js';
import { tabFactory } from './tab.js';
import { enterFactory } from './enter.js';
import { punctuationFactory } from './punctuation.js';
import { ZWNJ } from '../constants/data.js';

/**
 * TaskMaster router: dispatches virtual key press to the appropriate factory.
 * @param {import('../constants/types.js').KeyButton} key - The key that was pressed
 * @param {import('../constants/types.js').KeyboardState} state - Current state
 * @param {boolean} shiftHeld - Whether shift is currently active
 * @param {{ singleLine?: boolean }} [options]
 * @returns {{ stateUpdate: Partial<import('../constants/types.js').KeyboardState>, sealGroup: boolean, char?: string, submit?: boolean } | null}
 */
export function taskMaster(key, state, shiftHeld, options = {}) {
  const char = key.fa;

  switch (key.type) {
    case 'letter':
      return { stateUpdate: letterFactory(state, char), sealGroup: false, char };

    case 'number':
      return { stateUpdate: numberFactory(state, char), sealGroup: false, char };

    case 'punctuation':
      return { stateUpdate: punctuationFactory(state, char), sealGroup: true, char };

    case 'modifier':
      return handleModifier(key, state, shiftHeld, options);

    default:
      return null;
  }
}

function handleModifier(key, state, shiftHeld, options) {
  const isEnglish = state.langMode === 'en' || state.capsLock === true;

  switch (key.fa) {
    case 'Backspace':
      return { stateUpdate: backspaceFactory(state), sealGroup: true };
    case 'Tab':
      return { stateUpdate: tabFactory(state), sealGroup: true, char: '\t' };
    case 'Enter':
      if (options.singleLine) {
        return { stateUpdate: {}, sealGroup: true, submit: true };
      }
      return { stateUpdate: enterFactory(state), sealGroup: true, char: '\n', submit: true };
    case 'ZWNJ':
      return { stateUpdate: spaceFactory(state, true), sealGroup: true, char: ZWNJ };
    case ' ':
      if (shiftHeld && !isEnglish) {
        return { stateUpdate: spaceFactory(state, true), sealGroup: true, char: ZWNJ };
      }
      return { stateUpdate: spaceFactory(state, false), sealGroup: false, char: ' ' };
    default:
      return null;
  }
}
