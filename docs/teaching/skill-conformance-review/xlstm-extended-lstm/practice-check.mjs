// Recomputes every practice answer, checks that the solution states it, and looks for it elsewhere on the page.
// Run from the repository root. An optional argument names a file with one line of printed text per lab state.
import fs from 'node:fs';
const page = fs.readFileSync('src/learn/data/topics/xlstm-extended-lstm.jsx', 'utf8'), cut = page.indexOf('11. Practice: transfer the mechanism"}</H2>');
const practice = page.slice(cut), dir = 'public/learn-code/xlstm-extended-lstm/', labs = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : '';
const figures = fs.readdirSync('src/learn/components/lesson-labs/xlstm-reading-flow').map(f => fs.readFileSync(`src/learn/components/lesson-labs/xlstm-reading-flow/${f}`, 'utf8')).join('\n');
const files = fs.readdirSync(dir).filter(f => /\.(py|md)$/.test(f)).map(f => fs.readFileSync(dir + f, 'utf8')).join('\n');
let bad = 0;
const near = (name, value, shown, text) => { const ok = Math.abs(value - shown) < 6e-4 * Math.max(1, Math.abs(shown)) && practice.includes(text); if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', name, value, text); };
const scan = (z, w, keep, c = 0, n = 0) => { z.forEach((v, i) => { c = keep * c + w[i] * v; n = keep * n + w[i]; }); return [c, n, c / n]; };
near('1', scan([6, 10, 4, 12], [8, 4, 2, 1], 0.5)[2], 8, '32 ÷ 4 = 8 cm'); near('1b', scan([6, 10, 4, 12], [8, 4, 2, 5], 0.5)[2], 10, 'w=5');
near('2', scan([1, 1], [1, 1], 1, 0.8, 2)[2], 0.7, 'the estimate is 0.7'); near('2b', Array.from({ length: 99 }, (_, k) => k).find(k => 2 / (2 + k) < 0.1), 19, '19 readings');
const read = (total, match, floor) => total / Math.max(Math.abs(match), floor);
near('3 A', read(8 * 0.3 * 5 * 0.4, 8 * 0.3 * 0.4, 1), 4.8, '= 4.8 and the match is 0.96'); near('3 B', read(0.6, 0.12, 1), 0.6, 'B divides 0.6'); near('3 agree', 1 / 0.3, 3.3333, 'about 3.33'); near('3 both', read(1.5 * 4, 0.3 * 4, 1), read(12 * 4, 2.4 * 4, 1), 'both answer 5');
near('4', (4 + 3 * 12) / 4, 10, 'v=12');
near('5', read(6 - 2, 3 - 2, 1), 4, 'so the read is 4'); near('5 wrong', read(6, 3, 1) + read(-2, -2, 1), 1, 'add up to 1');
const state = 6 * 3 * (40 * 100 + 40 + 1), token = 6 * 3 * 2 * 40 * 2;
near('7', state * 2, 145476, '145,476 bytes'); near('7 chats', Math.floor(1e7 / state / 2), 68, '68 chats'); near('7 cache', Math.floor(state * 2 / token) + 1, 51, '51st token');
near('8', 2828 + 37 * 34, 4086, '4,086, twelve more'); near('8', 2828 + 36 * 34, 4052, '4,052, which is 22 fewer'); near('8 state', 45 * 16 + 46, 766, '= 766');
near('11', scan([-1], [2], 0.5, 2.4, 6)[2], -0.16, '−0.16'); near('11 error', scan([-1], [2], 0.5, 0.6, 1.5)[2], -0.618, '−0.618'); near('11 share', 200 / 2.75, 72.7, '73%');
for (const text of ['145,476', '145476', '0.16', '−0.618', '4.8', '19 readings', '3.33', '4,086', '766', '2,880', 'buoy', 'door code', 'loudest', 'chats', 'address book', 'file boundary', 'size limit']) {
  for (const [where, source] of [['text', page.slice(0, cut)], ['drawings', figures], ['files', files], ['labs', labs]]) if (new RegExp(`(^|[^0-9.,])${text.replace(/[.]/g, '\\.')}(?![0-9])`).test(source)) console.log('found in', where, JSON.stringify(text));
}
process.exitCode = bad ? 1 : 0; console.log(bad ? `${bad} problems` : 'all practice answers check');
