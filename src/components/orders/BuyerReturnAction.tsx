import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Pressable, Text, View } from 'react-native';
import { RotateCcw } from 'lucide-react-native';
import { request } from '../../services/api';
import { readReturnWindow, protectionWindowRemaining } from '../../services/order-returns';
import { useAuth } from '../../stores/auth';
import { colors, dateTime } from '../../theme';

export function useBuyerReturnWindow(orderId: string) {
  const userId = useAuth(s => s.user?.id);
  const query = useQuery({ queryKey: ['return-window',userId,orderId],queryFn: () => request('GET',`/orders/${encodeURIComponent(orderId)}/return-window`).then(readReturnWindow),enabled: !!userId && !!orderId,refetchInterval: 30000 });
  const [expiredAt,setExpiredAt] = useState(0);
  const remaining = query.data ? protectionWindowRemaining(query.data) : 0;
  useEffect(() => {
    if (!remaining) return;
    const delay = Math.max(0,remaining-Math.max(0,Date.now()-query.dataUpdatedAt));
    const timer = setTimeout(() => setExpiredAt(query.dataUpdatedAt),Math.min(delay,2147483647));
    return () => clearTimeout(timer);
  },[remaining,query.dataUpdatedAt]);
  const protectedNow=remaining>0&&expiredAt!==query.dataUpdatedAt;
  return { ...query,canReturn: !!query.data?.canRequestReturn && protectedNow,canComplain:protectedNow };
}
export function BuyerReturnAction({ orderId,onPress,showStatus = false }: { orderId: string; onPress: () => void; showStatus?: boolean }) {
  const state = useBuyerReturnWindow(orderId);
  if (!state.canReturn) return showStatus && state.data?.hasReturnRequest ? <Text style={{ fontSize: 12,color: colors.muted,lineHeight: 18 }}>Đã gửi yêu cầu trả hàng / hoàn tiền cho đơn này.</Text> : showStatus && state.isError ? <Pressable accessibilityRole="button" onPress={() => void state.refetch()}><Text style={{ fontSize: 12,color: colors.primary }}>Chưa kiểm tra được thời hạn trả hàng. Bấm để thử lại.</Text></Pressable> : null;
  return <View style={{ gap: 6 }}><Pressable accessibilityRole="button" accessibilityLabel="Trả hàng" onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row',alignItems: 'center',justifyContent: 'center',gap: 7,minHeight: 38,paddingHorizontal: 13,borderWidth: 1,borderColor: '#E6DDE6',borderRadius: 7,backgroundColor: colors.surface,opacity: pressed ? .7 : 1 })}><RotateCcw size={15} color={colors.primary} /><Text style={{ fontSize: 12,fontWeight: '600',color: colors.primary }}>Trả hàng</Text></Pressable>{showStatus && state.data?.returnDeadline && <Text style={{ fontSize: 11,lineHeight: 17,color: colors.muted }}>Gửi trước {dateTime(state.data.returnDeadline)} · 7 ngày từ lúc giao thành công.</Text>}</View>;
}
