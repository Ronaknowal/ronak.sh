// Practice leak check for the NMF lesson. Usage: node lab-states.cjs 390 states.json (needs PLAYWRIGHT_PACKAGE, a served build and a profile32 folder with a 32px default font), then
// node practice-leak-check.mjs states.json practice-needles.json
// node leak.mjs <states.json> <needles.json>: search every practice needle in the body text (practice removed)
// and in every reachable lab state. Normalizes whitespace, minus signs and leading zeros.
import fs from 'node:fs';
const [statesFile, needlesFile] = process.argv.slice(2);
const st = JSON.parse(fs.readFileSync(statesFile, 'utf8'));
const body = fs.readFileSync(statesFile.replace('.json', '-body.txt'), 'utf8');
const needles = JSON.parse(fs.readFileSync(needlesFile, 'utf8'));
const norm = s => s.toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/(^|[^0-9])0\./g, '$1.').replace(/[​⁠]/g, '');
const B = norm(body);
const S = Object.entries(st.states).flatMap(([id, list]) => list.map(t => [id, norm(t)]));
let leaks = 0;
for (const [task, list] of Object.entries(needles)) {
  for (const n of list) {
    const k = norm(n);
    const inBody = B.includes(k);
    const inState = S.filter(([, t]) => t.includes(k)).map(([id]) => id);
    if (inBody || inState.length) {
      leaks++;
      const i = B.indexOf(k);
      console.log(task, '|', n, '|', inBody ? 'BODY: …' + body.replace(/\s+/g, ' ').slice(0, 0) + B.slice(Math.max(0, i - 60), i + k.length + 40) : '', inState.length ? 'STATES: ' + [...new Set(inState)].join(',') : '');
    }
  }
}
console.log('needles', Object.values(needles).flat().length, 'hits', leaks);
