import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, R, T } from './PropShared.jsx';
import { Plot, spacingSeries } from './PropPlots.jsx';
import { e3, thin } from '../../../data/propagation-results.js';

/* Labs of the lesson Action Potential Propagation and Myelinated Axon Conduction.  Both are built
 * from the saved finals (e3_spacing_*.json and e5_demyelin_0.json through propagation-results.js);
 * nothing is simulated in the browser. */

const fx = (v, d = 1) => v.toFixed(d).replace('-', '−');

/* ---------------------------------------------------------------- Lab A: the fibre */

export function FibreLab() {
  const [celsius, setC] = useState(12);
  const [dens, setD] = useState(15);
  const [load, setL] = useState(5);
  const [i, setI] = useState(5);
  const row = e3.find(r => r.cell.name === `${celsius} C, channels x${dens}, load x${load}`);
  const sp = row.spacings_um[i], v = row.v[i];
  const s = spacingSeries(row, sp);
  const ih = row.spacings_um.findIndex(x => Math.abs(x - sp / 2) < 1.01);   // a grid spacing that is half of this one, if any
  const half = ih >= 0 ? row.v[ih] : null;
  return <FlowLab id="prop-fibre-lab" label="Speed against node spacing for one wrapped fibre: choose temperature, channel density and node load, then move along the spacings">
    <Plot fit label={`Speed against node spacing at ${celsius} °C, node channels ${dens} times the squid density, node load times ${load}. The chosen spacing, ${sp} micrometres, is marked${v === null ? '; at this spacing the spike does not reach the far end' : `, speed ${fx(v, 2)} metres per second`}. Dashed through it: the square-root ceiling to the left and the fixed-time-per-hop line.`}
      x={{ lo: 25, hi: 3200, log: true, ticks: [25, 100, 400, 1600], name: 'node spacing (µm)' }}
      y={{ lo: 0.5, hi: 20, log: true, ticks: [0.5, 1, 2, 5, 10, 20], name: 'speed (m/s)' }}
      series={[{ pts: s.model, c: ink.Na, marks: true, size: 2.4 }, ...(v === null ? [] : [{ pts: s.hop, c: ink.warn, dash: '2 3', sw: 1.4 }, { pts: s.ceil, c: ink.My, dash: '4 2', sw: 1.6 }, { pts: [[sp, v]], c: ink.text, marks: true, marksOnly: true, size: 4.5, hollow: true }])]} height={180} />
    <Key items={[{ name: 'model speed', c: ink.Na }, { name: 'square-root ceiling', c: ink.My, line: true, dash: '4 2' }, { name: 'fixed time per hop', c: ink.warn, line: true, dash: '2 3' }]} />
    <FlowControls>
      <FlowChoice label="Temperature" options={[[12, '12 °C'], [28, '28 °C']]} value={celsius} onChange={setC} />
      <FlowChoice label="Node channels" options={[[5, '×5'], [15, '×15'], [50, '×50']]} value={dens} onChange={setD} />
      <FlowChoice label="Node load" options={[[2, '×2'], [5, '×5'], [20, '×20']]} value={load} onChange={setL} />
      <FlowSlider name="Node spacing (µm)" value={i} min={0} max={row.spacings_um.length - 1} step={1} onChange={x => setI(Math.round(x))} format={x => String(row.spacings_um[Math.round(x)])} />
    </FlowControls>
    <FlowReadout>
      {v === null ? <>At {sp} µm the spike <strong>does not reach</strong> the far end: block.</> : <>At {sp} µm: <strong>{fx(v, 2)} m/s</strong>, {fx(sp / v, 1)} µs per hop.</>}
      {row.max_slope === null ? <>{' '}This fibre conducted at <strong>no spacing</strong> in our runs: the warm, sparse, heavily loaded node cannot fire the next.</> : <>{' '}Best spacing in this fibre: <strong>{row.best_spacing_um} µm</strong>; steepest slope of log speed on log spacing: <strong>{(Math.ceil(row.max_slope * 1000 - 1e-9) / 1000).toFixed(3)}</strong> (the ceiling is 0.5).</>}
      {v !== null && half !== null && <> At half the spacing ({row.spacings_um[ih]} µm) the speed is × {fx(half / v, 3)} of this, against at least × {fx(Math.SQRT1_2, 3)} allowed by the ceiling.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: thin one internode */

export function ThinLab() {
  const [spacing, setSpacing] = useState(329);
  const [load, setLoad] = useState(3);
  const [k, setK] = useState(3);
  const row = thin.find(r => r.L === spacing && r.load === load);
  const share = row.shares[k], hop = row.hop_us[k], normal = row.hop_us[0];
  const shareText = share >= 0.1 ? `${fx(100 * share, 0)} %` : `${fx(100 * share, 1)} %`;
  return <FlowLab id="prop-thin-lab" label="One internode with a thinner sheath: the hop across it, or block">
    <Canvas fit label={`Three internodes of a wrapped fibre, the middle one with its sheath at ${shareText} of normal. ${hop === null ? 'The spike does not cross it: block.' : `The hop across it takes ${fx(hop, 1)} microseconds against ${fx(normal, 1)} for a normal internode.`}`} height={120} max={300}>
      {E => {
        const out = [], y = 56, x0 = 8, x1 = E - 8, nx = [x0 + 8, x0 + (x1 - x0) / 3, x0 + 2 * (x1 - x0) / 3, x1 - 8];
        const th = s => 2 + 12 * Math.max(0, (Math.log10(s) + 3) / 3);
        out.push(<R key="ax" x={x0} y={y - 5} w={x1 - x0} h={10} c={ink.neutral} r={4} />);
        [0, 1, 2].forEach(j => { const t = th(j === 1 ? share : 1), a = nx[j] + 5, b = nx[j + 1] - 5; out.push(<R key={`u${j}`} x={a} y={y - 5 - t} w={b - a} h={t} c={ink.My} fill={ink.My} o={0.3} r={2} />); out.push(<R key={`d${j}`} x={a} y={y + 5} w={b - a} h={t} c={ink.My} fill={ink.My} o={0.3} r={2} />); });
        nx.forEach((x, j) => out.push(<L key={`n${j}`} plain c={ink.Na} sw={1.6} p={[[x, y - 22], [x, y + 22]]} />));
        out.push(<T key="s" x={(nx[1] + nx[2]) / 2} y={y + 40} c={ink.My}>{`sheath ${shareText} of normal`}</T>);
        out.push(<T key="h" x={(nx[1] + nx[2]) / 2} y={14} c={hop === null ? ink.warn : ink.load}>{hop === null ? 'block' : `hop ${fx(hop, 1)} µs`}</T>);
        out.push(<T key="n" x={(nx[0] + nx[1]) / 2} y={14} c={ink.Na}>{`${fx(normal, 1)} µs`}</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Spacing" options={[[329, '329 µm'], [658, '658 µm']]} value={spacing} onChange={setSpacing} />
      <FlowChoice label="Node load" options={[[1, '×1'], [3, '×3'], [10, '×10']]} value={load} onChange={setLoad} />
      <FlowSlider name="Sheath kept (share of normal)" value={k} min={0} max={row.shares.length - 1} step={1} onChange={x => setK(Math.round(x))} format={x => { const s = row.shares[Math.round(x)]; return s >= 0.1 ? `${fx(100 * s, 0)} %` : `${fx(100 * s, 1)} %`; }} />
    </FlowControls>
    <FlowReadout>
      {hop === null ? <>At {shareText} of the sheath the spike <strong>does not cross</strong>.</> : <>The hop across the thinned internode takes <strong>{fx(hop, 1)} µs</strong>, {fx(hop / normal, 2)} times a normal hop.</>}
      {' '}This fibre conducts down to <strong>{fx(100 * row.block_share, 2)} %</strong> of the sheath (20 °C, channels ×25).
    </FlowReadout>
  </FlowLab>;
}
