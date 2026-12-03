# Order review list and shared save

Show every order item/variant with its own rating and content, expanded by default. Users can collapse each card without unmounting its draft. Existing reviews remain read-only. Keep original order even when opened from one product; no product radio selector. Use one shared save button, retaining the existing authenticated per-item PUT endpoint and its one-review constraint.

Save all started drafts together: validate every draft before any PUT; leave completely untouched products alone. Submit valid drafts concurrently. Keep the popup open with a saved/failed count; successful items become read-only, failures retain their text and stars and can be retried without resending successful items. Prevent overlapping saves and closing/editing during a save. Loading or failed review reads cannot be interpreted as permission to create a review. Requests are independently committed, not one atomic backend transaction.

Plan: (1) add failing list/batch tests, (2) expose a batch submit handle from existing ReviewForm and replace selector with collapsible cards, (3) verify focused tests, TypeScript/lint and real-browser synthetic interaction, (4) handoff. No dependencies, schema or backend changes.

Commands: `npm test -- tests/review-dialog.test.tsx tests/review-form.test.tsx tests/review-batch.test.ts`; `npm run typecheck`; `npx eslint src/components/orders/ReviewDialog.tsx src/components/orders/ReviewForm.tsx src/services/review-batch.ts`.

Use existing function components, typed props, theme tokens and per-item query cache. Tests live under tests, source under src/components/orders and src/services. Preserve unrelated edits and existing standalone ReviewForm route behavior. Never submit real customer reviews during browser verification.
