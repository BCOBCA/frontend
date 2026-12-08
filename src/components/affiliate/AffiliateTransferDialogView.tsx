import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { ArrowRight, ArrowRightLeft, CircleCheck, Coins, ShieldCheck, Wallet, X } from 'lucide-react-native';
import { Status } from '../common/ui';
import { colors, money } from '../../theme';

export type AffiliateTransferDialogViewProps = {
  visible: boolean; available?: number; debt: number; text: string; amount: number; valid: boolean;
  loading: boolean; busy: boolean; uncertain: boolean; success: boolean; successAmount: number;
  error?: unknown; validationError?: string;
  onText: (value: string) => void; onAll: () => void; onSubmit: () => void;
  onClose: () => void; onWallet: () => void; onRetry: () => void;
};

export function AffiliateTransferDialogView(p: AffiliateTransferDialogViewProps) {
  const { height } = useWindowDimensions();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const locked = p.busy || p.uncertain;
  const disabled = p.busy || p.loading || (!p.uncertain && !p.valid);
  const submitTitle = p.busy ? 'Đang chuyển tiền' : p.uncertain ? 'Thử lại yêu cầu' : 'Xác nhận chuyển tiền';
  return <Modal transparent visible={p.visible} animationType="fade" statusBarTranslucent accessibilityLabel="Chuyển về ví người dùng" onRequestClose={p.onClose} onShow={() => { if (Platform.OS === 'web' && !p.success) input.current?.focus(); }}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng nền popup chuyển tiền" disabled={p.busy} onPress={p.onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={[s.dialog, { maxHeight: Math.max(240, height - 32) }]}>
        <View style={s.header}>
          <View style={s.headingIcon}><ArrowRightLeft size={22} color={colors.primary} strokeWidth={1.8} /></View>
          <View style={{ flex: 1, gap: 4 }}><Text accessibilityRole="header" style={s.title}>Chuyển tiền</Text><Text style={s.caption}>Từ Affiliate về ví người dùng</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng popup chuyển tiền" disabled={p.busy} onPress={p.onClose} style={({ pressed }) => [s.close, { opacity: p.busy ? 0.4 : pressed ? 0.6 : 1 }]}><X size={20} color={colors.muted} /></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
          <Status loading={p.loading} error={p.error} retry={p.onRetry} />
          {p.success ? <View style={s.success}>
            <View style={s.successIcon}><CircleCheck size={36} color="#159A5B" strokeWidth={1.7} /></View>
            <Text style={s.successTitle}>Chuyển tiền thành công</Text>
            <Text style={s.successAmount}>{money(p.successAmount)}</Text>
            <Text style={[s.caption, { textAlign: 'center', lineHeight: 20 }]}>Tiền đã được cộng vào ví người dùng. Bạn có thể dùng để mua hàng hoặc yêu cầu rút tiền.</Text>
          </View> : <>
            <View style={s.route}>
              <View style={s.wallet}><View style={s.walletIcon}><Coins size={19} color={colors.primary} /></View><Text style={s.walletName}>Ví Affiliate</Text><Text style={s.caption}>Hoa hồng khả dụng</Text></View>
              <View style={s.arrow}><ArrowRight size={18} color={colors.primary} /></View>
              <View style={s.wallet}><View style={[s.walletIcon, { backgroundColor: '#FFFFFF' }]}><Wallet size={19} color={colors.primary} /></View><Text style={s.walletName}>Ví người dùng</Text><Text style={s.caption}>Mua sắm & rút tiền</Text></View>
            </View>
            <View style={s.balance}><Text style={s.label}>Số dư có thể chuyển</Text><Text style={s.balanceAmount}>{p.available === undefined ? '—' : money(p.available)}</Text></View>
            {p.debt > 0 && <Text accessibilityRole="alert" style={s.error}>Cần cấn trừ {money(p.debt)} trước khi chuyển.</Text>}
            <View style={{ gap: 9 }}>
              <View style={s.between}><Text style={s.label}>Số tiền muốn chuyển</Text><Pressable accessibilityRole="button" accessibilityLabel="Chuyển toàn bộ" disabled={locked || p.available === undefined || p.available <= 0 || p.debt > 0} onPress={p.onAll} hitSlop={6} style={{ minHeight: 32, justifyContent: 'center', opacity: locked ? 0.45 : 1 }}><Text style={s.all}>Chuyển toàn bộ</Text></Pressable></View>
              <View style={[s.inputWrap, focused && { borderColor: colors.primary, backgroundColor: '#FFFDFD' }, !!p.validationError && { borderColor: colors.primary }]}>
                <TextInput ref={input} accessibilityLabel="Số tiền chuyển (VNĐ)" keyboardType="decimal-pad" placeholder="0" placeholderTextColor="#B6B7C1" value={p.text} editable={!locked && !p.loading} onChangeText={p.onText} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onSubmitEditing={disabled ? undefined : p.onSubmit} maxLength={18} style={s.input} />
                <Text style={s.currency}>VNĐ</Text>
              </View>
              {!!p.validationError && <Text accessibilityRole="alert" style={s.error}>{p.validationError}</Text>}
            </View>
            <View style={s.summary}>
              <View style={s.between}><Text style={s.caption}>Phí chuyển tiền</Text><Text style={s.free}>Miễn phí</Text></View>
              <View style={s.between}><Text style={s.label}>Ví người dùng nhận</Text><Text style={s.received}>{p.valid || p.uncertain ? money(p.amount) : '—'}</Text></View>
            </View>
            {p.uncertain && <Text accessibilityRole="alert" style={s.notice}>Chưa xác định kết quả. Bấm thử lại để kiểm tra cùng yêu cầu; số tiền đang được giữ nguyên.</Text>}
          </>}
        </ScrollView>
        <View style={s.footer}>
          <Pressable accessibilityRole="button" accessibilityLabel={p.success ? 'Xem ví người dùng' : submitTitle} accessibilityState={{ disabled: !p.success && disabled, busy: p.busy }} disabled={!p.success && disabled} onPress={p.success ? p.onWallet : p.onSubmit} style={({ pressed }) => [s.submit, { backgroundColor: !p.success && disabled ? '#F2B3B8' : colors.primary, opacity: pressed ? 0.8 : 1 }]}><Text style={s.submitText}>{p.success ? 'Xem ví người dùng' : submitTitle}</Text><ArrowRight size={17} color="#FFFFFF" /></Pressable>
          {!p.success && <View style={s.footnote}><ShieldCheck size={13} color={colors.muted} /><Text style={s.footnoteText}>Tiền được cộng ngay sau khi chuyển thành công.</Text></View>}
        </View>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

const s = StyleSheet.create({
  overlay: { flex: 1, padding: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#171B2A70' },
  dialog: { width: '100%', maxWidth: 460, backgroundColor: colors.surface, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: '#FFFFFF', boxShadow: '0 18px 64px #15172726' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 22, paddingRight: 10, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F0F0F5' },
  headingIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: '#FFF0F2', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: colors.text },
  caption: { fontSize: 11, lineHeight: 17, color: colors.muted },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  body: { padding: 22, gap: 18 },
  route: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF6F7', borderWidth: 1, borderColor: '#FFE8EB', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 10, gap: 8 },
  wallet: { flex: 1, alignItems: 'center', gap: 4 },
  walletIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#FFE4E8', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  walletName: { fontSize: 13, lineHeight: 19, fontWeight: '700', color: colors.text },
  arrow: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  balance: { gap: 5 }, label: { fontSize: 12, lineHeight: 18, fontWeight: '600', color: colors.text },
  balanceAmount: { color: colors.primary, fontSize: 25, lineHeight: 33, fontWeight: '800' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  all: { fontSize: 11, fontWeight: '700', color: colors.primary },
  inputWrap: { minHeight: 58, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DCDDE7', borderRadius: 11, paddingHorizontal: 14, gap: 10 },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, color: colors.text, fontSize: 24, lineHeight: 30, fontWeight: '700', outlineStyle: 'solid', outlineWidth: 0 },
  currency: { fontSize: 13, fontWeight: '600', color: colors.muted },
  summary: { borderTopWidth: 1, borderTopColor: '#EEEEF4', paddingTop: 16, gap: 12 },
  free: { fontSize: 11, color: '#16864E', fontWeight: '600', backgroundColor: '#EAF8F0', borderRadius: 5, paddingVertical: 3, paddingHorizontal: 8 },
  received: { fontSize: 15, fontWeight: '700', color: colors.text },
  error: { color: '#C92D42', fontSize: 12, lineHeight: 18 }, notice: { color: '#946018', fontSize: 12, lineHeight: 19, backgroundColor: '#FFF8E9', borderRadius: 8, padding: 12 },
  footer: { padding: 20, paddingTop: 16, gap: 10, borderTopWidth: 1, borderTopColor: '#F0F0F5' },
  submit: { minHeight: 46, paddingHorizontal: 16, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  submitText: { color: '#FFFFFF', fontSize: 13, lineHeight: 20, fontWeight: '700' },
  footnote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }, footnoteText: { flexShrink: 1, fontSize: 10, lineHeight: 16, color: colors.muted },
  success: { alignItems: 'center', gap: 12, paddingVertical: 18 }, successIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAF8F0', marginBottom: 4 },
  successTitle: { fontSize: 18, lineHeight: 25, fontWeight: '700', color: colors.text }, successAmount: { fontSize: 28, lineHeight: 38, fontWeight: '800', color: colors.primary },
});
