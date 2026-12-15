# Production referral and affiliate sharing

## Behavior
- Floating Share loads the signed-in user's GET /referrals/invitation link on normal/service pages; UUID product pages use POST /affiliate/links with productId and program=v2.
- Guests must sign in; product login preserves productId, service, ref and aff. Queries are scoped to account and product, requested only after opening the popup, without automatic focus/reconnect retries.
- Backend remains authoritative for link generation and eligibility. Validate HTTP(S), public host, expected route, and a single matching ref/aff before enabling QR/share/copy. Errors stay visible with explicit retry; no untracked fallback.
- QR and actions use the same complete URL. Browser Web Share is used when available; unsupported/refused sharing falls back to clipboard. Cancellation produces no false success. Native React Native Share remains supported.
- Existing referral/affiliate panels reuse the sharing transport; referral panels additionally expose copy-link separately from copy-code.

## Deployment
Backend environment must contain App__PublicUrl=https://baochibca.ankt.vn. Rebuild/redeploy frontend with the VPS environment. No backend, schema, dependency, reward, eligibility or attribution rule changes. No commit, push or VPS mutation performed for this feature.

## Verification
- Full FE Vitest: 828 tests across 155 files passed.
- TypeScript, scoped ESLint, git diff --check and Expo web export passed.
- Isolated browser preview with fake API/auth/share/clipboard: referral GET and affiliate POST, exact ref/aff URLs, QR/actions, desktop clipboard fallback, browser-share invocation, guest login without API calls, ineligible-product error/retry without QR or enabled actions. No horizontal overflow at CSS widths 320/768/1440; no console errors/warnings in final check.
- Unit regressions cover cancellation, clipboard refusal, invalid/mismatched response links and guest attribution preservation. Existing receiver registration/product/checkout attribution suites remain green.
- Browser verification did not use production accounts, generate real visits/orders/commissions, or exercise an actual OS share dialog. Live VPS acceptance remains pending; web tool could not fetch the public site.
