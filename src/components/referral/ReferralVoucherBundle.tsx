import { Text, View } from 'react-native';
import { colors, money } from '../../theme';
import { referralBundleSummary, rewardLabel, rewardTerms, type ReferralReward } from './program';
export function ReferralVoucherBundle({ rewards, emptyLabel = 'Chưa có bộ voucher theo kết quả hiện tại.' }: { rewards: readonly ReferralReward[]; emptyLabel?: string }) {
  const summary = referralBundleSummary(rewards);
  if (!rewards.length) return <Text style={{ color: colors.muted, lineHeight: 21 }}>{emptyLabel}</Text>;
  return <View style={{ gap: 10 }}><Text style={{ color: colors.primary, fontWeight: '700', lineHeight: 22 }}>{summary.quantity} voucher · Tổng giá trị bộ quà {money(summary.totalValue)}</Text>{rewards.map((reward, index) => <View key={`${reward.definitionId ?? reward.voucherId ?? reward.name}:${index}`} style={{ gap: 4, padding: 10, borderRadius: 8, backgroundColor: '#FFF8F0' }}><Text style={{ color: colors.text, fontWeight: '600', lineHeight: 21 }}>{rewardLabel(reward)}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 20 }}>{rewardTerms(reward)}</Text></View>)}</View>;
}
