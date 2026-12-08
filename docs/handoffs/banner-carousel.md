# Banner carousel

## Requirements and plan
- Auto-advance every 3000ms when this screen is focused and the app active; wrap last→first. Do not run a timer for a single banner.
- Use a consistent frame independent of source image dimensions: desktop (viewport >=768px) 3:1, mobile 1.76:1, max width 1180px. Carousel, scrolling viewport and slides share an explicit height. Foreground images use contain to preserve all content without cropping or stretching. A separate cover image, scaled 1.08 and blurred at 32, fills uncovered space with matching colors on both desktop and mobile. Image loading never changes frame height.
- Overlay white pagination dots at the bottom; active dot is an elongated pill. Pressing a dot selects that banner; manual swipes synchronize selection and reset the timer.
- No pause/resume button or dot backdrop per user preference. White dots sit close to the bottom edge; pause during dragging and clean up timers/listeners on unmount.
- Keep the selected banner aligned on viewport resize and reset cleanly when banner IDs/order change.
- Verify with typecheck, ESLint, web export and real browser observations of timer, dots and manual selection.

## Verification
- Fixed-frame regression: 8 banner/catalog tests, TypeScript and targeted ESLint passed. Browser fixtures with portrait (2:3), landscape (2:1) and panorama (6:1) images confirmed identical slide heights, fully contained foregrounds and blurred backgrounds. At 1440px viewport all slides were 393.33px high; at 390px all were 221.58px. Content immediately below stayed flush with the carousel (0px gap) when switching slides.
- Typecheck, ESLint, 10 existing API/session tests and web export passed.
- Real Chrome observations confirmed looped active indices at 3011ms and 3022ms intervals on a 390px touch viewport; selecting a dot aligned the corresponding slide and elongated only its white indicator (24px vs 7px).
- Checked desktop/mobile layout, transparent dot backdrop, lowered dots and absence of pause control. Timers stop on blur/background and clean up on unmount; reduced motion uses instant transitions.
- Independent review found no blockers. Native device swipe gestures were not verified.
