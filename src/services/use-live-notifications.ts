import { useEffect } from 'react';
import { queryClient } from '../stores/auth';
import { useToast } from '../stores/toast';
import { request } from './api';
import { startNotificationStream } from './notification-stream';
import { refreshNotificationQueries } from './notification-queries';

export function useLiveNotifications(accountId?: string) {
  useEffect(() => {
    if (!accountId) return;
    const stop = startNotificationStream({
      load: after => request('GET', `/notifications/live${after ? `?after=${encodeURIComponent(after)}` : ''}`),
      onChange: () => { void refreshNotificationQueries(queryClient); },
      onNotification: item => useToast.getState().enqueue(`${item.title}: ${item.body}`),
    });
    return () => { stop(); useToast.setState({ toast: null, queue: [] }); };
  }, [accountId]);
}
