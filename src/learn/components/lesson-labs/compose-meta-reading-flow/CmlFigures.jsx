import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './CmlShared.jsx';
import results from '../../../data/compose-meta-results.js';

/* Drawings of the lesson Compositional Meta-Learning. */

const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
/** Median over the three pasts (201, 202, 203) of an arm's miss, per number of seen squares. */
export const medianOfRuns = (arm, rule) => results.seens.map((_, i) => median([201, 202, 203].map(seed => results.miss[`${arm}, past ${seed}`][rule][i])));

export function StageFigure() {
  return <Figure id="cml-stage">
    <Canvas label="Changing the stage between a musical and a circus. Clearing the musical takes 8 minutes, building the circus 7. One crew does one job after the other: 15 minutes. Two crews work at the same time: 8 minutes, the longer job." height={132} max={330}>
      {E => { const u = (E - 70) / 16, x0 = 4; return <g>
        <T x={x0} y={10} a="start" c={ink.text}>one crew: one job after the other</T>
        <R x={x0} y={16} w={8 * u} h={16} c={ink.past} fill={ink.past} o={0.85} r={0} /><T x={x0 + 4 * u} y={28} c={ink.ground} b>clear 8</T>
        <R x={x0 + 8 * u} y={16} w={7 * u} h={16} c={ink.alone} fill={ink.alone} o={0.85} r={0} /><T x={x0 + 11.5 * u} y={28} c={ink.ground} b>build 7</T>
        <T x={E - 2} y={28} a="end" c={ink.text} b>15 min</T>
        <T x={x0} y={62} a="start" c={ink.text}>two crews: both jobs at once</T>
        <R x={x0} y={68} w={8 * u} h={16} c={ink.past} fill={ink.past} o={0.85} r={0} /><T x={x0 + 4 * u} y={80} c={ink.ground} b>clear 8</T>
        <R x={x0} y={86} w={7 * u} h={16} c={ink.alone} fill={ink.alone} o={0.85} r={0} /><T x={x0 + 3.5 * u} y={98} c={ink.ground} b>build 7</T>
        <T x={E - 2} y={89} a="end" c={ink.text} b>8 min</T>
        <L plain c={ink.axis} p={[[x0, 112], [x0 + 15 * u, 112]]} />{[0, 5, 10, 15].map(v => <g key={v}><L plain c={ink.axis} p={[[x0 + v * u, 109], [x0 + v * u, 115]]} /><T x={x0 + v * u} y={127} a={v ? 'middle' : 'start'}>{v}</T></g>)}
        <T x={E - 2} y={127} a="end">minutes</T></g>; }}
    </Canvas>
  </Figure>;
}

const rowsOf = ['monologue', 'ghost play', 'musical'], colsOf = ['farce', 'court', 'circus'];
export function CornerFigure() {
  const grid = [[5, 7, 10], [7, 9, 12], [10, 12, null]], sign = { '0,0': '−', '0,2': '+', '2,0': '+' };
  return <Figure id="cml-corner">
    <Canvas label="A grid of three pieces before the interval by three pieces after it, one crew. Eight changes were timed; musical then circus was not. Going round a corner: musical then farce, 10, plus monologue then circus, 10, minus monologue then farce, 5, gives 15." height={150} max={320}>
      {E => { const x0 = 70, w = Math.min(52, (E - x0 - 2) / 3), h = 26, y0 = 20; return <g>
        {colsOf.map((name, j) => <T key={name} x={x0 + w * (j + 0.5)} y={12} c={ink.text}>{name}</T>)}
        {rowsOf.map((name, i) => <T key={name} x={2} y={y0 + h * i + 17} a="start" c={ink.text}>{name}</T>)}
        {grid.map((row, i) => row.map((v, j) => { const key = `${i},${j}`, on = sign[key]; return <g key={key}>
          <R x={x0 + w * j + 1.5} y={y0 + h * i + 1.5} w={w - 3} h={h - 3} c={v === null ? ink.text : on ? ink.told : ink.axis} dash={v === null ? '4 3' : undefined} sw={on || v === null ? 2 : 1.2} />
          <T x={x0 + w * (j + 0.5) + (on ? 4 : 0)} y={y0 + h * i + 17} c={v === null ? ink.text : on ? ink.told : ink.neutral} b={Boolean(on) || v === null}>{v === null ? '?' : v}</T>
          {on && <T x={x0 + w * j + 9} y={y0 + h * i + 17} c={ink.told} b>{on}</T>}</g>; }))}
        <T x={2} y={118} a="start" c={ink.told}>round the corner:</T><T x={E - 2} y={118} a="end" c={ink.told} b>10 + 10 − 5 = 15</T>
        <T x={2} y={136} a="start" c={ink.alone}>average of 10, 12, 10, 12:</T><T x={E - 2} y={136} a="end" c={ink.alone} b>11</T></g>; }}
    </Canvas>
  </Figure>;
}

