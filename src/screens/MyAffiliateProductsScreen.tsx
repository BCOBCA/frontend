import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { AffiliateCatalogGrid } from '../components/affiliate/AffiliateCatalogGrid';
import { router } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AffiliateCategoryStrip } from '../components/affiliate/AffiliateCategoryStrip';

import { AffiliateProductSharePopup } from '../components/affiliate/AffiliateProductSharePopup';
import { loadAllAffiliateCategories, type AffiliateProduct } from '../components/affiliate/affiliate-catalog';
import { LoginNotice, Page, Status } from '../components/common/ui';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import type { Category, Page as ResultPage } from '../types/api';
export default function MyAffiliateProductsScreen() {
  const user = useAuth(state => state.user);
  const { width } = useWindowDimensions();
  const [category, setCategory] = useState(''); const [page, setPage] = useState(1); const [shared, setShared] = useState<{ item: AffiliateProduct; url: string } | null>(null);
  const params = new URLSearchParams({ page: String(page), pageSize: '12', categoryId: category });
  const products = useQuery({ queryKey: ['affiliate-selections', user?.id, params.toString()], queryFn: () => request<ResultPage<AffiliateProduct>>('GET', `/affiliate/selections?${params}`), enabled: !!user });
  const categories = useQuery({ queryKey: ['categories', 'collaboration'], queryFn: () => loadAllAffiliateCategories<Category>(value => request<ResultPage<Category>>('GET', `/categories?page=${value}&pageSize=100`)) });
  const link = useMutation({ mutationFn: (item: AffiliateProduct) => request<{ url: string }>('POST', '/affiliate/links', { productId: item.id, program: 'v2' }), onSuccess: (data, item) => setShared({ item, url: data.url }) });
  return <Page title="Sản phẩm Affiliate" back footerTab="member"><View style={{ padding: 18, gap: 14 }}>{!user ? <LoginNotice /> : <><AffiliateCategoryStrip categories={categories.data ?? []} selectedId={category} onSelect={value => { setCategory(value); setPage(1); }} /><Status error={link.error} /><AffiliateCatalogGrid items={products.data?.items ?? []} fallbackWidth={Math.min(width, 1180) - 36} action="share" loading={products.isLoading} error={products.error ? 'Không thể tải sản phẩm Affiliate. Vui lòng thử lại.' : undefined} page={page} totalPages={products.data?.totalPages ?? 0} busyId={link.isPending ? link.variables?.id : null} onRetry={() => void products.refetch()} onPage={setPage} onOpen={item => router.push({ pathname: '/product/[id]', params: { id: item.id } })} onGetLink={item => { if (!link.isPending && item.affiliateStatus === 'ACTIVE') link.mutate(item); }} /></>}
    {shared && <AffiliateProductSharePopup item={shared.item} url={shared.url} onClose={() => setShared(null)} />}
  </View></Page>;
}
