import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Award, BadgeCheck, ChevronRight, FileText, Headphones, ShieldCheck, ShieldUser, ShoppingBag, TicketPercent, Truck, Undo2, UsersRound, Wallet } from 'lucide-react-native';
import { policyDirectory } from '../features/policy-directory';
import { colors } from '../theme';
import { Page } from '../components/common/ui';

const icons = { terms: FileText, privacy: ShieldCheck, shopping: ShoppingBag, shipping: Truck, protection: ShieldUser, returns: Undo2, warranty: BadgeCheck, voucher: TicketPercent, membership: Award, referral: UsersRound, wallet: Wallet, violations: ShieldCheck, complaints: Headphones };

export default function PolicyDirectoryScreen() {
  return <Page title="Điều khoản và chính sách" back bodyStyle={s.container}>
        <View style={s.list}>{policyDirectory.map(item => {
          const Icon = icons[item.icon];
          return <Pressable key={item.slug} accessibilityRole="link" accessibilityLabel={item.title} onPress={() => router.push(`/info/${item.slug}`)} style={({ pressed }) => [s.row, pressed && s.rowPressed]}><View style={s.icon}><Icon size={17} color={colors.primary} strokeWidth={1.8} /></View><Text style={s.label}>{item.title}</Text><ChevronRight size={17} color={colors.muted} strokeWidth={1.5} /></Pressable>;
        })}</View>
        <Text style={s.footer}>Điều khoản và chính sách sử dụng dịch vụ</Text>
  </Page>;
}
const s = StyleSheet.create({
  container: { width: '100%', maxWidth: 800, alignSelf: 'center', paddingHorizontal: 12, paddingBottom: 16 },
  list: { backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 12, marginTop: 12, overflow: 'hidden' },
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 12, paddingHorizontal: 6 },
  rowPressed: { backgroundColor: '#FCECEB' }, icon: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#FFF0F2', alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, minWidth: 0, color: colors.text, fontSize: 13, lineHeight: 20, fontWeight: '600' }, footer: { paddingTop: 20, paddingHorizontal: 12, color: colors.muted, textAlign: 'center', fontSize: 11, lineHeight: 17 },
});
