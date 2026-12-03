import { ReviewDialog } from '../src/components/orders/ReviewDialog';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Empty, LoginNotice, Page as PageView, Status } from '../src/components/common/ui';
import { OrderListCard } from '../src/components/orders/OrderListCard';
import { BuyerReturnAction } from '../src/components/orders/BuyerReturnAction';
import { CancelOrderForm } from '../src/components/orders/CancelOrderForm';
import { buyerCancellationReason, canCancelOrder } from '../src/services/order-cancellation';
import { errorMessage, request } from '../src/services/api';
import { orderStatusLabels } from '../src/services/order-detail';
import { queryClient, useAuth } from '../src/stores/auth';
import { useToast } from '../src/stores/toast';
import type { OrderSummary, Page } from '../src/types/api';
import { styles as s } from '../src/theme';
export const statusLabel = orderStatusLabels;
export default function Orders() {
  const { status, checkoutGroupId } = useLocalSearchParams<{ status?: string; checkoutGroupId?: string }>();
  const user = useAuth(state => state.user); const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<OrderSummary | null>(null);
  const showToast = useToast(state => state.show);
  const query = useQuery({ queryKey: ['orders', user?.id, page, status, checkoutGroupId], queryFn: () => request<Page<OrderSummary>>('GET', `/orders?page=${page}${status ? `&status=${encodeURIComponent(status)}` : ''}${checkoutGroupId ? `&checkoutGroupId=${encodeURIComponent(checkoutGroupId)}` : ''}`), enabled: !!user });
  const cancel = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => request('POST', `/orders/${encodeURIComponent(id)}/cancel`, { reason: buyerCancellationReason(reason) }),
    onSuccess: async (_, { id }) => {
      setCancellingId(null);
      await Promise.all([...['orders', 'membership', 'vouchers', 'notifications'].map(key => queryClient.invalidateQueries({ queryKey: [key] })), queryClient.invalidateQueries({ queryKey: ['order', user?.id, id] })]);
      showToast('Bạn đã hủy đơn thành công.');
    },
    onError: error => showToast(errorMessage(error), 'error'),
  });
  const details = (id: string) => router.push({ pathname: '/order/[id]', params: { id } });
  const copy = async (order: OrderSummary) => {
    try { await Clipboard.setStringAsync(order.orderCode); setCopied(order.id); showToast('Đã sao chép mã đơn hàng.'); }
    catch { showToast('Chưa sao chép được mã đơn. Vui lòng thử lại.', 'error'); }
  };
  return <PageView title={checkoutGroupId ? 'Đơn hàng vừa đặt' : status ? statusLabel[status] ?? 'Đơn hàng' : 'Đơn hàng của tôi'} back footerTab="member">{!user ? <LoginNotice /> : <View style={[s.padded, { padding: 12, gap: 10 }]}>{!!reviewingOrder?.items?.length && <ReviewDialog key={`${user.id}/${reviewingOrder.id}`} items={reviewingOrder.items} onDismiss={() => setReviewingOrder(null)} />}<Status loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />{query.data?.items.length === 0 && <Empty text="Chưa có đơn hàng" />}
    {query.data?.items.map(order => <View key={order.id} style={{ gap: 10 }}><OrderListCard order={order} busy={cancel.isPending && cancel.variables?.id === order.id} copied={copied === order.id}
      returnAction={['DELIVERED','COMPLETED'].includes(order.status) && ['PAID','PARTIALLY_REFUNDED'].includes(order.paymentStatus) ? <BuyerReturnAction orderId={order.id} onPress={() => router.push({ pathname: '/refund/[id]',params: { id: order.id } })} /> : undefined}
      onCopy={() => void copy(order)} onDetails={() => details(order.id)}
      onCancel={() => { if (!cancel.isPending && !query.isFetching) { cancel.reset(); setCancellingId(order.id); } }}
      onReview={() => setReviewingOrder(order)}
      onBuyAgain={() => { const productId = order.items?.[0]?.productId; if (productId) router.push({ pathname: '/product/[id]', params: { id: productId } }); else details(order.id); }}
      onStore={slug => router.push({ pathname: '/dai-ly/[slug]', params: { slug } })} />
      {cancellingId === order.id && canCancelOrder(order) && <CancelOrderForm key={`${user?.id}/${order.id}`} busy={cancel.isPending || query.isFetching} error={cancel.error ? errorMessage(cancel.error) : undefined} onDismiss={() => { if (!cancel.isPending) setCancellingId(null); }} onSubmit={reason => { if (!cancel.isPending && !query.isFetching) cancel.mutate({ id: order.id, reason }); }} />}
    </View>)}
    {query.data && query.data.totalPages > 1 && <View style={s.between}><Button title="Trước" disabled={page === 1} onPress={() => setPage(page - 1)} /><Text>{page}/{query.data.totalPages}</Text><Button title="Sau" disabled={page === query.data.totalPages} onPress={() => setPage(page + 1)} /></View>}
  </View>}</PageView>;
}
