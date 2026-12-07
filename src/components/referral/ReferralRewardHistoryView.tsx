import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { CalendarDays, ChevronLeft, ChevronRight, CircleCheck, Clock3, ExternalLink, TicketPercent, Users } from 'lucide-react-native';
import { Button, Empty, Status } from '../common/ui';
import { colors, money } from '../../theme';
import { REWARD_HISTORY_PAGE_SIZE, remainingRewardDays, rewardDate, rewardPeriodLabel, type ReceivedReferralVoucher, type RewardHistoryType } from './received-vouchers';

type Props = {
  periodType: RewardHistoryType; items: ReceivedReferralVoucher[]; page: number; totalItems: number; totalPages: number;
  loading: boolean; error?: unknown; onRetry: () => void; onPage: (page: number) => void; onReferral: () => void; onWallet: () => void; onUse: () => void;
};
const columns = [{ label: 'Thời gian nhận', flex: 1.2 }, { label: 'Phần thưởng', flex: 2.3 }, { label: 'Giá trị', flex: .9 }, { label: 'Hạn sử dụng', flex: 1.35 }, { label: 'Trạng thái', flex: 1.1 }, { label: 'Thao tác', flex: .85 }];
const statuses: Record<string, { label: string; color: string; background: string }> = {
  AVAILABLE: { label: 'Còn hiệu lực', color: '#087D36', background: '#E2F6E9' },
  USED: { label: 'Đã sử dụng', color: '#5B6170', background: '#EDF0F4' },
  EXPIRED: { label: 'Hết hạn', color: '#9D4850', background: '#FFF0F0' },
  HELD: { label: 'Đang tạm giữ', color: '#8A6419', background: '#FFF5DC' },
  REVOKED: { label: 'Đã thu hồi', color: '#A13540', background: '#FFF0F0' },
  UPCOMING: { label: 'Chưa đến hạn dùng', color: '#8A6419', background: '#FFF5DC' },
  UNAVAILABLE: { label: 'Không khả dụng', color: '#5B6170', background: '#EDF0F4' },
};
function RewardRow({ item, wide, onUse }: { item: ReceivedReferralVoucher; wide: boolean; onUse: () => void }) {
  const unit = item.voucher;
  const status = statuses[unit.status] ?? statuses.UNAVAILABLE;
  const days = remainingRewardDays(unit.expiresAt);
  const cells = [
    <View key="received" style={s.iconLine}><CalendarDays size={17} color={colors.primary} aria-hidden /><View style={s.details}><Text style={s.strong}>{rewardDate(item.receivedAt, true)}</Text><Text style={s.muted}>{rewardPeriodLabel(item)}</Text></View></View>,
    <View key="reward" style={s.iconLine}><View style={s.ticket}><TicketPercent size={23} color={colors.primary} aria-hidden /></View><View style={s.details}><Text style={s.strong}>{item.name || 'Voucher mua sắm'}</Text><Text selectable numberOfLines={1} style={s.code}>{unit.code}</Text></View></View>,
    <View key="value" style={s.valueBadge}><Text style={s.value}>{unit.discountType === 'PERCENT' ? `${unit.discountValue}%` : money(unit.value)}</Text>{unit.discountType === 'PERCENT' && unit.maxDiscount != null && <Text style={s.muted}>Tối đa {money(unit.maxDiscount)}</Text>}</View>,
    <View key="expiry" style={s.iconLine}><CalendarDays size={17} color={colors.muted} aria-hidden /><View style={s.details}><Text style={s.text}>{rewardDate(unit.expiresAt)}</Text>{unit.status === 'AVAILABLE' && <Text style={s.muted}>{days > 0 ? `(Còn ${days} ngày)` : 'Hết hạn hôm nay'}</Text>}{unit.usedAt && <Text style={s.muted}>Đã dùng {rewardDate(unit.usedAt)}</Text>}</View></View>,
    <View key="status" style={[s.status, { backgroundColor: status.background }]}>{unit.status === 'AVAILABLE' ? <CircleCheck size={14} color={status.color} aria-hidden /> : <Clock3 size={14} color={status.color} aria-hidden />}<Text style={[s.statusText, { color: status.color }]}>{status.label}</Text></View>,
    <Pressable key="action" accessibilityRole="button" disabled={unit.status !== 'AVAILABLE'} aria-disabled={unit.status !== 'AVAILABLE'} onPress={onUse} style={({ pressed }) => [s.use, unit.status !== 'AVAILABLE' && s.disabled, pressed && { opacity: .7 }]}><Text style={[s.useText, unit.status !== 'AVAILABLE' && { color: colors.muted }]}>{unit.status === 'AVAILABLE' ? 'Sử dụng ngay' : 'Không thể dùng'}</Text>{unit.status === 'AVAILABLE' && <ExternalLink size={13} color={colors.primary} aria-hidden />}</Pressable>,
  ];
  return <View role={wide ? 'row' : undefined} style={[s.rewardRow, !wide && s.mobileRow]}>{cells.map((cell, index) => <View role={wide ? 'cell' : undefined} key={columns[index].label} style={wide ? [s.cell, { flex: columns[index].flex }] : { gap: 6 }}>
    {!wide && index > 1 && index < 5 && <Text style={s.muted}>{columns[index].label}</Text>}{cell}
  </View>)}</View>;
}
export function ReferralRewardHistoryView(p: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  const annual = p.periodType === 'ANNUAL_RANK';
  const firstPage = Math.max(1, Math.min(p.page - 2, p.totalPages - 4));
  return <View style={s.root}>
    <View style={[s.hero, { paddingHorizontal: width < 600 ? 18 : 28 }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" preserveAspectRatio="none" aria-hidden><Defs><LinearGradient id="reward-history-banner" x1="0%" y1="0%" x2="100%" y2="70%"><Stop offset="0%" stopColor="#FFF9F8" /><Stop offset="55%" stopColor="#FFF4F3" /><Stop offset="100%" stopColor="#FCE5E9" /></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#reward-history-banner)" /></Svg></View>
      {width >= 600 && <Image source={require('../../../assets/referral-reward-gift.png')} resizeMode="contain" style={s.art} accessibilityIgnoresInvertColors accessible={false} />}
      <View style={s.heroCopy}><Text role="heading" aria-level={1} style={s.title}>Lịch sử nhận thưởng</Text><Text style={s.subtitle}>{annual ? 'Theo dõi các bộ voucher bạn đã nhận từ chương trình xếp hạng giới thiệu hằng năm.' : 'Theo dõi toàn bộ phần thưởng và voucher bạn đã nhận từ chương trình Top 50 hằng tháng.'}</Text>
        <View style={s.actions}><Pressable accessibilityRole="link" onPress={p.onReferral} style={s.heroButton}><Users size={17} color={colors.primary} aria-hidden /><Text style={s.heroButtonText}>Giới thiệu bạn bè</Text></Pressable><Pressable accessibilityRole="link" onPress={p.onWallet} style={s.heroButton}><TicketPercent size={17} color={colors.primary} aria-hidden /><Text style={s.heroButtonText}>Voucher của tôi</Text></Pressable></View>
      </View>
    </View>
    <View style={[s.panel, { padding: width < 600 ? 14 : 22, marginHorizontal: width < 600 ? 12 : 20 }]}>
      <Text role="heading" aria-level={2} style={s.heading}>Danh sách phần thưởng</Text>
      <Status loading={p.loading} error={p.error} retry={p.onRetry} />
      {!p.loading && !p.error && (p.items.length ? <View role={wide ? 'table' : undefined} accessibilityLabel={`Voucher thưởng ${annual ? 'Rank năm' : 'Top tháng'}`}>
        {wide && <View role="row" style={s.tableHead}>{columns.map(column => <Text role="columnheader" key={column.label} style={[s.columnTitle, { flex: column.flex }]}>{column.label}</Text>)}</View>}
        <View style={{ gap: wide ? 0 : 12 }}>{p.items.map(item => <RewardRow key={item.voucher.id} item={item} wide={wide} onUse={p.onUse} />)}</View>
      </View> : <Empty text={annual ? 'Bạn chưa nhận voucher thưởng Rank năm.' : 'Bạn chưa nhận voucher thưởng Top tháng.'} />)}
      {!p.loading && !p.error && p.totalItems > 0 && <View style={s.pagination}><Text style={s.muted}>Hiển thị {(p.page - 1) * REWARD_HISTORY_PAGE_SIZE + 1}–{Math.min(p.page * REWARD_HISTORY_PAGE_SIZE, p.totalItems)} / {p.totalItems} phần thưởng</Text><View style={s.pageButtons}>
        <Pressable accessibilityRole="button" accessibilityLabel="Trang trước" disabled={p.page <= 1} onPress={() => p.onPage(p.page - 1)} style={[s.pageButton, p.page <= 1 && s.disabled]}><ChevronLeft size={18} color={colors.text} /></Pressable>
        {Array.from({ length: Math.min(5, p.totalPages) }, (_, i) => firstPage + i).map(page => <Pressable key={page} accessibilityRole="button" accessibilityLabel={`Trang ${page}`} aria-current={p.page === page ? 'page' : undefined} onPress={() => p.onPage(page)} style={[s.pageButton, p.page === page && s.activePage]}><Text style={{ color: p.page === page ? '#FFF' : colors.text, fontWeight: '600' }}>{page}</Text></Pressable>)}
        <Pressable accessibilityRole="button" accessibilityLabel="Trang tiếp theo" disabled={p.page >= p.totalPages} onPress={() => p.onPage(p.page + 1)} style={[s.pageButton, p.page >= p.totalPages && s.disabled]}><ChevronRight size={18} color={colors.text} /></Pressable>
      </View></View>}
      {!!p.error && <Button title="Tải lại danh sách" outline onPress={p.onRetry} />}
    </View>
  </View>;
}
const s = StyleSheet.create({
  root: { flex: 1, paddingBottom: 28 },
  hero: { minHeight: 164, backgroundColor: '#FFF4F3', flexDirection: 'row', alignItems: 'center', gap: 24, paddingVertical: 20, overflow: 'hidden' },
  art: { width: 140, height: 124 }, heroCopy: { flex: 1, gap: 10 },
  title: { color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: '800' }, subtitle: { fontSize: 12, lineHeight: 18, color: '#475364' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, heroButton: { minHeight: 36, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.primary, borderRadius: 12, flexDirection: 'row', gap: 7, alignItems: 'center', backgroundColor: '#FFFFFF99' }, heroButtonText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  panel: { marginTop: 20, backgroundColor: '#FFF', borderRadius: 22, gap: 20, boxShadow: '0 8px 28px rgba(30,40,60,0.04)' }, heading: { fontSize: 19, fontWeight: '800', color: colors.text },
  tableHead: { flexDirection: 'row', paddingVertical: 13, backgroundColor: '#F3F4F6', borderTopLeftRadius: 12, borderTopRightRadius: 12 }, columnTitle: { fontSize: 12, fontWeight: '700', color: '#47505D', paddingHorizontal: 10, minWidth: 0 },
  rewardRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#EDF0F4', borderRadius: 12, paddingVertical: 14, minHeight: 86, backgroundColor: '#FFF' }, mobileRow: { flexDirection: 'column', alignItems: 'stretch', gap: 18, padding: 16 },
  cell: { minWidth: 0, paddingHorizontal: 10 }, iconLine: { flexDirection: 'row', alignItems: 'center', gap: 9 }, details: { flex: 1, minWidth: 0, gap: 5 },
  strong: { fontSize: 12, lineHeight: 19, fontWeight: '700', color: colors.text }, text: { fontSize: 12, lineHeight: 19, color: colors.text }, muted: { fontSize: 11, lineHeight: 17, color: '#687385' },
  ticket: { width: 42, height: 42, borderRadius: 11, backgroundColor: '#FFEBED', alignItems: 'center', justifyContent: 'center' }, code: { flexShrink: 1, fontSize: 11, lineHeight: 17, color: '#536071' },
  valueBadge: { backgroundColor: '#FFF0F1', alignSelf: 'flex-start', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, gap: 3 }, value: { fontSize: 13, fontWeight: '800', color: colors.primary },
  status: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', flexWrap: 'wrap', gap: 5, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 16 }, statusText: { fontSize: 11, lineHeight: 16, fontWeight: '700', flexShrink: 1 },
  use: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 8, borderWidth: 1, borderColor: colors.primary, borderRadius: 10 }, useText: { color: colors.primary, fontSize: 11, fontWeight: '700', flexShrink: 1 }, disabled: { opacity: .45, borderColor: '#D8DCE3' },
  pagination: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 4 }, pageButtons: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' }, pageButton: { minWidth: 36, minHeight: 36, borderWidth: 1, borderColor: '#E6E8ED', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }, activePage: { backgroundColor: colors.primary, borderColor: colors.primary },
});
