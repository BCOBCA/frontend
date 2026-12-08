# Customer policy documents

- Source is the user's complete version 1.0 attachment: 22 chapters, 67 articles, two tables. Store the exact UTF-8 document as JSON text, preserve original article numbers, paragraphs, lists, emphasis and table content.
- `/info/terms` shows the complete document. Other directory categories show matching chapters: privacy XVI; shopping/payment IV/V/VII; shipping VI; buyer protection VIII; returns IX; warranty X; vouchers XI; membership XII; wallet XIV; violations XVII/XVIII; complaints XIX.
- `/info/referral` continues to open the existing ProgramPolicyScreen. Do not add a second referral policy page or change its content. The original source chapter XIII remains in the full terms document.
- All document pages and the index use shared Page, red header/search/navigation, back and the correct left title. Light theme, readable selectable text, chapter expansion and responsive tables.
- No legal rewriting, effective-date invention, new acceptance flow, dependency, backend or financial behavior change.
- Plan: integrity/chapter mapping/parser tests; document reader; route integration; types/lint/tests and browser desktop/mobile verification. Commands: `npm run typecheck`, `npm run lint`, `node node_modules/vitest/vitest.mjs run --pool=threads --maxWorkers=2`.
