import { Canvas, Cells, Figure, Key, L, Mark, R, T, Table, experts, fixed, ink, num } from './MoeReaderShared.jsx';
import { SharesDrawing } from './MoeRoutingFigures.jsx';
import trace from '../../../data/moe-image-trace.json';
import examples from '../../../data/moe-examples.json';

/* Section 8: one patch of one digit, followed through the saved image model. */

const warm = '#e0a23c', cold = '#5b94d6';
/** Signed numbers: amber above zero, blue below; stronger colour means larger. */
export function Values({ x, y, values, w = 29, h = 19, max = 2.4, columns = 8 }) {
  return <g>{values.map((v, i) => { const cx = x + (i % columns) * w, cy = y + Math.floor(i / columns) * h; return <g key={i}>
    <R x={cx} y={cy} w={w} h={h} r={0} c="#3a3631" sw={1} fill={ink.ground} /><R x={cx} y={cy} w={w} h={h} r={0} c="none" fill={v > 0 ? warm : cold} o={Math.min(0.55, Math.abs(v) / max * 0.55)} />
    <T x={cx + w / 2} y={cy + h / 2 + 3.6} c={ink.text}>{num(v, 1)}</T>
  </g>; })}</g>;
}

/** The 8 by 8 counts with the patch grid; `patch` is outlined. */
export function Digit({ x, y, pixels, cell = 14, patch, numbers = false }) {
  return <g>{pixels.map((v, i) => { const shade = Math.round(v / 16 * 225) + 12; return <R key={i} x={x + (i % 8) * cell} y={y + Math.floor(i / 8) * cell} w={cell} h={cell} r={0} c="none" fill={`rgb(${shade},${shade},${shade})`} />; })}
    {Array.from({ length: 5 }, (_, i) => <g key={i}><L plain c={ink.axis} sw={1} p={[[x + i * 2 * cell, y], [x + i * 2 * cell, y + 8 * cell]]} /><L plain c={ink.axis} sw={1} p={[[x, y + i * 2 * cell], [x + 8 * cell, y + i * 2 * cell]]} /></g>)}
    {numbers && pixels.map((v, i) => <T key={i} x={x + (i % 8 + 0.5) * cell} y={y + (Math.floor(i / 8) + 0.5) * cell + 3.6} c={ink.text}>{v}</T>)}
    {patch !== undefined && <R x={x + (patch % 4) * 2 * cell} y={y + (patch >> 2) * 2 * cell} w={2 * cell} h={2 * cell} r={0} c="#ffcf5c" sw={3} />}</g>;
}

export function PatchFigure() {
  return <Figure id="patches"><Canvas label="A handwritten zero as 8 by 8 counts cut into sixteen patches. Patch 2 holds the counts 16, 13, 14 and 16, which become 1, 0.8125, 0.875 and 1" height={208}>
    {E => { const x = (E - 236) / 2; return <g><Digit x={x + 46} y={2} pixels={trace.pixels} cell={18} patch={2} />
      <T x={x} y={166} a="start" c={ink.text}>patch 2</T><Cells x={x + 64} y={153} w={30} rows={[['16', '13', '14', '16']]} c={ink.input} />
      <T x={x} y={199} a="start">÷ 16</T><L p={[[x + 124, 172], [x + 124, 184]]} /><Cells x={x + 40} y={186} w={46} rows={[['1', '0.8125', '0.875', '1']]} c={ink.input} />
    </g>; }}
  </Canvas></Figure>;
}

