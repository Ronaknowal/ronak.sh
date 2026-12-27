import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, Figure, ink, Key, L, Mark, R, T } from './CxShared.jsx';
import { circuitParts } from './CxFigures.jsx';
import { hubCall, hubShares, simulateHub } from '../../../data/neuro-connectome-hub.js';
import { results } from '../../../data/neuro-connectome-results.js';
import { lab2 } from '../../../data/neuro-connectome-lab2.js';

/* Labs and result drawings of the lesson Whole-Brain Emulation & Connectomics.
 * Lab 1 runs the five-cell circuit in the page (a line-for-line port of hub_circuit.py, tested equal on the
 *   grid corners). Lab 2 reads world 3501 of the final runs (connectome_sim.py --export-lab2), the same run as the
 *   first column of the base table. Lab 3 and the result drawings read the results module written by judge.py.
 * Nothing is fitted in the browser. */

export const f3 = v => (v === null || v === undefined || Number.isNaN(v) ? '—' : Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));
const S = results.summary;

/* ------------------------------------------------------------ Lab 1: same wiring, different behaviour */

const F_PAIR = Object.fromEntries([0.6, 1.2, 2.4].map(t => {
  const r = results.hub.grid.find(g => g.tau_slow === t);
  return [t, [r.f_fast, r.f_slow]];
}));

