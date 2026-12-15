# Password recovery by email code

`/forgot-password` now shows email -> verification code -> new password + confirmation. On successful completion it clears input secrets and replaces the route with `/login`. Missing email, wrong/expired code, weak password, mismatched confirmation and API errors retain the relevant step. The in-memory flow prevents duplicate submission, rejects malformed responses and drops results after unmount/restart. Reset grants never enter URLs or storage. Existing `/reset-password?token=...` and change-password behavior remain available.

Files: `src/features/password-recovery.ts`, `src/components/auth/PasswordRecoveryForm.tsx`, `src/screens/PasswordScreen.tsx`, public API auth-path allowlist and recovery tests. Seller has its own matching flow because these are separate repositories.

Validation: all 779 tests, TypeScript and ESLint pass. Isolated browser with synthetic API completes all steps and returns to login; mobile and desktop form inspection has no horizontal overflow or console errors/warnings.

Real email defaults to backend `Email__Provider=Resend`, a sending API key, verified sending domain and migration `20261215021425_AddPasswordRecoveryAttempts`. Full setup is in sibling `backend/docs/handoffs/password-recovery-code.md`. No actual email/native-device delivery test or deployment performed.

## Mail error diagnostics
The form now passes the existing API error formatter into the recovery flow, so backend mail/configuration errors display their Vietnamese message instead of Axios's generic HTTP status. A regression test reproduces the old 503 display; 43 focused API/recovery/card tests and frontend typecheck/changed-file lint pass.

The app calls the deployed Render API, so changing local backend settings alone does not update production delivery. The intended sender mailbox `mxh@baochi.online` is pending creation. No mail was sent, DNS changed or Render environment modified by the agent.
