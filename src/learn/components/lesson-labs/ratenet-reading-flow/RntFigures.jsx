import { useMemo } from 'react';
import { Canvas, C, Figure, ink, Key, L, R, T, Tc, Units, fixed } from './RntShared.jsx';
import { EllipsoidBody, FlyBrain, flyBrainPoint } from '../anatomy/FlyBrain.jsx';
import { ratenet } from '../../../data/ratenet-results.js';
import { NET, lowFixedPoint, makeCurve, modelParams, nullclines, slopes } from '../../../data/ratenet-model.js';

/* Drawings and plots that read the saved runs (ratenet-results.js, made from public/learn-code/ratenet/).
 * Nothing measured is typed in here.  Colours: amber E, blue I, lavender a model, neutral axes. */

const D = ratenet.demos;

/** Axes with ticks; `draw(x, y, frame)` adds the marks. */
export function Plot({ label, height = 170, max = 300, xlo, xhi, ylo, yhi, xticks, yticks, xname, yname, draw, fmtx = v => fixed(v, 0), fmty = v => fixed(v, 0), left = 40, fit = false, clampY = true }) {
  return <Canvas label={label} height={height} max={max} fit={fit}>
    {E => {
      const top = 28, bot = height - 34, right = E - 10;
      const x = v => left + (right - left) * (v - xlo) / (xhi - xlo);
      const y = v => bot - (bot - top) * ((clampY ? Math.max(ylo, Math.min(yhi, v)) : v) - ylo) / (yhi - ylo);
      const out = [<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />];
      xticks.forEach(v => {
        out.push(<L key={`xt${v}`} plain c={ink.axis} sw={1} p={[[x(v), bot], [x(v), bot + 3]]} />);
        out.push(<Tc key={`xl${v}`} x={x(v)} y={bot + 13} c={ink.muted} lo={left - 2} hi={E - 1}>{fmtx(v)}</Tc>);
      });
      yticks.forEach(v => {
        out.push(<L key={`yt${v}`} plain c={ink.axis} sw={1} p={[[left - 3, y(v)], [left, y(v)]]} />);
        out.push(<T key={`yl${v}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.muted}>{fmty(v)}</T>);
      });
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 25} c={ink.muted}>{xname}</T>);
      out.push(<T key="yn" x={4} y={12} a="start" c={ink.muted}>{yname}</T>);
      out.push(...draw(x, y, { left, right, top, bot, E }));
      return out;
    }}
  </Canvas>;
}

export const path = (xs, ys, x, y) => xs.map((t, i) => [x(t), y(ys[i])]);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ---------------------------------------------------------------- D2 spikes to a population rate */

export function PopRateFigure() {
  const spikes = D['raster_4.0'], cells = 12, t0 = 450, t1 = 650, bin = 10;
  const counts = range((t1 - t0) / bin, b => spikes.filter(([t, c]) => c < cells && t >= t0 + b * bin && t < t0 + (b + 1) * bin).length);
  const kSel = 8, nSel = counts[kSel];
  return <Figure id="pop-rate">
    <Canvas label={`From spikes to a population rate. Twelve unconnected cells, each row one cell's spikes between 450 and 650 milliseconds; the mean input steps up at 500 ms. The time axis is cut into 10 ms bins. Under the raster each bin's count of spikes over all twelve cells, and the rate per bin, count divided by 12 cells times 0.01 second. The highlighted bin holds ${nSel} spikes, a rate of ${fixed(nSel / (cells * bin / 1000), 0)} hertz.`} height={244} max={300}>
      {E => {
        const out = [], x0 = 46, x1 = E - 6, x = t => x0 + (x1 - x0) * (t - t0) / (t1 - t0), top = 20, rh = 8;
        out.push(<T key="t" x={4} y={12} a="start" c={ink.muted}>12 cells</T>);
        const bx = x(t0 + kSel * bin);
        out.push(<R key="sel" x={bx} y={top - 4} w={x(t0 + bin) - x(t0)} h={cells * rh + 44} c={ink.warn} r={1} />);
        range(cells, c => out.push(<L key={`row${c}`} plain c={ink.axis} sw={0.6} p={[[x0, top + c * rh + rh / 2], [x1, top + c * rh + rh / 2]]} />));
        spikes.filter(([t, c]) => c < cells && t >= t0 && t < t1).forEach(([t, c], i) => out.push(<L key={`s${i}`} plain c={ink.E} sw={1.5} p={[[x(t), top + c * rh + 1], [x(t), top + (c + 1) * rh - 1]]} />));
        out.push(<L key="step" plain c={ink.neutral} sw={1.2} dash="3 3" p={[[x(500), top - 4], [x(500), top + cells * rh + 2]]} />);
        out.push(<T key="stept" x={x1} y={12} a="end" c={ink.neutral}>dashed = input step</T>);
        const cy = top + cells * rh + 34;
        out.push(<T key="ct" x={4} y={cy} a="start" c={ink.muted}>count</T>);
        counts.forEach((n, b) => { if (b % 2 === 0 || b === kSel) out.push(<T key={`c${b}`} x={x(t0 + (b + 0.5) * bin)} y={cy} c={b === kSel ? ink.warn : ink.neutral}>{n}</T>); });
        const py = cy + 76, ph = 50, rmax = Math.max(60, ...counts.map(n => n / (cells * bin / 1000)));
        out.push(<L key="pax" plain c={ink.axis} sw={1} p={[[x0, py - ph], [x0, py], [x1, py]]} />);
        out.push(<T key="py" x={4} y={py - ph - 10} a="start" c={ink.muted}>rate (Hz)</T>);
        out.push(<T key="pyv" x={x0 - 4} y={py - ph + 8} a="end" c={ink.muted}>{fixed(rmax, 0)}</T>);
        counts.forEach((n, b) => { const r = n / (cells * bin / 1000), h = ph * r / rmax; out.push(<R key={`b${b}`} x={x(t0 + b * bin) + 0.5} y={py - h} w={x(t0 + bin) - x(t0) - 1} h={h} c={b === kSel ? ink.warn : ink.E} fill={b === kSel ? ink.warn : ink.E} o={0.5} r={0} />); });
        out.push(<T key="tx" x={(x0 + x1) / 2} y={py + 14} c={ink.muted}>time (ms), 450 to 650; bins 10 ms</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D3 the noisy rate curve */

export function CurveFigure() {
  const mu = D.curves_mu, cur = D.curves, cells = ratenet.half.cells.filter(c => c.dt === 0.1);
  return <Figure id="curve">
    <Plot label={`The rate curve of one excitatory integrator (tau_m 20 ms, threshold 20 mV above rest, reset 10, refractory 2 ms) against the mean input mu, for input noise 0, 2 and 4 mV. With no noise the cell is silent below 20 mV; with noise it fires below threshold. Dots: simulated unconnected cells at noise 4 mV.`}
      height={190} xlo={0} xhi={30} ylo={0} yhi={80} xticks={[0, 10, 20, 30]} yticks={[0, 40, 80]} xname="input mean μ (mV above rest)" yname="R∞ (Hz)"
      draw={(x, y, f) => [<L key="th" plain c={ink.warn} sw={1.2} dash="4 3" p={[[x(20), f.top], [x(20), f.bot]]} />,
        <T key="tht" x={x(20) + 3} y={f.top + 8} a="start" c={ink.warn}>θ</T>,
        <L key="c0" plain c={ink.text} sw={1.6} dash="5 3" p={path(mu, cur['0.0'], x, y)} />,
        <L key="c2" plain c={ink.E} sw={1.4} dash="2 2" p={path(mu, cur['2.0'], x, y)} />,
        <L key="c4" plain c={ink.E} sw={2.2} p={path(mu, cur['4.0'], x, y)} />,
        ...cells.map((c, i) => <C key={`p${i}`} x={x(c.mu)} y={y(c.sim_E)} r={3.2} c={ink.text} fill={ink.ground} sw={1.8} />)]} />
    <Key items={[{ name: 'no noise', c: ink.text, line: true, dash: '5 3' }, { name: 'σ_in 2 mV', c: ink.E, line: true, dash: '2 2' }, { name: 'σ_in 4 mV', c: ink.E, line: true }, { name: 'simulated cells, σ_in 4 mV', c: ink.text, shape: 'circle', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D5 asynchronous and synchronous */

export function SyncFigure() {
  const panels = [['4.0', 'noise 4 mV: already firing'], ['1.5', 'noise 1.5 mV: start from silence']];
  return <Figure id="sync">
    <Canvas label={`The same twenty unconnected cells after the same step in mean input at 500 milliseconds, at two noise levels. Top, noise 4 millivolts: the cells were already firing at random times, and the population rate below steps up within a few milliseconds. Bottom, noise 1.5 millivolts: the cells were silent and start together; the population rate climbs, overshoots to ${fixed(Math.max(...D['poprate_1.5']), 0)} hertz in a 2 ms bin and then settles near ${fixed(D['poprate_1.5'].slice(-40).reduce((s, v) => s + v, 0) / 40, 0)} hertz.`} height={318} max={300}>
      {E => {
        const out = [], x0 = 34, x1 = E - 6, t0 = 450, t1 = 650, x = t => x0 + (x1 - x0) * (t - t0) / (t1 - t0);
        panels.forEach(([k, title], j) => {
          const top = 16 + j * 146, rh = 3.6, spikes = D[`raster_${k}`], pr = D[`poprate_${k}`];
          out.push(<T key={`h${j}`} x={x0} y={top} a="start" c={ink.text}>{title}</T>);
          spikes.forEach(([t, c], i) => out.push(<L key={`s${j}${i}`} plain c={ink.E} sw={1.3} p={[[x(t), top + 6 + c * rh], [x(t), top + 6 + (c + 1) * rh - 0.6]]} />));
          out.push(<L key={`st${j}`} plain c={ink.neutral} sw={1} dash="3 3" p={[[x(500), top + 4], [x(500), top + 6 + 20 * rh]]} />);
          const py = top + 120, ph = 34, rmax = 40;
          out.push(<L key={`ax${j}`} plain c={ink.axis} sw={1} p={[[x0, py - ph], [x0, py], [x1, py]]} />);
          out.push(<T key={`yv${j}`} x={x0 - 4} y={py - ph + 4} a="end" c={ink.muted}>{rmax}</T>);
          out.push(<T key={`y0${j}`} x={x0 - 4} y={py + 3} a="end" c={ink.muted}>0</T>);
          out.push(<L key={`pr${j}`} plain c={ink.text} sw={1.6} p={pr.map((r, i) => [x(t0 + 2 * i + 1), py - ph * Math.min(r, rmax) / rmax])} />);
          out.push(<T key={`pn${j}`} x={x0} y={py + 13} a="start" c={ink.muted}>rate (Hz), 1,000 cells</T>);
        });
        out.push(<T key="tx" x={x1} y={312} a="end" c={ink.muted}>time 450 to 650 ms; step at 500</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F-step: how fast the rate follows */

export function StepResultFigure({ sigma = '5.0' }) {
  const S = ratenet.step[sigma], tr = ratenet.stepTraces[sigma];
  const t = range(200, i => i - 50 + 0.5); // ms from the step
  const s0 = S.up.steady[0], s1 = S.up.steady[1], lp = tau => t.map(v => (v < 0 ? s0 : s1 + (s0 - s1) * Math.exp(-v / tau)));
  const inst = t.map(v => (v < 0 ? s0 : s1));
  return <Figure id="step-result">
    <Plot label={`Population rate of 3,000 unconnected cells, five runs averaged, after the mean input steps from 16 to 20 mV at noise ${sigma} mV, with three rate equations: no lag, a lag of tau_m = 20 ms, and the lag fitted on this step, ${S.up.tau_fit} ms.`}
      height={190} xlo={-50} xhi={150} ylo={0} yhi={Math.ceil((Math.max(...tr.up) + 4) / 10) * 10} xticks={[-50, 0, 50, 100, 150]} yticks={[0, 20, 40]} xname="time from the step (ms)" yname="rate (Hz)"
      draw={(x, y) => [<L key="sim" plain c={ink.E} sw={1.6} p={path(t, tr.up, x, y)} />,
        <L key="i" plain c={ink.text} sw={1.4} dash="2 3" p={path(t, inst, x, y)} />,
        <L key="m" plain c={ink.neutral} sw={1.6} dash="6 3" p={path(t, lp(20), x, y)} />,
        <L key="f" plain c={ink.model} sw={2} p={path(t, lp(S.up.tau_fit), x, y)} />]} />
    <Key items={[{ name: 'spiking population', c: ink.E, line: true }, { name: 'no lag', c: ink.text, line: true, dash: '2 3' }, { name: 'lag τ_m = 20 ms', c: ink.neutral, line: true, dash: '6 3' }, { name: `lag fitted, ${S.up.tau_fit} ms`, c: ink.model, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D8 the phase plane, and the sigmoid inset */

function nullPaths(P, which) {
  // a nullcline as runs of points (it can fold): connect roots of neighbouring R_E by nearest value
  const segs = [];
  P.RE.forEach((x, i) => P[which][i].forEach(yv => {
    const prev = segs.find(s => s.lastI === i - 1 && Math.abs(s.pts[s.pts.length - 1][1] - yv) < 6 * (P.RE[1] - P.RE[0]) + 3);
    if (prev) { prev.pts.push([x, yv]); prev.lastI = i; } else segs.push({ pts: [[x, yv]], lastI: i });
  }));
  return segs.map(s => s.pts);
}

export function PlaneFigure() {
  const P = D['plane_0.15_0.0'], traj = D['traj_0.15'], S = D.sigmoid;
  return <Figure id="plane">
    <Plot label={`The phase plane of the two-rate model at dV_EE 0.15 mV, dV_IE 0.6 mV, mu_ext,E 19 mV. Horizontal axis R_E, vertical R_I, both in hertz. The amber curve is the E-nullcline, where R_E stops changing; the blue curve the I-nullcline. They cross once, at R_E ${fixed(P.fixed[0], 1)} and R_I ${fixed(P.fixed[1], 1)} hertz: the fixed point. The white path starts at R_E 25, R_I 2 and runs into it.`}
      height={220} xlo={0} xhi={30} ylo={0} yhi={40} xticks={[0, 10, 20, 30]} yticks={[0, 20, 40]} xname="R_E (Hz)" yname="R_I (Hz)"
      draw={(x, y) => [...nullPaths(P, 'E').map((s, i) => <L key={`e${i}`} plain c={ink.E} sw={2.2} p={s.map(([a, b]) => [x(a), y(b)])} />),
        ...nullPaths(P, 'I').map((s, i) => <L key={`i${i}`} plain c={ink.I} sw={2.2} p={s.map(([a, b]) => [x(a), y(b)])} />),
        <L key="tr" c={ink.text} sw={1.3} p={traj.map(([a, b]) => [x(a), y(b)])} />,
        <C key="fp" x={x(P.fixed[0])} y={y(P.fixed[1])} r={4.5} c={ink.text} fill={ink.text} />]} />
    <Key items={[{ name: 'E-nullcline: R_E stops changing', c: ink.E, line: true }, { name: 'I-nullcline: R_I stops changing', c: ink.I, line: true }, { name: 'a path from (25, 2)', c: ink.text, line: true }, { name: 'fixed point', c: ink.text, shape: 'circle' }]} />
    <Plot label={`The same reading with a sigmoid rate curve in no units (Wilson and Cowan's form, Neuromatch's default numbers). The nullclines cross three times: ${S.cls.join(', ')} from low to high activity.`}
      height={170} max={260} xlo={-0.08} xhi={1} ylo={-0.1} yhi={1} xticks={[0, 0.5, 1]} yticks={[0, 1]} fmtx={v => fixed(v, 1)} fmty={v => fixed(v, 0)} xname="E activity (no unit)" yname="I activity"
      draw={(x, y) => [...nullPaths(S, 'E').map((s, i) => <L key={`e${i}`} plain c={ink.E} sw={2} p={s.map(([a, b]) => [x(a), y(b)])} />),
        ...nullPaths(S, 'I').map((s, i) => <L key={`i${i}`} plain c={ink.I} sw={2} p={s.map(([a, b]) => [x(a), y(b)])} />),
        ...S.fixed.map((f, i) => <C key={`f${i}`} x={x(f[0])} y={y(f[1])} r={4} c={ink.text} fill={S.cls[i] === 'run away' ? ink.ground : ink.text} />)]} />
    <Key items={[{ name: 'stable fixed point', c: ink.text, shape: 'circle' }, { name: 'saddle', c: ink.text, shape: 'circle', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D14 runaway and the switch */

export function SelfConsFigure() {
  const Rs = D.selfcons_R, cut = Rs.findIndex(r => r > 40);
  const lines = [['0.1', '2 2', 1.4], ['0.2', '6 3', 1.8], ['0.3', undefined, 2.2]];
  const crossText = lines.map(([k]) => `dV_EE ${k} mV: ${D[`selfcons_cross_${k}`].map(v => fixed(v, 1)).join(', ')} hertz`).join('; ');
  // A curve is drawn up to where it leaves the top of the frame, never flattened along it.
  const inFrame = (xs, all, hi) => {
    const ys = all.slice(0, xs.length), n = ys.findIndex(v => v > hi);
    if (n < 0) return [xs, ys];
    if (n === 0) return [[], []];
    const u = (hi - ys[n - 1]) / (ys[n] - ys[n - 1]);
    return [[...xs.slice(0, n), xs[n - 1] + u * (xs[n] - xs[n - 1])], [...ys.slice(0, n), hi]];
  };
  const draw = (lo, hi) => (x, y) => [<L key="d" plain c={ink.axis} sw={1.2} dash="3 3" p={[[x(lo), y(lo)], [x(hi), y(hi)]]} />,
    ...lines.map(([k, dash, sw]) => <L key={k} plain c={ink.E} sw={sw} dash={dash} p={path(...inFrame(hi > 100 ? Rs : Rs.slice(0, cut + 1), D[`selfcons_${k}`], hi), x, y)} />),
    ...lines.flatMap(([k]) => D[`selfcons_cross_${k}`].filter(v => v <= hi).map((v, i) => <C key={`x${k}${i}`} x={x(v)} y={y(v)} r={3} c={ink.text} fill={ink.ground} sw={1.4} />))];
  return <Figure id="selfcons">
    <Plot label={`Excitatory cells alone, outside drive ${fixed(D.selfcons_mu, 0)} mV, below threshold. For a rate R, the cells receive the outside drive plus w_EE times R and fire at the rate the curve gives. Where a curve meets the diagonal the rate is self-consistent: a fixed point, marked with a ring. Crossings: ${crossText}. First the full range, then the first 40 hertz enlarged, where each curve stops at the top of the frame.`}
      height={200} xlo={0} xhi={500} ylo={0} yhi={500} xticks={[0, 250, 500]} yticks={[0, 250, 500]} xname="assumed rate R (Hz)" yname="rate the cells give (Hz)" draw={draw(0, 500)} />
    <Plot label="The first 40 hertz of the same drawing, enlarged: the low crossings of all three loops and the middle crossings of the two stronger ones."
      height={200} xlo={0} xhi={40} ylo={0} yhi={40} xticks={[0, 20, 40]} yticks={[0, 20, 40]} xname="assumed rate R (Hz), first 40" yname="rate the cells give (Hz)" draw={draw(0, 40)} />
    <Key items={[{ name: 'R = R (diagonal)', c: ink.axis, line: true, dash: '3 3' }, ...lines.map(([k, dash]) => ({ name: `ΔV_EE ${k} mV`, c: ink.E, line: true, dash })), { name: 'a crossing: self-consistent rate', c: ink.text, shape: 'circle', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D9 linearisation and the classification plane */

export function JacobianFigure() {
  const rowsJ = [
    ['1. couplings with their signs', [['+w_EE', ink.E], ['−w_EI', ink.I], ['+w_IE', ink.E], ['−w_II', ink.I]]],
    ['2. the leak of each population', [['−1', ink.neutral], ['0', ink.axis], ['0', ink.axis], ['−1', ink.neutral]]],
    ['3. the Jacobian 𝒥', [['(Γ_E − 1)/τ_E', ink.warn], ['−s_E w_EI/τ_E', ink.I], ['s_I w_IE/τ_I', ink.E], ['−(s_I w_II+1)/τ_I', ink.I]]],
  ];
  const regions = ['stable spiral: rings, then settles', 'unstable spiral: oscillates', 'stable node: settles', 'unstable node: runs away', 'saddle: runs away'];
  return <Figure id="jacobian">
    <Canvas label="Linearising the two-rate model in three steps, each a 2 by 2 table with rows for E and I and columns for E and I. First the couplings with their signs: from E plus, from I minus. Second, the leak: minus one on each population's own entry. Third, the Jacobian: slope times coupling, minus one on the diagonal, divided by the population's time constant; its E to E entry, Gamma_E minus 1 over tau_E, is negative below the flip and positive above it." height={276} max={300}>
      {E => {
        const out = [], cw = (E - 30) / 2;
        out.push(<T key="ce" x={26 + cw / 2} y={12} c={ink.E}>from E</T>);
        out.push(<T key="ci" x={28 + 1.5 * cw} y={12} c={ink.I}>from I</T>);
        rowsJ.forEach(([title, cells], i) => {
          const y0 = 22 + i * 84;
          out.push(<T key={`t${i}`} x={4} y={y0 + 10} a="start" c={ink.text}>{title}</T>);
          cells.forEach(([txt, c], j) => {
            const x = 26 + (j % 2) * (cw + 2), y = y0 + 16 + Math.floor(j / 2) * 32;
            out.push(<R key={`c${i}${j}`} x={x} y={y} w={cw} h={28} c={c} r={3} />);
            out.push(<T key={`l${i}${j}`} x={x + cw / 2} y={y + 18} c={c}>{txt}</T>);
          });
          out.push(<T key={`re${i}`} x={4} y={y0 + 34} a="start" c={ink.E}>E</T>);
          out.push(<T key={`ri${i}`} x={4} y={y0 + 66} a="start" c={ink.I}>I</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="rnt-caption-note">s<sub>a</sub> is the slope of population a’s rate curve; rows are the population that changes, columns the population that causes it.</p>
    <Canvas label="The trace and determinant of the Jacobian decide the kind of fixed point. Horizontal axis the trace, vertical the determinant; the dashed parabola is trace squared equals four times the determinant. Region 1, above the axis, left, inside the parabola: stable spiral. Region 2, right, inside: unstable spiral, an oscillation. Region 3, left, outside the parabola: stable node. Region 4, right, outside: unstable node. Region 5, below the horizontal axis: saddle. The upper half of the vertical axis is where a spiral changes from stable to unstable." height={210} max={300}>
      {E => {
        const out = [], cx = E / 2, cy = 150, sx = E / 2 - 16, top = 26;
        out.push(<L key="xa" c={ink.axis} sw={1.2} p={[[8, cy], [E - 6, cy]]} />);
        out.push(<L key="ya" c={ink.axis} sw={1.2} p={[[cx, 204], [cx, top - 6]]} />);
        out.push(<T key="xt" x={E - 6} y={cy + 16} a="end" c={ink.muted}>trace</T>);
        out.push(<T key="yt" x={cx + 6} y={top} a="start" c={ink.muted}>determinant</T>);
        const half = 0.62, k = (cy - top - 14) / (half * half);
        const par = range(81, i => { const t = -half + 2 * half * i / 80; return [cx + t * sx, cy - k * t * t]; });
        out.push(<L key="par" plain c={ink.warn} sw={1.4} dash="4 3" p={par} />);
        const mark = (n, x, y) => [<C key={`m${n}`} x={x} y={y - 4} r={8} c={ink.text} fill={ink.fill} sw={1.4} />, <T key={`n${n}`} x={x} y={y} c={ink.text}>{n}</T>];
        out.push(...mark(1, cx - 0.2 * sx, cy - 0.75 * (cy - top)));
        out.push(...mark(2, cx + 0.2 * sx, cy - 0.75 * (cy - top)));
        out.push(...mark(3, cx - 0.8 * sx, cy - 0.35 * (cy - top)));
        out.push(...mark(4, cx + 0.8 * sx, cy - 0.35 * (cy - top)));
        out.push(...mark(5, cx - 0.4 * sx, cy + 34));
        return out;
      }}
    </Canvas>
    <ol className="rnt-regions">{regions.map(r => <li key={r}>{r}</li>)}</ol>
  </Figure>;
}

/* ---------------------------------------------------------------- F-osc: settle or oscillate */

export function OscResultFigure() {
  const sets = Object.entries(ratenet.osc);
  const taus = sets[0][1].taus;
  return <Figure id="osc-result">
    <Plot label={`Spread of the excitatory population rate (1 ms bins) over its Poisson spread, against the inhibitory synapse's decay time, for dV_EE ${sets.map(s => s[0]).join(' and ')} mV, two seeds each. The dashed line at 4 is the rule fixed beforehand for "oscillating". Filled marks are settings where the rate model's fixed point is unstable; hollow marks, stable.`}
      height={200} xlo={0} xhi={30} ylo={0} yhi={Math.ceil(Math.max(...sets.flatMap(([, o]) => o.rows.flatMap(r => r.sd))) / 4) * 4} xticks={[0, 10, 20, 30]} yticks={[0, 4, 8, 12, 16].filter(v => v <= Math.ceil(Math.max(...sets.flatMap(([, o]) => o.rows.flatMap(r => r.sd))) / 4) * 4)} xname="τ_syn,I (ms)" yname="SD ÷ Poisson SD"
      draw={(x, y, f) => [<L key="rule" plain c={ink.warn} sw={1.2} dash="4 3" p={[[f.left, y(4)], [f.right, y(4)]]} />,
        ...sets.flatMap(([dv, o], j) => o.rows.flatMap(r => r.sd.map((v, k) => {
          const xx = x(r.tau) + (j ? 4 : -4), yy = y(v), c = j ? ink.I : ink.E, filled = r.max_re > 0;
          return j ? <R key={`${dv}${r.tau}${k}`} x={xx - 3.5} y={yy - 3.5} w={7} h={7} c={c} fill={filled ? c : ink.ground} sw={1.8} r={0} />
            : <C key={`${dv}${r.tau}${k}`} x={xx} y={yy} r={3.8} c={c} fill={filled ? c : ink.ground} sw={1.8} />;
        })))]} />
    <Key items={[{ name: `ΔV_EE ${sets[0][0]} mV`, c: ink.E, shape: 'circle' }, { name: `ΔV_EE ${sets[1]?.[0]} mV`, c: ink.I, shape: 'square' }, { name: 'filled: model unstable', c: ink.text, shape: 'circle' }, { name: 'hollow: model stable', c: ink.text, shape: 'circle', hollow: true }, { name: 'rule: 4', c: ink.warn, line: true, dash: '4 3' }]} />
    <p className="rnt-caption-note">The grid of decay times was {taus.join(', ')} ms.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D10 the paradox geometry */

/** Computed in the page by ratenet-model.js (the arithmetic of lifcurve.py and ratemodel.py). */
function paradoxPlane(dv, drive) {
  const p = { ...NET, dV_EE: dv, dV_IE: 0.6, mu_ext_E: 22 }, curve = makeCurve(p, true);
  const m = modelParams(p); m.mu_ext_I += drive;
  const fixed = lowFixedPoint(m, curve), RE = Array.from({ length: 49 }, (_, i) => Math.max(0, fixed[0] - 6) + i * 0.25);
  const nc = nullclines(m, curve, RE, 40, 160);
  return { RE, E: nc.E, I: nc.I, fixed, gamma_E: slopes(fixed, m, curve)[0][0] };
}

export function ParadoxFigure() {
  const panels = useMemo(() => [0.15, 0.45].map(dv => ({ dv, A: paradoxPlane(dv, 0), B: paradoxPlane(dv, 1) })), []);
  return <Figure id="paradox">
    {panels.map(({ dv, A, B }) => {
      const title = A.gamma_E > 1 ? 'loop gain above 1' : 'loop gain below 1';
      const zx = [Math.max(0, A.fixed[0] - 6), A.fixed[0] + 6], zy = [Math.max(0, A.fixed[1] - 6), A.fixed[1] + 6];
      const clip = s => s.filter(([a, b]) => a >= zx[0] && a <= zx[1] && b >= zy[0] && b <= zy[1]);
      return <Plot key={dv} label={`${title}: dV_EE ${dv} mV, dV_IE 0.6 mV, mu_ext,E 22 mV (Gamma_E ${fixed(A.gamma_E, 2)}), near the fixed point. The amber E-nullcline does not move when the inhibitory cells get 1 mV more drive; the blue I-nullcline moves from solid to dashed. The fixed point slides along the E-nullcline from R_I ${fixed(A.fixed[1], 2)} to ${fixed(B.fixed[1], 2)} hertz${B.fixed[1] < A.fixed[1] ? ', down' : ', up'}.`}
        height={190} xlo={zx[0]} xhi={zx[1]} ylo={zy[0]} yhi={zy[1]} xticks={[Math.ceil(zx[0]), Math.floor(zx[1])]} yticks={[Math.ceil(zy[0]), Math.floor(zy[1])]} xname={`R_E (Hz); ${title}`} yname="R_I (Hz)"
        draw={(x, y) => [...nullPaths(A, 'E').map((s, i) => <L key={`e${i}`} plain c={ink.E} sw={2.2} p={clip(s).map(([a, b]) => [x(a), y(b)])} />),
          ...nullPaths(A, 'I').map((s, i) => <L key={`i${i}`} plain c={ink.I} sw={2} p={clip(s).map(([a, b]) => [x(a), y(b)])} />),
          ...nullPaths(B, 'I').map((s, i) => <L key={`j${i}`} plain c={ink.I} sw={2} dash="5 3" p={clip(s).map(([a, b]) => [x(a), y(b)])} />),
          <C key="a" x={x(A.fixed[0])} y={y(A.fixed[1])} r={4} c={ink.text} fill={ink.text} />,
          <C key="b" x={x(B.fixed[0])} y={y(B.fixed[1])} r={4} c={ink.text} fill={ink.ground} sw={2} />]} />;
    })}
    <Key items={[{ name: 'E-nullcline (unchanged)', c: ink.E, line: true }, { name: 'I-nullcline, before', c: ink.I, line: true }, { name: 'I-nullcline, +1 mV to I', c: ink.I, line: true, dash: '5 3' }, { name: 'fixed point before', c: ink.text, shape: 'circle' }, { name: 'after', c: ink.text, shape: 'circle', hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D11 the stimulation experiment and its transient */

export function ExperimentFigure() {
  const E5 = D.transient_E, I5 = D.transient_I, t = range(E5.length, i => 800 + 5 * i + 2.5);
  const mean = (a, lo, hi) => { const v = a.filter((_, i) => t[i] >= lo && t[i] < hi); return v.reduce((s, x) => s + x, 0) / v.length; };
  const before = mean(I5, 800, 1000), after = mean(I5, 1200, 1600);
  return <Figure id="experiment">
    <Canvas label="The experiment's timeline. A run starts, the first 0.3 seconds are discarded while the network settles, then rates are counted for 2 seconds. Each setting is run twice with the same seed, so the same wiring and the same noise: once without and once with 1 mV more drive to the inhibitory cells. The steady response is the difference of the two counts." height={112} max={300}>
      {E => {
        const out = [], x0 = 8, x1 = E - 8, x = s => x0 + (x1 - x0) * s / 2.3;
        [['without', 34, false], ['with +1 mV to I', 76, true]].forEach(([nm, y, on]) => {
          out.push(<R key={`d${y}`} x={x(0)} y={y - 10} w={x(0.3) - x(0)} h={16} c={ink.axis} fill={ink.axis} o={0.35} r={1} />);
          out.push(<R key={`c${y}`} x={x(0.3)} y={y - 10} w={x(2.3) - x(0.3)} h={16} c={on ? ink.warn : ink.line} r={1} />);
          out.push(<T key={`n${y}`} x={x(1.3)} y={y + 2} c={on ? ink.warn : ink.neutral}>{nm}</T>);
        });
        out.push(<T key="dis" x={x(0)} y={16} a="start" c={ink.muted}>0.3 s discarded, then 2 s counted</T>);
        out.push(<T key="seed" x={x(2.3)} y={104} a="end" c={ink.muted}>same seed: same wiring, same noise</T>);
        return out;
      }}
    </Canvas>
    <Plot label={`Averaged over four seeds, dV_EE 0.45, dV_IE 0.6, mu_ext,E 19 mV: the drive to the inhibitory cells is switched on at 1000 ms within one run. Their rate in 5 ms bins first rises, then settles lower: ${fixed(before, 2)} hertz before, ${fixed(after, 2)} hertz averaged over 1200 to 1600 ms.`}
      height={190} xlo={800} xhi={1600} ylo={0} yhi={Math.ceil(Math.max(...I5, ...E5) / 5) * 5 + 5} xticks={[800, 1000, 1200, 1400, 1600]} yticks={[0, 10, 20]} xname="time (ms), drive on at 1000" yname="rate (Hz)"
      draw={(x, y, f) => [<L key="on" plain c={ink.warn} sw={1.2} dash="4 3" p={[[x(1000), f.top], [x(1000), f.bot]]} />,
        <L key="e" plain c={ink.E} sw={1.4} p={path(t, E5, x, y)} />, <L key="i" plain c={ink.I} sw={1.8} p={path(t, I5, x, y)} />]} />
    <Key items={[{ name: 'E population', c: ink.E, line: true }, { name: 'I population', c: ink.I, line: true }, { name: 'drive on', c: ink.warn, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F-par: the main result */

export function ParResultFigure() {
  const rows = ratenet.par.rows, groups = [[0.6, 19], [0.6, 22], [0.9, 19], [0.9, 22]];
  const lo = -2, hi = 2;
  return <Figure id="par-result">
    {groups.map(([vie, mu]) => {
      const g = rows.filter(r => r.dV_IE === vie && r.mu_ext_E === mu);
      return <Plot key={`${vie}${mu}`} label={`Change of the inhibitory rate after 1 mV more drive to the I cells, against dV_EE, at dV_IE ${vie} mV and mu_ext,E ${mu} mV. Network: means with 95% t intervals over four paired seeds. Marks: the rate model with the network's own noise, with outside noise only, and the weights-only rule (hollow where it leaves the frame at the bottom). The hand rule is off the top everywhere. Along the top, each dV_EE's total loop gain Gamma_E.`}
        height={200} xlo={0.1} xhi={0.5} ylo={lo} yhi={hi} xticks={[0.15, 0.25, 0.35, 0.45]} yticks={[-2, -1, 0, 1]} fmtx={v => fixed(v, 2)} xname={`ΔV_EE (mV); ΔV_IE ${vie}, μ_ext,E ${mu}`} yname="ΔR_I (Hz)"
        draw={(x, y, f) => [<L key="z" plain c={ink.axis} sw={1} dash="3 3" p={[[f.left, y(0)], [f.right, y(0)]]} />,
          ...g.flatMap((r, i) => {
            const xx = x(r.dV_EE), out = [];
            out.push(<L key={`ci${i}`} plain c={ink.text} sw={2} p={[[xx, y(r.ci[0])], [xx, y(r.ci[1])]]} />);
            out.push(<C key={`n${i}`} x={xx} y={y(r.dR_I)} r={3.4} c={ink.text} fill={ink.text} />);
            const mk = (v, dx, el) => (v === null ? null : el(xx + dx, y(v), v < lo || v > hi));
            out.push(mk(r.own, 8, (a, b) => <C key={`o${i}`} x={a} y={b} r={3.6} c={ink.model} fill={ink.model} />));
            out.push(mk(r.outside, 8, (a, b) => <C key={`u${i}`} x={a} y={b} r={3.6} c={ink.model} fill={ink.ground} sw={1.8} />));
            out.push(mk(r.weights_only, -8, (a, b, cut) => <L key={`w${i}`} plain close c={ink.warn} fill={cut ? ink.ground : ink.warn} sw={1.6} p={[[a, b - 4.5], [a + 4, b + 3], [a - 4, b + 3]]} />));
            out.push(<T key={`g${i}`} x={xx} y={y(1.68)} c={r.gamma_E > 1 ? ink.warn : ink.muted}>{fixed(r.gamma_E, 2)}</T>);
            return out.filter(Boolean);
          })]} />;
    })}
    <Key items={[{ name: 'network, 95% t interval', c: ink.text, shape: 'circle' }, { name: 'model, network noise', c: ink.model, shape: 'circle' }, { name: 'model, outside noise', c: ink.model, shape: 'circle', hollow: true }, { name: 'weights-only (hollow: off the frame)', c: ink.warn, shape: 'triangle' }, { name: 'numbers along the top: Γ_E (red above 1)', c: ink.warn, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D12 balance bars */

export function BalanceFigure() {
  const B = ratenet.bal.filter(b => b.tau_syn_I === 1);
  const top = Math.max(...B.map(b => b.ext_E + b.exc_onto_E), ...B.map(b => b.inh_onto_E));
  return <Figure id="balance">
    <Canvas label={`Mean inputs onto one excitatory cell in three networks with 4, 16 and 64 times the inputs per cell, each input weaker by the square root. Up: outside drive plus recurrent excitation, ${B.map(b => fixed(b.ext_E + b.exc_onto_E, 0)).join(', ')} mV. Down: inhibition, ${B.map(b => fixed(b.inh_onto_E, 0)).join(', ')} mV. The ruler on the left is the 20 mV from rest to threshold. The excitatory rate stays near ${fixed(B[0].rates[0], 1)} hertz throughout.`} height={236} max={300}>
      {E => {
        const out = [], y0 = 130, s = 82 / top, w = (E - 70) / 3;
        out.push(<L key="z" plain c={ink.axis} sw={1} p={[[34, y0], [E - 4, y0]]} />);
        out.push(<L key="ru" plain c={ink.warn} sw={2.4} p={[[20, y0], [20, y0 - 20 * s]]} />);
        out.push(<T key="rut" x={16} y={y0 + 14} a="start" c={ink.warn}>20 mV</T>);
        B.forEach((b, i) => {
          const x = 44 + i * (w + 8), up = b.ext_E + b.exc_onto_E, dn = b.inh_onto_E;
          out.push(<R key={`x${i}`} x={x} y={y0 - b.ext_E * s} w={w / 2 - 2} h={b.ext_E * s} c={ink.neutral} fill={ink.neutral} o={0.35} r={0} />);
          out.push(<R key={`e${i}`} x={x} y={y0 - up * s} w={w / 2 - 2} h={b.exc_onto_E * s} c={ink.E} fill={ink.E} o={0.6} r={0} />);
          out.push(<R key={`i${i}`} x={x + w / 2} y={y0} w={w / 2 - 2} h={dn * s} c={ink.I} fill={ink.I} o={0.6} r={0} />);
          out.push(<T key={`u${i}`} x={x + w / 4} y={y0 - up * s - 4} c={ink.E}>{fixed(up, 0)}</T>);
          out.push(<T key={`d${i}`} x={x + 3 * w / 4} y={y0 + dn * s + 12} c={ink.I}>{fixed(dn, 0)}</T>);
          out.push(<T key={`f${i}`} x={x + w / 4} y={y0 + 14} c={ink.text}>{`×${b.f}`}</T>);
        });
        out.push(<T key="l1" x={4} y={12} a="start" c={ink.neutral}>grey: outside drive</T>);
        out.push(<T key="l2" x={4} y={25} a="start" c={ink.E}>amber: recurrent excitation</T>);
        out.push(<T key="l3" x={4} y={38} a="start" c={ink.I}>blue (down): inhibition</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D16 the ring and the fly's heading ring */

export function RingFigure() {
  return <Figure id="ring">
    <Canvas label="Left: the model ring of 32 rate units. Each unit excites near neighbours and inhibits far ones: the coupling w_0 plus w_1 times the cosine of the angle between them is drawn from one unit, amber near, blue far. A bump of activity, the tallest bars, sits where the cue pointed; after the cue goes, in darkness, the recurrent coupling keeps it there. Right: the brain of the fruit fly seen from the front, with optic lobes either side, and its ellipsoid body (in amber, on the midline) enlarged below it: a ring of 16 wedges of neurons in which one bump of activity, the lit wedges at the top, marks the heading; schematic, not to scale." height={222} max={300}>
      {E => {
        const out = [], cx = E * 0.34, cy = 100, r = Math.min(54, E * 0.17);
        range(32, i => {
          const a = 2 * Math.PI * i / 32, h = Math.max(0, Math.cos(a - Math.PI)) ** 2 * 22 + 2;
          const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a), x2 = cx + (r + h) * Math.cos(a), y2 = cy + (r + h) * Math.sin(a);
          out.push(<L key={`b${i}`} plain c={ink.E} sw={3} p={[[x1, y1], [x2, y2]]} />);
          out.push(<C key={`u${i}`} x={x1} y={y1} r={2.6} c={ink.neutral} fill={ink.fill} sw={1} />);
        });
        const src = 0;
        [[2, ink.E], [-2, ink.E], [12, ink.I], [-12, ink.I], [16, ink.I]].forEach(([d, c], k) => {
          const a1 = 2 * Math.PI * src / 32, a2 = 2 * Math.PI * (src + d) / 32;
          out.push(<L key={`w${k}`} c={c} sw={1.2} head={4} p={[[cx + (r - 5) * Math.cos(a1), cy + (r - 5) * Math.sin(a1)], [cx + 0.35 * r * Math.cos((a1 + a2) / 2), cy + 0.35 * r * Math.sin((a1 + a2) / 2)], [cx + (r - 5) * Math.cos(a2), cy + (r - 5) * Math.sin(a2)]]} />);
        });
        out.push(<T key="bump" x={cx - r - 26} y={cy - r - 4} a="start" c={ink.E}>bump</T>);
        out.push(<T key="w" x={cx} y={cy + r + 30} c={ink.muted}>arrows from one unit:</T>);
        out.push(<T key="w2" x={cx - 30} y={cy + r + 43} c={ink.E}>near +</T>);
        out.push(<T key="w3" x={cx + 30} y={cy + r + 43} c={ink.I}>far −</T>);
        out.push(<T key="t" x={cx} y={14} c={ink.text}>model ring, 32 units</T>);
        const fx = E * 0.83, bs = Math.min(0.62, (E * 0.32) / 126), by = 22 + 27 * bs, k = Math.min(1.3, (E * 0.1) / 20), ey = cy + 4;
        const eb = flyBrainPoint('ellipsoid', { x: fx, y: by, scale: bs });
        out.push(<T key="fb" x={fx} y={14} c={ink.muted}>fly brain</T>);
        out.push(<Units key="fly">
          <FlyBrain at={{ x: fx, y: by, scale: bs }} highlight={{ ellipsoid: ink.E }} highlightOpacity={0.8} />
          <path d={`M${eb[0] - 2.6} ${eb[1] + 1.6}L${fx - 20 * k} ${ey - 2}M${eb[0] + 2.6} ${eb[1] + 1.6}L${fx + 20 * k} ${ey - 2}`} fill="none" stroke={ink.axis} strokeWidth={1} strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          <EllipsoidBody at={{ x: fx, y: ey, scale: k }} colour={ink.E} activity={[1, 0.65, 0.2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.2, 0.65]} />
        </Units>);
        out.push(<T key="ft" x={fx} y={ey + 20 * k + 16} c={ink.text}>fly ring</T>);
        out.push(<Tc key="ft1" x={fx} y={ey + 20 * k + 29} hi={E - 2} c={ink.neutral}>ellipsoid body</Tc>);
        out.push(<T key="ft2" x={fx} y={ey + 20 * k + 42} c={ink.muted}>schematic</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D17 the landscape along the ring */

export function LandscapeFigure() {
  return <Figure id="landscape">
    <Canvas label="A schematic of why a ring drifts. Draw the bump's position along the ring as a ball on a track. With even units the track is flat: the ball stays wherever it is put, and only noise kicks it, a slow random walk. With uneven units the track has dips: the ball rolls into the nearest dip and stays there, so the held angle slides to a preferred place. Schematic: the dips' shapes are not measured." height={172} max={300}>
      {E => {
        const out = [], x0 = 10, x1 = E - 10;
        const flat = 44, bumpy = 116;
        out.push(<L key="f" plain c={ink.neutral} sw={2} p={[[x0, flat], [x1, flat]]} />);
        out.push(<C key="fb" x={x0 + 0.45 * (x1 - x0)} y={flat - 7} r={6} c={ink.E} fill={ink.E} />);
        out.push(<L key="k1" c={ink.muted} sw={1} head={3.5} p={[[x0 + 0.45 * (x1 - x0) - 4, flat - 18], [x0 + 0.45 * (x1 - x0) - 16, flat - 22]]} />);
        out.push(<L key="k2" c={ink.muted} sw={1} head={3.5} p={[[x0 + 0.45 * (x1 - x0) + 4, flat - 18], [x0 + 0.45 * (x1 - x0) + 16, flat - 22]]} />);
        out.push(<T key="ft" x={x0} y={flat + 18} a="start" c={ink.text}>even units: flat, noise kicks it</T>);
        const pts = range(121, i => { const u = i / 120; return [x0 + u * (x1 - x0), bumpy + 10 * Math.sin(2 * Math.PI * 2.5 * u + 0.6) + 5 * Math.sin(2 * Math.PI * 6 * u)]; });
        out.push(<L key="b" plain c={ink.neutral} sw={2} p={pts} />);
        const start = 40, dip = pts.slice(25, 60).reduce((m, p) => (p[1] > m[1] ? p : m));
        out.push(<C key="bs" x={pts[start][0]} y={pts[start][1] - 7} r={6} c={ink.E} fill={ink.ground} sw={1.8} />);
        out.push(<L key="roll" c={ink.E} sw={1.3} p={[[pts[start][0] + 6, pts[start][1] - 12], [dip[0] - 4, dip[1] - 12]]} />);
        out.push(<C key="bd" x={dip[0]} y={dip[1] - 7} r={6} c={ink.E} fill={ink.E} />);
        out.push(<T key="bt" x={x0} y={146} a="start" c={ink.text}>uneven units: rolls to a dip</T>);
        out.push(<T key="ax" x={x1} y={166} a="end" c={ink.muted}>angle along the ring →</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F-ring: drift in the dark */

export function RingResultFigure() {
  const cells = ratenet.ring.cells, noises = [0, 0.05, 0.1], uns = [0, 0.01, 0.02, 0.05];
  const ymax = Math.ceil(Math.max(...cells.map(c => c.median_abs_drift_10s)) / 10) * 10 + 10;
  const styles = { 0: ['5 3', 1.6], 0.05: [undefined, 2.2], 0.1: ['2 2', 1.6] };
  return <Figure id="ring-result">
    <Plot label={`Median absolute drift of the held angle after 10 seconds of darkness over 20 seeds, against the unevenness of the units' gains, for input noise 0, 0.05 and 0.1. With even units the drift is under ${fixed(cells.find(c => c.unevenness === 0 && c.noise === 0.05).median_abs_drift_10s, 1)} degrees at noise 0.05; with 2 percent unevenness and no noise the median is ${fixed(cells.find(c => c.unevenness === 0.02 && c.noise === 0).median_abs_drift_10s, 1)} degrees.`}
      height={200} xlo={0} xhi={5} ylo={0} yhi={ymax} xticks={[0, 1, 2, 5]} yticks={[0, Math.round(ymax / 2), ymax]} xname="unevenness (% SD of gains)" yname="|drift| at 10 s (°)"
      draw={(x, y) => noises.flatMap(nz => {
        const pts = uns.map(u => [x(100 * u), y(cells.find(c => c.unevenness === u && c.noise === nz).median_abs_drift_10s)]);
        return [<L key={`l${nz}`} plain c={ink.E} sw={styles[nz][1]} dash={styles[nz][0]} p={pts} />, ...pts.map(([a, b], i) => <C key={`p${nz}${i}`} x={a} y={b} r={3} c={ink.E} fill={ink.E} />)];
      })} />
    <Key items={[{ name: 'noise 0', c: ink.E, line: true, dash: '5 3' }, { name: 'noise 0.05', c: ink.E, line: true }, { name: 'noise 0.1', c: ink.E, line: true, dash: '2 2' }]} />
  </Figure>;
}
