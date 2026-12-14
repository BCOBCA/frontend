import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { ShopVouchers } from '../src/components/promotions/ShopVouchers';
import type { Voucher } from '../src/types/api';
const state = vi.hoisted(() => ({ user: null as { id: string } | null, selected: null as Voucher | null, query: undefined as undefined | { queryKey: unknown[]; queryFn: (context: { pageParam: number }) => Promise<unknown> }, mutation: undefined as undefined | { mutationFn: (voucher: Voucher) => Promise<unknown>; onSuccess: () => Promise<void> }, cards: [] as { voucher: Voucher; onClaim: () => void; onDetails: () => void }[], request: vi.fn(), push: vi.fn(), mutate: vi.fn(), invalidate: vi.fn() }));
const voucher: Voucher = { id: 'shop-coupon', code: 'SHOP', name: 'Ưu đãi shop', description: '', discountType: 'FIXED', discountValue: 20000, maxDiscount: null, minOrderAmount: 100000, expiresAt: '2099-01-01', claimed: false, storeId: 'shop-a', storeName: 'Shop A' };
const availability = vi.hoisted(() => ({ empty: false, loading: false, error: null as Error | null }));
vi.mock('react', async importOriginal => {
  const actual = await importOriginal<typeof import('react')>();
  return { ...actual, useState: (initial: unknown) => initial === null
    ? [state.selected, (value: Voucher | null) => { state.selected = value; }]
    : actual.useState(initial) };
});
vi.mock('react-native', () => ({ View: 'div', Text: 'span', ScrollView: 'div', Modal: ({ children, visible }: { children: React.ReactNode; visible: boolean }) => visible ? <section>{children}</section> : null, Pressable: 'button', useWindowDimensions: () => ({ width: 1280 }) }));
vi.mock('expo-router', () => ({ router: { push: state.push } }));
vi.mock('lucide-react-native', () => ({ X: () => null }));
vi.mock('../src/components/common/ui', () => ({ Button: () => null, Empty: ({ text }: { text: string }) => <span>{text}</span>, Status: ({ loading, error }: { loading: boolean; error?: unknown }) => <span>{loading ? 'LOADING' : error ? 'ERROR' : ''}</span> }));
vi.mock('../src/components/promotions/OfferCard', () => ({ OfferCard: (props: typeof state.cards[number]) => { state.cards.push(props); return <article>{props.voucher.storeName}</article>; } }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (s: typeof state) => unknown) => select(state), queryClient: { invalidateQueries: state.invalidate } }));
vi.mock('../src/theme', () => ({ colors: {}, styles: {}, money: String }));
vi.mock('@tanstack/react-query', () => ({ useInfiniteQuery: (options: typeof state.query) => { state.query = options; return { data: { pages: [{ items: availability.empty ? [] : [voucher] }] }, isLoading: availability.loading, error: availability.error }; }, useMutation: (options: typeof state.mutation) => { state.mutation = options; return { mutate: state.mutate, isPending: false }; } }));
beforeEach(() => { availability.empty = false; availability.loading = false; availability.error = null; });
beforeEach(() => { vi.clearAllMocks(); state.user = null; state.selected = null; state.cards = []; state.query = undefined; state.mutation = undefined; });
it('opens shop conditions with the same issuer, benefit and terms as discovery and the wallet', () => {
  renderToStaticMarkup(<ShopVouchers storeId="shop-a" />);
  state.cards[0].onDetails();
  const html = renderToStaticMarkup(<ShopVouchers storeId="shop-a" />);
  expect(html).toContain('Voucher của shop: Shop A');
  expect(html).toContain('Giảm 20.000đ');
  expect(html).toContain('tính trên sản phẩm đủ điều kiện của shop.');
  expect(html).toContain('Hạn sử dụng:');
});
it('loads only the current shop vouchers and requires login to collect', async () => {
  renderToStaticMarkup(<ShopVouchers storeId="shop-a" />); await state.query!.queryFn({ pageParam: 2 });
  expect(state.query!.queryKey).toEqual(['vouchers', 'shop', 'shop-a', 'guest']);
  expect(state.request).toHaveBeenCalledWith('GET', '/vouchers?storeId=shop-a&page=2&pageSize=20');
  state.cards[0].onClaim(); expect(state.push).toHaveBeenCalledWith('/login'); expect(state.mutate).not.toHaveBeenCalled();
});
it('uses the existing claim endpoint and invalidates the shared wallet/catalog caches', async () => {
  state.user = { id: 'buyer-a' }; renderToStaticMarkup(<ShopVouchers storeId="shop-a" />);
  state.cards[0].onClaim(); expect(state.mutate).toHaveBeenCalledWith(voucher);
  await state.mutation!.mutationFn(voucher); await state.mutation!.onSuccess();
  expect(state.request).toHaveBeenCalledWith('POST', '/vouchers/shop-coupon/claim');
  expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['vouchers'] });
});
it('hides the entire optional voucher block after an empty successful response', () => {
  availability.empty = true;
  expect(renderToStaticMarkup(<ShopVouchers storeId="shop-a" limit={4} />)).toBe('');
});
it('keeps an empty explanation when the dedicated promotions tab requests it', () => {
  availability.empty = true;
  expect(renderToStaticMarkup(<ShopVouchers storeId="shop-a" showTitle={false} hideWhenEmpty={false} />)).toContain('Shop chưa có voucher có thể nhận.');
});
it('preserves loading and errors instead of treating them as an empty voucher result', () => {
  availability.empty = true; availability.loading = true;
  expect(renderToStaticMarkup(<ShopVouchers storeId="shop-a" />)).toContain('LOADING');
  availability.loading = false; availability.error = new Error('Unavailable');
  expect(renderToStaticMarkup(<ShopVouchers storeId="shop-a" />)).toContain('ERROR');
});
