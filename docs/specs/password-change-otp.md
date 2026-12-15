# Buyer password change and OTP dialog

Contract and ordered backend/frontend plan: sibling backend/docs/specs/password-change-otp.md.

Authenticated /change-password displays the supplied split-card layout with current/new/confirmation password inputs, show/hide toggles, actual 12-character policy checklist, strength meter, Cancel and Save. Save requests /auth/change-password; never reports success or logs out at this stage. Only accepted email delivery opens the OTP dialog. Confirm posts /auth/change-password/confirm with the frozen request credentials and code; failures stay in the dialog, success clears secrets and returns to login. Closing/editing/unmount clears the pending credentials/challenge; resend uses the same frozen values and observes the server cooldown. Session/account changes unmount the flow.

No client storage for credentials, new dependencies or changes to seller/forgot-password/reset-password. Use React Native Modal focus containment and focused code input, labelled controls, responsive 320/768/1024/1440 layouts. Implement and verify the state machine before presentation; use Vitest flow/component tests, TypeScript, scoped ESLint, and a browser with synthetic API/mail. No real mail, deployment or automatic commit.
