import { Arrow, Box, Canvas, Figure, Label, boxSize, ink, textWidth } from './JaxShared.jsx';

/* Static drawings of the JAX lesson, in reading order:
 *   PytreeStateFigure  §2  a parameter pytree passes through one update call
 *   GradientTreeFigure §3  params tree → gradient tree → next tree, leaf by leaf
 *   VmapAxesFigure     §4  shared parameters and mapped data axes in vmap
 *   TracingFigure      §5  tracing into a recipe and a cache key
 *   BranchFigure       §5  a value-dependent if versus jnp.where
 *   ScanCarryFigure    §6  the scan carry and its recorded losses
 *   KeySplitFigure     §7  splitting random keys; a consumed key is not reused
 * Layouts are computed in CSS pixels from the measured width and label size fs. */

/* ------------------------------------------------------------ tree primitive */

/** A container node with leaf boxes beneath it. `leaves` are {lines, colour}. */
function treeGeometry(root, leaves, fs, leafW) {
  const rootBox = boxSize([root], fs);
  const leafBoxes = leaves.map(leaf => boxSize(leaf.lines, fs));
  const w0 = leafW ?? Math.max(...leafBoxes.map(box => box.w));
  const gap = 0.8 * fs;
  const leavesW = leaves.length * w0 + (leaves.length - 1) * gap;
  const leafH = Math.max(...leafBoxes.map(box => box.h));
  const w = Math.max(rootBox.w, leavesW);
  return { rootBox, leafW: w0, gap, leavesW, leafH, w, h: rootBox.h + 1.2 * fs + leafH };
}

function Tree({ x, y, g, root, leaves, fs, rootStroke = ink.box, rootColour = ink.neutral, dash }) {
  const cx = x + g.w / 2;
  const rootY = y;
  const leafY = y + g.rootBox.h + 1.2 * fs;
  const left = cx - g.leavesW / 2;
  return <g>
    {leaves.map((leaf, index) => {
      const lx = left + index * (g.leafW + g.gap);
      return <line key={`c${index}`} x1={cx} y1={rootY + g.rootBox.h} x2={lx + g.leafW / 2} y2={leafY} stroke={ink.muted} strokeWidth="1.2" />;
    })}
    <Box x={cx - g.rootBox.w / 2} y={rootY} w={g.rootBox.w} h={g.rootBox.h} lines={[root]} fs={fs} stroke={rootStroke} colour={rootColour} dash={dash} />
    {leaves.map((leaf, index) => {
      const lx = left + index * (g.leafW + g.gap);
      return <Box key={index} x={lx} y={leafY} w={g.leafW} h={g.leafH} lines={leaf.lines} fs={fs} stroke={leaf.colour} colour={leaf.colour} dash={dash} />;
    })}
  </g>;
}

/** A row of square cells with printed values. */
function Cells({ x, y, size, values, stroke = ink.box, colour = ink.data, dash, fill = ink.fill }) {
  return <g>{values.map((value, index) => <g key={index}>
    <rect x={x + index * size} y={y} width={size} height={size} fill={fill} stroke={stroke} strokeWidth="1.3" strokeDasharray={dash} />
    {value !== '' && <Label x={x + index * size + size / 2} y={y + size / 2 + 0.35 * size / 1.9} anchor="middle" fill={colour}>{value}</Label>}
  </g>)}</g>;
}

/* ------------------------------------------------------------ §2 pytree through one call */

