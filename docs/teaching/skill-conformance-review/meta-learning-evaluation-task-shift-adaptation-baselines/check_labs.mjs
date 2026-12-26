// node check_labs.mjs : what the lab model computes, for check_claims.py
import * as m from '../../../../src/learn/data/meta-eval-model.js'; import r from '../../../../src/learn/data/meta-eval-results.js';
const k = r.kiosk, out = [], G = m.GRID;
for (const [kind, size] of [['parks', 0], ['busier', 1], ['busier', 3], ['cold', 2], ['cold', 3], ['hot', 3]]) for (const n of [5, 10]) { const f = m.boxes(k, kind, size), x = k.x.slice(0, n), y = x.map((v, i) => f(v) + k.chance[i]); const s = q => r.settings[`parks|${n}|${q}`];
  out.push({ kind, size, n, truth: G.map(f), habit: G.map(m.habitCurve(x, y, s('learned habit')[1])), own: G.map(m.ownCurve(x, y, ...s('own notes alone'))), pull: G.map(m.pullCurve(x, y, s('pull to the average')[1])) }); }
const alarms = []; for (const a of [0, 4, 9, 12, 30]) for (const b of [0, 20, 30]) for (const size of [0, 1.5, 3]) { const d = [a, b, 16, 22, 25, 28].map(v => v / 30), q = m.alarm(d, size); alarms.push({ d, size, limit: q.limit, share: q.share, first: q.hill[0] }); }
process.stdout.write(JSON.stringify({ out, alarms }));
