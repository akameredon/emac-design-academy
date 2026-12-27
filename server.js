// Game server with no dependencies. Run: node server.js  (PORT defaults to 3000)
// Rooms live in memory: they are lost on restart and need a single server instance.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Match = require('./js/match.js');

const rooms = new Map();
const DATA_DIR = process.env.EMAC_DATA_DIR || path.join(__dirname, '.data');
const USERS_FILE = path.join(DATA_DIR, 'accounts.json');
const ROOMS_FILE = path.join(DATA_DIR, 'rooms.json');
const MISSIONS_FILE = path.join(DATA_DIR, 'missions.json');
const REFERRALS_FILE = path.join(DATA_DIR, 'referrals.json');
const sessions = new Map();
const EMOTES = ['😂', '🔥', '😱', '👏', '😤'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const PUBLIC = /^\/(index\.html|gamified\.html|sw\.js|icon\.svg|manifest\.webmanifest|css\/[\w-]+\.css|js\/[\w-]+\.js|assets\/[\w.-]+\.(js|css))$/;
let readiness = { startedAt: Date.now(), ready: true, dataDirectoryWritable: false };
const ABUSIVE_NAMES = ['admin', 'moderator', 'null', 'undefined', 'fuck', 'shit', 'bitch', 'cunt', 'nigga'];
const limits = new Map();

function safeName(name) {
  const clean = Match.clean(name);
  if (ABUSIVE_NAMES.some(word => clean.toLowerCase().includes(word))) return 'Player';
  return clean;
}
function allowed(ip) {
  const now = Date.now();
  const bucket = limits.get(ip) || { count: 0, reset: now + 10000 };
  if (now >= bucket.reset) { bucket.count = 0; bucket.reset = now + 10000; }
  bucket.count++;
  limits.set(ip, bucket);
  return bucket.count <= 30;
}

function send(res, status, body) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); }
function sendWithCookie(res, status, body, cookie) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...(cookie ? { 'Set-Cookie': cookie } : {}) });
  res.end(JSON.stringify(body));
}
function readUsers() {
  try { return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); } catch (e) { return {}; }
}
function writeUsers(users) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temp = USERS_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(users, null, 2));
  fs.renameSync(temp, USERS_FILE);
}
function initializeStorage() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const probe = path.join(DATA_DIR, '.readiness');
    fs.writeFileSync(probe, String(Date.now()));
    fs.unlinkSync(probe);
    readiness.dataDirectoryWritable = true;
  } catch (e) {
    readiness.ready = false;
    readiness.dataDirectoryWritable = false;
  }
}
let roomSaveTimer = null;
function persistRooms() {
  clearTimeout(roomSaveTimer);
  roomSaveTimer = setTimeout(() => {
    const snapshot = [...rooms.values()].map(room => ({
      code: room.code,
      seed: room.seed,
      players: room.players,
      phase: room.phase,
      round: room.round,
      endsAt: room.endsAt,
      next: room.next,
      open: room.open,
      used: room.used,
      tokens: [...room.tokens.entries()]
    }));
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const temp = ROOMS_FILE + '.tmp';
    fs.writeFileSync(temp, JSON.stringify(snapshot));
    fs.renameSync(temp, ROOMS_FILE);
  }, 50);
  roomSaveTimer.unref();
}
function restoreRooms() {
  let snapshot;
  try { snapshot = JSON.parse(fs.readFileSync(ROOMS_FILE, 'utf8')); } catch (e) { return; }
  if (!Array.isArray(snapshot)) return;
  const now = Date.now();
  for (const saved of snapshot) {
    if (!saved || now - saved.used > 30 * 60000 || rooms.size >= 500) continue;
    if (!/^([A-Z2-9]{5})$/.test(saved.code)) continue;
    const room = Object.assign(Match.create(saved.code, Number(saved.seed) || 0), {
      open: !!saved.open,
      tokens: new Map(Array.isArray(saved.tokens) ? saved.tokens : []),
      streams: new Set(),
      used: saved.used || now,
      last: ''
    }, {
      players: Array.isArray(saved.players) ? saved.players : [],
      phase: ['lobby', 'countdown', 'play', 'result', 'over'].includes(saved.phase) ? saved.phase : 'lobby',
      round: Math.min(Match.ROUNDS, Math.max(0, Number(saved.round) || 0)),
      endsAt: Number(saved.endsAt) || now,
      next: Math.max(1, Number(saved.next) || 1)
    });
    rooms.set(room.code, room);
  }
}
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('hex');
  return { salt, hash };
}
function safeProgress(progress) {
  const ints = value => Array.isArray(value) ? [...new Set(value.map(Number).filter(n => Number.isInteger(n) && n >= 0))].slice(0, 500) : [];
  const text = value => typeof value === 'string' ? value.slice(0, 100) : '';
  return {
    name: text(progress && progress.name), paid: !!(progress && progress.paid),
    done: ints(progress && progress.done), pass: ints(progress && progress.pass),
    cash: Math.max(0, Math.min(100000000, Number(progress && progress.cash) || 0)),
    fee: [15, 20].includes(Number(progress && progress.fee)) ? Number(progress && progress.fee) : 20,
    jobs: progress && typeof progress.jobs === 'object' && !Array.isArray(progress.jobs) ? progress.jobs : {},
    wins: ints(progress && progress.wins), portfolio: Array.isArray(progress && progress.portfolio) ? progress.portfolio.slice(0, 12) : [],
    arenaWins: Math.max(0, Math.min(100000, Number(progress && progress.arenaWins) || 0)),
    analyticsEnabled: !!(progress && progress.analyticsEnabled),
    activity: Array.isArray(progress && progress.activity) ? progress.activity.slice(0, 100) : [],
    visualModules: Array.isArray(progress && progress.visualModules) ? [...new Set(progress.visualModules.filter(item => typeof item === 'string').map(item => item.slice(0, 100)))].slice(0, 6) : [],
    lastPlayed: text(progress && progress.lastPlayed), streak: Math.max(0, Math.min(36500, Number(progress && progress.streak) || 0))
  };
}
function readMissions() {
  try { return JSON.parse(fs.readFileSync(MISSIONS_FILE, 'utf8')); } catch (e) { return []; }
}
function writeMissions(missions) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temp = MISSIONS_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(missions, null, 2));
  fs.renameSync(temp, MISSIONS_FILE);
}
function safeMission(body, owner) {
  const cleanText = (value, max) => typeof value === 'string' ? value.replace(/[<>{}]/g, '').trim().slice(0, max) : '';
  return {
    id: cleanText(body.id, 64) || crypto.randomUUID(),
    owner,
    title: cleanText(body.title, 80),
    client: cleanText(body.client, 60),
    skill: cleanText(body.skill, 60),
    headline: cleanText(body.headline, 80),
    detail: cleanText(body.detail, 120),
    action: cleanText(body.action, 40),
    voice: Array.isArray(body.voice) ? body.voice.map(line => cleanText(line, 500)).filter(Boolean).slice(0, 6) : [],
    status: body.status === 'published' ? 'published' : 'draft',
    updatedAt: new Date().toISOString()
  };
}
function readReferrals() {
  try { return JSON.parse(fs.readFileSync(REFERRALS_FILE, 'utf8')); } catch (e) { return { referrals: [], earnings: [] }; }
}
function writeReferrals(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temp = REFERRALS_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(data, null, 2));
  fs.renameSync(temp, REFERRALS_FILE);
}
function cookieToken(req) {
  const cookie = req.headers.cookie || '';
  const pair = cookie.split(';').map(v => v.trim()).find(v => v.startsWith('emac_session='));
  return pair ? decodeURIComponent(pair.slice(pair.indexOf('=') + 1)) : '';
}
function sessionUser(req) {
  const token = cookieToken(req);
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) { if (token) sessions.delete(token); return null; }
  return session;
}
function accountView(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role || 'learner', progress: user.progress };
}
function push(room, force) {
  const view = Match.view(room, Date.now()), key = JSON.stringify({ ...view, ms: 0 });
  if (!force && key === room.last) return;
  room.last = key;
  for (const res of room.streams) res.write(`data: ${JSON.stringify(view)}\n\n`);
}
function newRoom(open) {
  if (rooms.size >= 500) return null;
  let code;
  do code = Array.from(crypto.randomBytes(5), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join(''); while (rooms.has(code));
  const room = Object.assign(Match.create(code, crypto.randomInt(4)), { open, tokens: new Map(), streams: new Set(), used: Date.now() });
  rooms.set(code, room); persistRooms(); return room;
}
function seat(room, name) {
  const player = Match.join(room, name);
  if (!player) return null;
  const token = crypto.randomBytes(16).toString('hex');
  room.tokens.set(token, player.id); room.used = Date.now(); push(room); persistRooms();
  return { code: room.code, token, id: player.id };
}

async function api(req, res, url) {
  const [, , code, action] = url.pathname.split('/'); // /api/CODE/action
  const ip = req.socket.remoteAddress || 'unknown';
  if (!allowed(ip)) return send(res, 429, { error: 'Too many requests. Wait a moment.' });
  if (req.method === 'GET' && code === 'missions' && action === 'list') {
    return send(res, 200, { missions: readMissions().filter(mission => mission.status === 'published') });
  }
  if (req.method === 'GET' && action === 'events') {
    const room = rooms.get(code);
    if (!room || !room.tokens.has(url.searchParams.get('token'))) return send(res, 404, { error: 'Room not found' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    room.streams.add(res); req.on('close', () => room.streams.delete(res)); push(room, true); return;
  }
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 10000) return send(res, 413, { error: 'Too big' }); }
  let body;
  try { body = JSON.parse(raw || '{}') || {}; } catch (e) { return send(res, 400, { error: 'Bad JSON' }); }

  if (code === 'missions') {
    const missions = readMissions();
    if (req.method === 'GET' && action === 'list') {
      return send(res, 200, { missions: missions.filter(mission => mission.status === 'published') });
    }
    const session = sessionUser(req);
    if (!session) return send(res, 401, { error: 'Sign in to edit missions.' });
    const users = readUsers();
    const user = users[session.id];
    if (!user) return send(res, 401, { error: 'Account not found.' });
    const designerEmails = String(process.env.EMAC_DESIGNER_EMAILS || '').split(',').map(email => email.trim().toLowerCase()).filter(Boolean);
    const canEdit = !!user.role && user.role === 'designer' || designerEmails.includes(user.email);
    if (!canEdit) return send(res, 403, { error: 'A designer account is required.' });
    if (action === 'save') {
      const mission = safeMission(body, user.id);
      if (!mission.title || !mission.skill || !mission.headline) return send(res, 400, { error: 'Title, skill and headline are required.' });
      const existing = missions.findIndex(item => item.id === mission.id);
      if (existing >= 0 && missions[existing].owner !== user.id) return send(res, 403, { error: 'This mission belongs to another designer.' });
      if (existing >= 0) missions[existing] = mission; else missions.push(mission);
      writeMissions(missions);
      return send(res, 200, { mission });
    }
    if (action === 'delete') {
      const mission = missions.find(item => item.id === body.id);
      if (!mission) return send(res, 404, { error: 'Mission not found.' });
      if (mission.owner !== user.id) return send(res, 403, { error: 'This mission belongs to another designer.' });
      writeMissions(missions.filter(item => item.id !== body.id));
      return send(res, 200, { ok: true });
    }
    if (action === 'mine') return send(res, 200, { missions: missions.filter(item => item.owner === user.id) });
  }

  if (code === 'referrals') {
    const session = sessionUser(req);
    if (!session) return send(res, 401, { error: 'Sign in to use referrals.' });
    const users = readUsers();
    const user = users[session.id];
    if (!user) return send(res, 401, { error: 'Account not found.' });
    const referralCode = `EMAC${crypto.createHash('sha256').update(user.id).digest('hex').slice(0, 6).toUpperCase()}`;
    const store = readReferrals();
    if (action === 'code') return send(res, 200, { code: referralCode });
    if (action === 'summary') {
      const referrals = store.referrals.filter(item => item.referrerId === user.id);
      const earnings = store.earnings.filter(item => item.referrerId === user.id);
      return send(res, 200, {
        code: referralCode,
        joined: referrals.length,
        qualified: referrals.filter(item => item.qualified).length,
        earnings: earnings.reduce((sum, item) => sum + item.amount, 0),
        referrals,
        ledger: earnings
      });
    }
    if (action === 'register') {
      const supplied = String(body.code || '').trim().toUpperCase().slice(0, 16);
      if (!supplied) return send(res, 400, { error: 'Enter a referral code.' });
      const referrer = Object.values(users).find(item => `EMAC${crypto.createHash('sha256').update(item.id).digest('hex').slice(0, 6).toUpperCase()}` === supplied);
      if (!referrer) return send(res, 404, { error: 'Referral code not found.' });
      if (referrer.id === user.id) return send(res, 400, { error: 'You cannot refer yourself.' });
      if (store.referrals.some(item => item.referredId === user.id)) return send(res, 409, { error: 'This account already has a referral.' });
      store.referrals.push({ referrerId: referrer.id, referredId: user.id, code: supplied, status: 'joined', qualified: false, createdAt: new Date().toISOString() });
      writeReferrals(store);
      return send(res, 200, { ok: true, message: 'Referral applied. Success shares require approved client-paid work.' });
    }
    return send(res, 404, { error: 'Referral action not found.' });
  }

  if (code === 'account') {
    const users = readUsers();
    if (action === 'register') {
      const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
      const name = safeName(body.name).slice(0, 14);
      const password = String(body.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email address.' });
      if (password.length < 8) return send(res, 400, { error: 'Password must be at least 8 characters.' });
      if (Object.values(users).some(user => user.email === email)) return send(res, 409, { error: 'An account already exists for this email.' });
      const passwordData = hashPassword(password);
      const id = crypto.randomUUID();
      const designerEmails = String(process.env.EMAC_DESIGNER_EMAILS || '').split(',').map(item => item.trim().toLowerCase());
      const role = designerEmails.includes(email) ? 'designer' : 'learner';
      const user = { id, name: name === 'Player' ? 'Designer' : name, email, role, password: passwordData, progress: safeProgress(body.progress || {}) };
      users[id] = user;
      writeUsers(users);
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { id, expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 });
      return sendWithCookie(res, 201, accountView(user), `emac_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 24 * 60 * 60}`);
    }
    if (action === 'login') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const user = Object.values(users).find(item => item.email === email);
      if (!user || !user.password) return send(res, 401, { error: 'Email or password is incorrect.' });
      const expected = crypto.pbkdf2Sync(password, user.password.salt, 120000, 32, 'sha256').toString('hex');
      const valid = crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(user.password.hash, 'hex'));
      if (!valid) return send(res, 401, { error: 'Email or password is incorrect.' });
      const designerEmails = String(process.env.EMAC_DESIGNER_EMAILS || '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
      if (designerEmails.includes(email)) user.role = 'designer';
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { id: user.id, expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 });
      return sendWithCookie(res, 200, accountView(user), `emac_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 24 * 60 * 60}`);
    }
    if (action === 'logout') {
      sessions.delete(cookieToken(req));
      return sendWithCookie(res, 200, { ok: true }, 'emac_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
    }
    const session = sessionUser(req);
    if (!session) return send(res, 401, { error: 'Sign in to continue.' });
    const user = users[session.id];
    if (!user) return send(res, 401, { error: 'Account not found.' });
    if (action === 'me') return send(res, 200, accountView(user));
    if (action === 'save') {
      user.progress = safeProgress(body.progress || user.progress);
      if (typeof body.name === 'string') user.name = safeName(body.name).slice(0, 14);
      writeUsers(users);
      return send(res, 200, accountView(user));
    }
    return send(res, 404, { error: 'Account action not found.' });
  }

  if (code === 'create' || code === 'quick') { // quick = join any open public room
    const waiting = code === 'quick' && [...rooms.values()].find(r => r.open && r.phase === 'lobby' && r.players.length < Match.MAX && r.streams.size);
    const room = waiting || newRoom(code === 'quick');
    return room ? send(res, 200, seat(room, safeName(body.name))) : send(res, 503, { error: 'Server is full' });
  }
  const room = rooms.get(code);
  if (!room) return send(res, 404, { error: 'Room not found' });
  if (action === 'join') { const s = seat(room, safeName(body.name)); return s ? send(res, 200, s) : send(res, 409, { error: 'Match already started or room full' }); }
  const id = room.tokens.get(body.token);
  if (!id) return send(res, 403, { error: 'Not in this room' });
  room.used = Date.now();
  if (action === 'start' && (id === 1 || room.open)) Match.start(room, Date.now());
  else if (action === 'robot' && id === 1) Match.join(room, 'Robo-Oga', true);
  else if (action === 'design') Match.submit(room, id, body.doc, Date.now());
  else if (action === 'emote' && EMOTES.includes(body.emote)) room.players.find(p => p.id === id).emote = body.emote;
  push(room); persistRooms(); send(res, 200, { ok: true });
}

