## Hosting and multiplayer

The production site is served as static files plus Vercel serverless API routes. Accounts and learner progress are stored in Supabase Auth and Postgres. Online Arena rooms use Supabase Realtime Broadcast: the room creator's browser is the temporary match host, so the creator must keep that tab open. The host-authoritative browser model is suitable for prototype play, not cheat-proof competitive tournaments. Robot practice works without Realtime.

# eMac AI Design Academy

A smartphone-first, visual learning experience focused exclusively on AI graphic design. Learners practise prompt writing, visual direction, composition, image refinement, brand accuracy and screen/print delivery. The interface uses spatial 3D artwork, translucent glass surfaces and responsive motion as presentation design—not as separate courses.

Run the game: `node server.js`, then open http://localhost:3000. Test: `node --test` (Node 18+).
Opening `index.html` directly works too, but only for solo play and robot matches.

## What is inside
- Design Arena: live matches for 2 to 8 players, room codes and invite links, quick match, a robot opponent, 3 rounds, health bars, preset emotes (no free chat)
- Story season: 5 tragic-comedy episodes, English or Pidgin, with choices (`js/season.js`)
- Design Studio: drag, style, export PNG, save to a portfolio (`js/studio.js`)
- The Judge: rule-based scoring for brief, contrast, margins, collisions, hierarchy, alignment, restraint (`js/judge.js`). It is not AI and cannot judge taste.
- 4 timed client battles, XP, ranks, badges, skill map, sound effects
- Offline use once hosted on https (`sw.js`)

The Pidgin lines need checking by a fluent speaker.

## The 500 lessons
They are **generated from templates**: 25 design skills × 20 client types (`js/lessons.js`).
Each has its own script and content, but the teaching points repeat across client types.
Have a designer review them, and add more hand-written skills before selling the course as 500 lessons.

## Rules built into the product
- Learning modules are presented as one continuous AI graphic design learning path; there is no per-topic learning paywall.
- Learners are paid only from money a client has paid. No rewards for practice projects.
- Jobs unlock after 50 passed projects.

## Not built yet
Real payments, accounts, and tamper-proof server-side progress. Player progress remains in the browser,
file uploads, human review, WhatsApp intake and recorded voiceovers are still future work. Voice uses the
device's text-to-speech engine. Level 3 pricing and laptop lending require legal and financial review.

## Putting the arena online
Host it on any Node service as a single instance (start command `node server.js`). Rooms are in memory.
Before a public launch add persistent accounts, Redis-backed rooms, hosted PostgreSQL, payment and
dispute infrastructure, and professional legal review. The prototype now includes basic per-IP rate limits,
nickname filtering, session reconnect tokens and an in-app privacy and age notice.

## Frontend quality

The app now includes a progress dashboard, continuing-lesson action, local play streak and project metrics,
optional on-device activity history, privacy controls, responsive navigation, visible keyboard focus, and
reduced-motion support.

## Account progress

The prototype supports server-backed browser accounts. Accounts use PBKDF2 password hashing and HTTP-only
session cookies, while browser storage remains an offline fallback. Progress is saved after account actions
and debounced on profile changes. Real device login, recovery, email verification and account deletion require
production identity and email providers.

## Arena persistence

The prototype stores active rooms and seat tokens in `.data/rooms.json` and restores them after a process
restart. Rooms expire after 30 minutes of inactivity and remain limited to the existing in-memory server
capacity. Event connections reconnect through the browser's session-held seat token, but Redis and a
multi-instance deployment are still required for horizontal scaling.

## Mission editor

Approved designer accounts can create, edit, draft, publish and delete additional missions through the
`✍️ Missions` view. Published missions appear in the Learn view. Set `EMAC_DESIGNER_EMAILS` to a comma-separated
allowlist to grant designer role. Missions are stored in `.data/missions.json` and include only sanitized text,
status and timestamps.

## Health endpoints

- `GET /health/live` reports process liveness and uptime.
- `GET /health/ready` returns 200 when account and mission data storage is writable, or 503 otherwise.

Both endpoints use `Cache-Control: no-store` and do not expose secrets or configuration values.

## Referral network

The app includes invite links, referral joining, level-linked success-share tiers and a referral dashboard.
Shares are only eligible after client-funded work is approved and paid; practice projects and sign-ups never
create earnings. The Supabase migration adds referral and ledger tables with row-level security. Earnings
insertion and approval must remain on a privileged server or payment webhook.

## Vercel and Supabase deployment

The repository includes a static Vercel configuration and a Supabase migration:

- `vercel.json` configures the static app and security headers.
- `api/runtime-config.js` exposes only the Supabase URL and public anon key.
- `supabase/migrations/20261226163000_emac_core.sql` creates profile, progress, and mission tables with RLS.
- Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in Vercel environment variables.
- Set `SUPABASE_ACCESS_TOKEN` only for the Supabase CLI in the authenticated user's terminal.

Do not place the Supabase service-role key in browser code or Vercel client output.

## Container deployment

Build and run with Docker:

```bash
docker build -t emac-design-academy .
docker run --rm -p 3000:3000 -v emac-data:/app/.data emac-design-academy
```

Or use Docker Compose:

```bash
docker compose up --build
```

Set `EMAC_DESIGNER_EMAILS` to a comma-separated allowlist of approved designer accounts. Mount `/app/.data`
as persistent storage before deploying to a host.

## Product roadmap
See [eMac Academy developer roadmap](docs/roadmap.md) for the proposed rollout, revenue assumptions,
engineering gates, first-sprint tickets and success metrics. The roadmap is planning guidance, not a promise
of valuation or income.
