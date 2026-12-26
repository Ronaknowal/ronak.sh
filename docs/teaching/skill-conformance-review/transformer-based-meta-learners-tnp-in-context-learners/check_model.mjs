// Called by check_model.py: reads tables from standard input, answers with the browser's own functions.
import fs from 'fs'; import { fileURLToPath, pathToFileURL } from 'url'; import path from 'path';
const data = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../src/learn/data'), load = f => import(pathToFileURL(path.join(data, f)).href);
const m = await load('table-reader-model.js'), reader = m.openReader((await load('table-reader-network.js')).default);
const jobs = JSON.parse(fs.readFileSync(0, 'utf8')), out = jobs.map(({ known, asked }) => ({ net: m.readTable(reader, known, asked), near: m.nearShare(known, asked), ...Object.fromEntries(Object.keys(m.PROGRAMS).map(p => [p, m.exactShare(p, known, asked)])) }));
const carts = ['ring', 'step', 'slope'].map(kind => { let sweet = 0, truth = 0; for (let s = 1; s <= 400; s++) { const { rule, melons } = m.drawCart(kind, s, 40); for (const [x, y] of melons) { sweet += y; truth += m.chance(rule, x); } } return [kind, sweet / 16000, truth / 16000]; });
console.log(JSON.stringify({ out, carts, tiny: [0, 1, 2, 6].map(n => m.tinyShare(Array(n).fill([1, 1])).share) }));
