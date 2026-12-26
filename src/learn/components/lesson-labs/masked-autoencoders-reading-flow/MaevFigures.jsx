import { C, Canvas, Figure, Key, L, Mark, Photo, R, T, fixed, ink, num } from './MaevShared.jsx';
import * as photos from '../../../data/masked-autoencoders-photos.js';
import { SIZES, pictureAddress, points, unpack } from '../../../data/masked-autoencoders-model.js';
import results from '../../../data/masked-autoencoders-results.js';

/* Drawings of the lesson on masked autoencoders. Every one fits the narrowest column (236 units). */

const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
const percent = v => `${Math.round(100 * v).toString().replace('-', '−')}%`;
const Note = ({ children }) => <p className="maev-caption-note">{children}</p>;
const picture = (text, side) => pictureAddress(unpack(text), side);
const Frame = ({ b, xs, ys, fmtX = String, fmtY = String, x0, x1, y0, y1 }) => <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
  {xs.map(v => <g key={v}><L plain c={ink.axis} p={[[b.x(v), y1], [b.x(v), y1 + 3]]} /><T x={b.x(v)} y={y1 + 14}>{fmtX(v)}</T></g>)}
  {ys.map(v => <g key={v}><L plain c={ink.axis} p={[[x0 - 3, b.y(v)], [x0, b.y(v)]]} /><T x={x0 - 5} y={b.y(v) + 4} a="end">{fmtY(v)}</T></g>)}</g>;

/* ------------------------------------------------ the two trainees, from saved networks */
export function TraineesFigure() {
  const m = results.mats, rows = [['marked on brightness', m.rawTruth, m.rawAnswer, ink.raw], ['marked on evened-out patches', m.evenedTruth, m.evenedAnswer, ink.evened]];
  return <Figure id="trainees"><Canvas max={330} height={218} label="Two rows of three pictures. In both rows a mat with half of its patches covered. Above, brightness is asked: the true mat and the filled-in one. Below, evened-out patches are asked: the true picture and the filled-in one.">
    {E => { const w = (E - 16) / 3, s = Math.min(w, 78), x = i => (i + 0.5) * E / 3 - s / 2; return <g>{rows.map(([name, truth, answer, c], r) => { const y = 14 + r * 110; return <g key={name}>
      <T x={3} y={y - 3} a="start" c={c} b>{name}</T>
      {[[m.covered, 'covered'], [truth, 'the truth'], [answer, 'filled in']].map(([src, label], i) => <g key={label}><Photo x={x(i)} y={y + 2} size={s} src={picture(src, 32)} c={i === 2 ? c : ink.axis} /><T x={x(i) + s / 2} y={y + s + 13}>{label}</T></g>)}</g>; })}</g>; }}
  </Canvas><Note>{results.mats.note}</Note></Figure>;
}

/* ------------------------------------------------ a hole in a sentence, a hole in a picture */
export function HoleFigure() {
  const x = unpack(photos.coffee), covered = pictureAddress(x.map((v, p) => (Math.floor(p / 112 / 8) === 6 && Math.floor((p % 112) / 8) === 8 ? 12 : v)), 112);
  return <Figure id="hole"><Canvas max={320} height={176} label="Above, a sentence with one hidden word: the kettle is on the blank. A list of possible words stands beside it. Below, a photograph with one hidden patch, which is 768 numbers. There is no list.">
    {E => <g><T x={3} y={14} a="start" c={ink.text}>the kettle is on the</T><R x={130} y={3} w={46} h={15} c={ink.text} fill={ink.ground} dash="3 2" /><T x={153} y={14} c={ink.text}>?</T>
      <T x={3} y={34} a="start" c={ink.muted}>a list to choose from:</T><T x={3} y={48} a="start">stove, table, shelf, …</T>
      <L plain c={ink.axis} p={[[3, 58], [E - 3, 58]]} />
      <Photo x={3} y={68} size={104} src={covered} /><L c={ink.text} p={[[118, 122], [3 + 8.9 * 104 / 14 + 2, 68 + 6.5 * 104 / 14]]} head={4.5} />
      <T x={122} y={92} a="start" c={ink.text}>one patch:</T><T x={122} y={107} a="start">16 × 16 pixels</T><T x={122} y={122} a="start">× 3 colours</T><T x={122} y={137} a="start" c={ink.text} b>= 768 numbers</T><T x={122} y={155} a="start" c={ink.muted}>and no list</T></g>}
  </Canvas><Note>Photograph: Rachel Michetti, CC0. The photograph has 14 by 14 patches, as in the papers; one is hidden.</Note></Figure>;
}

