import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Box, Canvas, Key, Owned, R, ink, kindStyle, num } from './DetShared.jsx';
import { Matching, Tray, kindKey, mapTo } from './DetFigures.jsx';
import { COST, agree, assign, bestTotal, cheapestFirst, coarse, fine, judge, move, suppress } from '../../../data/object-detection-model.js';
import { scoreLimit, trays } from '../../../data/object-detection-data.js';

/* Labs of the object detection lesson. All of them compute in the page (object-detection-model.js). */

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* ------------------------------------------------------------ section 2 */

export function OverlapLab() {
  const [what, setWhat] = useState('cup'), [dx, setDx] = useState(8), [dy, setDy] = useState(0);
  const k = what === 'cup' ? 0 : 2, truth = trays.hand.boxes[k ? 1 : 0], guess = move(truth, dx, dy), a = agree(truth, guess);
  return <FlowLab id="det-overlap-lab" label="What does IoU notice, and what does it miss?">
    <Key items={[{ ...kindStyle[k], name: `true box of the ${what}`, line: true }, { name: 'guess', line: true, c: ink.computed, dash: '6 4' }]} />
    <Canvas label={`The tray with a guessed box for the ${what}, ${dx} pixels across and ${dy} pixels down from the true one. IoU ${num(a.iou)}, GIoU ${num(a.giou)}.`} max={260} height={E => Math.min(E, 230) + 2}>
      {E => { const w = Math.min(E, 230), at = mapTo((E - w) / 2, 1, w); return <g><Tray name="hand" x={(E - w) / 2} y={1} w={w} /><Box b={truth} at={at} c={kindStyle[k].c} dash={kindStyle[k].dash} sw={2.2} /><Box b={guess} at={at} c={ink.computed} dash="6 4" sw={2.2} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Object" options={[['cup', 'cup'], ['spoon', 'spoon']]} value={what} onChange={setWhat} />
      <FlowSlider name="Guess moved across, px" value={dx} min={-32} max={32} step={1} onChange={setDx} format={v => num(v)} />
      <FlowSlider name="Guess moved down, px" value={dy} min={-16} max={16} step={1} onChange={setDy} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>Shared {num(a.shared)}, together {num(a.joined)} square pixels: <strong>IoU {num(a.iou)}</strong>. The smallest box around both has {num(a.around)}, of which {num(a.around - a.joined)} belong to neither: <strong>GIoU {num(a.giou)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

const PLATE = [38, 38, 90, 90];
const RULES = [['centre', 'centre cell'], ['near', 'near the centre'], ['two', 'two grids']];

export function AssignLab() {
  const [x, setX] = useState(60), [y, setY] = useState(64), [rule, setRule] = useState('near');
  const boxes = [[x - 12, y - 12, x + 12, y + 12], PLATE], kinds = [0, 1], options = { rule: rule === 'centre' ? 'centre' : 'near', twoGrids: rule === 'two' };
  const small = assign(boxes, options), large = rule === 'two' ? assign(boxes, { ...options, places: coarse }) : null;
  const got = [0, 1].map(j => [...small, ...(large ?? [])].filter(v => v === j).length);
  return <FlowLab id="det-assign-lab" label="Which places learn the cup, and what is left for the plate?">
    <Key items={[...kindKey([0, 1]), { name: 'place of the cup', own: 0 }, { name: 'place of the plate', own: 1 }]} />
    <Canvas label={`A cup with its centre at ${x}, ${y} and a plate with its centre at 64, 64, rule: ${RULES.find(r => r[0] === rule)[1]}. The cup gets ${got[0]} places, the plate ${got[1]}.`} max={250} height={E => Math.min(E, 230) + 2}>
      {E => { const w = Math.min(E, 230), x0 = (E - w) / 2, at = mapTo(x0, 1, w), k = w / 128;
        const cells = (places, owner, inset) => places.map((p, i) => { const [a, b] = at(p.x - p.stride / 2 + inset, p.y - p.stride / 2 + inset), j = owner[i], s = (p.stride - 2 * inset) * k; return j >= 0 ? <Owned key={`${p.stride}:${i}`} x={a} y={b} s={s} kind={j} outline={inset > 0} o={0.6} edge={ink.axis} /> : !inset && <R key={`${p.stride}:${i}`} x={a} y={b} w={s} h={s} r={0} sw={0.5} c={ink.axis} />; });
        return <g><R x={x0} y={1} w={w} h={w} c={ink.axis} r={0} />{cells(fine, small, 0)}{large && cells(coarse, large, 1)}
          <Box b={PLATE} at={at} c={kindStyle[1].c} dash={kindStyle[1].dash} sw={2.2} /><Box b={boxes[0]} at={at} c={kindStyle[0].c} sw={2.2} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Rule" options={RULES} value={rule} onChange={setRule} />
      <FlowSlider name="Cup’s centre across, px" value={x} min={16} max={112} step={1} onChange={setX} format={v => num(v)} />
      <FlowSlider name="Cup’s centre down, px" value={y} min={16} max={112} step={1} onChange={setY} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>The cup gets <strong>{plural(got[0], 'place')}</strong> and the plate <strong>{plural(got[1], 'place')}</strong>. {got[1] === 0 ? 'No place learns the plate: training never asks for it here.' : got[0] === 0 ? 'No place learns the cup.' : rule === 'two' ? 'The plate’s places are the large squares of the coarse grid, so the two objects cannot take places from each other.' : 'A place that both want goes to the smaller box, the cup.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const SCENES = [['main', 'six objects'], ['close', 'close spoons'], ['plain', 'nothing close']];

export function SuppressLab() {
  const [name, setName] = useState('close'), [limit, setLimit] = useState(0.5);
  const { boxes, kinds } = trays[name], rows = useMemo(() => (trays[name]['one-to-many'] ?? []).filter(r => r[0] >= scoreLimit), [name]);
  const kept = suppress(rows, limit >= 1 ? null : limit), { names, found } = judge(rows, kept, boxes, kinds);
  const count = what => names.filter(n => n === what).length, missed = boxes.map((_, j) => j).filter(j => !found.has(j));
  return <FlowLab id="det-suppress-lab" label="Which IoU limit reports every object once?">
    <Key items={[...kindKey([0, 1, 2]), { name: 'object without a box', line: true, c: ink.bad, dash: '10 3 2 3' }]} />
    <Canvas label={`The boxes that a trained network reports for this tray, after suppression with IoU limit ${limit >= 1 ? 'off' : num(limit, 2)}: ${kept.length} of ${rows.length} boxes are left, ${found.size} of ${boxes.length} objects have one, ${count('duplicate')} boxes are duplicates and ${count('wrong')} lie on no object of their class.`} max={250} height={E => Math.min(E, 230) + 2}>
      {E => { const w = Math.min(E, 230), at = mapTo((E - w) / 2, 1, w);
        return <g><Tray name={name} x={(E - w) / 2} y={1} w={w} />
          {[...kept].reverse().map(i => <Box key={i} b={rows[i].slice(2)} at={at} c={kindStyle[rows[i][1]].c} dash={kindStyle[rows[i][1]].dash} sw={1.6} />)}
          {missed.map(j => <Box key={`m${j}`} b={boxes[j]} at={at} c={ink.bad} dash="10 3 2 3" sw={3} />)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Tray" options={SCENES} value={name} onChange={setName} />
      <FlowSlider name="IoU limit" value={limit} min={0.1} max={1} step={0.05} onChange={setLimit} format={v => (v >= 1 ? 'off' : num(v, 2))} />
    </FlowControls>
    <FlowReadout><strong>{plural(kept.length, 'box', 'boxes')}</strong> of {rows.length} left. {found.size} of {boxes.length} objects found, {plural(count('duplicate'), 'duplicate')}, {plural(count('wrong'), 'other wrong box', 'other wrong boxes')}.{missed.length > 0 && ` Without a box: ${missed.map(j => kindStyle[kinds[j]].name).join(', ')}.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

export function MatchingLab() {
  const [first, setFirst] = useState(0.3), [second, setSecond] = useState(0.5);
  const cost = COST.map(r => [...r]); cost[1][1] = first; cost[2][1] = second;
  const quick = cheapestFirst(cost), best = bestTotal(cost), same = quick.total - best.total < 1e-9;
  return <FlowLab id="det-matching-lab" label="When does taking the cheapest pair first go wrong?">
    <Canvas label={`Cheapest pair first gives a total of ${num(quick.total, 1)}, the best assignment ${num(best.total, 1)}.`} max={280} height={300}>
      {E => <Matching cost={cost} E={E} ways={[['cheapest pair first', quick.way, quick.total], ['lowest total', best.way, best.total]]} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Cost of spoon B in slot 2" value={first} min={0.1} max={1.8} step={0.1} onChange={setFirst} format={v => num(v, 1)} />
      <FlowSlider name="Cost of spoon C in slot 2" value={second} min={0.1} max={1.8} step={0.1} onChange={setSecond} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>{same ? <>Both ways reach the same total, <strong>{num(best.total, 1)}</strong>.</> : <>Cheapest first costs <strong>{num(quick.total, 1)}</strong>, the best assignment <strong>{num(best.total, 1)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}
