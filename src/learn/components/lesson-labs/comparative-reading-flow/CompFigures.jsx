import { Canvas, Figure, Key, L, Mark, R, T, Tc, ink } from './CompShared.jsx';
import { delays, fan, fanX, settings } from '../../../data/comparative-results.js';

/* Drawings of the lesson Comparative Neural Systems, Model Organisms and Translation.
 * Numbers marked [source] are typed from the papers named on the page; everything else is read
 * from comparative-results.js (the lesson's programs). */

export const f2 = v => v.toFixed(2);
const log = Math.log10;

/* ------------------------------------------------------------ D1 the towing tank */
export function TankFigure() {
  return <Figure id="ncomp-tank">
    <Canvas label="A long towing tank. A model hull at one twentieth of full size is pulled along the water by a carriage. Above it, drawn faintly at a smaller scale, the full-size boat. Three parts of the drag are labelled: the paint's grip on the water, the same per square metre at any size; the bow wave, which carries to the full boat by a scaling rule; and a model from another yard, which follows that yard's own rule." height={210} max={320}>
      {E => {
        const out = [], w = E - 8, x0 = 4, water = 124;
        out.push(<T key="t1" x={x0} y={12} a="start" c={ink.muted}>the full boat (20 times longer)</T>);
        const boat = [[x0 + 10, 32], [x0 + w * 0.78, 32], [x0 + w * 0.9, 20], [x0 + w * 0.92, 20], [x0 + w * 0.84, 46], [x0 + 18, 46]];
        out.push(<L key="boat" plain close c={ink.person} fill={ink.person} o={0.12} sw={1.4} p={boat} />);
        out.push(<L key="car" plain c={ink.line} sw={1.4} p={[[x0, 70], [x0 + w, 70]]} />);
        out.push(<T key="t2" x={x0} y={64} a="start" c={ink.muted}>carriage rail</T>);
        out.push(<L key="tow" plain c={ink.line} sw={1.2} p={[[x0 + w * 0.62, 70], [x0 + w * 0.62, 112]]} />);
        const hx = x0 + w * 0.36, hw = w * 0.3;
        out.push(<L key="hull" plain close c={ink.animal} fill={ink.animal} o={0.25} sw={1.6} p={[[hx, 112], [hx + hw * 0.82, 112], [hx + hw, 104], [hx + hw * 0.88, 128], [hx + 8, 128]]} />);
        out.push(<T key="t3" x={x0 + w * 0.62 - 6} y={100} a="end" c={ink.animal}>model hull, 1:20</T>);
        out.push(<L key="water" plain c={ink.axis} sw={1.4} p={[[x0, water], [hx + hw * 0.86, water], [hx + hw * 0.93, water - 6], [hx + hw, water], [x0 + w, water]]} />);
        out.push(<L key="tank" plain c={ink.axis} sw={1.4} p={[[x0, water - 10], [x0, 140], [x0 + w, 140], [x0 + w, water - 10]]} />);
        const rows = [
          ['paint: the same per m² at any size', 0],
          ['bow wave: carries by a scaling rule', 0],
          ['another yard’s model: its own rule', 0],
        ];
        rows.forEach(([a], i) => {
          out.push(<T key={`r${i}`} x={x0 + 2} y={156 + i * 19} a="start" c={ink.text}>{`· ${a}`}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D2 seven nervous systems */
export const ORGANISMS = [
  { name: 'worm, hermaphrodite', n: 302, text: '302' },
  { name: 'fly, brain (2022 quote)', n: 1e5, text: 'about 100,000' },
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
