import { describe, expect, it } from 'vitest';
import { currentReferralMonth, shiftReferralMonth, referralMonths, referralProgress, rewardLabel, rewardTerms } from '../src/components/referral/program';

describe('monthly referral presentation', () => {
  it('uses the Vietnamese month at the UTC boundary', () => {
    expect(currentReferralMonth(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01');
    expect(currentReferralMonth(new Date('2026-12-31T16:59:59Z'))).toBe('2026-12');
  });
  it('moves across years and excludes future months', () => {
    expect(shiftReferralMonth('2027-01', -1)).toBe('2026-12');
    expect(referralMonths('2026-11', '2027-01')).toEqual(['2027-01', '2026-12', '2026-11']);
  });
  it('shows progress within the current rank and never invents a reward', () => {
    expect(referralProgress(20, 10, 30)).toBe(50);
    expect(referralProgress(100, 100, null)).toBe(100);
    expect(rewardLabel(null)).toBe('Chưa cấu hình phần thưởng');
    expect(rewardLabel({ name: 'Quà tháng', value: 50000, quantity: 2 })).toContain('2 × Quà tháng');
  });
  it('describes capped percentage vouchers as a maximum instead of guaranteed fixed value', () => {
    const reward = { name: 'Giảm phần trăm', value: 50000, quantity: 1, discountType: 'PERCENT', discountValue: 10, minOrderAmount: 100000, validDays: 30 };
    expect(rewardLabel(reward)).toContain('Tối đa 50.000đ');
    expect(rewardTerms(reward)).toContain('Giảm 10%');
    expect(rewardTerms(reward)).toContain('Đơn tối thiểu 100.000đ');
  });
});
