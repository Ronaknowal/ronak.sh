import { Canvas, C, Figure, ink, Key, L, Mark, R, sb, T, Units } from './OscShared.jsx';
import { Basket, Pyramidal, pyramidalPoint } from '../anatomy/NeuronTypes.jsx';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { results } from '../../../data/oscillations-results.js';

/* Drawings of the lesson Neural Oscillations & Attention in the Brain, sections 0 to 3.
 * Every drawing is laid out in a fixed frame of W units (a label is 10 units tall) and centred.
 * Traces drawn from data come from the saved final runs (results.F1), run 1. */

export const f3 = v => (v === null || v === undefined || Number.isNaN(v) ? '—' : Number(v).toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));
export const f2 = v => Number(v).toFixed(2).replace(/^(-?)0\./, '$1.').replace('-', '−');
const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const F1row = (mu, sigma) => results.F1.a.find(r => r.mu === mu && r.sigma === sigma);

/** Points of a sine from x0 to x1 (units) with `cycles` cycles. */
const wave = (x0, x1, y, amp, cycles, phase = 0, n = 120) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n; return [x0 + (x1 - x0) * u, y - amp * Math.sin(2 * Math.PI * cycles * u + phase)];
});
/** A data trace scaled into a box. */
const trace = (v, x0, x1, y0, y1, lo, hi) => v.map((q, i) => [x0 + (x1 - x0) * i / (v.length - 1), y1 - (y1 - y0) * (q - lo) / (hi - lo)]);
const W = 240;
const centre = (E, w = W) => (E - w) / 2;

/* --------------------------------------------------------------- opening: the swings */

