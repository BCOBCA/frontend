# Compact order list/detail — 3 December 2026

OrderListCard has smaller thumbnails/padding and a denser phone header. Its whole surface opens details. The outer Pressable remains a non-button div on web, outside the tab order; named detail controls remain available. The web press handler ignores interactive ancestors so shop, copy, review, buy-again, cancellation and return controls keep their existing action without duplicate navigation. Native responder targets fall back to normal card handling. No callbacks/routes or business eligibility changed.

OrderDetailView and route padding are compact on desktop/mobile: smaller panels, banner/progress icons, product images and summary/sidebar; primary actions retain 44px height. Review popup changes from the preceding task remain intact.

Validation: new card navigation tests failed before implementation, then passed. Full frontend suite after navigation changes: 577 passed; final list/detail focused regression after responsive styling: 39 passed. TypeScript, scoped ESLint and final web export passed. Synthetic browser at desktop 1365px and phone 390px: no horizontal overflow; root is DIV with zero nested buttons; product/empty card opens order details; copy/review stay on list (review opens popup); shop and buy-again navigate to their own routes. Both detail layouts inspected. Fixture product endpoint is intentionally incomplete, so buy-again verifies routing rather than rendering a real product. No customer data writes or real backend requests.

Files: app/orders.tsx, app/order/[id].tsx, src/components/orders/OrderListCard.tsx, OrderDetailView.tsx, tests/order-list-card.test.tsx. No backend/dependency/schema/commit changes. Preexisting frontend work preserved.
