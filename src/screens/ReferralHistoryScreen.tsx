import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DataList } from '../components/common/DataList';
import { Status } from '../components/common/ui';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import { colors, dateTime, styles as s } from '../theme';
type Referral = { id: string; displayName: string; status: string; createdAt: string; qualifiedAt: string | null; month: string | null; reason: string };
type Summary = { total: number; pending: number; qualified: number; invalid: number; held: number };
const statuses = [{ value: '', key: 'total', label: 'Đã đăng ký' }, { value: 'PENDING', key: 'pending', label: 'Chờ đủ điều kiện' }, { value: 'QUALIFIED', key: 'qualified', label: 'Thành công' }, { value: 'HELD', key: 'held', label: 'Đang xác minh' }, { value: 'INVALID', key: 'invalid', label: 'Không hợp lệ' }] as const;
export default function ReferralHistoryScreen() {
  const user = useAuth(state => state.user); const [status, setStatus] = useState('');
  const summary = useQuery({ queryKey: ['referral-history-summary', user?.id], queryFn: () => request<Summary>('GET', '/referrals/history-summary'), enabled: !!user });
  const header = <View style={{ gap: 12 }}><Status loading={summary.isLoading} error={summary.error} retry={() => void summary.refetch()} /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{statuses.map(item => <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: status === item.value }} onPress={() => setStatus(item.value)} style={{ borderRadius: 10, padding: 12, minHeight: 64, borderWidth: 1, borderColor: status === item.value ? colors.primary : colors.border, backgroundColor: status === item.value ? '#FFF0F2' : colors.surface, gap: 6 }}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>{summary.data?.[item.key] ?? '—'}</Text><Text style={{ color: status === item.value ? colors.primary : colors.muted, fontSize: 12 }}>{item.label}</Text></Pressable>)}</View><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 20 }}>Lượt đang chờ không được tính xếp hạng. Người được mời chỉ hiển thị tên công khai, trạng thái và mốc thời gian cần thiết.</Text></View>;
  return <DataList<Referral> key={`${user?.id}:${status}`} title="Lịch sử giới thiệu" path={`/referrals/history${status ? `?status=${encodeURIComponent(status)}` : ''}`} name="referral-history" header={header} render={item => <><Text style={s.title}>{item.displayName}</Text><Text style={s.body}>{statuses.find(value => value.value === item.status)?.label ?? item.status}</Text><Text style={s.small}>Đăng ký {dateTime(item.createdAt)}</Text>{item.qualifiedAt && <Text style={s.small}>Đủ điều kiện: {dateTime(item.qualifiedAt)} · Kỳ {item.month}</Text>}{!!item.reason && <Text style={s.small}>{item.reason}</Text>}</>} />;
}
