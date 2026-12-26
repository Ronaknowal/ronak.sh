// node check_labs.mjs : every state of the three labs, printed as JSON for check_claims.py
const root = new URL('../../../../', import.meta.url), m = await import(new URL('src/learn/data/ssl-views-model.js', root));
const sets = [...Array(8).keys()].map(b => m.PROPERTIES.filter((_, i) => b & (1 << i)));
const out = { merge: sets.map(s => [s, m.piles(s).length, m.PROPERTIES.map(p => m.ceiling(p, s))]), dial: [], coin: [], photos: m.PHOTOS };
for (let s = 0; s <= 180; s += 5) out.dial.push([s, m.sharedColour(s), m.bestFamily(s)]);
for (const label of ['coin', 'holes']) for (const split of ['photograph', 'button']) for (const toss of [0, 1, 7, 199]) {
  const rows = m.readLabels(label, split, toss);
  out.coin.push([label, split, m.coins(toss), m.share(rows), rows.filter(r => r.asked && r.near.button === r.button).length]);
}
out.average = [m.averageShare('coin', 'photograph'), m.averageShare('coin', 'button')];
console.log(JSON.stringify(out));
