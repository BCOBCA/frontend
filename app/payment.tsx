import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { LoginNotice, Page } from '../src/components/common/ui';
import { PayOsPaymentView } from '../src/components/checkout/PayOsPaymentView';
import { abandonPayOsCheckout, loadPayOsCheckout, refreshPayOsCheckout, payOsCanPoll, payOsUrl, type PayOsCheckout } from '../src/services/payos';
import { errorMessage } from '../src/services/api';
import { queryClient, useAuth } from '../src/stores/auth';

export default function Payment() {
  const params = useLocalSearchParams<{ orderId?: string }>();
  const orderId = typeof params.orderId === 'string' ? params.orderId : '';
  const user = useAuth(state => state.user);
  const [now, setNow] = useState(() => Date.now());
  const [notice, setNotice] = useState('');
  const [leaving, setLeaving] = useState(false), [leaveError, setLeaveError] = useState('');
  const returning = useRef(false), allowNavigation = useRef<() => void>(() => {});
  const verifyNext = useRef(false);
  const valid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
  const query = useQuery({ queryKey: ['payos-checkout', user?.id, orderId], queryFn: () => {
    const known = queryClient.getQueryData<PayOsCheckout>(['payos-checkout', user?.id, orderId]);
    const verify = verifyNext.current; verifyNext.current = false;
    return verify ? refreshPayOsCheckout(orderId, known) : loadPayOsCheckout(orderId, known);
  }, enabled: !!user && valid, retry: false,
    refetchInterval: state => payOsCanPoll(state.state.data) ? 8000 : false });
  useEffect(() => { if (!query.data?.canPay) return; const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [query.data?.canPay]);
  useEffect(() => {
    if (query.data?.status !== 'PAID') return;
    for (const key of ['orders', 'order', 'cart', 'vouchers', 'checkout-preview', 'user-wallet', 'user-wallet-history', 'notifications']) void queryClient.invalidateQueries({ queryKey: [key] });
  }, [query.data?.status]);
  const returnToCheckout = useCallback(async () => {
    if (returning.current) return;
    returning.current = true; setLeaving(true); setLeaveError('');
    try {
      if (valid && user) {
        const result = await abandonPayOsCheckout(orderId);
        queryClient.setQueryData(['payos-checkout', user.id, orderId], result);
        // A webhook may win the cancellation race. Keep the confirmed success screen.
        if (result.status === 'PAID' || result.status === 'REVIEW') { returning.current = false; setLeaving(false); return; }
      }
      for (const key of ['cart', 'orders', 'vouchers', 'checkout-preview']) void queryClient.invalidateQueries({ queryKey: [key] });
      allowNavigation.current();
      router.replace('/checkout');
    } catch (error) { returning.current = false; setLeaving(false); setLeaveError(errorMessage(error)); }
  }, [orderId, user, valid]);
  const disablePrevention = usePreventRemove(!!user && valid && query.data?.status !== 'PAID' && query.data?.status !== 'REVIEW', () => { void returnToCheckout(); });
  useEffect(() => { allowNavigation.current = disablePrevention; }, [disablePrevention]);
  useEffect(() => {
    if (!query.data || leaveError || query.data.status === 'PAID' || query.data.status === 'REVIEW') return;
    if (['EXPIRED', 'CANCELLED', 'REFUNDED'].includes(query.data.status) || Date.parse(query.data.expiresAt) <= now) {
      const timer = setTimeout(() => { void returnToCheckout(); }, 0);
      return () => clearTimeout(timer);
    }
  }, [query.data, now, leaveError, returnToCheckout]);
  const orders = () => {
    if (query.data?.status !== 'PAID' && query.data?.status !== 'REVIEW') { void returnToCheckout(); return; }
    if (query.data && query.data.orders.length > 1) router.replace({ pathname: '/orders', params: { checkoutGroupId: query.data.checkoutGroupId } });
    else if (valid) router.replace({ pathname: '/order/[id]', params: { id: orderId } });
    else router.replace('/orders');
  };
  return <Page title="Thanh toán QR" back bodyStyle={{ padding: 12, paddingBottom: 28 }}>
    {!user ? <LoginNotice /> : <PayOsPaymentView data={query.data} now={now} loading={query.isLoading} refreshing={query.isFetching}
      error={!valid ? new Error('Đường dẫn thanh toán không hợp lệ.') : query.error} notice={leaveError || (leaving ? 'Đang quay lại trang đặt hàng…' : notice)} onReturn={() => { void returnToCheckout(); }} returning={leaving} onRefresh={() => { if (valid) { setLeaveError(''); setNow(Date.now()); verifyNext.current = !!query.data?.orderCode; void query.refetch(); } }} onOrders={orders}
      onOpen={() => { if (query.data?.canPay && payOsUrl(query.data.checkoutUrl)) void Linking.openURL(query.data.checkoutUrl).catch(() => setNotice('Chưa mở được trang thanh toán. Vui lòng thử lại.')); }}
      onCopy={value => { void Clipboard.setStringAsync(value).then(() => setNotice('Đã sao chép.')).catch(() => setNotice('Chưa sao chép được. Bạn có thể chọn và sao chép thông tin.')); }} />}
  </Page>;
}
