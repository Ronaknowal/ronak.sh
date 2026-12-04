// Composes the served lesson from the accepted revision-4 manuscript.
// node docs/teaching/classical-ml-reading-flow/cross-validation-hyperparameter-tuning/implementation/build-lesson.mjs
// Writes src/learn/data/topics/cross-validation-hyperparameter-tuning.jsx and the learner files under
// public/learn-code/cross-validation-hyperparameter-tuning/. Every programme block must equal its file.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderInline } from '../../../../../scripts/lib/prepared-lesson-renderer.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const packet = path.resolve(here, '../content-authoring');
const ID = 'cross-validation-hyperparameter-tuning';
const BASE = `/learn-code/${ID}/`;
const publicDir = path.join(root, 'public/learn-code', ID);
const topicFile = path.join(root, 'src/learn/data/topics', `${ID}.jsx`);
const J = v => `{${JSON.stringify(v)}}`;
// Prose tuples such as (1,1,0) gain a space after each comma; code, maths, links and thousands separators stay as written.
const TOKENS = /(\\\([\s\S]*?\\\)|`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^\s]+\))/g;
const spaceCommas = text => text.split(TOKENS).map((part, i) => (i % 2 ? (part.startsWith('**') ? `**${spaceCommas(part.slice(2, -2))}**` : part) : part.replace(/,(?=\S)(?!\d{3}(?!\d))/g, ', '))).join('');
// Long identifiers in inline code may break after an underscore instead of mid-word.
const breakCode = jsx => jsx.replace(/<code>\{("[^"]{17,}")\}<\/code>/g, (m, lit) => { const v = JSON.parse(lit); if (!v.includes('_')) return m; return `<code>${v.split('_').map((b, i) => (i ? `<wbr />{${JSON.stringify('_' + b)}}` : `{${JSON.stringify(b)}}`)).join('')}</code>`; });
const inline = text => breakCode(renderInline(spaceCommas(text), BASE)).replaceAll('{""}', '');
const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = b => b.toString('utf8').replace(/\r\n/g, '\n');

/* ---------- learner files ---------- */
const programmeDir = path.join(packet, 'programmes');
const published = [];
function publish(relative, source) {
  const target = path.join(publicDir, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const bytes = fs.readFileSync(source);
  fs.writeFileSync(target, bytes);
  published.push({ path: path.relative(root, target).replaceAll('\\', '/'), bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') });
}
fs.rmSync(publicDir, { recursive: true, force: true });
for (const name of fs.readdirSync(programmeDir).sort()) {
  if (name.endsWith('.stderr.txt')) continue;
  if (!/\.(py|txt|csv|json|md)$/.test(name)) continue;
  publish(`programmes/${name}`, path.join(programmeDir, name));
}
publish('setup-and-files.md', path.join(packet, 'setup-and-files.md'));

/* ---------- where each investigation enters the reading flow ---------- */
// [text that ends the sentence after which the investigation appears, investigation id]
const LABS = [
  ['watch a nearest-source edge jump.', 'L01a'],
  ['so you can check that every row keeps exactly one held turn.', 'L01b'],
  ['leaves the standardized coordinates unchanged.', 'L02'],
  ['In the new-person view, choose the held subject.', 'L03a'],
  ['raise the delay from 3 to 4 and watch ID 2 drop out.', 'L03b'],
  ['see whether any training row is left.', 'L03c'],
  ['hold ID 5 in two splits and the exactly-once check fails again.', 'L04a'],
  ['follow each arrow to its source ID.', 'L04b'],
  ['while the fresh accuracy beside it stays 1/2.', 'L05'],
  ['which sit directly under its controls.', 'L06a'],
  ['Try row 3 in the first and row 2 in the second.', 'L06b'],
  ['hit probability reaches 1 as soon as one card is acceptable.', 'L07a'],
  ['rather than a mean of zero or a mean of its two successful folds.', 'L08'],
  ['nothing in this model estimates it from how much the training sets overlap.', 'L09'],
  ['then [1,1,1,1], then a draw of your own.', 'L10'],
  ['Push the incumbent below 0.05 and every EI becomes zero.', 'L11'],
  ["Try trial 0's loss at 1/2, then γ = 1/4.", 'L12'],
  ['only paid cells move the survivors.', 'L13a'],
  ["and shows every round's count, resource and fresh work.", 'L13b'],
  ['change M, I and O and watch each term of the total.', 'L14a'],
  ['change the worker count and watch which jobs wait for memory.', 'L14b']
];
// Lead sentences for investigations whose question the manuscript states only in the drawing contract.
const LEADS = [
  ['an enormous interval can waste nearly all trials on useless settings.', 'Move the endpoints a and b in the log-ruler investigation and read the mass each decade receives, beside the share a linear-uniform draw would give it.', 'L07b']
];
const TABLE_CAPTIONS = {
  'Data role in this operation': 'Data roles and the influence each may have',
  'Number of ones': 'Best correct count, grouped by the number of ones among the four labels'
};
const OPENING = [
  ['Choosing a recipe is learning from data.', 'summary'],
  ['**Before starting:**', 'prerequisites'],
  ['**You will be able to:**', 'summary'],
  ['For a working first pass,', 'route']
];
const EXPLORATION = 'The investigations show their current result at once: change a quantity under a drawing and the readout beneath its controls follows; Reset restores the starting state. Practice tasks, hints and solutions are separate, and every programme appears with its output where it is used. The file index at the end links every programme, its output and the data.';

/* ---------- manuscript to JSX ---------- */
const lines = norm(fs.readFileSync(path.join(packet, 'lesson.md'))).split('\n');
const parts = [];
const usedLabs = new Set(), usedLeads = new Set();
const programmes = [];
let paragraph = [], inOpening = true, section = 0, inExercise = false, endingOpen = false;
const closeExercise = () => { if (inExercise) { parts.push('</div>'); inExercise = false; } };
const closeEnding = () => { closeExercise(); if (endingOpen) { parts.push('</section>'); endingOpen = false; } };
function emitParagraph() {
  if (!paragraph.length) return;
  let text = paragraph.join(' ');
  paragraph = [];
  if (inOpening) {
    const hit = OPENING.find(([prefix]) => text.startsWith(prefix));
    if (!hit) throw Error('Unclassified opening paragraph: ' + text.slice(0, 60));
    parts.push(`<Prose opening="${hit[1]}">${inline(text)}</Prose>`);
    return;
  }
  if (text === 'Output:') { parts.push(`<Prose>${J('Output:')}</Prose>`); return; }
  // split the paragraph after each lab's lead sentence
  while (true) {
    const lab = LABS.find(([end, id]) => !usedLabs.has(id) && text.includes(end));
    if (!lab) break;
    const at = text.indexOf(lab[0]) + lab[0].length;
    const head = text.slice(0, at).trim(), rest = text.slice(at).trim();
    parts.push(`<Prose>${inline(head)}</Prose>`);
    parts.push(`<Mechanism id="${lab[1]}" />`);
    usedLabs.add(lab[1]);
    text = rest;
    if (!text) return;
  }
  parts.push(`<Prose>${inline(text)}</Prose>`);
  for (const [end, lead, id] of LEADS) if (!usedLeads.has(id) && text.endsWith(end)) {
    parts.push(`<Prose>${inline(lead)}</Prose>`, `<Mechanism id="${id}" />`);
    usedLeads.add(id);
  }
}
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.startsWith('# ')) continue;
  if (!line.trim()) { emitParagraph(); continue; }
  if (inOpening && /^\d+\. \[/.test(line)) { emitParagraph(); continue; }
  if (line.startsWith('<a id="')) {
    emitParagraph();
    if (inOpening) {
      inOpening = false;
      parts.push(`<Prose opening="exploration">${J(EXPLORATION)}</Prose>`);
    }
    const id = line.match(/<a id="([^"]+)"><\/a>/)[1];
    // skip the alias that equals the heading's own id
    let j = i + 1; while (lines[j].startsWith('<a id="')) j++;
    if (id !== slug(lines[j].replace(/^#+ /, ''))) parts.push(`<span id=${JSON.stringify(id)} className="cv-anchor" aria-hidden="true" />`);
    continue;
  }
  const drawing = line.match(/^<!-- Drawing (D\d+):/);
  if (drawing) { emitParagraph(); parts.push(`<Mechanism id="${drawing[1]}" />`); continue; }
  const programme = line.match(/^<!-- Programme: programmes\/([\w.]+\.py) -->$/);
  if (programme) {
    emitParagraph();
    const name = programme[1];
    let j = i + 1;
    const expect = (pattern, what) => { while (!lines[j].trim()) j++; if (!pattern.test(lines[j])) throw Error(`${name}: expected ${what} at line ${j + 1}`); };
    expect(/^Save as `/, 'save line'); j++;
    expect(/^```python$/, 'source fence');
    const code = []; while (lines[++j] !== '```') code.push(lines[j]);
    j++;
    expect(/^Output:$/, 'output caption'); j++;
    expect(/^```text$/, 'output fence');
    const out = []; while (lines[++j] !== '```') out.push(lines[j]);
    const source = norm(fs.readFileSync(path.join(programmeDir, name))).replace(/\n+$/, '');
    const stdout = norm(fs.readFileSync(path.join(programmeDir, `${name}.stdout.txt`))).replace(/\n+$/, '');
    if (code.join('\n') !== source) throw Error(`${name}: displayed source differs from its file`);
    if (out.join('\n') !== stdout) throw Error(`${name}: displayed output differs from its file`);
    programmes.push(name);
    parts.push(`<RemoteCodeBlock filename=${JSON.stringify(name)} language="python" source=${JSON.stringify(BASE + 'programmes/' + name)} />`);
    parts.push(`<Prose>${J('Output:')}</Prose>`);
    parts.push(`<CodeBlock kind="output" language="output" filename=${JSON.stringify(name + '.stdout.txt')} downloadUrl=${JSON.stringify(BASE + 'programmes/' + name + '.stdout.txt')}>${J(stdout)}</CodeBlock>`);
    i = j;
    continue;
  }
  if (line.startsWith('## ')) {
    emitParagraph();
    const title = line.slice(3);
    section = Number(title.match(/^(\d+)\./)[1]);
    if (section === 10) { closeEnding(); parts.push('<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">'); endingOpen = true; }
    else if (section === 11) { closeEnding(); parts.push('<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">'); endingOpen = true; }
    parts.push(`<H2>${J(title)}</H2>`);
    continue;
  }
  if (line.startsWith('### ')) {
    emitParagraph();
    const title = line.slice(4);
    if (section === 10) {
      closeExercise();
      if (/^\d+\. /.test(title)) { parts.push('<div className="lesson-exercise" data-lesson-exercise="">'); inExercise = true; }
    }
    if (section === 11 && title === 'Further learning') { closeEnding(); parts.push('<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list="">'); endingOpen = true; }
    if (section === 11 && title === 'Technical references') { closeEnding(); parts.push('<section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list="">'); endingOpen = true; }
    parts.push(`<H3>${J(title)}</H3>`);
    continue;
  }
  if (line === '\\[') {
    emitParagraph();
    const math = []; while (lines[++i] !== '\\]') math.push(lines[i]);
    parts.push(`<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>${J(math.join('\n'))}</MathBlock></div>`);
    continue;
  }
  if (line.startsWith('|')) {
    emitParagraph();
    const rows = [];
    while (i < lines.length && lines[i].startsWith('|')) { if (!/^\|[\s:|-]+\|$/.test(lines[i])) rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); i++; }
    i--;
    const caption = TABLE_CAPTIONS[rows[0][0]];
    if (!caption) throw Error('Table without a caption: ' + rows[0][0]);
    parts.push(`<Table caption=${J(caption)} headers={[${rows[0].map(h => `<>${inline(h)}</>`).join(',')}]} rows={[${rows.slice(1).map(r => `[${r.map(c => `<>${inline(c)}</>`).join(',')}]`).join(',')}]} />`);
    continue;
  }
  if (/^(?:- |\d+\. )/.test(line)) {
    emitParagraph();
    const tag = line.startsWith('- ') ? 'ul' : 'ol', items = [];
    while (i < lines.length && /^(?:- |\d+\. )/.test(lines[i])) { items.push(lines[i].replace(/^(?:- |\d+\. )/, '')); i++; }
    i--;
    parts.push(`<${tag}>${items.map(v => `<li>${inline(v.trim())}</li>`).join('')}</${tag}>`);
    continue;
  }
  if (line.startsWith('> ')) { emitParagraph(); parts.push(`<blockquote><p>${inline(line.slice(2))}</p></blockquote>`); continue; }
  const summary = line.match(/^<details><summary>(.*)<\/summary>$/);
  if (summary) { emitParagraph(); parts.push(`<details><summary>${J(summary[1])}</summary>`); continue; }
  if (line === '</details>') { emitParagraph(); parts.push('</details>'); continue; }
  if (line.startsWith('<')) throw Error('Unhandled markup: ' + line.slice(0, 60));
  paragraph.push(line);
}
emitParagraph();
closeEnding();
for (const [, id] of LABS) if (!usedLabs.has(id)) throw Error('Investigation not placed: ' + id);
for (const [, , id] of LEADS) if (!usedLeads.has(id)) throw Error('Lead not placed: ' + id);

