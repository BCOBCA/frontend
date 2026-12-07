# Public Collaboration products

- CollaborationScreen always fetches/renders the product catalog. Guest cache identity is `guest`, isolated from signed-in user IDs. Wallet query remains disabled for guests and income values stay hidden.
- Guest Add immediately routes to `/login`, returns before mutation/duplicate-click lock. Signed-in Add keeps existing selection request, toast and invalidations. Product detail navigation/search/categories/paging are unchanged.
- Requires backend anonymous GET `/affiliate/products`; private selection/link/order/wallet endpoints keep authorization. No auto-add on login.
- Verified: 14 targeted frontend tests, TypeScript, ESLint, Expo web export. Browser preview of the actual CollaborationScreen with isolated public fixtures shows products before login; clicking Add routes to login with zero writes and no console errors.
