/* Design Studio: drag, style, get judged live, export. Also runs the boss battles. */
const PALETTE = ['#ffffff', '#14142b', '#ffc83d', '#35d07f', '#ff5d6c', '#7c5cff', '#fff7ea', '#777777'];
let onDesign = null, doc, sel = 0, boss = null, timer = null, left = 0, guide = false;
const mctx = document.createElement('canvas').getContext('2d');
const font = i => `${i.bold ? 800 : 300} ${i.size}px system-ui, sans-serif`;
const measure = i => { mctx.font = font(i); return mctx.measureText(i.text).width; };
const clone = o => JSON.parse(JSON.stringify(o));

function render(cv, d, selected = -1) {
  const x = cv.getContext('2d'); x.save(); x.scale(cv.width / 1000, cv.height / 1000);
  x.fillStyle = d.bg; x.fillRect(0, 0, 1000, 1000); x.textAlign = 'center'; x.textBaseline = 'middle';
  d.items.forEach((i, n) => {
    const b = Judge.box(i, measure);
    if (i.fill) { x.fillStyle = i.fill; x.beginPath(); x.roundRect(b.l, b.t, b.w, b.h, b.h / 2); x.fill(); }
    x.font = font(i); x.fillStyle = i.color; x.fillText(i.text, i.x, i.y);
    if (n === selected) { x.strokeStyle = '#ffc83d'; x.lineWidth = 4; x.setLineDash([12, 8]); x.strokeRect(b.l - 6, b.t - 6, b.w + 12, b.h + 12); x.setLineDash([]); }
  });
  if (guide) { x.fillStyle = '#ff5d6c'; x.fillRect(498, 0, 4, 1000); }
  x.restore();
}
const blank = () => ({ bg: '#14142b', items: [{ text: 'YOUR HEADLINE', x: 500, y: 300, size: 90, color: '#ffc83d', bold: true }, { text: 'Tell them more', x: 500, y: 480, size: 45, color: '#ffffff' }, { text: 'Order now', x: 500, y: 720, size: 45, color: '#14142b', fill: '#35d07f', bold: true }] });

