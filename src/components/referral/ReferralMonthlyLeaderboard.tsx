import { Text, View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Crown, UserRound } from 'lucide-react-native';
import Svg, { Path, G } from 'react-native-svg';
import type { ReferralEntry } from './program';

function Avatar({ entry, size = 24 }: { entry: ReferralEntry; size?: number }) {
  return entry.avatarUrl ? <Image source={{ uri: entry.avatarUrl }} accessibilityLabel={`Ảnh ${entry.displayName}`} style={{ width: size, height: size, borderRadius: size / 2 }} /> : <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#E8ECF2', alignItems: 'center', justifyContent: 'center' }}><UserRound size={size / 2} color="#8A94A6" /></View>;
}
const medalColors = ['#FFBC12', '#85ADD9', '#EF8B3E'];
function Laurel() {
  return <Svg width="100%" height="100%" viewBox="0 0 620 220" aria-hidden>
    {[false, true].map(mirror => <G key={String(mirror)} transform={mirror ? 'translate(620 0) scale(-1 1)' : ''}>
      <Path d="M48 201Q9 151 35 74" fill="none" stroke="#F4D681" strokeWidth="2" />
      {[0,1,2,3,4,5].map(index => <G key={index} transform={`translate(${30 - Math.sin(index / 5 * Math.PI) * 10} ${84 + index * 18}) rotate(${index * -8})`}><Path d="M0 0Q-19-7-13-23Q1-17 0 0ZM0 0Q18-3 22-19Q4-18 0 0Z" fill="#FBE7AA" /></G>)}
    </G>)}
  </Svg>;
}
export function ReferralMonthlyLeaderboard({ entries, userId, page, loading }: { entries: ReferralEntry[]; userId?: string; page: number; loading?: boolean; finalized?: boolean }) {
  return <View style={{ gap: 8 }}>
    {page === 1 && entries.length > 0 && <View style={s.podium}><View pointerEvents="none" style={StyleSheet.absoluteFill}><Laurel /></View>{[2, 1, 3].map(position => {
      const entry = entries.find(row => row.position === position); const accent = medalColors[position - 1];
      return <View key={position} style={{ flex: 1, minWidth: 0, alignItems: 'center', paddingTop: position === 1 ? 0 : 24 }}>
        {entry && <><Crown size={position === 1 ? 31 : 26} color={accent} fill={accent} strokeWidth={1} />
          <View style={{ borderRadius: 50, padding: 3, borderWidth: 2, borderColor: accent, zIndex: 1 }}><Avatar entry={entry} size={position === 1 ? 58 : 48} /></View>
          <View style={[s.medal, { backgroundColor: accent }]}><Text style={s.medalNumber}>{position}</Text></View>
          <View style={[s.plinth, { backgroundColor: position === 1 ? '#FFF0BE' : position === 2 ? '#E9EFF6' : '#FDEAE0', paddingTop: position === 1 ? 24 : 20, marginTop: -24 }]}><Text numberOfLines={2} style={s.name}>{entry.displayName}</Text><Text style={s.count}>{entry.successfulReferrals} lượt</Text></View>
        </>}
      </View>;
    })}</View>}
    <View role="table" accessibilityLabel="Top50 giới thiệu theo tháng" style={s.table}>
      <View role="row" style={[s.row, s.tableHeader]}>{['Hạng', 'Thành viên', 'Lượt giới thiệu hợp lệ'].map((label, index) => <Text key={label} role="columnheader" style={[s.headerText, { flex: index === 0 ? .5 : index === 1 ? 1.9 : 1.4, textAlign: index === 1 ? 'left' : 'center' }]}>{label}</Text>)}</View>
      {entries.filter(entry => page !== 1 || entry.position > 3).map(entry => {
        const mine = entry.userId === userId;
        return <View key={entry.userId} role="row" style={[s.row, { backgroundColor: mine ? '#FFE5E8' : '#FFFFFF' }]}>
          <Text role="cell" style={[s.cellText, { flex: .5, textAlign: 'center', color: mine ? '#D60010' : '#101322', fontWeight: mine ? '800' : '500' }]}>{entry.position}</Text>
          <View role="cell" style={{ flex: 1.9, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 }}><Avatar entry={entry} /><Text numberOfLines={2} style={[s.cellText, { flex: 1, color: mine ? '#D60010' : '#101322', fontWeight: mine ? '800' : '500' }]}>{mine ? 'Bạn (tôi)' : entry.displayName}</Text></View>
          <Text role="cell" style={[s.cellText, { flex: 1.4, textAlign: 'center', color: mine ? '#D60010' : '#101322', fontWeight: mine ? '800' : '500' }]}>{entry.successfulReferrals}</Text>
        </View>;
      })}
      {loading && <Text style={{ padding: 16, color: '#666B7B' }}>Đang tải bảng Top50...</Text>}
    </View>
  </View>;
}
const s = StyleSheet.create({
  podium: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 10, paddingTop: 4 },
  medal: { width: 25, height: 27, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: -12, zIndex: 2, borderWidth: 1, borderColor: '#FFFFFF' },
  medalNumber: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  plinth: { width: '100%', minHeight: 74, paddingHorizontal: 5, paddingBottom: 8, borderTopLeftRadius: 14, borderTopRightRadius: 14, alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  name: { color: '#101322', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  count: { color: '#101322', fontSize: 15, fontWeight: '500' },
  table: { borderWidth: 1, borderColor: '#E1E3EC', borderRadius: 10, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 30, borderBottomWidth: 1, borderBottomColor: '#E6E7ED' },
  tableHeader: { backgroundColor: '#F9EAED', minHeight: 30 },
  headerText: { fontSize: 13, color: '#101322', fontWeight: '800', padding: 5 },
  cellText: { fontSize: 13, color: '#101322', paddingVertical: 4 },
});
