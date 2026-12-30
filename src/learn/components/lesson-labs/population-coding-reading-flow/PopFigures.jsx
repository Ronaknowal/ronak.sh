import { C, Canvas, Figure, fixed, ink, Key, L, Mark, P8, R, T, Tc, Units } from './PopShared.jsx';
import { BrainLateral, brainPoint } from '../anatomy/BrainLateral.jsx';
import { Arm } from '../anatomy/Arm.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { place } from '../anatomy/geom.js';
import { DEG, R0, RMAX, boundDeg, density, faces, meterJ, posterior, rate, rng, vectorSum, wrap } from '../../../data/population-coding-model.js';
import { results } from '../../../data/population-coding-results.js';

/* Drawings of the lesson Neural Population Coding & Tuning Curves.
 * D1-D10 draw the mechanism (the experiment, the meters, one trial, the readouts, the noise); the
 * result plots that follow read the final runs from population-coding-results.js. Every simulated
 * illustration uses the page's model and a fixed seed, so it draws the same every time. */

export const READOUTS = {
  brightest: { name: 'brightest meter', shape: 'square' },
  vector: { name: 'vector sum', shape: 'triangle' },
  likelihood: { name: 'likelihood readout', shape: 'diamond' },
  fitted: { name: 'fitted line', shape: 'circle' },
};
const deg = v => `${fixed(v, 0)}°`;
/* One trial of the page's program one_trial.py (seed 7): 8 meters, lantern at 30 degrees, 0.25 s. */
export const TRIAL = { xi: 30 * DEG, dt: 0.25, counts: [3, 2, 5, 10, 10, 5, 3, 2], brightest: -22.5, vector: 2.0, likelihood: 2.0, fitted: 1.1 };
export const PHI8 = faces(8);

/** A point on a circle; angles counter-clockwise from the right, y up on paper. */
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
function Star({ x, y, s = 5, c = ink.text }) {
  const p = [];
  for (let i = 0; i < 10; i += 1) { const r = i % 2 ? s * 0.45 : s, a = Math.PI / 2 + (i * Math.PI) / 5; p.push([x + r * Math.cos(a), y - r * Math.sin(a)]); }
  return <L plain close c={c} fill={c} sw={1} p={p} />;
}
/** x axis of lantern or facing direction, -180 to 180 degrees. */
function DirAxis({ out, left, right, y, label, ticks = [-180, -90, 0, 90, 180], k = 'd' }) {
  const px = d => left + ((right - left) * (d + 180)) / 360;
  out.push(<L key={`${k}ax`} plain c={ink.axis} sw={1.3} p={[[left, y], [right, y]]} />);
  ticks.forEach(t => {
    out.push(<L key={`${k}tk${t}`} plain c={ink.axis} sw={1.2} p={[[px(t), y], [px(t), y + 3.4]]} />);
    out.push(<Tc key={`${k}tt${t}`} x={px(t)} y={y + 16} c={ink.axis} lo={1} hi={right + 7}>{`${t}`.replace('-', '−')}</Tc>);
  });
  out.push(<T key={`${k}al`} x={right} y={y + 30} a="end" c={ink.muted}>{label}</T>);
  return px;
}
function YAxis({ out, left, top, bottom, max, step, label, k = 'y' }) {
  const py = v => bottom - ((bottom - top) * v) / max;
  out.push(<L key={`${k}ax`} plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom]]} />);
  for (let v = 0; v <= max + 1e-9; v += step) {
    out.push(<L key={`${k}t${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />);
    out.push(<T key={`${k}l${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{`${v}`}</T>);
  }
  out.push(<T key={`${k}lab`} x={2} y={top - 9} a="start" c={ink.muted}>{label}</T>);
  return py;
}
const curve = (f, a, b, n = 180) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });

