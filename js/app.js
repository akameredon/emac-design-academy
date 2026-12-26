const A = Academy, $ = s => document.querySelector(s), N = n => Math.round(n).toLocaleString();

window.emacRealtimeReady = fetch('/api/runtime-config')
  .then(response => response.ok ? response.json() : null)
  .then(config => config && config.configured && window.supabase && window.supabase.createClient
    ? window.supabase.createClient(config.url, config.publishableKey, { realtime: { params: { eventsPerSecond: 12 } } })
    : null)
  .catch(() => null);
let S = {
  paid: false, done: [], pass: [], cash: 0, fee: 20, jobs: {},
  demoUnlock: false, privacyAccepted: false, guardianApproved: false,
  analyticsEnabled: false, activity: [], lastPlayed: null, streak: 0,
  referralCode: '', referrals: [], referralEarnings: 0
};
try { Object.assign(S, JSON.parse(localStorage.emac2 || '{}')); } catch (e) {}
let Account = null, accountSaveTimer = null;
const save = () => {
  try { localStorage.emac2 = JSON.stringify(S); } catch (e) {}
  $('#stars').textContent = S.pass.length; $('#cash').textContent = N(S.cash);
  if (Account) {
    clearTimeout(accountSaveTimer);
    accountSaveTimer = setTimeout(() => saveAccount(), 500);
  }
};
function announce(message) {
  const region = $('#status');
  if (region) region.textContent = message;
}
const jobsOpen = () => S.demoUnlock || S.pass.length >= A.PROJECTS_TO_UNLOCK;
function logEvent(name, detail = {}) {
  if (!S.analyticsEnabled) return;
  S.activity = [{ name, detail, at: new Date().toISOString() }, ...(S.activity || [])].slice(0, 100);
  save();
}
function recordPlay() {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (S.lastPlayed !== today) S.streak = S.lastPlayed === yesterday ? (S.streak || 0) + 1 : 1;
  S.lastPlayed = today;
  save();
}
function party() {
  for (let i = 0; i < 20; i++) {
    const c = document.createElement('div'); c.className = 'confetti'; c.textContent = ['⭐', '🎉', '💚'][i % 3];
    c.style.left = Math.random() * 100 + 'vw'; c.style.animationDelay = Math.random() * .6 + 's';
    document.body.append(c); setTimeout(() => c.remove(), 2800);
  }
}

/* One flyer renderer for both the animation and the project. */
function paint(el, lesson, s) {
  const bg = { grey: ['#777', '#999'], dark: ['#14142b', '#fff'], light: ['#fff7ea', '#222'] }[s.bg];
  const accent = { grey: '#8c8c8c', gold: '#ffc83d', green: '#35d07f', red: '#ff5d6c' }[s.accent];
  const c = lesson.content, items = s.align === 'left' ? 'flex-start' : s.align === 'right' ? 'flex-end' : 'center';
  if (!el.firstChild) el.innerHTML = '<div data-p="photo"></div><div data-p="head"></div><div data-p="detail"></div><div data-p="action"></div><div data-p="extra">💥 ✨ WOW!! 🔥 %%% ✨ 💥</div>';
  Object.assign(el.style, { background: bg[0], color: bg[1], alignItems: items, textAlign: s.align,
    gap: s.gap === 'airy' ? '20px' : '2px', padding: s.margin === 'safe' ? '24px' : '0' });
  const q = p => el.querySelector(`[data-p=${p}]`);
  q('photo').textContent = c.emoji;
  q('photo').style.cssText = `font-size:${{ none: 0, small: 40, big: 90 }[s.photo]}px;line-height:1.1;opacity:${s.photo === 'none' ? 0 : 1}`;
  q('head').textContent = c.headline;
  q('head').style.cssText = `font-size:${{ small: 20, big: 34, huge: 46 }[s.head]}px;line-height:1.1;font-weight:${s.weight === 'bold' ? 900 : 300};text-transform:${s.caps === 'UPPER' ? 'uppercase' : 'none'};color:${s.accent === 'grey' ? bg[1] : accent}`;
  q('detail').textContent = c.detail;
  q('detail').style.cssText = `font-size:17px;font-weight:${s.weight === 'bold' ? 700 : 300}`;
  q('action').textContent = c.action;
  q('action').style.cssText = `font-size:17px;font-weight:700;order:${s.order === 'action top' ? -1 : 0};` +
    (s.button === 'button' ? `background:${accent};color:#111;padding:9px 22px;border-radius:99px` : '');
  q('extra').style.cssText = `font-size:${s.extra === 'clean' ? 0 : 20}px;opacity:${s.extra === 'clean' ? 0 : 1};order:1`;
  // "mixed" alignment: every piece starts somewhere different.
  if (s.align === 'mixed') ['flex-start', 'flex-end', 'center', 'flex-start', 'flex-end'].forEach((a, i) => { el.children[i].style.alignSelf = a; });
}

