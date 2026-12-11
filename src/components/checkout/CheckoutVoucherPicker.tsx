import { Pressable, Text, View } from 'react-native';
import { Circle, CircleCheck, TicketPercent, Truck } from 'lucide-react-native';
import { Status } from '../common/ui';
import { checkoutVoucherCategory, type CheckoutVoucherCategory } from '../../services/checkout-vouchers';
import type { CheckoutVoucher } from '../../types/api';
import { colors, money } from '../../theme';

type Props = { vouchers: CheckoutVoucher[]; selectedCodes: string[]; category?: CheckoutVoucherCategory; loading?: boolean; error?: unknown; disabled?: boolean; onSelect: (category: CheckoutVoucherCategory, code: string | null) => void };

export function CheckoutVoucherPicker({ vouchers, selectedCodes, category: activeCategory, loading, error, disabled, onSelect }: Props) {
  const locked = disabled || loading;
  return <View style={{ gap: 12, paddingBottom: 8 }}>
    <Status loading={loading} error={error} />
    {(!loading || vouchers.length > 0) && !error && (activeCategory ? [activeCategory] : ['product', 'shipping'] as const).map(category => {
      const options = vouchers.filter(item => checkoutVoucherCategory(item) === category);
      const selected = options.find(item => selectedCodes.includes(item.code));
      const label = category === 'product' ? 'Voucher sàn' : category === 'shipping' ? 'Voucher vận chuyển' : 'Voucher của shop';
      const Icon = category === 'shipping' ? Truck : TicketPercent;
      return <View key={category} role="radiogroup" accessibilityLabel={label} style={{ gap: 6 }}>
        {!activeCategory && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon size={19} color={colors.primary} /><Text style={{ color: colors.text, fontSize: 14, fontWeight: '700', flex: 1 }}>{label}</Text><Text style={{ color: colors.muted, fontSize: 12 }}>{selected ? '1/1' : '0/1'}</Text></View>}
        <Pressable accessibilityRole="radio" accessibilityLabel={`Không dùng ${label.toLowerCase()}`} accessibilityState={{ checked: !selected, disabled: !!locked }} aria-checked={!selected} disabled={locked} onPress={() => onSelect(category, null)} style={({ pressed }) => ({ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 8, backgroundColor: '#F7F7FA', opacity: locked ? 0.5 : pressed ? 0.7 : 1 })}>{!selected ? <CircleCheck size={19} color={colors.primary} /> : <Circle size={19} color={colors.muted} />}<Text style={{ color: colors.text, fontSize: 13 }}>Không sử dụng voucher</Text></Pressable>
        {!options.length && <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19 }}>Bạn chưa có {label.toLowerCase()} trong kho.</Text>}
        {options.map(voucher => {
          const checked = selectedCodes.includes(voucher.code);
          const blocked = !!locked || !voucher.isEligible;
          return <Pressable key={voucher.id} accessibilityRole="radio" accessibilityLabel={`Chọn voucher ${voucher.code}`} accessibilityState={{ checked, disabled: blocked }} aria-checked={checked} disabled={blocked} onPress={() => onSelect(category, voucher.code)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 8, minHeight: 76, borderWidth: 1, borderColor: checked ? '#EF858D' : colors.border, borderRadius: 9, backgroundColor: checked ? '#FFF6F6' : colors.surface, opacity: locked ? 0.5 : pressed ? 0.7 : 1 })}>
            {checked ? <CircleCheck size={18} color={colors.primary} /> : <Circle size={18} color={voucher.isEligible ? colors.muted : '#C1C3CC'} />}
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>{voucher.name.trim().toLowerCase() !== voucher.code.trim().toLowerCase() && <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', lineHeight: 19 }}>{voucher.name}</Text>}
              <Text style={{ color: voucher.isEligible ? '#CD2530' : colors.muted, fontSize: 13, fontWeight: '700' }}>{voucher.isEligible ? `Giảm ${money(voucher.discountAmount)}` : voucher.reason ?? 'Chưa đủ điều kiện sử dụng'}</Text>
              <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17 }}>Đơn từ {money(voucher.minOrderAmount)}{voucher.maxDiscount !== null ? ` · Giảm tối đa ${money(voucher.maxDiscount)}` : ''}</Text>
              <Text style={{ color: colors.muted, fontSize: 11 }}>HSD: {new Intl.DateTimeFormat('vi-VN').format(new Date(voucher.expiresAt))}</Text>
            </View>
          </Pressable>;
        })}
      </View>;
    })}
  </View>;
}
