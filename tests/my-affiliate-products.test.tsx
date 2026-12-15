import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import MyAffiliateProductsScreen from '../src/screens/MyAffiliateProductsScreen';
import type { AffiliateProduct } from '../src/components/affiliate/affiliate-catalog';

const state = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null, request: vi.fn(), mutate: vi.fn(),
  grid: null as null | { action: string; items: AffiliateProduct[]; onGetLink: (item: AffiliateProduct) => void },
  mutation: null as null | { mutationFn: (item: AffiliateProduct) => Promise<unknown> },
}));
const product: AffiliateProduct = { id: 'saved-product', name: 'Tai nghe', imageUrl: '', price: 100, salePrice: 80, variantId: 'variant', availableStock: 1, rating: null, reviewCount: 0, commissionRate: .02, estimatedCommission: 1.6, isAdded: true, affiliateStatus: 'ACTIVE' };
vi.mock('react-native', () => ({ View: 'div', Text: 'span', Modal: 'div', StyleSheet: { create: (value: unknown) => value }, useWindowDimensions: () => ({ width: 1200 }) }));
vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (value: { user: typeof state.user }) => unknown) => select({ user: state.user }) }));
vi.mock('@tanstack/react-query', () => ({
  useQuery: ({ queryKey }: { queryKey: string[] }) => ({ data: queryKey[0] === 'categories' ? [] : { items: [product], totalPages: 1 }, refetch: vi.fn() }),
  useMutation: (options: NonNullable<typeof state.mutation>) => { state.mutation = options; return { mutate: state.mutate, isPending: false }; },
}));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, Button: () => null, Status: () => null, LoginNotice: () => <p>Login required</p> }));
vi.mock('../src/components/affiliate/AffiliateCategoryStrip', () => ({ AffiliateCategoryStrip: () => null }));
vi.mock('../src/components/affiliate/AffiliateProductSharePopup', () => ({ AffiliateProductSharePopup: () => null }));
vi.mock('../src/components/affiliate/AffiliateCatalogGrid', () => ({ AffiliateCatalogGrid: (props: NonNullable<typeof state.grid>) => { state.grid = props; return <p>Shared product cards</p>; } }));
beforeEach(() => { vi.clearAllMocks(); state.user = { id: 'me' }; state.grid = null; });
it('uses shared cards and generates a product affiliate link when Share is clicked', async () => {
  const html = renderToStaticMarkup(<MyAffiliateProductsScreen />);
  expect(html).toContain('Shared product cards'); expect(html).not.toContain('Xóa khỏi danh sách'); expect(html).not.toContain('Xem sản phẩm');
  expect(state.grid).toMatchObject({ action: 'share', items: [product] });
  state.grid!.onGetLink(product); expect(state.mutate).toHaveBeenCalledWith(product);
  await state.mutation!.mutationFn(product);
  expect(state.request).toHaveBeenCalledWith('POST', '/affiliate/links', { productId: product.id, program: 'v2' });
});
it('keeps stopped products unshareable and the personal list behind login', () => {
  renderToStaticMarkup(<MyAffiliateProductsScreen />);
  state.grid!.onGetLink({ ...product, affiliateStatus: 'STOPPED' }); expect(state.mutate).not.toHaveBeenCalled();
  state.user = null; state.grid = null;
  const html = renderToStaticMarkup(<MyAffiliateProductsScreen />);
  expect(html).toContain('Login required'); expect(state.grid).toBeNull();
});
