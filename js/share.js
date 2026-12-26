/* Draws the learner's passed design as a 1080x1080 PNG, with caption and share buttons. */
function drawResult(lesson, s) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1080;
  const x = cv.getContext('2d'), c = lesson.content;
  const [bg, ink] = { grey: ['#777', '#999'], dark: ['#14142b', '#fff'], light: ['#fff7ea', '#222'] }[s.bg];
  const accent = { grey: '#8c8c8c', gold: '#ffc83d', green: '#35d07f', red: '#ff5d6c' }[s.accent];
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1080); x.textBaseline = 'middle';
  const weight = s.weight === 'bold' ? 800 : 300;
  const items = [];
  if (s.photo !== 'none') items.push({ text: c.emoji, size: s.photo === 'big' ? 250 : 120, weight: 400, color: ink });
  items.push({ text: s.caps === 'UPPER' ? c.headline.toUpperCase() : c.headline, size: { small: 60, big: 110, huge: 150 }[s.head], weight, color: s.accent === 'grey' ? ink : accent });
  items.push({ text: c.detail, size: 50, weight, color: ink });
  const action = { text: c.action, size: 50, weight: 700, color: s.button === 'button' ? '#111' : ink, pill: s.button === 'button' };
  s.order === 'action top' ? items.unshift(action) : items.push(action);
  if (s.extra !== 'clean') items.push({ text: '💥 ✨ WOW!! 🔥 %%% ✨ 💥', size: 55, weight: 400, color: ink });
  const gap = s.gap === 'airy' ? 55 : 8, pad = s.margin === 'safe' ? 80 : 0;
  let y = (1000 - items.reduce((h, i) => h + i.size * 1.25 + gap, 0)) / 2;
  items.forEach((i, n) => {
    const align = s.align === 'mixed' ? ['left', 'right', 'center'][n % 3] : s.align;
    let size = i.size;
    do { x.font = `${i.weight} ${size}px system-ui, sans-serif`; size -= 2; } while (x.measureText(i.text).width > 1080 - 2 * pad - (i.pill ? 90 : 0));
    const w = x.measureText(i.text).width + (i.pill ? 90 : 0);
    const left = align === 'left' ? pad : align === 'right' ? 1080 - pad - w : (1080 - w) / 2;
    const mid = y + i.size * .625;
    if (i.pill) { x.fillStyle = accent; x.beginPath(); x.roundRect(left, mid - i.size * .8, w, i.size * 1.6, i.size); x.fill(); }
    x.fillStyle = i.color; x.textAlign = 'left'; x.fillText(i.text, left + (i.pill ? 45 : 0), mid);
    y += i.size * 1.25 + gap;
  });
  x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(0, 1010, 1080, 70);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '600 30px system-ui, sans-serif';
  x.fillText(`Practice project · ${lesson.name} · eMac Design Academy (demo)`, 540, 1045);
  return cv;
}

function showResult(box, lesson, state) {
  const cv = drawResult(lesson, { ...state }), url = cv.toDataURL('image/png');
  box.innerHTML = `<img alt="Your finished design" src="${url}" style="width:100%;border-radius:12px">
    <textarea id="cap" rows="7" style="width:100%;margin-top:8px;border-radius:10px;padding:10px;font:inherit"></textarea>
    <div class="row"><a download="emac-design-${lesson.id + 1}.png" href="${url}"><button>⬇️ Image</button></a>
    <button id="copy">📋 Copy caption</button><button id="share" hidden>📤 Share</button>
    <a href="https://www.linkedin.com/feed/" target="_blank" rel="noopener"><button class="ghost">in LinkedIn</button></a></div>
    <div class="m" id="note">Save the image, copy the caption, then post. Nothing is posted for you.</div>`;
  const cap = box.querySelector('#cap'); cap.value = Story.caption(lesson);
  box.querySelector('#copy').onclick = async () => {
    try { await navigator.clipboard.writeText(cap.value); box.querySelector('#note').textContent = 'Caption copied ✔'; }
    catch (e) { cap.select(); box.querySelector('#note').textContent = 'Press and hold to copy the selected text.'; }
  };
  cv.toBlob(blob => {
    const data = { files: [new File([blob], 'emac-design.png', { type: 'image/png' })] };
    if (navigator.canShare && navigator.canShare(data)) {
      const b = box.querySelector('#share'); b.hidden = false;
      b.onclick = () => navigator.share({ ...data, text: cap.value }).catch(() => {});
    }
  });
}
