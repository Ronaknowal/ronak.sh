import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './NlpMetaShared.jsx';
import { RESULTS } from '../../../data/nlp-meta-results.js';

/* Drawings of "Meta-Learning for NLP". Every measured value is read from the saved results.
 * One colour, one meaning: counted tables cyan, the self-labelled table white, ridge on words violet,
 * practising amber, a piece for each shop blue, one answer for all rose. Every colour also has a name, a dash or a shape. */

export const ARM = {
  self: 'counted table | started from all past, self-labelled notes',
  past: 'counted table | started from all past',
  close: 'counted table | started from all past shops with close writing',
  closest: 'counted table | started from the closest writing',
  own: 'counted table | own bags only',
  ridge: 'ridge on words | all past pooled, refitted',
  ridgeClosest: 'ridge on words | closest writing, refitted',
  ridgeOwn: 'ridge on words | own bags only',
  one: 'one answer | layer refitted [68]',
  layerEach: 'layer each | layer refitted [68]',
  practiseLayer: 'practise layer | layer refitted [68]',
  codeEach: 'code each | code fitted [6]',
  practiseCode: 'practise code | code fitted [6]',
  practiseCodeLayer: 'practise code | layer refitted [68]',
  codeEachLayer: 'code each | layer refitted [68]',
  lookup: 'code each | past code looked up [0]',
  random: 'code each (random ways) | code fitted [6]',
  layerCommon: 'layer each (common setting) | layer refitted [68]',
  oneNotes: 'one answer | layer refitted on bags and self-labelled notes [68]',
  layerEachNotes: 'layer each | layer refitted on bags and self-labelled notes [68]',
  practiseLayerNotes: 'practise layer | layer refitted on bags and self-labelled notes [68]',
  codeEachNotes: 'code each | layer refitted on bags and self-labelled notes [68]',
  practiseCodeNotes: 'practise code | layer refitted on bags and self-labelled notes [68]',
};
export const pastName = p => `${'ABC'[p.tradition]}${Number(p.name.slice(1)) + 1}`;
export const styleName = s => (s === null ? 'own' : String(s + 1));