let run = 0;
function stop() { run++; window.speechSynthesis && speechSynthesis.cancel(); }
function say(text) {
  return new Promise(resolve => {
    const min = text.length * 65 + 800;
    if (!window.speechSynthesis) return setTimeout(resolve, min);
    const u = new SpeechSynthesisUtterance(text), start = Date.now();
    u.rate = .95;
    u.onend = () => setTimeout(resolve, Math.max(500, 2500 - (Date.now() - start)));
    u.onerror = () => setTimeout(resolve, min);
    speechSynthesis.speak(u); setTimeout(resolve, min * 2);
  });
}

let track = 0;
const V = {
  learn() {
    if (!S.paid) return `<div class="card" style="text-align:center"><div style="font-size:70px">🎟️</div><h2>₦${N(A.ENTRY_FEE)} once</h2>
      <p>🎬 500 lessons · 🛠️ 500 projects</p><p class="m">Paid work only after ${A.PROJECTS_TO_UNLOCK} projects, and only when a client pays. Not guaranteed.</p>
      <div class="row" style="justify-content:center"><button class="g" onclick="S.paid=true;show('learn')">Simulate payment (demo)</button></div></div>`;
    const list = A.lessons.filter(l => l.client === track);
    const next = A.lessons.find(l => !S.pass.includes(l.id));
    return `<div class="card">📁 <b>${S.pass.length}</b>/500<div class="bar"><i style="width:${S.pass.length / 5}%"></i></div>
      <div id="publishedMissions"></div>
      ${next ? `<button class="g" onclick="lesson(${next.id})">▶️ Continue</button>` : '🏆'}</div>
      <div class="row" style="flex-wrap:nowrap;overflow-x:auto;margin-bottom:10px">${A.CLIENTS.map((c, i) => `<button class="ghost ${i === track ? 'on' : ''}" aria-label="${c[1]}" style="font-size:24px" onclick="track=${i};show('learn')">${c[0]}</button>`).join('')}</div>
      <p style="margin-bottom:8px"><b>${A.CLIENTS[track][1]}</b></p><div class="grid">${list.map(l => `<button class="tile" onclick="lesson(${l.id})"><div class="big">${l.icon}</div><b>${l.name}</b><div>${S.pass.includes(l.id) ? '✅' : S.done.includes(l.id) ? '⭐' : '▶️'}</div></button>`).join('')}</div>`;
  },
  jobs() {
    const open = jobsOpen();
    const J = [['🎂', 'Cake shop flyer', 20000, 20], ['⛪', 'Event poster', 15000, 15], ['🏷️', 'Product label', 10000, 10]];
    return `<div class="card row">Platform share ${[15, 20].map(f => `<button class="ghost ${S.fee === f ? 'on' : ''}" onclick="S.fee=${f};show('jobs')">${f}%</button>`).join('')}</div>
    ${open ? '' : `<div class="card">🔒 ${S.pass.length}/${A.PROJECTS_TO_UNLOCK} projects <button class="ghost" onclick="S.demoUnlock=true;show('jobs')">Unlock for demo</button></div>`}
    ${J.map((j, i) => { const st = S.jobs[i] || 0, m = A.split(j[2], S.fee, j[3]); return `<div class="card ${open ? '' : 'lock'}"><div class="step"><div class="big">${j[0]}</div><div><b>${j[1]}</b><div>🔒 client paid ₦${N(j[2])} · 👥 ${j[3]} approved</div></div></div>
      <div class="row">🏫 ₦${N(m.platform)} · 👤 <b>₦${N(m.each)}</b> each</div>
      <div class="row">${['📤 Submit', '✅ Client approves', '💸 Paid'].map((t, n) => `<button class="${n === st ? 'g' : 'ghost'}" ${!open || n !== st || n === 2 ? 'disabled' : ''} onclick="job(${i},${m.each})">${t}</button>`).join('')}</div></div>`; }).join('')}`;
  },
  levels() {
    const R = [['🌱', 'Learner', '50 practice projects', '₦1,000 entry'], ['🥉', 'Level 1', '100 designs', '₦5,000 / design'], ['🥈', 'Level 2 💻', '200 designs', '₦8,000 / design'], ['🥇', 'Level 3 Senior', '300 designs', '₦10,000 / design*'], ['👑', 'Master', '500 designs', '₦15,000 / design'], ['🎬', 'Creator', '2,000+ designs', 'Paid per view'], ['🧑🏾‍🏫', 'Specialist', 'Teach others', 'Paid per learner']];
    return R.map((r, i) => `<div class="card step ${i ? 'lock' : ''}"><div class="big">${r[0]}</div><div><b>${r[1]}</b><div>🎯 ${r[2]}</div><div style="color:var(--y)">${r[3]}</div></div></div>`).join('') + '<div class="m">*To confirm. Target prices, paid only when a client pays.</div>';
  },
  laptop() {
    return `<div class="card" style="text-align:center"><div style="font-size:80px">💻</div><div class="m">After 50 projects · a loan, not a gift</div></div>
    <div class="card">💻 Price ₦<b id="lp"></b><input id="a" type="range" min="100000" max="600000" step="10000" value="250000" oninput="loan()">
    📤 Paid jobs per month <b id="lj"></b><input id="b" type="range" min="1" max="40" value="10" oninput="loan()">
    ✂️ Kept for repayment <b id="lr"></b>%<input id="c" type="range" min="10" max="50" step="5" value="25" oninput="loan()">
    <div class="row">👤 Take home <b id="lt"></b></div><div class="row">⏳ Paid off in <b id="lm"></b></div><div class="m">Example at ₦5,000 per job. Laptop price is a placeholder.</div></div>`;
  },
  roadmap() {
    const phases = [
      ['0–3 months', 'Prove fun', '100 players · 40 missions', '25% return after 7 days'],
      ['3–6 months', 'Prove skill', 'Accounts · analytics · review', 'Blind judges see clear improvement'],
      ['6–12 months', 'Prove money', '50 real jobs · payments', '90% accepted · positive unit economics'],
      ['Year 2', 'Win Nigeria', 'Campus leagues · business clients', '100,000 monthly players · $1m revenue'],
      ['Years 3–4', 'Expand in Africa', 'Languages · local payments · mentors', '$20m yearly revenue'],
      ['Years 5–8', 'Go global', 'More skills · employer marketplace', '$200m yearly revenue']
    ];
    return `<div class="card"><b>🗺️ eMac Academy roadmap</b><div class="m" style="margin-top:6px">$200m yearly revenue is a planning target, not a promise. Investor multiples are assumptions, not market quotes.</div></div>
      ${phases.map((p,i)=>`<div class="card step"><div class="big">${i+1}</div><div><b>${p[0]} · ${p[1]}</b><div>${p[2]}</div><div class="m">Gate: ${p[3]}</div></div></div>`).join('')}
      <div class="card"><b>🚀 First-sprint priorities</b><ol style="padding-left:20px;margin-top:8px"><li>Host on HTTPS and monitor errors</li><li>Rejoin dropped connections</li><li>Add rate limits and nickname filtering</li><li>Add age gate and privacy notice</li><li>Track consented 1/7-day returns</li><li>Let designers publish missions</li><li>Test on real low-cost phones</li><li>Block merges with failing tests</li></ol></div>
      <a class="wide" href="docs/roadmap.md" style="display:block;text-align:center;text-decoration:none"><button class="wide">📄 Open full developer roadmap</button></a>`;
  },
  referrals() {
    if (!Account) return `<div class="card"><h2>eMac Referral Network</h2><p class="m">Sign in or create a learner account before generating or applying a referral code.</p><button class="g" onclick="show('me')">Sign in / Create account</button></div>`;
    const code = ensureReferralCode();
    const tier = referralTier();
    const link = `${location.origin}${location.pathname}?ref=${encodeURIComponent(code)}`;
    const referrals = S.referrals || [];
    return `<div class="card referral-hero ai-card"><div class="ai-orb" aria-hidden="true"><span>↗</span></div><p class="eyebrow">eMac Referral Network</p><h1>Grow together.</h1><p>Invite designers. You may earn a platform success share only after a referred member completes and receives approval and payment for real client work.</p><div class="referral-tier"><span>${tier.name}</span><b>${tier.rate}% success share</b></div></div>
      <div class="card"><b>Your referral link</b><label for="referralLink" class="sr-only">Referral link</label><input id="referralLink" class="field referral-link" readonly value="${link}">
      <div class="row"><button class="g" onclick="copyReferralLink()">📋 Copy invite</button><button class="ghost" onclick="shareReferral()">📲 Share invite</button></div></div>
      <div class="dashboard-grid referral-metrics"><div class="card metric"><span>👥</span><b>${referrals.length}</b><small>joined</small></div><div class="card metric"><span>✅</span><b>${referrals.filter(r=>r.qualified).length}</b><small>qualified</small></div><div class="card metric"><span>₦</span><b>${N(S.referralEarnings || 0)}</b><small>success earned</small></div></div>
      <div class="card"><b>Referral ladder</b>${REFERRAL_TIERS.map(t=>`<div class="tier-row ${t.name === tier.name ? 'active' : ''}"><span>${t.minimum <= S.pass.length ? '✅' : '🔒'} ${t.name}</span><b>${t.rate}%</b><small>${t.minimum} projects</small></div>`).join('')}</div>
      <div class="card"><b>Apply a referral code</b><p class="m">Use only a genuine invitation from someone you know.</p><input id="referralCodeInput" class="field" maxlength="16" placeholder="EMAC..." aria-label="Referral code"><div class="row"><button class="g" onclick="registerReferral()">Apply code</button></div><p id="referralMessage" class="m" aria-live="polite"></p></div>
      <p class="m">Referral shares are not guaranteed, are never paid for practice projects or sign-ups, and require approved, client-funded work.</p>`;
  },
  animations() {
    const items = [
      ['hover-card-lift', 'Lift', 'Cards rise and glow'],
      ['hover-underline-center', 'Underline', 'Links reveal from center'],
      ['hover-3d-tilt', '3D Tilt', 'Depth follows intent'],
      ['hover-glow-pulse', 'Glow Pulse', 'Signal without seizure'],
      ['hover-image-zoom', 'Image Zoom', 'Media moves softly'],
      ['hover-border-trace', 'Border Trace', 'Edges animate around'],
      ['hover-neon', 'Neon', 'High-energy accent'],
      ['hover-ripple', 'Ripple', 'Pressed action response'],
      ['hover-shine', 'Shine', 'Light crosses the surface'],
      ['hover-text-wave', 'Text Wave', 'Typography gains rhythm'],
      ['hover-magnetic', 'Magnetic', 'Pointer attraction'],
      ['hover-icon-bounce', 'Icon Bounce', 'Friendly movement']
    ];
    return `<div class="card motion-intro ai-card"><p class="eyebrow">60fps motion library</p><h1>Hover Showcase</h1><p class="m">GPU-friendly transform, opacity, and shadow patterns for every surface.</p></div>
      <div class="motion-grid">${items.map(([className,title,copy],i)=>`<article class="${className} motion-card"><div class="motion-number">${String(i+1).padStart(2,'0')}</div><div class="motion-icon">${['↗','_','◇','✦','◉','⌁','⚡','●','◆','Aa','◎','⬆'][i]}</div><h2>${title}</h2><p>${copy}</p></article>`).join('')}</div>
      <div class="card ai-card"><p class="eyebrow">Stagger entrance</p><div class="stagger-demo">${['Build','Play','Earn','Repeat'].map((word,i)=>`<span style="--i:${i}">${word}</span>`).join('')}</div></div>`;
  },
  editor() {
    return `<div class="card"><b>✍️ Mission editor</b><p class="m">Create original lesson missions separately from the 500 template lessons.</p><div id="missionList"></div></div>
      <div class="card"><label for="missionTitle">Mission title</label><input id="missionTitle" class="field" maxlength="80" placeholder="Bold headline for a local bakery">
      <label for="missionClient">Client type</label><input id="missionClient" class="field" maxlength="60" placeholder="Bakery">
      <label for="missionSkill">Design skill</label><input id="missionSkill" class="field" maxlength="60" placeholder="Visual hierarchy">
      <label for="missionHeadline">Headline</label><input id="missionHeadline" class="field" maxlength="80" placeholder="Fresh Cakes">
      <label for="missionDetail">Supporting detail</label><input id="missionDetail" class="field" maxlength="120" placeholder="Birthdays and weddings">
      <label for="missionAction">Call to action</label><input id="missionAction" class="field" maxlength="40" placeholder="Order now">
      <label for="missionVoice">Voiceover lines, one per line</label><textarea id="missionVoice" class="field" rows="5" maxlength="3000" placeholder="Explain the problem&#10;Show the design fix&#10;Ask the learner to try"></textarea>
      <div class="row"><button class="g" onclick="saveMission('published')">Publish mission</button><button class="ghost" onclick="saveMission('draft')">Save draft</button></div><p id="missionMessage" class="m" aria-live="polite"></p></div>`;
  }
};
function show(t) {
  recordPlay();
  logEvent('view_' + t);
  stop(); if (typeof stopBattle === 'function') stopBattle(); $('#v').innerHTML = V[t](); [...$('#nav').children].forEach(b => {
    const selected = b.dataset.t === t;
    b.classList.toggle('sel', selected);
    b.setAttribute('aria-current', selected ? 'page' : 'false');
  });
  if (t === 'laptop') loan(); save(); scrollTo(0, 0);
  if (t === 'editor') loadMissionEditor();
  if (t === 'learn') loadPublishedMissions();
  if (t === 'referrals') loadReferralSummary();
}

