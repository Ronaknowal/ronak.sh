// node check_labs.mjs : states of the labs as JSON for check_claims.py
const root = new URL('../../../../', import.meta.url), m = await import(new URL('src/learn/data/ssl-theory-model.js', root));
const out = { promise: [], cuts: [], clouds: {}, rates: [] };
for (const pass of [0.005, 0.02, 0.1, 0.2]) for (const ferry of [0, 0.02, 0.06, 0.1]) { const T = m.pairTable({ pass, ferry });
  for (const [name, q] of Object.entries(m.QUESTIONS)) for (let k = 1; k <= 8; k++) { const r = m.judge(T, q.yes, k); out.promise.push([pass, ferry, name, q.yes, k, r.a, r.promise, r.tie, r.found, r.wrong.filter(Boolean).length, r.average, r.noIdea]); } }
for (const kind of ['order', 'all', 'inside']) for (let seed = 1; seed < 40; seed++) { const n = m.numbering(kind, seed); out.cuts.push([kind, n, m.sharedBits(m.pairTable(), n), m.bestCut(n, 0).right]); }
for (const [name, c] of Object.entries(m.CLOUDS)) out.clouds[name] = Array.from({ length: 36 }, (_, i) => m.bellTest(m.fromSide(c.points, 5 * i)));
for (let i = 50; i < 100; i += 7) for (const r2 of [0, 0.2, 0.5]) { const a = m.agreements(i / 100, r2); out.rates.push([i / 100, r2, a.truth, a.square, a.fold]); }
console.log(JSON.stringify(out));
