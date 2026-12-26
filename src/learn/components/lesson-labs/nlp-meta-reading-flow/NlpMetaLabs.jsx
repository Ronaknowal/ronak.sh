import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './NlpMetaShared.jsx';
import { ARM, pastName, styleName } from './NlpMetaFigures.jsx';
import { RESULTS } from '../../../data/nlp-meta-results.js';

/* Labs. Every number shown is read from the saved results of the final worlds; nothing is computed afresh. */

const tone = [ink.shared, ink.practise, ink.extra];
const TRADITION = ['Anchor', 'Beacon', 'Cedar'];
const thousands = v => v.toLocaleString('en-US');

/** Lab A: one new shop, read with a table counted from one past shop at a time. No sorted bag. */
export function WhoLab() {
  const { shops, past, counted } = RESULTS.oneShop;
  const [pick, setPick] = useState(0);
  const s = shops[pick], row = counted[pick], chance = RESULTS.limits.B.commonest.median;
  const byWriting = past[s.closestWriting], byTogether = past[s.closestTogether];
  const best = row.indexOf(Math.max(...row));
  return <FlowLab id="nlpm-who-lab" label="Who helps the new shop, before it has sorted a single bag?">
    <Canvas label={`New shop of tradition ${TRADITION[s.tradition]}, style ${styleName(s.style)}, closeness ${fixed(s.rho, 2)}. Accuracy with a table counted from one past shop: ${past.map((p, j) => `${pastName(p)} ${fixed(row[j], 3)}`).join(', ')}.`} height={196} max={320} cap={18}>
      {E => { const x0 = 58, x1 = E - 34, y0 = 6, h = 14.5, xs = v => x0 + Math.max(0, v) * (x1 - x0); return <g>
        {past.map((p, j) => { const same = p.tradition === s.tradition, c = same ? ink.ready : ink.muted; return <g key={j}>
          <T x={4} y={y0 + j * h + 10} a="start" c={tone[p.tradition]}>{`${pastName(p)} s${styleName(p.style)}`}</T>
          <R x={x0} y={y0 + j * h + 2} w={xs(row[j]) - x0} h={9} c={c} fill={c} o={same ? 0.7 : 0.25} />
          <T x={xs(row[j]) + 3 < xs(chance) + 3 && xs(row[j]) + 33 > xs(chance) ? xs(chance) + 4 : xs(row[j]) + 3} y={y0 + j * h + 10} a="start" c={ink.text}>{fixed(row[j], 2)}</T>
          {j === s.closestWriting && <Mark x={x0 - 5} y={y0 + j * h + 6.5} size={2.6} shape="triangle" c={ink.truth} />}
          {j === s.closestTogether && <Mark x={x0 - 12} y={y0 + j * h + 6.5} size={2.6} shape="diamond" c={ink.practise} />}
        </g>; })}
        <L plain c={ink.one} sw={1.4} dash="3 3" p={[[xs(chance), y0], [xs(chance), y0 + 12 * h]]} />
        <T x={(x0 + x1) / 2} y={y0 + 12 * h + 13} c={ink.neutral}>accuracy, no sorted bag</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="New shop" value={pick} onChange={setPick} options={shops.map((shop, i) => [i, `${TRADITION[shop.tradition]} ${fixed(shop.rho, 2)}`])} />
    </FlowControls>
    <FlowReadout>{TRADITION[s.tradition]}, style {styleName(s.style)}, closeness {fixed(s.rho, 2)}. Best helper {pastName(past[best])}: <strong>{fixed(row[best], 3)}</strong>. Closest by writing: {pastName(byWriting)}, {fixed(row[s.closestWriting], 3)}. By standing together: {pastName(byTogether)}, {fixed(row[s.closestTogether], 3)}.</FlowReadout>
    <Key items={[{ name: 'past shop of the same tradition', shape: 'square', c: ink.ready }, { name: 'past shop of another tradition', shape: 'square', c: ink.muted }, { name: 'always the commonest destination', line: true, dash: '3 3', c: ink.one },
      { name: 'closest by shared writing', shape: 'triangle', c: ink.truth }, { name: 'closest by standing together', shape: 'diamond', c: ink.practise }]} />
  </FlowLab>;
}

export const BAG_ROWS = [
  ['self', 'counted, past + own unsorted notes', ink.truth],
  ['past', 'counted, started from all past', ink.ready],
  ['own', 'counted, own bags only', ink.ready],
  ['ridge', 'ridge on words, all past', ink.extra],
  ['practiseCode', 'practise code, code [6]', ink.practise],
  ['codeEach', 'code each, code [6]', ink.shared],
  ['practiseLayer', 'practise layer, layer [68]', ink.practise],
  ['layerEach', 'layer each, layer [68]', ink.shared],
  ['one', 'one answer, layer [68]', ink.one],
];

/** Lab B: every reader at one number of sorted bags. */
export function BagsLab() {
  const [step, setStep] = useState(3), [kind, setKind] = useState('B');
  const K = RESULTS.K[step], t = RESULTS.table[kind], chance = RESULTS.limits[kind].commonest.median;
  const value = key => t[ARM[key]].median[step];
  const shown = BAG_ROWS.filter(([key]) => value(key) !== null && !Number.isNaN(value(key)));
  const top = shown.reduce((a, b) => (value(b[0]) > value(a[0]) ? b : a));
  const nets = shown.filter(([key]) => !['self', 'past', 'own', 'ridge'].includes(key)), topNet = nets.reduce((a, b) => (value(b[0]) > value(a[0]) ? b : a));
  return <FlowLab id="nlpm-bags-lab" label="How many sorted bags, and which reader?">
    <Canvas label={`${K} sorted bags, new shops with ${kind === 'B' ? 'a known style' : 'a style of their own'}. Median accuracy over eight worlds: ${shown.map(([key, name]) => `${name} ${fixed(value(key), 3)}`).join(', ')}.`} height={24 * BAG_ROWS.length + 30} max={320} cap={18}>
      {E => { const x0 = 4, x1 = E - 40, xs = v => x0 + (Math.max(chance, v) - chance) / (1 - chance) * (x1 - x0); return <g>
        {BAG_ROWS.map(([key, name, c], j) => { const v = value(key), none = v === null || Number.isNaN(v), y = 2 + 24 * j; return <g key={key}>
          <T x={x0} y={y + 9} a="start" c={ink.neutral}>{name}</T>
          {none ? <T x={x0} y={y + 21} a="start" c={ink.muted}>needs at least one sorted bag</T> : <g>
            <R x={x0} y={y + 13.5} w={xs(v) - x0} h={7} c={c} fill={c} o={0.7} />
            <L plain c={ink.text} sw={1.3} p={[[xs(t[ARM[key]].low[step]), y + 17], [xs(t[ARM[key]].high[step]), y + 17]]} />
            <T x={Math.max(xs(v), xs(t[ARM[key]].high[step])) + 4} y={y + 21} a="start" c={ink.text}>{fixed(v, 3)}</T></g>}
        </g>; })}
        <T x={x0} y={24 * BAG_ROWS.length + 18} a="start" c={ink.muted}>{`bars start at ${fixed(chance, 2)} (guessing)`}</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Sorted bags" value={step} onChange={setStep} min={0} max={RESULTS.K.length - 1} step={1} format={v => String(RESULTS.K[v])} />
      <FlowChoice label="New shops" value={kind} onChange={setKind} options={[['B', 'known style'], ['N', 'own style']]} />
    </FlowControls>
    <FlowReadout><strong>{K}</strong> sorted {K === 1 ? 'bag' : 'bags'}: best <strong>{fixed(value(top[0]), 3)}</strong>, {top[1]}. Best trained, no notes: {fixed(value(topNet[0]), 3)}, {topNet[1]}.</FlowReadout>
    <Key items={[{ name: 'thin line on a bar: lowest to highest of the eight worlds', line: true, c: ink.text }]} />
  </FlowLab>;
}

/** Lab C: three things "seen" can mean, each turned alone. */
export function SeenLab() {
  const S = RESULTS.seen;
  const [n, setN] = useState(0), [b, setB] = useState(2), [r, setR] = useState(0), [kind, setKind] = useState('N');
  const dose = S[kind].median, cell = S.amount[b][r];
  return <FlowLab id="nlpm-seen-lab" label="Related, or seen before? Three settings, each turned alone">
    <Canvas label={`No sorted bag. Left setting: ${S.notes[n]} unsorted notes of the new shop give ${fixed(dose[n], 3)}. Grid: ${thousands(S.bags[b])} sorted bags of the shop's tradition in the past books and closeness ${fixed(S.rho[r], 2)} give ${fixed(cell, 3)}.`} height={186} max={320} cap={18}>
      {E => { const x0 = 30, x1 = E - 20, y0 = 8, y1 = 62, lo = 0.85, xs = i => x0 + i / 4 * (x1 - x0), ys = v => y1 - (Math.max(lo, v) - lo) / (1 - lo) * (y1 - y0), gx = 72, gw = (E - 8 - gx) / 3, gy = 112, gh = 20; return <g>
        {[0.85, 0.9, 0.95, 1].map(v => <g key={v}><L plain c={ink.axis} sw={0.8} dash="1 4" p={[[x0, ys(v)], [x1, ys(v)]]} /><T x={x0 - 4} y={ys(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 2)}</T></g>)}
        <L plain c={ink.truth} sw={2} p={dose.map((v, i) => [xs(i), ys(v)])} />
        {dose.map((v, i) => <Mark key={i} x={xs(i)} y={ys(v)} size={i === n ? 4.6 : 2.6} shape="diamond" c={i === n ? ink.practise : ink.truth} />)}
        {S.notes.map((v, i) => <T key={v} x={xs(i)} y={y1 + 13} c={i === n ? ink.text : ink.muted}>{v}</T>)}
        <T x={(x0 + x1) / 2} y={y1 + 27} c={ink.neutral}>unsorted notes of the new shop</T>
        <T x={gx + 1.5 * gw} y={gy - 6} c={ink.neutral}>closeness to its tradition</T>
        {S.rho.map((v, j) => <T key={v} x={gx + (j + 0.5) * gw} y={gy + 8} c={j === r ? ink.text : ink.muted}>{fixed(v, 2)}</T>)}
        {S.bags.map((bags, i) => <g key={bags}>
          <T x={4} y={gy + 24 + i * gh} a="start" c={i === b ? ink.text : ink.muted}>{`${thousands(bags)} bags`}</T>
          {S.rho.map((v, j) => <g key={v}><R x={gx + j * gw + 2} y={gy + 12 + i * gh} w={gw - 4} h={gh - 4} c={i === b && j === r ? ink.practise : ink.axis} sw={i === b && j === r ? 2.4 : 1} fill={ink.ready} o={0.5 * Math.max(0, S.amount[i][j] - 0.4)} />
            <T x={gx + (j + 0.5) * gw} y={gy + 24 + i * gh} c={ink.text}>{fixed(S.amount[i][j], 3)}</T></g>)}
        </g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Unsorted notes of the new shop" value={n} onChange={setN} min={0} max={4} step={1} format={v => String(S.notes[v])} />
      <FlowChoice label="New shops" value={kind} onChange={setKind} options={[['B', 'known style'], ['N', 'own style']]} />
      <FlowSlider name="Sorted bags of its tradition in the past" value={2 - b} onChange={v => setB(2 - v)} min={0} max={2} step={1} format={v => thousands(S.bags[2 - v])} />
      <FlowSlider name="Closeness to its tradition" value={r} onChange={setR} min={0} max={2} step={1} format={v => fixed(S.rho[v], 2)} />
    </FlowControls>
    <FlowReadout>{S.notes[n]} notes: <strong>{fixed(dose[n], 3)}</strong> self-labelled. {thousands(S.bags[b])} past bags, closeness {fixed(S.rho[r], 2)}: <strong>{fixed(cell, 3)}</strong> counted.</FlowReadout>
    <Key items={[{ name: 'self-labelled table, by unsorted notes (line above)', shape: 'diamond', c: ink.truth }, { name: 'chosen setting', shape: 'diamond', c: ink.practise }, { name: 'counted from all past, by past bags and closeness (grid below; a fuller cell is a higher accuracy)', shape: 'square', c: ink.ready }]} />
  </FlowLab>;
}
