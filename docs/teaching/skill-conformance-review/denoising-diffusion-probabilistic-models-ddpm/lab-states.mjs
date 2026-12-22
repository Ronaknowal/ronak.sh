// node lab-states.mjs > lab-states.txt  (from the repository root)
// Prints every number each lab can show, over every reachable state, at the lab's own rounding,
// so the practice leak check can compare answers with all of them.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const M = await import(pathToFileURL(path.join(root, 'src/learn/data/ddpm-models.js')).href);
const read = f => JSON.parse(fs.readFileSync(path.join(root, 'public/learn-code/ddpm', f), 'utf8'));
const num = (v, d) => (Math.abs(v) < 0.5 * 10 ** -d ? '0' : Number(v.toFixed(d)).toString().replace('-', '−'));
const small = v => (!(v > 0) ? '0' : v >= 0.001 ? num(v, 4) : v.toExponential(1));
const pct = v => `${(100 * v).toFixed(1)}%`;
const lin = M.named('linear'), cos = M.named('cosine');
const every10 = new Set(Array.from({ length: 101 }, (_, i) => i * 10));
const out = [];

const fwd = M.forwardChain(lin, M.drawData(2000, 11), 12, every10);
for (const t of every10) { const ab = lin.alphaBar[t]; out.push(`forward ${t}: ${small(ab)} ${num(Math.sqrt(ab), 3)} ${num(Math.sqrt(1 - ab), 3)} ${pct(M.shareBelow(fwd.get(t)))} ${pct(M.exactShareBelow(ab))}`); }
for (const t of every10) { const r = k => k.alphaBar[t] / Math.max(1e-300, 1 - k.alphaBar[t]); out.push(`schedule ${t}: ${small(lin.alphaBar[t])} ${small(r(lin))} ${small(cos.alphaBar[t])} ${small(r(cos))}`); }
for (const v of ['beta', 'betaTilde', 'none']) {
  const states = M.reverseChain(lin, 2000, 21, v, every10);
  for (const t of every10) out.push(`sampler ${v} ${1000 - t}: ${pct(M.shareBelow(states.get(t)))} ${pct(M.exactShareBelow(lin.alphaBar[t]))}${t === 0 ? ' ' + num(M.wasserstein(states.get(0)), 4) : ''}`);
}
const net = read('ddpm-1d-model.json');
for (let t = 1; t <= 1000; t += 1) out.push(`score ${t}: ${num(Math.sqrt(1 - lin.alphaBar[t]), 3)} ${num(M.scoreRows(net, t).gap, 3)}`);
for (const T of [1, 2, 5, 10, 25, 100, 1000]) {
  const x = M.gaussianChain(T, 8000, 40 + T);
  const worst = T === 1 ? null : M.mostTwoPeaked(T);
  out.push(`steps ${T}: ${pct(M.shareBelow(x))} ${num(M.wasserstein(x), 4)} ${worst ? `${worst.t} ${num(worst.x, 2)} ${num(worst.gap, 2)}` : ''}`);
}
const digits = read('digits-samples.json');
for (const run of ['plain', 'clipped']) { const d = digits[run], flat = d.samples.flat(); out.push(`digits ${run}: ${d.sure.filter(p => p > 0.9).length} ${num(Math.min(...flat), 2)} ${num(Math.max(...flat), 2)} ${d.labels.join(' ')}`); }
const chain = read('ddpm-2d-chain.json');
for (const v of Object.keys(chain.chains)) out.push(`spiral ${v}: ${chain.steps.map(t => chain.chains[v][String(t)].filter(([a, b]) => Math.abs(a) > 2.4 || Math.abs(b) > 2.4).length).join(' ')}`);
console.log(out.join('\n'));
