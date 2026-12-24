import { Canvas, Dot, Figure, Fruit, Img, L, R, T, fixed, ink } from './SsvShared.jsx';
import { NEIGHBOURS } from '../../../data/ssv-results.js';

/* Drawings of the self-supervised vision overview. */

/** The opening: two asked-for fruits and the five labelled pictures each model finds most similar. */
export function NearestFigure() {
  const { size, queries } = NEIGHBOURS, sheet = '/learn-code/ssv/page/neighbours.png';
  const tile = (k, ripe, x, y, w, c) => <g key={`${x}:${y}`}><Img x={x} y={y} w={w} h={w} href={sheet} size={[size[0] * 20, size[1] * 20]} view={[(k % size[0]) * 20, Math.floor(k / size[0]) * 20, 20, 20]} sharp c={c} />{ripe && <Dot x={x + w / 2} y={y + w * 0.55} />}</g>;
  return <Figure id="nearest"><Canvas max={250} height={368} label={queries.map(q => `Asked for ${q.ripe ? 'a ripe' : 'an unripe'} fruit. ${q.rows.map(r => `${r.name}: ${r.same} of the 5 most similar are as ripe`).join('; ')}.`).join(' ')}>
    {E => { const w = 34, gap = 5, x0 = E - 5 * w - 4 * gap;
      return <g>{queries.map((q, a) => { const y0 = a * 180;
        return <g key={a}>
          <T x={0} y={y0 + 10} a="start" c={ink.text}>asked</T>{tile(q.tile, q.ripe, 0, y0 + 16, w, ink.text)}
          {q.rows.map((row, i) => { const y = y0 + i * 57;
            return <g key={row.name}><T x={x0} y={y + 10} a="start" c={ink.text}>{`${row.name}: ${row.same} of 5`}</T>
              {row.tiles.map((k, j) => tile(k, row.ripe[j], x0 + j * (w + gap), y + 16, w, ink.line))}</g>; })}
        </g>; })}<T x={0} y={364} a="start" c={ink.ripe}>dot = ripe, no dot = unripe</T></g>; }}
  </Canvas></Figure>;
}

