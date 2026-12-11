# System error screen

## Objective
Buyer, seller and admin show the same Vietnamese fallback for an uncaught rendering error, including errors in root providers. Match the supplied light-background reference with a server/robot warning illustration, clear heading and red retry button. No SNAF, error details or claims that an incident has been reported.

## Implementation plan
1. Build provider-independent screen and local SVG illustration in each independent Expo app; no new dependencies.
2. Export the screen adapter as the root layout ErrorBoundary, using Expo Router's retry callback. Do not change request handling, validation, authentication or normal loading/error states.
3. Test public copy, failure confidentiality, retry success/failure, root integration and identical implementations; inspect mobile and desktop in a local browser fixture.

## Structure and style
`src/components/system-error/`: screen, SVG. `app/_layout.tsx`: boundary export. Tests under `tests/`. Follow existing TypeScript/React Native conventions, e.g. `<SystemErrorScreen onRetry={retry} />`.

## Verification commands
Each app: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:system-error`.

## Success criteria and boundaries
- Responsive at 320, 390 and 1365px; readable text and 44px minimum action.
- Retry remounts the failed route once per click; disable while pending; rejection keeps the fallback usable.
- Screen works without auth, theme context, API or network-loaded assets.
- Keep existing work; no dependencies, server/schema changes, automatic retries or order submission replay.
- Browser cannot recover failed initial JS downloads or an unavailable hosting server through a React boundary; those require hosting-level fallback.
