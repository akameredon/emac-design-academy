# eMac Design Academy — Game-Powered Global Product Blueprint

**Status:** Product blueprint / implementation contract  
**Target ambition:** Build toward 1,000,000 learners by the end of 2028. This is a growth target, not a forecast or guarantee.  
**Product identity:** A game-powered professional AI graphic-design career ecosystem.  
**Primary device:** Smartphone-first at entry; laptop workflow unlocks at higher tiers.  
**Learning principle:** Approximately 99% visual experience and 1% essential text. Voiceover may explain; animated visuals must demonstrate.  
**Learning media:** Micro-lessons normally 30–60 seconds; hard cap 3 minutes per section. No talking-head-first lessons.

---

## 1. Product promise

Learners do not merely watch a course. They enter a continuing creative world, receive a design mission, observe a visual demonstration, make the design themselves, pass a practical quality gate, publish evidence of their skill and progress toward paid client work.

**Core loop**

1. Enter the story world and receive a short mission.
2. Watch a visual demonstration with voiceover and animated examples.
3. Recreate or improve the demonstrated design immediately.
4. Submit the result against a precise brief.
5. Receive instant machine-checkable feedback plus human review where judgment is required.
6. Earn XP and unlock the next mission when the learning criteria are met.
7. Build a portfolio from the actual work.
8. Become eligible for funded client jobs only after the relevant skill and trust gates are passed.

The game should feel exciting without using manipulative dark patterns. Rewards should celebrate real skill, not exploit compulsive behaviour. No artificial urgency, deceptive win rates, random paid loot boxes or unearned credentials.

## 2. Ten signature transformations

### 1. The Creative Universe — tragic-comedy story mode
A memorable cast of original animated characters: the ambitious rookie, the perfectionist art director, the chaotic client, the print-shop villain, the rival creator and the AI coach. Each chapter introduces a real design problem through a short comedic story. Cliffhangers lead into the next mission. Characters, scripts, visual assets and sound design must be original or properly licensed.

**Acceptance:** A learner can follow a chapter from opening scene to mission, make a design, receive feedback and see the story react to the result. Story animation never replaces the actual skill demonstration.

### 2. Visual Cinema — 99% visual learning
Use motion graphics, animated layers, typography demonstrations, before/after transformations, cursor-level walkthroughs, visual comparisons and short voiceover. Avoid talking-head lectures. Each section is normally 30–60 seconds and never exceeds 3 minutes. Every lesson has captions, accessible controls, reduced-motion support and a transcript as an optional aid.

**Acceptance:** The learner can understand the demonstrated action from the visuals with minimal reading. A video ending always leads directly to a practical action.

### 3. The 50-Mission Foundation
Replace passive module completion with 50 sequential, measurable smartphone design briefs. The briefs teach professional fundamentals: prompt craft, art direction, visual hierarchy, composition, contrast, colour, typography, spacing, image editing, consistency, brand systems, social formats, event flyers, product ads, logo concepts, photo treatment, export and print handoff.

Every brief includes: client scenario, deliverable, target audience, exact copy, dimensions, visual direction, constraints, reference assets, submission checklist, scoring rubric and revision instructions.

**Acceptance:** Every mission has a unique brief and a testable rubric. A learner cannot pass by simply watching the lesson or submitting an unrelated image.

### 4. Instant Action Studio
After each lesson, launch a mobile-first creation task. Provide simple guided controls and a clear handoff to the learner's chosen AI/design tool. The academy must not claim to generate images through an external AI model unless a real, configured integration exists. Learners upload or import their result, compare it with the brief, annotate revisions and export a portfolio card.

**Acceptance:** Every lesson has an immediate action, a submission state, feedback and a visible result.

### 5. The Game Layer
Introduce XP, skill badges, streaks, chapter unlocks, mission collections, seasonal events, team identity, fair leaderboards and celebratory motion. XP is earned for verified learning actions and quality improvements, not time spent watching alone. Streak recovery should be humane; no punishment loops.

**Acceptance:** XP and badges are calculated server-side for authenticated users, events are idempotent, and the UI never awards a credential for a client-only action.

### 6. Multiplayer Design Arena
Start with asynchronous friend challenges and shared-brief competitions; then add real-time 1v1 and squad rooms. All competitors receive the same brief, assets, constraints and time window. Scores combine rubric quality, originality, brief adherence and timely completion. Anti-cheat signals trigger review, not automatic accusations. Chat has blocking, reporting and moderation controls.

**Acceptance:** A match has a server-authoritative state machine, deterministic deadlines, reconnect handling, replay-safe submissions, moderation and auditable results. Do not claim WebSocket multiplayer is live until deployed and load-tested.

### 7. Professional Pre-flight QA
Build a file-inspection engine for dimensions, aspect ratio, pixel dimensions, effective DPI at intended print size, safe area, bleed guidance, file type, transparency and font/text review. OCR can flag likely spelling issues but must allow human confirmation. RGB-to-CMYK conversion requires a chosen ICC profile and a validated conversion pipeline; merely changing a label is not conversion. Vector suitability must be verified from actual vector paths, not inferred from a PNG filename.