async function loadPublishedMissions() {
  try {
    const response = await fetch('api/missions/list');
    const data = await response.json();
    if (!$('#publishedMissions')) return;
    $('#publishedMissions').innerHTML = data.missions && data.missions.length ? `<h3>Community missions</h3>${data.missions.map(mission => `<div class="card mission-row"><div><b>${mission.title}</b><div class="m">${mission.skill} · ${mission.client}</div></div><button class="ghost" onclick="previewMission('${mission.id}')">Preview</button></div>`).join('')}` : '';
  } catch (e) {}
}
async function loadReferralSummary() {
  if (!Account) return;
  try {
    const data = await referralRequest('summary');
    S.referralCode = data.code;
    S.referrals = data.referrals.map(referral => ({
      code: referral.code,
      status: referral.status,
      qualified: referral.qualified,
      at: referral.createdAt
    }));
    S.referralEarnings = data.earnings;
    save();
    if ($('#v')) $('#v').innerHTML = V.referrals();
  } catch (e) {}
}
async function previewMission(id) {
  try {
    const response = await fetch('api/missions/list');
    const data = await response.json();
    const mission = (data.missions || []).find(item => item.id === id);
    if (!mission) return;
    $('#v').innerHTML = `<div class="card"><button class="ghost" onclick="show('learn')">← Lessons</button><h2 style="margin-top:12px">${mission.title}</h2><div class="m">${mission.skill} · ${mission.client}</div><div class="flyer" style="height:auto;min-height:220px;background:#14142b;color:#fff;padding:24px;margin:12px 0"><h1>${mission.headline}</h1><p>${mission.detail}</p><button class="g">${mission.action}</button></div>${(mission.voice || []).map((line,i)=>`<div class="bubble" style="margin-top:8px"><b>${i+1}</b> ${line}</div>`).join('')}</div>`;
  } catch (e) {}
}

