import { useMemo, useState } from 'react';
import results from '../../data/model-merging-results.js';
import { hue, fix, Figure, Graph, Arrow, Controls, Range, Choice } from './ModelMergingShared.jsx';
import { S } from './ModelMergingFigures.jsx';

/* ---------------------------------------------------------------- TIES ---------- */

/** Four task vectors over twelve parameters, in units of 0.001. Columns are task vectors. */
export const TIES_VECTORS = [
  [9, -2, 4, -7, 1, 6, -3, 8, 2, -1, 5, -4],
  [7, 3, -5, -6, 2, -1, 4, 6, -2, 1, -10, 3],
  [-8, 1, 6, 2, -1, 5, -6, -2, 3, 7, 4, 1],
  [2, -9, 3, -1, 6, -4, 5, 1, -7, -3, 2, 6],
];

/** TIES on small integer vectors: trim to the `keep` largest magnitudes per vector, elect, disjoint mean. */
export function tiesColumns(vectors, keep, rule) {
  const kept = vectors.map(v => {
    const order = v.map((x, i) => [Math.abs(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const on = new Set(order.slice(0, keep).map(o => o[1]));
    return v.map((x, i) => (on.has(i) ? x : 0));
  });
  return vectors[0].map((_, p) => {
    const col = kept.map(v => v[p]);
    const mass = Math.sign(col.reduce((s, x) => s + x, 0));
    const votes = col.reduce((s, x) => s + Math.sign(x), 0);
    const count = col.every(x => x === 0) ? 0 : votes >= 0 ? 1 : -1;
    const sign = rule === 'mass' ? mass : count;
    const agree = col.filter(x => x !== 0 && Math.sign(x) === sign);
    const merged = agree.length ? agree.reduce((s, x) => s + x, 0) / agree.length : 0;
    return { col, mass, count, sign, agree: agree.length, merged };
  });
}

const cellFill = v => (v === 0 ? 'none' : v > 0 ? `${hue.pos}${Math.round(20 + 9 * Math.min(9, Math.abs(v))).toString(16)}` : `${hue.neg}${Math.round(20 + 9 * Math.min(9, Math.abs(v))).toString(16)}`);
const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '0');
const num = (v, d = 0) => (Math.abs(v) < 0.5 * 10 ** -d ? '0' : (v > 0 ? '' : '−') + Math.abs(v).toFixed(d));
/** Measured entries in units of 0.001: two decimals below 10, one below 100, none above. */
const dnum = v => num(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2);

export function MmTies() {
  const [keep, setKeep] = useState(6);
  const [rule, setRule] = useState('mass');
  const [lam, setLam] = useState(1);
  const cols = useMemo(() => tiesColumns(TIES_VECTORS, keep, rule), [keep, rule]);
  const disagree = cols.map((c, i) => (c.mass !== c.count ? `p${i + 1}` : null)).filter(Boolean);
  const conflicts = cols.reduce((s, c) => s + c.col.filter(x => x !== 0 && Math.sign(x) !== c.sign).length, 0);
  const W = 44, x0 = 40, y0 = 52, H = 25;
  const heads = [['τ1', hue.axis], ['τ2', hue.axis], ['τ3', hue.axis], ['τ4', hue.axis], ['mass', rule === 'mass' ? '#ffffff' : hue.muted], ['count', rule === 'count' ? '#ffffff' : hue.muted], ['τm', hue.merge], ['λτm', hue.merge]];
  return <Figure id="ties-lab">
    <Graph label="TIES on four task vectors over twelve parameters: trimmed entries, elected signs, disjoint mean and scaled result" width={400} height={y0 + 12 * H + 30}>
      <text x={x0 + 2 * W} y={16} textAnchor="middle">task vectors (×0.001)</text>
      <text x={x0 + 5 * W} y={16} textAnchor="middle">elected sign</text>
      <text x={x0 + 7 * W} y={16} textAnchor="middle" fill={hue.merge}>merged</text>
      {heads.map(([h, tone], i) => <text key={h} x={x0 + i * W + W / 2} y={40} textAnchor="middle" fill={tone}>{h === 'τm' ? <>τ<S>m</S></> : h === 'λτm' ? <>λτ<S>m</S></> : h.startsWith('τ') ? <>τ<S>{h[1]}</S></> : h}</text>)}
      {cols.map((c, p) => {
        const y = y0 + p * H;
        return <g key={p}>
          <text x={x0 - 6} y={y + 17} textAnchor="end">p{p + 1}</text>
          {TIES_VECTORS.map((v, t) => {
            const on = c.col[t] !== 0, out = on && Math.sign(c.col[t]) !== c.sign;
            return <g key={t}>
              <rect x={x0 + t * W + 1} y={y + 1} width={W - 2} height={H - 2} fill={on ? cellFill(v[p]) : 'none'} stroke={on ? (out ? hue.B : '#5a5e6c') : '#3a3d49'} strokeWidth={out ? 2 : 1} strokeDasharray={on ? undefined : '3 3'} />
              <text className="mm-in" x={x0 + t * W + W / 2} y={y + 17} textAnchor="middle" fill={on ? '#eef0f6' : hue.muted} textDecoration={out ? 'line-through' : undefined}>{num(v[p])}</text>
            </g>;
          })}
          {[c.mass, c.count].map((s, k) => <text key={k} x={x0 + (4 + k) * W + W / 2} y={y + 17} textAnchor="middle" fill={(k === 0) === (rule === 'mass') ? '#ffffff' : hue.muted}>{sgn(s)}</text>)}
          {c.mass !== c.count && <rect x={x0 + 4 * W + 2} y={y + 2} width={2 * W - 4} height={H - 4} fill="none" stroke="#ffc266" strokeWidth="1.5" />}
          <text x={x0 + 6 * W + W / 2} y={y + 17} textAnchor="middle" fill={hue.merge}>{num(c.merged, 1)}</text>
          <text x={x0 + 7 * W + W / 2} y={y + 17} textAnchor="middle" fill={hue.merge}>{num(lam * c.merged, 1)}</text>
        </g>;
      })}
      <text x={4} y={y0 + 12 * H + 22}>dashed: trimmed · rose outline, struck: wrong sign</text>
    </Graph>
    <Controls reset={() => { setKeep(6); setRule('mass'); setLam(1); }}>
      <Range label="entries kept per task vector" value={keep} min={1} max={12} onChange={setKeep} display={v => `${v} of 12`} />
      <Choice legend="Elect the sign by" value={rule} onChange={setRule} options={[['mass', 'total mass (sign of the sum)'], ['count', 'count of votes']]} />
      <Range label="λ" value={lam} min={0.5} max={2} step={0.1} onChange={setLam} display={v => v.toFixed(1)} />
    </Controls>
    <p className="mm-readout" aria-live="polite">Kept {keep * 4} of 48 entries; {conflicts} kept {conflicts === 1 ? 'entry disagrees' : 'entries disagree'} with the elected sign and {conflicts === 1 ? 'is' : 'are'} left out. The two election rules differ at {disagree.length ? disagree.join(', ') : 'no parameter'} (amber outline).</p>
  </Figure>;
}

/* ---------------------------------------------------------------- DARE ---------- */

const DROPS = results.dare.drops;
const SETS = {
  small: { key: 'small steps (lr 0.01, 10 epochs)', name: 'small-step fine-tune', dash: undefined },
  large: { key: 'large steps (lr 0.1, 40 epochs)', name: 'large-step fine-tune', dash: '7 5' },
};

/** Small deterministic generator (mulberry32) so a mask is reproducible from its draw number. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function dareMask(n, p, draw) {
  const r = rng(1000 + draw);
  return Array.from({ length: n }, () => r() >= p);
}

const MASKS = 20000;
export function MmDare() {
  const [pi, setPi] = useState(5);
  const [set, setSet] = useState('small');
  const [draw, setDraw] = useState(1);
  const p = DROPS[pi];
  const deltas = results.dare[SETS[set].key].first_entries_layer2_row0.map(v => v * 1000);
  const mask = dareMask(deltas.length, p, draw);
  const after = deltas.map((d, i) => (mask[i] ? d / (1 - p) : 0));
  const sum = a => a.reduce((s, v) => s + v, 0);
  const avgSum = useMemo(() => {
    const r = rng(7);
    let total = 0;
    for (let k = 0; k < MASKS; k++) for (const d of deltas) if (r() >= p) total += d / (1 - p);
    return total / MASKS;
  }, [set, p]); // eslint-disable-line react-hooks/exhaustive-deps
  const cw = 47, x0 = 26;
  const strip = (vals, y, label, tone, dropped) => <g>
    <text x={4} y={y - 8} fill={tone}>{label}</text>
    {vals.map((v, i) => {
      const cx = x0 + (i % 8) * cw, cy = y + Math.floor(i / 8) * 28;
      const off = dropped && !mask[i];
      return <g key={i}>
        <rect x={cx} y={cy} width={cw - 3} height={25} fill={off ? 'none' : cellFill(Math.sign(v) * Math.min(9, Math.abs(v) * 2))} stroke={off ? '#5a5e6c' : '#6f7383'} strokeDasharray={off ? '3 3' : undefined} />
        <text className="mm-in" x={cx + (cw - 3) / 2} y={cy + 18} textAnchor="middle" fill={off ? hue.muted : '#eef0f6'}>{off ? '0' : dnum(v)}</text>
      </g>;
    })}
  </g>;
  const c = results.dare, px = i => 56 + i * 45, py = v => 410 - v * 120;
  return <Figure id="dare-lab">
    <Graph label="DARE on 24 measured task-vector entries before and after drop and rescale, with measured accuracy against drop rate" width={400} height={470}>
      {strip(deltas, 30, 'task-vector entries (×0.001)', hue.A, false)}
      {strip(after, 150, `after DARE: kept × 1/(1 − ${p})`, hue.merge, true)}
      <text x={56} y={266}>rotated validation accuracy (programme, 5 masks)</text>
      {[0, 0.5, 1].map(v => <g key={v}>
        <line x1={56} x2={376} y1={py(v)} y2={py(v)} stroke="#3a3d49" />
        <text x={48} y={py(v) + 5} textAnchor="end">{v}</text>
      </g>)}
      {DROPS.map((d, i) => <text key={d} x={px(i)} y={434} textAnchor="middle" fill={i === pi ? '#ffffff' : '#e4e7ef'}>{d}</text>)}
      <text x={216} y={458} textAnchor="middle">drop rate p</text>
      <line x1={px(pi)} x2={px(pi)} y1={276} y2={414} stroke="#ffffff" strokeWidth="1.5" strokeDasharray="4 4" />
      {Object.entries(SETS).map(([k, st]) => {
        const runs = c[st.key].rotated_val_accuracy_by_seed;
        const lo = DROPS.map((_, i) => Math.min(...runs.map(r => r[i]))), hi = DROPS.map((_, i) => Math.max(...runs.map(r => r[i])));
        const mean = DROPS.map((_, i) => runs.reduce((s, r) => s + r[i], 0) / runs.length);
        return <g key={k} opacity={k === set ? 1 : 0.55}>
          <polygon points={[...DROPS.map((_, i) => `${px(i)},${py(hi[i])}`), ...DROPS.map((_, i) => `${px(DROPS.length - 1 - i)},${py(lo[DROPS.length - 1 - i])}`)].join(' ')} fill={`${hue.A}26`} />
          <polyline points={mean.map((v, i) => `${px(i)},${py(v)}`).join(' ')} fill="none" stroke={hue.A} strokeWidth={k === set ? 3 : 2} strokeDasharray={st.dash} />
        </g>;
      })}
    </Graph>
    <ul className="mm-key">
      {Object.values(SETS).map(st => <li key={st.name}><svg width="2.4em" height="0.8em" viewBox="0 0 40 10" aria-hidden="true"><line x1="0" x2="40" y1="5" y2="5" stroke={hue.A} strokeWidth="3" strokeDasharray={st.dash} /></svg> {st.name}: mean |δ| {c[st.key].mean_abs_delta}</li>)}
      <li><span className="mm-band" /> lowest to highest of the five masks</li>
    </ul>
    <Controls reset={() => { setPi(5); setSet('small'); setDraw(1); }}>
      <Range label="drop rate p" value={pi} min={0} max={DROPS.length - 1} onChange={setPi} display={i => String(DROPS[i])} />
      <Choice legend="Task vector from the" value={set} onChange={setSet} options={[['small', SETS.small.name], ['large', SETS.large.name]]} />
      <button type="button" onClick={() => setDraw(d => d + 1)}>Draw another mask</button>
    </Controls>
    <p className="mm-readout" aria-live="polite">Mask {draw} keeps <b>{mask.filter(Boolean).length}</b> of 24 entries. Sum of the entries: <b>{fix(sum(deltas), 2)}</b> before, <b>{fix(sum(after), 2)}</b> after this mask, <b>{fix(avgSum, 2)}</b> averaged over {MASKS.toLocaleString('en-GB')} masks (all ×0.001).</p>
  </Figure>;
}

/* ---------------------------------------------------------------- SLERP --------- */

const OMEGA = (110 * Math.PI) / 180;
export function slerpPoint(r, t) {
  const a = [1, 0], b = [r * Math.cos(OMEGA), r * Math.sin(OMEGA)];
  const ca = Math.sin((1 - t) * OMEGA) / Math.sin(OMEGA), cb = Math.sin(t * OMEGA) / Math.sin(OMEGA);
  return [ca * a[0] + cb * b[0], ca * a[1] + cb * b[1]];
}
export const linearPoint = (r, t) => [(1 - t) + t * r * Math.cos(OMEGA), t * r * Math.sin(OMEGA)];
const norm = v => Math.hypot(v[0], v[1]);

export function MmSlerp() {
  const [t, setT] = useState(0.5);
  const [r, setR] = useState(1);
  const sc = 100, O = [190, 262];
  const P = v => [O[0] + sc * v[0], O[1] - sc * v[1]];
  const ts = Array.from({ length: 41 }, (_, i) => i / 40);
  const b = [r * Math.cos(OMEGA), r * Math.sin(OMEGA)];
  const L = linearPoint(r, t), Sl = slerpPoint(r, t);
  const bTip = P(b), bMid = P([0.55 * Math.cos(OMEGA), 0.55 * Math.sin(OMEGA)]);
  const bLab = [bMid[0] - 16 * Math.sin(OMEGA), bMid[1] - 16 * Math.cos(OMEGA)]; // beside the arrow, away from the paths
  const gx = v => 50 + 280 * v, gy = v => 610 - 90 * v;
  const refA = gy(1), refB = gy(r);
  const mid = (refA + refB) / 2;
  const [la, lb] = Math.abs(refA - refB) >= 22 ? [refA, refB] : refA <= refB ? [mid - 11, mid + 11] : [mid + 11, mid - 11];
  return <Figure id="slerp-lab">
    <Graph label="Two vectors at 110 degrees: the straight chord and the SLERP path between them, and the norm along each path" width={400} height={660}>
      <circle cx={O[0]} cy={O[1]} r={sc} fill="none" stroke="#3a3d49" strokeDasharray="4 5" />
      <text x={O[0] - 64} y={O[1] + 100} textAnchor="end" fill={hue.muted}>circle: norm ‖a‖</text>
      <polyline points={ts.map(s => P(linearPoint(r, s)).join(',')).join(' ')} fill="none" stroke="#e4e7ef" strokeWidth="2" strokeDasharray="6 5" />
      <polyline points={ts.map(s => P(slerpPoint(r, s)).join(',')).join(' ')} fill="none" stroke={hue.merge} strokeWidth="2.6" />
      <Arrow x1={O[0]} y1={O[1]} x2={P([1, 0])[0]} y2={O[1]} tone={hue.A} width={2.6} />
      <Arrow x1={O[0]} y1={O[1]} x2={bTip[0]} y2={bTip[1]} tone={hue.B} width={2.6} />
      <text x={P([1, 0])[0] + 8} y={O[1] + 20} fill={hue.A}>a</text>
      <text x={bLab[0]} y={bLab[1] + 5} textAnchor="end" fill={hue.B}>b</text>
      <text x={O[0] - 8} y={O[1] + 20} textAnchor="end">0</text>
      <rect x={P(L)[0] - 6} y={P(L)[1] - 6} width="12" height="12" fill="#e4e7ef" />
      <circle cx={P(Sl)[0]} cy={P(Sl)[1]} r="7" fill={hue.merge} />
      <text x={4} y={402}>norm along each path</text>
      {[0, 1, 2].map(v => <g key={v}><line x1={50} x2={330} y1={gy(v)} y2={gy(v)} stroke="#3a3d49" /><text x={42} y={gy(v) + 5} textAnchor="end">{v}</text></g>)}
      {[0, 0.5, 1].map(v => <text key={v} x={gx(v)} y={634} textAnchor="middle">{v}</text>)}
      <text x={190} y={654} textAnchor="middle">t</text>
      <line x1={50} x2={330} y1={refA} y2={refA} stroke={hue.A} strokeDasharray="3 4" />
      <line x1={50} x2={330} y1={refB} y2={refB} stroke={hue.B} strokeDasharray="3 4" />
      <text x={338} y={la + 5} fill={hue.A}>‖a‖</text>
      <text x={338} y={lb + 5} fill={hue.B}>‖b‖</text>
      <polyline points={ts.map(s => `${gx(s)},${gy(norm(linearPoint(r, s)))}`).join(' ')} fill="none" stroke="#e4e7ef" strokeWidth="2" strokeDasharray="6 5" />
      <polyline points={ts.map(s => `${gx(s)},${gy(norm(slerpPoint(r, s)))}`).join(' ')} fill="none" stroke={hue.merge} strokeWidth="2.6" />
      <line x1={gx(t)} x2={gx(t)} y1={gy(2.2)} y2={gy(0)} stroke="#ffffff" strokeWidth="1.2" strokeDasharray="3 4" />
    </Graph>
    <ul className="mm-key">
      <li><span className="mm-square" style={{ background: '#e4e7ef' }} /> linear: (1 − t)a + tb, dashed path</li>
      <li><span className="mm-dot" /> SLERP, solid violet path</li>
    </ul>
    <Controls reset={() => { setT(0.5); setR(1); }}>
      <Range label="t" value={t} min={0} max={1} step={0.05} onChange={setT} display={v => v.toFixed(2)} />
      <Range label="‖b‖ / ‖a‖" value={r} min={0.5} max={2} step={0.1} onChange={setR} display={v => v.toFixed(1)} />
    </Controls>
    <p className="mm-readout" aria-live="polite">At t = {t.toFixed(2)}: linear norm <b>{fix(norm(L))}</b>, SLERP norm <b>{fix(norm(Sl))}</b>; the parents have norms 1 and {r.toFixed(1)}.</p>
  </Figure>;
}
