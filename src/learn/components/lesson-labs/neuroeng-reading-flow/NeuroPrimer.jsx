import { Canvas, C, Figure, ink, L, Mark, R, T, Tc, Units } from './NeuroShared.jsx';
import { BrainLateral, MuscleBelly, NerveTerminal, Neuron, neuronPoint, StriatedFibre, tone } from '../anatomy/index.js';
import { SpinalCordCross, cordPoint, rootPath } from '../anatomy/SpinalCordCross.jsx';
import { PeripheralNerve } from '../anatomy/NerveCuff.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { choices, constants, armTime } from '../../../data/neuroeng-scales.js';
import { arms, world } from '../../../data/neuroeng-results.js';
import { acc } from './NeuroFigures.jsx';

/* Drawings for the opening map, the primer on the parts of the body, and the first plain sections of
 * Neural Engineering: From Biological Questions to Engineered Systems.  They keep the page's colours:
 * neutral for the body and for what is measured, blue for what travels the chain and for a rule that
 * walks it, amber for the chart of past cases, salmon for a faked reply.  Anatomy comes from the shared
 * kit and is schematic. */

const lead = (out, key, from, to) => out.push(<L key={key} plain c={ink.axis} sw={1} p={[from, to]} />);

/* ---------------------------------------------------------------- the map of the lesson */

/** The engineer's loop: a shock on the nerve, a reply recorded over the muscle, a decision, and the
 *  next shock.  `owe` adds the four obligations as numbered tags.  Drawn from (0, top). */
function loop(out, top, owe) {
  const ny = top + 34;
  out.push(<Units key="loopbody">
    <PeripheralNerve at={{ x: 14, y: ny }} length={96} r={4.2} fascicles={3} />
    <MuscleBelly from={[108, ny + 1]} to={[166, ny + 2]} width={13} highlight={ink.neutral} highlightOpacity={0.18} />
    <Microwire at={{ x: 46, y: ny - 5, scale: 0.9 }} length={14} bare={5} width={3} />
  </Units>);
  out.push(<T key="s1" x={46} y={top + 2} c={ink.text}>stimulate</T>);
  out.push(<T key="s1b" x={46} y={top + 14} c={ink.muted}>a small shock</T>);
  // the recording pad on the skin over the muscle, with its lead
  out.push(<R key="pad" x={128} y={ny + 10} w={16} h={5} c={ink.neutral} fill={ink.ground} sw={1.4} r={1} />);
  out.push(<L key="padl" plain c={ink.neutral} sw={1.2} p={[[136, ny + 15], [136, ny + 26]]} />);
  out.push(<T key="s2" x={136} y={ny + 38} c={ink.text}>record</T>);
  out.push(<T key="s2b" x={136} y={ny + 50} c={ink.muted}>the reply</T>);
  // what travels: from the shock along the nerve to the muscle
  out.push(<L key="go" c={ink.adapted} sw={2} p={[[52, ny - 8], [104, ny - 8]]} />);
  // decide: a small clock face, the reply's time read off it
  const dx = 200, dy = ny + 2;
  out.push(<C key="clock" x={dx} y={dy} r={11} c={ink.neutral} fill={ink.ground} sw={1.4} />);
  out.push(<L key="hand1" plain c={ink.neutral} sw={1.4} p={[[dx, dy], [dx, dy - 7]]} />);
  out.push(<L key="hand2" plain c={ink.neutral} sw={1.4} p={[[dx, dy], [dx + 5, dy + 2]]} />);
  out.push(<T key="s3" x={dx} y={top + 2} c={ink.text}>decide</T>);
  out.push(<T key="s3b" x={dx} y={top + 14} c={ink.muted}>which link</T>);
  out.push(<L key="toDecide" c={ink.neutral} sw={1.4} p={[[146, ny + 13], [176, ny + 13], [193, dy + 6]]} />);
  // and back to the next shock
  const back = top + 104;
  out.push(<L key="next" c={ink.neutral} sw={1.4} dash="4 3" p={[[dx, dy + 12], [dx, back], [20, back], [20, ny + 8]]} />);
  out.push(<T key="nl" x={118} y={back + 14} c={ink.muted}>choose the next shock</T>);
  if (owe) {
    const tag = (n, x, y, key) => {
      out.push(<L key={`${key}c`} plain close c={ink.shared} sw={1.4} p={Array.from({ length: 33 }, (_, k) => [x + 6.4 * Math.cos(k * Math.PI / 16), y + 6.4 * Math.sin(k * Math.PI / 16)])} />);
      out.push(<T key={`${key}t`} x={x} y={y + 3.5} c={ink.shared} b>{String(n)}</T>);
    };
    tag(1, 100, top + 8, 'o1');
    tag(2, 178, ny + 44, 'o2');
    tag(3, 226, ny + 24, 'o3');
    tag(4, 8, back - 14, 'o4');
  }
}

