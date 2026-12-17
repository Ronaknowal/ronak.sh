// Aggregate results.jsonl -> per-lesson deduped findings (agg.json) and print a compact view.
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const rows = fs.readFileSync(path.join(dir, 'results.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const latest = new Map(); for (const r of rows) latest.set(r.id, r);
const out = [];
for (const r of latest.values()) {
  const m = new Map();
  const add = (h, where) => {
    let cat = h.rule;
    if (h.rule === 'R2') { if (where.startsWith('1280')) cat = 'R2-16px-control'; else if (!h.drawing) cat = 'R2-nondrawing'; }
    if (h.rule === 'R3' && h.sub === 'forced' && h.code) cat = 'R3-code-forced';
    const key = cat + '|' + h.sel + '|' + h.text;
    if (!m.has(key)) m.set(key, { cat, sel: h.sel, text: h.text, ctx: h.ctx, size: h.size, family: h.family, wrap: h.wrap, kind: h.kind, over: h.over, where: [], shot: h.shot });
    const e = m.get(key); if (e.where.length < 6 && !e.where.includes(where)) e.where.push(where); if (!e.shot && h.shot) e.shot = h.shot; if (h.size && h.size < (e.size || 99)) e.size = h.size;
  };
  for (const [w, x] of Object.entries(r.widths)) for (const h of x.hits) add(h, `${w}/${x.htmlPx}`);
  for (const lab of r.labs) for (const h of lab.hits) for (const s of h.states || ['?']) add(h, `lab${lab.lab}@390/32:${s}`);
  const items = [...m.values()];
  const count = (c) => items.filter((i) => i.cat === c).length;
  out.push({ id: r.id, labs: r.labs.length, labStates: r.labs.reduce((s, l) => s + l.states, 0), errors: r.errors, counts: { R2: count('R2'), R2other: count('R2-nondrawing'), R3: count('R3'), R3box: count('R3box'), R4: count('R4'), R2ctl: count('R2-16px-control'), R3codeForced: count('R3-code-forced'), R4ui: count('R4ui') }, items });
}
fs.writeFileSync(path.join(dir, 'agg.json'), JSON.stringify(out, null, 1));
if (process.argv[2] === 'show') for (const o of out) { const c = o.counts; if (c.R2 + c.R3 + c.R3box + c.R4 + c.R2other) console.log(o.id, JSON.stringify(c)); }
console.log('lessons', out.length);