export function SwingsFigure() {
  return <Figure id="swings"><Canvas label="Two playground swings hang from one crossbar. A parent stands between them and can push both. Wind gusts blow from the left. The crossbar can carry a pull from one swing to the other; the parent pushes both without any link between the swings." max={W} height={150}>
    {E => { const o = centre(E); const X = v => o + v; return <g>
      <L plain c={ink.line} sw={3} p={[[X(20), 22], [X(220), 22]]} />
      <L plain c={ink.line} sw={2} p={[[X(26), 22], [X(14), 128]]} /><L plain c={ink.line} sw={2} p={[[X(214), 22], [X(226), 128]]} />
      <T x={X(120)} y={14} c={ink.neutral}>crossbar: can pull swing to swing</T>
      <L plain c={ink.exc} sw={1.6} p={[[X(70), 22], [X(56), 92]]} /><L plain c={ink.exc} sw={1.6} p={[[X(90), 22], [X(76), 92]]} />
      <R x={X(50)} y={92} w={32} h={6} c={ink.exc} fill={ink.exc} o={0.5} />
      <T x={X(64)} y={112} c={ink.exc}>swing A</T>
      <L plain c={ink.b} sw={1.6} p={[[X(150), 22], [X(164), 92]]} /><L plain c={ink.b} sw={1.6} p={[[X(170), 22], [X(184), 92]]} />
      <R x={X(158)} y={92} w={32} h={6} c={ink.b} fill={ink.b} o={0.5} />
      <T x={X(176)} y={112} c={ink.b}>swing B</T>
      <C x={X(120)} y={70} r={6} c={ink.inh} fill={ink.ground} />
      <L plain c={ink.inh} sw={1.6} p={[[X(120), 76], [X(120), 104]]} />
      <L c={ink.inh} dash="4 3" p={[[X(116), 84], [X(88), 92]]} /><L c={ink.inh} dash="4 3" p={[[X(124), 84], [X(154), 92]]} />
      <T x={X(120)} y={124} c={ink.inh}>parent pushes both</T>
      {[40, 52, 64].map(y => <L key={y} c={ink.muted} sw={1.2} p={[[X(2), y], [X(30), y + 4]]} />)}
      <T x={X(4)} y={142} a="start" c={ink.muted}>gusts: random pushes</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D1: cells, currents, field */

const pyramid = (x, y) => [[x, y - 9], [x + 7, y + 5], [x - 7, y + 5]];
export function FieldFigure() {
  const cyc = 4; // 100 ms at 40 Hz
  return <Figure id="field"><Canvas label="Schematic cortical patch, not to scale, cut across: four excitatory pyramidal cells with their apical dendrites rising to the surface, and two inhibitory basket cells whose axons wrap the pyramidal cell bodies in baskets; a field electrode, a fine wire, among them. Small arrows mark currents on the dendrites at one moment. Below, on one time axis of 100 ms, the field trace oscillates at about 40 Hz and the spikes of the four cells fall mostly near the troughs of the field." max={W} height={262}>
    {E => { const o = centre(E); const X = v => o + v; const k = 0.45, sy = 84, py = [40, 90, 150, 200]; return <g>
      <T x={X(236)} y={12} a="end" c={ink.muted}>not to scale</T>
      <Units><CortexSlab at={{ x: X(4), y: 18 }} width={232} depth={90} white={0} texture={0.5} boundaries={false} vessels={false} /></Units>
      {py.map((x, i) => <Units key={x}><Pyramidal at={{ x: X(x), y: sy + (i % 2) * 4, scale: k }} apical={118} length={30} collaterals={false} stroke={ink.exc} somaFill={ink.exc} /></Units>)}
      {[[65, 0, 1], [175, 2, 3]].map(([x, a, b]) => { const by = sy + 13, t = [a, b].map(j => [(X(py[j]) - X(x)) / k, (sy + (j % 2) * 4 - by) / k]);
        return <Units key={x}><Basket at={{ x: X(x), y: by, scale: k }} targets={t} targetScale={1} drawTargets={false} stroke={ink.inh} axonStroke={ink.inh} /></Units>; })}
      {py.map((x, i) => [0, 1].map(j => { const ty = 44 + (i % 2) * 6; return <L key={`${x}${j}`} c={ink.exc} sw={1.2} p={[[X(x - 13 + 26 * j), ty - 6], [X(x - 3 + 6 * j), ty]]} />; }))}
      <T x={X(40)} y={13} c={ink.exc}>E</T>
      <T x={X(30)} y={122} a="start" c={ink.inh}>I wraps E</T>
      <Units><Microwire at={{ x: X(120), y: 88 }} length={86} bare={8} width={3} /></Units>
      <T x={X(130)} y={122} a="start" c={ink.neutral}>field electrode</T>
      <T x={X(4)} y={136} a="start" c={ink.muted}>small arrows: currents, same moment</T>
      <L plain c={ink.axis} p={[[X(10), 196], [X(230), 196]]} />
      <L plain c={ink.neutral} sw={1.8} p={wave(X(10), X(230), 172, 14, cyc, Math.PI / 2)} />
      <T x={X(10)} y={150} a="start" c={ink.neutral}>field (summed current)</T>
      {[0, 1, 2, 3].map(k => { const tx = X(10 + 220 * (k + 0.5) / cyc); return <g key={k}>
        <L plain c={ink.axis} dash="2 3" p={[[tx, 186], [tx, 244]]} />
        {[0, 1, 2, 3].map(c => (k + c) % 4 !== 3 ? <L key={c} plain c={ink.exc} sw={1.8} p={[[tx + (c - 1.5) * 3, 202 + 9 * c], [tx + (c - 1.5) * 3, 209 + 9 * c]]} /> : null)}
      </g>; })}
      <T x={X(10)} y={258} a="start" c={ink.exc}>spikes of 4 cells: troughs</T>
      <T x={X(230)} y={258} a="end" c={ink.muted}>100 ms</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D2: one cycle as a phase wheel */

export function PhaseWheelFigure() {
  const counts = [2, 4, 9, 14, 12, 7, 3, 1]; // a drawn example, not data
  return <Figure id="wheel"><Canvas label="One cycle of the field unrolled above a circle marked 0, π/2, π and 3π/2. The half of the cycle around the trough is shaded excitable, the other half inhibited. Bars around the circle count spikes per eighth of the cycle: most fall in the excitable half." max={W} height={252}>
    {E => { const o = centre(E); const X = v => o + v; const cx = X(120), cy = 160, r = 40;
      return <g>
        <R x={X(65)} y={18} w={110} h={56} c="none" fill={ink.exc} o={0.12} r={0} />
        <T x={X(120)} y={84} c={ink.exc}>excitable half</T>
        <L plain c={ink.neutral} sw={1.8} p={wave(X(10), X(230), 44, 22, 1, Math.PI / 2)} />
        {[['0', 10], ['π/2', 65], ['π', 120], ['3π/2', 175], ['2π', 230]].map(([s, x]) => <T key={s} x={X(x)} y={12} c={ink.muted}>{s}</T>)}
        <C x={cx} y={cy} r={r} c={ink.axis} fill="none" />
        {counts.map((n, k) => { const a = (k + 0.5) * Math.PI / 4, ux = Math.cos(a), uy = -Math.sin(a);
          return <L key={k} plain c={ink.exc} sw={5} p={[[cx + ux * (r + 2), cy + uy * (r + 2)], [cx + ux * (r + 2 + 2.4 * n), cy + uy * (r + 2 + 2.4 * n)]]} />; })}
        <T x={cx + r + 40} y={cy + 4} a="start" c={ink.muted}>0</T>
        <T x={cx} y={cy - r - 10} c={ink.muted}>π/2</T>
        <T x={cx - r - 42} y={cy + 4} a="end" c={ink.muted}>π</T>
        <T x={cx} y={cy + r + 19} c={ink.muted}>3π/2</T>
        <T x={cx} y={cy + 4} c={ink.neutral}>φ</T>
      </g>; }}
  </Canvas>
  <p className="osc-caption-note">Phase φ in radians; 0 is the field's peak here and π its trough. The counts are a drawn example.</p></Figure>;
}

/* --------------------------------------------------------------- D3: the E/I loop in four steps */

function Pop({ x, y, name, c }) {
  return <g><R x={x - 15} y={y - 13} w={30} h={26} c={c} fill={c} o={0.15} r={4} /><T x={x} y={y + 4} c={c} b>{name}</T></g>;
}
export function LoopFigure() {
  const steps = [[0.8, 0.2, 'E rises'], [0.8, 0.7, 'E drives I'], [0.2, 0.8, 'I silences E'], [0.15, 0.2, 'I decays']];
  return <Figure id="loop"><Canvas label="The E/I loop. Population E excites itself (coupling w EE) and I (w IE); I inhibits E (w EI) and itself (w II); the external drive and noise enter E, noise enters I. Below, four steps of one cycle with the two rates as bars: E rises, E drives I up, I silences E, I decays and E is free again." max={W} height={238}>
    {E => { const o = centre(E); const X = v => o + v; return <g>
      <Pop x={X(70)} y={70} name="E" c={ink.exc} /><Pop x={X(170)} y={70} name="I" c={ink.inh} />
      <L c={ink.exc} p={[[X(86), 62], [X(154), 62]]} /><T x={X(120)} y={56} c={ink.exc}>{sb('w', 'IE')}</T>
      <L plain c={ink.inh} p={[[X(154), 80], [X(88), 80]]} /><L plain c={ink.inh} sw={2.4} p={[[X(88), 74], [X(88), 86]]} />
      <T x={X(120)} y={96} c={ink.inh}>{sb('w', 'EI')}</T>
      <L c={ink.exc} p={[[X(60), 57], [X(52), 38], [X(80), 38], [X(76), 56]]} /><T x={X(66)} y={32} c={ink.exc}>{sb('w', 'EE')}</T>
      <L plain c={ink.inh} p={[[X(160), 57], [X(154), 38], [X(186), 38], [X(180), 55]]} /><L plain c={ink.inh} sw={2.4} p={[[X(176), 56], [X(184), 56]]} />
      <T x={X(170)} y={32} c={ink.inh}>{sb('w', 'II')}</T>
      <L c={ink.neutral} p={[[X(10), 70], [X(54), 70]]} /><T x={X(8)} y={62} a="start" c={ink.neutral}>{sb('μ', 'ext,E')}</T>
      <T x={X(70)} y={112} c={ink.muted}>+ noise</T><T x={X(170)} y={112} c={ink.muted}>+ noise</T>
      {steps.map(([e, i, s], k) => { const x0 = X(6 + 58 * k); return <g key={s}>
        <L plain c={ink.axis} p={[[x0, 192], [x0 + 50, 192]]} />
        <R x={x0 + 8} y={192 - 50 * e} w={12} h={50 * e} c={ink.exc} fill={ink.exc} o={0.6} r={0} />
        <R x={x0 + 30} y={192 - 50 * i} w={12} h={50 * i} c={ink.inh} fill={ink.inh} o={0.6} r={0} />
        <T x={x0 + 14} y={204} c={ink.exc}>E</T><T x={x0 + 36} y={204} c={ink.inh}>I</T>
        <T x={x0 + 25} y={136} c={ink.muted}>{k + 1}</T>
      </g>; })}
      <T x={X(120)} y={222} c={ink.neutral}>1 E rises · 2 E drives I</T>
      <T x={X(120)} y={234} c={ink.neutral}>3 I silences E · 4 I decays</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D4: two ways to ring, the rival, cycles kept */

function spiral(cx, cy, r0, turns, shrink) {
  return Array.from({ length: 160 }, (_, i) => { const u = i / 159, a = 2 * Math.PI * turns * u, r = r0 * Math.exp(-shrink * u); return [cx + r * Math.cos(a), cy - 0.8 * r * Math.sin(a)]; });
}
export function RegimesFigure() {
  const damped = F1row(1.05, 0.1), sustained = F1row(0.8, 0.1);
  // the 200 ms window of run 1 whose envelope varies most (the same window for both traces)
  const start = [0, 100, 200, 300, 400, 500, 600, 700, 800].reduce((best, s) => { const e = damped.envelope.slice(s, s + 200), r = Math.max(...e) - Math.min(...e); return r > best[1] ? [s, r] : best; }, [0, -1])[0];
  const seg = v => v.slice(start, start + 200);
  const lo = Math.min(...seg(damped.trace), ...seg(sustained.trace)), hi = Math.max(...seg(damped.trace), ...seg(sustained.trace));
  return <Figure id="regimes"><Canvas label="Four panels. Damped rhythm: a spiral in the plane of the two rates winds into a point, and noise kicks restart it; its trace has bursts that start and fade. Sustained rhythm: a closed loop that noise jitters; its trace keeps a steady height. The linear resonator: white noise passes a box with two numbers, the pole radius and the angle, and comes out as a peak in the spectrum with an envelope that varies like filtered noise. Cycles kept: two clocks; the damped ring's hand spreads into a fan after about one over the decay rate, the sustained one's drifts slowly." max={W} height={448}>
    {E => { const o = centre(E); const X = v => o + v; return <g>
      <T x={X(60)} y={12} c={ink.b} b>damped</T><T x={X(180)} y={12} c={ink.exc} b>sustained</T>
      <L plain c={ink.axis} p={[[X(12), 92], [X(108), 92]]} /><L plain c={ink.axis} p={[[X(12), 92], [X(12), 20]]} />
      <L plain c={ink.axis} p={[[X(132), 92], [X(228), 92]]} /><L plain c={ink.axis} p={[[X(132), 92], [X(132), 20]]} />
      <T x={X(108)} y={104} a="end" c={ink.muted}>{sb('R', 'E')}</T><T x={X(16)} y={28} a="start" c={ink.muted}>{sb('R', 'I')}</T>
      <T x={X(228)} y={104} a="end" c={ink.muted}>{sb('R', 'E')}</T><T x={X(136)} y={28} a="start" c={ink.muted}>{sb('R', 'I')}</T>
      <L plain c={ink.b} sw={1.4} p={spiral(X(62), 58, 30, 3, 2.6)} />
      <C x={X(62)} y={58} r={2.5} c={ink.b} fill={ink.b} />
      <L c={ink.muted} sw={1.2} p={[[X(64), 60], [X(86), 44]]} /><T x={X(88)} y={42} a="start" c={ink.muted}>kick</T>
      <L plain close c={ink.exc} sw={1.6} p={Array.from({ length: 80 }, (_, i) => { const a = 2 * Math.PI * i / 80; return [X(180) + 30 * Math.cos(a) + 1.5 * Math.sin(9 * a), 58 - 22 * Math.sin(a)]; })} />
      <T x={X(180)} y={62} c={ink.exc}>loop</T>
      <L plain c={ink.b} sw={1.2} p={trace(seg(damped.trace), X(8), X(112), 112, 150, lo, hi)} />
      <L plain c={ink.exc} sw={1.2} p={trace(seg(sustained.trace), X(128), X(232), 112, 150, lo, hi)} />
      <T x={X(60)} y={164} c={ink.muted}>bursts start, fade</T><T x={X(180)} y={164} c={ink.muted}>steady height</T>
      <T x={X(120)} y={178} c={ink.muted}>{sb('R', 'E', ' over 200 ms, run 1 (simulated)')}</T>
      <L plain c={ink.axis} p={[[X(4), 190], [X(236), 190]]} />
      <T x={X(120)} y={206} c={ink.rival} b>the linear resonator (the rival)</T>
      {Array.from({ length: 30 }, (_, i) => <L key={i} plain c={ink.muted} sw={1} p={[[X(8 + i * 1.5), 232], [X(8 + i * 1.5), 232 - 8 * Math.sin(i * 7.3)]]} />)}
      <T x={X(40)} y={252} c={ink.muted}>white noise</T>
      <L c={ink.rival} p={[[X(56), 232], [X(80), 232]]} />
      <R x={X(80)} y={212} w={74} h={40} c={ink.rival} />
      <T x={X(117)} y={228} c={ink.rival}>AR(2)</T><T x={X(117)} y={244} c={ink.rival}>2 numbers</T>
      <L c={ink.rival} p={[[X(154), 232], [X(172), 232]]} />
      <L plain c={ink.rival} sw={1.6} p={Array.from({ length: 50 }, (_, i) => [X(176 + i), 246 - 26 * Math.exp(-(((i - 25) / 6) ** 2)) - 3])} />
      <T x={X(201)} y={258} c={ink.muted}>a peak</T>
      <T x={X(120)} y={276} c={ink.muted}>pole radius and angle; envelope</T>
      <T x={X(120)} y={289} c={ink.muted}>CV √(4/π − 1) ≈ 0.523</T>
      <L plain c={ink.axis} p={[[X(4), 300], [X(236), 300]]} />
      <T x={X(120)} y={316} c={ink.neutral} b>cycles kept</T>
      {[[60, ink.b, 1.2, sb('fan after 1/γ', 'd')], [180, ink.exc, 0.25, 'slow drift']].map(([cx, c, spread, s]) => <g key={cx}>
        <C x={X(cx)} y={364} r={34} c={ink.axis} fill="none" />
        {[-2, -1, 0, 1, 2].map(k => { const a = Math.PI / 2 - k * spread * 0.45; return <L key={k} plain c={c} sw={k ? 1 : 2} p={[[X(cx), 364], [X(cx) + 30 * Math.cos(a), 364 - 30 * Math.sin(a)]]} />; })}
        <T x={X(cx)} y={414} c={c}>{s}</T>
      </g>)}
      <T x={X(120)} y={432} c={ink.muted}>hands: phase of many repeats;</T>
      <T x={X(120)} y={444} c={ink.muted}>right: with weak noise</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- P1: envelope CV by noise */

export function EnvelopePlot() {
  const sigmas = [0.05, 0.1, 0.2, 0.3], drives = [[0.8, ink.exc, 'circle'], [0.95, ink.exc, 'triangle'], [1.05, ink.b, 'circle'], [1.2, ink.b, 'triangle']];
  return <Figure id="envelope-plot"><Canvas label="Envelope CV of every run (20 per setting) against noise SD for the two sustained drives (amber) and the two damped drives (blue), with the linear resonator's medians (salmon crosses) and the Gaussian value 0.523 as a line." max={W} height={208}>
    {E => { const o = centre(E); const X = v => o + v; const x0 = X(34), x1 = X(232), y0 = 12, y1 = 170;
      const Y = v => y1 - (y1 - y0) * v / 0.8;
      return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 0.2, 0.4, 0.6, 0.8].map(v => <g key={v}><L plain c={ink.axis} p={[[x0 - 3, Y(v)], [x0, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v ? f2(v).replace(/0$/, '') : '0'}</T></g>)}
        <L plain c={ink.rival} dash="3 3" p={[[x0, Y(0.5227)], [x1, Y(0.5227)]]} />
        {sigmas.map((s, i) => { const cx = x0 + (x1 - x0) * (i + 0.5) / 4; return <g key={s}>
          <T x={cx} y={y1 + 14} c={ink.muted}>{String(s).replace('0.', '.')}</T>
          {drives.map(([mu, c, shape], j) => F1row(mu, s).env_cv.map((v, k) => <Mark key={`${j}-${k}`} x={cx - 18 + 12 * j} y={Y(v)} shape={shape} c={c} size={2.2} hollow={j % 2 === 1} />))}
          {drives.map(([mu], j) => <Mark key={`r${j}`} x={cx - 18 + 12 * j} y={Y(median(F1row(mu, s).rival_env_cv))} shape="cross" c={ink.rival} size={2.6} />)}
        </g>; })}
        <T x={(x0 + x1) / 2} y={y1 + 30} c={ink.muted}>noise SD (no unit)</T>
        <T x={x0 + 4} y={y0 + 4} a="start" c={ink.muted}>envelope CV</T>
      </g>; }}
  </Canvas>
  <Key items={[{ name: 'sustained, drive 0.8', shape: 'circle', c: ink.exc }, { name: 'sustained, drive 0.95', shape: 'triangle', c: ink.exc, hollow: true },
    { name: 'damped, drive 1.05', shape: 'circle', c: ink.b }, { name: 'damped, drive 1.2', shape: 'triangle', c: ink.b, hollow: true },
    { name: 'linear resonator fitted to each (median)', shape: 'cross', c: ink.rival }, { name: 'Gaussian value 0.523', line: true, c: ink.rival, dash: '3 3' }]} /></Figure>;
}

/* --------------------------------------------------------------- D5 + P2: two dials and the frequency */

export function DialsFigure() {
  const rows = results.F1.b.filter(r => r.tau_I === 4);
  const tauRows = mu => results.F1.b.filter(r => r.mu === mu).sort((a, b) => a.tau_I - b.tau_I);
  return <Figure id="dials"><Canvas label="Top: the E/I loop with a dial on the external drive and a dial on inhibition's time constant, both pointing to frequency. Bottom left: median peak frequency of 20 runs against drive, filled marks where the network is damped (rings), hollow where it is sustained. Bottom right: peak frequency against inhibition's time constant at drives 0.8 and 1.05." max={W} height={300}>
    {E => { const o = centre(E); const X = v => o + v;
      const px0 = X(30), px1 = X(140), py0 = 110, py1 = 250, fy = v => py1 - (py1 - py0) * (v - 10) / 50;
      const dx = v => px0 + (px1 - px0) * (v - 0.7) / 0.75;
      const tx0 = X(168), tx1 = X(232), tx = v => tx0 + (tx1 - tx0) * (v - 2.6) / 3.8;
      return <g>
        <Pop x={X(90)} y={38} name="E" c={ink.exc} /><Pop x={X(150)} y={38} name="I" c={ink.inh} />
        <L c={ink.exc} p={[[X(106), 32], [X(134), 32]]} /><L plain c={ink.inh} p={[[X(134), 46], [X(108), 46]]} /><L plain c={ink.inh} sw={2.4} p={[[X(108), 41], [X(108), 51]]} />
        <C x={X(30)} y={38} r={10} c={ink.neutral} fill="none" /><L plain c={ink.neutral} sw={2} p={[[X(30), 38], [X(36), 30]]} />
        <L c={ink.neutral} p={[[X(42), 38], [X(74), 38]]} /><T x={X(30)} y={62} c={ink.neutral}>drive</T>
        <C x={X(210)} y={38} r={10} c={ink.inh} fill="none" /><L plain c={ink.inh} sw={2} p={[[X(210), 38], [X(204), 30]]} />
        <L c={ink.inh} dash="3 3" p={[[X(198), 40], [X(166), 40]]} /><T x={X(210)} y={62} c={ink.inh}>{sb('τ', 'I')}</T>
        <T x={X(120)} y={82} c={ink.neutral}>both set the frequency</T>
        <L plain c={ink.axis} p={[[px0, py0], [px0, py1], [px1, py1]]} />
        {[20, 30, 40, 50].map(v => <g key={v}><L plain c={ink.axis} p={[[px0 - 3, fy(v)], [px0, fy(v)]]} /><T x={px0 - 5} y={fy(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
        {[0.8, 1.0, 1.2, 1.4].map(v => <T key={v} x={dx(v)} y={py1 + 13} c={ink.muted}>{v.toFixed(1)}</T>)}
        {rows.map(r => <Mark key={r.mu} x={dx(r.mu)} y={fy(median(r.f_peak))} c={r.kind === 'ring' ? ink.b : ink.exc} size={2.6} hollow={r.kind !== 'ring'} />)}
        <T x={(px0 + px1) / 2} y={py1 + 27} c={ink.muted}>{sb('drive μ', 'ext,E')}</T>
        <T x={px0 + 2} y={py0 - 6} a="start" c={ink.muted}>peak (Hz)</T>
        <L plain c={ink.axis} p={[[tx0, py0], [tx0, py1], [tx1, py1]]} />
        {[3, 4, 5, 6].map(v => <T key={v} x={tx(v)} y={py1 + 13} c={ink.muted}>{v}</T>)}
        {[0.8, 1.05].map(mu => tauRows(mu).map(r => <Mark key={`${mu}-${r.tau_I}`} x={tx(r.tau_I)} y={fy(median(r.f_peak))} shape={mu === 0.8 ? 'square' : 'diamond'} c={r.kind === 'ring' ? ink.b : ink.exc} size={2.4} hollow={r.kind !== 'ring'} />))}
        <T x={(tx0 + tx1) / 2} y={py1 + 27} c={ink.muted}>{sb('τ', 'I', ' (ms)')}</T>
      </g>; }}
  </Canvas>
  <Key items={[{ name: 'damped (rings)', shape: 'circle', c: ink.b }, { name: 'sustained', shape: 'circle', c: ink.exc, hollow: true },
    { name: 'right: drive 0.8', shape: 'square', c: ink.neutral, hollow: true }, { name: 'right: drive 1.05', shape: 'diamond', c: ink.neutral, hollow: true }]} /></Figure>;
}

/* --------------------------------------------------------------- D6: phase as a window */

export function WindowFigure() {
  return <Figure id="window"><Canvas label="Three rows. Row 1: a receiver whose excitability rises and falls each cycle; a volley arriving in the excitable half gets a large response, one in the inhibited half a small one. Row 2: two senders converge on the receiver; the one in step with its excitable half (amber) gets through, the one out of step (grey) does not. Row 3: a slow alpha cycle laid over the receiver closes the window for a whole stretch of gamma cycles." max={W} height={308}>
    {E => { const o = centre(E); const X = v => o + v; const band = (y, cyc, amp) => wave(X(10), X(230), y, amp, cyc, 0);
      return <g>
        <T x={X(8)} y={12} a="start" c={ink.neutral}>receiver's excitability</T>
        <L plain c={ink.neutral} sw={1.6} p={band(44, 3, 16)} />
        <L c={ink.exc} p={[[X(28), 92], [X(28), 66]]} /><T x={X(28)} y={104} c={ink.exc}>in window</T>
        <L c={ink.inh} p={[[X(65), 92], [X(65), 66]]} /><T x={X(74)} y={118} c={ink.inh}>out of window</T>
        <R x={X(150)} y={70} w={10} h={24} c={ink.exc} fill={ink.exc} o={0.6} r={0} /><R x={X(166)} y={86} w={10} h={8} c={ink.inh} fill={ink.inh} o={0.6} r={0} />
        <T x={X(163)} y={108} c={ink.muted}>responses</T>
        <L plain c={ink.axis} p={[[X(4), 126], [X(236), 126]]} />
        <T x={X(8)} y={142} a="start" c={ink.neutral}>two senders, one receiver</T>
        <L plain c={ink.exc} sw={1.4} p={wave(X(10), X(110), 166, 8, 3, 0)} /><T x={X(10)} y={186} a="start" c={ink.exc}>sender 1: in step</T>
        <L plain c={ink.inh} sw={1.4} p={wave(X(10), X(110), 206, 8, 3, Math.PI)} /><T x={X(10)} y={226} a="start" c={ink.inh}>sender 2: out of step</T>
        <L c={ink.exc} p={[[X(114), 166], [X(166), 186]]} /><L c={ink.inh} dash="3 3" p={[[X(114), 206], [X(160), 194]]} />
        <C x={X(182)} y={188} r={13} c={ink.neutral} fill={ink.ground} /><T x={X(182)} y={192} c={ink.neutral}>rec.</T>
        <L plain c={ink.axis} p={[[X(4), 236], [X(236), 236]]} />
        <T x={X(8)} y={252} a="start" c={ink.neutral}>slow alpha over gamma</T>
        <L plain c={ink.muted} dash="4 3" sw={1.4} p={band(272, 1, 14)} />
        <L plain c={ink.neutral} sw={1} p={wave(X(10), X(230), 272, 5, 8, 0)} />
        <T x={X(175)} y={298} c={ink.muted}>closed stretch</T>
      </g>; }}
  </Canvas>
  <p className="osc-caption-note">Hypotheses, drawn: communication through coherence (rows 1 and 2) and alpha as pulsed inhibition (row 3). Section 6 gives a rival reading of the evidence for row 2.</p></Figure>;
}
