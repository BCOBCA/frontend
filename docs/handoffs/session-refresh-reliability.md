# Session refresh reliability

- src/services/api.ts computes refreshAt with at most a 60-second lead or half the remaining lifetime for short-lived tokens. Request interceptor tolerates temporary refresh failure only while the current token remains valid; account-generation checks and refresh backoff remain.
- Added short-lifetime and valid-token/transient-error regressions to tests/api.test.ts; updated proactive timing cases. Full FE suite: 841 passed; typecheck, scoped lint and web export passed.
- Companion backend change scopes HttpOnly refresh cookies to browser Origin to prevent buyer/seller/Admin collisions. Deploy BE plus this FE and Admin; users sign in once after deployment. See backend/docs/handoffs/browser-session-refresh.md for scope, tests and integration DB limitation.
- No commit/deployment. Pending Affiliate popup/store-grid work preserved.
