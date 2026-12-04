import { useId } from 'react';
import { formatDropout as fmt } from '../../data/dropout-models.js';
import './dropout-drawings.css';

// Drawings for the dropout lesson. Colours follow docs/teaching/deep-learning-beginner/visual-vocabulary.md:
// cyan supplied inputs, amber learned weights, violet computed values, white-outline operations,
// dimmed dashed outline with × for anything a mask removed. Plot series are labelled directly.
// Every label carries a dark halo (class dd-t).

const num = (value, digits = 5) => fmt(value, digits).replace(/-/g, '−');
const vec = (values, digits = 5) => '[' + values.map(value => num(value, digits)).join(', ') + ']';
const charWidth = 8.8; // generous estimate for 15px system-ui digits and brackets

function Arrow({ id, fixed }) {
  // fixed: head size in drawing units, independent of the line's stroke width (for short arrows between boxes)
  return <defs><marker id={id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits={fixed ? 'userSpaceOnUse' : undefined}><path d="M0 0 L7 4 L0 8 Z" fill="#b9b5af" /></marker></defs>;
}

// ---------- §2: the four outcomes in the (h̃₁, h̃₂) plane ----------
const boxesOverlap = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export function ExpectationPlane({ outcomes, mean, multiplier, scaling }) {
  const id = useId();
  const W = 360, H = 410, left = 52, right = 350, top = 30, bottom = 364;
  const dom = { x0: -0.75, x1: 2.75, y0: -1.3, y1: 4.9 };
  const X = v => left + (v - dom.x0) / (dom.x1 - dom.x0) * (right - left);
  const Y = v => bottom - (v - dom.y0) / (dom.y1 - dom.y0) * (bottom - top);
  const R = 24;
  const dots = outcomes.map(row => ({ ...row, cx: X(row.values[0]), cy: Y(row.values[1]), r: row.probability > 0 ? Math.max(3, R * Math.sqrt(row.probability)) : 4 }));
  const h = [X(1), Y(2)], m = [X(mean[0]), Y(mean[1])];
  const together = Math.hypot(h[0] - m[0], h[1] - m[1]) < 1;
  // Obstacles: dots, axes, the h ring and the mean cross.
  const obstacles = [
    ...dots.map(d => ({ x0: d.cx - d.r, x1: d.cx + d.r, y0: d.cy - d.r, y1: d.cy + d.r })),
    { x0: X(0) - 1.5, x1: X(0) + 1.5, y0: top, y1: bottom }, { x0: left, x1: right, y0: Y(0) - 1.5, y1: Y(0) + 1.5 },
    { x0: h[0] - 11, x1: h[0] + 11, y0: h[1] - 11, y1: h[1] + 11 }, { x0: m[0] - 9, x1: m[0] + 9, y0: m[1] - 9, y1: m[1] + 9 },
  ];
  const placed = [], leaders = [];
  const segmentHits = ([x1, y1, x2, y2], b) => {
    for (let t = 0; t <= 1; t += 0.02) { const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; if (x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 3) return true; }
    return false;
  };
  const place = (cx, cy, r, lines, extra = 0) => {
    const w = Math.max(...lines.map(line => line.length)) * charWidth, hgt = lines.length * 17;
    const dirs = [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [0, 1],
      ...Array.from({ length: 16 }, (_, i) => [Math.cos(Math.PI * (i + .5) / 8), Math.sin(Math.PI * (i + .5) / 8)])];
    for (let step = 0; step < 18; step += 1) {
      for (const [dx, dy] of dirs) {
        const gap = r + 8 + extra + step * 9;
        const bx = cx + dx * gap + Math.sign(dx) * w / 2 * Math.min(1, Math.abs(dx) * 1.5), by = cy + dy * gap + Math.sign(dy) * hgt / 2 * Math.min(1, Math.abs(dy) * 1.5);
        const box = { x0: bx - w / 2, x1: bx + w / 2, y0: by - hgt / 2, y1: by + hgt / 2 };
        if (box.x0 < left + 2 || box.x1 > right - 2 || box.y0 < top + 2 || box.y1 > bottom - 2) continue;
        const padded = { x0: box.x0 - 3, x1: box.x1 + 3, y0: box.y0 - 3, y1: box.y1 + 3 };
        if (obstacles.some(o => boxesOverlap(o, padded)) || placed.some(p => boxesOverlap(p, padded))) continue;
        const vx = bx - cx, vy = by - cy, vl = Math.hypot(vx, vy) || 1;
        const k = Math.max(Math.abs(vx) / (w / 2 + 6), Math.abs(vy) / (hgt / 2 + 6)) || 1;
        const leader = step > 1 ? [cx + vx / vl * (r + 2), cy + vy / vl * (r + 2), bx - vx / k, by - vy / k] : null;
        // A leader must not cross another label, and a new label must not sit on an earlier leader.
        if (leader && placed.some(p => segmentHits(leader, p))) continue;
        if (leaders.some(l => segmentHits(l, box))) continue;
        placed.push(box);
        if (leader) leaders.push(leader);
        return { x: bx, y: by - hgt / 2 + 13, leader };
      }
    }
    return null;
  };
  const markLabels = together
    ? [{ text: 'mean = h', at: place(h[0], h[1], 10, ['mean = h'], 4) }]
    : [{ text: 'h', at: place(h[0], h[1], 10, ['h'], 2) }, { text: 'mean', at: place(m[0], m[1], 8, ['mean'], 2) }];
  const dotLabels = dots.map(d => ({ d, at: place(d.cx, d.cy, d.r, ['[' + d.mask.join(', ') + ']', num(d.probability, 4)]) }));
  const label = scaling === 'inverted' ? 'divided by q' : 'multiplied by q';
  return <svg className="dd-svg dd-svg--single" viewBox={`0 0 ${W} ${H}`} role="img"
    aria-label={`Plane of the masked values h̃₁ (across) and h̃₂ (up). Survivors ${label}, factor ${num(multiplier, 4)}. Outcomes: ${dots.map(d => `mask [${d.mask.join(', ')}] at (${num(d.values[0], 4)}, ${num(d.values[1], 4)}) with probability ${num(d.probability, 4)}`).join('; ')}. Probability-weighted mean (${num(mean[0], 4)}, ${num(mean[1], 4)}); unmasked h = (1, 2).`}>
    <text className="dd-t dd-axis-title" x="4" y="16">h̃₂</text>
    <text className="dd-t dd-axis-title" x={right} y={H - 6} textAnchor="end">h̃₁</text>
    <line className="dd-axis" x1={left} x2={right} y1={Y(0)} y2={Y(0)} />
    <line className="dd-axis" x1={X(0)} x2={X(0)} y1={top} y2={bottom} />
    {[0, 1, 2].map(v => <g key={'x' + v}><line className="dd-tick" x1={X(v)} x2={X(v)} y1={bottom} y2={bottom + 6} /><text className="dd-t dd-tick-label" x={X(v)} y={bottom + 22} textAnchor="middle">{v}</text></g>)}
    {[0, 2, 4].map(v => <g key={'y' + v}><line className="dd-tick" x1={left - 6} x2={left} y1={Y(v)} y2={Y(v)} /><text className="dd-t dd-tick-label" x={left - 10} y={Y(v) + 5} textAnchor="end">{v}</text></g>)}
    <rect className="dd-frame" x={left} y={top} width={right - left} height={bottom - top} />
    {dots.map(d => <circle key={d.mask.join('')} className={'dd-outcome' + (d.probability === 0 ? ' is-impossible' : '') + (scaling === 'bug' ? ' is-bug' : '')} cx={d.cx} cy={d.cy} r={d.r} />)}
    <circle className="dd-h-ring" cx={h[0]} cy={h[1]} r="9" />
    <g className="dd-mean-cross"><path d={`M ${m[0] - 7} ${m[1] - 7} L ${m[0] + 7} ${m[1] + 7} M ${m[0] + 7} ${m[1] - 7} L ${m[0] - 7} ${m[1] + 7}`} /></g>
    {[...dotLabels, ...markLabels].map((item, index) => item.at && <g key={index}>
      {item.at.leader && <line className="dd-leader" x1={item.at.leader[0]} y1={item.at.leader[1]} x2={item.at.leader[2]} y2={item.at.leader[3]} />}
      {item.d
        ? <text className="dd-t dd-outcome-label" x={item.at.x} y={item.at.y} textAnchor="middle"><tspan x={item.at.x}>[{item.d.mask.join(', ')}]</tspan><tspan className="dd-prob" x={item.at.x} dy="17">{num(item.d.probability, 4)}</tspan></text>
        : <text className="dd-t dd-mark-label" x={item.at.x} y={item.at.y} textAnchor="middle">{item.text}</text>}
    </g>)}
  </svg>;
}

// ---------- §2: E[ReLU(Z)] versus ReLU(E[Z]) ----------
export function ReluForkDrawing() {
  const W = 360, H = 356;
  const Z = z => 210 + z * 48, V = v => 150 - v * 45;
  const R = 24, rr = p => R * Math.sqrt(p);
  const inputs = [{ z: -2, p: .25, masks: '[0, 1]' }, { z: 0, p: .5, masks: '[0, 0], [1, 1]' }, { z: 2, p: .25, masks: '[1, 0]' }];
  const lane = 250;
  return <figure className="dx-figure" data-figure="dropout-relu-fork">
    <svg className="dd-svg dd-svg--single" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="ReLU curve. The masked sum Z is −2 with probability 0.25 (mask [0, 1]), 0 with probability 0.5 (masks [0, 0] and [1, 1]) and 2 with probability 0.25 (mask [1, 0]); its mean is 0. ReLU maps them to 0, 0 and 2, so the output is 0 with probability 0.75 and 2 with probability 0.25, and its mean is 0.5, while ReLU of the mean of Z is 0.">
      <text className="dd-t dd-axis-title" x="4" y="18">ReLU(Z)</text>
      <line className="dd-axis" x1="70" x2="70" y1={V(-0.3)} y2={V(2.6)} />
      <line className="dd-axis" x1="70" x2="346" y1={V(0)} y2={V(0)} />
      <path className="dd-curve" d={`M ${Z(-2.8)} ${V(0)} L ${Z(0)} ${V(0)} L ${Z(2.6)} ${V(2.6)}`} />
      <text className="dd-t dd-curve-label" x={Z(1.25)} y={V(0.3)} textAnchor="middle">ReLU</text>
      {inputs.map(item => <line key={'c' + item.z} className="dd-connector" x1={Z(item.z)} x2={Z(item.z)} y1={lane - rr(item.p) - 2} y2={V(Math.max(0, item.z)) + 2} />)}
      <line className="dd-connector" x1={Z(2) - 3} x2={70 + rr(.25) + 3} y1={V(2)} y2={V(2)} />
      <circle className="dd-outcome" cx="70" cy={V(0)} r={rr(.75)} />
      <circle className="dd-outcome" cx="70" cy={V(2)} r={rr(.25)} />
      <text className="dd-t dd-tick-label" x={70 - rr(.75) - 6} y={V(0) + 5} textAnchor="end">0</text>
      <text className="dd-t dd-tick-label" x={70 - rr(.25) - 6} y={V(2) + 5} textAnchor="end">2</text>
      <line className="dd-mean-tick" x1="70" x2="96" y1={V(0.5)} y2={V(0.5)} />
      <text className="dd-t dd-mark-label" x="100" y={V(0.5) - 2}>mean 0.5</text>
      <line className="dd-axis" x1="70" x2="346" y1={lane} y2={lane} />
      {inputs.map(item => <g key={'z' + item.z}>
        <circle className="dd-outcome" cx={Z(item.z)} cy={lane} r={rr(item.p)} />
        <text className="dd-t dd-tick-label" x={Z(item.z)} y={lane + 36} textAnchor="middle">{num(item.z)}</text>
        <text className="dd-t dd-small" x={Z(item.z)} y={lane + 58} textAnchor="middle">{item.masks}</text>
      </g>)}
      <text className="dd-t dd-axis-title" x="70" y={lane + 86}>masked sum Z, mean 0</text>
    </svg>
    <figcaption>Signed contributions [1, −1], p = 0.5, so each mask has probability 0.25. Dot area shows probability: the sum Z (bottom row) averages 0, and ReLU(0) = 0, but the outputs on the ReLU axis average 0.5.</figcaption>
  </figure>;
}

// ---------- §5: clean versus masked distribution ----------
export function VarianceShiftDrawing() {
  const W = 360, H = 262;
  const P = v => 30 + (v + 1) * 40;
  const R = 20, rr = p => R * Math.sqrt(p);
  const lanes = [
    { title: 'clean X (evaluation)', y: 62, dots: [[1, .5], [3, .5]], sigma: 1, sigmaText: 'mean 2, σ = 1' },
    { title: 'masked X̃, q = 0.5 (training)', y: 176, dots: [[0, .5], [2, .25], [6, .25]], sigma: Math.sqrt(6), sigmaText: 'mean 2, σ = √6 ≈ 2.45' },
  ];
  return <figure className="dx-figure" data-figure="dropout-variance-shift">
    <svg className="dd-svg dd-svg--single" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Two dot plots on one axis. Clean X is 1 or 3, each with probability 0.5: mean 2, standard deviation 1. Masked X̃ with q = 0.5 is 0 with probability 0.5, 2 with probability 0.25 and 6 with probability 0.25: mean 2, standard deviation √6 ≈ 2.45.">
      {lanes.map(lane => <g key={lane.title}>
        <text className="dd-t dd-axis-title" x="30" y={lane.y - 44}>{lane.title}</text>
        <line className="dd-lane" x1="30" x2="350" y1={lane.y} y2={lane.y} />
        {lane.dots.map(([v, p]) => <g key={v}>
          <circle className={'dd-outcome' + (lane.y > 100 ? '' : ' is-clean')} cx={P(v)} cy={lane.y} r={rr(p)} />
          <text className="dd-t dd-small" x={P(v)} y={lane.y - rr(p) - 6} textAnchor="middle">{num(p)}</text>
        </g>)}
        <path className="dd-bracket" d={`M ${P(2 - lane.sigma)} ${lane.y + 22} v 6 H ${P(2 + lane.sigma)} v -6 M ${P(2)} ${lane.y + 28} v 5`} />
        <text className="dd-t dd-small" x={P(2)} y={lane.y + 48} textAnchor="middle">{lane.sigmaText}</text>
      </g>)}
      <line className="dd-axis" x1="30" x2="350" y1="236" y2="236" />
      {[0, 1, 2, 3, 4, 5, 6].map(v => <g key={v}><line className="dd-tick" x1={P(v)} x2={P(v)} y1="236" y2="242" /><text className="dd-t dd-tick-label" x={P(v)} y="258" textAnchor="middle">{v}</text></g>)}
    </svg>
    <figcaption>Dot area shows probability; the bracket under each row spans one standard deviation either side of the mean. Both rows average 2; the masked row is spread far wider.</figcaption>
  </figure>;
}

// ---------- §5: one batch through dropout → BatchNorm ----------
function Cells({ y, values, kind, dropped = [] }) {
  return values.map((value, i) => <g key={i} className={'dd-cell dd-cell--' + kind + (dropped[i] ? ' is-off' : '')}>
    <rect x={20 + i * 60} y={y} width="52" height="34" rx="4" />
    <text className="dd-t" x={46 + i * 60} y={y + 23} textAnchor="middle">{num(value)}</text>
    {dropped[i] && <text className="dd-t dd-cross-mark" x={66 + i * 60} y={y + 13} textAnchor="middle">×</text>}
  </g>);
}

export function ModeDrawing({ pass }) {
  const id = useId();
  const train = pass.batchNorm === 'train';
  const dropped = pass.dropout ? [1, 0, 1, 0].map(Boolean) : [];
  const stats = train ? `batch: mean ${num(pass.batchMean)}, var ${num(pass.batchVariance)}` : `stored: mean ${num(pass.before.runningMean)}, var ${num(pass.before.runningVariance)}`;
  const O = v => 180 + v * 70;
  // Group equal outputs so coincident values are stacked and labelled once.
  const groups = [];
  pass.output.forEach(value => { const g = groups.find(item => Math.abs(item.value - value) < 1e-9); if (g) g.count += 1; else groups.push({ value, count: 1 }); });
  groups.sort((a, b) => a.value - b.value);
  let lastX = -1e9;
  const labelled = groups.map(g => {
    const x = O(g.value);
    // A label too close to its left neighbour's sits beside its own top dot instead of being lifted away from it.
    const side = x - lastX < 62;
    const y = side ? 330 - (g.count - 1) * 14 + 5 : 330 - (g.count - 1) * 14 - 16;
    lastX = x;
    return { ...g, x, y, lx: side ? x + 10 : x, anchor: side ? 'start' : 'middle' };
  });
  const write = pass.written;
  return <svg className="dd-svg dd-svg--single" viewBox="0 0 360 392" role="img"
    aria-label={`Batch X = [1, 1, 3, 3]. ${pass.dropout ? 'Dropout keeps bits [0, 1, 0, 1] and doubles survivors' : 'Dropout is off'}, so BatchNorm receives ${vec(pass.reaching)} and normalizes with ${stats}. Gradient tracking ${pass.gradients ? 'on' : 'off'}. Stored buffers ${write ? `written: mean ${num(pass.before.runningMean)} to ${num(pass.after.runningMean)}, variance ${num(pass.before.runningVariance)} to ${num(pass.after.runningVariance)}` : 'read, not written'}. Outputs ${vec(pass.output, 3)}.`}>
    <Arrow id={id} />
    <text className="dd-t dd-axis-title" x="20" y="18">X, the batch reaching dropout</text>
    <Cells y={28} values={[1, 1, 3, 3]} kind="input" />
    <line className="dd-flow" x1="130" x2="130" y1="64" y2="88" markerEnd={`url(#${id})`} />
    <g className={'dd-op' + (pass.dropout ? '' : ' is-idle')}><rect x="20" y="92" width="240" height="32" rx="6" />
      <text className="dd-t dd-small" x="140" y="113" textAnchor="middle">{pass.dropout ? 'dropout: bits [0, 1, 0, 1], × 2' : 'dropout off: identity'}</text></g>
    <line className="dd-flow" x1="130" x2="130" y1="126" y2="150" markerEnd={`url(#${id})`} />
    <Cells y={154} values={pass.reaching} kind="computed" dropped={dropped} />
    <line className="dd-flow" x1="110" x2="110" y1="190" y2="212" markerEnd={`url(#${id})`} />
    <g className="dd-op"><rect x="20" y="216" width="180" height="48" rx="6" />
      <text className="dd-t" x="110" y="236" textAnchor="middle">BatchNorm</text>
      <text className="dd-t dd-small" x="110" y="255" textAnchor="middle">{stats}</text></g>
    <g className="dd-store"><rect x="262" y="202" width="90" height="88" rx="6" />
      <text className="dd-t dd-small" x="307" y="221" textAnchor="middle">stored</text>
      <text className="dd-t dd-small" x="307" y="240" textAnchor="middle">{write ? `mean ${num(pass.before.runningMean)}→${num(pass.after.runningMean)}` : `mean ${num(pass.before.runningMean)}`}</text>
      <text className="dd-t dd-small" x="307" y="259" textAnchor="middle">{write ? `var ${num(pass.before.runningVariance)}→${num(pass.after.runningVariance)}` : `var ${num(pass.before.runningVariance)}`}</text>
      <text className="dd-t dd-small" x="307" y="278" textAnchor="middle">buffers</text></g>
    <Arrow id={id + 's'} fixed />
    <line className={'dd-write' + (write ? ' is-active' : '')} x1="202" x2="256" y1="226" y2="226" markerEnd={`url(#${id}s)`} />
    <text className={'dd-t dd-small dd-write-label' + (write ? ' is-active' : '')} x="229" y="215" textAnchor="middle">{write ? 'writes' : 'no write'}</text>
    {!train && <><line className="dd-write is-active" x1="258" x2="204" y1="258" y2="258" markerEnd={`url(#${id}s)`} />
      <text className="dd-t dd-small dd-write-label is-active" x="231" y="248" textAnchor="middle">reads</text></>}
    <text className="dd-t dd-small" x="306" y="101" textAnchor="middle">gradients</text>
    <text className="dd-t dd-small" x="306" y="123" textAnchor="middle">{pass.gradients ? 'tracked' : 'not tracked'}</text>
    <line className="dd-flow" x1="110" x2="110" y1="266" y2="284" markerEnd={`url(#${id})`} />
    {labelled.map(g => <g key={g.value}>
      {Array.from({ length: g.count }, (_, k) => <circle key={k} className="dd-outcome dd-output-dot" cx={g.x} cy={330 - k * 14} r="6" />)}
      <text className="dd-t dd-small" x={g.lx} y={g.y} textAnchor={g.anchor}>{num(g.value, 3)}</text>
    </g>)}
    <line className="dd-axis" x1="40" x2="320" y1="342" y2="342" />
    {[-1, 0, 1].map(v => <g key={v}><line className="dd-tick" x1={O(v)} x2={O(v)} y1="342" y2={v ? 352 : 348} /><text className="dd-t dd-tick-label" x={O(v)} y="368" textAnchor="middle">{num(v)}</text></g>)}
    <text className="dd-t dd-axis-title" x="40" y="388">BatchNorm output (±1 marked)</text>
  </svg>;
}

// ---------- §4: four residual blocks as one chain ----------
function DepthBlock({ x0, rail, w, index, rate, active, fixed, onToggle, compact }) {
  const on = active;
  const top = rail - (compact ? 62 : 70);
  const box = compact ? [x0 + 22, 42] : [x0 + 28, 50];
  const gate = compact ? [x0 + 72, 46] : [x0 + 86, 52];
  const sum = compact ? x0 + 128 : x0 + 138;
  const factor = on ? (rate >= 1 ? 0 : 1 / (1 - rate)) : 0;
  const label = `Block ${index + 1}: drop rate ${fmt(rate, 4)}, branch ${on ? 'active' : 'dropped'}. ${fixed ? fixed + '.' : 'Select to flip its bit.'}`;
  const keyDown = event => { if (!fixed && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onToggle(index); } };
  return <g className={'dd-block' + (on ? '' : ' is-off') + (fixed ? ' is-fixed' : '')} role="button" tabIndex={fixed ? -1 : 0} aria-pressed={on} aria-disabled={Boolean(fixed)} aria-label={label}
    onClick={() => { if (!fixed) onToggle(index); }} onKeyDown={keyDown}>
    <rect className="dd-hit" x={x0} y={top - 16} width={w} height={rail - top + 70} rx="6" />
    <path className="dd-branch" d={`M ${x0 + 10} ${rail} V ${top} H ${box[0]} M ${box[0] + box[1]} ${top} H ${gate[0]} M ${gate[0] + gate[1]} ${top} H ${sum} V ${rail - 10}`} />
    <rect className="dd-fbox" x={box[0]} y={top - 15} width={box[1]} height="30" rx="4" />
    <text className="dd-t" x={box[0] + box[1] / 2} y={top + 5} textAnchor="middle">F{'₁₂₃₄'[index]}</text>
    <rect className="dd-gate" x={gate[0]} y={top - 14} width={gate[1]} height="28" rx="5" />
    <text className="dd-t dd-small" x={gate[0] + gate[1] / 2} y={top + 5} textAnchor="middle">×{num(factor, 2)}</text>
    {!on && <g className="dd-xmark"><circle cx={box[0] + box[1]} cy={top - 15} r="8" /><path d={`M ${box[0] + box[1] - 4} ${top - 19} l 8 8 m 0 -8 l -8 8`} /></g>}
    <circle className="dd-sum" cx={sum} cy={rail} r="10" />
    <path className="dd-plus-mark" d={`M ${sum - 5.5} ${rail} H ${sum + 5.5} M ${sum} ${rail - 5.5} V ${rail + 5.5}`} />
    <text className="dd-t dd-small" x={x0 + w / 2 - 4} y={rail + 28} textAnchor="middle">p{'₁₂₃₄'[index]} = {fmt(rate, 4)}</text>
    <text className="dd-t dd-small dd-state" x={x0 + w / 2 - 4} y={rail + 46} textAnchor="middle">{fixed || (on ? 'branch on' : 'skip only')}</text>
  </g>;
}

export function DepthChain({ rates, active, onToggle }) {
  const id = useId();
  const fixed = rate => rate === 0 ? 'always on' : rate === 1 ? 'always off' : null;
  const blocks = (positions, w, compact) => rates.map((rate, index) => positions[index] && <DepthBlock key={index} x0={positions[index][0]} rail={positions[index][1]} w={w} index={index} rate={rate} active={active[index]} fixed={fixed(rate)} onToggle={onToggle} compact={compact} />);
  const depth = active.filter(Boolean).length;
  const summary = `Four residual blocks in a chain from input H₀ to the output. Drop rates ${rates.map(r => fmt(r, 4)).join(', ')}. This pass keeps ${depth} of 4 branches.`;
  const wide = <svg className="dd-svg dd-svg--wide" viewBox="0 0 760 210" role="group" aria-label={summary}>
    <Arrow id={id + 'w'} />
    <line className="dd-rail" x1="62" x2="694" y1="130" y2="130" markerEnd={`url(#${id}w)`} />
    <circle className="dd-node dd-node--input" cx="40" cy="130" r="22" /><text className="dd-t" x="40" y="135" textAnchor="middle">H₀</text>
    {blocks(rates.map((_, i) => [80 + i * 150, 130]), 150, false)}
    <circle className="dd-node dd-node--computed" cx="722" cy="130" r="26" /><text className="dd-t dd-small" x="722" y="135" textAnchor="middle">out</text>
  </svg>;
  const compact = <svg className="dd-svg dd-svg--compact" viewBox="0 0 360 384" role="group" aria-label={summary}>
    <Arrow id={id + 'c'} />
    <path className="dd-rail" d="M 44 110 H 348 V 196 H 8 V 290 H 300" markerEnd={`url(#${id}c)`} />
    <circle className="dd-node dd-node--input" cx="24" cy="110" r="18" /><text className="dd-t" x="24" y="115" textAnchor="middle">H₀</text>
    {blocks([[52, 110], [196, 110], [16, 290], [156, 290]], 140, true)}
    <circle className="dd-node dd-node--computed" cx="328" cy="290" r="24" /><text className="dd-t dd-small" x="328" y="295" textAnchor="middle">out</text>
  </svg>;
  return <div className="dd-drawing" data-figure="dropout-depth-stack">{wide}{compact}</div>;
}

// ---------- §6: measured fits, labelled directly ----------
const spread = (items, min, lo, hi) => {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  sorted.forEach((item, i) => { item.ly = i === 0 ? Math.max(item.y, lo) : Math.max(item.y, sorted[i - 1].ly + min); });
  if (sorted.length && sorted.at(-1).ly > hi) {
    sorted.at(-1).ly = hi;
    for (let i = sorted.length - 2; i >= 0; i -= 1) sorted[i].ly = Math.min(sorted[i].ly, sorted[i + 1].ly - min);
  }
  return sorted;
};

export function MeasuredPlot({ baseline, variant, variantName, showTrain }) {
  const W = 384, left = 58, right = 236, top = 26, bottom = 212;
  const steps = baseline.trace.map(row => row.step);
  const X = step => left + Math.sqrt(step) / 20 * (right - left);
  const lo = showTrain ? 1e-5 : 0.05, hi = 3;
  const Y = v => bottom - (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (bottom - top);
  const series = [
    { key: 'bv', run: baseline, split: 'validation', kind: 'baseline', name: 'none' },
    { key: 'vv', run: variant, split: 'validation', kind: 'variant', name: variantName },
    ...(showTrain ? [{ key: 'bt', run: baseline, split: 'train', kind: 'baseline', name: 'none, train', dashed: true }, { key: 'vt', run: variant, split: 'train', kind: 'variant', name: variantName + ', train', dashed: true }] : []),
  ].map(s => ({ ...s, points: s.run.trace.map(row => [X(row.step), Y(row[s.split].cross_entropy)]) }));
  const ends = spread(series.map(s => ({ key: s.key, y: s.points.at(-1)[1], text: s.dashed ? s.name : `${s.name}: ${s.run.trace.at(-1)[s.split].cross_entropy.toFixed(4)}`, kind: s.kind })), 20, top + 6, bottom - 4);
  const decades = []; for (let e = Math.ceil(Math.log10(lo)); e <= Math.floor(Math.log10(hi)); e += 1) decades.push(10 ** e);
  // Difference panel: variant minus baseline validation CE at each checkpoint.
  const diffs = baseline.trace.map((row, i) => variant.trace[i].validation.cross_entropy - row.validation.cross_entropy);
  const span = Math.max(0.01, ...diffs.map(Math.abs)) * 1.15;
  const dTop = 290, dBottom = 390;
  const D = v => (dTop + dBottom) / 2 - v / span * (dBottom - dTop) / 2;
  const last = diffs.at(-1);
  return <svg className="dd-svg dd-svg--single dd-svg--plot" viewBox={`0 0 ${W} 430`} role="img"
    aria-label={`Cross-entropy on a log scale against optimizer updates on a square-root scale, for no masking and ${variantName}. Final validation CE ${num(baseline.trace.at(-1).validation.cross_entropy, 6)} and ${num(variant.trace.at(-1).validation.cross_entropy, 6)}. Lower panel: variant minus baseline validation CE at updates ${steps.join(', ')}: ${diffs.map(v => num(v, 4)).join(', ')}.`}>
    <text className="dd-t dd-axis-title" x="4" y="16">cross-entropy (log scale)</text>
    <rect className="dd-frame" x={left} y={top} width={right - left} height={bottom - top} />
    {decades.map(v => <g key={v}><line className="dd-tick" x1={left - 6} x2={left} y1={Y(v)} y2={Y(v)} /><text className="dd-t dd-tick-label dd-small" x={left - 9} y={Y(v) + 5} textAnchor="end">{v >= 1 ? String(v) : v >= 0.01 ? String(v) : '10' + ({ '-3': '⁻³', '-4': '⁻⁴', '-5': '⁻⁵' })[Math.round(Math.log10(v))]}</text></g>)}
    {steps.map(step => <g key={step}><line className="dd-tick" x1={X(step)} x2={X(step)} y1={bottom} y2={bottom + 6} />{step !== 1 && <text className="dd-t dd-tick-label dd-small" x={X(step)} y={bottom + 21} textAnchor="middle">{step}</text>}</g>)}
    {series.map(s => <polyline key={s.key} className={'dd-series dd-series--' + s.kind + (s.dashed ? ' is-dashed' : '')} points={s.points.map(p => p.join(',')).join(' ')} />)}
    {series.map(s => s.points.map((p, i) => <circle key={s.key + i} className={'dd-series-dot dd-series--' + s.kind} cx={p[0]} cy={p[1]} r={s.dashed ? 2.5 : 3.5} />))}
    {ends.map(item => <g key={item.key}>
      {Math.abs(item.ly - item.y) > 2 && <line className="dd-leader" x1={right + 4} y1={item.y} x2={right + 12} y2={item.ly} />}
      <text className={'dd-t dd-small dd-end dd-end--' + item.kind} x={right + 15} y={item.ly + 5}>{item.text}</text>
    </g>)}
    <text className="dd-t dd-small" x={left} y={bottom + 40}>updates (square-root scale)</text>
    <text className="dd-t dd-axis-title" x="4" y={dTop - 14}>variant − baseline, validation CE</text>
    <rect className="dd-frame" x={left} y={dTop} width={right - left} height={dBottom - dTop} />
    <line className="dd-axis" x1={left} x2={right} y1={D(0)} y2={D(0)} />
    {[span / 1.15, -span / 1.15].map(v => <text key={v} className="dd-t dd-tick-label dd-small" x={left - 9} y={D(v) + 5} textAnchor="end">{(v > 0 ? '+' : '−') + num(Math.abs(v), 3)}</text>)}
    {[span / 1.15, -span / 1.15].map(v => <line key={'t' + v} className="dd-tick" x1={left - 6} x2={left} y1={D(v)} y2={D(v)} />)}
    <polyline className="dd-series dd-series--variant" points={diffs.map((v, i) => [X(steps[i]), D(v)].join(',')).join(' ')} />
    {diffs.map((v, i) => <circle key={i} className="dd-series-dot dd-series--variant" cx={X(steps[i])} cy={D(v)} r="3.5" />)}
    <text className="dd-t dd-small dd-end" x={right + 15} y={D(0) - 10}>masking worse ↑</text>
    <text className="dd-t dd-small dd-end" x={right + 15} y={D(0) + 22}>masking better ↓</text>
    <text className="dd-t dd-small dd-end dd-end--variant" x={right + 15} y={dBottom + 26} textAnchor="start">at 400: {(last >= 0 ? '+' : '−') + num(Math.abs(last), 4)}</text>
    {steps.map(step => <line key={'d' + step} className="dd-tick" x1={X(step)} x2={X(step)} y1={dBottom} y2={dBottom + 6} />)}
  </svg>;
}

// ---------- Tables that become labelled cards in narrow columns ----------
export function DropoutTable({ caption, headers, rows }) {
  return <figure className="dd-table" aria-label={caption}>
    <p className="dd-table-caption">{caption}</p>
    <table><thead><tr>{headers.map(head => <th key={head} scope="col">{head}</th>)}</tr></thead>
      <tbody>{rows.map((row, r) => <tr key={r}>{row.map((cell, c) => c === 0
        ? <th key={c} scope="row" data-label={headers[c]}>{cell}</th>
        : <td key={c} data-label={headers[c]}>{cell}</td>)}</tr>)}</tbody></table>
  </figure>;
}

// ---------- §8: local reparameterization ----------
const bell = (cx, cy, sd, scale, height) => {
  const pts = [];
  for (let k = -30; k <= 30; k += 1) { const u = k / 10 * sd; pts.push([cx + u * scale, cy - height * Math.exp(-(u * u) / (2 * sd * sd))]); }
  return 'M ' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L ');
};
export function LocalNoiseDrawing() {
  const id = useId();
  return <svg className="dd-svg dd-svg--single" viewBox="0 0 360 214" role="img" aria-label="Input 1 multiplies a noisy weight w₁ with mean 0.5 and variance 0.04; input 2 multiplies w₂ with mean −0.25 and variance 0.01. Their sum z is Gaussian with mean 0 and variance 0.08.">
    <Arrow id={id} />
    <circle className="dd-node dd-node--input" cx="26" cy="58" r="18" /><text className="dd-t" x="26" y="63" textAnchor="middle">1</text>
    <circle className="dd-node dd-node--input" cx="26" cy="160" r="18" /><text className="dd-t" x="26" y="165" textAnchor="middle">2</text>
    <line className="dd-flow" x1="44" x2="208" y1="58" y2="100" markerEnd={`url(#${id})`} />
    <line className="dd-flow" x1="44" x2="208" y1="160" y2="114" markerEnd={`url(#${id})`} />
    <path className="dd-bell dd-bell--weight" d={bell(112, 66, .2, 90, 34)} />
    <text className="dd-t dd-small dd-weight-label" x="112" y="18" textAnchor="middle">w₁: mean 0.5, var 0.04</text>
    <path className="dd-bell dd-bell--weight" d={bell(112, 196, .1, 90, 34)} />
    <text className="dd-t dd-small dd-weight-label" x="112" y="210" textAnchor="middle">w₂: mean −0.25, var 0.01</text>
    <circle className="dd-sum" cx="226" cy="106" r="18" /><text className="dd-t" x="226" y="112" textAnchor="middle">Σ</text>
    <line className="dd-flow" x1="244" x2="262" y1="106" y2="106" markerEnd={`url(#${id})`} />
    <path className="dd-bell dd-bell--computed" d={bell(310, 140, Math.sqrt(.08), 55, 60)} />
    <text className="dd-t dd-small dd-computed-label" x="310" y="164" textAnchor="middle">z: mean 0</text>
    <text className="dd-t dd-small dd-computed-label" x="310" y="182" textAnchor="middle">var 0.08</text>
  </svg>;
}
