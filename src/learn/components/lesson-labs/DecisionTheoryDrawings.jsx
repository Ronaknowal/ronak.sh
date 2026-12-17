import { flowNumber } from './LessonFlow.jsx';
import { allocateInspections, informationValue, inspectionProbabilities } from '../../data/decision-theory-models.js';
import './decision-theory-reading.css';

// Static drawings for Decision Theory. Colour roles: release lavender (circle), quarantine
// rose (square), fallback coral (triangle); amber outlines mark the selected action or result;
// pale neutral is a fixed reference; cyan dashed is a comparison quantity. States are named
// rows/columns, and faulty cells carry a hatch rather than a hue.
export const fmt = (value, digits = 3) => flowNumber(value, digits);

export function scales({ width = 380, height = 230, left = 44, right = 16, top = 22, bottom = 42, x = [0, 1], y = [0, 1] }) {
  const sx = value => left + (value - x[0]) * (width - left - right) / (x[1] - x[0]);
  const sy = value => height - bottom - (value - y[0]) * (height - top - bottom) / (y[1] - y[0]);
  return { sx, sy, width, height, left, right, top, bottom, x, y };
}

// xTickDy / yTickDx move tick labels further from the axes where a marker sits on an axis at a tick.
export function Axes({ s, xTicks = [s.x[0], s.x[1]], yTicks = [s.y[0], s.y[1]], xLabel, yLabel, xFormat = t => fmt(t, 3), yFormat = t => fmt(t, 3), xTickDy = 17, yTickDx = 7, yLabelDx = 0 }) {
  return <g className="dt-axes">
    <line x1={s.left} x2={s.width - s.right} y1={s.height - s.bottom} y2={s.height - s.bottom} />
    <line x1={s.left} x2={s.left} y1={s.top} y2={s.height - s.bottom} />
    {xTicks.map(t => <g key={`x${t}`}><line x1={s.sx(t)} x2={s.sx(t)} y1={s.height - s.bottom} y2={s.height - s.bottom + 4} /><text x={s.sx(t)} y={s.height - s.bottom + xTickDy} textAnchor="middle">{xFormat(t)}</text></g>)}
    {yTicks.map(t => <g key={`y${t}`}><line x1={s.left - 4} x2={s.left} y1={s.sy(t)} y2={s.sy(t)} /><text x={s.left - yTickDx} y={s.sy(t) + 4} textAnchor="end">{yFormat(t)}</text></g>)}
    {xLabel && <text className="dt-axis-name" x={(s.left + s.width - s.right) / 2} y={s.height - 4} textAnchor="middle">{xLabel}</text>}
    {yLabel && <text className="dt-axis-name" x={s.left + yLabelDx} y={s.top - 6} textAnchor="start">{yLabel}</text>}
  </g>;
}

export function Drawing({ id, label, children, caption }) {
  return <figure className="dt-figure" data-mechanism={id} aria-label={label}>
    <div className="dt-panels">{children}</div>
    {caption && <figcaption className="dt-caption">{caption}</figcaption>}
  </figure>;
}

export function Panel({ s, label, children, size = '' }) {
  return <svg className={`dt-svg${size ? ` dt-svg--${size}` : ''}${s.width > 420 ? ' dt-svg--broad' : ''}`} viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={label}>
    <title>{label}</title>
    <defs><pattern id="dt-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#a8a294" strokeWidth="1.4" /></pattern></defs>
    {children}
  </svg>;
}

// Shape markers carry action identity together with hue.
export function Marker({ kind, x, y, r = 6, selected = false }) {
  const cls = `dt-fill-${kind}`;
  const shape = kind === 'release'
    ? <circle className={cls} cx={x} cy={y} r={r} />
    : kind === 'quarantine'
      ? <rect className={cls} x={x - r} y={y - r} width={2 * r} height={2 * r} />
      : <path className={cls} d={`M${x},${y - r * 1.15} L${x + r * 1.1},${y + r * 0.85} L${x - r * 1.1},${y + r * 0.85} Z`} />;
  return <g>{shape}{selected && <circle className="dt-selected" cx={x} cy={y} r={r + 4} />}</g>;
}

// DT01: the decision as a tree — information, an action chosen, a state not chosen, a loss.
export function DecisionAnatomyDrawing() {
  const leaves = [
    { action: 'release', y: 34, state: 'sound', prob: '.92', loss: 0 },
    { action: 'release', y: 84, state: 'faulty', prob: '.08', loss: 80 },
    { action: 'quarantine', y: 156, state: 'sound', prob: '.92', loss: 10 },
    { action: 'quarantine', y: 206, state: 'faulty', prob: '.08', loss: 10 },
  ];
  const s = { width: 440, height: 240 };
  return <Drawing id="DT01" label="Decision tree for one item: observe information, choose release or quarantine, then the state is revealed and fixes the loss"
    caption="The square is the only point where you choose. Each circle is a chance point you do not control: the item is already sound (probability .92) or faulty (.08). The same two probabilities label both action branches, because the action changes what the state costs, not which state the item is in. Losses: release 0 or 80, quarantine 10 either way.">
    <Panel s={s} size="wide" label="Information x, decision node, two chance nodes and four losses">
      <text x="6" y="104" className="dt-small">information x</text>
      <line className="dt-edge" x1="6" y1="122" x2="104" y2="122" />
      <rect className="dt-node" x="104" y="108" width="28" height="28" />
      <text x="118" y="152" textAnchor="middle" className="dt-small">choose</text>
      {[['release', 59], ['quarantine', 181]].map(([kind, cy]) => <g key={kind}>
        <line className="dt-edge" x1="132" y1="122" x2="214" y2={cy} />
        <text x={cy < 122 ? 160 : 162} y={cy < 122 ? 72 : 184} textAnchor="end">{kind}</text>
        <circle className="dt-node" cx="226" cy={cy} r="12" />
        <Marker kind={kind} x={226} y={cy} r={5} />
      </g>)}
      {leaves.map(leaf => {
        const cy = leaf.action === 'release' ? 59 : 181;
        return <g key={`${leaf.action}${leaf.state}`}>
          <line className="dt-edge" x1="238" y1={cy} x2="300" y2={leaf.y} />
          <text x="268" y={leaf.y + (leaf.y < cy ? -4 : 14)} textAnchor="middle" className="dt-small">{leaf.prob}</text>
          {leaf.state === 'faulty'
            ? <rect className="dt-hatch" x="300" y={leaf.y - 13} width="64" height="26" />
            : <rect className="dt-cell" x="300" y={leaf.y - 13} width="64" height="26" />}
          <rect className="dt-outline" x="300" y={leaf.y - 13} width="64" height="26" />
          <text x="332" y={leaf.y + 5} textAnchor="middle">{leaf.state}</text>
          <text x="376" y={leaf.y + 5}>loss {leaf.loss}</text>
        </g>;
      })}
    </Panel>
  </Drawing>;
}

