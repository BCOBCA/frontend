import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import ReferralScreen from '../src/screens/ReferralScreen';
import { currentReferralMonth } from '../src/components/referral/program';
const state = vi.hoisted(() => ({ user: null as null | { id: string }, tab: 'month', queries: [] as { queryKey: unknown[]; enabled?: boolean; queryFn: () => Promise<unknown> }[], request: vi.fn() }));
vi.mock('react', async importOriginal => {
  const actual = await importOriginal<typeof import('react')>();
  return { ...actual, useState: (initial: unknown) => actual.useState(initial === 'month' ? state.tab : initial) };
});
vi.mock('react-native', () => ({ View: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>, StyleSheet: { create: (value: unknown) => value }, ScrollView: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Modal: () => null, useWindowDimensions: () => ({ width: 1200 }), Pressable: ({ children }: React.PropsWithChildren) => <button>{children}</button> }));
vi.mock('expo-image', () => ({ Image: () => null }));
vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['ArrowRight','Award','CalendarDays','ChartNoAxesColumn','ChevronLeft','ChevronRight','CircleCheck','CircleHelp','Clock3','Gift','Info','Share2','Trophy','X','UserRound'].map(name => [name, () => null])));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: React.PropsWithChildren) => <main>{children}</main>, Button: ({ title }: { title: string }) => <button>{title}</button>, LoginNotice: () => <p>Login</p>, Empty: ({ text }: { text: string }) => <p>{text}</p>, Status: () => null }));
vi.mock('../src/components/referral/ReferralHero', () => ({ ReferralHero: () => null }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: () => null }));
vi.mock('../src/components/referral/ReferralRewards', () => ({ ReferralRewards: () => <p>Detailed reward policy</p> }));
vi.mock('../src/components/referral/ReferralRewardSummary', () => ({ ReferralRewardSummary: () => null }));
vi.mock('../src/components/affiliate/ShareLinkActions', () => ({ ShareLinkActions: () => <p>Private sharing</p> }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (value: { user: typeof state.user }) => unknown) => select({ user: state.user }) }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: typeof state.queries[number]) => {
  state.queries.push(options);
  const data = options.queryKey[0] === 'referral-program' ? { month: options.queryKey[2], periodType: options.queryKey[1], status: 'UNPUBLISHED', ranks: [], topRewards: [] }
    : options.queryKey[0] === 'referral-invitation' ? { code: 'CODE', url: 'https://example.test/register?ref=CODE' }
    : options.queryKey[0] === 'referral-me' ? { rank: 0, rankName: 'Chưa được xếp hạng' }
    : { items: [], totalItems: 0, totalPages: 0 };
  return { data, isLoading: false, refetch: vi.fn() };
} }));
beforeEach(() => { vi.clearAllMocks(); state.user = null; state.queries = []; state.tab = 'month'; });
it('keeps standings public and private referral data disabled for guests', () => {
  const html = renderToStaticMarkup(<ReferralScreen />);
  expect(html).toContain('Top 50 tháng'); expect(html).toContain('Login'); expect(html).not.toContain('Private sharing');
  expect(state.queries.filter(query => ['referral-me', 'referral-invitation'].includes(String(query.queryKey[0]))).every(query => query.enabled === false)).toBe(true);
});
it('shows annual members instead of reward rules and queries the selected year', async () => {
  state.tab = 'year';
  const html = renderToStaticMarkup(<ReferralScreen />);
  expect(html).toContain(`Xếp hạng Rank năm ${currentReferralMonth().slice(0, 4)}`); expect(html).toContain('Lượt hợp lệ');
  expect(html).toContain('Chưa có thành viên có lượt giới thiệu hợp lệ trong năm này.');
  expect(html).not.toContain('Detailed reward policy');
  const query = state.queries.find(query => query.queryKey[0] === 'referral-leaderboard' && query.queryKey.includes('ANNUAL_RANK'))!;
  expect(query.enabled).toBe(true); await query.queryFn();
  expect(state.request).toHaveBeenCalledWith('GET', `/referrals/leaderboard?month=${currentReferralMonth().slice(0, 4)}&periodType=ANNUAL_RANK&page=1&pageSize=10`);
});
it('does not fetch annual standings before opening the year tab', () => {
  renderToStaticMarkup(<ReferralScreen />);
  expect(state.queries.find(query => query.queryKey[0] === 'referral-leaderboard' && query.queryKey.includes('ANNUAL_RANK'))?.enabled).toBe(false);
});
it('allows sharing when reward programs are unpublished', () => {
  state.user = { id: 'member' };
  const html = renderToStaticMarkup(<ReferralScreen />);
  expect(html).toContain('Private sharing'); expect(html).not.toContain('Đăng ký voucher');
  expect(state.queries.find(query => query.queryKey[0] === 'referral-invitation')?.enabled).toBe(true);
});
it('preserves the monthly Top50 response guard', async () => {
  renderToStaticMarkup(<ReferralScreen />); state.request.mockResolvedValue({ totalItems: 51, items: [] });
  await expect(state.queries.find(query => query.queryKey[0] === 'referral-leaderboard' && query.queryKey.includes('MONTHLY_TOP'))!.queryFn()).rejects.toThrow('Top50');
});
it('provides reward value and voucher condition links for both month and year', () => {
  const html = renderToStaticMarkup(<ReferralScreen />);
  expect(html.match(/Xem giá trị và điều kiện voucher/g)).toHaveLength(2);
});
