import { Axes, C, Canvas, Cells, Figure, Key, L, Mark, Node, R, T, heads, ink, num, place } from './MlaShared.jsx';
import { latentCaseRead, latentManualCase, latentMovementPoints as recorded } from '../../../data/latent-attention-reading-fixtures.js';
import { MovementPlane } from './MlaMovementPlane.jsx';

const manual = latentManualCase();
const content = latentCaseRead(manual, { positioned: false }), positioned = latentCaseRead(manual);
const names = ['A', 'B', 'C'];
const out = (values, digits = 3) => values.map(v => num(v, digits));
/** A short wire from one side of a drawing part to the next. */
const right = (x1, x2, y, c) => <L c={c} p={[[x1, y], [x2, y]]} />;
const down = (x, y1, y2, c) => <L c={c} p={[[x, y1], [x, y2]]} />;

/* ------------------------------------------------------------ section 1 */

export function DownMapFigure() {
  return <Figure id="down-map"><Canvas label="A learned map with two rows multiplies the three numbers of record A and writes two numbers" height={122}>
    {E => { const x = (E - 190) / 2; return <g>
      <T x={x + 36} y={12} c={ink.param}>map</T><T x={x + 118} y={12} c={ink.input}>record A</T><T x={x + 178} y={12} c={ink.computed}>c</T>
      <Cells x={x} y={28} rows={[['1', '0', '0'], ['0', '1', '0']]} c={ink.param} />
      <T x={x + 88} y={50}>×</T>
      <Cells x={x + 106} y={19} rows={[['1'], ['0'], ['2']]} c={ink.input} />
      <T x={x + 148} y={50}>=</T>
      <Cells x={x + 166} y={28} rows={[['1'], ['0']]} c={ink.computed} sw={2.6} />
      <T x={x} y={95} a="start">1×1 + 0×0 + 0×2 = 1</T><T x={x} y={113} a="start">0×1 + 1×0 + 0×2 = 0</T>
    </g>; }}
  </Canvas></Figure>;
}

