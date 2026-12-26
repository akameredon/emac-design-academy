# eMac Academy developer roadmap

December 26, 2026

By Akadonye Chibuike Macdonald

## Planning assumptions

A $1 billion valuation is used only as a planning target. It assumes an investor pays five times annual
revenue, so the company would need about $200 million in yearly revenue. This is not a market quote or
guarantee.

| Revenue line | Annual run-rate target | Illustrative work required |
| --- | --- | --- |
| Commission on client jobs | $100 million | $500 million of paid jobs at 20% |
| Player subscriptions | $48 million | 4 million players paying $1 per month |
| Schools, sponsors and businesses | $52 million | 520 contracts averaging $100,000 |
| **Total** | **$200 million** | |

The ₦1,000 entry fee is not enough to reach this target. At an assumed ₦1,500 to the dollar, it would
require approximately 300 million new payers each year. The game must feed a paid-work marketplace:
players enter through games and lessons, and verified work creates the durable revenue.

## Current prototype

The repository is a working browser prototype and has been tested in a simulated phone browser, not with
real players.

| Area | Working now | Missing before real users |
| --- | --- | --- |
| Arena | 2–8 player rooms, quick match, robot, 3 rounds | Hosting, limits, reconnection, restart-safe rooms |
| Scoring | Fixed server and browser rules for designs | Scripted-play protection and human taste review |
| Learning | 500 templated lessons, 5 episodes, 4 missions | Designer review, logo/photo/typography training |
| Accounts | Nickname and browser progress | Sign-in, saved progress, age checks |
| Money and jobs | Simulated screens and payouts | Payments, escrow, disputes and licensed provider |
| Safety | Preset emojis, no free chat | Nickname moderation, reporting, privacy notice |

## Rollout gates

Times and targets are proposals. Change them when real player data arrives.

1. **Prove fun — months 0–3**
   - Host the arena, add 40 missions and run it with 100 players.
   - Gate: at least 25% of players return after 7 days.
2. **Prove skill — months 3–6**
   - Add accounts, analytics and designer review.
   - Gate: blind judges see clear improvement after 30 days of play.
3. **Prove money — months 6–12**
   - Launch payments and 50 real client jobs.
   - Gate: 90% of jobs are accepted and each job earns more than its serving cost.
4. **Win Nigeria — year 2**
   - Add campus leagues, seasons and business clients.
   - Gate: 100,000 monthly players and $1 million yearly revenue.
5. **Expand across Africa — years 3–4**
   - Add languages, local payments and local mentors.
   - Gate: $20 million yearly revenue.
6. **Go global — years 5–8**
   - Add more skills and an employer marketplace.
   - Goal: $200 million yearly revenue.

## Engineering direction

- Start with TypeScript and an installable web app. Build native apps only if weak-phone or user needs require it.
- Use PostgreSQL for accounts, matches, designs and an append-only money ledger.
- Use WebSockets and Redis for rooms and matchmaking when multiple servers are needed.
- Keep scores, ranks, payments and certificates server-authoritative.
- Match by skill and render on-screen text from the same font measurements used for judging.
- Store missions in a database with an editor for designers.
- Run automated tests and load tests on every change, monitor errors and test backups.
- Keep downloads small, provide low-data mode and load quickly on 3G.
- Avoid betting, loot boxes and penalties for taking days off.

## First sprint

| Ticket | Done when |
| --- | --- |
| 1. Host with HTTPS and monitoring | Two phones on mobile data complete a match |
| 2. Rejoin after disconnection | A player returns to the same seat and score |
| 3. Add limits and nickname filtering | Spam and abusive names are blocked in tests |
| 4. Add privacy notice and age gate | Lawyer-approved wording and under-18 flow |
| 5. Add consent-aware event tracking | Dashboard shows joins, completions and 1/7-day returns |
| 6. Add mission editor and 10 missions | A designer publishes a mission without a developer |
| 7. Test on real phones | Three low-cost Android phones and one iPhone pass |
| 8. Add merge-blocking GitHub tests | A failing test blocks merging |

## Starting team

Phase 1 requires one full-stack developer, one game and interface designer, one senior graphic designer
for missions, and one player recruiter. Legal help can be part-time.

Review these metrics every week:

- **Return:** players active after 1 and 7 days.
- **Invites:** friends joined per player.
- **Skill gain:** blind scores on the same brief before and after 30 days.
- **Paid work:** jobs submitted, accepted and paid.
- **Unit economics:** income per player against acquisition and service costs.
