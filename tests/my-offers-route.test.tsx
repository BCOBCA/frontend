import React, { type ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import MyOffers from '../app/my-offers';
import type { MyOffersView } from '../src/components/promotions/MyOffersView';

type Recovery = { queryFn: () => Promise<unknown>; queryKey: unknown[]; enabled: boolean; refetchOnWindowFocus: boolean; refetchOnReconnect: boolean };
type Query = { enabled?: boolean; queryKey: unknown[]; queryFn: (ctx: { pageParam: number }) => Promise<unknown>; getNextPageParam: (page: { page: number; totalPages: number }) => number | undefined };
const state = vi.hoisted(() => ({ user: { id: 'a' } as { id: string } | null, focused: true, recovered: true, recoveryError: null as Error | null, recovery: undefined as Recovery | undefined, invalidate: vi.fn(), query: undefined as Query | undefined, props: undefined as ComponentProps<typeof MyOffersView> | undefined, request: vi.fn(), push: vi.fn(), next: vi.fn(), retry: vi.fn() }));
vi.mock('expo-router', () => ({ router: { push: state.push }, useIsFocused: () => state.focused }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (s: { user: typeof state.user }) => unknown) => select(state), queryClient: { invalidateQueries: state.invalidate } }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, LoginNotice: () => <span>Đăng nhập</span> }));
vi.mock('../src/components/promotions/MyOffersView', () => ({ MyOffersView: (props: typeof state.props) => { state.props = props; return null; } }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: Recovery) => { state.recovery = options; return { isSuccess: state.recovered, isPending: !state.recovered && !state.recoveryError, isFetching: false, error: state.recoveryError, refetch: state.retry }; }, useInfiniteQuery: (options: Query) => { state.query = options; return { data: { pages: [{ items: [] }] }, isLoading: false, error: null, hasNextPage: true, isFetchingNextPage: false, fetchNextPage: state.next, refetch: state.retry }; } }));
beforeEach(() => { vi.clearAllMocks(); state.user = { id: 'a' }; state.focused = true; state.recovered = true; state.recoveryError = null; state.recovery = undefined; state.query = undefined; state.props = undefined; });
it('requests only owned offers with pagination and an account-scoped cache', async () => {
  renderToStaticMarkup(<MyOffers />); await state.query!.queryFn({ pageParam: 2 });
  expect(state.query!.queryKey).toEqual(['vouchers', 'mine', 'a', 'AVAILABLE']);
  expect(state.request).toHaveBeenCalledWith('GET', '/vouchers/mine?page=2&pageSize=20&status=AVAILABLE');
  expect(state.query!.getNextPageParam({ page: 1, totalPages: 2 })).toBe(2);
  expect(state.query!.getNextPageParam({ page: 2, totalPages: 2 })).toBeUndefined();
  state.user = { id: 'b' }; renderToStaticMarkup(<MyOffers />);
  expect(state.query!.queryKey).toEqual(['vouchers', 'mine', 'b', 'AVAILABLE']);
  expect(state.recovery!.queryKey).toEqual(['voucher-recovery', 'b']);
});
it('requires login before mounting the private offers query', () => {
  state.user = null; expect(renderToStaticMarkup(<MyOffers />)).toContain('Đăng nhập');
  expect(state.query).toBeUndefined(); expect(state.props).toBeUndefined();
});
it('releases orphaned QR voucher holds before loading the available voucher list', async () => {
  renderToStaticMarkup(<MyOffers />);
  expect(state.recovery).toBeDefined();
  expect(state.recovery!.queryKey).toEqual(['voucher-recovery', 'a']);
  await state.recovery!.queryFn();
  await state.query!.queryFn({ pageParam: 1 });
  expect(state.request).toHaveBeenNthCalledWith(1, 'POST', '/orders/payment-drafts/recover');
  expect(state.request).toHaveBeenNthCalledWith(2, 'GET', '/vouchers/mine?page=1&pageSize=20&status=AVAILABLE');
  expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['vouchers'] });
  expect(state.recovery!.refetchOnWindowFocus).toBe(false);
  expect(state.recovery!.refetchOnReconnect).toBe(false);
});
it('shows recovery loading instead of an empty voucher list before release completes', () => {
  state.recovered = false;
  renderToStaticMarkup(<MyOffers />);
  expect(state.props!.loading).toBe(true);
  expect(state.query!.enabled).toBe(false);
});
it('does not release payment holds while the voucher screen is in the background', () => {
  state.focused = false;
  renderToStaticMarkup(<MyOffers />);
  expect(state.recovery!.enabled).toBe(false);
  expect(state.query!.enabled).toBe(false);
});
it('shows a recovery error and retries release rather than displaying an empty wallet', () => {
  state.recovered = false; state.recoveryError = new Error('Recovery unavailable');
  renderToStaticMarkup(<MyOffers />);
  expect(state.props!.error).toBe(state.recoveryError);
  expect(state.query!.enabled).toBe(false);
  state.props!.onRetry();
  expect(state.retry).toHaveBeenCalledOnce();
});
it('connects load more, retry, shopping and discovery to the existing app', () => {
  renderToStaticMarkup(<MyOffers />);
  state.props!.onLoadMore(); state.props!.onRetry(); state.props!.onShop(); state.props!.onDiscover();
  expect(state.next).toHaveBeenCalledOnce(); expect(state.retry).toHaveBeenCalledOnce();
  expect(state.push.mock.calls).toEqual([['/categories'], ['/promotions']]);
});