export function HeadMapsFigure() {
  const lanes = [0, 1].flatMap(h => [['key', manual.keyUp[h], h], ['value', manual.valueUp[h], h]]);
  const result = map => map.map(row => row[0]);
  return <Figure id="head-maps"><Canvas label="The same description c goes through four different maps: a key map and a value map for head 0, and a key map and a value map for head 1" height={218}>
    {E => { const x = (E - 206) / 2, mid = i => 34 + i * 54; return <g>
      <T x={x + 12} y={88} c={ink.computed}>c</T><Cells x={x} y={96} rows={[['1'], ['0']]} c={ink.computed} sw={2.6} />
      <L plain c={ink.computed} p={[[x + 25, 114], [x + 38, 114]]} /><L plain c={ink.computed} p={[[x + 38, mid(0)], [x + 38, mid(3)]]} />
      {lanes.map(([kind, map, h], i) => <g key={i}>
        <T x={x + 62} y={mid(i) - 21} a="start" c={heads[h]}>head {h}, {kind} map</T>
        {right(x + 38, x + 60, mid(i), ink.computed)}
        <Cells x={x + 62} y={mid(i) - 16} h={16} rows={map.map(row => out(row))} c={ink.param} />
        {right(x + 112, x + 138, mid(i), heads[h])}
        <Cells x={x + 140} y={mid(i) - 16} h={16} rows={result(map).map(v => [num(v)])} c={heads[h]} />
        <T x={x + 172} y={mid(i) + 3.6} a="start" c={heads[h]}>{kind}</T>
      </g>)}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function ContentReadFigure() {
  const { keys, content: scores } = content.heads[0];
  return <Figure id="content-read"><Canvas label="Head 0 turns each stored description into a key, multiplies it by its query and adds the two products" height={150}>
    {E => { const x = (E - 232) / 2; return <g>
      <T x={x + 12} y={12} a="start" c={heads[0]}>query</T><Cells x={x + 48} y={1} w={22} rows={[['1', '0']]} c={heads[0]} />
      <T x={x + 138} y={26} a="end" c={ink.param}>key map</T><Cells x={x + 146} y={4} w={22} h={17} rows={[['1', '0'], ['0', '2']]} c={ink.param} />
      <T x={x + 36} y={62} c={ink.computed}>c</T><T x={x + 106} y={62} c={heads[0]}>key</T><T x={x + 184} y={62}>query · key</T>
      {keys.map((key, i) => { const y = 70 + i * 27; return <g key={i}>
        <T x={x + 4} y={y + 12.6} c={ink.muted}>{names[i]}</T>
        <Cells x={x + 14} y={y} w={22} rows={[out(manual.latent[i])]} c={ink.computed} sw={2.6} />
        {right(x + 61, x + 82, y + 9)}
        <Cells x={x + 84} y={y} w={22} rows={[out(key)]} c={heads[0]} />
        <T x={x + 136} y={y + 12.6} a="start">1×{num(key[0])} + 0×{num(key[1])}</T>
        <T x={x + 232} y={y + 12.6} a="end" c={ink.text} b>= {num(scores[i])}</T>
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

export function NormalizationFigure() {
  const { logits, shifted, exponentials, weights } = content.heads[0];
  return <Figure id="softmax"><Canvas label="Three scores are shifted by the largest one, exponentiated, and divided by their total to give three weights" height={152}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 46} y={12} a="end">score</T><T x={x + 102} y={12} a="end">shifted</T><T x={x + 112} y={12} a="start">exp</T><T x={x + 178} y={12} a="start" c={ink.computed}>weight</T>
      {logits.map((v, i) => { const y = 22 + i * 36; return <g key={i}>
        <T x={x + 4} y={y + 12} c={ink.muted}>{names[i]}</T>
        <T x={x + 46} y={y + 12} a="end" c={ink.text}>{num(v)}</T><T x={x + 102} y={y + 12} a="end" c={ink.text}>{num(shifted[i])}</T>
        <T x={x + 112} y={y + 9} a="start">{num(exponentials[i])}</T><R x={x + 112} y={y + 14} w={56 * exponentials[i]} h={10} c={ink.neutral} fill={ink.neutral} o={0.5} r={0} sw={1} />
        <T x={x + 178} y={y + 9} a="start" c={ink.computed}>{num(weights[i])}</T><R x={x + 178} y={y + 14} w={56 * weights[i]} h={10} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={1} />
      </g>; })}
      <T x={x + 102} y={144} a="end" c={ink.muted}>total</T><T x={x + 112} y={144} a="start" c={ink.text}>2.493</T><T x={x + 178} y={144} a="start" c={ink.text}>1</T>
    </g>; }}
  </Canvas></Figure>;
}

export function EffectiveQueryFigure() {
  return <Figure id="effective-query"><Canvas label="The query goes once through the flipped key map; the result is compared directly with every stored c" height={146}>
    {E => { const x = (E - 214) / 2; return <g>
      <T x={x + 22} y={12} c={heads[0]}>query</T><T x={x + 100} y={12} c={ink.param}>flipped map</T><T x={x + 182} y={12} c={heads[0]}>new query</T>
      <Cells x={x} y={28} w={22} rows={[['1', '0']]} c={heads[0]} />{right(x + 47, x + 74, 37, heads[0])}
      <Cells x={x + 76} y={20} w={24} h={17} rows={[['1', '0'], ['0', '2']]} c={ink.param} />{right(x + 126, x + 156, 37, heads[0])}
      <Cells x={x + 158} y={28} w={24} rows={[['1', '0']]} c={heads[0]} sw={2.4} />
      {manual.latent.map((c, i) => { const y = 66 + i * 27; return <g key={i}>
        <T x={x + 4} y={y + 12.6} c={ink.muted}>{names[i]}</T>
        <Cells x={x + 14} y={y} w={22} rows={[out(c)]} c={ink.computed} sw={2.6} />
        <T x={x + 66} y={y + 12.6} a="start">· [1, 0] = {num(content.heads[0].absorbedContent[i])}</T>
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

export function ValueRoutesFigure() {
  const { values, weights, mixture, absorbedOutput } = content.heads[1], blue = heads[1];
  return <Figure id="value-routes"><Canvas label="Rebuilding all three values of head 1 and mixing them gives the same output as mixing the stored descriptions and mapping the mixture once" max={500} height={E => (E >= 484 ? 184 : 370)}>
    {E => { const wide = E >= 484, x = wide ? 0 : (E - 226) / 2, x2 = wide ? E - 226 : x, y2 = wide ? 0 : 186; return <g>
      <T x={x} y={12} a="start" b c={ink.text}>Map every record, then mix</T>
      <T x={x + 110} y={32} a="end" c={ink.param}>value map</T><Cells x={x + 118} y={19} w={24} h={16} rows={[['2', '0'], ['1', '−1']]} c={ink.param} />
      {manual.latent.map((c, i) => { const y = 62 + i * 26; return <g key={i}>
        <T x={x + 4} y={y + 12.6} c={ink.muted}>{names[i]}</T><Cells x={x + 14} y={y} w={22} rows={[out(c)]} c={ink.computed} sw={2.6} />
        {right(x + 61, x + 84, y + 9)}<Cells x={x + 86} y={y} w={24} rows={[out(values[i])]} c={blue} />
        <T x={x + 142} y={y + 12.6} a="start">× {weights[i].toFixed(3)}</T></g>; })}
      <T x={x + 110} y={156} a="end">sum</T><Cells x={x + 118} y={143} w={46} rows={[out(absorbedOutput)]} c={blue} sw={2.4} />

      <T x={x2} y={y2 + 12} a="start" b c={ink.text}>Mix c, then map once</T>
      {manual.latent.map((c, i) => { const y = y2 + 22 + i * 26; return <g key={i}>
        <T x={x2 + 4} y={y + 12.6} c={ink.muted}>{names[i]}</T><Cells x={x2 + 14} y={y} w={22} rows={[out(c)]} c={ink.computed} sw={2.6} />
        <T x={x2 + 66} y={y + 12.6} a="start">× {weights[i].toFixed(3)}</T></g>; })}
      <T x={x2 + 4} y={y2 + 116} a="start">mix</T><Cells x={x2 + 30} y={y2 + 103} w={46} rows={[out(mixture)]} c={ink.computed} />
      <L c={ink.computed} p={[[x2 + 124, y2 + 112], [x2 + 150, y2 + 112], [x2 + 150, y2 + 124]]} />
      <T x={x2 + 118} y={y2 + 146} a="end" c={ink.param}>value map</T><Cells x={x2 + 126} y={y2 + 126} w={24} h={16} rows={[['2', '0'], ['1', '−1']]} c={ink.param} />
      <L c={blue} p={[[x2 + 176, y2 + 142], [x2 + 192, y2 + 142], [x2 + 192, y2 + 160]]} />
      <Cells x={x2 + 134} y={y2 + 162} w={46} rows={[out(absorbedOutput)]} c={blue} sw={2.4} />
    </g>; }}
  </Canvas></Figure>;
}

/** Two head outputs side by side, one output map, one row for the rest of the block. */
export function OutputMapDrawing({ joined, map, result, selected }) {
  return <Canvas label={`Four head numbers go through a two-row output map and become ${out(result).join(' and ')}`} max={290} height={172}>
    {E => { const w = Math.min(52, E / 4), x = (E - 4 * w) / 2; return <g>
      {[0, 1].map(h => <g key={h}><T x={x + w * (2 * h + 1)} y={12} c={heads[h]}>head {h}</T><Cells x={x + 2 * h * w} y={18} w={w} rows={[out(joined.slice(2 * h, 2 * h + 2))]} c={heads[h]} /></g>)}
      {down(E / 2, 38, 64)}<T x={E / 2 + 12} y={54} a="start" c={ink.param}>output map</T>
      <Cells x={x} y={66} w={w} rows={map.map(row => row.map(v => num(v, 2)))} c={ink.param} />
      {selected && <R x={x + selected[1] * w} y={66 + selected[0] * 18} w={w} h={18} c={ink.text} sw={2.8} r={0} />}
      {down(E / 2, 104, 130)}<T x={E / 2 + 12} y={121} a="start" c={ink.computed}>written row</T>
      <Cells x={E / 2 - w} y={132} w={w} rows={[out(result)]} c={ink.computed} sw={2.4} />
    </g>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ section 3 */

export function RotationOrderFigure() {
  return <Figure id="rotation-order"><Canvas label="Stretching [1, 0] and then turning it ends at [0, 2]; turning it first and then stretching ends at [0, 1]" max={440} height={E => (E >= 420 ? 178 : 356)}>
    {E => [['Stretch, then turn: [0, 2]', [2, 0], [0, 2]], ['Turn, then stretch: [0, 1]', [0, 1], null]].map(([title, first, last], i) => {
      const wide = E >= 420, x = wide ? i * (E - 200) + 18 : (E - 182) / 2 + 9, y = wide ? 0 : i * 178; return <g key={title}>
        <T x={x} y={y + 12} a="start" b c={ink.text}>{title}</T>
        <Axes x={x} y={y + 22} size={136} low={-0.6} high={3.2} lowY={-0.6}>{(px, py) => <g>
          {last && <L c={ink.param} p={[[px(1.12), py(0)], [px(1.86), py(0)]]} />}
          {last ? <L c={ink.neutral} dash="4 3" p={[[px(1.95), py(0.1)], [px(1.73), py(1)], [px(1), py(1.73)], [px(0.16), py(1.99)]]} />
            : <L c={ink.neutral} dash="4 3" p={[[px(0.99), py(0.12)], [px(0.87), py(0.5)], [px(0.5), py(0.87)], [px(0.13), py(0.99)]]} />}
          <Mark x={px(1)} y={py(0)} c={ink.input} size={4.2} />
          {last && <Mark x={px(first[0])} y={py(first[1])} c={ink.param} size={4.2} />}
          <Mark x={px(0)} y={py(last ? 2 : 1)} shape="diamond" c={ink.computed} size={4.6} />
        </g>}</Axes>
      </g>;
    })}
  </Canvas>
  <Key items={[{ name: 'start [1, 0]', shape: 'circle', c: ink.input }, { name: 'stretched to [2, 0]', shape: 'circle', c: ink.param }, { name: 'dashed arrow: quarter turn', line: true, c: ink.neutral, dash: '4 3' }, { name: 'end', shape: 'diamond', c: ink.computed }]} /></Figure>;
}

/** One turned pair drawn as the hand of a dial. */
function Dial({ x, y, pair, c, r = 19, sw = 2.4 }) {
  const n = Math.hypot(...pair) || 1, u = [pair[0] / n, pair[1] / n];
  return <g><C x={x} y={y} r={r} c={ink.axis} fill={ink.ground} sw={1.2} /><L c={c} sw={sw} p={[[x, y], [x + u[0] * (r - 2), y - u[1] * (r - 2)]]} /></g>;
}
export function PositionDialsFigure() {
  const h = positioned.heads[0], rows = [['position', h.rotary], ['content', h.content], ['sum', h.content.map((v, i) => v + h.rotary[i])], ['× 0.5', h.logits]];
  return <Figure id="position-dials"><Canvas label="Dials show the turned position pairs of the query and of records A, B and C; their match is added to the content match" height={158}>
    {E => { const x = (E - 232) / 2, at = i => x + 86 + i * 58; return <g>
      <T x={x + 27} y={12} c={heads[0]}>query</T>{names.map((name, i) => <T key={name} x={at(i)} y={12} c={place}>{name}</T>)}
      <Dial x={x + 27} y={38} pair={h.queryRotary} c={heads[0]} />{h.keyRotary.map((pair, i) => <Dial key={i} x={at(i)} y={38} pair={pair} c={place} />)}
      {rows.map(([name, values], r) => <g key={name}><T x={x} y={80 + r * 21} a="start" c={r === 3 ? ink.text : ink.muted}>{name}</T>
        {values.map((v, i) => <T key={i} x={at(i)} y={80 + r * 21} c={r === 3 ? ink.text : ink.neutral} b={r === 3}>{num(v)}</T>)}</g>)}
      <L plain c={ink.axis} sw={1} p={[[x + 58, 107], [x + 232, 107]]} />
    </g>; }}
  </Canvas></Figure>;
}

export function PositionedWriteFigure() {
  return <Figure id="positioned-write"><OutputMapDrawing joined={positioned.absorbedJoined} map={manual.outputMap} result={positioned.absorbedOutput} /></Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function RmsFigure() {
  const divisor = Math.sqrt(12.5 + 1e-6), unit = [3 / divisor, 4 / divisor], c = [unit[0], 2 * unit[1]];
  const steps = [['raw z', ['3', '4'], ink.computed], ['squares', ['9', '16'], ink.computed], ['÷ 3.536', out(unit), ink.computed], ['× gain 1, 2', out(c), ink.computed]];
  return <Figure id="rms-norm"><Canvas label="RMSNorm: square the two numbers, average them, take the root, divide both numbers by it and multiply by the learned gains" max={420} height={E => (E >= 400 ? 170 : 336)}>
    {E => { const wide = E >= 400, x = wide ? 0 : (E - 196) / 2, px0 = wide ? E - 150 : (E - 130) / 2 + 8, py0 = wide ? 6 : 178; return <g>
      {steps.map(([name, values, color], i) => { const y = 4 + i * 44; return <g key={name}>
        <T x={x + 84} y={y + 12.6} a="end" c={i === 3 ? ink.param : ink.neutral}>{name}</T>
        <Cells x={x + 96} y={y} w={46} rows={[values]} c={color} sw={i === 3 ? 2.6 : 1.4} />
        {i < 3 && down(x + 142, y + 20, y + 42)}
        {i === 1 && <T x={x + 150} y={y + 34} a="start">mean 12.5</T>}
      </g>; })}
      <Axes x={px0} y={py0} size={134} low={0} high={4.4}>{(px, py) => <g>
        <L plain c={ink.muted} dash="4 3" p={Array.from({ length: 25 }, (_, i) => [px(Math.SQRT2 * Math.cos(i * Math.PI / 48)), py(Math.SQRT2 * Math.sin(i * Math.PI / 48))])} />
        <L plain c={ink.axis} p={[[px(0), py(0)], [px(3), py(4)]]} />
        <Mark x={px(3)} y={py(4)} c={ink.neutral} size={4} /><Mark x={px(unit[0])} y={py(unit[1])} shape="square" c={ink.computed} size={3.8} /><Mark x={px(c[0])} y={py(c[1])} shape="diamond" c={ink.param} size={4.2} />
      </g>}</Axes>
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'raw z', shape: 'circle', c: ink.neutral }, { name: 'after dividing: on the dashed circle', shape: 'square', c: ink.computed }, { name: 'after the gains: c', shape: 'diamond', c: ink.param }]} /></Figure>;
}

export function QueryPathsFigure() {
  return <Figure id="query-paths"><Canvas label="One input row goes down two separate paths: query map, RMSNorm and two query maps on one path; a direct position key map on the other" height={288}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 118} y={12} c={ink.input}>input row</T><Cells x={x + 82} y={18} rows={[['1', '0', '2']]} c={ink.input} />
      <L plain c={ink.input} p={[[x + 118, 37], [x + 118, 46]]} /><L c={ink.input} p={[[x + 118, 46], [x + 50, 46], [x + 50, 58]]} /><L c={ink.input} p={[[x + 118, 46], [x + 200, 46], [x + 200, 58]]} />
      <Cells x={x + 20} y={60} w={20} h={17} rows={[['1', '0', '0'], ['0', '0', '1']]} c={ink.param} /><T x={x + 86} y={74} a="start" c={ink.param}>query</T><T x={x + 86} y={90} a="start" c={ink.param}>map</T>
      <Cells x={x + 170} y={60} w={20} h={17} rows={[['1', '0', '0'], ['0', '1', '0']]} c={ink.param} /><T x={x + 203} y={150} c={place}>position</T><T x={x + 203} y={164} c={place}>key</T>
      {down(x + 50, 95, 112)}<Cells x={x + 26} y={114} rows={[['1', '2']]} c={ink.computed} />
      {down(x + 200, 95, 112)}<Cells x={x + 176} y={114} rows={[['1', '0']]} c={place} sw={2.6} />
      {down(x + 50, 133, 158)}<T x={x + 60} y={150} a="start">RMSNorm</T><Cells x={x + 4} y={160} w={46} rows={[['0.632', '1.265']]} c={ink.computed} />
      <L plain c={ink.computed} p={[[x + 50, 179], [x + 50, 187]]} /><L c={ink.computed} p={[[x + 50, 187], [x + 30, 187], [x + 30, 200]]} /><L c={ink.computed} p={[[x + 50, 187], [x + 136, 187], [x + 136, 200]]} />
      <Cells x={x + 10} y={202} w={20} h={17} rows={[['1', '0'], ['0', '1']]} c={ink.param} /><Cells x={x + 116} y={202} w={20} h={17} rows={[['0', '1'], ['1', '0']]} c={ink.param} />
      {down(x + 30, 237, 248)}{down(x + 136, 237, 248)}
      <Cells x={x} y={250} w={40} rows={[['0.632', '1.265']]} c={heads[0]} /><Cells x={x + 96} y={250} w={40} rows={[['1.265', '0.632']]} c={heads[0]} />
      <T x={x} y={282} a="start" c={heads[0]}>content query</T><T x={x + 96} y={282} a="start" c={heads[0]}>position query</T>
    </g>; }}
  </Canvas></Figure>;
}

const Part = ({ x, y, w, h = 20, c, sw = 1.5, lines }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} sw={sw} r={3} />{lines.map((line, i) => <T key={line} x={x + w / 2} y={y + h / 2 + 3.6 + (i - (lines.length - 1) / 2) * 14} c={ink.text}>{line}</T>)}</g>;
/** The whole layer in one picture. The two outlined fields are the cache. */
export function WholeLayerFigure() {
  return <Figure id="whole-layer"><Canvas label="One input row makes a stored description c, a current query and a stored position key; content and position matches add up to weights, the weights mix the stored c, and value and output maps finish the layer" height={404}>
    {E => { const x = (E - 236) / 2, p = rows => rows.map(([a, b]) => [x + a, b]); return <g>
      <Part x={x + 76} y={1} w={84} c={ink.input} lines={['input row']} />
      <L plain c={ink.input} p={p([[118, 22], [118, 32]])} /><L c={ink.input} p={p([[118, 32], [34, 32], [34, 44]])} /><L c={ink.input} p={p([[118, 32], [118, 44]])} /><L c={ink.input} p={p([[118, 32], [202, 32], [202, 44]])} />
      <Part x={x + 1} y={46} w={66} h={36} c={ink.param} lines={['down-map', '+ norm']} /><Part x={x + 84} y={46} w={68} h={36} c={ink.param} lines={['down-map', '+ norm']} /><Part x={x + 169} y={46} w={66} h={36} c={ink.param} lines={['position', 'key map']} />
      <L c={ink.computed} p={p([[34, 83], [34, 160]])} /><L c={ink.computed} p={p([[118, 83], [118, 96]])} /><L c={place} p={p([[202, 83], [202, 108]])} />
      <Part x={x + 84} y={98} w={68} h={36} c={ink.param} lines={['each', 'head’s maps']} /><Part x={x + 180} y={110} w={44} c={ink.line} lines={['turn']} />
      <L c={heads[0]} p={p([[98, 135], [98, 160]])} /><L c={heads[0]} p={p([[138, 135], [138, 160]])} /><L c={place} p={p([[202, 131], [202, 160]])} />
      <Part x={x + 12} y={162} w={44} c={ink.computed} sw={4} lines={['c']} /><Part x={x + 82} y={162} w={32} c={heads[0]} lines={['q']} /><Part x={x + 122} y={162} w={32} c={heads[0]} lines={['q′']} /><Part x={x + 180} y={162} w={44} c={place} sw={4} lines={['k']} />
      <L plain c={ink.computed} p={p([[34, 184], [34, 291]])} />
      <L c={ink.computed} p={p([[34, 206], [57, 206]])} /><L c={heads[0]} p={p([[98, 183], [98, 206], [77, 206]])} />
      <L c={heads[0]} p={p([[138, 183], [138, 206], [159, 206]])} /><L c={place} p={p([[202, 184], [202, 206], [179, 206]])} />
      <Node x={x + 67} y={206} c={ink.line}>·</Node><Node x={x + 169} y={206} c={ink.line}>·</Node>
      <L p={p([[67, 216], [67, 234]])} /><L p={p([[169, 216], [169, 234]])} />
      <Part x={x + 54} y={236} w={130} c={ink.line} lines={['add, scale, softmax']} /><L c={ink.computed} p={p([[118, 257], [118, 279]])} /><T x={x + 126} y={272} a="start" c={ink.computed}>weights</T>
      <L c={ink.computed} p={p([[34, 291], [52, 291]])} />
      <Part x={x + 54} y={281} w={130} c={ink.computed} lines={['mix the stored c']} /><L c={ink.computed} p={p([[118, 302], [118, 316]])} />
      <Part x={x + 44} y={318} w={150} c={ink.param} lines={['each head’s value map']} /><L c={heads[0]} p={p([[118, 339], [118, 353]])} />
      <Part x={x + 44} y={355} w={150} c={ink.param} lines={['join, then output map']} /><L plain c={ink.computed} p={p([[118, 376], [118, 383]])} />
      <T x={x + 118} y={398} c={ink.computed}>output row</T>
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'thick outline: stays in the cache', shape: 'square', c: ink.computed, hollow: true }, { name: 'q, q′: the effective content query and the position query of one head', line: true, c: heads[0] }, { name: 'k: the turned position key', line: true, c: place }]} /></Figure>;
}

/* ------------------------------------------------------------ section 5 */

/** What one token leaves behind, at one scale: one unit is one stored number. */
export function StoredFieldsFigure() {
  const rows = [['MHA', 4, 224], ['GQA', 2, 112], ['MQA', 1, 56]];
  return <Figure id="stored-fields"><Canvas label="Four query heads above what one token stores: 224 numbers in MHA, 112 in GQA, 56 in MQA and 80 in MLA, drawn to the same scale" max={320} height={392}>
    {E => { const u = E / 236, at = h => E / 4 * (h + 0.5); return <g>
      {rows.map(([name, n, size], r) => { const y = r * 88, mid = g => E / n * (g + 0.5); return <g key={name}>
        <T x={0} y={y + 12} a="start" b c={ink.text}>{name}</T><T x={E} y={y + 12} a="end">{size} numbers</T>
        {[0, 1, 2, 3].map(h => { const g = Math.floor(h * n / 4); return <g key={h}><L plain c={heads[g]} p={[[at(h), y + 36], [mid(g), y + 54]]} /><Node x={at(h)} y={y + 28} r={9} c={heads[g]}>{h}</Node></g>; })}
        {Array.from({ length: n }, (_, g) => <Cells key={g} x={mid(g) - 27 * u} y={y + 55} w={27 * u} rows={[['K', 'V']]} c={heads[g]} sw={2.6} />)}
      </g>; })}
      <T x={0} y={276} a="start" b c={ink.text}>MLA</T><T x={E} y={276} a="end">80 numbers</T>
      {(() => { const cx = E / 2 - 8 * u, w = 64 * u, kx = E - 17 * u, top = 288; return <g>
        <L plain c={place} p={[[kx + 8 * u, 372], [kx + 8 * u, top], [at(0), top]]} />
        {[0, 1, 2, 3].map(h => { const ux = at(h) - (h === 3 ? 4 * u : 0); return <g key={h}>
          <L c={place} p={[[ux, top], [ux, top + 9]]} /><L plain c={ink.computed} p={[[cx + (h - 1.5) * 12 * u, 372], [ux, 350]]} />
          <L plain c={ink.param} p={[[ux, 336], [ux, top + 28]]} /><Node x={ux} y={top + 19} r={9} c={ink.neutral}>{h}</Node>
          <R x={ux - 12} y={334} w={24} h={16} c={ink.param} fill={ink.fill} /><T x={ux} y={346} c={ink.param}>U</T></g>; })}
        <Cells x={cx - w / 2} y={373} w={w} rows={[['c']]} c={ink.computed} sw={2.6} /><Cells x={kx} y={373} w={16 * u} rows={[['k']]} c={place} sw={2.6} />
      </g>; })()}
    </g>; }}
  </Canvas></Figure>;
}

export function SdpaFigure() {
  const h = positioned.heads[0];
  return <Figure id="sdpa"><Canvas label="The library call receives a four-number query, three four-number keys and three stored descriptions as values; its output goes through the value map of the head" height={246}>
    {E => { const x = (E - 222) / 2; return <g>
      <T x={x} y={12} a="start" c={heads[0]}>query: effective query, position</T>
      <Cells x={x} y={18} w={28} rows={[[...out(h.effective), '', '']]} c={heads[0]} /><Cells x={x + 56} y={18} w={28} rows={[out(h.queryRotary)]} c={place} />
      <T x={x} y={60} a="start">key: c, position</T><T x={x + 136} y={60} a="start" c={ink.computed}>value: c</T>
      {positioned.latent.map((c, i) => <g key={i}><Cells x={x} y={66 + i * 18} w={28} rows={[out(c)]} c={ink.computed} /><Cells x={x + 56} y={66 + i * 18} w={28} rows={[out(h.keyRotary[i])]} c={place} /><Cells x={x + 136} y={66 + i * 18} w={28} rows={[out(c)]} c={ink.computed} /></g>)}
      <L c={heads[0]} p={[[x + 114, 27], [x + 124, 27], [x + 124, 146]]} />{down(x + 56, 122, 146)}{down(x + 164, 122, 146, ink.computed)}
      <Part x={x + 10} y={148} w={200} c={ink.line} lines={['library attention, scale 0.5']} />
      {down(x + 110, 169, 188, ink.computed)}<Cells x={x + 62} y={190} w={48} rows={[out(h.mixture)]} c={ink.computed} /><T x={x + 166} y={203} a="start">mixed c</T>
      {down(x + 110, 209, 224, ink.param)}<T x={x + 110} y={240} c={ink.param}>head 0’s value map</T>
    </g>; }}
  </Canvas></Figure>;
}

export function CacheSlotsFigure() {
  const fields = [['c', ['1, 0', '0, 1', '1, 1'], ink.computed], ['k', ['1, 0', '0, 1', '−1, 0'], place], ['position', ['0', '1', '2'], ink.muted], ['valid', ['yes', 'yes', 'yes'], ink.muted]];
  return <Figure id="cache-slots"><Canvas label="A cache with five reserved slots; three are filled with c, a turned position key, a position and a validity flag" height={138}>
    {E => { const x = (E - 234) / 2, w = 36; return <g>
      <T x={x + 48} y={12} a="end" c={ink.muted}>slot</T>{[0, 1, 2, 3, 4].map(i => <T key={i} x={x + 54 + (i + 0.5) * w} y={12} c={ink.muted}>{i}</T>)}
      {fields.map(([name, values, c], r) => { const y = 20 + r * 28 + (r > 1 ? 6 : 0); return <g key={name}><T x={x + 48} y={y + 13.6} a="end" c={c}>{name}</T>
        {[0, 1, 2, 3, 4].map(i => <Cells key={i} x={x + 54 + i * w + 1} y={y} w={w - 2} h={20} rows={[[values[i] ?? '']]} c={i < 3 ? c : ink.axis} sw={r < 2 && i < 3 ? 2.6 : 1.2} dash={i < 3 ? undefined : '3 3'} />)}</g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 6 */

/** The recorded path, zoomed in, with the whole unit square beside it. */
export function HandPathFigure() {
  const seen = recorded.slice(0, 32), next = recorded[32];
  return <Figure id="hand-path"><MovementPlane label="The 32 observed hand positions run upwards and to the left; the next recorded position continues the path" centre={[0.618, 0.292]} span={0.115} inset={recorded}>{(px, py) => <g>
    <L plain c={ink.input} sw={2} p={seen.map(([a, b]) => [px(a), py(b)])} />
    {seen.map(([a, b], i) => <Mark key={i} x={px(a)} y={py(b)} c={ink.input} size={2} />)}
    <Mark x={px(next[0])} y={py(next[1])} shape="cross" c={ink.text} size={4.6} />
  </g>}</MovementPlane>
  <Key items={[{ name: 'observed positions', shape: 'circle', c: ink.input }, { name: 'next recorded position', shape: 'cross', c: ink.text }]} /></Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function JointMapFigure() {
  const rows = [0, 1].flatMap(h => [...manual.keyUp[h].map(r => [`head ${h} key`, r, h]), ...manual.valueUp[h].map(r => [`head ${h} value`, r, h])]);
  return <Figure id="joint-map"><Canvas label="All key and value rows of both heads stand in one eight by two map; multiplied by the two by three down-map they give an eight by three map" height={216}>
    {E => { const x = (E - 228) / 2, w = 22; return <g>
      <T x={x + 102} y={50} a="end" c={ink.param}>stacked map</T><T x={x + 193} y={12} c={ink.param}>down-map</T>
      <Cells x={x + 160} y={18} w={w} rows={[['1', '0', '0'], ['0', '1', '0']]} c={ink.param} />
      {rows.map(([name, r, h], i) => { const y = 62 + i * 19; return <g key={i}>
        <T x={x + 88} y={y + 13} a="end" c={heads[h]}>{i % 2 ? '' : name}</T><Cells x={x + 96} y={y} w={w} h={19} rows={[out(r)]} c={ink.param} /><Cells x={x + 160} y={y} w={w} h={19} rows={[[...out(r), '0']]} c={ink.computed} />
      </g>; })}
      <T x={x + 150} y={141}>=</T>
    </g>; }}
  </Canvas></Figure>;
}

export function SoftmaxRankFigure() {
  const scores = [[0, 0, 0], [0, 1, 2], [0, 2, 4]], rows = scores.map(r => { const e = r.map(v => Math.exp(v - Math.max(...r))), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); });
  return <Figure id="softmax-rank"><Canvas label="A three by three score matrix whose rows are multiples of one another becomes, after softmax on each row, three rows that are not" height={94}>
    {E => { const x = (E - 226) / 2; return <g>
      <T x={x + 33} y={12}>scores</T><T x={x + 166} y={12} c={ink.computed}>weights</T>
      <Cells x={x} y={22} w={22} h={22} rows={scores.map(r => out(r))} c={ink.neutral} />{right(x + 70, x + 102, 55)}
      {rows.map((r, i) => r.map((v, j) => <g key={`${i}${j}`}><R x={x + 106 + j * 40} y={22 + i * 22} w={40} h={22} c={ink.computed} fill={ink.computed} o={0.42 * v} r={0} sw={1.2} /><T x={x + 126 + j * 40} y={37 + i * 22} c={ink.text}>{v.toFixed(3)}</T></g>))}
    </g>; }}
  </Canvas></Figure>;
}

export function PartialRotaryFigure() {
  return <Figure id="partial-rotary"><Canvas label="Of four key numbers, the first two are turned by position and the other two are left alone and go into the stored description" height={148}>
    {E => { const x = (E - 224) / 2; return <g>
      <T x={x + 112} y={12}>one key of an existing model</T><Cells x={x + 64} y={20} rows={[['1', '2']]} c={place} /><Cells x={x + 112} y={20} rows={[['3', '4']]} c={ink.computed} />
      <L c={place} p={[[x + 88, 39], [x + 88, 48], [x + 46, 48], [x + 46, 62]]} /><L c={ink.computed} p={[[x + 136, 39], [x + 136, 48], [x + 178, 48], [x + 178, 88]]} />
      <Dial x={x + 24} y={82} pair={[1, 2]} c={place} r={17} /><Dial x={x + 68} y={82} pair={[-2, 1]} c={place} r={17} /><T x={x + 46} y={118} c={place}>turns with</T><T x={x + 46} y={133} c={place}>position</T>
      <Cells x={x + 154} y={90} rows={[['3', '4']]} c={ink.computed} sw={2.6} /><T x={x + 178} y={124} c={ink.computed}>compressed</T><T x={x + 178} y={139} c={ink.computed}>into c</T>
    </g>; }}
  </Canvas></Figure>;
}

export function SvdFactorsFigure() {
  return <Figure id="svd-factors"><Canvas label="The diagonal map 3, 2 is replaced by an up-map with one column times a down-map with one row; their product keeps only the 3" height={74}>
    {E => { const x = (E - 226) / 2; return <g>
      <T x={x + 22} y={12} c={ink.param}>map</T><T x={x + 92} y={12} c={ink.param}>up</T><T x={x + 140} y={12} c={ink.param}>down</T><T x={x + 204} y={12} c={ink.computed}>product</T>
      <Cells x={x} y={24} w={22} h={20} rows={[['3', '0'], ['0', '2']]} c={ink.param} /><T x={x + 60} y={48}>≈</T>
      <Cells x={x + 78} y={24} w={28} h={20} rows={[['√3'], ['0']]} c={ink.param} /><Cells x={x + 112} y={34} w={28} h={20} rows={[['√3', '0']]} c={ink.param} /><T x={x + 174} y={48}>=</T>
      <Cells x={x + 182} y={24} w={22} h={20} rows={[['3', '0'], ['0', '0']]} c={ink.computed} />
    </g>; }}
  </Canvas></Figure>;
}

/** Forward wires are thin and grey; every backward wire runs on its own track beside them. */
export function BackwardFigure() {
  const back = ink.backward;
  return <Figure id="backward"><Canvas label="The loss signal goes back from the output to the mixture; from there one path reaches the stored c directly and another reaches it through the weight and the score" height={292}>
    {E => { const x = (E - 232) / 2, p = rows => rows.map(([a, b]) => [x + a, b]); return <g>
      <Part x={x + 12} y={2} w={70} h={22} c={ink.computed} sw={3} lines={['stored c']} /><Part x={x + 126} y={2} w={104} h={22} c={heads[0]} lines={['effective query']} />
      <L p={p([[66, 25], [66, 46], [104, 46], [104, 62]])} /><L p={p([[168, 25], [168, 46], [132, 46], [132, 62]])} />
      <Part x={x + 92} y={64} w={52} h={22} c={ink.line} lines={['score']} /><L p={p([[110, 87], [110, 118]])} />
      <Part x={x + 92} y={120} w={52} h={22} c={ink.line} lines={['weight']} /><L p={p([[110, 143], [110, 174]])} />
      <L p={p([[20, 25], [20, 190], [84, 190]])} /><Part x={x + 86} y={176} w={64} h={22} c={ink.computed} lines={['mixture']} />
      <L p={p([[110, 199], [110, 228]])} /><Part x={x + 86} y={230} w={64} h={22} c={heads[0]} lines={['output']} />
      <L c={back} dash="5 3" p={p([[128, 278], [128, 254]])} /><L c={back} dash="5 3" p={p([[128, 229], [128, 200]])} /><L c={back} dash="5 3" p={p([[128, 175], [128, 144]])} /><L c={back} dash="5 3" p={p([[128, 119], [128, 88]])} />
      <L c={back} dash="5 3" p={p([[91, 75], [52, 75], [52, 26]])} /><L c={back} dash="5 3" p={p([[85, 182], [34, 182], [34, 26]])} /><L c={back} dash="5 3" p={p([[145, 75], [190, 75], [190, 26]])} />
      <T x={x + 118} y={289} c={back}>loss</T><T x={x + 158} y={218} a="start" c={ink.param}>value map</T>
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'forward read', line: true, c: ink.line }, { name: 'derivative of the loss, going back', line: true, c: ink.backward, dash: '5 3' }]} /></Figure>;
}

export function ByteRecordFigure() {
  const parts = [[512, ink.computed], [16, ink.text], [128, place]];
  return <Figure id="byte-record"><Canvas label="656 bytes to scale: 512 bytes of latent values, 16 bytes of scales and 128 bytes of position values" max={420} height={32}>
    {E => { let start = 1; return parts.map(([bytes, c]) => { const w = (E - 2) * bytes / 656, at = start; start += w; return <R key={bytes} x={at} y={4} w={w} h={22} c={c} fill={c} o={0.5} r={0} sw={1} />; }); }}
  </Canvas>
  <Key items={[{ name: '512 latent values, one byte each', shape: 'square', c: ink.computed }, { name: '16 bytes of scales', shape: 'square', c: ink.text }, { name: '64 position values, two bytes each', shape: 'square', c: place }]} /></Figure>;
}

export function SharedValueFigure() {
  const lane = (title, stored, first, second, last, x, y) => <g key={title}>
    <T x={x} y={y + 12} a="start" b c={ink.text}>{title}</T>
    <Part x={x} y={y + 52} w={44} c={ink.computed} sw={4} lines={[stored]} />
    <L c={ink.param} p={[[x + 22, y + 50], [x + 22, y + 31], [x + 62, y + 31]]} /><Part x={x + 64} y={y + 21} w={54} c={ink.param} lines={[first]} /><L p={[[x + 119, y + 31], [x + 136, y + 31]]} /><T x={x + 140} y={y + 34.6} a="start">keys, weights</T>
    <L p={[[x + 178, y + 40], [x + 178, y + 50], [x + 91, y + 50], [x + 91, y + 60]]} />
    <L c={ink.computed} p={[[x + 46, y + 72], [x + 62, y + 72]]} /><Part x={x + 64} y={y + 62} w={54} c={ink.computed} lines={['mix']} /><L p={[[x + 119, y + 72], [x + 136, y + 72]]} />
    {second ? <><Part x={x + 138} y={y + 62} w={42} c={ink.param} lines={[second]} /><L p={[[x + 181, y + 72], [x + 198, y + 72]]} /><T x={x + 202} y={y + 75.6} a="start" c={heads[0]}>out</T></> : <T x={x + 140} y={y + 75.6} a="start" c={heads[0]}>{last}</T>}
  </g>;
  return <Figure id="shared-values"><Canvas label="MLA stores c, makes keys from it, mixes it and then applies a value map; grouped value attention stores values, makes keys from them and delivers the mixed values directly" height={190}>
    {E => { const x = (E - 226) / 2; return <g>{lane('MLA', 'c', 'key map', 'map', '', x, 0)}{lane('Grouped value attention', 'v', 'key map', '', 'out', x, 98)}</g>; }}
  </Canvas></Figure>;
}
