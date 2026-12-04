import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { AffiliatePolicyLayout } from '../components/affiliate/AffiliatePolicyLayout';
import { productAffiliatePolicy } from '../components/affiliate/product-affiliate-policy';
import { Status } from '../components/common/ui';
import { ReferralRewards } from '../components/referral/ReferralRewards';
import { referralPolicy } from '../components/referral/referral-policy-content';
import { currentReferralMonth, referralDateTime, referralPeriodQuery, type ReferralProgram } from '../components/referral/program';
import { colors, money } from '../theme';
import { request } from '../services/api';
import type { AffiliatePolicy } from '../types/api';
export default function ProgramPolicyScreen({ referral = false }: { referral?: boolean }) {
  const month = currentReferralMonth(); const year = month.slice(0, 4);
  const monthly = useQuery({ queryKey: ['referral-program', 'MONTHLY_TOP', month], queryFn: () => request<ReferralProgram>('GET', `/referrals/program?${referralPeriodQuery(month, 'MONTHLY_TOP')}`), enabled: referral });
  const annual = useQuery({ queryKey: ['referral-program', 'ANNUAL_RANK', year], queryFn: () => request<ReferralProgram>('GET', `/referrals/program?${referralPeriodQuery(year, 'ANNUAL_RANK')}`), enabled: referral });
  const policy = useQuery({ queryKey: ['affiliate-policy', 'v2'], queryFn: () => request<AffiliatePolicy>('GET', '/affiliate/policy?program=v2'), enabled: !referral });
  if (!referral) return <AffiliatePolicyLayout sections={productAffiliatePolicy} policy={policy} />;
  return <AffiliatePolicyLayout variant="referral" sections={referralPolicy} policy={policy} sectionExtras={index => <>
    {index === 1 && <><Status loading={annual.isLoading} error={annual.error} retry={() => void annual.refetch()} /><Text style={{ color: colors.muted, lineHeight: 22 }}>Tự động xét mọi tài khoản có lượt hợp lệ; không cần đăng ký. Mỗi Rank chỉ một người, mỗi người một hạng, xét từ cao xuống và phải đạt ngưỡng tối thiểu. Hạng không có ai đủ điều kiện để trống. {annual.data?.publishedAt ? `Cấu hình năm ${year} đã công bố.` : `Cấu hình năm ${year} đang ở trạng thái xem trước, chưa công bố.`}</Text></>}
    {index === 3 && <Text style={{ color: colors.primary, lineHeight: 22 }}>Giá trị đơn tối thiểu để xét hạng năm: {annual.data?.publishedAt ? money(annual.data.minOrderAmount) : 'Chưa công bố'}. Điều kiện tham gia Top tháng: {monthly.data?.publishedAt ? money(monthly.data.minOrderAmount) : 'Chưa công bố'}.</Text>}
    {index === 4 && annual.data?.publishedAt && <Text style={{ color: colors.muted, lineHeight: 22 }}>Kỳ năm {year}: từ {referralDateTime(annual.data.startsAt)} đến trước {referralDateTime(annual.data.endsAt)} (giờ Việt Nam).</Text>}
    {index === 5 && <><Status loading={monthly.isLoading} error={monthly.error} retry={() => void monthly.refetch()} /><Text style={{ color: colors.muted }}>Top50 tháng {month} · {monthly.data?.publishedAt ? 'Đã công bố' : 'Chưa công bố quà Top tháng'}</Text>{monthly.data && <ReferralRewards program={monthly.data} />}</>}
    {index === 6 && <><Status loading={annual.isLoading} error={annual.error} retry={() => void annual.refetch()} />{annual.data && <ReferralRewards program={annual.data} />}</>}
    {index === 11 && <View style={{ paddingVertical: 8 }}><Text accessibilityRole="link" onPress={() => router.push('/feedback')} style={{ color: colors.primary, fontWeight: '700', lineHeight: 22 }}>Phản hồi và hỗ trợ →</Text></View>}
  </>} />;
}