/* ------------------------------------------------ blending on nine photographs and two more textures */
const TEXTURES = ['brick', 'grass', 'gravel'], SHARES = [0.1, 0.25, 0.5, 0.75, 0.9];
export function BlendFigure() {
  const names = Object.keys(results.blending.random), low = Math.min(...names.flatMap(n => results.blending.random[n].map(v => v[0])));
  return <Figure id="blending"><Key items={[{ name: 'photographs of things', shape: 'circle', line: true, c: ink.text }, { name: 'photographs of a texture', line: true, dash: '5 4', c: ink.warn }]} />
    <Canvas max={340} height={196} label={names.map(n => `${n}: ${results.blending.random[n].map((v, i) => `${percent(v[0])} at ${percent(SHARES[i])} hidden`).join(', ')}`).join('. ')}>
      {E => { const f = { x0: 34, x1: E - 8, y0: 22, y1: 164 }, b = plot({ ...f, xs: [0, 1], ys: [Math.min(-0.6, low - 0.05), 1] }); return <g>
        <T x={3} y={11} a="start">part of the miss that blending fills</T><Frame b={b} {...f} xs={[0.1, 0.25, 0.5, 0.75, 0.9]} ys={[-0.5, 0, 0.5, 1]} fmtX={v => `${Math.round(100 * v)}`} fmtY={v => (v < 0 ? num(v, 1) : String(v))} />
        <L plain c={ink.muted} dash="2 3" p={[[f.x0, b.y(0)], [f.x1, b.y(0)]]} /><T x={f.x1} y={f.y1 - 5} a="end" c={ink.muted}>below 0: worse than grey</T>
        {names.map(n => { const t = TEXTURES.includes(n), c = t ? ink.warn : ink.text, p = results.blending.random[n].map((v, i) => [b.x(SHARES[i]), b.y(v[0])]); return <g key={n}><L plain sw={1.6} c={c} dash={t ? '5 4' : undefined} p={p} />{p.map(([x, y], i) => <C key={i} x={x} y={y} r={1.6} c={c} fill={c} sw={0} />)}</g>; })}
        <T x={(f.x0 + f.x1) / 2} y={192}>hidden, % of all patches</T></g>; }}
    </Canvas></Figure>;
}