// DT01b: the same four leaves arranged as the loss table: rows are actions, columns states.
export function LossGridDrawing() {
  const s = { width: 344, height: 150 };
  const cells = [[0, 80], [10, 10]];
  return <Drawing id="DT01b" label="Loss table as a cell grid: rows release and quarantine, columns sound and faulty"
    caption="The four leaves of the tree, rearranged: each row is one action you could take, each column one state the item could be in. Reading across a row lists what that action costs in every state; that whole row is what a decision compares.">
    <Panel s={s} label="Two-by-two loss grid">
      <text x="166" y="20" textAnchor="middle" className="dt-small">sound, Y = 0</text>
      <text x="270" y="20" textAnchor="middle" className="dt-small">faulty, Y = 1</text>
      {['release', 'quarantine'].map((kind, row) => <g key={kind}>
        <Marker kind={kind} x={16} y={58 + row * 56} r={5} />
        <text x="28" y={63 + row * 56}>{kind}</text>
        {cells[row].map((loss, col) => <g key={col}>
          {col === 1 ? <rect className="dt-hatch" x={118 + col * 104} y={32 + row * 56} width="96" height="48" /> : <rect className="dt-cell" x={118 + col * 104} y={32 + row * 56} width="96" height="48" />}
          <rect className="dt-outline" x={118 + col * 104} y={32 + row * 56} width="96" height="48" />
          <text x={166 + col * 104} y={62 + row * 56} textAnchor="middle" className="dt-strong">{loss}</text>
        </g>)}
      </g>)}
    </Panel>
  </Drawing>;
}

// DT02: expected loss as the sum of probability-weighted cells, one bar per action.
export function ContributionBarsDrawing() {
  const s = scales({ width: 390, height: 170, left: 106, right: 40, top: 22, bottom: 40, x: [0, 12], y: [0, 2] });
  const rows = [
    { kind: 'release', parts: [0, 6.4], total: 6.4, y: 1.45 },
    { kind: 'quarantine', parts: [9.2, 0.8], total: 10, y: 0.55 },
  ];
  return <Drawing id="DT02" label="Weighted contributions: release 0 plus 6.4, quarantine 9.2 plus 0.8"
    caption="Each bar is one action's row, weighted by the state probabilities: the plain part is the sound contribution (.92 times the sound loss) and the hatched part the faulty contribution (.08 times the faulty loss). Release totals 6.4 and quarantine 10, so release has the smaller expected loss at p = .08 (amber outline).">
    <Panel s={s} label="Two stacked horizontal bars">
      <Axes s={s} xTicks={[0, 2, 4, 6, 8, 10, 12]} yTicks={[]} xLabel="expected loss per item" />
      {rows.map(row => {
        const y0 = s.sy(row.y) - 14;
        const w0 = s.sx(row.parts[0]) - s.sx(0);
        const w1 = s.sx(row.parts[0] + row.parts[1]) - s.sx(row.parts[0]);
        return <g key={row.kind}>
          <Marker kind={row.kind} x={s.left - 96} y={y0 + 14} r={5} />
          <text x={s.left - 86} y={y0 + 19}>{row.kind}</text>
          {w0 > 0 && <rect className={`dt-fill-${row.kind}`} x={s.sx(0)} y={y0} width={w0} height="28" opacity="0.8" />}
          <rect className="dt-hatch" x={s.sx(row.parts[0])} y={y0} width={w1} height="28" />
          <rect className={`dt-fill-${row.kind}`} x={s.sx(row.parts[0])} y={y0} width={w1} height="28" opacity="0.45" />
          {row.kind === 'release' && <rect className="dt-selected" x={s.sx(0) - 3} y={y0 - 3} width={s.sx(row.total) - s.sx(0) + 6} height="34" />}
          <text x={s.sx(row.total) + 6} y={y0 + 19} className="dt-strong">{fmt(row.total)}</text>
        </g>;
      })}
    </Panel>
  </Drawing>;
}

// DT04: three shapes a two-action comparison can take.
export function TableShapesDrawing() {
  const cases = [
    { name: 'lines cross once', a: [0, 80], b: [10, 10], max: 80 },
    { name: 'tie only at p = 0', a: [0, 40], b: [0, 80], max: 80 },
    { name: 'one row dominates', a: [5, 20], b: [10, 60], max: 80 },
  ];
  return <Drawing id="DT04" label="Three small plots: risk lines crossing inside the interval, lines tying only at an endpoint, and a dominated row"
    caption="Left: release 80p (lavender) against a flat quarantine 10 (rose), crossing at 1/8 inside the interval. Middle: rows (0, 40) and (0, 80) tie only at p = 0; for every p above 0 the first is better, so the crossing sits at an endpoint. The first row is never worse and is better only when the item is faulty, so the strict conditions on p* fail and there is no interior threshold. Right: row (5, 20) is strictly better than (10, 60) in both states, so it is chosen everywhere. In the middle and right plots the solid line is row 1 and the dotted line row 2.">
    {cases.map((c, index) => {
      const s = scales({ width: 200, height: 160, left: 30, right: 10, top: 28, bottom: 34, y: [0, c.max] });
      return <Panel key={c.name} s={s} size="small" label={c.name}>
        <Axes s={s} xTicks={[0, 1]} yTicks={[0, c.max]} xLabel="p" xTickDy={21} yTickDx={11} />
        <line className={`dt-line ${index === 0 ? 'dt-release' : 'dt-row-one'}`} x1={s.sx(0)} y1={s.sy(c.a[0])} x2={s.sx(1)} y2={s.sy(c.a[1])} />
        <line className={`dt-line ${index === 0 ? 'dt-quarantine' : 'dt-row-two'}`} x1={s.sx(0)} y1={s.sy(c.b[0])} x2={s.sx(1)} y2={s.sy(c.b[1])} />
        {index === 0 && <circle className="dt-fill-amber" cx={s.sx(0.125)} cy={s.sy(10)} r="4" />}
        {index === 1 && <circle className="dt-fill-amber" cx={s.sx(0)} cy={s.sy(0)} r="4" />}
        <text x={s.left} y="16" className="dt-small">{c.name}</text>
      </Panel>;
    })}
  </Drawing>;
}

