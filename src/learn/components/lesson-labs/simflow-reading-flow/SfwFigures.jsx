import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, fixed } from './SfwShared.jsx';
import { CELL } from '../../../data/simflow-model.js';
import { e1, e2, e3 } from '../../../data/simflow-results.js';

/* Drawings of the lesson Brian2, Nengo & Neural Simulation Workflows.  Plotted values are read
 * from simflow-results.js (the saved runs) or computed from the cell's own equations; nothing
 * measured is typed in.  Colours: amber = the model and spikes, grey = the solver, light = the
 * implementation (code), blue = a second run or program, the warn colour = the mark. */

/** A symbol with a subscript, for SVG labels: g with L below. */
const sub = (a, b) => <><tspan>{a}</tspan><tspan fontSize="75%" dy="0.3em">{b}</tspan></>;
const mv = v => String(v).replace('-', '−');

/** A box with up to three centred lines. */
function Box({ x, y, w, h, c, lines, fillO = 0.08, bold = false }) {
  return <g>
    <R x={x} y={y} w={w} h={h} c={c} fill={c} o={fillO} sw={1.5} r={3} />
    {lines.map((t, i) => <T key={i} x={x + w / 2} y={y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 12} c={i === 0 ? c : ink.neutral} b={bold && i === 0}>{t}</T>)}
  </g>;
}

/** Axes with ticks and two axis names. */
function frame(out, { left, right, top, bot, xt, yt, xl, yl, x, y }) {
  out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
  xt.forEach(([v, s]) => { out.push(<L key={`xt${v}`} plain c={ink.axis} sw={1} p={[[x(v), bot], [x(v), bot + 4]]} />); out.push(<T key={`xtt${v}`} x={x(v)} y={bot + 15} c={ink.axis}>{s}</T>); });
  yt.forEach(([v, s]) => { out.push(<L key={`yt${v}`} plain c={ink.axis} sw={1} p={[[left - 4, y(v)], [left, y(v)]]} />); out.push(<T key={`ytt${v}`} x={left - 6} y={y(v) + 4} a="end" c={ink.axis}>{s}</T>); });
  if (xl) out.push(<T key="xl" x={(left + right) / 2} y={bot + 30} c={ink.muted}>{xl}</T>);
  if (yl) out.push(<T key="yl" x={left} y={top - 8} a="start" c={ink.muted}>{yl}</T>);
}

/* ---------------------------------------------------------------- the hills */

