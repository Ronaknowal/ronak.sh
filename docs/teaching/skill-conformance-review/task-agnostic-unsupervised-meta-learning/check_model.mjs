// node check_model.mjs : the labs' small model (JavaScript) prints the numbers that hand.py prints; the second lab reads the table's data.
import { pathToFileURL, fileURLToPath } from 'url'; import path from 'path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'), at = p => pathToFileURL(path.join(root, p)).href;
const m = await import(at('src/learn/data/unsup-meta-model.js')), results = (await import(at('src/learn/data/unsup-meta-results.js'))).default;
const out = {};
for (const k of m.NAMINGS) { const c = m.handCase(k); out[k] = { spread: c.spread, trust: c.trust, toD: c.toD, toE: c.toE, says: c.says }; }
out.taml = [0, 3, 100].map(w => m.taml(w)); out.minus100 = m.theil([...Array(8).fill(104 ** 2), ...Array(2).fill(114 ** 2)]);
out.different = [m.allDifferent(300, 8, 5), m.allDifferent(3, 2, 3)];
out.gaps = Array.from({ length: 11 }, (_, g) => m.NAMINGS.map(k => m.handCase(k, g).says).join(''));
out.subsets = ['stain', 'part', 'glaze', 'stain+part', 'stain+glaze', 'part+glaze', 'stain+part+glaze'].map(s => results.arms[`copies (${s}), formula`].median);
console.log(JSON.stringify(out));
