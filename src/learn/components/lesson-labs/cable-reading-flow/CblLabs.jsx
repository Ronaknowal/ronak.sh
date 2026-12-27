import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, ink, Key, L, R, T, Tc, fixed } from './CblShared.jsx';
import { Heatmap } from './CblFigures.jsx';
import { build, compAt, run, steady, path, sections, dLambdaN } from '../../../data/cable-model.js';

/* Labs of the lesson Cable Theory and Multicompartment Neuron Models.  Both run cable-model.js,
 * the arithmetic of cablesim.py; check_labs.mjs compares the model with the saved runs. */

const TAUS = [0.3, 0.6, 1.2, 2.4];

/* ---------------------------------------------------------------- Lab A: move the input */

export function MoveLab() {
  const [cellName, setCell] = useState('S27');
  const [place, setPlace] = useState(1000);
  const [tau, setTau] = useState(0.6);
  const maxPlace = cellName === 'S27' ? 1200 : 1000;
  const p = Math.min(place, maxPlace);
  const r = useMemo(() => {
    const cell = build(cellName);
    const P = path(cell, cellName === 'S27' ? 0 : 1, 50);
    const k = P.reduce((best, q, i) => (Math.abs(q.dist - p) < Math.abs(P[best].dist - p) ? i : best), 0);
    const comp = P[k].comp;
    const atSoma = run(cell, 0, { tau, tmax: 120 });
    const here = run(cell, comp, { tau, tmax: 120 });
    const R0 = steady(cell, 0)[0], Rj = steady(cell, comp)[0];
    const hw = tr => { const pk = Math.max(...tr.soma); return 0.025 * tr.soma.filter(v => v >= pk / 2).length; };
    return { peakRatio: here.peakSoma / atSoma.peakSoma, steady: Rj / R0, tPeak: here.tPeak, tPeak0: atSoma.tPeak, hw: hw(here), hw0: hw(atSoma), local: here.peakLocal / here.peakSoma };
  }, [cellName, p, tau]);
  const where = cellName === 'S27' ? `${fixed(p, 0)} µm along the dendrite` : p <= 600 ? `${fixed(p, 0)} µm up the trunk` : `${fixed(p - 600, 0)} µm into a tip`;
  return <FlowLab id="cbl-move-lab" label="Move the input along the cell: what reaches the soma">
    <Heatmap cellName={cellName} sec={cellName === 'S27' ? 0 : 1} place={p} tau={tau} height={262}
      label={() => `Voltage along the path from the soma (bottom) ${cellName === 'S27' ? 'to the end of the 1200 micrometre dendrite' : 'up the trunk and into one tip'} over 60 milliseconds, for an input ${where} with time constant ${tau} milliseconds; below, the soma's voltage for this input (blue) and for the same input 50 micrometres from the soma (amber).`} />
    <Key items={[{ name: 'input 50 µm from the soma', c: ink.near, line: true }, { name: 'input at the chosen place', c: ink.far, line: true }]} />
    <FlowControls>
      <FlowChoice label="Cell" options={[['S27', 'one dendrite'], ['T27', 'the tree (trunk, then a tip)']]} value={cellName} onChange={setCell} />
      <FlowSlider name="Place of the input, µm from the soma along the path" value={p} min={50} max={maxPlace} step={50} onChange={setPlace} format={v => fixed(v, 0)} />
      <FlowChoice label="Input time constant (ms)" options={TAUS.map(t => [t, String(t)])} value={tau} onChange={setTau} />
    </FlowControls>
    <FlowReadout>
      Input {where}: the somatic peak is <strong>{fixed(r.peakRatio, 3)}</strong> of the same input’s at the soma, while the steady-state rule (and the area) says <strong>{fixed(r.steady, 3)}</strong>, an overstatement of {fixed(r.steady / r.peakRatio, 2)} times.
      {' '}It peaks {fixed(r.tPeak, 2)} ms after it starts (at the soma {fixed(r.tPeak0, 2)} ms) and is {fixed(r.hw, 1)} ms wide at half height (at the soma {fixed(r.hw0, 1)} ms).
      {' '}At the input itself the peak is {fixed(r.local, 1)} times the soma’s.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: cut it finer */

const refCache = new Map();
function reference(x) {
  // the place made a centre, about 2.5 um compartments, then Richardson from n and 3n (as grid.py)
  if (refCache.has(x)) return refCache.get(x);
  const centres = n => { const v = x * n / 1200 - 0.5; return Math.abs(v - Math.round(v)) < 1e-9; };
  let n = 480, best = null;
  for (let m = 1; m <= 4 * 480; m += 1) if (centres(m) && (best === null || Math.abs(m - n) < Math.abs(best - n))) best = m;
  n = best;
  const one = m => { const cell = build('S27', [m]); return run(cell, compAt(cell, 0, x), { tau: 0.6, tmax: 60 }); };
  const a = one(n), b = one(3 * n);
  const ref = { soma: (9 * b.peakSoma - a.peakSoma) / 8, local: (9 * b.peakLocal - a.peakLocal) / 8 };
  refCache.set(x, ref);
  return ref;
}

export function SliceLab() {
  const [n, setN] = useState(29);
  const [x, setX] = useState(1000);
  const dl = dLambdaN(sections('S27')[0]);
  const r = useMemo(() => {
    const ref = reference(x);
    const cell = build('S27', [n]);
    const j = compAt(cell, 0, x);
    const res = run(cell, j, { tau: 0.6, tmax: 60 });
    return { landed: cell.where[j].dist, soma: res.peakSoma / ref.soma - 1, local: res.peakLocal / ref.local - 1 };
  }, [n, x]);
  const pct = v => `${v >= 0 ? '+' : '−'}${fixed(Math.abs(100 * v), Math.abs(v) < 0.001 ? 3 : 2)} %`;
  return <FlowLab id="cbl-slice-lab" label="Cut the dendrite into compartments: where the input lands and how far the peaks move">
    <Canvas label={`The 1200 micrometre dendrite cut into ${n} compartments; the input asked for at ${x} micrometres lands at ${fixed(r.landed, 1)} micrometres, the centre of its compartment.`} height={96} max={320} fit>
      {E => {
        const out = [], x0 = 30, x1 = E - 10, X = d => x0 + (x1 - x0) * d / 1200, y = 36, h = 18;
        out.push(<C key="s" x={16} y={y + h / 2} r={9} c={ink.neutral} fill={ink.fill} />);
        out.push(<R key="t" x={x0} y={y} w={x1 - x0} h={h} c={ink.neutral} r={1} />);
        if (n <= 81) for (let i = 1; i < n; i += 1) out.push(<L key={`d${i}`} plain c={ink.axis} sw={n > 40 ? 0.6 : 1} dash={n > 40 ? undefined : '3 2'} p={[[X(i * 1200 / n), y], [X(i * 1200 / n), y + h]]} />);
        out.push(<L key="pin" plain c={ink.far} sw={1.4} dash="2 2" p={[[X(x), y - 14], [X(x), y]]} />);
        out.push(<C key="land" x={X(r.landed)} y={y + h / 2} r={3.4} c={ink.far} fill={ink.far} />);
        out.push(<Tc key="pt" x={X(x)} y={y - 18} c={ink.far} lo={2} hi={E - 2}>{`asked for: ${x} µm`}</Tc>);
        out.push(<Tc key="lt" x={X(r.landed)} y={y + h + 16} c={ink.far} lo={2} hi={E - 2}>{`lands: ${fixed(r.landed, 1)} µm`}</Tc>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Compartments in the dendrite" value={n} min={1} max={81} step={2} onChange={setN} format={v => fixed(v, 0)} />
      <FlowSlider name="Input asked for at (µm)" value={x} min={100} max={1100} step={100} onChange={setX} format={v => fixed(v, 0)} />
    </FlowControls>
    <FlowReadout>
      With <strong>{n}</strong> compartments ({n === dl ? <>the <code>d_lambda</code> count</> : <><code>d_lambda</code> gives {dl}</>}) the input lands {fixed(Math.abs(r.landed - x), 1)} µm from where it was asked for.
      {' '}Against a fine reference, the somatic peak is off by <strong>{pct(r.soma)}</strong> and the peak at the input by <strong>{pct(r.local)}</strong> (input time constant 0.6 ms).
    </FlowReadout>
  </FlowLab>;
}
