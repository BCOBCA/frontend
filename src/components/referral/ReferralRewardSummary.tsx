import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Crown, Users } from 'lucide-react-native';
import { AffiliateRankIcon } from '../affiliate/AffiliateRankIcon';
import { ReferralRankVoucherDialog } from './ReferralRankVoucherDialog';
import { referralBundleSummary, type ReferralProgram } from './program';

export function ReferralRewardSummary({ program }: { program: ReferralProgram }) {
  const [selected, setSelected] = useState<number | null>(null);
  const annual = program.periodType === 'ANNUAL_RANK';
  const rank = program.ranks.find(item => item.rank === selected);
  const headers = annual ? ['Hạng', 'Điều kiện (lượt hợp lệ/năm)', 'Số lượng voucher'] : ['Nhóm hạng', 'Số lượng voucher/người'];
  return <View style={{ gap: 8 }}>
    <View role="table" accessibilityLabel={annual ? 'Hạng và bộ voucher cuối năm' : 'Cơ cấu thưởng Top 50 hàng tháng'} style={s.table}>
      <View role="row" style={[s.row, { backgroundColor: '#E60012' }]}>{headers.map((header, index) => <Text key={header} role="columnheader" style={[s.cell, { flex: index === 1 ? annual ? 1.5 : 1.25 : 1, color: '#FFFFFF', fontWeight: '700', fontSize: 12 }]}>{header}</Text>)}</View>
      {annual ? [...program.ranks].sort((a,b) => a.rank-b.rank).map((item, index) => <View role="row" key={item.rank} style={[s.row, { backgroundColor: index % 2 ? '#FFFFFF' : '#FFF0F2' }]}>
        <View role="cell" style={[s.rankCell, { flex: 1 }]}><AffiliateRankIcon level={Math.max(0,item.rank-1)} size={23} /><Text style={s.rankName}>{item.name}</Text></View>
        <Text role="cell" style={[s.cell, { flex: 1.5 }]}>Từ {item.minSuccessfulReferrals} lượt</Text>
        <View role="cell" style={{ flex: 1 }}><Pressable accessibilityRole="button" accessibilityLabel={`Điều kiện bộ voucher hạng ${item.name}`} onPress={() => setSelected(item.rank)} style={s.detail}><Text style={s.text}>{referralBundleSummary(item.rewards ?? (item.reward ? [item.reward] : [])).quantity} voucher</Text></Pressable></View>
      </View>) : [...program.topRewards].sort((a,b) => a.fromPosition-b.fromPosition).map((item,index) => <View role="row" key={item.id} style={[s.row, { backgroundColor: index % 2 ? '#FFFFFF' : '#FFF0F2' }]}>
        <View role="cell" style={[s.rankCell, { flex: 1 }]}>{item.fromPosition === item.toPosition && item.fromPosition <= 3 ? <Crown size={22} color={['#EFAF00','#9BA7B9','#D58340'][item.fromPosition-1]} /> : <Users size={22} color="#E60012" />}<Text style={s.rankName}>Top {item.fromPosition}{item.fromPosition !== item.toPosition ? ` – ${item.toPosition}` : ''}</Text></View>
        <Text role="cell" style={[s.cell, { flex: 1.25 }]}>{item.reward.quantity} voucher{item.fromPosition !== item.toPosition ? '/người' : ''}</Text>
      </View>)}
    </View>
    {!(annual ? program.ranks.length : program.topRewards.length) && <Text style={s.muted}>Chưa có cấu hình phần thưởng.</Text>}
    {!program.publishedAt && <Text style={s.muted}>Cấu hình xem trước · Chưa công bố.</Text>}
    {rank && <ReferralRankVoucherDialog rank={rank} year={program.month} onClose={() => setSelected(null)} />}
  </View>;
}
const s = StyleSheet.create({
  table: { borderWidth: 1, borderColor: '#E7DDE2', borderRadius: 10, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'stretch', minHeight: 30, borderBottomWidth: 1, borderBottomColor: '#E7DDE2' },
  cell: { textAlign: 'center', paddingHorizontal: 5, paddingVertical: 4, fontSize: 13, color: '#101322', borderRightWidth: 1, borderRightColor: '#E7DDE2' },
  rankCell: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 2, borderRightWidth: 1, borderRightColor: '#E7DDE2' },
  rankName: { color: '#101322', fontSize: 13, fontWeight: '700', flexShrink: 1 },
  detail: { padding: 6, alignItems: 'center', justifyContent: 'center', flex: 1 },
  text: { fontSize: 13, color: '#101322', textAlign: 'center' },
  muted: { color: '#666B7B', fontSize: 12, lineHeight: 18 },
});
