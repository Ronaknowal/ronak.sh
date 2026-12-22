import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Dot, L, Mark, Pick, Pixels, R, T, ink, num, sub } from '../vae-reading-flow/VaeShared.jsx';
import { box, labelBox, placeLabels } from './VqShared.jsx';
import './vq-reader.css';
import { Waiting, useModels, usePriors } from './VqModel.jsx';
import { LINE, codebookStats, codebookStep, decodeIndices, drawCode, lineStep, nearestImage, priorLogp, seeded, startCodebook } from '../../../data/vq-vae-models.js';

/* Labs of the VQ-VAE lesson. Every lab keeps its own state and computes its model live. */

const fmt = (v, d = 2) => num(v, d);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ------------------------------------------------------------ section 3: the straight-through step on a line */

export function LineLab() {
  const [ze, setZe] = useState(-0.3), [beta, setBeta] = useState(0.25);
  const s = lineStep(ze, beta), t = LINE.target, reach = 2.5, top = 6.2;
  const moved = s.after !== s.index;
  return <FlowLab id="vq-line-lab" label="What does the encoder hear from the decoder, and when does one step change the code?">
    <Canvas label={`A one-number codebook with rows ${LINE.rows.map(num).join(', ')}; the decoder's loss is (zq − ${num(t)})². Upper plot: the loss as a function of zₑ is a staircase, one flat step per row; the dashed parabola is (z − ${num(t)})². The encoder output zₑ = ${fmt(ze)} is nearest row ${s.index} (${num(s.zq)}), loss ${fmt(s.loss, 3)}. The straight-through gradient ${fmt(s.rec, 3)} is the slope of the parabola at zq, drawn in orange; with the commitment term ${fmt(s.commit, 3)} the total is ${fmt(s.total, 3)}. One step of size ${num(LINE.rate)} moves zₑ to ${fmt(s.next)}, nearest row ${s.after}.`} height={214}>
      {E => { const b = box(-reach, reach, 0, top, 10, E - 10, 26, 118);
        const stairs = LINE.rows.map((v, k) => { const lo = k ? (LINE.rows[k - 1] + v) / 2 : -reach, hi = k < LINE.rows.length - 1 ? (v + LINE.rows[k + 1]) / 2 : reach; return { lo, hi, y: (v - t) ** 2 }; });
        const para = []; for (let i = 0; i <= 120; i += 1) { const z = -reach + 2 * reach * i / 120, y = (z - t) ** 2; if (y <= top) para.push([b.X(z), b.Y(y)]); }
        const fit = dz => (s.rec === 0 ? dz : Math.sign(dz) * Math.min(Math.abs(dz), Math.abs(((Math.sign(dz) * s.rec > 0 ? top : 0) - s.loss) / s.rec)));
        const tan = [-0.45, 0.45].map(dz => fit(dz)).map(dz => [b.X(s.zq + dz), b.Y(s.loss + s.rec * dz)]);
        const axisY = 160, arrowY = 144, nextX = b.X(clamp(s.next, -reach, reach));
        const rowLabels = placeLabels(LINE.rows.map((v, k) => ({ x: b.X(v), y: axisY, text: `e${sub(k)}`, c: ink.param, slots: [[0, 17, 'middle'], [7, 17, 'start'], [-7, 17, 'end']] })), { frame: [0, E, 0, 214] });
        const zeLabel = placeLabels([{ x: b.X(ze), y: axisY, text: 'zₑ', slots: [[0, 32, 'middle'], [8, 32, 'start'], [-8, 32, 'end']] }], { marks: rowLabels.map(l => labelBox(l.x, l.y, l.anchor, l.text)), frame: [0, E, 0, 214] })[0];
        return <g>
          <T x={b.left} y={12} a="start" c={ink.muted}>decoder loss</T>
          <L plain c={ink.neutral} sw={1.2} dash="4 4" p={para} />
          {stairs.map((st, k) => st.y <= top && <L key={k} plain c={ink.computed} sw={2.4} p={[[b.X(st.lo), b.Y(st.y)], [b.X(st.hi), b.Y(st.y)]]} />)}
          {stairs.slice(1).map((st, k) => <L key={k} plain c="#2b2824" sw={1} p={[[b.X(st.lo), b.top], [b.X(st.lo), axisY]]} />)}
          <L plain c={ink.backward} sw={2.4} p={tan} />
          <L plain c={ink.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
          <L plain c={ink.axis} sw={1} p={[[b.left, axisY], [b.right, axisY]]} />
          {[-2, -1, 0, 1, 2].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[b.X(v), axisY], [b.X(v), axisY + 3]]} /><T x={b.X(v)} y={206} c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={ink.computed} sw={1.6} dash="2 2" p={[[b.X(t), b.bottom], [b.X(t), axisY]]} />
          {(() => { const bounds = stairs.slice(1).map(st => [[b.X(st.lo), b.top], [b.X(st.lo), axisY]]);
            const [l] = placeLabels([{ x: b.X(t), y: b.bottom, text: 'target', slots: [[-3, 13, 'end'], [3, 13, 'start'], [-3, -6, 'end'], [3, -6, 'start']] }], { lines: [...bounds, tan, [[b.X(ze), arrowY], [nextX, arrowY]]], frame: [0, E, 0, 214] });
            return <T x={l.x} y={l.y} a={l.anchor} c={ink.computed}>target</T>; })()}
          {LINE.rows.map((v, k) => <Mark key={k} x={b.X(v)} y={axisY} shape="square" size={4} c={ink.param} />)}
          {rowLabels.map((l, k) => <T key={k} x={l.x} y={l.y} a={l.anchor} c={l.c}>{l.text}</T>)}
          {Math.abs(nextX - b.X(ze)) > 1.5 && <L c={ink.backward} sw={1.8} head={Math.min(5.5, 0.8 * Math.abs(nextX - b.X(ze)))} p={[[b.X(ze), arrowY], [nextX, arrowY]]} />}
          <Dot x={b.X(ze)} y={axisY} r={4.2} c={ink.probe} o={1} />
          <T x={zeLabel.x} y={zeLabel.y} a={zeLabel.anchor} c={ink.text}>{zeLabel.text}</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Encoder output zₑ" value={ze} min={-2.5} max={2.5} step={0.01} onChange={setZe} format={v => fmt(v)} />
      <FlowSlider name="Commitment weight β" value={beta} min={0} max={2} step={0.05} onChange={setBeta} format={v => fmt(v)} />
    </FlowControls>
    <FlowReadout>zₑ = {fmt(ze)} is nearest row {s.index} ({num(s.zq)}), decoder loss <strong>{fmt(s.loss, 3)}</strong>. Gradient to zₑ: copied reconstruction slope {fmt(s.rec, 3)} plus commitment {fmt(s.commit, 3)} = <strong>{fmt(s.total, 3)}</strong>. One step of size {num(LINE.rate)} moves zₑ to <strong>{fmt(s.next)}</strong>{moved ? `, into the cell of row ${s.after}, whose decoder loss is ${fmt((LINE.rows[s.after] - t) ** 2, 3)}.` : `, still nearest row ${s.index}: the code does not change.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: a codebook on fixed points */

const PLANE = 3.8;

export function CodebookLab() {
  const { data, error } = useModels();
  const K = 16;
  const [rule, setRule] = useState('gradient'), [restarts, setRestarts] = useState('off');
  const [seed, setSeed] = useState(1), [state, setState] = useState(null);
  const points = useMemo(() => (data ? data.main.z_e_train.filter((_, i) => i % 2 === 0).flat() : null), [data]);
  const mid = useMemo(() => (points ? [0, 1].map(i => points.reduce((a, p) => a + p[i], 0) / points.length) : [0, 0]), [points]);
  const current = state || (points ? startCodebook(K, 'far', 1, mid, 2.6) : null);
  const stats = useMemo(() => (current && points ? codebookStats(current.rows, points) : null), [current, points]);
  if (!points) return <Waiting error={error} what="saved encoder outputs" />;
  const run = n => { let st = current; for (let i = 0; i < n; i += 1) st = codebookStep(st, points, { rule, restarts: restarts === 'on' }); setState(st); };
  const begin = where => { const sd = seed + 1; setSeed(sd); setState(startCodebook(K, where, sd, mid, 2.6)); };
  const off = current.rows.filter(r => Math.abs(r[0]) > PLANE || Math.abs(r[1]) > PLANE).length;
  return <FlowLab id="vq-codebook-lab" label="Why do some rows never move, and what brings them back?">
    <Canvas label={`${points.length} fixed encoder outputs of the trained model (grey dots) and a codebook of ${K} rows after ${current.step} steps. Rows that have won at least one point are amber squares; rows that have never won one are hollow rose squares. ${stats.used} of ${K} rows are nearest to some point; perplexity of use ${fmt(stats.perplexity)}; mean squared distance to the chosen row ${fmt(stats.error, 3)}.${off ? ` ${off} rows lie outside the drawn square.` : ''}`} height={E => Math.min(E, 320) + 6}>
      {E => { const S = Math.min(E, 320) - 30, x0 = (E - S) / 2 + 12, b = box(-PLANE, PLANE, -PLANE, PLANE, x0, x0 + S, 6, 6 + S);
        const P = ([a, c]) => [clamp(b.X(a), b.left + 3, b.right - 3), clamp(b.Y(c), b.top + 3, b.bottom - 3)];
        return <g>
          <R x={b.left} y={b.top} w={S} h={S} c={ink.axis} r={0} sw={1} />
          {[-3, 0, 3].map(v => <g key={v}><T x={b.X(v)} y={b.bottom + 13} c={ink.muted}>{num(v)}</T><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {points.map((p, i) => <Dot key={i} x={b.X(p[0])} y={b.Y(p[1])} r={1.1} c={ink.neutral} o={0.35} />)}
          {current.rows.map((r, k) => { const [u, v] = P(r); return current.wins[k] || stats.counts[k] ? <Mark key={k} x={u} y={v} shape="square" size={3.6} c={ink.param} /> : <Mark key={k} x={u} y={v} shape="square" size={3.6} c={ink.bad} hollow />; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Training steps"><span className="flow-choice-label">Steps</span>
        <button type="button" onClick={() => run(10)}>10 steps</button><button type="button" onClick={() => run(100)}>100 steps</button><button type="button" onClick={() => begin('near')}>begin near</button><button type="button" onClick={() => begin('far')}>begin wide</button></div>
      <FlowChoice label="Update" options={[['gradient', 'gradient'], ['ema', 'averages']]} value={rule} onChange={setRule} />
      <FlowChoice label="Restarts" options={[['off', 'off'], ['on', 'on']]} value={restarts} onChange={setRestarts} />
    </FlowControls>
    <FlowReadout>After <strong>{current.step}</strong> steps, <strong>{stats.used} of {K}</strong> rows are nearest to some point; perplexity of use <strong>{fmt(stats.perplexity)}</strong> (it would be {K} if every row won equally often); mean squared distance from a point to its row <strong>{fmt(stats.error, 3)}</strong>.{off ? ` ${off} row${off > 1 ? 's lie' : ' lies'} beyond the drawn square, pinned to its edge.` : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: samples from the priors */

const PRIOR_NAMES = [['uniform', 'uniform'], ['per quarter', 'per quarter'], ['chain', 'chain'], ['network', 'network']];

export function PriorLab() {
  const models = useModels(), priors = usePriors();
  const [name, setName] = useState('network'), [seed, setSeed] = useState(1);
  const train = useMemo(() => (models.data ? new Set(models.data.main.codes.train.map(c => c.join(','))) : null), [models.data]);
  const draws = useMemo(() => {
    if (!models.data || !priors.data) return null;
    const rng = seeded(1000 * seed + PRIOR_NAMES.findIndex(([k]) => k === name));
    return Array.from({ length: 16 }, () => { const code = drawCode(priors.data, name, rng), image = decodeIndices(models.data.main, code), near = nearestImage(image, priors.data.train);
      return { code, image, off: near.distance > priors.data.threshold, copy: train.has(code.join(',')) }; });
  }, [models.data, priors.data, name, seed, train]);
  if (!draws) return <Waiting error={models.error || priors.error} what="saved priors" />;
  const res = priors.data.results[name];
  const offCount = draws.filter(d => d.off).length, copyCount = draws.filter(d => d.copy).length;
  return <FlowLab id="vq-prior-lab" label="What does each prior's sampler produce?">
    <Canvas label={`Sixteen codes drawn from the ${name} prior, decoded. ${offCount} are off the data (rose frames) and ${copyCount} repeat the code of a training image (white corner dot).`} height={E => { const cell = Math.min(5.5, (E - 8) / 4 / 9.2); return 4 * cell * 9.2 + 8; }}>
      {E => { const cell = Math.min(5.5, (E - 8) / 4 / 9.2), size = cell * 8, gap = cell * 1.2, w = 4 * size + 3 * gap, o = (E - w) / 2;
        return <g>{draws.map((d, i) => { const x = o + (i % 4) * (size + gap), y = 4 + Math.floor(i / 4) * (size + gap);
          return <g key={i}><Pixels x={x} y={y} values={d.image} cell={cell} c={d.off ? ink.bad : ink.line} />{d.copy && <Dot x={x + size - 3} y={y + 3} r={2.2} c={ink.probe} o={1} />}</g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Prior" options={PRIOR_NAMES} value={name} onChange={setName} />
      <div className="flow-choice" role="group" aria-label="Draws"><span className="flow-choice-label">Draws</span><button type="button" onClick={() => setSeed(seed + 1)}>draw 16 more codes</button></div>
    </FlowControls>
    <FlowReadout>Of these 16 draws from the <strong>{name}</strong> prior, <strong>{offCount}</strong> {offCount === 1 ? 'is' : 'are'} off the data and <strong>{copyCount}</strong> {copyCount === 1 ? 'repeats' : 'repeat'} a training image’s code. Over 1,000 draws the programme counted {fmt(100 * res.off, 1)}% off the data and {fmt(100 * res.copies, 1)}% copies.</FlowReadout>
  </FlowLab>;
}

const QUARTER_SHORT = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

export function OwnCodeLab() {
  const models = useModels(), priors = usePriors();
  const [own, setOwn] = useState([15, 8, 5, 2]);
  if (!models.data || !priors.data) return <Waiting error={models.error || priors.error} what="saved priors" />;
  const P = priors.data, m = models.data.main;
  const mine = decodeIndices(m, own), near = nearestImage(mine, P.train), off = near.distance > P.threshold;
  const bits = PRIOR_NAMES.map(([key]) => [key, -priorLogp(P, key, own) / Math.LN2]);
  return <FlowLab id="vq-own-code-lab" label="What does it cost to write a chosen code, and does it decode to a digit?">
    <Canvas label={`The code ${own.join(', ')} decoded, beside its nearest training image, ${fmt(near.distance, 3)} away, ${off ? 'off' : 'on'} the data. It costs ${bits.map(([k, v]) => `${fmt(v, 2)} bits under the ${k} prior`).join(', ')}.`} height={96}>
      {E => { const o = (E - 236) / 2;
        return <g>
          <T x={o + 4} y={12} a="start" c={ink.computed}>your code</T>
          <Pixels x={o + 4} y={20} values={mine} cell={8} c={off ? ink.bad : ink.computed} />
          <T x={o + 232} y={12} a="end" c={ink.input}>nearest image</T>
          <Pixels x={o + 168} y={20} values={P.train[near.index]} cell={8} c={ink.input} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <div className="vq-picks">{own.map((k, j) => <Pick key={j} label={QUARTER_SHORT[j]} value={String(k)} options={Array.from({ length: 16 }, (_, r) => [String(r), `row ${r}`])} onChange={v => setOwn(own.map((x, i) => (i === j ? Number(v) : x)))} />)}</div>
    </FlowControls>
    <FlowReadout>The code [{own.join(', ')}] decodes <strong>{off ? 'off' : 'on'}</strong> the data, {fmt(near.distance, 3)} from the nearest training image, {models.data.labels.train[near.index] === 8 ? 'an' : 'a'} {models.data.labels.train[near.index]}. It costs {bits.map(([k, v], i) => <span key={k}>{i ? ', ' : ''}<strong>{fmt(v, 2)}</strong> bits under the {k} prior</span>)}.</FlowReadout>
  </FlowLab>;
}
