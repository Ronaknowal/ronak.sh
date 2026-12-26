import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, Tc, ink } from './CompShared.jsx';
import { examples, settings, table } from '../../../data/comparative-results.js';

/* Labs of the lesson Comparative Neural Systems, Model Organisms and Translation.
 * The reflex lab runs the arithmetic of delays.py (More & Donelan's Table 1, typed below and
 * compared with delays.json by the lesson's check).  The bench lab shows saved example
 * quantities from draws.py and, beside them, the cells of the final run (results.json), so a lab
 * and the table beside it cannot differ. */

const log = Math.log10;

/* ------------------------------------------------------------ the reflex by parts */
export const TABLE1 = [ // name, coefficient (ms), exponent; does a stimulator replace it?
  ['sensing', 0.6, 0, true], ['nerve conduction', 5.3, 0.30, true], ['synaptic', 0.7, 0, true],
  ['neuromuscular junction', 0.9, 0, false], ['electromechanical', 4.3, 0.21, false], ['force generation', 17.6, 0.20, false],
];
export const reflex = M => {
  const parts = TABLE1.map(([name, a, b, replaced]) => ({ name, ms: a * M ** b, replaced }));
  const total = parts.reduce((s, p) => s + p.ms, 0), replaced = parts.filter(p => p.replaced).reduce((s, p) => s + p.ms, 0);
  return { parts, total, replaced, inherited: total - replaced, nerveShare: parts[1].ms / total };
};
const PART_STYLE = [[ink.animal, 0.9], [ink.animal, 0.55], [ink.animal, 0.3], [ink.walk, 0.75], [ink.walk, 0.45], [ink.walk, 0.2]];
const STEPS = 41, massAt = i => 10 ** (-2.30103 + (i / (STEPS - 1)) * 6);
const massText = M => (M < 1 ? `${(M * 1000).toPrecision(2).replace(/\.0+$/, '')} g` : M < 100 ? `${M.toPrecision(2)} kg` : `${Math.round(M).toLocaleString('en-US')} kg`);

function ReflexBars({ rows }) {
  const label = rows.map(r => `${r.name}: total ${r.d.total.toFixed(1)} milliseconds, of which ${r.d.replaced.toFixed(1)} in sensing, nerve conduction and the synapse`).join('. ');
  return <Canvas label={`The fastest stretch reflex split into six parts, for two body masses. ${label}.`} height={rows.length * 46 + 44} fit max={320}>
    {E => {
      const out = [], left = 6, right = E - 10, x = v => left + (right - left) * Math.min(1, v / 200);
      rows.forEach((r, i) => {
        const y = 4 + i * 46;
        out.push(<T key={`n${i}`} x={left} y={y + 11} a="start" c={ink.text}>{`${r.name}: ${r.d.total.toFixed(1)} ms`}</T>);
        let at = 0;
        r.d.parts.forEach((p, j) => {
          out.push(<R key={`p${i}${j}`} x={x(at)} y={y + 17} w={x(at + p.ms) - x(at)} h={13} c={ink.ground} fill={PART_STYLE[j][0]} o={PART_STYLE[j][1]} sw={0.8} r={0} />);
          at += p.ms;
        });
        out.push(<L key={`cut${i}`} plain c={ink.text} sw={1.6} p={[[x(r.d.replaced), y + 14], [x(r.d.replaced), y + 33]]} />);
        out.push(<Tc key={`rv${i}`} x={x(r.d.replaced) + 4} y={y + 43} a="start" c={ink.animal} lo={1} hi={E - 1}>{`replaced: ${r.d.replaced.toFixed(1)} ms`}</Tc>);
      });
      const ay = 4 + rows.length * 46 + 4;
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      [0, 50, 100, 150, 200].forEach(t => {
        out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
        out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 15} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
      });
      out.push(<T key="al" x={right} y={ay + 31} a="end" c={ink.muted}>milliseconds</T>);
      return out;
    }}
  </Canvas>;
}

