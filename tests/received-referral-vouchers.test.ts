import { expect, it } from 'vitest';
import { remainingRewardDays, rewardDate, rewardHistoryUrl, rewardPeriodLabel } from '../src/components/referral/received-vouchers';

it('requests separate monthly and annual histories with twenty voucher rows per page', () => {
  expect(rewardHistoryUrl('MONTHLY_TOP', 2)).toBe('/referrals/reward-vouchers?periodType=MONTHLY_TOP&page=2&pageSize=20');
  expect(rewardHistoryUrl('ANNUAL_RANK', 1)).toBe('/referrals/reward-vouchers?periodType=ANNUAL_RANK&page=1&pageSize=20');
});
it('labels the actual reward period separately from the issuance date', () => {
  expect(rewardPeriodLabel({ periodType: 'MONTHLY_TOP', month: '2026-11', rankName: '' })).toBe('Top 50 tháng 11/2026');
  expect(rewardPeriodLabel({ periodType: 'ANNUAL_RANK', month: '2025', rankName: 'Vàng' })).toBe('Rank Vàng · Năm 2025');
  expect(rewardDate('2026-12-07T01:27:00Z', true)).toBe('08:27 07/12/2026');
});
it('does not show negative remaining validity', () => {
  expect(remainingRewardDays('2026-12-08T01:00:00Z', Date.parse('2026-12-07T01:00:00Z'))).toBe(1);
  expect(remainingRewardDays('2026-12-06T01:00:00Z', Date.parse('2026-12-07T01:00:00Z'))).toBe(0);
});
