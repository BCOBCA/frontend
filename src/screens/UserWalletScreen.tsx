import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { LoginNotice, Page } from '../components/common/ui';
import { AffiliateTransferDialog } from '../components/affiliate/AffiliateTransferDialog';
import { UserWalletOverviewView } from '../components/wallet/UserWalletOverviewView';
import { userWalletHistoryPath, type UserWalletActivity } from '../components/wallet/user-wallet-history';
import { useAuth } from '../stores/auth';
import { request } from '../services/api';
import type { UserWallet, Page as ResultPage } from '../types/api';

export default function UserWalletScreen() {
  const user = useAuth(state => state.user);
  return <Page title="Ví người dùng" back footerTab="member">{user ? <UserWalletController key={user.id} userId={user.id} /> : <LoginNotice />}</Page>;
}
export function UserWalletController({ userId }: { userId: string }) {
  const [hidden, setHidden] = useState(false), [transfer, setTransfer] = useState(false), [pendingInfo, setPendingInfo] = useState(false);
  const wallet = useQuery({ queryKey: ['user-wallet', userId], queryFn: () => request<UserWallet>('GET', '/wallet') });
  const history = useQuery({ queryKey: ['user-wallet-history', userId, 'preview'], queryFn: () => request<ResultPage<UserWalletActivity>>('GET', userWalletHistoryPath(1, 5)) });
  return <>
    <UserWalletOverviewView wallet={wallet.error ? undefined : wallet.data} items={history.data?.items ?? []} loading={wallet.isLoading} error={wallet.error} historyLoading={history.isLoading} historyError={history.error} hidden={hidden} showPendingInfo={pendingInfo}
      onToggleBalance={() => setHidden(!hidden)} onPendingInfo={() => setPendingInfo(!pendingInfo)} onWithdraw={() => router.push('/withdrawal')} onHistory={() => router.push('/user-wallet-history')} onReceive={() => setTransfer(true)} onRetry={() => void wallet.refetch()} onHistoryRetry={() => void history.refetch()} />
    <AffiliateTransferDialog userId={userId} visible={transfer} onClose={() => setTransfer(false)} />
  </>;
}