function lesson(id) {
  stop(); stopBattle(); const l = A.lessons[id];
  $('#v').innerHTML = `<div class="card"><button class="ghost" onclick="show('learn')">←</button> <b>${l.icon} ${l.title}</b>
    <div id="fly" class="flyer" style="margin-top:8px"></div><div class="bar"><i id="p" style="width:0"></i></div>
    <div class="row"><button onclick="play(${id})">▶️ Play with voice</button><button class="ghost" onclick="stop()">⏹</button><button class="ghost" onclick="$('#cc').hidden=!$('#cc').hidden">CC</button><button class="g" id="go" ${S.done.includes(id) ? '' : 'disabled'} onclick="project(${id})">🛠️ Project</button></div>
    <div id="cc" class="m" style="margin-top:8px"></div></div>`;
  paint($('#fly'), l, A.sceneState(l, 0)); scrollTo(0, 0);
}
async function play(id) {
  stop(); const me = run, l = A.lessons[id];
  for (let i = 0; i < l.voice.length; i++) {
    paint($('#fly'), l, A.sceneState(l, i)); $('#cc').textContent = l.voice[i];
    $('#p').style.width = (i + 1) / l.voice.length * 100 + '%';
    await say(l.voice[i]); if (me !== run) return;
  }
  if (!S.done.includes(id)) S.done.push(id);
  save(); project(id); // the project opens as soon as the video ends
}

