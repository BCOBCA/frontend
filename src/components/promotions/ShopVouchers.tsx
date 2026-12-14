import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Button, Empty, Status } from '../common/ui';
import { OfferCard } from './OfferCard';
import { OfferDetails } from './OfferDetails';
import { gridItemWidth } from '../common/grid-layout';
import { request } from '../../services/api';
import { queryClient, useAuth } from '../../stores/auth';
import { styles as s } from '../../theme';
import type { Page, Voucher } from '../../types/api';

export function ShopVouchers({ storeId, limit, showTitle = true, hideWhenEmpty = true }: { storeId: string; limit?: number; showTitle?: boolean; hideWhenEmpty?: boolean }) {
  const user = useAuth(state => state.user);
  return <ShopVoucherContent key={`${storeId}/${user?.id ?? 'guest'}`} storeId={storeId} userId={user?.id} limit={limit} showTitle={showTitle} hideWhenEmpty={hideWhenEmpty} />;
}
function ShopVoucherContent({ storeId, userId, limit, showTitle, hideWhenEmpty }: { storeId: string; userId?: string; limit?: number; showTitle: boolean; hideWhenEmpty: boolean }) {
  const { width } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0), [selected, setSelected] = useState<Voucher | null>(null);
  const vouchers = useInfiniteQuery({ queryKey: ['vouchers', 'shop', storeId, userId ?? 'guest'], initialPageParam: 1, staleTime: 0,
    queryFn: ({ pageParam }) => request<Page<Voucher>>('GET', `/vouchers?storeId=${encodeURIComponent(storeId)}&page=${pageParam}&pageSize=20`),
    getNextPageParam: last => last.page < last.totalPages ? last.page + 1 : undefined });
  const claim = useMutation({ mutationFn: (voucher: Voucher) => request('POST', `/vouchers/${encodeURIComponent(voucher.id)}/claim`),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['vouchers'] }); } });
  const items = vouchers.data?.pages.flatMap(page => page.items) ?? [];
  const visibleItems = limit === undefined ? items : items.slice(0, limit);
  const cardWidth = gridItemWidth(gridWidth || Math.min(width, 1180) - 24, width >= 1000 ? 4 : width >= 700 ? 3 : 2, 12);
  const receive = (voucher: Voucher) => { if (!userId) { router.push('/login'); return; } if (!voucher.claimed && !claim.isPending) claim.mutate(voucher); };
  if (hideWhenEmpty && !vouchers.isLoading && !vouchers.error && !claim.error && items.length === 0) return null;
  return <View style={{ gap: 12 }}>
    {showTitle && <Text accessibilityRole="header" style={s.title}>Voucher của Shop</Text>}
    <Status loading={vouchers.isLoading} error={vouchers.error || claim.error} retry={() => void vouchers.refetch()} />
    {!vouchers.isLoading && !vouchers.error && !items.length && <Empty text="Shop chưa có voucher có thể nhận." />}
    <View onLayout={event => setGridWidth(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {visibleItems.map(voucher => <OfferCard key={voucher.id} voucher={voucher} width={cardWidth} busy={claim.isPending && claim.variables?.id === voucher.id} onClaim={() => receive(voucher)} onDetails={() => setSelected(voucher)} />)}
    </View>
    {limit === undefined && vouchers.hasNextPage && <Button title="Xem thêm voucher của shop" outline disabled={vouchers.isFetchingNextPage} onPress={() => void vouchers.fetchNextPage()} />}
    {selected && <OfferDetails item={selected} onClose={() => setSelected(null)} />}
  </View>;
}
