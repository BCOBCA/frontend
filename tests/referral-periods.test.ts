import { expect, it } from 'vitest';
import { currentReferralMonth, referralDateTime, referralPeriodLabel, referralPeriodQuery } from '../src/components/referral/program';
import { referralRewardGroups, type ReferralRewardMonthEntry } from '../src/components/referral/history';
it('identifies annual and monthly periods independently across the Vietnam year boundary', () => {
  const current = currentReferralMonth(new Date('2026-12-31T17:00:00Z'));
  expect(current).toBe('2027-01');
  expect(referralPeriodQuery('2026-12', 'MONTHLY_TOP')).toBe('month=2026-12&periodType=MONTHLY_TOP');
  expect(referralPeriodQuery(current.slice(0, 4), 'ANNUAL_RANK')).toBe('month=2027&periodType=ANNUAL_RANK');
  expect(referralDateTime('2026-12-31T17:00:00Z')).toContain('00:00');
  expect(referralDateTime('2026-12-31T17:00:00Z')).toContain('2027');
});
it('keeps legacy awards labeled separately and never presents an annual reward as monthly', () => {
  const historical = { month: '2026-11', rankReward: null, topReward: null } as ReferralRewardMonthEntry;
  expect(referralRewardGroups(historical).map(group => group.type)).toEqual(['RANK', 'LEADERBOARD']);
  expect(referralPeriodLabel('2026-11')).toContain('Chính sách cũ');
  expect(referralRewardGroups({ ...historical, periodType: 'ANNUAL_RANK', month: '2026' }).map(group => group.type)).toEqual(['ANNUAL_RANK']);
  expect(referralRewardGroups({ ...historical, periodType: 'MONTHLY_TOP' }).map(group => group.type)).toEqual(['MONTHLY_TOP']);
  expect(referralPeriodLabel('2026', 'ANNUAL_RANK')).toBe('Hạng năm 2026');
});
