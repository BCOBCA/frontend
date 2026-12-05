import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gift, Info, Ticket } from 'lucide-react-native';
import { AffiliateRankIcon } from '../affiliate/AffiliateRankIcon';
import { referralBundleSummary, type ReferralProgram } from './program';
import { ReferralRankVoucherDialog } from './ReferralRankVoucherDialog';
import { colors } from '../../theme';

const palette = [
  { accent: '#AF6B37',tint: '#FCF5EF' }, { accent: '#758294',tint: '#F3F5F8' },
  { accent: '#CA890C',tint: '#FFFAEC' }, { accent: '#279AB9',tint: '#EFFAFF' },
  { accent: '#8859D8',tint: '#F7F2FF' },
];
const widths = [1.25,1.6,3.15,1.15];
const money = (value: number) => `${value.toLocaleString('vi-VN')}đ`;
export function ReferralAnnualRewardsTable({ program,currentRank,nextRank,fitWidth = false }: { program: ReferralProgram; currentRank?: number; nextRank?: number; fitWidth?: boolean }) {
  const [selectedRank,setSelectedRank] = useState<number | null>(null);
  const selected = program.ranks.find(rank => rank.rank === selectedRank);
  const table = <View role="table" accessibilityLabel={`Hạng và bộ voucher cuối năm ${program.month}`} style={[s.table, fitWidth && { minWidth: 0 }]}>
        <View role="row" style={[s.row,s.header]}>{['Hạng','Điều kiện (lượt hợp lệ/năm)','Bộ voucher nhận được','Tổng giá trị'].map((label,index) => <View role="columnheader" key={label} style={[s.cell,{ flex: widths[index] }]}><Text style={s.headerText}>{label}</Text></View>)}</View>
        {[...program.ranks].sort((a,b) => a.rank-b.rank).map(rank => {
          const tone = palette[Math.max(0,rank.rank-1)] ?? palette[0];
          const rewards = rank.rewards ?? (rank.reward ? [rank.reward] : []);
          const summary = referralBundleSummary(rewards);
          const current = rank.rank === currentRank; const next = rank.rank === nextRank;
          return <View key={rank.rank} role="row" accessibilityLabel={`${rank.name}${current ? ' · Hạng hiện tại' : next ? ' · Hạng tiếp theo' : ''}`} style={[s.row,{ backgroundColor: tone.tint,borderColor: current ? '#D9232C' : next ? '#D7A44A' : 'transparent',borderWidth: current || next ? 1 : 0 }]}>
            <View role="cell" style={[s.cell,{ flex: widths[0],gap: 4 }]}><View style={s.title}><AffiliateRankIcon level={Math.max(0,rank.rank-1)} size={22} /><Text style={s.rank}>{rank.name}</Text></View>{(current || next) && <Text style={{ color: current ? '#D9232C' : '#9B6F14',fontSize: 11,fontWeight: '600' }}>{current ? 'Hạng hiện tại' : 'Hạng tiếp theo'}</Text>}</View>
            <View role="cell" style={[s.cell,{ flex: widths[1],gap: 3 }]}><Text style={s.threshold}>Từ {rank.minSuccessfulReferrals} lượt</Text><Text style={s.muted}>giới thiệu hợp lệ trong năm</Text><Text style={[s.muted,{ color: tone.accent }]}>1 người/hạng · Xét theo thứ tự năm</Text></View>
            <View role="cell" style={[s.cell,{ flex: widths[2],gap: 4 }]}><View style={s.bundle}>{rewards.map((reward,index) => <View key={`${reward.voucherId ?? index}-${index}`} accessibilityLabel={`${reward.name ?? 'Voucher'} · ${reward.quantity} mã`} style={[s.voucher,{ borderColor: `${tone.accent}66` }]}><View style={s.title}><Ticket size={13} color={tone.accent} /><Text style={{ color: tone.accent,fontSize: 12,fontWeight: '700' }}>{reward.discountType === 'PERCENT' || reward.discountType === 'SHIPPING' ? 'Tối đa ' : ''}{money(reward.value)}</Text></View><Text style={s.quantity}>× {reward.quantity} voucher</Text></View>)}</View>{!rewards.length ? <Text style={s.muted}>Chưa có thông tin bộ voucher.</Text> : <><Pressable accessibilityRole="button" accessibilityLabel={`Điều kiện bộ voucher hạng ${rank.name}`} aria-haspopup="dialog" onPress={() => setSelectedRank(rank.rank)} hitSlop={8} style={{ alignSelf: 'flex-start',minHeight: 24,justifyContent: 'center',paddingVertical: 2 }}><Text style={{ color: tone.accent,fontSize: 11,textDecorationLine: 'underline' }}>Điều kiện voucher</Text></Pressable></>}</View>
            <View role="cell" style={[s.cell,{ flex: widths[3] }]}><View style={s.total}><Text style={s.totalValue}>{money(summary.totalValue)}</Text><Text style={s.quantity}>({summary.quantity} voucher)</Text></View></View>
          </View>;
        })}
      </View>;
  return <View style={{ gap: 10,minWidth: 0 }}>
    <View style={s.title}><Gift size={16} color="#D9232C" /><View style={{ flex: 1,gap: 4 }}><Text accessibilityRole="header" aria-level={3} style={s.heading}>Hạng và bộ voucher cuối năm</Text><Text style={s.muted}>Tích lũy lượt giới thiệu hợp lệ trong năm để cạnh tranh hạng và nhận bộ voucher tương ứng.</Text></View><View style={s.gift}><Gift size={22} color="#E8A143" /></View></View>
    {fitWidth ? table : <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxWidth: '100%' }} contentContainerStyle={{ flexGrow: 1 }} accessibilityLabel="Cuộn ngang để xem đủ bảng hạng và bộ voucher cuối năm">{table}</ScrollView>}
    {selected && <ReferralRankVoucherDialog rank={selected} year={program.month} onClose={() => setSelectedRank(null)} />}
    <View style={s.note}><Info size={16} color="#D9232C" /><View style={{ flex: 1,gap: 4 }}><Text style={s.noteText}>Lượt hợp lệ: Người mới đăng ký qua mã/link của bạn, có đơn đầu tiên hợp lệ và hết 7 ngày bảo vệ.</Text><Text style={s.noteText}>Hạng tính trong năm, từ 01/01 đến 31/12. Mỗi Rank chỉ có một người; xét lượt từ cao xuống, mỗi người một hạng cao nhất còn trống và phải đủ ngưỡng. Hạng chưa ai đủ điều kiện để trống.</Text><Text style={s.noteText}>Không cần đăng ký nhận quà. Bộ voucher được trao sau khi tổng kết cuối năm; mỗi người chỉ nhận bộ của hạng được xếp. Voucher không đổi ra tiền hoặc cộng vào ví Affiliate.</Text></View></View>
  </View>;
}
const s = StyleSheet.create({
  title: { flexDirection: 'row',alignItems: 'center',gap: 6 },
  heading: { color: colors.text,fontSize: 14,fontWeight: '600',lineHeight: 19 },
  gift: { backgroundColor: '#FFF0F0',borderRadius: 22,width: 32,height: 32,alignItems: 'center',justifyContent: 'center' },
  muted: { color: colors.muted,fontSize: 11,lineHeight: 15 },
  table: { minWidth: 840,width: '100%',gap: 3 },
  row: { flexDirection: 'row',borderRadius: 8,overflow: 'hidden' },
  header: { backgroundColor: '#D9232C',borderBottomLeftRadius: 0,borderBottomRightRadius: 0 },
  cell: { minWidth: 0,paddingHorizontal: 6,paddingVertical: 5,justifyContent: 'center',borderRightWidth: 1,borderRightColor: '#E6E3E766' },
  headerText: { color: '#FFFFFF',fontSize: 11,fontWeight: '700',lineHeight: 16 },
  rank: { color: colors.text,fontWeight: '700',fontSize: 12,flex: 1 },
  threshold: { color: colors.text,fontWeight: '700',fontSize: 12 },
  bundle: { flexDirection: 'row',flexWrap: 'wrap',gap: 5 },
  voucher: { paddingHorizontal: 5,paddingVertical: 3,borderWidth: 1,borderRadius: 6,gap: 2,backgroundColor: '#FFFFFF77',minWidth: 78,alignItems: 'center' },
  quantity: { color: colors.text,fontSize: 11,lineHeight: 15,textAlign: 'center' },
  total: { backgroundColor: '#FFE8EB',borderRadius: 8,paddingVertical: 5,paddingHorizontal: 4,gap: 2 },
  totalValue: { color: '#D71920',fontSize: 12,fontWeight: '700',textAlign: 'center' },
  note: { flexDirection: 'row',gap: 7,padding: 8,borderRadius: 8,backgroundColor: '#FFF2F3',alignItems: 'flex-start' },
  noteText: { color: colors.text,fontSize: 11,lineHeight: 15 },
});
