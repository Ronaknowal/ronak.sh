import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Img, L, R, T, ink, fixed } from './MllmShared.jsx';
import { Shelf } from './MllmFigures.jsx';
import { COLORS, CUTS, RULES, SHAPES, allOrders, noPicture, onePass } from '../../../data/multimodal-llms-model.js';
import results from '../../../data/multimodal-llms-results.json';

const files = '/learn-code/multimodal-llms/', count = n => n.toLocaleString('en-US');
const order = Object.keys(RULES);

/** One page, four size rules, three cuts. The enlarged line shows stored pixels made by page_to_rows.py. */
export function LineLab() {
  const [key, setKey] = useState('square'), [cut, setCut] = useState('page');
  const [x0, y0, w, h] = CUTS[cut], { rule, name, of } = RULES[key], { s, size, grid, tile, count: n, unit } = rule(w, h);
  return <FlowLab id="mllm-line-lab" label="What is left of the last line?">
    <Canvas label={`${name}, ${of}. Sent: ${w} by ${h} pixels. After the rule: ${size[0]} by ${size[1]} pixels. The last line, enlarged, has letters ${fixed(11 * s, 1)} pixels high.`} height={E => 92 + E / 5} max={330}>
      {E => { const k = 84 / 2339, px = w * k, py = h * k, cx = 66 + (62 - px) / 2, cy = 2 + (84 - py) / 2, side = tile ? tile / s * k : 0;
        const across = tile ? Array.from({ length: Math.ceil(size[0] / tile) - 1 }, (_, i) => (i + 1) * side) : [], down = tile ? Array.from({ length: Math.ceil(size[1] / tile) - 1 }, (_, i) => (i + 1) * side) : [];
        return <g><Img x={0} y={2} w={1654 * k} h={84} href={`${files}page.png`} /><R x={x0 * k} y={2 + y0 * k} w={px} h={py} r={0} c="#a86a00" sw={2.4} />
          <R x={cx + 6} y={cy} w={px} h={py} r={0} c={ink.picture} fill={ink.faint} />
          {across.map(v => <L key={`a${v}`} plain c={ink.picture} sw={1.6} p={[[cx + 6 + v, cy], [cx + 6 + v, cy + py]]} />)}{down.map(v => <L key={`d${v}`} plain c={ink.picture} sw={1.6} p={[[cx + 6, cy + v], [cx + 6 + px, cy + v]]} />)}
          <T x={142} y={16} a="start" c={ink.muted}>sent</T><T x={142} y={30} a="start">{`${w} × ${h}`}</T>
          <T x={142} y={50} a="start" c={ink.muted}>becomes</T><T x={142} y={64} a="start" c={ink.picture}>{`${size[0]} × ${size[1]}`}</T>{grid && <T x={142} y={80} a="start" c={ink.muted}>{`${grid[0]} × ${grid[1]} tiles`}</T>}
          <Img x={0} y={92} w={E} h={E / 5} href={`${files}line-${cut}-${order.indexOf(key) + 1}.png`} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Rule" options={order.map(k => [k, RULES[k].name])} value={key} onChange={setKey} />
      <FlowChoice label="Send" options={[['page', 'whole page'], ['half', 'lower half'], ['part', 'only that part']]} value={cut} onChange={setCut} />
    </FlowControls>
    <FlowReadout>Letters: <strong>{fixed(11 * s, 1)} pixels</strong> high. Cost: <strong>{count(n)}</strong> {unit} ({of}).</FlowReadout>
  </FlowLab>;
}

/** Saved chances of our small networks on 24 saved drawings. */
export function ShelfLab() {
  const [n, setN] = useState(1), [net, setNet] = useState('a'), [limit, setLimit] = useState(0);
  const row = results.lab[n - 1], p = row[net], best = p.slice(0, 6).indexOf(Math.max(...p.slice(0, 6))), top = p.indexOf(Math.max(...p)), sure = p[best];
  const held = sure < limit || top === 6, says = held ? '“not shown”' : COLORS[best];
  const truth = row.kind === 'present' ? COLORS[row.answer] : 'not shown', good = row.kind === 'present' ? !held && best === row.answer : held;
  const elsewhere = row.objects.some(o => o[0] !== row.asked && o[6] === best), from = best === row.asked ? (elsewhere ? 'It is the usual color, and another object wears it.' : 'It is the usual color.') : elsewhere ? 'Another object wears it.' : 'No other object wears it.';
  const names = [...COLORS, 'not shown'];
  return <FlowLab id="mllm-shelf-lab" label="Where does this answer come from?">
    <Canvas label={`Drawing ${n}. Question: what color is the ${SHAPES[row.asked]}? Chances: ${names.map((c, i) => `${c} ${fixed(100 * p[i], 0)} percent`).join(', ')}.`} height={134} max={340}>
      {E => { const s = 88, x0 = 156, w = E - x0 - 26; return <g><Shelf x={0} y={16} size={s} grey={row.grey} objects={row.objects} covered={row.kind === 'covered' ? row.asked : null} />
        <T x={0} y={10} a="start" c={ink.words} b>{`the ${SHAPES[row.asked]}?`}</T><T x={0} y={118} a="start" c={ink.muted}>{`usual: ${COLORS[row.asked]}`}</T>
        {names.map((c, i) => <g key={c}><T x={x0 - 4} y={18 + i * 18} a="end" c={i === 6 ? ink.good : ink.neutral}>{c}</T><R x={x0} y={9 + i * 18} w={Math.max(0.6, p[i] * w)} h={11} r={0} c={i === 6 ? ink.good : ink.picture} fill={i === 6 ? ink.good : ink.picture} o={0.35} /><T x={E} y={18 + i * 18} a="end">{fixed(100 * p[i], 0)}</T></g>)}
        {limit > 0 && <L plain c={ink.text} sw={1.6} dash="4 3" p={[[x0 + limit * w, 5], [x0 + limit * w, 115]]} />}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Drawing" value={n} min={1} max={24} step={1} onChange={setN} format={v => String(v)} />
      <FlowSlider name="Limit for a color, %" value={limit} min={0} max={1} step={0.01} onChange={setLimit} format={v => fixed(100 * v, 0)} />
      <FlowChoice label="“Not shown” in training" options={[['a', 'no'], ['b', 'yes']]} value={net} onChange={setNet} />
    </FlowControls>
    <FlowReadout>The network says <strong>{says}</strong>. Right would be <strong>{truth}</strong>: {good ? 'correct' : 'wrong'}.{!good && !held && ` ${from}`}</FlowReadout>
  </FlowLab>;
}

/** Three scores from two shares. */
export function ScoreLab() {
  const [v, setV] = useState(0.3), [c0, setC] = useState(0.4), [k, setK] = useState(4), c = Math.min(c0, 1 - v), g = 1 - v - c;
  const bars = [['as usual', onePass(v, c, k), ink.neutral], ['picture gone', noPicture(v, c, k), ink.bad], [`all ${k} orders`, allOrders(v, c, k), ink.good]];
  return <FlowLab id="mllm-score-lab" label="How much of this score needed the picture?">
    <Canvas label={`From the picture ${fixed(100 * v, 0)} percent, from text or memory ${fixed(100 * c, 0)}, guessed ${fixed(100 * g, 0)}. ${bars.map(([n, x]) => `${n}: ${fixed(100 * x, 1)} percent`).join(', ')}.`} height={126} max={340}>
      {E => { const parts = [['picture', v, ink.picture], ['text', c, ink.words], ['guess', g, ink.line]]; let x = 0; return <g>
        {parts.map(([name, share, col]) => { const w = share * E, left = x; x += w; return share > 0.001 && <g key={name}><R x={left} y={2} w={w} h={20} r={0} c={col} fill={col} o={0.3} />{w > 48 && <T x={left + w / 2} y={16} c={ink.text}>{name}</T>}</g>; })}
        {bars.map(([name, value, col], i) => { const y = 34 + i * 31; return <g key={name}><T x={0} y={y + 9} a="start" c={col}>{name}</T><T x={E} y={y + 9} a="end" c={ink.text}>{`${fixed(100 * value, 1)}%`}</T><R x={0} y={y + 13} w={E} h={9} r={0} c={ink.axis} sw={1} /><R x={0} y={y + 13} w={value * E} h={9} r={0} c={col} fill={col} o={0.5} /></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="From the picture, %" value={v} min={0} max={1} step={0.05} onChange={setV} format={x => fixed(100 * x, 0)} />
      <FlowSlider name="From text or memory, %" value={c} min={0} max={1} step={0.05} onChange={setC} format={x => fixed(100 * x, 0)} />
      <FlowChoice label="Options" options={[[4, '4'], [10, '10']]} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>Guessed: <strong>{fixed(100 * g, 0)}%</strong>. Taking the picture away costs <strong>{fixed(100 * (onePass(v, c, k) - noPicture(v, c, k)), 1)} points</strong>.</FlowReadout>
  </FlowLab>;
}
