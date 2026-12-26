import { C, Canvas, Figure, Key, L, Photo, R, T, fixed, ink } from './JepaShared.jsx';
import { HIDDEN, energy, holes, pictureAddress, quilt } from '../../../data/jepa-model.js';
import results from '../../../data/jepa-results.js';

/* Drawings of the lesson on joint embedding predictive architectures. Every one fits the narrowest column (236 units). */

export const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
const Note = ({ children }) => <p className="jepa-caption-note">{children}</p>;
const Frame = ({ b, xs, ys, fmtX = String, fmtY = String, x0, x1, y0, y1 }) => <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
  {xs.map(v => <g key={v}><L plain c={ink.axis} p={[[b.x(v), y1], [b.x(v), y1 + 3]]} /><T x={b.x(v)} y={y1 + 14}>{fmtX(v)}</T></g>)}
  {ys.map(v => <g key={v}><L plain c={ink.axis} p={[[x0 - 3, b.y(v)], [x0, b.y(v)]]} /><T x={x0 - 5} y={b.y(v) + 4} a="end">{fmtY(v)}</T></g>)}</g>;
const thousand = v => (v ? `${v / 1000}k` : '0');
/** Four threads as light and dark strips; grey for 0. */
const Threads = ({ v, x, y, w = 13, h = 34, c = ink.axis }) => <g>{v.map((t, i) => <R key={i} x={x + i * w} y={y} w={w} h={h} r={0} sw={0} c="none" fill={t > 0.5 ? '#e9e4d8' : t < -0.5 ? '#3d3932' : '#928c80'} o={1} />)}<R x={x} y={y} w={4 * w} h={h} r={0} c={c} /></g>;

