import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { LoginNotice, Page } from '../components/common/ui';
import { ReferralRewardHistoryView } from '../components/referral/ReferralRewardHistoryView';
import { rewardHistoryUrl, type ReceivedReferralVoucher, type RewardHistoryType } from '../components/referral/received-vouchers';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import type { Page as ResultPage } from '../types/api';
export function ReferralRewardHistoryScreen({ periodType = 'MONTHLY_TOP' }: { periodType?: RewardHistoryType }) {
  const user = useAuth(state => state.user); const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['referral-reward-history', user?.id, periodType, page], queryFn: () => request<ResultPage<ReceivedReferralVoucher>>('GET', rewardHistoryUrl(periodType, page)), enabled: !!user });
  return <Page title={`Lịch sử thưởng ${periodType === 'ANNUAL_RANK' ? 'Rank năm' : 'Top tháng'}`} back footerTab="member">
    {!user ? <LoginNotice /> : <ReferralRewardHistoryView periodType={periodType} items={query.data?.items ?? []} page={page} totalItems={query.data?.totalItems ?? 0} totalPages={query.data?.totalPages ?? 0}
      loading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} onPage={setPage} onReferral={() => router.push('/leaderboard')} onWallet={() => router.push('/my-offers')} onUse={() => router.push('/')} />}
  </Page>;
}
export default ReferralRewardHistoryScreen;
