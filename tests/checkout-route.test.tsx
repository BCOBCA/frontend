import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import Checkout from '../app/checkout';
import type { CheckoutViewProps } from '../src/components/checkout/CheckoutView';
import type { Order, CartItem } from '../src/types/api';

const state = vi.hoisted(() => ({ user: { id: 'member' } as { id: string } | null, cartItems: [] as CartItem[], recovered: true, recovery: undefined as undefined | { queryFn: () => Promise<unknown>; refetchOnWindowFocus?: boolean; refetchOnReconnect?: boolean }, props: undefined as CheckoutViewProps | undefined, preview: undefined as undefined | { queryFn: () => Promise<unknown>; queryKey: unknown[]; enabled?: boolean; placeholderData?: (previous: unknown, previousQuery: { queryKey: unknown[] }) => unknown }, options: undefined as { mutationFn: () => Promise<unknown>; onSuccess: (order: Order) => Promise<void>; onError: () => Promise<void> } | undefined, request: vi.fn(), affiliate: vi.fn(), invalidate: vi.fn(), replace: vi.fn(), previewRefetch: vi.fn() }));
vi.mock('react-native', () => ({ useWindowDimensions: () => ({ width: 1200 }), StyleSheet: { create: (v: unknown) => v }, View: 'div', Text: 'span', Pressable: 'button' }));
vi.mock('expo-router', () => ({ router: { push: vi.fn(), replace: state.replace } }));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, LoginNotice: () => <span>Đăng nhập</span> }));
vi.mock('../src/components/checkout/CheckoutView', () => ({ CheckoutView: (props: CheckoutViewProps) => { state.props = props; return null; } }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('../src/services/affiliate-source', () => ({ checkoutAffiliateToken: state.affiliate }));
vi.mock('../src/stores/auth', () => ({ useAuth: Object.assign((select: (s: { user: typeof state.user }) => unknown) => select({ user: state.user }), { getState: () => ({ user: state.user }) }), queryClient: { invalidateQueries: state.invalidate, setQueryData: vi.fn() } }));
vi.mock('@tanstack/react-query', () => ({
  useQuery: (options: { queryKey: unknown[]; queryFn: () => Promise<unknown> }) => {
    const { queryKey } = options;
    if (queryKey[0] === 'checkout-preview') state.preview = options;
    if (queryKey[0] === 'checkout-recovery') { state.recovery = options; return { isSuccess: state.recovered, isPending: !state.recovered, refetch: state.previewRefetch }; }
    return { data: queryKey[0] === 'cart' ? { items: state.cartItems, selectedCount: 2, selectedTotal: 100 } : queryKey[0] === 'addresses' ? [{ id: 'home', isDefault: true }] : { totalAmount: 90, cartHash: 'server-hash', vouchers: [], appliedVoucherCodes: ['SAVE', 'SHIP'] }, refetch: state.previewRefetch };
  },
  useMutation: (options: typeof state.options) => { state.options = options; return { mutate: vi.fn() }; },
}));
beforeEach(() => { vi.clearAllMocks(); state.user = { id: 'member' }; state.recovered = true; state.recovery = undefined; state.cartItems = []; state.props = undefined; state.affiliate.mockResolvedValue('visit-token'); state.request.mockResolvedValue({ id: 'order' }); });
it('routes an entire PayOS checkout to one QR screen after success or recovery', async () => {
  renderToStaticMarkup(<Checkout />);
  const result = { id: 'first', paymentMethod: 'PAYOS', totalAmount: 100000, checkoutGroupId: 'group', checkoutOrders: [{ id: 'first', totalAmount: 100000 }, { id: 'second', totalAmount: 200000 }] } as Order;
  await state.options!.onSuccess(result);
  expect(state.replace).toHaveBeenLastCalledWith({ pathname: '/payment', params: { orderId: 'first' } });
  expect(state.request).toHaveBeenCalledWith('POST', '/payments/online/payos/orders/first/checkout');
  expect(state.invalidate).not.toHaveBeenCalled();
  await state.options!.mutationFn();state.request.mockResolvedValueOnce(result);await state.options!.onError();
  expect(state.replace).toHaveBeenLastCalledWith({ pathname: '/payment', params: { orderId: 'first' } });
});
it('wires the redesigned view without changing the order contract or retry identity', async () => {
  renderToStaticMarkup(<Checkout />);
  expect(state.props).toBeDefined();
  await state.options!.mutationFn(); await state.options!.mutationFn();
  expect(state.request).toHaveBeenCalledWith('POST', '/orders', { addressId: 'home', paymentMethod: 'COD', voucherCodes: ['SAVE', 'SHIP'], note: '', expectedTotal: 90, expectedCartHash: 'server-hash', affiliateVisitToken: 'visit-token' }, { 'Idempotency-Key': expect.stringMatching(/^checkout-/) });
  expect(state.request.mock.calls[0][3]).toEqual(state.request.mock.calls[1][3]);
  expect(state.affiliate).toHaveBeenCalledOnce();
});
it('keeps unknown-result recovery and navigates to an order found after failure', async () => {
  renderToStaticMarkup(<Checkout />); await state.options!.mutationFn();
  await state.options!.onError();
  expect(state.request).toHaveBeenLastCalledWith('GET', expect.stringMatching(/^\/orders\/requests\/checkout-/));
  expect(state.replace).toHaveBeenCalledWith({ pathname: '/order/[id]', params: { id: 'order' } });
});
it('opens all orders from the checkout after a multi-store success or unknown-result recovery', async () => {
  renderToStaticMarkup(<Checkout />);
  const result = { id: 'first', checkoutGroupId: 'checkout-group', checkoutOrders: [{ id: 'first' }, { id: 'second' }, { id: 'third' }] } as Order;
  await state.options!.onSuccess(result);
  expect(state.replace).toHaveBeenCalledWith({ pathname: '/orders', params: { checkoutGroupId: 'checkout-group' } });
  state.replace.mockClear();
  await state.options!.mutationFn();
  state.request.mockResolvedValueOnce(result);
  await state.options!.onError();
  expect(state.replace).toHaveBeenCalledWith({ pathname: '/orders', params: { checkoutGroupId: 'checkout-group' } });
});
it('requires login without rendering an actionable checkout', () => {
  state.user = null;
  expect(renderToStaticMarkup(<Checkout />)).toContain('Đăng nhập');
  expect(state.props).toBeUndefined();
});
it('recovers orphaned QR holds before loading a fresh checkout after login', async () => {
  renderToStaticMarkup(<Checkout />);
  expect(state.recovery).toBeDefined();
  await state.recovery!.queryFn();
  expect(state.request).toHaveBeenCalledWith('POST', '/orders/payment-drafts/recover');
  expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['vouchers'] });
  expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['cart'] });
  expect(state.recovery!.refetchOnWindowFocus).toBe(false);
  expect(state.recovery!.refetchOnReconnect).toBe(false);
});
it('blocks preview and placing another order while QR hold recovery is incomplete', async () => {
  state.recovered = false;
  renderToStaticMarkup(<Checkout />);
  expect(state.props!.loading).toBe(true);
  expect(state.preview!.enabled).toBe(false);
  await expect(state.options!.mutationFn()).rejects.toBeDefined();
  expect(state.request).not.toHaveBeenCalled();
});
it('requests automatic owned-voucher selection on entering checkout and scopes it to the user', async () => {
  renderToStaticMarkup(<Checkout />);
  state.request.mockResolvedValueOnce({ vouchers: [], appliedVoucherCodes: [], pricingPolicy: 'STORE_PRODUCT_MAX_V1' });
  await state.preview!.queryFn();
  expect(state.preview!.queryKey.slice(0, 3)).toEqual(['checkout-preview', 'member', null]);
  expect(state.request).toHaveBeenCalledWith('POST', '/orders/preview', { voucherCodes: [], autoSelectVouchers: true, addressId: 'home' });
});
it('rejects a preview that cannot supply the voucher warehouse contract', async () => {
  renderToStaticMarkup(<Checkout />);
  state.request.mockResolvedValueOnce({ totalAmount: 100 });
  await expect(state.preview!.queryFn()).rejects.toThrow('Chưa tải được kho voucher');
});
it('requires a preview for every selected store before accepting a multi-store checkout', async () => {
  state.cartItems = [{ storeId: 'a', isSelected: true }, { storeId: 'b', isSelected: true }, { storeId: 'hidden', isSelected: false }] as CartItem[];
  renderToStaticMarkup(<Checkout />);
  state.request.mockResolvedValueOnce({ vouchers: [], appliedVoucherCodes: [], pricingPolicy: 'STORE_PRODUCT_MAX_V1' });
  await expect(state.preview!.queryFn()).rejects.toThrow('chi tiết đơn theo cửa hàng');
  state.request.mockResolvedValueOnce({ vouchers: [], appliedVoucherCodes: [], pricingPolicy: 'STORE_PRODUCT_MAX_V1', storeOrders: [{ storeId: 'a' }, { storeId: 'a' }] });
  await expect(state.preview!.queryFn()).rejects.toThrow('chi tiết đơn theo cửa hàng');
  const result = { vouchers: [], appliedVoucherCodes: [], pricingPolicy: 'STORE_PRODUCT_MAX_V1', storeOrders: [{ storeId: 'a' }, { storeId: 'b' }] };
  state.request.mockResolvedValueOnce(result);
  await expect(state.preview!.queryFn()).resolves.toEqual(result);
});
it('never carries voucher warehouse placeholders across different users', () => {
  renderToStaticMarkup(<Checkout />);
  const previous = { vouchers: ['private'] };
  expect(state.preview!.placeholderData?.(previous, { queryKey: ['checkout-preview', 'member'] })).toBe(previous);
  expect(state.preview!.placeholderData?.(previous, { queryKey: ['checkout-preview', 'another-user'] })).toBeUndefined();
});
