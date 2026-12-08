import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import AffiliateScreen from '../app/affiliate';

const state = vi.hoisted(() => ({ user: { id: 'me' } as { id: string } | null, queries: [] as { queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled: boolean }[], request: vi.fn(), push: vi.fn() }));
vi.mock('react-native', () => ({ View: 'div', Text: 'span', StyleSheet: { create: (value: unknown) => value }, useWindowDimensions: () => ({ width: 393 }) }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: typeof state.queries[number]) => { state.queries.push(options); return { data: undefined, isLoading: false, error: null, refetch: vi.fn() }; } }));
vi.mock('expo-router', () => ({ router: { push: state.push } }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (value: { user: typeof state.user }) => unknown) => select({ user: state.user }) }));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, LoginNotice: () => <p>Login required</p>, Status: () => null }));
vi.mock('../src/components/affiliate/AffiliateDashboardView', () => ({ AffiliateDashboardLinks: () => <p>Dashboard links</p>, AffiliateWalletCard: () => <p>Wallet</p> }));
vi.mock('../src/components/affiliate/AffiliateTransferDialog', () => ({ AffiliateTransferDialog: () => null }));
beforeEach(() => { vi.clearAllMocks(); state.user = { id: 'me' }; state.queries = []; });

it('fetches only the monetary wallet without referral rank or invitation requests', async () => {
  const html = renderToStaticMarkup(<AffiliateScreen />);
  expect(state.queries.map(q => q.queryKey)).toEqual([['affiliate', 'me']]);
  await state.queries[0].queryFn();
  expect(state.request.mock.calls).toEqual([['GET', '/affiliate']]);
  expect(html).toContain('Wallet');
});
it('does not expose private dashboard data to guests', () => {
  state.user = null; const html = renderToStaticMarkup(<AffiliateScreen />);
  expect(html).toContain('Login required'); expect(html).not.toContain('Dashboard links');
  expect(state.queries.every(q => !q.enabled)).toBe(true);
});
