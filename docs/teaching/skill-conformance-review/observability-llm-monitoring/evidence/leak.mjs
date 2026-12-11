// node leak.mjs : every practice setup and answer value against the lesson body (outside practice, with
// drawing labels; body.txt written by check.cjs), the programmes and their outputs, and the lab readouts
// over every reachable lab state. Writes leak.json.
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..', '..', '..');
const M = await import(pathToFileURL(join(root, 'src', 'learn', 'data', 'llm-observability-models.js')).href);
const D = await import(pathToFileURL(join(root, 'src', 'learn', 'data', 'llm-observability-data.js')).href);
const norm = s => s.replace(/−/g, '-').replace(/ /g, ' ');

const PRACTICE = {
  1: ['310', '702', '935', '994', '0.371', '1.381', '2.398', '0.935', '15/59', '55/59', '392'],
  2: ['800, 950', '100, 300', '1.667', '1,370', '1,330', '80/120', 'reranking'],
  3: ['99.5%', '2,000 requests a minute', '3.1%', '4.0%', '3.4%', '3.2%', '6.2', '6.8', '6.4', '5.7%', '4.4 days', 'transcription'],
  4: ['300 requests a second', '9 spans', '700 bytes', '163.3', '4.74 GB', '15.26', '9.6%', '12.2%', '103,680', '12,600', '20 GB'],
  5: ['344', '100 of 120', '0.860', '0.823', '0.891', '0.833', '0.757', '0.889', '2,300', 'legal-drafting'],
  6: ['0.54', '0.5345', '8.64', 'minute 615'],
};

const sources = {};
sources.body = norm(readFileSync(join(here, 'body.txt'), 'utf8'));
const code = join(root, 'public', 'learn-code', 'llm-observability');
const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk(code)) sources[f.slice(code.length + 1)] = norm(readFileSync(f, 'utf8'));

const lab = [];
const SIZES = [50, 100, 150, 200, 300, 400, 500, 750, 1000, 1250, 1500, 2000];
for (const name of M.LAYOUT_NAMES) for (const n of SIZES) for (const q of [0.5, 0.95, 0.99]) {
  const xs = M.TTFT_SAMPLES.slice(0, n), b = M.LAYOUTS[name], c = M.bucketCounts(xs, b);
  const e = M.estimateQuantile(q, b, c), x = M.exactQuantile(xs, q), err = e.value - x;
  const i = e.bucket, inside = c[i] - (i ? c[i - 1] : 0), slo = c[b.indexOf(1)];
  lab.push(`${e.value.toFixed(3)} s ${x.toFixed(3)} s ${Math.abs(err).toFixed(3)} s ${Math.abs(100 * err / x).toFixed(0)}% rank ${(q * n).toLocaleString('en-GB')} ${inside} ${slo}/${n} = ${(slo / n).toFixed(4)}`);
}
for (const p of ['head', 'tail']) for (let r = 0; r <= 40; r++) {
  const rate = r * 0.005, keep = p === 'head' ? M.headKeeps : M.tailKeeps;
  const k = D.SAMPLED_TRACES.filter(t => keep(t, rate)).length, s = M.expectedShare(p, rate);
  lab.push(`${k} of 400 ${(100 * s).toFixed(2)}% ${M.gbPerDay(1000, s).toFixed(1)} GB`);
}
for (const a of [0.1, 0.5, 2]) for (let i = 0; i <= 18; i++) {
  const s = Math.round((0.7 + i * 0.05) * 100) / 100, c = M.driftCounts(M.scaled(M.DRIFT.today, s));
  lab.push(`${M.psi(c, M.DRIFT.base, a).toFixed(4)} ${M.naiveKl(c, M.DRIFT.base, 1e-6).toFixed(4)} ${M.naiveKl(c, M.DRIFT.base, 1e-12).toFixed(4)} ${Math.max(...M.psiParts(c, M.DRIFT.base, a)).toFixed(3)}`);
}
const SH = [0.02, 0.03, 0.05, 0.08, 0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1], DU = [5, 10, 20, 30, 60, 90, 120, 180, 240, 360, 480, 720, 1080, 1440, 2160, 2880];
for (const e of SH) for (const d of DU) lab.push(`${(e / 0.01).toFixed(0)} ${(100 * M.budgetUsed(d, e)).toFixed(2)}% ${M.burnAlerts(600, d, e).map(a => (a.span ? `${a.span[0] - 600} ${a.span[1] - 600}` : '-')).join(' ')}`);
sources.labs = lab.join('\n');

const hits = [];
for (const [ex, tokens] of Object.entries(PRACTICE)) for (const t of tokens) {
  const tt = norm(t);
  for (const [name, text] of Object.entries(sources)) {
    const i = text.indexOf(tt);
    if (i >= 0) hits.push({ practice: Number(ex), token: t, source: name, context: text.slice(Math.max(0, i - 50), i + 50).replace(/\s+/g, ' ') });
  }
}
writeFileSync(join(here, 'leak.json'), JSON.stringify({ tokens: Object.values(PRACTICE).flat().length, sources: Object.keys(sources).length, labStates: lab.length, hits }, null, 1) + '\n');
console.log(`tokens ${Object.values(PRACTICE).flat().length}, lab states ${lab.length}, hits ${hits.length}`);
for (const h of hits) console.log(`P${h.practice} "${h.token}" in ${h.source}: …${h.context}…`);
