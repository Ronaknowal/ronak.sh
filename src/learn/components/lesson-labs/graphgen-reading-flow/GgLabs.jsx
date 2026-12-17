import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, Pick, R, T, Waiting, fixed, ink, num, sub, useSaved } from './GgShared.jsx';
import { Atom, Bond, Molecule, layout, pentagon, running } from './GgMolecule.jsx';
import * as m from '../../../data/graph-generation-models.js';

/* Labs of the graph-generation lesson. Every lab keeps its own state. */

const fmt = (v, d = 3) => num(v, d);
const bondName = ['none', 'single', 'double'];

/* ------------------------------------------------------------ section 2: orderings */

const orderingGraphs = {
  molecule: { name: 'the molecule', atoms: running.atoms, edges: running.bonds, at: running.at },
  ring: { name: 'ring of 5', atoms: ['C', 'C', 'C', 'C', 'C'], edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 0, 1]] },
  star: { name: 'star of 5', atoms: ['C', 'C', 'C', 'C', 'C'], edges: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
};

export function OrderingLab() {
  const [which, setWhich] = useState('molecule'), [index, setIndex] = useState(1);
  const g = orderingGraphs[which];
  const orders = useMemo(() => m.permutations(5), []);
  const order = orders[Math.min(index, orders.length) - 1];
  const counts = useMemo(() => m.orderingCounts(5, g.edges, g.atoms, order), [which, index]);
  const rows = m.matrix(5, g.edges, order);
  const at = useMemo(() => g.at || layout(5, g.edges, 104), [which]);
  const position = new Array(5);
  order.forEach((old, k) => { position[old] = k; });
  return <FlowLab id="gg-orderings" label="How many node orderings write the same graph, and how many different matrices do they give?">
    <Canvas label={`${g.name} with its atoms numbered in the chosen ordering, and below it the bond matrix that ordering writes. Row by row: ${rows.map(r => r.join(' ')).join('; ')}. This matrix is written by ${counts.same} of the 120 orderings; the 120 orderings write ${counts.distinct} different matrices.`} height={274}>
      {W => { const o = (W - 236) / 2, cell = 20, ex = o + 78, ey = 146; return <g>
        <Molecule atoms={g.atoms} bonds={g.edges} at={at} ox={o + (g.at ? 36 : 60)} oy={g.at ? 14 : 10} indices={position} inside r={12} />
        <T x={o + 2} y={140} a="start" c={ink.input}>the matrix this ordering writes</T>
        {[0, 1, 2, 3, 4].map(j => <T key={j} x={ex + (j + 0.5) * cell} y={ey + 5 * cell + 14} c={ink.muted}>{j}</T>)}
        {[0, 1, 2, 3, 4].map(i => <T key={i} x={ex - 6} y={ey + (i + 0.5) * cell + 3.6} a="end" c={ink.muted}>{i}</T>)}
        <Cells x={ex} y={ey} w={cell} h={cell} c={ink.input} rows={rows.map((row, i) => row.map((v, j) => (i === j ? '' : String(v))))} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Graph" options={Object.entries(orderingGraphs).map(([k, v]) => [k, v.name])} value={which} onChange={setWhich} />
      <FlowSlider name="Ordering" value={index} min={1} max={120} step={1} onChange={setIndex} format={v => `${v} of 120`} />
    </FlowControls>
    <FlowReadout>Each atom carries the place it takes in this ordering, and the matrix uses those numbers for its rows and columns. This matrix comes from <strong>{counts.same}</strong> of the 120 orderings; the 120 orderings write <strong>{counts.distinct}</strong> different matrices, so {counts.automorphisms === 1 ? 'no relabelling leaves the graph unchanged' : <>there are <strong>{counts.automorphisms}</strong> relabellings that leave the graph unchanged</>}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: writing the graph */

/** A breadth-first order of the running molecule from atom 4, and an order that spreads its bonds out. */
const growOrders = { bfs: { name: 'breadth-first', order: [4, 3, 0, 1, 2] }, spread: { name: 'spread out', order: [1, 4, 2, 3, 0] } };

export function GrowLab() {
  const [kind, setKind] = useState('bfs'), [step, setStep] = useState(3);
  const { order } = growOrders[kind];
  const vectors = m.adjacencyVectors(5, running.bonds, order);
  const M = m.bandwidth(5, running.bonds, order);
  const written = vectors.slice(0, step);
  const position = new Array(5);
  order.forEach((old, k) => { position[old] = k; });
  const drawn = new Set(order.slice(0, step));
  const current = order[step - 1];
  const bondsDrawn = running.bonds.filter(([i, j]) => drawn.has(i) && drawn.has(j));
  const sText = s => (s.length ? s.map(v => v).join(' ') : 'nothing to link to');
  return <FlowLab id="gg-grow" label="What does the model write at each step, and how far back does it have to look?">
    <Canvas label={`The molecule with the first ${step} atoms of the ${growOrders[kind].name} order drawn and the rest faint. The vectors written so far: ${written.map((s, i) => `S${i} = ${sText(s)}`).join('; ')}. The furthest back any bond reaches in this order is ${M} places.`} height={256}>
      {W => { const o = (W - 236) / 2, cell = 20, top = 128; return <g>
        {running.bonds.map(([i, j, b]) => <Bond key={`${i}-${j}`} a={[o + 36 + running.at[i][0], 14 + running.at[i][1]]} b={[o + 36 + running.at[j][0], 14 + running.at[j][1]]} order={b} r={12}
          c={bondsDrawn.some(([a2, b2]) => a2 === i && b2 === j) ? ink.neutral : '#39352f'} />)}
        {running.atoms.map((e, i) => <g key={i} opacity={drawn.has(i) ? 1 : 0.3}>
          <Atom x={o + 36 + running.at[i][0]} y={14 + running.at[i][1]} element={e} index={drawn.has(i) ? position[i] : undefined} inside r={12} ring={i === current} /></g>)}
        <T x={o + 2} y={top - 10} a="start" c={ink.computed}>written so far</T>
        {written.map((s, i) => <g key={i}>
          <T x={o + 30} y={top + i * cell + 14} a="end" c={i === step - 1 ? ink.text : ink.muted}>S{sub(i)}</T>
          {s.length === 0 ? <T x={o + 38} y={top + 14} a="start" c={ink.muted}>—</T>
            : s.map((bit, k) => <g key={k}>
              <R x={o + 38 + k * cell} y={top + i * cell} w={cell} h={cell} r={0} c={bit ? ink.computed : ink.line} fill={bit ? ink.computed : ink.fill} o={bit ? 0.22 : undefined} />
              <T x={o + 38 + (k + 0.5) * cell} y={top + i * cell + 14} c={ink.text}>{bit}</T></g>)}
        </g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Order" options={Object.entries(growOrders).map(([k, v]) => [k, v.name])} value={kind} onChange={setKind} />
      <FlowSlider name="Atoms written" value={step} min={1} max={5} step={1} onChange={setStep} />
    </FlowControls>
    <FlowReadout>The atom at place {step - 1} writes <strong>S{sub(step - 1)} = {sText(vectors[step - 1])}</strong>, which is {step - 1 === 0 ? 'empty' : <>{step - 1} {step - 1 === 1 ? 'entry' : 'entries'} long</>}. Over the whole order, the furthest back a bond reaches is <strong>{M}</strong> {M === 1 ? 'place' : 'places'}, so every vector could be cut to {M} {M === 1 ? 'entry' : 'entries'}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: corrupting the molecule */

export function NoiseLab() {
  const { data, error } = useSaved('digress-samples.json');
  const [t, setT] = useState(10), [rule, setRule] = useState('marginal');
  if (!data) return <Waiting error={error} what="saved noise schedule" />;
  const elements = ['C', 'N', 'O'];
  const atomM = rule === 'marginal' ? data.atom_marginal : m.uniform(3);
  const bondM = rule === 'marginal' ? data.bond_marginal : m.uniform(3);
  const keep = data.alpha_bar[t];
  // One corruption of one molecule, not a fresh draw per step: the same two uniform numbers are
  // used at every t, so a category keeps its value while the keep-probability stays above its
  // number and then holds the value it was redrawn as.
  const chance = m.uniforms(90210 + (rule === 'marginal' ? 0 : 1), 20);
  const redraw = m.uniforms(515 + (rule === 'marginal' ? 0 : 1), 20);
  const atoms = running.atoms.map((e, i) => (chance[i] < keep ? e : elements[m.draw(atomM, redraw[i])]));
  const bonds = [];
  let k = 5;
  for (let i = 0; i < 5; i += 1) for (let j = i + 1; j < 5; j += 1) {
    const was = (running.bonds.find(([a, b]) => a === i && b === j) || [0, 0, 0])[2];
    const order = chance[k] < keep ? was : m.draw(bondM, redraw[k]);
    k += 1;
    if (order) bonds.push([i, j, order]);
  }
  const changedAtoms = atoms.filter((e, i) => e !== running.atoms[i]).length;
  const counts = [0, 1, 2].map(c => bondM[c]);
  return <FlowLab id="gg-noise" label="What does the molecule look like part way through the corruption, and what does each rule leave behind?">
    <Canvas label={`The molecule after ${t} of 50 corruption steps under ${rule === 'marginal' ? 'the training frequencies' : 'the uniform rule'}, drawn on five places around a circle: atoms ${atoms.map((e, i) => `${i} ${e}`).join(', ')}, and ${bonds.length} bonds. Each atom and bond keeps its own category with probability ${fixed(keep, 3)}; otherwise it is drawn again from the rule, whose three bond probabilities are none ${fixed(bondM[0], 2)}, single ${fixed(bondM[1], 2)}, double ${fixed(bondM[2], 2)}.`} height={164}>
      {W => { const o = (W - 236) / 2; return <g>
        <Molecule atoms={atoms} bonds={bonds} at={pentagon} ox={o + 56} oy={8} indices={[0, 1, 2, 3, 4]} inside r={12} />
        <T x={o + 4} y={110} a="start" c={ink.muted}>a bond is drawn again from</T>
        {counts.map((p, c) => <g key={c}>
          <T x={o + 62} y={124 + c * 14} a="end" c={ink.muted}>{bondName[c]}</T>
          <R x={o + 68} y={114 + c * 14} w={2 + 120 * p} h={10} c={ink.input} fill={ink.input} o={0.35} r={1} />
          <T x={o + 78 + 120 * p} y={124 + c * 14} a="start" c={ink.input}>{fixed(p, 2)}</T></g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Drawn again from" options={[['marginal', 'training frequencies'], ['uniform', 'all three equally']]} value={rule} onChange={setRule} />
      <FlowSlider name="Step t" value={t} min={0} max={50} step={1} onChange={setT} format={v => `${v} of 50`} />
    </FlowControls>
    <FlowReadout>At step {t} each atom and each bond keeps its category with probability <strong>{fixed(keep, 3)}</strong>. This state has <strong>{bonds.length}</strong> {bonds.length === 1 ? 'bond' : 'bonds'} where the molecule had 5, and {changedAtoms === 0 ? 'every atom still reads its own element' : <>{changedAtoms} of its 5 atoms changed element: {atoms.map((e, i) => (e === running.atoms[i] ? null : `${running.atoms[i]}${sub(i)} now reads ${e}`)).filter(Boolean).join(', ')}</>}. {t === 0 ? 'At step 0 nothing has been corrupted yet.' : rule === 'marginal' ? 'Drawing from the training frequencies keeps the density of the training molecules all the way down.' : 'Drawing all three equally ends with two thirds of all pairs of atoms bonded, which no molecule looks like.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: bonds from positions */

export function BondRuleLab() {
  const { data, error } = useSaved('bond-rule-positions.json');
  const [margin, setMargin] = useState(0.1), [noise, setNoise] = useState('0');
  if (!data) return <Waiting error={error} what="saved positions" />;
  const positions = noise === '0' ? data.positions : data.noisy[noise][0];
  const bonds = m.bondsFromPositions(data.atoms, positions, data.lengths, margin);
  const problems = m.problems(data.atoms, bonds.map(([i, j, o]) => [i, j, o]));
  const xs = positions.map(p => p[0]), ys = positions.map(p => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 2.6);
  const bad = new Set(problems.filter(p => p.atom !== null).map(p => p.atom));
  const tall = 30 + (Math.max(...ys) - Math.min(...ys)) / span * 150 + 26;
  return <FlowLab id="gg-bondrule" label="Which bonds does the distance rule find, and when does it return a molecule that breaks a valence?">
    <Canvas label={`Five atoms at their positions, seen along the z axis, with the bonds the rule finds at margin ${fmt(margin, 2)} angstroms: ${bonds.map(([i, j, o, d]) => `${data.atoms[i]}${i}-${data.atoms[j]}${j} ${bondName[o]} at ${fixed(d, 2)} angstroms`).join(', ') || 'none'}.`} height={tall}>
      {W => { const o = (W - 236) / 2, size = 150, px = v => o + 42 + (v - Math.min(...xs)) / span * size, py = v => 30 + (Math.max(...ys) - v) / span * size; return <g>
        <T x={o + 2} y={12} a="start" c={ink.muted}>x across, y up (ångström)</T>
        {bonds.map(([i, j, order]) => <Bond key={`${i}-${j}`} a={[px(positions[i][0]), py(positions[i][1])]} b={[px(positions[j][0]), py(positions[j][1])]} order={order} r={12} c={ink.neutral} />)}
        {data.atoms.map((e, i) => <Atom key={i} x={px(positions[i][0])} y={py(positions[i][1])} element={e} index={i} inside r={12} mark={bad.has(i)} />)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'atom with too many bonds', shape: 'circle', c: ink.bad, hollow: true }]} />
    <FlowControls>
      <FlowChoice label="Positions" options={[['0', 'as placed'], ['0.05', 'moved 0.05 Å'], ['0.1', 'moved 0.1 Å'], ['0.2', 'moved 0.2 Å']]} value={noise} onChange={setNoise} />
      <FlowSlider name="Margin (Å)" value={margin} min={0} max={0.3} step={0.01} onChange={setMargin} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>The rule finds <strong>{bonds.length}</strong> {bonds.length === 1 ? 'bond' : 'bonds'}: {bonds.map(([i, j, order, d]) => `${data.atoms[i]}${sub(i)}–${data.atoms[j]}${sub(j)} ${bondName[order]} at ${fixed(d, 2)} Å`).join(', ') || 'none at all'}. {problems.length ? <>The molecule is rejected: {problems.map(p => p.text).join('; ')}.</> : 'Every atom stays within its valence and the molecule is connected, so it counts as valid.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: scoring a set */

export function EvalLab() {
  const { data, error } = useSaved('evaluation-results.json');
  const [which, setWhich] = useState('diffusion'), [counted, setCounted] = useState('canonical');
  if (!data) return <Waiting error={error} what="saved scores" />;
  const names = Object.keys(data.sets), set = data.sets[which];
  const unique = counted === 'canonical' ? set.unique : set.unique_as_written;
  const values = [['valid', set.valid], ['unique', unique], ['novel', set.novel]];
  const degree = set.degree, test = data.test_degree;
  const label = `${which}: valid ${fixed(set.valid, 3)}, unique ${fixed(unique, 3)}, novel ${fixed(set.novel, 3)}. Degree shares against the held-out molecules: ${degree.map((v, d) => `${d} bonds ${fixed(v, 2)} against ${fixed(test[d], 2)}`).join(', ')}.`;
  return <FlowLab id="gg-eval" label="What do validity, uniqueness and novelty say about each generator, and what do they miss?">
    <Canvas label={label} max={400} height={214}>
      {W => { const x0 = 56, x1 = W - 42; return <g>
        {values.map(([name, v], r) => <g key={name}>
          <T x={x0 - 6} y={18 + r * 24} a="end" c={ink.muted}>{name}</T>
          <R x={x0} y={8 + r * 24} w={2 + v * (x1 - x0)} h={13} c={ink.computed} fill={ink.computed} o={0.4} r={1} />
          <T x={x0 + 10 + v * (x1 - x0)} y={18 + r * 24} a="start" c={ink.text}>{fixed(v, 2)}</T></g>)}
        <T x={2} y={100} a="start" c={ink.muted}>bonds per atom</T>
        {degree.map((v, d) => <g key={d}>
          <T x={x0 - 6} y={118 + d * 20} a="end" c={ink.muted}>{d}</T>
          <R x={x0} y={110 + d * 20} w={2 + v * (x1 - x0)} h={8} c={ink.computed} fill={ink.computed} o={0.4} r={1} />
          <R x={x0} y={118 + d * 20} w={2 + test[d] * (x1 - x0)} h={8} c={ink.input} fill={ink.input} o={0.4} r={1} />
          <T x={x0 + 10 + Math.max(v, test[d]) * (x1 - x0)} y={124 + d * 20} a="start" c={ink.text}>{fixed(v, 2)} / {fixed(test[d], 2)}</T></g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'generated', shape: 'square', c: ink.computed }, { name: 'held out', shape: 'square', c: ink.input }]} />
    <FlowControls>
      <Pick label="Generator" value={which} options={names.map(n => [n, n])} onChange={setWhich} />
      <FlowChoice label="Two molecules count as the same when" options={[['canonical', 'any relabelling matches'], ['written', 'the matrices match']]} value={counted} onChange={setCounted} />
    </FlowControls>
    <FlowReadout>Of the {set.count} molecules, a share of <strong>{fixed(set.valid, 3)}</strong> is valid. Among the valid ones, <strong>{fixed(unique, 3)}</strong> are different {counted === 'canonical' ? 'molecules' : 'matrices'}; of those, <strong>{fixed(set.novel, 3)}</strong> are outside the training set. This set contains <strong>{fixed(set.test_found, 3)}</strong> of the held-out molecules, and its gap in bonds per atom is <strong>{fixed(set.degree_tv, 3)}</strong>{counted === 'written' ? '. Counting matrices instead of molecules raises uniqueness, because one molecule written in two atom orders counts twice.' : '.'}</FlowReadout>
  </FlowLab>;
}
