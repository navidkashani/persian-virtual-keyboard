// @vitest-environment node
import { describe, it, expect } from 'vitest';

describe('SSR safety', () => {
  it('can be imported in a Node environment without DOM globals', async () => {
    expect(typeof window).toBe('undefined');
    expect(typeof HTMLElement).toBe('undefined');
    const mod = await import('../persian-keyboard.js');
    expect(typeof mod.PersianKeyboard).toBe('function');
  });
});
