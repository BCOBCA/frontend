import { expect, it } from 'vitest';
import { referralBundleSummary } from '../src/components/referral/program';
it('sums every independent voucher entitlement instead of collapsing a rank pack to one voucher', () => {
  expect(referralBundleSummary([{ name: 'A', value: 200000, quantity: 5 }, { name: 'B', value: 500000, quantity: 6 }, { name: 'C', value: 1000000, quantity: 3 }])).toEqual({ quantity: 14, totalValue: 7000000 });
  expect(referralBundleSummary([])).toEqual({ quantity: 0, totalValue: 0 });
});
