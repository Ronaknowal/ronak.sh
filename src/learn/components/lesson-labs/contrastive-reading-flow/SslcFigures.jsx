import { C, Canvas, Figure, Key, L, Mark, Photo, R, T, Tc, fixed, ink } from './SslcShared.jsx';
import { shares } from '../../../data/contrastive-model.js';
import { CURVES, FLOORS, SOCKS, STRANGERS } from '../../../data/contrastive-results.js';

/* Drawings of the lesson on contrastive learning. Every one fits the narrowest column (236 units). */

const mean = v => v.reduce((a, b) => a + b, 0) / v.length;

/* ------------------------------------------------ two piles */
export function PileFigure() {
  return <Figure id="piles"><Canvas max={300} height={218} label="A photograph of one sock, orange with wide stripes. First pile: its partner and one blue sock. Second pile: 24 socks, among them the partner and several other orange socks with other patterns.">
    {E => { const w = (E - 4) / 6, size = Math.min(37, w - 3), x0 = 2; return <g>
      <Photo x={x0} y={4} size={size + 8} src={SOCKS.asked.src} /><T x={x0 + size + 16} y={18} a="start" c={ink.text} b>whose partner?</T>
      <T x={x0 + size + 16} y={33} a="start" c={ink.neutral}>{SOCKS.asked.name}</T>
      <T x={2} y={66} a="start" c={ink.muted}>small pile</T>
      {SOCKS.small.map((p, i) => <Photo key={i} x={E / 2 - 8 + i * (size + 8)} y={52} size={size - 6} src={p.src} />)}
      <T x={2} y={100} a="start" c={ink.muted}>large pile</T>
      {SOCKS.large.map((p, i) => <Photo key={i} x={x0 + (i % 8) * (E - 4) / 8} y={106 + Math.floor(i / 8) * ((E - 4) / 8 + 1)} size={(E - 4) / 8 - 3} src={p.src} />)}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ one line-up */
export function LineupFigure() {
  const s = [0.8, 0.7, 0.5, 0.1, -0.4], p = shares(s, 0.2);
  return <Figure id="lineup"><Canvas max={300} height={216} label={`One line-up of five candidates with similarities 0.8 for the partner and 0.7, 0.5, 0.1 and minus 0.4 for four strangers. With temperature 0.2 their shares are ${p.map(v => fixed(v, 3)).join(', ')}.`}>
    {E => { const x0 = 124, w = E - x0 - 36; return <g>
      <T x={46} y={10} a="start" c={ink.muted}>similarity</T><T x={x0} y={10} a="start" c={ink.muted}>share</T>
      {s.map((v, i) => { const y = 15 + i * 40, c = i ? ink.text : ink.amber; return <g key={i}>
        <Photo x={2} y={y} size={36} src={SOCKS.lineup[i].src} /><T x={46} y={y + 15} a="start" c={i ? ink.neutral : ink.amber} b={!i}>{i ? 'stranger' : 'partner'}</T><T x={46} y={y + 29} a="start" c={ink.text}>{fixed(v, 1)}</T>
        <R x={x0} y={y + 10} w={w} h={16} c={ink.axis} r={0} /><R x={x0} y={y + 10} w={w * p[i]} h={16} c={c} fill={c} o={0.45} r={0} /><T x={E - 2} y={y + 22} a="end" c={c} b>{fixed(p[i], 3).replace('0.', '.')}</T></g>; })}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ result: how many strangers */
const COUNTS = [1, 4, 16, 64, 254];
export function StrangersFigure() {
  const panels = [['design, 24 kinds', 'all'], ['pattern, 4 kinds', 'pattern'], ['colour, 6 kinds', 'colour']];
  return <Figure id="strangers">{panels.map(([name, key]) => <Canvas key={key} max={320} height={128} label={`${name}: ${COUNTS.map((n, i) => `${n} strangers ${fixed(mean(STRANGERS[key][i]), 3)}`).join(', ')}. Raw pixels ${fixed(FLOORS.pixels[key], 3)}, untrained ${fixed(FLOORS.untrained[key], 3)}.`}>
    {E => { const Y = v => 108 - v * 86, x = i => 44 + (i + 0.5) * (E - 48) / 5; return <g>
      <T x={2} y={10} a="start" c={ink.text} b>{name}</T>
      {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} dash={v ? '1 4' : undefined} p={[[26, Y(v)], [E - 2, Y(v)]]} /><T x={22} y={Y(v) + 3.6} a="end">{v}</T></g>)}
      {[['pixels', '7 4'], ['untrained', '2 3']].map(([f, dash]) => <L key={f} plain c={ink.muted} sw={1.8} dash={dash} p={[[28, Y(FLOORS[f][key])], [E - 2, Y(FLOORS[f][key])]]} />)}
      {STRANGERS[key].map((v, i) => <g key={i}>{v.map((q, j) => <C key={j} x={x(i) + (j - 4.5) * 2.5} y={Y(q)} r={1.6} c={ink.neutral} fill={ink.neutral} sw={0.4} />)}<L plain sw={2.8} c={ink.amber} p={[[x(i) - 14, Y(mean(v))], [x(i) + 14, Y(mean(v))]]} /><T x={x(i)} y={123}>{COUNTS[i]}</T></g>)}</g>; }}
  </Canvas>)}
  <Key items={[{ name: 'one drawer', shape: 'circle', c: ink.neutral }, { name: 'mean of ten drawers', line: true, c: ink.amber }, { name: 'raw pixels', line: true, dash: '7 4', c: ink.muted }, { name: 'untrained encoder', line: true, dash: '2 3', c: ink.muted }]} />
  <p className="sslc-caption-note">Share read correctly by a linear probe with 50 labelled pairs of each design. Below each column: strangers in a line-up.</p></Figure>;
}

/* ------------------------------------------------ slow, not impossible */
export function SlowFigure() {
  const ticks = CURVES.steps, X0 = 30;
  return <Figure id="slow"><Canvas max={320} height={164} label={`Share of patterns read correctly over training, from 0.4 to 1. One stranger: ${ticks.map((s, i) => `step ${s} ${fixed(CURVES.one[i], 2)}`).join(', ')}. 254 strangers: ${ticks.map((s, i) => `step ${s} ${fixed(CURVES.many[i], 2)}`).join(', ')}.`}>
    {E => { const top = ticks[ticks.length - 1], X = s => X0 + 4 + s / top * (E - X0 - 14), Y = v => 130 - (v - 0.4) / 0.6 * 100; return <g>
      <T x={2} y={10} a="start" c={ink.text} b>share of patterns read</T>
      {[0.4, 0.6, 0.8, 1].map(v => <g key={v}><L plain c={ink.axis} dash={v > 0.4 ? '1 4' : undefined} p={[[X0, Y(v)], [E - 4, Y(v)]]} /><T x={X0 - 4} y={Y(v) + 3.6} a="end">{v}</T></g>)}
      <L plain c={ink.text} sw={2.2} p={ticks.map((s, i) => [X(s), Y(CURVES.many[i])])} />{ticks.map((s, i) => <Mark key={s} x={X(s)} y={Y(CURVES.many[i])} shape="square" c={ink.text} size={3} />)}
      <L plain c={ink.amber} sw={2.2} dash="6 3" p={ticks.map((s, i) => [X(s), Y(CURVES.one[i])])} />{ticks.map((s, i) => <Mark key={s} x={X(s)} y={Y(CURVES.one[i])} c={ink.amber} size={3.2} />)}
      {[0, 2000, 4000, 6000].map(s => <Tc key={s} x={X(s)} y={144} lo={2} hi={E - 2}>{s.toLocaleString('en-US')}</Tc>)}<T x={(X0 + E) / 2} y={159} c={ink.muted}>steps</T></g>; }}
  </Canvas><Key items={[{ name: '254 strangers', shape: 'square', c: ink.text }, { name: 'one stranger', shape: 'circle', c: ink.amber }]} />
  <p className="sslc-caption-note">Share of patterns read correctly by a linear probe with 50 labelled pairs of each design, mean of ten drawers. The scale starts at 0.4.</p></Figure>;
}

/* ------------------------------------------------ the batch table */
export function BatchFigure() {
  const kinds = SOCKS.batch, n = 3, alike = (i, j) => i % n !== j % n && kinds[i % n].design === kinds[j % n].design;
  return <Figure id="batch"><Canvas max={280} height={E => (E - 36) + 40} label="A batch of three pairs photographed twice gives a table of six rows and six columns. In each row one cell is the partner, one is the photograph itself and is struck out, four are strangers. The first and the third pair have the same design, so two of the four strangers in their rows are look-alikes.">
    {E => { const w = (E - 38) / 6; return <g>
      {Array.from({ length: 6 }, (_, i) => <g key={i}><Photo x={36 + i * w + 1} y={2} size={w - 3} src={(i < n ? kinds[i].a : kinds[i - n].b)} /><Photo x={2} y={w + i * w * 0.98 + 2} size={w * 0.98 - 3} src={(i < n ? kinds[i].a : kinds[i - n].b)} /></g>)}
      {Array.from({ length: 36 }, (_, q) => { const i = Math.floor(q / 6), j = q % 6, x = 36 + j * w, y = w + i * w * 0.98, h = w * 0.98, partner = i !== j && i % n === j % n; return <g key={q}>
        <R x={x} y={y} w={w} h={h} c={ink.axis} fill={partner ? ink.amber : ink.text} o={partner ? 0.35 : alike(i, j) ? 0.16 : 0} r={0} />
        {i === j && <L plain c={ink.muted} sw={2} p={[[x + 7, y + h - 7], [x + w - 7, y + 7]]} />}{partner && <Mark x={x + w / 2} y={y + h / 2} c={ink.amber} size={4.4} />}{alike(i, j) && <Mark x={x + w / 2} y={y + h / 2} shape="cross" c={ink.text} size={4} />}{i !== j && !partner && !alike(i, j) && <Mark x={x + w / 2} y={y + h / 2} hollow c={ink.neutral} size={3} />}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'the partner', shape: 'circle', c: ink.amber }, { name: 'a stranger', shape: 'circle', hollow: true, c: ink.neutral }, { name: 'a look-alike: another pair of the same design', shape: 'cross', c: ink.text }, { name: 'the photograph itself, left out', line: true, c: ink.muted }]} /></Figure>;
}

/* ------------------------------------------------ SimCLR, whole */
export function SimclrFigure() {
  const rows = [['128 pairs', '256 photographs x', '256 × 768'], ['encoder f', 'h, the part we keep', '256 × 64'], ['head g', 'z, only for the loss', '256 × 32'], ['compare all', 'table of similarities', '256 × 256']];
  return <Figure id="simclr"><Canvas max={300} height={262} label="SimCLR with shapes. 128 pairs give 256 photographs, a table of 256 by 768 numbers. The encoder f turns them into h, 256 by 64, which is kept. The head g turns h into z, 256 by 32, which only the loss sees. All z are compared with each other: 256 by 256 similarities, and one loss.">
    {E => <g>{rows.map(([op, name, shape], i) => { const y = 14 + i * 58, keep = i === 1; return <g key={op}>
      <R x={8} y={y} w={62} h={30} c={keep ? ink.amber : ink.line} fill={keep ? ink.amber : ink.text} o={keep ? 0.25 : 0.07} sw={keep ? 2.4 : 1.4} />
      <T x={78} y={y + 12} a="start" c={keep ? ink.amber : ink.text} b>{name}</T><T x={78} y={y + 26} a="start" c={ink.muted}>{shape}</T>
      <L p={[[39, y + 32], [39, y + 56]]} />{<T x={78} y={y + 47} a="start" c={ink.neutral}>{['encoder f', 'head g', 'every row with every row', 'softmax, partner’s share'][i]}</T>}</g>; })}
      <T x={39} y={257} c={ink.text} b>loss</T></g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------ a list with four places */
export function ListFigure() {
  const states = [['before', [['a', 4], ['b', 3], ['c', 2], ['d', 1]], 0], ['after one step', [['e', 0], ['b', 4], ['c', 3], ['d', 2]], 1]];
  return <Figure id="list"><Canvas max={300} height={150} label="A list with four places. Before the step it holds keys a, b, c and d, 4, 3, 2 and 1 steps old. The new key e takes the place of a, the oldest. The others grow one step older.">
    {E => { const w = (E - 4) / 4; return <g>{states.map(([name, keys, now], r) => { const y = 18 + r * 72; return <g key={name}><T x={2} y={y - 6} a="start" c={ink.muted}>{name}</T>
      {keys.map(([k, age], i) => { const fresh = now && i === 0, oldest = age === 4; return <g key={i}><R x={2 + i * w} y={y} w={w - 4} h={36} c={fresh ? ink.amber : ink.line} fill={fresh ? ink.amber : ink.text} o={fresh ? 0.25 : 0.06} dash={oldest ? '4 3' : undefined} sw={fresh ? 2.4 : 1.4} />
        <T x={2 + i * w + (w - 4) / 2} y={y + 15} c={fresh ? ink.amber : ink.text} b>{`key ${k}`}</T><T x={2 + i * w + (w - 4) / 2} y={y + 29} c={ink.neutral}>{age === 0 ? 'new' : `age ${age}`}</T></g>; })}</g>; })}
      <T x={E - 2} y={138} a="end" c={ink.muted}>dashed: leaves next</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ agree and spread */
export function CloudsFigure() {
  const circle = (n, from = 0, to = 2 * Math.PI) => Array.from({ length: n }, (_, i) => from + (i + 0.5) * (to - from) / n);
  const spots = circle(6), panels = [['agree, even', spots, spots.map(a => a + 0.16)], ['even, no agreement', spots, [2, 4, 0, 5, 3, 1].map(i => spots[i] + 0.2)], ['agree, crowded', circle(6, -0.5, 0.5), circle(6, -0.5, 0.5).map(a => a + 0.06)], ['complete collapse', Array(6).fill(0), Array(6).fill(0)]];
  return <Figure id="clouds"><Canvas max={300} height={236} label="Four circles with six pairs of outputs. First: partners close together and pairs spread round the circle. Second: spread out, but partners far apart. Third: partners close, all in one part of the circle. Fourth: all outputs on one point.">
    {E => panels.map(([name, a, b], i) => { const cx = E / 4 + (i % 2) * E / 2, cy = 46 + Math.floor(i / 2) * 118, r = 36, at = t => [cx + r * Math.cos(t), cy + r * Math.sin(t)]; return <g key={name}>
      <C x={cx} y={cy} r={r} c={ink.axis} fill="none" />{a.map((t, k) => <g key={k}>{i < 3 && <L plain c={ink.muted} sw={1.3} p={[at(t), at(b[k])]} />}<C x={at(t)[0]} y={at(t)[1]} r={2.8} c={ink.amber} fill={ink.amber} /><C x={at(b[k])[0]} y={at(b[k])[1]} r={2.8} c={ink.text} fill={ink.ground} /></g>)}
      <T x={cx} y={cy + 54} c={ink.text}>{name.length > 17 ? 'even, partners' : name}</T>{name.length > 17 && <T x={cx} y={cy + 67} c={ink.text}>far apart</T>}</g>; })}
  </Canvas><p className="sslc-caption-note">Outputs of length 1 lie on a circle or sphere. Filled and hollow dots joined by a thread are the two views of one pair.</p></Figure>;
}
