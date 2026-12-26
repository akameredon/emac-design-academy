# eMac Design Academy (prototype)

Smartphone AI design school: 500 short animated lessons with voiceover, a design project after each,
client jobs, levels and a laptop loan calculator.

Run: open `index.html` in a browser. Test: `node --test` (Node 18+).

## Story and sharing
Episode 1 (`js/story.js`) is a free tragic comedy that leads straight into a challenge. Passing any project
gives a downloadable image and a caption to post. Episode 2 is not written yet.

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
