/* The Arena: lobby, live match, coach and podium. */
let A$ = null; // serverless Realtime room state; the room creator hosts the match
const COACH = {
  Brief: 'Soldier! The client asked for words that are missing. Add them now!', Contrast: 'I cannot see your words! Change the colour. Move!',
  Margins: 'Something is falling off the edge. Pull it in!', 'No collisions': 'Your items are fighting. Separate them!',
  Hierarchy: 'Pick a leader! Make the headline much bigger.', Alignment: 'Fall in line! Drag it to the centre.', Restraint: 'Too much noise. Delete something!'
};

function leaveArena() {
  if (!A$) return;
  const current = A$;
  clearInterval(current.timer);
  if (current.channel && current.client) current.client.removeChannel(current.channel).catch(() => {});
  A$ = null; onDesign = null; stop();
}
const playerName = () => { const n = ($('#name') && $('#name').value) || S.name || 'Player'; S.name = n.slice(0, 14); save(); return S.name; };
function randomId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return [...crypto.getRandomValues(new Uint8Array(16))].map(value => value.toString(16).padStart(2, '0')).join('');
}
function roomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => alphabet[b % alphabet.length]).join('');
}
async function realtimeClient() {
  const client = await window.emacRealtimeReady;
  if (!client) throw new Error('Supabase Realtime is unavailable. Check your connection, then use robot practice.');
  return client;
}
function subscribe(channel) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Realtime connection timed out.')), 12000);
    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') { clearTimeout(timeout); resolve(); }
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        clearTimeout(timeout); reject(new Error('Could not connect to the online room. Try again or play a robot.'));
      }
    });
  });
}
async function broadcast(channel, event, payload) {
  const result = await channel.send({ type: 'broadcast', event, payload });
  if (result !== 'ok') throw new Error('Room message was not delivered.');
}
function applyHostAction(host, id, action, extra = {}) {
  if (action === 'start' && id === 1) Match.start(host.room, Date.now());
  else if (action === 'robot' && id === 1) Match.join(host.room, 'Robo-Oga', true);
  else if (action === 'design') Match.submit(host.room, id, extra.doc, Date.now());
  else if (action === 'emote' && ['😂', '🔥', '😱', '👏', '😤'].includes(extra.emote)) {
    const player = host.room.players.find(p => p.id === id);
    if (player) player.emote = extra.emote;
  }
}
async function publishHostState(host) {
  if (A$ !== host) return;
  const state = Match.view(host.room, Date.now());
  onState(state);
  try { await broadcast(host.channel, 'state', { state }); } catch (error) {
    const err = $('#err'); if (err) err.textContent = 'Room connection interrupted. Keep this tab open and reconnect.';
  }
}
async function createOnlineRoom(name) {
  const client = await realtimeClient();
  const code = roomCode();
  const room = Match.create(code, Math.floor(Math.random() * 4));
  Match.join(room, name);
  const channel = client.channel('emac-arena-' + code, { config: { private: false, broadcast: { self: false } } });
  const host = { remote: true, host: true, code, id: 1, room, channel, client, tokens: new Map(), clients: new Map(), seen: '' };
  channel.on('broadcast', { event: 'join_request' }, async ({ payload }) => {
    if (A$ !== host || !payload || !payload.clientId) return;
    let seat = host.clients.get(payload.clientId);
    if (!seat) {
      const player = Match.join(room, payload.name);
      if (!player) return;
      seat = { id: player.id, token: randomId() };
      host.clients.set(payload.clientId, seat);
      host.tokens.set(seat.token, seat.id);
    }
    try { await broadcast(channel, 'seat', { clientId: payload.clientId, ...seat }); await publishHostState(host); } catch (_) {}
  });
  channel.on('broadcast', { event: 'action' }, async ({ payload }) => {
    if (A$ !== host || !payload) return;
    const id = host.tokens.get(payload.token);
    if (!id) return;
    applyHostAction(host, id, payload.action, payload.extra || {});
    await publishHostState(host);
  });
  try { await subscribe(channel); } catch (error) { client.removeChannel(channel).catch(() => {}); throw error; }
  leaveArena();
  A$ = host;
  sessionStorage.emacArena = JSON.stringify({ code, host: true });
  onState(Match.view(room, Date.now()));
  host.timer = setInterval(() => {
    if (A$ !== host) return;
    Match.tick(room, Date.now());
    publishHostState(host);
  }, 350);
}
async function joinOnlineRoom(name, code) {
  if (!/^[A-Z2-9]{8}$/.test(code)) throw new Error('Enter the 8-character room code.');
  const client = await realtimeClient();
  const channel = client.channel('emac-arena-' + code, { config: { private: false, broadcast: { self: false } } });
  let previousSeat = null;\n  try { previousSeat = JSON.parse(sessionStorage.emacArena || 'null'); } catch (_) {}\n  const clientId = previousSeat && previousSeat.code === code && previousSeat.clientId ? previousSeat.clientId : randomId();
  let seatResolve, latestState = null, joinTimeout = null;
  const seatPromise = new Promise(resolve => { seatResolve = resolve; });
  channel.on('broadcast', { event: 'seat' }, ({ payload }) => {
    if (payload && payload.clientId === clientId) seatResolve(payload);
  });
  channel.on('broadcast', { event: 'state' }, ({ payload }) => {
    if (payload && payload.state) {
      latestState = payload.state;
      if (A$ && A$.code === code && !A$.host) onState(payload.state);
    }
  });
  try {
    await subscribe(channel);
    await broadcast(channel, 'join_request', { clientId, name });
    const seat = await Promise.race([
      seatPromise,
      new Promise((_, reject) => { joinTimeout = setTimeout(() => reject(new Error('Room not found or host is offline. Ask the host to reopen the room.')), 10000); })
    ]);
    clearTimeout(joinTimeout);
    leaveArena();
    A$ = { remote: true, host: false, code, id: seat.id, token: seat.token, channel, client, seen: '' };
    sessionStorage.emacArena = JSON.stringify({ code, clientId });
    if (latestState) onState(latestState);
  } catch (error) {
    clearTimeout(joinTimeout);
    client.removeChannel(channel).catch(() => {});
    throw error;
  }
}
async function online(kind) {
  const name = playerName(), code = (($('#code') || {}).value || '').trim().toUpperCase();
  const err = $('#err');
  if (err) err.textContent = 'Connecting…';
  try {
    if (kind === 'join') await joinOnlineRoom(name, code);
    else await createOnlineRoom(name);
  } catch (error) {
    if (err) err.textContent = error.message || 'Online room unavailable. Play a robot for now.';
  }
}
function reconnectArena() {
  let seat;
  try { seat = JSON.parse(sessionStorage.emacArena || 'null'); } catch (e) {}
  if (!seat || !seat.code || seat.host) { show('play'); return; }
  if ($('#code')) $('#code').value = seat.code;
  online('join');
}


