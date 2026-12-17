import { Canvas, Cells, Figure, L, R, T, Waiting, fixed, ink, elementHue, num, sub, useSaved } from './GgShared.jsx';
import { Molecule, TinyGraph, pentagon, running } from './GgMolecule.jsx';
import { cosineSchedule, stepBack } from '../../../data/graph-generation-models.js';

/* Static drawings of the graph-generation lesson. */

const bondName = ['none', 'single', 'double'];

/** Section 1: the running molecule as a drawing, an atom list X and a bond matrix E. */
export function AnatomyFigure() {
  const { atoms, bonds, at } = running;
  const E = Array.from({ length: 5 }, () => new Array(5).fill(0));
  for (const [i, j, o] of bonds) { E[i][j] = o; E[j][i] = o; }
  return <Figure id="gg-anatomy">
    <Canvas label="The running molecule: carbons 0, 1 and 2 form a ring, carbon 3 hangs on carbon 0, oxygen 4 is double-bonded to carbon 3. Below it, the atom list X reads C, C, C, C, O and the bond matrix E has 1 for each single bond, 2 for the double bond between atoms 3 and 4, and 0 elsewhere" height={252}>
      {W => { const o = (W - 236) / 2, cell = 20, ex = o + 92, ey = 128; return <g>
        <Molecule atoms={atoms} bonds={bonds} at={at} ox={o + 38} oy={10} indices={[0, 1, 2, 3, 4]} inside r={12} />
        <T x={o + 28} y={ey - 10} c={ink.input}>X</T>
        {atoms.map((e, i) => <g key={i}>
          <T x={o + 10} y={ey + i * cell + 14} a="end" c={ink.muted}>{i}</T>
          <R x={o + 16} y={ey + i * cell} w={cell + 4} h={cell} c={ink.input} fill={ink.fill} r={0} />
          <T x={o + 28} y={ey + i * cell + 14} c={elementHue[e]} b>{e}</T></g>)}
        <T x={ex + 2.5 * cell} y={ey - 10} c={ink.input}>E</T>
        {[0, 1, 2, 3, 4].map(j => <T key={j} x={ex + (j + 0.5) * cell} y={ey + 5 * cell + 14} c={ink.muted}>{j}</T>)}
        <Cells x={ex} y={ey} w={cell} h={cell} c={ink.input} rows={E.map((row, i) => row.map((v, j) => (i === j ? '' : String(v))))} />
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 3: GraphRNN's two recurrent networks, for the running molecule in the order O, C₃, C₀, C₁, C₂ with M = 2. */
const graphRnnColumns = [[1, 0], [1, 0], [1, 0], [1, 1], [0, 0]];
export function GraphRnnFigure() {
  return <Figure id="gg-graphrnn">
    <Canvas label="Top row: five amber boxes, the graph-level network, one per step, joined by arrows; each passes its state h down. Under each box, a column of two cells written one after the other by the edge-level network: step 1 writes 1, 0; step 2 writes 1, 0; step 3 writes 1, 0; step 4 writes 1, 1; step 5 writes 0, 0, which ends the graph. Each written column is fed to the next graph-level box" height={174}>
      {W => { const step = Math.min(52, (W - 20) / 5), o = (W - 5 * step) / 2 + step / 2; return <g>
        <T x={o - step / 2} y={12} a="start" c={ink.muted}>graph-level network</T>
        <T x={o - step / 2} y={164} a="start" c={ink.muted}>edge-level network, above</T>
        {graphRnnColumns.map((bits, i) => { const x = o + i * step; return <g key={i}>
          <R x={x - 18} y={20} w={36} h={22} c={ink.param} fill={ink.param} o={0.14} /><T x={x} y={35} c={ink.text}>h{sub(i + 1)}</T>
          {i < 4 && <L c={ink.line} p={[[x + 18, 31], [x + step - 19, 31]]} />}
          <L c={ink.line} p={[[x, 42], [x, 60]]} />
          {bits.map((b, k) => <g key={k}>
            <R x={x - 12} y={62 + k * 34} w={24} h={24} c={b ? ink.computed : ink.line} fill={b ? ink.computed : ink.fill} o={b ? 0.22 : undefined} r={0} />
            <T x={x} y={78 + k * 34} c={ink.text}>{b}</T>
            {k === 0 && <L c={ink.line} p={[[x, 86], [x, 95]]} />}
          </g>)}
          <T x={x} y={146} c={i === 4 ? ink.param : ink.muted}>{i === 4 ? 'end' : `S${sub(i + 1)}`}</T>
          {i < 4 && <L c={ink.input} dash="3 3" sw={1.3} head={4.5} p={[[x + 14, 112], [x + step - 19, 45]]} />}
        </g>; })}
        
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 5: the denoising loop, drawn top to bottom. */
export function DenoiseLoopFigure() {
  const noisyBonds = [[0, 1, 1], [1, 2, 2], [0, 3, 1], [2, 4, 1]];
  const cleanBonds = running.bonds;
  return <Figure id="gg-denoise">
    <Canvas label="Top to bottom: a noisy molecule at step t, drawn on five places around a circle: atom 1 now reads N, the bond between atoms 1 and 2 has become double, and atoms 2 and 4 have gained a bond that the clean molecule does not have; an arrow into a box, the equivariant network, where bonds read their two atoms and atoms read their bonds; out come violet probabilities for every atom and bond, shown for the bond between atoms 3 and 4 as none 0.05, single 0.15, double 0.80; a box 'one step back' mixes these with the noise rule and draws the molecule at step t minus 1; a dashed arrow loops back to the top, repeated T times" height={336}>
      {W => { const o = (W - 236) / 2, cx = o + 118; return <g>
        <T x={o + 4} y={14} a="start" c={ink.input}>noisy molecule Gₜ</T>
        <Molecule atoms={['C', 'N', 'C', 'C', 'O']} bonds={noisyBonds} at={pentagon} ox={o + 58} oy={18} indices={[0, 1, 2, 3, 4]} inside r={12} />
        <L c={ink.line} p={[[cx, 96], [cx, 112]]} />
        <R x={o + 24} y={114} w={188} h={40} c={ink.text} fill={ink.fill} r={6} />
        <T x={cx} y={130} c={ink.text}>equivariant network</T><T x={cx} y={146} c={ink.muted}>bonds ⇄ atoms, 4 layers</T>
        <L c={ink.line} p={[[cx, 154], [cx, 170]]} />
        <T x={o + 4} y={184} a="start" c={ink.computed}>guess of the clean bond 3–4</T>
        {[['none', 0.05], ['single', 0.15], ['double', 0.8]].map(([name, p], k) => <g key={name}>
          <T x={o + 62} y={202 + k * 16} a="end" c={ink.muted}>{name}</T>
          <R x={o + 68} y={192 + k * 16} w={6 + 120 * p} h={12} c={ink.computed} fill={ink.computed} o={0.35} r={1} />
          <T x={o + 80 + 120 * p} y={202 + k * 16} a="start" c={ink.computed}>{fixed(p, 2)}</T></g>)}
        <L c={ink.line} p={[[cx, 244], [cx, 258]]} />
        <R x={o + 24} y={260} w={188} h={40} c={ink.text} fill={ink.fill} r={6} />
        <T x={cx} y={276} c={ink.text}>one step back</T><T x={cx} y={292} c={ink.muted}>guess × noise rule, then draw</T>
        <L c={ink.line} p={[[cx, 300], [cx, 316]]} />
        <T x={cx} y={330} c={ink.input}>Gₜ₋₁, then repeat until t = 0</T>
        <L c={ink.muted} dash="4 3" sw={1.3} head={5} p={[[o + 214, 280], [o + 230, 280], [o + 230, 30], [o + 196, 30]]} />
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 5: one step back for one bond, with the numbers of the lesson's schedule. */
export const reverseExample = { t: 25, current: 0, guess: [0.1, 0.7, 0.2] };
export function ReverseFigure() {
  const { data, error } = useSaved('digress-samples.json');
  const { t, current, guess } = reverseExample;
  if (!data) return <Waiting error={error} what="saved noise schedule" />;
  const ab = cosineSchedule(50);
  const { result, posteriors } = stepBack(guess, current, ab[t] / ab[t - 1], ab[t - 1], data.bond_marginal);
  const rows = [['network’s guess p̂ of the clean bond', guess, ink.computed], ...posteriors.map((p, c) => [`if the clean bond were ${bondName[c]}`, p, ink.neutral]), ['step back: mix the rows by the guess', result, ink.param]];
  const label = rows.map(([name, p]) => `${name}: ${p.map((v, k) => `${bondName[k]} ${num(v, 3)}`).join(', ')}`).join('. ');
  return <Figure id="gg-reverse">
    <Canvas label={`One bond that currently reads none at step ${t}. ${label}`} max={340} height={rows.length * 52 + 26}>
      {W => { const x0 = 58, x1 = W - 40; return <g>
        <T x={2} y={12} a="start" c={ink.input}>a bond reading none, step {t} of 50</T>
        {rows.map(([name, p, c], r) => { const y = 34 + r * 52; return <g key={name}>
          <T x={2} y={y} a="start" c={c}>{name}</T>
          {p.map((v, k) => <g key={k}>
            <T x={x0 - 6} y={y + 14 + k * 12} a="end" c={ink.muted}>{bondName[k]}</T>
            <R x={x0} y={y + 6 + k * 12} w={2 + v * (x1 - x0)} h={9} c={c} fill={c} o={0.35} r={1} />
            <T x={x0 + 8 + v * (x1 - x0)} y={y + 14 + k * 12} a="start" c={ink.text}>{fixed(v, 3)}</T></g>)}
        </g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Section 3 results: graphs written by GraphRNN and by the rewiring baseline. */
const familyText = s => (s.family === 'ring' ? `ring of ${s.n}` : s.family === 'ladder' ? `ladder 2×${s.n / 2}` : 'other');
export function RingsFigure() {
  const { data, error } = useSaved('graphrnn-samples.json');
  if (!data) return <Waiting error={error} what="saved graphs" />;
  const groups = [['GraphRNN', 'GraphRNN'], ['same degrees, rewired', 'same degrees, rewired']];
  const shown = groups.map(([key]) => data.samples[key].slice(0, 6));
  const label = groups.map(([, name], g) => `${name}: ${shown[g].map(familyText).join(', ')}`).join('. ');
  return <Figure id="gg-rings">
    <Canvas label={`Six graphs from each generator. ${label}`} max={460} height={W => { const per = Math.max(3, Math.min(6, Math.floor(W / 74))); return groups.length * (Math.ceil(6 / per) * 92 + 20); }}>
      {W => { const per = Math.max(3, Math.min(6, Math.floor(W / 74))), cw = W / per; let y = 0; return <g>
        {groups.map(([, name], g) => { const top = y; y += Math.ceil(6 / per) * 92 + 20; return <g key={name}>
          <T x={2} y={top + 12} a="start" c={g ? ink.input : ink.computed}>{name}</T>
          {shown[g].map((s, k) => { const col = k % per, row = Math.floor(k / per), ox = col * cw + (cw - 64) / 2, oy = top + 18 + row * 92;
            return <g key={k}><TinyGraph ox={ox} oy={oy} n={s.n} edges={s.edges} c={g ? ink.input : ink.computed} />
              <T x={ox + 32} y={oy + 80} c={s.family === 'other' ? ink.muted : ink.text}>{familyText(s)}</T></g>; })}
        </g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}