let P, current, story = false, tries = 0;
function project(id, fromStory = false) {
  stop(); current = A.lessons[id]; P = A.startState(current); story = fromStory; tries = 0;
  // Show the skill's controls plus two distractors.
  const need = Object.keys(current.target), others = Object.keys(A.CONTROLS).filter(k => !need.includes(k));
  const keys = [...need, others[id % others.length], others[(id + 5) % others.length]].sort();
  $('#v').innerHTML = `<div class="card">📋 ${current.icon} <b>${current.name}</b><br>${need.map(k => `${A.CONTROLS[k][0]} ${current.target[k]}`).join(' · ')}
    <div id="fly" class="flyer" style="margin:8px 0"></div>
    ${keys.map(k => `<div class="ctl" data-k="${k}"><span>${A.CONTROLS[k][0]}</span>${A.CONTROLS[k][1].map((v, i) => `<button class="ghost ${P[k] === v ? 'on' : ''}" onclick="pick('${k}',${i})">${v}</button>`).join('')}</div>`).join('')}
    <div class="row"><button class="g" onclick="grade()">✅ Check</button><button class="ghost" onclick="show('learn')">🏠</button><b id="res"></b></div><div id="react" style="margin-top:8px"></div><div id="next" class="row"></div><div id="result" style="margin-top:8px"></div></div>`;
  paint($('#fly'), current, P); scrollTo(0, 0);
}
function pick(k, i) {
  P[k] = A.CONTROLS[k][1][i];
  [...document.querySelectorAll(`[data-k=${k}] button`)].forEach((b, n) => b.classList.toggle('on', n === i));
  paint($('#fly'), current, P);
  $('#result').innerHTML = ''; $('#next').innerHTML = ''; $('#react').innerHTML = ''; $('#res').textContent = '';
}
function grade() {
  const r = A.check(current, P);
  const passed = r.every(x => x.ok);
  logEvent('project_checked', { lesson: current.id, passed });
  if (typeof sfx === 'function') sfx(r.every(x => x.ok) ? 'win' : 'lose');
  $('#res').textContent = r.map(x => A.CONTROLS[x.key][0] + (x.ok ? '✔' : '✖')).join(' ');
  $('#react').innerHTML = `<b>${passed ? '😲' : '🧐'} Oga Revision:</b> ${Story.reaction(passed, current.id + tries++)}`;
  $('#next').innerHTML = ''; $('#result').innerHTML = '';
  if (passed) {
    if (!S.pass.includes(current.id)) { S.pass.push(current.id); party(); }
    save();
    if (story) $('#next').innerHTML = `<div>😱 <b>To be continued…</b><p>${Story.CLIFFHANGER}</p></div>`;
    else if (current.id + 1 < A.lessons.length) $('#next').innerHTML = `<button onclick="lesson(${current.id + 1})">Next lesson ▶️</button>`;
    showResult($('#result'), current, P);
  }
}
function job(i, each) {
  const s = S.jobs[i] || 0; S.jobs[i] = s + 1;
  if (s === 1) { S.cash += each; party(); }
  show('jobs');
}
function loan() {
  const price = +$('#a').value, jobs = +$('#b').value, keep = +$('#c').value;
  const net = A.split(5000, S.fee, 1).each * jobs, pay = net * keep / 100;
  $('#lp').textContent = N(price); $('#lj').textContent = jobs; $('#lr').textContent = keep;
  $('#lt').textContent = '₦' + N(net - pay) + ' /month'; $('#lm').textContent = Math.ceil(price / pay) + ' months';
}

