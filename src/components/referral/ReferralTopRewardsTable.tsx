import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CircleCheck, Crown, Gift, Info, Ticket, Users } from 'lucide-react-native';
import { colors } from '../../theme';
import type { ReferralProgram } from './program';

const columns = [1.2, 1.15, 1.5, 2.3];
const money = (amount: number) => `${amount.toLocaleString('vi-VN')}đ`;
export function ReferralTopRewardsTable({ program }: { program: ReferralProgram }) {
  return <View style={{ gap: 10, minWidth: 0 }}>
    <View style={s.title}><Gift size={19} color="#D9232C" /><Text accessibilityRole="header" aria-level={3} style={s.heading}>Voucher theo vị trí / nhóm Top tháng {program.month}</Text></View>
    {!program.topRewards.length ? <Text style={s.muted}>Chưa có thông tin phần thưởng Top.</Text> : <ScrollView horizontal style={{ maxWidth: '100%' }} contentContainerStyle={{ flexGrow: 1 }} accessibilityLabel="Cuộn ngang để xem đủ bảng voucher Top tháng">
      <View role="table" accessibilityLabel="Voucher thưởng Top 50 hàng tháng" style={s.table}>
        <View role="row" style={[s.row,s.header]}>{['Nhóm hạng','Số lượng voucher','Mệnh giá / voucher','Điều kiện nhận thưởng'].map((label,index) => <View role="columnheader" key={label} style={[s.cell,{ flex: columns[index] }]}><Text style={s.headerText}>{label}</Text></View>)}</View>
        {[...program.topRewards].sort((a,b) => a.fromPosition-b.fromPosition).map((top,index) => {
          const label = top.fromPosition === top.toPosition ? `Top ${top.fromPosition}` : `Top ${top.fromPosition}–${top.toPosition}`;
          const medal = top.fromPosition === top.toPosition && top.fromPosition <= 3;
          const accent = top.fromPosition === 1 ? '#EBA500' : top.fromPosition === 2 ? '#8C9CA6' : '#B57949';
          const reward = top.reward;
          return <View role="row" key={top.id} style={[s.row,{ backgroundColor: index % 2 === 0 ? '#FFF3F4' : '#FFFFFF' }]}>
            <View role="cell" style={[s.cell,{ flex: columns[0],gap: 3 }]}><View style={s.title}>{medal ? <Crown size={18} color={accent} /> : <Users size={18} color="#D9232C" />}<Text style={s.group}>{label}</Text></View>{top.name !== label && <Text style={s.muted}>{top.name}</Text>}</View>
            <View role="cell" style={[s.cell,{ flex: columns[1] }]}><Text style={s.text}>{reward.quantity} voucher{top.fromPosition === top.toPosition ? '' : '/người'}</Text></View>
            <View role="cell" style={[s.cell,{ flex: columns[2],gap: 3 }]}><View style={s.value}><Ticket size={16} color="#D9232C" /><Text style={s.amount}>{reward.discountType === 'PERCENT' ? 'Tối đa ' : ''}{money(reward.value)}</Text></View><Text style={s.muted}>Đơn từ {money(reward.minOrderAmount ?? 0)} · {reward.validDays ?? 30} ngày</Text></View>
            <View role="cell" style={[s.cell,{ flex: columns[3],gap: 4 }]}><View style={s.condition}><CircleCheck size={13} color="#D9232C" /><Text style={s.conditionText}>Lượt giới thiệu hợp lệ</Text></View><View style={s.condition}><CircleCheck size={13} color="#D9232C" /><Text style={s.conditionText}>{label} cuối tháng</Text></View></View>
          </View>;
        })}
      </View>
    </ScrollView>}
    <View style={s.note}><Info size={16} color="#D9232C" /><Text style={[s.muted,{ flex: 1 }]}>Top50 xét lại mỗi tháng từ lượt giới thiệu hợp lệ, mỗi người một voucher theo vị trí cuối tháng, không thêm ngưỡng lượt nhận quà. Hạn dùng tính từ khi cấp. Hạng năm xét riêng. Voucher không đổi thành tiền hoặc cộng vào ví Affiliate.</Text></View>
  </View>;
}
const s = StyleSheet.create({
  title: { flexDirection: 'row',alignItems: 'center',gap: 7 },
  heading: { flex: 1,fontSize: 15,fontWeight: '700',color: colors.text,lineHeight: 21 },
  table: { minWidth: 680,flex: 1,borderWidth: 1,borderColor: '#F0DFE2',borderRadius: 8,overflow: 'hidden' },
  row: { flexDirection: 'row',borderBottomWidth: 1,borderBottomColor: '#F0E6E8' },
  header: { backgroundColor: '#D9232C' },
  cell: { paddingHorizontal: 10,paddingVertical: 8,justifyContent: 'center',borderRightWidth: 1,borderRightColor: '#F0E6E8' },
  headerText: { color: '#FFFFFF',fontWeight: '700',fontSize: 12,lineHeight: 17 },
  group: { color: colors.text,fontWeight: '700',fontSize: 12 },
  text: { color: colors.text,fontSize: 12,lineHeight: 17 },
  value: { flexDirection: 'row',alignItems: 'center',alignSelf: 'flex-start',gap: 5,backgroundColor: '#FFE4E7',borderRadius: 6,paddingVertical: 4,paddingHorizontal: 7 },
  amount: { color: '#D71920',fontWeight: '700',fontSize: 14 },
  muted: { color: colors.muted,fontSize: 11,lineHeight: 16 },
  condition: { flexDirection: 'row',gap: 5,alignItems: 'flex-start' },
  conditionText: { flex: 1,color: colors.text,fontSize: 11,lineHeight: 16 },
  note: { flexDirection: 'row',gap: 8,backgroundColor: '#FFF3F4',borderRadius: 8,padding: 10,alignItems: 'flex-start' },
});