function stopBattle() { clearInterval(timer); timer = null; }
function openStudio(d, b = null) {
  stop(); stopBattle(); onDesign = null; doc = clone(d); sel = 0; boss = b;
  const swatches = key => PALETTE.map(c => `<button class="sw" style="width:30px;height:30px;padding:0;background:${c}" aria-label="${key} ${c}" onclick="edit('${key}','${c}')"></button>`).join('');
  $('#v').innerHTML = `<div class="card">${b ? `<b>${b.face} ${b.name}</b> <span class="demo">${b.level}</span> ${b.arena ? '' : '<span class="pill">⏱ <span id="clock"></span></span>'}<div class="m">Must include: ${b.words.join(' · ')} · pass at ${b.pass}</div>` : '<b>🎨 Design Studio</b>'}
    <canvas id="art" width="1000" height="1000" role="img" aria-label="Editable design canvas" style="width:100%;border-radius:12px;margin-top:8px;touch-action:none">Your design appears here.</canvas>
    <input id="txt" aria-label="Text" style="width:100%;padding:10px;border-radius:10px;border:0;font:inherit;margin-top:6px" oninput="edit('text',this.value)">
    <div class="row">🔠<input type="range" id="size" min="20" max="220" style="flex:1;width:auto" oninput="edit('size',+this.value)"><button class="ghost" onclick="edit('bold')">B</button><button class="ghost" onclick="addItem()">➕</button><button class="ghost" onclick="removeItem()">🗑️</button></div>
    <div class="row">🖊️${swatches('color')}</div><div class="row">🔘${swatches('fill')}<button class="ghost" onclick="edit('fill','')">✖</button></div><div class="row">🖼️${swatches('bg')}</div>
    <div class="row"><button class="ghost" onclick="edit('x',500)">⬌ Centre</button>${b ? (b.arena ? '' : '<button class="g" onclick="submitBattle()">⚔️ Submit</button>') : '<button class="g" onclick="saveDesign()">💾 Save</button><button onclick="exportDesign()">⬇️ PNG</button>'}</div></div>
    <div class="card" id="judge"></div>`;
  const cv = $('#art'); let drag = null;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000]; };
  cv.onpointerdown = e => {
    const [px, py] = at(e);
    for (let n = doc.items.length - 1; n >= 0; n--) {
      const q = Judge.box(doc.items[n], measure);
      if (px >= q.l && px <= q.r && py >= q.t && py <= q.b) { sel = n; drag = [px - doc.items[n].x, py - doc.items[n].y]; cv.setPointerCapture(e.pointerId); break; }
    }
    sync();
  };
  cv.onpointermove = e => {
    if (!drag) return;
    const [px, py] = at(e), i = doc.items[sel];
    i.x = Math.round(px - drag[0]); i.y = Math.round(py - drag[1]);
    guide = Math.abs(i.x - 500) < 20; if (guide) i.x = 500; // snap to centre
    update();
  };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; guide = false; update(); };
  sync(); scrollTo(0, 0);
  if (b && !b.arena) {
    left = b.secs; $('#clock').textContent = left;
    timer = setInterval(() => { if (!$('#clock')) return stopBattle(); $('#clock').textContent = --left; if (left <= 10) sfx('tap'); if (left <= 0) submitBattle(); }, 1000);
  }
}
function sync() { const i = doc.items[sel]; $('#txt').value = i ? i.text : ''; if (i) $('#size').value = i.size; update(); }
function update() {
  render($('#art'), doc, sel);
  // Arena scores must match the server, which has no canvas to measure text with.
  const r = Judge.judge(doc, boss || {}, onDesign ? undefined : measure), bad = r.rules.find(x => !x.ok);
  $('#judge').innerHTML = `<div class="big">${r.score}<span class="m">/100</span></div><div class="bar"><i style="width:${r.score}%;background:${r.score >= 80 ? 'var(--g)' : 'var(--y)'}"></i></div>
    <div>${r.rules.map(x => `<span class="pill">${x.icon}${x.ok ? '✅' : '❌'} ${x.name}</span>`).join('')}</div><p style="margin-top:8px"><b>🧐 Oga Revision:</b> ${bad ? bad.tip : 'Annoying. I cannot find a fault.'}</p>`;
  if (onDesign) onDesign(doc, r);
}
function edit(key, value) {
  const i = doc.items[sel];
  if (key === 'bg') doc.bg = value; else if (!i) return; else if (key === 'bold') i.bold = !i.bold; else i[key] = value;
  update();
}
function addItem() { doc.items.push({ text: 'New text', x: 500, y: 600, size: 45, color: PALETTE[Judge.contrast('#ffffff', doc.bg) > 3 ? 0 : 1], bold: true }); sel = doc.items.length - 1; sync(); }
function removeItem() { doc.items.splice(sel, 1); sel = 0; sync(); }
function png(d) { const cv = document.createElement('canvas'); cv.width = cv.height = 1080; render(cv, d); return cv.toDataURL('image/png'); }
function exportDesign() { const a = document.createElement('a'); a.href = png(doc); a.download = 'emac-design.png'; document.body.append(a); a.click(); a.remove(); }
function saveDesign() { S.portfolio = [clone(doc), ...(S.portfolio || [])].slice(0, 12); save(); sfx('win'); show('me'); }
function submitBattle() {
  if (!boss) return;
  stopBattle(); const b = boss, r = Judge.judge(doc, b, measure), won = r.score >= b.pass, n = Bosses.indexOf(b);
  if (won) { S.wins = [...new Set([...(S.wins || []), n])]; S.portfolio = [clone(doc), ...(S.portfolio || [])].slice(0, 12); save(); party(); }
  sfx(won ? 'win' : 'lose');
  $('#v').innerHTML = `<div class="card" style="text-align:center"><div style="font-size:70px">${won ? '🏆' : '💀'}</div><h2>${won ? 'Client saved!' : 'Revision!'} ${r.score}/100</h2>
    <img alt="Your design" src="${png(doc)}" style="width:100%;border-radius:12px;margin:8px 0">
    <p>${won ? (n === 3 ? 'Oga Revision opens his mouth… "Beautiful." Then he faints.' : 'Your design is now in your portfolio.') : (r.rules.find(x => !x.ok) || { tip: '' }).tip}</p>
    <div class="row" style="justify-content:center"><button onclick="openStudio(Bosses[${n}].doc,Bosses[${n}])">🔁 Again</button><button class="ghost" onclick="show('story')">🎭 Story</button></div></div>`;
  boss = null;
}
