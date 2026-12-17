import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { GANVAR_DATA } from '../../data/ganvar-data.js';
import { compare, dcganGenerate, LOG2, normalPdf, styleCode, styleSynthesis, visitPdf } from '../../data/ganvar-model.js';
import { areaPath, Arrow, CLIP, CRITIC, curvePath, DISC, Drawing, GRID, HELD, HoursAxis, MODEL, MUTED, num, PENALTY, Pixels, RULE, SAMPLE, scale, TRUTH } from './GanVarShared.jsx';
import { frame } from './GanVarDrawings.jsx';

const DATA = GANVAR_DATA;
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** Two significant digits; small values as a × 10⁻ⁿ so they never round to 0. */
export const sig = v => {
  if (Math.abs(v) >= 0.01) return num(v, Math.abs(v) >= 1 ? 2 : 3);
  const [m, e] = v.toExponential(1).split('e');
  return `${m} × 10${String(Number(e)).split('').map(ch => SUP[ch]).join('')}`;
};
/** A share as a percentage that never shows 0% or 100% for a value strictly between. */
const pct = v => (v <= 0 ? '0%' : v < 0.005 ? 'under 1%' : v >= 1 ? '100%' : v > 0.995 ? 'over 99%' : `${Math.round(v * 100)}%`);
const MUS = Array.from({ length: 49 }, (_, i) => 0.2 + i * 0.1);

