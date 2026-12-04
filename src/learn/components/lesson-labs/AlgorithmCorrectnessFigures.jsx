import { useId } from 'react';
import './algorithm-correctness-figures.css';

/* Drawing vocabulary for Algorithm Correctness, Loop Invariants & Termination: see algorithm-correctness-figures.css. */
const MARK = { sand: '#b8a988', amber: '#eec06a', rose: '#ee9f8d' };
export const fmt = value => (value < 0 ? `−${-value}` : `${value}`);
const safeId = raw => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export function Markers({ id }) {
  return <defs>{Object.entries(MARK).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}</defs>;
}

export function Arrow({ id, d, hue = 'sand', dashed = false, head = true }) {
  return <path d={d} className={`ac-arrow is-${hue}${dashed ? ' is-dashed' : ''}`} markerEnd={head ? `url(#${id}-${hue})` : undefined} />;
}

/** An SVG in viewBox units; it scales with the column but never past 26em per 360 units. */
export function Drawing({ w, h, label, children }) {
  return <svg className="ac-svg" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${(w / 360) * 26}em` }} role="img" aria-label={label}>{children}</svg>;
}

export const tagWidth = text => String(text).length * 7.8 + 14;
/** A pointer tag centred on cx (kept inside [0, W]); its line drops from the tag to toY at x = cx. */
export function Tag({ cx, y, text, hue = 'amber', toY = null, h = 20, W = 350 }) {
  const w = tagWidth(text);
  const x = Math.min(Math.max(cx, w / 2 + 1), W - w / 2 - 1);
  return <g className={`ac-tag${hue === 'amber' ? '' : ` is-${hue}`}`}>
    {toY !== null && toY > y + h && <line x1={cx} y1={y + h} x2={cx} y2={toY} />}
    <rect x={x - w / 2} y={y} width={w} height={h} rx="3" />
    <text x={x} y={y + h / 2 + 4.5} textAnchor="middle" className="t13 is-bold">{text}</text>
  </g>;
}

/** One array cell: value in bold, optional small second line, optional amber "?" in the corner. */
export function Cell({ x, y, w = 32, h = 40, value, sub, hue = '', state = '', mark = '' }) {
  const faded = state === 'proved' || state === 'stale';
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" className={`ac-cell${state ? ` is-${state}` : ''}${hue ? ` hue-${hue}` : ''}`} />
    {value !== undefined && <text x={x + w / 2 - (mark ? 4 : 0)} y={sub !== undefined ? y + 19 : y + h / 2 + 6} textAnchor="middle" className={`t16 is-bold${faded ? ' is-faint' : ''}`}>{value}</text>}
    {sub !== undefined && <text x={x + w / 2} y={y + h - 6} textAnchor="middle" className={`t13 ${hue ? `is-${hue}` : 'is-dim'}`}>{sub}</text>}
    {mark && <text x={x + w - 6} y={y + 15} textAnchor="middle" className="t13 is-bold is-amber">{mark}</text>}
  </g>;
}

/** Brackets under cells; labels that would collide drop to a lower line. */
export function layoutRegions(regions, W) {
  const tiers = [];
  let maxTier = 0;
  const items = regions.filter(region => region.x2 > region.x1).map(region => {
    const width = String(region.text).length * 7.4;
    const centre = (region.x1 + region.x2) / 2;
    const left = Math.min(Math.max(centre - width / 2, 2), W - 2 - width);
    let tier = 0;
    while ((tiers[tier] || []).some(([a, b]) => left < b + 8 && left + width > a - 8)) tier++;
    (tiers[tier] ||= []).push([left, left + width]);
    maxTier = Math.max(maxTier, tier);
    return { ...region, labelX: left + width / 2, tier };
  });
  return { items, maxTier };
}
export function Regions({ layout, y }) {
  return <g>{layout.items.map((region, index) => <g key={index}>
    <path d={`M${region.x1 + 2} ${y} V${y + 6} H${region.x2 - 2} V${y}`} className={`ac-bracket${region.style ? ` is-${region.style}` : ''}`} />
    <text x={region.labelX} y={y + 21 + region.tier * 16} textAnchor="middle" className={`t13 ${region.style === 'rose' ? 'is-rose' : region.style === 'dashed' ? 'is-faint' : 'is-dim'}`}>{region.text}</text>
  </g>)}</g>;
}

/* Shared strip geometry: cells 32 wide on a 36-unit pitch; a boundary k sits in the gap before cell k. */
export const PITCH = 36;
export const cellLeft = (k, x0 = 32) => x0 + k * PITCH;
export const gapX = (k, x0 = 32) => x0 + k * PITCH - 2;

/** The linear-search invariant as an array diagram: tag i on the boundary, [0, i) rejected, [i, n) unknown. */
export function SearchStrip({ values, target, index, current = null, label }) {
  const n = values.length;
  const W = 350;
  const cellY = 40;
  const prefixHasTarget = values.slice(0, index).includes(target);
  const layout = layoutRegions([
    { x1: gapX(0), x2: gapX(index), text: `[0, ${index}): no ${fmt(target)}`, style: prefixHasTarget ? 'rose' : 'dashed' },
    { x1: gapX(index), x2: gapX(n), text: `[${index}, ${n}): unknown` }
  ], W);
  const height = cellY + 85 + layout.maxTier * 16 + 8;
  return <Drawing w={W} h={height} label={label}>
    {values.map((value, k) => {
      const state = k < index ? (value === target ? 'missed' : 'proved') : (k === current ? 'active' : '');
      return <Cell key={k} x={cellLeft(k)} y={cellY} value={fmt(value)} state={state} />;
    })}
    {values.map((_, k) => <text key={k} x={cellLeft(k) + 16} y={cellY + 56} textAnchor="middle" className="t13 is-faint">{k}</text>)}
    <line x1={gapX(index)} y1={cellY - 4} x2={gapX(index)} y2={cellY + 44} className="ac-tick is-amber" />
    <Tag cx={gapX(index)} y={6} text={`i = ${index}`} toY={cellY - 4} W={W} />
    {n === 0 ? <text x={gapX(0) + 12} y={cellY + 26} className="t13 is-dim">empty list: both regions are empty</text> : <Regions layout={layout} y={cellY + 64} />}
  </Drawing>;
}

/** §2: the invariant drawn on [4, 9, 2, 9] at three boundary states. */
export function InvariantArrayFigure() {
  const values = [4, 9, 2, 9];
  return <figure className="ac-figure" aria-label="The search invariant drawn as an array split at the boundary i">
    <p className="ac-panel-title">i = 0: nothing has been examined</p>
    <SearchStrip values={values} target={9} index={0} label="Cells 4, 9, 2, 9 at indices 0 to 3. The boundary i = 0 sits before index 0, so the region [0, 0) of rejected positions is empty and all four positions are unknown." />
    <p className="ac-panel-note">Continuing step: 4 ≠ 9, so the boundary moves one cell right and the claim holds again.</p>
    <p className="ac-panel-title">i = 1: position 0 is rejected</p>
    <SearchStrip values={values} target={9} index={1} label="The boundary i = 1 sits between index 0 and index 1. Index 0, holding 4, is dashed: the region [0, 1) contains no 9. Indices 1 to 3 are unknown." />
    <p className="ac-panel-title">i = 1 and a[1] = 9: return 1</p>
    <SearchStrip values={values} target={9} index={1} current={1} label="The same boundary i = 1, with the cell at index 1 outlined in amber because it holds 9. Nothing before it is a 9, so 1 is the first match." />
    <figcaption>The amber tick is the boundary i, with its tag above it. The dashed cells left of it form the region [0, i), and the claim says none of them holds 9. Everything from i onward is still unknown. A continuing step moves the boundary one cell right. The claim survives the move because the one cell that changed regions was just compared and was not 9.</figcaption>
  </figure>;
}

/** §2: the loop as a control-flow graph, each edge labelled with its proof obligation. */
export function LoopFlowFigure() {
  const id = safeId(useId());
  return <figure className="ac-figure" aria-label="Control flow of the search loop with its proof obligations">
    <Drawing w={340} h={378} label="Flow graph. The box i ← 0 leads, along the edge labelled Initialize, to the loop head I, where the invariant 0 ≤ i ≤ n and no target in [0, i) is claimed. From I the guard i < n is tested. Its false edge, labelled Exit: guard false, leads to return −1. Its true edge leads to the test a[i] = t. The yes edge, labelled Exit: match, leads to return i. The no edge leads to the box i ← i + 1, and an edge labelled Preserve returns from that box to the loop head. Below that box: the variant n − i falls by 1.">
      <Markers id={id} />
      <rect x="50" y="8" width="100" height="30" rx="4" className="ac-node" />
      <text x="100" y="28" textAnchor="middle" className="t14 is-code">i ← 0</text>
      <Arrow id={id} d="M100 38 V68" hue="amber" />
      <text x="108" y="58" className="t13 is-bold is-amber">Initialize</text>
      <circle cx="100" cy="90" r="20" className="ac-node is-amber" />
      <text x="100" y="96" textAnchor="middle" className="t16 is-bold is-amber">I</text>
      <text x="130" y="86" className="t13 is-dim">I: 0 ≤ i ≤ n, and no</text>
      <text x="130" y="102" className="t13 is-dim">target in [0, i)</text>
      <Arrow id={id} d="M100 110 V140" />
      <path d="M100 142 L146 170 L100 198 L54 170 Z" className="ac-node" />
      <text x="100" y="175" textAnchor="middle" className="t14 is-code">i &lt; n?</text>
      <Arrow id={id} d="M146 170 H198" />
      <text x="152" y="162" className="t13 is-dim">false</text>
      <rect x="200" y="155" width="100" height="30" rx="4" className="ac-node is-exit" />
      <text x="250" y="175" textAnchor="middle" className="t14 is-code">return −1</text>
      <text x="250" y="203" textAnchor="middle" className="t13 is-bold is-amber">Exit: guard false</text>
      <Arrow id={id} d="M100 198 V226" />
      <text x="108" y="217" className="t13 is-dim">true</text>
      <path d="M100 228 L156 258 L100 288 L44 258 Z" className="ac-node" />
      <text x="100" y="263" textAnchor="middle" className="t14 is-code">a[i] = t?</text>
      <Arrow id={id} d="M156 258 H198" />
      <text x="162" y="250" className="t13 is-dim">yes</text>
      <rect x="200" y="243" width="100" height="30" rx="4" className="ac-node is-exit" />
      <text x="250" y="263" textAnchor="middle" className="t14 is-code">return i</text>
      <text x="250" y="291" textAnchor="middle" className="t13 is-bold is-amber">Exit: match</text>
      <Arrow id={id} d="M100 288 V316" />
      <text x="108" y="307" className="t13 is-dim">no</text>
      <rect x="50" y="318" width="100" height="30" rx="4" className="ac-node" />
      <text x="100" y="338" textAnchor="middle" className="t14 is-code">i ← i + 1</text>
      <Arrow id={id} d="M50 333 H16 V90 H78" hue="amber" />
      <text x="22" y="214" className="t13 is-bold is-amber">Preserve</text>
      <text x="100" y="368" textAnchor="middle" className="t13 is-dim">variant n − i falls by 1</text>
    </Drawing>
    <figcaption>The circle I marks the point just before each guard test, where the invariant is claimed. Amber labels name what must be proved along each edge. Initialization enters the loop head. Preservation follows the edge that returns to it from i ← i + 1. The loop has two exits, and each one needs its own argument.</figcaption>
  </figure>;
}

/** §3: a swap needs the old value; boxes show each variable after each assignment. */
function AssignmentPanel({ title, rows, names, notes = [], label }) {
  const boxX = [140, 206, 272];
  const hue = { 3: 'blue', 8: 'rose' };
  const height = 22 + rows.length * 44;
  return <>
    <p className="ac-panel-title">{title}</p>
    <Drawing w={340} h={height} label={label}>
      {names.map((name, k) => <text key={name} x={boxX[k] + 28} y="14" textAnchor="middle" className="t13 is-dim is-code">{name}</text>)}
      {rows.map((row, r) => {
        const y = 22 + r * 44;
        return <g key={r}>
          <text x="0" y={y + 22} className="t13 is-code">{row.code}</text>
          {row.values.map((value, k) => value === null
            ? <Cell key={k} x={boxX[k]} y={y} w={56} h={34} state="empty" />
            : <g key={k}>
              <rect x={boxX[k]} y={y} width="56" height="34" rx="3" className={`ac-cell${row.written === k ? ' is-active' : ''}`} />
              <text x={boxX[k] + 28} y={y + 23} textAnchor="middle" className={`t16 is-bold is-${hue[value]}`}>{value}</text>
            </g>)}
          {notes[r] && <text x="272" y={y + 22} className="t13 is-bold is-rose">{notes[r]}</text>}
        </g>;
      })}
    </Drawing>
  </>;
}
export function AssignmentHistoryFigure() {
  return <figure className="ac-figure" aria-label="Old-value dependency in a swap">
    <AssignmentPanel title="Faulty overwrite" names={['left', 'right']} rows={[
      { code: 'start', values: [3, 8] },
      { code: 'left ← right', values: [8, 8], written: 0 },
      { code: 'right ← left', values: [8, 8], written: 1 }
    ]} notes={['', '3 lost', 'both 8']} label="Faulty overwrite. Start: left 3, right 8. After left ← right: left 8, right 8, and no variable holds 3. After right ← left: left 8, right 8." />
    <AssignmentPanel title="Save before replacing" names={['left', 'right', 'saved']} rows={[
      { code: 'start', values: [3, 8, null] },
      { code: 'saved ← left', values: [3, 8, 3], written: 2 },
      { code: 'left ← right', values: [8, 8, 3], written: 0 },
      { code: 'right ← saved', values: [8, 3, 3], written: 1 }
    ]} label="Save before replacing. Start: left 3, right 8, saved empty. After saved ← left: saved 3. After left ← right: left 8, right 8, saved 3. After right ← saved: left 8, right 3, saved 3." />
    <figcaption>Each row shows every variable after the statement on its left; the amber box is the one just written. The blue 3 and rose 8 are the two original values. In the faulty version the blue 3 disappears after the first assignment, so the second assignment can only copy 8. Saving 3 first keeps a copy alive until right needs it.</figcaption>
  </figure>;
}

/** The four-region partition: tags low, middle, high on boundaries; brackets name the regions. */
export function PartitionRow({ cells, low, middle, high, label, W = 350 }) {
  const n = cells.length;
  const cellY = 86;
  const tiers = { high: 0, middle: 1, low: 2 };
  const hues = { low: 'amber', middle: 'blue', high: 'sand' };
  const bounds = { low, middle, high };
  const tagTop = name => cellY - 28 - tiers[name] * 24;
  const lineEnd = name => {
    const below = Object.keys(tiers).filter(other => tiers[other] < tiers[name] && bounds[other] === bounds[name]);
    return below.length ? Math.min(...below.map(other => tagTop(other))) : cellY - 4;
  };
  const region = index => (index < low ? 0 : index < middle ? 1 : index < high ? 'unknown' : 2);
  const layout = layoutRegions([
    { x1: gapX(0), x2: gapX(low), text: '0s' },
    { x1: gapX(low), x2: gapX(middle), text: '1s' },
    { x1: gapX(middle), x2: gapX(high), text: 'unknown' },
    { x1: gapX(high), x2: gapX(n), text: '2s' }
  ], W);
  const height = cellY + 85 + layout.maxTier * 16 + 8;
  return <Drawing w={W} h={height} label={label}>
    {cells.map((cell, k) => {
      const claimed = region(k);
      const wrong = claimed !== 'unknown' && cell.value !== claimed;
      const state = wrong ? 'missed' : cell.active ? 'active' : claimed === 'unknown' ? '' : 'output';
      return <Cell key={k} x={cellLeft(k)} y={cellY} value={cell.value} sub={cell.sub} hue={cell.hue || ''} state={state} mark={cell.mark || ''} />;
    })}
    {cells.map((_, k) => <text key={k} x={cellLeft(k) + 16} y={cellY + 56} textAnchor="middle" className="t13 is-faint">{k}</text>)}
    {['low', 'middle', 'high'].map(name => <line key={`t-${name}`} x1={gapX(bounds[name])} y1={cellY - 4} x2={gapX(bounds[name])} y2={cellY + 44} className={`ac-tick is-${hues[name]}`} />)}
    {['high', 'middle', 'low'].map(name => <Tag key={name} cx={gapX(bounds[name])} y={tagTop(name)} text={name} hue={hues[name]} toY={lineEnd(name)} W={W} />)}
    {n === 0 ? <text x={gapX(0) + 12} y={cellY + 26} className="t13 is-dim">empty list: every region is empty</text> : <Regions layout={layout} y={cellY + 64} />}
  </Drawing>;
}
/** Cells labelled by original occurrence #k; hue and mark follow the occurrence, not the position. */
const occ = (values, origins, hues = {}, marks = {}) => values.map((value, k) => ({ value, sub: `#${origins[k]}`, hue: hues[origins[k]], mark: marks[origins[k]] }));
const SIX = [0, 1, 2, 3, 4, 5];
export function PartitionRegionsFigure() {
  return <figure className="ac-figure" aria-label="Four regions of the partition separated by low, middle and high">
    <PartitionRow cells={occ([0, 1, 1, 2, 0, 2], SIX)} low={1} middle={3} high={5} label="Six cells 0, 1, 1, 2, 0, 2 at indices 0 to 5. Tag low sits on the boundary before index 1, middle before index 3 and high before index 5. Brackets name the regions: 0s is index 0, 1s is indices 1 and 2, unknown is indices 3 and 4, and 2s is index 5." />
    <figcaption>Three boundary tags split one array into four regions. Filled cells are classified, so the region a cell sits in is a claim about its value. The plain cells between middle and high have not been examined yet, so the 2 and the 0 there are not claimed to be anything. Each region is half-open: it includes the cell right of its left tag and stops before its right tag.</figcaption>
  </figure>;
}
export function PartitionCasesFigure() {
  return <figure className="ac-figure" aria-label="The three partition updates as before and after pairs">
    <p className="ac-panel-title">a[middle] is 0: swap with a[low], then advance low and middle</p>
    <PartitionRow cells={occ([0, 1, 1, 0, 2, 2], SIX, { 1: 'rose', 3: 'blue' })} low={1} middle={3} high={4} label="Before: cells 0, 1, 1, 0, 2, 2 with low 1, middle 3, high 4. The 0 at index 3 is blue, the 1 at index 1 is rose." />
    <PartitionRow cells={occ([0, 0, 1, 1, 2, 2], [0, 3, 2, 1, 4, 5], { 1: 'rose', 3: 'blue' })} low={2} middle={4} high={4} label="After: cells 0, 0, 1, 1, 2, 2 with low 2, middle 4 and high 4. The blue 0 moved to index 1 and the rose 1 moved to index 3, the end of the 1s region." />
    <p className="ac-panel-title">a[middle] is 1: advance middle only</p>
    <PartitionRow cells={occ([0, 1, 1, 1, 2, 2], SIX, { 3: 'blue' })} low={1} middle={3} high={4} label="Before: cells 0, 1, 1, 1, 2, 2 with low 1, middle 3, high 4. The 1 at index 3 is blue." />
    <PartitionRow cells={occ([0, 1, 1, 1, 2, 2], SIX, { 3: 'blue' })} low={1} middle={4} high={4} label="After: the same cells with middle 4. The blue 1 now lies in the 1s region." />
    <p className="ac-panel-title">a[middle] is 2: decrement high, swap with a[high], keep middle</p>
    <PartitionRow cells={occ([0, 1, 1, 2, 0, 2], SIX, { 3: 'blue', 4: 'rose' })} low={1} middle={3} high={5} label="Before: cells 0, 1, 1, 2, 0, 2 with low 1, middle 3, high 5. The 2 at index 3 is blue, the 0 at index 4 is rose." />
    <PartitionRow cells={occ([0, 1, 1, 0, 2, 2], [0, 1, 2, 4, 3, 5], { 3: 'blue', 4: 'rose' }, { 4: '?' })} low={1} middle={3} high={4} label="After: cells 0, 1, 1, 0, 2, 2 with low 1, middle 3, high 4. The blue 2 moved to index 4 in the 2s region. The rose 0 came from the unknown region to index 3 and carries a question mark: it is still unexamined." />
    <figcaption>Blue and rose follow the two occurrences that move. In the first case the occurrence that leaves low is a known 1, so it may land at the end of the 1s region. In the last case the occurrence that arrives at middle came from the unknown region, marked ?, so middle must stay and classify it next. The state after the last update is the same as the state before the first one.</figcaption>
  </figure>;
}

/** §6: real halving never reaches 0; lexicographic pairs of natural numbers cannot descend forever. */
export function DescentFigure() {
  const id = safeId(useId());
  const X = value => 20 + 300 * value;
  const points = [1, 1 / 2, 1 / 4, 1 / 8, 1 / 16, 1 / 32];
  const P = (r, c) => [60 + c * 70, 30 + (2 - r) * 60];
  const path = [[2, 1], [2, 0], [1, 2], [1, 1]];
  return <figure className="ac-figure" aria-label="Strict real decrease versus lexicographic natural-number decrease">
    <p className="ac-panel-title">Positive exact reals: halving forever</p>
    <Drawing w={340} h={100} label="A number line from 0 to 1 with points at 1, 1/2, 1/4, 1/8, 1/16 and 1/32. Arrows jump from each point to the next. The point 0 is an open circle, and a note says every jump is shorter but none reaches 0.">
      <Markers id={id} />
      <line x1="20" y1="56" x2="330" y2="56" className="ac-axis" />
      {points.slice(0, 5).map((value, k) => <Arrow key={k} id={id} d={`M${X(value)} 50 C${X(value)} ${32 - 3 * (4 - k)} ${X(points[k + 1])} ${32 - 3 * (4 - k)} ${X(points[k + 1])} 50`} hue="amber" dashed />)}
      {points.map(value => <circle key={value} cx={X(value)} cy="56" r="3.6" className="ac-dot" />)}
      <circle cx={X(0)} cy="56" r="4" className="ac-dot is-open" />
      {[['1', 1], ['1/2', 1 / 2], ['1/4', 1 / 4], ['1/8', 1 / 8]].map(([text, value]) => <text key={text} x={X(value)} y="76" textAnchor="middle" className="t13">{text}</text>)}
      <text x={X(0)} y="76" textAnchor="middle" className="t13 is-dim">0</text>
      <text x="14" y="94" className="t13 is-dim">every jump is shorter; none reaches 0</text>
    </Drawing>
    <p className="ac-panel-title">Natural-number pairs, first coordinate compared first</p>
    <Drawing w={340} h={204} label="A three by three lattice of pairs (r, c) with r and c from 0 to 2. A path visits (2, 1), then (2, 0) by a cell step, then (1, 2) by an amber row drop in which c rises, then (1, 1) by a cell step.">
      <Markers id={id} />
      {[0, 1, 2].map(r => <text key={`r${r}`} x="14" y={P(r, 0)[1] + 5} className="t13 is-dim">r {r}</text>)}
      {[0, 1, 2].map(c => <text key={`c${c}`} x={P(0, c)[0]} y="174" textAnchor="middle" className="t13 is-dim">c {c}</text>)}
      <text x="130" y="196" textAnchor="middle" className="t13 is-faint">r rows left, c columns left</text>
      {[0, 1, 2].flatMap(r => [0, 1, 2].map(c => <circle key={`${r}${c}`} cx={P(r, c)[0]} cy={P(r, c)[1]} r="3.4" className="ac-dot is-faint" />))}
      {path.slice(0, -1).map(([r, c], k) => {
        const [r2, c2] = path[k + 1];
        const [x1, y1] = P(r, c);
        const [x2, y2] = P(r2, c2);
        const drop = r2 < r;
        const len = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / len;
        const uy = (y2 - y1) / len;
        return <Arrow key={k} id={id} d={`M${x1 + ux * 7} ${y1 + uy * 7} L${x2 - ux * 8} ${y2 - uy * 8}`} hue={drop ? 'amber' : 'sand'} />;
      })}
      {path.map(([r, c]) => <circle key={`p${r}${c}`} cx={P(r, c)[0]} cy={P(r, c)[1]} r="5" className={`ac-dot${r === 2 && c === 0 ? ' is-amber' : ''}`} />)}
      <text x={P(2, 1)[0]} y={P(2, 1)[1] - 12} textAnchor="middle" className="t13">(2, 1)</text>
      <text x={P(2, 0)[0]} y={P(2, 0)[1] - 12} textAnchor="middle" className="t13">(2, 0)</text>
      <text x={P(1, 2)[0]} y={P(1, 2)[1] + 22} textAnchor="middle" className="t13">(1, 2)</text>
      <text x={P(1, 1)[0]} y={P(1, 1)[1] + 22} textAnchor="middle" className="t13">(1, 1)</text>
      <text x="234" y="34" className="t13 is-dim">cell step:</text>
      <text x="234" y="50" className="t13 is-dim">c falls by 1</text>
      <text x="234" y="128" className="t13 is-bold is-amber">row drop:</text>
      <text x="234" y="144" className="t13 is-amber">r falls by 1,</text>
      <text x="234" y="160" className="t13 is-amber">c may reset up</text>
    </Drawing>
    <figcaption>In the upper drawing every jump is shorter than the last, and none of them lands on 0, so a loop guarded by x &gt; 0 that halves x never stops in exact arithmetic. In the lower drawing the amber row drop moves to a lower row even though c rises from 0 to 2. Only finitely many row drops are possible, and between two drops c can fall only finitely often, so the path must end.</figcaption>
  </figure>;
}

/** §7: result × factor^remaining = 3⁵ drawn as five base tiles grouped into factor blocks. */
export function PowerTilesFigure() {
  const rows = [
    { result: 0, block: 1, label: 'result 1, factor 3, remaining 5', eq: '1 × 3⁵' },
    { result: 1, block: 2, label: 'odd: one block into result, then square', eq: '3 × 9²' },
    { result: 1, block: 4, label: 'even: square factor, halve remaining', eq: '3 × 81¹' },
    { result: 5, block: 8, label: 'odd: last block into result', eq: '243 × 6561⁰' }
  ];
  const X = j => 10 + j * 38;
  const factor = { 1: 3, 2: 9, 4: 81 };
  return <figure className="ac-figure" aria-label="Iterative power invariant drawn as tiles">
    <Drawing w={340} h={296} label="Four rows of five tiles, each tile one factor of 3. Row 1: no tiles in result; five single-tile blocks of 3; 1 × 3⁵. Row 2: one amber result tile; two blocks of two tiles, each 9; 3 × 9². Row 3: one result tile; one block of four tiles, 81; 3 × 81¹. Row 4: all five tiles in result, 243; 243 × 6561⁰.">
      {rows.map((row, r) => {
        const y = 14 + r * 72;
        const blocks = [];
        for (let j = row.result; j + row.block <= 5; j += row.block) blocks.push(j);
        return <g key={r}>
          <text x="10" y={y} className="t13 is-dim">{row.label}</text>
          {[0, 1, 2, 3, 4].map(j => <g key={j}>
            <rect x={X(j)} y={y + 10} width="34" height="28" rx="3" className={`ac-block${j < row.result ? ' is-result' : ''}`} />
            <text x={X(j) + 17} y={y + 29} textAnchor="middle" className={`t14 is-bold${j < row.result ? ' is-amber' : ''}`}>3</text>
          </g>)}
          {blocks.map(j => <rect key={`b${j}`} x={X(j) - 3} y={y + 7} width={row.block * 38 - 2} height="34" rx="5" className="ac-group" />)}
          {row.result > 0 && <text x={X(0)} y={y + 56} className="t13 is-amber">{row.result === 5 ? 'result 243' : 'result 3'}</text>}
          {row.block < 8 && blocks.map(j => <text key={`f${j}`} x={X(j) + (row.block * 38 - 4) / 2} y={y + 56} textAnchor="middle" className="t13 is-dim">{factor[row.block]}</text>)}
          <text x="208" y={y + 30} className="t14 is-bold">{row.eq}</text>
        </g>;
      })}
    </Drawing>
    <figcaption>Every row holds the same five factors of 3, so the represented product is always 3⁵ = 243. Amber tiles belong to result. Each outlined block is one copy of factor, and the number of blocks is remaining. Squaring factor pairs the blocks up and halves their count. On an odd count, one block moves into result first.</figcaption>
  </figure>;
}

/** §9: a sorted output can still break the multiplicity part of the contract. */
export function SortedContractFigure() {
  const row = (y, values, ghost = false) => <g>
    {values.map((value, k) => <Cell key={k} x={10 + k * 44} y={y} w={40} h={36} value={value} />)}
    {ghost && <g><Cell x={10 + values.length * 44} y={y} w={40} h={36} state="empty" /><path d={`M${10 + values.length * 44 + 13} ${y + 11} L${10 + values.length * 44 + 27} ${y + 25} M${10 + values.length * 44 + 27} ${y + 11} L${10 + values.length * 44 + 13} ${y + 25}`} className="ac-strike" /></g>}
  </g>;
  return <figure className="ac-figure" aria-label="Sorted output alone does not establish a sorting contract">
    <Drawing w={340} h={206} label="Original occurrences 2, 1, 2. Candidate 1, 2 is sorted but has one 2 where the original had two, shown by an empty slot struck through. Candidate 1, 2, 2 is sorted and has the same counts.">
      <text x="10" y="14" className="t13 is-dim">original</text>
      {row(22, [2, 1, 2])}
      <text x="160" y="38" className="t13 is-dim">one 1, two 2s</text>
      <text x="10" y="82" className="t13 is-dim">candidate [1, 2]</text>
      {row(90, [1, 2], true)}
      <text x="160" y="104" className="t13">sorted: yes</text>
      <text x="160" y="120" className="t13 is-bold is-rose">counts: a 2 is missing</text>
      <text x="10" y="150" className="t13 is-dim">candidate [1, 2, 2]</text>
      {row(158, [1, 2, 2])}
      <text x="160" y="172" className="t13">sorted: yes</text>
      <text x="160" y="188" className="t13 is-bold is-amber">counts: match</text>
    </Drawing>
    <figcaption>Both candidates pass an order check. Only the counts expose the lost occurrence in the first one. A set comparison would also miss it, because both lists contain the same distinct values, 1 and 2. Correctness is relative to the whole specification, including what must be preserved.</figcaption>
  </figure>;
}
