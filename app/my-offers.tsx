import { router, useIsFocused } from 'expo-router';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { LoginNotice, Page } from '../src/components/common/ui';
import { MyOffersView } from '../src/components/promotions/MyOffersView';
import { request } from '../src/services/api';
import { queryClient, useAuth } from '../src/stores/auth';
import type { OwnedVoucher, Page as PageResult } from '../src/types/api';

export default function MyOffers() {
  const user = useAuth(state => state.user);
  return <Page title="Ưu đãi của tôi" back footerTab="member">
    {user ? <OwnedOffers key={user.id} userId={user.id} /> : <LoginNotice />}
  </Page>;
}

function OwnedOffers({ userId }: { userId: string }) {
  const focused = useIsFocused();
  const recovery = useQuery({
    queryKey: ['voucher-recovery', userId], enabled: focused,
    queryFn: async () => {
      await request('POST', '/orders/payment-drafts/recover');
      await Promise.all(['cart', 'vouchers', 'checkout-preview'].map(key => queryClient.invalidateQueries({ queryKey: [key] })));
      return true;
    },
    retry: false, staleTime: 0, gcTime: 0, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  const ready = focused && recovery.isSuccess && !recovery.isFetching;
  const offers = useInfiniteQuery({
    queryKey: ['vouchers', 'mine', userId, 'AVAILABLE'], enabled: ready, initialPageParam: 1, staleTime: 0,
    queryFn: ({ pageParam }) => request<PageResult<OwnedVoucher>>('GET', `/vouchers/mine?page=${pageParam}&pageSize=20&status=AVAILABLE`),
    getNextPageParam: last => last.page < last.totalPages ? last.page + 1 : undefined,
  });
  return <MyOffersView items={ready ? offers.data?.pages.flatMap(page => page.items) ?? [] : []}
    loading={recovery.isPending || recovery.isFetching || offers.isLoading || offers.isFetching && !offers.data?.pages.some(page => page.items.length > 0)}
    error={recovery.error || offers.error} onRetry={() => { if (recovery.error) void recovery.refetch(); else void offers.refetch(); }} hasMore={ready && !!offers.hasNextPage}
    loadingMore={offers.isFetchingNextPage} onLoadMore={() => void offers.fetchNextPage()}
    onShop={() => router.push('/categories')} onDiscover={() => router.push('/promotions')} />;
}
