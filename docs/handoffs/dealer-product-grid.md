# Store detail two-column mobile grid

- DealerProducts previously divided an estimated window-based width without a rounding reserve. Fractional CSS widths could round cards upward and push the second card to a new row.
- Measure actual grid width via onLayout, constrain grid to its parent width, and reuse existing gridItemWidth (reserve 1px and floor). Phone layouts below 700px use two columns; larger layouts keep existing available-width breakpoints. No product/filter/sort/pagination/API behavior changes.
- Regression: six phone-width cases (320/360/375/393.6/414/699.6), three failed against old code, all passed after fix. Focused dealer/grid tests: 19 passed. Full FE: 839 tests across 157 files passed; typecheck, scoped lint and Expo web build passed.
- Isolated browser with synthetic products confirmed first two cards share a row and next two share a subsequent row at phone sizes; screenshot and no horizontal overflow at CSS 320/375/394, larger 768/1440 layouts checked, no console warnings/errors. No real API calls or cart writes. Local ignored preview stopped.
- No commit or deployment. Pending affiliate popup changes are separate and preserved.
