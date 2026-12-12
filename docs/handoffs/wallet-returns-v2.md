# Buyer return workflow v2

Backend contract/schema: `backend/docs/specs/wallet-returns-v2.md` and backend handoff of the same name.

- BuyerAfterSales requires a selected reason and an uploaded image/video for new returns in the existing seven-day window.
- `orders/after-sales-media.ts` uses Expo 58 DocumentPicker and authenticated `/after-sales/attachments`; image limit 5 MiB, MP4/WebM limit 25 MiB. Upload results are reused across retries.
- Case replies can attach owned proof. History shows each event's actor/time and proof; video opens with the platform viewer.
- Buyer follows the shop-created return waybill rather than entering an arbitrary tracking code. New stage labels cover shop confirmation, waybill creation and pickup.
- Approved refunds describe USER_WALLET credit and link to `/user-wallet`.
- Typecheck, lint, web export and 740 existing tests passed. No production connection or real storage upload was used.