function acceptPrivacy(guardianApproved) {
  S.privacyAccepted = true;
  S.guardianApproved = guardianApproved;
  S.analyticsEnabled = !!($('#analyticsConsent') && $('#analyticsConsent').checked);
  save();
  if (S.analyticsEnabled) logEvent('privacy_accepted', { guardianApproved });
  announce('Privacy preferences saved.');
  show('home');
}

function readAuthSession() {
  try { return JSON.parse(localStorage.getItem('emac_supabase_session') || 'null'); } catch (_) { return null; }
}
function writeAuthSession(session) {
  if (session && session.access_token) localStorage.setItem('emac_supabase_session', JSON.stringify(session));
}
async function accountRequest(action, body = {}) {
  const send = async (name, payload, session) => fetch(`/api/account/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(session && session.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
    body: JSON.stringify(payload)
  });
  let session = readAuthSession();
  let response = await send(action, body, session);
  if (response.status === 401 && session && session.refresh_token && !['login', 'register', 'refresh'].includes(action)) {
    try {
      const refreshed = await send('refresh', { refresh_token: session.refresh_token }, null);
      if (refreshed.ok) {
        const data = await refreshed.json();
        session = data.session;
        writeAuthSession(session);
        response = await send(action, body, session);
      } else {
        localStorage.removeItem('emac_supabase_session');
      }
    } catch (_) { localStorage.removeItem('emac_supabase_session'); }
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Account request failed.');
  if (data.session && data.session.access_token) writeAuthSession(data.session);
  return data;
}
async function loadAccount() {
  try {
    Account = await accountRequest('me');
    Object.assign(S, Account.progress || {});
    try {
      const referral = await referralRequest('code');
      S.referralCode = referral.code;
    } catch (e) {}
    if (S.pendingReferral) {
      try {
        await referralRequest('register', { code: S.pendingReferral });
        S.pendingReferral = '';
      } catch (e) {}
    }
    save();
  } catch (e) { Account = null; }
}
async function registerAccount() {
  const email = $('#accountEmail').value, password = $('#accountPassword').value, name = $('#accountName').value;
  try {
    const result = await accountRequest('register', { email, password, name, progress: S });
    if (result.verificationRequired) {
      $('#accountMessage').textContent = 'Account created. Check your email to verify it, then sign in here.';
      return;
    }
    Account = result;
    Object.assign(S, Account.progress || {});
    if (S.pendingReferral) {
      try { await referralRequest('register', { code: S.pendingReferral }); S.pendingReferral = ''; } catch (e) {}
    }
    try {
      const referral = await referralRequest('code');
      S.referralCode = referral.code;
    } catch (e) {}
    save();
    $('#accountMessage').textContent = 'Account created and progress sync is active.';
    show('me');
  } catch (e) { $('#accountMessage').textContent = e.message; }
}
async function loginAccount() {
  const email = $('#accountEmail').value, password = $('#accountPassword').value;
  try {
    Account = await accountRequest('login', { email, password, progress: S });
    Object.assign(S, Account.progress || {});
    try {
      const referral = await referralRequest('code');
      S.referralCode = referral.code;
    } catch (e) {}
    save();
    $('#accountMessage').textContent = 'Signed in. Your progress is syncing.';
    show('me');
  } catch (e) { $('#accountMessage').textContent = e.message; }
}
async function saveAccount() {
  if (!Account) return;
  try {
    Account = await accountRequest('save', { name: S.name || Account.name, progress: S });
    const message = $('#accountMessage');
    if (message) message.textContent = 'Progress saved to your account.';
  } catch (e) {
    const message = $('#accountMessage');
    if (message) message.textContent = e.message;
  }
}
async function logoutAccount() {
  try { await accountRequest('logout'); } catch (e) {}
  localStorage.removeItem('emac_supabase_session');
  Account = null;
  show('me');
}

const REFERRAL_TIERS = [
  { name: 'Starter', minimum: 0, rate: 5 },
  { name: 'Level 1', minimum: 50, rate: 7 },
  { name: 'Level 2', minimum: 100, rate: 10 },
  { name: 'Level 3', minimum: 200, rate: 12 },
  { name: 'Master', minimum: 500, rate: 15 }
];

function referralTier(projects = S.pass.length) {
  return [...REFERRAL_TIERS].reverse().find(tier => projects >= tier.minimum) || REFERRAL_TIERS[0];
}

function ensureReferralCode() {
  return Account ? (S.referralCode || '') : '';
}

async function copyReferralLink() {
  const code = ensureReferralCode();
  const link = `${location.origin}${location.pathname}?ref=${encodeURIComponent(code)}`;
  try {
    await navigator.clipboard.writeText(link);
    announce('Referral link copied.');
  } catch (e) {
    const field = $('#referralLink');
    if (field) { field.value = link; field.select(); }
  }
  logEvent('referral_link_copied', { code });
}

async function shareReferral() {
  const code = ensureReferralCode();
  const link = `${location.origin}${location.pathname}?ref=${encodeURIComponent(code)}`;
  const data = { title: 'Learn design with eMac Academy', text: 'Join my eMac design journey.', url: link };
  try {
    if (navigator.share) await navigator.share(data);
    else await navigator.clipboard.writeText(link);
    announce('Referral invite shared.');
  } catch (e) {
    await copyReferralLink();
  }
  logEvent('referral_invite_shared', { code });
}

function applyReferralCode(code) {
  if (!code) return;
  S.pendingReferral = code.slice(0, 16).toUpperCase();
  save();
}

async function registerReferral() {
  const code = ($('#referralCodeInput') || {}).value.trim().toUpperCase();
  if (!code) return;
  if (!Account) { applyReferralCode(code); announce('Create an account to apply this referral.'); show('me'); return; }
  try {
    const data = await accountRequest('save', { name: S.name || Account.name, progress: S });
    const result = await referralRequest('register', { code });
    S.pendingReferral = '';
    S.referrals = [...(S.referrals || []), { code, status: 'joined', at: new Date().toISOString(), qualified: false }];
    save();
    $('#referralMessage').textContent = result.message;
  } catch (e) {
    if ($('#referralMessage')) $('#referralMessage').textContent = e.message;
  }
}

async function referralRequest(action, body = {}) {
  const session = readAuthSession();
  const response = await fetch(`/api/referrals/${action}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(session && session.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Referral request failed.');
  return data;
}

async function missionRequest(action, body = {}) {
  const session = readAuthSession();
  const response = await fetch(`/api/missions/${action}`, {
    method: action === 'list' || action === 'mine' ? 'GET' : 'POST',
    headers: { ...(action === 'list' || action === 'mine' ? {} : { 'Content-Type': 'application/json' }), ...(session && session.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
    body: action === 'list' || action === 'mine' ? undefined : JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Mission request failed.');
  return data;
}
async function loadMissionEditor() {
  if (!Account) { $('#missionList').innerHTML = '<p class="m">Sign in on your profile, then reload the mission editor.</p>'; return; }
  if (Account.role !== 'designer') { $('#missionList').innerHTML = '<p class="m">This prototype reserves mission publishing for approved designer accounts.</p>'; return; }
  try {
    const data = await missionRequest('mine');
    missionDrafts = data.missions || [];
    renderMissionList();
  } catch (e) { $('#missionList').innerHTML = `<p class="m">${e.message}</p>`; }
}
let missionDrafts = [];
function renderMissionList() {
  const target = $('#missionList');
  if (!target) return;
  target.innerHTML = missionDrafts.length ? missionDrafts.map(mission => `<div class="card mission-row"><div><b>${mission.title}</b><div class="m">${mission.skill} · ${mission.status}</div></div><div class="row"><button class="ghost" onclick="editMission('${mission.id}')">Edit</button><button class="ghost" onclick="deleteMission('${mission.id}')">Delete</button></div></div>`).join('') : '<p class="m">No missions yet. Create the first one below.</p>';
}
function editMission(id) {
  const mission = missionDrafts.find(item => item.id === id);
  if (!mission) return;
  $('#missionTitle').value = mission.title || '';
  $('#missionClient').value = mission.client || '';
  $('#missionSkill').value = mission.skill || '';
  $('#missionHeadline').value = mission.headline || '';
  $('#missionDetail').value = mission.detail || '';
  $('#missionAction').value = mission.action || '';
  $('#missionVoice').value = (mission.voice || []).join('\n');
  $('#missionStatus').value = mission.status || 'draft';
  missionEditingId = id;
  scrollTo(0, 0);
}
let missionEditingId = null;
async function saveMission(status) {
  const body = {
    id: missionEditingId,
    title: $('#missionTitle').value,
    client: $('#missionClient').value,
    skill: $('#missionSkill').value,
    headline: $('#missionHeadline').value,
    detail: $('#missionDetail').value,
    action: $('#missionAction').value,
    voice: $('#missionVoice').value.split('\n').map(line => line.trim()).filter(Boolean),
    status
  };
  try {
    const data = await missionRequest('save', body);
    missionEditingId = data.mission.id;
    $('#missionMessage').textContent = status === 'published' ? 'Mission published.' : 'Draft saved.';
    missionDrafts = [data.mission, ...missionDrafts.filter(item => item.id !== data.mission.id)];
    renderMissionList();
  } catch (e) { $('#missionMessage').textContent = e.message; }
}
async function deleteMission(id) {
  try {
    await missionRequest('delete', { id });
    missionDrafts = missionDrafts.filter(item => item.id !== id);
    renderMissionList();
  } catch (e) { $('#missionMessage').textContent = e.message; }
}
