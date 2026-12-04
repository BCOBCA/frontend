# Referral dashboard reference redesign

- Route: `/leaderboard`; existing Expo/React Native navigation and referral APIs retained.
- `ReferralScreen`: reference layout, monthly/annual tabs, period selection, independent second countdown, achievement/monthly position, invitation, reward history, compact reward summaries and policy notice.
- `ReferralHero`: native SVG gift, voucher tag, stars and red waves; desktop benefits become compact columns on phones. No new dependencies or bitmap assets.
- `ReferralMonthlyLeaderboard`: silver/gold/bronze podium, laurels, real avatars with fallback, three-column table and current-user highlight. Existing page-based API and Top50 guard preserved.
- `ReferralRewardSummary`: configured monthly prize quantities and annual thresholds/counts; annual quantity opens existing voucher conditions. Monthly full conditions remain in a dialog. Existing detailed reward components preserved for annual tab and other screens.
- `ShareLinkActions`: opt-in referral presentation; other callers unchanged. Copy/share use real invitation API data.
- Verification: 24 referral tests (6 files), TypeScript, uncached ESLint for all five changed implementation files, web export and diff whitespace check passed. Chrome verified desktop, 375px and 320px without page overflow; monthly/annual tab, month picker, gold voucher dialog and copy feedback worked. No console warnings/errors in fixture preview.
- Live API was unreachable during QA, so browser checks used an isolated localhost fixture under `.local/referral-reference-preview`; production source contains no preview members, session, counts or invitation codes. Browser QA is not a live API end-to-end test. No deployment or commit.
- Existing unrelated edits in affiliate policy, detailed reward tables and reward tests were preserved.

## Compact layout follow-up

- Reduced hero heading to 28px desktop/23px mobile, benefit badges to 34px and artwork to 280×154px.
- Reduced panel padding/gaps, tab height, achievement numbers, podium avatars/platforms, table text and referral share controls. Data and actions remain unchanged.
- Checked desktop and 375px fixture preview: no page overflow or console warnings/errors. TypeScript and focused ESLint passed. Styling-only changes; no additional tests needed.
