import { describe, expect, it } from 'vitest';
import { planPlaceholder } from './useLoadingPlaceholder';

const TIMING = { delayMs: 250, minVisibleMs: 400 };

describe('planPlaceholder', () => {
  it('waits before showing the placeholder for a new load', () => {
    expect(planPlaceholder(true, false, 0, TIMING)).toEqual({ isVisible: true, afterMs: 250 });
  });

  it('keeps a shown placeholder until it has been visible long enough', () => {
    expect(planPlaceholder(false, true, 150, TIMING)).toEqual({ isVisible: false, afterMs: 250 });
  });

  it('hides a placeholder at once when it has already been visible long enough', () => {
    expect(planPlaceholder(false, true, 900, TIMING)).toEqual({ isVisible: false, afterMs: 0 });
  });

  it('does nothing while the state already matches the load', () => {
    expect(planPlaceholder(true, true, 100, TIMING)).toBeNull();
    expect(planPlaceholder(false, false, 0, TIMING)).toBeNull();
  });
});
