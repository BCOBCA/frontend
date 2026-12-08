# Customer policy content

- User attachment imported unchanged as `src/data/customer-policies.json`: version 1.0, 22 chapters, 67 articles, two tables. SHA256 of decoded UTF-8: `73c426e28decc14e3d704b1d22be229780bc478fb61c8b200514726b0ec0333c`.
- `/info/terms` exposes the full original document. `customer-policies.ts` maps the other eleven non-referral topics to matching source chapters; purchase/payment includes ordering and cancellation. Original chapter/article numbers and wording remain intact.
- `/info/referral` remains the existing `ProgramPolicyScreen referral`; no source/content changes to that policy. Chapter XIII is retained only as part of the full supplied terms document.
- Index and detail pages use shared Page: red back/title/search/navigation header, light body. Reader supports per-chapter and all-chapter expansion, selectable text, emphasis, lists and contained horizontal table scroll. Terms initially opens the first chapter; topic pages initially show all their relevant chapters.
- No new consent mechanism/effective date, dependencies, API behavior, finance processing, deployment or commit.
- Checks: TypeScript and focused ESLint; full Vitest 136 files / 685 tests. Tests cover source hash/completeness, mappings, table/list parsing, privacy and wallet/return text, all directory routes and preserved About/Affiliate/referral dispatch. Repository lint also run.
- Isolated `.local/customer-policy-preview` uses real Information route, Page/header and readers; navigation/unread state mocked. Desktop full terms expands to 67 article headings / two tables including final sentence. Mobile returns page shows eight articles / one table, viewport and body both 390px, console clean. No remote API or financial operation.
