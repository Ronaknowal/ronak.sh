// node lab_states.mjs > states.json : every state of the first three labs and many draws of the fourth, from the model the page uses.
import * as m from '../../../../src/learn/data/self-play-model.js';
const out = { play: [], rate: [], climb: [], copy: [] };
for (const w of Object.keys(m.worlds)) for (const whom of ['present', 'half', 'all']) { const r = m.play(m.worlds[w].win, 60, whom); out.play.push([w, whom, m.worlds[w].plans, m.worlds[w].win, r.used, r.last, r.average]); }
for (const pool of ['circle', 'ranked']) for (let c = 0; c <= 20; c++) out.rate.push([pool, c, m.rate(pool, c), m.pools[pool].score]);
for (let main = 0; main < 21; main++) for (let s = 0; s < 21; s++) out.climb.push([main, s, m.climb(s, main)]);
for (const mode of Object.keys(m.modes)) for (let seed = 1; seed <= 400; seed++) { const r = m.population(mode, 8, 10, seed); out.copy.push([mode, r.losses[r.best], r.again]); }
console.log(JSON.stringify(out));
