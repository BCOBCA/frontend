# Commerce wallet recovery

## Behavior

- User wallet funds available to spend are `max(0, availableBalance - debtBalance)`, calculated in cents.
- Wallet overview, checkout balance/eligibility, withdrawal available balance and maximum withdrawal use the same spendable calculation.
- Overview retains the raw wallet balance and separately identifies the amount reserved for Affiliate recovery. Balance hiding also hides the reserve.
- User wallet withdrawals may use funds above the debt reserve. Affiliate transfers and the default Affiliate withdrawal quote continue to block transfers when Affiliate debt exists.
- `AFFILIATE_RECOVERY_DEBIT` appears as an outgoing Affiliate recovery, distinct from a customer refund. Unified history direction filters include it as money out; backend transaction filters separate `refund` from `recovery`.

## API contract

`GET /wallet` retains its existing response: `availableBalance` is the raw balance after pending withdrawal holds have been removed; `debtBalance` is outstanding Affiliate recovery debt. The frontend derives spendable funds without changing the response or subtracting pending withdrawals twice. Backend checkout, withdrawal reservation and payout independently enforce debt coverage.

No schema changes or new dependencies.

## Verification

Run from `frontend`:

```powershell
node node_modules/vitest/vitest.mjs run tests/withdrawal.test.ts tests/user-wallet.test.ts tests/withdrawal-view.test.tsx tests/user-wallet-view.test.tsx tests/user-wallet-history.test.ts tests/withdrawal-route.test.tsx tests/checkout-route.test.tsx --pool=threads --maxWorkers=1 --no-file-parallelism --reporter=dot
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js .
```

All 44 scoped tests, full TypeScript checking and full ESLint passed. After the final withdrawal view import and route assertion, TypeScript and scoped ESLint passed again; the four withdrawal route tests also passed.

The default Vitest forks pool encountered sandbox `spawn EPERM`; the successful command uses one threads worker. Existing React DOM warnings about React Native accessibility props come from test mocks. No authenticated browser, native-device or live payment-provider verification was performed.
