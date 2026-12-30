import { useId, useMemo } from 'react';
import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './SpxShared.jsx';
import { ProbeShank, Pyramidal } from '../anatomy/index.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { results } from '../../../data/spectral-results.js';
import { burstTrace, rng } from '../../../data/spectral-model.js';

/* Drawings of sections 1 to 6 of Spectral and Time-Frequency Analysis of Neural Signals.
 * Plotted shapes come from spectral-results.js (the programs' saved results and exact shapes)
 * or are drawn from spectral-model.js with a fixed seed; no measured number is typed in here. */

export const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const D = results.draw;

/** A polyline of y(x) samples inside a box. */
export function trace(xs, ys, box, xr, yr) {
  const [x0, y0, w, h] = box;
  return xs.map((x, i) => [x0 + w * (x - xr[0]) / (xr[1] - xr[0]), y0 + h - h * (Math.max(yr[0], Math.min(yr[1], ys[i])) - yr[0]) / (yr[1] - yr[0])]);
}

/* ---------------------------------------------------------------- D1: single trials and their average */

function makeTrials() {
  const r = rng(7), fs = 250, n = 250, out = [];
  for (let k = 0; k < 5; k += 1) {
    const y = new Array(n).fill(0), times = [];
    const count = 1 + Math.floor(r.uniform() * 2);
    for (let c = 0; c < count; c += 1) times.push(0.1 + 0.8 * r.uniform());
    for (let i = 0; i < n; i += 1) {
      const t = i / fs;
      y[i] = 0.25 * r.normal();
      times.forEach(t0 => { const d = t - t0; y[i] += Math.exp(-d * d / (2 * 0.032 ** 2)) * Math.cos(2 * Math.PI * 20 * d); });
    }
    out.push({ y, times });
  }
  return out;
}

