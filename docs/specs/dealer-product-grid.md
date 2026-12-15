# Store detail mobile product grid

Fix DealerProducts' row wrapping without changing cards, filtering, sorting or requests. Measure the product grid's actual width, reuse gridItemWidth's rounding reserve, and retain two columns on phone layouts. Desktop breakpoints remain based on available grid space. Verify fractional phone widths with failing-first regressions, existing dealer tests, TypeScript/lint/build and a browser preview with synthetic products. Keep pending Affiliate popup changes separate; no commit/deployment.
