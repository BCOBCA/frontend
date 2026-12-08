# Customer policy directory

- Replace `/info/policy`'s two-button index with the supplied list structure using the app's shared light theme: title “Điều khoản và chính sách”, back control, 13 icon rows/chevrons, dividers and footer “Điều khoản và chính sách sử dụng dịch vụ”.
- Match reference categories/order. Keep existing Affiliate/referral routes intact; referral row opens `/info/referral`. Other rows open user-supplied document content under stable slugs; see `customer-policy-content.md`. No legal terms are invented from a UI image.
- Scope: typed directory model, dedicated screen, existing dynamic information route and focused route/list tests. Existing Expo 58 / React Native / lucide / safe-area; no dependencies or shared theme change.
- Plan: directory/route tests, index implementation and route wiring, types/lint/tests and browser desktop/mobile checks.
- Commands: `npm run typecheck`; `npm run lint`; `node node_modules/vitest/vitest.mjs run --pool=threads --maxWorkers=2`.
- Verify all 13 labels/order, navigation/back fallback, existing information/program pages, keyboard names, dark contrast, narrow-screen wrapping/no horizontal overflow. No deployment or commit.
