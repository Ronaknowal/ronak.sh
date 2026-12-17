import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { GANFUND_DATA } from '../../data/ganfund-data.js';
import { diracPath, dStar, gameAgainstNormal, LOG4, normalPdf, sigmoid, visitPdf } from '../../data/ganfund-model.js';
import { densityBars } from './GanFundDrawings.jsx';
import { areaPath, curvePath, DISC, Drawing, GRID, HELD, HoursAxis, INK, MISS, MODEL, MUTED, NONSAT, num, RULE, SAMPLE, scale, TRUTH, VALUE } from './GanFundShared.jsx';

const frame = small => ({ left: small ? 48 : 64, right: small ? 345 : 700 });
/** Fixed decimals with a true minus sign, so 1 prints as 1.00 like the rest of the page. */
const fixed = (x, d) => {
  if (x !== 0 && Math.abs(x) < 0.5 * 10 ** -d) return Number(x.toPrecision(2)).toString().replace('-', '−');
  const r = Number(x.toFixed(d));
  return (Object.is(r, -0) ? 0 : r).toFixed(d).replace('-', '−');
};

/** Discriminator panel: a probability axis from 0 to 1 with a reference line at one half. */
function ProbabilityPanel({ left, right, top, base, label, children }) {
  const Y = scale(0, 1, base, top);
  return <g>
    <text x={left - 8} y={top - 14} fill={MUTED}>{label}</text>
    {[0, 1].map(v => <g key={v}>
      <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
      <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
    </g>)}
    <line x1={left} x2={right} y1={Y(0.5)} y2={Y(0.5)} stroke={RULE} strokeDasharray="4 5" />
    <text x={left - 8} y={Y(0.5) + 5} textAnchor="end" fill={MUTED}>0.5</text>
    {children(Y)}
  </g>;
}

