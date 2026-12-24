import { Canvas, Cells, Figure, Key, L, Mark, R, T, ink, num } from './VlShared.jsx';
import { COLORS, FIRST, outline } from '../../../data/vision-language-model.js';

/** A scene drawn by the rules of scenes.py, `size` units wide. */
export function Scene({ x, y, size, scene, children }) {
  const k = size / 224, g = scene.grey;
  return <g>
    <R x={x} y={y} w={size} h={size} r={0} c={ink.line} fill={`rgb(${g},${g},${g})`} sw={1} />
    {scene.objects.map(o => <L key={o.corner} plain close sw={0.6} c={COLORS[o.color]} fill={COLORS[o.color]} p={outline(o).map(([u, v]) => [x + u * k, y + v * k])} />)}
    {children}
  </g>;
}

export function TwoUsesFigure() {
  const lines = [['right sentence', '0.341'], ['colors exchanged', '0.335'], ['a cat on a sofa', '0.165']];
  return <Figure id="two-uses">
    <Canvas max={330} height={214} label="A drawing with a red circle at the top left, a blue star at the top right and a white heart at the bottom left. CLIP gives one cosine to each of three sentences that somebody supplied: 0.341 for the right one, 0.335 with two colors exchanged, 0.165 for a cat on a sofa. Below, a typed question, What color is the star, with the wanted answer blue and no list.">
      {E => { const x = 92; return <g>
        <Scene x={0} y={16} size={80} scene={FIRST} />
        <T x={0} y={10} a="start" c={ink.picture}>one picture</T>
        <T x={x} y={10} a="start" c={ink.muted}>CLIP: rate a list</T>
        {lines.map(([name, v], i) => <g key={i}><R x={x} y={20 + i * 25} w={E - x - 1} h={20} c={ink.words} fill={ink.fill} />
          <T x={x + 6} y={34 + i * 25} a="start" c={ink.words}>{name}</T><T x={E - 7} y={34 + i * 25} a="end" c={ink.text}>{v}</T></g>)}
        <L plain c={ink.axis} sw={1} dash="4 4" p={[[0, 112], [E, 112]]} />
        <T x={0} y={130} a="start" c={ink.muted}>this lesson: answer in words</T>
        <R x={0} y={140} w={E - 1} h={22} c={ink.words} fill={ink.fill} />
        <T x={8} y={155} a="start" c={ink.words}>What color is the star?</T>
        <L c={ink.line} p={[[E / 2, 164], [E / 2, 182]]} />
        <R x={E / 2 - 34} y={186} w={68} h={22} c={ink.good} fill={ink.fill} />
        <T x={E / 2} y={201} c={ink.good} b>blue</T></g>; }}
    </Canvas>
  </Figure>;
}

const COS = [[0.7, 0.3, 0.1], [0.2, 0.6, 0.5], [0.1, 0.3, 0.5]];
const TERM = [['0.127', '0.127', '0.018'], ['0.049', '0.313', '0.693'], ['0.018', '0.127', '0.693']];

export function PairTableFigure() {
  const w = 44, h = 22, x = 58;
  const head = (y, title) => <g><T x={0} y={y} a="start" c={ink.neutral}>{title}</T>{[1, 2, 3].map(j => <T key={j} x={x + (j - 0.5) * w} y={y + 15} c={ink.words}>text {j}</T>)}</g>;
  const rows = y => [1, 2, 3].map(i => <T key={i} x={0} y={y + (i - 0.5) * h + 3.6} a="start" c={ink.picture}>picture {i}</T>);
  return <Figure id="pair-table">
    <Canvas max={300} height={250} label="Two tables of three pictures and three texts. The upper table holds the cosines. The lower one holds the loss term of each of the nine pairs: 0.127, 0.127, 0.018; 0.049, 0.313, 0.693; 0.018, 0.127, 0.693. Right pairs lie on the diagonal and have a pale frame.">
      {() => <g>
        {head(10, 'cosine of each pair')}{rows(30)}
        <Cells x={x} y={30} w={w} h={h} rows={COS.map(r => r.map(v => num(v, 1)))} />
        {[0, 1, 2].map(i => <R key={i} x={x + i * w + 1.5} y={30 + i * h + 1.5} w={w - 3} h={h - 3} c={ink.truth} sw={2} r={0} />)}
        <L c={ink.line} p={[[x + 1.5 * w, 100], [x + 1.5 * w, 118]]} /><T x={x + 1.5 * w + 8} y={113} a="start" c={ink.muted}>s = 10, b = −5</T>
        {head(134, 'loss term of each pair')}{rows(154)}
        {TERM.map((r, i) => r.map((v, j) => <R key={`${i}${j}`} x={x + j * w} y={154 + i * h} w={w} h={h} c={ink.line} fill={ink.bad} o={Number(v) * 0.6} r={0} />))}
        {TERM.map((r, i) => r.map((v, j) => <T key={`${i}${j}`} x={x + (j + 0.5) * w} y={154 + (i + 0.5) * h + 3.6} c={ink.text}>{v}</T>))}
        {[0, 1, 2].map(i => <R key={i} x={x + i * w + 1.5} y={154 + i * h + 1.5} w={w - 3} h={h - 3} c={ink.truth} sw={2} r={0} />)}
        <T x={0} y={238} a="start" c={ink.truth}>pale frame: right pair</T></g>}
    </Canvas>
  </Figure>;
}

