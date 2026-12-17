// Build summary.md from agg.json
const fs = require('fs');
const path = require('path');
const a = require('./agg.json');
const topics = require('./topics.json');
const by = new Map(a.map((o) => [o.id, o]));
const real = (o) => o.counts.R2 + o.counts.R2other + o.counts.R3 + o.counts.R3box + o.counts.R4;
const hit = a.filter((o) => real(o) > 0).sort((x, y) => real(y) - real(x));
const clean = topics.filter((t) => by.has(t) && real(by.get(t)) === 0);
const missing = topics.filter((t) => !by.has(t));
const n = (k) => a.filter((o) => o.counts[k] > 0).length;
const ex = (o, cat, k = 2) => o.items.filter((i) => i.cat === cat).sort((p, q) => (p.size || 99) - (q.size || 99) || (q.over || 0) - (p.over || 0)).slice(0, k).map((i) => {
  if (cat.startsWith('R2')) return `${JSON.stringify(i.text.slice(0, 24))} ${i.size}px`;
  if (cat === 'R3') return `\`${i.text}\``;
  if (cat === 'R3box') return `${JSON.stringify(i.text.slice(0, 24))} +${i.over}px`;
  if (cat === 'R4') return `${JSON.stringify(i.text.slice(0, 20).replace(/\n/g, ' '))} ${i.size}px`;
}).join('; ');
let md = fs.readFileSync(path.join(__dirname, 'summary-head.md'), 'utf8');
md += `\n## Totals\n\n- Lessons scanned: ${a.length} of ${topics.length}${missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''}\n- Clean on all four rules: **${clean.length}**\n- Lessons with real hits: **${hit.length}**\n  - R2 drawing labels < 12 px at 390/32 (incl. lab states): ${n('R2')}\n  - R2 other (non-drawing text < 12 px at 32 px default): ${n('R2other')}\n  - R3 mid-word breaks: ${n('R3')}\n  - R3 box overruns: ${n('R3box')}\n  - R4 bare monospace: ${n('R4')}\n- Script errors: ${a.filter((o) => o.errors.length).map((o) => o.id + ': ' + o.errors[0]).join('; ') || 'none'}\n\nCounts are distinct (rule, element path, text) findings, merged across widths and lab states.\n`;
md += `\n## Lessons with hits\n\n| Lesson | R2 | R2 other | R3 | R3 box | R4 | Worst examples |\n|---|---:|---:|---:|---:|---:|---|\n`;
for (const o of hit) {
  const c = o.counts;
  const w = ['R2', 'R2-nondrawing', 'R3', 'R3box', 'R4'].filter((k) => o.items.some((i) => i.cat === k)).map((k) => `${k.replace('-nondrawing', 'o')}: ${ex(o, k)}`).join(' / ');
  md += `| ${o.id} | ${c.R2 || ''} | ${c.R2other || ''} | ${c.R3 || ''} | ${c.R3box || ''} | ${c.R4 || ''} | ${w.replace(/\|/g, '¦')} |\n`;
}
md += `\n## Clean lessons (${clean.length})\n\n${clean.join(', ')}\n`;
md += `\n## Informational (not counted)\n\n- R2 at 1280/16 control: ${n('R2ctl')} lessons have text < 12 px at a 16 px default (expected for fixed-px labels; they become real only if still < 12 at 390/32).\n- R3 code-forced (a code token longer than its whole line, broken where it cannot fit alone, which item 16 allows): ${n('R3codeForced')} lessons.\n- \`ui-monospace, monospace\` stacks: ${n('R4ui')} lessons. Measured in this Edge build with a 32 px profile: \`ui-monospace, monospace\` computes to 32 px while bare \`monospace\` computes to 13 px, so these are not R4 sizing failures (on Windows they render in the fallback monospace face).\n`;
fs.writeFileSync(path.join(__dirname, 'summary.md'), md);
console.log('clean', clean.length, 'hit', hit.length, 'R2', n('R2'), 'R2o', n('R2other'), 'R3', n('R3'), 'R3box', n('R3box'), 'R4', n('R4'));
