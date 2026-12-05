import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarDays, Check, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { colors } from '../../theme';
import { shiftReferralMonth } from './program';

type Props = { mode: 'month' | 'year'; selected: string; currentMonth: string; onSelect: (value: string) => void; onClose: () => void };
export function ReferralPeriodPicker({ mode, selected, currentMonth, onSelect, onClose }: Props) {
  const [displayYear, setDisplayYear] = useState(Number(selected.slice(0, 4)));
  const currentYear = Number(currentMonth.slice(0, 4));
  const firstMonth = shiftReferralMonth(currentMonth, -120);
  const monthly = mode === 'month';
  const choices = monthly
    ? Array.from({ length: 12 }, (_, index) => `${displayYear}-${String(index + 1).padStart(2, '0')}`)
    : Array.from({ length: 11 }, (_, index) => String(currentYear - index));
  return <Modal transparent visible animationType="fade" onRequestClose={onClose}>
    <View style={s.overlay}>
      <Pressable accessible={false} focusable={false} tabIndex={-1} accessibilityRole="button" accessibilityLabel="Đóng chọn kỳ bằng nền" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View role="dialog" accessibilityViewIsModal accessibilityLabel={monthly ? 'Chọn tháng Top 50' : 'Chọn năm Rank'} style={s.dialog}>
        <View style={s.header}>
          <View style={s.icon}><CalendarDays size={18} color={colors.primary} /></View>
          <View style={{ flex: 1, gap: 3 }}><Text accessibilityRole="header" style={s.title}>{monthly ? 'Chọn tháng Top 50' : 'Chọn năm Rank'}</Text><Text style={s.caption}>{monthly ? 'Bảng xếp hạng theo tháng' : 'Thứ hạng tích lũy trong năm'}</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng chọn kỳ" onPress={onClose} style={s.close}><X size={18} color={colors.muted} /></Pressable>
        </View>
        {monthly && <View style={s.yearNav}>
          <Pressable accessibilityRole="button" accessibilityLabel="Năm trước" disabled={displayYear <= Number(firstMonth.slice(0, 4))} onPress={() => setDisplayYear(value => value - 1)} style={[s.arrow, displayYear <= Number(firstMonth.slice(0, 4)) && s.disabled]}><ChevronLeft size={18} color={colors.text} /></Pressable>
          <Text style={s.year}>Năm {displayYear}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Năm sau" disabled={displayYear >= currentYear} onPress={() => setDisplayYear(value => value + 1)} style={[s.arrow, displayYear >= currentYear && s.disabled]}><ChevronRight size={18} color={colors.text} /></Pressable>
        </View>}
        <View style={s.grid}>{choices.map(value => {
          const active = value === selected;
          const disabled = monthly && (value > currentMonth || value < firstMonth);
          const label = monthly ? `Tháng ${value.slice(5)}` : value;
          return <Pressable key={value} accessibilityRole="button" accessibilityLabel={monthly ? `${label}/${displayYear}` : `Năm ${value}`} accessibilityState={{ selected: active, disabled }} disabled={disabled} onPress={() => onSelect(value)} style={({ pressed }) => [s.option, active && s.active, disabled && s.disabled, pressed && !disabled && { opacity: .75 }]}>
            <Text style={[s.optionText, active && { color: colors.surface }]}>{label}</Text>{active && <Check size={12} color={colors.surface} />}
          </Pressable>;
        })}</View>
        <View style={s.footer}><Text style={s.caption}>{monthly ? '12 tháng / năm' : `${currentYear - 10} – ${currentYear}`}</Text><Pressable accessibilityRole="button" accessibilityLabel={monthly ? 'Chọn tháng hiện tại' : 'Chọn năm hiện tại'} onPress={() => onSelect(monthly ? currentMonth : String(currentYear))} style={s.shortcut}><Text style={s.shortcutText}>{monthly ? 'Tháng hiện tại' : 'Năm hiện tại'}</Text></Pressable></View>
      </View>
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#11182766', padding: 20 },
  dialog: { width: '100%', maxWidth: 360, backgroundColor: colors.surface, borderRadius: 12, padding: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 34, height: 34, borderRadius: 8, backgroundColor: '#FFF3F2', alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  caption: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  close: { width: 32, height: 36, alignItems: 'center', justifyContent: 'center' },
  yearNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.background, borderRadius: 8, paddingHorizontal: 4 },
  year: { color: colors.text, fontSize: 13, fontWeight: '600' },
  arrow: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, columnGap: 8 },
  option: { width: '31%', minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1, borderColor: colors.border, borderRadius: 8 },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { color: colors.text, fontSize: 12, fontWeight: '500' },
  disabled: { opacity: .3 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  shortcut: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 4 },
  shortcutText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
});