Specialized print checks for screen printing and embroidery must use vendor-specific specifications.

**Acceptance:** Every check reports PASS, WARNING or REVIEW with evidence and a repair instruction. Automated checks never claim to guarantee print quality or replace the print provider's proof.

### 8. Funded Client Marketplace
Clients submit structured briefs, approve a quote and fund the job before a creator is assigned. Funds are held and released only through a legally and operationally supported payment-provider arrangement. The system records payment references, webhook signatures, idempotency keys, revisions, approvals, disputes and payout receipts. A client must approve the deliverable against the agreed brief before payout, with a documented dispute path.

**Acceptance:** No job enters paid production without verified funds. No learner is promised earnings before a real funded job exists. Never describe an internal database status as escrow unless the regulated payment arrangement truly provides escrow.

### 9. Creator Career Ladder and Laptop Pathway
Proposed stages:
- **Foundation / Smartphone Beginner:** 50 training missions and verified core competencies.
- **Level 1 Creator:** 100 approved client projects; smartphone production.
- **Level 2 Creator:** 200 approved projects; laptop workflow and advanced design software.
- **Level 3 Senior Creator:** 300 approved projects; complex campaigns and production standards.
- **Master Creator:** 500 approved projects; quality leadership, mentoring and specialist work.
- **Professional Specialist / Instructor:** 2,000 additional verified professional deliveries or an equivalent reviewed body of work, plus teaching and portfolio assessment.

The project counts, rates and qualification rules are proposed policy and must be ratified before being marketed as contractual terms. Proposed per-design earnings discussed by the founder (₦5,000 / ₦8,000 / ₦10,000 / ₦15,000 by tier) require validation against client prices, platform commission, taxes, revisions, payout costs and actual demand. The foundation's ₦1,000 enrolment / project-reward model also requires a transparent written explanation before collection.

Laptop support should be a ring-fenced, auditable fund. If structured as a loan, use clear written terms, consent, affordability checks and a fair repayment schedule. If funded from commissions, show each learner their accrued reserve and how it is used. Do not silently deduct money or promise a laptop before the reserve is funded.

**Acceptance:** Each tier has published prerequisites, a reviewed portfolio, an auditable history and transparent economics. No automatic promotion solely from raw project count.

### 10. Global Creator Economy
Build portfolio publishing, verified certificates, instructor micro-lessons, referral attribution, sponsor reporting, localized cohorts and client acquisition. Instructors are paid under published royalty terms. Sponsors see aggregate, consent-based impact metrics. Learners control whether their work, name, face or testimonial is public.

**Acceptance:** Every public portfolio item has learner consent; every certificate has a verifiable record; every sponsor metric has a documented definition; referral rewards are abuse-resistant.

---

## 3. Curriculum architecture

The 50 briefs should be distributed across these skill families. The exact project briefs and rubrics live in the curriculum data, not hard-coded into a giant component.

| Skill family | Briefs | Competency |
|---|---:|---|
| Prompting and visual direction | 1–5 | Translate a brief into controlled visual output |
| Composition and hierarchy | 6–10 | Guide attention and create balanced layouts |
| Colour, contrast and mood | 11–15 | Build intentional palettes and readable contrast |
| Typography and exact copy | 16–20 | Choose, pair and arrange type; verify spelling |
| Brand identity systems | 21–25 | Maintain consistency across assets |
| Social and campaign design | 26–30 | Produce platform-specific campaign assets |
| Business and event design | 31–35 | Solve real SME communication briefs |
| Image refinement and consistency | 36–40 | Edit, retouch and maintain subject identity |
| Production and print readiness | 41–45 | Prepare files for real output specifications |
| Integrated client campaigns | 46–50 | Deliver a multi-asset project to a complete brief |

Each brief needs at least one original visual lesson, one action, one rubric, one common failure example and one shareable output.

## 4. Marketplace economics and safeguards

### Proposed money flow
1. Client receives a written quote and scope.
2. Client pays through the configured provider.
3. Server verifies the payment with the provider; webhook signature and transaction reference are checked.
4. Job is assigned only after verified funding.
5. Creator submits work; automated pre-flight runs.
6. Human reviewer checks subjective criteria and the client approves the agreed deliverable.
7. Payout is initiated using the provider's supported split/transfer mechanism.
8. Platform commission, creator amount, tax/fees and any laptop-fund contribution are itemized.
9. Failed transfers, reversals, refunds and disputes enter a controlled reconciliation queue.

Never rely on screenshots as payment proof. Never expose secret keys in the browser. Do not promise instant payouts until settlement and transfer behaviour are tested in the relevant country and account.

### Proposed commission
The founder has discussed a 15–20% platform commission. Keep this configurable by contract and job type. Publish the exact split before the client funds the work. Group jobs must define how contributors are scored and paid before work begins.

### Shared jobs
For a 20-person cohort job, define each person's deliverable and quality gate. The payout pool is divided using disclosed contribution weights, not simply split equally unless the brief explicitly says so. No participant is paid for an unapproved or incomplete contribution.

## 5. Media sourcing and rights

