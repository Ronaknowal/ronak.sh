import { Box, C, Canvas, Cells, Digit, Figure, L, Op, R, T, down, hues, ink, names, num, right, zero } from './XaShared.jsx';

/* Sections 1 and 2: one read, its projections, its heads and its gradients. */

const out = (values, digits = 2) => values.map(v => num(v, digits));

export function QuestionsFigure() {
  return <Figure id="two-questions"><Canvas label="One handwritten zero and two questions about it. Which digit: zero. Even or odd: even" height={96}>
    {E => { const x = (E - 236) / 2; return <g><Digit x={x + 1} y={8} pixels={zero} grid={false} />
      {[['which digit?', '0', 30], ['even or odd?', 'even', 66]].map(([q, a, y]) => <g key={q}>
        {right(x + 84, x + 100, y)}<Box x={x + 102} y={y - 10} w={82} h={20} c={ink.input}>{q}</Box>{right(x + 186, x + 202, y)}
        <T x={x + 206} y={y + 3.6} a="start" c={ink.text} b>{a}</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

/** The question reads three pieces of the image; line thickness shows the share. */
export function ReadFigure() {
  const regions = [[2, 0, '1/2', 9, 21], [1, 1, '1/4', 4.5, 56], [1, 3, '1/4', 4.5, 91]];
  return <Figure id="one-read"><Canvas label="A question reads three pieces of an image, A, B and C, with shares of a half, a quarter and a quarter. The mixture of the three comes back to the question" height={152}>
    {E => { const x = (E - 236) / 2, k = 11; return <g><Digit x={x + 1} y={14} pixels={zero} cell={k} grid={false} />
      {regions.map(([c, r, share, sw, y], i) => { const px = x + 1 + c * 2 * k, py = 14 + r * 2 * k; return <g key={i}>
        <R x={px} y={py} w={2 * k} h={2 * k} r={0} c={hues[i]} sw={3} />
        <L plain c={hues[i]} sw={1.2} p={[[px + 2 * k, py + k], [x + 112, y]]} />
        <Box x={x + 112} y={y - 10} w={46} h={20} c={hues[i]}>{names[i]} {share}</Box>
        <L plain c={hues[i]} sw={sw} p={[[x + 159, y], [x + 183, 56 + (i - 1) * 5]]} /></g>; })}
      <Box x={x + 184} y={42} w={52} h={28} c={ink.input}>question</Box>
      <Box x={x + 62} y={123} w={100} h={20} c={ink.computed}>A/2 + B/4 + C/4</Box>
      <L c={ink.computed} sw={2} p={[[x + 163, 133], [x + 210, 133], [x + 210, 72]]} />
    </g>; }}
  </Canvas></Figure>;
}

const K = [[0.69, 0], [0, 0.69], [0, 0]], V = [[2, 0], [0, 4], [2, 2]];
export function TraceFigure() {
  return <Figure id="read-arithmetic"><Canvas label="The query 1.41, 0 scores the three keys 0.69, 0 and 0. Their exponentials 2, 1 and 1 become shares 0.5, 0.25 and 0.25. The shares times the values add up to 1.5, 1.5" height={244}>
    {E => { const x = (E - 224) / 2; return <g>
      <T x={x} y={14} a="start" c={ink.input}>query</T><Cells x={x + 40} y={1} w={30} rows={[['1.41', '0']]} c={ink.input} />
      <T x={x + 46} y={42}>key</T><T x={x + 100} y={42} c={ink.computed}>score</T><T x={x + 148} y={42} c={ink.computed}>exp</T><T x={x + 199} y={42} c={ink.computed}>share</T>
      {K.map((key, i) => { const y = 49 + i * 21; return <g key={i}><T x={x + 3} y={y + 12.6} c={hues[i]}>{names[i]}</T>
        <Cells x={x + 16} y={y} w={30} rows={[out(key)]} c={hues[i]} /><Cells x={x + 82} y={y} w={36} rows={[[['0.69', '0', '0'][i]]]} /><Cells x={x + 130} y={y} w={36} rows={[[['2', '1', '1'][i]]]} /><Cells x={x + 178} y={y} w={42} rows={[[['0.5', '0.25', '0.25'][i]]]} sw={2.4} /></g>; })}
      <T x={x + 37} y={132} c={ink.computed}>share</T><T x={x + 100} y={132}>value</T><T x={x + 182} y={132} c={ink.computed}>product</T>
      {V.map((value, i) => { const y = 139 + i * 21; return <g key={i}><T x={x + 3} y={y + 12.6} c={hues[i]}>{names[i]}</T>
        <Cells x={x + 16} y={y} w={42} rows={[[['0.5', '0.25', '0.25'][i]]]} sw={2.4} /><T x={x + 67} y={y + 12.6}>×</T>
        <Cells x={x + 76} y={y} w={24} rows={[out(value)]} c={hues[i]} /><T x={x + 135} y={y + 12.6}>=</T>
        <Cells x={x + 148} y={y} w={36} rows={[[['1', '0'], ['0', '1'], ['0.5', '0.5']][i]]} /></g>; })}
      <T x={x + 135} y={224} a="end" c={ink.text}>returned</T><Cells x={x + 148} y={211} w={36} rows={[['1.5', '1.5']]} sw={2.8} />
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function ProjectionFigure() {
  const s = '1.41', l = '0.69', rows = [['X', [['1', '0'], ['0', '1']], 'query map', [[s, '0'], ['0', s]], 'Q', [[s, '0'], ['0', s]]],
    ['M', [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '1']], 'key map', [[l, '0', '0'], ['0', l, '0']], 'K', [[l, '0'], ['0', l], ['0', '0']]],
    ['M', null, 'value map', [['2', '0', '2'], ['0', '4', '2']], 'V', [['2', '0'], ['0', '4'], ['2', '2']]]];
  return <Figure id="projections"><Canvas label="The question rows X go through a query map to give Q. The memory rows M go through a key map to give K and through a value map to give V" height={236}>
    {E => { const x = (E - 224) / 2; return <g>{rows.map(([from, data, map, weights, to, result], i) => { const y = [16, 84, 164][i]; return <g key={i}>
      {data && <><T x={x + (i ? 27 : 18)} y={y - 5} c={ink.input}>{from}</T><Cells x={x} y={y} w={18} rows={data} c={ink.input} /></>}
      {i < 2 ? right(x + (i ? 56 : 38), x + 70, y + 18) : <L p={[[x + 27, 140], [x + 27, 182], [x + 70, 182]]} />}
      <T x={x + 115} y={y - 5} c={ink.param}>{map}</T><Cells x={x + 72} y={y} w={i ? 28.6 : 36} rows={weights} c={ink.param} />
      {right(x + 160, x + 172, y + 18)}<T x={x + 199} y={y - 5} c={ink.computed}>{to}</T><Cells x={x + 174} y={y} w={25} rows={result} />
    </g>; })}</g>; }}
  </Canvas></Figure>;
}

/** Array sizes of a four-head read, drawn to scale. */
export function HeadShapesFigure() {
  const u = 2, tint = hues;
  return <Figure id="head-shapes"><Canvas label="Four share grids of 7 by 11 give four results of 7 by 8. Joined they are 7 by 32, and the output map makes them 7 by 48" height={172}>
    {E => { const x = (E - 200) / 2, mid = x + 100; return <g>
      <T x={mid} y={12}>four share grids, 7 × 11</T>
      {[0, 1, 2, 3].map(h => <g key={h}><R x={x + 12 + h * 50} y={20} w={11 * u} h={7 * u} r={0} c={tint[h]} fill={tint[h]} o={0.35} />{down(x + 23 + h * 50, 36, 47)}
        <R x={x + 15 + h * 50} y={64} w={8 * u} h={7 * u} r={0} c={tint[h]} fill={tint[h]} o={0.35} /></g>)}
      <T x={mid} y={59}>four results, 7 × 8</T>
      {[0, 1, 2, 3].map(h => <R key={h} x={mid - 32 + h * 16} y={104} w={8 * u} h={7 * u} r={0} c={tint[h]} fill={tint[h]} o={0.35} />)}
      {down(mid, 79, 87)}<T x={mid} y={99}>joined, 7 × 32</T>
      {down(mid, 119, 129)}<T x={mid} y={141} c={ink.param}>after the output map, 7 × 48</T><R x={mid - 48} y={147} w={48 * u} h={7 * u} r={0} c={ink.computed} fill={ink.computed} o={0.35} />
    </g>; }}
  </Canvas></Figure>;
}

/** Old row, read, sum. */
export function ResidualFigure() {
  return <Figure id="residual"><Canvas label="The question rows 1, 0 and 0, 1 pass unchanged around the read. Adding what was read gives 2.5, 1.5 and 1, 3.5" height={88}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 2} y={36} a="start" c={ink.input}>X</T><Cells x={x + 1} y={43} w={20} rows={[['1', '0'], ['0', '1']]} c={ink.input} />{right(x + 43, x + 66, 61)}
      <T x={x + 98} y={36} c={ink.computed}>read</T><Cells x={x + 68} y={43} w={29} rows={[['1.5', '1.5'], ['1', '2.5']]} />{right(x + 127, x + 142, 61)}
      <L p={[[x + 54, 61], [x + 54, 17], [x + 150, 17], [x + 150, 53]]} /><T x={x + 102} y={12}>unchanged</T>
      <Op x={x + 150} y={61} />{right(x + 158, x + 174, 61)}
      <T x={x + 206} y={36} c={ink.computed}>new X</T><Cells x={x + 176} y={43} w={29.6} rows={[['2.5', '1.5'], ['1', '3.5']]} sw={2.6} />
    </g>; }}
  </Canvas></Figure>;
}

/** How much each stored row gains from being matched (key) and from what it carries (value). */
export function CreditDrawing({ parts }) {
  return <Canvas label={`Gradients of the three memory rows. Keys: ${parts.map(p => num(p.key)).join(', ')}`} height={94}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 50} y={12} c={ink.backward}>value</T><T x={x + 106} y={12} c={ink.computed}>G·V</T><T x={x + 152} y={12} c={ink.computed}>−mean</T><T x={x + 205} y={12} c={ink.backward}>key</T>
      {parts.map((p, i) => { const y = 20 + i * 24; return <g key={i}><T x={x + 4} y={y + 12.6} c={hues[i]}>{names[i]}</T>
        <Cells x={x + 14} y={y} w={35} rows={[out(p.value)]} c={ink.backward} /><Cells x={x + 87} y={y} w={38} rows={[[num(p.agree, 2)]]} /><Cells x={x + 131} y={y} w={40} rows={[[num(p.centred, 2)]]} /><Cells x={x + 177} y={y} w={59} rows={[[`${num(p.key, 2)}, 0`]]} c={ink.backward} /></g>; })}
    </g>; }}
  </Canvas>;
}

export function MaskFigure() {
  const allowed = [[1, 1, 0], [1, 1, 1]];
  return <Figure id="mask-polarity"><Canvas label="One permission grid written for two PyTorch functions. Scaled dot product attention gets true where reading is allowed; MultiheadAttention gets true where it is blocked" height={76}>
    {E => { const x = (E - 232) / 2; return <g>{[['may read', v => (v ? 'yes' : 'no')], ['SDPA', v => (v ? 'T' : 'F')], ['MHA', v => (v ? 'F' : 'T')]].map(([name, f], g) => <g key={name}>
      <T x={x + 34 + g * 81} y={12} c={g ? ink.param : ink.text}>{name}</T>
      {allowed.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}><Cells x={x + g * 81 + j * 23.5} y={20 + i * 22} w={22} h={20} rows={[[f(v)]]} c={v ? hues[j] : ink.axis} dash={v ? undefined : '3 3'} text={v ? ink.text : ink.muted} /></g>))}
    </g>)}</g>; }}
  </Canvas></Figure>;
}
