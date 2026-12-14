import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { ProductDetailInfo } from '../src/components/product/ProductDetailInfo';
import { ProductDetailSidebar } from '../src/components/product/ProductDetailSidebar';
import type { Product } from '../src/types/api';

const state = vi.hoisted(() => ({ items: [] as { id: string; name: string }[], loading: false, error: null as Error | null }));
vi.mock('react-native', () => ({ View: 'div', Text: 'span', Pressable: 'button', ScrollView: 'div' }));
vi.mock('expo-image', () => ({ Image: () => null }));
vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['ArrowRight', 'BadgeCheck', 'Headphones', 'Package', 'Truck'].map(name => [name, () => null])));
vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: { items: state.items }, isLoading: state.loading, error: state.error }) }));
vi.mock('../src/services/api', () => ({ request: vi.fn() }));
vi.mock('../src/theme', () => ({ colors: {} }));
vi.mock('../src/components/common/ui', () => ({ Status: ({ loading, error }: { loading?: boolean; error?: unknown }) => <span>{loading ? 'LOADING' : error ? 'ERROR' : ''}</span> }));
vi.mock('../src/components/product/ProductCard', () => ({ ProductCard: ({ item }: { item: { name: string } }) => <span>{item.name}</span> }));
vi.mock('../src/components/product/ProductSellerCard', () => ({ ProductSellerCard: () => <span>REAL SELLER</span> }));
vi.mock('../src/components/product/ProductReviews', () => ({ ProductReviews: () => <span>REVIEWS</span> }));
vi.mock('../src/components/product/ProductSpecificationSection', () => ({ ProductSpecificationSection: ({ groups }: { groups: { rows: { value: string }[] }[] }) => <span>{groups.flatMap(group => group.rows.map(row => row.value)).join(', ')}</span> }));

const product = { id: 'p1', description: '', sku: '', isService: false } as Product;
beforeEach(() => { state.items = []; state.loading = false; state.error = null; });
it('hides an empty description panel while preserving the reviews component', () => {
  const html = renderToStaticMarkup(<ProductDetailInfo product={product} wide />);
  expect(html).not.toContain('Mô tả');
  expect(html).not.toContain('Thông tin sản phẩm');
  expect(html).toContain('REVIEWS');
});
it('selects the available specifications when the description is empty', () => {
  const html = renderToStaticMarkup(<ProductDetailInfo product={{ ...product, sku: 'REAL-SKU' }} wide />);
  expect(html).not.toContain('Mô tả');
  expect(html).toContain('Thông tin sản phẩm');
  expect(html).toContain('REAL-SKU');
});
it('keeps a populated description visible', () => {
  expect(renderToStaticMarkup(<ProductDetailInfo product={{ ...product, description: 'Real description' }} wide />)).toContain('Real description');
});
it('hides missing sellers and a related list containing only the current product', () => {
  state.items = [{ id: product.id, name: 'Current product' }];
  const html = renderToStaticMarkup(<ProductDetailSidebar product={product} width={300} />);
  expect(html).not.toContain('Cửa hàng bán sản phẩm');
  expect(html).not.toContain('Cùng thương hiệu');
  expect(html).not.toContain('Chưa có sản phẩm khác');
});
it('keeps real sellers and related products visible', () => {
  state.items = [{ id: 'p2', name: 'Other product' }];
  const html = renderToStaticMarkup(<ProductDetailSidebar product={{ ...product, sellers: [{ id: 'shop' }] } as Product} width={300} />);
  expect(html).toContain('REAL SELLER');
  expect(html).toContain('Cùng thương hiệu');
  expect(html).toContain('Other product');
});
it('preserves related-product loading and retry errors', () => {
  state.loading = true;
  expect(renderToStaticMarkup(<ProductDetailSidebar product={product} width={300} />)).toContain('LOADING');
  state.loading = false; state.error = new Error('Unavailable');
  expect(renderToStaticMarkup(<ProductDetailSidebar product={product} width={300} />)).toContain('ERROR');
});
