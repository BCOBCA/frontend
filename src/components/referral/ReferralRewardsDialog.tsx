import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { X } from 'lucide-react-native';
import { colors } from '../../theme';
import { ReferralRewards } from './ReferralRewards';
import type { ReferralProgram } from './program';

export function ReferralRewardsDialog({ title, program, onClose }: { title: string; program?: ReferralProgram; onClose: () => void }) {
  const { width } = useWindowDimensions();
  return <Modal transparent visible animationType="fade" onRequestClose={onClose}>
    <View style={s.overlay}>
      <Pressable accessible={false} focusable={false} tabIndex={-1} accessibilityRole="button" accessibilityLabel="Đóng popup bằng nền" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View role="dialog" accessibilityViewIsModal accessibilityLabel={program?.periodType === 'ANNUAL_RANK' ? 'Chi tiết thưởng Rank năm' : 'Chi tiết thưởng Top tháng'} style={s.dialog}>
        <View style={s.header}><Text accessibilityRole="header" style={s.title}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng chi tiết phần thưởng" onPress={onClose} style={s.close}><X size={20} color={colors.muted} /></Pressable></View>
        <ScrollView showsVerticalScrollIndicator={false} style={{ flexShrink: 1 }}>{program && <ReferralRewards program={program} fitAnnualTable={width >= 768} />}</ScrollView>
      </View>
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#11182788', padding: 20 },
  dialog: { width: '100%', maxWidth: 1040, maxHeight: '90%', backgroundColor: colors.surface, borderRadius: 12, padding: 18, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.text },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