export function TrialsFigure() {
  const trials = useMemo(makeTrials, []);
  const clip = useId().replace(/:/g, '');
  return <Figure id="trials">
    <Canvas label="A recording probe pushed into a slab of cortex, among pyramidal cells whose apical dendrites run up to the surface, records the field at its lowest site, in the layer of the cell bodies. Five single one-second trials each show one or two brief 20 Hz events at different times; the average of their power over trials is a smooth band that seems to last the whole second. The cortex is drawn as a schematic, not to scale." height={E => 292} max={320}>
      {E => {
        const out = [], left = 70, right = E - 6, w = right - left;
        const pia = 8, probe = { x: 51, y: 108, scale: 0.85 };
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 4, y: pia }} width={54} depth={142} white={0} texture={0.7} vessels={false} />
          {/* the slab is a cut block: a dendrite that reaches its side is cut there */}
          <clipPath id={clip}><path d={`M4.6 0H57.4V${pia + 141.4}H4.6Z`} /></clipPath>
          <g clipPath={`url(#${clip})`}>{[[19, 112], [30, 104], [40, 114]].map(([x, y], i) => <Pyramidal key={i} at={{ x, y, scale: 0.42 }} apical={(y - pia - 18) / 0.42} length={40} collaterals={false} stroke={ink.walk} />)}</g>
          <ProbeShank at={probe} length={(probe.y - 1) / 0.85} layout="column" sites={16} base={false} active={[0]} activeColour={ink.adapted} stroke={ink.adapted} />
        </Units>);
        out.push(<T key="tl" x={4} y={172} a="start" c={ink.muted}>cortex</T>);
        out.push(<T key="elt" x={4} y={186} a="start" c={ink.adapted}>electrode</T>);
        trials.forEach((tr, k) => {
          const y0 = 8 + k * 30;
          out.push(<L key={`t${k}`} plain c={ink.walk} sw={1} p={trace(tr.y.map((_, i) => i / 250), tr.y, [left, y0, w, 24], [0, 1], [-1.4, 1.4])} />);
          tr.times.forEach((t0, j) => out.push(<L key={`m${k}${j}`} plain c={ink.shared} sw={2.4} p={[[left + w * Math.max(0, t0 - 0.06), y0 + 26], [left + w * Math.min(1, t0 + 0.06), y0 + 26]]} />));
        });
        out.push(<T key="tr" x={left} y={168} a="start" c={ink.text}>five trials, 1 s each</T>);
        const yb = 196, hb = 28;
        const avg = Array.from({ length: 100 }, (_, i) => { const t = i / 100; return trials.reduce((s, tr) => s + tr.times.reduce((a, t0) => a + Math.exp(-((t - t0) ** 2) / (2 * 0.06 ** 2)), 0), 0); });
        const m = Math.max(...avg);
        avg.forEach((v, i) => out.push(<R key={`b${i}`} x={left + w * i / 100} y={yb} w={w / 100 + 0.3} h={hb} r={0} c="none" fill={ink.shared} o={0.15 + 0.6 * v / m} />));
        out.push(<T key="avl" x={left} y={yb + hb + 14} a="start" c={ink.shared}>their average power, 20 Hz:</T>);
        out.push(<T key="avl2" x={left} y={yb + hb + 27} a="start" c={ink.shared}>a band that seems to last</T>);
        out.push(<T key="sch" x={4} y={284} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'a brief 20 Hz event in one trial', c: ink.shared, line: true }, { name: 'the electrode (the recording choice)', c: ink.adapted, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D2: the shoe pod */

/* A running shoe seen from the side, toe to the right, drawn in its own frame 100 long and 40 tall:
 * the outsole with its tread, the foam midsole (thicker under the heel), the upper with its heel counter,
 * collar, tongue and toe box, and the laces crossing over the instep. */
const SHOE = [[3, 37], [1, 30], [1, 22], [3, 13], [8, 8], [15, 10], [22, 9.5], [27, 5], [32, 5.5], [36, 9], [48, 12.5], [60, 16], [72, 20], [84, 23.5], [93, 26], [98, 29], [99, 33], [96, 36], [88, 38], [70, 39], [45, 39.2], [20, 38.8]];
function RunningShoe({ x, y, scale }) {
  const w = { strokeWidth: 1.2, vectorEffect: 'non-scaling-stroke', strokeLinejoin: 'round', strokeLinecap: 'round' };
  const pt = pts => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join('');
  const laces = [0, 1, 2, 3, 4].map(k => { const a = 38 + 7 * k, b = 9.8 + 2.4 * k; return `M${a - 2.5} ${b - 2.6}L${a + 3} ${b + 1.4}M${a + 3} ${b - 1.6}L${a - 2.5} ${b + 2.4}`; }).join('');
  const tread = Array.from({ length: 13 }, (_, k) => { const a = 8 + 7 * k; return `M${a} ${36.6}L${a - 1.5} ${38.8}`; }).join('');
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d={`${pt(SHOE)}Z`} fill={ink.fill} stroke={ink.walk} {...w} />
    <path d={pt([[1.4, 30], [20, 31], [45, 32.6], [70, 32], [88, 30.2], [98.4, 29.4]])} fill="none" stroke={ink.walk} {...w} />
    <path d={pt([[2.4, 35.6], [30, 36.4], [70, 36.4], [94, 34.6]])} fill="none" stroke={ink.line} {...w} />
    <path d={tread} fill="none" stroke={ink.line} {...w} />
    <path d={pt([[2, 27], [9, 23], [16, 26.5], [20, 30.6]])} fill="none" stroke={ink.line} {...w} />
    <path d={pt([[84, 23.5], [80, 28.6], [88, 30.2]])} fill="none" stroke={ink.line} {...w} />
    <path d={laces} fill="none" stroke={ink.walk} {...w} />
  </g>;
}

export function ShoeFigure() {
  const sessions = useMemo(() => {
    const r = rng(11), n = 300, f = 1.42, mk = kind => Array.from({ length: n }, (_, i) => {
      const t = i / 20, s = Math.sin(2 * Math.PI * f * t);
      if (kind === 'steady') return s + 0.15 * r.normal();
      if (kind === 'wax') return (0.6 + 0.5 * Math.sin(2 * Math.PI * t / 4.3) * Math.sin(2 * Math.PI * t / 2.9)) * s + 0.15 * r.normal();
      const on = (t % 5) < 2.2;
      return (on ? 1.5 : 0.1) * s + 0.15 * r.normal();
    });
    return [['steady run', mk('steady')], ['strides wax and wane', mk('wax')], ['interval sprints', mk('int')]];
  }, []);
  return <Figure id="shoe">
    <Canvas label="A running shoe from the side, with its sole, foam midsole, upper and laces; a small motion sensor clipped to the laces records up-and-down acceleration. Three sessions — a steady run, strides that wax and wane, and interval sprints with walking between — all have their stride band at the same place, and can have the same spectrum." height={234} max={320}>
      {E => {
        const out = [], left = 66, w = E - left - 4;
        // a running shoe from the side, toe to the right, with the pod clipped to its laces
        out.push(<Units key="shoe"><RunningShoe x={3} y={16} scale={0.56} /></Units>);
        const pod = [3 + 0.56 * 50, 16 + 0.56 * 10.5];
        out.push(<L key="podbody" plain close c={ink.adapted} fill={ink.adapted} o={0.55} sw={1.2} p={[[-6, -3.4], [6, -3.4], [6.6, 2.6], [-6.6, 2.6]].map(([u, v]) => [pod[0] + u * 0.96 - v * 0.28, pod[1] + u * 0.28 + v * 0.96])} />);
        out.push(<T key="podl" x={30} y={60} c={ink.adapted}>shoe pod</T>);
        out.push(<T key="podu" x={30} y={73} c={ink.muted}>m/s², up</T>);
        out.push(<L key="up" c={ink.adapted} sw={1.4} p={[[pod[0] + 1, pod[1] - 5], [pod[0] + 1, 2]]} />);
        sessions.forEach(([name, y], k) => {
          const y0 = 6 + k * 46;
          out.push(<T key={`n${k}`} x={left} y={y0 + 8} a="start" c={ink.text}>{name}</T>);
          out.push(<L key={`s${k}`} plain c={ink.shared} sw={1.1} p={trace(y.map((_, i) => i), y, [left, y0 + 12, w, 26], [0, y.length - 1], [-1.8, 1.8])} />);
        });
        const ys = 152, hs = 46, X = f => left + w * f / 4;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, ys + hs], [left + w, ys + hs]]} />);
        out.push(<L key="pk" plain c={ink.shared} sw={2} p={Array.from({ length: 121 }, (_, i) => { const f = i / 30; return [X(f), ys + hs - 0.85 * hs * (0.08 / (0.2 + f) + Math.exp(-((f - 1.42) ** 2) / (2 * 0.09 ** 2)))]; })} />);
        out.push(<T key="sp" x={left} y={ys - 4} a="start" c={ink.text}>one spectrum for all three</T>);
        [0, 1, 2, 3, 4].forEach(v => out.push(<T key={`x${v}`} x={X(v)} y={ys + hs + 13} c={ink.axis}>{String(v)}</T>));
        out.push(<T key="xl" x={left + w} y={ys + hs + 26} a="end" c={ink.muted}>strides per second</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D3: from samples to µV²/Hz */

export function PipelineFigure() {
  return <Figure id="pipeline">
    <Canvas label="The path from samples to a density: samples, multiplied by a window, transformed, squared, divided by the sample rate times the sum of squared weights, and doubled on one side except at zero and at half the rate. A side branch divides by the sum of the weights and doubles to give a tone's amplitude in microvolts." height={278} max={300}>
      {E => {
        const out = [], x0 = 4, rowH = 40;
        const steps = [
          ['samples, µV', 'dots'], ['× window w[ℓ]', 'hann'], ['DFT → X(f)', 'bars'], ['|X|² ÷ (rate × Σw²)', 'sq'], ['×2 except 0 Hz, top', 'one'], ['density, µV²/Hz', 'out'],
        ];
        steps.forEach(([name, kind], i) => {
          const y = 6 + i * rowH, gx = x0, gw = 70, gh = 26;
          out.push(<R key={`b${i}`} x={gx} y={y} w={gw} h={gh} c={kind === 'hann' ? ink.adapted : ink.line} />);
          if (kind === 'dots') for (let k = 0; k < 12; k += 1) out.push(<C key={`d${k}`} x={gx + 5 + k * 5.4} y={y + 13 - 8 * Math.sin(k * 1.1)} r={1.4} c={ink.walk} fill={ink.walk} />);
          if (kind === 'hann') out.push(<L key="h" plain c={ink.adapted} sw={1.6} p={Array.from({ length: 31 }, (_, k) => [gx + 4 + 62 * k / 30, y + gh - 3 - 20 * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / 30))])} />);
          if (kind === 'bars' || kind === 'sq' || kind === 'one' || kind === 'out') for (let k = 0; k < 10; k += 1) {
            const hgt = kind === 'bars' ? 6 + 12 * Math.abs(Math.sin(k * 0.9)) : kind === 'sq' ? 3 + 18 * Math.sin(k * 0.9) ** 2 : (3 + 18 * Math.sin(k * 0.9) ** 2) * (kind === 'one' && (k === 0 || k === 9) ? 0.5 : 1);
            out.push(<R key={`r${k}`} x={gx + 5 + k * 6.2} y={y + gh - 2 - Math.min(gh - 4, hgt)} w={4} h={Math.min(gh - 4, hgt)} r={0} c="none" fill={kind === 'out' ? ink.shared : ink.walk} />);
          }
          out.push(<T key={`t${i}`} x={gx + gw + 8} y={y + 17} a="start" c={kind === 'out' ? ink.shared : kind === 'hann' ? ink.adapted : ink.text}>{name}</T>);
          if (i < steps.length - 1) out.push(<L key={`a${i}`} c={ink.muted} sw={1.2} p={[[gx + gw / 2, y + gh + 1], [gx + gw / 2, y + rowH - 1]]} />);
        });
        out.push(<T key="br" x={x0} y={6 + 6 * rowH + 8} a="start" c={ink.muted}>for a tone's size instead:</T>);
        out.push(<T key="br2" x={x0} y={6 + 6 * rowH + 22} a="start" c={ink.muted}>2|X| ÷ Σw, in µV</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D4: windows and leakage */

export function WindowFigure() {
  const off = useMemo(() => Array.from({ length: 241 }, (_, i) => -12 + i * 0.1), []);
  const resp = (w, o) => { const n = w.length; let re = 0, im = 0; w.forEach((v, k) => { re += v * Math.cos(2 * Math.PI * o * k / n); im -= v * Math.sin(2 * Math.PI * o * k / n); }); return re * re + im * im; };
  const curves = useMemo(() => {
    const n = 64, rect = new Array(n).fill(1), hann = Array.from({ length: n }, (_, k) => 0.5 - 0.5 * Math.cos(2 * Math.PI * k / n));
    const db = w => { const r0 = resp(w, 0); return off.map(o => Math.max(-80, 10 * Math.log10(resp(w, o) / r0 + 1e-12))); };
    return { rect, hann, rdb: db(rect), hdb: db(hann) };
  }, [off]);
  return <Figure id="window">
    <Canvas label="Left, the weights of a rectangular window and of a Hann window over one record. Right, how each spreads a single tone over neighbouring frequencies, in dB: the rectangular window has a narrow main lobe and high side lobes falling slowly; the Hann window has a wider main lobe and side lobes that fall much faster." height={166} max={320}>
      {E => {
        const out = [], lw = Math.min(90, (E - 20) * 0.3), rx = lw + 22, rw = E - rx - 4;
        const wbox = (w, y0, c, name) => {
          out.push(<L key={`w${name}`} plain c={c} sw={1.8} p={trace(w.map((_, k) => k), w, [6, y0, lw, 34], [0, w.length - 1], [0, 1.05])} />);
          out.push(<T key={`wn${name}`} x={6} y={y0 + 48} a="start" c={c}>{name}</T>);
        };
        wbox(curves.rect, 8, ink.warn, 'rectangular');
        wbox(curves.hann, 72, ink.adapted, 'Hann');
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[rx, 120], [rx + rw, 120]]} />);
        out.push(<L key="r" plain c={ink.warn} sw={1.3} p={trace(off, curves.rdb, [rx, 10, rw, 110], [-12, 12], [-80, 0])} />);
        out.push(<L key="h" plain c={ink.adapted} sw={1.8} p={trace(off, curves.hdb, [rx, 10, rw, 110], [-12, 12], [-80, 0])} />);
        [-12, 0, 12].forEach(v => out.push(<Tc key={`x${v}`} x={rx + rw * (v + 12) / 24} y={133} c={ink.axis} lo={rx} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="xl" x={rx + rw} y={146} a="end" c={ink.muted}>bins from the tone</T>);
        out.push(<T key="yl" x={6} y={160} a="start" c={ink.muted}>dB: 0 at the top, −80 at the axis</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rectangular: narrow lobe, high slow side lobes (leakage)', c: ink.warn, line: true }, { name: 'Hann: wider lobe, side lobes falling fast', c: ink.adapted, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D5: padding vs a longer record; one bin's scatter */

export function SpreadFigure() {
  const pts = useMemo(() => { const r = rng(5); return Array.from({ length: 160 }, () => [r.normal(), r.normal()]); }, []);
  const hist = useMemo(() => {
    const r = rng(9), bins = new Array(30).fill(0);
    for (let i = 0; i < 20000; i += 1) { const e = -Math.log(1 - r.uniform()); const db = 10 * Math.log10(e); const b = Math.floor((db + 20) / 1); if (b >= 0 && b < 30) bins[b] += 1; }
    return bins;
  }, []);
  const bias = -10 / Math.log(10) * 0.5772156649, sd = 10 / Math.log(10) * Math.PI / Math.sqrt(6);
  return <Figure id="spread">
    <Canvas label="Top: zero padding puts extra display points between the old ones on the same transform, while a record four times longer gives four times as many independent points, each as scattered as before. Bottom left: one bin's coefficient over many records scatters as a round cloud in the complex plane. Bottom right: its power in dB relative to the true density has mean −2.51 dB and standard deviation 5.57 dB, whatever the record length." height={264} max={320}>
      {E => {
        const out = [], w = E - 10;
        const row = (y, n, kind, name) => {
          out.push(<T key={`n${kind}`} x={4} y={y} a="start" c={ink.text}>{name}</T>);
          const r = rng(kind === 'pad' ? 3 : 4);
          for (let k = 0; k < n; k += 1) {
            const old = kind === 'pad' ? k % 4 === 0 : true, x = 6 + w * k / (n - 1);
            const v = kind === 'pad' ? 0.6 + 0.4 * Math.sin(k / 4) : 0.2 + 0.8 * r.uniform();
            out.push(<C key={`${kind}${k}`} x={x} y={y + 24 - 16 * v} r={old ? 2.2 : 1.2} c={old ? ink.walk : ink.adapted} fill={old ? ink.walk : ink.adapted} />);
          }
        };
        row(12, 33, 'pad', 'padded ×4: points in between');
        row(56, 33, 'long', '4 × longer record: more points');
        const cy = 160, cx = 50, s = 16;
        out.push(<L key="re" plain c={ink.axis} sw={1} p={[[cx - 46, cy], [cx + 46, cy]]} />);
        out.push(<L key="im" plain c={ink.axis} sw={1} p={[[cx, cy - 46], [cx, cy + 46]]} />);
        pts.forEach(([a, b], i) => out.push(<C key={`p${i}`} x={cx + s * a * 0.7} y={cy - s * b * 0.7} r={1.2} c={ink.walk} fill={ink.walk} />));
        out.push(<T key="ct" x={cx} y={cy + 62} c={ink.muted}>one bin's X</T>);
        out.push(<T key="ct2" x={cx} y={cy + 75} c={ink.muted}>over records</T>);
        const hx = 112, hw = E - hx - 6, hy = 110, hh = 90, mx = Math.max(...hist), X = db => hx + hw * (db + 20) / 30;
        hist.forEach((v, i) => out.push(<R key={`h${i}`} x={hx + hw * i / 30} y={hy + hh - hh * v / mx} w={hw / 30 - 0.6} h={hh * v / mx} r={0} c="none" fill={ink.walk} o={0.55} />));
        out.push(<L key="hb" plain c={ink.warn} sw={2} p={[[X(bias), hy - 4], [X(bias), hy + hh]]} />);
        out.push(<L key="sdl" c={ink.adapted} sw={1.4} p={[[X(bias), hy + 16], [X(bias + sd), hy + 16]]} />);
        out.push(<T key="hbt" x={X(bias) - 3} y={hy - 8} a="end" c={ink.warn}>mean −2.51 dB</T>);
        out.push(<T key="sdt" x={4} y={hy + hh + 54} a="start" c={ink.adapted}>blue arrow: SD 5.57 dB</T>);
        out.push(<L key="hax" plain c={ink.axis} sw={1} p={[[hx, hy + hh], [hx + hw, hy + hh]]} />);
        [-20, -10, 0, 10].forEach(v => out.push(<Tc key={`hx${v}`} x={X(v)} y={hy + hh + 13} c={ink.axis} lo={hx} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="hxl" x={hx + hw} y={hy + hh + 26} a="end" c={ink.muted}>dB from the truth</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'measured points', c: ink.walk, shape: 'circle' }, { name: 'display points added by padding', c: ink.adapted, shape: 'circle' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D6: Welch */

export function WelchFigure() {
  const x = useMemo(() => { const r = rng(21); let v = 0; return Array.from({ length: 400 }, () => (v = 0.9 * v + r.normal())); }, []);
  return <Figure id="welch">
    <Canvas label="Welch's method: the record is cut into segments that overlap by half; each segment is weighted by a Hann window and gives its own scattered spectrum; their average scatters less, at the coarser frequency spacing of one segment." height={232} max={320}>
      {E => {
        const out = [], w = E - 8, segs = 7;
        out.push(<L key="x" plain c={ink.walk} sw={1} p={trace(x.map((_, i) => i), x, [4, 8, w, 30], [0, 399], [-8, 8])} />);
        out.push(<T key="xl" x={4} y={52} a="start" c={ink.text}>one record</T>);
        for (let k = 0; k < segs; k += 1) {
          const a = k * 50, y0 = 60 + (k % 2) * 14;
          out.push(<L key={`h${k}`} plain c={ink.adapted} sw={1.3} p={Array.from({ length: 41 }, (_, j) => [4 + w * (a + 100 * j / 40) / 400, y0 + 12 - 12 * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / 40))])} />);
        }
        out.push(<T key="hl" x={4} y={104} a="start" c={ink.adapted}>Hann segments, half overlap</T>);
        const r = rng(31), specs = Array.from({ length: segs }, () => Array.from({ length: 24 }, (_, j) => (1 / (1 + j / 3)) * -Math.log(1 - r.uniform())));
        const sw = (w - 30) / 2;
        specs.forEach((s, k) => out.push(<L key={`s${k}`} plain c={ink.walk} so={0.55} sw={0.9} p={trace(s.map((_, j) => j), s.map(v => 10 * Math.log10(v + 1e-3)), [4, 118 + k * 3, sw, 60], [0, 23], [-20, 8])} />));
        out.push(<T key="sl" x={4} y={204} a="start" c={ink.muted}>7 scattered</T>);
        const avg = specs[0].map((_, j) => specs.reduce((a, s) => a + s[j], 0) / segs);
        out.push(<L key="ar" c={ink.muted} sw={1.2} p={[[sw + 8, 150], [sw + 24, 150]]} />);
        out.push(<L key="avg" plain c={ink.shared} sw={2} p={trace(avg.map((_, j) => j), avg.map(v => 10 * Math.log10(v)), [sw + 28, 118, sw, 60], [0, 23], [-20, 8])} />);
        out.push(<T key="al" x={sw + 28} y={204} a="start" c={ink.shared}>average</T>);
        out.push(<T key="al2" x={sw + 28} y={217} a="start" c={ink.muted}>coarser spacing</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7: tapers */

export function TaperFigure() {
  const tp = D.tapers;
  const colours = [ink.adapted, ink.shared, ink.walk, '#c9a2f0', ink.warn];
  return <Figure id="tapers">
    <Canvas label="The first five Slepian tapers for a record with NW = 3, drawn over the same record: each weights the record differently, and they are mutually orthogonal. Below, each taper's spectral window in dB: all five keep almost all their power inside plus or minus W_hb, the box of width 2 W_hb, so their five spectra are nearly independent estimates of the same band." height={262} max={320}>
      {E => {
        const out = [], w = E - 8;
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[4, 60], [4 + w, 60]]} />);
        tp.values.forEach((v, k) => out.push(<L key={`t${k}`} plain c={colours[k]} sw={1.5} p={trace(v.map((_, i) => i), v, [4, 10, w, 100], [0, v.length - 1], [-0.17, 0.17])} />));
        out.push(<T key="tl" x={4} y={124} a="start" c={ink.text}>tapers k = 0 to 4 over one record</T>);
        const y0 = 136, h = 96, X = o => 4 + w * (o + 12) / 24;
        out.push(<R key="box" x={X(-3)} y={y0} w={X(3) - X(-3)} h={h} r={0} c={ink.axis} fill={ink.axis} o={0.15} dash="3 3" />);
        tp.db.forEach((d, k) => out.push(<L key={`d${k}`} plain c={colours[k]} sw={1.2} p={trace(tp.offsets, d, [4, y0, w, h], [-12, 12], [-60, 0])} />));
        out.push(<T key="bl" x={X(0)} y={y0 + h + 13} c={ink.text}>2 × half-bandwidth</T>);
        out.push(<T key="xl" x={4 + w} y={y0 + h + 26} a="end" c={ink.muted}>frequency, in bins of the record</T>);
        [-12, 12].forEach(v => out.push(<Tc key={`x${v}`} x={X(v)} y={y0 + h + 13} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        return out;
      }}
    </Canvas>
    <Key items={tp.values.map((_, k) => ({ name: `k = ${k}: ${(100 * tp.ratios[k]).toFixed(3)} % inside`, c: colours[k], line: true }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- D8: three spectral windows at the same spread */

export function LobesFigure() {
  const lb = D.lobes;
  return <Figure id="lobes">
    <Canvas label="The spectral windows of three estimators that give about the same spread on a 4 s record: Welch with 1 s segments, multitaper with NW = 4, and a Hann periodogram smoothed over 9 bins. Two peaks 4 Hz apart sit beneath. Multitaper's window is flattest across its band and steepest at its edges." height={168} max={320}>
      {E => {
        const out = [], w = E - 8, y0 = 8, h = 110, X = f => 4 + w * (f + 5) / 10;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[4, y0 + h], [4 + w, y0 + h]]} />);
        out.push(<L key="w" plain c={ink.adapted} sw={1.4} dash="5 3" p={trace(lb.f, lb.welch, [4, y0, w, h], [-5, 5], [-40, 0])} />);
        out.push(<L key="s" plain c={ink.walk} sw={1.4} dash="2 2" p={trace(lb.f, lb.smoothed, [4, y0, w, h], [-5, 5], [-40, 0])} />);
        out.push(<L key="m" plain c={ink.shared} sw={2} p={trace(lb.f, lb.multitaper, [4, y0, w, h], [-5, 5], [-40, 0])} />);
        [-2, 2].forEach(f => out.push(<Mark key={`p${f}`} x={X(f)} y={y0 + h + 10} shape="triangle" c={ink.warn} size={3.4} />));
        out.push(<T key="pl" x={X(0)} y={y0 + h + 14} c={ink.warn}>4 Hz</T>);
        [-5, 0, 5].forEach(v => out.push(<Tc key={`x${v}`} x={X(v)} y={y0 + h + 30} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="xl" x={4 + w} y={y0 + h + 43} a="end" c={ink.muted}>Hz from the centre</T>);
        out.push(<T key="yl" x={6} y={y0 + 10} a="start" c={ink.muted}>0 dB</T>);
        out.push(<T key="yl2" x={6} y={y0 + h - 4} a="start" c={ink.muted}>−40</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'multitaper NW 4', c: ink.shared, line: true }, { name: 'Welch, 1 s segments', c: ink.adapted, line: true, dash: '5 3' }, { name: 'Hann periodogram smoothed over 9 bins', c: ink.walk, line: true, dash: '2 2' }, { name: 'two peaks 4 Hz apart', c: ink.warn, shape: 'triangle' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D9: tiles of the time-frequency plane */

export function TilesFigure() {
  return <Figure id="tiles">
    <Canvas label="Three ways to tile the time-frequency plane, each tile one reading. A short window gives tall thin tiles: sharp in time, blurred in frequency. A long window gives short wide tiles. Morlet wavelets with a fixed number of cycles give tiles that are narrow in time at high frequency and wide at low frequency. Every tile has about the same area." height={170} max={320}>
      {E => {
        const out = [], pw = (E - 16) / 3, h = 110, y0 = 8;
        const panel = (k, name, tiles) => {
          const x0 = 4 + k * (pw + 4);
          out.push(<R key={`p${k}`} x={x0} y={y0} w={pw} h={h} c={ink.axis} />);
          tiles.forEach(([a, b, c, d], i) => out.push(<R key={`t${k}${i}`} x={x0 + pw * a} y={y0 + h * (1 - d)} w={pw * (b - a)} h={h * (d - c)} r={0} c={ink.adapted} fill={ink.adapted} o={i % 2 ? 0.25 : 0.12} sw={0.8} />));
          out.push(<T key={`n${k}`} x={x0 + pw / 2} y={y0 + h + 14} c={ink.text}>{name}</T>);
        };
        const grid = (nt, nf) => { const t = []; for (let i = 0; i < nt; i += 1) for (let j = 0; j < nf; j += 1) t.push([i / nt, (i + 1) / nt, j / nf, (j + 1) / nf]); return t; };
        panel(0, 'short', grid(8, 2));
        panel(1, 'long', grid(2, 8));
        const wav = []; [[0, 0.25, 2], [0.25, 0.5, 4], [0.5, 1, 8]].forEach(([c, d, nt]) => { for (let i = 0; i < nt; i += 1) wav.push([i / nt, (i + 1) / nt, c, d]); });
        panel(2, 'Morlet', wav);
        out.push(<T key="xl" x={E - 4} y={y0 + h + 30} a="end" c={ink.muted}>time →  (frequency ↑ in each)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D10: the Morlet wavelet */

export function MorletFigure() {
  return <Figure id="morlet">
    <Canvas label="A Morlet wavelet: a Gaussian envelope of standard deviation sigma_wav times a 20 Hz carrier, seven cycles. Its full width at half maximum is marked. Slid along the trace, at each moment it gives one complex number, drawn as an arrow: its length is the amplitude, its angle the phase." height={214} max={320}>
      {E => {
        const out = [], w = E - 8, y0 = 22, h = 64, sig = 7 / (2 * Math.PI * 20), span = 0.2;
        const ts = Array.from({ length: 301 }, (_, i) => -span + 2 * span * i / 300);
        const env = ts.map(t => Math.exp(-t * t / (2 * sig * sig))), car = ts.map((t, i) => env[i] * Math.cos(2 * Math.PI * 20 * t));
        const box = [4, y0, w, h];
        out.push(<L key="e1" plain c={ink.walk} sw={1} dash="3 3" p={trace(ts, env, box, [-span, span], [-1.1, 1.1])} />);
        out.push(<L key="e2" plain c={ink.walk} sw={1} dash="3 3" p={trace(ts, env.map(v => -v), box, [-span, span], [-1.1, 1.1])} />);
        out.push(<L key="c" plain c={ink.adapted} sw={1.6} p={trace(ts, car, box, [-span, span], [-1.1, 1.1])} />);
        const X = t => 4 + w * (t + span) / (2 * span), fw = sig * 2 * Math.sqrt(2 * Math.log(2));
        out.push(<L key="fw" c={ink.text} sw={1.2} p={[[X(-fw / 2), y0 + h + 8], [X(fw / 2), y0 + h + 8]]} />);
        out.push(<T key="fwt" x={X(0)} y={y0 + h + 22} c={ink.text}>{`FWHM ${Math.round(fw * 1000)} ms`}</T>);
        out.push(<T key="st" x={X(-span) + 2} y={12} a="start" c={ink.muted}>{`envelope SD ${Math.round(sig * 1000 * 10) / 10} ms, 7 cycles, 20 Hz`}</T>);
        const y1 = 132, r = rng(3), sig2 = Array.from({ length: 200 }, (_, i) => Math.sin(2 * Math.PI * 20 * i / 500) * (0.5 + 0.5 * Math.exp(-(((i - 120) / 30) ** 2))) + 0.2 * r.normal());
        out.push(<L key="tr" plain c={ink.walk} sw={1} p={trace(sig2.map((_, i) => i), sig2, [4, y1, w * 0.62, 40], [0, 199], [-1.6, 1.6])} />);
        out.push(<R key="win" x={4 + w * 0.62 * 0.45} y={y1 - 4} w={w * 0.62 * 0.25} h={48} c={ink.adapted} dash="3 2" />);
        out.push(<T key="wl" x={4} y={y1 + 60} a="start" c={ink.adapted}>wavelet slides →</T>);
        const ax = E - 30, ay = y1 + 20;
        out.push(<C key="circ" x={ax} y={ay} r={22} c={ink.axis} fill="none" sw={1} />);
        out.push(<L key="arrow" c={ink.shared} sw={2} p={[[ax, ay], [ax + 16, ay - 12]]} />);
        out.push(<T key="amp" x={E - 4} y={ay + 38} a="end" c={ink.shared}>length = size</T>);
        out.push(<T key="ph" x={E - 4} y={ay + 51} a="end" c={ink.shared}>angle = phase</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D11: edges */

export function EdgeFigure() {
  return <Figure id="edges">
    <Canvas label="At the end of a record a wavelet hangs over samples that do not exist. The region where this matters grows with the wavelet's length, so on a time-frequency map it is a cone: narrow at high frequencies, wide at low ones. Values inside the cone are not trusted." height={176} max={320}>
      {E => {
        const out = [], w = E - 8, y0 = 18, h = 110;
        const cone = [];
        for (let i = 0; i <= 40; i += 1) { const fr = 4 + 36 * i / 40, half = 0.35 * 7 / (2 * Math.PI * fr) * 4; cone.push([fr, Math.min(0.5, half)]); }
        out.push(<L key="cl" plain close c={ink.warn} fill={ink.warn} o={0.18} sw={1} p={[[4, y0 + h], ...cone.map(([fr, hw]) => [4 + w * hw, y0 + h - h * (fr - 4) / 36]), [4, y0]]} />);
        out.push(<L key="cr" plain close c={ink.warn} fill={ink.warn} o={0.18} sw={1} p={[[4 + w, y0 + h], ...cone.map(([fr, hw]) => [4 + w - w * hw, y0 + h - h * (fr - 4) / 36]), [4 + w, y0]]} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[4, y0], [4, y0 + h], [4 + w, y0 + h]]} />);
        out.push(<T key="c1" x={4 + w / 2} y={y0 + 30} c={ink.text}>trusted</T>);
        out.push(<T key="hi" x={4} y={y0 - 6} a="start" c={ink.muted}>40 Hz at the top, 4 Hz at the bottom</T>);
        out.push(<T key="c2" x={4} y={y0 + h + 14} a="start" c={ink.warn}>shaded: the cone, where edges reach in</T>);
        out.push(<T key="lo" x={4 + w} y={y0 + h + 28} a="end" c={ink.muted}>time across the record</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { burstTrace };
