import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, History, Package, ReceiptText } from 'lucide-react-native';
import { colors, money } from '../../theme';
import type { Affiliate } from '../../types/api';
import { gridItemWidth } from '../common/grid-layout';
import { AffiliateWalletArt, AffiliatePlaneArt } from './AffiliateDashboardArt';

export type AffiliateDestination = '/affiliate-products' | '/affiliate-orders' | '/wallet-transactions';
export const dashboardPanel = { backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: '#ECEBF4', boxShadow: '0 2px 8px #3133540A' } as const;

export function AffiliateWalletCard({ wallet, wide, onLedger, onWithdraw }: { wallet?: Affiliate; wide: boolean; onLedger: () => void; onWithdraw: () => void }) {
  return <View style={[dashboardPanel, { backgroundColor: '#FFF0F3', borderColor: '#FFFFFF', borderWidth: 3, padding: wide ? 18 : 14, overflow: 'hidden', minHeight: wide ? 192 : 190 }]}>
    <View pointerEvents="none" style={{ position: 'absolute', top: -35, right: -35, width: 280, height: 280, borderRadius: 140, backgroundColor: '#FFE0E8', transform: [{ scaleX: 1.5 }] }} />
    <View pointerEvents="none" style={{ position: 'absolute', right: 12, top: 9, width: 76, height: 66, opacity: 0.8 }}><AffiliatePlaneArt /></View>
    <View style={{ flexDirection: 'row', gap: wide ? 12 : 8, alignItems: 'center' }}>
      <View style={{ width: wide ? 168 : 64, height: wide ? 148 : 90 }}><AffiliateWalletArt /></View>
      <View style={{ flex: 1, minWidth: 0, gap: 10 }}>
        <View style={{ gap: 4 }}><Text style={[s.label, { color: colors.text, fontWeight: '600' }]}>Số dư khả dụng</Text><Text style={{ color: '#E4122E', fontSize: wide ? 34 : 26, fontWeight: '800', lineHeight: wide ? 42 : 34 }}>{wallet ? money(wallet.availableBalance) : '—'}</Text></View>
        <View style={{ height: 1, backgroundColor: '#EDCDD4' }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 9 }}>
          <View style={{ gap: 4 }}><Text style={s.label}>Hoa hồng chờ quyết toán</Text><Text selectable style={{ fontSize: 16, lineHeight: 22, fontWeight: '700', color: '#E4122E' }}>{wallet ? money(wallet.pendingBalance) : '—'}</Text></View>
        </View>
      </View>
    </View>
    <Text style={[s.label,{marginTop:8}]}>Hoa hồng chờ về chưa thể rút. Sau 7 ngày từ khi giao thành công, đơn hợp lệ không còn tranh chấp hoặc hoàn trả đang xử lý được tự động cộng vào số dư khả dụng.</Text>
    <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 14, marginTop: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Yêu cầu rút tiền" onPress={onWithdraw} hitSlop={4} style={({ pressed }) => ({ minHeight: 32, paddingHorizontal: 10, borderWidth: 1, borderColor: '#DF8A9A', borderRadius: 7, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.65 : 1 })}><Text style={{ color: '#BF2943', fontSize: 11, fontWeight: '600' }}>Yêu cầu rút tiền</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Lịch sử ví" onPress={onLedger} hitSlop={4} style={{ minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 4 }}><History size={13} color="#BF2943" /><Text style={{ color: '#BF2943', fontSize: 11, fontWeight: '600' }}>Lịch sử ví</Text></Pressable>
    </View>
  </View>;
}

const destinations = [
  { title: 'Sản phẩm của tôi', caption: 'Quản lý và chia sẻ sản phẩm cộng tác', Icon: Package, route: '/affiliate-products' },
  { title: 'Đơn hàng Affiliate', caption: 'Theo dõi đơn hàng và hoa hồng từng sản phẩm', Icon: ReceiptText, route: '/affiliate-orders' },
] as const;

export function AffiliateDashboardLinks({ width, onNavigate }: { width: number; onNavigate: (route: AffiliateDestination) => void }) {
  const [measured, setMeasured] = useState(0);
  const columns = width >= 600 ? 2 : 1;
  const gap = 12;
  const itemWidth = gridItemWidth(measured || Math.min(width, 1180) - (width >= 900 ? 40 : 24), columns, gap);
  return <View onLayout={event => setMeasured(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
    {destinations.map(({ title, caption, Icon, route }) => <Pressable key={route} accessibilityRole="button" accessibilityLabel={title} onPress={() => onNavigate(route)} style={({ pressed }) => [dashboardPanel, { width: itemWidth, minHeight: 86, borderRadius: 17, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.65 : 1 }]}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFE3E9', alignItems: 'center', justifyContent: 'center' }}><Icon size={27} color="#EF1534" strokeWidth={1.8} /></View>
      <View style={{ flex: 1, minWidth: 0, gap: 5 }}><Text style={{ color: colors.text, fontSize: 13, lineHeight: 18, fontWeight: '700' }}>{title}</Text><Text style={s.label}>{caption}</Text></View><ChevronRight size={18} color={colors.text} />
    </Pressable>)}
  </View>;
}
const s = StyleSheet.create({ label: { color: '#646678', fontSize: 12, lineHeight: 17 }, title: { color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '700' } });
