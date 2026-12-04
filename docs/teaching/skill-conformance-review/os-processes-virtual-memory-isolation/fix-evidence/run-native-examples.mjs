// Runs every lesson programme, plus native-checks.py, in WSL Ubuntu with python3 from ~ and compares
// each programme's standard output with the expected output printed on the page.
// Usage (from the repository root):
//   node docs/teaching/skill-conformance-review/os-processes-virtual-memory-isolation/fix-evidence/run-native-examples.mjs <scratch-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { osExamples } from "../../../../../src/learn/data/os-foundations-examples.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const scratch = path.resolve(process.argv[2] || ".");
fs.mkdirSync(scratch, { recursive: true });
const toWsl = p => "/mnt/" + p[0].toLowerCase() + p.slice(2).replaceAll("\\", "/");
const py = file => spawnSync("wsl.exe", ["-d", "Ubuntu", "--cd", "~", "--", "python3", "-B", toWsl(file)], { encoding: "utf8" });
const version = spawnSync("wsl.exe", ["-d", "Ubuntu", "--", "python3", "--version"], { encoding: "utf8" }).stdout.trim();
const results = [];
for (const [id, example] of Object.entries(osExamples)) {
  const file = path.join(scratch, `example-${id}.py`);
  fs.writeFileSync(file, example.code + "\n");
  const run = py(file);
  const actual = run.stdout.replace(/\n$/, "");
  const pass = actual === example.output && run.status === 0;
  results.push({ id, pass, status: run.status, expected: example.output, actual, stderr: run.stderr.trim() });
  console.log(`${pass ? "PASS" : "FAIL"} ${id}`);
}
const checks = py(path.join(here, "native-checks.py"));
fs.writeFileSync(path.join(here, "native-checks.stdout.txt"), checks.stdout);
fs.writeFileSync(path.join(here, "native-checks.stderr.txt"), checks.stderr);
console.log(`native-checks.py exit ${checks.status}`);
fs.writeFileSync(path.join(here, "native-examples-results.json"), JSON.stringify({ ranAt: new Date().toISOString(), python: version, results, nativeChecksStatus: checks.status }, null, 2) + "\n");
console.log(`${results.filter(r => r.pass).length}/${results.length} programmes match their printed output (${version}).`);
