import { Canvas, C, Figure, ink, Key, L, Mark, R, sub, T, Tc, fixed } from './SnnShared.jsx';
import { cell, pspPeak, THETA, threeInputs, weightFor } from '../../../data/snn-model.js';
import { snn } from '../../../data/snn-results.js';

/* Drawings of the lesson Spiking Neural Networks (SNNs). Plotted values are read from
 * snn-results.js (the saved runs) or computed by snn-model.js; nothing measured is typed in.
 * Colours: amber = class A (channels 0-3) and spikes, blue = class B (channels 4-7), lavender = the
 * coincidence table, warn = the threshold and errors flowing back, grey = structure. */

function Box({ x, y, w, h, c, lines, o = 0.08 }) {
  return <g>
    <R x={x} y={y} w={w} h={h} c={c} fill={c} o={o} sw={1.5} r={3} />
    {lines.map((t, i) => <T key={i} x={x + w / 2} y={y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 13.5} c={i === 0 ? c : ink.neutral}>{t}</T>)}
  </g>;
}

/** A spike as a short upright stroke. */
const tick = (key, x, y, c, h = 9, sw = 2) => <L key={key} plain c={c} sw={sw} p={[[x, y - h / 2], [x, y + h / 2]]} />;
const chanColour = ch => (ch < 4 ? ink.A : ch < 8 ? ink.B : ink.line);

/* ---------------------------------------------------------------- the vault */