/** Picture, frozen encoder, trained map, rows, question rows, frozen language model, answer. */
export function BridgeFigure() {
  return <Figure id="bridge">
    <Canvas max={320} height={318} label="The path from picture to answer. The picture goes through CLIP's picture encoder, which stays unchanged, and gives 512 numbers. A trained map turns them into four rows of 768 numbers. The rows of the question's words follow. GPT-2, unchanged, reads all rows from left to right and predicts the word blue after the last one.">
      {E => { const m = E / 2, box = (y, c, a, b, dash) => <g><R x={m - 84} y={y} w={168} h={32} c={c} fill={ink.fill} dash={dash} sw={dash ? 1.4 : 2.2} /><T x={m} y={y + 13} c={ink.text}>{a}</T><T x={m} y={y + 26} c={c === ink.line ? ink.muted : c}>{b}</T></g>;
        const n = 11, w = Math.min(20, (E - 4) / n), x0 = m - n * w / 2, y = 182, words = 7;
        return <g>
          <Scene x={m - 22} y={0} size={44} scene={FIRST} />
          <L c={ink.picture} p={[[m, 46], [m, 58]]} />{box(60, ink.line, 'CLIP picture encoder', 'frozen', '5 4')}
          <L c={ink.picture} p={[[m, 94], [m, 114]]} /><T x={m + 8} y={108} a="start" c={ink.picture}>512 numbers</T>
          {box(116, ink.good, 'bridge: one map', 'the only trained part')}
          <L c={ink.good} p={[[m, 150], [x0 + 2 * w, 178]]} />
          {Array.from({ length: n }, (_, i) => <R key={i} x={x0 + i * w + 1} y={y} w={w - 2} h={30} c={i < 4 ? ink.picture : ink.words} fill={i < 4 ? ink.picture : ink.words} o={0.25} r={1} />)}
          <T x={x0 + 2 * w} y={y + 43} c={ink.picture}>4 rows</T><T x={x0 + (4 + words / 2) * w} y={y + 43} c={ink.words}>question</T>
          <L c={ink.line} p={[[m, y + 48], [m, y + 60]]} />{box(y + 62, ink.line, 'GPT-2', 'frozen', '5 4')}
          <L c={ink.good} p={[[m, y + 96], [m, y + 108]]} /><R x={m - 26} y={y + 111} w={52} h={22} c={ink.good} fill={ink.fill} /><T x={m} y={y + 126} c={ink.good} b>blue</T></g>; }}
    </Canvas>
  </Figure>;
}

