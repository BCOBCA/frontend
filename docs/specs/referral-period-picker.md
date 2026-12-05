# Referral period picker

- Replace tall scrollable month/year lists with compact grids in a themed dialog; no scrollbars or dependencies.
- Month mode: twelve months, previous/next year, selected state, future months disabled, retain the current rolling 120-month lower boundary.
- Year mode: current year and ten earlier years. Both modes select immediately, allow closing and offer a shortcut to the current period.
- Implement a focused `ReferralPeriodPicker` component, connect existing screen callbacks, verify boundary/selection actions with Vitest and desktop/mobile browser checks. Run frontend typecheck and lint.
