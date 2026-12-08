import type { QueryClient } from '@tanstack/react-query';

// Notifications can change visible program terms, standings and voucher ownership.
export function refreshNotificationQueries(client: Pick<QueryClient, 'invalidateQueries'>) {
  return Promise.all([
    ['notifications'], ['orders'], ['order'], ['membership'], ['reviews'], ['my-review'],
    ['referral-program'], ['referral-leaderboard'], ['referral-me'], ['referral-reward-history'], ['vouchers', 'mine'],
    ['user-wallet'], ['user-wallet-history'], ['user-withdrawals'],
  ].map(queryKey => client.invalidateQueries({ queryKey })));
}