// DT06: the four signal rules as points in the plane of fixed-state risks.
export function RiskSetDrawing({ hull = false }) {
  const s = scales({ width: 340, height: 286, left: 44, right: 72, top: 50, bottom: 48, x: [0, 1], y: [0, 1] });
  const points = [['always low', 0, 1, 'start'], ['always high', 1, 0, 'end'], ['follow signal', 0.2, 0.2, 'start'], ['invert signal', 0.8, 0.8, 'end']];
  const prior = 0.3;
  // Iso-Bayes-risk line through the follow-signal point: (1-π)x + πy = .2.
  const line = [[0, 0.2 / prior], [0.2 / (1 - prior), 0]].map(([x, y]) => [Math.min(x, 1), y > 1 ? null : y]);
  return <Drawing id={hull ? 'DT06b' : 'DT06'} label={hull ? 'Risk set of all randomized rules: the hull of four points with its admissible lower-left edge' : 'Four rules as points (risk if low, risk if high) with the prior-0.3 equal-Bayes-risk line'}
    caption={hull
      ? 'Mixing rules fills in the shaded hull. Its lower-left edge, from always-low through follow-signal to always-high, holds the admissible rules: nothing in the hull is at least as good in both coordinates and better in one. Every prior is a direction; tilting a straight line against the hull touches it at that prior’s Bayes rules, which is why, with finitely many states, admissible rules are Bayes rules for some prior.'
      : 'Each rule is a point: its error rate if the state is low (horizontal) and if it is high (vertical). Invert-signal lies up and to the right of follow-signal, so follow-signal dominates it. The dashed line joins all points with Bayes risk .2 at prior .3; no rule lies below it, and follow-signal sits on it.'}>
    <Panel s={s} label="Risk plane with four rule points">
      <Axes s={s} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="R(low, δ)" xTickDy={22} yTickDx={11} />
      <g className="dt-axes"><text className="dt-axis-name" x={s.left} y="20">R(high, δ)</text></g>
      {hull && <path className="dt-fill-muted" opacity="0.18" d={`M${s.sx(0)},${s.sy(1)} L${s.sx(0.2)},${s.sy(0.2)} L${s.sx(1)},${s.sy(0)} L${s.sx(0.8)},${s.sy(0.8)} Z`} />}
      {hull && <path className="dt-line dt-result" d={`M${s.sx(0)},${s.sy(1)} L${s.sx(0.2)},${s.sy(0.2)} L${s.sx(1)},${s.sy(0)}`} />}
      {!hull && <line className="dt-line dt-cmp" x1={s.sx(0)} y1={s.sy(Math.min(0.2 / prior, 1))} x2={s.sx(line[1][0])} y2={s.sy(0)} />}
      {points.map(([name, x, y, anchor]) => <g key={name}>
        <circle className="dt-fill-ref" cx={s.sx(x)} cy={s.sy(y)} r="4.5" />
        {x > 0.9
          ? <>
            <text x={s.sx(x) + 10} y={s.sy(y) - 26} textAnchor="start">always</text>
            <text x={s.sx(x) + 10} y={s.sy(y) - 6} textAnchor="start">high</text>
          </>
          : <text x={s.sx(x) + (anchor === 'start' ? (y > 0.9 ? 12 : 8) : -8)} y={s.sy(y) + (y > 0.9 ? -6 : name === 'invert signal' ? 22 : -8)} textAnchor={anchor}>{name}</text>}
      </g>)}
    </Panel>
  </Drawing>;
}

// DT08b: Chow's reject rule with K = 3 classes and reject cost c_r = .4.
export function ChowRejectDrawing() {
  // Tall enough that each value label sits inside its bar, clear of the bar's top edge.
  const s = scales({ width: 320, height: 240, left: 40, right: 60, top: 18, bottom: 38, x: [0, 3], y: [0, 1] });
  const posterior = [0.5, 0.3, 0.2];
  const threshold = 0.6;
  return <Drawing id="DT08b" label="Posterior bars .5, .3 and .2 against the line 1 minus reject cost = .6"
    caption={<>Three classes with posterior probabilities .5, .3 and .2, symmetric 0–1 costs and a reject cost c<sub>r</sub> = .4. Predicting the best class costs 1 − .5 = .5 in expectation; rejecting costs .4. Reject exactly when the tallest bar stays below the line at 1 − c<sub>r</sub> = .6 (coral triangle: the fallback is chosen).</>}>
    <Panel s={s} label="Three posterior bars and a reference line">
      <Axes s={s} xTicks={[]} yTicks={[0, 0.5, 1]} yLabel="posterior" />
      {posterior.map((p, k) => <g key={k}>
        <rect className="dt-fill-muted" opacity="0.75" x={s.sx(k + 0.2)} y={s.sy(p)} width={s.sx(0.6) - s.sx(0)} height={s.sy(0) - s.sy(p)} />
        <text x={s.sx(k + 0.5)} y={s.height - s.bottom + 17} textAnchor="middle">class {k + 1}</text>
        <text x={s.sx(k + 0.5)} y={(s.sy(p) + s.sy(0)) / 2 + 5} textAnchor="middle" className="dt-strong">{fmt(p)}</text>
      </g>)}
      <line className="dt-line dt-ref" x1={s.sx(0)} x2={s.sx(3)} y1={s.sy(threshold)} y2={s.sy(threshold)} />
      <text x={s.sx(3) + 4} y={s.sy(threshold) + 4} className="dt-small">1 − c<tspan baselineShift="sub" fontSize="0.8em">r</tspan></text>
      <Marker kind="fallback" x={s.sx(3) + 26} y={s.sy(0.3)} r={7} selected />
      <text x={s.sx(3) + 26} y={s.sy(0.3) + 26} textAnchor="middle" className="dt-small">reject</text>
    </Panel>
  </Drawing>;
}

