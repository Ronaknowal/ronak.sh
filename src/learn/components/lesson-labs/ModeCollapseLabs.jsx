import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { CENTRES, coverage, diracPath, fixedNoise, mixtureSamples, NEAR, r1Eigen, SD, sigmoid } from '../../data/modecollapse-model.js';
import { MC_DATA } from '../../data/modecollapse-data.js';
import { REAL, RingFrame } from './ModeCollapseDrawings.jsx';
import { COVER, DISC, Drawing, GRID, INK, MISS, MUTED, num, RULE, SAMPLE, scale, TRAIN, VALUE } from './ModeCollapseShared.jsx';

const NOISE = fixedNoise(400, 11);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** A small positive number as 1.3 × 10⁻¹⁰; ordinary numbers as usual; exact 0 as 0. */
export const sci = v => {
  if (v === 0) return '0';
  if (Math.abs(v) >= 1e-3) return num(v, 3);
  const [m, e] = v.toExponential(1).split('e');
  return `${m} × 10${String(Number(e)).split('').map(c => SUP[c]).join('')}`;
};

/** Mode centres with their good-sample discs, ringed amber when covered and rose when missed. */
function ModeMarks({ X, Y, perMode, covered, onToggle, chosen }) {
  return CENTRES.map(([x, y], i) => {
    const ok = covered[i];
    const r = Math.max(9, X(NEAR) - X(0));
    return <g key={i}>
      <circle cx={X(x)} cy={Y(y)} r={r} fill="none" stroke={ok ? COVER : MISS} strokeWidth="2.5" strokeDasharray={ok ? undefined : '4 3'} />
      <text x={X(x * 0.35)} y={Y(y * 0.35) + 5} textAnchor="middle" fill={ok ? COVER : MISS}>{i}</text>
      {onToggle && <circle cx={X(x)} cy={Y(y)} r={r + 10} fill="transparent" stroke={chosen?.[i] ? INK : 'none'} strokeWidth="1" strokeDasharray="2 4"
        role="button" tabIndex={0} aria-label={`mode ${i}: ${chosen[i] ? 'produced by the generator, press to remove' : 'not produced, press to add'}`} aria-pressed={chosen[i]}
        style={{ cursor: 'pointer' }} onClick={() => onToggle(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(i); } }} />}
    </g>;
  });
}

/* Lab 1: which modes does a generator cover, and what does its good-sample share say? */
export function McCoverageLab() {
  const [chosen, setChosen] = useState([true, true, true, true, true, true, true, true]);
  const [spread, setSpread] = useState(1);
  const modes = chosen.map((c, i) => (c ? i : -1)).filter(i => i >= 0);
  const samples = useMemo(() => mixtureSamples(NOISE, modes, spread * SD), [chosen, spread]);
  const c = coverage(samples);
  const covered = c.perMode.map(v => v >= 4);
  const toggle = i => setChosen(prev => prev.map((v, j) => (j === i ? !v : v)));
  return <FlowLab id="coverage-lab" label="A made-up generator on the ring: choose its modes and spread and count good samples and covered modes">
    <p className="mc-key">
      <span><i style={{ background: TRAIN }} />real points</span>
      <span><i style={{ background: SAMPLE }} />400 generated points</span>
      <span style={{ color: COVER }}><i className="mc-key-ring" />covered mode (number: mode)</span>
      <span style={{ color: MISS }}><i className="mc-key-ring" />missed mode</span>
    </p>
    <Drawing mechanism="coverage-picture" label={`Generator producing modes ${modes.join(', ') || 'none'} with spread ${num(spread, 1)} times the data's: ${c.covered} of 8 modes covered`} width={720} height={460} narrow={{ width: 360, height: 380 }}>
      {small => {
        const frame = small ? { cx: 180, cy: 190, half: 175 } : { cx: 360, cy: 230, half: 215 };
        return <RingFrame {...frame}>
          {(X, Y) => <g>
            {REAL.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="1.8" fill={`${TRAIN}aa`} />)}
            {samples.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="2.6" fill={SAMPLE} />)}
            <ModeMarks X={X} Y={Y} perMode={c.perMode} covered={covered} onToggle={toggle} chosen={chosen} />
          </g>}
        </RingFrame>;
      }}
    </Drawing>
    <FlowControls>
      <div className="flow-choice mc-mode-toggles" role="group" aria-label="Modes the generator produces">
        <span className="flow-choice-label">{'Generator produces modes'}</span>
        {chosen.map((on, i) => <button key={i} type="button" aria-pressed={on} onClick={() => toggle(i)}>{i}</button>)}
      </div>
      <FlowSlider name="spread (× the data’s)" value={spread} min={0.2} max={5} step={0.1} onChange={setSpread} format={v => v.toFixed(1)} />
    </FlowControls>
    <FlowReadout>
      {'Good samples: '}<strong>{num(c.goodShare * 100, 1)}{'%'}</strong>{' of 400. Modes covered: '}<strong>{c.covered}</strong>{' of 8'}
      {c.covered < 8 ? <>{' (missed: '}<strong>{c.perMode.map((v, i) => (v >= 4 ? null : i)).filter(i => i !== null).join(', ')}</strong>{')'}</> : null}{'.'}{' Good samples per mode, 0 to 7: '}<strong>{c.perMode.join(', ')}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

