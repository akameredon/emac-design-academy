# eMac AI Design Academy

A smartphone-first learning studio focused exclusively on **AI graphic design**. The public learner experience is visual-first: animated demonstrations, interactive artwork, 3D art direction and hands-on visual practice.

## Learning experience

The academy contains six connected visual studies:

1. Prompt craft — brief to generated-art direction
2. Art direction — mood, palette and lighting
3. Composition — focal point, hierarchy and visual flow
4. Image refinement — targeted edits and identity preservation
5. Branding — logo integrity, typography and exact copy
6. Delivery — dimensions, safe margins, resolution and print export

The lessons are original browser-rendered SVG/CSS animations with selectable scenes and playback controls. They are **not prerecorded MP4 videos**. The visual practice board lets learners experiment with colour palettes and artwork formats. It does not claim to call an external image-generation model.

3D artwork, glass surfaces, spatial depth and motion are presentation techniques, not separate courses.

## Current capabilities and boundaries

The public academy currently provides six browser-rendered lessons, a visual practice board, one fictional poster-design exercise, local course progress and account-based progress sync when Supabase is configured. The poster exercise and its XP are for practice only; they are not paid client work or cash rewards. A passed exercise can generate a downloadable/shareable practice proof card; it is not a verified credential.

There is no live AI tutor, image-generation integration, matchmaking, leaderboard, verified credential or client marketplace in the learner experience. Future product concepts remain in the roadmap below and are not represented as available features.

## Next phase: game-powered global academy

The merged visual academy is the foundation. The next product phase is specified in:

- [Game-powered global product blueprint](docs/GAME_POWERED_GLOBAL_PRODUCT_BLUEPRINT.md)
- [50 eight-minute build sprints](docs/50_EIGHT_MINUTE_BUILD_SPRINTS.md)

These documents define the proposed tragic-comedy story mode, 50-brief smartphone curriculum, instant practice loop, XP and progression, multiplayer arena, professional pre-flight QA, funded client marketplace, creator career ladder, laptop reserve, instructor economy and global scale plan. They are a roadmap, not a claim that those future systems are already live.

## Run and test

- Install dependencies: `npm ci`
- Run the existing service: `npm start`
- Run tests: `npm test`
- Build the visual academy: `npm run build:gamified`
- Full Vercel build checks: `npm run vercel:build`

The visual academy is built from `gamified.source.html` and `src/gamified/`. The public root entry redirects to `/gamified.html`; the former legacy game/lesson interface is no longer a learner-facing route.

## Data and legacy compatibility

The visual redesign does not delete or migrate account records, learner records, server data, database tables, API routes, or existing local-storage keys. The previous game, generated lesson library and related source files remain in the repository as dormant legacy code for compatibility and recovery; they are not linked from the public academy entry point.

The current visual-course completion key remains `emac-ai-design-modules`. Existing learner sign-in and registration are available from the compact account panel. Visual study completion syncs to the existing account progress JSON under the additive `visualModules` key; other progress fields and browser storage keys are retained. Do not clear browser storage or replace account/progress stores as part of a visual redesign.

## Hosting and configuration

The repository includes a static Vercel configuration and Supabase integration.

- `vercel.json` configures the static app and security headers.
- `api/runtime-config.js` exposes only the Supabase URL and public anon key.
- `supabase/migrations/20261226163000_emac_core.sql` defines profile, progress and mission tables with row-level security.
- Configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the appropriate Vercel environments.
- Never place a Supabase service-role key in browser code or public build output.

The account, referral, mission and realtime API code is retained; this visual-first learner route does not imply that every legacy API has been re-integrated into the new interface.

## Release checks

Before production release:

1. Confirm GitHub Actions tests pass on supported Node versions.
2. Confirm the Vite production build succeeds.
3. Inspect the Vercel preview on desktop and mobile widths.
4. Verify all six lesson selectors, autoplay, pause, replay, frame navigation and completion gating.
5. Verify palette and format controls update the visual practice artwork.
6. Confirm reduced-motion preferences disable autoplay and animation transitions.
7. Confirm the root URL and `/index.html?legacy=1` both enter the visual academy.
8. Confirm existing account/data APIs and stored progress keys remain untouched.
9. Promote only the verified commit to production and check the live URL.
