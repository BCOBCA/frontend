import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { toSVG } from '@bwip-js/generic';
import { Button, Status } from '../common/ui';
import { colors, money } from '../../theme';
import { payOsUrl, type PayOsCheckout } from '../../services/payos-rules';

type Props = { data?: PayOsCheckout; loading?: boolean; refreshing?: boolean; error?: unknown; notice?: string; now: number; onRefresh: () => void; onOpen: () => void; onOrders: () => void; onCopy: (value: string) => void; onReturn?: () => void; returning?: boolean };

function PaymentAction({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
    hitSlop={{ top: 5, bottom: 5 }}
    style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: 34, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: '#E53641', borderRadius: 7, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.45 : pressed ? 0.7 : 1 })}>
    <Text style={{ color: '#E53641', fontSize: 12, lineHeight: 18, fontWeight: '600', textAlign: 'center' }}>{title}</Text>
  </Pressable>;
}

function PlacedOrderRedirect({ onOrders }: { onOrders: () => void }) {
  const [seconds, setSeconds] = useState(5);
  const navigate = useRef(onOrders), opened = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => { navigate.current = onOrders; }, [onOrders]);
  const open = useCallback(() => {
    if (opened.current) return;
    opened.current = true;
    if (timer.current !== null) clearInterval(timer.current);
    navigate.current();
  }, []);
  useEffect(() => {
    const deadline = Date.now() + 5000;
    timer.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) open();
    }, 1000);
    return () => { if (timer.current !== null) clearInterval(timer.current); };
  }, [open]);
  return <View style={{ gap: 10 }}>
    <Button title="Xem đơn hàng" onPress={open} />
    <Text accessibilityLiveRegion="polite" style={{ color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' }}>{`Tự động mở đơn hàng sau ${seconds} giây.`}</Text>
  </View>;
}

export function PayOsPaymentView({ data, loading, refreshing, error, notice, now, onRefresh, onOpen, onOrders, onCopy, onReturn, returning }: Props) {
  const { width } = useWindowDimensions();
  const remaining = data ? Math.max(0, Math.ceil((Date.parse(data.expiresAt) - now) / 1000)) : 0;
  const paid = data?.status === 'PAID', review = data?.status === 'REVIEW';
  const canPay = data?.status === 'PENDING' && !!data.canPay && remaining > 0 && !error && payOsUrl(data.checkoutUrl);
  const showQr = canPay && data?.amountReceived === 0;
  const qrCode = data?.qrCode;
  const xml = useMemo(() => {
    if (!qrCode || !showQr) return null;
    try { return toSVG({ bcid: 'qrcode', text: qrCode, scale: 3, padding: 4 }); } catch { return null; }
  }, [qrCode, showQr]);
  const qrSize = Math.max(120, Math.min(192, width - 104));
  const title = paid ? 'Đặt hàng thành công' : review ? 'Thanh toán cần đối soát' : data && !remaining ? 'Mã thanh toán đã hết hạn' : data?.status === 'CANCELLED' ? 'Liên kết thanh toán đã hủy' : 'Quét mã QR';
  return <View style={{ width: '100%', maxWidth: 400, alignSelf: 'center', gap: 10 }}>
    <Status loading={loading} error={error} retry={onRefresh} />
    {data && <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: width < 400 ? 14 : 16, gap: 12, borderWidth: 1, borderColor: paid ? '#DFEAE4' : '#E9EAF0' }}>
      <View style={{ gap: 6, alignItems: 'center', paddingTop: paid ? 4 : 0 }}>
        {paid && <View accessibilityLabel="Đã xác nhận thanh toán" style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#EAF7EF', borderWidth: 1, borderColor: '#D6EEDF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}><Text style={{ color: '#159558', fontSize: 28, fontWeight: '600', lineHeight: 34 }}>✓</Text></View>}
        <Text accessibilityRole="header" style={{ fontSize: paid ? 20 : 18, lineHeight: 26, fontWeight: '700', color: paid ? '#168653' : colors.text, textAlign: 'center' }}>{title}</Text>
        {paid && <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center', lineHeight: 18 }}>Đã nhận đủ tiền. Đơn hàng đang chờ xác nhận.</Text>}
      </View>
      <View style={{ gap: 3, alignItems: 'center', paddingVertical: 8, borderRadius: 8, backgroundColor: paid ? '#F3F8F5' : '#F8F9FB' }}>
        <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 16 }}>{paid ? 'Đã thanh toán' : 'Số tiền thanh toán'}</Text>
        <Text style={{ color: paid ? '#24342B' : '#E53641', fontWeight: '700', fontSize: 22, lineHeight: 30, fontVariant: ['tabular-nums'] }}>{money(data.amount)}</Text>
      </View>
      {canPay && <>
        <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 12, lineHeight: 18 }}>Dùng ứng dụng ngân hàng để quét mã bên dưới.</Text>
        {xml ? <View accessibilityLabel="Mã QR thanh toán" style={{ alignSelf: 'center', padding: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9EAF0', borderRadius: 10 }}><SvgXml xml={xml} width={qrSize} height={qrSize} /></View> : <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 12, lineHeight: 18 }}>{data.amountReceived > 0 ? 'Đã nhận một phần thanh toán. Mở trang thanh toán để kiểm tra số tiền còn thiếu.' : 'Mở trang thanh toán để xem mã QR của giao dịch này.'}</Text>}
        <View style={{ alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: '#F3F4F7' }}><Text style={{ color: '#626A78', fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] }}>Còn hiệu lực {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</Text></View>
        {[['Số tài khoản', data.accountNumber], ['Chủ tài khoản', data.accountName], ['Nội dung', data.description]].filter(([, value]) => !!value).map(([label, value]) => <View key={label} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><View style={{ flex: 1, minWidth: 0, gap: 2 }}><Text style={{ fontSize: 11, lineHeight: 16, color: colors.muted }}>{label}</Text><Text selectable style={{ fontSize: 12, lineHeight: 18, color: colors.text, fontWeight: '600' }}>{value}</Text></View><Pressable accessibilityRole="button" accessibilityLabel={`Sao chép ${label.toLowerCase()}`} onPress={() => onCopy(value)} style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 }}><Text style={{ color: '#E53641', fontSize: 11 }}>Sao chép</Text></Pressable></View>)}
      </>}
      {!!data.amountReceived && !paid && <Text style={{ color: colors.text, fontSize: 13 }}>Đã nhận: {money(data.amountReceived)}. {canPay&&data.amountReceived < data.amount ? `Còn thiếu: ${money(data.amount - data.amountReceived)}.` : 'Tiền đã nhận được lưu để đối soát, kể cả khi phiên đặt hàng đã kết thúc.'}</Text>}
      {(data.pendingRefundAmount??0)>0&&<Text accessibilityRole="alert" style={{color:colors.text,fontSize:13}}>Chờ xử lý hoàn vào ví: {money(data.pendingRefundAmount!)}. Hồ sơ đã được chuyển admin xác minh.</Text>}
      {(data.refundedUnallocatedAmount??0)>0&&<Text style={{color:colors.text,fontSize:13}}>Đã hoàn tiền chưa phân bổ vào ví: {money(data.refundedUnallocatedAmount!)}.</Text>}
      {!paid && <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18 }}>{review ? 'Số tiền nhận cần được kiểm tra. Vui lòng không chuyển thêm tiền và liên hệ hỗ trợ.' : data.status === 'CANCELLED' || !remaining ? 'Chưa đặt hàng thành công. Quay lại để tạo mã mới; nếu đã chuyển tiền, hãy kiểm tra thanh toán trước.' : 'Đơn hàng được đặt sau khi nhận đủ tiền. Không chuyển thêm nếu bạn đang chờ xác nhận.'}</Text>}
      {!!notice && <Text accessibilityRole="alert" style={{ color: '#159558', fontSize: 13 }}>{notice}</Text>}
      {!paid && <View accessibilityLabel="Tác vụ thanh toán" style={{ flexDirection: 'row', gap: 8 }}>
        <PaymentAction title={refreshing ? 'Đang kiểm tra…' : 'Kiểm tra thanh toán'} disabled={refreshing} onPress={onRefresh} />
        {!review && <PaymentAction title={returning ? 'Đang quay lại…' : 'Quay lại đặt hàng'} disabled={returning} onPress={onReturn ?? onOrders} />}
      </View>}
      {canPay && <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 18 }}>
        Nếu bạn không thấy mã QR, mở trang thanh toán khẩn cấp <Text accessibilityRole="link" accessibilityLabel="Mở trang thanh toán" onPress={onOpen} style={{ color: '#E53641', fontWeight: '600', textDecorationLine: 'underline' }}>tại đây</Text>.
      </Text>}
      {paid && <PlacedOrderRedirect key={`${data.checkoutGroupId}:${data.orderCode}`} onOrders={onOrders} />}
      {paid && <View style={{ borderTopWidth: 1, borderTopColor: '#ECEEF3', paddingTop: 12, gap: 10 }}>{data.orders.map(order => <View key={order.id} style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}><Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 11, color: colors.muted }}>{order.orderCode}{order.orderStatus === 'CANCELLED' ? ' · Đã hủy' : ''}{order.paymentStatus === 'REFUNDED' ? ' · Đã hoàn tiền' : ''}</Text><Text style={{ fontSize: 12, color: colors.text }}>{money(order.amount)}</Text></View>)}</View>}
    </View>}
    {!data && onReturn && <Button title="Quay lại đặt hàng" outline disabled={returning} onPress={onReturn} />}
  </View>;
}
