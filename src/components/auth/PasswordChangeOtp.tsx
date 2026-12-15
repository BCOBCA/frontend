import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ShieldCheck, X } from 'lucide-react-native';
import type { PasswordChangeState } from '../../features/password-change';
import { changeStyles as s } from './password-change-styles';

export function PasswordChangeOtp({ view, onClose, onResend, onConfirm }: {
  view: PasswordChangeState; onClose: () => void; onResend: () => Promise<boolean>; onConfirm: (code: string) => Promise<void>;
}) {
  const [code, setCode] = useState(''), [now, setNow] = useState(() => Date.now());
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const visible = view.step === 'code';
  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [visible]);
  const wait = Math.max(0, Math.ceil((view.resendAt - now) / 1000));
  const expired = visible && Date.parse(view.expiresAt) <= now;
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={() => { if (!view.busy) onClose(); }} onShow={() => input.current?.focus()}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
      <ScrollView style={{ width: '100%' }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }} keyboardShouldPersistTaps="handled">
        <View accessibilityViewIsModal style={s.dialog}>
          <View style={s.dialogTop}><Text accessibilityRole="header" style={s.dialogTitle}>Xác nhận đổi mật khẩu</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng xác minh OTP" disabled={view.busy} onPress={onClose} style={s.close}><X size={20} color="#DD263C" /></Pressable></View>
          <Text style={s.dialogText}>Mã OTP đã được gửi đến {view.maskedEmail}. Nhập mã để hoàn tất đổi mật khẩu. Mã có hiệu lực trong 10 phút.</Text>
          <TextInput ref={input} accessibilityLabel="Mã OTP" value={code} onChangeText={text => setCode(text.replace(/\D/g, '').slice(0, 6))} placeholder="000000" placeholderTextColor="#9DA7B6" keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} editable={!view.busy} style={s.otpInput} returnKeyType="go" onSubmitEditing={() => { if (!view.busy && !expired) void onConfirm(code); }} />
          {!!view.error && <Text accessibilityRole="alert" style={s.error}>{view.error}</Text>}
          {expired && <Text accessibilityRole="alert" style={s.error}>Mã đã hết hạn. Vui lòng gửi lại mã.</Text>}
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: view.busy || expired, busy: view.busy }} disabled={view.busy || expired} onPress={() => void onConfirm(code)} style={[s.save, { flex: 0 }, (view.busy || expired) && s.disabled]}><ShieldCheck size={18} color="#FFFFFF" /><Text style={s.saveText}>{view.busy ? 'Đang xử lý…' : 'Xác nhận đổi mật khẩu'}</Text></Pressable>
          <Pressable accessibilityRole="button" disabled={view.busy || wait > 0} onPress={() => { void onResend().then(sent => { if (sent) { setCode(''); input.current?.focus(); } }); }} style={[s.resend, (view.busy || wait > 0) && s.disabled]}><Text style={s.resendText}>{wait > 0 ? `Gửi lại mã sau ${wait}s` : 'Gửi lại mã OTP'}</Text></Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </Modal>;
}
