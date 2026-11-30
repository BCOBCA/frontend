# Seven-day buyer returns

- Delivered paid order list/detail expose “Trả hàng” only when GET `/orders/{id}/return-window` permits it. Eligibility is keyed by user/order, periodically refreshed, and locally expires using server remaining time minus cache age.
- Existing `/refund/[id]` now presents the return form, deadline and reason. Direct expired/ineligible access cannot submit; POST `/orders/{id}/refunds` is independently enforced by backend. Retain the idempotency key across a failed retry; editing the reason creates a new request key. Success invalidates order and return eligibility.
- Existing order review/cancel/store navigation remains. Actual return approval and refund confirmation use existing admin workflow; no immediate refund promise.
- Boundary/DTO tests and order view/route tests added or updated; full frontend suite, TypeScript, lint and web export verified. Isolated Chrome fixtures cover eligible action, submission and expired direct URL without touching real orders.