/** Horizontal bars per kind of question. groups: [{name, bars: [[label, value, color, [lo, hi]?]], lines: [[value, label]]}] */
export function KindBars({ id, groups, label, note }) {
  const row = 17, headH = 20, foot = 18, height = groups.reduce((h, g) => h + headH + g.bars.length * row + foot, 0);
  return <Figure id={id}>
    <Canvas max={360} height={height + 14} label={label}>
      {E => { const x0 = 98, w = E - x0 - 34, px = v => x0 + v / 100 * w; let y = 0;
        return <g>{groups.map(g => { const top = y; y += headH + g.bars.length * row + foot; const base = top + headH;
          return <g key={g.name}>
            <T x={0} y={top + 12} a="start" c={ink.text} b>{g.name}</T>
            <L plain c={ink.axis} sw={1} p={[[x0, base - 2], [x0, base + g.bars.length * row]]} />
            {g.lines.map(([v]) => <L key={v} plain c={ink.truth} sw={1.4} dash="3 3" p={[[px(v), base - 3], [px(v), base + g.bars.length * row + 3]]} />)}
            {g.bars.map(([name, v, c, dots], i) => <g key={name}>
              <T x={0} y={base + i * row + 11} a="start" c={c}>{name}</T>
              <R x={x0} y={base + i * row + 3} w={v / 100 * w} h={10} c={c} fill={c} o={0.55} r={0} sw={1} />
              {dots && dots.map((d, j) => <Mark key={j} x={px(d)} y={base + i * row + 8} c={ink.truth} size={1.7} />)}
              <R x={Math.max(px(v), dots ? px(Math.max(...dots)) : 0) + 3} y={base + i * row + 2} w={num(v, 0).length * 6.2 + 4} h={12} c="none" fill={ink.ground} r={0} />
              <T x={Math.max(px(v), dots ? px(Math.max(...dots)) : 0) + 5} y={base + i * row + 11.5} a="start" c={ink.text}>{num(v, 0)}</T></g>)}
          </g>; })}
          <T x={x0} y={height + 6} c={ink.muted}>0</T><T x={px(100)} y={height + 6} c={ink.muted}>100%</T></g>; }}
    </Canvas>
    {note}
  </Figure>;
}

export function RowsFigure() {
  const grid = (x, y, s) => <g>{Array.from({ length: 8 }, (_, i) => <g key={i}><L plain c={ink.picture} sw={0.8} p={[[x + i * s / 7, y], [x + i * s / 7, y + s]]} /><L plain c={ink.picture} sw={0.8} p={[[x, y + i * s / 7], [x + s, y + i * s / 7]]} /></g>)}</g>;
  const rows = [['pooled', '512 numbers', '4 rows', 4, false], ['averaged', '49 patches, one mean', '1 row', 1, true], ['patches', '49 patches', '49 rows', 49, true]];
  return <Figure id="rows">
    <Canvas max={330} height={262} label="Three ways to hand the same picture to the language model. Pooled: CLIP's 512 numbers become 4 rows. Averaged: the 49 patch rows are averaged to one row. Patches: the 49 rows stay apart.">
      {E => <g>{rows.map(([name, from, to, n, patch], i) => { const y = 4 + i * 88, x = 92, perLine = 25, step = Math.min(6.4, (E - x) / perLine);
        return <g key={name}><Scene x={0} y={y} size={76} scene={FIRST} />{patch && grid(0, y, 76)}
          <T x={x} y={y + 11} a="start" c={ink.text} b>{name}</T><T x={x} y={y + 27} a="start" c={ink.picture}>{from}</T>
          {Array.from({ length: n }, (_, j) => <R key={j} x={x + (j % perLine) * step} y={y + 36 + Math.floor(j / perLine) * 15} w={step - 1.6} h={12} c={ink.good} fill={ink.good} o={0.35} r={0} sw={1} />)}
          <T x={x} y={y + 76} a="start" c={ink.good}>{to}</T></g>; })}</g>}
    </Canvas>
  </Figure>;
}

