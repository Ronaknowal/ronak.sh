// Runs every lesson programme and the investigation solution in WSL Ubuntu (Bash, from ~ on the Linux
// filesystem) and compares its standard output with the expected output printed on the page.
// Usage (from the repository root): node docs/teaching/skill-conformance-review/linux-basics-filesystems-processes/fix-evidence/run-native-examples.mjs <scratch-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { linuxExamples } from "../../../../../src/learn/data/linux-command-examples.js";
import { investigation } from "../../../../../src/learn/data/linux-practice-examples.js";

const scratch = path.resolve(process.argv[2] || ".");
fs.mkdirSync(scratch, { recursive: true });
const toWsl = p => "/mnt/" + p[0].toLowerCase() + p.slice(2).replaceAll("\\", "/");
const cases = [...Object.entries(linuxExamples), ["investigation", investigation]];
const results = [];
for (const [id, example] of cases) {
  const file = path.join(scratch, `example-${id}.sh`);
  fs.writeFileSync(file, example.code + "\n");
  const run = spawnSync("wsl.exe", ["-d", "Ubuntu", "--cd", "~", "--", "bash", "--noprofile", "--norc", toWsl(file)], { encoding: "utf8" });
  const actual = run.stdout.replace(/\n$/, "");
  const pass = actual === example.output && run.status === 0;
  results.push({ id, pass, status: run.status, expected: example.output, actual, stderr: run.stderr.trim() });
  console.log(`${pass ? "PASS" : "FAIL"} ${id}`);
}
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "native-examples-results.json");
fs.writeFileSync(out, JSON.stringify({ ranAt: new Date().toISOString(), results }, null, 2) + "\n");
console.log(`${results.filter(r => r.pass).length}/${results.length} programmes match their printed output.`);
