// node check_labs.mjs : states of the three labs, printed as JSON for check_claims.py
const root = new URL('../../../../', import.meta.url), m = await import(new URL('src/learn/data/contrastive-model.js', root));
const out = { truth: m.truth, bound: [], push: [], stale: [] };
for (const [name, r] of Object.entries(m.RATIOS)) for (const k of m.CANDIDATES) for (const all of [true, false]) out.bound.push([k, r, all, m.proves(k, r, all), name]);
for (const tau of [0.03, 0.05, 0.1, 0.2, 0.5, 1, 2]) for (let q = -8; q <= 19; q++) { const p = m.shares([0.8, q * 0.05, 0.5, 0.1, -0.4], tau); out.push.push([tau, q * 0.05, p, m.effectiveStrangers(p)]); }
for (const v of [0, 0.9, 0.99, 0.999]) out.stale.push([v, [1, 8, 32].map(n => m.stale(v, n))]);
console.log(JSON.stringify(out));