/* ---------------------------------------------------------------- 1: the shared table of written words */
export function BandsFigure() {
  const rows = [['Anchor shop', [1, 1, 1, 0, 0, 1]], ['another Anchor shop', [1, 1, 1, 0, 0, 1]], ['Beacon shop', [1, 1, 0, 1, 0, 1]]];
  const bands = [['same for all', 12, ink.neutral], ['false friends', 12, ink.one], ['Anchor', 40, ink.shared], ['Beacon', 40, ink.practise], ['Cedar', 40, ink.extra], ['own words', 120, ink.ready]];
  return <Figure id="nlpm-bands">
    <Canvas label="The shared table of written words as six bands. Two Anchor shops write the same-for-all words, the false friends, the Anchor words and some own words. A Beacon shop writes the same-for-all words, the false friends, the Beacon words and some own words." height={112} max={300}>
      {E => { const x0 = 4, x1 = E - 4, w = (x1 - x0) / 6; return <g>
        {rows.map(([name, on], r) => <g key={name}>
          <T x={x0} y={16 + 34 * r} a="start" c={ink.text}>{name}</T>
          {bands.map(([band, , c], i) => <R key={band} x={x0 + i * w + 1} y={21 + 34 * r} w={w - 2} h={11} c={c} fill={c} o={on[i] ? (i === 5 ? 0.45 : 0.85) : 0.04} sw={on[i] ? 1.4 : 0.8} />)}
        </g>)}
      </g>; }}
    </Canvas>
    <Key items={bands.map(([name, n, c]) => ({ name: `${name} (${n})`, shape: 'square', c }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- 2: who helps whom, zero sorted bags */
export function WhoGridFigure() {
  const { shops, past, counted, world } = RESULTS.oneShop;
  const chance = RESULTS.limits.B.commonest.median;
  return <Figure id="nlpm-who-grid">
    <Canvas label={`Sorting-room world ${world}, no sorted bag: six new shops down, twelve past shops across. A large filled circle is a high accuracy when the new shop is read with a table counted from that one past shop. Circles are large inside the new shop's own tradition and small outside it.`} height={128} max={300}>
      {E => { const x0 = 44, x1 = E - 4, w = (x1 - x0) / 12, y0 = 22, h = 16; return <g>
        {past.map((p, j) => <T key={j} x={x0 + (j + 0.5) * w} y={14} c={[ink.shared, ink.practise, ink.extra][p.tradition]}>{pastName(p)}</T>)}
        {shops.map((s, i) => <g key={i}>
          <T x={4} y={y0 + i * h + 11} a="start" c={[ink.shared, ink.practise, ink.extra][s.tradition]}>{`new ${'ABC'[s.tradition]}${1 + Math.floor(i / 3)}`}</T>
          {past.map((p, j) => { const v = counted[i][j], r = Math.max(0.8, 6.5 * Math.sqrt(Math.max(0, (v - chance) / (1 - chance)))); const same = p.tradition === s.tradition;
            return <Mark key={j} x={x0 + (j + 0.5) * w} y={y0 + i * h + 7} size={r} c={same ? ink.ready : ink.muted} hollow={!same} />; })}
        </g>)}
        {[4, 8].map(j => <L key={j} plain c={ink.axis} sw={1} dash="2 3" p={[[x0 + j * w, 18], [x0 + j * w, y0 + 6 * h]]} />)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'past shop of the same tradition: the larger the circle, the higher the accuracy', shape: 'circle', c: ink.ready }, { name: 'past shop of another tradition (a dot means: no better than always guessing the commonest destination)', shape: 'circle', c: ink.muted, hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- 3: a soft prompt, and what our code keeps of it */
export function SoftPromptFigure() {
  return <Figure id="nlpm-soft-prompt">
    <Canvas label="Above: a soft prompt. Five learned vectors stand in front of the word vectors of the input; a frozen pretrained language model mixes them with the words in every layer and gives the answer. Below: our code. Six learned numbers weight six frozen ways of reading a note, which are added to the common way of reading; the sum gives four scores." height={236} max={300}>
      {E => { const x0 = 4, x1 = E - 4, m = (x0 + x1) / 2, cell = (x1 - x0 - 8) / 9; return <g>
        <T x={x0} y={12} a="start" c={ink.text} b>A soft prompt (published method)</T>
        {[0, 1, 2, 3, 4].map(i => <R key={i} x={x0 + i * cell} y={20} w={cell - 3} h={14} c={ink.practise} fill={ink.practise} o={0.75} />)}
        {[5, 6, 7, 8].map(i => <R key={i} x={x0 + 8 + i * cell} y={20} w={cell - 3} h={14} c={ink.neutral} fill={ink.neutral} o={0.3} />)}
        <T x={x0 + 2.5 * cell} y={46} c={ink.practise}>5 learned vectors</T>
        <T x={x0 + 8 + 7 * cell} y={46} c={ink.neutral}>word vectors</T>
        <L c={ink.line} p={[[m, 50], [m, 60]]} />
        <R x={x0 + 10} y={62} w={x1 - x0 - 20} h={34} c={ink.line} dash="5 3" />
        <T x={m} y={76} c={ink.text}>frozen pretrained language model</T>
        <T x={m} y={90} c={ink.muted}>every layer mixes all of them</T>
        <L c={ink.line} p={[[m, 97], [m, 107]]} />
        <T x={m} y={118} c={ink.text}>answer</T>
        <L plain c={ink.axis} sw={1} p={[[x0, 128], [x1, 128]]} />
        <T x={x0} y={144} a="start" c={ink.text} b>Our code (this lesson)</T>
        {[0, 1, 2, 3, 4, 5].map(i => <R key={i} x={x0 + i * 13} y={152} w={10} h={10} c={ink.practise} fill={ink.practise} o={0.75} />)}
        <T x={x0 + 84} y={161} a="start" c={ink.practise}>6 learned numbers</T>
        <L c={ink.line} p={[[x0 + 38, 164], [x0 + 38, 176]]} />
        <R x={x0 + 10} y={178} w={x1 - x0 - 20} h={34} c={ink.line} dash="5 3" />
        <T x={m} y={192} c={ink.text}>common way + 6 frozen ways</T>
        <T x={m} y={206} c={ink.muted}>of reading a note’s words</T>
        <L c={ink.line} p={[[m, 213], [m, 222]]} />
        <T x={m} y={233} c={ink.text}>four scores</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'learned for one task', shape: 'square', c: ink.practise }, { name: 'frozen, shared by all tasks', line: true, dash: '5 3', c: ink.line }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- 4: accuracy against the number of sorted bags */
export const CURVES = [
  ['self', 'counted table from all past, labelling the shop’s own unsorted notes', ink.truth, undefined, 'diamond'],
  ['past', 'counted table started from all past', ink.ready, undefined, 'circle'],
  ['own', 'counted table, own bags only', ink.ready, '3 3', 'cross'],
  ['ridge', 'ridge on words, all past pooled', ink.extra, '7 3', 'square'],
  ['practiseCode', 'practise the code, code fitted', ink.practise, undefined, 'triangle'],
  ['layerEach', 'layer each, layer refitted', ink.shared, '7 3', 'circle'],
  ['one', 'one answer for all, layer refitted', ink.one, '2 3', 'square'],
];
export function CurvesFigure({ kind }) {
  const t = RESULTS.table[kind], K = RESULTS.K, lo = 0.5;
  const label = `Accuracy against the number of sorted bags, new shops with ${kind === 'B' ? 'a known house style' : 'a house style of their own'}, median of eight worlds. ` +
    CURVES.map(([key, name]) => `${name}: ${K.map((k, i) => (t[ARM[key]].median[i] === null || Number.isNaN(t[ARM[key]].median[i]) ? null : `${fixed(t[ARM[key]].median[i], 3)} at ${k}`)).filter(Boolean).join(', ')}`).join('. ') + '.';
  return <Figure id={`nlpm-curves-${kind}`}>
    <Canvas label={label} height={176} max={320}>
      {E => { const x0 = 30, x1 = E - 10, y0 = 10, y1 = 140, xs = i => x0 + i / 6 * (x1 - x0), ys = v => y1 - (Math.max(lo, v) - lo) / (1 - lo) * (y1 - y0); return <g>
        {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => <g key={v}><L plain c={ink.axis} sw={0.8} dash={v === 1 ? undefined : '1 4'} p={[[x0, ys(v)], [x1, ys(v)]]} /><T x={x0 - 4} y={ys(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 1)}</T></g>)}
        {K.map((k, i) => <T key={k} x={xs(i)} y={y1 + 14} c={ink.muted}>{k}</T>)}
        <T x={(x0 + x1) / 2} y={y1 + 30} c={ink.neutral}>sorted bags of the new shop</T>
        {CURVES.map(([key, , c, dash, shape]) => { const pts = t[ARM[key]].median.map((v, i) => (v === null || Number.isNaN(v) ? null : [xs(i), ys(v)])).filter(Boolean);
          return <g key={key}><L plain c={c} sw={key === 'self' ? 2.6 : 1.8} dash={dash} p={pts} />{pts.map(([x, y], i) => <Mark key={i} x={x} y={y} size={2.6} shape={shape} c={c} />)}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={CURVES.map(([key, name, c, dash]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}
