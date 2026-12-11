// Practice leak check for the Multi-Region lesson.
// node leak-check.mjs <page-text-file>
// The page text file is the rendered lesson text with practice disclosures closed and the practice
// section removed (written by the browser check). The script also reads every programme output and
// sweeps every reachable lab state through the page's own models, then reports any practice answer
// or distinctive setup value found outside the practice section.
import fs from 'fs';
import path from 'path';
import url from 'url';

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const m = await import(url.pathToFileURL(path.join(root, 'src/learn/data/multi-region-models.js')));

const answers = {
  1: ['7,488', '74.9', '1.58', '9,832', '98.3', '2.01', '729 ms', '493 ms', '443 ms', '969', '573 ms', '523 ms', '143 ms', '223 ms', 'São Paulo'],
  2: ['49.5', '67 s', '99,000', '64,000', '136 s', '482', '35 s', '900 s'],
  3: ['0.25 s', '9,360', '3.53 nines', '2.968', '0.0005 s', '5.5 ×', '99.8%', '6.5 h'],
  4: ['27.4%', '45%', '62 units', '34.1', '18.6', '9.3', '55-unit'],
  5: ['Tokyo, Tokyo (104 ms) and then Virginia (202 ms)'],
  6: ['forgot its formatting rules'],
  7: ['tutoring'],
};

const fmt = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const lab = [];
for (const site of m.USER_SITES) for (const region of m.REGIONS) {
  const parts = ['direct', 'edge', 'reused'].map(c => m.total(m.ttftParts(site, region, c)));
  lab.push(parts.map(v => `${fmt(v)} ms`).join(' '), `${fmt(m.ACCESS_RTT_MS + m.rttMs(site, region))} ms`, `${fmt(parts[0] - parts[1])} ms`);
  if (site !== region) lab.push(`${fmt(m.fibreFloorMs(site, region))} ms`);
}
const clients = m.failoverClients();
for (let ttl = 0; ttl <= 300; ttl += 10) for (let iv = 5; iv <= 60; iv += 5) for (let k = 0; k <= 10; k += 1) {
  const r = m.failover(ttl, iv, k * 0.05, clients);
  lab.push(`${fmt(r.mean, 1)} s ${fmt(r.worst)} s ${r.detect} s ${fmt(Math.ceil(3000 * r.mean))} ${fmt(3000 * r.detect)}`);
}
for (const a of [0.99, 0.995, 0.999, 0.9999]) for (let q = 0; q <= 8; q += 1) for (let n = 1; n <= 5; n += 1) {
  const d = m.downtime(a, n, q / 2);
  lab.push(`${fmt(d.independent, 1)} s ${fmt(d.independent * 1000, 1)} ms ${fmt(d.correlated)} s ${fmt(d.nines, 2)} nines`);
}
for (let n = 2; n <= 6; n += 1) for (let u = 30; u <= 95; u += 1) for (const lost of [1, 2]) {
  const k = Math.min(lost, n - 1), load = m.survivorLoad(u / 100, n, k), safe = m.safeUtilisation(n, k);
  const shed = Math.max(0, load - 1) * (n - k) / (u / 100 * n);
  lab.push(`${Math.round(load * 100)}% ${(safe * 100).toFixed(1)}% ${Math.round(shed * 100)}%`);
}

const page = fs.readFileSync(process.argv[2], 'utf8');
const code = path.join(root, 'public/learn-code/multi-region');
const outputs = fs.readdirSync(code).filter(f => /\.(txt|md|py)$/.test(f)).map(f => [f, fs.readFileSync(path.join(code, f), 'utf8')]);
const sources = [['page text', page], ['lab states', lab.join('\n')], ...outputs];

const found = [];
const ctx = (t, a) => t.split('\n').find(line => line.includes(a)) || '';
for (const [task, list] of Object.entries(answers)) for (const a of list) for (const [name, text] of sources) {
  const re = new RegExp(`(?<![0-9.,])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![0-9])`);
  if (re.test(text)) found.push(`practice ${task}: "${a}" in ${name}: ${ctx(text, a).slice(0, 90)}`);
}
console.log(JSON.stringify({ labStates: lab.length, sources: sources.map(s => s[0]), found }, null, 1));