export function PatchProjectionFigure() {
  const { weights, bias, output, position } = trace.projection;
  return <Figure id="patch-projection"><Canvas label="Coordinate 0 of patch 2: four products and a bias add up to minus 0.148; adding the position value gives minus 0.249" height={192}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 30} y={12} c={ink.input}>input</T><T x={x + 112} y={12} c={ink.param}>× weight</T><T x={x + 236} y={12} a="end" c={ink.computed}>adds</T>
      {trace.input.map((v, i) => { const y = 34 + i * 19; return <g key={i}><T x={x + 30} y={y} c={ink.input}>{v}</T><T x={x + 112} y={y} c={ink.param}>× {fixed(weights[i], 3)}</T><T x={x + 236} y={y} a="end" c={ink.computed}>{fixed(v * weights[i], 3)}</T></g>; })}
      <T x={x + 112} y={110} c={ink.param}>bias</T><T x={x + 236} y={110} a="end" c={ink.param}>{fixed(bias, 3)}</T>
      <L plain p={[[x + 178, 118], [x + 236, 118]]} /><T x={x + 112} y={134} c={ink.computed}>projected</T><T x={x + 236} y={134} a="end" c={ink.computed} b>{fixed(output, 3)}</T>
      <T x={x + 112} y={153} c={ink.param}>position</T><T x={x + 236} y={153} a="end" c={ink.param}>{fixed(position, 3)}</T>
      <L plain p={[[x + 178, 161], [x + 236, 161]]} /><T x={x + 112} y={178} c={ink.text}>coordinate 0</T><T x={x + 236} y={178} a="end" c={ink.text} b>{fixed(trace.positioned[0], 3)}</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Named rows of sixteen numbers, with the operation written between them. */
function Rows({ id, label, rows }) {
  return <Figure id={id}><Canvas label={label} height={rows.length * 70 - 12}>
    {E => { const x = (E - 234) / 2; return rows.map(([name, values, c], i) => <g key={name}>
      <T x={x} y={13 + i * 70} a="start" c={c || ink.computed}>{name}</T><Values x={x + 1} y={19 + i * 70} values={values} />
    </g>); }}
  </Canvas></Figure>;
}
const n = trace.norm;
export const PatchNormFigure = () => <Rows id="patch-norm" label="The sixteen numbers of patch 2 before normalization, after standardizing, and after the learned gain and offset" rows={[
  ['patch 2 with its position', trace.positioned], [`less ${fixed(n.mean, 3)}, divided by ${n.divisor}`, n.standardized], ['after learned gain and offset', n.output]]} />;
export const ContextFigure = () => <Rows id="patch-context" label="The attention result adds to the saved row and gives the contextual row u" rows={[
  ['saved row', trace.positioned], ['+ attention result', trace.update], ['= contextual row u', trace.afterAttention]]} />;
export function PatchRouterFigure() { return <Figure id="patch-router"><SharesDrawing scores={trace.scores} /></Figure>; }
export const PatchExpertFigure = () => <Rows id="patch-expert" label="Inside expert 3: the gate projection after SiLU, the value projection, their product, and the sixteen numbers the down map returns" rows={[
  ['gate map, then SiLU', trace.paths[0].activated, experts[3]], ['× value map', trace.paths[0].value, experts[3]], ['= product', trace.paths[0].product, experts[3]], ['down map: expert 3’s answer', trace.paths[0].output, experts[3]]]} />;
export const PatchReturnFigure = () => <Rows id="patch-return" label="Expert 3's answer times 0.593 plus expert 2's answer times 0.407 is the update, which adds to u" rows={[
  ['expert 3 × 0.593', trace.paths[0].output.map(v => v * trace.gates[0]), experts[3]], ['+ expert 2 × 0.407', trace.paths[1].output.map(v => v * trace.gates[1]), experts[2]], ['= expert update', trace.combined], ['+ u: the row after experts', trace.afterExperts]]} />;

