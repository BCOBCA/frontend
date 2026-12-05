# Registration evidence

- `src/services/api.ts` merges `registrationDeviceEvidence()` into the registration body after the existing form input. `registrationRequest` and sign-in behavior remain unchanged.
- `src/services/registration-device.ts` generates an app identifier (`reg_…`). Native clients persist it in existing Expo SecureStore; web uses localStorage. Concurrent attempts share one read/create operation. Blocked storage falls back to an identifier held in memory for the current app process/page.
- Fields: `registrationDeviceId`, `registrationPlatform` (`Platform.OS`), `registrationOs` (native OS version when available). No hardware identifiers, user-agent fingerprinting or client-derived IP; backend records request IP and treats device evidence as a review signal.
- Verification: 49 focused Vitest tests across registration device storage, API/auth behavior and registration form; TypeScript and targeted ESLint passed. Use `npx vitest run tests/registration-device.test.ts tests/api.test.ts tests/auth-form.test.ts --pool threads` in environments blocking fork workers.
- SDK 58 reference: https://docs.expo.dev/versions/v58.0.0/sdk/securestore/
