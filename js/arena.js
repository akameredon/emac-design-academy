/* The Arena: lobby, live match, coach and podium. */
let A$ = null; // { remote, code, token, id, room, source, timer, state, seen }
const COACH = {
  Brief: 'Soldier! The client asked for words that are missing. Add them now!', Contrast: 'I cannot see your words! Change the colour. Move!',
  Margins: 'Something is falling off the edge. Pull it in!', 'No collisions': 'Your items are fighting. Separate them!',
  Hierarchy: 'Pick a leader! Make the headline much bigger.', Alignment: 'Fall in line! Drag it to the centre.', Restraint: 'Too much noise. Delete something!'
};

function leaveArena() {
  if (!A$) return;
  if (A$.source) A$.source.close();
  clearInterval(A$.timer); A$ = null; onDesign = null; stop();
}
const post = async (path, body) => {
  const r = await fetch('api/' + path, { method: 'POST', body: JSON.stringify(body) }), data = await r.json();
  if (!r.ok) throw new Error(data.error);
  return data;
};
const playerName = () => { const n = ($('#name') && $('#name').value) || S.name || 'Player'; S.name = n.slice(0, 14); save(); return S.name; };

V.play = () => {
  const code = (new URLSearchParams(location.search).get('room') || '').replace(/[^A-Z0-9]/gi, '').slice(0, 5).toUpperCase();
  let reconnect = '';
  try {
    const seat = JSON.parse(sessionStorage.emacArena || 'null');
    if (seat && seat.code && seat.token) reconnect = `<button class="wide ghost" onclick="reconnectArena()">🔄 Rejoin room ${seat.code}</button>`;
  } catch (e) {}
  return `<div class="card hero"><div style="font-size:64px">⚔️</div><h1>Design Arena</h1><p>Same mission. Same clock. Best design survives.</p></div>
  <div class="card"><label for="name" class="sr-only">Game nickname</label><input id="name" class="field" maxlength="14" placeholder="Game nickname" aria-label="Game nickname">
  ${reconnect}
  <button class="g wide" onclick="localMatch()">🤖 Play a robot now</button>
  <button class="wide" onclick="online('quick')">🌍 Quick match</button>
  <button class="wide" onclick="online('create')">👥 Create a room for friends</button>
  <div class="row"><input id="code" class="field" style="flex:1;width:auto;margin:0" maxlength="5" placeholder="Room code" aria-label="Room code" value="${code}"><button onclick="online('join')">Join</button></div>
  <div id="err" class="m" style="margin-top:8px">Use a nickname, not your full name.</div></div>`;
};

async function online(kind) {
  const name = playerName(), code = (($('#code') || {}).value || '').trim().toUpperCase();
  try {
    const seat = await post(kind === 'join' ? `${encodeURIComponent(code)}/join` : kind, { name });
    sessionStorage.emacArena = JSON.stringify(seat);
    leaveArena(); A$ = { remote: true, ...seat, seen: '' };
    A$.source = new EventSource(`api/${seat.code}/events?token=${seat.token}`);
    A$.source.onmessage = e => onState(JSON.parse(e.data));
    A$.source.onerror = () => { const err = $('#err'); if (err) err.textContent = 'Connection interrupted. Rejoining automatically…'; };
    // The server only sends changes, so the clock counts down here.
    A$.timer = setInterval(() => { if (A$ && $('#clock')) $('#clock').textContent = Math.max(0, Math.ceil((A$.end - Date.now()) / 1000)); }, 250);
  } catch (e) {
    $('#err').textContent = e instanceof TypeError || e instanceof SyntaxError ? 'Online play needs the game server. Play the robot for now.' : e.message;
  }
}

function reconnectArena() {
  let seat;
  try { seat = JSON.parse(sessionStorage.emacArena || 'null'); } catch (e) {}
  if (!seat || !seat.code || !seat.token) { show('play'); return; }
  leaveArena();
  A$ = { remote: true, ...seat, seen: '' };
  A$.source = new EventSource(`api/${seat.code}/events?token=${seat.token}`);
  A$.source.onmessage = e => onState(JSON.parse(e.data));
  A$.source.onerror = () => { const err = $('#err'); if (err) err.textContent = 'Connection interrupted. Rejoining automatically…'; };
  A$.timer = setInterval(() => { if (A$ && $('#clock')) $('#clock').textContent = Math.max(0, Math.ceil((A$.end - Date.now()) / 1000)); }, 250);
}
function localMatch() {
  const name = playerName(); leaveArena();
  const room = Match.create('LOCAL', Math.floor(Math.random() * 4));
  Match.join(room, name); Match.join(room, 'Robo-Oga', true); Match.start(room, Date.now());
  A$ = { remote: false, id: 1, room, seen: '' };
  A$.timer = setInterval(() => { Match.tick(room, Date.now()); onState(JSON.parse(JSON.stringify(Match.view(room, Date.now())))); }, 250);
  onState(Match.view(room, Date.now()));
}
function act(action, extra = {}) {
  if (!A$) return;
  if (A$.remote) post(`${A$.code}/${action}`, { token: A$.token, ...extra }).catch(() => {});
  else if (action === 'design') Match.submit(A$.room, 1, extra.doc, Date.now());
  else if (action === 'emote') A$.room.players[0].emote = extra.emote;
}

