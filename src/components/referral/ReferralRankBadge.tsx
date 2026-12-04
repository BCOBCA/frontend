import { Award, Crown, Diamond, Gem, Medal, Star } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { AffiliateRankIcon } from '../affiliate/AffiliateRankIcon';
import { colors } from '../../theme';

const icons = { medal: Medal, award: Award, star: Star, crown: Crown, gem: Gem, diamond: Diamond } as const;
export function ReferralRankBadge({ icon, color, rank, size = 28 }: { icon?: string; color?: string; rank: number; size?: number }) {
  if (rank <= 0) return <View accessibilityLabel="Chưa đạt hạng" style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ECECF1' }}><Text style={{ color: colors.muted, fontSize: size / 2 }}>—</Text></View>;
  const key = icon?.trim().toLowerCase();
  const Icon = key && Object.hasOwn(icons, key) ? icons[key as keyof typeof icons] : undefined;
  return Icon ? <Icon size={size} color={color || colors.primary} aria-hidden /> : <AffiliateRankIcon level={Math.max(0, rank - 1)} size={size} />;
}