// DT09: six items, their quarantine savings and the slots they compete for.
export function CapacityBoardDrawing() {
  const panels = [2, 3].map(capacity => ({ capacity, ...allocateInspections(inspectionProbabilities, capacity) }));
  return <Drawing id="DT09" label="Six items with quarantine savings; two slots on the left, three on the right"
    caption="Each bar is one item's saving from quarantine, 80p − 10: negative for items 1–3, then 6, 18 and 38. Slots go to the largest positive savings (amber outlines). Two slots: items 5 and 6, total expected loss 50.4. Three slots: item 4 joins, 44.4. A fourth slot would stay empty, because every remaining saving is negative.">
    {panels.map(panel => {
      const s = scales({ width: 260, height: 218, left: 34, right: 10, top: 36, bottom: 36, x: [0, 6], y: [-10, 40] });
      return <Panel key={panel.capacity} s={s} label={`${panel.capacity} slots`}>
        <Axes s={s} xTicks={[]} yTicks={[-10, 0, 20, 40]} />
        <line className="dt-guide" x1={s.sx(0)} x2={s.sx(6)} y1={s.sy(0)} y2={s.sy(0)} />
        {panel.benefits.map((b, i) => {
          const top = Math.max(b, 0), bottom = Math.min(b, 0);
          const chosen = panel.selected.includes(i);
          return <g key={i}>
            <rect className="dt-fill-quarantine" opacity={chosen ? 0.9 : 0.35} x={s.sx(i + 0.18)} y={s.sy(top)} width={s.sx(0.64) - s.sx(0)} height={s.sy(bottom) - s.sy(top)} />
            {chosen && <rect className="dt-selected" x={s.sx(i + 0.12)} y={s.sy(top) - 3} width={s.sx(0.76) - s.sx(0)} height={s.sy(bottom) - s.sy(top) + 6} />}
            <text x={s.sx(i + 0.5)} y={s.height - s.bottom + 17} textAnchor="middle" className="dt-small">{i + 1}</text>
          </g>;
        })}
        <text x={s.left} y="22">{panel.capacity} slots: loss {fmt(panel.risk)}</text>
      </Panel>;
    })}
  </Drawing>;
}

// DT10: unequal sizes break the single-score ordering.
export function KnapsackDrawing() {
  const unit = 52;
  // Each block names its size on the first line and its saving on the second.
  const block = (x, y, size, saving, kind = 'muted') => <g key={`${x}${y}`}>
    <rect className={`dt-fill-${kind}`} opacity="0.55" x={x} y={y} width={size * unit - 4} height="44" />
    <rect className="dt-outline" x={x} y={y} width={size * unit - 4} height="44" />
    <text x={x + (size * unit - 4) / 2} y={y + 19} textAnchor="middle">size {size}</text>
    <text x={x + (size * unit - 4) / 2} y={y + 36} textAnchor="middle" className="dt-small">saves {saving}</text>
  </g>;
  const s = { width: 380, height: 166 };
  return <Drawing id="DT10" label="A capacity-4 bin packed two ways: one size-3 item saving 5, or two size-2 items saving 7"
    caption="Capacity 4. Taking the item with the largest saving (size 3, saving 5) leaves room for nothing else. The two size-2 items (savings 3.5 each) fill the bin and save 7. Sorting by saving fails here, and no single score proves optimality in general; with unequal sizes the choice needs the whole-item search of a knapsack problem.">
    <Panel s={s} size="wide" label="Two packings of the same bin">
      {[0, 1].map(row => <g key={row}>
        <rect className="dt-outline" x="96" y={18 + row * 74} width={4 * unit} height="48" />
        <text x="88" y={36 + row * 74} textAnchor="end">{row ? 'two' : 'largest'}</text>
        <text x="88" y={57 + row * 74} textAnchor="end">{row ? 'small' : 'first'}</text>
        <text x={100 + 4 * unit + 10} y={47 + row * 74} className={row ? 'dt-strong dt-text-amber' : 'dt-strong'}>total {row ? 7 : 5}</text>
      </g>)}
      {block(98, 20, 3, 5)}
      {block(98, 94, 2, 3.5)}
      {block(98 + 2 * unit, 94, 2, 3.5)}
      <text x="96" y="158" className="dt-small">bin capacity 4</text>
    </Panel>
  </Drawing>;
}

// DT11: a calibrated coarse score against the group-aware rule (release damage 80, quarantine 20).
export function CoarseScoreDrawing() {
  const s = scales({ width: 360, height: 200, left: 40, right: 16, top: 22, bottom: 40, x: [0, 2], y: [0, 0.4] });
  return <Drawing id="DT11" label="Two groups with fault rates .1 and .3 and a pooled score of .2"
    caption="Bars: the actual fault probability in each equally sized group, .1 and .3. Each bar is coloured by the action the group-aware rule takes for it: lavender for release, rose for quarantine. The pale line is the score .2 reported for everyone. The score is calibrated, since the pooled fault rate really is .2, yet it hides the difference. With damage 80 and quarantine 20 the threshold is 20/80 = .25. The score releases everyone (expected 16 per item), while the group-aware rule releases group 1 and quarantines group 2, averaging (8 + 20)/2 = 14.">
    <Panel s={s} label="Two group bars and a pooled score line">
      <Axes s={s} xTicks={[]} yTicks={[0, 0.1, 0.2, 0.3, 0.4]} yLabel="fault probability" />
      {[[0, 0.1, 'release'], [1, 0.3, 'quarantine']].map(([g, p, kind]) => <g key={g}>
        <rect className={`dt-fill-${kind}`} opacity="0.75" x={s.sx(g + 0.25)} y={s.sy(p)} width={s.sx(0.5) - s.sx(0)} height={s.sy(0) - s.sy(p)} />
        <text x={s.sx(g + 0.5)} y={s.height - s.bottom + 17} textAnchor="middle">group {g + 1}</text>
      </g>)}
      <line className="dt-line dt-ref" x1={s.sx(0)} x2={s.sx(2)} y1={s.sy(0.2)} y2={s.sy(0.2)} />
      <text x={s.sx(0.92)} y={s.sy(0.2) + 16} textAnchor="end" className="dt-small">score .2 for all</text>
      <line className="dt-line dt-cmp" x1={s.sx(0)} x2={s.sx(2)} y1={s.sy(0.25)} y2={s.sy(0.25)} />
      <text x={s.sx(0.05)} y={s.sy(0.25) - 6} className="dt-small">threshold .25</text>
    </Panel>
  </Drawing>;
}

