import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import Payment from '../app/payment';
import type { PayOsCheckout } from '../src/services/payos';

const state = vi.hoisted(() => ({
  data: undefined as PayOsCheckout | undefined,
  effects: [] as (() => unknown)[],
  view: undefined as undefined | { onReturn: () => void; onOrders: () => void },
  blocked: false, prevent: undefined as undefined | (() => void), disable: vi.fn(),
  abandon: vi.fn(), replace: vi.fn(), cache: vi.fn(), invalidate: vi.fn(),
}));
vi.mock('react', async importOriginal => ({ ...await importOriginal<typeof import('react')>(), useEffect: (callback: () => unknown) => { state.effects.push(callback); } }));
vi.mock('react-native', () => ({ Linking: { openURL: vi.fn() } }));
vi.mock('expo-clipboard', () => ({ setStringAsync: vi.fn() }));
vi.mock('expo-router', () => ({
  router: { replace: state.replace },
  useLocalSearchParams: () => ({ orderId: '12345678-1234-4123-8123-123456789abc', status: 'PAID' }),
  usePreventRemove: (blocked: boolean, callback: () => void) => { state.blocked = blocked; state.prevent = callback; return state.disable; },
}));
vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: state.data, refetch: vi.fn() }) }));
vi.mock('../src/services/payos', async importOriginal => ({ ...await importOriginal<typeof import('../src/services/payos')>(), abandonPayOsCheckout: state.abandon }));
vi.mock('../src/services/api', () => ({ request: vi.fn(), errorMessage: (error: Error) => error.message }));
vi.mock('../src/stores/auth', () => ({
  useAuth: (select: (s: { user: { id: string } }) => unknown) => select({ user: { id: 'member' } }),
  queryClient: { setQueryData: state.cache, getQueryData: vi.fn(), invalidateQueries: state.invalidate },
}));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, LoginNotice: () => null }));
vi.mock('../src/components/checkout/PayOsPaymentView', () => ({ PayOsPaymentView: (props: typeof state.view) => { state.view = props; return null; } }));
beforeEach(() => {
  vi.clearAllMocks(); state.effects = [];
  state.data = { status: 'PENDING', canPay: true, expiresAt: new Date(Date.now() + 60000).toISOString(), orders: [{ id: 'order' }] } as PayOsCheckout;
  state.abandon.mockResolvedValue({ ...state.data, status: 'CANCELLED' });
});
afterEach(() => vi.useRealTimers());
const mount = () => { renderToStaticMarkup(<Payment />); };
const returnEffect = () => state.effects[state.effects.length - 2]();
it('ignores a paid redirect flag and cancels the unpaid draft before returning to checkout', async () => {
  mount(); returnEffect();
  expect(state.blocked).toBe(true);
  state.view!.onReturn();
  await vi.waitFor(() => expect(state.replace).toHaveBeenCalledWith('/checkout'));
  expect(state.abandon).toHaveBeenCalledOnce();
  expect(state.disable).toHaveBeenCalledOnce();
});
it('intercepts the back action so unpaid stock holds are released before checkout retry', async () => {
  mount(); returnEffect(); state.prevent!();
  await vi.waitFor(() => expect(state.replace).toHaveBeenCalledWith('/checkout'));
  expect(state.abandon).toHaveBeenCalledOnce();
});
it('keeps the payment screen if a webhook has already completed payment during exit', async () => {
  state.abandon.mockResolvedValue({ ...state.data, status: 'PAID' });
  mount(); state.view!.onReturn();
  await vi.waitFor(() => expect(state.cache).toHaveBeenCalled());
  expect(state.replace).not.toHaveBeenCalled();
});
it('automatically returns expired QR drafts to checkout', async () => {
  vi.useFakeTimers(); state.data = { ...state.data!, status: 'EXPIRED' };
  mount(); returnEffect(); state.effects[state.effects.length - 1]();
  await vi.runOnlyPendingTimersAsync();
  expect(state.replace).toHaveBeenCalledWith('/checkout');
});
it('does not navigate when cancellation connectivity is unknown', async () => {
  state.abandon.mockRejectedValue(new Error('offline'));
  mount(); state.view!.onReturn();
  await vi.waitFor(() => expect(state.abandon).toHaveBeenCalledOnce());
  expect(state.replace).not.toHaveBeenCalled();
});
it('only opens placed order details after a verified paid response', () => {
  state.data = { ...state.data!, status: 'PAID' };
  mount(); state.view!.onOrders();
  expect(state.blocked).toBe(false);
  expect(state.replace).toHaveBeenCalledWith({ pathname: '/order/[id]', params: { id: '12345678-1234-4123-8123-123456789abc' } });
  expect(state.abandon).not.toHaveBeenCalled();
});
