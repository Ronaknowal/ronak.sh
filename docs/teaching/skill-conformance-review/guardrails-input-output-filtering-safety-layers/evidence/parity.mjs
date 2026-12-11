// node parity.mjs : the browser models agree with the saved programme outputs.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const m = await import(pathToFileURL(path.join(root, 'src/learn/data/guardrails-models.js')).href);
const code = p => readFileSync(path.join(root, 'public/learn-code/guardrails', p), 'utf8');
let bad = 0;

// Threshold sweep rows of injection_classifier.py.stdout.txt
for (const line of code('injection_classifier.py.stdout.txt').split('\n')) {
  const g = line.match(/^(0\.\d)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)/);
  if (!g) continue;
  const c = m.confusion(Number(g[1]));
  const ok = c.tp === +g[2] && c.fp === +g[3] && c.fn === +g[4] && c.tn === +g[5];
  if (!ok) { bad += 1; console.log('confusion mismatch at', g[1], c); }
}
// Table rows of streaming_guard.py.stdout.txt
for (const line of code('streaming_guard.py.stdout.txt').split('\n')) {
  const g = line.match(/^\s+(\d+)\s+(\d+)\s+(True|False)\s+(never|(\d+) of \d+)\s+(\d+)\s+(\d+) of 3\s+([\d.]+) s/);
  if (!g) continue;
  const r = m.stream(+g[1], +g[2], g[3] === 'True');
  const leaked = m.PII_TOKENS.filter(i => i < r.shown).length;
  const ok = (g[4] === 'never' ? r.caught === null : r.caught === +g[5]) && r.shown === +g[6] && leaked === +g[7]
    && m.firstTokenDelay(+g[1], g[3] === 'True').toFixed(2) === g[8];
  if (!ok) { bad += 1; console.log('stream mismatch', line, r); }
}
// The browser regex agrees with pii_regex.py on every message of pii_spans.json
for (const msg of JSON.parse(code('pii_spans.json'))) {
  const js = m.findPii(msg.text).map(s => s.slice(0, 2).join('-')).sort().join(',');
  const py = msg.regex.map(s => s.slice(0, 2).join('-')).sort().join(',');
  if (js !== py) { bad += 1; console.log('regex mismatch', msg.text, js, py); }
}
console.log(bad ? `${bad} mismatches` : 'parity: 0 mismatches (threshold sweep, stream table, regex spans)');
