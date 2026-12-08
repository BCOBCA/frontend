import { expect, it } from 'vitest';
import { canTransferAffiliate, createAffiliateTransferAttempt } from '../src/services/user-wallet';

it('only transfers positive money within settled available funds and without recovery debt', () => {
  expect(canTransferAffiliate('100.25', 100.25, 0)).toBe(true);
  for (const value of ['0', '-1', '1.001', '1e2', '100.26', 'NaN', '']) expect(canTransferAffiliate(value, 100.25, 0)).toBe(false);
  expect(canTransferAffiliate('1', 100, 1)).toBe(false);
});
it('captures the amount under one retry identity', () => {
  const attempt = createAffiliateTransferAttempt(123.45);
  expect(attempt.amount).toBe(123.45);
  expect(attempt.key).toMatch(/^transfer-/);
  expect(createAffiliateTransferAttempt(123.45).key).not.toBe(attempt.key);
});
