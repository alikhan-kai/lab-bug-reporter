/**
 * Where a key moves the highlight in a list of options, as in a native select: the arrows step and stop at the ends,
 * Home and End jump. Null when the key does not move it.
 */
export function moveOptionIndex(currentIndex: number, key: string, optionCount: number): number | null {
  if (optionCount === 0) return null;
  switch (key) {
    case 'ArrowDown':
      return Math.min(optionCount - 1, currentIndex + 1);
    case 'ArrowUp':
      return Math.max(0, currentIndex - 1);
    case 'Home':
      return 0;
    case 'End':
      return optionCount - 1;
    default:
      return null;
  }
}