export function VaultFigure() {
  return <Figure id="vault">
    <Canvas label="The vault. Sixteen keyholes in a row; holes 1 to 4 are wired to bolt A, holes 5 to 8 to bolt B, the others to neither. Each bolt is pushed by a spring-loaded rod and must slide past a mark to throw. Below, one day's log: every key-holder turned twice; three of holes 1 to 4 turned within a second, and bolt A threw." height={226} max={300}>
      {E => {
        const out = [], l = 12, r = E - 12, step = (r - l) / 16;
        for (let k = 0; k < 16; k += 1) {
          const x = l + step * (k + 0.5), c = chanColour(k);
          out.push(<C key={`h${k}`} x={x} y={26} r={Math.min(5, step / 2.6)} c={c} fill={ink.fill} sw={1.6} />);
          if (k < 8) out.push(<L key={`w${k}`} plain c={c} sw={1.2} p={[[x, 32], [x, 48], [k < 4 ? l + step * 2 : l + step * 6, 70]]} />);
        }
        out.push(<T key="kh" x={E / 2} y={12} c={ink.muted}>16 keyholes, each turned twice a day</T>);
        [['A', ink.A, 2], ['B', ink.B, 6]].forEach(([n, c, m]) => {
          const x = l + step * m;
          out.push(<R key={`b${n}`} x={x - 22} y={72} w={44} h={16} c={c} fill={c} o={0.12} r={2} />);
          out.push(<T key={`bt${n}`} x={x} y={84} c={c}>{`bolt ${n}`}</T>);
          out.push(<L key={`mk${n}`} plain c={ink.warn} sw={1.8} dash="3 2" p={[[x + 30, 68], [x + 30, 94]]} />);
        });
        out.push(<T key="mt" x={l + step * 6 + 34} y={108} a="middle" c={ink.warn}>mark</T>);
        const y0 = 150, t0 = l + 6, t1 = r - 6, X = t => t0 + (t1 - t0) * t / 24;
        out.push(<L key="tl" plain c={ink.axis} sw={1.2} p={[[t0, y0 + 30], [t1, y0 + 30]]} />);
        out.push(<T key="tt" x={E / 2} y={y0 + 46} c={ink.muted}>one day: holes 1–4 amber, 5–8 blue</T>);
        const turns = [[0, 3.2], [0, 15.1], [1, 15.4], [2, 9], [2, 15.6], [1, 20.5], [3, 6], [3, 18], [4, 2], [4, 12], [5, 7.5], [5, 22], [6, 4.5], [6, 13.5], [7, 10], [7, 19]];
        turns.forEach(([k, t], i) => out.push(tick(`t${i}`, X(t), y0 + (k < 4 ? 6 : 20), chanColour(k), 10)));
        out.push(<R key="win" x={X(14.8)} y={y0 - 4} w={X(16) - X(14.8)} h={18} c={ink.A} sw={1.2} dash="3 2" />);
        out.push(<Tc key="wt" x={X(15.4)} y={y0 - 10} c={ink.A} lo={2} hi={E - 2}>three within a second: A throws</Tc>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- delay lines and a coincidence detector (model idea) */

export function DelayFigure() {
  return <Figure id="delay">
    <Canvas label="The model idea of the owl's circuit, reduced to a row: two input lines enter a row of five coincidence cells from opposite ends. Each cell is reached by both lines after different path lengths, so each cell fires when the two inputs arrive with one particular lag: the lag that the extra length on one side cancels." height={170} max={300}>
      {E => {
        const out = [], l = 20, r = E - 20, y = 82, n = 5;
        out.push(<L key="a" c={ink.A} sw={2} p={[[l - 8, 40], [r, 40], [r, 54]]} plain />);
        out.push(<L key="b" c={ink.B} sw={2} p={[[r + 8, 124], [l, 124], [l, 110]]} plain />);
        out.push(<T key="la" x={l - 4} y={32} a="start" c={ink.A}>input 1 enters here</T>);
        out.push(<T key="lb" x={r + 4} y={146} a="end" c={ink.B}>input 2 enters here</T>);
        for (let k = 0; k < n; k += 1) {
          const x = l + 16 + (r - l - 32) * k / (n - 1);
          out.push(<L key={`da${k}`} c={ink.A} sw={1.3} p={[[x, 40], [x, y - 12]]} />);
          out.push(<L key={`db${k}`} c={ink.B} sw={1.3} p={[[x, 124], [x, y + 12]]} />);
          out.push(<C key={`c${k}`} x={x} y={y} r={10} c={ink.warn} fill={ink.fill} />);
          out.push(<T key={`ct${k}`} x={x} y={y + 4} c={ink.warn}>{`${k + 1}`}</T>);
        }
        out.push(<T key="ex" x={E / 2} y={164} c={ink.muted}>cell k: both arrive together</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- two cells and a synapse */

export function SynapseFigure() {
  return <Figure id="synapse">
    <Canvas label="Two cells. Cell 1's spike travels along its axon, after a delay, to a synapse on cell 2. The synapse adds its weight w j to cell 2's synaptic current I syn, which decays with time constant tau syn and flows into cell 2's membrane: a capacitor and a leak, as in the integrate-and-fire circuit. Cell 2 compares its voltage V with the threshold theta and resets after a spike." height={200} max={300}>
      {E => {
        const out = [], y = 70, x1 = 34, x2 = E - 90;
        out.push(<C key="c1" x={x1} y={y} r={20} c={ink.A} />);
        out.push(<T key="c1t" x={x1} y={y + 4} c={ink.A}>cell 1</T>);
        out.push(<L key="ax" c={ink.A} sw={2} p={[[x1 + 20, y], [x2 - 60, y]]} />);
        out.push(<T key="axt" x={x1 + 24} y={y - 26} a="start" c={ink.muted}>spike, delayed</T>);
        out.push(<R key="syn" x={x2 - 58} y={y - 14} w={36} h={28} c={ink.solver} fill={ink.solver} o={0.12} />);
        out.push(<T key="synt" x={x2 - 40} y={y + 4} c={ink.text}>{sub('w', 'j')}</T>);
        out.push(<L key="cur" c={ink.model} sw={2} p={[[x2 - 22, y], [x2, y]]} />);
        out.push(<C key="c2" x={x2 + 28} y={y} r={28} c={ink.solver} />);
        out.push(<T key="c2t" x={x2 + 28} y={y - 6} c={ink.text}>cell 2</T>);
        out.push(<T key="c2v" x={x2 + 28} y={y + 10} c={ink.neutral}>V vs θ</T>);
        out.push(<T key="it" x={x2 - 40} y={y + 32} c={ink.model}>{sub('I', 'syn')}</T>);
        // the time course below
        const t0 = 30, t1 = E - 16, base = 170, X = t => t0 + (t1 - t0) * t / 40;
        out.push(<L key="axis" plain c={ink.axis} sw={1.2} p={[[t0, base], [t1, base]]} />);
        out.push(tick('in', X(4), base - 6, ink.A, 12, 2.4));
        const pts = [];
        for (let t = 4; t <= 40; t += 0.5) pts.push([X(t), base - 40 * Math.exp(-(t - 4) / 5)]);
        out.push(<L key="decay" plain c={ink.model} sw={1.8} p={[[X(4), base], ...pts]} />);
        out.push(<T key="dt" x={X(12)} y={base - 30} a="start" c={ink.model}>{sub('jump w', 'j', sub(', decay τ', 'syn'))}</T>);
        out.push(<T key="tl" x={t1} y={base + 14} a="end" c={ink.axis}>time</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one input through the cell */

export function PspFigure() {
  const P = snn.demos.psp;
  return <Figure id="psp">
    <Canvas label={`One input spike at 0 ms, weight 1 millivolt per millisecond, tau syn 5 and tau m 10 milliseconds. The voltage rises to a peak of ${fixed(P.peak, 2)} millivolts at ${fixed(P.peak_time, 1)} milliseconds and decays.`} height={180} max={300}>
      {E => {
        const out = [], left = 40, right = E - 10, top = 18, bot = 130;
        const x = t => left + (right - left) * t / 60, y = v => bot - (bot - top) * v / 3;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
        [0, 20, 40, 60].forEach(t => out.push(<T key={`x${t}`} x={x(t)} y={bot + 15} c={ink.axis}>{t}</T>));
        [0, 1, 2, 3].forEach(v => out.push(<T key={`y${v}`} x={left - 6} y={y(v) + 4} a="end" c={ink.axis}>{v}</T>));
        out.push(<L key="v" plain c={ink.model} sw={2} p={P.t.map((t, i) => [x(t), y(P.v[i])])} />);
        out.push(<L key="pk" plain c={ink.muted} sw={1} dash="3 3" p={[[x(P.peak_time), bot], [x(P.peak_time), y(P.peak)]]} />);
        out.push(<T key="pkt" x={x(P.peak_time) + 6} y={y(P.peak) - 6} a="start" c={ink.model}>{`peak ${fixed(P.peak, 2)} mV at t* = ${fixed(P.peak_time, 1)} ms`}</T>);
        out.push(tick('s', x(0.4), bot - 6, ink.A, 12, 2.4));
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 32} c={ink.muted}>time after the input spike (ms)</T>);
        out.push(<T key="yl" x={left} y={top - 6} a="start" c={ink.muted}>V (mV from rest)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the network */

export function NetworkFigure() {
  return <Figure id="network">
    <Canvas label="The network: 16 input channels on the left (channels 0 to 3 amber, 4 to 7 blue, 8 to 15 grey) connect through the weights W in to 32 hidden integrate-and-fire cells, which connect through W out to two readout cells, A and B. The readout cells never spike; the decision is the readout with the larger voltage at any moment of the trial. A dashed recurrent arrow on the hidden layer marks connections that are possible but not in this network." height={250} max={300}>
      {E => {
        const out = [], xi = 26, xh = E / 2, xo = E - 40, top = 22, bot = 192;
        const yi = k => top + (bot - top) * k / 15, yh = k => top + 6 + (bot - top - 12) * k / 11, yo = k => (top + bot) / 2 + (k ? 26 : -26);
        for (let i = 0; i < 16; i += 1) for (let h = 0; h < 12; h += 3) out.push(<L key={`e${i}-${h}`} plain c={chanColour(i)} sw={0.5} p={[[xi + 4, yi(i)], [xh - 7, yh(h)]]} />);
        for (let h = 0; h < 12; h += 1) for (let o = 0; o < 2; o += 1) out.push(<L key={`f${h}-${o}`} plain c={ink.line} sw={0.5} p={[[xh + 7, yh(h)], [xo - 12, yo(o)]]} />);
        for (let i = 0; i < 16; i += 1) out.push(<C key={`i${i}`} x={xi} y={yi(i)} r={3.6} c={chanColour(i)} fill={chanColour(i)} />);
        for (let h = 0; h < 12; h += 1) out.push(<C key={`h${h}`} x={xh} y={yh(h)} r={6} c={ink.solver} />);
        [['A', ink.A], ['B', ink.B]].forEach(([n, c], o) => { out.push(<C key={`o${o}`} x={xo} y={yo(o)} r={11} c={c} />); out.push(<T key={`ot${o}`} x={xo} y={yo(o) + 4} c={c}>{n}</T>); });
        out.push(<T key="ti" x={xi - 8} y={bot + 18} a="start" c={ink.muted}>16 inputs</T>);
        out.push(<T key="th" x={xh} y={bot + 32} c={ink.muted}>32 hidden (12 drawn)</T>);
        out.push(<T key="to" x={xo + 14} y={yo(0) - 20} a="end" c={ink.muted}>readout</T>);
        out.push(<T key="wi" x={(xi + xh) / 2} y={top - 6} c={ink.text}>{sub('W', 'in')}</T>);
        out.push(<T key="wo" x={(xh + xo) / 2} y={top + 20} c={ink.text}>{sub('W', 'out')}</T>);
        out.push(<L key="rec" c={ink.line} dash="3 3" sw={1.2} p={[[xh + 10, yh(0) - 4], [xh + 26, top - 10], [xh - 26, top - 10], [xh - 9, yh(0) - 5]]} />);
        out.push(<T key="rect" x={xh} y={bot + 46} c={ink.muted}>dashed loop: not in this network</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the state as arrays, step by step */

export function StateFigure() {
  return <Figure id="state">
    <Canvas label="The network's state in one step, drawn as arrays: one row each for the synaptic currents, the voltages and the spikes of the hidden cells (one column per cell, the first six or eight drawn as width allows; here only the third cell is above threshold), and a row for the two readout voltages. Four numbered jobs move it to the next step: 1, spikes where V is above threshold; 2, readout currents and voltages move; 3, input spikes add W in to the synaptic currents; 4, voltages move and cells that spiked are reset." height={214} max={300}>
      {E => {
        const cols = E < 270 ? 6 : 8, out = [], l = 64, cw = Math.min(26, (E - l - 10) / cols), rows = [['I_syn', 24], ['V', 56], ['S', 88]];
        const V = [3, 12, 21, 8, 0, 17, 5, 19], S = V.map(v => (v > 20 ? 1 : 0)), I = [1.2, 0.4, 2.1, 0.8, 0, 1.6, 0.3, 1.9];
        rows.forEach(([n, y], r) => {
          out.push(<T key={`n${n}`} x={l - 8} y={y + 14} a="end" c={ink.text}>{n === 'I_syn' ? sub('I', 'syn') : n === 'S' ? sub('S', 'i') : sub(n, 'i')}</T>);
          for (let k = 0; k < cols; k += 1) {
            const val = r === 0 ? I[k] : r === 1 ? V[k] : S[k];
            const hot = r === 2 && val === 1;
            out.push(<R key={`c${r}-${k}`} x={l + k * cw} y={y} w={cw - 2} h={20} c={hot ? ink.A : ink.line} fill={hot ? ink.A : ink.fill} o={hot ? 0.4 : 1} sw={1} r={1} />);
            out.push(<T key={`v${r}-${k}`} x={l + k * cw + cw / 2 - 1} y={y + 14} c={hot ? ink.text : ink.neutral}>{String(val)}</T>);
          }
        });
        out.push(<T key="vo" x={l - 8} y={134} a="end" c={ink.text}>{sub('V', 'out')}</T>);
        [['A', ink.A], ['B', ink.B]].forEach(([n, c], k) => {
          out.push(<R key={`o${k}`} x={l + k * 2 * cw} y={120} w={2 * cw - 2} h={20} c={c} fill={c} o={0.1} sw={1.2} r={1} />);
          out.push(<T key={`ot${k}`} x={l + k * 2 * cw + cw - 1} y={134} c={c}>{n}</T>);
        });
        ['1 spike if V > θ (20 mV)', '2 readout moves', sub('3 inputs add W', 'in'), '4 V moves; reset if spiked'].forEach((t, k) => out.push(<T key={`j${k}`} x={l} y={162 + 14 * k} a="start" c={ink.neutral}>{t}</T>));
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- four codes */

export function CodesFigure() {
  return <Figure id="codes">
    <Canvas label="One input, a brightness that is high, written as events four ways. Rate: many spikes on one channel. Latency: one spike, early. Synchrony: three channels fire together once. Change: one event when the brightness goes up and one when it comes down." height={222} max={300}>
      {E => {
        const out = [], l = 92, r = E - 10, X = t => l + (r - l) * t / 100;
        const rows = [['rate', [[0, [8, 18, 27, 36, 47, 55, 64, 73, 84, 93]]]], ['latency', [[0, [12]]]],
          ['synchrony', [[0, [20, 61]], [1, [33, 61]], [2, [61, 80]]]], ['change', [[0, [25]], [1, [75]]]]];
        let y = 26, changeY = 0;
        rows.forEach(([name, lines]) => {
          if (name === 'change') changeY = y;
          out.push(<T key={`n${name}`} x={l - 8} y={y + 4 + 6 * (lines.length - 1)} a="end" c={ink.text}>{name}</T>);
          lines.forEach(([j, ts]) => {
            out.push(<L key={`b${name}${j}`} plain c={ink.axis} sw={0.8} p={[[l, y + 12 * j], [r, y + 12 * j]]} />);
            ts.forEach((t, i) => out.push(tick(`${name}${j}${i}`, X(t), y + 12 * j, name === 'synchrony' && t === 61 ? ink.A : ink.solver, 9)));
          });
          y += 14 + 12 * lines.length;
        });
        out.push(<T key="ch1" x={X(25)} y={changeY - 8} c={ink.muted}>up</T>);
        out.push(<T key="ch2" x={X(75)} y={changeY + 32} c={ink.muted}>down</T>);
        out.push(<T key="xl" x={(l + r) / 2} y={y + 14} c={ink.muted}>time (ms), 0 to 100</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the task: two trials */

function trialRows(trial) {
  const rows = [];
  trial.forEach((ts, ch) => ts.forEach(t => rows.push([ch, t])));
  return rows;
}

export function TaskFigure() {
  const lab = snn.finals.spike.lab;
  const a = lab.label.indexOf(0), b = lab.label.indexOf(1);
  return <Figure id="task">
    <Canvas label={`Two test trials, class A on the left and class B on the right. Rows are the 16 channels, time runs left to right over 100 milliseconds. Every channel has exactly two spikes in both trials, so the count bars beside each raster are equal. The outlined spikes are the volley: three of channels 0 to 3 together in A, at ${fixed(lab.tstar[a], 1)} ms; three of channels 4 to 7 in B, at ${fixed(lab.tstar[b], 1)} ms.`} height={E => (E < 280 ? 364 : 192)} max={300}>
      {E => {
        const out = [], stacked = E < 280, w = stacked ? E - 40 : (E - 64) / 2, h = 150;
        [[a, 'class A'], [b, 'class B']].forEach(([i, name], p) => {
          const ox = stacked ? 24 : 24 + p * (w + 20), oy = stacked ? 16 + p * 177 : 16;
          const X = t => ox + (w - 22) * t / 100, Y = ch => oy + 8 + (h - 22) * ch / 15;
          out.push(<T key={`t${p}`} x={ox} y={oy - 2} a="start" c={p ? ink.B : ink.A}>{name}</T>);
          out.push(<T key={`c0${p}`} x={ox - 3} y={Y(0) + 4} a="end" c={ink.A}>0</T>);
          out.push(<T key={`c15${p}`} x={ox - 3} y={Y(15) + 4} a="end" c={ink.axis}>15</T>);
          for (let ch = 0; ch < 16; ch += 1) out.push(<L key={`l${p}${ch}`} plain c={ink.axis} sw={0.5} p={[[ox, Y(ch)], [ox + w - 22, Y(ch)]]} />);
          trialRows(lab.times[i]).forEach(([ch, t], k) => {
            const inV = Math.abs(t - lab.tstar[i]) < 4 && (p ? ch >= 4 && ch < 8 : ch < 4);
            out.push(tick(`s${p}${k}`, X(t), Y(ch), inV ? (p ? ink.B : ink.A) : ink.neutral, 6, inV ? 2.6 : 1.6));
          });
          const tv = lab.tstar[i];
          out.push(<R key={`v${p}`} x={X(tv) - 6} y={Y(p ? 4 : 0) - 6} w={12} h={Y(p ? 7 : 3) - Y(p ? 4 : 0) + 12} c={p ? ink.B : ink.A} dash="3 2" sw={1.2} />);
          for (let ch = 0; ch < 16; ch += 1) out.push(<R key={`c${p}${ch}`} x={ox + w - 16} y={Y(ch) - 2.5} w={12} h={5} c="none" fill={ink.solver} o={0.6} sw={0} r={0} />);
          out.push(<T key={`cn${p}`} x={ox + w - 2} y={oy + h + 6} a="end" c={ink.muted}>2 each</T>);
          out.push(<T key={`x${p}`} x={ox} y={oy + h + 6} a="start" c={ink.muted}>0–100 ms</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- why bins see nothing */

export function BinsFigure() {
  const B = snn.demos.bins;
  const smooth = arr => arr.map((_, i) => { const lo = Math.max(0, i - 2), hi = Math.min(arr.length, i + 3); let s = 0; for (let k = lo; k < hi; k += 1) s += arr[k]; return s / (hi - lo); });
  return <Figure id="bins">
    <Canvas label="Spikes per channel per 1 millisecond step on channels 0 to 3, class A's group, averaged over 20,000 trials of each class, smoothed over 5 steps. In the reflected world both classes lie on the same flat line near 0.02. In the first, clipped world the class A line rises in the middle and falls at the edges while the class B line stays flat, a difference a linear read-out of bins could see." height={196} max={300}>
      {E => {
        const out = [], left = 46, right = E - 10, top = 20, bot = 70, gap = 70;
        const x = t => left + (right - left) * t / 100;
        [['reflect', 'the world used'], ['clip', 'the first, clipped world']].forEach(([k, name], p) => {
          const o = p * gap, y = v => bot + o - (bot - top) * (v - 0.011) / 0.014;
          out.push(<L key={`a${p}`} plain c={ink.axis} sw={1.1} p={[[left, top + o], [left, bot + o], [right, bot + o]]} />);
          out.push(<T key={`t${p}`} x={left + 4} y={top + o - 6} a="start" c={ink.muted}>{name}</T>);
          out.push(<T key={`y1${p}`} x={left - 4} y={y(0.02) + 4 + 0} a="end" c={ink.axis}>.02</T>);
          out.push(<L key={`g${p}`} plain c={ink.axis} sw={0.6} dash="2 3" p={[[left, y(0.02)], [right, y(0.02)]]} />);
          out.push(<L key={`A${p}`} plain c={ink.A} sw={1.8} p={smooth(B[k].A).map((v, i) => [x(i + 0.5), y(v)])} />);
          out.push(<L key={`B${p}`} plain c={ink.B} sw={1.8} dash="5 3" p={smooth(B[k].B).map((v, i) => [x(i + 0.5), y(v)])} />);
        });
        out.push(<T key="xl" x={(left + right) / 2} y={bot + gap + 18} c={ink.muted}>time in the trial (ms)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'channels 0–3 in class A trials', c: ink.A, line: true }, { name: 'channels 0–3 in class B trials', c: ink.B, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the coincidence table */

export function TableFigure() {
  return <Figure id="table">
    <Canvas label="How the coincidence table is made. Two channels' spikes on two time lines; spike pairs closer than delta t c, here 3 milliseconds, are joined and counted: here one pair, 1.5 milliseconds apart. The count goes into one cell of a triangle with one cell for every pair of the 16 channels, 120 cells in all; logistic regression then weighs the 120 counts." height={E => 140 + 16 * Math.min(7, (E - 40) / 16) + 44} max={300}>
      {E => {
        const out = [], l = 50, r = E - 12, X = t => l + (r - l) * t / 100;
        const a = [22, 70], b = [23.5, 48];
        out.push(<T key="la" x={l - 6} y={34} a="end" c={ink.A}>ch 1</T>);
        out.push(<T key="lb" x={l - 6} y={74} a="end" c={ink.A}>ch 2</T>);
        out.push(<L key="ta" plain c={ink.axis} sw={0.8} p={[[l, 30], [r, 30]]} />);
        out.push(<L key="tb" plain c={ink.axis} sw={0.8} p={[[l, 70], [r, 70]]} />);
        a.forEach((t, i) => out.push(tick(`a${i}`, X(t), 30, ink.A, 12, 2.2)));
        b.forEach((t, i) => out.push(tick(`b${i}`, X(t), 70, ink.A, 12, 2.2)));
        out.push(<L key="arc" plain c={ink.table} sw={2} p={[[X(22), 37], [X(23.5), 63]]} />);
        out.push(<T key="arct" x={l} y={96} a="start" c={ink.table}>1.5 ms apart: counted</T>);
        out.push(<T key="far" x={l} y={112} a="start" c={ink.muted}>others: more than 3 ms</T>);
        const cs = Math.min(7, (E - 40) / 16), gx = (E - 16 * cs) / 2, gy = 128;
        for (let i = 0; i < 16; i += 1) for (let j = i + 1; j < 16; j += 1) {
          const hot = i === 1 && j === 2;
          out.push(<R key={`g${i}-${j}`} x={gx + j * cs} y={gy + i * cs} w={cs - 0.8} h={cs - 0.8} c="none" fill={hot ? ink.table : ink.axis} o={hot ? 1 : 0.5} sw={0} r={0} />);
        }
        out.push(<T key="gt" x={gx + 6 * cs} y={gy + 16 * cs + 14} a="end" c={ink.table}>120 pairs</T>);
        out.push(<T key="lg" x={E / 2} y={gy + 16 * cs + 34} c={ink.muted}>→ logistic regression</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the unrolled graph, forward and backward */

function Unrolled({ backward }) {
  return <Canvas label={backward
    ? 'The same unrolled graph with the backward pass. Errors flow from the loss back to the readout voltages, to the spikes, through a surrogate psi at each spike node into the voltages, and back through time to the synaptic currents and the input weights. The reset edges are cut: detached. With the true derivative of the step, every path through a spike node carries zero.'
    : 'The network unrolled over three steps. In each step the synaptic current I syn feeds the voltage V, the voltage decides the spike S, the spike feeds the readout voltage V out. Arrows to the right carry each state to the next step. A dashed edge from S to the next V is the reset. The loss reads the largest V out over the trial.'} height={210} max={300}>
    {E => {
      const out = [], cols = 3, l = 44, r = E - 20, dx = (r - l) / cols, rowsY = { I: 40, V: 86, S: 132, O: 178 };
      Object.entries(rowsY).forEach(([n, y]) => out.push(<T key={`n${n}`} x={10} y={y + 4} a="start" c={ink.text}>{n === 'I' ? sub('I', 'syn') : n === 'O' ? sub('V', 'out') : sub(n, 'i')}</T>));
      for (let k = 0; k < cols; k += 1) {
        const x = l + dx * (k + 0.5);
        out.push(<T key={`t${k}`} x={x} y={18} c={ink.muted}>{`step ${k}`}</T>);
        Object.entries(rowsY).forEach(([n, y]) => out.push(<C key={`c${n}${k}`} x={x} y={y} r={9} c={n === 'S' ? ink.A : ink.solver} />));
        const fwd = backward ? ink.axis : ink.line;
        out.push(<L key={`iv${k}`} c={fwd} sw={1.2} p={[[x, 49], [x, 77]]} />);
        out.push(<L key={`vs${k}`} c={fwd} sw={1.2} p={[[x, 95], [x, 123]]} />);
        out.push(<L key={`so${k}`} c={fwd} sw={1.2} p={[[x, 141], [x, 169]]} />);
        if (k < cols - 1) {
          ['I', 'V', 'O'].forEach(n => out.push(<L key={`h${n}${k}`} c={fwd} sw={1.2} p={[[x + 10, rowsY[n]], [x + dx - 10, rowsY[n]]]} />));
          out.push(<L key={`rs${k}`} c={backward ? ink.axis : ink.warn} sw={1.1} dash="3 3" p={[[x + 8, rowsY.S - 6], [x + dx - 8, rowsY.V + 6]]} />);
          if (backward) { const cx = x + dx / 2, cy = (rowsY.S + rowsY.V) / 2; out.push(<L key={`cut${k}a`} plain c={ink.text} sw={1.6} p={[[cx - 4, cy - 4], [cx + 4, cy + 4]]} />); out.push(<L key={`cut${k}b`} plain c={ink.text} sw={1.6} p={[[cx - 4, cy + 4], [cx + 4, cy - 4]]} />); }
        }
        if (backward) {
          out.push(<L key={`bs${k}`} c={ink.warn} sw={1.8} p={[[x + 14, 169], [x + 14, 141]]} />);
          out.push(<L key={`bv${k}`} c={ink.warn} sw={1.8} p={[[x + 14, 123], [x + 14, 95]]} />);
          out.push(<T key={`psi${k}`} x={x + 10} y={113} a="end" c={ink.warn}>ψ</T>);
          if (k > 0) out.push(<L key={`bt${k}`} c={ink.warn} sw={1.4} p={[[x - 10, rowsY.V + 6], [x - dx + 12, rowsY.V + 6]]} />);
        }
      }
      return out;
    }}
  </Canvas>;
}
export const UnrolledFigure = () => <Figure id="unrolled"><Unrolled backward={false} /></Figure>;
export const BackwardFigure = () => <Figure id="backward"><Unrolled backward /></Figure>;

/* ---------------------------------------------------------------- the step and its surrogates */

export function SurrogateFigure() {
  return <Figure id="surrogate">
    <Canvas label="Left: the spike as a function of V minus theta, a step from 0 to 1 at zero. Its derivative is zero everywhere except at zero, where it is not defined. Right: surrogate derivatives used in the backward pass: SuperSpike's fast sigmoid for steepness k psi 0.2, 1 and 5 per millivolt, each 1 at zero and falling away on both sides." height={176} max={300}>
      {E => {
        const out = [], mid = E / 2, top = 22, bot = 128;
        const panel = (l, r, title) => { out.push(<L key={`a${title}`} plain c={ink.axis} sw={1.1} p={[[l, top], [l, bot], [r, bot]]} />); out.push(<T key={`t${title}`} x={l} y={top - 8} a="start" c={ink.muted}>{title}</T>); };
        const l1 = 20, r1 = mid - 12, l2 = mid + 12, r2 = E - 10;
        panel(l1, r1, 'spike S');
        const x1 = u => l1 + (r1 - l1) * (u + 10) / 20, y1 = v => bot - (bot - top - 10) * v;
        out.push(<L key="step" plain c={ink.A} sw={2.2} p={[[x1(-10), y1(0)], [x1(0), y1(0)], [x1(0), y1(1)], [x1(10), y1(1)]]} />);
        out.push(<T key="sx" x={x1(0)} y={bot + 15} c={ink.axis}>V = θ</T>);
        panel(l2, r2, 'derivatives');
        const x2 = u => l2 + (r2 - l2) * (u + 10) / 20, y2 = v => bot - (bot - top - 10) * v;
        out.push(<L key="zero" plain c={ink.solver} sw={2} p={[[x2(-10), y2(0)], [x2(10), y2(0)]]} />);
        out.push(<L key="spikeup" c={ink.solver} sw={1.6} p={[[x2(0), y2(0)], [x2(0), top - 2]]} />);
        [[0.2, ink.B, '6 3'], [1, ink.A, undefined], [5, ink.warn, '2 2']].forEach(([k, c, dash]) => {
          const p = [];
          for (let u = -10; u <= 10.001; u += 0.2) p.push([x2(u), y2(1 / (k * Math.abs(u) + 1) ** 2)]);
          out.push(<L key={`s${k}`} plain c={c} sw={1.8} dash={dash} p={p} />);
        });
        out.push(<T key="sx2" x={x2(0)} y={bot + 15} c={ink.axis}>V − θ, ±10 mV</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the step and its true derivative (zero; none at θ)', c: ink.solver, line: true }, { name: <span>ψ, k<sub>ψ</sub> = 0.2 per mV</span>, c: ink.B, line: true, dash: '6 3' }, { name: <span>ψ, k<sub>ψ</sub> = 1 per mV</span>, c: ink.A, line: true }, { name: <span>ψ, k<sub>ψ</sub> = 5 per mV</span>, c: ink.warn, line: true, dash: '2 2' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- what reaches a synapse */

export function SignalsFigure() {
  return <Figure id="signals">
    <Canvas label="What reaches one synapse under each kind of learning. Left, a local rule: only the time of the presynaptic spike and the time of the postsynaptic spike. Right, surrogate backpropagation through time: in addition, an error computed at the readout from the label, carried back through the readout weights and through time to this synapse." height={200} max={300}>
      {E => {
        const out = [], mid = E / 2;
        [[mid / 2, 'local rule'], [mid + mid / 2, 'surrogate BPTT']].forEach(([x, name], p) => {
          out.push(<T key={`t${p}`} x={x} y={16} c={ink.text}>{name}</T>);
          out.push(<C key={`pre${p}`} x={x - 30} y={60} r={10} c={ink.A} />);
          out.push(<C key={`post${p}`} x={x + 30} y={110} r={10} c={ink.solver} />);
          out.push(<L key={`ax${p}`} c={ink.A} sw={1.6} p={[[x - 22, 66], [x + 21, 104]]} />);
          out.push(<R key={`s${p}`} x={x - 6} y={80} w={12} h={10} c={ink.solver} fill={ink.solver} o={0.3} />);
          out.push(<T key={`pt${p}`} x={x - 30} y={44} c={ink.A}>pre spike</T>);
          out.push(<T key={`qt${p}`} x={x + 24} y={134} c={ink.solver}>post spike</T>);
          if (p) {
            out.push(<Box key="lab" x={x - 46} y={156} w={92} h={30} c={ink.warn} lines={['error from', 'the label']} />);
            out.push(<L key="err" c={ink.warn} sw={1.8} p={[[x - 46, 170], [x - 62, 170], [x - 62, 85], [x - 8, 85]]} />);
          } else out.push(<T key="nol" x={x} y={170} c={ink.muted}>no label</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the cell and its twin */

export function TwinFigure() {
  return <Figure id="twin">
    <Canvas label="Left: a spiking cell, whose output S is a step of V minus theta, with a reset of V after every spike. Right: its non-spiking twin with the same synaptic current and the same leaky voltage, whose output is a smooth sigmoid of V minus theta, of width s tw, and which has no reset." height={172} max={300}>
      {E => {
        const out = [], mid = E / 2;
        [[mid / 2, 'spiking cell'], [mid + mid / 2, 'non-spiking twin']].forEach(([x, name], p) => {
          out.push(<T key={`t${p}`} x={x} y={14} c={ink.text}>{name}</T>);
          out.push(<Box key={`i${p}`} x={x - 40} y={26} w={80} h={22} c={ink.solver} lines={[sub('I', 'syn', sub(', τ', 'syn'))]} />);
          out.push(<L key={`a${p}`} c={ink.line} p={[[x, 48], [x, 60]]} />);
          out.push(<Box key={`v${p}`} x={x - 40} y={60} w={80} h={22} c={ink.solver} lines={[sub('V, τ', 'm')]} />);
          out.push(<L key={`b${p}`} c={ink.line} p={[[x, 82], [x, 94]]} />);
          const l = x - 40, r = x + 40, top = 98, bot = 134, X = u => l + (r - l) * (u + 6) / 12;
          out.push(<R key={`f${p}`} x={l} y={top - 4} w={80} h={bot - top + 8} c={p ? ink.B : ink.A} r={3} />);
          const pts = [];
          for (let u = -6; u <= 6.001; u += 0.25) pts.push([X(u), bot - (bot - top) * (p ? 1 / (1 + Math.exp(-u / 1)) : u > 0 ? 1 : 0)]);
          out.push(<L key={`g${p}`} plain c={p ? ink.B : ink.A} sw={2} p={pts} />);
          out.push(<T key={`o${p}`} x={x} y={154} c={p ? ink.B : ink.A}>{p ? sub('smooth, width s', 'tw') : 'step S'}</T>);
          out.push(<T key={`r${p}`} x={x} y={168} c={ink.muted}>{p ? 'no reset' : 'reset V to 0'}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the experiment layout */

export function ExperimentFigure() {
  const arms = [['count reader', ink.line], ['linear bins', ink.line], ['MLP on bins', ink.line], ['coincidence table', ink.table], ['fixed hidden layer', ink.A], ['SNN (surrogate)', ink.A], ['non-spiking twin', ink.B], ['hand-wired limit', ink.muted]];
  return <Figure id="experiment">
    <Canvas label="The experiment. On settings world 3091 (and 3092 for the rivals) every arm searches its own list on a validation set; the settings are then frozen. Ten final worlds, 3001 to 3010, each with 6000 training trials and 2000 test trials, are run once with the frozen settings. Eight arms: count reader, linear bins, MLP on bins, coincidence table, fixed hidden layer, SNN, non-spiking twin, and the hand-wired limit, which is told the groups and is not ranked." height={84 + 8 * 28 + 22} max={300}>
      {E => {
        const out = [], w = (E - 30) / 2;
        out.push(<Box key="s" x={10} y={10} w={w} h={44} c={ink.solver} lines={['settings', 'worlds: search']} />);
        out.push(<L key="a" c={ink.line} p={[[10 + w, 32], [20 + w, 32]]} />);
        out.push(<Box key="f" x={20 + w} y={10} w={w} h={44} c={ink.solver} lines={['10 final', 'worlds: frozen']} />);
        arms.forEach(([n, c], i) => {
          const y = 70 + i * 28;
          out.push(<R key={`r${i}`} x={10} y={y} w={E - 20} h={22} c={c} fill={c} o={0.06} r={3} />);
          out.push(<T key={`t${i}`} x={E / 2} y={y + 15} c={c === ink.line ? ink.neutral : c}>{n}</T>);
        });
        out.push(<T key="n" x={E / 2} y={84 + 8 * 28 + 14} c={ink.muted}>only the limit is told the groups</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- results by world */

const ARMS = [['count reader', ink.line, 'circle', true], ['linear bins', ink.line, 'square', true], ['MLP on bins', ink.solver, 'triangle', false],
  ['fixed hidden layer', ink.A, 'square', true, 'fixed hidden'], ['SNN (surrogate)', ink.A, 'circle', false], ['non-spiking twin', ink.B, 'diamond', false], ['coincidence table', ink.table, 'triangle', false]];

const RS = 32;   // row spacing: ten marks per row are spread over its height, one level per world
export function ResultsFigure() {
  const F = snn.finals.acc;
  return <Figure id="results">
    <Canvas label="Test accuracy of each arm on each of the ten final worlds, one mark per world, each world at its own height within the row, accuracy from 0.4 to 1. The count reader and the linear bins sit at 0.5; the MLP on bins and the fixed hidden layer lie between; the SNN, the twin and the coincidence table lie near 0.9 and above. The dashed line is the hand-wired limit's mean." height={E => 40 + RS * ARMS.length + 42} max={300}>
      {E => {
        const out = [], left = Math.min(150, E * 0.5), right = E - 10, top = 24, X = v => left + (right - left) * (v - 0.4) / 0.6;
        [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(v => { out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.5} dash="2 4" p={[[X(v), top - 6], [X(v), top + RS * ARMS.length]]} />); if ([0.4, 0.6, 0.8, 1].includes(v)) out.push(<T key={`gt${v}`} x={X(v)} y={top + RS * ARMS.length + 14} c={ink.axis}>{String(v)}</T>); });
        const lim = F['hand-wired limit'].reduce((a, b) => a + b, 0) / F['hand-wired limit'].length;
        out.push(<L key="lim" plain c={ink.muted} sw={1.4} dash="5 3" p={[[X(lim), top + 1], [X(lim), top + RS * ARMS.length]]} />);
        out.push(<T key="limt" x={X(lim) - 6} y={top - 9} a="end" c={ink.muted}>limit</T>);
        ARMS.forEach(([n, c, shape, hollow, short], i) => {
          const y = top + RS / 2 - 2 + RS * i;
          out.push(<T key={`n${i}`} x={left - 8} y={y + 4} a="end" c={c === ink.line ? ink.neutral : c}>{short ?? n}</T>);
          F[n].forEach((v, j) => out.push(<Mark key={`m${i}-${j}`} x={X(v)} y={y + (j - 4.5) * 2} shape={shape} c={c} size={2.8} hollow={hollow} />));
        });
        out.push(<T key="xl" x={E / 2} y={top + RS * ARMS.length + 30} c={ink.muted}>worlds 3001–3010, top to bottom</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- what the hidden cells listen to */

export function WeightsFigure() {
  const W = snn.finals.spike.W_in_3001;   // 16 x 32
  const share = snn.finals.spike.group_share[0];
  const order = share.map((s, h) => [s, h]).sort((a, b) => b[0] - a[0]).map(([, h]) => h);
  const max = Math.max(...W.flat().map(Math.abs));
  return <Figure id="weights">
    <Canvas label="The trained input weights of the SNN on world 3001: rows are the 16 input channels, columns the 32 hidden cells, sorted by the share of their weight on channels 0 to 7. Amber cells are positive weights, blue cells negative, brighter for larger size. The strongest weights sit in rows 0 to 7." height={E => 60 + 16 * Math.min(10, (E - 60) / 34)} max={300}>
      {E => {
        const out = [], l = 50, cs = Math.min(10, (E - l - 10) / 32), top = 14;
        for (let i = 0; i < 16; i += 1) {
          if (i % 4 === 0) out.push(<T key={`r${i}`} x={l - 6} y={top + i * cs + cs} a="end" c={chanColour(i)}>{`ch ${i}`}</T>);
          order.forEach((h, j) => {
            const v = W[i][h] / max;
            out.push(<R key={`c${i}-${j}`} x={l + j * cs} y={top + i * cs} w={cs - 0.6} h={cs - 0.6} c="none" fill={v >= 0 ? ink.A : ink.B} o={Math.min(1, Math.abs(v) * 1.2)} sw={0} r={0} />);
          });
        }
        out.push(<T key="x" x={l + 16 * cs} y={top + 16 * cs + 16} c={ink.muted}>32 hidden cells, sorted</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- operations per trial */

export function OpsFigure() {
  return <Figure id="ops">
    <Canvas label="Two ways to update a layer. Clocked: in every step every cell is updated and every weight of every input is read, whether or not anything happened. Event-driven: only when an input spike arrives are the weights of that one input added to their targets, one addition per target; between events nothing but the decays is computed." height={196} max={300}>
      {E => {
        const out = [], mid = E / 2;
        [[mid / 2, 'clocked'], [mid + mid / 2, 'event-driven']].forEach(([x, name], p) => {
          out.push(<T key={`t${p}`} x={x} y={14} c={ink.text}>{name}</T>);
          for (let i = 0; i < 4; i += 1) for (let h = 0; h < 4; h += 1) {
            const on = !p || i === 1;
            out.push(<L key={`e${p}${i}${h}`} plain c={on ? (p ? ink.A : ink.solver) : ink.axis} sw={on ? 1.4 : 0.5} p={[[x - 36, 40 + i * 22], [x + 36, 40 + h * 22]]} />);
          }
          for (let i = 0; i < 4; i += 1) { out.push(<C key={`i${p}${i}`} x={x - 36} y={40 + i * 22} r={4} c={p && i === 1 ? ink.A : ink.line} fill={p && i === 1 ? ink.A : ink.fill} />); out.push(<C key={`h${p}${i}`} x={x + 36} y={40 + i * 22} r={4} c={ink.line} />); }
          out.push(<T key={`n${p}`} x={x} y={146} c={ink.neutral}>{p ? 'one spike:' : 'every step:'}</T>);
          out.push(<T key={`m${p}`} x={x} y={162} c={ink.neutral}>{p ? '4 additions' : '16 multiply-adds'}</T>);
        });
        out.push(<T key="f" x={E / 2} y={188} c={ink.muted}>counts of operations, not energy</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the training loop */

export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="One training step: draw 128 trials; run the network forward over 100 steps of 1 millisecond, recording I syn, V and S; take the largest readout voltage of each class and the cross-entropy loss; run backward through the 100 steps with the surrogate, giving gradients for W in and W out; one Adam step. 3000 such steps." height={232} max={300}>
      {E => {
        const out = [], w = Math.min(220, E - 30), x = (E - w) / 2;
        const boxes = [['128 trials', '128 × 100 steps × 16'], ['forward, 100 steps', sub('store I', 'syn', ', V, S')], [sub('largest V', 'out', '; loss'), 'cross-entropy'], ['backward, 100 steps', 'ψ in place of dS/dV'], ['Adam step', sub('W', 'in', sub(', W', 'out'))]];
        boxes.forEach(([a, b], i) => {
          out.push(<Box key={`b${i}`} x={x} y={8 + i * 44} w={w} h={34} c={i === 3 ? ink.warn : ink.solver} lines={[a, b]} />);
          if (i < boxes.length - 1) out.push(<L key={`a${i}`} c={ink.line} p={[[E / 2, 42 + i * 44], [E / 2, 52 + i * 44]]} />);
        });
        out.push(<L key="back" c={ink.line} dash="3 3" p={[[x + w, 8 + 4 * 44 + 17], [x + w + 10, 8 + 4 * 44 + 17], [x + w + 10, 25], [x + w, 25]]} />);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- conversion, static */

export function ConversionFigure() {
  return <Figure id="conversion">
    <Canvas label="Conversion. Left: a ReLU unit's output is its input a when a is positive. Right: a non-leaky integrate-and-fire unit adds a in every step; when its voltage reaches 1 it spikes. With reset by subtraction the overshoot is kept and the rate approaches a; with reset to rest the overshoot is lost." height={168} max={300}>
      {E => {
        const out = [], mid = E * 0.36;
        const l = 18, r = mid - 10, top = 30, bot = 120, X = u => l + (r - l) * (u + 0.5) / 1.5, Y = v => bot - (bot - top) * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1.1} p={[[l, top], [l, bot], [r, bot]]} />);
        out.push(<L key="relu" plain c={ink.A} sw={2} p={[[X(-0.5), Y(0)], [X(0), Y(0)], [X(1), Y(1)]]} />);
        out.push(<T key="rt" x={l} y={top - 10} a="start" c={ink.text}>ReLU(a)</T>);
        out.push(<T key="rx" x={(l + r) / 2} y={bot + 16} c={ink.axis}>a</T>);
        const l2 = mid + 10, r2 = E - 10, X2 = k => l2 + (r2 - l2) * k / 12, Y2 = v => bot - (bot - top - 12) * v / 1.5;
        out.push(<L key="ax2" plain c={ink.axis} sw={1.1} p={[[l2, top], [l2, bot], [r2, bot]]} />);
        out.push(<L key="th" plain c={ink.warn} sw={1.2} dash="4 3" p={[[l2, Y2(1)], [r2, Y2(1)]]} />);
        out.push(<T key="tht" x={l2 - 4} y={Y2(1) + 4} a="end" c={ink.warn}>1</T>);
        [['subtract', ink.A, undefined], ['rest', ink.B, '5 3']].forEach(([mode, c, dash]) => {
          let V = 0; const p = [[X2(0), Y2(0)]];
          for (let k = 1; k <= 12; k += 1) { V += 0.73; p.push([X2(k), Y2(V)]); if (V >= 1) { V = mode === 'subtract' ? V - 1 : 0; p.push([X2(k), Y2(V)]); } }
          out.push(<L key={`v${mode}`} plain c={c} sw={1.8} dash={dash} p={p} />);
        });
        out.push(<T key="t2" x={l2} y={top - 10} a="start" c={ink.text}>V of the unit, a = 0.73</T>);
        out.push(<T key="x2" x={(l2 + r2) / 2} y={bot + 16} c={ink.axis}>steps 0 to 12</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'reset by subtraction', c: ink.A, line: true }, { name: 'reset to rest', c: ink.B, line: true, dash: '5 3' }]} />
  </Figure>;
}

export { cell, pspPeak, THETA, threeInputs, weightFor };
