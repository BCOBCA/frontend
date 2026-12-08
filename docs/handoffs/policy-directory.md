# Customer policy directory

- `/info/policy` renders `PolicyDirectoryScreen`: shared light background, white list surface, theme text/border/accent colors, compact back/title header, 13 icon/chevron rows in supplied reference order, dividers and footer. Existing root support/share actions remain.
- `src/features/policy-directory.ts` defines stable category slugs/titles. Referral opens the existing published `/info/referral`. Existing `/info/affiliate`, about and unknown information routes retain their behavior.
- Other categories now open the user-supplied documents through `CustomerPolicyScreen`; see [content handoff](customer-policy-content.md). Referral continues to open the existing program page.
- The index uses shared `Page` with `back` and title “Điều khoản và chính sách”, matching the red header/search/navigation on About and other pages. Shared header owns back navigation and its fallback. The list retains the shared light theme.
- TypeScript and repository lint passed; full Vitest suite: 134 files / 679 tests. New tests verify all labels/order/links, back fallback, published routes and unpublished category titles. About route test mocks the new sibling screen consistently with its existing isolated route tests.
- Isolated `.local/customer-policy-preview` used real directory screen with mocked navigation only. Desktop and 390px viewport checked: 13 links, no horizontal page overflow, reference dark styling, referral destination, console clean. No deployment or commit.
