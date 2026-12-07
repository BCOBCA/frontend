import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import ProgramPolicyScreen from '../src/screens/ProgramPolicyScreen';
import { router } from 'expo-router';
const state = vi.hoisted(() => ({ width: 390, queries: [] as { queryKey: string[]; enabled?: boolean }[], error: false, actions: {} as Record<string, () => void>, policy: {} as Record<string, unknown> }));
vi.mock('react-native', () => {
  const Box = ({ children, accessibilityLabel }: { children?: React.ReactNode; accessibilityLabel?: string }) => <div aria-label={accessibilityLabel}>{children}</div>;
  return { View: Box, Text: Box, ScrollView: Box, Pressable: ({ children, accessibilityLabel, onPress }: { children?: React.ReactNode; accessibilityLabel?: string; onPress: () => void }) => { if (accessibilityLabel) state.actions[accessibilityLabel] = onPress; return <button>{children}</button>; }, StyleSheet: { create: (v: unknown) => v }, useWindowDimensions: () => ({ width: state.width }) };
});
vi.mock('react-native-safe-area-context', () => ({ SafeAreaView: ({ children }: React.PropsWithChildren) => <main>{children}</main> }));
vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['Crown', 'Users', 'Ticket', 'CircleCheck', 'Gift', 'Handshake', 'Info', 'ShieldCheck', 'ListChecks', 'Share2', 'Link2', 'Percent', 'BadgePercent', 'ShoppingCart', 'Wallet', 'ClipboardList', 'MessageSquare', 'ArrowRight', 'Plus', 'ChartNoAxesColumnIncreasing'].map(name => [name, () => null])));
vi.mock('../src/components/affiliate/AffiliatePolicyArt', () => ({ AffiliatePolicyArt: () => <span>Affiliate illustration</span> }));
vi.mock('../src/components/affiliate/AffiliateLinkArt', () => ({ AffiliateLinkArt: () => null }));
vi.mock('../src/components/affiliate/AffiliateRankIcon', () => ({ AffiliateRankIcon: () => null }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: () => null }));
vi.mock('../src/components/common/ui', () => ({ Header: () => null, Status: ({ error }: { error?: Error }) => error ? <p>Config unavailable</p> : null }));
vi.mock('../src/services/api', () => ({ request: vi.fn() }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: typeof state.queries[number]) => { state.queries.push(options); const reward = { name: 'Configured voucher', value: 32100, quantity: 2, validDays: 30, minOrderAmount: 120000 }; return { data: state.error ? undefined : options.queryKey[0] === 'affiliate-policy' ? { minimumWithdrawal: 100000, withdrawalFee: 0, attributionDays: 7, ...state.policy } : { month: options.queryKey[2], periodType: options.queryKey[1], publishedAt: null, minOrderAmount: 200000, ranks: options.queryKey[1] === 'ANNUAL_RANK' ? [{ rank: 1, name: 'Configured rank', minSuccessfulReferrals: 9, icon: '', color: '#000', reward: null, rewards: [reward, { ...reward, name: 'Configured second voucher', value: 10000, quantity: 3 }] }] : [], topRewards: options.queryKey[1] === 'MONTHLY_TOP' ? [{ id: 'top', name: 'Configured Top group', fromPosition: 1, toPosition: 3, minSuccessfulReferrals: 2, reward }] : [] }, error: state.error ? new Error() : null, refetch: vi.fn() }; } }));
beforeEach(() => { state.queries = []; state.error = false; state.actions = {}; state.policy = {}; vi.clearAllMocks(); });
it.each([390, 768, 1280])('shows twelve Affiliate sections without referral ranks at width %s', width => {
  state.width = width; const html = renderToStaticMarkup(<ProgramPolicyScreen />);
  expect(html).toContain('12. Khiếu nại và thay đổi chính sách'); expect(html).toContain('tối đa 15%'); expect(html).toContain('tối đa 10%'); expect(html).toContain('Sản phẩm của tôi'); expect(html).not.toContain('Configured rank'); expect(html).not.toContain('Hệ thống 5 hạng');
  expect(state.queries.find(q => q.queryKey[0] === 'referral-program')?.enabled).toBe(false);
  expect(html).toContain('Affiliate illustration'); expect(html).toContain('Khám phá sản phẩm'); expect(html).toContain('Xem hướng dẫn');
  expect(html).toContain('Mục lục chính sách Affiliate'); expect(html).toContain('Hoa hồng từ shop'); expect(html).toContain('Tài trợ từ sàn');
});
it('loads annual rank and monthly Top rewards from their separate published configurations', () => {
  const html = renderToStaticMarkup(<ProgramPolicyScreen referral />);
  for (const text of ['Configured rank', 'Configured Top group', 'Configured voucher', '32.100', '120.000', '30 ngày', 'Voucher theo vị trí / nhóm Top tháng', 'Hạng và bộ voucher cuối năm', 'reset vào 01/01']) expect(html).toContain(text);
  expect(state.queries.find(q => q.queryKey[0] === 'affiliate-policy')?.enabled).toBe(false);
  expect(html).not.toContain('Chưa công bố quà Top tháng');
  expect(html).not.toContain('Xem trước cấu hình từ hệ thống');
  expect(html).not.toContain('đang ở trạng thái xem trước, chưa công bố');
});
it('reports missing configuration without inventing amounts', () => {
  state.error = true; const html = renderToStaticMarkup(<ProgramPolicyScreen />);
  expect(html).toContain('Config unavailable'); expect(html).toContain('Chưa công bố'); expect(html).not.toContain('100.000');
});
it('opens the product catalog from the banner action', () => {
  renderToStaticMarkup(<ProgramPolicyScreen />); state.actions['Khám phá sản phẩm']();
  expect(router.push).toHaveBeenCalledWith('/info/collaboration');
});
it('explains funding, attribution, refunds, withdrawals and complaints in full', () => {
  const html = renderToStaticMarkup(<ProgramPolicyScreen />);
  for (const text of ['Phạm vi áp dụng:', 'Phiên hoặc thiết bị:', 'Hai chữ số thập phân', 'Ví dụ minh họa', 'Tiền COD:', 'Đã rút tiền trước khi hoàn hàng:', 'Hồ sơ yêu cầu rút:', 'Thông tin cần cung cấp:', 'Giao dịch lịch sử:']) expect(html).toContain(text);
  expect(html).not.toContain('tỷ lệ hạng tại thời điểm');
});
it('explains monthly Top50, yearly reset, year-end awards and voucher handling in full', () => {
  const html = renderToStaticMarkup(<ProgramPolicyScreen referral />);
  for (const text of ['Quan hệ giới thiệu:', 'Giá trị đơn theo chính sách áp dụng:', 'Chỉ yêu cầu giá trị đơn tối thiểu nếu chính sách kỳ có cấu hình mức này.', 'Lượt đang chờ qua tháng:', 'Thưởng hạng:', 'Thưởng Top:', 'Cùng một mẫu voucher:', 'Cấp thưởng chưa thành công:', 'Voucher đã sử dụng:', 'Thông tin cần cung cấp:']) expect(html).toContain(text);
  expect(html).not.toContain('Giá trị đơn tối thiểu để xét hạng năm:');
  expect(html).not.toContain('Điều kiện tham gia Top tháng:');
  expect(html).toContain('7 ngày');
  for (const text of ['Tối đa 50 thành viên:', 'Đặt lại vào năm mới:', 'Chốt hạng cuối năm:', 'Chốt Top hàng tháng:', 'không được chốt thưởng lại mỗi tháng', 'quà hiện vật']) expect(html).toContain(text);
  expect(html).toContain('Không có thủ tục đăng ký chương trình');
  expect(html).toContain('Mỗi Rank chỉ một người');
  expect(html).toContain('599');
  expect(html).toContain('800, 700 và 650');
  expect(html).not.toContain('không giới hạn số người đạt');
  expect(html).toContain('không tự nhập lượt của chính sách cũ');
});
it('shows published metadata and contact values while identifying an unapproved version', () => {
  state.policy = { version: 'PRODUCT-V2.1', approvalStatus: 'DRAFT', updatedOn: '2026-12-01', effectiveOn: '2026-12-04', complaintEmail: 'support@example.test', operatorName: 'Đơn vị kiểm thử' };
  const html = renderToStaticMarkup(<ProgramPolicyScreen />);
  for (const text of ['PRODUCT-V2.1', 'Chưa phê duyệt chính thức', '01/12/2026', '04/12/2026', 'support@example.test', 'Đơn vị kiểm thử']) expect(html).toContain(text);
  expect(html).not.toContain('Đã phê duyệt; áp dụng theo ngày hiệu lực');
});