export function PytreeStateFigure() {
  const describe = 'A pytree named params is a dictionary node with two leaves, w and b, each a float32 scalar array (shape empty). Together with the data arrays x and y, each float32 of length four holding −2, −1, 1, 2 and −3, −1, 3, 5, it enters the function update(params, x, y), which computes loss, gradient and step. The function returns another dictionary with the same two leaves. The caller assigns the returned tree and passes it to the next call; an arrow loops from the returned tree back to the input.';
  return <Figure id="pytree-state">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const channel = 2.2 * fs;
      const leaves = [{ lines: ['w f32[]'] }, { lines: ['b f32[]'] }];
      const tree = treeGeometry('params (dict)', leaves, fs);
      const cell = 2.3 * fs;
      const arrayW = 1.6 * fs + 4 * cell;
      const arraysH = 2 * cell + 0.6 * fs + 1.4 * fs;
      const avail = W - channel;
      const together = tree.w + 1.6 * fs + arrayW <= avail;
      const row1H = together ? Math.max(tree.h, arraysH) : tree.h + 1.2 * fs + arraysH;
      const call = boxSize(['update(params, x, y)', 'loss → grad → step'], fs);
      const out = treeGeometry('returned (dict)', leaves, fs);
      const y1 = 0.4 * fs;
      const y2 = y1 + row1H + 2.4 * fs;
      const y3 = y2 + call.h + 2.4 * fs;
      const y4 = y3 + out.h + 1.6 * fs;
      return { channel, leaves, tree, cell, arrayW, together, row1H, call, out, y1, y2, y3, y4, height: y4 + 0.6 * fs };
    }}>{({ width: W, fs, channel, leaves, tree, cell, arrayW, together, row1H, call, out, y1, y2, y3, y4 }) => {
      const avail = W - channel;
      const cx = channel + avail / 2;
      const rowW = together ? tree.w + 1.6 * fs + arrayW : Math.max(tree.w, arrayW);
      const treeX = together ? cx - rowW / 2 : cx - tree.w / 2;
      const arrayX = together ? treeX + tree.w + 1.6 * fs : cx - arrayW / 2;
      const arrayY = together ? y1 + (row1H - (2 * cell + 2 * fs)) / 2 : y1 + tree.h + 1.2 * fs;
      const coloured = [{ lines: ['w f32[]'], colour: ink.w }, { lines: ['b f32[]'], colour: ink.b }];
      const outX = cx - out.w / 2;
      const loopX = channel * 0.45;
      const outMid = y3 + out.rootBox.h / 2;
      const inMid = y1 + tree.rootBox.h / 2;
      const inRootLeft = treeX + tree.w / 2 - tree.rootBox.w / 2;
      const outRootLeft = outX + out.w / 2 - out.rootBox.w / 2;
      const array = (name, values, y) => <g>
        <Label x={arrayX} y={y + cell / 2 + 0.35 * fs} fill={ink.data}>{name}</Label>
        <Cells x={arrayX + 1.6 * fs} y={y} size={cell} values={values} />
      </g>;
      return <>
        <Tree x={treeX} y={y1} g={tree} root="params (dict)" leaves={coloured} fs={fs} />
        {array('x', ['−2', '−1', '1', '2'], arrayY)}
        {array('y', ['−3', '−1', '3', '5'], arrayY + cell + 0.6 * fs)}
        <Label x={arrayX + 1.6 * fs} y={arrayY + 2 * cell + 0.6 * fs + 1.2 * fs} fill={ink.muted}>each f32[4]</Label>
        <Arrow x1={cx} y1={y1 + row1H + 0.5 * fs} x2={cx} y2={y2} />
        <Box x={cx - call.w / 2} y={y2} w={call.w} h={call.h} lines={['update(params, x, y)', ['loss → grad → step', ink.muted]]} fs={fs} />
        <Arrow x1={cx} y1={y2 + call.h} x2={cx} y2={y3} colour={ink.focus} />
        <Tree x={outX} y={y3} g={out} root="returned (dict)" leaves={coloured} fs={fs} rootStroke={ink.focus} rootColour={ink.focus} />
        <polyline points={`${outRootLeft},${outMid} ${loopX},${outMid} ${loopX},${inMid}`} fill="none" stroke={ink.focus} strokeWidth="1.6" strokeDasharray="6 4" />
        <Arrow x1={loopX} y1={inMid} x2={inRootLeft} y2={inMid} colour={ink.focus} dash="6 4" />
        <Label x={Math.max(loopX + 0.6 * fs, cx - textWidth('assign it, then call again', fs) / 2)} y={y4} fill={ink.focus}>assign it, then call again</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §3 gradient tree */

export function GradientTreeFigure() {
  const describe = 'Three trees with the same structure, stacked from top to bottom. The parameter tree has leaves w 0 and b 0. jax.grad(loss) returns a gradient tree with leaves w −5 and b −1. Subtracting 0.1 times the gradient leaf by leaf gives the next tree: w 0.5, computed as 0 − 0.1 × (−5), and b 0.1, computed as 0 − 0.1 × (−1).';
  const trees = [
    { root: 'params', leaves: [['w: 0'], ['b: 0']] },
    { root: 'gradient', leaves: [['w: −5'], ['b: −1']] },
    { root: 'next params', leaves: [['w: 0.5', '0 − 0.1 × (−5)'], ['b: 0.1', '0 − 0.1 × (−1)']] },
  ];
  const links = ['jax.grad(loss)', 'each leaf: p − 0.1 × g'];
  return <Figure id="gradient-tree">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const leafW = Math.max(...trees.flatMap(tree => tree.leaves.map(lines => boxSize(lines, fs).w)));
      const geometries = trees.map(tree => treeGeometry(tree.root, tree.leaves.map(lines => ({ lines })), fs, leafW));
      const gapH = 0.9 * fs + 1.3 * fs + 1.8 * fs;
      const tops = [];
      let y = 0.3 * fs;
      geometries.forEach(g => { tops.push(y); y += g.h + gapH; });
      return { geometries, tops, gapH, height: y - gapH + 0.4 * fs };
    }}>{({ width: W, fs, geometries, tops, gapH }) => {
      const cx = W / 2;
      return <>{trees.map((tree, index) => {
        const g = geometries[index];
        const colours = [ink.w, ink.b];
        const focus = index === 2;
        return <g key={tree.root}>
          <Tree x={cx - g.w / 2} y={tops[index]} g={g} root={tree.root} fs={fs}
            leaves={tree.leaves.map((lines, leaf) => ({ lines: lines.map((line, row) => (row === 0 ? line : [line, ink.muted])), colour: colours[leaf] }))}
            rootStroke={focus ? ink.focus : ink.box} rootColour={focus ? ink.focus : ink.neutral} />
          {index < 2 && (() => {
            const bottom = tops[index] + g.h;
            const labelY = bottom + 0.9 * fs + 1.0 * fs;
            return <g>
              <line x1={cx} x2={cx} y1={bottom + 0.2 * fs} y2={bottom + 0.7 * fs} stroke={ink.neutral} strokeWidth="1.6" />
              <Label x={cx} y={labelY} anchor="middle" fill={index === 1 ? ink.focus : ink.neutral}>{links[index]}</Label>
              <Arrow x1={cx} y1={labelY + 0.45 * fs} x2={cx} y2={bottom + gapH} colour={index === 1 ? ink.focus : ink.neutral} />
            </g>;
          })()}
        </g>;
      })}</>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §4 vmap axes */

const vmapRows = {
  x: [-2, -1, 1, 2],
  y: [-3, -1, 3, 5],
  gw: [-6, -1, -3, -10],
  gb: [3, 1, -3, -5],
};
const minus = value => String(value).replace('-', '−');

export function VmapAxesFigure() {
  const describe = 'vmap with in_axes (None, 0, 0). Four columns, one per measurement i = 0 to 3. The parameter tree {w: 0, b: 0} is drawn once across the top with in_axes None; a dashed line carries the same tree into every column. The x row holds −2, −1, 1, 2 and the y row −3, −1, 3, 5; with in_axes 0, column i receives element i of each. grad(single_loss) runs in each column and returns a small tree: w −6, −1, −3, −10 and b 3, 1, −3, −5. Stacked along axis 0 these become two leaves of length four; their means are w −5 and b −1.';
  return <Figure id="vmap-axes">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const gutter = textWidth('in_axes', fs) + 0.6 * fs;
      const colW = (W - gutter) / 4;
      const cell = Math.min(2.6 * fs, colW - 1.4 * fs);
      const band = boxSize(['params {w: 0, b: 0}'], fs);
      const gradBox = boxSize(['w −10', 'b −5'], fs);
      const yHead = 1.0 * fs;
      const yBand = yHead + 0.8 * fs;
      const yX = yBand + band.h + 1.2 * fs;
      const yY = yX + cell + 0.5 * fs;
      const yGrad = yY + cell + 2.2 * fs;
      const yBracket = yGrad + gradBox.h + 0.7 * fs;
      const yStack = yBracket + 1.6 * fs;
      const mean = boxSize(['mean over axis 0 → w −5, b −1'], fs);
      const yMean = yStack + 1.6 * fs;
      return { gutter, colW, cell, band, gradBox, yHead, yBand, yX, yY, yGrad, yBracket, yStack, mean, yMean, height: yMean + mean.h + 0.4 * fs };
    }}>{({ width: W, fs, gutter, colW, cell, band, gradBox, yHead, yBand, yX, yY, yGrad, yBracket, yStack, mean, yMean }) => {
      const colX = index => gutter + index * colW;
      const cellX = index => colX(index) + 0.2 * fs;
      const laneX = index => colX(index) + colW - 0.55 * fs;
      const gradW = colW - 0.4 * fs;
      const areaW = W - gutter;
      const rowLabel = (text, y, fill = ink.neutral) => <Label x={0} y={y} fill={fill}>{text}</Label>;
      return <>
        {rowLabel('in_axes', yHead, ink.muted)}
        {[0, 1, 2, 3].map(index => <Label key={`h${index}`} x={cellX(index) + cell / 2} y={yHead} anchor="middle" fill={ink.muted}>{`i=${index}`}</Label>)}
        {rowLabel('None', yBand + band.h / 2 + 0.35 * fs, ink.focus)}
        <Box x={gutter + 0.2 * fs} y={yBand} w={areaW - 0.4 * fs} h={band.h} lines={['params {w: 0, b: 0}']} fs={fs} stroke={ink.focus} />
        {[0, 1, 2, 3].map(index => <Arrow key={`p${index}`} x1={laneX(index)} y1={yBand + band.h} x2={laneX(index)} y2={yGrad} colour={ink.focus} dash="4 3" width={1.3} head={6} />)}
        {rowLabel('x  0', yX + cell / 2 + 0.35 * fs, ink.data)}
        {rowLabel('y  0', yY + cell / 2 + 0.35 * fs, ink.data)}
        {[0, 1, 2, 3].map(index => <g key={`d${index}`}>
          <Cells x={cellX(index)} y={yX} size={cell} values={[minus(vmapRows.x[index])]} />
          <Cells x={cellX(index)} y={yY} size={cell} values={[minus(vmapRows.y[index])]} />
          <Arrow x1={cellX(index) + cell / 2} y1={yY + cell} x2={cellX(index) + cell / 2} y2={yGrad} head={6} />
        </g>)}
        {rowLabel('grad', yGrad + gradBox.h / 2 + 0.35 * fs)}
        {[0, 1, 2, 3].map(index => <Box key={`g${index}`} x={colX(index) + 0.2 * fs} y={yGrad} w={gradW} h={gradBox.h} fs={fs}
          lines={[[`w ${minus(vmapRows.gw[index])}`, ink.w], [`b ${minus(vmapRows.gb[index])}`, ink.b]]} />)}
        <path d={`M${gutter + 0.2 * fs},${yBracket - 0.4 * fs} L${gutter + 0.2 * fs},${yBracket} L${W - 0.2 * fs},${yBracket} L${W - 0.2 * fs},${yBracket - 0.4 * fs}`} fill="none" stroke={ink.neutral} strokeWidth="1.4" />
        <Label x={gutter + areaW / 2} y={yStack} anchor="middle">stacked: w f32[4], b f32[4]</Label>
        <Box x={gutter + areaW / 2 - mean.w / 2} y={yMean} w={mean.w} h={mean.h} lines={[['mean over axis 0 → w −5, b −1', ink.focus]]} fs={fs} stroke={ink.focus} />
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §5 tracing */

const jaxpr = ['{ lambda ; a:f32[4]. let', '  b:f32[4] = mul a a', '  c:f32[] = reduce_sum[axes=(0,)] b', ' in (c,) }'];

export function TracingFigure() {
  const describe = 'Tracing f(x) = jnp.sum(x * x). Calling jax.jit(f) on a float32 array of length four sends a tracer through f: four empty cells labelled f32[4], carrying shape and dtype but no values. Each array operation is recorded into a recipe, printed by jax.make_jaxpr as: b:f32[4] = mul a a; c:f32[] = reduce_sum[axes=(0,)] b. The compiled recipe is stored in a cache under the key f32[4]. A later call with x + 10 has the same key and reuses it; a call with a length-five array has key f32[5] and is traced again.';
  return <Figure id="tracing">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const code = boxSize(['f(x) = jnp.sum(x * x)'], fs);
      const cell = 2 * fs;
      const recipe = boxSize(jaxpr, fs);
      const cache = boxSize(['cache: f32[4] → compiled f'], fs);
      const reuse = boxSize(['x + 10: f32[4] → reuse'], fs);
      const again = boxSize(['length 5: f32[5] → trace again'], fs);
      const step = 3.4 * fs;
      const y0 = 0.3 * fs;
      const yT = y0 + code.h + step;
      const yR = yT + cell + 1.6 * fs + step;
      const yC = yR + recipe.h + step;
      const yU = yC + cache.h + 1.6 * fs;
      const yA = yU + reuse.h + 0.6 * fs;
      return { code, cell, recipe, cache, reuse, again, step, y0, yT, yR, yC, yU, yA, height: yA + again.h + 0.4 * fs };
    }}>{({ width: W, fs, code, cell, recipe, cache, reuse, again, step, y0, yT, yR, yC, yU, yA }) => {
      const cx = W / 2;
      const link = (yTop, yBottom, text, colour = ink.neutral) => {
        const mid = yTop + 0.5 * (yBottom - yTop);
        return <g>
          <line x1={cx} x2={cx} y1={yTop + 0.2 * fs} y2={mid - 1.0 * fs} stroke={colour} strokeWidth="1.6" />
          <Label x={cx} y={mid + 0.35 * fs} anchor="middle" fill={colour}>{text}</Label>
          <Arrow x1={cx} y1={mid + 0.8 * fs} x2={cx} y2={yBottom} colour={colour} />
        </g>;
      };
      const cellsW = 4 * cell;
      const leftX = Math.min(cx - cache.w / 2, cx - again.w / 2);
      return <>
        <Box x={cx - code.w / 2} y={y0} w={code.w} h={code.h} lines={['f(x) = jnp.sum(x * x)']} fs={fs} />
        {link(y0 + code.h, yT, 'jit traces f with', ink.tracer)}
        <Cells x={cx - cellsW / 2} y={yT} size={cell} values={['', '', '', '']} stroke={ink.tracer} dash="4 3" />
        <Label x={cx} y={yT + cell + 1.25 * fs} anchor="middle" fill={ink.tracer}>tracer f32[4]: no values</Label>
        {link(yT + cell + 1.6 * fs, yR, 'records each operation')}
        <g>
          <rect x={cx - recipe.w / 2} y={yR} width={recipe.w} height={recipe.h} rx="4" fill={ink.fill} stroke={ink.box} strokeWidth="1.4" />
          {jaxpr.map((line, index) => <Label key={index} x={cx - recipe.w / 2 + 0.7 * fs} y={yR + 0.45 * fs + 0.95 * fs + index * 1.3 * fs}
            fill={index === 0 || index === 3 ? ink.muted : ink.neutral}><tspan style={{ whiteSpace: 'pre' }} xmlSpace="preserve">{line}</tspan></Label>)}
        </g>
        {link(yR + recipe.h, yC, 'compile, store by key', ink.focus)}
        <Box x={cx - cache.w / 2} y={yC} w={cache.w} h={cache.h} lines={[['cache: f32[4] → compiled f', ink.focus]]} fs={fs} stroke={ink.focus} />
        <line x1={leftX - 0.6 * fs} x2={leftX - 0.6 * fs} y1={yC + cache.h / 2} y2={yA + again.h / 2} stroke={ink.muted} strokeWidth="1.3" />
        <line x1={leftX - 0.6 * fs} x2={cx - cache.w / 2} y1={yC + cache.h / 2} y2={yC + cache.h / 2} stroke={ink.muted} strokeWidth="1.3" />
        <Arrow x1={leftX - 0.6 * fs} y1={yU + reuse.h / 2} x2={leftX} y2={yU + reuse.h / 2} colour={ink.focus} head={6} />
        <Box x={leftX} y={yU} w={reuse.w} h={reuse.h} lines={[['x + 10: f32[4] → reuse', ink.focus]]} fs={fs} stroke={ink.focus} />
        <Arrow x1={leftX - 0.6 * fs} y1={yA + again.h / 2} x2={leftX} y2={yA + again.h / 2} colour={ink.tracer} head={6} />
        <Box x={leftX} y={yA} w={again.w} h={again.h} lines={[['length 5: f32[5] → trace again', ink.tracer]]} fs={fs} stroke={ink.tracer} dash="4 3" />
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §5 branch versus where */

export function BranchFigure() {
  const describe = 'Two ways to choose by value inside a traced function. Python if: the tracer x: f32[4] reaches "if x.sum() > 0:", which needs True or False; both branches are marked with a question mark and a cross, because a tracer has no True or False while the recipe is being built. jnp.where: x holds 0, 1, 2, 3; the mask x > 1 is F, F, T, T; where(x > 1, x, 0) keeps 0, 0, 2, 3; its sum is 5. Every row keeps shape f32[4].';
  return <Figure id="branch-where">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const chip = boxSize(['x: f32[4]'], fs);
      const cond = boxSize(['if x.sum() > 0:'], fs);
      const branch = boxSize(['False: ?'], fs);
      const note = textWidth('✗ no True or False yet', fs);
      const aW = Math.max(cond.w, 2 * branch.w + 1.2 * fs, note);
      const aH = 1.4 * fs + chip.h + 2 * fs + cond.h + 2 * fs + branch.h + 1.8 * fs;
      const gutter = textWidth('x > 1', fs) + 0.8 * fs;
      const cell = 2.1 * fs;
      const bW = Math.max(gutter + 4 * cell, textWidth('sum → 5, shape f32[]', fs));
      const bH = 1.4 * fs + 3 * (cell + 0.5 * fs) + 2.2 * fs;
      const side = aW + bW + 3 * fs <= W;
      return { chip, cond, branch, aW, aH, gutter, cell, bW, bH, side, height: side ? Math.max(aH, bH) + 0.3 * fs : aH + 1.6 * fs + bH + 0.3 * fs };
    }}>{({ width: W, fs, chip, cond, branch, aW, aH, gutter, cell, bW, side }) => {
      const ax = side ? (W - (aW + bW + 3 * fs)) / 2 : (W - aW) / 2;
      const bx = side ? ax + aW + 3 * fs : (W - bW) / 2;
      const by = side ? 0 : aH + 1.6 * fs;
      const acx = ax + aW / 2;
      const yChip = 1.4 * fs;
      const yCond = yChip + chip.h + 2 * fs;
      const yBranch = yCond + cond.h + 2 * fs;
      const leftB = acx - 0.6 * fs - branch.w;
      const rightB = acx + 0.6 * fs;
      const rows = [
        ['x', ['0', '1', '2', '3'], ink.data, ink.box],
        ['x > 1', ['F', 'F', 'T', 'T'], ink.neutral, ink.box],
        ['where', ['0', '0', '2', '3'], ink.focus, ink.focus],
      ];
      return <>
        <Label x={acx} y={fs} anchor="middle" fill={ink.residual} weight="600">Python if</Label>
        <Box x={acx - chip.w / 2} y={yChip} w={chip.w} h={chip.h} lines={[['x: f32[4]', ink.tracer]]} fs={fs} stroke={ink.tracer} dash="4 3" />
        <Arrow x1={acx} y1={yChip + chip.h} x2={acx} y2={yCond} colour={ink.tracer} />
        <Box x={acx - cond.w / 2} y={yCond} w={cond.w} h={cond.h} lines={['if x.sum() > 0:']} fs={fs} stroke={ink.residual} dash="5 3" />
        <Arrow x1={acx - 0.4 * fs} y1={yCond + cond.h} x2={leftB + branch.w / 2} y2={yBranch} colour={ink.residual} dash="4 3" />
        <Arrow x1={acx + 0.4 * fs} y1={yCond + cond.h} x2={rightB + branch.w / 2} y2={yBranch} colour={ink.residual} dash="4 3" />
        <Box x={leftB} y={yBranch} w={branch.w} h={branch.h} lines={[['True: ?', ink.residual]]} fs={fs} stroke={ink.residual} dash="4 3" />
        <Box x={rightB} y={yBranch} w={branch.w} h={branch.h} lines={[['False: ?', ink.residual]]} fs={fs} stroke={ink.residual} dash="4 3" />
        <Label x={acx} y={yBranch + branch.h + 1.4 * fs} anchor="middle" fill={ink.residual}>✗ no True or False yet</Label>
        <Label x={bx + bW / 2} y={by + fs} anchor="middle" fill={ink.focus} weight="600">jnp.where</Label>
        {rows.map(([name, values, colour, stroke], index) => {
          const y = by + 1.6 * fs + index * (cell + 0.5 * fs);
          return <g key={name}>
            <Label x={bx} y={y + cell / 2 + 0.35 * fs} fill={colour}>{name}</Label>
            <Cells x={bx + gutter} y={y} size={cell} values={values} colour={colour} stroke={stroke} />
          </g>;
        })}
        <Label x={bx} y={by + 1.6 * fs + 3 * (cell + 0.5 * fs) + 1.1 * fs} fill={ink.focus}>sum → 5, shape f32[]</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §6 scan carry */

const carries = [
  { name: 'carry 0', w: '0', b: '0', vw: '0', vb: '0' },
  { name: 'carry 1', w: '0.5', b: '0.1', vw: '−5', vb: '−1' },
  { name: 'carry 2', w: '1.275', b: '0.27', vw: '−7.75', vb: '−1.7' },
  { name: 'carry 39', w: '2.0005', b: '0.9879', vw: '−0.1443', vb: '0.0102' },
  { name: 'carry 40', w: '2.0119', b: '0.9883', vw: '−0.1141', vb: '−0.0039' },
];
const steps = [
  { from: 0, name: 'step 1', loss: '5.5' },
  { from: 1, name: 'step 2', loss: '3.2175' },
  { from: 2, name: 'step 3', loss: '0.9235', gap: true },
  { from: 3, name: 'step 40', loss: '7.31 × 10⁻⁵' },
];

export function ScanCarryFigure() {
  const describe = 'lax.scan over the momentum update with rate 0.1 and momentum 0.8, drawn as a vertical chain. Each carry box holds params (w, b) and velocity (w, b). carry 0: params 0, 0, velocity 0, 0. step 1 records loss 5.5 and returns carry 1: params 0.5, 0.1, velocity −5, −1. step 2 records 3.2175 and returns carry 2: params 1.275, 0.27, velocity −7.75, −1.7. step 3 records 0.9235. Steps 4 to 39 are elided. carry 39: params 2.0005, 0.9879, velocity −0.1443, 0.0102. step 40 records 7.31 × 10⁻⁵, the loss before its update, and returns carry 40: params 2.0119, 0.9883, velocity −0.1141, −0.0039. The loss of carry 40\'s parameters is recomputed after the loop: 2.46 × 10⁻⁴.';
  const lines = carry => [`params   w ${carry.w}, b ${carry.b}`, `velocity w ${carry.vw}, b ${carry.vb}`];
  return <Figure id="scan-carry">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const box = boxSize(carries.flatMap(carry => lines(carry)).slice(0, 2).map((_, row) => carries.map(carry => lines(carry)[row]).sort((a, b) => b.length - a.length)[0]), fs, 0.6, 0.35);
      const nameH = 1.3 * fs;
      const carryH = nameH + box.h;
      const link = 3.0 * fs;
      const dots = 2.2 * fs;
      const final = boxSize(['recomputed loss = 2.46 × 10⁻⁴'], fs);
      let y = 0.2 * fs;
      const tops = carries.map((carry, index) => {
        const top = y;
        y += carryH + link + (index === 2 ? dots + link : 0);
        return top;
      });
      const yFinal = tops[4] + carryH + 2.2 * fs;
      return { box, nameH, carryH, link, dots, final, tops, yFinal, height: yFinal + final.h + 0.4 * fs };
    }}>{({ width: W, fs, box, nameH, carryH, link, dots, final, tops, yFinal }) => {
      const x0 = Math.max(0, Math.min(1.2 * fs, W - box.w));
      const ax = x0 + 1.6 * fs;
      return <>
        {carries.map((carry, index) => {
          const last = index === 4;
          return <g key={carry.name}>
            <Label x={x0} y={tops[index] + fs} fill={last ? ink.focus : ink.muted}>{carry.name}{last ? ' (final)' : ''}</Label>
            <rect x={x0} y={tops[index] + nameH} width={box.w} height={box.h} rx="4" fill={ink.fill} stroke={last ? ink.focus : ink.box} strokeWidth="1.4" />
            {lines(carry).map((line, row) => <Label key={row} x={x0 + 0.6 * fs} y={tops[index] + nameH + 0.35 * fs + 0.95 * fs + row * 1.3 * fs}
              fill={row === 0 ? ink.neutral : ink.muted}><tspan xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>{line}</tspan></Label>)}
          </g>;
        })}
        {steps.map(step => {
          const top = tops[step.from] + carryH;
          const end = step.gap ? top + link * 0.9 : tops[step.from + 1];
          const mid = top + link / 2;
          return <g key={step.name}>
            {step.gap
              ? <line x1={ax} x2={ax} y1={top} y2={end} stroke={ink.neutral} strokeWidth="1.6" />
              : <Arrow x1={ax} y1={top} x2={ax} y2={end} />}
            <Label x={ax + 0.7 * fs} y={mid + 0.35 * fs}>{step.name}</Label>
            <Arrow x1={ax + 0.7 * fs + textWidth(step.name, fs) + 0.3 * fs} y1={mid} x2={ax + 0.7 * fs + textWidth(`${step.name} `, fs) + 2.2 * fs} y2={mid} colour={ink.residual} head={6} />
            <Label x={ax + 0.7 * fs + textWidth(`${step.name} `, fs) + 2.6 * fs} y={mid + 0.35 * fs} fill={ink.residual}>{`loss ${step.loss}`}</Label>
            {step.gap && <>
              <Label x={ax} y={end + dots / 2 + 0.35 * fs} anchor="middle" fill={ink.muted}>⋮</Label>
              <Label x={ax + 0.7 * fs} y={end + dots / 2 + 0.35 * fs} fill={ink.muted}>steps 4–39</Label>
              <Arrow x1={ax} y1={end + dots} x2={ax} y2={tops[step.from + 1]} />
            </>}
          </g>;
        })}
        <Arrow x1={ax} y1={tops[4] + carryH} x2={ax} y2={yFinal} colour={ink.focus} />
        <Box x={Math.max(0, Math.min(x0, W - final.w))} y={yFinal} w={final.w} h={final.h} lines={[['recomputed loss = 2.46 × 10⁻⁴', ink.focus]]} fs={fs} stroke={ink.focus} />
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §7 key splitting */

export function KeySplitFigure() {
  const describe = 'Explicit random keys. The root key(7) splits into key, the continuation, and dropout_key. dropout_key is consumed by bernoulli to make mask and is then greyed as used. The continuation key splits again into key and next_dropout_key, which bernoulli consumes to make next_mask. Below, the used dropout_key passed to a second draw is marked wrong: it would repeat the randomness behind mask.';
  return <Figure id="key-split">
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const a = boxSize(['key(7)'], fs);
      const b = boxSize(['next_dropout_key'], fs);
      const draw = boxSize(['bernoulli → next_mask'], fs);
      const used = boxSize(['dropout_key (used)'], fs);
      const reuse = boxSize(['✗ second draw with it'], fs);
      const colGap = 2.6 * fs;
      const rowH = Math.max(a.h, b.h);
      const rowGap = 2.8 * fs;
      const rows = [0, 1, 2, 3, 4].map(index => 0.3 * fs + index * (rowH + rowGap));
      const yUsed = rows[4] + rowH + 2.4 * fs;
      const yReuse = yUsed + used.h + 2 * fs;
      return { a, b, draw, used, reuse, colGap, rowH, rows, yUsed, yReuse, height: yReuse + reuse.h + 1.8 * fs };
    }}>{({ width: W, fs, a, b, draw, used, reuse, colGap, rowH, rows, yUsed, yReuse }) => {
      const total = a.w + colGap + Math.max(b.w, draw.w);
      const ax = Math.max(0, (W - total) / 2);
      const bx = ax + a.w + colGap;
      const acx = ax + a.w / 2;
      const node = (x, y, w, text, colour, dash) => <Box x={x} y={y} w={w} h={rowH} lines={[[text, colour]]} fs={fs} stroke={colour} dash={dash} />;
      const split = (fromRow, toRow) => <g>
        <Label x={acx} y={rows[fromRow] + rowH + 1.15 * fs} anchor="middle" fill={ink.key}>split</Label>
        <Arrow x1={acx} y1={rows[fromRow] + rowH + 1.5 * fs} x2={acx} y2={rows[toRow]} colour={ink.key} />
        <Arrow x1={ax + a.w} y1={rows[fromRow] + rowH / 2} x2={bx} y2={rows[toRow] + rowH / 2} colour={ink.key} />
      </g>;
      return <>
        {node(ax, rows[0], a.w, 'key(7)', ink.key)}
        {split(0, 1)}
        {node(ax, rows[1], a.w, 'key', ink.key)}
        {node(bx, rows[1], b.w, 'dropout_key', ink.used, '4 3')}
        <Arrow x1={bx + 1.4 * fs} y1={rows[1] + rowH} x2={bx + 1.4 * fs} y2={rows[2]} colour={ink.neutral} />
        {node(bx, rows[2], draw.w, 'bernoulli → mask', ink.neutral)}
        {split(1, 3)}
        {node(ax, rows[3], a.w, 'key', ink.key)}
        {node(bx, rows[3], b.w, 'next_dropout_key', ink.used, '4 3')}
        <Arrow x1={bx + 1.4 * fs} y1={rows[3] + rowH} x2={bx + 1.4 * fs} y2={rows[4]} colour={ink.neutral} />
        {node(bx, rows[4], draw.w, 'bernoulli → next_mask', ink.neutral)}
        <Arrow x1={acx} y1={rows[3] + rowH} x2={acx} y2={rows[4] + rowH * 0.6} colour={ink.key} dash="4 3" />
        <Label x={Math.max(textWidth('keep for later', fs) / 2 + 1, acx)} y={rows[4] + rowH + 1.1 * fs} anchor="middle" fill={ink.key}>keep for later</Label>
        <line x1={0} x2={W} y1={yUsed - 1.1 * fs} y2={yUsed - 1.1 * fs} className="jx-guide" />
        <Box x={bx} y={yUsed} w={used.w} h={used.h} lines={[['dropout_key (used)', ink.used]]} fs={fs} stroke={ink.used} dash="4 3" />
        <Arrow x1={bx + 1.4 * fs} y1={yUsed + used.h} x2={bx + 1.4 * fs} y2={yReuse} colour={ink.residual} dash="4 3" />
        <Box x={bx} y={yReuse} w={reuse.w} h={reuse.h} lines={[['✗ second draw with it', ink.residual]]} fs={fs} stroke={ink.residual} dash="4 3" />
        <Label x={Math.max(0, Math.min(bx, W - textWidth('repeats mask’s randomness', fs) - 2))} y={yReuse + reuse.h + 1.3 * fs} fill={ink.residual}>repeats mask’s randomness</Label>
      </>;
    }}</Canvas>
  </Figure>;
}