export function ReflexLab() {
  const [step, setStep] = useState(33);
  const M = massAt(step), mouse = reflex(0.025), d = reflex(M);
  return <FlowLab id="ncomp-reflex-lab" label="One reflex by parts, carried from a mouse-sized mammal to any body mass">
    <ReflexBars rows={[{ name: 'mouse-sized, 25 g', d: mouse }, { name: `chosen, ${massText(M)}`, d }]} />
    <Key items={TABLE1.map(([name], j) => ({ name: `${name}${j < 3 ? ' (replaced)' : ''}`, shape: 'square', c: PART_STYLE[j][0] }))} />
    <FlowControls>
      <FlowSlider name="Body mass (log scale)" value={step} min={0} max={STEPS - 1} step={1} onChange={setStep} format={i => massText(massAt(i))} />
    </FlowControls>
    <FlowReadout>
      At {massText(M)} the whole reflex takes <strong>{d.total.toFixed(1)} ms</strong> by the six rules, {(d.total / mouse.total).toFixed(2)} times the mouse-sized {mouse.total.toFixed(1)} ms.
      {' '}The three parts a stimulator would replace take <strong>{d.replaced.toFixed(1)} ms</strong>, {(d.replaced / mouse.replaced).toFixed(2)} times the mouse-sized {mouse.replaced.toFixed(2)} ms; the junction and the muscle, which it still waits for, take {d.inherited.toFixed(1)} ms.
      {' '}Nerve conduction is {(100 * d.nerveShare).toFixed(0)} % of the whole.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ the bench of species */
const KINDS = [['same', 'the same everywhere'], ['size', 'set by size'], ['lineage', 'set by lineage']];
const DESIGNS = Object.keys(settings.designs);
const RULES = [
  ['nearest in size', 'nearest in size', ink.neutral],
  ['nearest relative', 'nearest relative', ink.neutral],
  ['fixed exponent 0.25', 'fixed exponent 0.25', ink.rule],
  ['average', 'average (no slope)', ink.neutral],
  ['one line', 'one line', ink.rule],
  ['line + primate step', 'line + primate step', ink.violet],
];
const factorText = e => `×${(10 ** Math.abs(e)).toFixed(2)} ${e >= 0 ? 'high' : 'low'}`;
const designText = d => d.replaceAll('+', ' + ');

function BenchPlot({ item, design, label }) {
  const names = settings.designs[design], xs = s => log(settings.species[s][0]);
  const xh = xs('person');
  const ln = item.lines[design], x0 = Math.min(...names.map(xs));
  const lineEnds = Object.values(ln).flatMap(c => [x0, xh].map(x => c[0] + c[1] * x + (c[2] || 0)));
  const values = [...names.map(s => item.readings[s]), item.truth, ...lineEnds, ...Object.entries(item.predictions).filter(([k]) => k.startsWith(`${design} |`)).map(([, v]) => v)];
  const lo = Math.min(...values) - 0.15, hi = Math.max(...values) + 0.15;
  return <Canvas label={label} height={218} fit max={320}>
    {E => {
      const out = [], left = 36, right = E - 12, top = 8, bottom = 150;
      const x = v => left + (right - left) * (v + 1.75) / 3.75, y = v => bottom - (bottom - top) * (v - lo) / (hi - lo);
      const step = hi - lo > 1.6 ? 0.5 : hi - lo > 0.8 ? 0.25 : 0.1;
      for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
        if (y(v) > bottom - 10) continue; // too close to the axis labels below
        out.push(<L key={`g${v.toFixed(2)}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
        out.push(<T key={`y${v.toFixed(2)}`} x={left - 4} y={y(v) + 3.5} a="end" c={ink.axis}>{v.toFixed(step < 0.25 ? 1 : 2).replace('-', '−')}</T>);
      }
      const x1 = xh;
      out.push(<L key="one" plain c={ink.rule} sw={1.8} p={[[x(x0), y(ln['one line'][0] + ln['one line'][1] * x0)], [x(x1), y(ln['one line'][0] + ln['one line'][1] * x1)]]} />);
      if (ln['line + primate step']) {
        const [a, b, c] = ln['line + primate step'];
        out.push(<L key="step" plain c={ink.violet} sw={1.8} dash="6 4" p={[[x(x0), y(a + b * x0 + c)], [x(x1), y(a + b * x1 + c)]]} />);
      }
      const near = names.reduce((best, s) => (Math.abs(xs(s) - xh) < Math.abs(xs(best) - xh) ? s : best));
      out.push(<L key="hand" plain c={ink.rule} sw={1.4} dash="2 3" p={[[x(xs(near)), y(item.readings[near])], [x(xh), y(item.predictions[`${design} | fixed exponent 0.25`])]]} />);
      names.forEach(s => out.push(<Mark key={`s${s}`} x={x(xs(s))} y={y(item.readings[s])} shape={settings.species[s][1] ? 'diamond' : 'circle'} size={3.8} c={ink.animal} />));
      out.push(<Mark key="truth" x={x(xh)} y={y(item.truth)} shape="square" size={4} c={ink.person} />);
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
      const ticks = [...names, 'person'].sort((a, b) => xs(a) - xs(b));
      let low = false, lastEnd = -1e9;
      ticks.forEach(s => {
        const xv = x(xs(s)), w = s.length * 6.2;
        out.push(<L key={`k${s}`} plain c={ink.axis} sw={1.2} p={[[xv, bottom], [xv, bottom + 3]]} />);
        low = !low && xv - w / 2 < lastEnd + 6; // a row of its own when it would touch the label before
        if (!low) lastEnd = xv + w / 2;
        out.push(<Tc key={`n${s}`} x={xv} y={bottom + (low ? 31 : 15)} c={s === 'person' ? ink.person : ink.animal} lo={1} hi={E - 1}>{s}</Tc>);
      });
      out.push(<T key="xl" x={right} y={bottom + 47} a="end" c={ink.muted}>body mass, log scale</T>);
      out.push(<T key="yl" x={2} y={bottom + 63} a="start" c={ink.muted}>upright: log10 of the quantity</T>);
      return out;
    }}
  </Canvas>;
}

export function BenchLab() {
  const [kind, setKind] = useState('lineage');
  const [design, setDesign] = useState('mouse+dog+macaque');
  const [zeta, setZeta] = useState(0.05);
  const [which, setWhich] = useState(0);
  const item = examples[`${kind}|${zeta}`][which], cell = table[String(zeta)][kind];
  const shown = RULES.filter(([r]) => item.predictions[`${design} | ${r}`] !== undefined);
  const errOf = r => item.predictions[`${design} | ${r}`] - item.truth;
  const label = `One made-up quantity ${KINDS.find(k => k[0] === kind)[1]}, measured in ${designText(design)}, species scatter ${zeta}. The person's true value and each rule's prediction: ${shown.map(([r, name]) => `${name} ${factorText(errOf(r))}`).join('; ')}.`;
  return <FlowLab id="ncomp-bench-lab" label="The bench of species: one made-up quantity carried to a 70 kg primate by six rules">
    <BenchPlot item={item} design={design} label={label} />
    <Key items={[
      { name: 'a measured animal (diamond: a primate)', shape: 'circle', c: ink.animal },
      { name: 'the person’s true value', shape: 'square', c: ink.person },
      { name: 'one line', line: true, c: ink.rule },
      { name: 'line + primate step', line: true, c: ink.violet, dash: '6 4' },
      { name: 'fixed exponent 0.25 from the species nearest in size', line: true, c: ink.rule, dash: '2 3' },
    ]} />
    <FlowControls>
      <FlowChoice label="Kind of quantity" value={kind} onChange={setKind} options={KINDS} />
      <FlowChoice label="Species measured" value={design} onChange={setDesign} options={DESIGNS.map(d => [d, designText(d)])} />
      <FlowChoice label="Each species’ own departure, ζ (log10)" value={zeta} onChange={setZeta} options={settings.zetas.map(z => [z, String(z)])} />
      <FlowChoice label="Example quantity" value={which} onChange={setWhich} options={[0, 1, 2, 3].map(i => [i, String(i + 1)])} />
    </FlowControls>
    <FlowReadout>
      <span className="ncomp-readout-line">Off at the person for this quantity, and in brackets the median over the {settings.worlds} final worlds:</span>
      <ul className="ncomp-readout-list">{shown.map(([r, name]) => <li key={r}>{name}: <strong>{factorText(errOf(r))}</strong> (×{cell[`${design} | ${r}`].toFixed(2)})</li>)}
        <li>carry the mouse number: <strong>{factorText(item.predictions['carry the mouse number'] - item.truth)}</strong> (×{cell['carry the mouse number'].toFixed(2)})</li>
        <li>measure the person: (×{cell['measure the person'].toFixed(2)})</li></ul>
    </FlowReadout>
  </FlowLab>;
}
