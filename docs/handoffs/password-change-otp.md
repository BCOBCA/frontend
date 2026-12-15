# Buyer password change and OTP

Control sizing follow-up: password-change fields use the optional compact RecoveryField variant (38px row, 13px input text); actions reduced from 46 to 40px with 13px labels. Other recovery fields retain their default size. Nine focused card tests, TypeScript and scoped ESLint pass.

Compact layout follow-up: desktop card maximum width reduced from 760 to 660px; illustration panel reduced to 30%, mobile illustration to 104px high. Reduced panel padding, heading size, form gaps and policy spacing. Browser confirms a 660×586px desktop card and no horizontal overflow at actual CSS widths 320/768/1440; console and scoped ESLint are clean. Styling only; OTP behavior unchanged.

Implemented /change-password as the supplied split-card design with the established red lock image, three password fields/show-hide controls, policy checklist, strength indicator, Cancel/Save and a separate OTP dialog. Keep the backend's actual 12–128 character upper/lower/digit policy.

Save posts {currentPassword,newPassword,confirmPassword} to /auth/change-password. Only accepted email delivery opens the dialog; it does not complete the change. Confirm posts the frozen credentials and {challengeId,code} to /auth/change-password/confirm. Invalid old password/email failure stays in the form; invalid code stays in the dialog. Success clears credentials, logs out locally and returns to /login with a success toast. Closing clears pending values. Forgot/reset routes retain their previous behavior.

Files: PasswordChangeForm.tsx, PasswordChangeOtp.tsx, password-change-styles.ts, features/password-change.ts and PasswordScreen.tsx. No new dependency or seller edits. The paired backend implementation/limits are documented in sibling backend/docs/handoffs/password-change-otp.md; deploy both sides together because the previous direct-change endpoint now requests OTP.

Validation: all 795 FE tests, TypeScript and scoped ESLint pass; backend 34 focused auth/recovery/change tests pass on isolated PostgreSQL. Synthetic browser flow verifies old-password rejection without email, OTP request without mutation, wrong code refusal, successful completion, focus and clean console. No horizontal overflow at actual CSS widths 320/768/1024/1440. No actual email/account changes or deployment; native devices and production email delivery remain acceptance checks. No commit created automatically.
