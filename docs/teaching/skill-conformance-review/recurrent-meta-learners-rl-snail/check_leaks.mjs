// node check_leaks.mjs : is a number asked for in practice 7 (0.282 meals lost, 1.018, 0.698) shown by a lab state, a drawing or a printed output?
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'), at = p => path.join(root, p);
const { family, lookAhead, FISH_CATS } = await import(pathToFileURL(at('src/learn/data/recurrent-meta-model.js')).href);
const asked = [['0.282', 0.282], ['1.018', 1.018], ['0.698', 0.698]]; let states = 0, found = 0;
const shown = (where, v, digits) => { for (const [t, a] of asked) if (Math.abs(v).toFixed(digits) === a.toFixed(digits) && digits >= 3) { found++; console.log(where, 'shows', t); } };
for (let lovers = 3; lovers <= 60; lovers += 3) for (let k = 0; k <= 12; k++) { const dry = 0.3 + 0.05 * k, share = lovers === 33 ? 1 / 3 : lovers / 100, cats = family(share, dry);
  const eaten = share * 0.95 + (1 - share) * 0.05; shown(`first lab ${lovers}% ${dry.toFixed(2)} cost`, dry - eaten, 3);
  for (let m = 1; m <= 20; m++) { states++; const [a, b] = lookAhead(cats, [0, 0, 0, 0], m); shown(`first lab ${lovers}% ${dry.toFixed(2)} stay ${m}`, b - a, 3); } }
let two = 0, seen = new Set();
for (let t = 0; t < 20; t++) for (let a = 0; a <= t; a++) for (let b = 0; a + b <= t; b++) for (let c = 0; a + b + c <= t; c++) { states++; for (const v of lookAhead(FISH_CATS, [a, b, c, t - a - b - c], 20 - t)) for (const n of ['1.02', '1.30']) if (v.toFixed(2) === n) { two++; seen.add(`${n} with ${20 - t} left`); } }
console.log(`second lab: 1.02 or 1.30 (two decimals, fish cats, another task) in ${two} values:`, [...seen].join('; ') || 'none');
const files = fs.readdirSync(at('public/learn-code/recurrent-meta')).filter(f => /stdout|\.md$|\.py$/.test(f)).map(f => at('public/learn-code/recurrent-meta/' + f)).concat(fs.readdirSync(at('src/learn/components/lesson-labs/recurrent-meta-reading-flow')).map(f => at('src/learn/components/lesson-labs/recurrent-meta-reading-flow/' + f)));
for (const f of files) for (const [t] of asked) if (new RegExp(`(?<![\\d])0?${t.replace(/^0/, '').replace('.', '\\.')}(?!\\d)`).test(fs.readFileSync(f, 'utf8'))) { found++; console.log(path.basename(f), 'contains', t); }
const body = fs.readFileSync(at('src/learn/data/topics/recurrent-meta.jsx'), 'utf8'), start = body.indexOf('7. A weekend guest'), end = body.indexOf('8. Which one?');
for (const [t] of asked) if ((body.slice(0, start) + body.slice(end)).includes(t)) { found++; console.log('page text contains', t); }
console.log(states, 'lab states,', files.length, 'files,', found, 'leaks');
