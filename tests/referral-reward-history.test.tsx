import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ReferralRewardMonth } from '../src/components/referral/ReferralRewardMonth';
import type { ReferralRewardMonthEntry } from '../src/components/referral/history';
vi.mock('react-native', () => ({ View: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>, StyleSheet: { create: (value: unknown) => value } }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: () => null }));
const result: ReferralRewardMonthEntry = { month: '2026-11', status: 'CLOSED', rank: 3, rankName: 'Vàng tháng trước', rankIcon: 'star', rankColor: '#987000', position: 2, successfulReferrals: 31, totalValue: 90000, rankReward: { name: 'Voucher hạng cũ', value: 20000, quantity: 2 }, topReward: { name: 'Voucher Top cũ', value: 50000, quantity: 1 }, grants: [
  { id: 'rank-grant', type: 'RANK', status: 'ISSUED', name: 'Voucher hạng cũ', value: 20000, quantity: 2, expiresAt: null, vouchers: [{ id: 'used', code: 'UNIT-USED', status: 'USED', expiresAt: '2026-12-10T00:00:00Z', usedAt: '2026-11-29T00:00:00Z', value: 20000, discountType: 'FIXED', discountValue: 20000, maxDiscount: null, minOrderAmount: 100000 }, { id: 'held', code: 'UNIT-HELD', status: 'HELD', expiresAt: '2026-12-10T00:00:00Z', usedAt: null, value: 20000, discountType: 'FIXED', discountValue: 20000, maxDiscount: null, minOrderAmount: 100000 }] },
  { id: 'top-grant', type: 'LEADERBOARD', status: 'FAILED', name: 'Voucher Top cũ', value: 50000, quantity: 1, expiresAt: null, vouchers: [] },
] };
it('shows final monthly snapshots and separates both reward types and per-unit statuses', () => {
  const html = renderToStaticMarkup(<ReferralRewardMonth result={result} />);
  for (const value of ['2026-11', 'Vàng tháng trước', '#2', '31', 'Thưởng hạng', 'Thưởng Top', 'UNIT-USED', 'UNIT-HELD', 'Đã sử dụng', 'Tạm giữ để xác minh', 'Đang chờ cấp lại', '100.000']) expect(html).toContain(value);
  expect(html).not.toContain('Ví Affiliate'); expect(html).not.toContain('Số dư');
});
it('shows a missing grant as not issued without inventing voucher codes', () => {
  const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result, rankReward: null, topReward: null, totalValue: 0, grants: [] }} />);
  expect(html).toContain('Không có phần thưởng'); expect(html).not.toContain('UNIT-');
});
it('renders annual rank rewards independently without presenting monthly Top or a year position', () => {
  const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result, month: '2026', periodType: 'ANNUAL_RANK', rankReward: null, rankRewards: [result.rankReward!, { name: 'Voucher khác', value: 50000, quantity: 1 }], topReward: null, grants: [{ ...result.grants[0], type: 'ANNUAL_RANK', issuedAt: '2026-12-31T17:00:00Z', quantity: 3, totalValue: 90000 }] }} />);
  expect(html).toContain('Hạng năm 2026'); expect(html).toContain('Bộ voucher hạng cuối năm'); expect(html).toContain('Tích lũy năm: 31'); expect(html).toContain('UNIT-USED'); expect(html).toContain('3 voucher'); expect(html).toContain('Voucher khác'); expect(html).toContain('Ngày trao thưởng:');
  expect(html).not.toContain('Thưởng Top'); expect(html).not.toContain('Vị trí #'); expect(html).not.toContain('Chính sách cũ');
});
it('renders monthly Top-only snapshots without inventing an annual rank for the month', () => {
  const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result, periodType: 'MONTHLY_TOP', rank: 0, rankName: '', rankReward: null, grants: [{ ...result.grants[1], type: 'MONTHLY_TOP' }] }} />);
  expect(html).toContain('Top50 tháng 2026-11'); expect(html).toContain('Thưởng Top tháng'); expect(html).toContain('Vị trí #2'); expect(html).not.toContain('Thưởng hạng'); expect(html).not.toContain('Chính sách cũ');
});
it('keeps an unawarded monthly result outside Top50 explicitly outside the public list', () => {
  const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result, periodType: 'MONTHLY_TOP', position: 51, rankReward: null, topReward: null, grants: [], totalValue: 0 }} />);
  expect(html).toContain('Ngoài Top50 · Vị trí 51'); expect(html).toContain('Không có phần thưởng theo kết quả kỳ này'); expect(html).not.toContain('Thưởng hạng');
});
it('uses the immutable issued grant bundle when a historical result has no bundle array', () => {
  const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result, month: '2026', periodType: 'ANNUAL_RANK', rankRewards: [], rankReward: null, grants: [{ ...result.grants[0], type: 'ANNUAL_RANK', value: 0, rewards: [{ name: 'Snapshot voucher', value: 30000, quantity: 2 }], issuedAt: '2026-12-31T17:00:00Z' }] }} />);
  expect(html).toContain('Snapshot voucher'); expect(html).toContain('2 voucher'); expect(html).toContain('60.000 VNĐ'); expect(html).toContain('Ngày trao thưởng:'); expect(html).not.toContain('Không có phần thưởng');
});
it('shows all monthly snapshot vouchers and falls back to the full grant bundle before legacy first reward', () => {
  const rewards = [{ name: 'Monthly A',value: 20000,quantity: 2 },{ name: 'Monthly B',value: 30000,quantity: 3 }];
  for (const topRewards of [rewards,undefined]) {
    const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result,periodType: 'MONTHLY_TOP',rankReward: null,topReward: rewards[0],topRewards,totalValue: 130000,grants: [{ ...result.grants[1],type: 'MONTHLY_TOP',quantity: 5,rewards }] }} />);
    for (const text of ['Monthly A','Monthly B','5 voucher','130.000']) expect(html).toContain(text);
  }
});
it('shows inline award terms while awaiting approval without exposing premature voucher codes', () => {
  const inline = { name: 'Inline reward', value: 30000, quantity: 1, validDays: 30, isInline: true, definitionId: 'frozen-definition', discountType: 'FIXED', discountValue: 30000 };
  for (const status of ['AWAITING_APPROVAL', 'PENDING', 'ISSUING', 'FAILED']) {
    const html = renderToStaticMarkup(<ReferralRewardMonth result={{ ...result, periodType: 'MONTHLY_TOP', rankReward: null, topReward: null, topRewards: [inline], grants: [{ ...result.grants[0], type: 'MONTHLY_TOP', status, quantity: 1, rewards: [inline] }] }} />);
    expect(html).toContain('Inline reward'); expect(html).toContain('30 ngày');
    expect(html).not.toContain('UNIT-USED'); expect(html).not.toContain('UNIT-HELD');
    if (status === 'AWAITING_APPROVAL') { expect(html).toContain('Chờ quản trị viên duyệt trao thưởng'); expect(html).toContain('Đã tạo 0/1 voucher'); }
  }
});
