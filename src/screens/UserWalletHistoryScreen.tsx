import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LoginNotice, Page } from '../components/common/ui';
import { UserWalletHistoryView } from '../components/wallet/UserWalletHistoryView';
import { userWalletHistoryPath, type UserWalletActivity, type UserWalletDirection } from '../components/wallet/user-wallet-history';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import type { Page as ResultPage } from '../types/api';

export default function UserWalletHistoryScreen() {
  const user = useAuth(state => state.user);
  return <Page title="Lịch sử ví" back footerTab="member">{user ? <UserWalletHistoryController key={user.id} userId={user.id} /> : <LoginNotice />}</Page>;
}
export function UserWalletHistoryController({ userId }: { userId: string }) {
  const [direction, setDirection] = useState<UserWalletDirection>('all'), [draft, setDraft] = useState(''), [search, setSearch] = useState(''), [page, setPage] = useState(1);
  useEffect(() => { const value = draft.trim().slice(0, 200); if (value === search) return; const timer = setTimeout(() => { setSearch(value); setPage(1); }, 300); return () => clearTimeout(timer); }, [draft, search]);
  const history = useQuery({ queryKey: ['user-wallet-history', userId, direction, search, page], queryFn: () => request<ResultPage<UserWalletActivity>>('GET', userWalletHistoryPath(page, 20, direction, search)) });
  return <UserWalletHistoryView items={history.data?.items ?? []} direction={direction} search={draft} page={page} totalPages={history.data?.totalPages ?? 0} loading={history.isLoading} error={history.error}
    onDirection={value => { setDirection(value); setPage(1); }} onSearch={setDraft} onSubmitSearch={() => { setSearch(draft.trim().slice(0, 200)); setPage(1); }} onPage={setPage} onRetry={() => void history.refetch()} />;
}
