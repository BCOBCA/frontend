# Compact order list and card navigation

Reduce order card padding, product thumbnail size and internal gaps while preserving readable totals/status and mobile action targets. Tapping content, status, total or empty card space opens order details. Existing shop, copy, review, buy-again, cancellation and return controls keep their own action without a second navigation. Named detail buttons remain keyboard accessible; the card surface must not create nested HTML buttons.

Follow-up scope: compact phone list header with code/date and status sharing a row; reduce order-list spacing and compact the order detail page on desktop and mobile. Keep detail actions/policy visibility unchanged. Detail panels, progress icons, product images, banner and summary use tighter spacing; primary detail action targets retain 44px minimum height.

Plan: failing card interaction tests; compact Pressable card with interactive-descendant guard; focused tests/typecheck/lint; local synthetic browser checks for product/background and isolated actions at desktop/mobile; concise handoff. Reuse current routes and callbacks, no backend/dependencies. Preserve other frontend work.

Commands: `node node_modules/vitest/vitest.mjs run --pool=threads --maxWorkers=2 tests/order-list-card.test.tsx tests/orders-route.test.tsx`; `npm run typecheck`; `node node_modules/eslint/bin/eslint.js src/components/orders/OrderListCard.tsx tests/order-list-card.test.tsx`.