// DT11b: a probability report is a decision; both proper losses are minimized at the truth.
export function ProprietyDrawing() {
  const p = 0.1;
  const brier = q => p * (1 - q) ** 2 + (1 - p) * q ** 2;
  const logLoss = q => -(p * Math.log(q) + (1 - p) * Math.log(1 - q));
  const panels = [
    { name: 'expected Brier loss', fn: brier, y: [0.08, 0.2], ticks: [0.08, 0.14, 0.2] },
    { name: 'expected log loss (nats)', fn: logLoss, y: [0.3, 0.6], ticks: [0.3, 0.45, 0.6] },
  ];
  return <Drawing id="DT11b" label="Expected Brier and log loss as functions of the reported probability when the true probability is .1"
    caption={<>True fault probability .1. Each curve is the expected loss of reporting p̂. Brier is .0925, .09, .10 and .13 at p̂ = .05, .1, .2 and .3; log loss is .3457, .3251, .3618 and .4414 nats. Both are lowest at the truth (amber point), which is what makes them proper. The extra log loss at p̂ = .2 is .0367 nats, the Bernoulli KL divergence from .1 to .2.</>}>
    {panels.map(panel => {
      const s = scales({ width: 260, height: 200, left: 44, right: 10, top: 24, bottom: 40, x: [0.02, 0.4], y: panel.y });
      const pts = Array.from({ length: 120 }, (_, i) => 0.02 + 0.38 * i / 119);
      return <Panel key={panel.name} s={s} label={panel.name}>
        <Axes s={s} xTicks={[0.1, 0.2, 0.3, 0.4]} yTicks={panel.ticks} xLabel="reported p̂" yLabel={panel.name} />
        <path className="dt-line dt-ref" d={pts.map((q, i) => `${i ? 'L' : 'M'}${s.sx(q).toFixed(1)},${s.sy(Math.min(panel.fn(q), panel.y[1])).toFixed(1)}`).join(' ')} />
        <circle className="dt-fill-amber" cx={s.sx(0.1)} cy={s.sy(panel.fn(0.1))} r="5" />
      </Panel>;
    })}
  </Drawing>;
}

// DT12: the time order of fitting, selecting and evaluating a threshold.
export function ValidationOrderDrawing() {
  const s = scales({ width: 460, height: 236, left: 20, right: 20, top: 56, bottom: 30, x: [0, 1], y: [0, 4] });
  const validation = [[0.05, 0], [0.1, 1], [0.2, 0], [0.2, 1], [0.4, 0], [0.8, 1]];
  const test = [[0.03, 0], [0.08, 0], [0.12, 1], [0.3, 0], [0.6, 1], [0.9, 0]];
  const stages = [['fit', 'scores'], ['choose', 'threshold'], ['freeze', 'rule'], ['test', 'once']];
  return <Drawing id="DT12" label="Four stages in order, then validation and test cases on a score line with the frozen threshold .10"
    caption="Top: the order of evidence. Below: six validation cases (faulty ones hatched) choose the threshold .10, which has validation total 50 among all candidates. Only after freezing it are the six test cases used: total 40 at .10 and 100 at the familiar .5, with 4 of 6 labels matched either way.">
    <Panel s={s} size="wide" label="Stage arrow and two score strips">
      {stages.map(([first, second], i) => <g key={first}>
        <rect className="dt-cell" x={20 + i * 112} y="6" width="98" height="42" />
        <text x={69 + i * 112} y="22" textAnchor="middle" className="dt-small">{first}</text>
        <text x={69 + i * 112} y="42" textAnchor="middle" className="dt-small">{second}</text>
        {i < 3 && <path className="dt-edge" d={`M${120 + i * 112},27 l8,0 m-4,-4 l4,4 l-4,4`} />}
      </g>)}
      {[['validation', validation, 2.6], ['test', test, 1.2]].map(([name, cases, row]) => <g key={name}>
        <line className="dt-axes" stroke="#4a4740" x1={s.sx(0)} x2={s.sx(1)} y1={s.sy(row)} y2={s.sy(row)} />
        <text x={s.sx(1)} y={s.sy(row) - 16} textAnchor="end" className="dt-small">{name}</text>
        {cases.map(([score, y], i) => <g key={i}>
          {y ? <rect className="dt-hatch" x={s.sx(score) - 6} y={s.sy(row) - 6 - (i % 2) * 2} width="12" height="12" /> : null}
          <rect className="dt-outline" x={s.sx(score) - 6} y={s.sy(row) - 6 - (i % 2) * 2} width="12" height="12" />
        </g>)}
      </g>)}
      <line className="dt-line dt-result" x1={s.sx(0.1)} x2={s.sx(0.1)} y1={s.sy(3.2)} y2={s.sy(0.6)} />
      <text x={s.sx(0.1) + 5} y={s.sy(0.45)} className="dt-small">frozen .10</text>
      <line className="dt-line dt-cmp" x1={s.sx(0.5)} x2={s.sx(0.5)} y1={s.sy(1.8)} y2={s.sy(0.6)} />
      <text x={s.sx(0.5) + 5} y={s.sy(0.45)} className="dt-small">.5</text>
      {[0, 1].map(t => <text key={t} x={s.sx(t)} y={s.sy(1.2) + 22} textAnchor="middle" className="dt-small">{fmt(t)}</text>)}
    </Panel>
  </Drawing>;
}

