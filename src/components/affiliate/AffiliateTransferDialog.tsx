import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { withdrawalResultUnknown } from './withdrawal';
import { AffiliateTransferDialogView } from './AffiliateTransferDialogView';
import { request } from '../../services/api';
import { canTransferAffiliate, createAffiliateTransferAttempt, type AffiliateTransferAttempt } from '../../services/user-wallet';
import type { Affiliate } from '../../types/api';

export function AffiliateTransferDialog({ visible, userId, onClose }: { visible: boolean; userId: string; onClose: () => void }) {
  const client = useQueryClient();
  const [text, setText] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const [successAmount, setSuccessAmount] = useState(0);
  const attempt = useRef<AffiliateTransferAttempt | null>(null);
  const lock = useRef(false);
  const wallet = useQuery({ queryKey: ['affiliate', userId], queryFn: () => request<Affiliate>('GET', '/affiliate'), enabled: visible });
  const amount = Number(text);
  const valid = !!wallet.data && !wallet.error && canTransferAffiliate(text, wallet.data.availableBalance, wallet.data.debtBalance);
  const transfer = useMutation({ mutationFn: (value: AffiliateTransferAttempt) => request('POST', '/wallet/affiliate-transfers', { amount: value.amount }, { 'Idempotency-Key': value.key }), retry: false,
    onSuccess: (_result, value) => { setSuccessAmount(value.amount); setUncertain(false); for (const name of ['affiliate', 'user-wallet', 'wallet-transactions', 'user-wallet-transactions', 'user-wallet-history']) void client.invalidateQueries({ queryKey: [name] }); },
    onError: error => { const unknown = withdrawalResultUnknown(error); setUncertain(unknown); if (!unknown) { attempt.current = null; void wallet.refetch(); } },
    onSettled: () => { lock.current = false; },
  });
  const submit = () => {
    if (lock.current || transfer.isSuccess || (!uncertain && !valid)) return;
    if (!uncertain) attempt.current = createAffiliateTransferAttempt(amount);
    if (!attempt.current) return;
    lock.current = true; transfer.mutate(attempt.current);
  };
  const close = () => {
    if (lock.current || transfer.isPending) return;
    // Keep uncertain attempts mounted and immutable when the popup is reopened.
    if (!uncertain) { setText(''); setSuccessAmount(0); attempt.current = null; transfer.reset(); }
    onClose();
  };
  const change = (value: string) => { if (!uncertain && !lock.current) { setText(value); transfer.reset(); } };
  const validationError = text && wallet.data && !wallet.error && !valid && !wallet.data.debtBalance
    ? amount > wallet.data.availableBalance ? 'Số tiền vượt quá số dư khả dụng.' : 'Nhập số tiền lớn hơn 0, tối đa 2 chữ số thập phân.' : undefined;
  return <AffiliateTransferDialogView visible={visible} available={wallet.error ? undefined : wallet.data?.availableBalance} debt={wallet.data?.debtBalance ?? 0} text={text} amount={amount} valid={valid} loading={visible && wallet.isLoading} busy={transfer.isPending} uncertain={uncertain} success={transfer.isSuccess} successAmount={successAmount} error={wallet.error || transfer.error} validationError={uncertain ? undefined : validationError}
    onText={change} onAll={() => { if (wallet.data && !wallet.error && !wallet.data.debtBalance) change(String(wallet.data.availableBalance)); }} onSubmit={submit} onClose={close} onWallet={() => { close(); router.push('/user-wallet'); }} onRetry={() => void wallet.refetch()} />;
}
