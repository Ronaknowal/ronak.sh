// node parity.mjs : browser cost model against the saved programme outputs
import fs from 'node:fs';
import { TCO_DATA } from '../../../../../src/learn/data/cost-tco-data.js';
import { OPTIONS, X, apiPrice, benchmarkCapacity, breakEvenModel, nodeCapacity, nodeMonthly, reserveCost, staffMonthly } from '../../../../../src/learn/data/cost-tco-models.js';

const B = new URL('../../../../../public/learn-code/cost-tco/', import.meta.url);
const read = f => JSON.parse(fs.readFileSync(new URL(f, B), 'utf8'));
const be = read('break_even.json'), rm = read('reserve_mix.json'), st = read('cost_stack.json'), inputs = read('tco_inputs.json');
const bad = [];
const close = (a, b, what) => { if (a === null || b === null ? a !== b : Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(b))) bad.push(`${what}: ${a} vs ${b}`); };

for (const [k, v] of Object.entries(inputs)) close(X[k], v.value, `input ${k}`);
close(apiPrice(), be.api_per_mtok, 'api price');
close(nodeCapacity(), be.capacity, 'capacity');
close(benchmarkCapacity(), be.benchmark_capacity, 'benchmark capacity');
close(staffMonthly(1.5), be.staff, 'staff');
for (const o of OPTIONS) {
  close(nodeMonthly(o), be.options[o].node_monthly, `node ${o}`);
  close(breakEvenModel({ option: o, fraction: 0.6, fte: 1.5, price: apiPrice() }).volume, be.options[o].full, `break-even ${o}`);
  close(breakEvenModel({ option: o, fraction: 0.6, fte: 0, price: apiPrice() }).volume, be.options[o].compute_only, `compute-only ${o}`);
  close(breakEvenModel({ option: o, fraction: 0.6, fte: 1.5, price: apiPrice() }).always, be.options[o].full_always, `always ${o}`);
  close(breakEvenModel({ option: o, fraction: 0.6, fte: 0, price: apiPrice() }).always, be.options[o].compute_only_always, `compute-only always ${o}`);
  for (const t of be.tax) close(nodeMonthly(o) / (benchmarkCapacity() * t.u), t[o], `tax ${o} ${t.u}`);
}
for (const burst of ['on_demand', 'spot']) for (const row of rm.burst[burst].rows) {
  const c = reserveCost(row.reserved, burst);
  close(c.total, row.cost, `reserve ${burst} ${row.reserved}`);
  close(c.burstHours, row.burst_hours, `burst h ${burst} ${row.reserved}`);
  close(c.idleHours, row.idle_hours, `idle h ${burst} ${row.reserved}`);
}
if (JSON.stringify(TCO_DATA.reserve.nodes) !== JSON.stringify(rm.nodes)) bad.push('trace differs');
for (const row of st.rows) close(TCO_DATA.stack.rows.find(r => r.mode === row.mode).total, row.total, `stack ${row.mode}`);
console.log(bad.length ? bad.join('\n') : 'parity: 0 mismatches');
