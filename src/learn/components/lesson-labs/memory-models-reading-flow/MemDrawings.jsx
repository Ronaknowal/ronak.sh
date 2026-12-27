import { Canvas, C, Figure, ink, L, R, T } from './MemShared.jsx';
import { WM, trial } from '../../../data/memory-models-model.js';

/* Drawings of the things themselves for the lesson Computational Models of Memory.
 * Colours: amber the held or target item, blue inhibition, lavender facilitation (p_rel), neutral the rest,
 * warn damage.  No measured data here except D6, which runs the page's own model with the noise switched off. */

const blunt = (key, x1, y1, x2, y2, c, sw = 1.8) => {
  const d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d], n = [-u[1] * 5, u[0] * 5];
  return [<L key={key} plain c={c} sw={sw} p={[[x1, y1], [x2, y2]]} />, <L key={key + 'b'} plain c={c} sw={2.6} p={[[x2 - n[0], y2 - n[1]], [x2 + n[0], y2 + n[1]]]} />];
};

/* ---------------------------------------------------------------- D1 the waiter's evening */

export function WaiterFigure() {
  return <Figure id="waiter">
    <Canvas label="The waiter with no notepad, three panels. Left: on the way to the kitchen the waiter holds table 7's order for seconds; this is working memory. Middle: from a cue, a ring in the dessert, the waiter recalls one whole evening, the engagement at table 3; this is recall of an event. Right: the waiter knows that the soup has stock in it, learned from every evening and from no single one; this is a fact, semantic memory." height={E => (E < 330 ? 330 : 150)}>
      {E => {
        const out = [], narrow = E < 330, w = narrow ? E - 8 : (E - 16) / 3, h = narrow ? 100 : 136;
        const panels = [
          ['hold: seconds', 'table 7: soup,', 'two lamb, water', 'working memory'],
          ['recall: one evening', 'cue: ring in dessert', '→ table 3, engaged', 'episodic memory'],
          ['know: every evening', '"the soup has', 'stock in it"', 'semantic memory'],
        ];
        panels.forEach(([head, a, b, kind], i) => {
          const x = narrow ? 4 : 4 + i * (w + 4), y = narrow ? 4 + i * (h + 8) : 6;
          out.push(<R key={`p${i}`} x={x} y={y} w={w} h={h} c={i === 0 ? ink.E : ink.line} r={5} />);
          out.push(<T key={`h${i}`} x={x + w / 2} y={y + 16} c={i === 0 ? ink.E : ink.text} b>{head}</T>);
          out.push(<T key={`a${i}`} x={x + w / 2} y={y + 40} c={ink.neutral}>{a}</T>);
          out.push(<T key={`b${i}`} x={x + w / 2} y={y + 54} c={ink.neutral}>{b}</T>);
          out.push(<T key={`k${i}`} x={x + w / 2} y={y + h - 10} c={ink.muted}>{kind}</T>);
          if (i === 0) {
            const yy = y + h - 24;
            out.push(<L key="walk" c={ink.E} sw={1.6} p={[[x + 12, yy], [x + w - 14, yy]]} />);
            out.push(<T key="wk" x={x + w / 2} y={yy - 5} c={ink.muted}>to the kitchen</T>);
          }
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D2 the task map */

export function TaskMapFigure() {
  const cols = [
    ['hold', 'seconds', 'one or a few items', 'cue: the item itself', 'lost to a distractor'],
    ['recall an event', 'hours to years', 'one exposure', 'cue: a fragment', 'blends with similar ones'],
    ['know a fact', 'years', 'many exposures', 'cue: a question', 'damaged by fast learning'],
  ];
  return <Figure id="task-map">
    <Canvas label="Three memory tasks with their timescale, exposures, cue and typical failure. Below them, schematic patches of brain regions that take part: prefrontal and parietal cortex for holding, the hippocampus for recalling an event, wider cortex for knowing a fact; the patches overlap, because a region takes part in several tasks." height={E => (E < 420 ? 336 + 186 : 296)}>
      {E => {
        const out = [], narrow = E < 420;
        if (narrow) {
          cols.forEach((c, i) => {
            const y = 4 + i * 108;
            out.push(<R key={`b${i}`} x={4} y={y} w={E - 8} h={100} c={i === 0 ? ink.E : ink.line} r={4} />);
            out.push(<T key={`c${i}`} x={12} y={y + 18} a="start" c={ink.text} b>{c[0]}</T>);
            out.push(<T key={`t${i}`} x={E - 12} y={y + 18} a="end" c={ink.muted}>{c[1]}</T>);
            c.slice(2).forEach((t, j) => out.push(<T key={`c${i}${j}`} x={12} y={y + 42 + 18 * j} a="start" c={j === 2 ? ink.warn : ink.neutral}>{t}</T>));
          });
        } else {
          const w = (E - 8) / 3;
          cols.forEach((c, i) => {
            const x = 4 + i * w + w / 2;
            out.push(<T key={`c${i}`} x={x} y={14} c={ink.text} b>{c[0]}</T>);
            c.slice(1).forEach((t, j) => out.push(<T key={`c${i}${j}`} x={x} y={34 + 15 * j} c={j === 3 ? ink.warn : ink.neutral}>{t}</T>));
          });
        }
        const y0 = narrow ? 336 : 106;
        out.push(<L key="sep" plain c={ink.axis} sw={1} p={[[4, y0], [E - 4, y0]]} />);
        out.push(<T key="mh" x={E / 2} y={y0 + 18} c={ink.muted}>regions that take part (schematic)</T>);
        const y = y0 + 30, w = (E - 8) / 3, h = 82;
        out.push(<R key="pfc" x={4} y={y} w={w * 1.3} h={h} c={ink.E} r={18} />);
        out.push(<R key="hip" x={4 + w * 0.85} y={y + 14} w={w * 1.3} h={h + 30} c={ink.model} r={18} />);
        out.push(<R key="ctx" x={4 + w * 1.7} y={y} w={w * 1.3 - 4} h={h} c={ink.neutral} r={18} />);
        out.push(<T key="pfct" x={4 + w * 0.42} y={y + 24} c={ink.E}>frontal,</T>);
        out.push(<T key="pfct2" x={4 + w * 0.42} y={y + 38} c={ink.E}>parietal</T>);
        out.push(<T key="hipt" x={4 + w * 1.5} y={y + h + 24} c={ink.model}>hippocampus</T>);
        out.push(<T key="ctxt" x={4 + w * 2.58} y={y + 24} c={ink.neutral}>wider</T>);
        out.push(<T key="ctxt2" x={4 + w * 2.58} y={y + 38} c={ink.neutral}>cortex</T>);
        out.push(<T key="note" x={E / 2} y={y + h + 64} c={ink.muted}>tasks, not boxes</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D3 the delayed-response trial */

export function DelayTrialFigure() {
  return <Figure id="delay-trial">
    <Canvas label="One trial of the oculomotor delayed-response task, after Funahashi and colleagues' description (schematic, not their data). Top: a time line with fixation for 1 second, a brief cue at one of eight places, a delay of a few seconds with nothing on the screen, then the eye moves to the remembered place. Below: tick marks of one delay cell in three trials; for its preferred direction it fires through the delay, for another direction it does not." height={226}>
      {E => {
        const out = [], x0 = 8, x1 = E - 8, sc = (x1 - x0) / 5.5, X = t => x0 + t * sc;
        out.push(<T key="h" x={E / 2} y={12} c={ink.muted}>one trial, schematic</T>);
        [['fixation', 0, 1], ['cue', 1, 1.5], ['delay', 1.5, 4.5], ['look', 4.5, 5.5]].forEach(([n, a, b], i) => {
          out.push(<R key={`b${i}`} x={X(a)} y={22} w={X(b) - X(a) - 2} h={12} c={n === 'cue' ? ink.E : ink.line} fill={n === 'cue' ? ink.E : 'none'} o={0.5} r={2} />);
        });
        out.push(<T key="t0" x={X(0)} y={50} a="start" c={ink.neutral}>fixation</T>);
        out.push(<T key="t1" x={X(1.25)} y={66} c={ink.E}>cue</T>);
        out.push(<T key="t2" x={X(3)} y={50} c={ink.neutral}>delay</T>);
        out.push(<T key="t3" x={X(5.5)} y={50} a="end" c={ink.neutral}>look</T>);
        const rows = [['preferred direction', 96, true], ['another direction', 152, false]];
        rows.forEach(([n, y, pref]) => {
          out.push(<T key={`n${n}`} x={4} y={y - 18} a="start" c={pref ? ink.E : ink.neutral}>{n}</T>);
          for (let k = 0; k < 3; k += 1) {
            let t = 0.05 + 0.13 * k;
            while (t < 5.4) {
              const inDelay = t > 1.5 && t < 4.5, inCue = t > 1 && t < 1.5;
              const gap = pref ? (inDelay ? 0.12 : inCue ? 0.06 : 0.45) : (inDelay ? 0.6 : 0.45);
              out.push(<L key={`s${n}${k}${t.toFixed(2)}`} plain c={pref ? ink.E : ink.neutral} sw={1.2} p={[[X(t), y - 10 + 10 * k], [X(t), y - 2 + 10 * k]]} />);
              t += gap * (0.8 + 0.4 * ((k * 7 + Math.round(t * 100)) % 5) / 5);
            }
          }
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, 190], [x1, 190]]} />);
        [0, 1, 2, 3, 4, 5].forEach(t => out.push(<T key={`x${t}`} x={Math.max(X(t), x0 + 4)} y={204} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="foot" x={E / 2} y={220} c={ink.muted}>time (s); tick = spike</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D4 the persistent circuit */

let circuitCache = null;
function circuitRates() {
  if (!circuitCache) {
    const rest = trial({ arm: 'persistent', item: 1, T: 0.15, probe: 99, sigma: 0, r: null, every: 1 });
    const held = trial({ arm: 'persistent', item: 1, T: 1.5, probe: 99, sigma: 0, r: null, every: 1 });
    circuitCache = { rest: rest.rates[rest.rates.length - 1], held: held.rates[held.rates.length - 1] };
  }
  return circuitCache;
}
const hz = v => (v >= 10 ? v.toFixed(0) : v >= 0.1 ? v.toFixed(1) : '≈0');

export function CircuitFigure() {
  const rr = circuitRates();
  return <Figure id="wm-circuit">
    <Canvas label={`The working-memory circuit. Four item populations, numbered 1 to 4, each with an arrow back onto itself, the self-coupling w_ii. All four send arrows into one inhibitory pool (w_Ii), and the pool sends a blunt-ended line back onto every population (w_iI). Left: at rest each population fires ${hz(rr.rest[0])} hertz. Right: after a cue to item 2, population 2 holds ${hz(rr.held[1])} hertz and the others fall to ${hz(rr.held[0])} hertz. Rates from the page's model without noise.`} height={236}>
      {E => {
        const out = [], half = (E - 8) / 2;
        [0, 1].forEach(panel => {
          const ox = 4 + panel * (half + 4), cx = ox + half / 2, rates = panel ? rr.held : rr.rest;
          out.push(<T key={`h${panel}`} x={cx} y={14} c={ink.text} b>{panel ? 'item 2 held' : 'at rest'}</T>);
          const ys = 70, xs = [0, 1, 2, 3].map(i => ox + 18 + i * (half - 36) / 3);
          out.push(<C key={`pool${panel}`} x={cx} y={170} r={20} c={ink.I} fill={ink.fill} sw={2} />);
          out.push(<T key={`pt${panel}`} x={cx} y={174} c={ink.I}>pool</T>);
          xs.forEach((x, i) => {
            const on = panel === 1 && i === 1;
            out.push(<C key={`c${panel}${i}`} x={x} y={ys} r={13} c={on ? ink.E : ink.neutral} fill={ink.fill} sw={on ? 3.4 : 1.6} />);
            out.push(<T key={`n${panel}${i}`} x={x} y={ys + 4} c={on ? ink.E : ink.neutral} b={on}>{String(i + 1)}</T>);
            out.push(<L key={`s${panel}${i}`} c={on ? ink.E : ink.line} sw={1.3} head={4} p={[[x - 8, ys - 11], [x - 6, ys - 28], [x + 7, ys - 28], [x + 6, ys - 15]]} />);
            out.push(<T key={`r${panel}${i}`} x={x} y={ys + 30} c={on ? ink.E : ink.muted}>{hz(rates[i])}</T>);
            out.push(<L key={`u${panel}${i}`} c={ink.line} sw={1} head={4} p={[[x, ys + 36], [cx + (x - cx) * 0.3, 148]]} />);
            out.push(...blunt(`d${panel}${i}`, cx + (x - cx) * 0.45 + 6, 152, x + 6, ys + 40, ink.I, 1));
          });
          if (panel === 0) {
            out.push(<T key="wii" x={xs[0] - 4} y={ys - 38} a="start" c={ink.muted}>w_ii</T>);
            out.push(<T key="wIi" x={ox + 2} y={150} a="start" c={ink.muted}>w_Ii ↓</T>);
            out.push(<T key="wiI" x={ox + 2} y={198} a="start" c={ink.I}>w_iI ⊣</T>);
          }
        });
        out.push(<T key="foot" x={E / 2} y={226} c={ink.muted}>rates in Hz, model without noise</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D5 the facilitating synapse */

export function SynapseFigure() {
  return <Figure id="synapse">
    <Canvas label="A facilitating synapse. Left: the presynaptic terminal with vesicles and leftover calcium, and a gauge of release probability p_rel. Right, on one time axis of 3 seconds: a burst of spikes at the start; p_rel (lavender) steps up with each spike and then decays back to its resting value p_0 over about tau_F, 1.5 seconds; the available resources x_av (grey) step down with each spike and recover within about tau_D, 0.2 seconds." height={236}>
      {E => {
        const out = [], tx = 50;
        out.push(<R key="term" x={8} y={40} w={84} h={96} c={ink.neutral} r={30} />);
        [[30, 70], [50, 62], [70, 72], [38, 92], [60, 96]].forEach(([x, y], i) => out.push(<C key={`v${i}`} x={x} y={y} r={7} c={ink.neutral} fill={ink.fill} sw={1.3} />));
        [[24, 116], [44, 120], [64, 114], [78, 104]].forEach(([x, y], i) => out.push(<C key={`ca${i}`} x={x} y={y} r={2.6} c={ink.model} fill={ink.model} sw={1} />));
        out.push(<T key="tt" x={50} y={30} c={ink.text}>terminal</T>);
        out.push(<T key="ca" x={50} y={152} c={ink.model}>leftover Ca²⁺</T>);
        out.push(<T key="ves" x={50} y={166} c={ink.neutral}>vesicles = x_av</T>);
        out.push(<L key="gap" plain c={ink.line} sw={1} dash="3 3" p={[[8, 184], [92, 184]]} />);
        out.push(<T key="post" x={50} y={200} c={ink.muted}>next cell</T>);
        const x0 = 112, x1 = E - 8, X = t => x0 + (x1 - x0) * t / 3, yS = 30, yP = 110, yX = 190;
        if (E - x0 < 110) return out;
        const spikes = [0.1, 0.13, 0.16, 0.19, 0.22, 0.25, 0.28, 0.31];
        spikes.forEach((t, i) => out.push(<L key={`sp${i}`} plain c={ink.E} sw={1.3} p={[[X(t), yS - 10], [X(t), yS + 4]]} />));
        out.push(<T key="spk" x={X(0.45)} y={yS + 2} a="start" c={ink.E}>spikes</T>);
        let p = 0.2, xa = 1; const pp = [], xx = [];
        for (let k = 0; k <= 300; k += 1) {
          const t = k / 100;
          if (spikes.some(s => Math.abs(s - t) < 0.005)) { p += 0.2 * (1 - p); xa -= p * xa * 0.5; }
          p += (0.2 - p) / 1.5 * 0.01; xa += (1 - xa) / 0.2 * 0.01;
          pp.push([X(t), yP - 60 * p]); xx.push([X(t), yX - 50 * xa]);
        }
        out.push(<L key="p0" plain c={ink.axis} sw={1} dash="3 3" p={[[x0, yP - 12], [x1, yP - 12]]} />);
        out.push(<L key="pl" plain c={ink.model} sw={2} p={pp} />);
        out.push(<T key="plt" x={x1} y={yP - 52} a="end" c={ink.model}>p_rel: τ_F ≈ 1.5 s</T>);
        out.push(<T key="p0t" x={x1} y={yP} a="end" c={ink.muted}>p_0</T>);
        out.push(<L key="xl" plain c={ink.neutral} sw={2} p={xx} />);
        out.push(<T key="xlt" x={x1} y={yX - 62} a="end" c={ink.neutral}>x_av: τ_D ≈ 0.2 s</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, yX + 6], [x1, yX + 6]]} />);
        [0, 1, 2, 3].forEach(t => out.push(<T key={`t${t}`} x={X(t)} y={yX + 20} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="tn" x={(x0 + x1) / 2} y={yX + 34} c={ink.muted}>time (s)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D6 one silent trial (the page's model, no noise) */

let silentCache = null;
function silentTrial() {
  if (!silentCache) silentCache = trial({ arm: 'silent', item: 1, T: 2.2, probe: 2.0, sigma: 0, r: null, every: 10 });
  return silentCache;
}

export function SilentTrialFigure() {
  const tr = silentTrial();
  return <Figure id="silent-trial">
    <Canvas label="One trial of the activity-silent model, computed by the page's own model with the noise switched off. Top: the inputs, a cue to item 2 from 0.2 to 0.45 seconds and a ping to all items at 2.0 seconds. Middle: the four populations' rates; item 2 fires during the cue, falls back to about half a hertz like the others, and answers the ping more strongly than the others. Bottom: p_rel of the four synapse groups; item 2's rises during the cue and decays slowly, still above the others at the ping." height={308}>
      {E => {
        const out = [], x0 = 44, x1 = E - 8, X = t => x0 + (x1 - x0) * t / 2.2;
        const band = (y0, h, name) => { out.push(<L key={`ax${name}`} plain c={ink.axis} sw={1} p={[[x0, y0], [x0, y0 + h], [x1, y0 + h]]} />); out.push(<T key={`n${name}`} x={4} y={y0 - 9} a="start" c={ink.muted}>{name}</T>); };
        band(24, 26, 'input');
        out.push(<R key="cue" x={X(0.2)} y={24} w={X(0.45) - X(0.2)} h={26} c={ink.E} fill={ink.E} o={0.25} />);
        out.push(<T key="cuet" x={X(0.32)} y={16} c={ink.E}>cue 2</T>);
        out.push(<R key="ping" x={X(2.0)} y={34} w={X(2.05) - X(2.0) + 2} h={16} c={ink.neutral} fill={ink.neutral} o={0.3} />);
        out.push(<T key="pingt" x={X(2.0)} y={16} a="end" c={ink.neutral}>ping</T>);
        band(70, 100, 'rate (Hz)');
        const top = 80, Y = v => 170 - 100 * Math.min(v, top) / top;
        [0, 2, 3, 1].forEach(i => out.push(<L key={`r${i}`} plain c={i === 1 ? ink.E : ink.other[Math.min(i, 2)]} sw={i === 1 ? 2 : 1.3} p={tr.times.map((t, k) => [X(t), Y(tr.rates[k][i])])} />));
        out.push(<T key="rt" x={x0 - 4} y={74} a="end" c={ink.muted}>{String(top)}</T>);
        out.push(<T key="rb" x={x0 - 4} y={172} a="end" c={ink.muted}>0</T>);
        out.push(<T key="rk" x={X(1.2)} y={160} c={ink.muted}>all ≈ 0.5 Hz: silent</T>);
        band(190, 80, 'p_rel');
        const Yp = v => 270 - 80 * v;
        [0, 2, 3, 1].forEach(i => out.push(<L key={`p${i}`} plain c={i === 1 ? ink.model : ink.other[Math.min(i, 2)]} sw={i === 1 ? 2 : 1.3} p={tr.times.map((t, k) => [X(t), Yp(tr.prel[k][i])])} />));
        out.push(<T key="pt" x={x0 - 4} y={194} a="end" c={ink.muted}>1</T>);
        out.push(<T key="pb" x={x0 - 4} y={272} a="end" c={ink.muted}>0</T>);
        out.push(<T key="pk" x={X(1.6)} y={208} c={ink.model}>item 2 still high</T>);
        [0, 1, 2].forEach(t => out.push(<T key={`x${t}`} x={X(t)} y={286} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="xn" x={(x0 + x1) / 2} y={298} c={ink.muted}>time (s)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D6b the recording readout */

export function ReadoutFigure() {
  return <Figure id="readout">
    <Canvas label="The recording readout drawn as a pipeline. Four populations, each recorded as 20 cells firing Poisson spikes at the population's rate. A window collects spike counts: 300 milliseconds before the probe time for the delay decoder, 100 milliseconds from the ping's onset for the ping decoder. That gives 80 counts per trial. Training trials give the mean count vector of each item; a test trial is given the item whose mean is nearest." height={250}>
      {E => {
        const out = [], cx = E / 2, w = Math.min(E - 8, 300);
        const box = (y, h, lines, c = ink.line) => { out.push(<R key={`b${y}`} x={cx - w / 2} y={y} w={w} h={h} c={c} r={4} />); lines.forEach((s, j) => out.push(<T key={`t${y}${j}`} x={cx} y={y + 15 + 13 * j} c={j ? ink.neutral : ink.text}>{s}</T>)); };
        box(4, 32, ['4 populations: rates R_i (Hz)']);
        out.push(<L key="a1" c={ink.neutral} p={[[cx, 36], [cx, 48]]} />);
        box(50, 46, ['20 cells each, Poisson spikes', '→ 80 spike trains']);
        out.push(<L key="a2" c={ink.neutral} p={[[cx, 96], [cx, 108]]} />);
        box(110, 46, ['count in a window:', '300 ms before | 100 ms of ping']);
        out.push(<L key="a3" c={ink.neutral} p={[[cx, 156], [cx, 168]]} />);
        box(170, 32, ['80 counts per trial']);
        out.push(<L key="a4" c={ink.neutral} p={[[cx, 202], [cx, 214]]} />);
        box(216, 32, ['nearest training mean → item'], ink.E);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7 the three probes */

export function ProbesFigure() {
  return <Figure id="probes">
    <Canvas label="Three probes as time lines, each from 0 to 2.1 seconds with the cue at 0.2 to 0.45 seconds. Ping: a brief input to all four populations at the read time, 2.0 seconds. Wipe: 200 milliseconds of strong inhibition to all populations at 1.0 second, then the ping at 2.0. Distractor: a cue of some strength to another item at 1.0 second for 250 milliseconds, then the ping at 2.0. In each the readers report which item they find." height={190}>
      {E => {
        const out = [], x0 = 86, x1 = E - 8, X = t => x0 + (x1 - x0) * t / 2.1;
        [['ping', 30], ['wipe', 80], ['distractor', 130]].forEach(([n, y]) => {
          out.push(<T key={`n${n}`} x={4} y={y + 4} a="start" c={ink.text}>{n}</T>);
          out.push(<L key={`l${n}`} plain c={ink.axis} sw={1} p={[[x0, y + 12], [x1, y + 12]]} />);
          out.push(<R key={`c${n}`} x={X(0.2)} y={y - 8} w={X(0.45) - X(0.2)} h={16} c={ink.E} fill={ink.E} o={0.3} />);
          out.push(<R key={`p${n}`} x={X(2.0)} y={y - 8} w={Math.max(4, X(2.05) - X(2.0))} h={16} c={ink.neutral} fill={ink.neutral} o={0.4} />);
          if (n === 'wipe') { out.push(<R key="w" x={X(1.0)} y={y - 8} w={X(1.2) - X(1.0)} h={16} c={ink.I} fill={ink.I} o={0.4} />); out.push(<T key="wt" x={X(1.1)} y={y + 26} c={ink.I}>inhibit all</T>); }
          if (n === 'distractor') { out.push(<R key="d" x={X(1.0)} y={y - 8} w={X(1.25) - X(1.0)} h={16} c={ink.warn} fill={ink.warn} o={0.3} />); out.push(<T key="dt" x={X(1.12)} y={y + 26} c={ink.warn}>other item</T>); }
        });
        out.push(<T key="cue" x={X(0.32)} y={12} c={ink.E}>cue</T>);
        out.push(<T key="read" x={X(2.0)} y={12} a="end" c={ink.neutral}>read</T>);
        [0, 1, 2].forEach(t => out.push(<T key={`x${t}`} x={X(t)} y={172} c={ink.muted}>{String(t)}</T>));
        out.push(<T key="xn" x={(x0 + x1) / 2} y={186} c={ink.muted}>time (s)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D8 the hippocampal circuit, storage and recall */

export function HippocampusFigure() {
  return <Figure id="hippocampus">
    <Canvas label="The hippocampal circuit as a loop, schematic and not to scale. Entorhinal cortex sends input to the dentate gyrus, many small cells of which few are active; mossy fibres carry the dentate code on to CA3, a recurrent network whose cells connect to each other; CA3 sends on to CA1, which returns to entorhinal cortex. A second, direct path runs from entorhinal cortex straight to CA3. Below, two panels: at storage the dentate path sets the CA3 code; at recall a cue reaches CA3 by the direct path and CA3 completes it." height={366}>
      {E => {
        const out = [], cx = E / 2;
        const node = (key, x, y, name, c) => { out.push(<R key={key} x={x - 40} y={y - 16} w={80} h={32} c={c} r={14} />); out.push(<T key={key + 't'} x={x} y={y + 4} c={c}>{name}</T>); };
        const ec = [cx, 26], dg = [44, 100], ca3 = [cx, 176], ca1 = [E - 44, 100];
        node('ec', ...ec, 'entorhinal', ink.neutral);
        node('dg', ...dg, 'dentate', ink.model);
        node('ca3', ...ca3, 'CA3', ink.E);
        node('ca1', ...ca1, 'CA1', ink.neutral);
        out.push(<T key="dgs" x={dg[0]} y={dg[1] - 22} c={ink.model}>sparse</T>);
        out.push(<L key="e-d" c={ink.neutral} sw={1.4} p={[[cx - 40, 36], [dg[0] + 20, dg[1] - 30]]} />);
        out.push(<L key="d-3" c={ink.model} sw={1.8} p={[[dg[0], dg[1] + 16], [dg[0], ca3[1]], [cx - 42, ca3[1]]]} />);
        out.push(<T key="mf" x={dg[0] - 5} y={146} a="end" c={ink.model}>mossy</T>);
        out.push(<T key="mf2" x={dg[0] - 5} y={160} a="end" c={ink.model}>fibres</T>);
        out.push(<L key="e-3" c={ink.neutral} sw={1.4} dash="5 3" p={[[cx, 42], [cx, ca3[1] - 18]]} />);
        out.push(<T key="pp" x={cx - 6} y={140} a="end" c={ink.muted}>direct</T>);
        out.push(<T key="pp2" x={cx + 6} y={140} a="start" c={ink.muted}>path</T>);
        out.push(<L key="3-1" c={ink.neutral} sw={1.4} p={[[cx + 42, ca3[1]], [ca1[0], ca3[1]], [ca1[0], ca1[1] + 18]]} />);
        out.push(<L key="1-e" c={ink.neutral} sw={1.4} p={[[ca1[0] - 20, ca1[1] - 18], [cx + 40, 36]]} />);
        out.push(<L key="rec" c={ink.E} sw={1.4} head={4} p={[[cx - 18, ca3[1] + 16], [cx - 22, ca3[1] + 34], [cx + 22, ca3[1] + 34], [cx + 18, ca3[1] + 17]]} />);
        out.push(<T key="rect" x={cx} y={ca3[1] + 50} c={ink.E}>recurrent collaterals</T>);
        const y0 = 244, w = (E - 12) / 2;
        [['storage', 0], ['recall', 1]].forEach(([n, i]) => {
          const x = 4 + i * (w + 4), m = x + w / 2;
          out.push(<R key={`p${n}`} x={x} y={y0} w={w} h={118} c={ink.line} r={4} />);
          out.push(<T key={`h${n}`} x={m} y={y0 + 18} c={ink.text} b>{n}</T>);
          out.push(<T key={`a${n}`} x={m} y={y0 + 40} c={ink.neutral}>{i ? 'damaged cue' : 'new event'}</T>);
          out.push(<T key={`b${n}`} x={m} y={y0 + 58} c={i ? ink.muted : ink.model}>{i ? 'direct path' : 'dentate sets'}</T>);
          out.push(<T key={`c${n}`} x={m} y={y0 + 76} c={i ? ink.muted : ink.model}>{i ? 'CA3 completes' : 'the CA3 code'}</T>);
          out.push(<T key={`d${n}`} x={m} y={y0 + 100} c={ink.E}>{i ? 'event read back' : 'CA3 stores it'}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D10/D11 the covariance store and one k-winners step */

export function StoreFigure() {
  const m1 = [1, 0, 0, 1, 0, 0, 0, 0, 1, 0], m2 = [0, 1, 0, 1, 0, 0, 1, 0, 0, 0], a = 0.3;
  const W = m1.map((_, i) => m1.map((__, j) => (i === j ? 0 : (m1[i] - a) * (m1[j] - a) + (m2[i] - a) * (m2[j] - a))));
  const cue = [1, 0, 0, 0, 0, 0, 0, 0, 1, 0];
  const field = W.map(row => row.reduce((s, w, j) => s + w * cue[j], 0));
  const keep = field.map((v, i) => i).sort((p, q) => field[q] - field[p]).slice(0, 3);
  return <Figure id="store">
    <Canvas label={`Two stored patterns of 10 units, with 3 of 10 active (coding level 0.3), and their covariance weights: each pair of units gets the sum over patterns of (unit i minus 0.3) times (unit j minus 0.3); amber cells are positive, blue negative, the diagonal is zero. A cue with two of pattern 1's three units on gives each unit a field; the three units with the largest fields are kept: units ${keep.map(k => k + 1).sort((p, q) => p - q).join(', ')}, which is pattern 1.`} height={E => 158 + 12 * Math.min(15, (E - 120) / 10)}>
      {E => {
        const out = [], cell = Math.min(15, (E - 120) / 10), x0 = 60, y0 = 70;
        const strip = (v, y, name, c) => { out.push(<T key={name} x={x0 - 6} y={y + cell * 0.75} a="end" c={c}>{name}</T>); v.forEach((b, i) => out.push(<R key={name + i} x={x0 + i * cell} y={y} w={cell - 1.5} h={cell - 1.5} c={c} fill={b ? c : 'none'} r={1} />)); };
        strip(m1, 4, 'm¹', ink.E); strip(m2, 4 + cell + 4, 'm²', ink.neutral);
        out.push(<T key="wh" x={x0 - 6} y={y0 + 5 * cell} a="end" c={ink.muted}>W</T>);
        W.forEach((row, i) => row.forEach((w, j) => out.push(<R key={`w${i}${j}`} x={x0 + j * cell} y={y0 + i * cell} w={cell - 1.5} h={cell - 1.5} c="none" fill={w > 0 ? ink.E : w < 0 ? ink.I : ink.axis} o={Math.min(1, 0.2 + Math.abs(w) / 1.2)} r={0.5} />)));
        const yc = y0 + 10 * cell + 12;
        strip(cue, yc, 'cue', ink.warn);
        const yf = yc + cell + 10, fmax = Math.max(...field.map(Math.abs));
        out.push(<T key="fh" x={x0 - 6} y={yf + 20} a="end" c={ink.muted}>field</T>);
        field.forEach((v, i) => { const h = 26 * v / fmax; out.push(<R key={`f${i}`} x={x0 + i * cell + 1} y={h > 0 ? yf + 26 - h : yf + 26} w={cell - 3.5} h={Math.abs(h)} c="none" fill={keep.includes(i) ? ink.E : ink.neutral} r={0.5} />); });
        out.push(<L key="f0" plain c={ink.axis} sw={1} p={[[x0, yf + 26], [x0 + 10 * cell, yf + 26]]} />);
        const yk = yf + 58;
        strip(m1.map((_, i) => (keep.includes(i) ? 1 : 0)), yk, 'kept', ink.E);
        if (E > x0 + 10 * cell + 40) {
          out.push(<T key="r1" x={x0 + 10 * cell + 8} y={y0 + 2 * cell} a="start" c={ink.E}>+ agree</T>);
          out.push(<T key="r2" x={x0 + 10 * cell + 8} y={y0 + 4 * cell} a="start" c={ink.I}>− differ</T>);
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D12 events in a context */

export function EventsFigure() {
  const n = 20, proto = [0, 3, 5, 8, 11, 14, 16, 19];
  const ev = [[0, 3, 5, 8, 2, 9, 12, 17], [0, 5, 11, 16, 1, 7, 13, 18], [3, 8, 14, 19, 4, 6, 10, 15]];
  return <Figure id="events">
    <Canvas label="A context's typical pattern and three events in it, as strips of 20 units (8 active). Each event keeps half of the typical pattern's active units, drawn striped, and has the other half of its own, drawn plain. The kept half differs from event to event." height={160}>
      {E => {
        const out = [], cell = Math.min(12, (E - 90) / n), x0 = 84;
        const row = (on, y, name, shared) => { out.push(<T key={name} x={x0 - 6} y={y + cell * 0.8} a="end" c={ink.neutral}>{name}</T>); for (let i = 0; i < n; i += 1) { const a = on.includes(i), s = a && shared.includes(i); out.push(<R key={name + i} x={x0 + i * cell} y={y} w={cell - 1.5} h={cell - 1.5} c={a ? (s ? ink.model : ink.E) : ink.axis} fill={a ? (s ? ink.model : ink.E) : 'none'} o={s ? 0.45 : 1} r={1} />); if (s) out.push(<L key={name + 'h' + i} plain c={ink.ground} sw={1} p={[[x0 + i * cell + 1, y + cell - 3], [x0 + i * cell + cell - 3, y + 1]]} />); } };
        row(proto, 6, 'typical', proto);
        ev.forEach((e, k) => row(e, 34 + k * (cell + 10), `event ${k + 1}`, proto));
        out.push(<T key="k1" x={4} y={150} a="start" c={ink.model}>striped = kept from typical</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D13 the blend */

export function BlendFigure() {
  return <Figure id="blend">
    <Canvas label="Where recall ends, drawn as two overlaps: across, the overlap of the state with the true event; up, the overlap with the context's typical pattern. A damaged cue starts low on both. Recall in the direct store climbs to the typical pattern, high up and about half way across: a blend. Recall with separated codes moves right, to the event itself." height={230}>
      {E => {
        const out = [], x0 = 50, x1 = Math.min(E - 10, 300), y0 = 190, y1 = 20, X = v => x0 + (x1 - x0) * v, Y = v => y0 - (y0 - y1) * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />);
        out.push(<T key="xn" x={(x0 + x1) / 2} y={y0 + 30} c={ink.muted}>overlap with the event</T>);
        out.push(<T key="yn" x={4} y={12} a="start" c={ink.muted}>overlap with the typical pattern</T>);
        [0, 0.5, 1].forEach(v => { out.push(<T key={`x${v}`} x={X(v)} y={y0 + 14} c={ink.muted}>{String(v)}</T>); out.push(<T key={`y${v}`} x={x0 - 6} y={Y(v) + 4} a="end" c={ink.muted}>{String(v)}</T>); });
        out.push(<C key="cue" x={X(0.8)} y={Y(0.4)} r={4} c={ink.warn} fill={ink.warn} />);
        out.push(<T key="cuet" x={X(0.8)} y={Y(0.4) + 18} c={ink.warn}>cue</T>);
        out.push(<L key="b" c={ink.neutral} sw={1.6} p={[[X(0.78), Y(0.43)], [X(0.6), Y(0.75)], [X(0.52), Y(0.95)]]} />);
        out.push(<T key="bt" x={X(0.52) + 6} y={Y(0.95) + 4} a="start" c={ink.neutral}>blend</T>);
        out.push(<L key="s" c={ink.E} sw={1.8} p={[[X(0.83), Y(0.42)], [X(0.95), Y(0.5)], [X(1), Y(0.5)]]} />);
        out.push(<T key="st" x={X(1)} y={Y(0.5) - 10} a="end" c={ink.E}>event</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D14 a bounded synapse */

export function BoundedFigure() {
  const steps = 60, rnd = k => ((k * 2654435761) % 1000) / 1000;
  const free = [0], clip = [0];
  for (let k = 1; k <= steps; k += 1) { const d = rnd(k) < 0.5 ? -0.5 : 0.5; free.push(free[k - 1] + d); clip.push(Math.max(-1.5, Math.min(1.5, clip[k - 1] + d))); }
  return <Figure id="bounded">
    <Canvas label="One weight as patterns arrive, 60 steps. Each pattern adds or subtracts a little. The unbounded weight wanders without limit; the clipped weight stays between minus w_max and plus w_max, so a push from an old pattern is soon lost at a bound: old patterns fade, the newest stay." height={206}>
      {E => {
        const out = [], x0 = 40, x1 = E - 8, X = k => x0 + (x1 - x0) * k / steps, top = Math.max(4, ...free.map(Math.abs)), Y = v => 100 - 70 * v / top;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[x0, 20], [x0, 180], [x1, 180]]} />);
        out.push(<L key="up" plain c={ink.warn} sw={1} dash="4 3" p={[[x0, Y(1.5)], [x1, Y(1.5)]]} />);
        out.push(<L key="dn" plain c={ink.warn} sw={1} dash="4 3" p={[[x0, Y(-1.5)], [x1, Y(-1.5)]]} />);
        out.push(<T key="ut" x={x0 - 4} y={Y(1.5) + 4} a="end" c={ink.warn}>+w_max</T>);
        out.push(<T key="dt" x={x0 - 4} y={Y(-1.5) + 4} a="end" c={ink.warn}>−w_max</T>);
        out.push(<L key="f" plain c={ink.neutral} sw={1.4} p={free.map((v, k) => [X(k), Y(v)])} />);
        out.push(<L key="c" plain c={ink.E} sw={2} p={clip.map((v, k) => [X(k), Y(v)])} />);
        out.push(<T key="ft" x={x0} y={198} a="start" c={ink.neutral}>grey: unbounded</T>);
        out.push(<T key="ct" x={x1} y={198} a="end" c={ink.E}>amber: clipped</T>);
        out.push(<T key="xn" x={x1} y={12} a="end" c={ink.muted}>patterns →</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D15 the semantic network */

export function SemanticNetFigure() {
  return <Figure id="semnet">
    <Canvas label="The semantic network, after Rumelhart's. Left column: ten item units, one per dish, one switched on (salmon). They feed 8 representation units. Representation and three relation units (is a, contains, is served; 'contains' switched on) feed 15 hidden units, which feed the 23 attribute units (12 drawn); for 'salmon contains' the switched-on attributes are fish, bones and dairy." height={286}>
      {E => {
        const out = [], cols = [16, E * 0.3, E * 0.52, E - 64];
        const col = (x, n, y0, y1, on, c) => Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * i / Math.max(1, n - 1); out.push(<C key={`${x}-${y0}-${i}`} x={x} y={y} r={4} c={c} fill={on.includes(i) ? c : ink.fill} sw={1.3} />); return y; });
        col(cols[0], 10, 40, 210, [3], ink.E);
        col(cols[1], 8, 60, 190, [1, 4, 6], ink.model);
        col(cols[1], 3, 216, 240, [1], ink.neutral);
        col(cols[2], 15, 40, 230, [2, 5, 9, 12], ink.neutral);
        const ya = col(cols[3], 12, 40, 230, [3, 7, 9], ink.E);
        out.push(<L key="a1" c={ink.line} sw={1} p={[[cols[0] + 8, 125], [cols[1] - 8, 125]]} />);
        out.push(<L key="a2" c={ink.line} sw={1} p={[[cols[1] + 8, 125], [cols[2] - 8, 125]]} />);
        out.push(<L key="a3" c={ink.line} sw={1} p={[[cols[1] + 8, 228], [cols[2] - 8, 200]]} />);
        out.push(<L key="a4" c={ink.line} sw={1} p={[[cols[2] + 8, 135], [cols[3] - 8, 135]]} />);
        out.push(<T key="ti" x={4} y={14} a="start" c={ink.E}>item</T>);
        out.push(<T key="tr" x={cols[1]} y={30} c={ink.model}>repr.</T>);
        out.push(<T key="th" x={cols[2]} y={14} c={ink.neutral}>hidden</T>);
        out.push(<T key="ta" x={E - 4} y={14} a="end" c={ink.E}>attributes</T>);
        out.push(<T key="ia" x={cols[3] + 8} y={ya[3] + 4} a="start" c={ink.E}>fish</T>);
        out.push(<T key="ib" x={cols[3] + 8} y={ya[7] + 4} a="start" c={ink.E}>bones</T>);
        out.push(<T key="ic" x={cols[3] + 8} y={ya[9] + 4} a="start" c={ink.E}>dairy</T>);
        out.push(<T key="is" x={4} y={262} a="start" c={ink.E}>item on: salmon</T>);
        out.push(<T key="iq" x={4} y={280} a="start" c={ink.neutral}>relation on: contains</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D16 the menu tree */

export function MenuTreeFigure() {
  return <Figure id="menu">
    <Canvas label="The menu as a tree. Dish at the top, shared by all. Below: soup (tomato soup, onion soup), main (with fish dishes cod and salmon, and meat dishes lamb and beef), dessert (cheesecake, sorbet). Attributes sit at the level where they are shared: soups are hot and served in a bowl with bread, mains are hot and eaten with a knife, desserts are cold and sweet; the new gazpacho is a soup served cold." height={240}>
      {E => {
        const out = [], top = [E / 2, 18], mid = [[E * 0.17, 80, 'soup'], [E * 0.5, 80, 'main'], [E * 0.83, 80, 'dessert']];
        out.push(<T key="d" x={top[0]} y={top[1]} c={ink.text} b>dish</T>);
        mid.forEach(([x, y, n]) => { out.push(<L key={`l${n}`} plain c={ink.line} sw={1.2} p={[[top[0], top[1] + 6], [x, y - 14]]} />); out.push(<T key={n} x={x} y={y} c={ink.text}>{n}</T>); });
        out.push(<T key="sa" x={mid[0][0]} y={96} c={ink.muted}>hot, bowl</T>);
        out.push(<T key="ma" x={mid[1][0]} y={96} c={ink.muted}>hot, knife</T>);
        out.push(<T key="da" x={mid[2][0]} y={96} c={ink.muted}>cold, sweet</T>);
        const leaf = (x, y, n, c = ink.neutral) => out.push(<T key={n} x={x} y={y} c={c}>{n}</T>);
        leaf(mid[0][0], 140, 'tomato'); leaf(mid[0][0], 156, 'onion'); leaf(mid[0][0], 186, 'gazpacho', ink.warn); leaf(mid[0][0], 202, '(cold!)', ink.warn);
        leaf(mid[1][0] - E * 0.09, 130, 'fish'); leaf(mid[1][0] + E * 0.09, 130, 'meat');
        leaf(mid[1][0] - E * 0.09, 152, 'cod'); leaf(mid[1][0] - E * 0.09, 168, 'salmon'); leaf(mid[1][0] + E * 0.09, 152, 'lamb'); leaf(mid[1][0] + E * 0.09, 168, 'beef');
        leaf(mid[2][0], 140, 'cheese-'); leaf(mid[2][0], 154, 'cake'); leaf(mid[2][0], 172, 'sorbet');
        out.push(<L key="m1" plain c={ink.line} sw={1} p={[[mid[1][0], 102], [mid[1][0] - E * 0.09, 120]]} />);
        out.push(<L key="m2" plain c={ink.line} sw={1} p={[[mid[1][0], 102], [mid[1][0] + E * 0.09, 120]]} />);
        out.push(<T key="foot" x={E / 2} y={232} c={ink.muted}>attributes sit where they are shared</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D17 schedules */

export function SchedulesFigure() {
  const rows = [['focused', [1, 1, 1, 1, 1, 1]], ['interleaved', [1, 0, 0, 0, 0, 0, 0, 0, 0]], ['small store', [1, 0, 0]], ['own answers', [1, 2, 2, 2, 2, 2, 2, 2, 2]]];
  return <Figure id="schedules">
    <Canvas label="One epoch of each schedule as a row of blocks. Focused: only the new dish's facts, repeated. Interleaved: the new facts with all 24 old facts. Small store: the new facts with the facts of two old dishes drawn at random. Own answers: the new facts with the old questions, answered by the network itself before it learned the new dish." height={194}>
      {E => {
        const out = [], x0 = 96, bw = Math.min(16, (E - x0 - 6) / 9);
        rows.forEach(([n, blocks], i) => {
          const y = 12 + i * 34;
          out.push(<T key={n} x={x0 - 6} y={y + 12} a="end" c={ink.text}>{n}</T>);
          blocks.forEach((b, j) => out.push(<R key={`${n}${j}`} x={x0 + j * bw} y={y} w={bw - 2} h={16} c={b === 1 ? ink.warn : b === 2 ? ink.model : ink.neutral} fill={b === 1 ? ink.warn : b === 2 ? ink.model : ink.neutral} o={0.55} r={1.5} />));
        });
        out.push(<T key="k" x={4} y={152} a="start" c={ink.warn}>red: new</T>);
        out.push(<T key="k2" x={4} y={168} a="start" c={ink.neutral}>grey: old facts</T>);
        out.push(<T key="k3" x={4} y={184} a="start" c={ink.model}>lavender: own answers</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D18 complementary learning systems */

export function ClsFigure() {
  return <Figure id="cls">
    <Canvas label="Complementary learning systems. A new event enters a fast store (one exposure, sparse codes) at once. At night the fast store replays its contents, mixed with old knowledge, to a slow learner below it that changes a little each time. Questions are answered by the slow learner, or by the fast store while the new item is not yet absorbed. The hybrid rival on this page is the fast store alone, with the slow learner frozen." height={272}>
      {E => {
        const out = [], w = Math.min(150, E - 100), x = 4, m = x + w / 2;
        out.push(<T key="ev" x={m} y={14} c={ink.warn}>new event</T>);
        out.push(<L key="e" c={ink.warn} p={[[m, 20], [m, 36]]} />);
        out.push(<R key="f" x={x} y={38} w={w} h={58} c={ink.model} r={6} />);
        out.push(<T key="ft" x={m} y={58} c={ink.model} b>fast store</T>);
        out.push(<T key="f1" x={m} y={74} c={ink.neutral}>one exposure</T>);
        out.push(<T key="f2" x={m} y={88} c={ink.neutral}>sparse codes</T>);
        out.push(<L key="r" c={ink.model} sw={1.8} p={[[m, 96], [m, 140]]} />);
        out.push(<T key="rt" x={m + 10} y={112} a="start" c={ink.model}>replay at night,</T>);
        out.push(<T key="rt2" x={m + 10} y={128} a="start" c={ink.model}>with old knowledge</T>);
        out.push(<R key="s" x={x} y={142} w={w} h={58} c={ink.E} r={6} />);
        out.push(<T key="st" x={m} y={162} c={ink.E} b>slow learner</T>);
        out.push(<T key="s1" x={m} y={178} c={ink.neutral}>small changes,</T>);
        out.push(<T key="s2" x={m} y={192} c={ink.neutral}>shared structure</T>);
        out.push(<L key="q1" c={ink.neutral} p={[[x + w, 171], [x + w + 24, 171]]} />);
        out.push(<T key="ans" x={x + w + 28} y={175} a="start" c={ink.text}>answers</T>);
        out.push(<T key="h1" x={4} y={234} a="start" c={ink.muted}>hybrid rival = fast store</T>);
        out.push(<T key="h2" x={4} y={250} a="start" c={ink.muted}>alone, slow learner frozen</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D19 the engineer's decision chain */

export function DecisionFigure() {
  const rows = [['hold', 'delay activity? yes → wipe it;', 'no → ping before calling it lost'], ['recall', 'measure how similar items are;', 'beat the lookup; separate them'], ['add a fact', 'interleave, replay, or keep a', 'fast store beside the learner']];
  return <Figure id="decision">
    <Canvas label="The engineer's decision chain. First ask which task: holding, recalling an event or adding a fact. For holding: is there delay activity? If yes, a wipe tests whether the item depends on it; if no, probe with a ping before calling it lost. For recalling: measure how similar the stored items are, keep the lookup as the rival, and separate or index similar items. For adding a fact: interleave, replay, or keep a fast store beside the slow learner. Under all: a model's success supports a mechanism; it does not prove the brain uses it." height={330}>
      {E => {
        const out = [], cx = E / 2;
        out.push(<R key="q" x={cx - 70} y={4} w={140} h={28} c={ink.text} r={4} />);
        out.push(<T key="qt" x={cx} y={22} c={ink.text}>which task?</T>);
        rows.forEach(([h, a, b], i) => {
          const y = 44 + i * 78;
          out.push(<L key={`a${i}`} c={ink.neutral} p={[[12, i ? y - 14 : 32], [12, y + 22]]} />);
          out.push(<R key={`b${i}`} x={20} y={y} w={E - 24} h={68} c={i === 0 ? ink.E : ink.line} r={4} />);
          out.push(<T key={`h${i}`} x={28} y={y + 18} a="start" c={ink.text} b>{h}</T>);
          out.push(<T key={`l${i}`} x={28} y={y + 38} a="start" c={ink.neutral}>{a}</T>);
          out.push(<T key={`m${i}`} x={28} y={y + 56} a="start" c={ink.neutral}>{b}</T>);
        });
        out.push(<T key="f1" x={cx} y={290} c={ink.muted}>a model that works supports a</T>);
        out.push(<T key="f2" x={cx} y={306} c={ink.muted}>mechanism; it does not show</T>);
        out.push(<T key="f3" x={cx} y={322} c={ink.muted}>that the brain uses it</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { WM };