/** Section 1: the four demands. Left the input, right the target, between them what is compared. */
export function DemandsFigure() {
  const W = 40, arrow = (x1, x2, y) => <L p={[[x1, y], [x2, y]]} c={ink.neutral} head={5} />;
  const net = (x, y, c = ink.neutral) => <L plain close c={c} fill={ink.fill} sw={1.6} p={[[x, y - 13], [x + 22, y - 7], [x + 22, y + 7], [x, y + 13]]} />;
  const mirrorNet = (x, y, c, dash) => <L plain close c={c} dash={dash} fill={ink.fill} sw={1.6} p={[[x + 22, y - 13], [x, y - 7], [x, y + 7], [x + 22, y + 13]]} />;
  const bars = (x, y, v, c) => <g>{v.map((n, i) => <R key={i} x={x} y={y - 12 + i * 8.4} w={18 * n} h={6} r={0} c={c} fill={c} o={0.7} sw={1} />)}</g>;
  const same = (x, y) => <T x={x} y={y + 3.6} b c={ink.text}>=?</T>;
  const hidden = (x, y) => [[0, 0], [2, 0], [3, 0], [0, 1], [1, 1], [3, 1], [0, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3]].map(([i, j]) => <R key={`${i}${j}`} x={x + i * 10} y={y + j * 10} w={10} h={10} r={0} c="#4a4640" fill="#4a4640" sw={0.5} />);
  const rows = [
    ['two views must agree', 'network', 'same network', (x, y, m) => <g><Fruit x={0} y={y} w={W} long dx={-1.5} /><Fruit x={x} y={y} w={W} long dx={1.5} dy={-1} paper="#c9c4ba" />
      {arrow(42, 52, m)}{net(54, m)}{bars(82, m, [0.9, 0.3, 0.6], ink.neutral)}{same(x / 2 + W / 2, m)}{bars(x - 60, m, [0.8, 0.35, 0.65], ink.target)}{mirrorNet(x - 36, m, ink.neutral)}{arrow(x - 2, x - 12, m)}</g>],
    ['hidden parts must be filled in', 'network', '', (x, y, m) => <g><Fruit x={0} y={y} w={W} long>{hidden(0, y)}</Fruit>{arrow(42, 52, m)}{net(54, m)}{arrow(78, 88, m)}
      <Fruit x={90} y={y} w={W} long leaf="both" body="#8b72a8" />{same((130 + x) / 2, m)}<Fruit x={x} y={y} w={W} long c={ink.target} /></g>],
    ['a teacher must be matched', 'student', 'teacher', (x, y, m) => <g><Fruit x={0} y={y} w={W} long dx={-1.5} /><Fruit x={x} y={y} w={W} long dx={1.5} dy={-1} paper="#c9c4ba" />
      {arrow(42, 52, m)}{net(54, m)}{bars(82, m, [0.35, 0.8, 0.3], ink.neutral)}{same(x / 2 + W / 2, m)}{bars(x - 60, m, [0.1, 1, 0.15], ink.target)}{mirrorNet(x - 36, m, ink.target, '4 3')}{arrow(x - 2, x - 12, m)}</g>],
    ['a caption must be matched', 'network', 'text network', (x, y, m) => <g><Fruit x={0} y={y} w={W} long />{arrow(42, 52, m)}{net(54, m)}{bars(82, m, [0.7, 0.5, 0.9], ink.neutral)}{same(x / 2 + W / 2, m)}
      {bars(x - 60, m, [0.75, 0.4, 0.85], ink.target)}{mirrorNet(x - 36, m, ink.neutral)}{arrow(x - 2, x - 12, m)}<T x={x + 20} y={m - 4} c={ink.target}>a ripe</T><T x={x + 20} y={m + 10} c={ink.target}>plum</T></g>],
  ];
  return <Figure id="demands"><Canvas max={280} height={334} label="Four rows. Two views of one fruit go through the same network and their features must agree. A fruit with three quarters of its blocks hidden goes through a network whose guess must equal the true pixels. A student network must give the same answer as a teacher network that sees another view. A picture network must match the features of the caption, a ripe plum, from a text network.">
    {E => { const x = E - W; return <g>{rows.map(([title, left, right, draw], i) => { const y = i * 85 + 17;
      return <g key={title}><T x={0} y={y - 6} a="start" b c={ink.text}>{title}</T>{draw(x, y, y + W / 2)}
        <T x={46} y={y + 53} a="start" c={ink.muted}>{left}</T>{right && <T x={x - 8} y={y + 53} a="end" c={ink.muted}>{right}</T>}
        {i === 1 && <g><T x={110} y={y + 53} c={ink.muted}>guess</T><T x={E} y={y + 53} a="end" c={ink.target}>true</T></g>}</g>; })}</g>; }}
  </Canvas></Figure>;
}

/** Section 4: a hidden leaf that points left or right with equal chance. */
export function AverageFigure() {
  return <Figure id="average"><Canvas max={250} height={116} label="A hidden leaf points left or right, equally often. Always guessing left has mean squared error 0.50, always guessing right 0.50, and guessing the average, a faint leaf on both sides, 0.25.">
    {E => { const w = 62, step = (E - w) / 2;
      return <g>{[['left', 'left', 0.5], ['average', 'both', 0.25], ['right', 'right', 0.5]].map(([name, leaf, error], i) => <g key={name}>
        <T x={i * step + w / 2} y={10} c={ink.text}>{name}</T>
        <Fruit x={i * step} y={17} w={w} leaf={leaf} />
        <T x={i * step + w / 2} y={94} b={i === 1} c={ink.text}>{fixed(error, 2)}</T></g>)}
        <T x={E / 2} y={111} c={ink.muted}>mean squared error of the guess</T></g>; }}
  </Canvas></Figure>;
}

