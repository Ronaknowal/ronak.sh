import { C, Canvas, Figure, Key, L, Mark, R, T, Tv, fixed, ink } from './TrdShared.jsx';
import results from '../../../data/table-reader-results.js';

/* Drawings of the lesson Transformer-Based Meta-Learners. */

/** A melon on a map: amber disc = sweet, blue cross = not sweet, ring with a question mark = still closed. */
export function Melon({ x, y, sweet, size = 4.2 }) {
  return <Mark x={x} y={y} size={size} shape={sweet ? 'circle' : 'cross'} c={sweet ? ink.sweet : ink.not} />;
}
export const melonKey = [{ name: 'cut: sweet', shape: 'circle', c: ink.sweet }, { name: 'cut: not sweet', shape: 'cross', c: ink.not }];

export function CartFigure() {
  const { known, asked } = results.opening;
  return <Figure id="trd-cart">
    <Canvas label={`Twelve cut melons on a map: how deep the knock sounds across, from high to deep, and how large the yellow patch is upwards, from small to large. ${known.filter(m => m[1]).length} were sweet. The thirteenth, still closed, is marked with a question mark.`} height={196} max={330}>
      {E => { const w = Math.min(E - 40, 250), h = 160, x0 = (E - w) / 2 + 8, X = v => x0 + (v + 1) / 2 * w, Y = v => 12 + (1 - v) / 2 * h; return <g>
        <R x={x0 - 6} y={6} w={w + 12} h={h + 12} c={ink.axis} />
        {known.map(([[a, b], sweet], i) => <Melon key={i} x={X(a)} y={Y(b)} sweet={sweet} size={5} />)}
        <C x={X(asked[0])} y={Y(asked[1])} r={8.5} c={ink.text} fill={ink.ground} sw={2} /><T x={X(asked[0])} y={Y(asked[1]) + 3.6} c={ink.text} b>?</T>
        <Tv x={x0 - 10} y={h + 18} a="start">small patch</Tv><Tv x={x0 - 10} y={6} a="end">large patch</Tv>
        <T x={x0 - 4} y={192} a="start">high knock</T><T x={x0 + w + 4} y={192} a="end">deep knock</T></g>; }}
    </Canvas>
    <Key items={melonKey} />
    <p className="trd-caption-note">Higher in the picture means a larger yellow patch.</p>
  </Figure>;
}

