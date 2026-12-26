const A = Academy, $ = s => document.querySelector(s), N = n => Math.round(n).toLocaleString();
let S = { paid: false, done: [], pass: [], cash: 0, fee: 20, jobs: {}, demoUnlock: false };
try { Object.assign(S, JSON.parse(localStorage.emac2 || '{}')); } catch (e) {}
const save = () => {
  try { localStorage.emac2 = JSON.stringify(S); } catch (e) {}
  $('#stars').textContent = S.pass.length; $('#cash').textContent = N(S.cash);
};
const jobsOpen = () => S.demoUnlock || S.pass.length >= A.PROJECTS_TO_UNLOCK;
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

const episodeCard = () => `<div class="card step"><div class="big">${Story.HERO.face}📱</div><div style="flex:1"><b>Episode 1: Lights Off</b><div class="m">${Story.HERO.intro}</div></div><button class="g" onclick="episode()">▶️</button></div>`;

function episode() {
  stop(); const first = Story.EPISODE_1[0];
  $('#v').innerHTML = `<div class="card" style="text-align:center"><button class="ghost" style="float:left" onclick="show('learn')">←</button><b>Episode 1: Lights Off</b>
    <div style="clear:both;padding-top:14px"><div id="prop" style="font-size:44px">${first[3]}</div><div id="face" style="font-size:110px">${first[0]}</div><b id="who">${first[1]}</b><p id="line" style="min-height:66px;margin-top:6px"></p></div>
    <div class="bar"><i id="p" style="width:0"></i></div><button onclick="playEpisode()">▶️ Play with voice</button></div>`;
  scrollTo(0, 0);
}
async function playEpisode() {
  stop(); const me = run;
  for (let i = 0; i < Story.EPISODE_1.length; i++) {
    const [face, who, line, prop] = Story.EPISODE_1[i];
    $('#face').textContent = face; $('#who').textContent = who; $('#line').textContent = line; $('#prop').textContent = prop;
    $('#face').animate([{ transform: 'scale(.6) rotate(-8deg)' }, { transform: 'scale(1)' }], 400);
    $('#p').style.width = (i + 1) / Story.EPISODE_1.length * 100 + '%';
    await say(line); if (me !== run) return;
  }
  project(0, true); // action straight after the video
}

let track = 0;
const V = {
  learn() {
    if (!S.paid) return episodeCard() + `<div class="card" style="text-align:center"><div style="font-size:70px">🎟️</div><h2>₦${N(A.ENTRY_FEE)} once</h2>
      <p>🎬 500 lessons · 🛠️ 500 projects</p><p class="m">Paid work only after ${A.PROJECTS_TO_UNLOCK} projects, and only when a client pays. Not guaranteed.</p>
      <div class="row" style="justify-content:center"><button class="g" onclick="S.paid=true;show('learn')">Simulate payment (demo)</button></div></div>`;
    const list = A.lessons.filter(l => l.client === track);
    const next = A.lessons.find(l => !S.pass.includes(l.id));
    return episodeCard() + `<div class="card">📁 <b>${S.pass.length}</b>/500<div class="bar"><i style="width:${S.pass.length / 5}%"></i></div>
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
  }
};
function show(t) {
  stop(); $('#v').innerHTML = V[t](); [...$('#nav').children].forEach(b => b.classList.toggle('sel', b.dataset.t === t));
  if (t === 'laptop') loan(); save(); scrollTo(0, 0);
}

function lesson(id) {
  stop(); const l = A.lessons[id];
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
  $('#res').textContent = r.map(x => A.CONTROLS[x.key][0] + (x.ok ? '✔' : '✖')).join(' ');
  const passed = r.every(x => x.ok);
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
[['learn', '🎬', 'Learn'], ['jobs', '💼', 'Jobs'], ['levels', '🪜', 'Levels'], ['laptop', '💻', 'Laptop']].forEach(([t, i, n]) => {
  const b = document.createElement('button'); b.dataset.t = t; b.innerHTML = i + '<small>' + n + '</small>'; b.onclick = () => show(t); $('#nav').append(b);
});
show('learn');