export function PoolFigure() {
  return <Figure id="pooling"><Canvas label="Sixteen patch rows of sixteen numbers average, column by column, into one row of sixteen numbers" height={262}>
    {E => { const x = (E - 232) / 2, w = 14.5; return <g>
      <T x={x} y={12} a="start" c={ink.computed}>one row per patch</T>
      {trace.final.map((row, p) => row.map((v, j) => <R key={`${p}:${j}`} x={x + j * w} y={19 + p * 10} w={w} h={10} r={0} c="#1c1a17" sw={0.5} fill={v > 0 ? warm : cold} o={Math.min(1, 0.06 + Math.abs(v) / 2.6)} />))}
      <L p={[[x + 116, 182], [x + 116, 198]]} /><T x={x + 124} y={194} a="start" c={ink.text}>column averages</T>
      <Values x={x} y={203} values={trace.mean} /><T x={x} y={257} a="start" c={ink.muted}>columns 0–7, then 8–15</T>
    </g>; }}
  </Canvas></Figure>;
}
/** Ten class probabilities as columns. */
export function Classes({ x, y, probabilities, marked, h = 52 }) {
  return <g><L plain c={ink.axis} p={[[x, y + h], [x + 236, y + h]]} />{probabilities.map((p, d) => <g key={d}>
    <R x={x + 3 + d * 23.4} y={y + h - Math.max(0.8, p * h)} w={18} h={Math.max(0.8, p * h)} r={0} c={ink.computed} fill={ink.computed} o={0.7} sw={0.8} />
    <T x={x + 12 + d * 23.4} y={y + h + 14} c={d === marked ? ink.text : ink.muted} b={d === marked}>{d}</T></g>)}</g>;
}
export function ClassesFigure() {
  return <Figure id="classes"><Canvas label="Ten class probabilities; digit 0 has 0.952" height={91}>
    {E => { const x = (E - 236) / 2; return <g><T x={x + 26} y={14} a="start" c={ink.computed}>0.952</T><Classes x={x} y={4} probabilities={trace.classProbabilities} marked={0} /><T x={x + 236} y={86} a="end" c={ink.muted}>digit</T></g>; }}
  </Canvas></Figure>;
}

export const conditionName = { dense: 'dense', moe_0: 'MoE, balance 0', moe_001: 'MoE, balance 0.01', moe_01: 'MoE, balance 0.1' };
/** Every run of the study, one row each. */
export function RunsTable() {
  return <Table caption="All twelve runs" headings={['Setting', 'Seed', 'Kept update', 'Test loss', 'Correct of 300', 'Lower half empty']} rows={examples.study.map(r => [conditionName[r.condition], r.seed, r.selected_step, r.measurements.assessment.cross_entropy.toFixed(3), r.measurements.assessment.correct, r.measurements.assessment_lower_half_zero.correct])} />;
}
/** All twelve runs: correct answers on whole images and on images with an empty lower half. */
export function OutcomesFigure() {
  const runs = examples.study, groups = Object.keys(conditionName);
  return <Figure id="all-runs"><Canvas label="Correct answers out of 300 for all twelve runs, on whole images and with the lower half empty" max={460} height={groups.length * 76 + 18}>
    {E => { const X = v => 24 + v / 300 * (E - 40); return <g>
      {[0, 100, 200, 300].map(v => <T key={v} x={X(v)} y={groups.length * 76 + 14} c={ink.muted}>{v}</T>)}
      {groups.map((g, i) => <g key={g}><T x={0} y={12 + i * 76} a="start" b c={ink.text}>{conditionName[g]}</T>
        {[0, 100, 200, 300].map(v => <L key={v} plain c="#34312c" sw={1} p={[[X(v), 19 + i * 76], [X(v), 70 + i * 76]]} />)}
        {runs.filter(r => r.condition === g).map((r, j) => { const y = 27 + i * 76 + j * 17, a = r.measurements.assessment.correct, b = r.measurements.assessment_lower_half_zero.correct; return <g key={r.key}>
          <T x={0} y={y + 3.6} a="start" c={ink.muted}>{r.seed}</T><L plain sw={1.2} p={[[X(b), y], [X(a), y]]} /><Mark x={X(b)} y={y} shape="square" c={ink.input} size={3.6} /><Mark x={X(a)} y={y} c={ink.computed} size={4.2} /></g>; })}</g>)}
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'whole images', shape: 'circle', c: ink.computed }, { name: 'lower half empty', shape: 'square', c: ink.input }]} /></Figure>;
}
