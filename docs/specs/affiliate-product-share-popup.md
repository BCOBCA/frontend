# Compact affiliate product sharing popup

Replace MyAffiliateProductsScreen's generic dialog with the supplied compact product layout: title/X, existing product photo/name/current price/estimated commission, selectable marketing link, warning on invalid/public-host configuration, copy/share actions. Remove bottom Close; X, backdrop, native request-close dismiss, while clicks inside do not. Use the existing AffiliateProduct and generated link; no new API, pricing calculation, rewards or URL rewriting. Invalid links disable both actions. Reuse existing validated sharing/clipboard service and guard duplicate actions.

Plan: behavior tests first; isolated popup integration with full product retained in share state; focused sharing/catalog regressions, typecheck/lint/build and browser fake-data checks at narrow/desktop widths. No deployment or commit.
