# Buyer after-sales UI

- Screen: `app/refund/[id].tsx`; presentation: `src/components/orders/BuyerAfterSales.tsx`.
- Centered 960px content, compact protection notice, contextual eligibility hint, request count and empty state.
- Return cards show status badge, created time, amount, reason, shop response and evidence. Completed amount uses actual cash when supplied, otherwise request amount.
- History is collapsed initially; an accessible toggle reveals all original events. Active return shipment / evidence and complaint actions remain available under the existing eligibility rules.
- No API, authorization, seven-day policy or mutation changes.
- Validation: typecheck, targeted ESLint, 16 after-sales / return-window tests; local browser fixtures for completed, pending, new-request and empty states at desktop and mobile widths.
