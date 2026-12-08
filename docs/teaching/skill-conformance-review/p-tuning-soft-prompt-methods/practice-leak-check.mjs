// node docs/teaching/skill-conformance-review/p-tuning-soft-prompt-methods/practice-leak-check.mjs
// Searches the lesson body (everything before section 14), the lab components, the attention model and
// every served result file for the setup numbers and answers of the practices C, F, G, H, I, K and L.
// A hit means a practice answer or setup can be read off the page without doing the transfer.
import fs from 'fs';
import path from 'path';

const topic = fs.readFileSync('src/learn/data/topics/p-tuning-soft-prompts.jsx', 'utf8');
const body = topic.slice(0, topic.indexOf('14. Practice the distinctions'));
const labs = ['Shared', 'Foundations', 'Memory', 'Encoders', 'Evidence']
  .map(name => fs.readFileSync(`src/learn/components/lesson-labs/SoftPrompt${name}.jsx`, 'utf8')).join('\n')
  + fs.readFileSync('src/learn/data/soft-prompt-models.js', 'utf8');
const results = [];
for (const dir of ['public/learn-code/p-tuning/results', 'public/learn-assets/p-tuning-soft-prompt-methods'])
  for (const file of fs.readdirSync(dir)) if (file.endsWith('.json')) results.push(fs.readFileSync(path.join(dir, file), 'utf8'));

const needles = {
  C: ['2.386351', '2.38635', '1.653274', '1.65327', '0.307196', '0.3072', 'value 4', 'values 4 and −2'],
  F: ['[1, 2, 3, 6]', '3.5', '−2.5', '[1, 2, 5, 6]', 'centres every'],
  G: ['reverse order', '2→1→0, and its outputs'],
  H: ['cross-attention layer', 'decoder position 1', 'after source token'],
  I: ['16×96', '16 × 96', '1,536', '6,144', '6144', 'update 120'],
  K: ['20 + 4', '20+4', 'length 44', '44 rows', 'length 28'],
  L: ['0.555556', '60/90', '30/60', '0.555'],
};
const sources = { body, labs, results: results.join('\n') };
let hits = 0;
for (const [practice, list] of Object.entries(needles)) for (const needle of list) for (const [name, text] of Object.entries(sources)) {
  const pattern = new RegExp('(^|[^0-9.a-f])' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9a-f])', 'g');
  for (const match of text.matchAll(pattern)) { hits++; console.log(`${practice}: "${needle}" appears in ${name}: …${text.slice(Math.max(0, match.index - 40), match.index + 40).replace(/\s+/g, ' ')}…`); }
}
// Reachable lab states: the zero-memory lab (P12) uses query [0.6, -0.2] and fixed real rows, so scalar values 4/-2
// and scores 1, 0, 0.5 cannot be produced; the cache lab (P21) reaches lengths 39-41 or 39, 48, 57 only.
const cacheLengths = new Set(); for (const step of [0, 1, 2]) for (const wrong of [false, true]) cacheLengths.add(39 + step * (wrong ? 9 : 1));
for (const value of [28, 44]) if (cacheLengths.has(value)) { hits++; console.log(`K: cache lab reaches ${value}`); }
console.log(`hits ${hits}`);
