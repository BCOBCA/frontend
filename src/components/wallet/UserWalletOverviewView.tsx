import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ArrowDownToLine, ChevronRight, Eye, EyeOff, History, Info, Wallet } from 'lucide-react-native';
import { AffiliateWalletArt } from '../affiliate/AffiliateDashboardArt';
import { withdrawalMoney } from '../affiliate/withdrawal';
import { userWalletSpendableBalance } from '../../services/user-wallet';
import { Status } from '../common/ui';
import { UserWalletActivityList } from './UserWalletActivityList';
import type { UserWalletActivity } from './user-wallet-history';
import type { UserWallet } from '../../types/api';
import { colors } from '../../theme';

export type UserWalletOverviewViewProps = {
  wallet?: UserWallet; items: UserWalletActivity[]; loading: boolean; error?: unknown; historyLoading: boolean; historyError?: unknown;
  hidden: boolean; showPendingInfo: boolean; onToggleBalance: () => void; onPendingInfo: () => void;
  onWithdraw: () => void; onHistory: () => void; onReceive: () => void; onRetry: () => void; onHistoryRetry: () => void;
};
export function UserWalletOverviewView(p: UserWalletOverviewViewProps) {
  const { width } = useWindowDimensions(); const wide = width >= 1000;
  const value = (amount?: number) => p.hidden ? '••••••' : amount === undefined ? '—' : withdrawalMoney(amount);
  return <View style={[s.container, { padding: width < 600 ? 12 : 22 }]}>
    <Status loading={p.loading} error={p.error} retry={p.onRetry} />
    <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'stretch', gap: 20 }}>
      <View style={{ flex: 1, minWidth: 0, gap: 16 }}>
        <View style={s.hero}>
          <View pointerEvents="none" style={s.arc} /><View pointerEvents="none" style={[s.arc, { right: -86, bottom: -126, opacity: 0.6 }]} />
          <View pointerEvents="none" style={{ position: 'absolute', right: 6, bottom: -9, width: width < 600 ? 136 : 186, height: width < 600 ? 143 : 172 }}><AffiliateWalletArt /></View>
          <View style={{ maxWidth: '75%', gap: 7 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={s.heroLabel}>Số dư khả dụng</Text><Pressable accessibilityRole="button" accessibilityLabel={p.hidden ? 'Hiện số dư ví' : 'Ẩn số dư ví'} accessibilityState={{ expanded: !p.hidden }} onPress={p.onToggleBalance} hitSlop={8} style={{ width: 30, height: 30, justifyContent: 'center', alignItems: 'center' }}>{p.hidden ? <EyeOff size={18} color="#FFFFFF" /> : <Eye size={18} color="#FFFFFF" />}</Pressable></View>
            <Text numberOfLines={1} adjustsFontSizeToFit style={s.heroAmount}>{value(userWalletSpendableBalance(p.wallet))}</Text>
            <Text style={s.heroCaption}>Sử dụng số dư để thanh toán đơn hàng.</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 9 }}>
          {[{ label: 'Yêu cầu rút tiền', Icon: Wallet, action: p.onWithdraw, primary: true }, { label: 'Lịch sử giao dịch', Icon: History, action: p.onHistory }, { label: 'Nhận từ Affiliate', Icon: ArrowDownToLine, action: p.onReceive }].map(({ label, Icon, action, primary }) => <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={action} style={({ pressed }) => [s.action, primary && s.primaryAction, { opacity: pressed ? 0.75 : 1 }]}><Icon size={23} strokeWidth={1.7} color={primary ? '#FFFFFF' : colors.primary} /><Text style={[s.actionLabel, primary && { color: '#FFFFFF' }]}>{label}</Text></Pressable>)}
        </View>
        <View style={s.card}>
          <View style={s.between}><Text accessibilityRole="header" style={s.cardTitle}>Lịch sử giao dịch</Text><Pressable accessibilityRole="button" accessibilityLabel="Xem tất cả lịch sử ví" onPress={p.onHistory} hitSlop={6} style={{ minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 4 }}><Text style={{ color: colors.primary, fontSize: 11, fontWeight: '600' }}>Xem tất cả</Text><ChevronRight size={15} color={colors.primary} /></Pressable></View>
          <Status loading={p.historyLoading} error={p.historyError} retry={p.onHistoryRetry} />
          {!p.historyError && <UserWalletActivityList items={p.items} />}
          {!p.historyLoading && !p.historyError && !p.items.length && <View style={{ alignItems: 'center', gap: 9, paddingVertical: 30 }}><History size={28} color="#C0C4D1" /><Text style={s.caption}>Chưa có giao dịch trong ví.</Text></View>}
        </View>
      </View>
      <View style={{ width: wide ? 320 : undefined, gap: 18 }}>
        <View style={[s.card, { minHeight: wide ? 192 : undefined }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 15 }}><Wallet size={21} color={colors.primary} /><Text accessibilityRole="header" style={s.cardTitle}>Tổng quan ví</Text></View>
          <View style={[s.between, { backgroundColor: '#F6F7FA', borderRadius: 9, padding: 12 }]}><Text style={s.summaryLabel}>Số dư ví</Text><Text style={s.summaryValue}>{value(p.wallet?.availableBalance)}</Text></View>
          {!!p.wallet?.debtBalance && <View style={[s.between, { paddingHorizontal: 12, paddingTop: 12 }]}><Text style={s.summaryLabel}>Giữ để thu hồi hoa hồng</Text><Text style={s.summaryValue}>{value(Math.min(p.wallet.availableBalance, p.wallet.debtBalance))}</Text></View>}
          <View style={[s.between, { paddingHorizontal: 12, paddingVertical: 15 }]}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Text style={s.summaryLabel}>Đang chờ xử lý</Text><Pressable accessibilityRole="button" accessibilityLabel="Giải thích tiền đang chờ xử lý" accessibilityState={{ expanded: p.showPendingInfo }} onPress={p.onPendingInfo} hitSlop={8}><Info size={14} color={colors.muted} /></Pressable></View><Text style={s.summaryValue}>{value(p.wallet?.pendingBalance)}</Text></View>
          {p.showPendingInfo && <Text style={s.caption}>Tiền đang được giữ cho các yêu cầu rút chờ duyệt hoặc chờ chuyển khoản. Khoản này đã tách khỏi số dư khả dụng.</Text>}
        </View>
        <View style={s.promo}>
          <View style={{ flex: 1, minWidth: 0, gap: 7, paddingVertical: 4 }}><Text style={{ fontSize: 15, lineHeight: 21, fontWeight: '700', color: '#D62632' }}>Sử dụng ví tiện lợi</Text><Text style={s.caption}>Nhận tiền hoàn, thanh toán và quản lý mọi giao dịch trong một nơi.</Text></View>
          <View pointerEvents="none" style={{ width: 98, height: 112 }}><AffiliateWalletArt /></View>
        </View>
      </View>
    </View>
  </View>;
}
const s = StyleSheet.create({
  container: { width: '100%', maxWidth: 1240, alignSelf: 'center', gap: 12 },
  hero: { minHeight: 178, justifyContent: 'center', padding: 25, borderRadius: 17, backgroundColor: '#EE353D', backgroundImage: 'linear-gradient(115deg, #E9242D 0%, #F34B53 65%, #FF747D 100%)', overflow: 'hidden', boxShadow: '0 3px 12px #E43D3C35', borderWidth: 1, borderColor: '#FF8F94' },
  arc: { position: 'absolute', right: -70, bottom: -145, width: 360, height: 280, borderRadius: 180, backgroundColor: '#FFFFFF12' },
  heroLabel: { color: '#FFFFFF', fontSize: 13, lineHeight: 19, fontWeight: '600' }, heroAmount: { fontSize: 32, lineHeight: 41, fontWeight: '800', color: '#FFFFFF' }, heroCaption: { color: '#FFF5F5', fontSize: 11, lineHeight: 18, maxWidth: 275 },
  action: { flex: 1, minWidth: 0, minHeight: 75, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEDDE0', borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 6, paddingVertical: 10, boxShadow: '0 2px 6px #24324C04' },
  primaryAction: { backgroundColor: '#EF323A', borderColor: '#FF656D', backgroundImage: 'linear-gradient(135deg, #FF4249, #DC222B)' }, actionLabel: { color: colors.text, fontSize: 11, lineHeight: 16, fontWeight: '600', textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: '#E8ECF5', borderRadius: 17, padding: 18, boxShadow: '0 3px 14px #27395706' },
  cardTitle: { color: colors.text, fontSize: 15, lineHeight: 22, fontWeight: '700' }, between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  caption: { color: '#727A8B', fontSize: 11, lineHeight: 18 }, summaryLabel: { fontSize: 12, lineHeight: 18, color: colors.text, fontWeight: '500' }, summaryValue: { fontSize: 12, lineHeight: 18, color: colors.text, fontWeight: '700' },
  promo: { backgroundColor: '#FFF4F5', backgroundImage: 'linear-gradient(120deg, #FFFBFB, #FFF0F2)', borderWidth: 1, borderColor: '#FAE7EA', borderRadius: 17, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 8, boxShadow: '0 3px 12px #EE435110' },
});
