# Compact withdrawal and bank selection

- Reduce the withdrawal form width, gaps and input/card padding while retaining readable amounts, fee/net summary, saved bank selection, validation and submission locks.
- Replace free-text bank name in the add-bank form with a searchable modal containing bank logos, short names and full names. Keep account number/holder inputs and existing save API unchanged.
- Bundle a public VietQR bank-directory snapshot; never send user banking details to the directory. Match saved bank names to directory code/short/full names for logos; retain generic icon for unmatched legacy names or failed logo loads. Store the selected bank short name through the existing bankName field.
- Plan: catalogue/search matching tests, picker and compact bank form, compact withdrawal view, focused tests/typecheck/lint and desktop/mobile browser checks. Preserve withdrawal logic and backend contracts.
