import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './TransferMetaShared.jsx';
import { CELLS, HELD, WORLDS } from '../../../data/transfer-meta-results.js';

/* Drawings of "Transfer Learning vs. Meta-Learning". */

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 9} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/** Two past clients who contradict each other, two who agree, and the best single line for each pair. */
export function BeigeFigure() {
  const panel = (E, top, likes, usual, title) => {
    const x0 = 24, x1 = E - 8, y0 = top + 36, y1 = top + 112, xs = v => x0 + (v + 2) / 4 * (x1 - x0), ys = v => (y0 + y1) / 2 - v / 2.4 * (y1 - y0) / 2;
    const line = w => [[xs(-2), ys(-2 * w)], [xs(2), ys(2 * w)]];
    return <g key={title}>
      <T x={2} y={top + 11} a="start" c={ink.text} b>{title}</T>
      <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[-2, 0, 2].map(v => [v, fixed(v, 0)])} yTicks={[-2, 0, 2].map(v => [v, fixed(v, 0)])} xName="warmth of the colour" yName="liking" />
      <L plain c={ink.truth} sw={1.8} p={line(likes[0])} /><L plain c={ink.truth} sw={1.8} dash="2 4" p={line(likes[1])} />
      <L plain c={ink.one} sw={3} dash="8 4" p={line(usual)} />
    </g>;
  };
  return <Figure id="beige">
    <Canvas label="Liking against warmth. Above: one client's line rises with slope 1, the other's falls with slope minus 1, and the best single line lies flat at 0. Below: two clients with slopes 1.1 and 0.9, and the best single line with slope 1 runs between them." height={294} max={300}>
      {E => <g>{panel(E, 0, [1, -1], 0, 'Likes +1 and −1')}{panel(E, 152, [1.1, 0.9], 1, 'Likes 1.1 and 0.9')}</g>}
    </Canvas>
    <Key items={[{ name: 'first past client', line: true, c: ink.truth }, { name: 'second past client', line: true, dash: '2 4', c: ink.truth }, { name: 'best single line for both', line: true, dash: '8 4', c: ink.one }]} />
  </Figure>;
}