/* ---------- the file index ending ---------- */
const setup = norm(fs.readFileSync(path.join(packet, 'setup-and-files.md'))).split('\n');
const tableRows = start => { const i = setup.findIndex(l => l.startsWith(start)); const out = []; for (let j = i + 2; setup[j]?.startsWith('|'); j++) out.push(setup[j].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); return out; };
const programmeRows = tableRows('| File | What it shows'), dataRows = tableRows('| File | Contents');
const fileCell = cell => cell.replace(/\]\(programmes\//g, `](${BASE}programmes/`);
const resources = [
  '<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources">',
  `<H3>${J('Setup, data and complete files')}</H3>`,
  `<Prose>${inline(`Keep every file in one folder: several programmes import functions from their neighbours. [Setup and files](${BASE}setup-and-files.md) lists the Python version and packages, and [Running the lesson files](${BASE}programmes/README.md) gives the commands, including the separate environment that \`cv_optuna.py\` needs. Each programme's output is in the file of the same name ending \`.stdout.txt\`.`)}</Prose>`,
  `<Table caption=${J('Programmes, in the order the lesson uses them')} headers={${JSON.stringify(['File', 'What it shows', 'Section'])}} limit={16} rows={[${programmeRows.map(r => `[<>${inline(fileCell(r[0]))}</>,${JSON.stringify(r[1])},${JSON.stringify(r[2])}]`).join(',')}]} />`,
  `<Table caption=${J('Data and saved records')} headers={${JSON.stringify(['File', 'Contents'])}} rows={[${dataRows.map(r => `[<>${inline(fileCell(r[0]))}</>,<>${inline(r[1])}</>]`).join(',')}]} />`,
  `<Prose>${inline('The JSON files number folds from 0, as Python does: fold 0 in a file is fold 1 in the drawings and prose.')}</Prose>`,
  '</section>'
];
// the resources ending sits after the references
const refEnd = parts.length;
parts.splice(refEnd, 0, ...resources);

const body = parts.join('\n\n');
const jsx = `import React from 'react';
import {H2,H3} from '../../components/content/Headings.jsx';
import {Prose} from '../../components/content/Prose.jsx';
import {CodeBlock} from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import {Math as InlineMath,MathBlock} from '../../components/content/Math.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import {Table} from '../../components/lesson-labs/cv-reading-flow/CvPrimitives.jsx';
import {Mechanism} from '../../components/lesson-labs/cv-reading-flow/CvDrawings.jsx';
function Content(){return <div className="lesson-flow cv-lesson">${body}</div>;}
export default {title:'Cross-Validation & Hyperparameter Tuning',readTime:'Self-paced · reading, code and practice',content:Content};
`;
fs.writeFileSync(topicFile, jsx);
const drawings = [...body.matchAll(/<Mechanism id="(D\d+)" \/>/g)].map(m => m[1]);
const labs = [...body.matchAll(/<Mechanism id="(L\d+\w?)" \/>/g)].map(m => m[1]);
const record = {
  topic: ID,
  manuscript: path.relative(root, path.join(packet, 'lesson.md')).replaceAll('\\', '/'),
  manuscriptSha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(packet, 'lesson.md'))).digest('hex'),
  drawings, labs, programmes, exercises: (body.match(/data-lesson-exercise/g) || []).length,
  topicFile: { path: path.relative(root, topicFile).replaceAll('\\', '/'), sha256: crypto.createHash('sha256').update(jsx).digest('hex') },
  published
};
fs.writeFileSync(path.join(here, 'build-record.json'), JSON.stringify(record, null, 1) + '\n');
console.log(JSON.stringify({ drawings: drawings.length, unique: new Set(drawings).size, labs: labs.length, programmes: programmes.length, exercises: record.exercises, published: published.length, bytes: jsx.length }));