/* ------------------------------------------------ the cat on the quilt */
const CLEAN = pictureAddress(quilt({ kind: 1, seed: 4, grain: 0 }), 32);
export function CatFigure() {
  return <Figure id="cat"><Canvas max={330} height={232} label="A quilt of sixteen square pieces, all cut from one narrow striped cloth. The stripes slant the same way everywhere but do not line up from piece to piece. A sleeping cat covers four pieces in the middle. Below: Ana's drawing is an even grey square. Ben's answer is the words narrow stripes, slanting.">
    {E => { const s = 144, x = (E - s) / 2, m = x + s / 2, y = 2 + s / 2; return <g><Photo x={x} y={2} size={s} src={CLEAN} />
      <C x={m} y={y + 2} r={33} c={ink.text} fill="#1d1a16" sw={2} />
      <L plain close c={ink.text} fill="#1d1a16" sw={2} p={[[m - 27, y - 14], [m - 26, y - 34], [m - 13, y - 24], [m - 5, y - 24], [m + 6, y - 35], [m + 8, y - 14]]} />
      <C x={m - 10} y={y - 11} r={18} c={ink.text} fill="#1d1a16" sw={2} />
      <L plain c={ink.text} p={[[m - 20, y - 12], [m - 17, y - 10], [m - 14, y - 12]]} /><L plain c={ink.text} p={[[m - 6, y - 12], [m - 3, y - 10], [m, y - 12]]} />
      <L plain c={ink.text} sw={2} p={[[m + 31, y + 14], [m + 20, y + 24], [m + 2, y + 27], [m - 14, y + 23]]} />
      <T x={3} y={166} a="start" c={ink.text} b>Ana draws:</T><R x={3} y={173} w={44} h={44} r={0} c={ink.line} fill="#928c80" o={1} /><T x={54} y={192} a="start">even</T><T x={54} y={206} a="start">grey</T>
      <T x={E / 2 + 4} y={166} a="start" c={ink.text} b>Ben says:</T><T x={E / 2 + 4} y={186} a="start">“narrow</T><T x={E / 2 + 4} y={200} a="start">stripes,</T><T x={E / 2 + 4} y={214} a="start">slanting”</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ four threads */
export function ThreadsFigure() {
  const rows = [['narrow cloth', [1, -1, 1, -1], [-1, 1, -1, 1], 3], ['wide cloth', [1, 1, -1, -1], [-1, -1, 1, 1], 1]];
  return <Figure id="threads"><Canvas max={340} height={150} label="Four hidden threads. Narrow cloth: light dark light dark, or dark light dark light. Their average is grey. Both have three colour changes. Wide cloth: two light and two dark, or two dark and two light. The average is grey again. Both have one colour change.">
    {E => { const at = [3, 3 + E * 0.255, 3 + E * 0.51, E * 0.775]; return <g>{['way 1', 'way 2', 'average', 'changes'].map((t, i) => <T key={t} x={at[i] + 24} y={11} c={ink.muted}>{t}</T>)}
      {rows.map(([name, a, b, n], r) => { const y = 32 + r * 64; return <g key={name}><T x={3} y={y - 5} a="start" c={ink.text}>{name}</T>
        <Threads v={a} x={at[0]} y={y} w={12} /><Threads v={b} x={at[1]} y={y} w={12} /><Threads v={[0, 0, 0, 0]} x={at[2]} y={y} w={12} c={ink.warn} /><T x={at[3] + 24} y={y + 14} c={ink.text} b>{`${n} and ${n}`}</T><T x={at[3] + 24} y={y + 29}>the same</T></g>; })}</g>; }}
  </Canvas><Note>Light is +1, dark is −1, grey is 0. The average, framed in red, is a cloth that nobody ever wove.</Note></Figure>;
}

/* ------------------------------------------------ scores over the steps, one panel for each target */
const ARM = { waves: ['strengths without their place', ink.text], 'waves-placed': ['the same with their place', ink.warn], brightness: ['brightness', ink.raw], 'slow-copy': ['slow copy’s features', ink.copy], 'never-updated': ['features of a copy that never moves', ink.still] };
function Lines({ b, steps, runs, c, sw = 1.1 }) {
  return runs.map((v, i) => <L key={i} plain c={c} sw={sw} p={v.map((q, j) => [b.x(steps[j]), b.y(q)])} />);
}
export function WavesFigure() {
  const { steps } = results.waves;
  return <Figure id="waves"><Canvas max={340} height={194} label={['waves', 'waves-placed'].map(a => `${ARM[a][0]}: ${steps.map((s, i) => `${fixed(mean(results.waves[a].two.map(v => v[i])), 2)} after ${s} steps`).join(', ')}`).join('. ')}>
    {E => ['waves', 'waves-placed'].map((a, k) => { const w = E / 2, f = { x0: k * w + 24, x1: (k + 1) * w - 12, y0: 36, y1: 158 }, b = plot({ ...f, xs: [0, 500], ys: [0, 1] }); return <g key={a}>
      <T x={k * w + 3} y={11} a="start" c={ARM[a][1]} b>{k ? 'with place' : 'without place'}</T><T x={k * w + 3} y={25} a="start" c={ink.muted}>cloth named</T>
      <Frame b={b} {...f} xs={[0, 250, 500]} ys={[0, 0.5, 1]} /><Lines b={b} steps={steps} runs={results.waves[a].two} c={ARM[a][1]} /><T x={(f.x0 + f.x1) / 2} y={190}>steps</T></g>; })}
  </Canvas><Note>One line for each of ten networks. Left and right use the same quilts, holes, first weights and steps. Share of new quilts whose cloth is named rightly, with 2 labels of each cloth; a blind guess gets 0.125.</Note></Figure>;
}

export function HoldsFigure() {
  const { steps, arms } = results.quilts, list = [['slow-copy', 'blocks'], ['never-updated', 'blocks'], ['brightness', 'blocks']];
  const last = steps.length - 1, get = (a, k) => arms[a.join('|')][k];
  return <Figure id="holds"><Canvas max={360} height={3 * 142 + 14} label={list.map(a => `${ARM[a[0]][0]}: at the last step the target holds ${fixed(mean(get(a, 'holds').map(v => v[last])), 2)} cloth, and the network names ${fixed(mean(get(a, 'two').map(v => v[last])), 2)} of the quilts`).join('. ')}>
    {E => list.map((a, r) => <g key={a[0]}><T x={3} y={r * 142 + 11} a="start" c={ARM[a[0]][1]} b>{ARM[a[0]][0]}</T>
      {[['holds', 'cloth in target'], ['two', 'cloth named']].map(([k, title], q) => { const w = E / 2, f = { x0: q * w + 24, x1: (q + 1) * w - 10, y0: r * 142 + 35, y1: r * 142 + 118 }, b = plot({ ...f, xs: [0, 2500], ys: [0, 1] }); return <g key={k}>
        <T x={q * w + 3} y={r * 142 + 24} a="start" c={ink.muted}>{title}</T><Frame b={b} {...f} xs={[0, 1000, 2000]} ys={[0, 0.5, 1]} fmtX={thousand} /><Lines b={b} steps={steps} runs={get(a, k).map(v => v.map(z => Math.max(0, z)))} c={ARM[a[0]][1]} /></g>; })}</g>)}
  </Canvas><Note>Ten networks each, whole blocks hidden. Left: the share of the target’s variation that follows the cloth. Right: what the encoder is worth, with 2 labels of each cloth. Below: training steps.</Note></Figure>;
}

/* ------------------------------------------------ the network */
export function NetworkFigure() {
  const h = holes({ count: 4, size: 0.175, how: 'blocks', seed: 5 }), whole = pictureAddress(quilt({ kind: 1, seed: 4, grain: 0.04 }), 32);
  return <Figure id="network"><Canvas max={330} height={306} label="Two paths. Left: the visible patches of a quilt enter the encoder; the predictor gets their features and a mask token with a place for every hole, and gives a forecast. Right: the whole quilt enters the target network; its features are evened out and only then the hidden ones are picked. Forecast and target are compared. Only the left path is corrected. The target network follows the encoder slowly.">
    {E => { const w = E / 2, s = 72, u = s / 8, l = w / 2, r = w + w / 2, box = (x, y, a, b, c) => <g><R x={x - 46} y={y} w={92} h={b ? 34 : 21} c={c} fill={ink.fill} /><T x={x} y={y + 14} c={ink.text}>{a}</T>{b && <T x={x} y={y + 28}>{b}</T>}</g>; return <g>
      <T x={l} y={11} c={ink.text}>what is visible</T><T x={r} y={11} c={ink.text}>the whole quilt</T>
      <Photo x={l - s / 2} y={17} size={s} src={whole} />{Array.from({ length: 64 }, (_, p) => !h.shown.includes(p) && <R key={p} x={l - s / 2 + (p % 8) * u} y={17 + Math.floor(p / 8) * u} w={u} h={u} r={0} sw={0} c="none" fill={ink.ground} o={0.94} />)}
      <Photo x={r - s / 2} y={17} size={s} src={whole} />
      <L c={ink.neutral} p={[[l, 91], [l, 106]]} /><L c={ink.copy} p={[[r, 91], [r, 106]]} />
      {box(l, 107, 'encoder', null, ink.neutral)}{box(r, 107, 'target network', null, ink.copy)}
      <L c={ink.muted} dash="3 3" p={[[l + 47, 117], [r - 47, 117]]} /><T x={w} y={142} c={ink.muted}>follows slowly</T>
      <L c={ink.neutral} p={[[l, 129], [l, 156]]} /><L c={ink.copy} p={[[r, 129], [r, 156]]} />
      {box(l, 157, 'predictor', 'told where', ink.neutral)}{box(r, 157, 'even out,', 'pick the holes', ink.copy)}
      <L c={ink.neutral} p={[[l, 192], [l, 210]]} /><L c={ink.copy} p={[[r, 192], [r, 210]]} />
      <T x={l} y={222} c={ink.text} b>forecast</T><T x={r} y={222} c={ink.copy} b>target</T>
      <L c={ink.text} p={[[l, 228], [w - 20, 248]]} /><L c={ink.copy} p={[[r, 228], [w + 20, 248]]} /><T x={w} y={261} c={ink.text}>squared miss in the holes</T>
      <L c={ink.neutral} p={[[4, 256], [4, 118], [l - 48, 118]]} /><T x={10} y={280} a="start">corrected</T><L c={ink.neutral} plain p={[[4, 256], [4, 276]]} />
      <L plain dash="3 3" c={ink.warn} p={[[E - 6, 268], [E - 6, 118], [r + 47, 118]]} /><L plain c={ink.warn} sw={2} p={[[E - 11, 194], [E - 1, 206]]} /><L plain c={ink.warn} sw={2} p={[[E - 11, 206], [E - 1, 194]]} /><T x={E - 3} y={280} a="end" c={ink.warn}>not corrected</T></g>; }}
  </Canvas><Note>Left, 20 of 64 patches enter. Right, all of them do, and the holes are picked from the features afterwards.</Note></Figure>;
}

/* ------------------------------------------------ the energy table */
export function EnergyFigure() {
  const rows = [['drawing', 'drawing'], ['count of changes', 'count'], ['one word for all', 'word']];
  return <Figure id="energy"><Canvas max={340} height={318} label={rows.map(([n, k]) => `${n}: ${HIDDEN.map(([h, v]) => `${h} ${energy('narrow', v, k)}`).join(', ')}`).join('. ')}>
    {E => { const w = (E - 6) / 5; return <g><T x={3} y={11} a="start" c={ink.text}>narrow cloth is seen; hidden is:</T>
      {HIDDEN.map(([n, v], i) => <g key={n}><Threads v={v} x={3 + i * w + (w - 32) / 2} y={18} w={8} h={20} /><T x={3 + (i + 0.5) * w} y={51} c={i < 2 ? ink.text : ink.muted}>{i < 2 ? 'fits' : i < 4 ? 'wrong' : 'unreal'}</T></g>)}
      {rows.map(([name, k], r) => { const y = 112 + r * 92; return <g key={k}><T x={3} y={y - 45} a="start" c={ink.text} b>{name}</T><L plain c={ink.axis} p={[[3, y], [E - 3, y]]} />
        {HIDDEN.map(([n, v], i) => { const e = energy('narrow', v, k), x = 3 + (i + 0.5) * w; return <g key={n}><R x={x - 12} y={y - 4.2 * e} w={24} h={4.2 * e} r={0} c={i < 2 ? ink.text : ink.line} fill={i < 2 ? ink.text : ink.line} o={0.6} />{e === 0 && <L plain sw={3} c={i < 2 ? ink.text : ink.line} p={[[x - 12, y - 1], [x + 12, y - 1]]} />}<T x={x} y={y + 13} c={ink.text}>{String(e)}</T></g>; })}</g>; })}</g>; }}
  </Canvas><Note>Height is cost. Training only ever looks at the two columns marked “fits”.</Note></Figure>;
}

/* ------------------------------------------------ where the holes go */
export function MasksFigure() {
  const block = (r0, r1, c0, c1) => Array.from({ length: 196 }, (_, p) => Math.floor(p / 14) >= r0 && Math.floor(p / 14) < r1 && p % 14 >= c0 && p % 14 < c1);
  const or = (...m) => m[0].map((_, i) => m.some(v => v[i])), four = [block(0, 5, 1, 7), block(2, 8, 7, 13), block(6, 12, 2, 7), block(8, 13, 6, 13)], target = or(...four);
  const luck = (() => { let s = 9; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(), scattered = Array.from({ length: 196 }, () => luck() < 0.6), kept = block(0, 13, 0, 13);
  const kinds = [['four blocks', target, target.map((t, i) => !t && kept[i]), '54.2'], ['one block', block(1, 12, 1, 12), null, '20.2'], ['three quarters', block(0, 14, 0, 14).map((_, i) => !(i % 14 < 7 && i < 98)), null, '15.5'], ['scattered', scattered, null, '17.6']];
  return <Figure id="masks"><Key items={[{ name: 'shown', shape: 'square', c: ink.text }, { name: 'to be predicted', shape: 'slash', c: ink.copy }]} /><Canvas max={330} height={294} label={`Four ways to hide patches of a 14 by 14 grid, with the scores of I-JEPA's table 6: ${kinds.map(k => `${k[0]} ${k[3]} percent`).join(', ')}.`}>
    {E => kinds.map(([name, t, shown, score], k) => { const s = Math.min(112, E / 2 - 8), x = (k % 2) * E / 2 + (E / 2 - s) / 2, y = Math.floor(k / 2) * 148 + 2, u = s / 14; return <g key={name}><R x={x} y={y} w={s} h={s} r={0} c={ink.axis} />
      {t.map((q, p) => { const a = x + (p % 14) * u, b = y + Math.floor(p / 14) * u; return q ? <L key={p} plain sw={1} c={ink.copy} p={[[a + 1.6, b + u - 1.6], [a + u - 1.6, b + 1.6]]} /> : (!shown || shown[p]) && <R key={p} x={a + 0.7} y={b + 0.7} w={u - 1.4} h={u - 1.4} r={0} sw={0} c="none" fill={ink.text} o={0.75} />; })}
      <T x={x + s / 2} y={y + s + 13} c={ink.text}>{name}</T><T x={x + s / 2} y={y + s + 27}>{`${score}%`}</T></g>; })}
  </Canvas><Note>Drawn by us after the descriptions in the paper; the exact places change with every picture. The percentages are I-JEPA’s own (table 6), under the conditions given in the text.</Note></Figure>;
}

/* ------------------------------------------------ every network at the last step */
export function SeedsFigure({ world = 'quilts' }) {
  const { steps, arms } = results[world], last = steps.length - 1, rule = results.rivals[world], short = { 'never-updated': 'never moves', 'slow-copy': 'slow copy', brightness: 'brightness' };
  const rows = [...Object.keys(arms).map(k => { const [t, how] = k.split('|'); return [world === 'quilts' ? `${short[t]}, ${how}` : short[t], arms[k].two.map(v => v[last]), ARM[t][1]]; }), ['rule, no training', rule.whole.map(v => v[0]), ink.text], ...(world === 'cloth' ? [['improved rule, no training', rule.blurred.map(v => v[0]), ink.text]] : []), ['untrained encoder', rule.untrained.map(v => v[0]), ink.muted]];
  return <Figure id={`seeds-${world}`}><Canvas max={340} height={22 + rows.length * 28 + 16} label={`Cloth named rightly after 2,500 steps, 2 labels each. ${rows.map(([n, v]) => `${n}: ${v.map(q => fixed(q, 2)).join(', ')}`).join('. ')}.`}>
    {E => { const x = v => 8 + v * (E - 24), y1 = 14 + rows.length * 28; return <g><T x={3} y={10} a="start">cloth named, 2 labels each</T>
      {[0, 0.5, 1].map(v => <T key={v} x={x(v)} y={y1 + 13}>{String(v)}</T>)}
      {rows.map(([n, v, c], i) => { const y = 24 + i * 28; return <g key={n}><T x={12} y={y + 2} a="start" c={c}>{n}</T><T x={E - 3} y={y + 2} a="end" c={ink.text}>{fixed(mean(v), 2)}</T><L plain c="#3a3631" p={[[x(0), y + 11], [x(1), y + 11]]} />
        {v.map((q, j) => <C key={j} x={x(q)} y={y + 11} r={2.6} c={c} fill="none" sw={1.4} />)}</g>; })}</g>; }}
  </Canvas><Note>{world === 'quilts' ? 'Quilts' : 'Uncut cloth, whole blocks hidden'}. One ring for each of ten sets of pictures, the average at the right. Trained networks after 2,500 steps.</Note></Figure>;
}
