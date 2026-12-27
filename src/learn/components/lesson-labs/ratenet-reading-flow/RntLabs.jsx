import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, ink, Key, L, Mark, fixed } from './RntShared.jsx';
import { Plot, path } from './RntFigures.jsx';
import { ratenet } from '../../../data/ratenet-results.js';
import { NET, classify, eig, jacobian, lowFixedPoint, makeCurve, modelParams, nullclines, ringRun, simulate, slopes } from '../../../data/ratenet-model.js';

/* Labs of the lesson Firing-Rate Models and Recurrent Network Dynamics.  They run ratenet-model.js,
 * the arithmetic of lifcurve.py and ratemodel.py; check_labs.mjs compares it with the Python programs. */

const CLASS_WORDS = { settle: 'settles (stable node)', ring: 'rings as it settles (stable spiral)', oscillate: 'oscillates (unstable spiral: a limit cycle)', 'run away': 'runs away (saddle or unstable node)' };

function segments(grid, roots) {
  const segs = [];
  grid.forEach((x, i) => roots[i].forEach(y => {
    const s = segs.find(q => q.last === i - 1 && Math.abs(q.pts[q.pts.length - 1][1] - y) < 4);
    if (s) { s.pts.push([x, y]); s.last = i; } else segs.push({ pts: [[x, y]], last: i });
  }));
  return segs.map(s => s.pts);
}

/* ---------------------------------------------------------------- Lab A: the phase plane */

