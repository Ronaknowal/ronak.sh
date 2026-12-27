import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, T, Tc } from './SpxShared.jsx';
import { results } from '../../../data/spectral-results.js';
import { A_FREQS, A_FS, bandPower, burstReadings, burstTrace, cFreqs, coherenceTrials, coherency, morletMap, readings, shuffledLevel, target, welchDensity } from '../../../data/spectral-model.js';
import { trace } from './SpxFiguresA.jsx';

/* Labs of Spectral and Time-Frequency Analysis of Neural Signals.  Labs A and D draw fresh
 * simulated data with a fixed seed (spectral-model.js); lab B shows the estimates saved by
 * estimators.py; lab C runs world.readings on the exact density (check_labs.mjs compares). */

const sgn = (v, d = 2) => `${v >= 0.5 * 10 ** -d ? '+' : v <= -0.5 * 10 ** -d ? '−' : ''}${Math.abs(v).toFixed(d)}`;

/* ---------------------------------------------------------------- A: the triptych */

const DURATIONS = [[100, '100 ms'], [150, '150 ms'], [300, '300 ms'], [600, '600 ms'], [1200, '1.2 s'], [null, 'steady']];
const RATIOS = [[4, 'weak'], [1, 'equal'], [0.25, 'strong']];

export function TriptychLab() {
  const [dur, setDur] = useState(1);
  const [cycles, setCycles] = useState(7);
  const [bg, setBg] = useState(0);
  const d = DURATIONS[dur][0], ratio = RATIOS[bg][0];
  const tr = useMemo(() => burstTrace(d, ratio, 26), [d, ratio]);
  const spec = useMemo(() => welchDensity(tr.x), [tr]);
  const map = useMemo(() => morletMap(tr.x, cycles), [tr, cycles]);
  const rd = useMemo(() => burstReadings(map, cycles), [map, cycles]);
  const lift = useMemo(() => 10 * Math.log10(bandPower(tr.x) / bandPower(tr.x.map((v, i) => v - tr.rhythm[i]))), [tr]);
  const name = d === null ? 'a steady rhythm' : `bursts of ${DURATIONS[dur][1]}, about 1 per second`;
  return <FlowLab id="spx-triptych-lab" label="Raw trace, spectrum and time-frequency map of one 10-second trace">
    <Canvas fit label={`Ten seconds of ${name} at 20 Hz with ${RATIOS[bg][1]} background. Top, the raw trace with the rhythm alone beneath it. Middle, its spectrum. Bottom, its time-frequency power with ${cycles}-cycle wavelets. Share of time above 6 times the median at 20 Hz: ${rd.share.toFixed(3)}; events found: ${rd.events}.`} height={270} max={320}>
      {E => {
        const out = [], w = E - 8, n = tr.x.length, xs = tr.x.map((_, i) => i / A_FS);
        const m = Math.max(...tr.x.map(Math.abs));
        out.push(<L key="x" plain c={ink.walk} sw={0.7} p={trace(xs, tr.x.map(v => v / m), [4, 6, w, 34], [0, 10], [-1, 1])} />);
        out.push(<L key="r" plain c={ink.shared} sw={0.9} p={trace(xs, tr.rhythm.map(v => v / m), [4, 44, w, 20], [0, 10], [-1, 1])} />);
        out.push(<T key="xl" x={4} y={76} a="start" c={ink.muted}>raw trace; the rhythm alone below it</T>);
        const sy = 84, sh = 50, sel = spec.f.map((f, i) => i).filter(i => spec.f[i] >= 2 && spec.f[i] <= 40);
        const dbs = sel.map(i => 10 * Math.log10(spec.p[i])), hi = Math.max(...dbs), lo = hi - 35;
        out.push(<L key="sp" plain c={ink.shared} sw={1.5} p={sel.map((i, k) => [4 + w * (spec.f[i] - 2) / 38, sy + sh - sh * (Math.max(lo, dbs[k]) - lo) / 35])} />);
        out.push(<L key="sx" plain c={ink.axis} sw={1} p={[[4, sy + sh], [4 + w, sy + sh]]} />);
        out.push(<L key="s20" plain c={ink.text} sw={1.4} p={[[4 + w * 18 / 38, sy + sh - 5], [4 + w * 18 / 38, sy + sh]]} />);
        out.push(<T key="sl" x={4} y={sy + sh + 12} a="start" c={ink.muted}>spectrum above, 2–40 Hz; tick at 20 Hz</T>);
        const my = 152, mh = 84, cols = 160, start = rd.edge, stop = n - rd.edge;
        const rows = A_FREQS.map((f, i) => i);
        const meds = rows.map(i => { const s = map[i].slice(start, stop).sort((a, b) => a - b); return s[s.length >> 1]; });
        out.push(<R key="mapbg" x={4} y={my} w={w} h={mh} r={0} c="none" fill={ink.ground} />);
        rows.forEach(i => {
          for (let c = 0; c < cols; c += 1) {
            const j = Math.floor(n * c / cols), z = map[i][j] / meds[i], inside = j >= start && j < stop;
            out.push(<R key={`p${i}_${c}`} x={4 + w * c / cols} y={my + mh - mh * (i + 1) / rows.length} w={w / cols + 0.2} h={mh / rows.length + 0.2} r={0} c="none" fill={!inside ? ink.axis : z > 6 ? ink.warn : ink.adapted} o={!inside ? 0.25 : Math.min(0.9, 0.06 + 0.09 * z)} />);
          }
        });
        out.push(<Tc key="m3" x={4} y={my + mh + 13} a="start" c={ink.muted} lo={2} hi={E - 2}>map: 4–40 Hz up, 0–10 s across;</Tc>);
        out.push(<Tc key="m4" x={4} y={my + mh + 26} a="start" c={ink.muted} lo={2} hi={E - 2}>grey edges left out</Tc>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'power above 6 × its frequency\'s median', c: ink.warn, shape: 'square' }, { name: 'below it, brighter = more', c: ink.adapted, shape: 'square' }]} />
    <FlowControls>
      <FlowChoice label="Burst duration" options={DURATIONS.map((x, i) => [i, x[1]])} value={dur} onChange={setDur} />
      <FlowSlider name="Wavelet cycles" value={cycles} min={3} max={15} step={1} onChange={setCycles} format={v => String(v)} />
      <FlowChoice label="Background" options={RATIOS.map((x, i) => [i, x[1]])} value={bg} onChange={setBg} />
    </FlowControls>
    <FlowReadout>
      Band power 15–29 Hz is <strong>{lift.toFixed(1)} dB</strong> above the background’s alone: the burst duration hardly moves it, the background does. Over the {rd.seconds.toFixed(1)} s inside the edges, power at 20 Hz is above 6 × its median <strong>{(100 * rd.share).toFixed(1)} %</strong> of the time; a Gaussian rhythm would give about 1.6 %, with a wide scatter in one short trace. The event rule marks <strong>{rd.events}</strong> events.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- B: how much one spectrum shakes */

const B_ARMS = [
  ['periodogram, Hann', 'periodogram'], ['periodogram, Hann, 16 s', 'periodogram, 16 s'], ['Welch 2 s', 'Welch 2 s'], ['Welch 1 s', 'Welch 1 s'], ['Welch 0.5 s', 'Welch 0.5 s'],
  ['multitaper NW 2', 'multitaper NW 2'], ['multitaper NW 4', 'multitaper NW 4'], ['multitaper NW 8', 'multitaper NW 8'], ['smoothed m 2', 'smoothed m 2'], ['smoothed m 4', 'smoothed m 4'], ['smoothed m 8', 'smoothed m 8'],
];

export function ShakeLab() {
  const [arm, setArm] = useState(0);
  const key = B_ARMS[arm][0], lab = results.e1.lab, data = lab[key], truth = lab.truth;
  const row = results.e1.table.shallow[key];
  return <FlowLab id="spx-shake-lab" label="Eight records of the same world, each estimated the same way, against the true density">
    <Canvas fit label={`Eight estimates by ${B_ARMS[arm][1]} of the density between 10 and 40 Hz, over the true density with peaks at 18 and 22 Hz. Spread ${row.sd_db.mean.toFixed(2)} dB; two peaks seen in ${(100 * row.two_peaks.mean).toFixed(0)} % of records.`} height={168} max={320}>
      {E => {
        const out = [], w = E - 30, x0 = 26, y0 = 6, h = 130, lo = -32, hi = 8;
        const all = [...truth.db, ...data.db.flat()], top = Math.ceil(Math.max(...truth.db) + 6), bottom = top - 40;
        data.db.forEach((d, k) => out.push(<L key={`e${k}`} plain c={ink.adapted} so={0.55} sw={0.9} p={trace(data.f, d, [x0, y0, w, h], [10, 40], [bottom, top])} />));
        out.push(<L key="t" plain c={ink.shared} sw={2.2} p={trace(truth.f, truth.db, [x0, y0, w, h], [10, 40], [bottom, top])} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, y0 + h], [x0 + w, y0 + h]]} />);
        [10, 18, 22, 30, 40].forEach(v => out.push(<Tc key={`x${v}`} x={x0 + w * (v - 10) / 30} y={y0 + h + 13} c={ink.axis} lo={x0 - 8} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="xl" x={x0 + w} y={y0 + h + 27} a="end" c={ink.muted}>Hz</T>);
        out.push(<T key="y1" x={x0 - 3} y={y0 + 9} a="end" c={ink.axis}>{String(top)}</T>);
        out.push(<T key="y2" x={x0 - 3} y={y0 + h} a="end" c={ink.axis}>{String(bottom).replace('-', '−')}</T>);
        void all; void lo; void hi;
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the true density (dB)', c: ink.shared, line: true }, { name: 'eight estimates', c: ink.adapted, line: true }]} />
    <FlowControls>
      <FlowChoice label="Estimator" options={B_ARMS.map((x, i) => [i, x[1]])} value={arm} onChange={setArm} />
    </FlowControls>
    <FlowReadout>
      Over {key === 'periodogram, Hann, 16 s' ? '150 records of 16 s (30 in each of five worlds)' : '1,000 records of 4 s (200 in each of five worlds)'}: spread <strong>{row.sd_db.mean.toFixed(2)} dB</strong>, the two peaks seen as two in <strong>{(100 * row.two_peaks.mean).toFixed(0)} %</strong> of records, mean error 2–100 Hz {sgn(row.bias_2_100.mean)} dB.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- C: rhythm or background */

const base = readings(cFreqs.map(f => target(f, 2.0, 0, 0.5)));

export function BackgroundLab() {
  const [chi, setChi] = useState(2.0);
  const [off, setOff] = useState(0);
  const [h, setH] = useState(0.5);
  const now = useMemo(() => readings(cFreqs.map(f => target(f, chi, off, h))), [chi, off, h]);
  const rows = [['band alpha 8-12', 'band power, α'], ['relative alpha 8-12', 'relative power, α'], ['relative gamma 30-45', 'relative power, 30–45 Hz'], ['flank alpha', 'flank rule, α'], ['fit alpha', 'fitted line, α']];
  const fs = useMemo(() => Array.from({ length: 160 }, (_, i) => 10 ** (Math.log10(2) + (Math.log10(45) - Math.log10(2)) * i / 159)), []);
  return <FlowLab id="spx-background-lab" label="A spectrum as line and bump, and what five readings report when one part changes">
    <Canvas fit label={`The exact spectrum with exponent ${chi.toFixed(2)}, offset ${off} dB and peak height ${h.toFixed(2)}, over the starting spectrum. Changes from the start: ${rows.map(([k, n]) => `${n} ${sgn(now[k] - base[k])} dB`).join(', ')}.`} height={268} max={320}>
      {E => {
        const out = [], x0 = 6, w = E - 12, y0 = 6, h0 = 100, lx = v => x0 + w * (Math.log10(v) - Math.log10(2)) / (Math.log10(45) - Math.log10(2));
        const Y = d => y0 + h0 - h0 * (d + 22) / 52;
        out.push(<L key="b" plain c={ink.walk} sw={1} dash="3 3" p={fs.map(v => [lx(v), Y(10 * Math.log10(target(v, 2, 0, 0.5)))])} />);
        out.push(<L key="n" plain c={ink.shared} sw={2} p={fs.map(v => [lx(v), Y(Math.max(-22, Math.min(30, 10 * Math.log10(target(v, chi, off, h)))))])} />);
        [2, 10, 20, 45].forEach(v => out.push(<Tc key={`x${v}`} x={lx(v)} y={y0 + h0 + 12} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        const bx = x0, by = y0 + h0 + 22, scale = w / 8, zero = bx + 4 * scale;
        rows.forEach(([k, n], i) => {
          const d = Math.max(-4, Math.min(4, now[k] - base[k])), y = by + i * 28 + 13;
          out.push(<L key={`z${i}`} plain c={ink.axis} sw={1} p={[[zero, y - 1], [zero, y + 10]]} />);
          out.push(<T key={`n${i}`} x={bx} y={y - 3} a="start" c={k.startsWith('flank') || k.startsWith('fit') ? ink.text : ink.muted}>{n}</T>);
          out.push(<R key={`r${i}`} x={Math.min(zero, zero + d * scale)} y={y} w={Math.abs(d * scale)} h={9} r={0} c="none" fill={Math.abs(now[k] - base[k]) > 0.5 ? ink.warn : ink.adapted} o={0.8} />);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'now', c: ink.shared, line: true }, { name: 'start: exponent 2.0, offset 0, peak 0.5', c: ink.walk, line: true, dash: '3 3' }, { name: 'bars: change from the start (±4 dB shown), orange beyond 0.5 dB', c: ink.warn, shape: 'square' }]} />
    <FlowControls>
      <FlowSlider name="Aperiodic exponent" value={chi} min={1.4} max={2.6} step={0.05} onChange={setChi} format={v => v.toFixed(2)} />
      <FlowSlider name="Offset (dB)" value={off} min={-3} max={3} step={0.5} onChange={setOff} format={v => String(v)} />
      <FlowSlider name="Peak height (log10)" value={h} min={0} max={1} step={0.05} onChange={setH} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      {rows.map(([k, n], i) => <span key={k}>{i ? '; ' : ''}{n} <strong>{sgn(now[k] - base[k])} dB</strong></span>)}. The fitted exponent reads {now['fit exponent'].toFixed(2)}.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- D: coherence in nothing */

export function CoherenceLab() {
  const [n, setN] = useState(10);
  const [mix, setMix] = useState(0);
  const [draw, setDraw] = useState(0);
  const tr = useMemo(() => coherenceTrials(n, mix, 1000 + draw), [n, mix, draw]);
  const c = useMemo(() => coherency(tr), [tr]);
  const level = useMemo(() => shuffledLevel(tr, 77 + draw), [tr, draw]);
  return <FlowLab id="spx-coherence-lab" label="Per-trial arrows of two channels and their average, with the level that trial-shuffled pairs give">
    <Canvas fit label={`${n} trials with a shared source of share ${mix.toFixed(2)}. Coherence ${c.abs.toFixed(3)}, imaginary part ${sgn(c.im, 3)}, trial-shuffled level ${level.toFixed(3)}.`} height={150} max={320}>
      {E => {
        const out = [], cx = 70, cy = 72, r = 58;
        out.push(<L key="re" plain c={ink.axis} sw={0.8} p={[[cx - r - 6, cy], [cx + r + 6, cy]]} />);
        out.push(<L key="im" plain c={ink.axis} sw={0.8} p={[[cx, cy - r - 6], [cx, cy + r + 6]]} />);
        tr.forEach((t, i) => {
          const a = t.xr * t.yr + t.xi * t.yi, b = t.xi * t.yr - t.xr * t.yi, m = Math.hypot(a, b) || 1, s = Math.min(1, m / 2.5);
          out.push(<L key={`a${i}`} plain c={ink.adapted} so={0.5} sw={0.9} p={[[cx, cy], [cx + r * s * a / m, cy - r * s * b / m]]} />);
        });
        out.push(<L key="m" c={ink.shared} sw={2.6} p={[[cx, cy], [cx + r * c.re + 0.01, cy - r * c.im]]} />);
        out.push(<L key="lv" plain c={ink.warn} sw={1.2} dash="3 3" close p={Array.from({ length: 49 }, (_, k) => [cx + r * level * Math.cos(2 * Math.PI * k / 48), cy - r * level * Math.sin(2 * Math.PI * k / 48)])} />);
        const tx = cx + r + 16;
        out.push(<T key="t1" x={tx} y={30} a="start" c={ink.shared}>{`|C| = ${c.abs.toFixed(3)}`}</T>);
        out.push(<T key="t2" x={tx} y={48} a="start" c={ink.text}>{`Im C = ${sgn(c.im, 3)}`}</T>);
        out.push(<T key="t3" x={tx} y={66} a="start" c={ink.warn}>{`shuffled ${level.toFixed(3)}`}</T>);
        out.push(<T key="t4" x={tx} y={84} a="start" c={ink.muted}>{`trials: ${n}`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'one trial\'s cross-spectrum (direction)', c: ink.adapted, line: true }, { name: 'their normalised average: coherency', c: ink.shared, line: true }, { name: 'circle: the trial-shuffled level', c: ink.warn, line: true, dash: '3 3' }]} />
    <FlowControls>
      <FlowSlider name="Trials" value={n} min={5} max={200} step={5} onChange={setN} format={v => String(v)} />
      <FlowSlider name="Share of one source in both" value={mix} min={0} max={0.9} step={0.05} onChange={setMix} format={v => v.toFixed(2)} />
      <FlowChoice label="Data" options={[[0, "draw 1"], [1, "draw 2"], [2, "draw 3"]]} value={draw} onChange={setDraw} />
    </FlowControls>
    <FlowReadout>
      Coherence <strong>{c.abs.toFixed(3)}</strong> against a trial-shuffled level of <strong>{level.toFixed(3)}</strong>{c.abs > 1.5 * level ? ': clearly above what unrelated trials give' : ': no more than unrelated trials give'}. The imaginary part is {sgn(c.im, 3)}{mix > 0 ? ': a source seen by both electrodes at once adds only to the real part' : ''}.
    </FlowReadout>
  </FlowLab>;
}