export function HillsFigure() {
  return <Figure id="hills">
    <Canvas label="The beacon keepers. Three hills, each with a beacon fire and a pole with a mark. Dashed sight lines with arrows show that a flare on one hill adds fuel to the fires of the hills that can see it. Below, the log-keeper's timeline: the looks are ticks every ten minutes; a flare happens between two looks and is written down at the next look, late by the shaded gap." height={232} max={300}>
      {E => {
        const out = [], base = 112, xs = [E * 0.17, E * 0.5, E * 0.83], hw = Math.min(42, E * 0.15);
        xs.forEach((x, i) => {
          const top = base - 52 - (i === 1 ? 10 : 0);
          out.push(<L key={`h${i}`} plain close c={ink.line} fill={ink.fill} sw={1.4} p={[[x - hw, base], [x, top], [x + hw, base]]} />);
          out.push(<L key={`p${i}`} plain c={ink.solver} sw={1.6} p={[[x + 8, top + 2], [x + 8, top - 34]]} />);
          out.push(<L key={`m${i}`} plain c={ink.warn} sw={1.8} dash="3 2" p={[[x + 3, top - 26], [x + 13, top - 26]]} />);
          const fh = [30, 14, 20][i];
          out.push(<L key={`f${i}`} plain close c={ink.model} fill={ink.model} o={0.55} sw={1.2} p={[[x - 9, top + 1], [x - 3, top + 1 - fh], [x + 3, top + 1]]} />);
        });
        out.push(<T key="mk" x={xs[0] + 16} y={base - 82} a="start" c={ink.warn}>mark</T>);
        out.push(<Tc key="fl" x={xs[0] - 6} y={base - 96} c={ink.model} lo={2} hi={xs[0] + 12}>flare</Tc>);
        out.push(<L key="s1" c={ink.second} sw={1.4} dash="4 3" p={[[xs[0] + 14, base - 96], [xs[1] - 14, base - 100]]} />);
        out.push(<L key="s2" c={ink.second} sw={1.4} dash="4 3" p={[[xs[1] + 16, base - 100], [xs[2] - 6, base - 92]]} />);
        out.push(<T key="st" x={E / 2} y={base + 16} c={ink.second}>sight lines: a flare feeds a fire</T>);
        const y0 = 172, l = 14, r = E - 14, step = (r - l) / 4;
        out.push(<L key="tl" plain c={ink.axis} sw={1.2} p={[[l, y0], [r, y0]]} />);
        for (let k = 0; k <= 4; k += 1) {
          out.push(<L key={`tk${k}`} plain c={ink.solver} sw={1.6} p={[[l + k * step, y0 - 6], [l + k * step, y0 + 6]]} />);
          out.push(<Tc key={`tt${k}`} x={l + k * step} y={y0 + 20} c={ink.solver} lo={2} hi={E - 2}>{`${10 * k} min`}</Tc>);
        }
        const flare = l + 1.35 * step, logged = l + 2 * step;
        out.push(<R key="gap" x={flare} y={y0 - 12} w={logged - flare} h={18} c="none" fill={ink.solver} o={0.18} sw={0} r={0} />);
        out.push(<L key="fz" plain c={ink.model} sw={2.6} p={[[flare, y0 - 16], [flare, y0 + 4]]} />);
        out.push(<L key="lg" plain c={ink.code} sw={2.6} p={[[logged, y0 - 16], [logged, y0 + 4]]} />);
        out.push(<Tc key="ft" x={flare - 3} y={y0 - 22} a="end" c={ink.model} lo={2} hi={E - 2}>flare</Tc>);
        out.push(<Tc key="lt" x={logged + 3} y={y0 - 22} a="start" c={ink.code} lo={2} hi={E - 2}>written down</Tc>);
        out.push(<T key="ln" x={E / 2} y={y0 + 42} c={ink.muted}>the log-keeper looks only at ticks</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the cell being simulated */

export function CellFigure() {
  return <Figure id="cell">
    <Canvas label="The cell being simulated, as a circuit between inside and outside. An input current I flows in. Across the membrane sit a capacitor C m of 1 microfarad per square centimetre and a leak conductance g L of 0.05 millisiemens per square centimetre in series with a battery E L of minus 60 millivolts. A comparator watches the voltage V; when V passes the mark of minus 50 millivolts it records a spike, and an arrow back to the inside rail sets V to the reset value of minus 60 millivolts and holds it there for 5 milliseconds." height={238} max={300}>
      {E => {
        const out = [], top = 30, bot = 150, x1 = 24, x2 = 70, x3 = 108, ym = (top + bot) / 2;
        out.push(<T key="in" x={8} y={top - 12} a="start" c={ink.text}>inside: V</T>);
        out.push(<T key="out" x={8} y={bot + 22} a="start" c={ink.text}>outside: 0 mV</T>);
        out.push(<L key="rt" plain c={ink.line} sw={1.6} p={[[x1, top], [E - 14 - Math.max(0, 0), top]]} />);
        out.push(<L key="rb" plain c={ink.line} sw={1.6} p={[[x1, bot], [x3, bot]]} />);
        out.push(<L key="iw" plain c={ink.line} sw={1.6} p={[[x1, top], [x1, ym - 11]]} />);
        out.push(<L key="iw2" plain c={ink.line} sw={1.6} p={[[x1, ym + 11], [x1, bot]]} />);
        out.push(<C key="ic" x={x1} y={ym} r={11} c={ink.model} />);
        out.push(<L key="ia" c={ink.model} sw={1.8} p={[[x1, ym + 7], [x1, ym - 7]]} />);
        out.push(<T key="il" x={x1 + 15} y={ym - 30} a="start" c={ink.model}>I</T>);
        out.push(<L key="cw1" plain c={ink.line} sw={1.6} p={[[x2, top], [x2, ym - 4]]} />);
        out.push(<L key="cw2" plain c={ink.line} sw={1.6} p={[[x2, ym + 4], [x2, bot]]} />);
        out.push(<L key="cp1" plain c={ink.model} sw={2.4} p={[[x2 - 10, ym - 4], [x2 + 10, ym - 4]]} />);
        out.push(<L key="cp2" plain c={ink.model} sw={2.4} p={[[x2 - 10, ym + 4], [x2 + 10, ym + 4]]} />);
        out.push(<T key="cl" x={x2 - 14} y={ym + 4} a="end" c={ink.model}>{sub('C', 'm')}</T>);
        out.push(<L key="lw" plain c={ink.line} sw={1.6} p={[[x3, top], [x3, top + 14]]} />);
        out.push(<L key="lw2" plain c={ink.line} sw={1.6} p={[[x3, top + 36], [x3, ym + 14]]} />);
        out.push(<L key="lw3" plain c={ink.line} sw={1.6} p={[[x3, ym + 20], [x3, bot]]} />);
        out.push(<R key="res" x={x3 - 4} y={top + 14} w={8} h={22} c={ink.model} fill={ink.fill} sw={1.8} r={1} />);
        out.push(<L key="b1" plain c={ink.model} sw={2.4} p={[[x3 - 8, ym + 14], [x3 + 8, ym + 14]]} />);
        out.push(<L key="b2" plain c={ink.model} sw={2.4} p={[[x3 - 4, ym + 20], [x3 + 4, ym + 20]]} />);
        out.push(<T key="rl" x={x3 + 10} y={top + 29} a="start" c={ink.model}>{sub('g', 'L')}</T>);
        out.push(<T key="bl" x={x3 + 10} y={ym + 22} a="start" c={ink.model}>{sub('E', 'L')}</T>);
        const bx = Math.max(x3 + 34, E - 114), bw = E - 12 - bx;
        out.push(<L key="cw" c={ink.line} sw={1.4} p={[[bx + bw / 2, top], [bx + bw / 2, top + 22]]} />);
        out.push(<Box key="cmp" x={bx} y={top + 22} w={bw} h={30} c={ink.solver} lines={['V > mark?']} />);
        out.push(<L key="sw" c={ink.solver} sw={1.4} p={[[bx + bw / 2, top + 52], [bx + bw / 2, top + 72]]} />);
        out.push(<Box key="rst" x={bx} y={top + 72} w={bw} h={46} c={ink.warn} lines={['spike,', 'then hold', 'at reset']} />);
        out.push(<L key="back" c={ink.warn} sw={1.4} p={[[bx + bw, top + 95], [E - 3, top + 95], [E - 3, top], [E - 13, top]]} />);
        const ny = 188;
        out.push(<T key="n1" x={8} y={ny} a="start" c={ink.neutral}><>{sub('C', 'm')}<tspan dy="-0.3em">{` ${CELL.C} µF/cm², `}</tspan>{sub('g', 'L')}<tspan dy="-0.3em">{` ${CELL.gL} mS/cm²`}</tspan></></T>);
        out.push(<T key="n2" x={8} y={ny + 16} a="start" c={ink.neutral}><>{sub('E', 'L')}<tspan dy="-0.3em">{` ${mv(CELL.EL)} mV, mark ${mv(CELL.theta)} mV`}</tspan></></T>);
        out.push(<T key="n3" x={8} y={ny + 32} a="start" c={ink.neutral}>{`reset ${mv(CELL.vr)} mV for ${CELL.tref} ms`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one trace with its parts named */

export function TraceFigure() {
  const dt = 1.0, I = e1.opening.I;
  return <Figure id="trace">
    <Canvas label="One trace of the cell at the opening's current, 2.26 microamperes per square centimetre. The voltage rises from reset towards a level above the mark, crosses the mark, is held at reset for 5 milliseconds and rises again. Dots mark the ticks, 1 millisecond apart, at which a program computes the voltage. Labels name the parts: the rise, the mark, the 5 millisecond hold, the ticks." height={196} max={300}>
      {E => {
        const out = [], left = 34, right = E - 8, top = 20, bot = 140, T1 = 24;
        const x = t => left + (right - left) * t / T1;
        const y = v => bot - (bot - top) * (v + 62) / 16;
        const vinf = CELL.EL + I / CELL.gL, path = [], ticks = [];
        let t = 0, v = CELL.vr, hold = 0;
        for (let k = 0; k < 2400; k += 1) {
          const h = 0.01;
          if (hold > 1e-9) { hold -= h; v = CELL.vr; } else { v = vinf + (v - vinf) * Math.exp(-h / CELL.tau); if (v > CELL.theta) { path.push([t + h, CELL.theta]); v = CELL.vr; hold = CELL.tref; } }
          t += h; path.push([t, v]);
        }
        let vt = CELL.vr, ref = 0;
        for (let k = 1; k <= T1 / dt; k += 1) {
          const vn = vinf + (vt - vinf) * Math.exp(-dt / CELL.tau);
          vt = ref > 1e-9 ? CELL.vr : vn; ref = Math.max(ref - dt, 0);
          ticks.push([k * dt, Math.min(vt, CELL.theta + 0.6)]);
          if (vt > CELL.theta) { vt = CELL.vr; ref = CELL.tref; }
        }
        out.push(<L key="mark" plain c={ink.warn} sw={1.4} dash="4 3" p={[[left, y(CELL.theta)], [right, y(CELL.theta)]]} />);
        out.push(<L key="tr" plain c={ink.model} sw={2} p={path.filter(([a]) => a <= T1).map(([a, b]) => [x(a), y(b)])} />);
        ticks.forEach(([a, b], i) => out.push(<C key={`d${i}`} x={x(a)} y={y(b)} r={2.2} c={ink.solver} fill={ink.solver} sw={1} />));
        [-60, -50].forEach(vv => out.push(<T key={`v${vv}`} x={left - 4} y={y(vv) + 4} a="end" c={vv === CELL.theta ? ink.warn : ink.axis}>{mv(vv)}</T>));
        out.push(<T key="mk" x={right} y={y(CELL.theta) - 8} a="end" c={ink.warn}>the mark</T>);
        out.push(<T key="rise" x={x(1.5)} y={y(-54.2)} a="end" c={ink.model}>rise</T>);
        out.push(<T key="hold" x={x(12.6)} y={y(-60) + 18} c={ink.code}>hold 5 ms</T>);
        out.push(<T key="tk" x={(left + right) / 2} y={bot + 26} c={ink.solver}>dots: ticks 1 ms apart</T>);
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 40} c={ink.muted}>24 ms shown; voltage in mV</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- a unit check */

export function UnitsFigure() {
  return <Figure id="units">
    <Canvas label="What a unit check compares. Top row, a correct equation: the left side, the change of voltage per time, has units of volt per second; the right side, a voltage difference divided by a time constant, also has volt per second: accepted. Bottom row, the time constant left out: the left side is volt per second, the right side is volt: rejected before any step is taken." height={168} max={300}>
      {E => {
        const out = [], w = (E - 30) / 2;
        const row = (y0, left, right, uL, uR, ok, key) => {
          out.push(<Box key={`${key}a`} x={6} y={y0} w={w} h={34} c={ink.code} lines={[left, uL]} />);
          out.push(<T key={`${key}e`} x={E / 2} y={y0 + 21} c={ok ? ink.model : ink.warn} b>{ok ? '=' : '≠'}</T>);
          out.push(<Box key={`${key}b`} x={E - 6 - w} y={y0} w={w} h={34} c={ok ? ink.code : ink.warn} lines={[right, uR]} />);
          out.push(<T key={`${key}v`} x={E / 2} y={y0 + 50} c={ok ? ink.model : ink.warn}>{ok ? 'units agree: accepted' : 'units differ: stopped'}</T>);
        };
        row(8, 'dv/dt', '(El − v)/tau', 'V/s', 'V/s', true, 'a');
        row(86, 'dv/dt', 'El − v', 'V/s', 'V', false, 'b');
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one update step */

export function UpdateFigure() {
  return <Figure id="update">
    <Canvas label="One step of 5 milliseconds from reset, drawn large. The true voltage curves towards its settling level above the mark. The exact update lands on the curve at the end of the step. Forward Euler follows the starting slope in a straight line and lands above the curve: it rises too fast. The gap is Euler's error for this step." height={196} max={300}>
      {E => {
        const out = [], left = 40, right = E - 10, top = 22, bot = 136;
        const I = e1.opening.I, vinf = CELL.EL + I / CELL.gL, h = 5;
        const x = t => left + (right - left) * t / 6, y = v => bot - (bot - top) * (v + 61) / 13;
        frame(out, { left, right, top, bot, x, y, xt: [[0, '0'], [5, '5']], yt: [[-60, '−60'], [-50, '−50']], xl: 'ms after reset', yl: 'voltage (mV)' });
        const p = []; for (let t = 0; t <= 6.0001; t += 0.05) p.push([x(t), y(vinf + (CELL.vr - vinf) * Math.exp(-t / CELL.tau))]);
        out.push(<L key="mark" plain c={ink.warn} sw={1.2} dash="4 3" p={[[left, y(CELL.theta)], [right, y(CELL.theta)]]} />);
        out.push(<L key="true" plain c={ink.model} sw={2} p={p} />);
        const ex = vinf + (CELL.vr - vinf) * Math.exp(-h / CELL.tau), eu = CELL.vr + h * (vinf - CELL.vr) / CELL.tau;
        out.push(<L key="eu" plain c={ink.second} sw={1.6} dash="5 3" p={[[x(0), y(CELL.vr)], [x(h), y(eu)]]} />);
        out.push(<Mark key="m1" x={x(h)} y={y(ex)} shape="diamond" c={ink.model} size={3.6} />);
        out.push(<Mark key="m2" x={x(h)} y={y(eu)} shape="triangle" c={ink.second} size={3.6} />);
        out.push(<T key="l1" x={x(h)} y={y(ex) + 26} c={ink.model}>exact</T>);
        out.push(<T key="l2" x={x(h) - 8} y={y(eu) - 8} a="end" c={ink.second}>Euler</T>);
        out.push(<T key="mk" x={right} y={y(CELL.theta) + 14} a="end" c={ink.warn}>mark</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'true voltage', c: ink.model, line: true }, { name: 'Euler’s straight step', c: ink.second, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the time-step loop */

export function LoopFigure() {
  const boxes = [['1 monitors', 'record'], ['2 update', 'V and inputs'], ['3 threshold', 'V > mark?'], ['4 synapses', 'add weights'], ['5 reset', 'V to reset']];
  return <Figure id="loop">
    <Canvas label="One step of a clock-driven simulator, in Brian2's default order: monitors record, the state is updated over one step, the threshold is tested, synapses add the weights of the cells that spiked to their targets, spiking cells are reset; then the clock advances by dt and the loop repeats. Below, a timeline of three ticks shows that a spike found in one step reaches its target's voltage only in the update of the next step." height={268} max={300}>
      {E => {
        const out = [], bw = Math.min(112, (E - 30) / 2), bh = 30, gx = (E - 2 * bw) / 3;
        const pos = [[gx, 8], [2 * gx + bw, 8], [2 * gx + bw, 54], [2 * gx + bw, 100], [gx, 100]];
        boxes.forEach(([a, b], i) => out.push(<Box key={i} x={pos[i][0]} y={pos[i][1]} w={bw} h={bh} c={i === 2 ? ink.warn : i === 3 ? ink.second : ink.solver} lines={[a, b]} />));
        const cx = i => pos[i][0] + bw / 2;
        out.push(<L key="a01" c={ink.line} sw={1.4} p={[[pos[0][0] + bw, 23], [pos[1][0], 23]]} />);
        out.push(<L key="a12" c={ink.line} sw={1.4} p={[[cx(1), 38], [cx(2), 54]]} />);
        out.push(<L key="a23" c={ink.line} sw={1.4} p={[[cx(2), 84], [cx(3), 100]]} />);
        out.push(<L key="a34" c={ink.line} sw={1.4} p={[[pos[3][0], 115], [pos[4][0] + bw, 115]]} />);
        out.push(<L key="a40" c={ink.model} sw={1.6} p={[[cx(4), 100], [cx(0), 38]]} />);
        out.push(<T key="adv" x={cx(4) + 6} y={73} a="start" c={ink.model}>t + dt</T>);
        const y0 = 196, l = 22, r = E - 22, s = (r - l) / 3;
        out.push(<L key="tl" plain c={ink.axis} sw={1.2} p={[[l, y0], [r, y0]]} />);
        for (let k = 0; k <= 3; k += 1) {
          out.push(<L key={`k${k}`} plain c={ink.solver} sw={1.6} p={[[l + k * s, y0 - 6], [l + k * s, y0 + 6]]} />);
          out.push(<Tc key={`kt${k}`} x={l + k * s} y={y0 + 20} c={ink.solver} lo={2} hi={E - 2}>{`step ${k}`}</Tc>);
        }
        out.push(<L key="sp" plain c={ink.model} sw={2.6} p={[[l + s, y0 - 22], [l + s, y0 - 4]]} />);
        out.push(<Tc key="spt" x={l + s} y={y0 - 28} c={ink.model} lo={2} hi={E - 2}>A spikes</Tc>);
        out.push(<L key="dl" c={ink.second} sw={1.5} p={[[l + s + 4, y0 - 12], [l + 2 * s - 4, y0 - 12]]} />);
        out.push(<Tc key="dlt" x={l + 2 * s} y={y0 - 28} c={ink.second} lo={2} hi={E - 2}>B feels it</Tc>);
        out.push(<T key="note" x={E / 2} y={y0 + 42} c={ink.muted}>the step is also a delay of one dt</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- between two ticks */

/* The drawn case: the current at which the cell needs 4.4 ms from reset to the mark [choice], so that the
 * crossing falls inside the step from 4 to 5 ms at dt = 1 ms. */
const currentForTime = T => { const q = Math.exp(T / CELL.tau), x = 10 * q / (q - 1); return CELL.gL * x; }; // x = V_inf - E_L
export const TICK_CASE = (() => {
  const I = currentForTime(4.4), vinf = CELL.EL + I / CELL.gL, v = t => vinf + (CELL.vr - vinf) * Math.exp(-t / CELL.tau);
  const tc = CELL.tau * Math.log((vinf - CELL.vr) / (vinf - CELL.theta)), tick = Math.ceil(tc), prev = tick - 1;
  const v0 = v(prev), v1 = v(tick), chord = prev + (CELL.theta - v0) / (v1 - v0);   // where the straight line meets the mark
  return { I, vinf, v, tc, tick, prev, v0, v1, chord, s: tick - tc, tSpike: tc - prev };
})();
export function TicksFigure() {
  const { v, tc, tick, prev, v0, v1, chord } = TICK_CASE;
  return <Figure id="ticks">
    <Canvas label={`Between two ticks, at a current where the cell needs ${fixed(tc, 3)} milliseconds from reset to the mark. The voltage, computed exactly, crosses the mark between the ticks at ${prev} and ${tick} milliseconds. A program that checks only at the ticks finds the spike at the tick at ${tick} and starts the 5 millisecond hold there. The straight-line repair joins the two tick voltages and takes the point where that line meets the mark. The exact repair works back from the voltage at the tick: the crossing lay a time s before the tick; Nengo's t_spike is the same moment counted from the start of the step. The shaded gap is lost on every interval by the program that uses the tick.`} height={258} max={300}>
      {E => {
        const out = [], left = 34, right = E - 8, top = 34, bot = 140, T0 = prev - 0.9, T1 = tick + 0.5;
        const x = t => left + (right - left) * (t - T0) / (T1 - T0);
        const lo = v(T0) - 0.2, hi = v1 + 0.4, y = u => bot - (bot - top) * (u - lo) / (hi - lo);
        const p = [];
        for (let k = 0; k <= 140; k += 1) { const t = T0 + (tick - T0) * k / 140; p.push([x(t), y(v(t))]); }
        out.push(<R key="gap" x={x(tc)} y={top} w={x(tick) - x(tc)} h={bot - top} c="none" fill={ink.solver} o={0.14} sw={0} r={0} />);
        out.push(<L key="mark" plain c={ink.warn} sw={1.4} dash="4 3" p={[[left, y(CELL.theta)], [right, y(CELL.theta)]]} />);
        out.push(<L key="v" plain c={ink.model} sw={2} p={p} />);
        out.push(<L key="ch" plain c={ink.third} sw={1.6} dash="5 3" p={[[x(prev), y(v0)], [x(tick), y(v1)]]} />);
        out.push(<Mark key="d0" x={x(prev)} y={y(v0)} shape="circle" c={ink.solver} size={3} />);
        out.push(<Mark key="d1" x={x(tick)} y={y(v1)} shape="circle" c={ink.solver} size={3} />);
        out.push(<Mark key="dc" x={x(chord)} y={y(CELL.theta)} shape="square" c={ink.third} size={3} />);
        for (let k = Math.ceil(T0); k <= T1; k += 1) {
          out.push(<L key={`k${k}`} plain c={ink.solver} sw={1.4} p={[[x(k), bot], [x(k), bot + 6]]} />);
          out.push(<T key={`kt${k}`} x={x(k)} y={bot + 18} c={ink.solver}>{`${k}`}</T>);
        }
        out.push(<L key="t1" plain c={ink.model} sw={2.2} p={[[x(tc), top], [x(tc), y(CELL.theta)]]} />);
        out.push(<L key="t2" plain c={ink.code} sw={2.2} dash="5 3" p={[[x(tick), y(v1) + 5], [x(tick), bot]]} />);
        out.push(<T key="l1" x={x(tc) - 4} y={top - 6} a="end" c={ink.model}>true crossing</T>);
        out.push(<T key="l2" x={x(tick)} y={top - 6} c={ink.code}>tick</T>);
        out.push(<T key="mk" x={left + 2} y={y(CELL.theta) - 6} a="start" c={ink.warn}>mark</T>);
        // brackets under the axis: t_spike from the step's start to the crossing, s from the crossing to the tick
        const yb = bot + 32;
        out.push(<L key="bt" plain c={ink.model} sw={1.4} p={[[x(prev), yb - 4], [x(prev), yb], [x(tc), yb], [x(tc), yb - 4]]} />);
        out.push(<L key="bs" plain c={ink.code} sw={1.4} p={[[x(tc), yb + 4], [x(tc), yb], [x(tick), yb], [x(tick), yb + 4]]} />);
        out.push(<T key="lt" x={(x(prev) + x(tc)) / 2} y={yb + 15} c={ink.model}>t_spike</T>);
        out.push(<T key="ls" x={(x(tc) + x(tick)) / 2} y={yb - 6} c={ink.code}>s</T>);
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 64} c={ink.muted}>ms after reset</T>);
        out.push(<T key="xl1" x={(left + right) / 2} y={bot + 78} c={ink.solver}>dots: the tick voltages</T>);
        out.push(<T key="xl2" x={(left + right) / 2} y={bot + 92} c={ink.third}>dashed: straight line</T>);
        out.push(<T key="xl3" x={(left + right) / 2} y={bot + 106} c={ink.muted}>shaded: lost on the tick</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the staircase */

/* The current drawn: the fastest of the 150 whose time to the mark has a fractional part between 0.55 and 0.95 ms,
 * so that steps of 1 and 0.5 ms land on the same stair. */
const freeTime = I => { const v = CELL.EL + I / CELL.gL; return CELL.tau * Math.log((v - CELL.vr) / (v - CELL.theta)); };
export const STAIR_I = e1.I.reduce((best, I, i) => { const fr = freeTime(I) % 1; return fr > 0.55 && fr < 0.95 && (best < 0 || freeTime(I) < freeTime(e1.I[best])) ? i : best; }, -1);
export function stairData() {
  const I = e1.I[STAIR_I], vinf = CELL.EL + I / CELL.gL, Tf = CELL.tau * Math.log((vinf - CELL.vr) / (vinf - CELL.theta));
  return { I, Tf, at: d => Math.ceil(Tf / d - 1e-9) * d };
}
export function StairFigure() {
  const { Tf, at } = stairData();
  const pts = [];
  for (let k = 0; k <= 800; k += 1) { const dt = 0.2 + 0.001 * k; pts.push([dt, at(dt)]); }
  return <Figure id="stairs">
    <Canvas label={`The staircase. For one current of the experiment the voltage needs ${fixed(Tf, 3)} milliseconds from reset to the mark. A tick-stamped program rounds this up to a whole number of steps, so the logged time against the step size is a staircase above the true value. At steps of 1 and 0.5 milliseconds it logs ${fixed(at(1), 1)} and ${fixed(at(0.5), 1)} milliseconds: halving the step changes nothing, though both are ${fixed(at(1) - Tf, 3)} milliseconds too long.`} height={200} max={300}>
      {E => {
        const out = [], left = 40, right = E - 10, top = 24, bot = 136, lo = Tf - 0.45, hi = Tf + 1.1;
        const x = d => left + (right - left) * (d - 0.2) / 0.8, y = v => bot - (bot - top) * (v - lo) / (hi - lo);
        const yt = [Math.ceil(lo * 2) / 2, Math.ceil(lo * 2) / 2 + 0.5, Math.ceil(lo * 2) / 2 + 1].filter(v => v <= hi);
        frame(out, { left, right, top, bot, x, y, xt: [[0.2, '0.2'], [0.5, '0.5'], [1, '1']], yt: yt.map(v => [v, fixed(v, 1)]), xl: 'step dt (ms)', yl: 'logged time to the mark (ms)' });
        out.push(<L key="true" plain c={ink.model} sw={1.8} p={[[left + 2, y(Tf)], [right, y(Tf)]]} />);
        out.push(<L key="st" plain c={ink.code} sw={1.6} p={pts.map(([a, b]) => [x(a), y(b)])} />);
        [[1, 'circle'], [0.5, 'square']].forEach(([d, s]) => out.push(<Mark key={s} x={x(d)} y={y(at(d))} shape={s} c={ink.second} size={4.4} />));
        out.push(<T key="tl" x={left + 6} y={y(Tf) + 15} a="start" c={ink.model}>true time</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'on the tick', c: ink.code, line: true }, { name: 'true time', c: ink.model, line: true }, { name: 'dt = 1 ms', c: ink.second, shape: 'circle' }, { name: 'dt = 0.5 ms', c: ink.second, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- error against rate */

const ARMS_P1 = [
  { arm: 'exact-tick', name: 'exact update, on the tick', c: ink.code, shape: 'circle' },
  { arm: 'euler-tick', name: 'Euler, on the tick', c: ink.second, shape: 'triangle' },
  { arm: 'euler-interp', name: 'Euler, straight line between ticks', c: ink.third, shape: 'square' },
  { arm: 'exact-inside', name: 'exact update, inside the step', c: ink.model, shape: 'diamond' },
];

function ErrorPanel({ dt, label }) {
  const lim = dt >= 1 ? 10 : 1.2;
  return <Canvas label={label} height={180} max={300}>
    {E => {
      const out = [], left = 40, right = E - 8, top = 24, bot = 128;
      const x = r => left + (right - left) * r / 125, y = v => bot - (bot - top) * (v + lim) / (lim + lim / 3);
      frame(out, { left, right, top, bot, x, y, xt: [[0, '0'], [50, '50'], [100, '100']], yt: [[-lim, `−${lim}`], [0, '0'], [lim / 3, `+${fixed(lim / 3, 1)}`]], xl: 'rate by the formula (Hz)', yl: `rate error (%), dt ${dt} ms` });
      const band = [];
      for (let r = 5; r <= 125; r += 2) band.push([x(r), y(-100 * dt * r / 1000 / (1 + dt * r / 1000))]);
      out.push(<L key="band" plain close c="none" sw={0} fill={ink.solver} o={0.16} p={[[x(5), y(0)], ...band, [x(125), y(0)]]} />);
      out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(0)], [right, y(0)]]} />);
      ARMS_P1.forEach(({ arm, c, shape }) => e1.err[`${arm}|${Number.isInteger(dt) ? dt.toFixed(1) : dt}`].forEach((v, i) => {
        if (i % 3 === 0) out.push(<Mark key={`${arm}${i}`} x={x(e1.r_true[i])} y={y(Math.max(-lim, Math.min(lim / 3, 100 * v)))} shape={shape} c={c} size={2.4} />);
      }));
      return out;
    }}
  </Canvas>;
}

export function ErrorFigure() {
  return <Figure id="errors">
    <ErrorPanel dt={0.1} label="Rate error against the formula's rate, every third of the 150 currents, for four programs at a step of 0.1 millisecond. The exact update with the spike on the tick lies at or below zero inside the shaded band of the tick rule, by up to about one percent; Euler on the tick scatters on both sides; Euler with a straight line between ticks lies a little above zero; the exact update with the crossing solved inside the step lies on zero." />
    <ErrorPanel dt={1} label="The same at a step of 1 millisecond. The exact update on the tick reaches about minus nine percent at the highest rates, still inside the shaded band; Euler on the tick scatters on both sides of zero; Euler with a straight line lies near plus two percent; the program that solves the crossing inside the step stays on zero." />
    <Key items={[...ARMS_P1.map(({ name, c, shape }) => ({ name, c, shape })), { name: 'the tick rule’s band', c: ink.solver, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- how a simulator holds a network */

export function NetworkFigure() {
  return <Figure id="network">
    <Canvas label="How a simulator holds a network. Left: one array per state variable (V, the two inputs ge and gi, and r, the refractory clock), one entry per cell, for 4,000 cells; the first 3,200 are excitatory, the last 800 inhibitory (shaded). Middle: the synapses as lists of target cells, one list per source cell, about 80 targets each. Right: one step's delivery: an excitatory cell passes the mark, its target list is looked up, and 1.62 millivolts is added to the excitatory input of each target; for an inhibitory cell it is minus 9 millivolts on the inhibitory input." height={250} max={300}>
      {E => {
        const out = [], w = (E - 24) / 3;
        ['V', 'ge', 'gi', 'r'].forEach((n, k) => {
          const x0 = 6 + k * (w / 4);
          out.push(<T key={`n${k}`} x={x0 + w / 10} y={14} c={ink.code}>{n}</T>);
          out.push(<R key={`a${k}`} x={x0} y={22} w={w / 5} h={138} c={ink.code} fill="none" sw={1.2} r={1} />);
          out.push(<R key={`e${k}`} x={x0} y={132} w={w / 5} h={28} c="none" fill={ink.third} o={0.35} sw={0} r={0} />);
        });
        out.push(<T key="ex" x={6} y={176} a="start" c={ink.neutral}>0–3199 exc.</T>);
        out.push(<T key="ix" x={6} y={190} a="start" c={ink.third}>3200– inh.</T>);
        const sx = 12 + w;
        out.push(<T key="sl" x={sx + w / 2} y={14} c={ink.second}>targets</T>);
        for (let k = 0; k < 7; k += 1) {
          out.push(<R key={`s${k}`} x={sx + 16} y={22 + k * 20} w={w - 18} h={15} c={ink.second} fill="none" sw={1.1} r={1} />);
          out.push(<T key={`st${k}`} x={sx + 12} y={33 + k * 20} a="end" c={ink.axis}>{k === 6 ? '…' : String(k)}</T>);
        }
        out.push(<T key="sn" x={sx + w / 2} y={176} c={ink.neutral}>about 80</T>);
        out.push(<T key="sp" x={sx + w / 2} y={190} c={ink.neutral}>per source</T>);
        const dx = 18 + 2 * w;
        out.push(<T key="dl" x={dx + w / 2} y={14} c={ink.model}>one step</T>);
        out.push(<Box key="d1" x={dx} y={22} w={w} h={30} c={ink.model} lines={['cell 2', 'spikes']} />);
        out.push(<L key="d1a" c={ink.model} sw={1.4} p={[[dx + w / 2, 52], [dx + w / 2, 70]]} />);
        out.push(<Box key="d2" x={dx} y={70} w={w} h={30} c={ink.second} lines={['look up', 'list 2']} />);
        out.push(<L key="d2a" c={ink.second} sw={1.4} p={[[dx + w / 2, 100], [dx + w / 2, 118]]} />);
        out.push(<Box key="d3" x={dx} y={118} w={w} h={30} c={ink.code} lines={['ge += 1.62', 'each target']} />);
        out.push(<T key="dn" x={dx + w / 2} y={176} c={ink.neutral}>inhibitory:</T>);
        out.push(<T key="dn2" x={dx + w / 2} y={190} c={ink.neutral}>gi += −9</T>);
        out.push(<L key="lk" c={ink.second} sw={1.2} dash="3 3" p={[[sx + w - 2, 69], [dx - 2, 84]]} />);
        out.push(<T key="foot" x={E / 2} y={220} c={ink.muted}>4,000 cells; weights in mV</T>);
        out.push(<T key="foot2" x={E / 2} y={234} c={ink.muted}>of input (the CUBA example)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- what a seed fixes */

export function SeedFigure() {
  return <Figure id="seed">
    <Canvas label="What a seed fixes. One seed feeds the random draws of a run: which pairs are wired, the starting voltages, and any noise. Not fixed by the seed: the step size, the library version, the code target, and the order in which numbers are added; change any of these and the spike list changes even with the same seed." height={200} max={300}>
      {E => {
        const out = [], cx = E / 2, kw = (E - 24) / 3;
        out.push(<Box key="s" x={cx - 40} y={8} w={80} h={24} c={ink.code} lines={['seed']} bold />);
        ['wiring', 'start V', 'noise'].forEach((k, i) => {
          const x0 = 6 + i * (kw + 6);
          out.push(<L key={`a${i}`} c={ink.code} sw={1.3} p={[[cx, 32], [x0 + kw / 2, 54]]} />);
          out.push(<Box key={`k${i}`} x={x0} y={54} w={kw} h={24} c={ink.code} lines={[k]} />);
        });
        out.push(<T key="fx" x={E / 2} y={100} c={ink.code}>fixed by the seed: these draws</T>);
        out.push(<T key="nf" x={E / 2} y={124} c={ink.warn}>not fixed by it:</T>);
        ['the step dt', 'library version', 'code target', 'order of sums'].forEach((t, i) => out.push(<T key={`n${i}`} x={i % 2 ? E * 0.74 : E * 0.26} y={142 + 16 * Math.floor(i / 2)} c={ink.neutral}>{t}</T>));
        out.push(<T key="foot" x={E / 2} y={190} c={ink.muted}>change one: the spike list changes</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- network rate against the step */

export const PROG3 = ['exact|0.025', 'exact|0.05', 'exact|0.1', 'exact|0.2', 'exact|0.5', 'exact|1.0', 'euler|0.1', 'euler|1.0'];
export function NetRateFigure() {
  const all = PROG3.flatMap(p => e2.rate[p]), lo = Math.floor(Math.min(...all) * 10) / 10 - 0.1, hi = Math.ceil(Math.max(...all) * 10) / 10 + 0.1;
  const yt = [Math.ceil(lo * 5) / 5, Math.round((lo + hi) * 2.5) / 5, Math.floor(hi * 5) / 5];
  return <Figure id="netrate">
    <Canvas label={`Mean rate per cell from 0.1 to 1 second in the 4,000-cell network, ${e2.seeds.length} seeds as dots, at six steps with the exact update and two with Euler. The band is the mean plus and minus one standard deviation over seeds at 0.025 milliseconds: ${fixed(e2.ref_mean, 3)} plus or minus ${fixed(e2.ref_sd, 3)} hertz. The exact-update columns sit at the same height; the Euler column at 1 millisecond sits higher.`} height={196} max={300}>
      {E => {
        const out = [], left = 40, right = E - 8, top = 24, bot = 130, n = PROG3.length;
        const x = k => left + (right - left) * (k + 0.5) / n, y = v => bot - (bot - top) * (v - lo) / (hi - lo);
        frame(out, { left, right, top, bot, x: v => v, y, xt: [], yt: yt.map(v => [v, fixed(v, 1)]), xl: 'step (ms); E: Euler', yl: 'mean rate per cell (Hz)' });
        out.push(<R key="band" x={left} y={y(e2.ref_mean + e2.ref_sd)} w={right - left} h={y(e2.ref_mean - e2.ref_sd) - y(e2.ref_mean + e2.ref_sd)} c="none" fill={ink.solver} o={0.14} sw={0} r={0} />);
        out.push(<L key="m" plain c={ink.model} sw={1.2} dash="4 3" p={[[left, y(e2.ref_mean)], [right, y(e2.ref_mean)]]} />);
        PROG3.forEach((p, k) => {
          const [m, d] = p.split('|');
          e2.rate[p].forEach((v, j) => out.push(<Mark key={`${p}${j}`} x={x(k) + ((j % 5) - 2) * 1.6} y={y(v)} shape={m === 'euler' ? 'triangle' : 'circle'} c={m === 'euler' ? ink.second : ink.code} size={2.1} />));
          const s = d === '1.0' ? '1' : d.replace(/^0/, '');
          out.push(<T key={`l${k}`} x={x(k)} y={bot + 15} c={ink.axis}>{m === 'euler' ? `E${s}` : s}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'exact update, one seed', c: ink.code, shape: 'circle' }, { name: 'Euler, one seed', c: ink.second, shape: 'triangle' }, { name: 'mean ± 1 SD over seeds at 0.025 ms', c: ink.solver, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- two pipelines */

export function PipelinesFigure() {
  const brian = [['equations', 'with units'], ['unit check'], ['method: exact,', 'euler or heun'], ['generated', 'code'], ['fixed-step loop', '0.1 ms default'], ['spike', 'monitor']];
  const nengo = [['represent x,', 'compute f(x)'], ['random tuning', 'of each cell'], ['rate formula', 'at sample x'], ['least-squares', 'weights'], ['spiking loop', '1 ms default'], ['decoded', 'output']];
  return <Figure id="pipelines">
    <Canvas label="Two pipelines. Brian2, left: you write equations with units; the tool checks units, chooses an integration method among exact, Euler and Heun, generates code and runs a fixed-step loop, 0.1 millisecond by default; you read a spike monitor. Nengo, right: you say what a group of cells should represent and compute; the tool draws each cell's tuning at random, evaluates a rate formula at sample points, solves read-out weights by least squares and runs a spiking loop at 1 millisecond by default; you read the decoded output." height={316} max={300}>
      {E => {
        const out = [], cw = (E - 18) / 2, bh = 32, gap = 14;
        out.push(<T key="hb" x={6 + cw / 2} y={12} c={ink.code} b>Brian2</T>);
        out.push(<T key="hn" x={12 + cw * 1.5} y={12} c={ink.model} b>Nengo</T>);
        [[brian, 6, ink.code], [nengo, 12 + cw, ink.model]].forEach(([list, x0, you], col) => list.forEach((lines, i) => {
          const y0 = 22 + i * (bh + gap), mine = i === 0 || i === list.length - 1;
          out.push(<Box key={`${col}${i}`} x={x0} y={y0} w={cw} h={bh} c={mine ? you : ink.solver} lines={lines} />);
          if (i < list.length - 1) out.push(<L key={`${col}a${i}`} c={ink.line} sw={1.2} p={[[x0 + cw / 2, y0 + bh], [x0 + cw / 2, y0 + bh + gap]]} />);
        }));
        out.push(<T key="f1" x={E / 2} y={304} c={ink.muted}>grey: the tool decides</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one ensemble */

/* Twelve cells with values picked for the drawing [choice], built by the gain-and-bias rule
 * quoted in the text: each curve is 0 left of its intercept and reaches its maximum rate at
 * its preferred end. */
const CELLS12 = [[-0.8, 220, 1], [-0.4, 300, 1], [0.0, 380, 1], [0.3, 250, 1], [0.55, 340, 1], [0.75, 280, 1],
  [-0.75, 260, -1], [-0.45, 360, -1], [-0.1, 230, -1], [0.2, 320, -1], [0.5, 390, -1], [0.7, 240, -1]];
function nengoRate(x, [ic, mr, enc]) {
  const tauRc = 0.02, tauRef = 0.002, xx = 1 / (1 - Math.exp((tauRef - 1 / mr) / tauRc));
  const gain = (1 - xx) / (ic - 1), bias = 1 - gain * ic, J = gain * enc * x + bias;
  return J > 1 ? 1 / (tauRef + tauRc * Math.log1p(1 / (J - 1))) : 0;
}
export function EnsembleFigure() {
  const cur = e3.curves['100']['rate read-out'];
  return <Figure id="ensemble">
    <Canvas label="One ensemble. Top: tuning curves of twelve illustrative cells, firing rate against the represented value x from minus 1 to 1; six prefer positive x, six negative; each is silent on the far side of its intercept and reaches between 200 and 400 hertz at its preferred end. Bottom: the weighted sum of all cells' rates, with weights solved by least squares, against the target x squared, for an ensemble of 100 cells." height={304} max={300}>
      {E => {
        const out = [], left = 40, right = E - 8, t1 = 24, b1 = 128, t2 = 180, b2 = 262;
        const x = v => left + (right - left) * (v + 1) / 2;
        const y1 = r => b1 - (b1 - t1) * r / 400, y2 = v => b2 - (b2 - t2) * (v + 0.1) / 1.2;
        frame(out, { left, right, top: t1, bot: b1, x, y: y1, xt: [[-1, '−1'], [0, '0'], [1, '1']], yt: [[0, '0'], [200, '200'], [400, '400']], xl: '', yl: 'rate (Hz) against x' });
        CELLS12.forEach((cell, k) => {
          const p = []; for (let i = 0; i <= 200; i += 1) { const v = -1 + i / 100; p.push([x(v), y1(nengoRate(v, cell))]); }
          out.push(<L key={`c${k}`} plain c={cell[2] > 0 ? ink.model : ink.second} sw={1.3} p={p} />);
        });
        out.push(<L key="ax2" plain c={ink.axis} sw={1.2} p={[[left, t2], [left, b2], [right, b2]]} />);
        [[0, '0'], [1, '1']].forEach(([v, s]) => out.push(<T key={`y2${v}`} x={left - 6} y={y2(v) + 4} a="end" c={ink.axis}>{s}</T>));
        [[-1, '−1'], [0, '0'], [1, '1']].forEach(([v, s]) => out.push(<T key={`x2${v}`} x={x(v)} y={b2 + 15} c={ink.axis}>{s}</T>));
        const tp = []; for (let i = 0; i <= 100; i += 1) { const v = -1 + i / 50; tp.push([x(v), y2(v * v)]); }
        out.push(<L key="dec" plain c={ink.third} sw={2.4} p={e3.x.map((v, i) => [x(v), y2(cur[i])])} />);
        out.push(<L key="tgt" plain c={ink.code} sw={1.4} dash="5 3" p={tp} />);
        out.push(<T key="l2" x={left} y={t2 - 10} a="start" c={ink.muted}>weighted sum, 100 cells</T>);
        out.push(<T key="l3" x={(left + right) / 2} y={b2 + 30} c={ink.muted}>represented value x</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'cells preferring +x', c: ink.model, line: true }, { name: 'cells preferring −x', c: ink.second, line: true }, { name: 'target x²', c: ink.code, line: true, dash: '5 3' }, { name: 'weighted sum', c: ink.third, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the tuning check */

/* One cell of the drawing above ([0.0 intercept, 380 Hz, +x]); its measured rate in a program with spikes on
 * the tick at dt = 1 ms, counted over 2 s at each x after 0.2 s, the arithmetic of nef.py's 'tick' branch. */
function tickRate(J, dt = 0.001, T = 2.2, skip = 0.2) {
  let v = 0, ref = 0, n = 0;
  const nref = Math.round(0.002 / dt), steps = Math.round(T / dt), a = Math.exp(-dt / 0.02);
  for (let k = 0; k < steps; k += 1) {
    if (ref > 0) { v = 0; ref -= 1; } else { v = J + (v - J) * a; }
    if (v > 1) { v = 0; ref = nref; if (k * dt >= skip) n += 1; }
  }
  return n / (T - skip);
}
const cellJ = (x, [ic, mr, enc]) => { const tauRc = 0.02, tauRef = 0.002, xx = 1 / (1 - Math.exp((tauRef - 1 / mr) / tauRc)); const gain = (1 - xx) / (ic - 1); return gain * enc * x + (1 - gain * ic); };
export function TuningCheckFigure() {
  const cell = [0.0, 380, 1];
  const xs = Array.from({ length: 51 }, (_, i) => i / 50);
  const formula = xs.map(x => nengoRate(x, cell)), measured = xs.map(x => tickRate(cellJ(x, cell)));
  return <Figure id="tuning-check">
    <Canvas label="The tuning check, for one cell that is silent below x = 0 and reaches 380 hertz at x = 1. The amber line is its rate by Nengo's formula, which the read-out weights are solved on. The light line is the rate the same cell actually produces in a program with spikes on the tick at a 1 millisecond step, counted over two seconds at each x. The two agree at low rates and part as the rate rises: the measured curve falls below the formula. Below, the two paths to read-out weights: from the formula, as Nengo does, and from the measured rates, the repair." height={268} max={300}>
      {E => {
        const out = [], left = 40, right = E - 8, top = 24, bot = 128;
        const x = v => left + (right - left) * v, y = r => bot - (bot - top) * r / 400;
        frame(out, { left, right, top, bot, x, y, xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [200, '200'], [400, '400']], xl: 'represented value x', yl: 'rate (Hz)' });
        out.push(<L key="f" plain c={ink.model} sw={2} p={xs.map((v, i) => [x(v), y(formula[i])])} />);
        out.push(<L key="m" plain c={ink.code} sw={1.6} dash="5 3" p={xs.map((v, i) => [x(v), y(measured[i])])} />);
        const bw = (E - 24) / 2, yb = 180;
        out.push(<Box key="b1" x={6} y={yb} w={bw} h={32} c={ink.model} lines={['weights from', 'the formula']} />);
        out.push(<Box key="b2" x={18 + bw} y={yb} w={bw} h={32} c={ink.third} lines={['weights from', 'measured rates']} />);
        out.push(<T key="t1" x={6 + bw / 2} y={yb + 50} c={ink.model}>Nengo’s path</T>);
        out.push(<T key="t2" x={18 + 1.5 * bw} y={yb + 50} c={ink.third}>the repair</T>);
        // each arrow starts on the curve it stands for, left and right of the axis title
        out.push(<L key="a1" c={ink.model} sw={1.2} p={[[x(0.12), y(formula[6])], [6 + bw * 0.35, yb]]} />);
        out.push(<L key="a2" c={ink.third} sw={1.2} p={[[x(0.9), y(measured[45])], [18 + bw * 1.8, yb]]} />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rate by the formula', c: ink.model, line: true }, { name: 'measured, spikes on the tick, 1 ms', c: ink.code, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- error against cells */

export const ARMS5 = [
  { arm: 'rate read-out', name: 'no spikes: rate read-out (a limit)', c: ink.solver, shape: 'circle', hollow: true },
  { arm: 'inside 1 ms', name: 'inside the step, 1 ms (Nengo-style)', c: ink.model, shape: 'diamond' },
  { arm: 'tick 1 ms', name: 'on the tick, 1 ms', c: ink.code, shape: 'circle' },
  { arm: 'tick 0.1 ms', name: 'on the tick, 0.1 ms', c: ink.second, shape: 'triangle' },
  { arm: 'tick 1 ms, repaired weights', name: 'on the tick, 1 ms, repaired weights', c: ink.third, shape: 'square' },
];
const med = a => { const s = [...a].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const e3Median = (n, arm) => med(e3.rmse[String(n)][arm]);

export function EnsembleErrorFigure() {
  return <Figure id="ensemble-error">
    <Canvas label="Error of x squared, root mean square over 41 test points, against the number of cells, median over ten seeds, both axes logarithmic. The rate read-out and the Nengo-style step at 1 millisecond lie on top of each other and fall with more cells; spikes on the tick at 1 millisecond stay between 0.055 and 0.060 from 100 cells on, and are at 0.079 at 30 cells; on the tick at 0.1 millisecond lies a little above the rate read-out; on the tick at 1 millisecond with repaired weights falls with the others and lies below them from 100 cells on." height={204} max={300}>
      {E => {
        const out = [], left = 44, right = E - 10, top = 24, bot = 134;
        const lx = n => left + (right - left) * (Math.log10(n) - Math.log10(25)) / (Math.log10(1200) - Math.log10(25));
        const ly = v => bot - (bot - top) * (Math.log10(v) - Math.log10(0.004)) / (Math.log10(0.1) - Math.log10(0.004));
        frame(out, { left, right, top, bot, x: lx, y: ly, xt: e3.sizes.map(n => [n, String(n)]), yt: [[0.005, '.005'], [0.01, '.01'], [0.05, '.05'], [0.1, '.1']], xl: 'cells (log scale)', yl: 'RMSE of x² (log scale)' });
        ARMS5.forEach(({ arm, c, shape, hollow }, k) => {
          const pts = e3.sizes.map(n => [lx(n) + (k - 2) * 1.6, ly(e3Median(n, arm))]);
          out.push(<L key={`l${k}`} plain c={c} sw={1.2} p={pts} />);
          pts.forEach(([px, py], j) => out.push(<Mark key={`m${k}${j}`} x={px} y={py} shape={shape} c={c} size={3} hollow={hollow} />));
        });
        return out;
      }}
    </Canvas>
    <Key items={ARMS5.map(({ name, c, shape, hollow }) => ({ name, c, shape, hollow }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- the workflow loop */

export function WorkflowFigure() {
  const steps = [['1 model and', 'prediction'], ['2 code, units', 'checked'], ['3 exact case,', 'same program'], ['4 step from the', 'reported number'], ['5 seeds and', 'spread'], ['6 report with', 'versions']];
  const colour = [ink.model, ink.code, ink.solver, ink.solver, ink.code, ink.code];
  return <Figure id="workflow">
    <Canvas label="The workflow as a loop of checks: 1 write the model and its prediction; 2 write the code with units checked; 3 run the exact case through the same program; 4 choose the step from the number you report and check it over many inputs; 5 run several seeds and report the spread; 6 report with versions. A failed check sends you back to the layer it points at." height={236} max={300}>
      {E => {
        const out = [], bw = Math.min(124, (E - 30) / 2), bh = 32, xs = [8, E - 8 - bw];
        steps.forEach(([a, b], i) => {
          const col = i < 3 ? 0 : 1, row = i < 3 ? i : 5 - i;
          out.push(<Box key={i} x={xs[col]} y={10 + row * 56} w={bw} h={bh} c={colour[i]} lines={[a, b]} />);
        });
        out.push(<L key="d1" c={ink.line} sw={1.3} p={[[xs[0] + bw / 2, 42], [xs[0] + bw / 2, 66]]} />);
        out.push(<L key="d2" c={ink.line} sw={1.3} p={[[xs[0] + bw / 2, 98], [xs[0] + bw / 2, 122]]} />);
        out.push(<L key="d3" c={ink.line} sw={1.3} p={[[xs[0] + bw, 138], [xs[1], 138]]} />);
        out.push(<L key="d4" c={ink.line} sw={1.3} p={[[xs[1] + bw / 2, 122], [xs[1] + bw / 2, 98]]} />);
        out.push(<L key="d5" c={ink.line} sw={1.3} p={[[xs[1] + bw / 2, 66], [xs[1] + bw / 2, 42]]} />);
        out.push(<L key="back" c={ink.warn} sw={1.3} dash="4 3" p={[[xs[1], 26], [xs[0] + bw, 26]]} />);
        out.push(<T key="bt" x={E / 2} y={194} c={ink.warn}>failed check: back to its layer</T>);
        out.push(<T key="bt2" x={E / 2} y={210} c={ink.muted}>amber model, grey solver, light code</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
