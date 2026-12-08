import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, History, Search } from 'lucide-react-native';
import { Status } from '../common/ui';
import { UserWalletActivityList } from './UserWalletActivityList';
import type { UserWalletActivity, UserWalletDirection } from './user-wallet-history';
import { colors } from '../../theme';

export type UserWalletHistoryViewProps = { items: UserWalletActivity[]; direction: UserWalletDirection; search: string; page: number; totalPages: number; loading: boolean; error?: unknown;
  onDirection: (value: UserWalletDirection) => void; onSearch: (value: string) => void; onSubmitSearch: () => void; onPage: (value: number) => void; onRetry: () => void };
export function UserWalletHistoryView(p: UserWalletHistoryViewProps) {
  const wide = useWindowDimensions().width >= 760;
  return <View style={s.container}>
    <View style={s.card}>
      <View style={{ gap: 6 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><History size={22} color={colors.primary} /><Text accessibilityRole="header" style={s.title}>Lịch sử ví</Text></View><Text style={s.caption}>Theo dõi tiền vào, tiền ra và các yêu cầu rút tiền của bạn.</Text></View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
        <View accessibilityRole="tablist" accessibilityLabel="Chiều giao dịch" style={s.tabs}>{[{ key: 'all', label: 'Tất cả', Icon: History }, { key: 'in', label: 'Tiền vào', Icon: ArrowDown }, { key: 'out', label: 'Tiền ra', Icon: ArrowUp }].map(({ key, label, Icon }) => {
          const selected = p.direction === key;
          return <Pressable key={key} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }} onPress={() => p.onDirection(key as UserWalletDirection)} style={({ pressed }) => [s.tab, selected && { backgroundColor: colors.primary }, { opacity: pressed ? 0.7 : 1 }]}><Icon size={15} color={selected ? '#FFFFFF' : '#788096'} /><Text style={{ color: selected ? '#FFFFFF' : '#535C70', fontSize: 12, fontWeight: selected ? '700' : '500' }}>{label}</Text></Pressable>;
        })}</View>
        <View style={s.search}><Pressable accessibilityRole="button" accessibilityLabel="Tìm lịch sử ví" onPress={p.onSubmitSearch} style={{ minHeight: 42, justifyContent: 'center' }}><Search size={18} color="#8790A2" /></Pressable><TextInput accessibilityLabel="Tìm giao dịch ví" placeholder="Tìm mã giao dịch, đơn hàng, ngân hàng..." placeholderTextColor="#9CA3B3" value={p.search} onChangeText={p.onSearch} onSubmitEditing={p.onSubmitSearch} returnKeyType="search" maxLength={200} style={{ flex: 1, minWidth: 0, height: 42, fontSize: 12, color: colors.text, outlineStyle: 'solid', outlineWidth: 0 }} /></View>
      </View>
      <Status loading={p.loading} error={p.error} retry={p.onRetry} />
      {!p.error && <UserWalletActivityList items={p.items} showDirection />}
      {!p.loading && !p.error && !p.items.length && <View style={{ alignItems: 'center', paddingVertical: 35, gap: 10 }}><History size={32} color="#C3C8D5" /><Text style={s.caption}>Chưa có giao dịch phù hợp.</Text></View>}
      {p.totalPages > 1 && <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 }}><Pressable accessibilityRole="button" accessibilityLabel="Trang lịch sử trước" disabled={p.page <= 1} onPress={() => p.onPage(p.page - 1)} style={[s.pagination, { opacity: p.page <= 1 ? 0.35 : 1 }]}><ChevronLeft size={18} color={colors.text} /></Pressable><Text style={s.caption}>Trang {p.page} / {p.totalPages}</Text><Pressable accessibilityRole="button" accessibilityLabel="Trang lịch sử sau" disabled={p.page >= p.totalPages} onPress={() => p.onPage(p.page + 1)} style={[s.pagination, { opacity: p.page >= p.totalPages ? 0.35 : 1 }]}><ChevronRight size={18} color={colors.text} /></Pressable></View>}
    </View>
  </View>;
}
const s = StyleSheet.create({
  container: { width: '100%', maxWidth: 1040, alignSelf: 'center', padding: 16 },
  card: { padding: 20, borderRadius: 17, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E7EBF4', gap: 18, boxShadow: '0 3px 14px #27395706' },
  title: { fontSize: 19, lineHeight: 27, fontWeight: '700', color: colors.text }, caption: { fontSize: 12, lineHeight: 19, color: '#7B8496' },
  tabs: { flexDirection: 'row', padding: 4, gap: 4, backgroundColor: '#F5F6FA', borderRadius: 10, flexShrink: 0 }, tab: { minHeight: 36, paddingHorizontal: 14, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexGrow: 1 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 44, borderWidth: 1, borderColor: '#E3E7F0', borderRadius: 10 },
  pagination: { width: 36, height: 36, borderWidth: 1, borderColor: '#E6EAF2', borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
