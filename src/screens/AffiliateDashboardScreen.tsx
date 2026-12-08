import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { LoginNotice, Page, Status } from '../components/common/ui';
import { AffiliateDashboardLinks, AffiliateWalletCard } from '../components/affiliate/AffiliateDashboardView';
import { AffiliateTransferDialog } from '../components/affiliate/AffiliateTransferDialog';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import { money } from '../theme';
import type { Affiliate } from '../types/api';

export default function AffiliateDashboardScreen({ initialTransferOpen = false }: { initialTransferOpen?: boolean } = {}) {
  const [transferOpen, setTransferOpen] = useState(initialTransferOpen);
  const user = useAuth(state => state.user);
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const wallet = useQuery({ queryKey: ['affiliate', user?.id], queryFn: () => request<Affiliate>('GET', '/affiliate'), enabled: !!user });
  return <Page title="Ví Affiliate" back footerTab="member">
    {!user ? <LoginNotice /> : <View key={user.id} style={{ padding: wide ? 20 : 12, gap: 16 }}>
      <Status loading={wallet.isLoading} error={wallet.error} retry={() => void wallet.refetch()} />
      <AffiliateWalletCard wallet={wallet.error ? undefined : wallet.data} wide={wide} onLedger={() => router.push('/wallet-transactions')} onTransfer={() => setTransferOpen(true)} />
      <AffiliateTransferDialog key={user.id} visible={transferOpen} userId={user.id} onClose={() => setTransferOpen(false)} />
      {!!wallet.data?.debtBalance && <Text accessibilityRole="alert" style={{ fontSize: 13, lineHeight: 19, color: '#BE2840' }}>Hoa hồng cần cấn trừ sau hoàn tiền: {money(wallet.data.debtBalance)}</Text>}
      <AffiliateDashboardLinks width={width} onNavigate={route => router.push(route)} />
    </View>}
  </Page>;
}
