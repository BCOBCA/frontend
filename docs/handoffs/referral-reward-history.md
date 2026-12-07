# Referral received reward history

- `/referral-rewards`: monthly Top vouchers. `/referral-rank-rewards`: annual Rank vouchers. ReferralScreen links each history button to its own route.
- Shared ReferralRewardHistoryView matches supplied hero/table reference; narrow screens render cards. Includes expiry/status, shopping action and numbered pagination, 20 individual vouchers/page. User removed the extra gray wrapper background and copy controls; codes remain visible.
- Authenticated `/referrals/reward-vouchers?periodType=MONTHLY_TOP|ANNUAL_RANK&page=N&pageSize=20`. Query key includes user/type/page and retains referral-reward-history prefix for notification invalidation. Deploy with matching backend endpoint.
- Labels use the frozen reward period, independently of issuance date; timestamps use Vietnam timezone. Only received voucher units appear; pending awards remain in existing period-based history API.
- Verified: TypeScript, targeted ESLint, 11 frontend tests; desktop/mobile browser preview at 1206/390/320px, pagination 20+1, annual labels, copy and shopping callback, no console errors after final reload.
- Expo web export passed with both history routes; artifact: workspace `.local/referral-reward-history-web` (untracked).
- Banner revised to reference 2: compact title/buttons, pale pink gradient and generated transparent 3D gift asset `assets/referral-reward-gift.png`. Applies to both history routes; latest TypeScript/ESLint and desktop/mobile preview checks passed without console errors or horizontal overflow.