export function PhaseLab() {
  const [dv, setDv] = useState(0.3);
  const [tauI, setTauI] = useState(6);
  const [drive, setDrive] = useState(0);
  const r = useMemo(() => {
    const p = { ...NET, dV_EE: dv, tau_syn_I: tauI }, curve = makeCurve(p, true);
    const m0 = modelParams(p), m = { ...m0, mu_ext_I: m0.mu_ext_I + drive };
    const grid = Array.from({ length: 41 }, (_, i) => i);
    const nc = nullclines(m, curve, grid, 40, 80);
    const fp0 = lowFixedPoint(m0, curve), fp = lowFixedPoint(m, curve);
    const J = jacobian(fp, m, curve), e = eig(J), cls = classify(J), G = slopes(fp, m, curve)[0][0];
    const run = simulate([fp0[0] + 3, fp0[1]], m, curve, 150, 0.25);
    return { grid, nc, fp0, fp, e, cls, G, run };
  }, [dv, tauI, drive]);
  const t = r.run.map((_, i) => i * 0.25), RE = r.run.map(v => v[0]), RI = r.run.map(v => v[1]);
  // The time plot is scaled to the path's true peak; the phase plane keeps 0-40 Hz and stops the path where it leaves.
  const top = Math.max(...RE, ...RI), unit = top > 100 ? 50 : 10;
  const peak = Math.max(20, Math.ceil(top / unit) * unit);
  const exitAt = r.run.findIndex(([a, b]) => a > 40 || b > 40);
  const inside = exitAt < 0 ? r.run : r.run.slice(0, exitAt);
  const exitPoint = (() => {
    if (exitAt <= 0) return null;
    const [a0, b0] = r.run[exitAt - 1], [a1, b1] = r.run[exitAt];
    const u = Math.min(a1 > 40 ? (40 - a0) / (a1 - a0) : 1, b1 > 40 ? (40 - b0) / (b1 - b0) : 1);
    return [a0 + u * (a1 - a0), b0 + u * (b1 - b0)];
  })();
  const near = (() => {
    const key = Object.keys(ratenet.osc).find(k => Math.abs(Number(k) - dv) < 1e-9);
    if (!key) return null;
    const row = ratenet.osc[key].rows.find(q => q.tau === tauI);
    return row ? { key, row } : null;
  })();
  return <FlowLab id="rnt-phase-lab" label="The two-rate model's phase plane, a path from just beside the old fixed point, and the rates against time">
    <Plot label={`Phase plane at dV_EE ${fixed(dv, 2)} mV, inhibitory synapse ${tauI} ms, extra drive to I ${fixed(drive, 2)} mV. Fixed point at R_E ${fixed(r.fp[0], 1)}, R_I ${fixed(r.fp[1], 1)} Hz; the model ${CLASS_WORDS[r.cls]}.${exitPoint ? ` The path leaves the plane at ${fixed(exitAt * 0.25, 1)} ms, marked with a cross, and reaches ${fixed(top, 0)} Hz.` : ''}`}
      height={200} xlo={0} xhi={40} ylo={0} yhi={40} xticks={[0, 20, 40]} yticks={[0, 20, 40]} xname="R_E (Hz)" yname="R_I (Hz)" fit
      draw={(x, y) => [...segments(r.grid, r.nc.E).map((s, i) => <L key={`e${i}`} plain c={ink.E} sw={2.2} p={s.map(([a, b]) => [x(a), y(b)])} />),
        ...segments(r.grid, r.nc.I).map((s, i) => <L key={`i${i}`} plain c={ink.I} sw={2.2} p={s.map(([a, b]) => [x(a), y(b)])} />),
        inside.length > 1 ? <L key="tr" plain c={ink.text} sw={1.3} p={inside.map(([a, b]) => [x(a), y(b)])} /> : null,
        exitPoint ? <Mark key="out" shape="cross" x={x(exitPoint[0])} y={y(exitPoint[1])} c={ink.warn} size={4} /> : null,
        r.fp0[0] <= 40 && r.fp0[1] <= 40 ? <C key="f0" x={x(r.fp0[0])} y={y(r.fp0[1])} r={3.6} c={ink.text} fill={ink.ground} sw={1.8} /> : null,
        r.fp[0] <= 40 && r.fp[1] <= 40 ? <C key="f" x={x(r.fp[0])} y={y(r.fp[1])} r={4.2} c={ink.text} fill={ink.text} /> : null].filter(Boolean)} />
    <Plot label={`The same path against time: R_E and R_I over 150 ms, axis up to ${peak} Hz.`} height={130} xlo={0} xhi={150} ylo={0} yhi={peak} xticks={[0, 50, 100, 150]} yticks={[0, peak]} xname="time (ms)" yname="rate (Hz)" fit
      draw={(x, y) => [<L key="e" plain c={ink.E} sw={1.8} p={path(t, RE, x, y)} />, <L key="i" plain c={ink.I} sw={1.8} p={path(t, RI, x, y)} />]} />
    <Key items={[{ name: 'E-nullcline / R_E', c: ink.E, line: true }, { name: 'I-nullcline / R_I', c: ink.I, line: true }, { name: 'fixed point now', c: ink.text, shape: 'circle' }, { name: 'without extra drive', c: ink.text, shape: 'circle', hollow: true }, { name: 'path leaves the plane', c: ink.warn, shape: 'cross' }]} />
    <FlowControls>
      <FlowSlider name={<span>ΔV<sub>EE</sub> (mV)</span>} value={dv} min={0.1} max={0.5} step={0.05} onChange={v => setDv(Math.round(v * 20) / 20)} format={v => fixed(v, 2)} />
      <FlowSlider name={<span>Inhibitory synapse τ<sub>syn,I</sub> (ms)</span>} value={tauI} min={3} max={30} step={1} onChange={v => setTauI(Math.round(v))} format={v => fixed(v, 0)} />
      <FlowSlider name="Extra drive to I (mV)" value={drive} min={0} max={2} step={0.25} onChange={v => setDrive(Math.round(v * 4) / 4)} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>
      The model {CLASS_WORDS[r.cls]}: eigenvalues {r.e.im ? <>{fixed(1000 * r.e.re[0], 0)} ± {fixed(1000 * r.e.im, 0)}i</> : <>{fixed(1000 * r.e.re[0], 0)} and {fixed(1000 * r.e.re[1], 0)}</>} per second; loop gain Γ<sub>E</sub> = <strong>{fixed(r.G, 2)}</strong>.
      {' '}{drive > 0 ? <>With {fixed(drive, 2)} mV more drive to I, R<sub>I</sub> goes from {fixed(r.fp0[1], 2)} to <strong>{fixed(r.fp[1], 2)} Hz</strong> ({r.fp[1] < r.fp0[1] ? 'down: the paradox' : 'up'}) and R<sub>E</sub> from {fixed(r.fp0[0], 2)} to {fixed(r.fp[0], 2)} Hz{r.cls === 'oscillate' ? ' (an unstable fixed point: the model does not sit there)' : ''}.</> : 'Add drive to I to see where the fixed point moves.'}
      {exitPoint ? <> The path from beside the old fixed point leaves the plane after {fixed(exitAt * 0.25, 1)} ms (cross) and reaches {fixed(top, 0)} Hz; the plot below is scaled to it.</> : null}
      {near && drive === 0 ? <> The spiking network was run at this setting: spread {near.row.sd.map(v => fixed(v, 1)).join(' and ')} times its Poisson spread, spectral peak {near.row.peak.map(v => fixed(v, 1)).join(' and ')} Hz (two seeds).</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: how fast does the rate follow? */

export function StepLab() {
  const sigmas = Object.keys(ratenet.stepTraces).sort((a, b) => Number(a) - Number(b));
  const [sig, setSig] = useState(sigmas[sigmas.length - 1]);
  const [tau, setTau] = useState(20);
  const tr = ratenet.stepTraces[sig], S = ratenet.step[sig];
  const t = tr.up.map((_, i) => i - 50 + 0.5), s0 = S.up.steady[0], s1 = S.up.steady[1];
  const model = t.map(v => (v < 0 ? s0 : (tau === 0 ? s1 : s1 + (s0 - s1) * Math.exp(-v / tau))));
  const w = t.map((v, i) => i).filter(i => t[i] > 0 && t[i] < 100);
  const rms = Math.sqrt(w.reduce((s, i) => s + (model[i] - tr.up[i]) ** 2, 0) / w.length);
  const ymax = Math.ceil((Math.max(...tr.up) + 4) / 10) * 10;
  return <FlowLab id="rnt-step-lab" label="The spiking population's rate after a step in input, against a first-order rate equation with a chosen time constant">
    <Plot label={`Population rate after the input steps from 16 to 20 mV at noise ${sig} mV, and the rate equation with tau ${tau} ms: rms error over the first 100 ms ${fixed(rms, 2)} Hz.`}
      height={190} xlo={-50} xhi={150} ylo={0} yhi={ymax} xticks={[-50, 0, 50, 100, 150]} yticks={[0, ymax / 2, ymax]} xname="time from the step (ms)" yname="rate (Hz)" fit
      draw={(x, y) => [<L key="s" plain c={ink.E} sw={1.6} p={path(t, tr.up, x, y)} />, <L key="m" plain c={ink.model} sw={2} p={path(t, model, x, y)} />]} />
    <Key items={[{ name: 'spiking population (3,000 cells, 5 runs)', c: ink.E, line: true }, { name: 'rate equation', c: ink.model, line: true }]} />
    <FlowControls>
      <FlowChoice label="Input noise" options={sigmas.map(s => [s, `${fixed(Number(s), 1)} mV`])} value={sig} onChange={setSig} />
      <FlowSlider name="τ of the rate equation (ms; 0 = no lag)" value={tau} min={0} max={40} step={0.5} onChange={v => setTau(Math.round(v * 2) / 2)} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Over the first 100 ms after the step the rate equation misses by <strong>{fixed(rms, 2)} Hz</strong> rms (steady rates {fixed(s0, 1)} → {fixed(s1, 1)} Hz).</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: the ring in the dark */

export function RingLab() {
  const [uneven, setUneven] = useState(2);
  const [noise, setNoise] = useState(0.05);
  const [seed, setSeed] = useState(1);
  const r = useMemo(() => ringRun(uneven / 100, noise, seed, 10, 0.1), [uneven, noise, seed]);
  const fin = r.angles[r.angles.length - 1];
  return <FlowLab id="rnt-ring-lab" label="A ring of 32 rate units after its cue goes: the held angle over 10 seconds of darkness">
    <Plot label={`Angle of the bump, relative to the cue, over 10 seconds of darkness, unevenness ${fixed(uneven, 1)} percent, noise ${fixed(noise, 2)}: ${fixed(fin, 1)} degrees at the end.`}
      height={180} xlo={0} xhi={10} ylo={-90} yhi={90} xticks={[0, 5, 10]} yticks={[-90, 0, 90]} xname="time in the dark (s)" yname="angle (°)" fit
      draw={(x, y, f) => [<L key="z" plain c={ink.axis} sw={1} dash="3 3" p={[[f.left, y(0)], [f.right, y(0)]]} />, <L key="a" plain c={ink.E} sw={2} p={path(r.times, r.angles, x, y)} />]} />
    <FlowControls>
      <FlowSlider name="Unevenness (% SD of gains)" value={uneven} min={0} max={5} step={0.5} onChange={v => setUneven(Math.round(v * 2) / 2)} format={v => fixed(v, 1)} />
      <FlowSlider name="Input noise" value={noise} min={0} max={0.1} step={0.01} onChange={v => setNoise(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} />
      <FlowChoice label="Draw of gains and noise" options={[[1, 'one'], [2, 'two'], [3, 'three'], [4, 'four']]} value={seed} onChange={setSeed} />
    </FlowControls>
    <FlowReadout>After 10 s in the dark the bump sits <strong>{fixed(Math.abs(fin), 1)}°</strong> {fin >= 0 ? 'one way' : 'the other way'} from where the cue left it. This is one draw; the table above gives medians over 20.</FlowReadout>
  </FlowLab>;
}