/* Lab 1: W1 against JS as a narrow generator moves along the duration axis. */
export function GvEarthMoverLab() {
  const [mu, setMu] = useState(1.3);
  const [sd, setSd] = useState(0.1);
  const now = useMemo(() => compare(mu, sd), [mu, sd]);
  const curve = useMemo(() => MUS.map(m => { const c = compare(m, sd); return [m, c.w1, c.js]; }), [sd]);
  return <FlowLab id="earth-mover-lab" label="Earth mover's distance and Jensen-Shannon divergence as a generator moves">
    <Drawing mechanism="earth-mover-picture" label={`Visit density and a normal generator at ${mu.toFixed(2)} hours with spread ${sd.toFixed(2)} hours, the best critic, and W1 and JS against the generator's position`} width={720} height={670} narrow={{ width: 360, height: 712 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 5, left, right);
        const top = 40, base = 170;
        const peak = Math.max(1.7, 1 / (sd * Math.sqrt(2 * Math.PI)));
        const Y = scale(0, peak * 1.05, base, top);
        const t2 = small ? 255 : 245, b2 = small ? 355 : 345;
        const crit = now.critic;
        let lo = Infinity, hi = -Infinity;
        for (let x = 0; x <= 5; x += 0.05) { lo = Math.min(lo, crit(x)); hi = Math.max(hi, crit(x)); }
        const Yc = scale(lo, hi + 1e-9, b2, t2);
        const t3 = small ? 440 : 430, b3 = small ? 520 : 505, t4 = small ? 570 : 555, b4 = small ? 630 : 610;
        const Yw = scale(0, 5, b3, t3), Yj = scale(0, LOG2 * 1.05, b4, t4);
        return <g>
          <text x={left - 8} y={20} fill={MUTED}>{small ? 'per hour' : 'density (per hour)'}</text>
          <line x1={left} x2={right} y1={base} y2={base} stroke={RULE} />
          <path d={areaPath(x => normalPdf(x, mu, sd), 0, 5, X, Y, base, 400)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="2" />
          <path d={curvePath(visitPdf, 0, 5, X, Y, 400)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          {now.left > 0.005 && <g>
            <Arrow x1={X(mu)} y1={base + 22} x2={Math.max(X(mu) - (small ? 40 : 60), 40)} y2={base + 22} tone={CRITIC} />
            <text x={Math.max(X(mu) - (small ? 44 : 66), 36)} y={base + 27} textAnchor="end" fill={CRITIC}>{`${Math.round(now.left * 100)}%`}</text>
          </g>}
          {now.left < 0.995 && <g>
            <Arrow x1={X(mu)} y1={base + 22} x2={Math.min(X(mu) + (small ? 40 : 60), (small ? 360 : 720) - 40)} y2={base + 22} tone={CRITIC} />
            <text x={Math.min(X(mu) + (small ? 44 : 66), (small ? 360 : 720) - 36)} y={base + 27} fill={CRITIC}>{`${Math.round((1 - now.left) * 100)}%`}</text>
          </g>}
          <text x={right} y={base + 56} textAnchor="end" fill={MUTED}>{small ? 'share pushed each way' : 'share of generated samples the critic pushes each way'}</text>
          <text x={left - 8} y={t2 - 14} fill={CRITIC}>{small ? 'best critic f*' : 'best critic f*(x), slope ±1'}</text>
          <line x1={left} x2={right} y1={b2} y2={b2} stroke={RULE} />
          <path d={curvePath(crit, 0, 5, X, Yc, 400)} fill="none" stroke={CRITIC} strokeWidth="2.5" />
          <HoursAxis X={X} y={b2} ticks={[0, 1, 2, 3, 4, 5]} label={small ? 'duration (h)' : 'visit duration x (hours)'} />
          <text x={left - 8} y={t3 - 20} fill={CRITIC}>{small ? 'W1 (hours)' : 'W1 (hours) against the generator’s centre'}</text>
          {[0, 5].map(v => <g key={v}><line x1={left} x2={right} y1={Yw(v)} y2={Yw(v)} stroke={GRID} /><text x={left - 8} y={Yw(v) + 5} textAnchor="end" fill={MUTED}>{v}</text></g>)}
          <polyline points={curve.map(([m, w]) => `${X(m).toFixed(1)},${Yw(Math.min(5, w)).toFixed(1)}`).join(' ')} fill="none" stroke={CRITIC} strokeWidth="2" />
          <circle cx={X(mu)} cy={Yw(Math.min(5, now.w1))} r="5" fill={CRITIC} />
          <text x={left - 8} y={t4 - 20} fill={DISC}>{small ? 'JS (nats)' : 'JS (nats) against the generator’s centre'}</text>
          {[0].map(v => <g key={v}><line x1={left} x2={right} y1={Yj(v)} y2={Yj(v)} stroke={GRID} /><text x={left - 8} y={Yj(v) + 5} textAnchor="end" fill={MUTED}>0</text></g>)}
          <line x1={left} x2={right} y1={Yj(LOG2)} y2={Yj(LOG2)} stroke={RULE} strokeDasharray="4 5" />
          <text x={left - 8} y={Yj(LOG2) + 5} textAnchor="end" fill={MUTED}>log 2</text>
          <polyline points={curve.map(([m, , j]) => `${X(m).toFixed(1)},${Yj(j).toFixed(1)}`).join(' ')} fill="none" stroke={DISC} strokeWidth="2" />
          <circle cx={X(mu)} cy={Yj(now.js)} r="5" fill={DISC} />
          <HoursAxis X={X} y={b4} ticks={[0, 1, 2, 3, 4, 5]} label={small ? 'generator centre (h)' : 'generator centre μ (hours)'} />
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="generator centre μ (h)" value={mu} min={0.2} max={5} step={0.05} onChange={setMu} format={v => v.toFixed(2)} />
      <FlowSlider name="generator spread (h)" value={sd} min={0.05} max={1} step={0.05} onChange={setSd} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {'W1 = '}<strong>{num(now.w1, 3)}</strong>{' hours and JS = '}<strong>{num(now.js, 4)}</strong>{' nats (log 2 = 0.6931). The critic pushes '}<strong>{pct(now.left)}</strong>{' of the generated samples left and '}<strong>{pct(1 - now.left)}</strong>{' right.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: four saved critics on the ring of eight spots. */
const CRITICS = DATA.critics.critics;
/** The critic colour mixed into the page background, as an opaque fill (no seams between cells). */
const shade = a => {
  const bg = [0x12, 0x13, 0x18], fg = [0xff, 0x9f, 0x5a];
  return `rgb(${bg.map((b, i) => Math.round(b + (fg[i] - b) * a)).join(',')})`;
};
export function GvRingLab() {
  const [k, setK] = useState(0);
  const c = CRITICS[k];
  const axis = DATA.critics.axis, n = axis.length;
  const lo = Math.min(...c.values), hi = Math.max(...c.values);
  const tone = c.c ? CLIP : PENALTY;
  return <FlowLab id="ring-lab" label="Wasserstein critics on a ring of eight spots: weight clipping and gradient penalty">
    <Drawing mechanism="ring-picture" label={`Value surface of the critic trained with ${c.name}, with the eight real spots and generated points, and a histogram of its weights`} width={720} height={400} narrow={{ width: 360, height: 640 }}>
      {small => {
        const side = small ? 300 : 340, x0 = small ? 30 : 20, y0 = 30;
        const P = scale(-3, 3, 0, side), cell = side / n;
        const hx = small ? 40 : 420, hy = small ? 420 : 70, hw = small ? 290 : 280, hh = small ? 140 : 220;
        const maxCount = Math.max(...c.hist);
        return <g>
          <text x={x0} y={20} fill={MUTED}>{small ? 'critic score (bright: high)' : 'critic score f(x), bright = high'}</text>
          {c.values.map((v, i) => {
            const r = Math.floor(i / n), q = i % n;
            const t = (v - lo) / (hi - lo || 1);
            return <rect key={i} x={x0 + q * cell} y={y0 + side - (r + 1) * cell} width={cell + 0.6} height={cell + 0.6} fill={shade(0.05 + 0.9 * t)} shapeRendering="crispEdges" />;
          })}
          <rect x={x0} y={y0} width={side} height={side} fill="none" stroke={RULE} />
          {DATA.critics.fake.map(([a, b], i) => Math.abs(a) < 3 && Math.abs(b) < 3 && <circle key={`f${i}`} cx={x0 + P(a)} cy={y0 + side - P(b)} r="2.6" fill={SAMPLE} />)}
          {DATA.critics.real.map(([a, b], i) => <circle key={`r${i}`} cx={x0 + P(a)} cy={y0 + side - P(b)} r="3" fill={HELD} stroke="#121318" strokeWidth="1" />)}
          <text x={hx} y={hy - 18} fill={tone}>{small ? 'critic weights' : 'histogram of the critic’s weights'}</text>
          {c.hist.map((h, i) => {
            const bw = hw / c.hist.length, bh = hh * h / maxCount;
            return <rect key={i} x={hx + i * bw + 1} y={hy + hh - bh} width={bw - 2} height={bh} fill={tone} fillOpacity="0.75" />;
          })}
          <line x1={hx} x2={hx + hw} y1={hy + hh} y2={hy + hh} stroke={RULE} />
          <text x={hx} y={hy + hh + 22} fill={MUTED}>{num(-c.span, 3)}</text>
          <text x={hx + hw} y={hy + hh + 22} textAnchor="end" fill={MUTED}>{num(c.span, 3)}</text>
          <text x={hx + hw / 2} y={hy + hh + 22} textAnchor="middle" fill={MUTED}>0</text>
        </g>;
      }}
    </Drawing>
    <p className="gv-key">
      <span><i style={{ background: HELD }} />real spots</span>
      <span><i style={{ background: SAMPLE }} />generated points (ring plus noise)</span>
    </p>
    <FlowControls>
      <FlowChoice label="Critic" options={CRITICS.map((x, i) => [i, x.c ? `clip ${x.c}` : 'gradient penalty'])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>
      {'Slope |∇f| at the samples: median '}<strong>{sig(c.grad[1])}</strong>
      {' (5% to 95%: '}{sig(c.grad[0])}{' to '}{sig(c.grad[2])}{'). '}
      {c.c ? <>{'Weights sitting at ±c: '}<strong>{Math.round(c.atLimit * 100)}%</strong>{'. '}</> : null}
      {'Correlation of the score with closeness to a spot: '}<strong>{num(c.corr, 2)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: a walk between two noise vectors through the trained DCGAN generator. */
const WALK = DATA.dcgan.walkNoise;
export function GvWalkLab() {
  const [pair, setPair] = useState(0);
  const [t, setT] = useState(0.5);
  const zA = WALK[2 * pair], zB = WALK[2 * pair + 1];
  const mix = s => zA.map((v, i) => (1 - s) * v + s * zB[i]);
  const frames = useMemo(() => Array.from({ length: 9 }, (_, i) => dcganGenerate(DATA.dcgan.generator, mix(i / 8))), [pair]);
  const now = useMemo(() => dcganGenerate(DATA.dcgan.generator, mix(t)), [pair, t]);
  const step = Math.max(...frames.slice(1).map((f, i) => f.reduce((s, v, j) => s + Math.abs(v - frames[i][j]), 0) / 64));
  return <FlowLab id="walk-lab" label="Walking in a straight line between two noise vectors of the trained DCGAN generator">
    <Drawing mechanism="walk-picture" label={`Generated digits along the straight line between two noise vectors, and the image at t = ${t.toFixed(2)}`} width={720} height={300} narrow={{ width: 360, height: 300 }}>
      {small => {
        const size = small ? 30 : 64, gap = small ? 7 : 12, x0 = small ? 9 : 12;
        const big = small ? 150 : 170;
        return <g>
          {frames.map((f, i) => <Pixels key={i} x={x0 + i * (size + gap)} y={20} size={size} values={f} tone={SAMPLE} border={Math.abs(i / 8 - t) < 0.063 ? SAMPLE : RULE} />)}
          <text x={x0} y={20 + size + 22} fill={MUTED}>{small ? 't = 0' : 't = 0: noise A'}</text>
          <text x={x0 + 8 * (size + gap) + size} y={20 + size + 22} textAnchor="end" fill={MUTED}>{small ? 't = 1' : 't = 1: noise B'}</text>
          <Pixels x={(small ? 360 : 720) / 2 - big / 2} y={small ? 130 : 112} size={small ? big : big * 0.95} values={now} tone={SAMPLE} />
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Endpoints" options={[0, 1, 2, 3, 4, 5].map(i => [i, `pair ${i + 1}`])} value={pair} onChange={setPair} />
      <FlowSlider name="position t" value={t} min={0} max={1} step={0.05} onChange={setT} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {'The large image is G((1 − t) z'}<sub>A</sub>{' + t z'}<sub>B</sub>{') at t = '}<strong>{t.toFixed(2)}</strong>{'. Between neighbouring frames of the strip, the largest average change is '}<strong>{num(step, 2)}</strong>{' of 16 per pixel.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 4: style mixing in the trained style-based generator. */
const SOURCES = DATA.style ? DATA.style.sources : [];
const CROSS = [[4, 'none'], [3, '8×8 layer'], [1, 'layers 2 to 4'], [0, 'all four']];
export function GvMixLab() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(4);
  const [cross, setCross] = useState(3);
  const g = DATA.style.weights;
  const wA = useMemo(() => styleCode(g, SOURCES[a]), [a]);
  const wB = useMemo(() => styleCode(g, SOURCES[b]), [b]);
  const imgA = useMemo(() => styleSynthesis(g, [wA, wA, wA, wA]), [wA]);
  const imgB = useMemo(() => styleSynthesis(g, [wB, wB, wB, wB]), [wB]);
  const mixed = useMemo(() => styleSynthesis(g, [0, 1, 2, 3].map(i => (i < cross ? wA : wB))), [wA, wB, cross]);
  const inkOf = im => im.reduce((s, v) => s + v, 0) / 64;
  return <FlowLab id="mix-lab" label="Style mixing: styles from source A at some layers and from source B at the rest">
    <Drawing mechanism="mix-picture" label="Source A, source B and the mixed image" width={720} height={190} narrow={{ width: 360, height: 136 }}>
      {small => {
        const size = small ? 90 : 150, gap = small ? 20 : 70, x0 = (small ? 360 : 720) / 2 - (3 * size + 2 * gap) / 2;
        return <g>
          {[[imgA, 'source A'], [imgB, 'source B'], [mixed, 'mixed']].map(([im, l], i) => <Pixels key={l} x={x0 + i * (size + gap)} y={14} size={size} values={im} tone={SAMPLE} label={l} />)}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Source A" options={[0, 1, 2, 3].map(i => [i, `A${i + 1}`])} value={a} onChange={setA} />
      <FlowChoice label="Source B" options={[4, 5, 6, 7].map(i => [i, `B${i - 3}`])} value={b} onChange={setB} />
      <FlowChoice label="Layers styled by B" options={CROSS} value={cross} onChange={setCross} />
    </FlowControls>
    <FlowReadout>
      {'Layers 1–3 work at 4 × 4, layer 4 at 8 × 8. Here '}<strong>{cross === 4 ? 'no layer' : cross === 3 ? 'only the 8 × 8 layer' : cross === 1 ? 'layers 2, 3 and 4' : 'every layer'}</strong>{' takes its style from B. Average ink: A '}<strong>{num(inkOf(imgA), 1)}</strong>{', B '}<strong>{num(inkOf(imgB), 1)}</strong>{', mixed '}<strong>{num(inkOf(mixed), 1)}</strong>{' (of 16).'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 5: the pix2pix objectives on saved held-out completions. */
const P2P = DATA.pix2pix;
export function GvPix2pixLab() {
  const [obj, setObj] = useState(2);
  const [ex, setEx] = useState(3);
  const o = P2P.objectives[obj];
  return <FlowLab id="pix2pix-lab" label="Finishing a digit from its top three rows under five objectives">
    <Drawing mechanism="pix2pix-picture" label={`Input, output under ${o.name} and the true digit for held-out example ${ex + 1}`} width={720} height={190} narrow={{ width: 360, height: 136 }}>
      {small => {
        const size = small ? 90 : 150, gap = small ? 20 : 70, x0 = (small ? 360 : 720) / 2 - (3 * size + 2 * gap) / 2;
        return <g>
          <Pixels x={x0} y={14} size={size} values={P2P.inputs[ex].flat()} tone={HELD} label="input" />
          <Pixels x={x0 + size + gap} y={14} size={size} values={o.outputs[ex].flat()} tone={SAMPLE} label={o.name} />
          <Pixels x={x0 + 2 * (size + gap)} y={14} size={size} values={P2P.targets[ex].flat()} tone={HELD} label="true digit" />
          <line x1={x0 - 6} x2={x0 + size + 6} y1={14 + size * P2P.keepRows / 8} y2={14 + size * P2P.keepRows / 8} stroke={MUTED} strokeDasharray="4 4" />
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Objective" options={P2P.objectives.map((x, i) => [i, x.name])} value={obj} onChange={setObj} />
      <FlowSlider name="held-out example" value={ex + 1} min={1} max={P2P.inputs.length} step={1} onChange={v => setEx(v - 1)} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {`${o.name}, over all 297 held-out digits: mean error `}<strong>{num(o.l1, 3)}</strong>{' (pixels from −1 to 1), grey pixels in the finished rows '}<strong>{num(o.grey, 3)}</strong>{' (real digits '}{num(P2P.realGrey, 3)}{'), the digit reader agrees with the true digit for '}<strong>{Math.round(o.agree * 100)}%</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 6: the CycleGAN runs on held-out digits. */
const CYC = DATA.cyclegan;
export function GvCycleLab() {
  const [k, setK] = useState(1);
  const run = CYC.runs[k];
  return <FlowLab id="cycle-lab" label="Unpaired translation: input, translation and the translation brought back, for five runs">
    <Drawing mechanism="cycle-picture" label={`Ten held-out digits, their translations G(x) and reconstructions F(G(x)) in run ${run.tag} with lambda ${run.lam}`} width={720} height={300} narrow={{ width: 360, height: 472 }}>
      {small => {
        const size = small ? 52 : 56, gap = small ? 14 : 14, cols = small ? 5 : 10;
        const x0 = (small ? 360 : 720) / 2 - (cols * size + (cols - 1) * gap) / 2;
        const block = (row, yy) => CYC.inputs.map((_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const vals = row === 0 ? CYC.inputs[i] : row === 1 ? run.outputs[i] : run.back[i];
          return <Pixels key={`${row}-${i}`} x={x0 + c * (size + gap)} y={yy + r * (size + 10)} size={size} values={vals.flat()} tone={row === 0 ? HELD : SAMPLE} />;
        });
        const rowH = small ? 2 * (size + 10) + 34 : size + 44;
        return <g>
          {['x: held-out digit', 'G(x): translated', 'F(G(x)): brought back'].map((l, row) => <g key={l}>
            <text x={x0} y={18 + row * rowH} fill={MUTED}>{l}</text>
            {block(row, 26 + row * rowH)}
          </g>)}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Run" options={CYC.runs.map((r, i) => [i, `${r.tag}: ${r.change}, λ = ${r.lam}`])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>
      {`Run ${run.tag} (${run.generators} generators): cycle error `}<strong>{num(run.cycle, 3)}</strong>{', error against the true translation '}<strong>{num(run.truth, 3)}</strong>{', digit kept for '}<strong>{Math.round(run.kept * 100)}%</strong>{' of held-out digits. Most common reading of each digit after translation: '}
      {run.becomes.map((b, d) => `${d}→${b}`).join(', ')}{'.'}
    </FlowReadout>
  </FlowLab>;
}
