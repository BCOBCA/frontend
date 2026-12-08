import { Text, View, StyleSheet } from 'react-native';
import { ArrowDown, ArrowUp, Check, CircleAlert, Clock3, Coins, ShoppingCart } from 'lucide-react-native';
import { userWalletActivity, type UserWalletActivity } from './user-wallet-history';
import { colors, dateTime } from '../../theme';

export function UserWalletActivityList({ items, showDirection = false }: { items: UserWalletActivity[]; showDirection?: boolean }) {
  return <View>{items.map((item, index) => {
    const row = userWalletActivity(item);
    const Icon = row.icon === 'payment' ? ShoppingCart : row.icon === 'affiliate' ? Coins : row.incoming ? ArrowDown : ArrowUp;
    const iconColor = row.cancelled ? '#8B8E9B' : row.icon === 'payment' ? '#2384F5' : row.icon === 'affiliate' ? '#F09216' : row.incoming ? '#159A36' : '#ED2636';
    const iconBackground = row.cancelled ? '#F0F1F5' : row.icon === 'payment' ? '#E9F2FF' : row.icon === 'affiliate' ? '#FFF3DF' : row.incoming ? '#EAF7E5' : '#FFF0F0';
    const statusColor = row.tone === 'pending' ? '#9C7015' : row.tone === 'success' ? '#15812D' : '#717684';
    const StatusIcon = row.tone === 'pending' ? Clock3 : row.tone === 'success' ? Check : CircleAlert;
    return <View key={`${item.type}/${item.id}`} style={[s.row, index > 0 && { borderTopWidth: 1, borderTopColor: '#F0F1F6' }]}>
      <View style={[s.icon, { backgroundColor: iconBackground }]}><Icon size={22} color={iconColor} strokeWidth={1.8} /></View>
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Text numberOfLines={2} style={s.title}>{row.title}</Text>
        <Text style={s.date}>{showDirection ? `${row.incoming ? 'Tiền vào' : 'Tiền ra'} · ` : ''}{dateTime(item.createdAt)}</Text>
        {!!row.bank && <Text style={s.detail}>{row.bank}</Text>}
        {!!row.detail && <Text style={s.detail}>{row.detail}</Text>}
      </View>
      <View style={s.money}>
        <Text selectable style={{ fontSize: 13, lineHeight: 19, fontWeight: '700', color: row.cancelled ? '#8B8E9B' : row.incoming ? '#139C2E' : '#ED192E', textDecorationLine: row.cancelled ? 'line-through' : 'none' }}>{row.amount}</Text>
        <View style={[s.badge, { backgroundColor: row.tone === 'pending' ? '#FFF7E4' : row.tone === 'success' ? '#EAF8E8' : '#F0F1F5' }]}><StatusIcon size={10} color={statusColor} /><Text style={{ fontSize: 10, lineHeight: 14, color: statusColor }}>{row.status}</Text></View>
      </View>
    </View>;
  })}</View>;
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14 },
  icon: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  title: { fontSize: 12, lineHeight: 18, fontWeight: '600', color: colors.text },
  date: { fontSize: 10, lineHeight: 15, color: '#71798B' }, detail: { fontSize: 10, lineHeight: 16, color: '#72798A' },
  money: { alignItems: 'flex-end', flexShrink: 0, gap: 5, paddingTop: 1 },
  badge: { alignSelf: 'flex-end', borderRadius: 12, paddingHorizontal: 7, paddingVertical: 3, flexDirection: 'row', alignItems: 'center', gap: 3 },
});
