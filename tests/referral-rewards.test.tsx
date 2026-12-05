import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ReferralRewards } from '../src/components/referral/ReferralRewards';
import { ReferralRankVoucherDialog } from '../src/components/referral/ReferralRankVoucherDialog';
import { ReferralRewardSummary } from '../src/components/referral/ReferralRewardSummary';
import type { ReferralProgram } from '../src/components/referral/program';
vi.mock('react-native', () => ({ View: ({ children, accessibilityLabel, role }: React.PropsWithChildren<{ accessibilityLabel?: string; role?: string }>) => <div role={role} aria-label={accessibilityLabel}>{children}</div>, Modal: ({ children }: React.PropsWithChildren) => <div>{children}</div>, ScrollView: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Pressable: ({ children, accessibilityLabel }: React.PropsWithChildren<{ accessibilityLabel?: string }>) => <button aria-label={accessibilityLabel}>{children}</button>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>, StyleSheet: { create: (value: unknown) => value } }));
vi.mock('lucide-react-native', () => ({ X: () => <i />, Gift: () => <i />, Crown: () => <i />, Users: () => <i />, Ticket: () => <i />, CircleCheck: () => <i />, Info: () => <i /> }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: ({ rank }: { rank: number }) => <i data-rank={rank} /> }));
vi.mock('../src/components/affiliate/AffiliateRankIcon', () => ({ AffiliateRankIcon: ({ level }: { level: number }) => <i data-rank={level + 1} data-legacy-level={level} /> }));
it('shows all configured rank bundles, their totals and current/next highlights without inventing default prizes', () => {
  const rewards = [{ voucherId: 'a', name: 'Configured 20', value: 20000, quantity: 2, minOrderAmount: 100000, validDays: 180 }, { voucherId: 'b', name: 'Configured 30', value: 30000, quantity: 2, minOrderAmount: 150000, validDays: 180 }];
  const program = { month: '2026', periodType: 'ANNUAL_RANK', publishedAt: null, ranks: Array.from({ length: 5 }, (_, index) => ({ rank: index + 1, name: `Configured Rank ${index + 1}`, minSuccessfulReferrals: (index + 1) * 17, icon: 'medal', color: '#987654', reward: null, rewards })), topRewards: [] } as unknown as ReferralProgram;
  const html = renderToStaticMarkup(<ReferralRewards program={program} currentRank={2} nextRank={3} />);
  expect(html.match(/data-rank=/g)).toHaveLength(5); expect(html).toContain('Configured Rank 2 · Hạng hiện tại'); expect(html).toContain('Configured Rank 3 · Hạng tiếp theo');
  for (const label of ['4 voucher', '100.000đ', 'Configured 20', 'Configured 30', 'Điều kiện voucher', 'Chưa công bố', 'Không cần đăng ký nhận quà']) expect(html).toContain(label);
  expect(html).not.toContain('7.000.000');
  expect(html).toContain('Mỗi Rank chỉ có một người');
  expect(html).toContain('hạng cao nhất còn trống');
  expect(html).not.toContain('Không giới hạn số người đạt');
  for (const heading of ['Hạng và bộ voucher cuối năm','Điều kiện (lượt hợp lệ/năm)','Bộ voucher nhận được','Tổng giá trị']) expect(html).toContain(heading);
  expect(html.match(/role="columnheader"/g)).toHaveLength(4);
  for (let level = 0; level < 5; level++) expect(html).toContain(`data-legacy-level="${level}"`);
});
it('shows full voucher redemption conditions in a closable popup', () => {
  const rank = { rank: 1,name: 'Đồng',minSuccessfulReferrals:10,icon:'medal',color:'#A66A3D',reward:null,rewards:[{name:'Voucher 20',value:20000,quantity:2,minOrderAmount:40000,validDays:180},{name:'Voucher 30',value:30000,quantity:2,minOrderAmount:60000,validDays:180}] };
  const html = renderToStaticMarkup(<ReferralRankVoucherDialog rank={rank} year="2026" onClose={vi.fn()} />);
  for (const label of ['role="dialog"','Voucher hạng Đồng','4 voucher','100.000 VNĐ','40.000đ','60.000đ','180 ngày','Đóng điều kiện voucher']) expect(html).toContain(label);
});
it('renders monthly rewards as a table with zero-spend voucher terms and no duplicated minimum-count line', () => {
  const program = { month: '2026-12',periodType: 'MONTHLY_TOP',publishedAt: null,ranks: [],topRewards: [{ id:'top1',name:'Top 1',fromPosition:1,toPosition:1,minSuccessfulReferrals:1,reward:{ name:'Voucher',value:500000,quantity:1,minOrderAmount:0,validDays:30,minSuccessfulReferrals:1 } }] } as unknown as ReferralProgram;
  const html = renderToStaticMarkup(<ReferralRewards program={program} />);
  for (const text of ['Nhóm hạng','Số lượng voucher','Mệnh giá / voucher','Điều kiện nhận thưởng','500.000đ','Đơn từ 0đ','Top 1 cuối tháng']) expect(html).toContain(text);
  expect(html.match(/role="columnheader"/g)).toHaveLength(4);
  expect(html).not.toContain('>Vị trí<');
  expect(html).toContain('role="table"');
  expect(html).not.toContain('Top 1 · Top 1');
  expect(html).not.toContain('Từ 3 lượt');
});
it('shows every monthly voucher, per-person quantity and total value in summary and detailed table', () => {
  const reward = { name: 'Monthly first',value: 20000,quantity: 2,minOrderAmount: 40000,validDays: 30,minSuccessfulReferrals: 4 };
  const program = { month: '2027-01',periodType: 'MONTHLY_TOP',minOrderAmount: 80000,publishedAt: '2027-01-01',ranks: [],topRewards: [{ id: 'bundle',name: 'Monthly pack',fromPosition: 1,toPosition: 3,minSuccessfulReferrals: 4,reward,rewards: [reward,{ ...reward,name: 'Monthly second',value: 30000,quantity: 3 }] }] } as unknown as ReferralProgram;
  const html = renderToStaticMarkup(<ReferralRewards program={program} />);
  for (const text of ['Monthly first','Monthly second','5 voucher','130.000','2 ×','3 ×','Từ 4 lượt','80.000']) expect(html).toContain(text);
  const summary = renderToStaticMarkup(<ReferralRewardSummary program={program} />);
  expect(summary).toContain('5 voucher'); expect(summary).not.toContain('2 voucher');
});
