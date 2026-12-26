/* The Judge: real, rule-based design checks on a 1000x1000 artboard. No AI, works offline. */
(function (root) {
  const lum = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const contrast = (a, b) => { const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + .05) / (l + .05); };
  const rough = i => i.text.length * i.size * (i.bold ? .58 : .52);
  function box(i, measure = rough) {
    const w = measure(i) + (i.fill ? i.size : 0), h = i.size * (i.fill ? 1.8 : 1.2);
    return { l: i.x - w / 2, r: i.x + w / 2, t: i.y - h / 2, b: i.y + h / 2, w, h };
  }
  const isText = i => /[a-z0-9]/i.test(i.text);
  function judge(doc, brief = {}, measure) {
    const items = doc.items.filter(i => i.text.trim()), boxes = items.map(i => box(i, measure)), texts = items.filter(isText);
    const words = items.map(i => i.text).join(' ').toLowerCase();
    const missing = (brief.words || []).filter(w => !words.includes(w.toLowerCase()));
    const weak = texts.filter(i => contrast(i.color, i.fill || doc.bg) < (i.size >= 60 ? 3 : 4.5));
    const outside = boxes.filter(b => b.l < 40 || b.r > 960 || b.t < 40 || b.b > 960);
    let overlaps = 0;
    boxes.forEach((a, n) => boxes.slice(n + 1).forEach(b => { if (a.l < b.r - 6 && a.r > b.l + 6 && a.t < b.b - 6 && a.b > b.t + 6) overlaps++; }));
    const sizes = texts.map(i => i.size).sort((a, b) => b - a);
    const loose = items.filter((i, n) => items.length > 1 && !(Math.abs(i.x - 500) <= 15 || boxes.some((b, m) => m !== n && (Math.abs(b.l - boxes[n].l) <= 15 || Math.abs(items[m].x - i.x) <= 15))));
    const colours = new Set(items.flatMap(i => [isText(i) && i.color, i.fill]).filter(Boolean));
    const rules = [
      ['📋', 'Brief', 25, items.length > 0 && !missing.length, missing.length ? `Where is "${missing[0]}"? The client asked for it.` : 'Add something first.'],
      ['🌗', 'Contrast', 20, texts.length > 0 && !weak.length, weak.length ? `I cannot read "${weak[0].text}". Change its colour.` : 'There are no words to read.'],
      ['🔲', 'Margins', 15, items.length > 0 && !outside.length, 'Something is falling off the edge.'],
      ['🧱', 'No collisions', 15, items.length > 0 && !overlaps, 'Your items are fighting. Separate them.'],
      ['🔠', 'Hierarchy', 10, sizes.length > 1 && sizes[0] >= sizes[1] * 1.4, 'Which is the headline? Make one clearly biggest.'],
      ['📐', 'Alignment', 10, items.length > 0 && !loose.length, 'Line things up. Use the centre guide.'],
      ['🧹', 'Restraint', 5, items.length > 0 && items.length <= 7 && colours.size <= 4, 'Too much. Remove items or colours.']
    ].map(([icon, name, points, ok, tip]) => ({ icon, name, points, ok, tip }));
    let score = rules.reduce((s, r) => s + (r.ok ? r.points : 0), 0);
    if (missing.length) score = Math.min(score, 60); // a pretty design that ignores the brief still fails
    return { score, rules };
  }
  const api = { contrast, box, judge };
  if (typeof module !== 'undefined') module.exports = api; else root.Judge = api;
})(this);
