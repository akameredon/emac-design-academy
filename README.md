# eMac Design Academy (prototype)

Smartphone AI design school: 500 short animated lessons with voiceover, a design project after each,
client jobs, levels and a laptop loan calculator.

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
- Entry fee: ₦1,000 once.
- Learners are paid only from money a client has paid. No rewards for practice projects.
- Jobs unlock after 50 passed projects.

## Not built yet
Real payments, accounts, server-side progress (it is stored in the browser and can be edited),
file uploads, human review, WhatsApp intake. Voice is the device's text-to-speech, not a recording.
Level 3 price (₦10,000) needs confirming. Get a lawyer before lending laptops.

## Putting the arena online
Host it on any Node service as a single instance (start command `node server.js`). Rooms are in memory.
Before a public launch add: rate limiting, accounts or parental consent for children, a privacy notice and nickname moderation.