/** Split a path into pieces inside the square |x|, |y| <= R, cutting each segment at the frame edge (Liang–Barsky). */
function clipPath(points, R) {
  const pieces = [];
  let cur = [];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    const dx = x1 - x0, dy = y1 - y0;
    let t0 = 0, t1 = 1, ok = true;
    [[-dx, x0 + R], [dx, R - x0], [-dy, y0 + R], [dy, R - y0]].forEach(([p, q]) => {
      if (!ok) return;
      if (p === 0) { if (q < 0) ok = false; return; }
      const t = q / p;
      if (p < 0) { if (t > t1) ok = false; else if (t > t0) t0 = t; } else if (t < t0) ok = false; else if (t < t1) t1 = t;
    });
    if (!ok) { if (cur.length) pieces.push(cur); cur = []; continue; }
    const a = [x0 + t0 * dx, y0 + t0 * dy], b = [x0 + t1 * dx, y0 + t1 * dy];
    if (!cur.length || t0 > 0) { if (cur.length) pieces.push(cur); cur = [a]; }
    cur.push(b);
    if (t1 < 1) { pieces.push(cur); cur = []; }
  }
  if (cur.length) pieces.push(cur);
  return pieces;
}

/* Lab 3: the Dirac game with one remedy switched on. */
const REMEDIES = [['none', 'none'], ['r1', 'R1 penalty'], ['rates', 'two learning rates'], ['unrolled', 'unrolled']];
const STRENGTH = {
  none: null,
  r1: { name: 'R1 strength γ', min: 0, max: 3, step: 0.05, initial: 0.3, format: v => v.toFixed(2) },
  rates: { name: 'D rate ÷ G rate', min: 0.25, max: 4, step: 0.25, initial: 0.25, format: v => v.toFixed(2) },
  unrolled: { name: 'look-ahead steps K', min: 1, max: 10, step: 1, initial: 5, format: v => String(v) },
};