// DT14: expected value of the test's information and of perfect information across priors.
export function InformationCurveDrawing() {
  const s = scales({ width: 400, height: 230, left: 44, right: 16, top: 24, bottom: 42, x: [0, 0.6], y: [0, 9] });
  const pts = Array.from({ length: 241 }, (_, i) => 0.6 * i / 240);
  const evsi = pts.map(p => [p, informationValue(p).value]);
  const evpi = pts.map(p => [p, informationValue(p).perfectValue]);
  const path = rows => rows.map(([x, y], i) => `${i ? 'L' : 'M'}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`).join(' ');
  return <Drawing id="DT14" label="Value of the test and of perfect information across prior fault probabilities"
    caption="Solid amber: the value of the actual test (sensitivity .8, false-positive rate .1) before paying for it. It is exactly zero for priors up to 1/57 and from 9/23 upward, because there both results lead to the same action, and it peaks at 49/8 when the prior sits on the decision threshold 1/8. Dashed: perfect information, also highest at 1/8 (35/4) and never below the test's value.">
    <Panel s={s} label="Two curves against the prior">
      <Axes s={s} xTicks={[0, 0.125, 9 / 23, 0.6]} xFormat={t => (t === 0.125 ? '1/8' : t === 9 / 23 ? '9/23' : fmt(t))} yTicks={[0, 3, 6, 9]} xLabel="prior fault probability" yLabel="value before price" />
      <line className="dt-axes-tick" x1={s.sx(1 / 57)} x2={s.sx(1 / 57)} y1={s.sy(0)} y2={s.sy(0) + 4} />
      <line className="dt-guide" x1={s.sx(1 / 57)} x2={s.sx(1 / 57)} y1={s.sy(0)} y2={s.sy(4.6)} />
      <text x={s.sx(1 / 57) - 2} y={s.sy(5)} className="dt-small">1/57</text>
      <path className="dt-line dt-cmp" d={path(evpi)} />
      <path className="dt-line dt-result" d={path(evsi)} />
      <line className="dt-guide" x1={s.sx(0.125)} x2={s.sx(0.125)} y1={s.sy(0)} y2={s.sy(9)} />
      <text x={s.sx(0.27)} y={s.sy(7.9)} className="dt-small">perfect information</text>
      <text x={s.sx(0.3)} y={s.sy(4.2)} className="dt-small">the test</text>
    </Panel>
  </Drawing>;
}

// DT15: untreated (reference) and treated (comparison) failure probabilities in two groups.
export function InterventionDrawing() {
  const s = scales({ width: 360, height: 220, left: 40, right: 16, top: 22, bottom: 40, x: [0, 2], y: [0, 1] });
  const groups = [['G₁', 0.8, 0.75, -3.5], ['G₂', 0.3, 0.05, 6.5]];
  return <Drawing id="DT15" label="Paired failure probabilities without and with the intervention for groups G1 and G2"
    caption={<>Pale bars: failure probability without the intervention. Dashed bars: with it. The gap is the reduction the action buys: .05 in G₁ and .25 in G₂. With an avoided failure worth 50 and an action cost of 6, the net benefit is 50 × .05 − 6 = −3.5 for G₁ and 50 × .25 − 6 = 6.5 for G₂ (amber). G₁ has the higher untreated risk, but G₂ gains more from acting.</>}>
    <Panel s={s} label="Two pairs of bars">
      <Axes s={s} xTicks={[]} yTicks={[0, 0.5, 1]} yLabel="failure probability" />
      {groups.map(([name, untreated, treated, net], g) => <g key={name}>
        <rect className="dt-fill-ref" opacity="0.7" x={s.sx(g + 0.12)} y={s.sy(untreated)} width={s.sx(0.32) - s.sx(0)} height={s.sy(0) - s.sy(untreated)} />
        <rect className="dt-line dt-cmp" fill="none" x={s.sx(g + 0.5)} y={s.sy(treated)} width={s.sx(0.32) - s.sx(0)} height={s.sy(0) - s.sy(treated)} />
        <text x={s.sx(g + 0.5)} y={s.height - s.bottom + 17} textAnchor="middle">{name}</text>
        <text x={s.sx(g + 0.5)} y={s.sy(untreated) - 8} textAnchor="middle" className={g === 1 ? 'dt-strong dt-text-amber' : 'dt-strong'}>net {fmt(net)}</text>
      </g>)}
    </Panel>
  </Drawing>;
}

// DT16: an ambiguity interval against the threshold, and the KL-ball version.
export function AmbiguityDrawing() {
  const s = scales({ width: 380, height: 150, left: 34, right: 40, top: 34, bottom: 40, x: [0, 0.25], y: [0, 1] });
  const marks = [[0.08, 'P₀: .08'], [0.125, '1/8'], [0.18, '.18']];
  return <Drawing id="DT16" label="Fault probability known only to lie in [.08, .18], compared with the threshold 1/8"
    caption="The probability is known only to lie between .08 and .18 (amber band). Release's expected loss runs from 6.4 to 14.4 across that band, while quarantine's stays 10. Part of the band lies above the threshold 1/8, so the worst case favours quarantine. The dashed tick marks the far end of a different ambiguity set, the probabilities within KL distance .05 nats of .08 (about .178), described in the deeper note below.">
    <Panel s={s} size="wide" label="Probability line with interval and threshold">
      <line className="dt-edge" x1={s.sx(0)} x2={s.sx(0.25)} y1={s.sy(0.5)} y2={s.sy(0.5)} />
      <rect className="dt-fill-amber" opacity="0.35" x={s.sx(0.08)} y={s.sy(0.5) - 8} width={s.sx(0.18) - s.sx(0.08)} height="16" />
      <line className="dt-line dt-ref" x1={s.sx(0.125)} x2={s.sx(0.125)} y1={s.sy(0.5) - 22} y2={s.sy(0.5) + 22} />
      {/* The KL-ball end (.178) sits just inside the interval end .18, so its tick rises above the band with its own label. */}
      <line className="dt-line dt-cmp" x1={s.sx(0.178249)} x2={s.sx(0.178249)} y1={s.sy(0.5) - 10} y2={s.sy(0.5) - 24} />
      <text x={s.sx(0.178249) - 4} y={s.sy(0.5) - 30} className="dt-small">KL-ball end .178</text>
      {marks.map(([x, label], i) => <text key={label} x={s.sx(x)} y={s.sy(0.5) + (i === 1 ? -28 : 40)} textAnchor="middle">{label}</text>)}
      {[0, 0.25].map(t => <text key={t} x={s.sx(t)} y={s.sy(0.5) + 4} dx={t ? 6 : -6} textAnchor={t ? 'start' : 'end'} className="dt-small">{fmt(t)}</text>)}
    </Panel>
  </Drawing>;
}

