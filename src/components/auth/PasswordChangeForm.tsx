import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Check, Info } from 'lucide-react-native';
import { PasswordChangeFlow, passwordChecks, type PasswordChangeState } from '../../features/password-change';
import { errorMessage, request } from '../../services/api';
import recoveryArt from '../../../assets/password-recovery-lock.png';
import { RecoveryField } from './PasswordRecoveryCard';
import { PasswordChangeOtp } from './PasswordChangeOtp';
import { changeStyles as s } from './password-change-styles';

const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };
const rules = ['Từ 12 đến 128 ký tự', 'Có chữ hoa (A–Z)', 'Có chữ thường (a–z)', 'Có chữ số (0–9)'];
export function PasswordChangeForm({ onCancel, onComplete }: { onCancel: () => void; onComplete: () => Promise<void> }) {
  const compact = useWindowDimensions().width < 700;
  const [values, setValues] = useState(empty);
  const [view, setView] = useState<PasswordChangeState>({ step: 'form', busy: false, error: '', maskedEmail: '', expiresAt: '', resendAt: 0 });
  const [flow] = useState(() => new PasswordChangeFlow((path, input) => request('POST', path, input), setView, errorMessage));
  useEffect(() => () => flow.dispose(), [flow]);
  const checks = passwordChecks(values.newPassword), score = checks.filter(Boolean).length;
  const frozen = view.busy || view.step !== 'form';
  const edit = (field: keyof typeof values) => (value: string) => setValues(previous => ({ ...previous, [field]: value }));
  const save = async () => { await flow.request(values); };
  const close = () => { if (view.busy) return; flow.close(); setValues(empty); };
  return <View style={s.scene}>
    <View style={[s.card, compact && s.stacked]}>
      <View style={[s.artPanel, compact && s.mobileArt]}><Image source={recoveryArt} resizeMode="contain" accessibilityLabel="Ổ khóa bảo vệ mật khẩu tài khoản" style={compact ? s.mobileImage : s.image} /></View>
      <View style={[s.panel, compact && s.mobilePanel]}>
        <Text accessibilityRole="header" style={s.title}>Đổi mật khẩu</Text>
        <Text style={s.description}>Cập nhật mật khẩu mới để bảo vệ tài khoản của bạn.</Text>
        <View style={s.form}>
          <RecoveryField compact kind="password" label="Mật khẩu hiện tại *" placeholder="Nhập mật khẩu hiện tại" value={values.currentPassword} onChangeText={edit('currentPassword')} editable={!frozen} autoComplete="current-password" autoCapitalize="none" autoCorrect={false} maxLength={128} />
          <RecoveryField compact kind="password" label="Mật khẩu mới *" placeholder="Nhập mật khẩu mới" value={values.newPassword} onChangeText={edit('newPassword')} editable={!frozen} autoComplete="new-password" autoCapitalize="none" autoCorrect={false} maxLength={128} />
          <View style={s.strengthRow} accessibilityLabel={`Độ mạnh mật khẩu: ${!values.newPassword ? 'Chưa nhập' : score < 4 ? 'Chưa đủ điều kiện' : 'Đủ điều kiện'}`}>
            <View style={s.bars}>{checks.map((_, index) => <View key={index} style={[s.bar, !!values.newPassword && index < score && { backgroundColor: score === 4 ? '#16A36B' : '#F09246' }]} />)}</View>
            <Text style={s.strengthText}>{!values.newPassword ? 'Độ mạnh mật khẩu' : score < 4 ? 'Chưa đủ điều kiện' : 'Đủ điều kiện'}</Text>
          </View>
          <View style={s.policy}>
            <View style={s.ruleRow}><Info size={15} color="#438CE8" /><Text style={s.policyTitle}>Mật khẩu cần có:</Text></View>
            {rules.map((rule, index) => <View key={rule} style={s.ruleRow}><Check size={14} color={checks[index] ? '#149962' : '#7E8B9C'} /><Text style={s.rule}>{rule}{checks[index] ? ' · Đạt' : ''}</Text></View>)}
          </View>
          <RecoveryField compact kind="password" label="Xác nhận mật khẩu mới *" placeholder="Nhập lại mật khẩu mới" value={values.confirmPassword} onChangeText={edit('confirmPassword')} editable={!frozen} autoComplete="new-password" autoCapitalize="none" autoCorrect={false} maxLength={128} returnKeyType="go" onSubmitEditing={() => void save()} />
          {!!view.error && view.step === 'form' && <Text accessibilityRole="alert" style={s.error}>{view.error}</Text>}
          <View style={s.actions}>
            <Pressable accessibilityRole="button" disabled={frozen} onPress={() => { flow.dispose(); setValues(empty); onCancel(); }} style={[s.cancel, frozen && s.disabled]}><Text style={s.cancelText}>Hủy</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: frozen, busy: view.busy }} disabled={frozen} onPress={() => void save()} style={[s.save, frozen && s.disabled]}><Check size={18} color="#FFFFFF" /><Text style={s.saveText}>{view.busy ? 'Đang gửi mã…' : 'Lưu mật khẩu'}</Text></Pressable>
          </View>
          <Text style={s.note}>Bạn sẽ nhận mã OTP qua email để xác nhận thay đổi.</Text>
        </View>
      </View>
    </View>
    {view.step === 'code' && <PasswordChangeOtp view={view} onClose={close} onResend={() => flow.resend()} onConfirm={async code => {
      if (await flow.confirm(code)) { setValues(empty); await onComplete(); }
    }} />}
  </View>;
}
