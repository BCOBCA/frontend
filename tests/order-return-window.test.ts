import { expect, it } from 'vitest';
import { readReturnWindow, returnWindowRemaining, type ReturnWindow } from '../src/services/order-returns';

const window: ReturnWindow = { orderId: 'order',deliveredAt: '2026-11-01T10:00:00Z',returnDeadline: '2026-11-08T10:00:00Z',serverTime: '2026-11-08T09:59:59Z',canRequestReturn: true,hasReturnRequest: false,holdDays: 7 };
it('uses server time and closes exactly at 168 hours', () => {
  expect(returnWindowRemaining(readReturnWindow(window))).toBe(1000);
  expect(returnWindowRemaining({ ...window,serverTime: window.returnDeadline! })).toBe(0);
  expect(returnWindowRemaining({ ...window,serverTime: '2026-10-31T00:00:00Z' })).toBe(0);
});
it('respects server eligibility for remaining items after a partial return', () => {
  expect(returnWindowRemaining({ ...window,hasReturnRequest: true })).toBe(1000);
  expect(returnWindowRemaining({ ...window,canRequestReturn: false })).toBe(0);
  expect(returnWindowRemaining({ ...window,deliveredAt: null,returnDeadline: null })).toBe(0);
});
it.each([null,{}, { ...window,serverTime: 'invalid' }, { ...window,holdDays: 0 }, { ...window,canRequestReturn: 'true' }])('rejects malformed eligibility responses', value => {
  expect(() => readReturnWindow(value)).toThrow();
});
