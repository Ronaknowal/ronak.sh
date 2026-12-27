import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, T, Tc, sub } from './MaterialsShared.jsx';
import { acc, sig, SpectraCanvas } from './MaterialsFigures.jsx';
import { lab } from '../../../data/materials-results.js';
import { weltman } from '../../../data/materials-sources.js';

/* Labs of the lesson Neural Interface Materials, Mechanics and Foreign-Body Response.
 *
 * Lab 1 computes the slip exactly in the browser, with the same basis and boundary conditions as
 * bend.py (check_claims.py compares the two at the table's points).
 * Lab 2 shows spectra saved by readings.py (`python readings.py lab`): it computes nothing itself. */

/* ------------------------------------------------------------------ the exact slip (as bend.py) */

function basis(u) {
  const e = Math.exp(u), c = Math.cos(u), s = Math.sin(u), ei = Math.exp(-u);
  return [
    [e * c, e * s, ei * c, ei * s],
    [e * (c - s), e * (s + c), ei * (-c - s), ei * (-s + c)],
    [-2 * e * s, 2 * e * c, 2 * ei * s, -2 * ei * c],
    [-2 * e * (s + c), 2 * e * (c - s), 2 * ei * (c - s), 2 * ei * (s + c)],
  ];
}
function solve4(A, b) {
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < 4; i++) {
    let p = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = 0; r < 4; r++) {
      if (r === i) continue;
      const f = M[r][i] / M[i][i];
      for (let c = i; c < 5; c++) M[r][c] -= f * M[i][c];
    }
  }
  return M.map((row, i) => row[4] / row[i]);
}
/** slip / delta_b at u = x / l_bend for a shank of L = l_s / l_bend; beyond L = 30 the semi-infinite answer. */
export function slipShape(L) {
  if (L > 30) return u => Math.exp(-u) * (Math.cos(u) + Math.sin(u));
  const b0 = basis(0), bL = basis(L);
  const coef = solve4([b0[0], b0[1], bL[2], bL[3]], [1, 0, 0, 0]);
  return u => { const F = basis(u)[0]; return coef.reduce((acc0, k, i) => acc0 + k * F[i], 0); };
}
export function meanSlip(L, m = 2000) {
  const f = slipShape(L);
  let sum = 0;
  for (let i = 0; i <= m; i++) sum += (i === 0 || i === m ? 0.5 : 1) * f(L * i / m);
  return sum / m;
}

/* ------------------------------------------------------------------ lab 1: bend with the brain */

const MATERIALS = [
  ['silicon', 'silicon 179 GPa', 179e9, 'rect'],
  ['polyimide', 'polyimide 2.5 GPa', 2.5e9, 'rect'],
  ['soft', 'soft polymer 6 MPa', 6e6, 'rect'],
  ['carbon', 'carbon fibre 234 GPa', 234e9, 'round'],
  ['tungsten', 'tungsten 411 GPa', 411e9, 'round'],
];
const BRAINS = [['about 1 kPa', 1e3, undefined], ['0.1 MPa', 1e5, '6 3']];
const mm = v => `${Number((v * 1e3).toPrecision(3))} mm`;

