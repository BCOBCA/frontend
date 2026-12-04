# Affiliate policy layout

- `/info/affiliate` uses `AffiliatePolicyLayout` through `ProgramPolicyScreen`; Referral policy keeps its existing presentation. The policy text and V2 API remain independent of referral ranks.
- Restores the previous banner illustration, icon navigation, red heading accents and compact panels. Adds four visual steps and scan-friendly commission / published configuration tables using existing policy components.
- Desktop has a220px navigation rail and independent content scroll. Mobile/tablet have horizontal navigation; mobile decorative art no longer consumes a separate row. Scroll updates the active section; the first item returns to the banner.
- Reuses `AffiliatePolicyArt` and `AffiliateLinkArt`; no new generated asset or business configuration. Public values still come from `/affiliate/policy?program=v2`; missing values show “Chưa công bố”.
- Validation: full frontend114 suites /582 tests passed before the final decorative mobile CSS adjustment;6 policy tests passed again after it. TypeScript and changed-file ESLint passed. Real browser/API on isolated QA database verified1440/768/320px without horizontal overflow, existing art loaded, no console errors/warnings, keyboard navigation to section3 and correct selected state. No production data/config changes.
