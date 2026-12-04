import React, { useState } from 'react';
import { chainTree, shrinkWeights, splitWeights, selectionWeights, condense } from '../../../data/dbscan-reading-flow/dbscan-hierarchy-models.mjs';
import { Figure, Canvas, Point, Table, CellStrip, NumericControl, Steps, number, hues, focus, line, neutral, textWidth, placeRows, nonNegative } from './DbscanDrawingPrimitives.jsx';
const letter = row => String.fromCharCode(65 + row);
export const branchName = (result, branch) => branch === 0 ? 'root' : result.branchRows[branch].map(letter).join('');
export function branchHue(result, branch) {
  if (branch === 0) return neutral;
  const name = branchName(result, branch);
  if (['AB', 'ABC'].includes(name)) return hues[0];
  if (['CDEFG', 'DEFG', 'DEFGHI'].includes(name)) return hues[1];
  if (['CD', 'DEF'].includes(name)) return hues[2];
  return hues[3];
}
function exitsFor(result, branch) {
  const exits = new Map();
  for (const record of result.records.filter(row => row.parent === branch)) {
    const rows = record.kind === 'point' ? [record.child] : result.branchRows[record.child];
    for (const row of rows) exits.set(row, record.level);
  }
  return exits;
}
const weightText = weight => weight === 1 ? '1' : `1/${number(1 / weight, 2)}`;
const labelFor = (weights, symbolic) => (weight, i) => symbolic && symbolic.includes(i) ? '1/x' : weightText(weight);
/** The supplied chain tree as points on one line; each link carries its weight. */
export function WeightedChain({
  weights,
  symbolic = null
}) {
  const text = labelFor(weights, symbolic);
  const layout = (width, rem) => {
    const gap = (width - 2 * rem) / weights.length,
      X = i => rem + i * gap,
      px = .75 * rem,
      placed = placeRows(weights.map((weight, i) => ({x: X(i + .5), w: textWidth(text(weight, i), px)})), width, .3 * rem);
    return {X, placed, height: (3 + placed.rows * 1.05) * rem};
  };
  return <Canvas height={(width, rem) => layout(width, rem).height} label={`Supplied tree: ${weights.length + 1} rows in a chain, links weighted ${weights.map(text).join(', ')}`}>
    {({
      width,
      rem
    }) => {
      const {X, placed} = layout(width, rem),
        y = 1.7 * rem;
      return <g><line x1={X(0)} x2={X(weights.length)} y1={y} y2={y} stroke={line} strokeWidth="2" />{Array.from({
          length: weights.length + 1
        }, (_, i) => <Point key={i} x={X(i)} y={y} id={letter(i)} role="context" labelX={X(i)} labelY={y - .65 * rem} anchor="middle" />)}{placed.placed.map((p, i) => <text key={i} className="db-point-label" x={p.cx} y={y + (1.25 + p.row * 1.05) * rem} textAnchor="middle">{text(weights[i], i)}</text>)}</g>;
    }}
  </Canvas>;
}
const unitL = 2.4;
export function CondensedTree({
  result,
  showSelection = false,
  showArea = false,
  through = Infinity,
  showNote = true
}) {
  const max = Math.max(...result.records.map(row => row.level));
  return <>{showNote && <p className="db-axis-note">Each rectangle is a branch while its rows stay together; its label gives the name and live count{showArea ? ', and the amber number is its area' : ''}. Letters mark single rows leaving. The dashed grey root is born at 0 and is never selected.</p>}<Canvas height={(_, rem) => (1.6 + max * unitL + 1.5) * rem} label="Condensed tree: λ grows downward; each rectangle's width is the number of rows still in that branch; small marks show where single rows leave">
    {({
      width,
      rem
    }) => {
      const left = 2.4 * rem,
        unit = (width - left - .3 * rem) / result.tree.rowCount,
        X = row => left + (row + .5) * unit,
        Y = level => (1.6 + level * unitL) * rem,
        px = .75 * rem;
      return <g><text className="db-axis-label" x={0} y={.9 * rem}>λ ↓</text><line x1={left - .6 * rem} x2={left - .6 * rem} y1={Y(0)} y2={Y(max)} stroke={line} />{[...new Set([0, ...result.records.map(row => row.level)])].sort((a, b) => a - b).map(level => <g key={level}><text className="db-axis-label" x={left - .9 * rem} y={Y(level) + .3 * rem} textAnchor="end">{number(level, 2)}</text><line x1={left - .6 * rem} x2={width} y1={Y(level)} y2={Y(level)} stroke={line} strokeDasharray="2 5" /></g>)}{Number.isFinite(through) && <line data-event-level={through} x1={left - .6 * rem} x2={width} y1={Y(through)} y2={Y(through)} stroke={focus} strokeWidth="3" strokeDasharray="6 3" />}{result.branches.map((branch, id) => {
          const exits = exitsFor(result, id),
            levels = [...new Set([branch.birth, ...exits.values()])].sort((a, b) => a - b),
            color = branchHue(result, id),
            selected = showSelection && result.selected.includes(id),
            name = branchName(result, id);
          return <g key={id} opacity={branch.birth <= through ? 1 : .45}>{levels.slice(0, -1).map((start, i) => {
              const end = levels[i + 1],
                active = [...exits].filter(([, exit]) => exit >= end).map(([row]) => row).sort((a, b) => a - b),
                x = X(active[0]) - unit / 2,
                w = active.length * unit,
                full = `${name}: ${active.length}`,
                text = textWidth(full, px) <= w - .3 * rem ? full : textWidth(name, px) <= w - .3 * rem ? name : '',
                area = number(active.length * (end - start), 2),
                showA = showArea && (end - start) * unitL >= 2.3 && textWidth(area, px) <= w - .3 * rem;
              return <g key={start}><rect x={x} y={Y(start)} width={nonNegative(w)} height={nonNegative(Y(end) - Y(start))} fill={color} fillOpacity=".15" stroke={color} strokeWidth="2" strokeDasharray={id === 0 ? '5 3' : undefined} />{selected && <rect x={x - 2} y={Y(start) - 2} width={nonNegative(w + 4)} height={nonNegative(Y(end) - Y(start) + 4)} fill="none" stroke={focus} strokeWidth="3" />}{text && <text className="db-point-label" x={x + .2 * rem} y={Y(start) + .95 * rem}>{text}</text>}{showA && <text className="db-point-label" x={x + .2 * rem} y={Y(start) + 1.95 * rem} style={{fill: focus}}>{area}</text>}</g>;
            })}</g>;
        })}{result.records.filter(record => record.kind === 'branch').map((record, i) => {
          const rows = result.branchRows[record.child],
            x = (X(rows[0]) + X(rows.at(-1))) / 2;
          return <circle key={i} cx={x} cy={Y(record.level)} r="4" fill={branchHue(result, record.child)} />;
        })}{result.records.filter(record => record.kind === 'point').map(record => <g key={record.child}><line x1={X(record.child)} x2={X(record.child)} y1={Y(record.level) - .3 * rem} y2={Y(record.level)} stroke={branchHue(result, record.parent)} strokeWidth="2" /><circle cx={X(record.child)} cy={Y(record.level)} r="3.5" fill="#111" stroke={branchHue(result, record.parent)} strokeWidth="2" /><text className="db-point-label" x={X(record.child)} y={Y(record.level) + 1 * rem} textAnchor="middle">{letter(record.child)}</text></g>)}</g>;
    }}
  </Canvas></>;
}
const treeNote = area => <p className="db-axis-note">The chain shows the supplied tree. In the condensed tree under it, each rectangle is a branch while its rows stay together, labelled with its name and live count{area ? '; the amber number is its area and amber outlines mark the selection' : ''}. Letters mark single rows leaving. The dashed grey root is born at 0 and is never selected.</p>;
function RecordTable({
  result
}) {
  return <Table caption="Condensed-tree records: branch births and single-row exits" headers={['Parent', 'Kind', 'Child', 'λ', 'Count']} rows={result.records.map(record => [branchName(result, record.parent), record.kind === 'point' ? 'row exits' : 'branch born', record.kind === 'point' ? letter(record.child) : branchName(result, record.child), number(record.level), record.count])} />;
}
function D39() {
  const [minimum, setMinimum] = useState(3),
    result = condense(chainTree(shrinkWeights), minimum),
    names = result.branches.map((branch, i) => `${branchName(result, i)} born at ${number(branch.birth)}`).join('; ');
  return <Figure id="D39" sentence={`Minimum cluster size ${minimum}: ${names}. ${result.branches.length - 1} branch${result.branches.length === 2 ? '' : 'es'} besides the root. A branch that only narrows keeps its name and birth; a split into two large-enough parts creates two new branches. Each event happens just above its λ.`} after={<RecordTable result={result} />}>
    {treeNote(false)}<WeightedChain weights={shrinkWeights} /><CondensedTree result={result} showNote={false} />
    <NumericControl label="Minimum cluster size (same seven-row tree)" value={minimum} onChange={setMinimum} min={2} max={7} step={1} resetValue={3} onReset={() => setMinimum(3)} />
  </Figure>;
}
function D40() {
  const [step, setStep] = useState(0),
    result = condense(chainTree(splitWeights), 3),
    events = [...result.events].sort((a, b) => a.level - b.level || a.branch - b.branch),
    event = events[step];
  return <Figure id="D40" sentence={`λ = ${number(event.level)} (amber line): ${event.operation}. At 1, ABC and DEFG are born. When D leaves at 3, E, F and G stay in the same DEFG branch, still born at 1; no EFG branch appears. Rows leaving at the same λ form one event.`} after={<Table caption="Records written by this event" headers={['Parent', 'Kind', 'Child', 'λ', 'Count']} rows={event.records.map(record => [branchName(result, record.parent), record.kind === 'point' ? 'row exits' : 'branch born', record.kind === 'point' ? letter(record.child) : branchName(result, record.child), number(record.level), record.count])} />}>
    {treeNote(false)}<WeightedChain weights={splitWeights} /><CondensedTree result={result} through={event.level} showNote={false} /><Steps step={step} setStep={setStep} last={events.length - 1} what="Event" />
  </Figure>;
}
function D41() {
  const result = condense(chainTree(splitWeights), 3);
  return <Figure id="D41" sentence="Branch records: the root gives birth to ABC (3 rows) and DEFG (4 rows) at λ = 1. Row records: A, B and C leave at 2, D at 3, and E, F and G at 6. DEFG keeps its birth 1 while its width falls from 4 to 3. Zero-length merges would make λ infinite and are rejected." after={<><RecordTable result={result} /><CellStrip label="Record kinds" values={['branch born: child branch, λ, count', 'row exits: row ID, λ, count 1', 'root: born at 0, never selected', 'zero-length merge: rejected with a named status']} /></>}>
    <CondensedTree result={result} />
  </Figure>;
}
export function RowStrips({
  result,
  branch
}) {
  const exits = exitsFor(result, branch),
    birth = result.branches[branch].birth,
    rows = result.branchRows[branch],
    max = Math.max(8, ...result.records.map(row => row.level));
  return <Canvas height={(_, rem) => (rows.length * 1.6 + 2.2) * rem} label={`${branchName(result, branch)}: one strip per row from the branch birth ${number(birth)} to that row's exit, on one λ ruler`}>
    {({
      width,
      rem
    }) => {
      const x0 = 5.6 * rem,
        X = value => x0 + value / max * (width - x0 - .4 * rem),
        Y = i => (2.2 + i * 1.6) * rem,
        color = branchHue(result, branch);
      return <g><text className="db-point-label" x={0} y={.9 * rem}>{branchName(result, branch)}</text><text className="db-axis-label" x={X(0)} y={.9 * rem} textAnchor="middle">0</text><text className="db-axis-label" x={X(max)} y={.9 * rem} textAnchor="end">λ {max}</text><line x1={X(0)} x2={X(max)} y1={1.2 * rem} y2={1.2 * rem} stroke={line} />{rows.map((row, i) => <g key={row}><text className="db-point-label" x={0} y={Y(i)}>{letter(row)} {number(birth)}→{number(exits.get(row))}</text><rect x={X(birth)} y={Y(i) - .6 * rem} width={nonNegative(X(exits.get(row)) - X(birth))} height={.7 * rem} fill={color} fillOpacity=".7" /><line x1={X(birth)} x2={X(birth)} y1={Y(i) - .8 * rem} y2={Y(i) + .3 * rem} stroke={neutral} /></g>)}</g>;
    }}
  </Canvas>;
}
function D42() {
  const shrink3 = condense(chainTree(shrinkWeights), 3),
    shrink2 = condense(chainTree(shrinkWeights), 2),
    split3 = condense(chainTree(splitWeights), 3);
  return <Figure id="D42" sentence="The shrinking root's rectangles give 7×1 + 5×2 + 3×3 = 26, the same as its seven row strips. The root is never selected, so minimum 3 selects nothing. At minimum 2, AB, CD and EFG give 14, 10 and 9: total 33. The split tree gives ABC 3 and DEFG 17: total 20; D's strip still starts at birth 1." after={<><Table caption="First tree at minimum 2: branch areas and selection" headers={['Branch', 'Birth', 'Area', 'Selected?']} rows={shrink2.branches.map((row, i) => [branchName(shrink2, i), row.birth, number(row.stability), i === 0 ? 'never (root)' : shrink2.selected.includes(i) ? 'yes' : 'no'])} /><Table caption="Split tree at minimum 3: branch areas" headers={['Branch', 'Rows', 'Area']} rows={split3.branches.map((row, i) => [branchName(split3, i), split3.branchRows[i].map(letter).join(', '), number(row.stability)])} /></>}>
    <h4>One area, two sums: rectangles</h4><CondensedTree result={shrink3} showArea />
    <h4>The same area as seven row strips</h4><RowStrips result={shrink3} branch={0} />
    <h4>First tree at minimum 2: each strip starts at its branch's birth</h4>
    {shrink2.branches.map((_, branch) => branch > 0 && <RowStrips key={branch} result={shrink2} branch={branch} />)}
    <h4>Split tree, minimum 3</h4>{split3.branches.map((_, branch) => branch > 0 && <RowStrips key={branch} result={split3} branch={branch} />)}
  </Figure>;
}
function D43() {
  const [departure, setDeparture] = useState(4),
    weights = selectionWeights(departure),
    result = condense(chainTree(weights), 3),
    parent = result.branchRows.findIndex(rows => rows.length === 6),
    children = result.children[parent],
    parentArea = result.branches[parent].stability,
    childArea = children.reduce((sum, child) => sum + result.branches[child].stability, 0),
    selected = result.selected.map(branch => branchName(result, branch)).join(' + ');
  return <Figure id="D43" sentence={`Child exit level x = ${number(departure)}: DEFGHI's area ${number(parentArea)} against its children's total ${number(childArea)}. ${parentArea === childArea ? 'An exact tie keeps the parent.' : parentArea > childArea ? 'The parent has the larger area.' : 'The two children together have the larger area.'} Selected: ${selected}, total ${number(result.total)}. DEFGHI's birth 1, its split at 3 and ABC's area 3 stay fixed. Amber outlines mark the selection.`} after={<Table caption="Areas from the current records" headers={['Branch', 'Birth', 'Last exit', 'Area', 'Selected rows']} rows={result.branches.map((row, i) => [branchName(result, i), number(row.birth), number(row.maximum), number(row.stability), i === 0 ? 'root: never' : result.selected.includes(i) ? result.branchRows[i].map(letter).join(', ') : 'not selected'])} />}>
    {treeNote(true)}<WeightedChain weights={selectionWeights(4)} symbolic={[3, 4, 6, 7]} /><CondensedTree result={result} showSelection showArea showNote={false} />
    <NumericControl label="Child exit level x" value={departure} onChange={setDeparture} min={4} max={6} step={.01} resetValue={4} onReset={() => setDeparture(4)} />
  </Figure>;
}
/** A condensed hierarchy as an indented tree: one row per branch, elbows join parents to children. */
function BranchTree({
  result,
  lines,
  outline = () => false,
  label
}) {
  const order = [],
    depth = new Map();
  const visit = (branch, d) => {
    order.push(branch);
    depth.set(branch, d);
    (result.children[branch] || []).forEach(child => visit(child, d + 1));
  };
  visit(0, 0);
  return <Canvas height={(_, rem) => order.length * 3.5 * rem + .4 * rem} label={label}>
    {({
      rem
    }) => {
      const Y = i => (1.1 + i * 3.5) * rem,
        X = d => .5 * rem + d * 1.6 * rem,
        row = new Map(order.map((branch, i) => [branch, i]));
      return <g>{order.map((branch, i) => branch > 0 && (() => {
          const parent = result.branches[branch].parent,
            p = row.get(parent);
          return <path key={`e${branch}`} d={`M${X(depth.get(parent)) - .3 * rem},${Y(p) + .3 * rem}V${Y(i) - .3 * rem}H${X(depth.get(branch)) - .2 * rem}`} fill="none" stroke={line} />;
        })())}{order.map((branch, i) => {
          const [first, second] = lines(branch),
            x = X(depth.get(branch)),
            color = branchHue(result, branch);
          return <g key={branch}>{outline(branch) && <rect x={x - .25 * rem} y={Y(i) - 1 * rem} width={textWidth(branchName(result, branch), .8 * rem) + .5 * rem} height={1.35 * rem} fill="none" stroke={focus} strokeWidth="2.5" />}<text x={x} y={Y(i)} style={{fill: color}}>{branchName(result, branch)}</text><text className="db-point-label" x={x} y={Y(i) + 1 * rem}>{first}</text>{second && <text className="db-point-label" x={x} y={Y(i) + 2 * rem}>{second}</text>}</g>;
        })}</g>;
    }}
  </Canvas>;
}
function D44() {
  const result = condense(chainTree(selectionWeights(5)), 3),
    leaf = condense(chainTree(selectionWeights(5)), 3, 'leaf'),
    decision = branch => result.decisions.find(row => row.branch === branch);
  return <Figure id="D44" sentence="At the tie x = 5, DEF and GHI each have best area 6. Their total 12 equals DEFGHI's own area 12, so the parent is kept, together with ABC. The root's area 9 is never selected. Leaf selection would instead take ABC, DEF and GHI: a different rule, with the same total 15 in this tie." after={<><Table caption="Bottom-up comparison, then the root rule" headers={['Branch', 'Own area', "Children's best total", 'Best', 'Decision']} rows={result.decisions.map(row => [branchName(result, row.branch), number(row.own), number(row.descendantTotal), number(row.best), row.excludedRoot ? 'root: use its children' : row.chooseParent ? 'keep parent (ties included)' : 'use the children'])} /><CellStrip label="Leaf selection at x = 5" values={leaf.selected.map(branch => branchName(leaf, branch))} /></>}>
    <h4>Bottom up: each branch's best total</h4>
    <BranchTree result={result} label="Each branch with its own area and the best total within its subtree" lines={branch => [`area ${number(result.branches[branch].stability)}`, `best ${number(decision(branch).best)}`]} />
    <h4>Top down: keep or descend</h4>
    <BranchTree result={result} outline={branch => result.selected.includes(branch)} label="Reconstruction from the root; selected branches are outlined" lines={branch => [branch === 0 ? 'never selected' : result.selected.includes(branch) ? 'selected' : result.selected.some(s => isAncestor(result, s, branch)) ? 'inside the selection' : 'descend', '']} />
  </Figure>;
}
function isAncestor(result, ancestor, branch) {
  for (let b = result.branches[branch].parent; b >= 0; b = result.branches[b].parent) if (b === ancestor) return true;
  return false;
}
function DepartureRuler({
  result,
  score = false
}) {
  const branch = result.branchRows.findIndex(rows => rows.join(',') === '3,4,5,6'),
    maximum = result.branches[branch].maximum,
    points = result.pointRecords.filter(row => row.immediateBranch === branch).sort((a, b) => a.row - b.row);
  return <Canvas height={(_, rem) => (points.length * 1.7 + 2.4) * rem} label={`DEFG born at 1; D leaves at 3 and E, F, G at 6; ${score ? 'outlier score is the gap to the reference 6, divided by 6' : 'strength is the exit level divided by the maximum 6'}`}>
    {({
      width,
      rem
    }) => {
      const x0 = 6.6 * rem,
        X = level => x0 + level / maximum * (width - x0 - .4 * rem);
      return <g><text className="db-point-label" x={0} y={.9 * rem}>DEFG</text>{[0, 1, 3, 6].map(level => <text key={level} className="db-axis-label" x={X(level)} y={.9 * rem} textAnchor="middle">{level}</text>)}<line x1={X(0)} x2={X(6)} y1={1.3 * rem} y2={1.3 * rem} stroke={line} /><line x1={X(1)} x2={X(1)} y1={1.3 * rem} y2={(points.length * 1.7 + 2) * rem} stroke={neutral} strokeDasharray="3 3" />{points.map((point, i) => {
          const y = (2.6 + i * 1.7) * rem,
            value = score ? result.outliers[point.row] : result.strengths[point.row];
          return <g key={point.row}><text className="db-point-label" x={0} y={y + .3 * rem}>{letter(point.row)} {score ? `(6−${point.pointExit})/6` : `${point.ownerDeparture}/6`} = {number(value)}</text><line x1={X(0)} x2={X(6)} y1={y} y2={y} stroke={line} /><line x1={score ? X(point.pointExit) : X(0)} x2={score ? X(point.reference) : X(point.ownerDeparture)} y1={y} y2={y} stroke={hues[1]} strokeWidth="5" /><circle cx={X(point.pointExit)} cy={y} r="5" fill={hues[1]} /></g>;
        })}</g>;
    }}
  </Canvas>;
}
function D45() {
  const result = condense(chainTree(splitWeights), 3),
    ancestor = condense(chainTree(selectionWeights(4)), 3),
    parent = ancestor.branchRows.findIndex(rows => rows.length === 6);
  return <Figure id="D45" sentence="DEFG's last exit is 6, so D gets 3/6 = .5 and E, F and G each get 6/6 = 1. The birth 1 (dotted) is not subtracted here, unlike in stability 17. In the deeper x = 4 tree, DEFGHI is selected; its first split at 3 is the exit carried to every descendant row, not their later exit at 4. Noise gets strength 0. This is an attachment strength, not a probability." after={<><Table caption="Selected-branch exit carried to each row in the x = 4 tree" headers={['Row', 'Selected branch', 'Exit from it', 'Last exit anywhere', 'Branch maximum', 'Strength']} rows={ancestor.pointRecords.filter(row => ancestor.branchRows[parent].includes(row.row)).sort((a, b) => a.row - b.row).map(row => [letter(row.row), branchName(ancestor, row.selectedOwner), row.ownerDeparture, row.pointExit, ancestor.branches[row.selectedOwner].maximum, number(ancestor.strengths[row.row])])} /><CellStrip label="What the library field means" values={['probabilities_: attachment strength', 'not a calibrated class probability', 'noise: strength 0']} /></>}>
    <DepartureRuler result={result} />
    <h4>The x = 4 tree: selected DEFGHI keeps its split level for every descendant</h4><CondensedTree result={ancestor} showSelection />
  </Figure>;
}
function D46() {
  const result = condense(chainTree(splitWeights), 3),
    deep = condense(chainTree(selectionWeights(4)), 3),
    parent = deep.branchRows.findIndex(rows => rows.length === 6);
  return <Figure id="D46" sentence="D leaves DEFG at 3 against the reference 6: (6 − 3)/6 = .5. E, F and G score 0; A, B and C use their own reference 2 and also score 0. In the deeper x = 4 tree, DEF and GHI last until 4, so DEFGHI's reference becomes 4, above its own split at 3. This score is separate from stability and strength, and it does not prove a row is anomalous." after={<><Table caption="Reference and score for every row of the split tree" headers={['Row', 'Branch it leaves', 'Exit', 'Reference', 'Score']} rows={[...result.pointRecords].sort((a, b) => a.row - b.row).map(row => [letter(row.row), branchName(result, row.immediateBranch), row.pointExit, row.reference, number(result.outliers[row.row])])} /><p>The hdbscan package reports this kind of score as outlier_scores_; scikit-learn's probabilities_ reports strength instead.</p></>}>
    <DepartureRuler result={result} score />
    <h4>In the x = 4 tree, references flow up from the children</h4>
    <BranchTree result={deep} label="DEFGHI with its own last split 3 and its children's exits 4, which raise its reference to 4" lines={branch => branch === 0 ? ['root', ''] : branch === parent ? [`own exits up to ${number(deep.branches[branch].maximum)}`, `reference ${number(deep.reference[branch])}`] : [`exits up to ${number(deep.branches[branch].maximum)}`, `reference ${number(deep.reference[branch])}`]} />
  </Figure>;
}
export const condensationDrawings = {
  D39,
  D40,
  D41,
  D42,
  D43,
  D44,
  D45,
  D46
};
