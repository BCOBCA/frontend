import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { AffiliateRankIcon } from '../affiliate/AffiliateRankIcon';
import { ReferralVoucherBundle } from './ReferralVoucherBundle';
import type { ReferralRank } from './program';
import { colors } from '../../theme';

export function ReferralRankVoucherDialog({ rank,year,onClose }: { rank: ReferralRank; year: string; onClose: () => void }) {
  const rewards = rank.rewards ?? (rank.reward ? [rank.reward] : []);
  return <Modal transparent visible animationType="fade" onRequestClose={onClose}>
    <View style={s.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng nền điều kiện voucher" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View role="dialog" accessibilityViewIsModal accessibilityLabel={`Điều kiện voucher hạng ${rank.name}`} style={s.dialog}>
        <View style={s.header}><AffiliateRankIcon level={Math.max(0,rank.rank-1)} size={30} /><View style={{ flex: 1,gap: 4 }}><Text accessibilityRole="header" style={s.title}>Voucher hạng {rank.name}</Text><Text style={s.muted}>Bộ quà cuối năm {year}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Đóng điều kiện voucher" onPress={onClose} style={s.close}><X size={20} color={colors.muted} /></Pressable></View>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 14,padding: 18 }} keyboardShouldPersistTaps="handled">
          <ReferralVoucherBundle rewards={rewards} emptyLabel="Chưa có thông tin voucher." />
          <Text style={s.muted}>Mỗi mã sử dụng độc lập, theo phạm vi áp dụng và hạn dùng tính từ ngày cấp. Không đổi thành tiền mặt hoặc cộng vào ví Affiliate.</Text>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  overlay: { flex: 1,backgroundColor: '#18202D77',padding: 16,alignItems: 'center',justifyContent: 'center' },
  dialog: { width: '100%',maxWidth: 520,maxHeight: '85%',backgroundColor: colors.surface,borderRadius: 16,overflow: 'hidden',boxShadow: '0 12px 40px #11182726' },
  header: { flexDirection: 'row',alignItems: 'center',gap: 10,paddingLeft: 18,paddingRight: 6,paddingVertical: 10,borderBottomWidth: 1,borderBottomColor: colors.border },
  title: { color: colors.text,fontSize: 16,fontWeight: '700' },
  muted: { color: colors.muted,fontSize: 12,lineHeight: 19 },
  close: { width: 44,height: 44,alignItems: 'center',justifyContent: 'center' },
});