const fighters = s => s.players.map(p => `<div class="fighter ${p.hp <= 0 ? 'out' : ''} ${p.id === A$.id ? 'me' : ''}">
  <span class="av">${p.hp <= 0 ? '💀' : p.face}</span><span class="emote">${p.emote}</span><div style="flex:1"><b>${p.name}</b> <span class="m">${p.points} pts</span>
  <div class="hp"><i style="width:${p.hp}%"></i></div><div class="power"><i style="width:${p.score}%"></i></div></div><b>${p.score}</b></div>`).join('');

function onState(s) {
  if (!A$) return;
  A$.state = s;
  A$.end = Date.now() + s.ms;
  const key = s.phase + s.round;
  if (s.phase === 'lobby') return lobby(s);
  if (key !== A$.seen) {
    A$.seen = key;
    if (s.phase === 'countdown') countdown(s);
    if (s.phase === 'play') round(s);
    if (s.phase === 'result' || s.phase === 'over') results(s);
  }
  if (s.phase === 'play' && $('#hud')) {
    const rise = s.players.find(p => p.id !== A$.id && p.score > ((A$.last || {})[p.id] ?? 100));
    if (rise) { const hit = $('#hit'); hit.textContent = `💥 ${rise.name} is at ${rise.score}!`; hit.animate([{ opacity: 1, transform: 'scale(1.4)' }, { opacity: .7, transform: 'scale(1)' }], 500); sfx('tap'); }
    A$.last = Object.fromEntries(s.players.map(p => [p.id, p.score]));
    $('#hud').innerHTML = fighters(s); $('#clock').textContent = Math.ceil(s.ms / 1000);
  }
}
function lobby(s) {
  const link = `${location.href.split('?')[0]}?room=${s.code}`;
  if (!$('#room')) $('#v').innerHTML = `<div class="card" style="text-align:center" id="room"><div class="m">ROOM CODE</div><h1 style="letter-spacing:6px">${s.code}</h1>
    <button onclick="invite('${link}')">📲 Invite friends</button><div id="invited" class="m"></div></div><div id="who"></div>
    <div class="row">${A$.id === 1 ? '<button class="ghost" onclick="act(\'robot\')">➕ Robot</button>' : ''}<button class="g" id="start" style="flex:1" onclick="act('start')">🚀 Start match</button></div>`;
  $('#who').innerHTML = fighters(s);
  $('#start').disabled = s.players.length < 2;
}
async function invite(link) {
  const text = `Come battle me at design! Room ${A$.code}: ${link}`;
  try { if (navigator.share) return await navigator.share({ text }); await navigator.clipboard.writeText(text); $('#invited').textContent = 'Invite copied ✔'; }
  catch (e) { $('#invited').textContent = link; }
}
function countdown(s) {
  stop(); onDesign = null;
  const b = Match.brief(s);
  $('#v').innerHTML = `<div class="card" style="text-align:center;min-height:380px"><div class="m">ROUND ${s.round} of ${s.rounds}</div><div class="face">🎖️</div>
    <h2>Commander Pixel</h2><p>Mission: ${b.name}!</p><div id="count" style="font-size:90px;font-weight:900;color:var(--y)">GET READY</div></div>`;
  sfx('drama'); say(`Round ${s.round}. ${b.name}. Get ready!`);
  [3, 2, 1].forEach((n, i) => setTimeout(() => { if ($('#count')) { $('#count').textContent = n; sfx('tap'); } }, i * 900));
}
function round(s) {
  const b = Match.brief(s);
  openStudio(b.doc, { ...b, secs: 0, arena: true });
  $('#v').insertAdjacentHTML('afterbegin', `<div class="card arena-top"><div class="row" style="justify-content:space-between;margin:0"><b>⏱ <span id="clock"></span></b><span id="hit" style="color:var(--r);font-weight:900"></span>
    <span>${['😂', '🔥', '😱', '👏', '😤'].map(e => `<button class="ghost em" onclick="act('emote',{emote:'${e}'})">${e}</button>`).join('')}</span></div><div id="hud"></div><div id="coach" class="coach"></div></div>`);
  A$.last = null; A$.said = '';
  let wait = null;
  onDesign = (d, r) => {
    const bad = r.rules.find(x => !x.ok), order = bad ? COACH[bad.name] : 'Outstanding! Hold your position.';
    $('#coach').textContent = '🎖️ ' + order;
    if (order !== A$.said) { A$.said = order; stop(); say(order); }
    clearTimeout(wait); wait = setTimeout(() => act('design', { doc: d }), 250);
  };
  update();
}
function results(s) {
  onDesign = null; stop();
  const order = [...s.players].sort((a, b) => (b.hp > 0) - (a.hp > 0) || b.points - a.points), over = s.phase === 'over', won = order[0].id === A$.id;
  $('#v').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:70px">${over ? (won ? '👑' : '🫡') : '💥'}</div>
    <h2>${over ? (won ? 'VICTORY!' : `${order[0].name} wins`) : `Round ${s.round} over`}</h2></div>${fighters({ players: order })}
    ${over ? '<button class="g wide" onclick="leaveArena();show(\'play\')">🔁 Play again</button>' : '<p class="m">Next round loading…</p>'}`;
  sfx(over && won ? 'win' : 'drama'); if (over && won) { party(); S.arenaWins = (S.arenaWins || 0) + 1; save(); logEvent('arena_won', { code: s.code }); }
  scrollTo(0, 0);
}
