// node check_text.mjs <folder with page.txt, links.json, labels.json, pre.json, lab-states-*.txt> : links against the catalogue, practice answers against everything a reader can reach, printed outputs against the stdout files.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../../../..'), dir = process.argv[2]; let bad = 0;
const nav = await import(pathToFileURL(path.join(repo, 'src/learn/data/generated/navigation.js')).href);
const topics = Object.values(nav).find(v => Array.isArray(v) && v[0] && v[0].id), byId = new Map(topics.map(t => [t.id, t]));
const links = JSON.parse(fs.readFileSync(path.join(dir, 'links.json'), 'utf8')), text = fs.readFileSync(path.join(dir, 'page.txt'), 'utf8');
for (const l of links) { if (l.startsWith('/learn/topic/')) { const t = byId.get(l.slice(13)); console.log(l, '->', t ? `${t.title} [${t.status}]` : 'MISSING'); if (!t || t.status !== 'published') { if (!t || l.slice(13) !== 'task-vectors-gradient-descent-in-transformers') bad++; } if (t && !text.includes(t.title.split(' (')[0].split(':')[0]) ) console.log('   title not in the text as written:', t.title); }
  else if (l.startsWith('/learn-code/')) { const ok = fs.existsSync(path.join(repo, 'public', l)); console.log(l, ok ? 'file exists' : 'MISSING'); if (!ok) bad++; } else console.log(l); }
// practice answers: nowhere before the practice section, in no label, no printed output, no lab state
const cut = text.indexOf('The tasks play at a campsite'), body = text.slice(0, cut);
const labels = JSON.parse(fs.readFileSync(path.join(dir, 'labels.json'), 'utf8')).join('\n'), pre = JSON.parse(fs.readFileSync(path.join(dir, 'pre.json'), 'utf8')).filter(t => !t.includes('falling')).join('\n');
const states = fs.readdirSync(dir).filter(f => f.startsWith('lab-states')).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const answers = ['7.33', '3.67', '7.56', '2.89', '1.78', '3.33', '5/11', '6/11', '0.45', '0.55', '19 bills', '−4.5', '4.5', '−1.5', '1.5.', '0.84', 'correlates 0.67', '85%'];
for (const a of answers) for (const [where, t] of [['body', body], ['labels', labels], ['printed outputs', pre], ['lab states', states]]) if (t.includes(a)) { console.log(`practice answer ${a} appears in ${where}:`, t.slice(Math.max(0, t.indexOf(a) - 50), t.indexOf(a) + 30).replace(/\n/g, ' ')); bad++; }
for (const phrase of ['correlate with the truth', 'agree with each other through the truth', 'three times as large']) if (body.includes(phrase)) { console.log('practice phrase in the body:', phrase); bad++; }
// rendered program output equals the saved stdout
const out = fs.readFileSync(path.join(repo, 'public/learn-code/task-vectors/exact_checks.stdout.txt'), 'utf8').replace(/\r/g, '');
const shown = JSON.parse(fs.readFileSync(path.join(dir, 'pre.json'), 'utf8')).find(t => t.includes('J layers against'));
if (!shown || !out.includes(shown.replace(/\r/g, '').trim())) { console.log('RENDERED OUTPUT DIFFERS from exact_checks.stdout.txt'); bad++; } else console.log('rendered output equals the stdout file,', shown.split('\n').length, 'lines');
for (const w of ['next lesson', 'previous lesson', 'in this module', 'card', '(planned)', 'correcting step']) { const i = text.toLowerCase().indexOf(w); if (i >= 0) console.log(`word “${w}”:`, text.slice(Math.max(0, i - 40), i + 40).replace(/\n/g, ' ')); }
console.log('wrong:', bad); process.exit(bad ? 1 : 0);
