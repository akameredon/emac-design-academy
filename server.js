// Game server with no dependencies. Run: node server.js  (PORT defaults to 3000)
// Rooms live in memory: they are lost on restart and need a single server instance.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Match = require('./js/match.js');

const rooms = new Map();
const EMOTES = ['😂', '🔥', '😱', '👏', '😤'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const PUBLIC = /^\/(index\.html|sw\.js|icon\.svg|manifest\.webmanifest|css\/[\w-]+\.css|js\/[\w-]+\.js)$/;

function send(res, status, body) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); }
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
  rooms.set(code, room); return room;
}
function seat(room, name) {
  const player = Match.join(room, name);
  if (!player) return null;
  const token = crypto.randomBytes(16).toString('hex');
  room.tokens.set(token, player.id); room.used = Date.now(); push(room);
  return { code: room.code, token, id: player.id };
}

async function api(req, res, url) {
  const [, , code, action] = url.pathname.split('/'); // /api/CODE/action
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

  if (code === 'create' || code === 'quick') { // quick = join any open public room
    const waiting = code === 'quick' && [...rooms.values()].find(r => r.open && r.phase === 'lobby' && r.players.length < Match.MAX && r.streams.size);
    const room = waiting || newRoom(code === 'quick');
    return room ? send(res, 200, seat(room, body.name)) : send(res, 503, { error: 'Server is full' });
  }
  const room = rooms.get(code);
  if (!room) return send(res, 404, { error: 'Room not found' });
  if (action === 'join') { const s = seat(room, body.name); return s ? send(res, 200, s) : send(res, 409, { error: 'Match already started or room full' }); }
  const id = room.tokens.get(body.token);
  if (!id) return send(res, 403, { error: 'Not in this room' });
  room.used = Date.now();
  if (action === 'start' && (id === 1 || room.open)) Match.start(room, Date.now());
  else if (action === 'robot' && id === 1) Match.join(room, 'Robo-Oga', true);
  else if (action === 'design') Match.submit(room, id, body.doc, Date.now());
  else if (action === 'emote' && EMOTES.includes(body.emote)) room.players.find(p => p.id === id).emote = body.emote;
  push(room); send(res, 200, { ok: true });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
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
  for (const [code, room] of rooms) { Match.tick(room, now); push(room); if (now - room.used > 30 * 60000) { room.streams.forEach(r => r.end()); rooms.delete(code); } }
}, 500).unref();

if (require.main === module) server.listen(process.env.PORT || 3000, () => console.log('eMac arena on http://localhost:' + server.address().port));
module.exports = server;
