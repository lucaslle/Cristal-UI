import { describe, expect, test } from 'vitest';
import { toolbarMove } from '../src/utils/toolbar';

const bar = [false, false, true, false];

describe('toolbarMove', () => {
  test('horizontal: right and left, looping, skipping disabled controls', () => {
    expect(toolbarMove('ArrowRight', 'horizontal', bar, 0)).toBe(1);
    expect(toolbarMove('ArrowRight', 'horizontal', bar, 1)).toBe(3);
    expect(toolbarMove('ArrowRight', 'horizontal', bar, 3)).toBe(0);
    expect(toolbarMove('ArrowLeft', 'horizontal', bar, 0)).toBe(3);
    expect(toolbarMove('ArrowLeft', 'horizontal', bar, 3)).toBe(1);
  });

  test('horizontal: up and down are left to the control', () => {
    expect(toolbarMove('ArrowDown', 'horizontal', bar, 0)).toBeUndefined();
    expect(toolbarMove('ArrowUp', 'horizontal', bar, 0)).toBeUndefined();
  });

  test('vertical: down and up, right and left left to the control', () => {
    expect(toolbarMove('ArrowDown', 'vertical', bar, 1)).toBe(3);
    expect(toolbarMove('ArrowUp', 'vertical', bar, 0)).toBe(3);
    expect(toolbarMove('ArrowRight', 'vertical', bar, 0)).toBeUndefined();
  });

  test('Home and End go to the first and last enabled control', () => {
    expect(toolbarMove('Home', 'horizontal', [true, false, false, true], 2)).toBe(1);
    expect(toolbarMove('End', 'vertical', [true, false, false, true], 1)).toBe(2);
  });

  test('nothing to move to: empty or fully disabled bar, other keys', () => {
    expect(toolbarMove('ArrowRight', 'horizontal', [], -1)).toBeUndefined();
    expect(toolbarMove('Home', 'horizontal', [true, true], 0)).toBeUndefined();
    expect(toolbarMove('Enter', 'horizontal', bar, 0)).toBeUndefined();
  });
});