/** Section 4: what a teacher answers for three fruits, and the cost of matching it exactly. */
export function CollapseFigure() {
  const fruits = [{ long: false }, { long: true, leaf: 'left' }, { long: false, leaf: 'left' }];
  const rows = [['useful', [0.9, 0.1, 0.9], '0.33'], ['certain', [1, 1, 1], '0'], ['even', [0.5, 0.5, 0.5], '0.69']];
  return <Figure id="collapse"><Canvas max={270} height={192} label="A teacher sorts three equally ripe fruits into group 1 or 2. Useful: 0.9 and 0.1 for the two round fruits, 0.1 and 0.9 for the long one, and matching it costs 0.33. Certain: group 1 with share 1 for every fruit, cost 0. Even: 0.5 and 0.5 for every fruit, cost 0.69.">
    {E => { const w = 36, x0 = 52, step = (E - x0 - 40) / 3;
      return <g>{fruits.map((f, j) => <Fruit key={j} x={x0 + j * step + 4} y={0} w={w} {...f} />)}
        <T x={E} y={30} a="end" c={ink.text}>cost</T>
        {rows.map(([name, first, cost], i) => { const base = 82 + i * 44;
          return <g key={name}><T x={0} y={base - 8} a="start" c={ink.text}>{name}</T>
            {first.map((p, j) => { const x = x0 + j * step + 4; return <g key={j}>
              <R x={x + 3} y={base - 32 * p} w={13} h={32 * p} r={0} c={ink.neutral} fill={ink.neutral} o={0.85} sw={1} />
              <R x={x + 20} y={base - 32 * (1 - p)} w={13} h={32 * (1 - p)} r={0} c={ink.neutral} sw={1.2} />
              <L plain c={ink.axis} sw={1} p={[[x, base], [x + w, base]]} /></g>; })}
            <T x={E} y={base - 8} a="end" c={ink.text}>{cost}</T></g>; })}
        <T x={x0 + 4 + 9.5} y={184} c={ink.text}>1</T><T x={x0 + 4 + 26.5} y={184} c={ink.text}>2</T><T x={x0 + 46} y={184} a="start" c={ink.muted}>share of each group</T>
      </g>; }}
  </Canvas></Figure>;
}

/** Section 6: two published pairs of models whose order differs between two tests. */
export function ReversalFigure() {
  const pairs = [
    { a: 'linear layer', b: 'fully tuned', rows: [['MoCo v3', 77.6, 84.1, true], ['MAE', 75.8, 85.9, false]] },
    { a: 'linear layer', b: 'nearest', rows: [['MoCo v2', 72.7, 64.4, true], ['BYOL', 71.4, 66.6, false]] },
  ];
  return <Figure id="reversals"><Canvas max={300} height={168} label="Two pairs of models on ImageNet. With a linear layer MoCo v3 is ahead of MAE, 77.6 to 75.8; fully tuned, MAE is ahead, 85.9 to 84.1. With a linear layer MoCo v2 is ahead of BYOL, 72.7 to 71.4; with nearest neighbours BYOL is ahead, 66.6 to 64.4.">
    {E => <g>{pairs.map(({ a, b, rows }, k) => { const y = k * 88, l = 82, r = E - 82;
      return <g key={b}><T x={0} y={y + 10} a="start" c={ink.muted}>{a}</T><T x={E} y={y + 10} a="end" c={ink.muted}>{b}</T>
        {rows.map(([name, left, right, solid], i) => { const c = solid ? ink.text : ink.neutral, y1 = y + 32 + i * 28, y2 = y + 32 + (1 - i) * 28;
          return <g key={name}><L plain c={c} sw={2.4} dash={solid ? undefined : '6 4'} p={[[l, y1], [r, y2]]} />
            <T x={l - 5} y={y1 + 3.6} a="end" c={c}>{`${name} ${fixed(left, 1)}`}</T><T x={r + 5} y={y2 + 3.6} a="start" c={c}>{`${fixed(right, 1)} ${name}`}</T></g>; })}</g>; })}</g>}
  </Canvas></Figure>;
}