// DT17: from losses to regrets by subtracting each state's best loss.
export function RegretDrawing() {
  const s = { width: 440, height: 170 };
  const grids = [
    { title: 'loss', rows: [[0, 10], [6, 7]], worstCol: [1, 1], x: 40 },
    { title: 'regret', rows: [[0, 3], [6, 0]], worstCol: [1, 0], x: 270 },
  ];
  return <Drawing id="DT17" label="Loss grid for actions a1 and a2 turned into a regret grid"
    caption={<>Left: losses of actions a₁ = (0, 10) and a₂ = (6, 7) in two states. The best loss in each state is 0 and 7. Subtracting them gives the regret grid on the right. Ringed cells are each action's worst case: the worst losses 10 and 7 favour a₂, while the worst regrets 3 and 6 favour a₁.</>}>
    <Panel s={s} size="wide" label="Two two-by-two grids">
      {grids.map(grid => <g key={grid.title}>
        <text x={grid.x + 80} y="20" textAnchor="middle" className="dt-small">{grid.title}</text>
        {grid.rows.map((row, r) => <g key={r}>
          <text x={grid.x - 8} y={58 + r * 54} textAnchor="end">a{r ? '₂' : '₁'}</text>
          {row.map((v, c) => <g key={c}>
            <rect className="dt-cell" x={grid.x + c * 80} y={32 + r * 54} width="76" height="46" />
            <text x={grid.x + 38 + c * 80} y={61 + r * 54} textAnchor="middle" className="dt-strong">{v}</text>
            {grid.worstCol[r] === c && <circle className="dt-selected" cx={grid.x + 38 + c * 80} cy={56 + r * 54} r="17" />}
          </g>)}
        </g>)}
        <text x={grid.x + 38} y="162" textAnchor="middle" className="dt-small">state 1</text>
        <text x={grid.x + 118} y="162" textAnchor="middle" className="dt-small">state 2</text>
      </g>)}
      <path className="dt-edge" d="M205,90 l40,0 m-6,-6 l6,6 l-6,6" />
      <text x="225" y="77" textAnchor="middle" className="dt-small">− (0, 7)</text>
    </Panel>
  </Drawing>;
}

// DT20: the Allais lotteries as probability strips sharing an 89% slice.
export function AllaisDrawing() {
  // Outcomes in millions: 0, 1, 5. Strips: 1% | 10% | 89%. The 10% and 89% slices are drawn to scale;
  // the 1% slice is widened to a minimum readable cell so its prize can sit inside it.
  const lotteries = [
    ['1A', [1, 1, 1]], ['1B', [0, 5, 1]],
    ['2A', [1, 1, 0]], ['2B', [0, 5, 0]],
  ];
  const scale = 270;
  const widths = [28, 0.10 * scale, 0.89 * scale];
  const shares = ['1%', '10%', '89%'];
  const x0 = 40, top = 34, rowGap = 46;
  const lefts = widths.map((_, k) => x0 + widths.slice(0, k).reduce((a, b) => a + b, 0));
  const s = { width: x0 + widths.reduce((a, b) => a + b, 0) + 10, height: top + 4 * rowGap };
  return <Drawing id="DT20" label="Four Allais lotteries as strips: a 1% slice, a 10% slice and a shared 89% slice"
    caption="Each strip is one lottery, divided into slices of 1%, 10% and 89% probability, labelled with the prize in millions inside each slice. The 10% and 89% slices are drawn to scale; the 1% slice is widened so its prize can be read. Pairs 1 and 2 differ only in the 89% slice, which is the same within each pair (amber outline): 1 in pair 1, 0 in pair 2. The independence axiom says a shared slice cannot change which lottery you prefer, so 1A over 1B forces 2A over 2B. Many people choose 1A and 2B.">
    <Panel s={s} label="Four probability strips">
      {shares.map((share, k) => <text key={share} x={lefts[k] + widths[k] / 2} y={top - 9} textAnchor="middle" className="dt-small">{share}</text>)}
      {lotteries.map(([name, prizes], row) => {
        const y = top + row * rowGap;
        return <g key={name}>
          <text x={x0 - 8} y={y + 19} textAnchor="end">{name}</text>
          {prizes.map((prize, k) => <g key={k}>
            <rect className={k === 2 ? 'dt-fill-muted' : 'dt-cell'} opacity={k === 2 ? 0.3 : 1} x={lefts[k]} y={y} width={widths[k]} height="28" />
            <rect className="dt-outline" x={lefts[k]} y={y} width={widths[k]} height="28" />
            {k === 2 && <rect className="dt-selected" x={lefts[k]} y={y} width={widths[k]} height="28" />}
            <text x={lefts[k] + widths[k] / 2} y={y + 19} textAnchor="middle" className="dt-strong">{prize}</text>
          </g>)}
        </g>;
      })}
    </Panel>
  </Drawing>;
}

// DT03b: squared error as a parabola over the order q, resting on the floor Var(S).
export function SquaredErrorDrawing() {
  const s = scales({ width: 330, height: 230, left: 40, right: 50, top: 26, bottom: 40, x: [0, 12], y: [0, 80] });
  const mean = 4, variance = 16;
  const curve = Array.from({ length: 121 }, (_, i) => [i / 10, variance + (mean - i / 10) ** 2]);
  return <Drawing id="DT03b" label="Expected squared error of an order q: a parabola with floor 16 and its minimum at the mean 4"
    caption="Demand 0, 2 or 10 with probabilities .2, .5 and .3, as above. The curve is the expected squared error Var(S) + (μ − q)² of ordering q. It rests on the floor Var(S) = 16 (dotted), which no order can remove, and touches it only at the mean μ = 4 (amber). At q = 10 the curve stands (4 − 10)² = 36 above the floor (dashed bracket), so the expected squared error there is 52. The asymmetric cost in the next lab is built from straight pieces instead, so its minimum sits at a corner, on one of the demand values.">
    <Panel s={s} label="Parabola over the order quantity">
      <Axes s={s} xTicks={[0, 2, 4, 10]} yTicks={[0, 16, 40, 80]} xLabel="order quantity q" yLabel="E[(S − q)²]" />
      <line className="dt-guide" x1={s.sx(0)} x2={s.sx(12)} y1={s.sy(variance)} y2={s.sy(variance)} />
      <path className="dt-line dt-ref" d={curve.map(([x, y], i) => `${i ? 'L' : 'M'}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`).join(' ')} />
      <line className="dt-line dt-cmp" x1={s.sx(10)} x2={s.sx(10)} y1={s.sy(variance)} y2={s.sy(52)} />
      <text x={s.sx(10) + 6} y={s.sy(36)}>(μ − q)²</text>
      <text x={s.sx(10) + 6} y={s.sy(36) + 20} className="dt-small">= 36</text>
      <circle className="dt-fill-amber" cx={s.sx(mean)} cy={s.sy(variance)} r="5" />
      <text x={s.sx(mean)} y={s.sy(variance) - 12} textAnchor="middle" className="dt-text-amber">q = μ = 4</text>
      <text x={s.sx(12)} y={s.sy(variance) + 20} textAnchor="end" className="dt-small">floor Var(S) = 16</text>
    </Panel>
  </Drawing>;
}

// DT12b: label shift and class weights as shifts on a log-odds line (likelihood ratio 4, threshold 1/8).
export function OddsShiftDrawing() {
  const logit = p => Math.log(p / (1 - p));
  const s = scales({ width: 340, height: 250, left: 22, right: 18, top: 20, bottom: 20, x: [-4.2, 0.4], y: [0, 1] });
  const threshold = logit(1 / 8);
  const rows = [
    { y: 62, prior: 0.1, priorLabel: 'prior .1', post: 4 / 13, postLabel: '4/13', kind: 'quarantine', anchor: 'end' },
    { y: 132, prior: 0.02, priorLabel: 'prior .02', post: 4 / 53, postLabel: '4/53', kind: 'release', anchor: 'start' },
  ];
  const axisY = 178, weightedY = 226;
  const shift = Math.log(7);
  return <Drawing id="DT12b" label="Log-odds line: likelihood ratio 4 moves priors .1 and .02 by the same step; only the first crosses the threshold 1/8. A weighted scale with γ = 7 puts its .5 on the true 1/8."
    caption="Positions are log-odds, so multiplying the odds is a fixed step to the right. Evidence with likelihood ratio 4 moves both priors by the same step (arrows). From prior .1 it reaches 4/13 ≈ .31, past the threshold 1/8, so quarantine (rose square); from prior .02 it reaches only 4/53 ≈ .075, so release (lavender circle). Bottom: training with class weight γ = 7 multiplies every odds by 7, shifting the whole scale. Its default .5 then sits over the true 1/8 (dashed connector).">
    <Panel s={s} label="Two odds shifts and a weighted scale">
      <line className="dt-line dt-ref" x1={s.sx(threshold)} x2={s.sx(threshold)} y1="24" y2={axisY} />
      <text x={s.sx(threshold) + 6} y="20" className="dt-small">threshold 1/8</text>
      {rows.map(row => {
        const a = s.sx(logit(row.prior)), b = s.sx(logit(row.post));
        return <g key={row.priorLabel}>
          <path className="dt-edge" d={`M${a.toFixed(1)},${row.y} H${(b - 12).toFixed(1)} m-6,-5 l6,5 l-6,5`} />
          <circle className="dt-fill-ref" cx={a} cy={row.y} r="4" />
          <text x={row.anchor === 'end' ? a + 4 : a - 4} y={row.y - 14} textAnchor={row.anchor}>{row.priorLabel}</text>
          <text x={(a + b) / 2} y={row.y + 22} textAnchor="middle" className="dt-small">× 4</text>
          <Marker kind={row.kind} x={b} y={row.y} r={6} />
          <text x={b} y={row.y - 14} textAnchor="middle" className="dt-strong">{row.postLabel}</text>
        </g>;
      })}
      <g className="dt-axes">
        <line x1={s.sx(-4.2)} x2={s.sx(0.4)} y1={axisY} y2={axisY} />
        {[[0.02, '.02'], [1 / 8, '1/8'], [0.5, '.5']].map(([p, label]) => <g key={label}>
          <line x1={s.sx(logit(p))} x2={s.sx(logit(p))} y1={axisY} y2={axisY + 5} />
          <text x={s.sx(logit(p))} y={axisY + 18} textAnchor="middle">{label}</text>
        </g>)}
        <line x1={s.sx(-4.2)} x2={s.sx(0.4)} y1={weightedY} y2={weightedY} />
        <line x1={s.sx(-shift)} x2={s.sx(-shift)} y1={weightedY} y2={weightedY + 5} />
        <text x={s.sx(-shift)} y={weightedY + 18} textAnchor="middle">.5</text>
      </g>
      <text x={s.sx(0.4)} y={axisY - 6} textAnchor="end" className="dt-small">true probability</text>
      <text x={s.sx(0.4)} y={weightedY - 6} textAnchor="end" className="dt-small">weighted, γ = 7</text>
      <line className="dt-line dt-cmp" x1={s.sx(-shift)} x2={s.sx(-shift)} y1={axisY + 24} y2={weightedY - 2} />
    </Panel>
  </Drawing>;
}
