import { describe, expect, it } from 'vitest';
import { moveOptionIndex } from './optionNavigation';

describe('moveOptionIndex', () => {
  it('steps with the arrows and stops at the ends', () => {
    expect(moveOptionIndex(1, 'ArrowDown', 4)).toBe(2);
    expect(moveOptionIndex(3, 'ArrowDown', 4)).toBe(3);
    expect(moveOptionIndex(1, 'ArrowUp', 4)).toBe(0);
    expect(moveOptionIndex(0, 'ArrowUp', 4)).toBe(0);
  });

  it('jumps to the first and the last option', () => {
    expect(moveOptionIndex(2, 'Home', 4)).toBe(0);
    expect(moveOptionIndex(0, 'End', 4)).toBe(3);
  });

  it('ignores other keys and empty lists', () => {
    expect(moveOptionIndex(1, 'a', 4)).toBeNull();
    expect(moveOptionIndex(0, 'ArrowDown', 0)).toBeNull();
  });
});