/* Lab 1: a normal generator against the visits; the best discriminator and the value it leaves. */
export function GnOptimalLab() {
  const [mean, setMean] = useState(1.5);
  const [sd, setSd] = useState(0.5);
  const game = useMemo(() => gameAgainstNormal(mean, sd), [mean, sd]);
  const q = x => normalPdf(x, mean, sd);
  const dAt = x => dStar(visitPdf(x), q(x));
  return <FlowLab id="optimal-lab" label="A normal generator against the visits: the best discriminator and the Jensen-Shannon divergence">
    <Drawing mechanism="optimal-picture" label={`Visit density, a normal generator with mean ${mean.toFixed(2)} h and spread ${sd.toFixed(2)} h, and the best discriminator`} width={720} height={470} narrow={{ width: 360, height: 490 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 3, left, right);
        const top = 34, base = 200;
        const Y = scale(0, 3, base, top);
        const clip = v => Math.max(top, Y(v));
        const t2 = small ? 290 : 282, b2 = small ? 410 : 400;
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>density (per hour)</text>
          {[0, 1, 2, 3].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={areaPath(q, 0, 3, X, clip, base, 300)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="2" />
          <path d={curvePath(visitPdf, 0, 3, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <HoursAxis X={X} y={base} ticks={[0, 1, 2, 3]} label={null} />
          <ProbabilityPanel left={left} right={right} top={t2} base={b2} label={small ? 'best D: P(real)' : 'best discriminator D*(x) = p / (p + q)'}>
            {Y2 => <path d={curvePath(dAt, 0, 3, X, Y2, 300)} fill="none" stroke={DISC} strokeWidth="2.5" />}
          </ProbabilityPanel>
          <HoursAxis X={X} y={b2} ticks={[0, 1, 2, 3]} label={small ? 'duration (h)' : 'visit duration (hours)'} />
        </g>;
      }}
    </Drawing>
    <p className="gn-key">
      <span style={{ color: TRUTH }}><i className="gn-key-dash" />visit density p</span>
      <span><i className="gn-key-bar" style={{ background: MODEL }} />generator density q</span>
      <span><i className="gn-key-bar" style={{ background: DISC }} />best discriminator D*</span>
    </p>
    <FlowControls>
      <FlowSlider name="generator mean (h)" value={mean} min={0.2} max={2.8} step={0.01} onChange={setMean} format={v => v.toFixed(2)} />
      <FlowSlider name="generator spread (h)" value={sd} min={0.1} max={1} step={0.01} onChange={setSd} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {'D* at 0.75 h is '}<strong>{fixed(dAt(0.75), 3)}</strong>{' and at 2.0 h '}<strong>{fixed(dAt(2.0), 3)}</strong>
      {'. JS(p, q) = '}<strong>{fixed(game.js, 4)}</strong>{' nats. The best discriminator scores max V = '}<strong>{fixed(game.value, 4)}</strong>
      {', which is −log 4 + 2 JS = '}<strong>{fixed(-LOG4 + 2 * game.js, 4)}</strong>{'. The generator could still lower it by '}<strong>{fixed(game.value + LOG4, 4)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: two saved training runs, inspected step by step. */
const RUNS = GANFUND_DATA.runs;
const [G0, G1, GN] = GANFUND_DATA.dGrid;
const dGrid = Array.from({ length: GN }, (_, i) => G0 + (G1 - G0) * i / (GN - 1));

export function GnTrainingLab() {
  const [run, setRun] = useState('adam');
  const [step, setStep] = useState(3000);
  const snap = RUNS[run].find(s => s.step === step) || RUNS[run][RUNS[run].length - 1];
  return <FlowLab id="training-lab" label="Two saved GAN training runs inspected step by step">
    <Drawing mechanism="training-picture" label={`Saved run (${run === 'adam' ? 'Adam' : 'momentum SGD'}) at step ${step}: generated samples, the visit density and the discriminator`} width={720} height={460} narrow={{ width: 360, height: 480 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 3, left, right);
        const top = 34, base = 200;
        const Y = scale(0, 3.2, base, top);
        const clip = v => Math.max(top, Y(v));
        const bars = densityBars(snap.samples, 0, 3, 0.1);
        const t2 = small ? 290 : 282, b2 = small ? 400 : 392;
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>density (per hour)</text>
          {[0, 1, 2, 3].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          {bars.map(b => b.h > 0 && <rect key={b.x0} x={X(b.x0) + 0.5} y={clip(b.h)} width={X(b.x1) - X(b.x0) - 1} height={base - clip(b.h)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="1" />)}
          <path d={curvePath(visitPdf, 0, 3, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <HoursAxis X={X} y={base} ticks={[0, 1, 2, 3]} label={null} />
          <ProbabilityPanel left={left} right={right} top={t2} base={b2} label={small ? 'D(x): P(real)' : 'discriminator D(x) at this step'}>
            {Y2 => <polyline points={dGrid.map((x, i) => `${X(x).toFixed(1)},${Y2(snap.d[i]).toFixed(1)}`).filter((_, i) => dGrid[i] >= 0 && dGrid[i] <= 3).join(' ')} fill="none" stroke={DISC} strokeWidth="2.5" />}
          </ProbabilityPanel>
          <HoursAxis X={X} y={b2} ticks={[0, 1, 2, 3]} label={small ? 'duration (h)' : 'visit duration (hours)'} />
        </g>;
      }}
    </Drawing>
    <p className="gn-key">
      <span style={{ color: TRUTH }}><i className="gn-key-dash" />visit density</span>
      <span><i className="gn-key-bar" style={{ background: MODEL }} />200 of the 400 generated samples, as a histogram</span>
      <span><i className="gn-key-bar" style={{ background: DISC }} />discriminator</span>
    </p>
    <FlowControls>
      <FlowChoice label="Run" options={[['adam', 'Adam'], ['momentum', 'momentum SGD']]} value={run} onChange={setRun} />
      <FlowSlider name="training step" value={step} min={0} max={3000} step={100} onChange={setStep} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {'Step '}<strong>{step}</strong>{': '}
      {snap.lossD === null ? 'no update yet. ' : <>{'D loss '}<strong>{fixed(snap.lossD, 3)}</strong>{' (log 4 = 1.386), G loss '}<strong>{fixed(snap.lossG, 3)}</strong>{'. '}</>}
      {'Of all 400 samples, the share longer than 1.3 h (tours) is '}<strong>{fixed(snap.tours, 2)}</strong>{' (training visits 0.41)'}
      {snap.below + snap.above > 0 ? `; ${snap.below} lie below 0 h and ${snap.above} above 3 h, outside the plot` : ''}
      {'. Fidelity '}<strong>{fixed(snap.fidelity, 2)}</strong>{' and coverage '}<strong>{fixed(snap.coverage, 2)}</strong>{', from the first 128 samples against the 128 held-out visits.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: the Dirac game, alternating against simultaneous updates. */
export function GnDiracLab() {
  const [rule, setRule] = useState('alternating');
  const [lr, setLr] = useState(0.5);
  const [steps, setSteps] = useState(100);
  const path = useMemo(() => diracPath(rule, lr, steps), [rule, lr, steps]);
  const [theta, psi] = path[path.length - 1];
  const radius = Math.hypot(theta, psi);
  const crossings = path.slice(1).filter((p, i) => Math.sign(p[0]) !== Math.sign(path[i][0]) && path[i][0] !== 0).length;
  const R = 3;
  return <FlowLab id="dirac-lab" label="The Dirac game: alternating against simultaneous gradient updates">
    <Drawing mechanism="dirac-picture" label={`Dirac game after ${steps} ${rule} steps with learning rate ${lr.toFixed(2)}: the current game and the path of theta and psi`} width={720} height={680} narrow={{ width: 360, height: 740 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(-R, R, left, right);
        const top = 40, base = 160;
        const Yd = scale(0, 1, base, top);
        const thetaShown = Math.max(-R, Math.min(R, theta));
        const side = small ? 280 : 330, px0 = small ? 46 : (720 - side) / 2, py0 = small ? 320 : 280;
        const P = scale(-R, R, px0, px0 + side), Q = scale(-R, R, py0 + side, py0);
        const inside = path.filter(([a, b]) => Math.abs(a) <= R && Math.abs(b) <= R);
        const out = inside.length < path.length;
        return <g>
          <text x={left - 8} y={20} fill={MUTED}>{small ? 'the game now' : 'the game now: D(x) = sigmoid(ψ x)'}</text>
          <line x1={left} x2={right} y1={Yd(0.5)} y2={Yd(0.5)} stroke={RULE} strokeDasharray="4 5" />
          <path d={curvePath(x => sigmoid(psi * x), -R, R, X, Yd, 160)} fill="none" stroke={DISC} strokeWidth="2.5" />
          <line x1={left} x2={right} y1={base} y2={base} stroke={RULE} />
          {[-2, 0, 2].map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={base} y2={base + 5} stroke={RULE} /><text x={X(t)} y={base + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text></g>)}
          <circle cx={X(0)} cy={base} r="7" fill={HELD} />
          <text x={X(0)} y={base - 14} textAnchor="middle" fill={HELD}>data</text>
          <circle cx={X(thetaShown)} cy={base + 36} r="7" fill={SAMPLE} />
          {Math.abs(theta) > R && <path d={theta > 0 ? `M${X(R) + 8} ${base + 30} L${X(R) + 14} ${base + 36} L${X(R) + 8} ${base + 42} Z` : `M${X(-R) - 8} ${base + 30} L${X(-R) - 14} ${base + 36} L${X(-R) - 8} ${base + 42} Z`} fill={SAMPLE} />}
          <text x={X(thetaShown) + (thetaShown > 0 ? -14 : 14)} y={base + 41} textAnchor={thetaShown > 0 ? 'end' : 'start'} fill={SAMPLE}>{`generator θ = ${fixed(theta, 2)}`}</text>
          <text x={px0} y={py0 - 34} fill={MUTED}>{small ? 'path of (θ, ψ)' : 'path of (θ, ψ) from the start (1, 0)'}</text>
          <rect x={px0} y={py0} width={side} height={side} fill="none" stroke={GRID} />
          <line x1={P(0)} x2={P(0)} y1={py0} y2={py0 + side} stroke={RULE} />
          <line x1={px0} x2={px0 + side} y1={Q(0)} y2={Q(0)} stroke={RULE} />
          <text x={px0 + side + 6} y={Q(0) + 5} fill={MUTED}>θ</text>
          <text x={P(0)} y={py0 - 8} textAnchor="middle" fill={MUTED}>ψ</text>
          <text x={P(-2)} y={py0 + side + 22} textAnchor="middle" fill={MUTED}>−2</text>
          <text x={P(2)} y={py0 + side + 22} textAnchor="middle" fill={MUTED}>2</text>
          <polyline points={inside.map(([a, b]) => `${P(a).toFixed(1)},${Q(b).toFixed(1)}`).join(' ')} fill="none" stroke={rule === 'alternating' ? NONSAT : MISS} strokeWidth="1.6" />
          <circle cx={P(1)} cy={Q(0)} r="5" fill={INK} />
          {Math.abs(theta) <= R && Math.abs(psi) <= R && <circle cx={P(theta)} cy={Q(psi)} r="6" fill={rule === 'alternating' ? NONSAT : MISS} stroke="#121318" strokeWidth="2" />}
          <circle cx={P(0)} cy={Q(0)} r="5" fill="none" stroke={VALUE} strokeWidth="2" />
          {out && <text x={px0 + side / 2} y={py0 + side + 50} textAnchor="middle" fill={MISS}>the path has left the plotted square</text>}
        </g>;
      }}
    </Drawing>
    <p className="gn-key">
      <span style={{ color: INK }}><i style={{ background: INK }} />start (1, 0)</span>
      <span style={{ color: VALUE }}><i className="gn-key-ring" />equilibrium (0, 0)</span>
      <span style={{ color: NONSAT }}><i className="gn-key-bar" style={{ background: NONSAT }} />alternating path</span>
      <span style={{ color: MISS }}><i className="gn-key-bar" style={{ background: MISS }} />simultaneous path</span>
    </p>
    <FlowControls>
      <FlowChoice label="Update rule" options={[['alternating', 'alternating'], ['simultaneous', 'simultaneous']]} value={rule} onChange={setRule} />
      <FlowSlider name="learning rate" value={lr} min={0.05} max={1} step={0.05} onChange={setLr} format={v => v.toFixed(2)} />
      <FlowSlider name="steps" value={steps} min={0} max={400} step={10} onChange={setSteps} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {'After '}<strong>{steps}</strong>{` ${rule} steps: θ = `}<strong>{fixed(theta, 3)}</strong>{', ψ = '}<strong>{fixed(psi, 3)}</strong>
      {'; distance from the equilibrium '}<strong>{fixed(radius, 3)}</strong>{' (it started at 1). The generator has crossed the data '}<strong>{crossings}</strong>{crossings === 1 ? ' time.' : ' times.'}
    </FlowReadout>
  </FlowLab>;
}
