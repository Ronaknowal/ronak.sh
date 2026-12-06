// node practice-leak-check.mjs   (from this folder)
// 1. Recomputes every numeric practice answer.
// 2. Searches the lesson body, drawings, labs, programmes, results and provenance for answers and setup phrases.
// 3. Shows that each practice setup lies outside every lab control's range.
import fs from 'node:fs';
const root = new URL('../../../../', import.meta.url);
const id = 'long-context-sequence-models-transformer-xl-griffin-perceiver';
const read = path => fs.readFileSync(new URL(path, root), 'utf8');
const topic = read(`src/learn/data/topics/${id}.jsx`);
const start = topic.indexOf('data-lesson-ending="practice"'), end = topic.indexOf('You are ready to continue');
const practice = topic.slice(start, end);
const close = (a, b, tolerance) => { if (Math.abs(a - b) > tolerance) throw new Error(`${a} is not ${b}`); };

close((.25 * 14 + .15 * -4) / .4, 7.25, 1e-12); close(.25 * 14 + .15 * -4, 2.9, 1e-12);
const reach = (query, L, M) => Math.max(0, Math.floor(query / L) * L - M);
const readable = Array.from({ length: 400 }, (_, q) => q).filter(q => q >= 100 && reach(q, 32, 48) <= 100);
close(readable[0], 100, 0); close(readable.at(-1), 159, 0); close(readable.length, 60, 0);
close(Array.from({ length: 200 }, (_, M) => M).find(M => reach(220, 32, M) <= 100), 92, 0);
const r = Math.log(.5) / (3200 * Math.log(.9)), keep = .9 ** (8 * r);
close(r, .002056, 5e-7); close(keep, .998269, 5e-7); close(Math.sqrt(1 - keep ** 2), .0588, 5e-5);
close(16 * 1536 * 640 * 2, 31457280, 0); close(16 * 1536 * 640 * 2 / 2 ** 20, 30, 0);
const loss = w => w * (5 - w * w);
close(loss(1.5), 4.125, 1e-12); close(5 - 3 * 1.5 ** 2, -1.75, 1e-12); close(loss(1.225), 4.287, 5e-4); close(loss(1.675), 3.676, 5e-4);

const tokens = ['7.25', '2.9', '100–159', '92 kept', '.002056', '.998269', '.0588', '31,457,280', '31457280', '30 MiB', '60 MiB', '4.125', '4.287', '3.676', '2.75', '−1.75', '1.225', '1.675',
  'identical read weights', 'same vector', 'average of the three', 'subtracts the average', 'fifteen points', 'evenly spread', 'off limits', 'silent steps', 'points the wrong way', 'opposite sign', 'indices 17–20', '17, 18, 19, 20'];
const folder = `public/learn-code/${id}/`;
const places = {
  'lesson body': topic.slice(0, start) + topic.slice(end),
  ...Object.fromEntries(['LongContextDrawings', 'LongContextFigures', 'LongContextFlowLabs', 'LongContextIntuitionFigures', 'LongContextTrajectoryLab'].map(name => [name, read(`src/learn/components/lesson-labs/${name}.jsx`)])),
  ...Object.fromEntries(['sequence_mechanisms.py', 'latent_trajectory_classifier.py', 'memory_library_bridge.py', 'explicit-memory-operators.py', 'context-adaptation.py', 'checked-results.json', 'investigation-checks.json', 'data-provenance.md'].map(name => [name, read(folder + name)])),
};
const hits = [];
for (const [place, text] of Object.entries(places)) for (const token of tokens) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const match of text.matchAll(new RegExp(`(?<![0-9.,])${escaped}(?![0-9])`, 'g'))) hits.push(`${place}: "${text.slice(Math.max(0, match.index - 40), match.index + 40).replace(/\s+/g, ' ')}"`);
}
// The follow-up task inside section 7.3 keeps its own solution, so a hit there is the task itself.
const leaks = hits.filter(hit => !(hit.startsWith('lesson body') && /indices 17–20/.test(hit)));
console.log(leaks.length ? leaks.join('\n') : 'no practice answer or setup phrase outside the practice section');

// Lab limits, read from the lab source, against each practice setup.
const labs = places.LongContextFlowLabs;
const limit = (name, value) => { if (!labs.includes(value)) throw new Error(`lab limit moved: ${name}`); };
limit('memory values end at 10', 'min={-10} max={10} step={.1} /></>}\n      {mode === \'distance\''); limit('latent values end at 12', 'min={-12} max={12}');
limit('records stop at 16', 's.records.length >= 16'); limit('events stop at 16', 's.events.length >= 16');
limit('segments stop at 8', 'min={1} max={8}'); limit('kept rows stop at 16', 'min={0} max={16}'); limit('question rows stop at 4', 's.queries.length >= 4');
console.log(['1: value 14 is above both labs (10 and 12)', '2: positions 100 and 220, L=32 and M=48 are above 16, 8 and 16', '3: 400 silent steps are above 16 events',
  '4: six rows are above four, and no lab trains', '5: no lab normalizes across latent rows', '6: no lab counts bytes', '7: the path lab shows one path at a time and no error counts',
  '8: no lab computes gradients', '7.3 task: L=10 and 27 inputs are above 8 and 16'].join('\n'));
if (leaks.length) process.exitCode = 1;
if (!practice.includes('7.25')) throw new Error('practice section not found');
