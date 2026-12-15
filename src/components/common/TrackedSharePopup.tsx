import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { sharingTarget, loadTrackedShare } from '../../features/tracked-share';
import { request, errorMessage } from '../../services/api';
import { useAuth } from '../../stores/auth';
import { SharePopup } from './SharePopup';

export function TrackedSharePopup({ pathname, service, referral, affiliate, onClose }: { pathname: string; service?: string; referral?: string; affiliate?: string; onClose: () => void }) {
  const user = useAuth(state => state.user);
  const target = sharingTarget(pathname, service);
  const productId = target.kind === 'affiliate' ? target.productId : '';
  const link = useQuery({
    queryKey: ['tracked-share', user?.id, target.kind, productId],
    queryFn: () => loadTrackedShare(request, target), enabled: !!user,
    retry: false, staleTime: 60000, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  return <SharePopup key={`${user?.id ?? 'guest'}:${target.kind}:${productId}`} kind={target.kind} url={user && !link.error ? link.data?.url ?? '' : ''}
    loading={!!user && link.isFetching} error={user && link.error ? errorMessage(link.error) : undefined} onRetry={() => void link.refetch()}
    onLogin={!user ? () => {
      onClose();
      const routeProductId = /^\/product\/([0-9a-f-]{36})\/?$/i.exec(pathname)?.[1];
      if (routeProductId) router.push({ pathname: '/login', params: { productId: routeProductId, ...(service === '1' ? { service } : {}), ...(referral ? { ref: referral } : {}), ...(affiliate ? { aff: affiliate } : {}) } });
      else router.push('/login');
    } : undefined} onClose={onClose} />;
}