const TREE = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3]], APART = [[0, 0], [0, 2], [1, 0], [1, 1], [2, 1], [2, 2], [3, 3]];
function Threads({ x, w, seen, lines, apart = false }) {
  const yOf = i => 30 + 22 * i;
  return <g>
    <T x={x + 2} y={12} a="start">before</T><T x={x + w - 2} y={12} a="end">after</T>
    {seen.map(([i, j]) => <L key={`${i}${j}`} plain c={apart && (i === 3 || j === 3) ? ink.past : ink.told} sw={1.8} p={[[x + 20, yOf(i)], [x + w - 20, yOf(j)]]} />)}
    {[0, 1, 2, 3].map(i => <g key={i}><C x={x + 14} y={yOf(i)} r={7.5} c={ink.text} fill={ink.ground} /><T x={x + 14} y={yOf(i) + 3.6} c={ink.text}>{i + 1}</T>
      <C x={x + w - 14} y={yOf(i)} r={7.5} c={ink.text} fill={ink.ground} /><T x={x + w - 14} y={yOf(i) + 3.6} c={ink.text}>{'abcd'[i]}</T></g>)}
    {lines.map((line, k) => <T key={line} x={x + w / 2} y={122 + 13 * k} c={ink.text}>{line}</T>)}
  </g>;
}
export function ThreadsFigure() {
  return <Figure id="cml-threads">
    <Canvas label="Two ways to time seven of sixteen changes. Pieces before the interval are dots 1 to 4 on the left, pieces after it dots a to d on the right, and every timed change is a thread between its two pieces. Left: the seven threads join all eight dots into one group, so a sum fixes every unseen square. Right: piece 4 and piece d are joined only to each other, so six of the nine unseen squares stay open." height={140} max={340}>
      {E => { const w = (E - 12) / 2; return <g>
        <Threads x={0} w={w} seen={TREE} lines={['one group:', 'all 9 fixed']} />
        <Threads apart x={w + 12} w={w} seen={APART} lines={['two groups:', '6 of 9 open']} /></g>; }}
    </Canvas>
    <p className="cml-caption-note">The amber thread on the right joins piece 4 and piece d: it reaches nothing else.</p>
  </Figure>;
}

