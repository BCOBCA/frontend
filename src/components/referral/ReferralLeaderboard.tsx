import { Text, View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { UserRound } from 'lucide-react-native';
import { colors } from '../../theme';
import { ReferralRankBadge } from './ReferralRankBadge';
import type { ReferralEntry } from './program';

export function ReferralLeaderboard({ entries, userId, annual = false }: { entries: ReferralEntry[]; userId?: string; annual?: boolean }) {
  const headers = annual ? ['Vị trí', 'Thành viên', 'Lượt hợp lệ', 'Rank'] : ['Vị trí', 'Thành viên', 'Lượt hợp lệ'];
  const columns = annual ? [0.55, 1.6, 0.9, 1.2] : [0.55, 2, 1];
  return <View role="table" accessibilityLabel={annual ? 'Xếp hạng giới thiệu theo năm' : 'Top50 giới thiệu theo tháng'} style={s.table}>
    <View role="row" style={[s.row, s.header]}>{headers.map((label, index) => <Text key={label} role="columnheader" style={[s.cell, s.headerText, { flex: columns[index], textAlign: index === 1 ? 'left' : 'center' }]}>{label}</Text>)}</View>
    {entries.map(entry => <View key={entry.userId} role="row" style={[s.row, entry.userId === userId && s.mine]}>
      <Text role="cell" style={[s.cell, { flex: columns[0], textAlign: 'center' }]}>{entry.position}</Text>
      <View role="cell" style={[s.member, { flex: columns[1] }]}>
        {entry.avatarUrl ? <Image source={{ uri: entry.avatarUrl }} accessibilityLabel={`Ảnh ${entry.displayName}`} style={s.avatar} /> : <View style={[s.avatar, s.fallback]}><UserRound size={14} color={colors.muted} /></View>}
        <Text numberOfLines={2} style={[s.cell, { flex: 1, paddingHorizontal: 0, fontWeight: entry.userId === userId ? '600' : '400' }]}>{entry.displayName}{entry.userId === userId ? ' (Bạn)' : ''}</Text>
      </View>
      <Text role="cell" style={[s.cell, { flex: columns[2], textAlign: 'center' }]}>{entry.successfulReferrals}</Text>
      {annual && <View role="cell" style={[s.rank, { flex: columns[3] }]}>{entry.rank > 0 && <ReferralRankBadge rank={entry.rank} icon={entry.rankIcon} color={entry.rankColor} size={20} />}<Text style={[s.cell, { flexShrink: 1, paddingHorizontal: 0 }]}>{entry.rank > 0 ? entry.rankName : 'Chưa có hạng'}</Text></View>}
    </View>)}
  </View>;
}
const s = StyleSheet.create({
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 40, borderBottomWidth: 1, borderBottomColor: colors.border },
  header: { backgroundColor: colors.background, minHeight: 34 },
  headerText: { fontWeight: '600', color: colors.muted },
  cell: { color: colors.text, fontSize: 12, lineHeight: 17, paddingHorizontal: 6, paddingVertical: 6 },
  member: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 },
  avatar: { width: 24, height: 24, borderRadius: 12 },
  fallback: { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  rank: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 4 },
  mine: { backgroundColor: '#FFF3F2' },
});
