import { useMemo } from 'react';
import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './SpxShared.jsx';
import { Microwire, ProbeShank, Pyramidal } from '../anatomy/index.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { results } from '../../../data/spectral-results.js';
import { A_FREQS, burstReadings, burstTrace, morletMap, rng, target } from '../../../data/spectral-model.js';
import { trace } from './SpxFiguresA.jsx';

/* Drawings and result plots of sections 5 to 12 and the Deeper part of Spectral and
 * Time-Frequency Analysis of Neural Signals.  Plotted values come from spectral-results.js or
 * from spectral-model.js with a fixed seed; nothing measured is typed in here. */

const D = results.draw, E1 = results.e1, E2 = results.e2, E3 = results.e3, X4 = results.extras;

/* ---------------------------------------------------------------- E1 plot: two peaks against spread */

export function MatchedFigure() {
  const S = E1.table.shallow;
  const fams = [
    ['Welch', ['Welch 0.5 s', 'Welch 1 s', 'Welch 2 s'], ink.adapted, 'square'],
    ['multitaper', ['multitaper NW 2', 'multitaper NW 3', 'multitaper NW 4', 'multitaper NW 6', 'multitaper NW 8'], ink.shared, 'circle'],
    ['smoothed periodogram', ['smoothed m 1', 'smoothed m 2', 'smoothed m 4', 'smoothed m 6', 'smoothed m 8'], ink.walk, 'triangle'],
  ];
  return <Figure id="matched">
    <Canvas label="Share of records in which the two peaks 4 Hz apart are seen as two, against the spread of the estimate in dB, for each family of estimators as its dial changes. Lower spread costs resolution in every family; at the same spread, multitaper keeps the two peaks apart most often." height={210} max={320}>
      {E => {
        const out = [], x0 = 30, w = E - x0 - 6, y0 = 22, h = 140, X = s => x0 + w * (s - 1) / 2, Y = v => y0 + h - h * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, y0], [x0, y0 + h], [x0 + w, y0 + h]]} />);
        out.push(<L key="m" plain c={ink.warn} sw={1} dash="3 3" p={[[X(1.6), y0], [X(1.6), y0 + h]]} />);
        out.push(<T key="ml" x={X(1.6)} y={12} c={ink.warn}>1.6 dB</T>);
        fams.forEach(([name, arms, c, shape]) => {
          const pts = arms.map(a => [S[a].sd_db.mean, S[a].two_peaks.mean]).sort((p, q) => p[0] - q[0]);
          out.push(<L key={`l${name}`} plain c={c} sw={1.5} p={pts.map(([s, v]) => [X(Math.min(3, s)), Y(v)])} />);
          pts.forEach(([s, v], i) => out.push(<Mark key={`p${name}${i}`} x={X(Math.min(3, s))} y={Y(v)} shape={shape} c={c} size={3.4} />));
        });
        [1, 1.5, 2, 2.5, 3].forEach(v => out.push(<Tc key={`x${v}`} x={X(v)} y={y0 + h + 13} c={ink.axis} lo={x0 - 6} hi={E - 2}>{String(v)}</Tc>));
        [0, 0.5, 1].forEach(v => out.push(<T key={`y${v}`} x={x0 - 4} y={Y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<T key="xl" x={x0 + w} y={y0 + h + 27} a="end" c={ink.muted}>spread of the estimate, dB</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'multitaper (NW 2, 3, 4, 6, 8)', c: ink.shared, shape: 'circle' }, { name: 'Welch (2, 1, 0.5 s segments)', c: ink.adapted, shape: 'square' }, { name: 'smoothed periodogram (m 1 to 8)', c: ink.walk, shape: 'triangle' }, { name: 'up: two peaks 4 Hz apart seen as two (share of records)', c: ink.axis, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D12: one burst shape, two drives */

export function GeneratorFigure() {
  const data = useMemo(() => {
    const fs = 500, n = 600, sig = 0.15 / (2 * Math.sqrt(2 * Math.log(2))), half = Math.ceil(4 * sig * fs);
    const kern = Array.from({ length: 2 * half + 1 }, (_, j) => { const d = (j - half) / fs; return Math.exp(-d * d / (2 * sig * sig)) * Math.cos(2 * Math.PI * 20 * d); });
    const r = rng(19), sparse = new Array(n).fill(0), noise = Array.from({ length: n }, () => r.normal());
    [70, 240, 330, 520].forEach((i, k) => { sparse[i] = k % 2 ? -1 : 1; });
    const conv = d => d.map((_, i) => kern.reduce((s, kv, j) => { const t = i + half - j; return t >= 0 && t < n ? s + kv * d[t] : s; }, 0));
    const a = conv(sparse), b = conv(noise.map(v => 0.163 * v));
    return { kern, sparse, noise, a, b };
  }, []);
  const k = D.kernel;
  return <Figure id="generator">
    <Canvas label="The generator of section 7. Row A: a few impulses at random times, each passed through one burst shape (a 20 Hz carrier under a Gaussian envelope 150 ms wide), give separate bursts. Row B: continuous noise of the same strength through the same shape gives a rhythm whose size wanders. By Campbell's rule both have the same expected spectrum, the shape's own, drawn at the bottom. The steady rhythm is a third generator, matched to them in band power only." height={290} max={320}>
      {E => {
        const out = [], w = E - 8, dw = w * 0.36, gap = w - 2 * dw;
        const row = (y, name, drive, outp, stems) => {
          out.push(<T key={`n${name}`} x={4} y={y} a="start" c={ink.text}>{name}</T>);
          if (stems) drive.forEach((v, i) => { if (v) out.push(<L key={`st${name}${i}`} plain c={ink.adapted} sw={1.8} p={[[4 + dw * i / 599, y + 30], [4 + dw * i / 599, y + 30 - 16 * v]]} />); });
          else out.push(<L key={`dr${name}`} plain c={ink.adapted} sw={0.7} p={trace(drive.map((_, i) => i), drive, [4, y + 10, dw, 40], [0, 599], [-3.2, 3.2])} />);
          out.push(<L key={`ar${name}`} c={ink.muted} sw={1.2} p={[[4 + dw + 6, y + 30], [4 + dw + gap - 6, y + 30]]} />);
          out.push(<T key={`ax${name}`} x={4 + dw + gap / 2} y={y + 24} c={ink.shared}>∗ shape</T>);
          const m = Math.max(...outp.map(Math.abs));
          out.push(<L key={`o${name}`} plain c={ink.shared} sw={1} p={trace(outp.map((_, i) => i), outp.map(v => v / m), [4 + dw + gap, y + 10, dw, 40], [0, 599], [-1.05, 1.05])} />);
        };
        row(14, 'A: a few impulses', data.sparse, data.a, true);
        out.push(<T key="ra" x={4 + w} y={80} a="end" c={ink.text}>separate bursts</T>);
        row(100, 'B: continuous noise', data.noise, data.b, false);
        out.push(<T key="rb" x={4 + w} y={166} a="end" c={ink.text}>a wandering rhythm</T>);
        const sy = 186, sh = 56, sx = 4, sw2 = Math.min(w, 200);
        out.push(<L key="sax" plain c={ink.axis} sw={1} p={[[sx, sy + sh], [sx + sw2, sy + sh]]} />);
        out.push(<L key="sp" plain c={ink.shared} sw={2} p={trace(k.f, k.power, [sx, sy, sw2, sh], [0, 40], [0, 1.05])} />);
        [0, 20, 40].forEach(v => out.push(<Tc key={`f${v}`} x={sx + sw2 * v / 40} y={sy + sh + 13} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="sl" x={sx} y={sy + sh + 27} a="start" c={ink.shared}>both rows: the same expected</T>);
        out.push(<T key="sl2" x={sx} y={sy + sh + 40} a="start" c={ink.shared}>spectrum, rate × |B(f)|², Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the drive (impulses or noise)', c: ink.adapted, line: true }, { name: 'the output, and the shape’s spectrum', c: ink.shared, line: true }, { name: 'the steady rhythm (not drawn) is matched in band power only', c: ink.walk, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D13: power over time, three rhythms */

function powerAt20(duration, ratio, seed, kind = 'bursts') {
  const tr = burstTrace(duration, ratio, seed, kind), map = morletMap(tr.x, 7), i20 = A_FREQS.indexOf(20);
  const edge = Math.ceil(3 * 7 / (2 * Math.PI * 4) * 250);
  return map[i20].slice(edge, map[i20].length - edge);
}

export function PowerFigure() {
  const rows = useMemo(() => [
    ['steady rhythm', powerAt20(null, 4, 41), ink.walk],
    ['Gaussian rhythm', powerAt20(150, 4, 41, 'gauss'), ink.adapted],
    ['bursts, 1 per s', powerAt20(150, 4, 41), ink.shared],
  ], []);
  const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  return <Figure id="power">
    <Canvas label="Power at 20 Hz over seven seconds for three rhythms with the same band power, each divided by its own median, with a line at 6 times the median. The steady rhythm stays near its median; the Gaussian rhythm wanders and crosses the line now and then; bursts sit low and jump far above it. Beside each, the share of time above the line; a Gaussian rhythm's share is 1 in 64 when the median is the true one." height={232} max={320}>
      {E => {
        const out = [], w = E - 8;
        rows.forEach(([name, p, c], k) => {
          const y0 = 8 + k * 72, m = median(p), z = p.map(v => v / m), share = z.filter(v => v > 6).length / z.length;
          out.push(<T key={`n${k}`} x={4} y={y0 + 8} a="start" c={c}>{name}</T>);
          out.push(<T key={`s${k}`} x={4 + w} y={y0 + 8} a="end" c={ink.text}>{`above: ${share.toFixed(3)}`}</T>);
          out.push(<L key={`p${k}`} plain c={c} sw={1} p={trace(z.map((_, i) => i), z, [4, y0 + 12, w, 44], [0, z.length - 1], [0, 15])} />);
          out.push(<L key={`l${k}`} plain c={ink.warn} sw={1} dash="4 3" p={[[4, y0 + 56 - 44 * 6 / 15], [4 + w, y0 + 56 - 44 * 6 / 15]]} />);
        });
        out.push(<T key="ll" x={4} y={226} a="start" c={ink.warn}>dashed: 6 × the median (cut at 15 ×)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D14: the event rule on a map */

export function EventFigure() {
  const data = useMemo(() => {
    const tr = burstTrace(150, 1, 52, 'gauss'), map = morletMap(tr.x, 7), rd = burstReadings(map, 7);
    return { map, rd };
  }, []);
  return <Figure id="events">
    <Canvas label="The event rule on the time-frequency power of a Gaussian rhythm, which contains no bursts. Each pixel is divided by its frequency's median; pixels above 6 times the median are outlined, and local maxima among them are marked as events. The rule finds events here although nothing in the generator is a burst." height={190} max={320}>
      {E => {
        const out = [], w = E - 30, x0 = 26, y0 = 6, h = 140, { map, rd } = data;
        const rowsIdx = A_FREQS.map((f, i) => i).filter(i => A_FREQS[i] >= 12 && A_FREQS[i] <= 32);
        const n = map[0].length, start = rd.edge, stop = Math.min(n - rd.edge, start + 4 * 250), cols = 100;
        const med = rowsIdx.map(i => { const s = map[i].slice(start, stop).sort((a, b) => a - b); return s[s.length >> 1]; });
        rowsIdx.forEach((i, r) => {
          for (let c = 0; c < cols; c += 1) {
            const j = start + Math.floor((stop - start) * c / cols), z = map[i][j] / med[r];
            out.push(<R key={`p${r}_${c}`} x={x0 + w * c / cols} y={y0 + h - h * (r + 1) / rowsIdx.length} w={w / cols + 0.2} h={h / rowsIdx.length + 0.2} r={0} c="none" fill={z > 6 ? ink.warn : ink.adapted} o={Math.min(0.85, 0.08 + 0.1 * z)} />);
          }
        });
        let shown = 0;
        rowsIdx.forEach((i, r) => {
          if (r === 0 || r === rowsIdx.length - 1) return;
          for (let c = 1; c < cols - 1; c += 1) {
            const j = start + Math.floor((stop - start) * c / cols), z = map[i][j] / med[r];
            if (z <= 6) continue;
            const nb = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]].every(([a, b]) => map[rowsIdx[r + a]][start + Math.floor((stop - start) * (c + b) / cols)] / med[r + a] <= z);
            if (nb) { shown += 1; out.push(<Mark key={`e${r}_${c}`} x={x0 + w * (c + 0.5) / cols} y={y0 + h - h * (r + 0.5) / rowsIdx.length} shape="cross" c={ink.text} size={3.5} />); }
          }
        });
        out.push(<T key="f1" x={x0 - 3} y={y0 + 10} a="end" c={ink.axis}>32</T>);
        out.push(<T key="f2" x={x0 - 3} y={y0 + h} a="end" c={ink.axis}>12</T>);
        out.push(<T key="xl" x={x0 + w} y={y0 + h + 14} a="end" c={ink.muted}>4 s of a Gaussian rhythm (Hz up)</T>);
        out.push(<T key="ev" x={x0} y={y0 + h + 28} a="start" c={ink.text}>{`events marked: ${shown}`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'power above 6 × its frequency\'s median', c: ink.warn, shape: 'square' }, { name: 'below', c: ink.adapted, shape: 'square' }, { name: 'an "event": a local maximum above the line', c: ink.text, shape: 'cross' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D15: the surrogate test */

export function SurrogateFigure() {
  const dots = useMemo(() => { const r = rng(61); return Array.from({ length: 19 }, () => 0.012 + 0.012 * r.uniform()); }, []);
  const wig = useMemo(() => { const r = rng(62); return Array.from({ length: 60 }, (_, i) => Math.sin(i / 2.2) * (i > 20 && i < 34 ? 1 : 0.35) + 0.2 * r.normal()); }, []);
  const wig2 = useMemo(() => { const r = rng(63); return Array.from({ length: 60 }, (_, i) => Math.sin(i / 2.2) * (0.55 + 0.25 * Math.sin(i / 7)) + 0.2 * r.normal()); }, []);
  return <Figure id="surrogate">
    <Canvas label="The surrogate test, step by step. A trial is transformed; its amplitudes are kept and its phases drawn afresh; the inverse transform gives a copy with the same spectrum and no bursts, a Gaussian rhythm. The statistic is computed on the session and on 19 such copies; if the session's value is above all 19, it is called bursty at the 5 % level." height={262} max={300}>
      {E => {
        const out = [], gx = 4, gw = 64, rowH = 40;
        const steps = [['a trial', 'trace'], ['amplitudes and phases', 'dials'], ['phases drawn afresh', 'new'], ['back: a copy, no bursts', 'copy']];
        steps.forEach(([name, kind], i) => {
          const y = 6 + i * rowH, mid = y + 14;
          if (kind === 'trace') out.push(<L key="t" plain c={ink.walk} sw={1} p={trace(wig.map((_, j) => j), wig, [gx, y, gw, 28], [0, 59], [-1.4, 1.4])} />);
          if (kind === 'copy') out.push(<L key="c" plain c={ink.adapted} sw={1} p={trace(wig2.map((_, j) => j), wig2, [gx, y, gw, 28], [0, 59], [-1.4, 1.4])} />);
          if (kind === 'dials' || kind === 'new') for (let k = 0; k < 4; k += 1) {
            const cx = gx + 8 + 16 * k, a = kind === 'dials' ? 0.5 + 0.7 * k : 2.6 * k + 1.1;
            out.push(<C key={`d${kind}${k}`} x={cx} y={mid} r={6} c={kind === 'new' ? ink.adapted : ink.line} fill="none" sw={1} />);
            out.push(<L key={`h${kind}${k}`} plain c={kind === 'new' ? ink.adapted : ink.walk} sw={1.4} p={[[cx, mid], [cx + 5 * Math.cos(a), mid - 5 * Math.sin(a)]]} />);
          }
          out.push(<T key={`n${i}`} x={gx + gw + 10} y={mid + 4} a="start" c={kind === 'new' || kind === 'copy' ? ink.adapted : ink.text}>{name}</T>);
          if (i < steps.length - 1) out.push(<L key={`a${i}`} c={ink.muted} sw={1.2} p={[[gx + gw / 2, y + 30], [gx + gw / 2, y + rowH - 2]]} />);
        });
        out.push(<T key="x19" x={gx + gw + 10} y={6 + 3 * rowH + 30} a="start" c={ink.adapted}>× 19 copies</T>);
        const hy = 190, hw = E - 12, X = v => 4 + hw * (v - 0.008) / 0.03;
        out.push(<L key="hax" plain c={ink.axis} sw={1} p={[[4, hy + 24], [4 + hw, hy + 24]]} />);
        dots.forEach((v, i) => out.push(<Mark key={`h${i}`} x={X(v)} y={hy + 18 - (i % 3) * 7} shape="circle" c={ink.adapted} size={2.6} hollow />));
        out.push(<Mark key="obs" x={X(0.034)} y={hy + 14} shape="diamond" c={ink.shared} size={4} />);
        out.push(<T key="hl" x={4} y={hy + 38} a="start" c={ink.muted}>share above 6 × median →</T>);
        out.push(<T key="hl2" x={4} y={hy + 51} a="start" c={ink.muted}>above all 19 copies: bursty, 5 % level</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the session’s statistic', c: ink.shared, shape: 'diamond' }, { name: 'one copy’s statistic', c: ink.adapted, shape: 'circle', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- E2 plot: share test's power */

export function BurstPowerFigure() {
  const rates = [1, 2, 4, 8, 16, 32], ratios = [[4, ink.shared, 'circle'], [1, ink.adapted, 'square'], [0.25, ink.walk, 'triangle']];
  return <Figure id="burstpower">
    <Canvas label="Share of bursty sessions that the share test calls bursty, against the burst rate, at three rhythm-to-background ratios, with 95 % intervals. Below about four bursts per second the test finds them when the rhythm is at least as strong as the background; as bursts overlap the share falls towards the 5 % of a Gaussian rhythm. Grey crosses: band power and peak width, read two-sided; peak width stays near chance, band power flags rare bursts from either side because it scatters more." height={210} max={320}>
      {E => {
        const out = [], x0 = 30, w = E - x0 - 8, y0 = 10, h = 140, X = i => x0 + 12 + (w - 12) * i / 5, Y = v => y0 + h - h * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, y0], [x0, y0 + h], [x0 + w, y0 + h]]} />);
        out.push(<L key="f" plain c={ink.axis} sw={1} dash="2 3" p={[[x0, Y(0.05)], [x0 + w, Y(0.05)]]} />);
        rates.forEach((R, i) => ['band', 'fwhm'].forEach(k => ratios.forEach(([q]) => out.push(<Mark key={`g${i}${k}${q}`} x={X(i)} y={Y(E2.cells[`bursts|${R}|${q}`].power[k].share)} shape="cross" c={ink.axis} size={2.4} />))));
        ratios.forEach(([q, c, shape], j) => {
          const pts = rates.map((R, i) => [X(i) + (j - 1) * 3, E2.cells[`bursts|${R}|${q}`].power.share]);
          out.push(<L key={`l${q}`} plain c={c} sw={1.5} p={pts.map(([x, p]) => [x, Y(p.share)])} />);
          pts.forEach(([x, p], i) => { out.push(<L key={`ci${q}${i}`} plain c={c} sw={1} p={[[x, Y(p.low)], [x, Y(p.high)]]} />); out.push(<Mark key={`m${q}${i}`} x={x} y={Y(p.share)} shape={shape} c={c} size={3.2} />); });
        });
        rates.forEach((R, i) => out.push(<T key={`x${i}`} x={X(i)} y={y0 + h + 13} c={ink.axis}>{String(R)}</T>));
        [0, 0.5, 1].forEach(v => out.push(<T key={`y${v}`} x={x0 - 4} y={Y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<T key="xl" x={x0 + w} y={y0 + h + 27} a="end" c={ink.muted}>bursts per second, 150 ms each</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rhythm 4 × the background', c: ink.shared, shape: 'circle' }, { name: 'equal', c: ink.adapted, shape: 'square' }, { name: 'a quarter', c: ink.walk, shape: 'triangle' }, { name: 'band power and peak width (all ratios)', c: ink.axis, shape: 'cross' }, { name: '5 %: what a Gaussian rhythm gives', c: ink.axis, line: true, dash: '2 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D16: line plus bump, rotated */

export function LogLogFigure() {
  const f = useMemo(() => Array.from({ length: 200 }, (_, i) => 10 ** (0 + 1.65 * i / 199)), []);
  const db = (chi, h) => f.map(v => 10 * Math.log10(target(v, chi, 0, h)));
  const bands = [['θ', 4, 8], ['α', 8, 12], ['β', 13, 30], ['γ', 30, 45]];
  return <Figure id="loglog">
    <Canvas label="A spectrum on log-log axes as a straight aperiodic line plus a bump at 10 Hz. Rotating the line about 20 Hz, from exponent 2.0 to 1.7, with the bump unchanged, lowers every band below 20 Hz and raises every band above it: the band boxes change although no rhythm did." height={226} max={320}>
      {E => {
        const out = [], x0 = 26, w = E - x0 - 6, y0 = 8, h = 150, lx = v => x0 + w * Math.log10(v) / 1.65, Y = d => y0 + h - h * (d + 20) / 52;
        bands.forEach(([name, a, b], i) => { out.push(<R key={`b${i}`} x={lx(a)} y={y0} w={lx(b) - lx(a)} h={h} r={0} c="none" fill={ink.axis} o={i % 2 ? 0.1 : 0.2} />); out.push(<T key={`bn${i}`} x={(lx(a) + lx(b)) / 2} y={y0 + h + 13} c={ink.text}>{name}</T>); });
        out.push(<L key="base" plain c={ink.shared} sw={2} p={f.map((v, i) => [lx(v), Y(db(2.0, 0.5)[i])])} />);
        out.push(<L key="flat" plain c={ink.warn} sw={1.6} dash="5 3" p={f.map((v, i) => [lx(v), Y(db(1.7, 0.5)[i])])} />);
        out.push(<L key="ap" plain c={ink.walk} sw={1} dash="2 3" p={f.map((v, i) => [lx(v), Y(db(2.0, 0)[i])])} />);
        out.push(<C key="piv" x={lx(20)} y={Y(0)} r={3} c={ink.text} fill={ink.ground} />);
        [1, 10, 40].forEach(v => out.push(<Tc key={`x${v}`} x={lx(v)} y={y0 + h + 27} c={ink.axis} lo={x0 - 6} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="xl" x={x0 + w} y={y0 + h + 40} a="end" c={ink.muted}>Hz (log)</T>);
        out.push(<T key="yl" x={x0 - 4} y={y0 + 10} a="end" c={ink.axis}>dB</T>);
        out.push(<T key="pl" x={x0} y={y0 + h + 54} a="start" c={ink.text}>circle: the pivot, 20 Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'line + bump, exponent 2.0', c: ink.shared, line: true }, { name: 'the same bump, exponent 1.7', c: ink.warn, line: true, dash: '5 3' }, { name: 'the aperiodic line alone', c: ink.walk, line: true, dash: '2 3' }, { name: 'band boxes θ 4–8, α 8–12, β 13–30, γ 30–45 Hz', c: ink.axis, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D17: flank rule and fitted line */

export function FlankFigure() {
  const f = useMemo(() => Array.from({ length: 160 }, (_, i) => 2 + 43 * i / 159), []);
  return <Figure id="flank">
    <Canvas label="Two ways to measure the alpha peak above the background, on one spectrum in log-log. The flank rule draws a straight line through the 5–7 Hz and 13–15 Hz flanks and takes the average height of 8–12 Hz above it. The fitted line uses 2–45 Hz with 6–14 Hz left out and takes the largest height in 8–12 Hz above it." height={200} max={320}>
      {E => {
        const out = [], x0 = 10, w = E - x0 - 6, y0 = 8, h = 150, lmin = Math.log10(2), lmax = Math.log10(45), lx = v => x0 + w * (Math.log10(v) - lmin) / (lmax - lmin);
        const d = f.map(v => 10 * Math.log10(target(v, 2, 0, 0.5))), Y = v => y0 + h - h * (v + 20) / 50;
        [[5, 7], [13, 15]].forEach(([a, b], i) => out.push(<L key={`fl${i}`} plain c={ink.adapted} sw={5} p={[[lx(a), y0 + h - 4], [lx(b), y0 + h - 4]]} />));
        out.push(<L key="ex" plain c={ink.warn} sw={1.6} dash="3 2" p={[[lx(6), y0 + h - 12], [lx(14), y0 + h - 12]]} />);
        out.push(<L key="sp" plain c={ink.shared} sw={2} p={f.map((v, i) => [lx(v), Y(d[i])])} />);
        const line = v => 10 * Math.log10(target(v, 2, 0, 0));
        out.push(<L key="fit" plain c={ink.walk} sw={1.4} dash="5 3" p={[[lx(2), Y(line(2))], [lx(45), Y(line(45))]]} />);
        out.push(<L key="res" c={ink.text} sw={1.4} p={[[lx(10), Y(line(10))], [lx(10), Y(d[f.findIndex(v => v >= 10)]) + 2]]} />);
        [2, 10, 45].forEach(v => out.push(<Tc key={`x${v}`} x={lx(v)} y={y0 + h + 13} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="xl" x={x0 + w} y={y0 + h + 27} a="end" c={ink.muted}>Hz (log)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the spectrum', c: ink.shared, line: true }, { name: 'the background line (flank rule or fit)', c: ink.walk, line: true, dash: '5 3' }, { name: 'flanking bands 5–7 and 13–15 Hz (thick, at the bottom)', c: ink.adapted, line: true }, { name: '6–14 Hz, left out of the fit', c: ink.warn, line: true, dash: '3 2' }, { name: 'arrow: the peak’s height above the line', c: ink.text, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- E3 plot: changes by reading */

export function ChangesFigure() {
  const rowsDef = [['band alpha 8-12', 'band power, α'], ['relative alpha 8-12', 'relative power, α'], ['relative gamma 30-45', 'relative power, 30–45 Hz'], ['flank alpha', 'flank rule, α'], ['fit alpha', 'fitted line, α']];
  const conds = [['exponent 1.7', 'exponent 2.0 → 1.7', ink.warn, 'circle'], ['offset +3 dB', 'offset +3 dB', ink.walk, 'square'], ['peak +3 dB', 'peak +3 dB', ink.shared, 'diamond']];
  return <Figure id="changes">
    <Canvas label="The change each reading reports, in dB, under three conditions that each change one thing, with 95 % intervals over five worlds. Only the peak change is a change of the rhythm. Band power and relative power move under the background changes; the flank rule and the fitted line stay near zero there and move only with the peak." height={E => 30 + 5 * 42 + 34} max={320}>
      {E => {
        const out = [], x0 = 4, lw = 0, w = E - 8, X = v => x0 + w * (v + 4) / 9;
        rowsDef.forEach(([k, name], r) => {
          const y = 14 + r * 42;
          out.push(<T key={`n${r}`} x={x0 + lw} y={y} a="start" c={ink.text}>{name}</T>);
          out.push(<L key={`z${r}`} plain c={ink.axis} sw={1} p={[[X(0), y + 4], [X(0), y + 30]]} />);
          conds.forEach(([c, , col, shape], j) => {
            const iv = E3.changes[c][k], yy = y + 9 + j * 8;
            out.push(<L key={`i${r}${j}`} plain c={col} sw={1.2} p={[[X(Math.max(-4, iv.low)), yy], [X(Math.min(5, iv.high)), yy]]} />);
            out.push(<Mark key={`m${r}${j}`} x={X(Math.max(-4, Math.min(5, iv.mean)))} y={yy} shape={shape} c={col} size={3} />);
          });
        });
        const ya = 30 + 5 * 42;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, ya], [x0 + w, ya]]} />);
        [-4, -2, 0, 2, 4].forEach(v => out.push(<Tc key={`x${v}`} x={X(v)} y={ya + 13} c={ink.axis} lo={2} hi={E - 2}>{String(v).replace('-', '−')}</Tc>));
        out.push(<T key="xl" x={x0 + w} y={ya + 27} a="end" c={ink.muted}>reported change, dB</T>);
        return out;
      }}
    </Canvas>
    <Key items={conds.map(([, name, c, shape]) => ({ name, c, shape }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- D18: spikes in the field band */

export function SpikeLeakFigure() {
  const sp = D.spike, wd = X4.spikes.world;
  return <Figure id="spikeleak">
    <Canvas label="A pyramidal cell beside the bare tip of a wire electrode fires spikes of the module's shape (trough-to-peak 0.565 ms). Its spectrum is broad, reaching kilohertz. A low-pass filter at 300 Hz keeps a tail of it in 80–200 Hz. Below, the field band's density with no firing, with five cells firing at 40 Hz (a broad rise, no peak), and with a 50 Hz rhythm added (a narrow peak)." height={320} max={320}>
      {E => {
        const out = [], w = E - 8;
        out.push(<Units key="cell">
          <Pyramidal at={{ x: 19, y: 34, scale: 0.44 }} apical={36} length={16} collaterals={false} stroke={ink.walk} />
          <Microwire at={{ x: 40, y: 38 }} length={38} bare={8} width={4} stroke={ink.adapted} metal={ink.adapted} />
        </Units>);
        out.push(<T key="cl" x={4} y={64} a="start" c={ink.muted}>cell and</T>);
        out.push(<T key="ell" x={4} y={77} a="start" c={ink.adapted}>electrode</T>);
        const sx = 92, sw2 = 70;
        out.push(<L key="spk" plain c={ink.shared} sw={1.6} p={trace(sp.t_ms, sp.y, [sx, 8, sw2, 40], [sp.t_ms[0], sp.t_ms[sp.t_ms.length - 1]], [-1.05, 0.6])} />);
        out.push(<T key="spl" x={sx} y={64} a="start" c={ink.shared}>spike, 2.2 ms</T>);
        const fx = sx + sw2 + 10, fw = E - fx - 4, LX = v => fx + fw * Math.log10(v) / Math.log10(5000);
        out.push(<L key="sps" plain c={ink.shared} sw={1.4} p={sp.f.map((v, i) => [LX(v), 8 + 40 * (-sp.db[i]) / 40])} />);
        out.push(<L key="lp" plain c={ink.adapted} sw={1} dash="3 2" p={[[LX(300), 4], [LX(300), 52]]} />);
        out.push(<Tc key="lpl" x={LX(300)} y={77} c={ink.adapted} lo={fx} hi={E - 2}>300 Hz</Tc>);
        const y0 = 104, h = 150, f = wd.freqs, X = v => 4 + w * v / 300, Y = d => y0 + h - h * (Math.min(9.5, Math.max(-21, d)) + 22) / 32;
        const dB = a => a.map(v => 10 * Math.log10(Math.max(v, 1e-6)));
        out.push(<R key="hgb" x={X(80)} y={y0} w={X(200) - X(80)} h={h} r={0} c="none" fill={ink.axis} o={0.18} />);
        out.push(<T key="hgl" x={X(140)} y={y0 - 6} c={ink.text}>80–200 Hz</T>);
        const sel = f.map((v, i) => i).filter(i => f[i] >= 20 && f[i] <= 290);
        out.push(<L key="r0" plain c={ink.walk} sw={1.2} p={sel.map(i => [X(f[i]), Y(dB(wd.r0)[i])])} />);
        out.push(<L key="r40" plain c={ink.shared} sw={1.6} p={sel.map(i => [X(f[i]), Y(dB(wd.r40)[i])])} />);
        out.push(<L key="g" plain c={ink.warn} sw={1.2} dash="4 2" p={sel.filter(i => f[i] <= 120).map(i => [X(f[i]), Y(dB(wd.gamma)[i])])} />);
        [0, 100, 200].forEach(v => out.push(<Tc key={`x${v}`} x={X(v)} y={y0 + h + 13} c={ink.axis} lo={2} hi={E - 2}>{String(v)}</Tc>));
        out.push(<T key="xl" x={4 + w} y={y0 + h + 27} a="end" c={ink.muted}>Hz; density in dB of µV²/Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'field band from 20 Hz; top: the spike’s spectrum from 1 Hz to 5 kHz (log)', c: ink.axis, line: true }, { name: 'no firing', c: ink.walk, line: true }, { name: 'five cells at 40 Hz: a broad rise', c: ink.shared, line: true }, { name: 'a 50 Hz rhythm added (10 Hz firing): a peak', c: ink.warn, line: true, dash: '4 2' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D19: phase, and a filter that makes a rhythm */

export function PhaseFigure() {
  const sig = useMemo(() => {
    const r = rng(73), n = 512, xr = Array.from({ length: n }, () => r.normal());
    const fs = 128, re = new Float64Array(n), im = new Float64Array(n);
    xr.forEach((v, i) => { re[i] = v; });
    // band-pass 8-12 Hz by masking the transform (drawing only)
    const fftm = (a, b, inv) => { // tiny DFT for 512 points is fine
      const N = a.length, ar = new Float64Array(N), ai = new Float64Array(N);
      for (let k = 0; k < N; k += 1) { let sr = 0, si = 0; for (let t = 0; t < N; t += 1) { const ang = (inv ? 2 : -2) * Math.PI * k * t / N; sr += a[t] * Math.cos(ang) - b[t] * Math.sin(ang); si += a[t] * Math.sin(ang) + b[t] * Math.cos(ang); } ar[k] = inv ? sr / N : sr; ai[k] = inv ? si / N : si; }
      return [ar, ai];
    };
    const [Xr, Xi] = fftm(re, im, false);
    const Ar = new Float64Array(n), Ai = new Float64Array(n);
    for (let k = 0; k < n / 2; k += 1) { const f = k * fs / n; if (f >= 8 && f <= 12) { Ar[k] = 2 * Xr[k]; Ai[k] = 2 * Xi[k]; } }
    const [yr, yi] = fftm(Ar, Ai, true);
    return { x: xr, y: Array.from(yr), env: Array.from(yr).map((v, i) => Math.hypot(v, yi[i])) };
  }, []);
  return <Figure id="phase">
    <Canvas label="White noise in, through an 8 to 12 Hz band-pass filter, out comes a trace that looks like a rhythm, with an envelope and a phase at every moment. The analytic signal is drawn as a rotating arrow whose length is the envelope. Nothing in the input was rhythmic: a filter can make a rhythm out of noise." height={222} max={320}>
      {E => {
        const out = [], w = E - 8;
        out.push(<L key="x" plain c={ink.walk} sw={0.8} p={trace(sig.x.map((_, i) => i), sig.x, [4, 8, w, 40], [0, 511], [-3.5, 3.5])} />);
        out.push(<T key="xl" x={4} y={62} a="start" c={ink.text}>white noise in</T>);
        out.push(<L key="filt" plain c={ink.adapted} sw={1.6} p={[[30, 92], [42, 92], [46, 74], [58, 74], [62, 92], [74, 92]]} />);
        out.push(<T key="fl" x={82} y={88} a="start" c={ink.adapted}>band-pass 8–12 Hz</T>);
        out.push(<L key="a1" c={ink.muted} sw={1.2} p={[[16, 66], [16, 90]]} />);
        out.push(<L key="a2" c={ink.muted} sw={1.2} p={[[16, 94], [16, 106]]} />);
        const m = Math.max(...sig.env);
        out.push(<L key="env" plain c={ink.text} sw={2} dash="5 3" p={trace(sig.env.map((_, i) => i), sig.env.map(v => v / m), [4, 108, w * 0.7, 60], [0, 511], [-1.05, 1.05])} />);
        out.push(<L key="y" plain c={ink.shared} sw={1.4} p={trace(sig.y.map((_, i) => i), sig.y.map(v => v / m), [4, 108, w * 0.7, 60], [0, 511], [-1.05, 1.05])} />);
        out.push(<T key="yl" x={4} y={186} a="start" c={ink.shared}>out: looks like a rhythm</T>);
        out.push(<T key="yl2" x={4} y={199} a="start" c={ink.muted}>dashed: its envelope</T>);
        const ax = 4 + w * 0.86, ay = 138;
        out.push(<C key="c" x={ax} y={ay} r={24} c={ink.axis} fill="none" sw={1} />);
        out.push(<L key="ar" c={ink.shared} sw={2} p={[[ax, ay], [ax + 13, ay - 17]]} />);
        out.push(<T key="al" x={E - 4} y={212} a="end" c={ink.muted}>arrow: envelope, phase</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D20: coherence as averaged arrows */

export function CoherenceFigure() {
  const sets = useMemo(() => {
    const r = rng(81), mk = (n, spread, centre) => Array.from({ length: n }, () => { const a = centre + spread * r.normal(), m = 0.6 + 0.4 * r.uniform(); return [m * Math.cos(a), m * Math.sin(a)]; });
    return [['aligned phases', '20 trials', mk(20, 0.35, 0.6), ink.adapted], ['random phases', '20 trials', mk(20, 100, 0), ink.adapted], ['random phases', '5 trials', mk(5, 100, 0), ink.adapted], ['one source in both', 'zero lag', mk(20, 0.25, 0), ink.warn]];
  }, []);
  return <Figure id="coherence">
    <Canvas label="Coherence as an average of arrows. Each trial's cross-spectrum at one frequency is an arrow; coherence is the length of their average, after normalising by the power. Aligned arrows give a long average. Random arrows mostly cancel, but with five trials the average is still clearly longer than zero: that is the bias. One source picked up by both electrodes gives arrows along the real axis, at zero lag; their imaginary part is near zero." height={256} max={320}>
      {E => {
        const out = [], cw = (E - 8) / 2, r = Math.min(34, cw / 2 - 10);
        sets.forEach(([name, sub, arr, c], k) => {
          const cx = 4 + cw * (k % 2 + 0.5), cy = 48 + Math.floor(k / 2) * 126;
          out.push(<L key={`re${k}`} plain c={ink.axis} sw={0.8} p={[[cx - r - 4, cy], [cx + r + 4, cy]]} />);
          out.push(<L key={`im${k}`} plain c={ink.axis} sw={0.8} p={[[cx, cy - r - 4], [cx, cy + r + 4]]} />);
          arr.forEach(([a, b], i) => out.push(<L key={`a${k}${i}`} plain c={c} so={0.6} sw={1} p={[[cx, cy], [cx + r * a, cy - r * b]]} />));
          const mx = arr.reduce((s, p) => s + p[0], 0) / arr.length, my = arr.reduce((s, p) => s + p[1], 0) / arr.length;
          out.push(<L key={`m${k}`} c={ink.shared} sw={2.4} p={[[cx, cy], [cx + r * mx + 0.01, cy - r * my]]} />);
          out.push(<T key={`n${k}`} x={cx} y={cy + r + 20} c={ink.text}>{name}</T>);
          out.push(<T key={`n2${k}`} x={cx} y={cy + r + 33} c={ink.muted}>{sub}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'one trial’s arrow', c: ink.adapted, line: true }, { name: 'their average: its length is the coherence', c: ink.shared, line: true }, { name: 'arrows of one source seen twice', c: ink.warn, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D21: many pixels, clusters */

export function PixelsFigure() {
  const grid = useMemo(() => {
    const r = rng(91), nx = 30, ny = 12, g = Array.from({ length: ny }, () => Array.from({ length: nx }, () => r.normal()));
    const s = g.map((row, y) => row.map((_, x) => { let a = 0, k = 0; for (let dy = -1; dy <= 1; dy += 1) for (let dx = -2; dx <= 2; dx += 1) { const yy = y + dy, xx = x + dx; if (g[yy] && g[yy][xx] !== undefined) { a += g[yy][xx]; k += 1; } } return a / Math.sqrt(k); }));
    const all = s.flat(), m = all.reduce((t, v) => t + v, 0) / all.length;
    const sd = Math.sqrt(all.reduce((t, v) => t + (v - m) ** 2, 0) / (all.length - 1));
    return { s, thr: 1.96 * sd, sd };
  }, []);
  return <Figure id="pixels">
    <Canvas label="A time-frequency map of a comparison between two conditions, with no effect at all. Every pixel gets its own test; pixels past the threshold are filled. Neighbouring pixels are correlated, so false ones come in blobs: clusters. A cluster test sums each cluster's statistic and compares the largest with the largest found after shuffling the condition labels many times." height={206} max={320}>
      {E => {
        const { s: map, thr, sd } = grid, out = [], ny = map.length, nx = map[0].length, w = E - 8, cw = w / nx, ch = 9;
        map.forEach((row, y) => row.forEach((v, x) => out.push(<R key={`p${y}_${x}`} x={4 + x * cw} y={6 + y * ch} w={cw - 0.4} h={ch - 0.4} r={0} c="none" fill={Math.abs(v) > thr ? ink.warn : ink.adapted} o={Math.abs(v) > thr ? 0.8 : 0.08 + 0.06 * Math.abs(v) / sd} />)));
        out.push(<T key="l" x={4} y={6 + ny * ch + 14} a="start" c={ink.text}>a test per pixel, no effect anywhere</T>);
        const hy = 6 + ny * ch + 26, hh = 40, r = rng(93), masses = Array.from({ length: 40 }, () => 4 + 30 * (-Math.log(1 - r.uniform())) / 3);
        masses.forEach((m, i) => out.push(<Mark key={`h${i}`} x={8 + (w - 8) * Math.min(1, m / 60)} y={hy + hh - 4 - (i % 4) * 7} shape="circle" c={ink.adapted} size={2.2} hollow />));
        out.push(<L key="hax" plain c={ink.axis} sw={1} p={[[4, hy + hh], [4 + w, hy + hh]]} />);
        out.push(<T key="hl" x={4} y={hy + hh + 14} a="start" c={ink.muted}>largest cluster per shuffle</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'a pixel past the 5 % threshold', c: ink.warn, shape: 'square' }, { name: 'one shuffle\'s largest cluster', c: ink.adapted, shape: 'circle', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D22: the decision chain */

export function DecisionFigure() {
  const steps = [
    ['the question', 'peak? timing? bursts? coupling?'],
    ['what must be resolved', 'Hz apart, ms long'],
    ['window and estimator', 'window, half-bandwidth, cycles'],
    ['a reference', 'Gaussian copies, flanks, shuffles'],
    ['the claim', 'with its settings and rival'],
  ];
  const col = [ink.line, ink.line, ink.adapted, ink.adapted, ink.shared];
  return <Figure id="decision">
    <Canvas label="The decision chain of the answer: state the question; say what must be resolved in frequency and time; choose the window and estimator from that; compare with a reference that has the same spectrum or background; make the claim with its settings and the simple rival beside it." height={5 * 40 + 4} max={300}>
      {E => {
        const out = [];
        steps.forEach(([a, b], i) => {
          const y = 12 + i * 40;
          out.push(<C key={`c${i}`} x={12} y={y} r={7} c={col[i]} fill={ink.fill} sw={1.8} />);
            out.push(<T key={`a${i}`} x={26} y={y + 4} a="start" c={ink.text}>{a}</T>);
          out.push(<T key={`b${i}`} x={26} y={y + 18} a="start" c={ink.muted}>{b}</T>);
          if (i < steps.length - 1) out.push(<L key={`l${i}`} c={ink.muted} sw={1.2} p={[[12, y + 8], [12, y + 31]]} />);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- full pass, Dec 2026 */

/* Four different changes that all lower the power in the alpha band (after Donoghue and colleagues' Fig. 1c). */
const AMB = [
  ['peak lower', { h: 0.3 }], ['peak moved', { fc: 11.8 }],
  ['all lower', { off: -1.5 }], ['line flatter', { chi: 1.5 }],
];
const ambS = (f, { chi = 2.0, off = 0, h = 0.5, fc = 10, sd = 1.2 } = {}) => (f / 20) ** (-chi) * 10 ** (off / 10) * 10 ** (h * Math.exp(-((f - fc) ** 2) / (2 * sd * sd)));
export const ambBandChange = p => { const fs = Array.from({ length: 401 }, (_, i) => 8 + 4 * i / 400), m = q => fs.reduce((a, v) => a + ambS(v, q), 0) / fs.length; return 10 * Math.log10(m(p) / m({})); };
export function AmbiguityFigure() {
  const f = useMemo(() => Array.from({ length: 120 }, (_, i) => 10 ** (0.6 + 0.88 * i / 119)), []);
  return <Figure id="ambiguity">
    <Canvas label={`Four small spectra on log-log axes, each the same baseline (a straight aperiodic line with an alpha peak at 10 Hz, grey) and a changed spectrum (salmon, dashed). First: the peak is lower. Second: the peak has moved up to 11.8 Hz. Third: the whole spectrum is lower by 1.5 dB. Fourth: the aperiodic line is flatter, exponent 1.5 instead of 2.0, turned about 20 Hz, with the peak unchanged. In every panel the mean power in the 8 to 12 Hz band falls, by ${AMB.map(([, p]) => Math.abs(ambBandChange(p)).toFixed(1)).join(', ')} dB.`} height={E => (E >= 300 ? 164 : 364)} max={320}>
      {E => {
        const out = [], two = E >= 300, pw = two ? (E - 14) / 4 : (E - 10) / 2, ph = 96;
        AMB.forEach(([name, p], k) => {
          const col = two ? k : k % 2, row = two ? 0 : Math.floor(k / 2), x0 = 4 + col * (pw + 2), y0 = 10 + row * 172;
          const lx = v => x0 + 4 + (pw - 8) * (Math.log10(v) - 0.6) / 0.88, Y = d => y0 + ph - ph * (d + 6) / 21;
          out.push(<R key={`band${k}`} x={lx(8)} y={y0} w={lx(12) - lx(8)} h={ph} r={0} c="none" fill={ink.axis} o={0.22} />);
          out.push(<L key={`ax${k}`} plain c={ink.axis} sw={0.8} p={[[x0 + 2, y0], [x0 + 2, y0 + ph], [x0 + pw - 2, y0 + ph]]} />);
          out.push(<L key={`b${k}`} plain c={ink.walk} sw={1.4} p={f.map(v => [lx(v), Y(10 * Math.log10(ambS(v)))])} />);
          out.push(<L key={`c${k}`} plain c={ink.warn} sw={1.4} dash="4 2" p={f.map(v => [lx(v), Y(10 * Math.log10(ambS(v, p)))])} />);
          out.push(<T key={`n${k}`} x={x0 + pw / 2} y={y0 + ph + 16} c={ink.text}>{name}</T>);
          out.push(<T key={`d${k}`} x={x0 + pw / 2} y={y0 + ph + 30} c={ink.warn}>{`α ${ambBandChange(p).toFixed(1).replace('-', '−')} dB`}</T>);
        });
        out.push(<T key="xl" x={E - 4} y={two ? 156 : 356} a="end" c={ink.muted}>4 to 30 Hz, log; grey box: 8–12 Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'baseline: line + alpha peak', c: ink.walk, line: true }, { name: 'after the change', c: ink.warn, line: true, dash: '4 2' }]} />
  </Figure>;
}

/* One source, two electrodes: the field spreads through tissue, so both electrodes see the same signal at once. */
export function FieldSpreadFigure() {
  return <Figure id="field-spread">
    <Canvas label="Schematic, not to scale. A slab of cortex in which a patch of pyramidal cells is active together: their synaptic currents make one source of field potential, whose field spreads through the tissue as nested contours. Two probe shanks stand at different distances, A near the patch and B farther away; a reference electrode lies on the surface far off. Below, the traces at A and B: the same wave, smaller at B, peaking at the same moments, with no delay." height={262} max={320}>
      {E => {
        const out = [], pia = 26, depth = 104, sx = E * 0.3, sy = pia + 66;
        out.push(<T key="h" x={4} y={12} a="start" c={ink.muted}>one source</T>);
        out.push(<Units key="slab">
          <CortexSlab at={{ x: 4, y: pia }} width={E - 8} depth={depth} white={0} boundaries={false} texture={0.4} vessels={false} />
          {[-11, 0, 11].map((dx, i) => <Pyramidal key={i} at={{ x: sx + dx, y: sy + (i % 2) * 4, scale: 0.34 }} apical={(sy + (i % 2) * 4 - pia - 3) / 0.34 - 26} length={10} collaterals={false} stroke={ink.shared} />)}
        </Units>);
        // nested contours of equal potential round the active patch
        // a contour that would leave the slab's side stops at it
        [16, 30, 46, 64].forEach((r, i) => out.push(<L key={`iso${i}`} plain c={ink.shared} sw={0.9} dash="2 3" p={Array.from({ length: 161 }, (_, k) => { const a = Math.PI * k / 160; return [sx + r * 1.25 * Math.cos(a), Math.max(pia + 1, sy - 8 - 0.8 * r * Math.sin(a))]; }).filter(([x]) => x > 6 && x < E - 6)} />));
        const A = sx + 30, B = E - 40;
        out.push(<Units key="probes">
          <ProbeShank at={{ x: A, y: sy + 4, scale: 0.8 }} length={(sy + 4 - pia + 10) / 0.8} layout="column" sites={4} width={6} base={false} stroke={ink.adapted} siteFill={ink.adapted} />
          <ProbeShank at={{ x: B, y: sy + 4, scale: 0.8 }} length={(sy + 4 - pia + 10) / 0.8} layout="column" sites={4} width={6} base={false} stroke={ink.adapted} siteFill={ink.adapted} />
        </Units>);
        out.push(<T key="A" x={A + 6} y={pia - 4} a="start" c={ink.adapted}>A</T>);
        out.push(<T key="B" x={B + 6} y={pia - 4} a="start" c={ink.adapted}>B</T>);
        out.push(<L key="ref" plain close c={ink.neutral} fill={ink.neutral} sw={1} p={[[E - 16, pia - 3], [E - 8, pia - 3], [E - 8, pia], [E - 16, pia]]} />);
        out.push(<T key="refl" x={E - 4} y={pia - 8} a="end" c={ink.muted}>ref</T>);
        out.push(<T key="src" x={4} y={pia + depth + 14} a="start" c={ink.shared}>active patch: the source</T>);
        // the two recorded traces: one wave, scaled, no delay
        const t0 = 30, t1 = E - 8, wave = (u, a) => a * (Math.sin(2 * Math.PI * 4.2 * u) * Math.exp(-((u - 0.5) ** 2) / 0.08));
        [['A', 1, 176], ['B', 0.45, 210]].forEach(([n, a, y]) => {
          out.push(<T key={`tl${n}`} x={4} y={y + 4} a="start" c={ink.adapted}>{n}</T>);
          out.push(<L key={`tr${n}`} plain c={ink.adapted} sw={1.4} p={Array.from({ length: 121 }, (_, i) => { const u = i / 120; return [t0 + (t1 - t0) * u, y - 14 * wave(u, a)]; })} />);
        });
        const peak = 0.5 + 1 / (4 * 4.2);
        out.push(<L key="zl" plain c={ink.muted} sw={1} dash="3 3" p={[[t0 + (t1 - t0) * peak, 158], [t0 + (t1 - t0) * peak, 226]]} />);
        out.push(<T key="zlt" x={E - 4} y={250} a="end" c={ink.muted}>same moments: zero lag</T>);
        return out;
      }}
    </Canvas>
    <p className="spx-caption-note">Schematic, not to scale; the contours are drawn as half-ellipses. Tissue conducts, so a strong source is picked up at every electrode near enough, at the same instant and with a size that falls with distance. Two such recordings agree in phase although neither site drives the other.</p>
  </Figure>;
}
