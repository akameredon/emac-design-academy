/* Home, story season player, and the learner's profile. */
let lang = 'en';
const episodes = () => [{ title: 'Lights Off', bg: 'linear-gradient(#1d3557,#0b0b16)',
  lines: Story.EPISODE_1.map((l, i) => [...l, Season.EPISODE_1_PCM[i]]) }, ...Season.LATER];

V.home = () => {
  const next = Academy.lessons.find(l => !S.pass.includes(l.id));
  const completed = S.pass.length;
  const wins = (S.wins || []).length;
  const streak = S.streak || 0;
  return `${S.privacyAccepted ? '' : `<div class="card privacy-card" role="region" aria-label="Privacy and age notice"><b>Privacy and safe play</b><p class="m">Your progress stays in this browser. No real payments are processed. Players under 18 should use this prototype with a parent or guardian.</p><label class="consent-row"><input id="analyticsConsent" type="checkbox"> Use optional local activity tracking</label><div class="row"><button class="g" onclick="acceptPrivacy(false)">✓ I am 18 or older</button><button class="ghost" onclick="acceptPrivacy(true)">Guardian approved</button></div></div>`}
  <div class="card dashboard-hero">
    <div><p class="eyebrow">Your design journey</p><h1>${completed ? 'Keep your momentum.' : 'Ready to start?'}</h1><p class="m">${completed ? `${completed} projects complete · ${wins} battles won` : 'Learn one design skill, complete a project, and build a real portfolio.'}</p></div>
    <div class="progress-ring" style="--progress:${Math.min(100, completed / 5)}%"><b>${completed}</b><small>/500</small></div>
  </div>
  <div class="card continue-card">${next ? `<div class="step"><div class="big">${next.icon}</div><div style="flex:1"><span class="m">Continue learning</span><b>${next.name}</b><div class="m">${next.title}</div></div></div><button class="g wide" onclick="recordPlay();logEvent('lesson_started',{id:${next.id}});lesson(${next.id})">Continue lesson →</button>` : `<div class="step"><div class="big">🏆</div><div><b>All 500 lessons complete</b><div class="m">Move into the arena or save a new portfolio piece.</div></div></div>`}</div>
  <div class="dashboard-grid">
    <div class="card metric"><span>🔥</span><b>${streak}</b><small>day streak</small></div>
    <div class="card metric"><span>🛠️</span><b>${completed}</b><small>projects</small></div>
    <div class="card metric"><span>⚔️</span><b>${wins}</b><small>battles</small></div>
  </div>
  <div class="grid">${[['✦', 'AI design lessons', "show('learn')"], ['⚔️', 'Design Arena', "show('play')"], ['🎨', 'Design Studio', 'openStudio(blank())'], ['▧', 'Create a visual brief', "show('learn')"]].map(([i, n, go]) => `<button class="tile" onclick="${go}"><div class="big">${i}</div><b>${n}</b></button>`).join('')}</div>`;
};

V.story = () => `<div class="card row">🗣️ ${[['en', 'English'], ['pcm', 'Pidgin']].map(([k, n]) => `<button class="ghost ${lang === k ? 'on' : ''}" onclick="lang='${k}';show('story')">${n}</button>`).join('')}<button class="ghost" onclick="muted=!muted;this.textContent=muted?'🔇':'🔊'">${muted ? '🔇' : '🔊'}</button></div>
  ${episodes().map((e, i) => `<div class="card step" style="background:${e.bg}"><div class="big">${e.lines[0][0]}</div><div style="flex:1"><div class="m">Episode ${i + 1}</div><b>${e.title}</b></div><button class="g" aria-label="Play episode ${i + 1}" onclick="playSeason(${i})">▶️</button></div>`).join('')}
  <h3 style="margin:14px 0 8px">⚔️ Client battles</h3>${Bosses.map((b, i) => `<div class="card step"><div class="big">${b.face}</div><div style="flex:1"><b>${b.name}</b><div class="m">${b.level} · ⏱ ${b.secs}s · pass ${b.pass}</div></div><button onclick="openStudio(Bosses[${i}].doc,Bosses[${i}])">${(S.wins || []).includes(i) ? '🏆' : '⚔️'}</button></div>`).join('')}`;

