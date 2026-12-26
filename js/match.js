/* Match rules, shared by the server (online) and the browser (offline practice). */
(function (root) {
  const node = typeof module !== 'undefined';
  const Judge = node ? require('./judge.js') : root.Judge, Bosses = node ? require('./bosses.js') : root.Bosses;
  const ROUNDS = 3, COUNTDOWN = 3000, PLAY = 75000, RESULT = 7000, MAX = 8;
  const FACES = ['🦊', '🐯', '🐼', '🦁', '🐸', '🐵', '🦄', '🐙'];
  const create = (code, seed = 0) => ({ code, seed, players: [], phase: 'lobby', round: 0, endsAt: 0, next: 1 });
  const clean = name => String(name || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 14) || 'Player';
  function join(room, name, bot = false) {
    if (room.phase !== 'lobby' || room.players.length >= MAX) return null;
    const p = { id: room.next, name: clean(name), face: bot ? '🤖' : FACES[(room.next - 1) % FACES.length], bot, hp: 100, points: 0, score: 0, perfectAt: 0, emote: '' };
    room.next++; room.players.push(p); return p;
  }
  const brief = room => Bosses[(room.seed + Math.max(room.round, 1) - 1) % Bosses.length];
  function start(room, now) {
    if (room.phase !== 'lobby' || room.players.length < 2) return false;
    room.round = 1; room.phase = 'countdown'; room.endsAt = now + COUNTDOWN; return true;
  }
  // Keep only safe, bounded fields from whatever a player sends.
  function safeDoc(d) {
    const hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '', num = (n, lo, hi) => Math.min(hi, Math.max(lo, Number(n) || 0));
    return { bg: hex(d && d.bg) || '#000000', items: (Array.isArray(d && d.items) ? d.items : []).slice(0, 12).map(i => ({
      text: String((i && i.text) || '').slice(0, 40), x: num(i && i.x, -200, 1200), y: num(i && i.y, -200, 1200), size: num(i && i.size, 10, 240),
      color: hex(i && i.color) || '#000000', fill: hex(i && i.fill), bold: !!(i && i.bold) })) };
  }
  function submit(room, id, doc, now) {
    const p = room.players.find(q => q.id === id);
    if (!p || p.bot || p.hp <= 0 || room.phase !== 'play') return false;
    p.score = Judge.judge(safeDoc(doc), brief(room)).score;
    if (p.score === 100 && !p.perfectAt) p.perfectAt = now;
    return true;
  }
  function finish(room, now) {
    const alive = room.players.filter(p => p.hp > 0), top = Math.max(0, ...alive.map(p => p.score));
    const first = alive.filter(p => p.perfectAt && p.score === 100).sort((a, b) => a.perfectAt - b.perfectAt)[0];
    alive.forEach(p => { p.damage = Math.round((top - p.score) * .8); p.hp = Math.max(0, p.hp - p.damage); p.points += p.score + (p === first ? 20 : 0); });
    room.phase = 'result'; room.endsAt = now + RESULT;
  }
  function tick(room, now) {
    if (room.phase === 'countdown' && now >= room.endsAt) {
      room.phase = 'play'; room.endsAt = now + PLAY;
      const base = Judge.judge(brief(room).doc, brief(room)).score;
      room.players.forEach(p => { p.score = p.hp > 0 ? base : 0; p.base = base; p.perfectAt = 0; p.damage = 0; });
    } else if (room.phase === 'play') {
      const t = 1 - (room.endsAt - now) / PLAY;
      room.players.filter(p => p.bot && p.hp > 0).forEach(p => { // robot improves in steps, never perfectly
        const best = 70 + (p.id * 7 + room.round * 11) % 21;
        p.score = Math.max(p.base, Math.round(p.base + (best - p.base) * Math.min(1, Math.floor(t * 8) / 6)));
      });
      const alive = room.players.filter(p => p.hp > 0);
      if (now >= room.endsAt || alive.every(p => p.score === 100)) finish(room, now);
    } else if (room.phase === 'result' && now >= room.endsAt) {
      if (room.round >= ROUNDS || room.players.filter(p => p.hp > 0).length <= 1) room.phase = 'over';
      else { room.round++; room.phase = 'countdown'; room.endsAt = now + COUNTDOWN; }
    }
  }
  const view = (room, now) => ({ code: room.code, phase: room.phase, round: room.round, rounds: ROUNDS, seed: room.seed, ms: Math.max(0, room.endsAt - now), players: room.players });
  const api = { create, join, start, submit, tick, view, brief, safeDoc, clean, ROUNDS, MAX };
  if (node) module.exports = api; else root.Match = api;
})(this);