export function McDiracLab() {
  const [remedy, setRemedy] = useState('r1');
  const [values, setValues] = useState({ r1: 0.3, rates: 0.25, unrolled: 5 });
  const spec = STRENGTH[remedy];
  const strength = spec ? values[remedy] : 0;
  const steps = 300;
  const path = useMemo(() => diracPath(remedy, strength, steps), [remedy, strength]);
  const plain = useMemo(() => diracPath('none', 0, 26), []);   // one turn of the cycle
  const diverged = path.length < steps + 1;
  const [theta, psi] = path[path.length - 1];
  const late = path.slice(-20).reduce((m, p) => Math.max(m, Math.hypot(p[0], p[1])), 0);
  const eig = remedy === 'r1' ? r1Eigen(strength) : null;
  const R = 2;
  return <FlowLab id="dirac-remedy-lab" label="The Dirac game with a remedy: the path of the generator position and the discriminator slope">
    <p className="mc-key">
      <span style={{ color: INK }}><i style={{ background: INK }} />start (1, 0)</span>
      <span style={{ color: DISC }}><i className="mc-key-ring" />equilibrium (0, 0)</span>
      <span style={{ color: MISS }}><i className="mc-key-dash" />no remedy</span>
      <span style={{ color: VALUE }}><i className="mc-key-bar" style={{ background: VALUE }} />with the remedy</span>
    </p>
    <Drawing mechanism="dirac-remedy-picture" label={`Dirac game, ${remedy === 'none' ? 'no remedy' : `${REMEDIES.find(r => r[0] === remedy)[1]} at ${spec.format(strength)}`}: 300 alternating steps from theta 1, psi 0`} width={720} height={490} narrow={{ width: 360, height: 450 }}>
      {small => {
        const side = small ? 320 : 400, px0 = small ? 25 : 160, py0 = small ? 40 : 36;
        const P = scale(-R, R, px0, px0 + side), Q = scale(-R, R, py0 + side, py0);
        const line = p => clipPath(p, R).map(seg => seg.map(([a, b], i) => `${i ? 'L' : 'M'}${P(a).toFixed(1)} ${Q(b).toFixed(1)}`).join('')).join('');
        return <g>
          <rect x={px0} y={py0} width={side} height={side} fill="none" stroke={GRID} />
          <line x1={P(0)} x2={P(0)} y1={py0} y2={py0 + side} stroke={RULE} />
          <line x1={px0} x2={px0 + side} y1={Q(0)} y2={Q(0)} stroke={RULE} />
          <text x={px0 + side} y={py0 + side + 46} textAnchor="end" fill={MUTED}>θ (generator) →</text>
          <text x={P(0)} y={py0 - 12} textAnchor="middle" fill={MUTED}>ψ (discriminator) ↑</text>
          {[-1, 1].map(t => <g key={t}><text x={P(t)} y={py0 + side + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text><text x={px0 - 8} y={Q(t) + 5} textAnchor="end" fill={MUTED}>{num(t)}</text></g>)}
          <path d={line(plain)} fill="none" stroke={MISS} strokeWidth="1.4" strokeDasharray="5 4" />
          {remedy !== 'none' && <path d={line(path)} fill="none" stroke={VALUE} strokeWidth="2" />}
          <circle cx={P(1)} cy={Q(0)} r="5" fill={INK} />
          <circle cx={P(0)} cy={Q(0)} r="6" fill="none" stroke={DISC} strokeWidth="2" />
          {Math.abs(theta) <= R && Math.abs(psi) <= R && <circle cx={P(theta)} cy={Q(psi)} r="6" fill={remedy === 'none' ? MISS : VALUE} stroke="#121318" strokeWidth="2" />}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Remedy" options={REMEDIES} value={remedy} onChange={setRemedy} />
      {spec && <FlowSlider name={spec.name} value={strength} min={spec.min} max={spec.max} step={spec.step} onChange={v => setValues(s => ({ ...s, [remedy]: v }))} format={spec.format} />}
    </FlowControls>
    <FlowReadout>
      {diverged
        ? <>{'The path grows without bound and leaves the drawing after '}<strong>{path.length - 1}</strong>{' steps.'}</>
        : <>{'After 300 alternating steps (learning rate 0.5): θ = '}<strong>{num(theta, 3)}</strong>{', ψ = '}<strong>{num(psi, 3)}</strong>
          {'; largest distance from the equilibrium in the last 20 steps '}<strong>{sci(late)}</strong>{' (start: 1).'}</>}
      {eig && <>{' Linearised eigenvalues: '}<strong>{eig.im ? `${num(eig.re[0], 3)} ± ${num(eig.im, 3)}i` : `${num(eig.re[0], 3)} and ${num(eig.re[1], 3)}`}</strong>{eig.im ? (strength > 0 ? ' (an inward spiral)' : ' (a closed cycle)') : ' (no rotation)'}{'.'}</>}
    </FlowReadout>
  </FlowLab>;
}

/** A generated sample on a map from -3 to 3: a filled dot, or a hollow dot on the map's edge when it lies beyond ±3. */
function SampleDot({ x, y, X, Y }) {
  const out = Math.abs(x) > 3 || Math.abs(y) > 3;
  const cx = X(Math.max(-3, Math.min(3, x))), cy = Y(Math.max(-3, Math.min(3, y)));
  return out
    ? <circle cx={cx} cy={cy} r="3" fill="none" stroke={SAMPLE} strokeWidth="1.4" data-outside="true" />
    : <circle cx={cx} cy={cy} r="2.6" fill={SAMPLE} />;
}
const OutsideKey = ({ n }) => <span><i className="mc-key-ring" style={{ color: SAMPLE }} />{`hollow dots: samples beyond ±3, drawn on the map’s edge (${n} now)`}</span>;

/* Lab 2: replay a saved run with the discriminator's map and its values around the ring. */
const AX = Array.from({ length: 25 }, (_, i) => -3 + 0.25 * i);
/** D at (x, y) from the 25 x 25 grid (rows are y from -3 to 3), bilinear. */
export function dAt(grid, x, y) {
  const fx = Math.min(23.999, Math.max(0, (x + 3) / 0.25)), fy = Math.min(23.999, Math.max(0, (y + 3) / 0.25));
  const i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j;
  const g = (r, c) => grid[r * 25 + c] / 100;
  return (1 - ty) * ((1 - tx) * g(j, i) + tx * g(j, i + 1)) + ty * ((1 - tx) * g(j + 1, i) + tx * g(j + 1, i + 1));
}
const angleOf = ([x, y]) => ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
/** Circular mean angle of a set of points, in degrees. */
function meanAngle(points) {
  let sx = 0, sy = 0;
  points.forEach(p => { const a = angleOf(p) * Math.PI / 180; sx += Math.cos(a); sy += Math.sin(a); });
  return ((Math.atan2(sy, sx) * 180 / Math.PI) + 360) % 360;
}
const RUNS = { plain: MC_DATA.replay.plain, r1: MC_DATA.replay.r1 };
const heat = v => (v >= 0.5 ? `rgba(79, 209, 217, ${Math.min(1, (v - 0.5) / 0.1) * 0.85})` : `rgba(255, 127, 168, ${Math.min(1, (0.5 - v) / 0.1) * 0.7})`);

export function McReplayLab() {
  const [run, setRun] = useState('plain');
  const [step, setStep] = useState(2250);
  const data = RUNS[run];
  const k = data.steps.indexOf(step);
  const grid = data.d[k], samples = data.samples[k];
  const ring = Array.from({ length: 73 }, (_, i) => { const a = i * 5 * Math.PI / 180; return [i * 5, dAt(grid, 2 * Math.cos(a), 2 * Math.sin(a))]; });
  const top = ring.slice(0, 72).reduce((b, p) => (p[1] > b[1] ? p : b), ring[0]);
  const low = ring.slice(0, 72).reduce((b, p) => (p[1] < b[1] ? p : b), ring[0]);
  const gAngle = meanAngle(samples);
  const spreadOut = samples.filter(p => Math.abs(((angleOf(p) - gAngle + 540) % 360) - 180) > 30).length;
  const meanRadius = samples.reduce((s, [x, y]) => s + Math.hypot(x, y), 0) / samples.length;
  const ahead = ((top[0] - gAngle + 540) % 360) - 180;
  const bins = Array(36).fill(0);
  samples.forEach(p => { bins[Math.min(35, Math.floor(angleOf(p) / 10))] += 1; });
  const name = run === 'plain' ? 'plain run, seed 0' : 'R1 run (γ = 10), seed 1';
  return <FlowLab id="replay-lab" label="Replay of a saved GAN run on the ring: generated samples, the discriminator's map and its values around the ring">
    <p className="mc-key">
      <span><i style={{ background: SAMPLE }} />150 generated samples (lower panel: by angle)</span>
      <OutsideKey n={samples.filter(([x, y]) => Math.abs(x) > 3 || Math.abs(y) > 3).length} />
      <span style={{ color: DISC }}><i className="mc-key-bar" style={{ background: DISC }} />D(x) above 0.5: calls it real</span>
      <span style={{ color: MISS }}><i className="mc-key-bar" style={{ background: MISS }} />D(x) below 0.5: calls it fake (full colour at 0.1 from 0.5)</span>
    </p>
    <Drawing mechanism="replay-picture" label={`${name} at step ${step}: samples, discriminator map and the discriminator around the ring`} width={720} height={690} narrow={{ width: 360, height: 640 }}>
      {small => {
        const frame = small ? { cx: 180, cy: 182, half: 146 } : { cx: 360, cy: 232, half: 192 };
        const sx0 = small ? 46 : 64, sx1 = small ? 345 : 700, sy0 = small ? 420 : 510, sy1 = small ? 540 : 630;
        const A = scale(0, 360, sx0, sx1), Dv = scale(0.4, 0.6, sy1, sy0);
        const maxBin = Math.max(1, ...bins);
        const cell = (frame.half * 2) / 24;
        return <g>
          <RingFrame {...frame} extent={3}>
            {(X, Y) => <g>
              {AX.map((y, j) => AX.map((x, i) => <rect key={`${i}-${j}`} x={X(x) - cell / 2} y={Y(y) - cell / 2} width={cell + 0.4} height={cell + 0.4} fill={heat(grid[j * 25 + i] / 100)} />))}
              <circle cx={X(0)} cy={Y(0)} r={X(2) - X(0)} fill="none" stroke={RULE} strokeDasharray="3 6" />
              {CENTRES.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={X(NEAR) - X(0)} fill="none" stroke={INK} strokeWidth="1.5" />)}
              {samples.map(([x, y], i) => <SampleDot key={`s${i}`} x={x} y={y} X={X} Y={Y} />)}
              {CENTRES.map(([x, y], i) => {
                // each mode's number sits in the margin outside the map, on the ray through its centre
                const ux = x / 2, uy = y / 2, t = 3 / Math.max(Math.abs(ux), Math.abs(uy)) + 0.32;
                return <text key={`l${i}`} x={X(ux * t)} y={Y(uy * t) + 5} textAnchor="middle" fill={INK}>{i}</text>;
              })}
            </g>}
          </RingFrame>
          <text x={sx0 - 8} y={sy0 - 16} fill={MUTED}>{small ? 'around the ring' : 'around the ring (radius 2), by angle'}</text>
          {[0.4, 0.5, 0.6].map(v => <g key={v}>
            <line x1={sx0} x2={sx1} y1={Dv(v)} y2={Dv(v)} stroke={v === 0.5 ? RULE : GRID} strokeDasharray={v === 0.5 ? '4 5' : undefined} />
            <text x={sx0 - 8} y={Dv(v) + 5} textAnchor="end" fill={MUTED}>{num(v, 1)}</text>
          </g>)}
          {bins.map((c, i) => c > 0 && <rect key={i} x={A(i * 10) + 0.5} y={sy1 - 50 * c / maxBin} width={A(10) - A(0) - 1} height={50 * c / maxBin} fill={`${SAMPLE}66`} stroke={SAMPLE} strokeWidth="1" />)}
          <polyline points={ring.map(([a, v]) => `${A(a).toFixed(1)},${Dv(Math.max(0.4, Math.min(0.6, v))).toFixed(1)}`).join(' ')} fill="none" stroke={DISC} strokeWidth="2.5" />
          {CENTRES.map((_, i) => <g key={i}>
            <line x1={A(45 * i)} x2={A(45 * i)} y1={sy1} y2={sy1 + 5} stroke={RULE} />
            <text x={A(45 * i)} y={sy1 + 22} textAnchor="middle" fill={INK}>{i}</text>
          </g>)}
          <text x={sx1} y={sy1 + 44} textAnchor="end" fill={MUTED}>{small ? 'mode (45° apart)' : 'mode number, every 45° anticlockwise from (2, 0)'}</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Saved run" options={[['plain', 'plain, seed 0'], ['r1', 'R1, seed 1']]} value={run} onChange={setRun} />
      <FlowSlider name="training step" value={step} min={0} max={6000} step={250} onChange={setStep} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {'Step '}<strong>{step}</strong>{': modes covered '}<strong>{data.covered[k]}</strong>{', good samples '}<strong>{num(100 * data.good[k], 1)}{'%'}</strong>
      {data.lossD[k] === null ? '. ' : <>{', D loss '}<strong>{num(data.lossD[k], 3)}</strong>{', G loss '}<strong>{num(data.lossG[k], 3)}</strong>{'. '}</>}
      {'Around the ring D ranges from '}<strong>{num(low[1], 2)}</strong>{' to '}<strong>{num(top[1], 2)}</strong>
      {meanRadius < 1
        ? <>{'. The samples still sit near the centre (average distance '}<strong>{num(meanRadius, 2)}</strong>{'), not on the ring.'}</>
        : spreadOut > 30
        ? <>{'; the samples are spread around the ring ('}<strong>{spreadOut}</strong>{' of 150 lie more than 30° from their mean direction).'}</>
        : <>{'. The samples bunch at '}<strong>{Math.round(gAngle)}{'°'}</strong>{'; D is highest at '}<strong>{top[0]}{'°'}</strong>{', '}<strong>{Math.abs(Math.round(ahead))}{'°'}</strong>{ahead >= 0 ? ' anticlockwise ahead of them.' : ' clockwise behind them.'}</>}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 4: the comparison, one dot per seed, with each run's final samples and coverage trace. */
const METHODS = [['plain', 'plain'], ['unrolled', 'unrolled'], ['minibatch', 'minibatch features'], ['r1 gamma 10', 'R1'], ['spectral', 'spectral norm'], ['two-rates G 0.001 D 0.004', 'two rates']];
const lateMean = run => { const v = run.covered.slice(16); return v.reduce((a, b) => a + b, 0) / v.length; };

export function McCompareLab() {
  const [method, setMethod] = useState('minibatch');
  const [seed, setSeed] = useState(1);
  const runs = MC_DATA.compare[method];
  const run = runs.find(r => r.seed === seed);
  const label = METHODS.find(m => m[0] === method)[1];
  return <FlowLab id="compare-lab" label="Six training methods, five seeds each: modes covered late in training, and one run's final samples and coverage trace">
    <p className="mc-key">
      <span><i style={{ background: SAMPLE }} />one run (selected: white outline, bold trace)</span>
      <span><i className="mc-key-ring" style={{ color: SAMPLE }} />{'hollow: beyond ±3, on the edge'}</span>
      <span><i className="mc-key-ring" style={{ color: INK }} />good-sample disc of each mode</span>
    </p>
    <Drawing mechanism="compare-picture" label={`Comparison: ${label}, seed ${seed} selected`} width={720} height={720} narrow={{ width: 360, height: 900 }}>
      {small => {
        const left = small ? 132 : 190, right = small ? 345 : 700;
        const C = scale(0, 8, left, right);
        const rowY = i => 40 + i * 34;
        const ringFrame = small ? { cx: 180, cy: 430, half: 150 } : { cx: 185, cy: 470, half: 165 };
        const tx0 = small ? 46 : 410, tx1 = small ? 345 : 700, ty0 = small ? 640 : 330, ty1 = small ? 800 : 560;
        const T = scale(0, 6000, tx0, tx1), V = scale(0, 8, ty1, ty0);
        return <g>
          <text x={left} y={18} fill={MUTED}>{small ? 'modes covered, steps 4000–6000' : 'modes covered, averaged over steps 4000 to 6000 (one dot per seed)'}</text>
          {[0, 2, 4, 6, 8].map(v => <g key={v}><line x1={C(v)} x2={C(v)} y1={26} y2={rowY(5) + 14} stroke={GRID} /><text x={C(v)} y={rowY(5) + 34} textAnchor="middle" fill={MUTED}>{v}</text></g>)}
          {METHODS.map(([key, name], i) => <g key={key}>
            <text x={left - 12} y={rowY(i) + 5} textAnchor="end" fill={key === method ? INK : MUTED}>{name}</text>
            {MC_DATA.compare[key].map(r => {
              const on = key === method && r.seed === seed;
              return <circle key={r.seed} cx={C(lateMean(r))} cy={rowY(i) + (r.seed - 2) * 4} r={on ? 7 : 5} fill={SAMPLE} fillOpacity={key === method ? 1 : 0.55} stroke={on ? INK : '#121318'} strokeWidth={on ? 2.5 : 1}
                role="button" tabIndex={0} aria-label={`${name}, seed ${r.seed}: ${num(lateMean(r), 1)} modes`} style={{ cursor: 'pointer' }}
                onClick={() => { setMethod(key); setSeed(r.seed); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMethod(key); setSeed(r.seed); } }} />;
            })}
          </g>)}
          <text x={ringFrame.cx - ringFrame.half} y={ringFrame.cy - ringFrame.half - 12} fill={MUTED}>{`final samples, ${label}, seed ${seed}`}</text>
          <RingFrame {...ringFrame} extent={3}>
            {(X, Y) => <g>
              {CENTRES.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={X(NEAR) - X(0)} fill="none" stroke={INK} strokeWidth="1.5" />)}
              {run.final.map(([x, y], i) => <SampleDot key={i} x={x} y={y} X={X} Y={Y} />)}
            </g>}
          </RingFrame>
          <text x={tx0 - 8} y={ty0 - 16} fill={MUTED}>{small ? 'modes covered by step' : 'modes covered by step, five seeds'}</text>
          {[0, 4, 8].map(v => <g key={v}><line x1={tx0} x2={tx1} y1={V(v)} y2={V(v)} stroke={GRID} /><text x={tx0 - 8} y={V(v) + 5} textAnchor="end" fill={MUTED}>{v}</text></g>)}
          {[0, 3000, 6000].map(v => <text key={v} x={T(v)} y={ty1 + 22} textAnchor={v === 0 ? 'start' : v === 6000 ? 'end' : 'middle'} fill={MUTED}>{v}</text>)}
          {runs.map(r => <polyline key={r.seed} points={r.covered.map((c, i) => `${T(i * 250).toFixed(1)},${V(c).toFixed(1)}`).join(' ')} fill="none"
            stroke={r.seed === seed ? SAMPLE : `${MUTED}88`} strokeWidth={r.seed === seed ? 2.5 : 1.2} />)}
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="Seed" options={[0, 1, 2, 3, 4].map(s => [s, String(s)])} value={seed} onChange={setSeed} />
      <FlowChoice label="Method" options={METHODS} value={method} onChange={setMethod} />
    </FlowControls>
    <FlowReadout>
      <strong>{label}</strong>{`, seed ${seed}: `}{'modes covered at step 6000 '}<strong>{run.covered[run.covered.length - 1]}</strong>
      {', averaged over steps 4000–6000 '}<strong>{num(lateMean(run), 1)}</strong>{'; good samples at step 6000 '}<strong>{num(100 * run.good[run.good.length - 1], 1)}{'%'}</strong>
      {(() => { const n = run.final.filter(([x, y]) => Math.abs(x) > 3 || Math.abs(y) > 3).length; return n ? <>{'. '}<strong>{n}</strong>{` of the 150 samples shown lie beyond ±3 and are drawn as hollow dots on the map’s edge`}</> : null; })()}{'. Across its five seeds the average runs from '}<strong>{num(Math.min(...runs.map(lateMean)), 1)}</strong>{' to '}<strong>{num(Math.max(...runs.map(lateMean)), 1)}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}

export { sigmoid };
