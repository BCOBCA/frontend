import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import UserWalletScreen from '../src/screens/UserWalletScreen';
import UserWalletHistoryScreen from '../src/screens/UserWalletHistoryScreen';
import TransactionsRedirect from '../app/user-wallet-transactions';
import WithdrawalsRedirect from '../app/user-withdrawals';
const state = vi.hoisted(() => ({ user: { id: 'member' } as { id: string } | null, request: vi.fn(), push: vi.fn(), queries: [] as { queryKey: unknown[]; queryFn: () => Promise<unknown> }[], history: undefined as undefined | (() => void), withdrawal: undefined as undefined | (() => void) }));
vi.mock('expo-router', () => ({ router: { push: state.push }, Redirect: ({ href }: { href: string }) => <p>{href}</p> }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (value: { user: typeof state.user }) => unknown) => select({ user: state.user }) }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: typeof state.queries[number]) => { state.queries.push(options); return { data: { items: [], totalPages: 0 }, isLoading: false, error: null, refetch: vi.fn() }; } }));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, LoginNotice: () => <p>Login required</p> }));
vi.mock('../src/components/affiliate/AffiliateTransferDialog', () => ({ AffiliateTransferDialog: () => null }));
vi.mock('../src/components/wallet/UserWalletOverviewView', () => ({ UserWalletOverviewView: ({ onHistory, onWithdraw }: { onHistory: () => void; onWithdraw: () => void }) => { state.history = onHistory; state.withdrawal = onWithdraw; return null; } }));
vi.mock('../src/components/wallet/UserWalletHistoryView', () => ({ UserWalletHistoryView: () => null }));
beforeEach(() => { vi.clearAllMocks(); state.user = { id: 'member' }; state.queries = []; state.history = undefined; state.withdrawal = undefined; });
it('keeps balance and unified history queries unmounted for guests', () => {
  state.user = null;
  expect(renderToStaticMarkup(<UserWalletScreen />)).toContain('Login required');
  expect(renderToStaticMarkup(<UserWalletHistoryScreen />)).toContain('Login required');
  expect(state.queries).toEqual([]);
});
it('loads only five recent activities and navigates to the unified history or withdrawal form', async () => {
  renderToStaticMarkup(<UserWalletScreen />);
  expect(state.queries.map(x => x.queryKey)).toEqual([['user-wallet', 'member'], ['user-wallet-history', 'member', 'preview']]);
  for (const query of state.queries) await query.queryFn();
  expect(state.request.mock.calls).toEqual([['GET', '/wallet'], ['GET', '/wallet/history?page=1&pageSize=5&direction=all']]);
  state.history!(); state.withdrawal!(); expect(state.push.mock.calls).toEqual([['/user-wallet-history'], ['/withdrawal']]);
});
it('requests one server-paginated history of twenty rows scoped to the current member', async () => {
  renderToStaticMarkup(<UserWalletHistoryScreen />);
  expect(state.queries[0].queryKey).toEqual(['user-wallet-history', 'member', 'all', '', 1]);
  await state.queries[0].queryFn(); expect(state.request).toHaveBeenCalledWith('GET', '/wallet/history?page=1&pageSize=20&direction=all');
  expect(state.queries).toHaveLength(1);
});
it('keeps both old bookmarks working through the same history page', () => {
  expect(renderToStaticMarkup(<TransactionsRedirect />)).toContain('/user-wallet-history');
  expect(renderToStaticMarkup(<WithdrawalsRedirect />)).toContain('/user-wallet-history');
});
