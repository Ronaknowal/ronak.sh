import { Canvas, Figure, Key, L, Mark, R, T, Tc, ink, Units } from './CompShared.jsx';
import { Fly, Worm, ZebrafishLarva } from '../anatomy/ModelOrganisms.jsx';
import { Rodent } from '../anatomy/Rodent.jsx';
import { HumanFigure, Macaque } from '../anatomy/Primates.jsx';
import { CultureDish } from '../anatomy/CultureDish.jsx';
import { SpinalCordCross, cordPoint, rootPath } from '../anatomy/SpinalCordCross.jsx';
import { NerveCuff, PeripheralNerve } from '../anatomy/NerveCuff.jsx';
import { LowerLeg, legPoint } from '../anatomy/Leg.jsx';
import { MuscleSpindle, spindlePoint } from '../anatomy/MuscleSpindle.jsx';
import { NerveTerminal } from '../anatomy/Muscle.jsx';
import { place, smooth } from '../anatomy/geom.js';
import { line, tone } from '../anatomy/palette.js';
import { delays, fan, fanX, settings } from '../../../data/comparative-results.js';

/* Drawings of the lesson Comparative Neural Systems, Model Organisms and Translation.
 * Numbers marked [source] are typed from the papers named on the page; everything else is read
 * from comparative-results.js (the lesson's programs). */

export const f2 = v => v.toFixed(2);
const log = Math.log10;

