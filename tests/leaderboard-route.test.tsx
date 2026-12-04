import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import ReferralScreen from '../src/screens/ReferralScreen';
import { currentReferralMonth } from '../src/components/referral/program';
vi.mock('../src/components/affiliate/AffiliateRankIcon', () => ({ AffiliateRankIcon: () => null }));
const state = vi.hoisted(() => ({ user: null as null | { id: string; fullName: string }, participating: false, annualPublished: false, capFull: false, queries: [] as { queryKey: unknown[]; enabled?: boolean; queryFn: () => Promise<unknown> }[], mutation: null as null | { mutationFn: () => Promise<unknown> }, request: vi.fn(), actions: {} as Record<string, () => void> }));
vi.mock('react-native', () => ({ View: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>, StyleSheet: { create: (v: unknown) => v }, ScrollView: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Modal: () => null, useWindowDimensions: () => ({ width: 1200 }), Pressable: ({ children, accessibilityLabel, onPress }: { children: React.ReactNode; accessibilityLabel: string; onPress: () => void }) => { state.actions[accessibilityLabel] = onPress; return <button>{children}</button>; } }));
vi.mock('expo-image', () => ({ Image: () => null }));
vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('lucide-react-native', () => ({ Gift: () => null, Crown: () => null, Users: () => null, Ticket: () => null, CircleCheck: () => null, Info: () => null, ChevronLeft: () => null, ChevronRight: () => null, Trophy: () => null, UserRound: () => null, X: () => null }));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: React.PropsWithChildren) => <main>{children}</main>, Button: ({ title }: { title: string }) => <button>{title}</button>, LoginNotice: () => <p>Login</p>, Empty: ({ text }: { text: string }) => <p>{text}</p>, Status: () => null }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: () => null }));
vi.mock('../src/components/affiliate/ShareLinkActions', () => ({ ShareLinkActions: () => <p>Private sharing</p> }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (value: { user: typeof state.user }) => unknown) => select({ user: state.user }) }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }), useMutation: (options: NonNullable<typeof state.mutation>) => { state.mutation = options; return { mutate: vi.fn() }; }, useQuery: (options: typeof state.queries[number]) => {
  state.queries.push(options); const annual = options.queryKey.includes('ANNUAL_RANK');
  return { data: options.queryKey[0] === 'referral-program' ? { id: 'program', month: options.queryKey[2], periodType: annual ? 'ANNUAL_RANK' : 'MONTHLY_TOP', status: annual && state.annualPublished ? 'PUBLISHED' : 'UNPUBLISHED', startsAt: '2026-01-01T00:00:00Z', endsAt: '2027-01-01T00:00:00Z', publishedAt: annual && state.annualPublished ? '2026-01-01T00:00:00Z' : null, ranks: [], topRewards: [], maximumParticipants: 100, participantCount: state.capFull ? 100 : 1 } : options.queryKey[0] === 'referral-me' ? { isParticipating: annual && state.participating, rank: 0, rankName: 'Chưa đạt hạng', rankRewards: [], successfulReferrals: 0, pendingReferrals: 0, position: null, nextRank: 'Bạc', nextRankMinReferrals: 10, referralsToNextRank: 10 } : options.queryKey[0] === 'referral-invitation' ? { code: 'CODE', url: 'https://example.test/register?ref=CODE' } : undefined, refetch: vi.fn() };
} }));
beforeEach(() => { vi.clearAllMocks(); state.user = null; state.queries = []; state.participating = false; state.annualPublished = false; state.capFull = false; state.mutation = null; });
it('keeps Top50 and annual programs public without exposing private invitation to guests', async () => {
  const html = renderToStaticMarkup(<ReferralScreen />);
  expect(html).toContain('Chương trình Top tháng chưa được công bố'); expect(html).toContain('Bảng Top50 giới thiệu tháng'); expect(html).toContain('Hạng tích lũy trong năm'); expect(html).toContain('Login'); expect(html).not.toContain('Private sharing');
  expect(html).not.toContain('Tuần này');
  expect(state.queries.filter(q => ['referral-me', 'referral-invitation'].includes(String(q.queryKey[0]))).every(q => q.enabled === false)).toBe(true);
  const month = currentReferralMonth();
  await state.queries[0].queryFn(); expect(state.request).toHaveBeenCalledWith('GET', `/referrals/program?month=${month}&periodType=MONTHLY_TOP`);
  await state.queries[1].queryFn(); expect(state.request).toHaveBeenCalledWith('GET', `/referrals/program?month=${month.slice(0, 4)}&periodType=ANNUAL_RANK`);
});
it('keeps sharing available to an annual participant while monthly Top is unpublished', async () => {
  state.user = { id: 'member-42', fullName: 'Member' }; state.annualPublished = true; state.participating = true;
  const html = renderToStaticMarkup(<ReferralScreen />); expect(html).toContain('Private sharing'); expect(html).toContain('Chương trình Top tháng chưa được công bố');
  const me = state.queries.find(q => q.queryKey[0] === 'referral-me' && q.queryKey.includes('ANNUAL_RANK'))!;
  expect(me.queryKey).toContain('member-42'); expect(me.enabled).toBe(true);
  const invite = state.queries.find(q => q.queryKey[0] === 'referral-invitation')!; expect(invite.enabled).toBe(true); await invite.queryFn(); expect(state.request).toHaveBeenCalledWith('GET', '/referrals/invitation');
});
it.each([true, false])('does not gate sharing or year progress on annual voucher enrollment when published=%s', annualPublished => {
  state.user = { id: 'member', fullName: 'Member' }; state.annualPublished = annualPublished; state.participating = false; state.capFull = true;
  const html = renderToStaticMarkup(<ReferralScreen />);
  expect(html).toContain('Private sharing'); expect(html).toContain('Chưa đạt hạng'); expect(html).not.toContain('Đã đủ suất'); expect(html).not.toContain('Đăng ký voucher hạng năm');
  expect(state.queries.find(query => query.queryKey[0] === 'referral-invitation')?.enabled).toBe(true);
  expect(html).toContain('Mỗi Rank chỉ có một người đủ điều kiện');
  expect(html).not.toContain('không giới hạn số người đạt Rank');
});
it('never sends annual participation requests or exposes registration controls', () => {
  state.user = { id: 'member', fullName: 'Member' }; state.annualPublished = true; state.capFull = true;
  const html = renderToStaticMarkup(<ReferralScreen />); expect(state.mutation).toBeNull(); expect(html).not.toContain('Đăng ký voucher'); expect(html).not.toContain('Đã đủ suất');
});
it('rejects a response that exceeds the server Top50 contract', async () => {
  renderToStaticMarkup(<ReferralScreen />); state.request.mockResolvedValue({ totalItems: 51, items: [] });
  await expect(state.queries.find(q => q.queryKey[0] === 'referral-leaderboard')!.queryFn()).rejects.toThrow('Top50');
});
