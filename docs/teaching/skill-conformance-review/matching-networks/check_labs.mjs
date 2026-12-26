// node check_labs.mjs : what the labs compute, for check_claims.py
import * as m from '../../../../src/learn/data/matching-model.js'; import r from '../../../../src/learn/data/matching-results.js';
let seed = 5; const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const ballots = [], pages = [];
for (let i = 0; i < 300; i += 1) {
  const leaves = Array.from({ length: 2 + (i % 8) }, (_, j) => ({ at: [10 * random(), 13 * random()], kind: j < 2 ? j : Math.floor(3 * random()) })), asked = [10 * random(), 13 * random()], tau = 10 ** (3 * random() - 0.5), b = m.ballot(leaves, asked, tau);
  ballots.push([leaves.map(l => [...l.at, l.kind]), asked, tau, b.share, b.sum, b.mean]);
  const page = Array.from({ length: 3 }, () => [10 * random(), 14 * random()]), p = m.readPage(page, asked); pages.push([page, asked, p.spread, p.plain, p.weighted]);
}
process.stdout.write(JSON.stringify({ album: m.album, loose: m.loose, crowd: m.crowd, crowdLeaf: m.crowdLeaf, ballots, pages, results: r }));