/* ------------------------------------------------ pairs */
export function PairsFigure() {
  return <Figure id="pairs"><Canvas max={300} height={136} label="A square of 196 by 196 pairs of patches, 38,416 in all. The 49 visible patches need only a corner of 49 by 49, that is 2,401 pairs: one sixteenth.">
    {E => { const s = 112, q = s / 4; return <g><R x={4} y={4} w={s} h={s} c={ink.line} fill={ink.fill} r={0} /><R x={4} y={4} w={q} h={q} c={ink.text} fill={ink.neutral} o={0.75} r={0} />
      <T x={4 + s / 2} y={130}>196 patches</T><T x={126} y={18} a="start" c={ink.text} b>49 × 49 = 2,401</T><T x={126} y={32} a="start">visible pairs</T><T x={126} y={72} a="start" c={ink.text}>196 × 196</T><T x={126} y={86} a="start">= 38,416 pairs</T><T x={126} y={100} a="start">if holes stay in</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ a mat taken apart */
export function PartsFigure() {
  const m = results.mats, v = [points({ lamp: 0.3, weave: 0.1, grain: 0.1 }, false), points({ lamp: 0.3, weave: 0.1, grain: 0.1 }, true)], colour = { lamp: ink.text, weave: ink.evened, grain: '#6e675c' };
  return <Figure id="parts"><Canvas max={340} height={202} label={`A mat is the sum of lamp, weave and grain. Average squared size: lamp ${fixed(v[0].part.lamp, 4)}, weave ${fixed(v[0].part.weave, 4)}, grain ${fixed(v[0].part.grain, 4)}. After taking away each patch's mean: lamp ${fixed(v[1].part.lamp, 4)}, weave ${fixed(v[1].part.weave, 4)}, grain ${fixed(v[1].part.grain, 4)}.`}>
    {E => { const s = Math.min(58, (E - 36) / 4), gap = (E - 4 * s) / 3; return <g>
      {[['mat', m.rawWhole], ['lamp', m.lamp], ['weave', m.weave], ['grain', m.grain]].map(([name, src], i) => <g key={name}><Photo x={i * (s + gap)} y={2} size={s} src={picture(src, 32)} /><T x={i * (s + gap) + s / 2} y={s + 15} c={ink.text}>{name}</T>{i > 0 && <T x={i * (s + gap) - gap / 2} y={s / 2 + 6} c={ink.text} b>{i === 1 ? '=' : '+'}</T>}</g>)}
      {[['asked for brightness', v[0]], ['each patch’s mean taken away', v[1]]].map(([name, q], r) => { const y = 92 + r * 57; let x = 2; return <g key={name}><T x={3} y={y} a="start" c={ink.text}>{name}</T>
        {['lamp', 'weave', 'grain'].map(k => { const w = q.part[k] / q.total * (E - 4), at = x; x += w; return <R key={k} x={at} y={y + 5} w={w} h={16} c={colour[k]} fill={colour[k]} o={0.7} r={0} />; })}
        {['lamp', 'weave', 'grain'].map((k, i) => <T key={k} x={[3, E / 2, E - 3][i]} y={y + 35} a={['start', 'middle', 'end'][i]} c={k === 'grain' ? ink.muted : colour[k]}>{`${k} ${percent(q.part[k] / q.total)}`}</T>)}</g>; })}</g>; }}
  </Canvas><Note>All four pictures share one grey scale. The bars divide the average squared size of a mat among its three parts, in the order lamp, weave, grain.</Note></Figure>;
}

/* ------------------------------------------------ real photographs: between or inside patches */
export function BetweenFigure() {
  const rows = Object.entries(results.between).sort((a, b) => b[1] - a[1]);
  return <Figure id="between"><Canvas max={320} height={16 + rows.length * 15} label={rows.map(([n, v]) => `${n} ${percent(v)}`).join(', ')}>
    {E => { const x0 = 66, u = E - x0 - 34; return <g><T x={3} y={10} a="start">share of the spread between patches</T>{rows.map(([n, v], i) => { const y = 16 + i * 15, t = TEXTURES.includes(n); return <g key={n}><T x={x0 - 5} y={y + 10} a="end" c={t ? ink.warn : ink.neutral}>{n}</T><R x={x0} y={y + 2} w={u * v} h={9} c={t ? ink.warn : ink.text} fill={t ? ink.warn : ink.text} o={0.6} r={0} /><T x={x0 + u * v + 4} y={y + 10} a="start" c={ink.text}>{percent(v)}</T></g>; })}</g>; }}
  </Canvas><Note>Red names are textures. The rest of the spread lies inside the patches.</Note></Figure>;
}

/* ------------------------------------------------ the two trainees over time */
const ARM = { raw: ['asked for brightness', ink.raw, undefined], evened: ['asked for evened-out patches', ink.evened, undefined], copy: ['asked for a slow copy’s features', ink.copy, '4 3'] };
export function CurvesFigure({ arms = ['raw', 'evened'], loss = true, id = 'curves' }) {
  const r = results.curves, steps = r.steps, k = v => (v ? `${v / 1000}k` : '0');
  return <Figure id={id}><Key items={[...arms.map(a => ({ name: ARM[a][0], line: true, c: ARM[a][1], dash: ARM[a][2] })), { name: `hand-made rule, ${fixed(mean(results.rivals.frequencies), 2)}`, line: true, c: ink.text, dash: '7 3' }, { name: `untrained encoder, ${fixed(mean(results.rivals.untrained), 2)}`, line: true, c: ink.text, dash: '2 3' }]} />
    <Canvas max={350} height={loss ? 316 : 190} label={`Weave score over training, ten networks each. ${arms.map(a => `${ARM[a][0]}: ${steps.map((s, i) => `${fixed(mean(r[a].map(v => v[i])), 2)} after ${s}`).join(', ')}`).join('. ')}.`}>
      {E => { const f = { x0: 26, x1: E - 12, y0: 20, y1: 156 }, b = plot({ ...f, xs: [0, 4000], ys: [0, 1] }), g = { x0: 26, x1: E - 12, y0: 216, y1: 284 }, q = plot({ ...g, xs: [0, 4000], ys: [0.2, 1] }); return <g>
        <T x={3} y={10} a="start">weave named rightly, 10 labels each</T><Frame b={b} {...f} xs={[0, 1000, 2000, 3000, 4000]} ys={[0, 0.5, 1]} fmtX={k} />
        {[['7 3', results.rivals.frequencies], ['2 3', results.rivals.untrained]].map(([dash, v]) => <L key={dash} plain c={ink.text} dash={dash} p={[[f.x0, b.y(mean(v))], [f.x1, b.y(mean(v))]]} />)}
        {arms.map(a => r[a].map((v, i) => <L key={a + i} plain c={ARM[a][1]} sw={1.3} dash={ARM[a][2]} p={v.map((z, j) => [b.x(steps[j]), b.y(z)])} />))}
        {!loss && <T x={(f.x0 + f.x1) / 2} y={186}>training steps</T>}
        {loss && <g><T x={3} y={194} a="start">miss of the blue networks,</T><T x={3} y={207} a="start">1 = always grey</T><Frame b={q} {...g} xs={[0, 1000, 2000, 3000, 4000]} ys={[0.3, 1]} fmtX={k} />
          <L plain c={ink.text} dash="6 3" p={[[g.x0, q.y(results.exact.lampOnly)], [g.x1, q.y(results.exact.lampOnly)]]} /><T x={g.x1 - 2} y={q.y(results.exact.lampOnly) - 4} a="end" c={ink.text}>{`knows only the lamp: ${fixed(results.exact.lampOnly, 2)}`}</T>
          {r.rawLoss.map((v, i) => <L key={i} plain c={ink.raw} sw={1.2} p={v.map((z, j) => [q.x(r.lossSteps[j]), q.y(z)])} />)}<T x={(g.x0 + g.x1) / 2} y={312}>training steps</T></g>}</g>; }}
    </Canvas></Figure>;
}

/* ------------------------------------------------ every network at one step */
export function DotsFigure({ rows, id, label, note }) {
  return <Figure id={id}><Canvas max={340} height={22 + rows.length * 28 + 16} label={`${label} ${rows.map(([n, v]) => `${n}: ${v.map(q => fixed(q, 2)).join(', ')}`).join('. ')}.`}>
    {E => { const x = v => 8 + v * (E - 24), y1 = 14 + rows.length * 28; return <g><T x={3} y={10} a="start">{label}</T>
      {[0, 0.5, 1].map(v => <g key={v}><L plain c={v ? '#3a3631' : ink.axis} p={[[x(v), 16], [x(v), y1]]} /><T x={x(v)} y={y1 + 13}>{String(v)}</T></g>)}
      {rows.map(([n, v, c], i) => { const y = 24 + i * 28; return <g key={n}><T x={12} y={y + 2} a="start" c={c}>{n}</T><T x={E - 3} y={y + 2} a="end" c={ink.text}>{fixed(mean(v), 2)}</T><L plain c="#3a3631" p={[[x(0), y + 11], [x(1), y + 11]]} />
        {v.map((q, j) => <C key={j} x={x(q)} y={y + 11} r={2.6} c={c} fill="none" sw={1.4} />)}</g>; })}</g>; }}
  </Canvas><Note>{note}</Note></Figure>;
}

export function SharesFigure() {
  const all = results.shares, shares = Object.keys(all);
  return <Figure id="shares"><Canvas max={340} height={304} label={['1000', '4000'].map(t => `After ${t} steps: ${shares.map(s => `${percent(Number(s))} hidden ${fixed(mean(all[s][t]), 2)}`).join(', ')}`).join('. ')}>
    {E => ['1000', '4000'].map((t, p) => { const f = { x0: 28, x1: E - 6, y0: 20 + p * 150, y1: 128 + p * 150 }, b = plot({ ...f, xs: [-0.5, shares.length - 0.5], ys: [0, 1] }), n = all[shares[0]][t].length; return <g key={t}>
      <T x={3} y={f.y0 - 8} a="start">{`weave score after ${Number(t).toLocaleString('en-US')} steps`}</T><Frame b={b} {...f} xs={shares.map((_, i) => i)} ys={[0, 0.5, 1]} fmtX={i => percent(Number(shares[i]))} />
      {Array.from({ length: n }, (_, j) => <L key={j} plain c={ink.evened} sw={0.9} p={shares.map((s, i) => [b.x(i), b.y(all[s][t][j])])} />)}
      {shares.map((s, i) => all[s][t].map((v, j) => <C key={s + j} x={b.x(i)} y={b.y(v)} r={2.2} c={ink.evened} fill={ink.ground} sw={1.3} />))}</g>; })}
  </Canvas><Note>Below each picture stands the share of hidden patches. A line joins the networks that had the same start and the same mats.</Note></Figure>;
}

/* ------------------------------------------------ one hole, four answer sheets */
export function SheetsFigure() {
  const stripes = (x, y, w, h, hole) => <g>{[0, 1, 2, 3, 4, 5].map(i => <R key={i} x={x} y={y + i * h / 6} w={w} h={h / 6} c="none" fill={i % 2 ? '#3a3631' : ink.neutral} o={1} r={0} sw={0} />)}{hole && <R x={x + w / 3} y={y + h / 3} w={w / 3} h={h / 3} c={ink.text} fill={ink.ground} o={1} r={0} />}</g>;
  const rows = [['brightness', 'the picture', ink.raw], ['evened-out patch', 'the picture', ink.evened], ['a word', 'the picture and a finished vocabulary', ink.neutral], ['features', 'the picture and a second network', ink.copy]];
  return <Figure id="sheets"><Canvas max={340} height={250} label="Four things to ask for in the same hole. Brightness needs only the picture. So does an evened-out patch. A word needs a vocabulary made beforehand. Features need a second network, the slow copy.">
    {E => <g>{rows.map(([name, needs, c], i) => { const y = 4 + i * 62; return <g key={name}>{stripes(4, y, 48, 48, true)}
      <T x={62} y={y + 11} a="start" c={c === ink.neutral ? ink.text : c} b>{name}</T>
      {i === 0 && [0.25, 0.8, 0.3, 0.75].map((v, j) => <R key={j} x={62 + j * 13} y={y + 17} w={12} h={12} c={ink.axis} fill={ink.text} o={v} r={0} />)}
      {i === 1 && [0, 1, 0, 1].map((v, j) => <R key={j} x={62 + j * 13} y={y + 17} w={12} h={12} c={ink.axis} fill={ink.text} o={v ? 0.95 : 0.03} r={0} />)}
      {i === 2 && <T x={62} y={y + 28} a="start" c={ink.text}>no. 17 of 64</T>}
      {i === 3 && [0.4, 0.9, 0.15, 0.7, 0.5, 0.2, 0.85].map((v, j) => <R key={j} x={62 + j * 9} y={y + 29 - 12 * v} w={7} h={12 * v} c={ink.copy} fill={ink.copy} o={0.7} r={0} />)}
      <T x={62} y={y + 43} a="start" c={ink.muted}>{E > 300 || needs.length < 20 ? `needs ${needs}` : i === 2 ? 'needs a vocabulary' : 'needs a second network'}</T></g>; })}</g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------ three routes */
export function RoutesFigure() {
  const rows = [['MAE', 'visible patches only', 'small decoder', 'the evened-out pixels', ink.evened], ['BEiT', 'all, holes as mask tokens', 'one linear layer', 'words of a finished tokenizer', ink.neutral], ['data2vec', 'all, holes as mask tokens', 'one linear layer', 'features of a slow copy', ink.copy]];
  return <Figure id="routes"><Canvas max={340} height={278} label="Three methods. MAE: the encoder sees visible patches only, a small decoder answers with the evened-out pixels. BEiT: the encoder sees all places with mask tokens in the holes, one linear layer answers with words of a finished tokenizer. data2vec: the same encoder input, one linear layer answers with the features of a slow copy that sees the whole picture.">
    {E => rows.map(([name, input, head, target, c], r) => { const y = 4 + r * 93, x0 = 4, w = (E - 8) / 8; return <g key={name}>
      <T x={3} y={y + 9} a="start" c={c === ink.neutral ? ink.text : c} b>{name}</T>
      {Array.from({ length: 8 }, (_, i) => { const hole = [1, 2, 4, 5, 7].includes(i); return <R key={i} x={x0 + i * w + 1} y={y + 14} w={w - 2} h={12} c={hole ? ink.axis : c} dash={hole ? '3 2' : undefined} fill={hole ? 'none' : c} o={0.65} r={1} />; })}
      <T x={3} y={y + 40} a="start">{`encoder: ${input}`}</T><T x={3} y={y + 54} a="start">{`then: ${head}`}</T><T x={3} y={y + 68} a="start" c={c === ink.neutral ? ink.text : c}>{E > 262 || target.length < 27 ? `asked for: ${target}` : `asked: ${target}`}</T>
      {r < 2 && <L plain c="#3a3631" p={[[3, y + 80], [E - 3, y + 80]]} />}</g>; })}
  </Canvas><Note>Filled: a visible patch. Dashed: a hole. In the first row the holes are not there at all when the encoder works.</Note></Figure>;
}

/* ------------------------------------------------ read or tune */
export function TuneFigure() {
  const t = results.tune, arms = [['scratch', 'untrained start', ink.muted, 'circle'], ['raw', 'brightness', ink.raw, 'square'], ['evened', 'evened-out patches', ink.evened, 'triangle'], ...(t.copy ? [['copy', 'slow copy’s features', ink.copy, 'diamond']] : [])];
  return <Figure id="tune"><Key items={arms.map(([, name, c, shape]) => ({ name, shape, c }))} />
    <Canvas max={320} height={196} label={arms.map(([k, n]) => `${n}: read ${fixed(mean(t[k].probe), 2)}, tuned ${fixed(mean(t[k].tuned), 2)}`).join('. ')}>
      {E => { const f = { x0: 28, x1: E - 34, y0: 18, y1: 162 }, b = plot({ ...f, xs: [0, 1], ys: [0, 1] }), xs = [f.x0 + 34, f.x1 - 10]; return <g><T x={3} y={10} a="start">weave named rightly, 10 labels each</T><Frame b={b} {...f} xs={[]} ys={[0, 0.5, 1]} />
        <T x={xs[0]} y={178} c={ink.text}>read, frozen</T><T x={xs[1]} y={178} c={ink.text}>tuned</T>
        {arms.map(([k, , c, shape]) => { const p = [mean(t[k].probe), mean(t[k].tuned)]; return <g key={k}><L plain c={c} sw={2} p={p.map((v, i) => [xs[i], b.y(v)])} />{p.map((v, i) => <Mark key={i} x={xs[i]} y={b.y(v)} shape={shape} c={c} size={3.6} />)}</g>; })}
        {arms.map(([k]) => k).sort((a, c) => mean(t[c].tuned) - mean(t[a].tuned)).reduce((rows, k) => { const want = b.y(mean(t[k].tuned)) + 4, last = rows.length ? rows[rows.length - 1][1] : -99; rows.push([k, Math.max(want, last + 15)]); return rows; }, []).map(([k, y]) => <T key={k} x={f.x1 + 2} y={y} a="start" c={arms.find(a => a[0] === k)[2]}>{fixed(mean(t[k].tuned), 2)}</T>)}</g>; }}
    </Canvas></Figure>;
}
export { SIZES };
