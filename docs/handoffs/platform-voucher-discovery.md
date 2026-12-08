# Platform-only promotion discovery

- Promotions overview requests only page 1 with `pageSize=12&status=UNCLAIMED&scope=PLATFORM` and disables further loading. “Xem tất cả” switches to the Voucher tab, which requests 50 per page and retains pagination through the full platform list. Backend filters before counting/paging; frontend does not filter shop issuers from fetched pages.
- Scoped cache key `['vouchers', userIdOrGuest, 'platform', pageSize]` separates the 12-item overview from the full catalogue and excludes earlier mixed data. Existing claim cache updates/invalidation still match the prefix.
- Shop voucher discovery/collection stays in the shop UI. Removed “Xem các level và ưu đãi thành viên” button from level offers.
- Requires matching backend MemberController/MemberService scope support first; no migration. TypeScript, focused ESLint and 17 existing promotion/category/shop voucher tests passed. Backend validated scope/count/pagination on isolated PostgreSQL (4 tests).
