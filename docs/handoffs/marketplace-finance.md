# Buyer delivery and after-sales

- Carrier-confirmed DELIVERED starts protection, without any buyer-confirmation step. COMPLETED and finance settlement remain distinct. Delivery/protection dates come from backend.
- refund/[id] hosts BuyerAfterSales: authoritative remaining item quantities, partial/full return or refund-only request, image evidence/links, return tracking, supplementary evidence/history and complaints.
- Return availability and complaint protection differ: even if COD verification blocks a refund request, complaints remain accessible within protection. Existing active cases remain actionable after 168h. Final backend checks remain authoritative.
- Original paid prices/discounts drive refunds; client never computes official payouts. In-app image modal prevents external navigation.
- Commit checkpoint: 569 tests, TypeScript, full lint and web export passed. Updated stale tests for paid pending cancellation and preserving book cents; no application logic changed during commit preparation. Earlier Chrome submission/expiry/pending-COD complaint checks remain historical evidence. Full audit in backend/docs/handoffs/marketplace-finance-audit.md. Live payment gateway/refund-bank automation remains unconfigured.