export function ScoreFigure() {
  const p = 0.47 / 0.6, f = q => p * Math.log(q) + (1 - p) * Math.log(1 - q);
  return <Figure id="trd-score">
    <Canvas label="Average log score for every chance you might say, when 78 of 100 such melons are sweet. The curve is highest exactly at .783, with −.523. Saying .6 scores −.599 and saying .9 scores −.581." height={168} max={350}>
      {E => { const x0 = 42, w = E - x0 - 8, X = q => x0 + (q - 0.4) / 0.58 * w, Y = v => 24 + (-0.5 - v) / 0.42 * 108; return <g>
        <T x={2} y={10} a="start">average log score</T>
        {[-0.5, -0.7, -0.9].map(v => <g key={v}><L plain c="#3a3631" p={[[x0, Y(v)], [E - 8, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end">{fixed(v, 1)}</T></g>)}
        <L plain c={ink.exact} sw={2.4} p={Array.from({ length: 59 }, (_, i) => 0.4 + 0.01 * i).filter(q => q <= 0.965).map(q => [X(q), Y(f(q))])} />
        {[0.6, p, 0.9].map((q, i) => <g key={q}><L plain dash="3 4" c={ink.axis} p={[[X(q), Y(f(q)) + 6], [X(q), 137]]} /><C x={X(q)} y={Y(f(q))} r={4} c={i === 1 ? ink.exact : ink.neutral} fill={i === 1 ? ink.exact : ink.ground} sw={2} /><T x={X(q)} y={148} c={i === 1 ? ink.exact : ink.neutral}>{q === p ? '.783' : fixed(q, 1).slice(1)}</T></g>)}
        <T x={E - 8} y={162} a="end">what you say</T></g>; }}
    </Canvas>
  </Figure>;
}

export function RowsFigure() {
  const rows = [['blank row', ''], ['cut 1', 'sweet'], ['cut 2', 'not'], ['cut 3', 'sweet'], ['closed A', '?'], ['closed B', '?']], heads = ['–', '1', '2', '3', 'A', 'B'];
  return <Figure id="trd-rows">
    <Canvas label="Who looks at whom. Six rows: a blank one, three cut melons, two closed ones. Every row looks at the blank row and at the three cut melons. No row looks at a closed melon, and a closed melon does not look at itself." height={186} max={300}>
      {E => { const s = 20, x0 = E - 6 * s - 4, y0 = 38; return <g>
        <T x={x0 + 3 * s} y={10}>is looked at</T><T x={2} y={30} a="start">this row looks</T>
        {heads.map((h, j) => <T key={h} x={x0 + s * (j + 0.5)} y={30} c={j > 3 ? ink.muted : ink.text}>{h}</T>)}
        {rows.map(([name, says], i) => <g key={name}><T x={2} y={y0 + s * i + 14} a="start" c={i > 3 ? ink.text : ink.neutral}>{name}</T>
          {says === '?' ? <T x={76} y={y0 + s * i + 14}>?</T> : says && <Melon x={76} y={y0 + s * i + 10} sweet={says === 'sweet'} />}
          {heads.map((h, j) => <R key={h} x={x0 + s * j + 1.5} y={y0 + s * i + 1.5} w={s - 3} h={s - 3} c={j < 4 ? ink.net : ink.axis} fill={j < 4 ? ink.net : 'none'} o={0.8} />)}</g>)}
        <L plain dash="4 4" c={ink.line} p={[[2, y0 + 4 * s], [E - 2, y0 + 4 * s]]} /><T x={2} y={y0 + 6 * s + 16} a="start">filled: may look</T><T x={E - 4} y={y0 + 6 * s + 16} a="end">empty: may not</T></g>; }}
    </Canvas>
  </Figure>;
}

/** Score against the number of cut melons. lines: [name, colour, shape, values, dash] */
function Scores({ title, label, sizes, lines, lo, hi, ticks, height: plot = 176, digits = 1, yName = 'average log score' }) {
  const height = plot + 13;
  return <Canvas label={label} height={height} max={330}>
    {E => { const x0 = 40, w = E - x0 - 12, X = i => x0 + 8 + i / (sizes.length - 1) * (w - 8), Y = v => 35 + (hi - v) / (hi - lo) * (plot - 62); return <g>
      <T x={2} y={11} a="start" c={ink.text}>{title}</T><T x={2} y={24} a="start">{yName}</T>
      {ticks.map(v => <g key={v}><L plain c="#3a3631" p={[[x0, Y(v)], [E - 4, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end">{fixed(v, digits)}</T></g>)}
      {lines.map(([name, c, shape, values, dash]) => <g key={name}><L plain c={c} sw={2} dash={dash} p={values.map((v, i) => [X(i), Y(v)])} />{values.map((v, i) => <Mark key={i} x={X(i)} y={Y(v)} shape={shape} c={c} size={3.4} hollow={shape === 'diamond'} />)}</g>)}
      {sizes.map((n, i) => <T key={n} x={X(i)} y={height - 24}>{n}</T>)}<T x={E - 4} y={height - 9} a="end">melons cut</T></g>; }}
  </Canvas>;
}
const { sizes, made } = results, pick = (kind, name) => made[kind][name];

export function HomeFigure() {
  const panel = (kind, title) => <Scores title={title} sizes={sizes} lo={-0.66} hi={-0.3} ticks={[-0.6, -0.5, -0.4, -0.3]}
    label={`${title}. Average log score with ${sizes.join(', ')} melons cut. Exact share ${pick(kind, 'both').map(v => fixed(v, 3)).join(', ')}; network ${pick(kind, 'net both').map(v => fixed(v, 3)).join(', ')}; Gaussian process ${pick(kind, 'process').map(v => fixed(v, 3)).join(', ')}.`}
    lines={[['exact', ink.exact, 'diamond', pick(kind, 'both'), '6 4'], ['process', ink.text, 'square', pick(kind, 'process')], ['net', ink.net, 'circle', pick(kind, 'net both')]]} />;
  return <Figure id="trd-home">{panel('step', 'step fields')}{panel('slope', 'slope fields')}
    <Key items={[{ name: 'exact share of the program', line: true, dash: '6 4', c: ink.exact }, { name: 'network, mean of five runs (at most 0.007 apart)', shape: 'circle', c: ink.net }, { name: 'Gaussian process', shape: 'square', c: ink.text }]} /></Figure>;
}

export function RingsFigure() {
  const k = name => pick('ring', name);
  return <Figure id="trd-rings"><Scores title="ring fields" sizes={sizes} lo={-0.78} hi={-0.34} ticks={[-0.7, -0.6, -0.5, -0.4]} height={206}
    label={`Ring fields. Average log score with ${sizes.join(', ')} melons cut. Network that never saw a ring ${k('net both').map(v => fixed(v, 3)).join(', ')}; network with rings among its carts ${k('net all').map(v => fixed(v, 3)).join(', ')}; near neighbours ${k('near').map(v => fixed(v, 3)).join(', ')}; Gaussian process ${k('process').map(v => fixed(v, 3)).join(', ')}.`}
    lines={[['near', ink.sweet, 'triangle', k('near')], ['process', ink.text, 'square', k('process')], ['never', ink.net, 'circle', k('net both')], ['rings', ink.net, 'diamond', k('net all'), '6 4']]} />
    <Key items={[{ name: 'network, no rings among its carts', shape: 'circle', c: ink.net }, { name: 'network, one cart in three a ring', shape: 'diamond', c: ink.net, hollow: true }, { name: 'near neighbours', shape: 'triangle', c: ink.sweet }, { name: 'Gaussian process', shape: 'square', c: ink.text }]} /></Figure>;
}

export function WrongListFigure() {
  const { n, list, count, best } = results.wrong;
  return <Figure id="trd-wrong"><Scores title="ringing sweet 8 times in 10" sizes={n} lo={-0.575} hi={-0.49} ticks={[-0.5, -0.52, -0.54, -0.56]} height={170}
    label={`A field that is not in the list. Average log score after ${n.join(', ')} cut melons: the list ${list.map(v => fixed(v, 3)).join(', ')}; a plain count ${count.map(v => fixed(v, 3)).join(', ')}; best possible ${fixed(best, 3)}.`}
    lines={[['list', ink.exact, 'diamond', list], ['count', ink.sweet, 'triangle', count]]} digits={2} yName="average log score per melon" />
    <Key items={[{ name: 'share from the list (.9, .1 or .5)', shape: 'diamond', c: ink.exact, hollow: true }, { name: 'plain count of sweet ones', shape: 'triangle', c: ink.sweet }]} /></Figure>;
}
