# Order-flow buyer integration — 12 December 2026

- Expired/cancelled PayOS payment views retain the amount actually received. They show pending/completed refunds of unallocated money from the backend and do not ask for the missing balance once the session has closed.
- Payment response has optional `pendingRefundAmount` and `refundedUnallocatedAmount`; old responses remain compatible.
- `DELIVERY_FAILED` has a readable order/history label and failed-delivery visual state.
- Verified by 741 tests, TypeScript, ESLint, web export and a synthetic browser preview. Source-linked refunds require backend migration `20261212095432_OrderFlowBankReceiptsAndPolling`; no live bank/carrier calls were used.
