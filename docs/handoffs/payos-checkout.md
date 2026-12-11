# PayOS QR checkout ? existing Payments

- COD, user wallet and PayOS remain checkout options. One QR covers all shops; the PayOS capability is disabled until backend configuration is complete.
- PAYOS success or unknown-result checkout recovery navigates to `/payment?orderId=...`. Eligible unpaid order details offer a resume action.
- Existing `Payments.ProviderReference` stores the common merchant order code; `Orders.CheckoutGroupId` identifies the child orders. No session table, extra payment column or migration.
- QR/URL/bank display information is returned by the provider and held only in the React Query cache. It is not persisted to DB, localStorage or sessionStorage. Cached display data can only be reused for the same checkout and numeric provider reference.
- Automatic polling reads local payment status updated by webhook. Explicit ?Ki?m tra thanh to?n? requests verified provider checking. Return/cancel query flags cannot mark payment paid.
- The real provider QR is hidden after partial money, expiry, cancellation, review or successful payment. Reopening without cached QR offers the genuine hosted PayOS page. HTTPS pay.payos.vn is the only permitted payment-link host.
- Backend needs PayOS Enabled/ClientId/ApiKey/ChecksumKey and App__PublicUrl plus a registered `/api/payments/online/PAYOS/webhook`. No new dependency or frontend merchant key.
- Earlier unrelated UI/system-error work is preserved. No automatic commit/deployment.


## Payment before placement (2026-12-11)
- QR checkout prepares the provider QR and caches it before opening /payment. It does not invalidate cart/orders as successful placement before payment. Generation retries retain the same backend draft/reference.
- Payment polling reads backend state only; PAID exposes placement success/order links. Back navigation and QR expiry call the owner abandon endpoint before returning to /checkout. A paid webhook winning the exit race keeps the confirmed screen; unknown cancellation results remain retryable.
- Unpaid views hide placed-order links/codes and provide checkout retry. AWAITING_PAYMENT has an explicit pending label on direct order details. Drafts keep cart items; backend clears only matching purchased lines after capture.
- Full frontend regression: 733 tests passed; additional final label/rules checks and TypeScript/lint passed. Web export succeeded. Browser synthetic 320px/1024px: real SVG QR visible before payment, no horizontal overflow; five local polls retained one QR (READ=5 CREATE=1 VERIFY=0); simulated webhook removed QR and exposed success; expiry hid QR and offered retry. No real payments were performed.
- Deploy backend first for the draft status and abandon endpoint, then deploy/export frontend. No migration required.


## Compact QR and success screens
- Reduced the payment card to 420px, QR to 208px and tightened typography/spacing. Removed provider branding from visible controls; the paid screen uses a confirmation mark, payment summary and one primary order button.
- Verified PAID mounts a five-second countdown; expiry opens the existing single-order detail or grouped-order list. Manual opening cancels the timer and navigation is guarded against duplicates. Unmount/status changes clean up the timer; parent refreshes do not restart it.
- Fifteen payment view/route tests passed, plus TypeScript and targeted ESLint. Real browser at 320px/1024px: no overflow or console errors, countdown 5 to 4 to 0 then OPEN=1; manual opening remained OPEN=1 after another five seconds. Synthetic data only; no deployment.

Compact follow-up: card capped at 400px, QR at 192px; the two secondary payment actions share one row (verified at 320px). Removed the unpaid order-count subtitle. Nine view tests, TypeScript and targeted lint passed.


## Voucher hold recovery
Checkout first POSTs /orders/payment-drafts/recover for the current user, then refreshes cart/vouchers/preview. Submission remains blocked during recovery or its failure; retry repeats the idempotent recovery. The query is removed on leaving checkout and never refetches on focus/reconnect, so an active QR is not cancelled by changing browser tabs. This also handles a new checkout after expired login cleared the previous payment cache. Deploy the backend endpoint first. Full frontend regression: 735 tests passed; TypeScript, targeted lint and web export passed. Synthetic real-query browser fixture confirms recovery-before-preview and one recovery call across focus/reconnect.


## Recover directly in My vouchers
The owned-offers route now recovers unpaid QR drafts before GET /vouchers/mine?status=AVAILABLE, rather than depending on entering checkout first. Recovery is account-scoped and enabled only while this navigation screen is focused; re-entering triggers another check, while browser focus/reconnect do not. The list stays loading during release and retries release errors instead of showing a false empty wallet. This frontend change uses the backend recovery endpoint from commit 2799712; no new backend changes. Verified 28 focused route/view tests, TypeScript, lint and a synthetic real-query browser flow: release precedes owned-voucher GET, the recovered voucher appears, re-entry recovers again and window focus does not.
