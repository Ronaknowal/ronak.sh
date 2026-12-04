// Runs every displayed NumPy programme with Python 3.12 and compares stdout with the printed output.
// Usage (from the repository root): node docs/teaching/skill-conformance-review/numpy-arrays-broadcasting-vectorization/fix-evidence/run-examples.mjs <scratch-dir>
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const scratch = process.argv[2];
mkdirSync(scratch, { recursive: true });
const load = async rel => import(pathToFileURL(join(root, rel)).href);
const { numpyFoundationsExamples } = await load('src/learn/data/numpy-foundations-examples.js');
const { numpyReferenceExamples } = await load('src/learn/data/numpy-reference-examples.js');
const versions = execFileSync('py', ['-3.12', '-B', '-c', 'import sys, numpy; print(sys.version.split()[0], numpy.__version__)'], { encoding: 'utf8' }).trim().split(' ');
const results = [];
for (const [group, examples] of [['numpyFoundationsExamples', numpyFoundationsExamples], ['numpyReferenceExamples', numpyReferenceExamples]]) {
  for (const [key, example] of Object.entries(examples)) {
    const file = join(scratch, `np_example_${key}.py`);
    writeFileSync(file, example.code, 'utf8');
    let stdout = '', error = null;
    try { stdout = execFileSync('py', ['-3.12', '-B', '-I', file], { encoding: 'utf8', cwd: scratch }); } catch (e) { error = String(e.stderr || e.message); stdout = String(e.stdout || ''); }
    const norm = t => t.replace(/\r\n/g, '\n').trimEnd();
    results.push({ group, key, match: !error && norm(stdout) === norm(example.output), error, ...(norm(stdout) === norm(example.output) ? {} : { got: norm(stdout), printed: norm(example.output) }) });
  }
}
const summary = { python: versions[0], numpy: versions[1], total: results.length, matching: results.filter(r => r.match).length, results };
writeFileSync(join(root, 'docs/teaching/skill-conformance-review/numpy-arrays-broadcasting-vectorization/fix-evidence/examples-results.json'), JSON.stringify(summary, null, 1));
console.log(`Python ${summary.python}, NumPy ${summary.numpy}: ${summary.matching}/${summary.total} programmes match their printed output`);
for (const r of results.filter(r => !r.match)) console.log('MISMATCH', r.group, r.key, r.error || '', '\n', r.got, '\n---\n', r.printed);
