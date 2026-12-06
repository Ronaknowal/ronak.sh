// Recomputes every practice answer and checks that the solutions state it.
// Run from the repository root.
import fs from 'node:fs';
const page = fs.readFileSync('src/learn/data/topics/mixture-of-experts-transformers-moe.jsx', 'utf8');
const practice = page.slice(page.indexOf('11. Practice with new inputs"}</H2>')), body = page.slice(page.indexOf('1. An expert is a network, not a named profession"}</H2>'), page.indexOf('11. Practice with new inputs"}</H2>'));
let bad = 0;
const near = (name, value, shown, text) => { const ok = Math.abs(value - shown) < 6e-4 && practice.includes(text); if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', name, value, text); };
const g = [9 / 20, 6 / 20, 5 / 20], a = [10, -22, 14], dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0), y = dot(g, a);
near('1 normalized', y, 1.4, '= 1.4.'); near('1 full', y * 20 / 30, 0.9333, '= 0.933.');
g.forEach((w, i) => near('2', w * (a[i] - y), [3.87, -7.02, 3.15][i], ['3.87', '−7.02', '3.15'][i])); near('2 idle', 0.1 * -y * 2 / 3, -0.0933, '−0.093.');
const used = [0, 0, 0], lost = []; for (let t = 0; t < 6; t++) for (const e of [0, 1]) if (used[e] < Math.ceil(12 / 3)) used[e]++; else lost.push(t);
near('3 requests', lost.length, 4, 'four assignments total'); near('3 tokens', new Set(lost).size, 2, 'two tokens');
const x = [3, 5, 2, 7], e = [1, 0, 1, 0], f = [v => 2 * v, v => -v], order = [1, 3, 0, 2];
near('4 wrong', Number(order.map(i => f[e[i]](x[i])).join() === '10,14,-3,-2'), 1, '10, 14, −3, −2'); near('4 right', Number(x.map((v, i) => f[e[i]](v)).join() === '-3,10,-2,14'), 1, '−3, 10, −2, 14');
const expert = 3 * 100 * 250; near('5', Math.floor(1200000 / (expert + 100)), 15, 'Fifteen experts'); near('5', 15 * (expert + 100), 1126500, '1,126,500'); near('5', 16 * (expert + 100), 1201600, '1,201,600');
near('5 shared', 14 * (expert + 100) + expert, 1126400, '1,126,400'); near('5 work', 2 * expert + 1500, 151500, '151,500'); near('5 work', 2 * expert + 1400, 151400, '151,400');
near('7', ((3 - 1) ** 2 + (-1 - 1) ** 2) / 2, 4, 'from 5 to 4');
const q = [0.5, 0.25, 0.125, 0.125]; near('8', 4 * dot(q, [0.4, 0.3, 0.2, 0.1]), 1.25, '= 1.25.'); near('8 moved', 4 * dot(q, [0.3, 0.3, 0.2, 0.2]), 1.1, '= 1.1.');
near('9', 3 / 3 - 2 / 3, 1 / 3, '=1/3'); near('10', -3 * 0.375 - 2 * 0.625, -2.375, '−2.375'); near('10', 0.625 * 0.375, 0.234375, '= 0.234');
for (const text of ['1.4.', '0.933', '3.87', '7.02', '3.15', '1,126', '1,201', '2.375', '0.234', 'French', 'inbox', 'weather']) if (body.includes(text)) { bad++; console.log('BAD in body:', text); }
process.exitCode = bad ? 1 : 0; console.log(bad ? `${bad} problems` : 'all practice answers check');
