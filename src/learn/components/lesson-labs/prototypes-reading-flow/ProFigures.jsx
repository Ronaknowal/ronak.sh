import { C, Canvas, Figure, Key, L, Mark, Picture, R, T, fixed, ink, num } from './ProShared.jsx';
import { average, costs, linearForm, mean, nearestClass, normal, uniform } from '../../../data/prototypes-model.js';
import results from '../../../data/prototypes-results.js';
import signs from '../../../data/prototypes-signs.js';

/* Drawings of the lesson Prototypical Networks. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;

/* The wool shop. A snippet is [how red, how light], each from 0 to 10. */
export const wool = { nora: [[9, 2], [8, 3], [7, 1]], tom: [[1, 8], [2, 9], [3, 7]], loose: [6, 5], red: [[10, 4], [9, 5], [8, 3]], white: [[1, 10], [0, 10], [2, 10]], uma: [[6.75, 6.4], [3.75, 6.4], [4.5, 5.2]] };

export const Frame = ({ g }) => <g><L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} /><T x={g.x1} y={g.y1 + 13} a="end">redness →</T><T x={g.x0 - 4} y={g.y0 - 6} a="start">↑ lightness</T></g>;
export const planeOf = (E, y0, height) => { const g = { x0: 8, x1: E - 8, y0, y1: y0 + height }; return { g, b: plot({ ...g, xs: [-0.8, 10.8], ys: [-0.8, 11.6] }) }; };
export const Snippets = ({ b, points, c, shape = 'circle' }) => <g>{points.map(([x, y], i) => <Mark key={i} x={b.x(x)} y={b.y(y)} shape={shape} c={c} size={3} hollow />)}</g>;
/** The part of the plane in which two stand-ins are equally far: a line, cut at the frame. */
export function Boundary({ b, g, p, q, c = ink.text, dash = '6 4' }) {
  const w = [q[0] - p[0], q[1] - p[1]], at = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], t = [-w[1], w[0]], ends = [];
  const lo = [-0.8, -0.8], hi = [10.8, 11.6];
  for (const k of [0, 1]) for (const edge of [lo[k], hi[k]]) if (Math.abs(t[k]) > 1e-9) { const s = (edge - at[k]) / t[k], z = [at[0] + s * t[0], at[1] + s * t[1]], o = 1 - k; if (z[o] >= lo[o] - 1e-9 && z[o] <= hi[o] + 1e-9) ends.push(z); }
  if (ends.length < 2) return null;
  ends.sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  return <L plain c={c} sw={2} dash={dash} p={[ends[0], ends[ends.length - 1]].map(([x, y]) => [b.x(x), b.y(y)])} />;
}

export function ShopFigure() {
  const n = average(wool.nora), t = average(wool.tom);
  return <Figure id="shop"><Canvas label="The wool shop as a map: redness to the right, lightness upwards. Nora’s three snippets lie low on the right around (8, 2), Tom’s three high on the left around (2, 8). The loose snippet lies at (6, 5), nearer to Nora’s stand-in." height={196} max={310}>
    {E => { const { g, b } = planeOf(E, 18, 160), at = p => [b.x(p[0]), b.y(p[1])]; return <g><Frame g={g} />
      <L plain c={ink.one} sw={1.6} dash="3 3" p={[at(wool.loose), at(n)]} /><L plain c={ink.two} sw={1.6} dash="3 3" p={[at(wool.loose), at(t)]} />
      <Snippets b={b} points={wool.nora} c={ink.one} /><Snippets b={b} points={wool.tom} c={ink.two} shape="square" />
      <Mark x={b.x(n[0])} y={b.y(n[1])} c={ink.one} size={5} /><Mark x={b.x(t[0])} y={b.y(t[1])} shape="square" c={ink.two} size={4.6} />
      <Mark x={b.x(6)} y={b.y(5)} shape="diamond" c={ink.text} size={4} />
      <T x={b.x(8)} y={b.y(2) + 26} c={ink.one}>Nora</T><T x={b.x(2) + 2} y={b.y(8) + 27} c={ink.two}>Tom</T><T x={b.x(6) + 8} y={b.y(5) - 3} a="start" c={ink.text}>whose?</T></g>; }}
  </Canvas><Key items={[{ name: 'a snippet (hollow)', shape: 'circle', hollow: true, c: ink.simple }, { name: 'the stand-in of a knitter (filled)', shape: 'circle', c: ink.simple }, { name: 'the loose snippet', shape: 'diamond', c: ink.text }]} /></Figure>;
}