- Prefer original academy-created motion graphics and voiceover for core lessons.
- Third-party lessons may be shown through the creator's official YouTube embed when embedding is enabled. Do not download, re-upload, crop, edit, remove branding, or repackage a creator's video without a separate written licence.
- Keep source channel, creator, video ID, title, duration, date checked, embedding status, learning objective and attribution in a media registry.
- If a creator disables embedding, the video is unavailable, or the lesson cannot be shown in-platform, replace it with an original lesson or an authorized link; do not bypass restrictions.
- Ask creators and organizations for direct permission, co-production and sponsorship where their content is central to the academy.
- Use Log2Base2 as a quality reference for clear visual explanation and pacing, not as material to copy.
- Evaluate YouTube's education-specific player availability separately; it is not automatically available to every new platform.

## 6. Architecture — build in this order

1. **Learning core:** mission catalogue, learner progress, attempts, rubrics, uploads, XP ledger and portfolio.
2. **Trust and identity:** authentication, role-based permissions, consent, moderation, audit trail and data export/delete flows.
3. **QA service:** file inspection, configurable print profiles, OCR-assisted copy checks and human review.
4. **Marketplace:** clients, briefs, quotes, funding records, assignments, revisions, approvals, disputes, payouts and reconciliation.
5. **Career progression:** verified project history, tier gates, laptop reserve ledger and instructor eligibility.
6. **Multiplayer:** match rooms, server-authoritative timers, WebSocket events, reconnects, anti-cheat review and moderation.
7. **Global scale:** localization, regional payment routing, observability, rate limits, queues, backups, disaster recovery and capacity tests.

Suggested data domains: users/profiles, consent, missions, briefs, rubrics, attempts, submissions, QA reports, XP ledger, achievements, cohorts, matches, match events, clients, quotes, payments, webhook events, assignments, revisions, approvals, disputes, payouts, commission ledger, laptop fund ledger, certificates, portfolio items, instructors, media registry, referrals, sponsor reports and audit events.

Every payment and reward event must be idempotent. Financial ledgers are append-only and reconciled; do not treat a mutable balance field as the sole source of truth.

## 7. Non-negotiable product rules

- Smartphone-first at entry, responsive on low-cost Android devices and constrained networks.
- 99% visual / 1% text is a design target, not an accessibility excuse: essential instructions, captions, alt text, consent and safety information remain available.
- All core lessons are visual demonstrations; no talking-head-only videos.
- A lesson is not complete until the learner performs the action.
- A design is not approved because an AI says it is good.
- A paid job is not funded because a receipt screenshot was uploaded.
- A payout is not complete until the provider confirms it.
- A laptop is not awarded until the funding reserve is sufficient and the award is approved.
- No public use of learner faces, names, work or testimonials without explicit consent.
- Protect minors; define age eligibility, safeguarding, moderation and guardian-consent rules before admitting underage users.
- Do not market guaranteed income, guaranteed jobs, guaranteed laptop awards or guaranteed mastery.
- Maintain backups, audit logs, security tests, incident response and a rollback path.

## 8. Launch strategy toward one million learners

Treat one million by end-2028 as a north-star target. Prove retention, outcomes, unit economics and job supply before buying large-scale acquisition.

**Stage A — closed pilot:** 25–50 learners, 10–15 briefs, manual client review, no unverified earnings claims.  
**Stage B — validated cohort:** 100–500 learners, all 50 briefs, reliable progress tracking, creator portfolios and a small set of funded SME briefs.  
**Stage C — regional expansion:** 1,000–10,000 learners, repeatable sponsor partnerships, localized support, quality sampling and audited payout operations.  
**Stage D — national scale:** 10,000–100,000 learners, creator quality assurance, regional operations, job demand forecasting and capacity planning.  
**Stage E — global scale:** pursue 100,000–1,000,000 only after retention, safety, moderation, economics and infrastructure are proven at each preceding stage.

Track: activation, first-mission completion, day-7/day-30 retention, 50-brief graduation, rubric quality, revision rate, client approval rate, time-to-payout, repeat client rate, learner income actually paid, complaint/dispute rate, laptop reserve funded, cost per activated learner and contribution margin.

## 9. Definition of done for the next product phase

- [ ] 50 unique briefs and rubrics are authored and reviewed.
- [ ] Every lesson has a visual demonstration and immediate action.
- [ ] Mission progress, XP and rewards persist across devices and sessions.
- [ ] A learner can create and publish a consent-controlled portfolio.
- [ ] QA checks show evidence, limitations and repair steps.
- [ ] Client jobs cannot enter production without verified funding.
- [ ] Human approval and dispute paths exist before payout.
- [ ] Career tiers and money rules are published and financially modelled.
- [ ] Laptop reserve has an auditable ledger and funded-only award policy.
- [ ] Multiplayer is load-tested, moderated and server-authoritative before public launch.
- [ ] Accessibility, privacy, safeguarding, security and recovery tests pass.
- [ ] Production rollout is staged, monitored and reversible.

This blueprint is a product contract. It is not a claim that these future services are already implemented or that the proposed earning figures are guaranteed.