export function HubLab() {
  const [gFast, setGFast] = useState(0.5);
  const [gSlow, setGSlow] = useState(0);
  const [tau, setTau] = useState(1.2);
  const sim = useMemo(() => simulateHub(gFast, gSlow, tau), [gFast, gSlow, tau]);
  const sh = useMemo(() => hubShares(sim[4], F_PAIR[tau][0], F_PAIR[tau][1]), [sim, tau]);
  const call = hubCall(sh);
  const words = { fast: 'follows the fast pair', slow: 'follows the slow pair', mixed: 'follows no single rhythm: neither carries .8 of its power', steady: 'is steady, with no rhythm' }[call];
  const t0 = 30000, t1 = 40000, step = 25;
  return <FlowLab id="cx-hub-lab" label="The five-cell circuit: which rhythm does the hub follow?">
    <Canvas label={`The fixed five-cell circuit and the last 10 s of three cells: one cell of the fast pair, one of the slow pair, and the hub. Inhibition from the fast pair ${gFast.toFixed(2)}, from the slow pair ${gSlow.toFixed(2)}, slow pair's tiring time ${tau} s. The hub ${words}: fast share ${f3(sh.fast)}, slow share ${f3(sh.slow)}.`} height={250} max={330} fit>
      {E => {
        const out = [...circuitParts(E, 16, gFast, gSlow).out];
        const rows = [['fast pair', sim[0], ink.map], ['slow pair', sim[2], ink.map], ['hub', sim[4], ink.text]];
        rows.forEach(([name, x, c], k) => {
          const y0 = 150 + k * 34, h = 24;
          out.push(<T key={`n${k}`} x={4} y={y0 - 2} a="start" c={c}>{name}</T>);
          let top = 0.05; for (let i = t0; i < t1; i += step) top = Math.max(top, x[i]);
          const p = []; for (let i = t0; i < t1; i += step) p.push([70 + (i - t0) / (t1 - t0) * (E - 76), y0 + 8 - h * x[i] / top]);
          out.push(<L key={`p${k}`} plain c={c} sw={1.3} p={p} />);
        });
        out.push(<T key="tl" x={E - 4} y={248} a="end" c={ink.muted}>last 10 s</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Inhibition from the fast pair" value={gFast} onChange={setGFast} min={0} max={3} step={0.25} format={v => v.toFixed(2)} />
      <FlowSlider name="Inhibition from the slow pair" value={gSlow} onChange={setGSlow} min={0} max={3} step={0.25} format={v => v.toFixed(2)} />
      <FlowChoice label="Slow pair tires in" options={[[1.2, '1.2 s'], [2.4, '2.4 s']]} value={tau} onChange={setTau} />
    </FlowControls>
    <FlowReadout>The wiring is the same in every setting. The hub <strong>{words}</strong>{call === 'steady' ? '; nothing inhibits it.' : <>. Of its power, {f3(sh.fast)} is at the fast pair’s frequency ({(1 / F_PAIR[tau][0]).toFixed(2)} s period) and {f3(sh.slow)} at the slow pair’s ({(1 / F_PAIR[tau][1]).toFixed(2)} s), each with its second and third harmonics.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ base runs: every run of every arm */

export const ARM_LOOK = {
  'one hop': ['triangle', ink.map, true], walks: ['diamond', ink.map, true], 'bare map': ['circle', ink.map, true], 'map + rates': ['circle', ink.map, false],
  'map + half rates': ['square', ink.map, true], 'shuffled map + rates': ['cross', ink.warn, false], 'look-up': ['square', ink.muted, false],
  'training average': ['triangle', ink.muted, false], blend: ['diamond', ink.text, false],
};
const BASE_ARMS = ['one hop', 'walks', 'bare map', 'map + rates', 'map + half rates', 'shuffled map + rates', 'training average', 'look-up', 'blend'];

export function RunsFigure({ cond = 'base', score = 'corr' }) {
  const s = S[cond];
  return <Figure id={`cx-runs-${cond}-${score}`}>
    <Canvas label={`Every run of every arm, ${s.runs} runs, ${score === 'corr' ? 'correlation of predicted and true rate change' : 'ROC area for cells that rise'}. ${BASE_ARMS.map(a => `${a}: median ${f3(s.arms[a][score].median)}`).join('; ')}.`} height={30 + BASE_ARMS.length * 22 + 26} max={330}>
      {E => {
        const out = [], x0 = Math.min(150, E * 0.5), x1 = E - 8, lo = score === 'corr' ? -0.2 : 0.4, hi = 1;
        const X = v => x0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (x1 - x0);
        const ticks = score === 'corr' ? [0, 0.5, 1] : [0.5, 0.75, 1];
        ticks.forEach(t => { out.push(<L key={`g${t}`} plain c={ink.axis} sw={0.8} dash="2 3" p={[[X(t), 18], [X(t), 24 + BASE_ARMS.length * 22]]} />); out.push(<T key={`gl${t}`} x={X(t)} y={12} a={t === 1 ? 'end' : 'middle'} c={ink.muted}>{f3(t).replace('1.000', '1').replace('.000', '0').replace('.500', '.5').replace('.750', '.75')}</T>); });
        BASE_ARMS.forEach((a, i) => {
          const y = 34 + i * 22, [shape, c, hollow] = ARM_LOOK[a];
          out.push(<T key={`n${i}`} x={4} y={y + 4} a="start" c={c}>{a}</T>);
          s.arms[a][score].all.forEach((v, j) => {
            const off = v < lo ? 'off' : null;
            out.push(<Mark key={`m${i}-${j}`} x={X(v)} y={y + ((j % 3) - 1) * 3} shape={shape} c={c} hollow={hollow} size={3} />);
            if (off) out.push(<T key={`o${i}-${j}`} x={X(lo) + 6} y={y + 4} a="start" c={ink.warn}>◂</T>);
          });
          out.push(<L key={`md${i}`} plain c={ink.input} sw={2.4} p={[[X(s.arms[a][score].median), y - 9], [X(s.arms[a][score].median), y + 9]]} />);
        });
        out.push(<T key="ax" x={x1} y={30 + BASE_ARMS.length * 22 + 20} a="end" c={ink.muted}>{score === 'corr' ? 'correlation (0 = nothing)' : 'rise area (.5 = chance)'}</T>);
        return out;
      }}
    </Canvas>
    <p className="cx-caption-note">One mark per run; the short blue line is the median. Marks left of the axis’s start would carry a salmon arrow.</p>
  </Figure>;
}

/* ------------------------------------------------------------ Lab 2: which cells respond? */

const LAB2_ARMS = [['one hop', 'one hop'], ['walks', 'walks'], ['bare map', 'bare map'], ['map + rates', 'map + rates'], ['look-up', 'look-up'], ['blend', 'blend']];

export function ResponseLab() {
  const [k, setK] = useState(0);
  const [arm, setArm] = useState('map + rates');
  const st = lab2.stims[k];
  const truth = st.truth, pred = st.pred[arm];
  const [r, area] = st.score[arm];
  const pmin = Math.min(...pred), pmax = Math.max(...pred), tmin = Math.min(-5, ...truth), tmax = Math.max(5, ...truth);
  return <FlowLab id="cx-response-lab" label="Which cells respond to a new stimulation?">
    <Canvas label={`World 3501, test stimulation ${k + 1} of 12 (sense ${st.sense + 1}, sensory cells ${st.cells.join(' and ')}). Each of the 100 non-sensory cells is a mark: across, the ${arm} prediction (its own scale); up, the true change in rate (Hz). Correlation ${f3(r)}, rise area ${f3(area)}.`} height={196} max={330} fit>
      {E => {
        const out = [], x0 = 36, x1 = E - 8, y0 = 24, y1 = 168, pad = 6;
        const X = v => x0 + pad + (pmax > pmin ? (v - pmin) / (pmax - pmin) : 0.5) * (x1 - x0 - pad);
        const Y = v => y1 - (v - tmin) / (tmax - tmin) * (y1 - y0);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, y0], [x0, y1], [x1, y1]]} />);
        out.push(<L key="z" plain c={ink.axis} sw={0.8} dash="2 3" p={[[x0, Y(0)], [x1, Y(0)]]} />);
        out.push(<L key="c1" plain c={ink.input} sw={0.8} dash="4 3" p={[[x0, Y(1)], [x1, Y(1)]]} />);
        out.push(<T key="tl" x={x0 - 4} y={Y(tmax) + 8} a="end" c={ink.muted}>{Math.round(tmax)}</T>);
        out.push(<T key="tz" x={x0 - 4} y={Y(0) + 4} a="end" c={ink.muted}>0</T>);
        out.push(<T key="tb" x={x0 - 4} y={Y(tmin)} a="end" c={ink.muted}>{Math.round(tmin)}</T>);
        truth.forEach((t, i) => {
          const rise = t > 1, fall = t < -1;
          out.push(<Mark key={`m${i}`} x={X(pred[i])} y={Y(t)} shape={rise ? 'circle' : fall ? 'cross' : 'square'} c={rise ? ink.map : fall ? ink.warn : ink.muted} hollow={!rise && !fall} size={2.6} />);
        });
        out.push(<T key="xl" x={x1} y={y1 + 16} a="end" c={ink.muted}>prediction (low → high)</T>);
        out.push(<T key="yl" x={x0 + 4} y={11} a="start" c={ink.muted}>true change (Hz)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rises by > 1 Hz', shape: 'circle', c: ink.map }, { name: 'falls by > 1 Hz', shape: 'cross', c: ink.warn }, { name: 'neither', shape: 'square', c: ink.muted, hollow: true }, { name: 'the 1 Hz line', line: true, dash: '4 3', c: ink.input }]} />
    <FlowControls>
      <FlowSlider name="Test stimulation" value={k + 1} onChange={v => setK(v - 1)} min={1} max={12} step={1} format={v => `${v} of 12`} />
      <FlowChoice label="Predict with" options={LAB2_ARMS} value={arm} onChange={setArm} />
    </FlowControls>
    <FlowReadout>For this stimulation, <strong>{arm}</strong> reaches a correlation of <strong>{f3(r)}</strong> with the true changes and a rise area of <strong>{f3(area)}</strong> (.5 is chance). Over the 12 test stimulations of this world: correlation {f3(lab2.mean_score[arm][0])}, rise area {f3(lab2.mean_score[arm][1])}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ D9: the same map in another state */

export function StateFigure({ k = 0 }) {
  const st = lab2.stims[k];
  const both = st.truth.filter((t, i) => t > 1 && st.truth_state03[i] > 1).length;
  const onlyA = st.truth.filter((t, i) => t > 1 && !(st.truth_state03[i] > 1)).length;
  const onlyB = st.truth.filter((t, i) => !(t > 1) && st.truth_state03[i] > 1).length;
  return <Figure id="cx-state">
    <Canvas label={`World 3501, test stimulation ${k + 1}, the same network and the same map in two states. Each of the 100 non-sensory cells is one mark in a grid of 10 by 10. Filled circle: rises by more than 1 Hz in both states (${both} cells). Ring: rises only in the ordinary state (${onlyA}). Triangle: rises only with inhibition scaled to 0.3 (${onlyB}). Small dot: rises in neither.`} height={E => 26 + 10 * Math.min(18, (E - 10) / 10) + 10} max={260}>
      {E => {
        const out = [], cell = Math.min(18, (E - 10) / 10), x0 = (E - 10 * cell) / 2;
        st.truth.forEach((t, i) => {
          const a = t > 1, b = st.truth_state03[i] > 1, x = x0 + (i % 10 + 0.5) * cell, y = 20 + (Math.floor(i / 10) + 0.5) * cell;
          if (a && b) out.push(<Mark key={i} x={x} y={y} shape="circle" c={ink.map} size={cell * 0.28} />);
          else if (a) out.push(<Mark key={i} x={x} y={y} shape="circle" c={ink.map} hollow size={cell * 0.28} />);
          else if (b) out.push(<Mark key={i} x={x} y={y} shape="triangle" c={ink.warn} size={cell * 0.28} />);
          else out.push(<C key={i} x={x} y={y} r={1.2} c={ink.axis} fill={ink.axis} sw={0.5} />);
        });
        out.push(<T key="h" x={E / 2} y={11} c={ink.muted}>100 cells, one stimulation, two states</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `rises in both (${both})`, shape: 'circle', c: ink.map }, { name: `only in the ordinary state (${onlyA})`, shape: 'circle', c: ink.map, hollow: true }, { name: `only with inhibition at 0.3 (${onlyB})`, shape: 'triangle', c: ink.warn }]} />
  </Figure>;
}

/* ------------------------------------------------------------ Lab 3: how good must the map be? */

/** Median of the first ten base runs: worlds 3501 to 3510, the worlds of every map-error condition. */
const med10 = all => { const v = [...all.slice(0, 10)].sort((p, q) => p - q); return (v[4] + v[5]) / 2; };
const MAPS = [['base', 'exact'], ['err_miss12', '12 % missed'], ['err_miss25', '25 % missed'], ['err_false1', '1 % false'], ['err_sign6', '6 % wrong sign'], ['err_realistic', 'all three'], ['err_heavy', 'heavy']];
const LAB3_ARMS = ['map + rates', 'map + half rates', 'bare map', 'walks', 'look-up'];

export function ErrorLab() {
  const [cond, setCond] = useState('err_realistic');
  const s = S[cond], b = S.base;
  return <FlowLab id="cx-error-lab" label="How good must the map be?">
    <Canvas label={`Median correlation over runs for each arm, with an exact map (outline) and with the map ${MAPS.find(m => m[0] === cond)[1]} (filled), worlds 3501 to 3510. ${LAB3_ARMS.map(a => `${a}: ${f3(b.arms[a].corr.median)} exact, ${f3(s.arms[a].corr.median)} with errors`).join('; ')}. The look-up uses no map and does not change.`} height={34 + LAB3_ARMS.length * 30 + 16} max={330} fit>
      {E => {
        const out = [], x0 = Math.min(140, E * 0.48), x1 = E - 34;
        const X = v => x0 + Math.max(0, v) * (x1 - x0);
        [0, 0.5, 1].forEach(t => { out.push(<L key={`g${t}`} plain c={ink.axis} sw={0.8} dash="2 3" p={[[X(t), 16], [X(t), 24 + LAB3_ARMS.length * 30]]} />); out.push(<T key={`gl${t}`} x={X(t)} y={11} a={t === 1 ? 'end' : 'middle'} c={ink.muted}>{['0', '.5', '1'][t * 2]}</T>); });
        LAB3_ARMS.forEach((a, i) => {
          const y = 30 + i * 30, c = a === 'look-up' ? ink.muted : ink.map;
          out.push(<T key={`n${i}`} x={4} y={y + 8} a="start" c={c}>{a}</T>);
          const med = med10(b.arms[a].corr.all);
          out.push(<R key={`b${i}`} x={x0} y={y} w={X(med) - x0} h={6} c={c} fill="none" sw={1.2} r={0} />);
          out.push(<R key={`e${i}`} x={x0} y={y + 8} w={X(s.arms[a].corr.median) - x0} h={6} c={c} fill={c} sw={1} r={0} />);
          out.push(<T key={`v${i}`} x={x1 + 6} y={y + 14} a="start" c={c}>{f3(s.arms[a].corr.median)}</T>);
        });
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Map errors" options={MAPS.slice(1)} value={cond} onChange={setCond} />
    </FlowControls>
    <FlowReadout>With the map <strong>{MAPS.find(m => m[0] === cond)[1]}</strong>, map + resting rates reaches a median correlation of <strong>{f3(s.arms['map + rates'].corr.median)}</strong> (exact map, same worlds: {f3(med10(b.arms['map + rates'].corr.all))}); with half the cells’ rates <strong>{f3(s.arms['map + half rates'].corr.median)}</strong>; the bare map {f3(s.arms['bare map'].corr.median)}.</FlowReadout>
  </FlowLab>;
}
