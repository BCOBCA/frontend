import { expect, it } from 'vitest';
import { referralBundleSummary, referralOrderMinimum, topRewardItems } from '../src/components/referral/program';
it('sums every independent voucher entitlement instead of collapsing a rank pack to one voucher', () => {
  expect(referralBundleSummary([{ name: 'A', value: 200000, quantity: 5 }, { name: 'B', value: 500000, quantity: 6 }, { name: 'C', value: 1000000, quantity: 3 }])).toEqual({ quantity: 14, totalValue: 7000000 });
  expect(referralBundleSummary([])).toEqual({ quantity: 0, totalValue: 0 });
});
it('keeps legacy single Top rewards and reports configured eligibility minima without inventing one', () => {
  const reward = { name: 'Legacy single',value: 50000,quantity: 1 };
  expect(topRewardItems({ reward })).toEqual([reward]);
  expect(topRewardItems({ reward,rewards: [] })).toEqual([]);
  expect(referralOrderMinimum(125000)).toContain('125.000đ');
  expect(referralOrderMinimum(0)).toBe('Không yêu cầu giá trị đơn tối thiểu.');
  expect(referralOrderMinimum()).not.toContain('Không yêu cầu');
});