const VERBS = ['walk', 'look', 'run', 'jump'];
const SPLITS = [
  ['random', '99.8%', (i, j) => (3 * i + 2 * j) % 5 === 1],
  ['new verb', '1.2%', (i, j) => i === 3 && j > 0],
  ['longer', '20.8%', (i, j) => j > 2],
];
export function SplitsFigure() {
  return <Figure id="cml-splits">
    <Canvas label="Three ways to split the SCAN commands into training and test, drawn as small grids: four verbs down, five kinds of command across, from short to long. Random split: tested squares are scattered, 99.8% right. New verb: jump is trained only alone and tested in every combination, 1.2% right. Longer: the two longest kinds of command are tested, 20.8% right." height={104} max={340}>
      {E => { const x0 = 34, gap = 8, w = (E - x0 - 2 * gap - 2) / 3, s = w / 5; return <g>
        {VERBS.map((v, i) => <T key={v} x={2} y={30 + 13 * i} a="start" c={i === 3 ? ink.text : ink.neutral}>{v}</T>)}
        {SPLITS.map(([name, score, hidden], k) => { const x = x0 + k * (w + gap); return <g key={name}>
          <T x={x + w / 2} y={12} c={ink.text}>{name}</T>
          {VERBS.map((_, i) => [0, 1, 2, 3, 4].map(j => <R key={`${i}${j}`} x={x + s * j + 1} y={20 + 13 * i + 1} w={s - 2} h={11} r={0} c={hidden(i, j) ? ink.reader : ink.axis} fill={hidden(i, j) ? 'none' : ink.neutral} o={0.75} sw={hidden(i, j) ? 2 : 1} />))}
          <T x={x + w / 2} y={92} c={ink.reader} b>{score}</T></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'in the training set', shape: 'square', c: ink.neutral }, { name: 'tested (share of whole answers right below)', shape: 'square', c: ink.reader, hollow: true }]} />
    <p className="cml-caption-note">Each row is a verb; the columns run from the verb alone on the left to long commands on the right. The squares are a sketch of the three splits, not a count of commands.</p>
  </Figure>;
}

const ARMS = [
  ['nearest seen', 'nearest seen (tonight only)', ink.alone, 'cross', '5 4', rule => results.miss['nearest seen'][rule]],
  ['plain', 'plain network (tonight only)', ink.alone, 'square', undefined, rule => results.miss['plain network per festival'][rule]],
  ['sum', 'told the sum', ink.told, 'triangle', '5 4', rule => results.miss['told the sum'][rule]],
  ['both', 'told both rules (sampled)', ink.told, 'diamond', undefined, rule => results.miss['told both rules (sampled)'][rule]],
  ['bells', '64 bells (past)', ink.past, 'circle', undefined, rule => medianOfRuns('bells chosen', rule)],
  ['reader', 'reader (past)', ink.reader, 'circle', undefined, rule => medianOfRuns('reader', rule)],
];
function Panel({ title, rule, label }) {
  const look = results.miss['look-up, past 201'][rule];
  return <Canvas label={label} height={166} max={380}>
    {E => { const x0 = 30, w = E - x0 - 12, X = s => x0 + 10 + (s - 7) / 8 * (w - 14), Y = v => 22 + (2.6 - v) / 2.6 * 112; return <g>
      <T x={2} y={11} a="start" c={ink.text}>{title}</T>
      {[0, 1, 2].map(v => <g key={v}><L plain c="#3a3631" p={[[x0, Y(v)], [E - 4, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end">{v}</T></g>)}
      {ARMS.map(([key, , c, shape, dash, values]) => { const v = values(rule); return <g key={key}>
        <L plain c={c} sw={2} dash={dash} p={results.seens.map((s, i) => [X(s), Y(v[i])])} />
        {results.seens.map((s, i) => <Mark key={s} x={X(s)} y={Y(v[i])} shape={shape} c={c} size={3.6} hollow={key === 'reader'} />)}</g>; })}
      {results.seens.map((s, i) => look[i] !== null && <Mark key={s} x={X(s)} y={Y(look[i])} shape="diamond" c={ink.past} size={4.6} hollow />)}
      {results.seens.map(s => <T key={s} x={X(s)} y={149}>{s}</T>)}
      <T x={E - 4} y={163} a="end">squares seen, of 16</T></g>; }}
  </Canvas>;
}
export function MainFigure() {
  const say = rule => ARMS.map(([, name, , , , values]) => `${name}: ${values(rule).map(v => fixed(v, 2)).join(', ')}`).join('; ');
  return <Figure id="cml-main">
    <Panel title="one crew: miss in minutes" rule="one crew" label={`Miss on unseen squares with one crew, at 7, 9, 12 and 15 seen squares. ${say('one crew')}.`} />
    <Panel title="two crews: miss in minutes" rule="two crews" label={`Miss on unseen squares with two crews, at 7, 9, 12 and 15 seen squares. ${say('two crews')}. Look-up of past festivals, on 100 festivals: ${fixed(results.miss['look-up, past 201']['two crews'][0], 2)} at 7 and ${fixed(results.miss['look-up, past 201']['two crews'][2], 2)} at 12.`} />
    <Key items={[...ARMS.map(([key, name, c, shape, dash]) => ({ name, shape, c, hollow: key === 'reader' })), { name: 'look-up (past; two crews, 7 and 12)', shape: 'diamond', c: ink.past, hollow: true }]} />
    <p className="cml-caption-note">Lower is better. Bells and reader: the middle one of three pasts. Dashed lines: nearest seen and told the sum.</p>
  </Figure>;
}

export function ShelfFigure() {
  const worlds = results.shelf.worlds, searches = [['shelf, 40 plain starts', ink.alone, 'square'], ['shelf, evenings grouped first', ink.past, 'circle']];
  return <Figure id="cml-shelf">
    <Canvas label={`Twelve worlds, two searches each. Across: the loss of the found shelf on past evenings. Up: its miss on pairings that never happened, after three timings. Searches whose past loss is near 0.45, the level of the true shelf, miss little; the ${results.shelf['not arrived']['shelf, 40 plain starts']} plain searches and the ${results.shelf['not arrived']['shelf, evenings grouped first']} grouped search with a past loss above 0.6 miss by more.`} height={186} max={360}>
      {E => { const x0 = 30, w = E - x0 - 10, X = v => x0 + v / 2.6 * w, Y = v => 30 + (2.6 - v) / 2.6 * 112; return <g>
        <T x={2} y={11} a="start" c={ink.text}>miss on new pairings (min)</T>
        {[0, 1, 2].map(v => <g key={v}><L plain c="#3a3631" p={[[x0, Y(v)], [E - 4, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end">{v}</T><T x={X(v)} y={157} a={v ? 'middle' : 'start'}>{v}</T></g>)}
        <L plain c={ink.told} dash="3 4" sw={1.6} p={[[X(0.45), 24], [X(0.45), 142]]} />
        {worlds.flatMap(wd => searches.map(([name, c, shape]) => <Mark key={wd.seed + name} x={X(Math.min(2.6, wd['past loss'][name]))} y={Y(Math.min(2.6, wd['new 3'][name]))} shape={shape} c={c} size={3.8} hollow />))}
        <T x={E - 4} y={172} a="end">loss on past evenings</T></g>; }}
    </Canvas>
    <Key items={[{ name: '40 plain starts', shape: 'square', c: ink.alone, hollow: true }, { name: 'evenings grouped first', shape: 'circle', c: ink.past, hollow: true }, { name: 'past loss of the true shelf, about 0.45', line: true, c: ink.told, dash: '3 4' }]} />
  </Figure>;
}

const DISC = { r: ink.reader, b: ink.alone, y: ink.past };
function Discs({ x, y, code }) { return <g>{[...code].map((ch, i) => <C key={i} x={x + 12 * i} y={y} r={4.5} c={DISC[ch]} fill={DISC[ch]} />)}</g>; }
export function EpisodeFigure() {
  const study = [['zup', 'r'], ['mib', 'b'], ['tak', 'y'], ['zup fep', 'rrr'], ['mib fep', 'bbb']];
  return <Figure id="cml-episode">
    <Canvas label="One practice episode of the kind used to train for new combinations. Five study examples give made-up words with their meanings as coloured discs: zup is one rose disc, mib one blue disc, tak one amber disc, zup fep three rose discs, mib fep three blue discs. The question is tak fep, a combination that was not among the examples; the wanted answer is three amber discs. The weights stay as they are; the next episode deals new words and new meanings." height={156} max={320}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.text}>study examples</T>
        {study.map(([word, code], i) => <g key={word}><T x={8} y={28 + 15 * i} a="start">{word}</T><L c={ink.axis} head={4} p={[[72, 24.5 + 15 * i], [92, 24.5 + 15 * i]]} /><Discs x={104} y={24.5 + 15 * i} code={code} /></g>)}
        <L plain c={ink.axis} dash="4 4" p={[[2, 99], [E - 2, 99]]} />
        <T x={2} y={115} a="start" c={ink.text}>question</T><T x={8} y={132} a="start" c={ink.text} b>tak fep</T><L c={ink.axis} head={4} p={[[72, 128.5], [92, 128.5]]} /><T x={104} y={132} a="start" c={ink.text} b>?</T>
        <T x={E - 2} y={115} a="end">wanted</T><Discs x={E - 34} y={128.5} code="yyy" />
        <T x={2} y={151} a="start">no weight changes inside an episode</T></g>}
    </Canvas>
    <p className="cml-caption-note">The words and colours are ours, made up to show the form of such an episode. The next episode has other words, other meanings and another rule.</p>
  </Figure>;
}
