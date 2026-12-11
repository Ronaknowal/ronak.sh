// Enumerate every reachable lab state's printed numbers, for the practice leak check.
import { pathToFileURL } from 'node:url';
const root = 'C:/Personal Projects and files/Portfolio/Portfolio/src/learn/data/';
const m = await import(pathToFileURL(root + 'edge-on-premise-models.js').href);
const fmt = (x, d = 2) => (x === 0 ? '0' : Number(x.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }));
const out = new Set();
const KV = [1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072];
for (const model of Object.keys(m.SPECS.models)) for (const f of Object.keys(m.SPECS.formats_bits_per_weight)) for (const kv of KV) {
  const b = m.budget(model, f, kv);
  for (const v of [b.weights, b.kv, b.runtime, b.total]) out.add(`${fmt(v / 1e9, v < 1e10 ? 2 : 1)} GB`);
  for (const d of Object.keys(m.SPECS.devices)) out.add(fmt(m.decodeBound(model, f, kv, d), 1));
}
for (const chip of m.APPLE.chips) for (const f of ['F16', 'Q8_0', 'Q4_0']) {
  out.add(fmt(m.appleBound(chip, f), 1));
  if (chip.tg128[f]) out.add(`${Math.round(100 * chip.tg128[f] / m.appleBound(chip, f))}%`);
}
for (const chip of m.APPLE.chips) { const f0 = chip.tg128.F16 ? 'F16' : 'Q8_0'; out.add(fmt(chip.tg128.Q4_0 / chip.tg128[f0], 2)); out.add(fmt(chip.pp512.Q4_0 / chip.pp512[f0], 2)); }
const RTT = [5, 10, 20, 40, 80, 150, 300, 600];
for (const r of RTT) for (let p = 50; p <= 4000; p += 50) {
  out.add(`${fmt(m.cloudMs(p, r), 0)} ms`); out.add(`${fmt(m.edgeMs(p), 0)} ms`); out.add(`${fmt(m.crossoverRttMs(p), 0)} ms`);
}
console.log(JSON.stringify([...out]));
