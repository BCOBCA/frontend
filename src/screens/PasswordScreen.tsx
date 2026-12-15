import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Field, LoginNotice, Page, Status } from '../components/common/ui';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import { styles as s } from '../theme';
import { PasswordRecoveryForm } from '../components/auth/PasswordRecoveryForm';
import { PasswordChangeForm } from '../components/auth/PasswordChangeForm';
import { useToast } from '../stores/toast';

export default function PasswordScreen({ mode }: { mode: 'forgot' | 'reset' | 'change' }) {
  if (mode === 'forgot') return <Page title="Quên mật khẩu" back bodyStyle={{ flexGrow: 1, maxWidth: '100%' }}><PasswordRecoveryForm onComplete={() => router.replace('/login')} onBack={() => router.replace('/login')} /></Page>;
  if (mode === 'change') return <PasswordChangeScreen />;
  return <PasswordUpdateScreen mode={mode} />;
}

function PasswordChangeScreen() {
  const user = useAuth(state => state.user);
  return <Page title="Đổi mật khẩu" back bodyStyle={{ flexGrow: 1, maxWidth: '100%' }}>{user ? <PasswordChangeForm key={user.id} onCancel={() => router.replace('/member')} onComplete={async () => {
    try { await useAuth.getState().logout(); } catch { /* The local session is always cleared by logout. */ }
    router.replace('/login');
    useToast.getState().show('Đổi mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.');
  }} /> : <LoginNotice />}</Page>;
}

function PasswordUpdateScreen({ mode }: { mode: 'reset' }) {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const schema = z.object({ newPassword: z.string() }).superRefine((value, ctx) => {
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{12,128}$/.test(value.newPassword)) ctx.addIssue({ code: 'custom', path: ['newPassword'], message: '12–128 ký tự, có chữ hoa, chữ thường và số' });
  });
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { newPassword: '' } });
  const mutation = useMutation({ mutationFn: async (values: z.infer<typeof schema>) => {
    await request('POST', '/auth/reset-password', { token: token ?? '', newPassword: values.newPassword });
    form.reset();
  } });
  const fields = ['newPassword'] as const;
  const labels = { newPassword: 'Mật khẩu mới' };
  return <Page title="Đặt lại mật khẩu" back><View style={[s.padded, { maxWidth: 480, width: '100%', alignSelf: 'center' }]}>
    {mode === 'reset' && !token ? <Text style={s.error}>Vui lòng mở liên kết khôi phục trong email.</Text> : <>{fields.map(name => <Controller key={name} name={name} control={form.control} render={({ field }) => <Field label={labels[name]} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} secureTextEntry autoCapitalize="none" error={form.formState.errors[name]?.message} />} />)}<Status error={mutation.error} /><Button title={mutation.isPending ? 'Đang xử lý...' : 'Lưu mật khẩu'} disabled={mutation.isPending || mutation.isSuccess} onPress={() => void form.handleSubmit(value => mutation.mutate(value))()} /></>}
    {mutation.isSuccess && <Text style={s.body}>Đã cập nhật mật khẩu. Vui lòng đăng nhập lại.</Text>}
    {mutation.isSuccess && <Button title="Đăng nhập" onPress={() => router.replace('/login')} />}
  </View></Page>;
}