/* ------------------------------------------------------------ D2 seven nervous systems */
export const ORGANISMS = [
  { name: 'worm, hermaphrodite', n: 302, text: '302' },
  { name: 'fly, adult brain', n: 139255, text: '139,255' },
  { name: 'zebrafish, adult', n: 1e7, text: 'about 10 million' },
  { name: 'mouse', n: 7e7, text: 'about 70 million' },
  { name: 'macaque', n: 6.4e9, text: '6.4 billion' },
  { name: 'human', n: 86e9, text: '86 billion' },
];
const SUP = { 2: '10²', 5: '10⁵', 8: '10⁸', 11: '10¹¹' };
export function OrganismFigure() {
  return <Figure id="ncomp-organisms">
    <Canvas label={`Neurons in six nervous systems on a scale of powers of ten: ${ORGANISMS.map(o => `${o.name}, ${o.text}`).join('; ')}.`} height={ORGANISMS.length * 30 + 52} max={320}>
      {E => {
        const out = [], left = 6, right = E - 8, x = n => left + (right - left) * (log(n) - 2) / 9;
        ORGANISMS.forEach((o, i) => {
          const y = 12 + i * 30;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.neutral}>{o.name}</T>);
          out.push(<Mark key={`m${i}`} x={x(o.n)} y={y + 9} shape="circle" size={3.6} c={o.name === 'human' ? ink.person : ink.animal} />);
          const lw = o.text.length * 6.2;
          const lx = x(o.n) + 7 + lw < right ? x(o.n) + 7 : x(o.n) - 7 - lw;
          out.push(<T key={`v${i}`} x={lx} y={y + 13} a="start" c={ink.text}>{o.text}</T>);
        });
        const ay = 12 + ORGANISMS.length * 30;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
        [2, 5, 8, 11].forEach(p => {
          out.push(<L key={`k${p}`} plain c={ink.axis} sw={1.2} p={[[x(10 ** p), ay], [x(10 ** p), ay + 3]]} />);
          out.push(<Tc key={`t${p}`} x={x(10 ** p)} y={ay + 15} c={ink.axis} lo={1} hi={E - 1}>{SUP[p]}</Tc>);
        });
        out.push(<T key="al" x={right} y={ay + 30} a="end" c={ink.muted}>neurons (steps of 1,000 times)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D3 two rules for neurons */
export function NeuronRulesFigure() {
  const N = delays.neurons, human = 86e9;
  const rodent = n => 35 * (n / human) ** N.rodent_exponent, primate = n => 1.5 * (n / human) ** N.primate_exponent;
  const back = N.rodent_rule_neurons_at_1_5_kg;
  const NLO = 2e9, NHI = 1.6e11, KLO = 0.1, KHI = 60;
  // the part of a rule's line inside the plot: neurons where the mass leaves [KLO, KHI]
  const clip = (rule, k0, ex) => { const at = kg => human * (kg / k0) ** (1 / ex); return [Math.max(NLO, at(KLO)), Math.min(NHI, at(KHI))].map(n => [n, rule(n)]); };
  return <Figure id="ncomp-neurons">
    <Canvas label={`Brain mass against number of neurons, both on scales of powers of ten. The rodent rule rises with exponent ${N.rodent_exponent.toFixed(2)} and reaches 35 kilograms at 86 billion neurons. The primate rule rises with exponent ${N.primate_exponent.toFixed(2)} and reaches 1.5 kilograms at 86 billion neurons, where the human brain lies. Along the rodent rule a 1.5 kilogram brain holds ${(back / 1e9).toFixed(1)} billion neurons.`} height={210} max={320}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 8, bottom = 150;
        const x = n => left + (right - left) * (log(n) - log(NLO)) / (log(NHI) - log(NLO)), y = kg => bottom - (bottom - top) * (log(kg) - log(KLO)) / (log(KHI) - log(KLO));
        [0.1, 1, 10].forEach(kg => {
          out.push(<L key={`gy${kg}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(kg)], [right, y(kg)]]} />);
          out.push(<T key={`ty${kg}`} x={left - 4} y={y(kg) + 3.5} a="end" c={ink.axis}>{kg < 1 ? '0.1' : String(kg)}</T>);
        });
        out.push(<L key="rod" plain c={ink.animal} sw={2} p={clip(rodent, 35, N.rodent_exponent).map(([n, kg]) => [x(n), y(kg)])} />);
        out.push(<L key="pri" plain c={ink.person} sw={2} dash="6 4" p={clip(primate, 1.5, N.primate_exponent).map(([n, kg]) => [x(n), y(kg)])} />);
        out.push(<L key="bkl" plain c={ink.rule} sw={1} dash="2 3" p={[[x(back) + 5, y(1.5)], [x(human) - 6, y(1.5)]]} />);
        out.push(<Mark key="h" x={x(human)} y={y(1.5)} shape="circle" size={4} c={ink.person} />);
        out.push(<Mark key="r35" x={x(human)} y={y(35)} shape="square" size={3.6} c={ink.animal} hollow />);
        out.push(<Mark key="bk" x={x(back)} y={y(1.5)} shape="diamond" size={3.2} c={ink.rule} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        [[1e10, '10'], [1e11, '100']].forEach(([n, t]) => {
          out.push(<L key={`k${n}`} plain c={ink.axis} sw={1.2} p={[[x(n), bottom], [x(n), bottom + 3]]} />);
          out.push(<Tc key={`t${n}`} x={x(n)} y={bottom + 15} c={ink.axis} lo={1} hi={E - 1}>{t}</Tc>);
        });
        out.push(<T key="xl" x={right} y={bottom + 31} a="end" c={ink.muted}>neurons (billions)</T>);
        out.push(<T key="yl" x={2} y={bottom + 47} a="start" c={ink.muted}>upright scale: brain mass (kg)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'rodent rule: 10 times the neurons, 35 times the mass', c: ink.animal, line: true },
      { name: 'primate rule: 10 times the neurons, 11 times the mass', c: ink.person, line: true, dash: '6 4' },
      { name: 'the human brain: 86 billion neurons, 1.5 kg', c: ink.person, shape: 'circle' },
      { name: 'the rodent rule at 86 billion neurons: 35 kg', c: ink.animal, shape: 'square', hollow: true },
      { name: `the rodent rule at 1.5 kg: ${(back / 1e9).toFixed(1)} billion neurons`, c: ink.rule, shape: 'diamond' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------ D4 dish, animal, person */
export function ChainFigure() {
  // Example values in log10, chosen for the drawing: the mouse in its body at 0, a shift of +0.25
  // in the dish; the person 0.6 above the mouse; the person's tissue in a dish carries a shift of
  // +0.28 (shared with the mouse to within 0.03).
  const m = 0, md = 0.25, p = 0.6, pd = 0.88, est = pd - (md - m);
  return <Figure id="ncomp-chain">
    <Canvas label="Four values on an upright scale of the logarithm of a quantity. Left, the mouse: its value in the body and, higher, in a dish; the difference is the preparation shift. Right, the person: the value in a dish of human tissue, and lower, the dish value minus the mouse's shift, which lands close to the person's true value. The gap that remains is the part of the shift the mouse and the person do not share." height={200} max={300}>
      {E => {
        const out = [], top = 14, bottom = 170, y = v => bottom - (bottom - top) * (v + 0.1) / 1.1;
        const xm = E * 0.28, xp = E * 0.72;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[8, top], [8, bottom]]} />);
        out.push(<T key="axl" x={14} y={top + 2} a="start" c={ink.muted}>log of the quantity</T>);
        out.push(<T key="mh" x={xm} y={bottom + 18} c={ink.animal}>mouse</T>);
        out.push(<T key="ph" x={xp} y={bottom + 18} c={ink.person}>person</T>);
        out.push(<Mark key="m" x={xm} y={y(m)} shape="circle" size={4} c={ink.animal} />);
        out.push(<T key="ml" x={xm + 8} y={y(m) + 4} a="start" c={ink.animal}>body</T>);
        out.push(<Mark key="md" x={xm} y={y(md)} shape="square" size={3.6} c={ink.animal} hollow />);
        out.push(<T key="mdl" x={xm + 8} y={y(md) + 4} a="start" c={ink.animal}>dish</T>);
        out.push(<L key="ms" c={ink.rule} sw={1.6} p={[[xm - 8, y(m) - 4], [xm - 8, y(md) + 4]]} />);
        out.push(<T key="msl" x={xm - 13} y={(y(m) + y(md)) / 2 + 4} a="end" c={ink.rule}>shift</T>);
        out.push(<Mark key="pd" x={xp} y={y(pd)} shape="square" size={3.6} c={ink.person} hollow />);
        out.push(<T key="pdl" x={xp + 8} y={y(pd) + 4} a="start" c={ink.person}>dish</T>);
        out.push(<L key="ps" c={ink.rule} sw={1.6} p={[[xp - 8, y(pd) + 4], [xp - 8, y(est) - 4]]} />);
        out.push(<T key="psl" x={xp - 13} y={(y(pd) + y(est)) / 2 + 4} a="end" c={ink.rule}>minus the mouse’s shift</T>);
        out.push(<Mark key="pe" x={xp} y={y(est)} shape="diamond" size={3.4} c={ink.rule} />);
        out.push(<T key="pel" x={xp + 8} y={y(est) + 4} a="start" c={ink.rule}>estimate</T>);
        out.push(<Mark key="pt" x={xp} y={y(p)} shape="circle" size={4} c={ink.person} />);
        out.push(<T key="ptl" x={xp} y={y(p) + 20} a="middle" c={ink.person}>true value</T>);
        // where each value is measured: a body or a dish
        out.push(...icon('mouse', xm + 63, y(m) - 2, ink.animal, 'im', 2.2), ...icon('dish', xm + 50, y(md), ink.animal, 'id', 1.4));
        out.push(...icon('dish', xp + 50, y(pd), ink.person, 'ipd', 1.4, { slice: 'cortex' }), ...icon('person', xp - 27, y(p) - 3, ink.person, 'ip', 1.5));
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D5 the lever arm */
const MASS_TICKS = [['mouse', 0.025], ['rat', 0.3], ['dog', 25], ['person', 70]];
function FanPanel({ design, colour, label }) {
  const [x0, x1] = fanX, lines = fan.map(row => row[design]);
  return <Canvas label={label} height={164} max={320}>
    {E => {
      const out = [], left = 34, right = E - 10, top = 16, bottom = 112, lim = 0.7;
      const x = v => left + (right - left) * (v - x0) / (x1 - x0), y = v => bottom - (bottom - top) * (Math.max(-lim, Math.min(lim, v)) + lim) / (2 * lim);
      [[-log(4), '÷4'], [-log(2), '÷2'], [0, '1'], [log(2), '×2'], [log(4), '×4']].forEach(([v, t]) => {
        out.push(<L key={`g${t}`} plain c={ink.axis} sw={v === 0 ? 1.2 : 0.8} dash={v === 0 ? undefined : '2 4'} p={[[left, y(v)], [right, y(v)]]} />);
        out.push(<T key={`t${t}`} x={left - 4} y={y(v) + 3.5} a="end" c={ink.axis}>{t}</T>);
      });
      lines.forEach(([a, b], i) => out.push(<L key={`l${i}`} plain c={colour} sw={1.1} p={[[x(x0), y(a)], [x(x1), y(b)]]} />));
      out.push(<T key="name" x={left + 4} y={top - 4} a="start" c={colour}>{design.replace('+', ' + ')}</T>);
      MASS_TICKS.forEach(([n, m]) => {
        const xv = x(log(m));
        out.push(<L key={`k${n}`} plain c={ink.axis} sw={1.2} p={[[xv, bottom], [xv, bottom + 3]]} />);
        out.push(<Tc key={`n${n}`} x={xv} y={bottom + (n === 'person' ? 28 : 15)} a={n === 'mouse' ? 'start' : 'middle'} c={n === 'person' ? ink.person : ink.axis} lo={left - 2} hi={E - 1}>{n}</Tc>);
      });
      out.push(<T key="xl" x={left} y={bottom + 44} a="start" c={ink.muted}>body mass (log scale)</T>);
      return out;
    }}
  </Canvas>;
}
export function FanFigure() {
  const spread = fanMedian;
  return <Figure id="ncomp-fan">
    <FanPanel design="mouse+rat" colour={ink.rule} label={`Thirty quantities of the size kind, each fitted with a line through the mouse and the rat, drawn as how far the line is from the true rule, from the mouse to the person. The lines fan out widely at the person: the median line misses there by a factor of ${f2(spread('mouse+rat'))}.`} />
    <FanPanel design="mouse+dog" colour={ink.animal} label={`The same thirty quantities with a line through the mouse and the dog. At the person the median line misses by a factor of ${f2(spread('mouse+dog'))}.`} />
    <p className="ncomp-caption-note">Each line is one made-up quantity of the size kind (seeds and settings in draws.py), drawn as the fitted line divided by the true rule, so a perfect line would lie on 1. Lines are cut at ×4 and ÷4.</p>
  </Figure>;
}
/** Median, over the thirty lines, of how far the line misses at the person (a factor). */
export function fanMedian(design) {
  const ends = fan.map(row => Math.abs(row[design][1])).sort((a, b) => a - b), h = ends.length / 2;
  return 10 ** (ends.length % 2 ? ends[Math.floor(h)] : (ends[h - 1] + ends[h]) / 2);
}
export const SPECIES = settings.species;

/* ------------------------------------------------------------ drawings of the objects
 * Schematic icons and diagrams of the reflex, the models and the dish.  Blue is an animal or a
 * dish, amber the person, rose a rule, violet the device.  Containers holding a label are paths. */

const oval = (cx, cy, rx, ry = rx, n = 36) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos(2 * Math.PI * i / n), cy + ry * Math.sin(2 * Math.PI * i / n)]);
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const Shape = ({ p, c = ink.line, fill = ink.fill, o, sw = 1.3, dash }) => <L plain close p={p} c={c} fill={fill} o={o} sw={sw} dash={dash} />;
const Caption = ({ children }) => <figcaption className="ncomp-caption-note">{children}</figcaption>;
const DEVICE = ink.violet;

/* Each organism's extent in its own frame (see the anatomy kit): [x0, y0, x1, y1]. */
const EXTENT = {
  worm: [-3, -8, 103, 8], fly: [-2, -18, 106, 31], fish: [-2, -12, 108, 12], mouse: [-1, -36, 180, 1],
  macaque: [-5, -63, 45, 17], person: [-22, -100, 22, 0], dish: [-20, -12.4, 20, 7.2],
};
/** An organism (or a dish of tissue) drawn with the anatomy kit, fitted into a box about 18 s wide
 *  and 14 s tall centred on (x, y), its outline in colour `c`.  Returns an array of elements. */
export function icon(kind, x, y, c, key, s = 1, { slice } = {}) {
  const e = EXTENT[kind];
  if (!e) return [];
  const k = Math.min(18 * s / (e[2] - e[0]), 14 * s / (e[3] - e[1]));
  const at = { x: x - k * (e[0] + e[2]) / 2, y: y - k * (e[1] + e[3]) / 2, scale: k };
  const el = {
    worm: <Worm at={at} stroke={c} />, fly: <Fly at={at} stroke={c} />, fish: <ZebrafishLarva at={at} stroke={c} />,
    mouse: <Rodent at={at} species="mouse" stroke={c} />, macaque: <Macaque at={at} stroke={c} />, person: <HumanFigure at={at} stroke={c} />,
    dish: <CultureDish at={at} glass={c} slice={slice ?? 'mouse'} />,
  }[kind];
  return [<Units key={key}>{el}</Units>];
}

/** Section 1: what each model is for, with its count. */
const MODELS = [
  ['worm', 'worm (C. elegans)', '302 or 385 · all wiring traced'],
  ['fly', 'fly', '139,255 · wiring of a reflex'],
  ['fish', 'zebrafish, larva', '10 million · see-through larva'],
  ['mouse', 'mouse', '70 million · cell-type tools'],
  ['macaque', 'macaque', '6.4 billion · skilled arm use'],
  ['dish', 'human tissue', '86 billion · human cells'],
];
export function ModelsFigure() {
  return <Figure id="ncomp-models">
    <Canvas max={236} height={MODELS.length * 40 + 4} label={`Six models, each drawn small, from the side, with its count of neurons and what it is best for: ${MODELS.map(m => `${m[1]}, ${m[2].replace('·', ':')}`).join('; ')}. The worm, the fly, the zebrafish larva, the mouse and a sitting macaque are drawn whole; human tissue is a slice of cortex in a dish.`}>
      {() => {
        const out = [];
        MODELS.forEach(([kind, name, text], i) => {
          const y = 20 + 40 * i, c = kind === 'dish' ? ink.person : ink.animal;
          out.push(...icon(kind, 23, y, c, `i${i}`, 2.35, { slice: 'cortex' }));
          out.push(<T key={`n${i}`} x={50} y={y - 3} a="start" c={ink.text} b>{name}</T>);
          out.push(<T key={`t${i}`} x={50} y={y + 10} a="start" c={ink.neutral}>{text}</T>);
        });
        return out;
      }}
    </Canvas>
    <Caption>Not to scale: a worm is about 1 mm long, a fly 2.5 mm, a larva 4 mm. Counts are of neurons in the adult [source: as in the paragraph above; for the zebrafish the adult count, though the larva is the one that is transparent; for human tissue the count of the whole brain the tissue comes from]. The second phrase is what the paragraph below asks of each.</Caption>
  </Figure>;
}

/** Section 2: the stretch reflex in its six parts, and what the device replaces. */
export function ReflexLoopFigure() {
  const m = delays.parts['mouse-sized, 25 g'], b = delays.parts['70 kg'];
  const rows = [['1', 'sensing', 'sensing', '0'], ['2', 'conduction', 'nerve conduction', '0.30'], ['3', 'synapse', 'synaptic', '0'], ['4', 'junction', 'neuromuscular junction', '0'], ['5', 'muscle delay', 'electromechanical', '0.21'], ['6', 'force', 'force generation', '0.20']];
  return <Figure id="ncomp-reflex">
    <Canvas max={236} height={350} label={`Schematic, not to scale. A lower leg seen from the side with its calf muscle, a muscle spindle in it, the nerve to the spinal cord, drawn cut across, and a device on the nerve near the muscle. The stretch reflex of the calf muscle in six parts, in the paper's order: 1 sensing in the muscle spindle, 2 nerve conduction up the sensory fibre to the spinal cord and back down the motor axon, 3 the synapse in the spinal cord, 4 the junction between nerve and muscle, 5 the muscle's electromechanical delay, 6 force generation. Parts 1 to 3 the device replaces: ${f2(m.replaced)} milliseconds at 25 grams, ${f2(b.replaced)} at 70 kilograms. Parts 4 to 6 it still waits for: ${f2(m.inherited)} and ${f2(b.inherited)} milliseconds. ${rows.map(r => `${r[1]}: ${f2(m.parts[r[2]])} and ${f2(b.parts[r[2]])} milliseconds, ${r[3] === '0' ? 'the same at every size' : `growing as M to the power ${r[3]}`}`).join('; ')}.`}>
      {() => {
        const out = [];
        // the spinal cord cut across, its right roots joining into the spinal nerve
        const cord = { x: 34, y: 72, scale: 0.6 }, leg = { x: 178, y: 36, scale: 2.6 };
        out.push(<Units key="cord"><SpinalCordCross at={cord} roots="right" nerve={18} motorNeurons={4} active={0} motorColour={ink.text} /></Units>);
        out.push(<T key="lcord" x={4} y={106} a="start" c={ink.muted}>spinal cord</T>);
        // the nerve from the cord to the back of the knee, then into the calf
        const N = [cordPoint('nerveEnd', cord, { nerve: 18 }), [108, 52], [136, 30], [162, 14], [184, 7], [190, 14], [191, 24], legPoint('popliteal', leg)];
        out.push(<Units key="leg"><LowerLeg at={leg} muscleColour={ink.neutral} /></Units>);
        out.push(<Units key="nerve"><PeripheralNerve points={N} r={2.6} fascicles={2} vessel={false} /></Units>);
        const offs = (pts, o) => pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], n = Math.hypot(dx, dy) || 1; return [q[0] + o * dy / n, q[1] - o * dx / n]; });
        const sens = offs(N, 0.9), mot = offs(N, -0.9);
        // the spindle in the calf muscle, and the junction on it
        const sp = { x: 192.6, y: 76, scale: 0.42, rotate: -96 }, ia = spindlePoint('ia', sp), jn = [191.4, 48];
        out.push(<Units key="sp"><MuscleSpindle at={sp} iaColour={ink.text} /></Units>);
        const cordIn = rootPath('dorsal', cord, { nerve: 18 }), cordOut = rootPath('ventral', cord, { index: 0, nerve: 18 }), mn = cordPoint('motorNeuron', cord, { index: 0 });
        const sensPath = [ia, [186.6, 58], [188, 42], ...sens.slice().reverse(), ...cordIn.slice(1), [mn[0] - 1.2, mn[1] - 2.2]];
        const motPath = [...cordOut, ...mot.slice(1), [192.4, 40], [jn[0] + 0.6, jn[1] - 6]];
        out.push(<Units key="fibres"><g>
          <path d={smooth(sensPath)} fill="none" stroke={ink.text} {...line(1.1)} />
          <path d={smooth(motPath)} fill="none" stroke={ink.neutral} strokeDasharray="3 1.6" {...line(1.1)} />
          <g transform={`translate(${jn[0]} ${jn[1]}) scale(0.6)`}><NerveTerminal from={[1, -11]} bare={[1, -7]} surface={0} x0={-4} x1={5} boutons={4} stroke={ink.text} /></g>
        </g></Units>);
        // the device: a cuff on the motor nerve near the muscle, wired to a small implanted stimulator
        out.push(<Units key="dev"><g>
          <NerveCuff at={{ x: 160, y: 15.2, rotate: -28 }} r={2.6} length={11} contacts={2} lead={0.01} contactColour={DEVICE} silicone={DEVICE} />
          <path d={smooth([[157.6, 11], [150, 6], [136, 8], [126, 12]])} fill="none" stroke={DEVICE} {...line(1)} />
          <path d="M100 6h22a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-22a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4Z" fill={DEVICE} fillOpacity={0.22} stroke={DEVICE} {...line(1.1)} />
          <path d="M113 20v2.4h8v-2.4" fill="none" stroke={DEVICE} {...line(0.9)} />
        </g></Units>);
        out.push(<T key="ldev" x={92} y={17} a="end" c={DEVICE} b>device</T>);
        // force: the muscle pulls the heel up
        out.push(<L key="force" c={ink.text} sw={1.8} p={[[212, 158], [212, 126]]} />);
        // labels and their leaders
        const lab = (key, text, x, y, to, a = 'start', bold = true) => {
          if (to) out.push(<L key={`${key}l`} plain c={ink.axis} sw={1} p={[to[1], to[0]]} />);
          out.push(<T key={key} x={x} y={y} a={a} c={bold ? ink.text : ink.muted} b={bold}>{text}</T>);
        };
        lab('d2a', '2 sensory fibre', 4, 40, [[108, 50.4], [98, 38]]);
        lab('d2b', '2 motor axon', 86, 82, [[114, 49.4], [110, 72]]);
        lab('d3', '3 synapse', 80, 100, [[mn[0] + 1.4, mn[1] + 1.6], [84, 91]]);
        lab('d4', '4 junction', 92, 116, [[jn[0] - 2, jn[1] + 0.8], [156, 111]]);
        lab('d1', '1 spindle', 92, 130, [[189.6, 80], [150, 126]]);
        lab('lmus', 'calf muscle', 92, 144, [[194, 92], [162, 140]], 'start', false);
        lab('d5', '5', 214, 70, null);
        lab('d6', '6', 219, 146, null);
        // the six parts
        const head = 190, col = [140, 186], rule = 192;
        out.push(<T key="h0" x={2} y={head} a="start" c={ink.muted}>part</T>, <T key="h1" x={col[0]} y={head} a="end" c={ink.muted}>25 g</T>, <T key="h2" x={col[1]} y={head} a="end" c={ink.muted}>70 kg</T>, <T key="h3" x={rule} y={head} a="start" c={ink.muted}>power</T>);
        const row = (y, name, v1, v2, g, c, bold, k) => {
          out.push(<T key={`a${k}`} x={2} y={y} a="start" c={c} b={bold}>{name}</T>, <T key={`b${k}`} x={col[0]} y={y} a="end" c={c} b={bold}>{v1}</T>, <T key={`c${k}`} x={col[1]} y={y} a="end" c={c} b={bold}>{v2}</T>);
          if (g) out.push(<T key={`g${k}`} x={rule} y={y} a="start" c={ink.muted}>{g}</T>);
        };
        row(206, 'device replaces', f2(m.replaced), f2(b.replaced), '', DEVICE, true, 'r');
        rows.slice(0, 3).forEach((r, i) => row(220 + 14 * i, `${r[0]} ${r[1]}`, f2(m.parts[r[2]]), f2(b.parts[r[2]]), r[3], ink.neutral, false, `p${i}`));
        row(270, 'still waits for', f2(m.inherited), f2(b.inherited), '', ink.text, true, 's');
        rows.slice(3).forEach((r, i) => row(284 + 14 * i, `${r[0]} ${r[1]}`, f2(m.parts[r[2]]), f2(b.parts[r[2]]), r[3], ink.neutral, false, `q${i}`));
        out.push(<L key="sum" plain c={ink.axis} sw={1} p={[[2, 332], [234, 332]]} />);
        row(345, 'whole reflex (ms)', f2(m.total), f2(b.total), '', ink.text, true, 't');
        return out;
      }}
    </Canvas>
    <Caption>Schematic, not to scale. The numbers 1 to 6 follow the signal in the paper’s order: from the spindle in the muscle up the sensory fibre (2), across the synapse in the spinal cord (3), down the motor axon (2 again) to the junction (4), and into the muscle (5) until it pulls (6). Times in ms by More and Donelan’s rules [source: <a href="#ref-more">More and Donelan 2018</a>; ours: the arithmetic]; the last column is the exponent b of body mass M in each part’s rule, and 0 means the same at every size. The device (violet) senses the stumble and stimulates the motor nerve near the muscle, through a cuff round the nerve wired to a small implanted stimulator, so it takes the place of parts 1 to 3 and still waits for 4 to 6. The sensory fibre is drawn solid and the motor axon dashed; both run in the same nerve. The spindle and the junction are drawn far larger than they are, and the cord's roots in the plane of the cut.</Caption>
  </Figure>;
}

/** Section 6: the four measurements, as bodies and dishes. */
export function DishBodyFigure() {
  return <Figure id="ncomp-dish">
    <Canvas max={236} height={184} label="Schematic. Left, the mouse, drawn from the side: measured in its body, and in a slice of its brain in a dish; the difference is the preparation shift. Right, the person, drawn standing: tissue removed in surgery, a block of cortex, is measured in a dish; the person's own body is the value wanted. A dashed arrow between the two bodies is the person's own departure from the mouse.">
      {() => {
        const out = [], xm = 56, xp = 178;
        out.push(<T key="hm" x={xm} y={12} c={ink.animal} b>mouse</T>, <T key="hp" x={xp} y={12} c={ink.person} b>person</T>);
        out.push(...icon('mouse', xm, 38, ink.animal, 'mb', 2.6));
        out.push(...icon('person', xp, 34, ink.person, 'pb', 2.6));
        out.push(<T key="lmb" x={xm} y={64}>in the body</T>, <T key="lpb" x={xp} y={64}>in the body</T>);
        out.push(<L key="dep" c={ink.rule} sw={1.4} dash="4 3" p={[[xm + 26, 34], [xp - 16, 34]]} />);
        out.push(<T key="ldep" x={118} y={26} c={ink.rule}>own departure</T>);
        out.push(<L key="am" c={ink.animal} sw={1.5} p={[[xm, 70], [xm, 112]]} />, <L key="ap" c={ink.person} sw={1.5} p={[[xp, 70], [xp, 112]]} />);
        out.push(<T key="lam" x={xm + 6} y={88} a="start" c={ink.muted}>slice</T>, <T key="lap" x={xp + 6} y={88} a="start" c={ink.muted}>surgery</T>);
        out.push(...icon('dish', xm, 124, ink.animal, 'md', 2.2));
        out.push(...icon('dish', xp, 124, ink.person, 'pd', 2.2, { slice: 'cortex' }));
        out.push(<T key="lmd" x={xm} y={146}>in a dish</T>, <T key="lpd" x={xp} y={146}>in a dish</T>);
        out.push(<T key="ls1" x={xm} y={162} c={ink.rule}>shift: measured</T>, <T key="ls2" x={xp} y={162} c={ink.rule}>shift: assumed</T>);
        out.push(<T key="ls3" x={xp} y={177} c={ink.muted}>= the mouse’s</T>);
        return out;
      }}
    </Canvas>
    <Caption>The mouse can be measured in both places, so its preparation shift is known. The person can be measured only in the dish; the value wanted is the body’s. The correction subtracts the mouse’s shift from the person’s dish value, which is right only if the two share the shift. The four places are the four points of the next drawing.</Caption>
  </Figure>;
}
