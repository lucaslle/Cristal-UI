import { describe, expect, it } from 'vitest';
import { admit, defaultDuration } from '../src/utils/toast-queue';

describe('defaultDuration', () => {
  it('is 5 s for information, success and warning', () => {
    for (const variant of ['info', 'success', 'warning'] as const) expect(defaultDuration({ variant })).toBe(5000);
    expect(defaultDuration({})).toBe(5000);
  });

  it('keeps errors and notifications with an action until they are closed', () => {
    expect(defaultDuration({ variant: 'danger' })).toBe(0);
    expect(defaultDuration({ action: { label: 'Annuler', onAction: () => undefined } })).toBe(0);
  });

  it('follows an explicit duration', () => {
    expect(defaultDuration({ variant: 'danger', duration: 8000 })).toBe(8000);
    expect(defaultDuration({ duration: 0 })).toBe(0);
  });
});

describe('admit', () => {
  it('lets 3 in and keeps the others waiting, in call order', () => {
    expect(admit(0, [1, 2, 3, 4, 5])).toEqual({ enter: [1, 2, 3], wait: [4, 5] });
  });

  it('lets the oldest waiting one in when a place frees up', () => {
    expect(admit(2, [4, 5])).toEqual({ enter: [4], wait: [5] });
  });

  it('lets nobody in when the region is full', () => {
    expect(admit(3, [4])).toEqual({ enter: [], wait: [4] });
    expect(admit(4, [4])).toEqual({ enter: [], wait: [4] });
  });
});