V.play = () => {
  const code = (new URLSearchParams(location.search).get('room') || '').replace(/[^A-Z0-9]/gi, '').slice(0, 8).toUpperCase();
  let reconnect = '';
  try {
    const seat = JSON.parse(sessionStorage.emacArena || 'null');
    if (seat && seat.code && !seat.host) reconnect = `<button class="wide ghost" onclick="reconnectArena()">🔄 Rejoin room ${seat.code}</button>`;
  } catch (e) {}
  return `<div class="card hero"><div style="font-size:64px">⚔️</div><h1>Design Arena</h1><p>Same mission. Same clock. Best design survives.</p></div>
  <div class="card"><label for="name" class="sr-only">Game nickname</label><input id="name" class="field" maxlength="14" placeholder="Game nickname" aria-label="Game nickname">
  ${reconnect}
  <button class="g wide" onclick="localMatch()">🤖 Play a robot now</button>
  <button class="wide" onclick="online('create')">👥 Create an online room</button>
  <div class="row"><input id="code" class="field" style="flex:1;width:auto;margin:0" maxlength="8" placeholder="8-character room code" aria-label="Room code" value="${code}"><button onclick="online('join')">Join</button></div>
  <p class="m">The room creator hosts the match. Keep the host tab open while friends play.</p>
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
  A$ = { remote: false, host: false, id: 1, room, seen: '' };
  A$.timer = setInterval(() => { Match.tick(room, Date.now()); onState(JSON.parse(JSON.stringify(Match.view(room, Date.now())))); }, 250);
  onState(Match.view(room, Date.now()));
}
function act(action, extra = {}) {
  if (!A$) return;
  if (A$.host) {
    applyHostAction(A$, A$.id, action, extra);
    publishHostState(A$);
  } else if (A$.remote) {
    broadcast(A$.channel, 'action', { token: A$.token, action, extra }).catch(() => {});
  } else if (action === 'design') Match.submit(A$.room, 1, extra.doc, Date.now());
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
  $('#start').disabled = !A$.host || s.players.length < 2;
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
