# Shop messaging

- `/messages` uses the normal desktop header with back button and title `Tin nhắn`. Wide layouts show inbox/thread/shop panel; narrow layouts switch inbox/thread and retain the composer above the standard mobile navigation footer.
- Entry points: member menu, floating support menu, shop page, product seller card. Optional `storeId`, `conversationId`, `productId` query parameters are validated as UUIDs. Login/registration retains chat destination; no arbitrary return URL.
- `src/components/chat/`: workspace, thread, bubbles, context chooser, image/video viewer. `src/features/chat.ts` decodes contracts, merges microsecond message order and builds stable retry input; `use-chat.ts` handles focused polling/read/history/retries. No demo data in production UI.
- API requires backend migration `AddShopChat`. Media sends use existing Cloudinary backend configuration; picker permission copy updated. Web renders video controls; native opens video in the system player.
- Shop context choices are fetched/paginated/search-filtered by API. Older history loads on upward scroll; inbox/context lists load on downward scroll. Failed uncertain sends preserve input/client ID until acknowledgment or retry.
- Seller owns a matching copy of portable chat components/helpers because the apps deploy independently; update both when changing shared chat contracts or behavior.
- Validation: Full suite 699 tests passed, including the upload-timeout check. TypeScript/lint/web export checked. Browser fixture exercised desktop send and mobile inbox/thread/context selection without live API writes. Device-native picker/player still needs device QA; Cloudinary HTTP is mocked in backend tests.
