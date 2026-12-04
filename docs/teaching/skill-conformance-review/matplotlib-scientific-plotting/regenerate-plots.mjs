// Regenerates every served chart from the code the lesson displays, checks the printed output,
// and reports each chart's smallest text size when the chart is drawn 340 CSS px wide.
// Usage: node docs/teaching/skill-conformance-review/matplotlib-scientific-plotting/regenerate-plots.mjs [previewDir]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { plottingExamples } from "../../../../src/learn/data/plotting-examples.js";
import { plottingPracticeExamples } from "../../../../src/learn/data/plotting-practice-examples.js";

const root = path.resolve(import.meta.dirname, "../../../..");
const assets = path.join(root, "public/learn-assets/plots");
const preview = process.argv[2] ? path.resolve(process.argv[2]) : null;
const python = process.env.LESSON_PYTHON || "python";
const results = [];
for (const [id, example] of Object.entries({ ...plottingExamples, ...plottingPracticeExamples })) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mpl-regen-"));
  fs.writeFileSync(path.join(dir, "example.py"), example.code);
  const wrapper = "import runpy\nns = runpy.run_path('example.py', run_name='__main__')\n" +
    (preview ? "ns['fig'].savefig('preview.png', dpi=110, facecolor=ns['fig'].get_facecolor())\n" : "");
  const run = spawnSync(python, ["-B", "-c", wrapper], { cwd: dir, encoding: "utf8", env: { ...process.env, MPLBACKEND: "Agg", MPLCONFIGDIR: path.join(dir, "mpl"), PYTHONIOENCODING: "utf-8" } });
  if (run.status !== 0) throw new Error(id + ": " + run.stderr);
  const printed = run.stdout.replace(/\r\n/g, "\n").trimEnd();
  if (printed !== example.output.trimEnd()) throw new Error(id + " output mismatch:\n" + printed);
  const svg = fs.readFileSync(path.join(dir, example.artifact), "utf8");
  const width = Number(svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)[1]);
  const sizes = [...svg.matchAll(/font-size: ([\d.]+)px/g)].map(m => Number(m[1]));
  const texts = (svg.match(/<text /g) || []).length;
  fs.copyFileSync(path.join(dir, example.artifact), path.join(assets, example.artifact));
  if (preview) { fs.mkdirSync(preview, { recursive: true }); fs.copyFileSync(path.join(dir, "preview.png"), path.join(preview, id + ".png")); }
  const smallest = Math.min(...sizes);
  results.push({ id, artifact: example.artifact, viewBoxWidth: width, svgTextElements: texts, smallestFontPt: smallest, smallestPxAt340: +(smallest * 340 / width).toFixed(2), outputMatches: true });
  fs.rmSync(dir, { recursive: true, force: true });
}
const version = spawnSync(python, ["-B", "-c", "import sys, numpy, matplotlib; print(sys.version.split()[0], numpy.__version__, matplotlib.__version__)"], { encoding: "utf8" }).stdout.trim().split(" ");
const record = { python: version[0], numpy: version[1], matplotlib: version[2], charts: results };
fs.writeFileSync(path.join(import.meta.dirname, "plot-regeneration.json"), JSON.stringify(record, null, 2) + "\n");
console.log(JSON.stringify(record, null, 2));
