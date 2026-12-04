# Referral reference redesign

Recreate the supplied Vietnamese referral dashboard in the existing Expo screen at `/leaderboard`. Reference acceptance: red/gold gift banner, monthly/annual tabs, Top 3 podium, compact three-column ranking table, personal annual achievement and monthly position, invitation code/share, reward history, compact monthly and annual reward tables, pink policy notice. Desktop uses 61/39 columns; mobile stacks without page overflow.

Use existing API data, authentication, period selection, pagination, copy/share and reward detail dialogs. Never invent leaderboard members, invitation codes, counts or prizes. Preserve configured annual ranking allocation rules even where the illustration abbreviates policy. No backend changes, new dependencies, publication or commits required.

Implementation order:
1. Build reference banner and compact leaderboard. Verify typecheck.
2. Integrate dashboard, tabs, real period data and compact reward summaries. Verify focused referral tests, lint, typecheck and export.
3. Inspect desktop/mobile in Chrome, exercise tabs/period selection/details and record handoff. Use isolated API fixtures only for browser QA if live services are unavailable.

Visual checks: red active tabs, medal colors, highlighted current-user row, readable Vietnamese text, header/table alignment, real empty/error/loading and logged-out states. Keep the application navigation shell.
