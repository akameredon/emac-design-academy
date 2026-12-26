/* Home, story season player, and the learner's profile. */
let lang = 'en';
const episodes = () => [{ title: 'Lights Off', bg: 'linear-gradient(#1d3557,#0b0b16)',
  lines: Story.EPISODE_1.map((l, i) => [...l, Season.EPISODE_1_PCM[i]]) }, ...Season.LATER];

V.home = () => `<div class="card hero"><div class="float">🎂</div><div class="float b">💈</div><div class="float c">✨</div>
  <div style="font-size:76px">${Story.HERO.face}📱</div><h1>Design or<br>be revised.</h1><p>A tragic comedy that teaches you design.</p>
  <button class="g" style="margin-top:12px;font-size:22px" onclick="show('play')">⚔️ PLAY</button><br><button class="ghost" style="margin-top:8px" onclick="playSeason(0)">▶️ Watch episode 1</button></div>
  <div class="grid">${[['🎭', '5 episodes', "show('story')"], ['⚔️', '4 client battles', "show('story')"], ['🎨', 'Design Studio', 'openStudio(blank())'], ['🎬', '500 lessons', "show('learn')"]].map(([i, n, go]) => `<button class="tile" onclick="${go}"><div class="big">${i}</div><b>${n}</b></button>`).join('')}</div>`;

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
  return `<div class="card" style="text-align:center"><div style="font-size:54px">${rank.split(' ')[0]}</div><h2>${rank.slice(rank.indexOf(' ') + 1)}</h2><div>${xp} XP</div></div>
    <div class="card"><b>🏅 Badges</b><div>${badges.map(b => `<span class="pill ${b[2] ? '' : 'lock'}">${b[0]} ${b[1]}</span>`).join('')}</div></div>
    <div class="card"><b>🗺️ Skill map</b><div class="map">${Academy.SKILLS.map((s, i) => { const c = S.pass.filter(id => id % 25 === i).length; return `<span title="${s[1]}: ${c}/20" style="opacity:${c ? 1 : .3}">${s[0]}<small>${c}</small></span>`; }).join('')}</div></div>
    <div class="card"><b>🖼️ Portfolio</b><div class="grid" style="margin-top:8px">${(S.portfolio || []).map((d, i) => `<img alt="Saved design ${i + 1}" src="${png(d)}" style="width:100%;border-radius:10px" onclick="openStudio(S.portfolio[${i}])">`).join('') || '<span class="m">Win a battle or save a design.</span>'}</div></div>
    <div class="row">${[['jobs', '💼 Jobs'], ['levels', '🪜 Levels'], ['laptop', '💻 Laptop']].map(([k, n]) => `<button class="ghost" onclick="show('${k}')">${n}</button>`).join('')}</div>`;
};

$('#nav').innerHTML = '';
[['home', '🏠', 'Home'], ['play', '⚔️', 'Play'], ['story', '🎭', 'Story'], ['learn', '🎬', 'Learn'], ['studio', '🎨', 'Studio'], ['me', '🏆', 'Me']].forEach(([t, i, n]) => {
  const b = document.createElement('button'); b.dataset.t = t; b.innerHTML = i + '<small>' + n + '</small>';
  b.onclick = () => { leaveArena(); t === 'studio' ? openStudio(blank()) : show(t); }; $('#nav').append(b);
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
show(new URLSearchParams(location.search).has('room') ? 'play' : 'home');
