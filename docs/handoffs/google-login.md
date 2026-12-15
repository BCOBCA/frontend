# Google login

Buyer FE supports web Google Identity Services and native Android/iOS Google sign-in, with backend verification and the existing app session. A first login creates a buyer; matching existing email requires the account password once. Product/chat/referral navigation and registration device evidence are retained.

Setup: set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and, for iOS builds, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` in the local/deployment environment, configure Google Cloud clients and restart/rebuild. Android package/iOS bundle: `com.bcobca.app`. Use the Web client ID for the server audience and this app's iOS client ID for native config. Register Android SHA-1 certificates in Google Cloud. Never put a client secret in the app.

The backend needs its Google audience allowlist and the Google account identity migration. Full setup is in the sibling backend's `docs/handoffs/google-login-fe-seller.md`.

`app.config.js` preserves existing settings and conditionally installs the iOS URL scheme and callback plugins. Re-run native prebuild and rebuild after configuring IDs; native SDK does not run in Expo Go. The custom Swift AppDelegate patch preserves React Native deep links; actual device callbacks remain an acceptance check.

Validation: 773 FE tests pass; typecheck/lint pass; web/Android/iOS bundle exports pass. Browser provider simulation covers linking, wrong password, duplicate callbacks, cancel, keyboard access and 320–1440px. Real Google/native-device tests require client IDs and builds; none were available during implementation.