export function BendLab() {
  const [mat, setMat] = useState('polyimide'), [h, setH] = useState(15), [b, setB] = useState(100), [len, setLen] = useState(2), [tether, setTether] = useState('yes');
  const [, , Y, shape] = MATERIALS.find(m => m[0] === mat);
  const J = shape === 'rect' ? (b * 1e-6) * (h * 1e-6) ** 3 / 12 : Math.PI * (h * 1e-6) ** 4 / 64;
  const ls = len * 1e-3, YJ = Y * J, kTip = 3 * YJ / ls ** 3;
  const P07 = Math.PI ** 2 * YJ / (0.7 * ls) ** 2 * 1e3, P2 = Math.PI ** 2 * YJ / (2 * ls) ** 2 * 1e3;
  const rows = BRAINS.map(([name, Yt, dash]) => {
    const lb = (4 * YJ / Yt) ** 0.25, L = ls / lb, f = slipShape(L);
    return { name, dash, lb, L, f, mean: tether === 'yes' ? meanSlip(L) : 0 };
  });
  const size = shape === 'rect' ? `${h} × ${b} µm` : `${h} µm across`;
  const label = `Slip along a ${mat} shank, ${size}, ${len} mm long, ${tether === 'yes' ? 'tethered to the skull' : 'not tethered'}, as a share of the brain's movement, for the two reported brain moduli. `
    + rows.map(r => `${r.name}: bending length ${mm(r.lb)}, mean slip ${acc(r.mean)}`).join('; ') + '.';
  return <FlowLab id="mat-bend-lab" label="Bend with the brain">
    <Canvas label={label} max={330} height={190} fit>
      {E => {
        const out = [], left = 40, right = E - 10, top = 10, bottom = 150;
        const x = f => left + (right - left) * f, y = v => bottom - (bottom - top) * (v + 0.3) / 1.3;
        [-0.25, 0, 0.5, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`t${v}`} x={left - 5} y={y(v) + 4} a="end" c={ink.axis}>{String(v).replace('-', '−')}</T>);
        });
        rows.forEach(r => {
          const pts = [];
          for (let i = 0; i <= 120; i++) pts.push([x(i / 120), y(tether === 'yes' ? r.f(r.L * i / 120) : 0)]);
          out.push(<L key={r.name} plain c={ink.probe} sw={1.8} dash={r.dash} p={pts} />);
        });
        [0, 1].forEach(f => out.push(<Tc key={`x${f}`} x={x(f)} y={bottom + 14} lo={1} hi={E - 1} c={ink.axis}>{f === 0 ? 'tether' : 'tip'}</Tc>));
        out.push(<T key="yl" x={right} y={bottom + 32} a="end" c={ink.muted}>{sub('slip ÷ δ', 'b', ' along the shank')}</T>);
        return out;
      }}
    </Canvas>
    <Key items={BRAINS.map(([name, , dash]) => ({ name: `brain ${name}`, line: true, dash, c: ink.probe }))} />
    <FlowControls>
      <FlowChoice label="Material" options={MATERIALS.map(m => [m[0], m[1]])} value={mat} onChange={setMat} />
      <FlowSlider name={shape === 'rect' ? 'Thickness' : 'Diameter'} value={h} min={5} max={60} step={5} onChange={setH} format={v => `${v} µm`} />
      {shape === 'rect' && <FlowSlider name="Width" value={b} min={20} max={200} step={20} onChange={setB} format={v => `${v} µm`} />}
      <FlowSlider name="Length" value={len} min={1} max={4} step={0.5} onChange={setLen} format={v => `${v} mm`} />
      <FlowChoice label="Tethered to the skull" options={[['yes', 'yes'], ['no', 'no']]} value={tether} onChange={setTether} />
    </FlowControls>
    <FlowReadout>
      {tether === 'no'
        ? <>Not tethered, the shank rides with the brain in this picture: no slip anywhere, whatever it is made of (density and inertia are left out). Tip stiffness {sig(kTip)} N/m; buckling load {sig(P07)} mN clamped-pinned.</>
        : <>Bending length <strong>{mm(rows[0].lb)}</strong> at about 1 kPa and <strong>{mm(rows[1].lb)}</strong> at 0.1 MPa; the shank is {rows[0].L.toFixed(2)} and {rows[1].L.toFixed(2)} bending lengths long; mean slip <strong>{acc(rows[0].mean)}</strong> and <strong>{acc(rows[1].mean)}</strong> of the brain’s movement. Tip stiffness <strong>{sig(kTip)} N/m</strong>; buckling load {sig(P07)} mN clamped-pinned, {sig(P2)} mN clamped-free, against {weltman.penSilicon[0]}–{weltman.penSilicon[1]} mN reported to enter rat cortex with probes of 50 µm and more.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 2: read the spectrum */

const ENC = [[0, 'none'], [100e3, '100 kΩ'], [300e3, '300 kΩ']];
const CRACK = [[0, 'none'], [0.1, '0.1'], [0.5, '0.5'], [1, '1.0']];
const ROUGH = [[1, 'none'], [1.4, '× 1.4'], [1.8, '× 1.8']];
const pct = v => `${v >= 0 ? '+' : '−'}${Math.abs(100 * v).toFixed(0)}\u00a0%`;

export function SpectrumLab() {
  const [enc, setEnc] = useState(100e3), [crack, setCrack] = useState(0), [rough, setRough] = useState(1);
  const st = lab.states.find(s => s.enc === enc && s.crack === crack && s.rough === rough);
  const i10 = 0, i1k = lab.freqs.findIndex(v => Math.abs(v - 1000) < 1e-6);
  const d10 = st.mag[i10] / lab.day_one.mag[i10] - 1, d1k = st.mag[i1k] / lab.day_one.mag[i1k] - 1;
  const nothing = enc === 0 && crack === 0 && rough === 1;
  const curves = [{ name: 'day one', mag: lab.day_one.mag, c: ink.neutral }, { name: 'now', mag: st.mag, c: ink.probe, dash: '6 3', sw: 2.2 }];
  const label = `Impedance against frequency for one simulated electrode, on day one and now, with encapsulation ${ENC.find(e => e[0] === enc)[1]}, crack ${CRACK.find(c => c[0] === crack)[1]} tip areas, roughening ${ROUGH.find(r => r[0] === rough)[1]}. `
    + `At 10 Hz ${sig(st.mag[i10] / 1e3)} kilohms (${pct(d10)} against day one), at 1 kHz ${sig(st.mag[i1k] / 1e3)} kilohms (${pct(d1k)}).`;
  return <FlowLab id="mat-spectrum-lab" label="Read the spectrum">
    <SpectraCanvas curves={curves} label={label} height={230} />
    <Key items={curves.map(c => ({ name: c.name, line: true, dash: c.dash, c: c.c }))} />
    <FlowControls>
      <FlowChoice label="Encapsulation" options={ENC} value={enc} onChange={setEnc} />
      <FlowChoice label="Crack (tip areas)" options={CRACK} value={crack} onChange={setCrack} />
      <FlowChoice label="Site roughening" options={ROUGH} value={rough} onChange={setRough} />
    </FlowControls>
    <FlowReadout>
      {nothing
        ? <>Nothing has changed: the two curves are the same line.</>
        : <>At 10 Hz: <strong>{sig(st.mag[i10] / 1e3)} kΩ</strong>, {pct(d10)} against day one. At 1 kHz: <strong>{sig(st.mag[i1k] / 1e3)} kΩ</strong>, {pct(d1k)}. {crack > 0 ? 'There is a crack' : 'There is no crack'}; the 1 kHz value is {d1k < 0 ? 'below' : 'not below'} its day-one value{crack > 0 && d1k >= 0 ? ', so the 1 kHz habit would miss it here' : crack === 0 && d1k < 0 ? ', so the 1 kHz habit would call a crack that is not there' : ''}.</>}
    </FlowReadout>
  </FlowLab>;
}
