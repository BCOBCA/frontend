import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ReferralRewards } from '../src/components/referral/ReferralRewards';
import type { ReferralProgram } from '../src/components/referral/program';
vi.mock('react-native', () => ({ View: ({ children, accessibilityLabel }: React.PropsWithChildren<{ accessibilityLabel?: string }>) => <div aria-label={accessibilityLabel}>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>, StyleSheet: { create: (value: unknown) => value } }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: ({ rank }: { rank: number }) => <i data-rank={rank} /> }));
it('shows all configured rank bundles, their totals and current/next highlights without inventing default prizes', () => {
  const rewards = [{ voucherId: 'a', name: 'Configured 20', value: 20000, quantity: 2, minOrderAmount: 100000, validDays: 180 }, { voucherId: 'b', name: 'Configured 30', value: 30000, quantity: 2, minOrderAmount: 150000, validDays: 180 }];
  const program = { month: '2026', periodType: 'ANNUAL_RANK', publishedAt: null, ranks: Array.from({ length: 5 }, (_, index) => ({ rank: index + 1, name: `Configured Rank ${index + 1}`, minSuccessfulReferrals: (index + 1) * 17, icon: 'medal', color: '#987654', reward: null, rewards })), topRewards: [] } as unknown as ReferralProgram;
  const html = renderToStaticMarkup(<ReferralRewards program={program} currentRank={2} nextRank={3} />);
  expect(html.match(/data-rank=/g)).toHaveLength(5); expect(html).toContain('Configured Rank 2 · Hạng hiện tại'); expect(html).toContain('Configured Rank 3 · Hạng tiếp theo');
  for (const label of ['4 voucher', '100.000 VNĐ', 'Configured 20', 'Configured 30', '150.000đ', '180 ngày', 'Chưa công bố', 'Không cần đăng ký nhận quà']) expect(html).toContain(label);
  expect(html).not.toContain('7.000.000');
  expect(html).toContain('Mỗi Rank chỉ có một người');
  expect(html).toContain('hạng cao nhất còn trống');
  expect(html).not.toContain('Không giới hạn số người đạt');
});
