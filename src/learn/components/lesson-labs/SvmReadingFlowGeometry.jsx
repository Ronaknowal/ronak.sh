import { useState } from 'react';
import { FlowLab, FlowSlider } from './LessonFlow.jsx';
import { marginGeometry, supportMotion, softPairState, hingeStep, sum } from '../../data/svm-reading-flow-models.js';
import { Scene, Text, Wire, Port, Mark, Bracket, Plane, levelSegment, segmentHitsBox, textBox, Curve, Grid, Fit, number as n, vectorText as v, colors as c, FlowControls, FlowReadout, ExactInput, Select, Reset, ExactTable } from './SvmReadingFlowDrawing.jsx';
import { Stack } from './SvmReadingFlowStack.jsx';

const sub = ['₁', '₂'];
export function ScoreCircuit() {
  const rows = [{ x: 2, w: 1, hue: c.first }, { x: 1, w: 2, hue: c.second }];
  const wide = <Scene label="Two input-weight products join the bias to make score 3 and sign +1" width={740} height={330}>
    {rows.map((row, i) => <g key={i}>
      <Port x={25} y={85 + i * 130} label={`input x${sub[i]}`} value={row.x} hue={row.hue} width={100}/>
      <Port x={155} y={25 + i * 130} label={`weight w${sub[i]}`} value={row.w} hue={c.query} width={100}/>
      <Wire x1={125} y1={105 + i * 130} x2={285} y2={105 + i * 130} hue={row.hue} arrow/>
      <Wire x1={255} y1={45 + i * 130} x2={285} y2={94 + i * 130} hue={c.query} arrow/>
      <Port x={285} y={85 + i * 130} label={`x${sub[i]} × w${sub[i]}`} value={`${row.x} × ${row.w} = 2`} hue={row.hue} width={140}/>
      <Wire x1={425} y1={105 + i * 130} x2={475} y2={170} hue={row.hue} arrow/>
    </g>)}
    <Text x={495} y={55} hue={c.query}>bias b = −1</Text><Wire x1={530} y1={65} x2={530} y2={148} hue={c.query} arrow/>
    <Port x={475} y={150} label="" value="2 + 2 − 1 = 3" width={150}/><Text x={550} y={215} anchor="middle">sum + bias</Text>
    <Wire x1={625} y1={170} x2={670} y2={170} arrow/><Text x={678} y={176} hue={c.positive}>+1</Text><Text x={660} y={215} anchor="middle" hue={c.positive}>sign</Text>
  </Scene>;
  const narrow = <Scene label="The same two input-weight products, recomposed vertically" width={300} height={555}>
    {rows.map((row, i) => { const left = i ? 165 : 10; return <g key={i}>
      <Port x={left} y={55} label={`input x${sub[i]}`} value={row.x} hue={row.hue} width={120}/><Port x={left} y={135} label={`weight w${sub[i]}`} value={row.w} hue={c.query} width={120}/>
      <Wire x1={left + 120} y1={75} x2={left + 128} y2={75} hue={row.hue}/><Wire x1={left + 128} y1={75} x2={left + 128} y2={225} hue={row.hue}/><Wire x1={left + 128} y1={225} x2={left + 121} y2={225} hue={row.hue} arrow/>
      <Wire x1={left + 30} y1={175} x2={left + 30} y2={204} hue={c.query} arrow/><Port x={left} y={205} label="" value={`${row.x} × ${row.w} = 2`} hue={row.hue} width={120}/>
      <Wire x1={left + 60} y1={245} x2={i ? 220 : 85} y2={314} hue={row.hue} arrow/>
    </g>; })}<Port x={55} y={315} label="" value="2 + 2 − 1 = 3" width={195}/><Port x={55} y={415} label="" value="bias b = −1" hue={c.query} width={195}/><Wire x1={152} y1={415} x2={152} y2={357} hue={c.query} arrow/>
    <Wire x1={250} y1={335} x2={275} y2={335}/><Wire x1={275} y1={335} x2={275} y2={500}/><Wire x1={275} y1={500} x2={251} y2={500} arrow/><Port x={55} y={480} label="" value="sign: class +1" hue={c.positive} width={195}/>
  </Scene>;
  return <><Fit wideWidth={740} wide={wide} narrow={narrow}/><p className="svm-flow-key">Each input meets its own weight; the two products and the bias add to the score 3, whose sign is +1.</p></>;
}
export function Geometry({ state, setState, canonical = false }) {
  const g = marginGeometry(state.angle, state.offset, state.scale), factor = canonical && g.separating ? 1 / (state.scale * g.geometricMargin) : 1;
  const w = g.w.map(x => x * factor), b = g.b * factor, norm = Math.hypot(...w), corridor = canonical && g.separating;
  const tangentOf = i => (i ? g.normal[0] : -g.normal[1]);
  const size = 420, pad = 44;
  const halfGapPx = norm ? (size - 2 * pad) / 6 / norm / 2 : 0;
  // One placement pass for every movable label. Each label tries a short list
  // of positions and takes the first whose box, grown by 4 px, meets no
  // observation glyph or name, tick, axis label, the "w" label or a label
  // already placed. Level labels stay between their own lines.
  const layout = map => {
    const box = (x, y, width, height = 22) => ({ x, y, width, height });
    const overlaps = (a, z, m = 4) => Math.min(a.x + a.width, z.x + z.width) + m > Math.max(a.x, z.x) && Math.min(a.y + a.height, z.y + z.height) + m > Math.max(a.y, z.y);
    const occupied = g.rows.flatMap(row => { const [x, y] = map(row.x); return [box(x - 13, y - 13, 26, 26), box(x + 8, y - 28, 22)]; });
    const origin = map([0, 0]);
    occupied.push(box(size - 44, origin[1] - 26, 32), box(origin[0] + 6, pad - 22, 30), box(pad, origin[1] + 4, 26), box(size - pad - 30, origin[1] + 4, 26), box(origin[0] - 36, pad, 30), box(origin[0] - 36, size - pad - 26, 30));
    // The normal cue's "w" label, found exactly as Plane finds it.
    const unit = w.map(v => v / norm), tangent = [-unit[1], unit[0]], cue = w.map((v, i) => -b * v / norm ** 2 + .35 * tangent[i]), rows = g.rows;
    const spots = [[.5, .34], [.5, -.34], [1.36, 0], [.5, .6], [.5, -.6], [1.3, .45], [1.3, -.45], [.5, .95], [.5, -.95]].map(([u, t]) => cue.map((v, i) => v + u * unit[i] + t * tangent[i]));
    const clear = q => Math.abs(q[0]) <= 2.7 && Math.abs(q[1]) <= 2.7 && Math.abs(q[0]) > .3 && Math.abs(q[1]) > .3 && rows.every(r => Math.hypot(r.x[0] - q[0], r.x[1] - q[1]) > .55 && Math.hypot(r.x[0] + .3 - q[0], r.x[1] + .22 - q[1]) > .5);
    const wAt = map(spots.find(clear) || spots[0]); occupied.push(box(wAt[0] - 12, wAt[1] - 14, 24, 24));
    const inside = r => r.x >= 6 && r.x + r.width <= size - 6 && r.y >= 6 && r.y + r.height <= size - 6;
    // Drawn strokes a label must not meet: the level lines and both axes (drawing units).
    const origin0 = map([0, 0]), strokes = [...(corridor ? [-1, 0, 1] : [0]).map(level => levelSegment(w, b, level, 3, map)).filter(Boolean), [pad, origin0[1], size - pad + 6, origin0[1]], [origin0[0], size - pad, origin0[0], pad - 6]];
    const struck = (x, y, text, anchor) => strokes.some(seg => segmentHitsBox(seg, textBox(x, y, text, anchor)));
    const place = (candidates, width, text = 'f=+1') => { for (const q of candidates) { const [x, y] = map(q), r = box(x - width / 2, y - 12, width, 22); if (inside(r) && !occupied.some(o => overlaps(r, o)) && !struck(x, y + 6, text, 'middle')) { occupied.push(r); return [x, y]; } } return null; };
    const at = (level, t, shift) => w.map((v, i) => (level - b) * v / norm ** 2 + tangentOf(i) * t + shift * g.normal[i]);
    if (corridor && halfGapPx >= 16) for (const [level, t] of [[.5, -1.92], [-.5, -1.98]]) { const [x, y] = map(at(level, t, 0)); occupied.push(box(x - 16, y - 12, 32, 22)); }
    const levels = [];
    if (corridor && halfGapPx >= 22) for (const level of [0, -1, 1]) { const shift = (level < 0 ? -.5 : .5) / norm, pos = place([2.05, 1.6, 2.4, 1.2, .8, 2.6].map(t => at(level, t, shift)), 44); if (pos) levels.push({ level, pos }); }
    if (!corridor) { const pos = place([2.3, -2.3, 1.7, -1.7, 1.2, -1.2, .8, -.8].map(t => at(0, t, .45)), 40); if (pos) levels.push({ level: 0, pos }); }
    const sides = [-1, 1].map(side => { for (const distance of [1.25, 1.7, .8, 2.2, 2.6]) for (const t of [2, 1.5, -1.5, -2, 2.5, -2.5, 0, 1, -1]) {
      const q = map(w.map((x, i) => -b * x / norm ** 2 + side * distance * x / norm + tangentOf(i) * t)), x = q[0] + side * 12, label = box(side < 0 ? x - 34 : x, q[1] - 18, 34);
      if (q[0] >= pad && q[0] <= size - pad && q[1] >= pad + 10 && q[1] <= size - pad - 10 && inside(label) && !occupied.some(o => overlaps(label, o)) && !struck(x, q[1], 'f<0', side < 0 ? 'end' : 'start')) { occupied.push(label); return { side, x, y: q[1] }; } } return null; }).filter(Boolean);
    return { levels, sides };
  };
  return <FlowLab label={canonical ? 'Canonical one-sided and full corridor' : 'Rotate or shift the same-scale boundary'}>
    <Plane points={g.rows.map(row => ({ ...row, support: canonical && Math.abs(row.labelDistance - g.geometricMargin) < 1e-9 }))} w={w} b={b} levels={corridor ? [-1, 0, 1] : [0]} size={size} showBoundaryLabels label={canonical ? 'Six labelled observations with the canonical corridor f=−1, 0, +1 and its two width brackets' : 'Six labelled observations, the zero-score line and its normal w'}>
      {map => <g>
        {(() => { const { levels, sides } = layout(map); return <g>
          {sides.map(({ side, x, y }) => <Text key={side} x={x} y={y} anchor={side < 0 ? 'end' : 'start'} hue={side < 0 ? c.negative : c.positive}>{side < 0 ? 'f<0' : 'f>0'}</Text>)}
          {levels.map(({ level, pos }) => <Text key={level} x={pos[0]} y={pos[1] + 6} anchor="middle" hue={corridor ? c.neutral : c.query}>{level ? `f=${level > 0 ? '+' : '−'}1` : 'f=0'}</Text>)}
        </g>; })()}
        {corridor && <g>
        {[{ lo: 0, hi: 1, tangent: -1.6, tag: 'm', at: .5 }, { lo: -1, hi: 1, tangent: -2.3, tag: '2m', at: -.5, side: 1 }].map(row => {
          const point = (level, tangent = row.tangent) => map(w.map((x, i) => (level - b) * x / norm ** 2 + tangentOf(i) * tangent)), a = point(row.lo), z = point(row.hi), tick = [-g.normal[1] * 5, -g.normal[0] * 5];
          const tagAt = point(row.at, row.tangent + (row.side || -1) * .32);
          return <g key={row.tag}><Wire x1={a[0]} y1={a[1]} x2={z[0]} y2={z[1]} hue={c.query}/>{[a, z].map((p, i) => <Wire key={i} x1={p[0] - tick[0]} y1={p[1] - tick[1]} x2={p[0] + tick[0]} y2={p[1] + tick[1]} hue={c.query}/>)}
            {halfGapPx >= 16 && <Text x={tagAt[0]} y={tagAt[1] + 6} anchor="middle" hue={c.query}>{row.tag}</Text>}</g>; })}
        </g>}
      </g>}
    </Plane>
    {!canonical && <FlowControls><FlowSlider name="Angle (degrees)" value={state.angle} onChange={angle => setState({ ...state, angle })} min={-45} max={45} step={5}/><FlowSlider name="Boundary offset" value={state.offset} onChange={offset => setState({ ...state, offset })} min={-.75} max={.75} step={.05}/><FlowSlider name="Positive score scale" value={state.scale} onChange={scale => setState({ ...state, scale })} min={.5} max={3} step={.25}/><Reset onClick={() => setState({ angle: 0, offset: 0, scale: 1 })}/></FlowControls>}
    <FlowReadout>{canonical ? g.separating ? `Rescale the minimum label-signed score to 1: w=${v(w)}, b=${n(b)}. The inner bracket m = 1/‖w‖ = ${n(1 / norm)} is the one-sided margin; the outer bracket 2m = ${n(2 / norm)} is the full corridor.` : 'Some label-signed distances are not positive, so canonical hard-margin rescaling is unavailable for this line.' : `w=${v(w)}, b=${n(b)}; nearest label-signed distance ${n(g.geometricMargin)} at ${g.nearest.id}. ${g.separating ? 'The line separates all six rows.' : 'The line puts at least one row on the wrong side.'}`}</FlowReadout>
    <ExactTable caption={canonical ? 'Each observation under the canonical scale: score, signed distance and perpendicular foot' : 'Each observation: score, signed distance and perpendicular foot'} columns={['Row / label', 'x', 'f(x)', 'distance', 'foot']} rows={g.rows.map(row => [`${row.id} / ${row.y > 0 ? '+1' : '−1'}`, v(row.x), n(row.score * factor), n(row.signedDistance), v(row.projection)])}/>
  </FlowLab>;
}
export function Foot({ scaling = false }) {
  const [scale, setScale] = useState(1);
  return <FlowLab label={scaling ? 'Positive scaling changes scores, not distance' : 'Shortest perpendicular route to the affine boundary'}>
    <Plane points={[]} w={[scale, 2 * scale]} b={-scale} query={[2, 1]} foot={[1.4, -.2]} size={400} label="The point x=(2,1), its perpendicular segment to the line x₁+2x₂−1=0, and the foot (1.4, −.2)"/>
    <p className="svm-flow-key">Foot (1.4, −.2); displacement (.6, 1.2); distance 3/√5 ≈ 1.34164.</p>
    {scaling && <><Scene label="Linked score and weight-length rulers" width={420} height={170}>
      {[{ title: 'score', value: 3 * scale, initial: 3, max: 9 }, { title: 'length ‖w‖', value: Math.sqrt(5) * scale, initial: Math.sqrt(5), max: 3 * Math.sqrt(5) }].map((row, i) => <g key={i}><Text x={20} y={46 + i * 75}>{row.title}</Text><Wire x1={130} y1={40 + i * 75} x2={400} y2={40 + i * 75}/><circle cx={130 + 270 * row.initial / row.max} cy={40 + i * 75} r="5" fill={c.neutral}/><circle cx={130 + 270 * row.value / row.max} cy={40 + i * 75} r="6" fill={c.query}/><Text x={130} y={68 + i * 75}>{n(row.initial)} → {n(row.value)}</Text></g>)}
    </Scene><FlowControls><FlowSlider name="Positive scale" value={scale} onChange={setScale} min={1} max={3} step={.25}/><Reset onClick={() => setScale(1)}/></FlowControls><FlowReadout>The score is {n(3 * scale)} and the weight length {n(Math.sqrt(5) * scale)}; their ratio stays {n(3 / Math.sqrt(5))}. The foot and zero line stay fixed.</FlowReadout></>}
  </FlowLab>;
}
export function SupportMotion() {
  const [z, setZ] = useState(2), s = supportMotion(z), px = x => 40 + (x + 2) * 72;
  const near = Math.abs(px(z) - px(1)) < 66, same = Math.abs(z - 1) < 1e-9;
  return <FlowLab label="Move a positive observation and compare old and refit corridors"><Scene label="One-dimensional input locations with the old and refit corridors" width={440} height={290}>
    {[{ y: 70, title: 'old fit: w=1, b=0', bounds: [-1, 0, 1], old: true }, { y: 205, title: 'refit', bounds: [-1, s.boundary, s.nearestPositive], old: false }].map(row => <g key={row.y}><Text x={20} y={row.y - 40}>{row.title}</Text><Wire x1={24} y1={row.y} x2={420} y2={row.y} arrow/>{row.bounds.map((x, i) => <Wire key={i} x1={px(x)} x2={px(x)} y1={row.old ? row.y - 6 : row.y - 28} y2={row.old ? row.y + 28 : row.y + 9} dash={i === 1 ? undefined : '5 4'} hue={i === 1 ? c.query : c.neutral}/>)}
      {(row.old ? [...s.rows.slice(0, 3), { ...s.rows[3], x: 2 }] : s.rows).map((point, i) => { const moving = !row.old && i === 3; if (moving && same) return <Mark key={i} x={px(point.x)} y={row.y} kind={1} support/>;
        const label = !row.old && i === 2 && same ? 'C, D: 1' : `${point.id}: ${n(point.x)}`;
        return <Mark key={i} x={px(point.x)} y={row.y} kind={point.y} support={!row.old && Math.abs(point.margin - 1) < 1e-8} label={label} labelDx={0} labelDy={row.old ? -14 : moving && near ? 52 : 30} anchor="middle"/>; })}</g>)}
    <Wire x1={px(2)} y1={80} x2={px(z)} y2={193} hue={c.positive} arrow/>
  </Scene><FlowControls><FlowSlider name="Moved point D at z" value={z} onChange={setZ} min={.25} max={3} step={.05}/><Reset onClick={() => setZ(2)}/></FlowControls>
    <FlowReadout>Refit w={n(s.w)}, b={n(s.b)}. The nearest positive r={n(s.nearestPositive)} gives the amber boundary at {n(s.boundary)} and margin {n(s.margin)}. {z > 1 ? 'The outer move leaves the solution unchanged.' : same ? 'Two positive observations now share the tight location.' : 'The moved observation replaces the old nearest positive support.'} The old classifier is {s.oldFeasible ? 'still feasible' : 'infeasible'}.</FlowReadout></FlowLab>;
}
export function Stability() {
  const [amount, setAmount] = useState(.8), radius = 3 / Math.sqrt(5), x = [2, 1], moved = [2 - amount / Math.sqrt(5), 1 - 2 * amount / Math.sqrt(5)];
  return <FlowLab label="Perturb an observation toward its fixed boundary"><Plane points={[]} w={[1, 2]} b={-1} query={x} foot={[1.4, -.2]} footLabel={false} size={400} label="A fixed boundary, the point x=(2,1) and the perturbed point x+δ moved straight toward it">{map => { const a = map(x), b = map(moved); return amount > 0 && <g><Wire x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} hue={c.query} arrow/><Mark x={b[0]} y={b[1]} kind={0}/></g>; }}</Plane>
    <p className="svm-flow-key">The second amber diamond, at the arrowhead, is x + δ; the dashed segment is the shortest route from x to the boundary.</p>
    <FlowControls><FlowSlider name="Toward-boundary perturbation length" value={amount} onChange={setAmount} min={0} max={2} step={.05}/><Reset onClick={() => setAmount(.8)}/></FlowControls>
    <FlowReadout>The normal component is {n(amount)}, compared with the radius {n(radius)}. The fixed score becomes {n(3 - Math.sqrt(5) * amount)}; {amount < radius ? 'the sign is preserved' : Math.abs(amount - radius) < 1e-12 ? 'the observation reaches zero score' : 'the perturbation crosses the boundary'}. No refitting occurs.</FlowReadout></FlowLab>;
}
// The canonical six-point scene with two added observations that pay slack.
// With C=.5, w=(1,0), b=0 is the exact optimum (see the prose for the check).
export function SoftMarginPlane() {
  const points = [{ id: 'A', x: [-2, -1], y: -1 }, { id: 'B', x: [-1, 0], y: -1, support: true }, { id: 'C', x: [-2, 1], y: -1 }, { id: 'D', x: [1, 0], y: 1, support: true }, { id: 'E', x: [2, -1], y: 1 }, { id: 'F', x: [2, 1], y: 1 },
    { id: 'G', x: [.6, 2], y: 1, labelDx: 0, labelDy: -16, anchor: 'middle' }, { id: 'H', x: [.2, 2], y: -1, labelDx: 0, labelDy: -16, anchor: 'middle' }];
  return <><Plane points={points} w={[1, 0]} b={0} levels={[-1, 0, 1]} size={420} showBoundaryLabels label="Soft margin: six observations plus G inside the corridor and H on the wrong side, each with its slack segment to its own margin line">
    {map => { const g = map([.6, 2]), gm = map([1, 2]), h = map([.2, 2]), hm = map([-1, 2]); return <g>
      <Wire x1={g[0] + 7} y1={g[1]} x2={gm[0]} y2={gm[1]} hue={c.second} strokeWidth={3}/><Wire x1={h[0] - 7} y1={h[1]} x2={hm[0]} y2={hm[1]} hue={c.second} strokeWidth={3}/>
      <Text x={gm[0] + 7} y={gm[1] + 6} hue={c.second}>ξ=.4, α=C</Text><Text x={hm[0] - 7} y={hm[1] + 6} anchor="end" hue={c.second}>ξ=1.2, α=C</Text>
      {[-1, 0, 1].map(level => { const p = map([level, -2.3]); return <Text key={level} x={p[0] + 6} y={p[1]}>{level ? `f=${level > 0 ? '+' : '−'}1` : 'f=0'}</Text>; })}
    </g>; }}
  </Plane><p className="svm-flow-key">Rose squares are class −1 and blue circles class +1. Rings mark the free support vectors B and D on their margin lines (α=.4). Violet segments are slacks, measured perpendicular to each point's own margin line: G is correct but inside the corridor, H is on the wrong side; both carry the largest permitted price α=C=.5.</p></>;
}
export function Shortfalls() {
  const margins = [1.7, 1, .6, 0, -.2], px = x => 95 + (x + .4) * 135;
  return <Scene label="Five label-signed scores and shortfall brackets ending at the requested margin 1" width={440} height={354}>{margins.map((m, i) => { const y = 48 + i * 63; return <g key={i}><Text x={20} y={y + 6}>m={n(m)}</Text><Wire x1={px(-.4)} x2={px(2)} y1={y} y2={y}/><Wire x1={px(1)} x2={px(1)} y1={y - 15} y2={y + 6} dash="4 3"/><circle cx={px(m)} cy={y} r="5" fill={c.query}/><Bracket x1={px(Math.min(m, 1))} x2={px(1)} y={y + 8} labelY={24} label={`shortfall ${n(Math.max(0, 1 - m))}`}/></g>; })}<Text x={px(1)} y={20} anchor="middle">requested margin 1</Text></Scene>;
}
export function Losses() {
  const [margin, setMargin] = useState(.6), h = Math.max(0, 1 - margin), logistic = Math.log1p(Math.exp(-margin));
  return <FlowLab label="Compare three losses on the same signed-margin axis"><Curve xmin={-1} xmax={2} ymax={4} ticks={[-1, 0, 1, 2]} xLabel="label-signed score m = y f(x)" yLabel="loss" mark={margin} markLabel={`m=${n(margin)}`} curves={[{ name: 'squared hinge', hue: c.second, fn: m => Math.max(0, 1 - m) ** 2 }, { name: 'hinge', hue: c.query, fn: m => Math.max(0, 1 - m) }, { name: 'logistic', hue: c.first, fn: m => Math.log1p(Math.exp(-m)) }]} dots={[{ x: margin, y: h * h, hue: c.second }, { x: margin, y: h, hue: c.query }, { x: margin, y: logistic, hue: c.first }]}/>
    <FlowControls><FlowSlider name="Label-signed score m" value={margin} onChange={setMargin} min={-1} max={2} step={.05}/><Reset onClick={() => setMargin(.6)}/></FlowControls><FlowReadout>At m={n(margin)}: hinge {n(h)}, squared hinge {n(h * h)}, logistic {n(logistic)}. {Math.abs(margin - 1) < 1e-9 ? 'The hinge has a corner here: its subgradients fill [−1, 0], and this lesson chooses 0.' : `Slopes: hinge ${margin < 1 ? '−1' : '0'}, squared hinge ${n(-2 * h)}, logistic ${n(-1 / (1 + Math.exp(margin)))}.`}</FlowReadout></FlowLab>;
}
export function ObjectiveAssembly() {
  const wide = <Scene label="Squared weight branch and row-shortfall branch join the primal cost" width={710} height={300}>
    <Port x={20} y={50} label="w" value=".5" hue={c.query} width={100}/><Wire x1={120} y1={70} x2={170} y2={70} arrow/><Port x={170} y={50} label="square × ½" value=".125" width={120}/><Wire x1={290} y1={70} x2={540} y2={194} arrow/>
    <Grid x={145} y={170} height={48} matrix={[[.25, .75], [.75, .25]]} rows={['negative row', 'positive row']} columns={['y f', 'hinge']} rowHues={[c.negative, c.positive]}/>
    <Wire x1={345} y1={194} x2={390} y2={215} arrow/><Wire x1={345} y1={242} x2={390} y2={215} arrow/><Port x={390} y={195} label="sum × C=.25" value="1 × .25 = .25" width={125}/><Wire x1={515} y1={215} x2={545} y2={215} arrow/><Port x={545} y={195} label="total primal P" value=".125+.25=.375" width={155}/>
  </Scene>;
  const narrow = <Stack label="Weight branch and two hinge rows join the primal cost, stacked" rows={[
    [{ label: 'w', value: '.5', hue: c.query }, { label: '−1 row: y f', value: '.25', hue: c.negative }, { label: '+1 row: y f', value: '.75', hue: c.positive }],
    { cells: [{ label: 'square × ½', value: '.125' }, { label: 'hinge', value: '.75', hue: c.negative }, { label: 'hinge', value: '.25', hue: c.positive }], links: [[0, 0], [1, 1], [2, 2]] },
    { cells: [{ label: 'weight cost', value: '.125' }, { label: 'sum × C=.25', value: '.25' }], links: [[0, 0], [1, 1], [2, 1]] },
    [{ label: 'total primal P', value: '.125 + .25 = .375' }]]}/>;
  return <><Fit wideWidth={710} wide={wide} narrow={narrow}/><p className="svm-flow-key">The bias b=.25 sets the two label-signed scores; it has no squared penalty of its own.</p></>;
}
export function SoftPair() {
  const [cValue, setC] = useState(.25), [conflict, setConflict] = useState(false), [fraction, setFraction] = useState(.5), [revision, setRevision] = useState(0), s = softPairState(cValue, conflict, fraction);
  const reset = () => { setC(.25); setConflict(false); setFraction(.5); setRevision(r => r + 1); };
  const px = x => 220 + x * 160;
  return <FlowLab label="Optimal bias interval with separated or conflicting observations"><Scene label="Two input locations and the admissible unpenalized bias interval" width={440} height={210}>
    <Wire x1={30} y1={60} x2={420} y2={60} arrow/><Text x={418} y={88} anchor="end">x</Text>{s.rows.map((row, i) => <Mark key={i} x={px(row.x)} y={60 + (conflict ? (i ? 12 : -12) : 0)} kind={i ? 1 : -1} label={`f=${n(row.score)}`} labelDx={0} labelDy={conflict ? (i ? 28 : -16) : -16} anchor="middle"/>)}
    <Text x={20} y={150}>bias b</Text><Wire x1={90} y1={145} x2={410} y2={145}/><Bracket x1={250 - 140 * s.biasLimit} x2={250 + 140 * s.biasLimit} y={145} labelY={30} label={`[${n(-s.biasLimit)}, ${n(s.biasLimit)}]`}/><circle cx={250 + 140 * s.b} cy="145" r="6" fill={c.query}/>
  </Scene><FlowControls><ExactInput name="C (.05–4)" value={cValue} onChange={setC} min={.05} max={4} revision={revision}/><Select name="Observation locations" value={conflict ? 'conflict' : 'separated'} onChange={value => setConflict(value === 'conflict')} options={[['separated', '−1 and +1'], ['conflict', 'Both at zero']]}/><FlowSlider name="Position in admissible bias interval" value={fraction} onChange={setFraction} min={-1} max={1} step={.25}/><Reset onClick={reset}/></FlowControls>
    <FlowReadout>w={n(s.w)}, b={n(s.b)}, hinges {v(s.rows.map(r => r.hinge))}. Weight cost {n(s.normCost)} + paid loss {n(s.lossCost)} = P {n(s.primal)}. {s.w === 0 ? 'The normal is zero: there is no geometric margin to divide by.' : `This bias gives geometric margin ${n(s.geometricMargin)}.`}</FlowReadout></FlowLab>;
}
// Row seeds multiply coordinates; each derivative cell sits under the column
// that feeds it, so its wire runs straight down without crossing a label.
export function PullbackFlow({ label, rowNames, rowHues = [], matrix, gw, gb, after, afterB, fifth = 'residual' }) {
  const cols = ['x₁', 'seed·x₁', 'x₂', 'seed·x₂', fifth, 'seed'], hues = [c.first, c.first, c.second, c.second, c.neutral, c.neutral];
  const k = matrix.length, gridBottom = 50 + 44 * k, portY = gridBottom + 68, newY = portY + 128;
  const wide = <Scene label={label} width={760} height={newY + 52}>
    <Grid x={110} y={50} cell={100} matrix={matrix} rows={rowNames} columns={cols} columnHues={hues} rowHues={rowHues}/>
    {[[260, c.first], [460, c.second], [660, c.neutral]].map(([x, hue], i) => <Wire key={i} x1={x} y1={gridBottom} x2={x} y2={portY - 2} hue={hue} arrow/>)}
    <Port x={115} y={portY} value={n(gw[0])} hue={c.first} width={190}/><Text x={210} y={portY + 66} anchor="middle" hue={c.first}>∂J/∂w₁</Text>
    <Port x={315} y={portY} value={n(gw[1])} hue={c.second} width={190}/><Text x={410} y={portY + 66} anchor="middle" hue={c.second}>∂J/∂w₂</Text>
    <Port x={515} y={portY} value={n(gb)} width={190}/><Text x={610} y={portY + 66} anchor="middle">∂J/∂b</Text>
    <Wire x1={130} y1={portY + 40} x2={130} y2={newY - 2} hue={c.first} arrow/><Wire x1={490} y1={portY + 40} x2={490} y2={newY - 2} hue={c.second} arrow/><Wire x1={530} y1={portY + 40} x2={530} y2={newY - 2} arrow/>
    <Port x={115} y={newY} label="new w" value={v(after)} hue={c.query} width={390}/><Port x={515} y={newY} label="new b" value={n(afterB)} hue={c.query} width={190}/>
  </Scene>;
  const narrowTop = 40 + 38 * 6, nPort = narrowTop + 62, nNew = nPort + 110;
  const narrow = <Scene label={`${label}, stacked`} width={420} height={nNew + 52}>
    <Grid x={110} y={40} cell={(410 - 110) / k} height={38} matrix={cols.map((_, j) => matrix.map(row => row[j]))} rows={cols} columns={rowNames.map((_, i) => `row ${i}`)} columnHues={rowHues} rowHues={hues}/>
    <Port x={10} y={nPort} label="∂J/∂w₁" value={n(gw[0])} hue={c.first} width={128}/><Port x={146} y={nPort} label="∂J/∂w₂" value={n(gw[1])} hue={c.second} width={128}/><Port x={282} y={nPort} label="∂J/∂b" value={n(gb)} width={128}/>
    <Wire x1={30} y1={nPort + 40} x2={30} y2={nNew - 2} hue={c.first} arrow/><Wire x1={250} y1={nPort + 40} x2={250} y2={nNew - 2} hue={c.second} arrow/><Wire x1={300} y1={nPort + 40} x2={300} y2={nNew - 2} arrow/>
    <Port x={10} y={nNew} label="new w" value={v(after)} hue={c.query} width={262}/><Port x={282} y={nNew} label="new b" value={n(afterB)} hue={c.query} width={128}/>
  </Scene>;
  return <Fit wideWidth={760} wide={wide} narrow={narrow}/>;
}
export function HingeUpdate() {
  const [lambda, setLambda] = useState(.5), [eta, setEta] = useState(.1), h = hingeStep(lambda, eta);
  const matrix = h.x.map((row, i) => [row[0], h.seeds[i] * row[0], row[1], h.seeds[i] * row[1], h.margins[i], h.seeds[i]]);
  return <FlowLab label="Pull three hinge contributions back before one simultaneous update"><PullbackFlow label="Each row seed multiplies its coordinates; column sums plus the penalty give the derivatives; both parameters update together" rowNames={['row 0, y=−1', 'row 1, y=+1', 'row 2, y=+1']} rowHues={[c.negative, c.positive, c.positive]} matrix={matrix} gw={h.gw} gb={h.gb} after={h.after} afterB={h.afterB} fifth="margin"/>
    <FlowControls><FlowSlider name="Weight penalty λ" value={lambda} onChange={setLambda} min={0} max={2} step={.05}/><FlowSlider name="Step η" value={eta} onChange={setEta} min={.001} max={1} step={.001}/><Reset onClick={() => { setLambda(.5); setEta(.1); }}/></FlowControls>
    <FlowReadout>J changes from {n(h.beforeObjective)} to {n(h.afterObjective)} after this one step; a larger step need not reduce it.</FlowReadout>
    <p className="svm-flow-key">A row with margin below 1 has seed −y/3; others have seed 0. Each weight derivative sums its seed·coordinate column and adds λ times the old weight; the bias derivative sums the seeds. Both new values are computed from the same saved old state w=[.2, −.1], b=.1.</p></FlowLab>;
}
export function CertificateBracket() {
  const states = [0, .1, .25].map(a => ({ a, w: 2 * a, d: 2 * a - 2 * a * a, p: 2 * a * a + .25 * 2 * (1 - 2 * a) })), px = value => 40 + value * 700;
  return <Scene label="Feasible dual lower bounds and primal upper bounds bracket the optimum .375" width={440} height={306}>{states.map((s, i) => { const y = 34 + i * 88; return <g key={i}>
    <Text x={20} y={y}>α=({n(s.a)}, {n(s.a)}), w={n(s.w)}: D={n(s.d)}, P={n(s.p)}</Text>
    <Wire x1={40} y1={y + 36} x2={410} y2={y + 36}/><Wire x1={px(.375)} x2={px(.375)} y1={y + 26} y2={y + 46} hue={c.query} strokeWidth={2.5}/>
    {s.p - s.d > 1e-12 ? <Bracket x1={px(s.d)} x2={px(s.p)} y={y + 36} labelY={26} label={`gap ${n(s.p - s.d)}`} hue={c.second}/> : <Text x={px(.375)} y={y + 66} anchor="middle" hue={c.second}>gap 0</Text>}
  </g>; })}<Text x={px(.375)} y={298} anchor="middle" hue={c.query}>optimum .375</Text></Scene>;
}
function LinePanel({ title, label, lines, xLabel, mark, markText }) {
  const l = 40, r = 290, top = 50, bottom = 170, px = x => l + (x + 1) / 2 * (r - l), py = y => (top + bottom) / 2 - y * 50;
  return <Scene label={label} width={310} height={210}>
    <Text x={10} y={22}>{title}</Text>
    <Wire x1={l} y1={py(0)} x2={r + 6} y2={py(0)} arrow hue={c.faint}/><Text x={r + 2} y={py(0) + 24} anchor="end">{xLabel}</Text>
    {lines.map(line => <g key={line.name}><polyline points={Array.from({ length: 41 }, (_, i) => { const x = -1 + i / 20; return `${px(x)},${py(line.fn(x))}`; }).join(' ')} fill="none" stroke={line.hue} strokeWidth="2.2" strokeDasharray={line.dash}/><Text x={line.at[0]} y={line.at[1]} hue={line.hue} anchor={line.anchor || 'start'}>{line.name}</Text></g>)}
    {mark && <g><circle cx={px(mark[0])} cy={py(mark[1])} r="5" fill={c.query}/><Text x={px(mark[0])} y={py(mark[1]) + 26} anchor="middle" hue={c.query}>{markText}</Text></g>}
  </Scene>;
}
export function Elimination() {
  return <><div className="svm-flow-paired svm-flow-figure">
    <LinePanel title="weight: ½w² − .2w" label="The weight terms form a parabola with minimum −.02 at w=.2" xLabel="w" lines={[{ name: '', hue: c.first, fn: x => { const w = .2 + x * .5; return (.5 * w * w - .2 * w + .02) / .125 * 1.6 - .8; }, at: [0, 0] }]} mark={[0, -.8]} markText="minimum −.02 at w=.2"/>
    <LinePanel title="bias: −b Σαᵢyᵢ" label="The bias term is flat when the signed prices cancel and unbounded below otherwise" xLabel="b" lines={[{ name: 'Σαᵢyᵢ = 0: flat', hue: c.query, fn: () => .55, at: [44, 64] }, { name: 'Σαᵢyᵢ ≠ 0: → −∞', hue: c.negative, dash: '6 5', fn: x => -.9 * x - .1, at: [44, 196] }]}/>
    <LinePanel title="slack: (C − α − β) ξ" label="The slack term is flat when its coefficient is zero and unbounded below otherwise" xLabel="ξ" lines={[{ name: '.25 − .1 − .15 = 0', hue: c.query, fn: () => .55, at: [44, 64] }, { name: 'coefficient .15 ≠ 0', hue: c.negative, dash: '6 5', fn: x => .9 * x - .1, at: [44, 196] }]}/>
  </div><p className="svm-flow-key">The Lagrangian is minimized over unrestricted w, b and ξ. Only the weight terms have a finite minimum by themselves. A nonzero coefficient on b or on a slack lets that variable run to one infinity and the bound to −∞ (for example .15 × (−100) = −15, and lower without limit), so a useful lower bound needs Σαᵢyᵢ = 0 and C − αᵢ − βᵢ = 0, which with αᵢ, βᵢ ≥ 0 gives 0 ≤ αᵢ ≤ C.</p></>;
}
export function Kkt() {
  const rows = [{ m: 1.2, a: 0 }, { m: 1, a: 0 }, { m: 1, a: .1 }, { m: 1, a: .25 }, { m: .6, a: .25 }];
  const mx = m => 70 + m * 114, ax = a => 270 + a / .25 * 140;
  return <><Scene label="Margin and coefficient rulers for five KKT cases" width={430} height={360}>
    <Text x={70} y={24}>label-signed score m</Text><Text x={270} y={24}>α, C=.25</Text>
    {rows.map(({ m, a }, i) => { const y = 66 + i * 58; return <g key={i}><Text x={20} y={y + 6}>r{i + 1}</Text>
      <Wire x1={mx(0)} y1={y} x2={mx(1.4)} y2={y}/><Wire x1={mx(1)} x2={mx(1)} y1={y - 12} y2={y + 12} dash="4 3"/><circle cx={mx(m)} cy={y} r="6" fill={c.first}/>
      <Wire x1={ax(0)} y1={y} x2={ax(.25)} y2={y}/><Wire x1={ax(0)} x2={ax(0)} y1={y - 8} y2={y + 8}/><Wire x1={ax(.25)} x2={ax(.25)} y1={y - 8} y2={y + 8}/><circle cx={ax(a)} cy={y} r="6" fill={c.query}/></g>; })}
    <Text x={mx(1)} y={354} anchor="middle">m=1</Text><Text x={ax(0)} y={354} anchor="middle">0</Text><Text x={ax(.25)} y={354} anchor="middle">C</Text>
  </Scene>
  <ExactTable caption="Both complementary-slackness products are zero in every row" columns={['Row', 'm', 'α', 'ξ = max(0, 1 − m)', 'α × (m − 1 + ξ)', '(C − α) × ξ']} rows={rows.map(({ m, a }, i) => { const xi = Math.max(0, 1 - m); return [`r${i + 1}`, n(m), n(a), n(xi), `${n(a)} × ${n(m - 1 + xi)} = 0`, `${n(.25 - a)} × ${n(xi)} = 0`]; })}/></>;
}
export function DuplicateExpansion() {
  const [t, setT] = useState(.2), a = [.5, t, .5 - t];
  return <FlowLab label="Move coefficient mass between identical positive rows"><Scene label="Three signed coefficient contributions join head to tail to the same weight 1" width={440} height={170}>
    <Wire x1={40} y1={90} x2={420} y2={90}/>{a.map((value, i) => { const left = 40 + sum(a.slice(0, i)) * 380, right = left + value * 380; return <g key={i}>{value > 0 && <Wire x1={left} y1={90} x2={right} y2={90} hue={i === 0 ? c.negative : c.positive} strokeWidth={4} arrow/>}<Text x={Math.min(360, Math.max(80, (left + right) / 2))} y={i === 2 ? 130 : 62} anchor="middle" hue={i === 0 ? c.negative : c.positive}>row {i}: {n(value)}</Text></g>; })}
    <Text x={40} y={162}>0</Text><Text x={420} y={162} anchor="end">w = 1</Text>
  </Scene><FlowControls><FlowSlider name="Positive duplicate share t" value={t} onChange={setT} min={0} max={.5} step={.01}/><Reset onClick={() => setT(.2)}/></FlowControls><FlowReadout>Rows x=[−1, 1, 1], labels [−1, +1, +1], α={v(a)}. Only the split between the two identical positive rows changes; their combined contribution stays .5, the weight stays 1, label balance −.5 + t + (.5 − t) = 0 holds and the dual stays .5.</FlowReadout></FlowLab>;
}