/** The whole lesson on one page: the body the signal runs along, and the engineer's loop. */
export function MapFigure() {
  return <Figure id="map">
    <Canvas max={236} height={376} label="A map of the lesson, schematic. The body, in the order a signal from the brain meets each part: first row, the brain drawn from the side, then the spinal cord cut across; second row, a nerve, a cable of fibres, cut at its end; the junction, where a nerve ending sits on a muscle fibre; and a muscle with a tendon at each end. Blue arrows lead from each part to the next. Below, the engineer's loop: a fine electrode gives a small shock to a nerve (stimulate); the signal travels along the nerve to the muscle; a pad on the skin over the muscle records the reply; a clock reads when the reply came (decide which link is blocked); a dashed arrow goes back to choose the next shock.">
      {E => {
        const out = [], y2 = 160;
        out.push(<T key="ta" x={2} y={10} a="start" c={ink.muted}>the body: where the signal runs</T>);
        out.push(<Units key="chain">
          <BrainLateral at={{ x: 4, y: 24, scale: 0.8 }} />
          <SpinalCordCross at={{ x: 184, y: 62, scale: 0.9 }} roots="none" motorNeurons={4} />
          <PeripheralNerve at={{ x: 6, y: y2 }} length={62} r={8} fascicles={3} cut="end" vessel={false} />
          <StriatedFibre x0={92} x1={156} y={y2 + 8} r={7} pitch={2.8} />
          <NerveTerminal from={[154, y2 - 22]} bare={[142, y2 - 10]} surface={y2 + 1.2} x0={100} x1={138} boutons={5} />
          <MuscleBelly from={[168, y2]} to={[234, y2 + 1]} width={18} highlight={ink.neutral} highlightOpacity={0.18} />
        </Units>);
        out.push(<T key="n1" x={50} y={124} c={ink.neutral}>brain</T>);
        out.push(<T key="n2" x={184} y={124} c={ink.neutral}>spinal cord</T>);
        out.push(<T key="n3" x={38} y={194} c={ink.neutral}>nerve</T>);
        out.push(<T key="n4" x={124} y={194} c={ink.neutral}>junction</T>);
        out.push(<T key="n5" x={202} y={194} c={ink.neutral}>muscle</T>);
        out.push(<L key="a1" c={ink.adapted} sw={1.8} p={[[104, 64], [140, 64]]} />);
        out.push(<L key="a2" c={ink.adapted} sw={1.8} p={[[160, 98], [120, 132], [40, 132], [30, 146]]} />);
        out.push(<L key="a3" c={ink.adapted} sw={1.8} p={[[76, y2], [90, y2]]} />);
        out.push(<L key="a4" c={ink.adapted} sw={1.8} p={[[158, y2 + 2], [166, y2 + 2]]} />);
        out.push(<T key="tb" x={2} y={232} a="start" c={ink.muted}>the engineer's loop</T>);
        loop(out, 256, false);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale. Top: the parts section 1 introduces, one block each, in the order a signal from the brain meets them. Bottom: what an engineer does with those parts, from section 5 on: give a shock, record the reply, decide, and choose the next shock.</p>
  </Figure>;
}

/** The loop again, with the four things an engineered answer owes tagged where each one bites. */
export function OweFigure() {
  return <Figure id="owe">
    <Canvas max={236} height={140} label="The engineer's loop again, schematic: a shock on the nerve, the signal travelling to the muscle, a pad recording the reply, a clock to decide, and a dashed arrow back to the next shock. Four numbered tags: 1 at the shock, what the dial really does; 2 at the recorded reply, what else could produce the reading; 3 at the decision, where the description stops, with a number; 4 on the way back, how it stops and what remains after.">
      {E => { const out = []; loop(out, 12, true); return out; }}
    </Canvas>
    <p className="neuro-caption-note">Tag 1 sits on the shock (the dial), tag 2 on the recorded reply (the reading), tag 3 on the decision (the description it rests on) and tag 4 on the way back to the next shock (what is left when one shock ends).</p>
  </Figure>;
}

/* ---------------------------------------------------------------- the primer, one part at a time */

/** A neuron with its parts named. */
export function NeuronFigure() {
  const cell = { x: 40, y: 74, scale: 1.25 }, shape = { axon: 0, length: 120 };
  const soma = neuronPoint('soma', cell, shape), hill = neuronPoint('hillock', cell, shape), end = neuronPoint('axonEnd', cell, shape), mid = neuronPoint('axonMid', cell, shape);
  return <Figure id="neuron">
    <Canvas max={236} height={144} label="A neuron, schematic and not to scale: a cell body with branching dendrites around it on the left, and one long axon leaving to the right from a small cone at the cell body, wrapped in segments, and ending in a few short branches. A blue arrow along the axon shows the direction a signal travels: from the cell body out to the ends.">
      {E => {
        const out = [];
        out.push(<Units key="n"><Neuron at={cell} {...shape} /></Units>);
        out.push(<L key="dir" c={ink.adapted} sw={1.8} p={[[hill[0] + 14, 100], [end[0] - 20, 100]]} />);
        out.push(<T key="dirl" x={(hill[0] + end[0]) / 2} y={116} c={ink.adapted}>the signal goes this way</T>);
        out.push(<T key="den" x={2} y={10} a="start" c={ink.neutral}>dendrites</T>);
        lead(out, 'denl', [30, 14], [34, 30]);
        out.push(<T key="sb" x={30} y={136} a="start" c={ink.neutral}>cell body</T>);
        lead(out, 'sbl', [42, 126], [soma[0] + 1, soma[1] + 8]);
        out.push(<T key="ax" x={mid[0]} y={52} c={ink.neutral}>axon</T>);
        lead(out, 'axl', [mid[0], 55], [mid[0], mid[1] - 4]);
        out.push(<T key="te" x={E - 2} y={46} a="end" c={ink.neutral}>endings</T>);
        lead(out, 'tel', [end[0] - 2, 49], [end[0] + 2, end[1] - 6]);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic; the axon is drawn far shorter than it is. Inputs arrive on the dendrites and the cell body; the output leaves along the axon.</p>
  </Figure>;
}

/** The spinal cord cut across: a motor neuron's cell body in the front horn, its axon out through the front root. */
export function CordFigure() {
  const at = { x: 64, y: 68, scale: 1.25 }, nerve = 40;
  const cell = cordPoint('motorNeuron', at, { index: 0 }), path = rootPath('ventral', at, { index: 0, nerve }), end = path[path.length - 1];
  return <Figure id="cord">
    <Canvas max={236} height={154} label="The spinal cord cut across, schematic, with the back of the body at the top. Grey matter forms a butterfly shape in the middle, surrounded by white matter. The cell body of one motor neuron, highlighted, sits in the front horn of the grey matter; its axon, drawn in light, runs out of the front of the cord through the front root, joins the root from the back, and continues in the spinal nerve towards the arm.">
      {E => {
        const out = [];
        out.push(<Units key="cord"><SpinalCordCross at={at} roots="right" nerve={nerve} motorNeurons={4} active={0} motorColour={ink.text} /></Units>);
        out.push(<L key="ax" plain c={ink.text} sw={1.8} p={path} />);
        out.push(<T key="back" x={64} y={24} c={ink.muted}>back</T>);
        out.push(<T key="front" x={64} y={150} c={ink.muted}>front</T>);
        out.push(<T key="sc" x={2} y={10} a="start" c={ink.neutral}>spinal cord, cut across</T>);
        out.push(<T key="cb" x={2} y={122} a="start" c={ink.text}>cell body</T>);
        lead(out, 'cbl', [30, 112], [cell[0] - 2, cell[1] + 2]);
        out.push(<T key="ax1" x={E - 2} y={96} a="end" c={ink.text}>axon, out</T>);
        out.push(<T key="ax2" x={E - 2} y={110} a="end" c={ink.text}>to the arm →</T>);
        lead(out, 'axl', [end[0] - 6, 86], [end[0] - 4, end[1] + 4]);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic; the cord is drawn cut across at the neck, with the roots on one side only. The cell body stays in the cord; only its axon leaves.</p>
  </Figure>;
}

/** One spike as an electrode inside the cell records it, with the measured rest, threshold and peak. */
export function SpikeFigure() {
  const rest = constants.resting.value * 1e3, thr = constants.threshold.value * 1e3, peak = (constants.threshold.value + constants.insideSpike.value) * 1e3;
  const fmt = v => v.toFixed(2).replace('-', '−');
  return <Figure id="spike">
    <Canvas max={236} height={150} label={`One spike, recorded inside a cell: the voltage across the membrane against time. It rests at ${fmt(rest)} millivolts, climbs slowly to the threshold at ${fmt(thr)} millivolts, then shoots up to a peak at ${fmt(peak)} millivolts and falls back below rest before recovering. The shape is schematic; the three levels are measured means in cells of mouse cortex.`}>
      {E => {
        const out = [], left = 40, right = 150, top = 14, bot = 120, y = v => bot - (bot - top) * (v + 80) / 125;
        const trace = Array.from({ length: 121 }, (_, k) => {
          const t = k / 120, up = Math.exp(-(((t - 0.42) / 0.035) ** 2)), slow = t < 0.36 ? (rest + (thr - rest) * Math.max(0, (t - 0.2) / 0.16) ** 2) : rest;
          const dip = -8 * Math.exp(-(((t - 0.56) / 0.07) ** 2)), v = t < 0.36 ? slow : rest + (peak - rest) * up + dip;
          return [left + (right - left) * t, y(t >= 0.36 && t < 0.42 ? Math.max(v, thr + (peak - thr) * ((t - 0.36) / 0.06) ** 1.6) : v)];
        });
        [[rest, 'rest'], [thr, 'threshold'], [peak, 'peak']].forEach(([v, name], i) => {
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right + 4, y(v)]]} />);
          out.push(<T key={`l${i}`} x={right + 8} y={y(v) + 3.5} a="start" c={ink.neutral}>{name}</T>);
          out.push(<T key={`v${i}`} x={left - 4} y={y(v) + 3.5} a="end" c={ink.muted}>{fmt(v)}</T>);
        });
        out.push(<L key="tr" plain c={ink.adapted} sw={2} p={trace} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bot + 6], [right, bot + 6]]} />);
        out.push(<T key="at" x={right} y={bot + 20} a="end" c={ink.muted}>time →</T>);
        out.push(<T key="mv" x={2} y={10} a="start" c={ink.muted}>mV inside</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">The shape and the time axis are schematic. The three levels are the means measured in 17 regular-spiking cells of mouse cortex [source: <a href="#ref-kuang">Kuang and colleagues 2022</a>]; a motor neuron's values differ a little.</p>
  </Figure>;
}

/** A nerve: a cable of many axons in bundles, cut at its end. */
export function NerveFigure() {
  return <Figure id="nerve">
    <Canvas max={236} height={112} label="A nerve, schematic: a cable seen from the side and cut across at its right end. Inside its outer sheath run three bundles of fibres; on the cut face each bundle is seen end-on, packed with the cut ends of many axons. One axon is drawn in light along one bundle.">
      {E => {
        const out = [], y = 54;
        out.push(<Units key="nv"><PeripheralNerve at={{ x: 14, y }} length={170} r={16} fascicles={3} cut="end" /></Units>);
        out.push(<L key="one" plain c={ink.text} sw={1.6} p={[[14, y - 8], [184, y - 8]]} />);
        out.push(<T key="sh" x={40} y={22} c={ink.neutral}>outer sheath</T>);
        lead(out, 'shl', [40, 26], [40, y - 15]);
        out.push(<T key="one1" x={110} y={22} c={ink.text}>one axon</T>);
        lead(out, 'onel', [110, 26], [110, y - 9]);
        out.push(<T key="bu" x={70} y={96} c={ink.neutral}>a bundle of axons</T>);
        lead(out, 'bul', [70, 86], [70, y + 7]);
        out.push(<T key="cut" x={E - 2} y={98} a="end" c={ink.muted}>cut end</T>);
        lead(out, 'cutl', [208, 88], [190, y + 12]);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic: a real nerve of the arm holds far more axons, in many more bundles. The light line is one of them, running the nerve's whole length.</p>
  </Figure>;
}

/** The junction: a nerve ending pressed onto a muscle fibre. */
export function JunctionFigure() {
  return <Figure id="junction">
    <Canvas max={236} height={118} label="The junction between nerve and muscle, schematic: an axon arrives from the upper right, loses its sheath, and branches over the surface of one striped muscle fibre; each branch ends in a small swelling pressed into the fibre. A blue arrow shows the signal coming down the axon to the junction.">
      {E => {
        const out = [];
        // drawn in a frame enlarged 1.6 times, so that the swellings read at a phone's width
        out.push(<Units key="j"><g transform="translate(4 0) scale(1.6)">
          <StriatedFibre x0={0} x1={140} y={50} r={9} pitch={2.4} />
          <NerveTerminal from={[128, 12]} bare={[106, 24]} surface={42} x0={52} x1={102} boutons={5} />
        </g></Units>);
        out.push(<L key="sig" c={ink.adapted} sw={1.8} p={[[230, 34], [206, 50]]} />);
        out.push(<T key="ax" x={E - 2} y={12} a="end" c={ink.neutral}>axon</T>);
        out.push(<T key="ne" x={4} y={40} a="start" c={ink.neutral}>nerve ending</T>);
        lead(out, 'nel', [56, 44], [90, 63]);
        out.push(<T key="mf" x={4} y={114} a="start" c={ink.neutral}>muscle fibre</T>);
        out.push(<T key="jn" x={E - 2} y={114} a="end" c={ink.text}>the junction</T>);
        lead(out, 'jnl', [176, 104], [150, 69]);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic; the swellings are drawn far larger than they are. The axon and the fibre do not touch: the signal crosses as a chemical message.</p>
  </Figure>;
}

/** A muscle of the forearm, and one of its fibres enlarged. */
export function MuscleFigure() {
  return <Figure id="muscle">
    <Canvas max={236} height={124} label="A muscle, schematic: a spindle-shaped belly with a tendon at each end, its fibres running from tendon to tendon. Below, one fibre enlarged: a long striped cell. A spike arriving at the junction makes the fibre shorten briefly, a twitch, and pulls on the tendons.">
      {E => {
        const out = [];
        out.push(<Units key="m">
          <MuscleBelly from={[12, 34]} to={[224, 36]} width={34} highlight={ink.neutral} highlightOpacity={0.12} fascicles={6} />
          <StriatedFibre x0={50} x1={190} y={96} r={7} pitch={3} />
        </Units>);
        out.push(<L key="z1" plain c={ink.axis} sw={1} dash="2 3" p={[[110, 46], [50, 88]]} />);
        out.push(<L key="z2" plain c={ink.axis} sw={1} dash="2 3" p={[[124, 46], [190, 88]]} />);
        out.push(<T key="te" x={4} y={12} a="start" c={ink.neutral}>tendon</T>);
        lead(out, 'tel', [18, 15], [20, 31]);
        out.push(<T key="mu" x={118} y={12} c={ink.neutral}>muscle</T>);
        out.push(<T key="te2" x={E - 2} y={12} a="end" c={ink.neutral}>tendon</T>);
        lead(out, 'te2l', [216, 15], [216, 32]);
        out.push(<T key="fi" x={120} y={120} c={ink.neutral}>one fibre, enlarged</T>);
        out.push(<L key="pullL" c={ink.adapted} sw={1.6} p={[[44, 96], [24, 96]]} />);
        out.push(<L key="pullR" c={ink.adapted} sw={1.6} p={[[196, 96], [216, 96]]} />);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic. The blue arrows on the fibre show it shortening: one spike at its junction gives one brief twitch.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- a spike on its way */

/** One spike at three moments on its way from the cord to the hand, at one laboratory's lowest normal speed. */
export function TravelFigure() {
  const v = constants.conductionFloor.value, len = choices.armLength.value, total = armTime * 1e3;
  const moments = [0, 0.5, 1].map(f => ({ d: len * f, t: total * f }));
  return <Figure id="travel">
    <Canvas max={236} height={150} label={`A spike travelling along one axon from the spinal cord to a muscle of the hand, drawn at three moments. At 0 milliseconds it is at the start; at ${moments[1].t.toFixed(1)} milliseconds it is ${moments[1].d.toFixed(1)} metres along; at ${moments[2].t.toFixed(1)} milliseconds it has gone the whole ${len} metres, at ${v} metres per second.`}>
      {E => {
        const out = [], left = 26, right = 214, x = d => left + (right - left) * d / len;
        moments.forEach(({ d, t }, i) => {
          const y = 12 + 40 * i, ay = y + 22;
          out.push(<T key={`t${i}`} x={2} y={y} a="start" c={ink.adapted}>{`after ${t.toFixed(1)} ms: ${d.toFixed(1)} m along`}</T>);
          out.push(<C key={`s${i}`} x={left - 6} y={ay} r={5} c={ink.line} fill={tone.tissue} sw={1.2} />);
          out.push(<L key={`a${i}`} plain c={ink.line} sw={2.2} p={[[left - 1, ay], [right, ay]]} />);
          out.push(<L key={`m${i}`} plain c={ink.line} sw={1.2} p={[[right, ay], [right + 6, ay - 4], [right, ay], [right + 6, ay + 4]]} />);
          const px = x(d), bump = Array.from({ length: 25 }, (_, k) => { const u = (k - 12) / 4; return [px + u * 3, ay - 10 * Math.exp(-u * u)]; });
          out.push(<L key={`b${i}`} plain c={ink.adapted} sw={2} p={bump} />);
        });
        out.push(<T key="cb" x={2} y={140} a="start" c={ink.muted}>cell body</T>);
        out.push(<T key="mu" x={E - 2} y={140} a="end" c={ink.muted}>at the muscle</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">{`Schematic; the blue bump is the spike, drawn at three moments. ${len} m from shoulder to hand is this page’s choice [choice]; ${v} m/s is one laboratory’s lowest normal speed for a motor nerve of the arm [source: `}<a href="#ref-cetiner">Çetiner Şeker and Bayrak 2026</a>{`]; the times are our arithmetic [ours].`}</p>
  </Figure>;
}

/** A block: pressure on a nerve stops spikes at one place; everything beyond it is silent, though it still works. */
export function BlockFigure() {
  return <Figure id="block">
    <Canvas max={236} height={128} label="A block, schematic. One axon runs from the spinal cord on the left to a muscle on the right. A weight presses on the nerve in the middle. Spikes, drawn as blue bumps, arrive from the left as far as the pressed place and no further; to the right of it nothing arrives, so the muscle stays still, although the axon beyond the block, the junction and the muscle all still work.">
      {E => {
        const out = [], y = 70, left = 14, right = 176, press = 100;
        out.push(<Units key="nv"><PeripheralNerve at={{ x: left, y }} length={right - left} r={6} fascicles={2} vessel={false} /></Units>);
        out.push(<Units key="mus"><MuscleBelly from={[right + 2, y]} to={[230, y + 1]} width={14} highlight={ink.neutral} highlightOpacity={0.15} /></Units>);
        // the weight pressing down, and the nerve narrowed under it
        out.push(<R key="wt" x={press - 12} y={30} w={24} h={20} c={ink.neutral} fill={tone.bone} sw={1.4} r={3} />);
        out.push(<L key="wtl" c={ink.text} sw={1.8} p={[[press, 50], [press, 61]]} />);
        out.push(<T key="pr" x={press} y={22} c={ink.text}>pressure</T>);
        [22, 46, 70].forEach((px, i) => {
          const bump = Array.from({ length: 21 }, (_, k) => { const u = (k - 10) / 3.4; return [px + u * 3, y - 9 - 9 * Math.exp(-u * u)]; });
          out.push(<L key={`b${i}`} plain c={ink.adapted} sw={1.8} p={bump} />);
        });
        out.push(<L key="go" c={ink.adapted} sw={1.4} p={[[20, y + 16], [88, y + 16]]} />);
        out.push(<T key="ok" x={14} y={y + 32} a="start" c={ink.adapted}>spikes arrive</T>);
        out.push(<T key="no" x={press + 8} y={y + 32} a="start" c={ink.muted}>nothing gets past</T>);
        out.push(<T key="bl" x={press} y={y + 50} c={ink.text}>the block</T>);
        lead(out, 'bll', [press, y + 40], [press, y + 8]);
        out.push(<T key="mu" x={E - 2} y={y - 18} a="end" c={ink.muted}>muscle, still</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic. Beyond the block nothing is broken: the rest of the axon, the junction and the muscle would all answer a signal that reached them. They simply get none.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- two ways to answer */

/** Look-up against a walk along the chain, on one new arm blocked at the root. */
export function TwoWaysFigure() {
  const t = j => world.baseLatency + world.stepLatency * (j - 1);
  // a new arm blocked at the root, without noise: links 1 to 4 answer on time, the root only with a faked reply
  const fresh = [t(1), t(2), t(3), t(4), world.directLatency];
  const records = [
    { times: [t(1), t(2), t(3), t(4), t(5)], answer: 'nothing' },
    { times: [t(1), t(2), t(3), t(4), world.directLatency], answer: 'root', near: true },
  ];
  const cells = (out, y, times, c, key, faked) => times.forEach((v, j) => {
    const x = 60 + 30 * j;
    out.push(<L key={`${key}${j}`} plain close c={c} sw={1.1} p={[[x, y], [x + 28, y], [x + 28, y + 16], [x, y + 16]]} />);
    out.push(<T key={`${key}t${j}`} x={x + 14} y={y + 12} c={faked && v === world.directLatency ? ink.warn : c}>{v.toFixed(1)}</T>);
  });
  return <Figure id="twoways">
    <Canvas max={236} height={262} label={`Two ways to answer, on one new arm whose block is at the root. The arm's five reply times, link 1 to link 5, are ${fresh.map(v => v.toFixed(1)).join(', ')} milliseconds. Look-up: two past records are shown with their times and their known answers; the record whose times are nearest to the new arm's is the one blocked at the root, so look-up answers the root. Walk the chain: the predicted time of each link is a window; walking out from the muscle, links 1 to 4 have a reply inside their window, the root's window is empty, so the walk answers the root.`}>
      {E => {
        const out = [];
        out.push(<T key="h" x={2} y={10} a="start" c={ink.text}>a new arm: reply times (ms)</T>);
        out.push(<T key="kl" x={54} y={26} a="end" c={ink.muted}>link</T>);
        [1, 2, 3, 4, 5].forEach(j => out.push(<T key={`k${j}`} x={60 + 30 * (j - 1) + 14} y={26} c={ink.muted}>{String(j)}</T>));
        cells(out, 32, fresh, ink.neutral, 'f', true);
        out.push(<T key="h1" x={2} y={70} a="start" c={ink.shared}>look-up: find the nearest past arm</T>);
        records.forEach((r, i) => {
          const y = 80 + 24 * i;
          out.push(<T key={`ra${i}`} x={2} y={y + 12} a="start" c={ink.muted}>{`record ${i + 1}`}</T>);
          cells(out, y, r.times, r.near ? ink.shared : ink.line, `r${i}`, true);
        });
        out.push(<T key="rn" x={2} y={142} a="start" c={ink.shared}>nearest: record 2, known answer root</T>);
        out.push(<T key="h2" x={2} y={170} a="start" c={ink.adapted}>walk the chain: is each reply on time?</T>);
        const x = v => 60 + 150 * v / 6.6;
        [1, 2, 3, 4, 5].forEach(j => {
          const y = 182 + 11 * (j - 1);
          out.push(<T key={`wn${j}`} x={54} y={y + 4} a="end" c={ink.muted}>{String(j)}</T>);
          out.push(<R key={`ww${j}`} x={x(t(j) - world.window)} y={y - 4} w={x(t(j) + world.window) - x(t(j) - world.window)} h={8} c={ink.adapted} fill={ink.adapted} o={0.14} dash="3 3" sw={1} r={1} />);
          const inside = Math.abs(fresh[j - 1] - t(j)) <= world.window;
          out.push(<Mark key={`wm${j}`} x={x(fresh[j - 1])} y={y} shape="circle" size={2.6} c={inside ? ink.adapted : ink.warn} hollow={!inside} />);
        });
        out.push(<T key="wr" x={2} y={252} a="start" c={ink.adapted}>first empty window: 5 → the root</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic numbers, random error left out. The look-up compares the new arm with past arms and copies the answer of the nearest; it needs no idea of how an arm is built. The walk needs no past arms; it needs the predicted times, which come from how the chain is built.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- reading a result */

/** How a score is printed: one dot per world, their mean, and half of a 95% t interval either side. */
export function IntervalFigure() {
  const r = arms.seen.chart_answered_400;
  return <Figure id="interval">
    <Canvas max={236} height={126} label={`How to read a score on this page, using look-up on yes or no as the example. Twenty dots, one for each simulated world, lie between ${acc(r.lo)} and ${acc(r.hi)}. Their mean is ${acc(r.mean)}. A stroke either side of the mean shows plus or minus ${acc(r.half)}, half of a 95% t interval: the range in which the mean over many more worlds would probably lie.`}>
      {E => {
        const out = [], left = 10, right = E - 10, lo = 0.75, hi = 0.95, x = v => left + (right - left) * (v - lo) / (hi - lo), y = 54;
        r.worlds.forEach((v, i) => out.push(<C key={`d${i}`} x={x(v)} y={y + 14 + (i % 3) * 5} r={2} c={ink.shared} fill={ink.shared} sw={0.6} />));
        out.push(<L key="ci" plain c={ink.text} sw={2} p={[[x(r.mean - r.half), y], [x(r.mean + r.half), y]]} />);
        out.push(<L key="ci1" plain c={ink.text} sw={2} p={[[x(r.mean - r.half), y - 5], [x(r.mean - r.half), y + 5]]} />);
        out.push(<L key="ci2" plain c={ink.text} sw={2} p={[[x(r.mean + r.half), y - 5], [x(r.mean + r.half), y + 5]]} />);
        out.push(<Mark key="m" x={x(r.mean)} y={y} shape="diamond" size={3.4} c={ink.text} />);
        out.push(<T key="ml" x={x(r.mean)} y={y - 24} c={ink.text}>{`mean ${acc(r.mean)}`}</T>);
        out.push(<T key="hl" x={x(r.mean)} y={y - 11} c={ink.muted}>{`± ${acc(r.half)}`}</T>);
        out.push(<T key="dl" x={left} y={14} a="start" c={ink.shared}>each dot: one world</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, 92], [right, 92]]} />);
        [0.75, 0.8, 0.85, 0.9, 0.95].forEach(v => {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[x(v), 92], [x(v), 95]]} />);
          out.push(<Tc key={`kt${v}`} x={x(v)} y={106} c={ink.axis} lo={1} hi={E - 1}>{v.toFixed(2).slice(1)}</Tc>);
        });
        out.push(<T key="al" x={right} y={118} a="end" c={ink.muted}>share of arms located</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">The example is look-up on yes/no over the 20 worlds of the final run [ours]. The bar is narrower than the spread of the dots: it is about the mean, not about one world.</p>
  </Figure>;
}
