import { Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Field, Status } from '../common/ui';
import { bankDetailsSchema, type BankDetails } from './withdrawal';
import { BankPicker } from '../wallet/BankPicker';
import { colors } from '../../theme';

export function WithdrawalBankForm({ busy, error, onSave, onCancel }: { busy: boolean; error?: unknown; onSave: (value: BankDetails) => void; onCancel: () => void }) {
  const form = useForm<BankDetails>({ resolver: zodResolver(bankDetailsSchema), defaultValues: { bankName: '', accountNumber: '', accountHolder: '' } });
  return <View style={{ borderWidth: 1, borderColor: '#F0DCE0', borderRadius: 10, padding: 11, gap: 10, backgroundColor: '#FFFAFB' }}>
    <View style={{ gap: 5 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: '500' }}>Ngân hàng</Text><Controller name="bankName" control={form.control} render={({ field }) => <BankPicker value={field.value} disabled={busy} onChange={value => { field.onChange(value); field.onBlur(); }} />} />{form.formState.errors.bankName && <Text accessibilityRole="alert" style={{ color: colors.primary, fontSize: 11 }}>{form.formState.errors.bankName.message}</Text>}</View>
    {([{ name: 'accountNumber', label: 'Số tài khoản' }, { name: 'accountHolder', label: 'Tên chủ tài khoản' }] as const).map(({ name, label }) => <Controller key={name} name={name} control={form.control} render={({ field }) => <Field label={label} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} editable={!busy} maxLength={name === 'accountNumber' ? 34 : 150} autoCorrect={false} keyboardType={name === 'accountNumber' ? 'number-pad' : 'default'} style={{ minHeight: 40, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#E2E5EE', backgroundColor: '#FFFFFF', fontSize: 13, color: colors.text }} error={form.formState.errors[name]?.message} />} />)}
    <Status error={error} />
    <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Button title="Hủy" outline disabled={busy} onPress={onCancel} /></View><View style={{ flex: 1 }}><Button title={busy ? 'Đang lưu...' : 'Lưu ngân hàng'} disabled={busy} onPress={() => void form.handleSubmit(onSave)()} /></View></View>
  </View>;
}