restoreRooms();
initializeStorage();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health/live') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ status: 'alive', uptimeSeconds: Math.floor((Date.now() - readiness.startedAt) / 1000) }));
  }
  if (url.pathname === '/health/ready') {
    const status = readiness.ready && readiness.dataDirectoryWritable ? 200 : 503;
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({
      status: status === 200 ? 'ready' : 'not_ready',
      dataDirectoryWritable: readiness.dataDirectoryWritable,
      rooms: rooms.size
    }));
  }
  if (url.pathname.startsWith('/api/')) return api(req, res, url).catch(() => res.end());
  const file = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!PUBLIC.test(file)) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(__dirname, file), (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] }); res.end(data);
  });
});
setInterval(() => {
  const now = Date.now();
  let changed = false;
  for (const [code, room] of rooms) {
    const before = `${room.phase}:${room.round}:${room.players.map(p => `${p.hp}:${p.score}:${p.points}`).join(',')}`;
    Match.tick(room, now); push(room);
    const after = `${room.phase}:${room.round}:${room.players.map(p => `${p.hp}:${p.score}:${p.points}`).join(',')}`;
    if (before !== after) changed = true;
    if (now - room.used > 30 * 60000) { room.streams.forEach(r => r.end()); rooms.delete(code); changed = true; }
  }
  if (changed) persistRooms();
}, 500).unref();

if (require.main === module) server.listen(process.env.PORT || 3000, () => console.log('eMac arena on http://localhost:' + server.address().port));
server.persistRooms = persistRooms;
server.restoreRooms = restoreRooms;
server.clearRooms = () => rooms.clear();
server.roomCount = () => rooms.size;
server.rooms = rooms;

if (require.main === module) {
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      persistRooms();
      roomSaveTimer && roomSaveTimer.refresh();
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 5000).unref();
    });
  }
}
module.exports = server;