export function ConnectorsFigure() {
  const strip = (x, y, n, c, w = 7, h = 16) => Array.from({ length: n }, (_, i) => <R key={i} x={x + i * w} y={y} w={w - 1.6} h={h} c={c} fill={c} o={0.35} r={0} sw={1} />);
  return <Figure id="connectors">
    <Canvas max={330} height={330} label="Three connectors. All rows in front: every patch row is mapped and stands before the words, so the language model carries all of them. Learned queries: a small trained network lets a fixed number of queries, 32 in BLIP-2, collect from all patch rows, and only those stand before the words. Separate memory: the words alone go through the language model, and trained layers between its own layers look things up in the picture rows.">
      {E => { const x = 0, w = E - 1; return <g>
        <T x={x} y={12} a="start" c={ink.text} b>1. all rows in front</T>
        {strip(x, 24, 14, ink.picture)}{strip(x + 104, 24, 6, ink.words)}<T x={x} y={54} a="start" c={ink.picture}>all patches</T><T x={x + 104} y={54} a="start" c={ink.words}>words</T>
        <R x={x} y={62} w={w} h={20} c={ink.line} dash="5 4" /><T x={x + w / 2} y={76} c={ink.muted}>language model</T>
        <T x={x} y={118} a="start" c={ink.text} b>2. learned queries</T>
        {strip(x, 130, 14, ink.picture)}<L c={ink.good} p={[[x + 100, 138], [x + 116, 138]]} />{strip(x + 122, 130, 5, ink.good)}{strip(x + 162, 130, 6, ink.words)}
        <T x={x} y={160} a="start" c={ink.picture}>all patches</T><T x={x + 157} y={160} a="end" c={ink.good}>32 rows</T><T x={x + 164} y={160} a="start" c={ink.words}>words</T>
        <R x={x + 118} y={168} w={w - 118} h={20} c={ink.line} dash="5 4" /><T x={x + 118 + (w - 118) / 2} y={182} c={ink.muted}>language model</T>
        <T x={x} y={224} a="start" c={ink.text} b>3. separate memory</T>
        {strip(x, 256, 10, ink.picture)}<T x={x} y={286} a="start" c={ink.picture}>picture rows</T>
        {strip(x + 122, 234, 6, ink.words)}<T x={x + 170} y={246} a="start" c={ink.words}>words</T>
        {[0, 1].map(i => <g key={i}><R x={x + 118} y={256 + i * 37} w={w - 118} h={14} c={ink.line} dash="5 4" /><R x={x + 118} y={273 + i * 37} w={w - 118} h={14} c={ink.good} fill={ink.good} o={0.2} />
          <T x={x + 118 + (w - 118) / 2} y={284 + i * 37} c={ink.good}>look up</T></g>)}
        <L c={ink.good} p={[[x + 74, 264], [x + 96, 264], [x + 96, 280], [x + 115, 280]]} /><L c={ink.good} p={[[x + 96, 280], [x + 96, 317], [x + 115, 317]]} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'dashed grey: a layer of the language model', c: ink.line, line: true, dash: '5 4' }, { name: 'cyan: trained to connect', c: ink.good, shape: 'square' }]} />
  </Figure>;
}

const SEEDS = <Key items={[{ name: 'pale dots: the three random starts', c: ink.truth, shape: 'circle' }, { name: 'dashed: any one of the three objects', c: ink.truth, line: true, dash: '3 3' }]} />;

/** Section 5. Percent right on 2,000 test scenes; numbers from results.json. */
export function PooledFigure() {
  const kinds = [['presence', 50, 49, 98.9, [99.0, 98.6, 99.1], 99.7, []], ['color', 16.2, 16.4, 61.0, [59.6, 55.6, 67.7], 99.8, [[100 / 3]]], ['place', 16.4, 16.8, 35.0, [35.5, 35.8, 33.9], 87.8, [[100 / 3]]]];
  return <KindBars id="pooled" label="Pooled bridge, percent right. Presence: without picture 50, another picture 49, own picture 99, probe 100. Color: 16, 16, 61, probe 100. Place: 16, 17, 35, probe 88; for color and place, naming any one of the three objects gives 33."
    groups={kinds.map(([name, none, other, own, dots, probe, lines]) => ({ name, lines, bars: [['no picture', none, ink.muted], ['another picture', other, ink.bad], ['own picture', own, ink.good, dots], ['probe', probe, ink.picture]] }))} note={SEEDS} />;
}

/** Section 6. The three bridges side by side. */
export function ArmsFigure() {
  const kinds = [['presence', [86.1, [91.0, 80.8, 86.6]], [98.9, [99.0, 98.6, 99.1]], [99.8, [99.8, 99.8, 100]], []], ['color', [41.8, [43.8, 39.6, 42.0]], [61.0, [59.6, 55.6, 67.7]], [99.6, [99.8, 99.5, 99.5]], [[100 / 3]]], ['place', [35.9, [35.4, 36.8, 35.6]], [35.0, [35.5, 35.8, 33.9]], [67.3, [64.7, 70.0, 67.3]], [[100 / 3]]]];
  return <KindBars id="arms" label="Three bridges, percent right. Presence: averaged 86, pooled 99, patches 100. Color: averaged 42, pooled 61, patches 100. Place: averaged 36, pooled 35, patches 67; for color and place, naming any one of the three objects gives 33."
    groups={kinds.map(([name, a, p, q, lines]) => ({ name, lines, bars: [['averaged', a[0], ink.words, a[1]], ['pooled', p[0], ink.neutral, p[1]], ['patches', q[0], ink.good, q[1]]] }))} note={SEEDS} />;
}