/* ------------------------------------------------------------------ D1 the experiment */
export function ExperimentFigure() {
  const r = rng(11), dirs = [0, 45, 90, 135, 180, 225, 270, 315], pref = 90;
  // spike times of one invented cell (preferred direction 90 degrees) on one trial per direction, 0 to 0.5 s
  const rows = dirs.map(d => { const lam = rate(d * DEG, pref * DEG); const t = []; let s = 0; for (;;) { s += -Math.log(Math.max(r.next(), 1e-12)) / lam; if (s > 0.5) break; t.push(s); } return t; });
  return <Figure id="experiment">
    <Canvas label="Our schematic of a reaching experiment, not the 1982 apparatus. Left, seen from above: an arm holds a handle at the centre and reaches out to one of eight targets 45 degrees apart. Right, the brain seen from the side, front to the left, with a fine wire electrode entering the arm area of the motor cortex, just in front of the central sulcus. Below, one invented cell's spikes on one trial per direction, with the counting window marked" max={300} height={370}>
      {E => {
        const out = [], cx = 56, cy = 62, rr = 38;
        out.push(<T key="ta" x={2} y={10} a="start" c={ink.muted}>8 directions</T>);
        // the arm, seen from above: shoulder below, the hand on the handle at the centre
        out.push(<Units key="arm"><Arm shoulder={[cx - 34, cy + 64]} elbow={[cx - 44, cy + 30]} wrist={[cx - 6, cy + 9]} front={-1} handScale={0.5} hand={{ pose: 'relaxed' }} /></Units>);
        out.push(<C key="hand" x={cx} y={cy} r={3.4} c={ink.line} fill={ink.line} />);
        out.push(<T key="hl" x={cx - 6} y={cy - 8} a="end" c={ink.muted}>handle</T>);
        dirs.forEach(d => { const [x, y] = polar(cx, cy, rr, d * DEG); out.push(<C key={`tg${d}`} x={x} y={y} r={4} c={ink.neutral} fill={d === pref ? ink.neutral : ink.ground} />); });
        out.push(<L key="reach" c={ink.line} sw={1.6} p={[[cx, cy - 4], polar(cx, cy, rr - 7, pref * DEG)]} />);
        // the brain from the side, front to the left, with the electrode in the arm area of motor cortex
        const bx = Math.max(128, E - 112), bs = (E - 4 - bx) / 120, brain = { x: bx, y: 30, scale: bs };
        out.push(<Units key="brain"><BrainLateral at={brain} strips={{ motor: ink.rule }} stripOpacity={0.35} /></Units>);
        const tip = place([52.6, 8.6], brain), wTop = [tip[0] - 10, 12];
        const ang = Math.atan2(tip[0] - wTop[0], wTop[1] - tip[1]) * 180 / Math.PI;
        out.push(<Units key="wire"><Microwire at={{ x: tip[0], y: tip[1], rotate: ang }} length={Math.hypot(tip[0] - wTop[0], tip[1] - wTop[1])} bare={5} width={2.6} /></Units>);
        out.push(<T key="el2" x={wTop[0] - 3} y={wTop[1] - 2} a="end" c={ink.neutral}>electrode</T>);
        const mc = place([45.6, 28], brain), cs = place([54.6, 22.5], brain);
        out.push(<L key="mcl" plain c={ink.axis} sw={1} p={[[bx + 6, 135], mc]} />);
        out.push(<T key="cl" x={bx} y={147} a="start" c={ink.rule}>motor cortex</T>);
        out.push(<L key="csl" plain c={ink.axis} sw={1} p={[[E - 24, 26], cs]} />);
        out.push(<T key="csl2" x={E - 2} y={22} a="end" c={ink.muted}>sulcus</T>);
        out.push(<T key="csl1" x={E - 2} y={10} a="end" c={ink.muted}>central</T>);
        out.push(<T key="hl1" x={2} y={162} a="start" c={ink.muted}>our sketch, not the 1982 apparatus;</T>);
        out.push(<T key="hl2" x={2} y={174} a="start" c={ink.muted}>brain after a human's, not to scale</T>);
        // raster
        const top = 198, left = 40, right = E - 34, rowH = 15, px = t => left + ((right - left) * t) / 0.5;
        out.push(<T key="rl" x={2} y={top - 6} a="start" c={ink.muted}>one trial per direction: spikes</T>);
        out.push(<R key="win" x={left} y={top} w={px(0.25) - left} h={rowH * 8} r={0} c={ink.line} fill={ink.line} o={0.08} dash="3 3" />);
        rows.forEach((ts, i) => {
          const y = top + i * rowH + rowH / 2;
          out.push(<T key={`rd${i}`} x={left - 5} y={y + 3.4} a="end" c={ink.axis}>{`${dirs[i]}°`}</T>);
          ts.forEach((t, j) => out.push(<L key={`sp${i}-${j}`} plain c={ink.text} sw={1.3} p={[[px(t), y - 5], [px(t), y + 5]]} />));
          out.push(<T key={`n${i}`} x={E - 2} y={y + 3.4} a="end" c={ink.line}>{`${ts.filter(t => t < 0.25).length}`}</T>);
        });
        const yb = top + 8 * rowH;
        out.push(<L key="tax" plain c={ink.axis} sw={1.3} p={[[left, yb], [right, yb]]} />);
        [0, 0.25, 0.5].forEach(t => { out.push(<L key={`tt${t}`} plain c={ink.axis} sw={1.2} p={[[px(t), yb], [px(t), yb + 3.4]]} />); out.push(<Tc key={`tl${t}`} x={px(t)} y={yb + 14} c={ink.axis} lo={1} hi={E - 1}>{`${t}`}</Tc>); });
        out.push(<T key="tlab" x={right} y={yb + 28} a="end" c={ink.muted}>time in trial (s)</T>);
        out.push(<T key="wl" x={left} y={yb + 42} a="start" c={ink.line}>shaded: the window, 0.25 s</T>);
        out.push(<T key="cnt" x={E - 2} y={top - 6} a="end" c={ink.line}>count</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D2 a tuning curve from trials */
export function TuningFromTrialsFigure() {
  const r = rng(23), dirs = [-135, -90, -45, 0, 45, 90, 135, 180], dt = 0.25;
  const dots = dirs.map(d => Array.from({ length: 40 }, () => r.poisson(rate(d * DEG, 0) * dt)));
  const mean = dots.map(v => v.reduce((a, b) => a + b, 0) / v.length);
  const sd = dots.map((v, i) => Math.sqrt(v.reduce((a, b) => a + (b - mean[i]) ** 2, 0) / (v.length - 1)));
  return <Figure id="tuning-from-trials">
    <Key items={[{ name: 'one trial’s count', shape: 'circle', c: ink.muted, hollow: true }, { name: 'mean of 40 trials', line: true, c: ink.line }, { name: 'mean ± 1 SD', line: true, c: ink.line, dash: '3 3' }]} />
    <Canvas label="Counts of one meter on 40 trials at each of eight lantern directions, their means joined into the tuning curve, and a band of one standard deviation" max={320} height={196}>
      {E => {
        const out = [], left = 30, right = E - 8, top = 20, bottom = 150;
        const py = YAxis({ out, left, top, bottom, max: 20, step: 5, label: 'clicks in 0.25 s' });
        const px0 = DirAxis({ out, left, right, y: bottom, label: 'lantern minus facing (deg)', ticks: [-180, -90, 0, 90, 180] });
        const px = d => px0(d === 180 ? 180 : d);
        dots.forEach((v, i) => v.forEach((k, j) => out.push(<Mark key={`d${i}-${j}`} x={px(dirs[i]) + ((j % 9) - 4) * 1.1} y={py(Math.min(20, k))} size={1.5} shape="circle" c={ink.muted} hollow />)));
        out.push(<L key="up" plain c={ink.line} dash="3 3" sw={1.2} p={dirs.map((d, i) => [px(d), py(Math.min(20, mean[i] + sd[i]))])} />);
        out.push(<L key="lo" plain c={ink.line} dash="3 3" sw={1.2} p={dirs.map((d, i) => [px(d), py(Math.max(0, mean[i] - sd[i]))])} />);
        out.push(<L key="mean" plain c={ink.line} sw={2.2} p={dirs.map((d, i) => [px(d), py(mean[i])])} />);
        out.push(<T key="pref" x={px(0)} y={top - 6} c={ink.line}>preferred</T>);
        out.push(<L key="still" c={ink.neutral} sw={1.3} p={[[px(90) + 12, py(15.2)], [px(90), py(mean[5] + sd[5]) - 3]]} />);
        out.push(<T key="stl" x={right} y={py(19)} a="end" c={ink.neutral}>still</T>);
        out.push(<T key="stl2" x={right} y={py(19) + 12} a="end" c={ink.neutral}>answers here</T>);
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">An invented meter facing 0°: rate 2 + 40·exp(cos(lantern − facing) − 1) clicks per second, counted for 0.25 s (Poisson) [choice]. Its spread is about as wide as its swing: the standard deviation at the preferred direction is {fixed(sd[3], 1)} clicks on a mean of {fixed(mean[3], 1)}.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D3 the ring and its tuning curves */
export function RingFigure({ xi = TRIAL.xi }) {
  const dt = TRIAL.dt;
  return <Figure id="ring">
    <Canvas label="A pole with eight light meters facing outwards, each in its own colour, a lantern at 30 degrees; below, the eight tuning curves on one axis, cut by a line at the lantern's direction" max={320} height={300}>
      {E => {
        const out = [], cx = E / 2, cy = 70, rr = 34;
        out.push(<C key="pole" x={cx} y={cy} r={6} c={ink.rule} />);
        out.push(<C key="rim" x={cx} y={cy} r={rr - 10} c={ink.axis} fill="none" sw={1} />);
        PHI8.forEach((p, i) => out.push(<L key={`m${i}`} plain c={P8[i]} sw={3.2} p={[polar(cx, cy, rr - 10, p), polar(cx, cy, rr + 2, p)]} />));
        const lp = polar(cx, cy, rr + 26, xi);
        out.push(<L key="ray" plain c={ink.text} dash="4 3" sw={1.2} p={[[cx, cy], lp]} />);
        out.push(<Star key="lan" x={lp[0]} y={lp[1]} s={6} />);
        out.push(<Tc key="ll" x={lp[0]} y={lp[1] - 10} lo={E / 2} hi={E - 1} c={ink.text}>lantern 30°</Tc>);
        out.push(<T key="pl" x={2} y={12} a="start" c={ink.muted}>pole seen from above</T>);
        out.push(<T key="ml" x={2} y={26} a="start" c={ink.muted}>8 meters face out</T>);
        const left = 30, right = E - 8, top = 140, bottom = 250, max = 12;
        const py = YAxis({ out, left, top, bottom, max, step: 4, label: 'expected clicks in 0.25 s', k: 'y2' });
        const px = DirAxis({ out, left, right, y: bottom, label: 'lantern direction (deg)', k: 'd2' });
        PHI8.forEach((p, i) => out.push(<L key={`c${i}`} plain c={P8[i]} sw={1.6} p={curve(x => py(rate(x * DEG, p) * dt), -180, 180).map(([x, y]) => [px(x), y])} />));
        out.push(<L key="cut" plain c={ink.text} dash="4 3" sw={1.2} p={[[px(xi / DEG), top], [px(xi / DEG), bottom]]} />);
        PHI8.forEach((p, i) => out.push(<Mark key={`x${i}`} x={px(xi / DEG)} y={py(rate(xi, p) * dt)} size={2.6} shape="circle" c={P8[i]} />));
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">Each meter has the same bump, shifted to the way it faces. One lantern direction (the dashed line) gives one expected count per meter (the dots): the expected hill of the next drawing.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D4 one trial */
export function HillFigure() {
  const r = rng(31), dt = TRIAL.dt, other = PHI8.map(p => r.poisson(rate(TRIAL.xi, p) * dt));
  return <Figure id="hill">
    <Key items={[{ name: 'this trial’s clicks', shape: 'square', c: ink.neutral }, { name: 'another trial, same lantern', shape: 'square', c: ink.muted, hollow: true }, { name: 'expected hill', line: true, c: ink.line }, { name: 'lantern', shape: 'triangle', c: ink.text }]} />
    <Canvas label="One trial's clicks of the eight meters plotted against the way each meter faces, with the expected hill and a second trial for the same lantern" max={320} height={186}>
      {E => {
        const out = [], left = 30, right = E - 8, top = 22, bottom = 140;
        const py = YAxis({ out, left, top, bottom, max: 12, step: 4, label: 'clicks in 0.25 s' });
        const px = DirAxis({ out, left, right, y: bottom, label: 'facing direction of the meter (deg)' });
        const w = (right - left) / 8 * 0.32;
        PHI8.forEach((p, i) => {
          const x = px(p / DEG);
          out.push(<R key={`b${i}`} x={x - w - 1} y={py(TRIAL.counts[i])} w={w} h={bottom - py(TRIAL.counts[i])} r={0} c={P8[i]} fill={P8[i]} o={0.85} sw={1} />);
          out.push(<R key={`o${i}`} x={x + 1} y={py(Math.min(12, other[i]))} w={w} h={bottom - py(Math.min(12, other[i]))} r={0} c={ink.muted} sw={1.2} />);
        });
        out.push(<L key="hill" plain c={ink.line} sw={2} p={curve(f => py(rate(TRIAL.xi, f * DEG) * dt), -180, 180).map(([x, y]) => [px(x), y])} />);
        out.push(<Mark key="lan" x={px(30)} y={bottom + 7} shape="triangle" size={3.4} c={ink.text} />);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D5 how each readout combines the counts */
export function ReadoutsFigure() {
  const dt = TRIAL.dt, post = posterior(TRIAL.counts, PHI8, dt);
  const Lmax = Math.max(...post.L), Lmin = Lmax - 30;
  return <Figure id="readouts">
    <Canvas label="Four panels on the same trial: the brightest meter picks the tallest bar; the vector sum adds arrows along the facing directions; the likelihood readout scores every candidate direction; the fitted line weighs the counts with weights learned from past trials" max={320} height={532}>
      {E => {
        const out = [], left = 30, right = E - 8;
        // (a) brightest
        out.push(<T key="ha" x={2} y={10} a="start" c={ink.text} b>a. brightest meter</T>);
        const pyA = v => 92 - 60 * v / 12, pxA = d => left + ((right - left) * (d + 180)) / 360, w = (right - left) / 8 * 0.5;
        out.push(<L key="axa" plain c={ink.axis} sw={1.2} p={[[left, 92], [right, 92]]} />);
        PHI8.forEach((p, i) => out.push(<R key={`a${i}`} x={pxA(p / DEG) - w / 2} y={pyA(TRIAL.counts[i])} w={w} h={92 - pyA(TRIAL.counts[i])} r={0} c={P8[i]} fill={P8[i]} o={TRIAL.counts[i] === 10 ? 0.95 : 0.35} sw={1} />));
        out.push(<T key="tie" x={pxA(0)} y={pyA(10) - 6} c={ink.text}>a tie: 10 and 10</T>);
        out.push(<Mark key="sa" x={pxA(TRIAL.brightest)} y={100} shape="square" size={3.4} c={ink.text} />);
        out.push(<T key="sal" x={2} y={118} a="start" c={ink.neutral}>{`square: one of the two, at random`}</T>);
        // (b) vector sum
        out.push(<T key="hb" x={2} y={146} a="start" c={ink.text} b>b. vector sum</T>);
        out.push(<T key="bl1" x={2} y={160} a="start" c={ink.muted}>each meter: an arrow along its face,</T>);
        out.push(<T key="bl2" x={2} y={172} a="start" c={ink.muted}>as long as its clicks − 0.5</T>);
        const cx = 56, cy = 222, sc = 4.4;
        out.push(<C key="o" x={cx} y={cy} r={1.8} c={ink.axis} fill={ink.axis} />);
        PHI8.forEach((p, i) => { const v = TRIAL.counts[i] - R0 * dt; out.push(<L key={`v${i}`} c={P8[i]} sw={1.8} head={4.4} p={[[cx, cy], polar(cx, cy, v * sc, p)]} />); });
        let hx = Math.max(cx + 56, E - 118), hy = cy + 26;
        const chain = [[hx, hy]], k2 = 2.6;
        PHI8.forEach((p, i) => { const v = TRIAL.counts[i] - R0 * dt; const [nx, ny] = [hx + v * k2 * Math.cos(p), hy - v * k2 * Math.sin(p)]; out.push(<L key={`h${i}`} c={P8[i]} sw={1.8} head={3.8} p={[[hx, hy], [nx, ny]]} />); hx = nx; hy = ny; chain.push([hx, hy]); });
        out.push(<L key="res" c={ink.text} sw={2.4} p={[chain[0], chain[chain.length - 1]]} />);
        out.push(<T key="bl3" x={2} y={cy + 62} a="start" c={ink.neutral}>{`head to tail: sum points to 2.0°`}</T>);
        // (c) likelihood
        out.push(<T key="hc" x={2} y={306} a="start" c={ink.text} b>c. likelihood readout</T>);
        const topC = 336, botC = 400, pyC = v => botC - ((botC - topC) * (Math.max(Lmin, v) - Lmin)) / (Lmax - Lmin);
        out.push(<L key="axc" plain c={ink.axis} sw={1.2} p={[[left, botC], [right, botC]]} />);
        out.push(<L key="post" plain c={ink.line} sw={2} p={post.L.map((v, i) => [pxA(-180 + i * 0.5), pyC(v)])} />);
        out.push(<Mark key="pk" x={pxA(post.peak / DEG)} y={pyC(Lmax)} shape="diamond" size={3.4} c={ink.text} />);
        out.push(<T key="pkl" x={pxA(post.peak / DEG)} y={topC - 10} c={ink.neutral}>{`peak at ${fixed(post.peak / DEG, 1)}°`}</T>);
        out.push(<Mark key="lt" x={pxA(30)} y={botC + 7} shape="triangle" size={3} c={ink.text} />);
        out.push(<T key="cl1" x={2} y={botC + 22} a="start" c={ink.muted}>log posterior over −180° to 180°</T>);
        out.push(<T key="cl2" x={2} y={botC + 34} a="start" c={ink.muted}>(top 30 units; triangle: lantern)</T>);
        // (d) fitted line
        out.push(<T key="hd" x={2} y={458} a="start" c={ink.text} b>d. fitted line</T>);
        TRIAL.counts.forEach((k, i) => out.push(<T key={`kt${i}`} x={10 + i * 17} y={478} c={P8[i]}>{`${k}`}</T>));
        out.push(<T key="fw" x={2} y={496} a="start" c={ink.neutral}>these 8 counts × learned weights</T>);
        out.push(<T key="fw2" x={2} y={508} a="start" c={ink.neutral}>→ a cosine and a sine → 1.1°</T>);
        out.push(<T key="fl1" x={2} y={524} a="start" c={ink.muted}>weights from 2,000 past trials</T>);
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">What each readout uses: (a) one meter; (b) every count and every facing direction; (c) every count and the whole tuning curve of every meter, through Bayes’ rule with a flat prior; (d) only past trials, whose directions were known. The answers are those of the program <code>one_trial.py</code> below.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D6 coverage and unequal peaks */
function expectedSum(xi, phis, dt, peaks, weights) {
  let x = 0, y = 0;
  phis.forEach((p, i) => { const v = (R0 + peaks[i] * Math.exp(Math.cos(xi - p) - 1)) * dt - R0 * dt; const w = v * (weights ? weights[i] : 1); x += w * Math.cos(p); y += w * Math.sin(p); });
  return Math.atan2(y, x);
}
export function CoverageFigure() {
  const u = 0.8, phis = faces(16, u), xi = 135 * DEG, dt = 0.25, flat = phis.map(() => RMAX);
  const plain = expectedSum(xi, phis, dt, flat), weighted = expectedSum(xi, phis, dt, flat, phis.map(p => 1 / density(p, u)));
  const peaks = PHI8.map((p, i) => (i === 5 ? 3 * RMAX : RMAX)), xi2 = 30 * DEG;
  const loud = expectedSum(xi2, PHI8, dt, peaks), fixedPeak = expectedSum(xi2, PHI8, dt, peaks, peaks.map(p => 1 / p));
  const Panel = ({ out, cx, cy, rr, phis, xi, votes, res, k, colours }) => {
    out.push(<C key={`${k}p`} x={cx} y={cy} r={3} c={ink.rule} />);
    phis.forEach((p, i) => out.push(<L key={`${k}m${i}`} plain c={colours ? colours[i] : ink.neutral} sw={2.6} p={[polar(cx, cy, rr - 4, p), polar(cx, cy, rr + 4, p)]} />));
    phis.forEach((p, i) => votes[i] > 0.05 && out.push(<L key={`${k}v${i}`} plain c={colours ? colours[i] : ink.muted} sw={1.2} p={[[cx, cy], polar(cx, cy, Math.min(rr - 6, votes[i]), p)]} />));
    const lp = polar(cx, cy, rr + 16, xi);
    out.push(<Star key={`${k}s`} x={lp[0]} y={lp[1]} s={5} />);
    res.forEach(([a, c, dash], j) => out.push(<L key={`${k}r${j}`} c={c} sw={2} dash={dash} p={[[cx, cy], polar(cx, cy, rr + 8, a)]} />));
  };
  return <Figure id="coverage">
    <Key items={[{ name: 'lantern', shape: 'triangle', c: ink.text }, { name: 'plain vector sum (no noise)', line: true, c: ink.warn }, { name: 'after the repair', line: true, c: ink.line, dash: '5 3' }]} />
    <Canvas label={`Two rings. Left: 16 meters bunched towards 0 degrees, lantern at 135 degrees; the plain vector sum of expected counts points to ${fixed(plain / DEG, 0)} degrees, with crowding weights to ${fixed(weighted / DEG, 0)}. Right: 8 even meters, the one facing 67.5 degrees three times as loud, lantern at 30 degrees; plain ${fixed(loud / DEG, 0)}, divided by each meter's peak ${fixed(fixedPeak / DEG, 0)}`} max={320} height={196}>
      {E => {
        const out = [], rr = Math.min(46, (E - 40) / 4.6);
        const c1 = rr + 22, c2 = E - rr - 22, cy = 82;
        const v1 = phis.map(p => (rate(xi, p) - R0) * dt * 3.2), v2 = PHI8.map((p, i) => (R0 + peaks[i] * Math.exp(Math.cos(xi2 - p) - 1) - R0) * dt * 1.5);
        Panel({ out, cx: c1, cy, rr, phis, xi, votes: v1, res: [[plain, ink.warn], [weighted, ink.line, '5 3']], k: 'a' });
        Panel({ out, cx: c2, cy, rr, phis: PHI8, xi: xi2, votes: v2, res: [[loud, ink.warn], [fixedPeak, ink.line, '5 3']], k: 'b', colours: P8 });
        out.push(<T key="ta" x={c1} y={cy + rr + 34} c={ink.neutral}>bunched meters</T>);
        out.push(<T key="ta2" x={c1} y={cy + rr + 46} c={ink.muted}>{`${deg(plain / DEG)} → ${deg(weighted / DEG)}`}</T>);
        out.push(<T key="tb" x={c2} y={cy + rr + 34} c={ink.neutral}>one loud meter</T>);
        out.push(<T key="tb2" x={c2} y={cy + rr + 46} c={ink.muted}>{`${deg(loud / DEG)} → ${deg(fixedPeak / DEG)}`}</T>);
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">Expected counts, no noise. Left: 16 meters spread with density 1 + 0.8·cos(facing); the lantern stands at 135°. The crowd near 0° outvotes the few meters near the lantern; dividing each vote by how crowded its part of the ring is (crowding weights) brings the sum most of the way back. Right: the meter facing 67.5° is three times as loud [choice]; dividing each count by its meter’s own peak brings the sum back.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D7 information is slope over spread */
const pmf = (lam, k) => { let lp = -lam + k * Math.log(lam); for (let j = 2; j <= k; j += 1) lp -= Math.log(j); return Math.exp(lp); };
export function FlankFigure() {
  const dt = 2.5, turn = 10 * DEG, at = [0, 64 * DEG];
  return <Figure id="flank">
    <Key items={[{ name: 'clicks at the first direction', line: true, c: ink.own }, { name: 'after a 10° turn', line: true, c: ink.line, dash: '5 3' }]} />
    <Canvas label="Count distributions of one meter for two lantern directions 10 degrees apart, at its peak (they overlap almost entirely) and on its flank (they are shifted apart), with a 2.5 second window" max={320} height={252}>
      {E => {
        const out = [], left = 30, right = E - 8;
        [0, 1].forEach(j => {
          const a = at[j], la = rate(a, 0) * dt, lb = rate(a + turn, 0) * dt;
          const lo = Math.floor(Math.min(la, lb) - 3.6 * Math.sqrt(la)), hi = Math.ceil(Math.max(la, lb) + 3.6 * Math.sqrt(la));
          const top = 24 + j * 122, bottom = top + 62;
          const pmax = Math.max(pmf(la, Math.round(la)), pmf(lb, Math.round(lb))) * 1.1;
          const px = k => left + ((right - left) * (k - lo)) / (hi - lo), py = p => bottom - ((bottom - top) * p) / pmax;
          out.push(<T key={`h${j}`} x={2} y={top - 8} a="start" c={ink.text} b>{j === 0 ? 'at the preferred direction (0° and 10°)' : 'on the flank (64° and 74°)'}</T>);
          out.push(<L key={`ax${j}`} plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
          const ks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(k => k >= 0);
          out.push(<L key={`a${j}`} plain c={ink.own} sw={1.8} p={ks.map(k => [px(k), py(pmf(la, k))])} />);
          out.push(<L key={`b${j}`} plain c={ink.line} sw={1.8} dash="5 3" p={ks.map(k => [px(k), py(pmf(lb, k))])} />);
          [lo, Math.round((lo + hi) / 2), hi].forEach(k => out.push(<Tc key={`t${j}${k}`} x={px(k)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{`${k}`}</Tc>));
          out.push(<T key={`m${j}`} x={right} y={bottom + 28} a="end" c={ink.muted}>{`clicks in 2.5 s; means ${fixed(la, 1)} and ${fixed(lb, 1)}`}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">Drawn with a 2.5 s window and a 10° turn so that the shift can be seen [choice]. At the peak the curve is flat, so a small turn hardly moves the mean while the spread stays wide: the two distributions cannot be told apart. On the flank the same turn moves the mean by about one standard deviation.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ information on the flank (plot) */
export function InfoCurveFigure() {
  const dt = 0.25, xs = curve(x => meterJ(x * DEG, 0, dt), -180, 180, 720), peak = xs.reduce((a, b) => (b[1] > a[1] ? b : a));
  return <Figure id="information">
    <Key items={[{ name: 'tuning curve (expected clicks)', line: true, c: ink.neutral }, { name: 'Fisher information J of the meter', line: true, c: ink.line }]} />
    <Canvas label={`One meter's tuning curve and its Fisher information on the same axis: information is zero at the preferred direction and largest ${fixed(Math.abs(peak[0]), 1)} degrees either side`} max={320} height={250}>
      {E => {
        const out = [], left = 30, right = E - 8;
        const py1 = YAxis({ out, left, top: 22, bottom: 96, max: 12, step: 4, label: 'clicks in 0.25 s', k: 'y1' });
        const px = DirAxis({ out, left, right, y: 96, label: '', k: 'd1', ticks: [-180, -90, 0, 90, 180] });
        out.push(<L key="tc" plain c={ink.neutral} sw={2} p={curve(x => py1(rate(x * DEG, 0) * dt), -180, 180).map(([x, y]) => [px(x), y])} />);
        const py2 = YAxis({ out, left, top: 142, bottom: 206, max: 5, step: 1, label: 'J (rad⁻²), window 0.25 s', k: 'y2' });
        DirAxis({ out, left, right, y: 206, label: 'lantern minus facing (deg)', k: 'd2' });
        out.push(<L key="j" plain c={ink.line} sw={2} p={xs.map(([x, y]) => [px(x), py2(y)])} />);
        [-1, 1].forEach(s => out.push(<T key={`p${s}`} x={px(s * Math.abs(peak[0]))} y={py2(peak[1]) - 6} c={ink.line}>{`${s < 0 ? '−' : ''}${fixed(Math.abs(peak[0]), 1)}°`}</T>));
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ D8 gaps */
export function GapsFigure() {
  const narrowBig = results.E3.find(c => c.N === 16 && c.dt === 0.05 && c.nu === 64).big.mean, pct = v => `${Math.round(100 * v)}%`;
  const phis = faces(16), dt = 0.05, xi = (11.25 + 0) * DEG;
  const draw = nu => { const r = rng(nu === 64 ? 67 : 43); const k = phis.map(p => r.poisson(rate(xi, p, nu) * dt)); return { k, post: posterior(k, phis, dt, nu) }; };
  const narrow = draw(64), broad = draw(4);
  return <Figure id="gaps">
    <Canvas label="Sixteen narrow meters leave gaps; a lantern in a gap with a 0.05 second window gives a posterior with several equal peaks, while broader meters give one peak" max={320} height={302}>
      {E => {
        const out = [], left = 30, right = E - 8;
        out.push(<T key="h1" x={2} y={10} a="start" c={ink.text} b>16 narrow meters (ν = 64)</T>);
        const py = v => 86 - (60 * v) / 42;
        const px = d => left + ((right - left) * (d + 180)) / 360;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, 86], [right, 86]]} />);
        phis.forEach((p, i) => out.push(<L key={`c${i}`} plain c={ink.neutral} sw={1.2} p={curve(x => py(rate(x * DEG, p, 64)), -180, 180, 720).map(([x, y]) => [px(x), y])} />));
        out.push(<L key="lan" plain c={ink.text} dash="4 3" sw={1.2} p={[[px(xi / DEG), 22], [px(xi / DEG), 86]]} />);
        out.push(<T key="lg" x={px(xi / DEG)} y={102} c={ink.text}>lantern in a gap</T>);
        const Post = ({ top, res, title, k }) => {
          const Lmax = Math.max(...res.post.L), Lmin = Lmax - 8, bottom = top + 54;
          const pyp = v => bottom - ((bottom - top) * (Math.max(Lmin, v) - Lmin)) / (Lmax - Lmin);
          out.push(<T key={`${k}h`} x={2} y={top - 8} a="start" c={ink.text} b>{title}</T>);
          out.push(<L key={`${k}a`} plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
          out.push(<L key={`${k}p`} plain c={ink.line} sw={1.8} p={res.post.L.map((v, i) => [px(-180 + i * 0.5), pyp(v)])} />);
          out.push(<Mark key={`${k}t`} x={px(xi / DEG)} y={bottom + 7} shape="triangle" size={3} c={ink.text} />);
          out.push(<T key={`${k}c`} x={right} y={bottom + 22} a="end" c={ink.muted}>{`clicks this trial: ${res.k.reduce((a, b) => a + b, 0)}; peak at ${fixed(res.post.peak / DEG, 0)}°`}</T>);
        };
        Post({ top: 122, res: narrow, title: 'posterior, ν = 64, 0.05 s', k: 'n' });
        Post({ top: 222, res: broad, title: 'posterior, ν = 4, 0.05 s', k: 'b' });
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">One trial each, lantern at 11.25°, halfway between two meters. With narrow meters and few clicks, several directions explain the counts nearly equally well and the peak can land far away: a large error. Both trials were picked by hand (numbered trials 67 and 43), to show one large error and one ordinary answer; at the narrow setting {pct(narrowBig)} of the answers in the final runs were errors over 45°. The Fisher-information bound describes only small errors around the right answer, so it never counts these. Posteriors shown over their top 8 units of log probability.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D9 three kinds of noise as causes */
export const CLOUD_DT = 10;
export function cloud(kind, size, n = 300, seed = 5) {
  const r = rng(seed), dt = CLOUD_DT, xi = 30 * DEG, pa = 0, pb = 60 * DEG;
  return Array.from({ length: n }, () => {
    const turn = kind === 'sway' ? r.normal() * size * DEG : 0, g = kind === 'mist' ? Math.exp(-size * size / 2 + size * r.normal()) : 1;
    return [r.poisson(rate(xi + turn, pa) * g * dt), r.poisson(rate(xi + turn, pb) * g * dt)];
  });
}
export const cloudRange = sets => {
  const v = sets.flat(2);
  return [Math.floor(Math.min(...v) / 10) * 10, Math.ceil(Math.max(...v) / 10) * 10];
};
export function CloudPanel({ out, x0, y0, w, h, pts, k, title, colour, lo = 40, hi = 150 }) {
  const px = v => x0 + (w * (Math.min(hi, Math.max(lo, v)) - lo)) / (hi - lo), py = v => y0 + h - (h * (Math.min(hi, Math.max(lo, v)) - lo)) / (hi - lo);
  out.push(<R key={`${k}f`} x={x0} y={y0} w={w} h={h} r={0} c={ink.axis} sw={1} />);
  pts.forEach(([a, b], i) => out.push(<C key={`${k}${i}`} x={px(a)} y={py(b)} r={0.9} c={colour} fill={colour} sw={0.6} />));
  // the 5 degree turn, from the expected point, same length in every panel
  const ea = rate(30 * DEG, 0) * CLOUD_DT, eb = rate(30 * DEG, 60 * DEG) * CLOUD_DT, ta = rate(35 * DEG, 0) * CLOUD_DT, tb = rate(35 * DEG, 60 * DEG) * CLOUD_DT;
  const sx = (ta - ea) * 2, sy = (tb - eb) * 2;
  out.push(<L key={`${k}t`} c={ink.text} sw={2} head={4} p={[[px(ea), py(eb)], [px(ea + sx), py(eb + sy)]]} />);
  out.push(<T key={`${k}h`} x={x0 + w / 2} y={y0 - 6} c={colour}>{title}</T>);
}
export function NoiseCausesFigure() {
  const kinds = [['own', 0, 'own noise', ink.own], ['mist', 0.1, 'mist', ink.mist], ['sway', 10, 'sway', ink.sway]];
  const clouds = kinds.map(([kind, size]) => cloud(kind, size)), [lo, hi] = cloudRange(clouds);
  return <Figure id="noise-causes">
    <Canvas label="Where the three kinds of noise enter: the pole's sway turns every meter's view by the same angle, the mist dims every ray together, each meter's own clicks are random on their own. Below, two meters' counts on 300 trials for each kind, with the arrow of a 5 degree turn of the lantern" max={320} height={E => 140 + (E - 20) / 3 + 48}>
      {E => {
        const out = [];
        // chain of causes
        const y = 36, xs = [16, E * 0.33, E * 0.62, E - 22];
        out.push(<Star key="lan" x={xs[0]} y={y} s={6} />);
        out.push(<T key="l0" x={xs[0] - 8} y={y + 22} a="start" c={ink.text}>lantern</T>);
        out.push(<L key="a1" c={ink.rule} sw={1.4} p={[[xs[0] + 9, y], [xs[1] - 12, y]]} />);
        out.push(<C key="pole" x={xs[1]} y={y} r={7} c={ink.sway} />);
        out.push(<L key="sw" c={ink.sway} sw={1.6} head={4} p={[2.4, 2.0, 1.6, 1.2, 0.8].map(a => polar(xs[1], y, 13, a))} />);
        out.push(<T key="l1" x={xs[1]} y={y + 22} c={ink.sway}>sway</T>);
        out.push(<L key="a2" c={ink.rule} sw={1.4} p={[[xs[1] + 10, y], [xs[2] - 14, y]]} />);
        out.push(<R key="mist" x={xs[2] - 12} y={y - 16} w={24} h={32} r={3} c={ink.mist} fill={ink.mist} o={0.25} />);
        out.push(<T key="l2" x={xs[2]} y={y + 30} c={ink.mist}>mist</T>);
        out.push(<L key="a3" c={ink.rule} sw={1.4} p={[[xs[2] + 14, y], [xs[3] - 12, y]]} />);
        [-1, 0, 1].forEach(j => out.push(<R key={`d${j}`} x={xs[3] - 6} y={y - 6 + j * 15} w={12} h={11} r={2} c={ink.own} />));
        out.push(<T key="l3" x={xs[3] + 6} y={y + 48} a="end" c={ink.own}>own clicks</T>);
        out.push(<T key="e1" x={2} y={96} a="start" c={ink.sway}>sway: every view turns by one angle</T>);
        out.push(<T key="e2" x={2} y={108} a="start" c={ink.mist}>mist: all rays dimmed together</T>);
        out.push(<T key="e3" x={2} y={120} a="start" c={ink.own}>own: each meter's clicks on its own</T>);
        // clouds
        const w = (E - 20) / 3, h = w;
        kinds.forEach(([, , title, colour], i) => CloudPanel({ out, x0: 4 + i * (w + 6), y0: 140, w, h, pts: clouds[i], k: `c${i}`, title, colour, lo, hi }));
        out.push(<T key="ax1" x={4} y={140 + h + 16} a="start" c={ink.muted}>across: clicks of the meter facing 0°</T>);
        out.push(<T key="ax2" x={4} y={140 + h + 28} a="start" c={ink.muted}>up: clicks of the meter facing 60°</T>);
        out.push(<T key="ax3" x={4} y={140 + h + 40} a="start" c={ink.muted}>white arrow: a 5° turn (× 2)</T>);
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">Lantern at 30°, between the two meters; 300 trials each; drawn with a 10 s window, a mist of 0.1 and a sway of 10° so that the shapes can be seen [choice] (the experiments use 0.25 s, 0.3 and 3°). Both axes run from {lo} to {hi} clicks in every panel. Own noise: a round cloud. Mist, a shared gain in tissue: the cloud stretches along the diagonal, both meters up or down together. Sway: the cloud stretches along the arrow, exactly the way the pair moves when the lantern turns, so no readout can tell this noise from a turn.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ D10 shuffling */
export function ShuffleFigure() {
  const pts = cloud('sway', 10, 300, 9), r = rng(17);
  const perm = pts.map((_, i) => i);
  for (let i = perm.length - 1; i > 0; i -= 1) { const j = Math.floor(r.next() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const shuffled = pts.map(([a], i) => [a, pts[perm[i]][1]]);
  const [lo, hi] = cloudRange([pts, shuffled]);
  return <Figure id="shuffle">
    <Canvas label="Shuffling: the second meter's counts are taken from other trials of the same lantern direction; the stretched sway cloud becomes round" max={320} height={238}>
      {E => {
        const out = [], cw = 40, x0 = 4;
        out.push(<T key="h" x={2} y={10} a="start" c={ink.muted}>trial</T>);
        out.push(<T key="h1" x={x0 + 40} y={10} c={ink.neutral}>0°</T>);
        out.push(<T key="h2" x={x0 + 40 + cw} y={10} c={ink.neutral}>60°</T>);
        out.push(<T key="h3" x={x0 + 40 + 2.7 * cw} y={10} c={ink.neutral}>60° shuffled</T>);
        for (let i = 0; i < 6; i += 1) {
          const y = 26 + i * 13;
          out.push(<T key={`t${i}`} x={2} y={y} a="start" c={ink.axis}>{`${i + 1}`}</T>);
          out.push(<T key={`a${i}`} x={x0 + 40} y={y} c={ink.text}>{`${pts[i][0]}`}</T>);
          out.push(<T key={`b${i}`} x={x0 + 40 + cw} y={y} c={ink.text}>{`${pts[i][1]}`}</T>);
          out.push(<T key={`s${i}`} x={x0 + 40 + 2.7 * cw} y={y} c={ink.sway}>{`${shuffled[i][1]}`}</T>);
        }
        const w = Math.min(100, (E - 20) / 2);
        CloudPanel({ out, x0: 4, y0: 120, w, h: w, pts, k: 'r', title: 'real trials', colour: ink.sway, lo, hi });
        CloudPanel({ out, x0: E - w - 4, y0: 120, w, h: w, pts: shuffled, k: 's', title: 'shuffled', colour: ink.muted, lo, hi });
        return out;
      }}
    </Canvas>
    <p className="pop-caption-note">Shuffling keeps each meter’s own counts and destroys only their pairing within a trial. The shared sway is still in the meters; it is gone from the analysis. Same settings as the drawing above (10 s, sway 10°).</p>
  </Figure>;
}

/* ------------------------------------------------------------------ result plots */
const logScale = (lo, hi, a, b) => v => a + ((b - a) * (Math.log10(v) - Math.log10(lo))) / (Math.log10(hi) - Math.log10(lo));

export function ErrorVsNFigure() {
  const E1 = results.E1, arms = [['brightest meter', 'square', ink.warn], ['vector sum', 'triangle', ink.mist], ['likelihood readout', 'diamond', ink.own], ['fitted line, 2000 past trials', 'circle', ink.neutral]];
  return <Figure id="error-vs-count">
    <Key items={[...arms.map(([n, s, c]) => ({ name: n === 'fitted line, 2000 past trials' ? 'fitted line' : n, shape: s, c })), { name: '1/√J, the bound', line: true, c: ink.line, dash: '5 3' }, { name: 'fixed guess', line: true, c: ink.muted, dash: '2 3' }]} />
    <Canvas label="Error of each readout against the number of meters, both on log scales; final runs, even ring, window 0.25 seconds, own noise" max={320} height={236}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 20, bottom = 190;
        const px = logScale(4, 256, left, right), py = logScale(1, 150, bottom, top);
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [1, 3, 10, 30, 100].forEach(v => { out.push(<L key={`y${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />); out.push(<T key={`yl${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{`${v}`}</T>); });
        [4, 16, 64, 256].forEach(v => { out.push(<L key={`x${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom], [px(v), bottom + 3.4]]} />); out.push(<Tc key={`xl${v}`} x={px(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{`${v}`}</Tc>); });
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>RMS error (deg), log scale</T>);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>number of meters N, log scale</T>);
        out.push(<L key="b" plain c={ink.line} dash="5 3" sw={1.6} p={E1.map(c => [px(c.N), py(c.bound_mean)])} />);
        const g = E1[0].arms['fixed guess'].rms.mean;
        out.push(<L key="g" plain c={ink.muted} dash="2 3" sw={1.4} p={[[left, py(g)], [right, py(g)]]} />);
        arms.forEach(([n, s, c], j) => {
          out.push(<L key={`l${j}`} plain c={c} sw={1.2} p={E1.map(cell => [px(cell.N), py(cell.arms[n].rms.mean)])} />);
          E1.forEach(cell => out.push(<Mark key={`m${j}${cell.N}`} x={px(cell.N) + (j - 1.5) * 1.6} y={py(cell.arms[n].rms.mean)} shape={s} c={c} size={2.6} hollow={j === 3} />));
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

export function BiasFigure() {
  const c8 = results.E2.find(c => c.unevenness === 0.8), dirs = results.E2_directions, phis = faces(32, 0.8);
  return <Figure id="bias">
    <Key items={[{ name: 'lantern', shape: 'triangle', c: ink.text }, { name: 'vector sum, mean answer', shape: 'triangle', c: ink.mist }, { name: 'likelihood readout, mean answer', shape: 'diamond', c: ink.own }]} />
    <Canvas label="Ring of 32 meters bunched towards 0 degrees; for eight lantern directions the mean answer of the vector sum is pulled towards the bunch, the likelihood readout's sits on the lantern; final runs" max={300} height={236}>
      {E => {
        const out = [], cx = E / 2, cy = 116, rr = 62;
        out.push(<C key="pole" x={cx} y={cy} r={3} c={ink.rule} />);
        phis.forEach((p, i) => out.push(<L key={`m${i}`} plain c={ink.neutral} sw={1.6} p={[polar(cx, cy, rr - 18, p), polar(cx, cy, rr - 10, p)]} />));
        dirs.forEach((d, i) => {
          const a = d * DEG, vb = c8.bias['vector sum'][i].mean, lb = c8.bias['likelihood readout'][i].mean;
          const [lx, ly] = polar(cx, cy, rr + 12, a);
          out.push(<Mark key={`t${i}`} x={lx} y={ly} shape="triangle" size={3.2} c={ink.text} />);
          if (Math.abs(vb) > 1) out.push(<L key={`arc${i}`} plain c={ink.mist} sw={1.4} p={curve(t => 0, 0, 1, 24).map(([t]) => polar(cx, cy, rr + 2, a + t * vb * DEG))} />);
          const [vx, vy] = polar(cx, cy, rr + 2, a + vb * DEG);
          out.push(<Mark key={`v${i}`} x={vx} y={vy} shape="triangle" size={2.6} c={ink.mist} />);
          const [qx, qy] = polar(cx, cy, rr - 3, a + lb * DEG);
          out.push(<Mark key={`q${i}`} x={qx} y={qy} shape="diamond" size={2.2} c={ink.own} />);
        });
        out.push(<T key="b" x={cx + rr - 22} y={cy + 4} a="end" c={ink.muted}>bunch</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export function WidthFigure() {
  const sets = [[16, 0.05, ink.warn, '16 meters, 0.05 s'], [64, 0.25, ink.own, '64 meters, 0.25 s']];
  const cells = (N, dt) => results.E3.filter(c => c.N === N && c.dt === dt);
  return <Figure id="width-window">
    <Key items={[...sets.map(([, , c, n]) => ({ name: `${n}: real error`, line: true, c })), ...sets.map(([, , c, n]) => ({ name: `${n}: bound 1/√J`, line: true, c, dash: '5 3' }))]} />
    <Canvas label="Real error of the likelihood readout and the bound 1/sqrt(J) against tuning width nu, for 16 meters with a 0.05 second window and 64 meters with a 0.25 second window; final runs" max={320} height={330}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 20, bottom = 176;
        const px = logScale(0.5, 64, left, right), py = logScale(1, 80, bottom, top);
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [1, 3, 10, 30].forEach(v => { out.push(<L key={`y${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />); out.push(<T key={`yl${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{`${v}`}</T>); });
        const xt = [0.5, 2, 8, 32];
        xt.forEach(v => { out.push(<L key={`x${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom], [px(v), bottom + 3.4]]} />); out.push(<Tc key={`xl${v}`} x={px(v)} y={bottom + 16} c={ink.axis} lo={1} hi={E - 1}>{`${v}`}</Tc>); });
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>RMS error (deg), log scale</T>);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>tuning concentration ν (narrower →)</T>);
        sets.forEach(([N, dt, c], j) => {
          const cs = cells(N, dt);
          out.push(<L key={`r${j}`} plain c={c} sw={2} p={cs.map(x => [px(x.nu), py(x.rms.mean)])} />);
          out.push(<L key={`b${j}`} plain c={c} sw={1.5} dash="5 3" p={cs.map(x => [px(x.nu), py(x.bound)])} />);
        });
        // share of large errors
        const t2 = 226, b2 = 290, py2 = v => b2 - ((b2 - t2) * v) / 0.3;
        out.push(<T key="h2" x={2} y={t2 - 10} a="start" c={ink.muted}>share of answers more than 45° off</T>);
        out.push(<L key="ax2" plain c={ink.axis} sw={1.3} p={[[left, t2], [left, b2], [right, b2]]} />);
        [0, 0.1, 0.2, 0.3].forEach(v => { out.push(<L key={`y2${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py2(v)], [left, py2(v)]]} />); out.push(<T key={`yl2${v}`} x={left - 6} y={py2(v) + 3.4} a="end" c={ink.axis}>{fixed(v, 1)}</T>); });
        xt.forEach(v => out.push(<Tc key={`xl2${v}`} x={px(v)} y={b2 + 16} c={ink.axis} lo={1} hi={E - 1}>{`${v}`}</Tc>));
        out.push(<T key="xl2" x={right} y={b2 + 28} a="end" c={ink.muted}>ν</T>);
        sets.forEach(([N, dt, c], j) => out.push(<L key={`s${j}`} plain c={c} sw={2} p={cells(N, dt).map(x => [px(x.nu), py2(x.big.mean)])} />));
        return out;
      }}
    </Canvas>
  </Figure>;
}

export function LimitFigure() {
  const kinds = [['own', ink.own, 'own noise'], ['mist', ink.mist, 'mist (0.3)'], ['sway', ink.sway, 'sway (3°)']];
  const rows = kind => results.E4.filter(c => c.noise === kind);
  return <Figure id="sway-limit">
    <Key items={[...kinds.map(([, c, n]) => ({ name: n, line: true, c })), { name: 'sway, shuffled trials (at 0°)', shape: 'circle', c: ink.sway, hollow: true }, { name: 'the sway limit, 3°', line: true, c: ink.text, dash: '2 3' }]} />
    <Canvas label="Error of the likelihood readout against the number of meters for own noise, mist and sway; sway stops falling near 3 degrees, while shuffled sway trials keep falling; final runs" max={320} height={226}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 20, bottom = 180;
        const px = logScale(16, 1024, left, right), py = logScale(1, 15, bottom, top);
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [1, 2, 3, 5, 10].forEach(v => { out.push(<L key={`y${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />); out.push(<T key={`yl${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{`${v}`}</T>); });
        [16, 64, 256, 1024].forEach(v => { out.push(<L key={`x${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), bottom], [px(v), bottom + 3.4]]} />); out.push(<Tc key={`xl${v}`} x={px(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{`${v}`}</Tc>); });
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>RMS error (deg), log scale</T>);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>number of meters N, log scale</T>);
        out.push(<L key="lim" plain c={ink.text} dash="2 3" sw={1.3} p={[[left, py(3)], [right, py(3)]]} />);
        kinds.forEach(([k, c], j) => out.push(<L key={`k${j}`} plain c={c} sw={2} p={rows(k).map(x => [px(x.N), py(x.arms['likelihood readout'].mean)])} />));
        rows('sway').forEach(x => out.push(<Mark key={`s${x.N}`} x={px(x.N)} y={py(x.at0_shuffled.mean)} shape="circle" size={2.8} c={ink.sway} hollow />));
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { deg, boundDeg, wrap, vectorSum };
