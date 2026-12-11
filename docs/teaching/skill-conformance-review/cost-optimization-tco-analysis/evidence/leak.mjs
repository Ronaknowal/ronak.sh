// node leak.mjs [body.txt ...] : practice answers and setups against every reachable lab state,
// (34,864 and $63.158, the sourced H200 rate and p5en price practice 1 uses, are cited in the references on purpose)
// the programme bundle and the rendered lesson body (practice section removed).
import fs from 'node:fs';
import { TCO_DATA } from '../../../../../src/learn/data/cost-tco-data.js';
import { OPTIONS, breakEvenModel, reserveCost } from '../../../../../src/learn/data/cost-tco-models.js';

// Same formatting as CostTcoShared.jsx.
const money = (v, d = 0) => `${v < 0 ? '−⁠' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const count = (v, d = 0) => Number(v.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

const PRACTICE = {
  1: ['$46,105', '91,623', '45,811', '$1.006', '0.553', '64,136', '$35,000', '89,127', '139,792', '190,457', '128,272', '192,407', '50,665', '$0.91', '$0.655', '$0.255', '$210,000'],
  2: ['0.822', '0.575', '0.342', '0.123', '0.027', '0.786', '2,110', '1,204.5', '1,564.5', '1,349', '18.5 P', '151.5 P', '107.5 P', 'at least 2 in 600'],
  3: ['$8,468', '23,652', '$1.023', '$0.511', '0.716', '$11.60', '9,000 tokens'],
  4: ['$90,000', '$6,000', '$40,000', '2.47', '$102,000', '$96,000', '$120,000', 'hospital'],
  5: ['$0.615', '$33,545', '$50,903', '$68,260', '$85,617', '$479,700', '$662,902', '54,545', '82,768', '110,991', '139,215', '167,438', '195,661', '223,883', '$67,650', '$73,800'],
  6: ['$8,463.71', '$2,040', '219,028', '98,118', '118,270', '138,421', '158,573', '198,876', '232,026', '$200 per kW'],
};

// Every reachable lab state, as the strings the readouts and drawings print.
const states = new Set();
for (const option of OPTIONS) for (let k = 10; k <= 100; k++) for (let fi = 0; fi <= 12; fi++) for (let e = 0; e <= 8; e++) {
  const price = k / 50, fraction = 0.3 + fi * 0.05, fte = e / 2;
  const m = breakEvenModel({ option, fraction, fte, price });
  const parts = [money(m.N), count(m.K), money(m.perMtokFull, 3), `$${price.toFixed(2)}`, money(m.S), fraction.toFixed(2), fte.toFixed(1)];
  if (m.volume !== null) {
    parts.push(count(m.volume), count(m.always), String(Math.max(1, Math.ceil(m.volume / m.K - 1e-12))));
    const z = breakEvenModel({ option, fraction, fte: 0, price });
    if (z.volume !== null) parts.push(count(z.volume));
  }
  states.add(parts.join(' | '));
}
for (const burst of ['on_demand', 'spot']) for (let r = 0; r <= 11; r++) {
  const c = reserveCost(r, burst), best = TCO_DATA.reserve.burst[burst].best;
  states.add([money(c.committed), count(c.idleHours), count(c.burstHours), money(c.burst), money(c.total), String(best), money(TCO_DATA.reserve.burst[burst].rows[best].cost)].join(' | '));
}
const labText = [...states].join('\n');

const bundleDir = new URL('../../../../../public/learn-code/cost-tco/', import.meta.url);
const bundle = fs.readdirSync(bundleDir).map(f => [f, fs.readFileSync(new URL(f, bundleDir), 'utf8')]);
const bodies = process.argv.slice(2).map(f => [f, fs.readFileSync(f, 'utf8')]);

const hits = [];
const boundary = (text, token) => {
  const re = new RegExp(`(^|[^0-9.,])${token.replace(/[.*+?^${}()|[\]\\$]/g, '\\$&')}([^0-9]|$)`);
  return re.test(text);
};
for (const [n, tokens] of Object.entries(PRACTICE)) for (const t of tokens) {
  if (boundary(labText, t)) hits.push(`practice ${n}: "${t}" in a lab state`);
  for (const [f, text] of bundle) if (boundary(text, t)) hits.push(`practice ${n}: "${t}" in ${f}`);
  for (const [f, text] of bodies) if (boundary(text, t)) hits.push(`practice ${n}: "${t}" in body ${f}`);
}
console.log(`${states.size} lab states, ${bundle.length} bundle files, ${bodies.length} bodies`);
console.log(hits.length ? hits.join('\n') : 'leaks: 0');
