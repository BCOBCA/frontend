import { useState } from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Button, Empty, LoginNotice, Page, Status } from '../components/common/ui';
import { ReferralRewardMonth } from '../components/referral/ReferralRewardMonth';
import type { ReferralRewardMonthEntry } from '../components/referral/history';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import type { Page as ResultPage } from '../types/api';
import { colors } from '../theme';
export default function ReferralRewardHistoryScreen() {
  const user = useAuth(state => state.user); const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['referral-reward-history', user?.id, page], queryFn: () => request<ResultPage<ReferralRewardMonthEntry>>('GET', `/referrals/reward-history?page=${page}&pageSize=6`), enabled: !!user });
  return <Page title="Lịch sử nhận thưởng giới thiệu" back footerTab="member"><View style={{ padding: 18, gap: 16 }}>{!user ? <LoginNotice /> : <><Text style={{ color: colors.muted, lineHeight: 22 }}>Kết quả Top50 từng tháng và hạng cuối năm được lưu riêng. Phần thưởng theo chính sách tháng cũ vẫn giữ nguyên lịch sử. Trạng thái của từng mã voucher được cập nhật từ lịch sử sử dụng thực tế.</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Button title="Giới thiệu bạn bè" outline onPress={() => router.push('/leaderboard')} /><Button title="Voucher của tôi" outline onPress={() => router.push('/my-offers')} /></View><Status loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />{!query.isLoading && !query.error && !query.data?.items.length && <Empty text="Chưa có kết quả giới thiệu đã chốt. Theo dõi Top tháng và hạng năm tại chương trình Giới thiệu." />}{query.data?.items.map(result => <ReferralRewardMonth key={`${result.periodType ?? 'LEGACY_MONTHLY'}:${result.month}`} result={result} />)}{(query.data?.totalPages ?? 0) > 1 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Button title="Kỳ trước đó" outline disabled={page >= (query.data?.totalPages ?? 0)} onPress={() => setPage(page + 1)} /><Text style={{ color: colors.text }}>{page}/{query.data?.totalPages}</Text><Button title="Kỳ gần đây" outline disabled={page <= 1} onPress={() => setPage(page - 1)} /></View>}</>}</View></Page>;
}
