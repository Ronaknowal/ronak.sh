// Re-executes every programme in src/learn/data/conditioning-stability-examples.js with Python
// and compares its output with the recorded `expected` text. Read-only: writes programmes to a
// temporary directory outside the repository. Run from the application root:
//   node docs/teaching/math-foundations-reading-flow/conditioning-stability-numerical-analysis/programmes-r3.mjs
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const target = join(process.cwd(), 'src/learn/data/conditioning-stability-examples.js');
const { conditioningStabilityExamples } = await import(pathToFileURL(target).href);
const work = mkdtempSync(join(tmpdir(), 'conditioning-programmes-'));
let failures = 0;
for (const example of conditioningStabilityExamples) {
  const file = join(work, `${example.id}.py`);
  writeFileSync(file, example.code);
  const out = execFileSync('python', ['-B', file], { encoding: 'utf8', cwd: work, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } })
    .replace(/\r\n/g, '\n').trimEnd();
  const ok = out === example.expected;
  if (!ok) failures += 1;
  console.log(`${ok ? 'match' : 'DIFF '} ${example.id}`);
  if (!ok) console.log(`--- recorded\n${example.expected}\n--- now\n${out}`);
}
rmSync(work, { recursive: true, force: true });
console.log(`${conditioningStabilityExamples.length} programmes, ${failures} differences`);
process.exit(failures ? 1 : 0);