/* The identity: cost at any point = cost at the average + K times the squared gap. */
export function ExtraFigure() {
  const xs = [1, 2, 9], base = costs(xs, 4).squared, rows = [4, 5, 2, 7];
  return <Figure id="extra"><Canvas label={`Squared costs of four stand-ins for the numbers 1, 2 and 9. ${rows.map(a => `At ${a}: 38${a === 4 ? '' : ` + ${3 * (a - 4) ** 2}`}`).join('. ')}.`} height={150} max={320}>
    {E => { const k = (E - 78) / 66; return <g><T x={4} y={10} a="start">a</T><T x={52} y={10} a="start">sum of squared distances</T>{rows.map((a, i) => { const y = 20 + i * 32, extra = 3 * (a - 4) ** 2; return <g key={a}><T x={4} y={y + 15} a="start" c={ink.text} b={a === 4}>{a === 4 ? '4 = c' : String(a)}</T>
      <R x={52} y={y + 4} w={base * k} h={15} c="none" sw={0} r={0} fill={ink.one} /><T x={52 + base * k / 2} y={y + 15} c={ink.ground} plain b>38</T>
      {extra > 0 && <g><R x={52 + base * k + 1.5} y={y + 4} w={extra * k} h={15} c={ink.bad} sw={1.8} r={0} fill={ink.ground} /><T x={52 + base * k + 6 + extra * k} y={y + 15} a="start" c={ink.bad}>{`+${extra}`}</T></g>}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'cost at the average', shape: 'square', c: ink.one }, { name: 'extra: 3 × (a − 4)²', shape: 'square', hollow: true, c: ink.bad }]} /></Figure>;
}

export function BoundaryFigure() {
  const n = average(wool.nora), t = average(wool.tom), f = [n, t].map(linearForm);
  return <Figure id="boundary"><Canvas label={`The same map with a dashed line halfway between the stand-ins (8, 2) and (2, 8). Everything below it goes to Nora, everything above it to Tom. Nora’s score is ${f[0].w[0]} times redness plus ${f[0].w[1]} times lightness minus ${-f[0].b}; Tom’s is ${f[1].w[0]} times redness plus ${f[1].w[1]} times lightness minus ${-f[1].b}.`} height={196} max={310}>
    {E => { const { g, b } = planeOf(E, 18, 160), at = p => [b.x(p[0]), b.y(p[1])]; return <g><Frame g={g} /><Boundary b={b} g={g} p={n} q={t} /><L plain c={ink.axis} sw={1.3} p={[at(n), at(t)]} />
      <Snippets b={b} points={wool.nora} c={ink.one} /><Snippets b={b} points={wool.tom} c={ink.two} shape="square" />
      <Mark x={b.x(8)} y={b.y(2)} c={ink.one} size={5} /><Mark x={b.x(2)} y={b.y(8)} shape="square" c={ink.two} size={4.6} /><Mark x={b.x(6)} y={b.y(5)} shape="diamond" c={ink.text} size={4} />
      <T x={b.x(6) + 8} y={b.y(5) + 11} a="start" c={ink.text}>48 : 36</T><T x={b.x(8)} y={b.y(2) + 26} c={ink.one}>Nora</T><T x={b.x(2) + 2} y={b.y(8) + 27} c={ink.two}>Tom</T></g>; }}
  </Canvas><Key items={[{ name: 'boundary: both scores equal', line: true, dash: '6 4', c: ink.text }, { name: 'loose snippet, with its scores Nora : Tom', shape: 'diamond', c: ink.text }]} /></Figure>;
}

/* Tilted clouds: the same points before and after the tilt is undone. */
const tilted = (() => { const z = normal(uniform(5)), rows = []; for (let i = 0; i < 90; i += 1) { const who = i % 2, u = 1.75 * z(), v = 0.42 * z(); rows.push({ who, at: [0.7071 * (u - v) + (who ? 0.9 : -0.9), 0.7071 * (u + v)], flat: [u / 1.75 + (who ? 0.9 : -0.9) * 0.7071 / 1.75, v / 0.42 + (who ? 0.9 : -0.9) * -0.7071 / 0.42] }); } return rows; })();
export const tiltCount = ['at', 'flat'].map(key => { const c = [0, 1].map(w => average(tilted.filter(p => p.who === w).map(p => p[key]))); return tilted.filter(p => nearestClass([[c[0]], [c[1]]], p[key]).answer !== p.who).length; });
export function TiltFigure() {
  const panels = [['at', 'tilted clouds', 4.6], ['flat', 'the tilt undone', 4.2]];
  return <Figure id="tilt"><Canvas label={`Two classes of 45 points each. Above, both clouds are long and lean to the right; the line halfway between the averages cuts through both, and ${tiltCount[0]} of 90 points are on the wrong side. Below, the same points after the tilt is undone: the clouds are round and ${tiltCount[1]} are wrong.`} height={290} max={300}>
    {E => <g>{panels.map(([key, title, reach], i) => { const y0 = 18 + i * 145, half = 60, k = half / reach, X = v => E / 2 + v * k, Y = v => y0 + half - v * k, c = [0, 1].map(w => average(tilted.filter(p => p.who === w).map(p => p[key])));
      const d = [c[1][0] - c[0][0], c[1][1] - c[0][1]], n = Math.hypot(...d), m = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2], t = [-d[1] / n, d[0] / n], long = reach * 0.98;
      return <g key={key}><T x={4} y={y0 - 5} a="start" c={ink.text}>{title}</T><T x={E - 4} y={y0 - 5} a="end" c={ink.bad}>{`${tiltCount[i]} of 90 wrong`}</T><L plain c={ink.text} sw={2} dash="6 4" p={[-1, 1].map(s => [X(m[0] + s * long * t[0]), Y(m[1] + s * long * t[1])])} />
        {tilted.map((p, j) => { const wrong = nearestClass([[c[0]], [c[1]]], p[key]).answer !== p.who; return <g key={j}>{p.who ? <Mark x={X(p[key][0])} y={Y(p[key][1])} shape="square" size={1.5} hollow={wrong} c={wrong ? ink.bad : ink.two} /> : <Mark x={X(p[key][0])} y={Y(p[key][1])} size={1.7} hollow={wrong} c={wrong ? ink.bad : ink.one} />}</g>; })}
        <Mark x={X(c[0][0])} y={Y(c[0][1])} c={ink.one} size={4.6} /><Mark x={X(c[1][0])} y={Y(c[1][1])} shape="square" c={ink.two} size={4.2} /></g>; })}</g>}
  </Canvas><Key items={[{ name: 'class A and its average', shape: 'circle', c: ink.one }, { name: 'class B and its average', shape: 'square', c: ink.two }, { name: 'on the wrong side', shape: 'circle', hollow: true, c: ink.bad }, { name: 'halfway between the averages', line: true, dash: '6 4', c: ink.text }]} /></Figure>;
}

const range = (values, step) => [Math.floor(Math.min(...values) / step + 1e-9) * step, Math.ceil(Math.max(...values) / step - 1e-9) * step];
const steps = ([lo, hi], step) => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
export const spaceNames = { 'raw pixels': 'raw pixels', 'centred pixels': 'centred pixels', 'untrained encoder': 'untrained encoder', 'stroke directions': 'stroke directions', 'tilt undone': 'the same, tilt undone', 'linear map': 'linear map, 40 numbers' };
/** Each description: ten worlds and the mean, for the average and for a classifier fitted on the cards. */
export function SpacesFigure() {
  const keys = Object.keys(spaceNames), of = (k, r) => results.equal[k]['5 cards'][r], xs = range(keys.flatMap(k => [...of(k, 'average'), ...of(k, 'fitted')]), 0.1);
  return <Figure id="spaces"><Canvas label={`20 signs, 5 examples each. ${keys.map(k => `${spaceNames[k]}: average ${percent(mean(of(k, 'average')), 1)}, fitted ${percent(mean(of(k, 'fitted')), 1)}`).join('. ')}.`} height={keys.length * 37 + 34} max={330}>
    {E => { const y1 = keys.length * 37 + 4, b = plot({ x0: 12, x1: E - 14, y0: 0, y1: 1, xs, ys: [0, 1] }); return <g>
      {steps(xs, 0.1).map(v => <g key={v}>{keys.map((_, i) => <L key={i} plain c={ink.faint} p={[[b.x(v), 17 + i * 37], [b.x(v), 36 + i * 37]]} />)}<T x={b.x(v)} y={y1 + 13}>{percent(v)}</T></g>)}<T x={E / 2} y={y1 + 26}>20 signs at a time, 5 examples each</T>
      {keys.map((k, i) => { const y = 22 + i * 37; return <g key={k}><T x={12} y={y - 9} a="start" c={ink.text}>{spaceNames[k]}</T>{[['average', 'circle', ink.one, 0], ['fitted', 'square', ink.two, 10]].map(([r, shape, c, dy]) => <g key={r}>{of(k, r).map((v, j) => <C key={j} x={b.x(v)} y={y + dy} r={1.4} c={c} fill={ink.ground} sw={1.2} />)}<Mark x={b.x(mean(of(k, r)))} y={y + dy} shape={shape} c={c} size={3.5} /></g>)}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'nearest average, mean of ten worlds', shape: 'circle', c: ink.one }, { name: 'classifier fitted on the examples, mean', shape: 'square', c: ink.two }, { name: 'one world', shape: 'circle', hollow: true, c: ink.simple }]} /></Figure>;
}

/* One class, two forms: eight cards. */
export function LettersFigure() {
  return <Figure id="letters"><Canvas label="Two made-up letters. Each letter has two forms, two quite different signs under one name, like A and a. Four drawings of each form are shown." height={176} max={280}>
    {E => { const size = Math.min(27, (E - 24) / 8); return <g>{signs.letters.map((forms, i) => <g key={i}><T x={4} y={12 + i * 88} a="start" c={i ? ink.two : ink.one}>{`letter ${i + 1}`}</T>{forms.map((list, f) => <g key={f}><T x={8 + f * (4 * size + 12)} y={28 + i * 88} a="start">{f ? 'second form' : 'first form'}</T>{list.map((at, j) => <Picture key={at} at={at} x={8 + f * (4 * size + 12) + j * size} y={34 + i * 88} size={size - 1} />)}</g>)}</g>)}</g>; }}
  </Canvas></Figure>;
}

export const ruleLooks = {
  average: { name: 'one average', shape: 'circle', c: ink.one }, 'nearest card': { name: 'nearest example', shape: 'triangle', c: ink.simple },
  'two averages': { name: 'always two averages', shape: 'square', c: ink.two, hollow: true }, 'split while it pays': { name: 'split while it pays', shape: 'square', c: ink.two },
  'soft vote': { name: 'soft vote of all examples', shape: 'diamond', c: ink.bad }, 'forms known': { name: 'told the forms', shape: 'cross', c: ink.text },
};
export function Axes({ b, xs, ys, x0, x1, y0, y1, xName, yName, xText = num, yText = percent }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />{xs.map(v => <T key={`x${v}`} x={b.x(v)} y={y1 + 13}>{xText(v)}</T>)}{ys.map(v => <T key={`y${v}`} x={x0 - 4} y={b.y(v) + 3.5} a="end">{yText(v)}</T>)}<T x={(x0 + x1) / 2} y={y1 + 28}>{xName}</T><T x={2} y={10} a="start">{yName}</T></g>;
}
export function FormsFigure() {
  const show = ['average', 'nearest card', 'split while it pays', 'soft vote', 'forms known'], J = [1, 2, 4], at = (r, j) => mean(results.forms['linear map'][`${j} forms`][r]), all = show.flatMap(r => J.map(j => at(r, j))), ys = range(all, 0.1);
  return <Figure id="forms"><Canvas label={`Linear map, 10 classes, 8 examples each. ${show.map(r => `${ruleLooks[r].name}: ${J.map(j => `${percent(at(r, j), 1)} with ${j}`).join(', ')}`).join('. ')}.`} height={204} max={320}>
    {E => { const g = { x0: 34, x1: E - 12, y0: 20, y1: 168 }, b = plot({ ...g, xs: [0.7, 3.3], ys }); return <g><Axes b={b} xs={[1, 2, 3]} xText={v => J[v - 1]} ys={steps(ys, 0.1).filter((_, i) => i % 2 === 0)} {...g} xName="forms in each class" yName="right answers" />
      {show.map((r, k) => <g key={r}><L plain c={ruleLooks[r].c} sw={1.6} dash={r === 'forms known' ? '2 4' : undefined} p={J.map((j, i) => [b.x(i + 1) + 5 * (k - 2), b.y(at(r, j))])} />{J.map((j, i) => <Mark key={j} x={b.x(i + 1) + 5 * (k - 2)} y={b.y(at(r, j))} size={3.4} {...ruleLooks[r]} />)}</g>)}</g>; }}
  </Canvas><Key items={show.map(r => ruleLooks[r])} /></Figure>;
}

export const repairLooks = { average: { name: 'average as it is', shape: 'circle', c: ink.one }, 'bias corrected': { name: 'bias corrected', shape: 'square', c: ink.two, dash: '7 4' }, pulled: { name: 'average pulled to the past centre', shape: 'diamond', c: ink.bad, dash: '2 4' } };
export function UnevenFigure() {
  const show = Object.keys(repairLooks), K = Array.from({ length: 10 }, (_, i) => i + 1), at = (r, k) => mean(results.uneven['linear map'].by[r].map(w => w[k - 1])), ys = range(show.flatMap(r => K.map(k => at(r, k))), 0.1);
  return <Figure id="uneven"><Canvas label={`Share of a sign’s questions answered rightly, by its number of examples; linear map, 5 signs. ${show.map(r => `${repairLooks[r].name}: ${percent(at(r, 1), 1)} with one example, ${percent(at(r, 10), 1)} with ten`).join('. ')}.`} height={204} max={330}>
    {E => { const g = { x0: 38, x1: E - 12, y0: 20, y1: 168 }, b = plot({ ...g, xs: [0.6, 10.2], ys }); return <g><Axes b={b} xs={[1, 2, 4, 6, 8, 10]} ys={steps(ys, 0.1)} {...g} xName="examples of the right sign" yName="found" />
      {show.map(r => <g key={r}><L plain c={repairLooks[r].c} sw={1.8} dash={repairLooks[r].dash} p={K.map(k => [b.x(k), b.y(at(r, k))])} />{K.filter(k => k < 3 || k % 2 === 0).map(k => <Mark key={k} x={b.x(k)} y={b.y(at(r, k))} size={3} shape={repairLooks[r].shape} c={repairLooks[r].c} />)}</g>)}</g>; }}
  </Canvas><Key items={show.map(r => ({ name: repairLooks[r].name, shape: repairLooks[r].shape, c: repairLooks[r].c }))} /></Figure>;
}

/* A sign in words, the drawing made from the words, and three real drawings. */
export function WordsFigure() {
  return <Figure id="words"><Canvas label={signs.told.map(t => `A sign told as: ${t.words}. Beside it the drawing made from these words and three drawings by writers.`).join(' ')} height={signs.told.length * 60 + 18} max={280}>
    {E => { const size = Math.min(46, (E - 30) / 4); return <g><T x={4} y={10} a="start" c={ink.one}>from words</T><T x={size + 24} y={10} a="start">by three writers</T>{signs.told.map((t, i) => <g key={i}><Picture at={t.sketch} x={4} y={18 + i * 60} size={size} /><R x={2.8} y={16.8 + i * 60} w={size + 2.4} h={size + 2.4} c={ink.one} sw={2} r={0} />{t.drawings.map((at, j) => <Picture key={at} at={at} x={size + 24 + j * (size + 1)} y={18 + i * 60} size={size} />)}</g>)}</g>; }}
  </Canvas><ol className="pro-told">{signs.told.map(t => <li key={t.words}>{t.words}.</li>)}</ol></Figure>;
}
