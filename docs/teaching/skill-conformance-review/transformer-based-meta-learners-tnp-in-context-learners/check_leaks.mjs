// node check_leaks.mjs : do labs, drawings, tables or shown programs give away a practice answer (task 1: 0.588, 0.575, 0.425; task 5: 0.661, 0.339; task 7: 0.590, 0.762, 0.343)?
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'), at = p => path.join(root, p);
const asked = ['0.588', '0.575', '0.425', '0.661', '0.339', '0.590', '0.762', '0.343'], page = fs.readFileSync(at('src/learn/data/topics/table-reader.jsx'), 'utf8');
const { tinyShare } = await import(pathToFileURL(at('src/learn/data/table-reader-model.js')).href), results = (await import(pathToFileURL(at('src/learn/data/table-reader-results.js')).href)).default;
let states = 0, found = 0; const hit = (where, text) => { found++; console.log(where, 'shows', text); };
const walk = cut => { states++; const { weights, share } = tinyShare(cut); for (const v of [share, ...weights]) for (const a of asked) if (Math.abs(v - Number(a)) < 0.0005) hit(`first lab ${JSON.stringify(cut)} (printed with two decimals only: ${v.toFixed(2)})`, a); if (cut.length < 6) for (const s of [[1, 1], [1, 0], [0, 1], [0, 0]]) walk([...cut, s]); };
walk([]);
for (const copies of [1, 2, 6]) for (const swapped of [0, 1]) for (const places of [0, 1]) for (const extra of [0, 1]) { states++; const pair = swapped ? [[1, -1], [3, 1]] : [[3, 1], [1, -1]], rows = copies === 1 ? pair : Array(copies).fill([3, 1]); let sum = extra, says = 0; rows.forEach(([fit, y], i) => { const f = fit * (places ? i + 1 : 1); sum += f; says += f * y; }); for (const a of asked) if ((says / sum).toFixed(3) === a) hit('second lab', a); }
const start = page.indexOf('data-lesson-ending="practice"'), body = page.slice(0, start) + page.slice(page.indexOf('data-lesson-ending="further-learning"'));
for (const a of asked) if (body.includes(a)) hit('page text', a);
for (const f of ['small_reader.py', 'together.stdout.txt', 'small_reader.stdout.txt', 'count_carts.py', 'count_carts.stdout.txt', 'swap_rows.stdout.txt', 'wrong_list.stdout.txt']) for (const a of asked) if (new RegExp(`(?<![\\d-]|-0)0?\\.${a.slice(2)}(?!\\d)`).test(fs.readFileSync(at('public/learn-code/table-reader/' + f), 'utf8'))) hit(f, a);
const scan = (v, where) => typeof v === 'number' ? asked.forEach(a => Math.abs(v).toFixed(3) === a && console.log('same digits, another meaning (a log score):', where, v)) : v && typeof v === 'object' && Object.entries(v).forEach(([k, x]) => scan(x, where + '/' + k));
scan(results.opening, 'opening'); scan(results.count, 'count');
console.log(states, 'lab states,', found, 'leaks');
