import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Clip, Dot, Hit, Key, L, Pixels, R, T, Waiting, digitHue, ink, num } from './HvaeShared.jsx';
import { Axis, Plane, box, sample } from './HvaeFigures.jsx';
import { digitMedians, useAudit, useCvae, useHvae } from './HvaeModel.jsx';
import { bottomDecode, cvaeDecode, cvaePrior, gaussianKl, mergeGaussians, nearest, normalPdf, seeded, topDownPrior } from '../../../data/hvae-models.js';

/* Labs of the conditional and hierarchical VAE lesson. Every lab keeps its own state and
 * computes its model live. Curve names sit in a key under each plot, so no moving curve can
 * cross a label. */

const fmt = (v, d = 3) => num(v, d);
/** A spread with two significant digits when it is small, so that it never prints as 0. */
const sd = v => (v < 0.1 ? Number(v.toPrecision(2)).toString() : fmt(v, 2));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ------------------------------------------------------------ section 7: the precision-weighted merge */

export const MERGE_PRIOR = [0.8, 0.6];

export function MergeLab() {
  const [mh, setMh] = useState(-0.4), [sh, setSh] = useState(0.3);
  const [mp, sp] = MERGE_PRIOR;
  const q = mergeGaussians(mh, sh, mp, sp);
  const klMerged = gaussianKl(q.mean, q.sd, mp, sp), klAlone = gaussianKl(mh, sh, mp, sp);
  const top = 2.2;
  return <FlowLab id="hvae-merge-lab" label="How does the merge share the work between the data's estimate and the layer above?">
    <Canvas label={`Densities over one bottom code number. The top-down prior p(z2 | z1) = N(0.8, 0.6²), dashed; the bottom-up estimate N(${fmt(mh, 2)}, ${fmt(sh, 2)}²), cyan; and their merge q = N(${fmt(q.mean, 3)}, ${fmt(q.sd, 3)}²), amber, which gives the estimate a weight of ${fmt(q.weight, 3)}. The KL of the merge from the prior is ${fmt(klMerged, 3)} nats, against ${fmt(klAlone, 3)} for the estimate alone.`} height={156}>
      {E => { const b = box(-3, 3, 0, top, 8, E - 8, 8, 122);
        const curve = (m, s, c, dash, w = 2) => <L plain c={c} sw={w} dash={dash} p={sample(z => normalPdf(z, m, s), -3, 3, 400).map(([z, d]) => [b.X(z), b.Y(Math.min(top + 0.05, d))])} />;
        return <g>
          <Axis b={b} ticks={[-2, -1, 0, 1, 2, 3]} label="bottom code z₂ →" />
          <Clip x={b.left} y={b.top} w={b.right - b.left} h={b.bottom - b.top + 1}>
            {curve(mp, sp, ink.neutral, '5 4')}{curve(mh, sh, ink.input)}{curve(q.mean, q.sd, ink.param, undefined, 2.4)}
          </Clip>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'prior from the layer above, N(0.8, 0.6²)', line: true, c: ink.neutral, dash: '5 4' }, { name: `estimate from the data, N(${fmt(mh, 2)}, ${fmt(sh, 2)}²)`, line: true, c: ink.input }, { name: `merged q, N(${fmt(q.mean, 3)}, ${fmt(q.sd, 3)}²)`, line: true, c: ink.param }]} />
    <FlowControls>
      <FlowSlider name="Estimate's mean m̂" value={mh} min={-2.5} max={2.5} step={0.05} onChange={setMh} format={v => fmt(v, 2)} />
      <FlowSlider name="Estimate's spread ŝ" value={sh} min={0.2} max={2} step={0.05} onChange={setSh} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>The estimate gets weight <strong>{fmt(q.weight, 3)}</strong> and the prior {fmt(1 - q.weight, 3)}, so the merged mean is <strong>{fmt(q.mean, 3)}</strong> with spread {fmt(q.sd, 3)}, narrower than either. Its KL from the prior is <strong>{fmt(klMerged, 3)}</strong> nats; the estimate used alone as q would cost {fmt(klAlone, 3)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ a draggable square plane */

/** A transparent area over a plane that moves a probe to the pointer, in plane coordinates. */
function DragArea({ x, y, size, reach, E, move }) {
  const drag = event => {
    const rect = event.currentTarget.ownerSVGElement.getBoundingClientRect(), k = rect.width / E;
    const ux = (event.clientX - rect.left) / k, uy = (event.clientY - rect.top) / k, sc = size / (2 * reach);
    move((ux - x) / sc - reach, reach - (uy - y) / sc);
  };
  return <Hit x={x} y={y} w={size} h={size} onDrag={drag} />;
}

/** Density at z of the equal mixture of N(mu_n, sigma_n^2) over the listed rows. */
function mixture(mus, sigmas, rows, z) {
  let sum = 0;
  for (const n of rows) {
    const a = (z[0] - mus[n][0]) / sigmas[n][0], b = (z[1] - mus[n][1]) / sigmas[n][1];
    sum += Math.exp(-0.5 * (a * a + b * b)) / (2 * Math.PI * sigmas[n][0] * sigmas[n][1]);
  }
  return sum / rows.length;
}
const density2 = (z, mean, sd) => normalPdf(z[0], mean[0], sd[0]) * normalPdf(z[1], mean[1], sd[1]);
const ellipse = (X, Y, mean, sd, k, reach) => sample(t => t, 0, 2 * Math.PI, 90).map(([t]) => [X(clamp(mean[0] + k * sd[0] * Math.cos(t), -reach, reach)), Y(clamp(mean[1] + k * sd[1] * Math.sin(t), -reach, reach))]);

/* ------------------------------------------------------------ section 4: one code, any label */

const CREACH = 3.6;

export function CvaeLab() {
  const { data, error } = useCvae();
  const audit = useAudit();
  const [kind, setKind] = useState('cvae'), [digit, setDigit] = useState(4), [probe, setProbe] = useState([0.6, 0.8]);
  const model = data ? data.models[kind] : null;
  const rows = useMemo(() => (data ? data.train_labels.map((y, i) => [y, i]).filter(([y]) => y === digit).map(([, i]) => i) : []), [data, digit]);
  if (!data || !audit.data) return <Waiting error={error || audit.error} what="saved models" />;
  const labels = data.train_labels, prior = cvaePrior(model, kind, digit);
  const image = cvaeDecode(model, kind, probe, digit), near = nearest(image, audit.data.train);
  const threshold = audit.data.audit[kind].threshold, off = near.distance > threshold;
  const ratio = mixture(model.train_mu, model.train_sigma, rows, probe) / density2(probe, prior.mean, prior.sd);
  const strip = Array.from({ length: 10 }, (_, d) => cvaeDecode(model, kind, probe, d));
  const move = (a, b) => setProbe([clamp(a, -CREACH, CREACH), clamp(b, -CREACH, CREACH)]);
  return <FlowLab id="hvae-cvae-lab" label="What does one code mean once the label is given?">
    <Canvas label={`The code plane of the ${kind === 'cvae' ? 'conditional VAE with an N(0, I) prior' : 'conditional VAE with a learned prior'}, from −3.6 to 3.6. Grey dots are the code means of all training images; the code means of the training ${digit}s are drawn in their hue. Dashed ellipses mark one and two standard deviations of the prior p(z | y = ${digit}). The probe at (${fmt(probe[0], 2)}, ${fmt(probe[1], 2)}) is decoded as a ${digit}; the image is ${fmt(near.distance, 3)} from the nearest training image, a ${labels[near.index]}. Below, the same code decoded with every label from 0 to 9.`}
      height={E => { const size = Math.min(E, 320) - 34; return size + 36 + 100 + 30 + Math.min(3.5, (E - 4 - 27) / 80) * 8 + 8; }}>
      {E => { const size = Math.min(E, 320) - 34, x0 = (E - size) / 2 + 8, y0 = 18, row = y0 + size + 50;
        const cell = Math.min(3.5, (E - 4 - 27) / 80), side = 8 * cell, stripY = row + 100;
        return <g>
          <Plane x={x0} y={y0} size={size} reach={CREACH} circles={false}>{(X, Y) => <g>
            {model.train_mu.map(([a, b], k) => labels[k] !== digit && Math.abs(a) <= CREACH && Math.abs(b) <= CREACH && <Dot key={k} x={X(a)} y={Y(b)} r={1.3} c={ink.muted} o={0.35} />)}
            {rows.map(k => { const [a, b] = model.train_mu[k]; return Math.abs(a) <= CREACH && Math.abs(b) <= CREACH && <Dot key={k} x={X(a)} y={Y(b)} r={1.8} c={digitHue[digit]} o={0.95} />; })}
            {[1, 2].map(s => <L key={s} plain c={ink.neutral} sw={1.3} dash="4 4" p={ellipse(X, Y, prior.mean, prior.sd, s, CREACH)} />)}
            <Dot x={X(probe[0])} y={Y(probe[1])} r={4.4} c={ink.probe} o={1} /><Dot x={X(probe[0])} y={Y(probe[1])} r={2.4} c={ink.ground} o={1} />
            <DragArea x={x0} y={y0} size={size} reach={CREACH} E={E} move={move} />
          </g>}</Plane>
          <T x={2} y={row - 6} a="start" c={ink.computed}>{`probe as a ${digit}`}</T>
          <Pixels x={2} y={row} values={image} c={off ? ink.bad : ink.computed} />
          <T x={E - 2} y={row - 6} a="end" c={ink.input}>nearest training image</T>
          <Pixels x={E - 50} y={row} values={audit.data.train[near.index]} c={ink.input} />
          <T x={2} y={stripY - 18} a="start" c={ink.neutral}>the same code with each label</T>
          {strip.map((img, d) => { const x = 2 + d * (side + 3); return <g key={d}><T x={x + side / 2} y={stripY - 4} c={d === digit ? ink.text : ink.muted}>{String(d)}</T><Pixels x={x} y={stripY} values={img} cell={cell} c={d === digit ? ink.computed : ink.line} /></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Model" options={[['cvae', 'CVAE, N(0,\u00a0I)\u00a0prior'], ['cvae-prior', 'CVAE, learned p(z\u00a0\u2060|\u2060\u00a0y)']]} value={kind} onChange={setKind} />
      <FlowChoice label="Label y" options={Array.from({ length: 10 }, (_, d) => [d, String(d)])} value={digit} onChange={setDigit} />
      <FlowSlider name="Code 1" value={probe[0]} min={-CREACH} max={CREACH} step={0.05} onChange={v => move(v, probe[1])} format={v => fmt(v, 2)} />
      <FlowSlider name="Code 2" value={probe[1]} min={-CREACH} max={CREACH} step={0.05} onChange={v => move(probe[0], v)} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>Decoded as a <strong>{digit}</strong>, the probe is <strong>{fmt(near.distance, 3)}</strong> from the nearest training image (a {labels[near.index]}), {off ? 'off the data' : 'on the data'} by this model’s yardstick of {fmt(threshold, 3)}. There the encoded training {digit}s have <strong>{ratio < 0.01 ? 'under 0.01' : fmt(ratio, 2)}</strong> times the density of p(z | y = {digit}){ratio < 0.1 ? ': a hole for this label' : ''}. Of this model’s 1,257 training codes, {model.train_mu.filter(([u, v]) => Math.abs(u) > CREACH || Math.abs(v) > CREACH).length} lie outside the square and are not drawn.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: what the top code chooses */

const TOP_REACH = 3;
const HKINDS = [['bottom-up', 'bottom‑up'], ['bottom-up + warm-up', 'bottom‑up, warm‑up'], ['top-down', 'top‑down'], ['top-down + warm-up', 'top‑down, warm‑up']];

export function HierarchyLab() {
  const { data, error } = useHvae();
  const audit = useAudit();
  const [kind, setKind] = useState('top-down'), [z1, setZ1] = useState([0.9, -0.6]);
  const model = data ? data.models[kind] : null;
  /* The bottom plane is sized to this model: it holds every training code, and for every top code the
   * sliders can reach (steps of 0.05) the two-standard-deviation ellipse and the four draws shown. */
  const reach = useMemo(() => {
    if (!model) return 4;
    let top = Math.max(...model.train_bottom.map(([a, b]) => Math.max(Math.abs(a), Math.abs(b))));
    const rng = seeded(21), eps = Array.from({ length: 4 }, () => [rng.normal(), rng.normal()]);
    for (let i = -60; i <= 60; i += 1) for (let j = -60; j <= 60; j += 1) {
      const q = topDownPrior(model, [i / 20, j / 20]);
      for (const d of [0, 1]) {
        top = Math.max(top, Math.abs(q.mean[d]) + 2 * q.sd[d]);
        for (const e of eps) top = Math.max(top, Math.abs(q.mean[d] + q.sd[d] * e[d]));
      }
    }
    return Math.ceil(top * 1.03);
  }, [model]);
  if (!data || !audit.data) return <Waiting error={error || audit.error} what="saved models" />;
  const labels = data.train_labels, res = data.results[kind][0];
  const p = topDownPrior(model, z1), rng = seeded(21);
  const draws = Array.from({ length: 4 }, () => [rng.normal(), rng.normal()]).map(([a, b]) => [p.mean[0] + p.sd[0] * a, p.mean[1] + p.sd[1] * b]);
  const images = [bottomDecode(model, p.mean), ...draws.map(z => bottomDecode(model, z))];
  const near = nearest(images[0], audit.data.train);
  const move = (a, b) => setZ1([clamp(a, -TOP_REACH, TOP_REACH), clamp(b, -TOP_REACH, TOP_REACH)]);
  const tick = Math.floor(reach * 0.8);
  return <FlowLab id="hvae-hierarchy-lab" label="What does the top code choose, and what is left to the bottom code?">
    <Canvas label={`The ${kind} two-layer model, seed 0. Top plane: the top code z1 = (${fmt(z1[0], 2)}, ${fmt(z1[1], 2)}) and the prior circles of N(0, I). Bottom plane: the bottom code means of the training images in their digits' hues, and amber ellipses at one and two standard deviations of p(z2 | z1): mean (${fmt(p.mean[0], 2)}, ${fmt(p.mean[1], 2)}), spreads (${sd(p.sd[0])}, ${sd(p.sd[1])}). Below, the decoded image at that mean, which is nearest a training ${labels[near.index]}, and at four bottom codes drawn from p(z2 | z1).`}
      max={560} height={E => (E >= 430 ? E / 2 - 34 + 130 : 2 * (Math.min(E, 320) - 34) + 200)}>
      {E => { const side = E >= 430, size = side ? E / 2 - 34 : Math.min(E, 320) - 34;
        const top = side ? [22, 36] : [(E - size) / 2 + 8, 36], bottom = side ? [E / 2 + 22, 36] : [(E - size) / 2 + 8, size + 106];
        const row = bottom[1] + size + 56, cell = Math.min(4.5, (E - 4 - 4 * 6) / 40), gap = (E - 4 - 5 * 8 * cell) / 4;
        return <g>
          <Plane x={top[0]} y={top[1]} size={size} reach={TOP_REACH} ticks={[-2, 0, 2]} names={['z₁, number 1 →', 'z₁, number 2 ↑']} title="top code z₁">{(X, Y) => <g>
            <Dot x={X(z1[0])} y={Y(z1[1])} r={4.4} c={ink.probe} o={1} /><Dot x={X(z1[0])} y={Y(z1[1])} r={2.4} c={ink.ground} o={1} />
            <DragArea x={top[0]} y={top[1]} size={size} reach={TOP_REACH} E={E} move={move} />
          </g>}</Plane>
          <Plane x={bottom[0]} y={bottom[1]} size={size} reach={reach} ticks={[-tick, 0, tick]} circles={false} names={['z₂, number 1 →', 'z₂, number 2 ↑']} title="bottom code z₂">{(X, Y) => <g>
            {model.train_bottom.map(([a, b], k) => Math.abs(a) <= reach && Math.abs(b) <= reach && <Dot key={k} x={X(a)} y={Y(b)} r={1.3} c={digitHue[labels[k]]} o={0.7} />)}
            {[1, 2].map(s => <L key={s} plain c={ink.param} sw={1.9} p={ellipse(X, Y, p.mean, p.sd, s, reach)} />)}
            {draws.map((z, k) => <Dot key={k} x={X(z[0])} y={Y(z[1])} r={2.6} c={ink.param} o={1} />)}
          </g>}</Plane>
          {images.map((img, k) => { const x = 2 + k * (8 * cell + gap); return <g key={k}><T x={x + 4 * cell} y={row - 5} c={k ? ink.param : ink.computed}>{k ? `draw ${k}` : 'mean'}</T><Pixels x={x} y={row} values={img} cell={cell} c={k ? ink.param : ink.computed} /></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Model" options={HKINDS} value={kind} onChange={setKind} />
      <FlowSlider name="z₁, number 1" value={z1[0]} min={-TOP_REACH} max={TOP_REACH} step={0.05} onChange={v => move(v, z1[1])} format={v => fmt(v, 2)} />
      <FlowSlider name="z₁, number 2" value={z1[1]} min={-TOP_REACH} max={TOP_REACH} step={0.05} onChange={v => move(z1[0], v)} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>This model’s test images average a KL of <strong>{fmt(res.kl_top, 2)}</strong> nats in the top code and <strong>{fmt(res.kl_bottom, 2)}</strong> in the bottom code{kind.startsWith('bottom') ? ' (the average of log q(z₂ | x) − log p(z₂ | z₁), section 7)' : ''}, with {res.active_top} of 2 top numbers active. Here p(z₂ | z₁) has spreads {sd(p.sd[0])} and {sd(p.sd[1])}, and the image at its mean is nearest a training <strong>{labels[near.index]}</strong>.</FlowReadout>
  </FlowLab>;
}