function playSeason(n) {
  stop(); stopBattle(); const e = episodes()[n];
  $('#v').innerHTML = `<div class="card stage" style="background:${e.bg}"><button class="ghost" onclick="show('story')">←</button> <b>Episode ${n + 1}: ${e.title}</b>
    <div id="prop" class="prop">${e.lines[0][3]}</div><div id="face" class="face">${e.lines[0][0]}</div><div class="bubble"><b id="who">${e.lines[0][1]}</b><p id="line">Press play.</p></div>
    <div class="bar"><i id="p" style="width:0"></i></div><div id="act" class="row"><button class="g" onclick="runScene(${n})">▶️ Play</button></div></div>`;
  scrollTo(0, 0);
}
async function runScene(n) {
  stop(); const me = run, e = episodes()[n]; $('#act').innerHTML = '';
  let typing;
  for (let i = 0; i < e.lines.length; i++) {
    const [face, who, en, prop, pcm] = e.lines[i], text = lang === 'pcm' ? pcm : en, line = $('#line');
    $('#face').textContent = face; $('#who').textContent = who; $('#prop').textContent = prop;
    $('#face').animate([{ transform: 'scale(.4) rotate(-20deg)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 500);
    if (/Oga|😱|!/.test(who + face + text)) { sfx('drama'); $('#v').animate([0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 400); }
    clearInterval(typing); let k = 0; line.textContent = '';
    typing = setInterval(() => { line.textContent = text.slice(0, ++k); if (k >= text.length || me !== run) clearInterval(typing); }, 28);
    $('#p').style.width = (i + 1) / e.lines.length * 100 + '%';
    await say(text); if (me !== run) return;
    line.textContent = text;
  }
  if (!e.choice) return project(0, true);
  $('#act').innerHTML = `<b style="width:100%">What should Tobe do?</b>` + e.choice.map((c, i) => `<button onclick="choose(${n},${i})">${c[0]}</button>`).join('');
}
function choose(n, i) {
  const e = episodes()[n]; sfx('tap'); $('#line').textContent = e.choice[i][1]; $('#who').textContent = 'Narrator';
  $('#act').innerHTML = `<button class="g" onclick="openStudio(Bosses[${e.boss}].doc,Bosses[${e.boss}])">⚔️ Save the day: ${Bosses[e.boss].name}</button>`;
}

V.me = () => {
  const wins = (S.wins || []).length, xp = S.pass.length * 10 + wins * 100;
  const ranks = [[0, '🐣 Rookie'], [50, '✏️ Apprentice'], [200, '🎨 Designer'], [600, '🔥 Pro'], [2000, '👑 Master']];
  const rank = ranks.filter(r => xp >= r[0]).pop()[1];
  const badges = [['🎯', 'First project', S.pass.length >= 1], ['🖐️', 'Five projects', S.pass.length >= 5], ['⚔️', 'First battle', wins >= 1], ['🧐', 'Beat Oga', (S.wins || []).includes(3)], ['📁', '50 projects', S.pass.length >= 50]];
  const accountCard = Account ? `<div class="card account-card"><div class="step"><div class="big">👤</div><div style="flex:1"><b>${Account.name}</b><div class="m">${Account.email}</div></div><span class="pill">Signed in</span></div><p id="accountMessage" class="m">Progress sync is active.</p><div class="row"><button class="g" onclick="saveAccount()">Save progress</button><button class="ghost" onclick="logoutAccount()">Sign out</button></div></div>` : `<div class="card account-card"><b>☁️ Create an account</b><p class="m">Save progress across devices. Progress from this browser can be moved to your account.</p><input id="accountName" class="field" maxlength="14" placeholder="Display name" aria-label="Display name"><input id="accountEmail" class="field" type="email" autocomplete="email" placeholder="Email address" aria-label="Email address"><input id="accountPassword" class="field" type="password" autocomplete="current-password" minlength="8" placeholder="Password (8+ characters)" aria-label="Password"><div class="row"><button class="g" onclick="registerAccount()">Create account</button><button class="ghost" onclick="loginAccount()">Sign in</button></div><p id="accountMessage" class="m" aria-live="polite"></p></div>`;
  return `<div class="card" style="text-align:center"><div style="font-size:54px">${rank.split(' ')[0]}</div><h2>${rank.slice(rank.indexOf(' ') + 1)}</h2><div>${xp} XP</div></div>
    ${accountCard}
    <div class="card"><b>🏅 Badges</b><div>${badges.map(b => `<span class="pill ${b[2] ? '' : 'lock'}">${b[0]} ${b[1]}</span>`).join('')}</div></div>
    <div class="card"><b>🗺️ Skill map</b><div class="map">${Academy.SKILLS.map((s, i) => { const c = S.pass.filter(id => id % 25 === i).length; return `<span title="${s[1]}: ${c}/20" style="opacity:${c ? 1 : .3}">${s[0]}<small>${c}</small></span>`; }).join('')}</div></div>
    <div class="card"><b>🖼️ Portfolio</b><div class="grid" style="margin-top:8px">${(S.portfolio || []).map((d, i) => `<img alt="Saved design ${i + 1}" src="${png(d)}" style="width:100%;border-radius:10px" onclick="openStudio(S.portfolio[${i}])">`).join('') || '<span class="m">Win a battle or save a design.</span>'}</div></div>
    ${S.analyticsEnabled ? `<div class="card"><b>📊 Recent local activity</b>${(S.activity || []).slice(0, 5).map(a => `<div class="activity-row"><span>${a.name.replaceAll('_',' ')}</span><small>${new Date(a.at).toLocaleDateString()}</small></div>`).join('') || '<p class="m">Activity will appear here as you play.</p>'}<button class="ghost" onclick="S.analyticsEnabled=false;save();show('me')">Disable activity tracking</button></div>` : `<div class="card"><b>📊 Optional activity</b><p class="m">Local activity tracking is off. Enable it to remember recent views and project attempts on this device.</p><button class="ghost" onclick="S.analyticsEnabled=true;save();logEvent('analytics_enabled');show('me')">Enable local activity</button></div>`}
    <div class="row"><button class="ghost" onclick="show('learn')">✦ Continue AI design learning</button><button class="ghost" onclick="openStudio(blank())">🎨 Open Design Studio</button></div>`;
};

$('#nav').innerHTML = '';
[['home', '🏠', 'Home'], ['play', '⚔️', 'Play'], ['story', '🎭', 'Story'], ['learn', '🎬', 'Learn'], ['studio', '🎨', 'Studio'], ['referrals', '🤝', 'Invite'], ['animations', '✨', 'Motion'], ['gamified', '🎮', '2027 UI'], ['editor', '✍️', 'Missions'], ['me', '🏆', 'Me']].forEach(([t, i, n]) => {
  const b = document.createElement('button'); b.dataset.t = t; b.innerHTML = i + '<small>' + n + '</small>';
  b.setAttribute('aria-label', n);
  b.onclick = () => {
    leaveArena();
    if (t === 'studio') openStudio(blank());
    else if (t === 'gamified') location.href = 'gamified.html';
    else show(t);
  }; $('#nav').append(b);
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
const referralParam = new URLSearchParams(location.search).get('ref');
if (referralParam) applyReferralCode(referralParam);
show(new URLSearchParams(location.search).has('room') ? 'play' : 'home');
loadAccount();