/** What one training step does with the 20 marks of a past client. */
export function PlansFigure() {
  const dots = (x, y, n, c, hollow, w) => Array.from({ length: n }, (_, i) => <C key={i} x={x + (i % 10) * w / 9} y={y + Math.floor(i / 10) * 8} r={2.4} c={c} fill={hollow ? ink.ground : c} sw={1.4} />);
  return <Figure id="plans">
    <Canvas label="Two ways to use the 20 marks of a past client. Transfer: all 20 marks are forecast from the shared layer and this client's stored correction, and the miss changes eye, layer and correction. Practising: 10 marks are used to work out a layer for the client, the other 10 are forecast with it, and the miss changes the eye, the usual layer and the pull." height={262} max={300}>
      {E => { const m = E / 2, w = Math.min(120, E * 0.42); return <g>
        <T x={2} y={12} a="start" c={ink.shared} b>Transfer</T>
        {dots(m - w / 2, 27, 20, ink.shared, false, w)}<T x={m} y={52}>all 20 marks are forecast</T>
        <L c={ink.neutral} p={[[m, 57], [m, 70]]} />
        <R x={m - 88} y={72} w={176} h={32} c={ink.shared} /><T x={m} y={85}>eye, shared layer and</T><T x={m} y={98}>this client’s correction</T>
        <T x={m} y={118} c={ink.shared}>change to forecast better</T>
        <L plain c={ink.axis} sw={1} p={[[2, 129], [E - 2, 129]]} />
        <T x={2} y={145} a="start" c={ink.practise} b>Practising</T>
        {dots(m - w / 2, 160, 10, ink.practise, false, w)}<T x={m} y={177}>10 marks give this client’s layer</T>
        <L c={ink.neutral} p={[[m, 182], [m, 192]]} />
        {dots(m - w / 2, 199, 10, ink.practise, true, w)}<T x={m} y={216}>the 10 others are forecast with it</T>
        <L c={ink.neutral} p={[[m, 221], [m, 231]]} />
        <T x={m} y={243} c={ink.practise}>eye, usual layer and pull change</T><T x={m} y={257} c={ink.practise}>to make that forecast better</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

const ARMS = { 'one answer': ['one', 'one answer for all', 'square', '8 4'], 'shared plus correction': ['shared', 'shared layer plus correction', 'triangle', undefined], practise: ['practise', 'practising', 'circle', undefined], products: ['ready', 'ready products', 'diamond', '3 3'] };

/** Error against the number of marks, 200 past clients. */
export function MarksFigure() {
  const Ks = [0, 1, 3, 5, 10, 30, 100], at = K => Math.log10(K + 1) / Math.log10(101);
  const panel = (E, top, cell, title) => {
    const x0 = 28, x1 = E - 12, y0 = top + 36, y1 = top + 134, xs = K => x0 + 4 + at(K) * (x1 - x0 - 4), ys = v => y1 - Math.min(v, 1.1) / 1.1 * (y1 - y0);
    return <g key={cell}>
      <T x={2} y={top + 11} a="start" c={ink.text} b>{title}</T>
      <L plain c={ink.muted} sw={1} dash="1 3" p={[[x0, ys(1)], [x1, ys(1)]]} />
      <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={Ks.map(K => [K, String(K)])} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xName="marks of the new client" yName="taste left unexplained" />
      {Object.entries(ARMS).map(([arm, [c, , shape, dash]]) => <g key={arm}>
        <L plain c={ink[c]} sw={2.2} dash={dash} p={Ks.map(K => [xs(K), ys(CELLS[cell][arm].habit[K])])} />
        {Ks.map(K => <Mark key={K} x={xs(K)} y={ys(CELLS[cell][arm].habit[K])} shape={shape} c={ink[c]} size={2.6} />)}
      </g>)}
    </g>;
  };
  const say = cell => Object.entries(ARMS).map(([arm, [, name]]) => `${name} ${fixed(CELLS[cell][arm].habit[5], 2)}`).join(', ');
  return <Figure id="marks">
    <Canvas label={`Taste left unexplained against the number of marks, with the learned habit. At 5 marks and no agreement: ${say('0/200')}. At full agreement: ${say('1/200')}.`} height={342} max={320}>
      {E => <g>{panel(E, 0, '0/200', 'Past clients contradict each other')}{panel(E, 176, '1/200', 'Past clients agree')}</g>}
    </Canvas>
    <Key items={[...Object.values(ARMS).map(([c, name, shape]) => ({ name, shape, c: ink[c] })), { name: '1 = saying “no liking either way”', line: true, dash: '1 3', c: ink.muted }]} />
  </Figure>;
}

/** How much of the three directions of taste can be read off each body. */
export function HeldFigure() {
  const rows = [['untrained', 'untrained'], ['one answer', 'one answer'], ['shared plus correction', 'shared + corr.'], ['practise', 'practising']];
  const panel = (E, top, cell, title) => { const x0 = 96, xs = v => x0 + v * (E - x0 - 10); return <g key={cell}>
    <T x={2} y={top + 11} a="start" c={ink.text} b>{title}</T>
    {rows.map(([arm, name], i) => { const y = top + 27 + i * 18, c = arm === 'untrained' ? ink.muted : ink[ARMS[arm][0]]; return <g key={arm}>
      <T x={2} y={y + 3.5} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[xs(0), y], [xs(1), y]]} />
      {HELD[cell][arm].map((v, j) => <Mark key={j} x={xs(v)} y={y} c={c} shape={j ? 'cross' : 'circle'} size={j ? 2.8 : 4} hollow={!j} />)}
    </g>; })}
    {[0, 0.5, 1].map(v => <T key={v} x={xs(v)} y={top + 100} c={ink.muted}>{v}</T>)}
    <T x={E - 2} y={top + 114} a="end" c={ink.muted}>share that can be read off</T>
  </g>; };
  const say = cell => rows.map(([arm, name]) => `${name} ${HELD[cell][arm].map(v => fixed(v, 2)).join(', ')}`).join('; ');
  return <Figure id="held">
    <Canvas label={`Share of each direction of taste that can be read off the eye, first the common one, then the two others. No agreement: ${say('0/200')}. Full agreement: ${say('1/200')}.`} height={248} max={320}>
      {E => <g>{panel(E, 0, '0/200', 'Past clients contradict each other')}{panel(E, 130, '1/200', 'Past clients agree')}</g>}
    </Canvas>
    <Key items={[{ name: 'the direction that agreeing clients like', shape: 'circle', hollow: true, c: ink.neutral }, { name: 'the two other directions', shape: 'cross', c: ink.neutral }]} />
  </Figure>;
}

/** Every final world at 5 marks, by the number of past clients. */
export function FewFigure() {
  const groups = [['0/20', '20'], ['0/200', '200']], arms = ['shared plus correction', 'practise'];
  return <Figure id="few">
    <Canvas label={`Taste left unexplained at 5 marks in five worlds. ${groups.map(([cell, n]) => `${n} past clients: ${arms.map(arm => `${ARMS[arm][1]} ${WORLDS[cell][arm].map(v => fixed(v, 2)).join(', ')}`).join('; ')}`).join('. ')}.`} height={206} max={320}>
      {E => { const x0 = 28, x1 = E - 6, y0 = 26, y1 = 170, step = (x1 - x0) / 2, top = 1.1, ys = v => y1 - Math.min(v, top) / top * (y1 - y0); return <g>
        <L plain c={ink.muted} sw={1} dash="1 3" p={[[x0, ys(1)], [x1, ys(1)]]} />
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 0.5, 1].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        <T x={2} y={13} a="start" c={ink.muted}>taste left unexplained, 5 marks</T>
        {groups.map(([cell, n], g) => { const xa = x0 + step * (g + 0.28), xb = x0 + step * (g + 0.72); return <g key={cell}>
          {WORLDS[cell][arms[0]].map((v, i) => <L key={i} plain c={ink.axis} sw={1} p={[[xa, ys(v)], [xb, ys(WORLDS[cell][arms[1]][i])]]} />)}
          {WORLDS[cell][arms[0]].map((v, i) => <Mark key={i} x={xa} y={ys(v)} shape="triangle" c={ink.shared} size={3} />)}
          {WORLDS[cell][arms[1]].map((v, i) => <Mark key={i} x={xb} y={ys(v)} c={ink.practise} size={3} />)}
          <T x={(xa + xb) / 2} y={y1 + 14} c={ink.neutral}>{n}</T>
        </g>; })}
        <T x={x1} y={y1 + 29} a="end" c={ink.muted}>past clients</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'shared layer plus correction', shape: 'triangle', c: ink.shared }, { name: 'practising', shape: 'circle', c: ink.practise }, { name: 'one world', line: true, c: ink.axis }, { name: '1 = saying “no liking either way”', line: true, dash: '1 3', c: ink.muted }]} />
  </Figure>;
}
