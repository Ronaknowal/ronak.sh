import { useState } from 'react';
import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { typedColumnsIllustration, preprocessingOwnership, nestedSelectionOwnership, forwardAvailability, groupOwnership,
  partitionOwnership, blendRoles, blendRefitIllustration } from '../../data/ensemble-permissions-flow-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas, EnsembleFlowSteps } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity } from './EnsembleFlowControls.jsx';
import './ensemble-flow-permissions.css';

const hues = ['#7fc9ba', '#b2b7e1', '#db96af', '#80b3e8', '#d8aece', '#e8bb60'];
const amber = '#e8bb60';
const grey = '#a5a5ae';
const number = value => ensembleNumber(value, 8);
const letter = value => String.fromCharCode(65 + value);
const ids = values => values.join(', ');
const letters = values => values.map(letter).join(', ');
const shortMember = { line: 'line', margin: 'M', 'genuine OVR': 'OVR', 'single-class': 'one', hard: 'hard', missing: 'miss', 'SVC / Pipeline final SVC': 'SVC' };

function Box({ x, y, width, title, lines = [], color = '#bdbdc5' }) {
  return <g>
    <rect x={x} y={y} width={width} height={34 + lines.length * 24} fill="#17171b" stroke={color} />
    <text x={x + 10} y={y + 23} fill={color}>{title}</text>
    {lines.map((line, index) => <text key={index} x={x + 10} y={y + 47 + index * 24}>{line}</text>)}
  </g>;
}

function Head({ x, y, direction = 'right', color }) {
  const d = direction === 'down' ? `M${x - 4},${y - 6} L${x},${y} L${x + 4},${y - 6}` : `M${x - 6},${y - 4} L${x},${y} L${x - 6},${y + 4}`;
  return <path d={d} stroke={color} fill="none" />;
}

function sourceCells(member) {
  if (member.method === 'probability') return member.classes.map((identity, index) => ({ label: `P(${identity}) ${number(member.values[index])}`, identity }));
  if (member.method === 'margin' && member.values.length === 1 && member.classes.length === 2) return [{ label: `d = ${number(member.values[0])}`, identity: 'binary' }];
  if (member.method === 'margin') return member.values.map((value, index) => ({ label: `${member.outputShape === 'pairwise' ? ['(0,1)', '(0,2)', '(1,2)'][index] : `m(${member.classes[index]})`} ${number(value)}`, identity: member.outputShape === 'pairwise' ? null : member.classes[index] }));
  return [{ label: `class ${member.values[0]}`, identity: 'label' }];
}

function columnSource(column, member, cells) {
  if (!column.name.startsWith(`${member.member}:`)) return null;
  const match = column.name.match(/class=(\d+)\)/);
  if (column.type === 'signed margin' || column.type === 'hard class index') return 0;
  if (!match) return null;
  const index = cells.findIndex(cell => cell.identity === Number(match[1]));
  return index < 0 ? 'absent' : index;
}

export function TypedMetaColumnsFigure() {
  const [variant, setVariant] = useState('binary');
  const [passthrough, setPassthrough] = useState(false);
  const state = typedColumnsIllustration(variant, passthrough);
  const reset = () => { setVariant('binary'); setPassthrough(false); };
  const memberTop = index => 40 + index * 88;
  const metaTop = index => 40 + index * 34;
  const cellX = index => 16 + index * 78;
  const height = Math.max(state.members.length * 88, (state.error ? 2 : state.columns.length) * 34) + 70;
  const links = [];
  if (!state.error) state.columns.forEach((column, columnIndex) => state.members.forEach((member, memberIndex) => {
    const cells = sourceCells(member);
    const source = columnSource(column, member, cells);
    if (source !== null) links.push({ columnIndex, memberIndex, source });
  }));
  const used = (memberIndex, cellIndex) => links.some(link => link.memberIndex === memberIndex && link.source === cellIndex);
  return <EnsembleFlowFigure job="D29" title="The output meaning determines which named columns enter the meta model">
    <EnsembleFlowCanvas title="Each member's named outputs are aligned by class name into typed meta-model columns" width={420} height={height}>
      <text x={16} y={24}>member outputs</text>
      <text x={290} y={24}>meta row</text>
      {state.members.map((member, memberIndex) => {
        const top = memberTop(memberIndex);
        const name = shortMember[member.member] ?? member.member;
        return <g key={member.member}>
          <text x={16} y={top + 14} fill={hues[memberIndex]}>{name} {member.method} [{ids(member.classes)}]</text>
          {sourceCells(member).map((cell, cellIndex) => {
            const dropped = !state.error && !used(memberIndex, cellIndex);
            return <g key={cellIndex}>
              <rect x={cellX(cellIndex)} y={top + 26} width={72} height={30} fill="#17171b" stroke={dropped ? '#55555e' : hues[memberIndex]} strokeDasharray={dropped ? '3 3' : undefined} />
              <text x={cellX(cellIndex) + 36} y={top + 47} textAnchor="middle" fill={dropped ? '#92929b' : '#ededf0'}>{cell.label}</text>
            </g>;
          })}
        </g>;
      })}
      {state.error ? <>
        <rect x={290} y={40} width={120} height={56} fill="#17171b" stroke={amber} />
        <text x={350} y={64} textAnchor="middle" fill={amber}>rejected</text>
        <text x={350} y={86} textAnchor="middle" fill={amber}>no column</text>
      </> : state.columns.map((column, index) => {
        const member = state.members.find(candidate => column.name.startsWith(`${candidate.member}:`));
        const memberIndex = state.members.indexOf(member);
        const label = column.type === 'raw feature' ? `raw x${column.name.at(-1)}` : `${shortMember[member.member] ?? member.member}·${column.type === 'probability' ? `P(${column.name.match(/class=(\d+)/)[1]})` : column.type === 'hard class index' ? 'idx' : column.type === 'signed margin' ? 'd' : `m(${column.name.match(/class=(\d+)/)[1]})`}`;
        return <g key={column.name}>
          <rect x={290} y={metaTop(index)} width={120} height={28} fill="#17171b" stroke={memberIndex < 0 ? grey : hues[memberIndex]} />
          <text x={300} y={metaTop(index) + 20}>{label} {number(column.value)}</text>
        </g>;
      })}
      {links.map(link => {
        if (link.source === 'absent') return null;
        const x1 = cellX(link.source) + 36, y1 = memberTop(link.memberIndex) + 56;
        const lane = y1 + 7 + 5 * link.source;
        const x2 = 288, y2 = metaTop(link.columnIndex) + 14;
        return <g key={`${link.memberIndex}-${link.columnIndex}`}>
          <path d={`M${x1},${y1} V${lane} H252 C270,${lane} 270,${y2} ${x2},${y2}`} stroke={hues[link.memberIndex]} fill="none" />
          <Head x={x2} y={y2} color={hues[link.memberIndex]} />
        </g>;
      })}
      <text x={16} y={height - 12} fill={grey}>dashed: dropped · column order is saved</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Output contract<select value={variant} onChange={event => setVariant(event.target.value)}>
        <option value="binary">Three binary probability members</option><option value="multiclass">Two three-class probability members</option>
        <option value="mixed">Binary probability and signed margin</option><option value="label">Hard label, encoded class index</option>
        <option value="perclass">Per-class one-vs-rest margins, reordered</option>
        <option value="missing-probability">Absent probability class: declared zero</option><option value="missing-margin">Absent margin class: reject</option>
        <option value="ovo">Three-class pair scores: reject</option>
      </select></label>
      <label className="ensemble-permissions-toggle"><input type="checkbox" checked={passthrough} onChange={event => setPassthrough(event.target.checked)} />Append the two raw features</label>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <p aria-live="polite">{state.error ? `Rejected: ${state.error}` : `${state.columns.length} named columns enter the meta model in this order: ${state.columns.map(column => `${column.name} (${column.type})`).join('; ')}.`}{' '}
      {variant === 'missing-probability' && !state.error && 'The class this member never saw enters as a declared probability 0, so that column has no source arrow. '}
      These are constructed one-row values. Probabilities lie in [0, 1]; signed margins and class indices have other units.</p>
  </EnsembleFlowFigure>;
}

export function FoldPreprocessingFigure() {
  const state = preprocessingOwnership();
  return <EnsembleFlowFigure job="D30" title="Held features read the saved fold scaler; they cannot teach it">
    <p className="ensemble-flow-lane" style={{ color: hues[0] }}>Inside the fold that holds A and D</p>
    <EnsembleFlowSteps label="Legal fold scaler" steps={[
      { title: 'Fit the scaler on B, C, E, F only', lines: ['x = [1, 2, 4, 5], mean μ = 3', 'squared deviations [4, 1, 1, 4]'], color: hues[0] },
      { title: 'Save the fold statistics', lines: ['variance = 10/4 = 2.5', `scale s = √2.5 = ${number(state.scale)}`], color: hues[0] },
      { title: 'Held rows read z = (x − μ)/s', lines: state.reads.map(row => `${letter(row.row)}: (${row.feature} − 3)/√2.5 = ${number(row.legal)}`), color: hues[1] }
    ]} />
    <p className="ensemble-flow-lane" style={{ color: amber }}>Wrong: one scaler fitted on all six rows first</p>
    <EnsembleFlowSteps label="Global scaler" steps={[
      { title: 'A–F enter the statistics', lines: ['mean 15/6 = 2.5'], color: amber },
      { title: 'Held features shaped the fit', lines: [`variance 35/12, scale ${number(state.globalScale)}`], color: amber },
      { title: 'Same held x, different input', lines: state.reads.map(row => `${letter(row.row)}: (${row.feature} − 2.5)/√(35/12) = ${number(row.illegal)}`), color: amber }
    ]} />
    <p className="ensemble-flow-lane">A fixed conversion learns nothing</p>
    <EnsembleFlowSteps label="Fixed conversion" steps={[
      { title: 'minutes = 60 × hours', lines: ['declared outside the data'] },
      { title: 'Apply it to held rows', lines: ['A: 0 × 60 = 0; D: 3 × 60 = 180'] }
    ]} />
  </EnsembleFlowFigure>;
}

export function NestedSelectionFigure() {
  const [row, setRow] = useState(0);
  const [placement, setPlacement] = useState('fold');
  const state = nestedSelectionOwnership(row, placement);
  const global = placement === 'global';
  return <EnsembleFlowFigure job="D31" title="The setting-selection arrow must obey the same held-row boundary">
    <EnsembleFlowSteps label={`Producing the out-of-fold cell for row ${letter(row)}`} steps={[
      { title: 'Labels that choose the setting', lines: [`rows ${letters(state.choice)}`, global ? `${letter(row)}'s target helps choose (wrong)` : `${letter(row)}'s target is not used`], color: global ? amber : hues[0] },
      { title: `Coefficient fit on ${letters(state.fit)}`, lines: [`held ${letters(state.held)} excluded`], color: hues[1] },
      { title: `Read ${letter(row)}'s features`, lines: [global ? 'the setting already saw its target' : 'nothing saw its target', `write row ${letter(row)} of P`], color: amber }
    ]} />
    <div className="ensemble-flow-controls">
      <label>Held row<select value={row} onChange={event => setRow(Number(event.target.value))}>{Array.from({ length: 6 }, (_, index) => <option key={index} value={index}>{letter(index)}</option>)}</select></label>
      <label>Where the setting is chosen<select value={placement} onChange={event => setPlacement(event.target.value)}><option value="fold">Inside the fold's fit rows</option><option value="global">Wrong: on all six labels first</option></select></label>
      <button type="button" onClick={() => { setRow(0); setPlacement('fold'); }}>Reset</button>
    </div>
    <p aria-live="polite">{letter(row)} {state.targetEnteredChoice ? 'entered the setting choice even though the coefficient fit excluded it.' : 'enters neither the setting choice nor the coefficient fit that produce its cell.'}{' '}
      Its fold partner is {letters(state.held.filter(value => value !== row))}.</p>
    <div className="ensemble-flow-boundary" style={{ '--boundary-hue': hues[3] }}>
      <p>Outer assessment, fold 1 of the twelve-row program: the whole workflow fits on rows 0, 1, 2, 6, 8, 9, 10, 11</p>
      <EnsembleFlowSteps label="Workflow inside the outer fold" steps={[
        { title: 'Each out-of-fold base fit', lines: ['inner 2-fold search over [.1, 1]', 'clone scaler and chosen ridge'], color: hues[0] },
        { title: 'P → meta Ridge(alpha = 1)', lines: ['every child fit omits its held rows', 'refit chosen bases on the outer-fit rows'], color: hues[1] },
        { title: 'Score rows 3, 4, 5, 7', lines: ['their targets only assess', 'the saved whole rule'], color: hues[3] }
      ]} />
    </div>
    <details><summary>All 75 logged fit and search events and the three outer scores</summary>
      <EnsembleFitTable label="Every setting-choice and coefficient-fit access in the twelve-row program">
        <table><caption>Coefficient rows and selection-label rows are logged as separate accesses</caption><thead><tr><th>Fit / action</th><th>Setting / inner fold</th><th>Coefficient-fit IDs</th><th>Selection-label IDs</th></tr></thead>
          <tbody>{state.savedAudit.events.map((event, index) => <tr key={index}><th scope="row">{event.owner} · {event.action}</th><td>{event.alpha ?? 'not selected'} / {event.inner_fold ?? 'refit'}</td><td>{ids(event.coefficient_fit_ids)}</td><td>{event.selection_label_ids.length ? ids(event.selection_label_ids) : 'none'}</td></tr>)}</tbody>
        </table>
      </EnsembleFitTable>
      <p>Outer MSEs: {state.savedAudit.outerMSE.map(number).join(', ')}. A setting chosen on all 12 labels is rejected for every outer fold and supplies none of these scores.</p>
    </details>
  </EnsembleFlowFigure>;
}

export function ForwardAvailabilityFigure() {
  const [block, setBlock] = useState(0);
  const [delay, setDelay] = useState(0);
  const [revision, setRevision] = useState(0);
  const state = forwardAvailability(block, delay);
  const tx = time => 82 + time * 22;
  const ry = id => 78 + id * 24;
  return <EnsembleFlowFigure job="D32" title="An earlier feature is not necessarily an available training outcome">
    <EnsembleFlowCanvas title="Twelve rows: feature time, outcome availability time and the prediction origin" width={420} height={420}>
      <text x={tx(state.origin)} y={30} textAnchor={state.origin > 9 ? 'end' : 'middle'} fill="#ededf0">origin {state.origin}</text>
      <path d={`M${tx(state.origin)},40 V352`} stroke="white" strokeDasharray="5 4" />
      {state.rows.map(row => {
        const y = ry(row.id);
        const color = row.held ? hues[3] : row.eligible ? hues[0] : row.historical ? amber : '#77777f';
        return <g key={row.id}>
          <text x={16} y={y + 5} fill={color}>row {row.id}</text>
          <path d={`M${tx(row.featureTime)},${y} H${tx(row.availableAt)}`} stroke={color} />
          <path d={`M${tx(row.availableAt)},${y - 6} l6,6 -6,6 -6,-6 Z`} fill={color} />
          <circle cx={tx(row.featureTime)} cy={y} r={4} fill="#17171b" stroke={color} />
        </g>;
      })}
      <path d={`M${tx(0)},362 H${tx(14)}`} stroke="#92929b" />
      {Array.from({ length: 15 }, (_, time) => <path key={time} d={`M${tx(time)},362 v6`} stroke="#92929b" />)}
      {[0, 3, 6, 9, 12].map(time => <text key={time} x={tx(time)} y={388} textAnchor="middle">{time}</text>)}
      <text x={16} y={412}>time · ○ feature · ◆ outcome known</text>
    </EnsembleFlowCanvas>
    <p>Teal rows may fit, blue rows are predicted at this origin, amber rows are earlier but their outcome is not yet known, and grey rows lie in the future.</p>
    <div className="ensemble-flow-controls">
      <label>Prediction origin<select value={block} onChange={event => setBlock(Number(event.target.value))}><option value="0">Origin 3 → rows 3–5</option><option value="1">Origin 6 → rows 6–8</option><option value="2">Origin 9 → rows 9–11</option></select></label>
      <EnsembleQuantity label="Outcome delay" value={delay} onChange={setDelay} min={0} max={3} integer revision={revision} />
      <button type="button" onClick={() => { setBlock(0); setDelay(0); setRevision(value => value + 1); }}>Reset</button>
    </div>
    <p aria-live="polite">At origin {state.origin} the fit may use rows [{ids(state.fit)}] and predicts rows [{ids(state.held)}].
      An outcome known exactly at the origin is allowed. The delay only changes this illustration's mask; the program's forecasts use no delay.</p>
    <details><summary>Every row's times and permissions</summary>
    <EnsembleFitTable label="Current time permissions and forward coverage">
      <table><caption>Feature time, outcome availability and fit permission are separate fields</caption><thead><tr><th>Row</th><th>Feature time</th><th>Outcome known at</th><th>Fit at this origin</th><th>Predicted here</th><th>Forward coverage</th></tr></thead>
        <tbody>{state.rows.map(row => <tr key={row.id}><th scope="row">{row.id}</th><td>{row.featureTime}</td><td>{row.availableAt}</td><td>{row.eligible ? 'allowed' : row.historical ? 'outcome not yet known' : 'not earlier'}</td><td>{row.held ? 'yes' : 'no'}</td><td>{row.coverage ? 'one forward prediction' : 'none'}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    </details>
  </EnsembleFlowFigure>;
}

export function WholeGroupExclusionFigure() {
  const [group, setGroup] = useState(0);
  const [revision, setRevision] = useState(0);
  const state = groupOwnership(group);
  const boxX = index => 16 + (index % 3) * 136;
  const boxY = index => 30 + Math.floor(index / 3) * 124;
  return <EnsembleFlowFigure job="D33" title="Both rows of a held entity leave every base fit and search together">
    <EnsembleFlowCanvas title="Six two-row entities; the held fold removes whole entities, compared with a row-wise split that keeps a sibling" width={420} height={470}>
      {Array.from({ length: 6 }, (_, index) => {
        const held = state.heldGroups.includes(index);
        return <g key={index}>
          <rect x={boxX(index)} y={boxY(index)} width={124} height={112} fill="#17171b" stroke={index === group ? 'white' : hues[index]} strokeWidth={index === group ? 2 : 1} />
          <text x={boxX(index) + 10} y={boxY(index) + 24} fill={hues[index]}>entity {index}</text>
          {[0, 1].map(offset => <g key={offset}>
            <circle cx={boxX(index) + 20} cy={boxY(index) + 46 + 26 * offset} r={8} fill={held ? '#17171b' : hues[index]} stroke={hues[index]} />
            <text x={boxX(index) + 36} y={boxY(index) + 52 + 26 * offset}>row {2 * index + offset}</text>
          </g>)}
          <text x={boxX(index) + 10} y={boxY(index) + 102} fill={held ? amber : '#ededf0'}>{held ? 'held' : 'fit'}</text>
        </g>;
      })}
      <Box x={16} y={290} width={394} title="Legal fit and choice rows" lines={[`[${ids(state.fit)}]`]} color={hues[0]} />
      <Box x={16} y={370} width={394} title="Wrong: row-wise split" lines={[`hold row ${state.leakyHeld}, fit sibling ${state.leakySibling}`, `entity ${group} still teaches the fit`]} color={amber} />
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls"><EnsembleQuantity label="Entity" value={group} onChange={setGroup} min={0} max={5} integer revision={revision} />
      <button type="button" onClick={() => { setGroup(0); setRevision(value => value + 1); }}>Reset</button></div>
    <p aria-live="polite">Entities {ids(state.heldGroups)} are held together, with rows [{ids(state.held)}]; no row of either enters the fit or the setting search.
      The three whole-entity folds cover all 12 rows once.</p>
  </EnsembleFlowFigure>;
}

export function PartitionStorageFigure() {
  const state = partitionOwnership();
  const ry = row => 44 + row * 32;
  return <EnsembleFlowFigure job="D34" title="Held lists must be a permutation of all row IDs for a partition-based API">
    <EnsembleFlowCanvas title="Expanding-window held lists write only rows 3 to 11; rows 0 to 2 stay unavailable" width={420} height={440}>
      <text x={16} y={24}>forward blocks</text>
      <text x={250} y={24}>row of P</text>
      {state.held.map((held, index) => {
        const top = ry(held[0]) - 14;
        return <g key={index}>
          <Box x={16} y={top} width={130} title={`block ${index + 1}`} lines={[`fit 0–${3 * (index + 1) - 1}`]} color={hues[index]} />
          {held.map(row => <g key={row}>
            <path d={`M146,${top + 29} C190,${top + 29} 200,${ry(row)} 244,${ry(row)}`} stroke={hues[index]} fill="none" />
            <Head x={248} y={ry(row)} color={hues[index]} />
          </g>)}
        </g>;
      })}
      {state.coverage.map((coverage, row) => <g key={row}>
        <rect x={250} y={ry(row) - 13} width={160} height={26} fill="#17171b" stroke={coverage ? hues[Math.floor((row - 3) / 3)] : '#92929b'} strokeDasharray={coverage ? undefined : '4 3'} />
        <text x={260} y={ry(row) + 6} fill={coverage ? '#ededf0' : '#92929b'}>{row}: {coverage ? 'covered' : 'no history'}</text>
      </g>)}
    </EnsembleFlowCanvas>
    <p>The held lists concatenate to [{ids(state.held.flat())}], so rows {ids(state.missing)} are missing and the permutation check fails. A partition-based API cannot build a full matrix from these splits; an explicit forward loop keeps the mask and fits the combiner only on rows 3–11.</p>
  </EnsembleFlowFigure>;
}

export function KeptBlendStateFigure() {
  const roles = blendRoles();
  const [protocol, setProtocol] = useState('kept');
  const [query, setQuery] = useState(2.5);
  const [revision, setRevision] = useState(0);
  const state = blendRefitIllustration(query, protocol);
  const roleOf = offset => offset < 3 ? 0 : offset < 5 ? 1 : offset === 5 ? 2 : 3;
  const roleNames = ['base fit', 'meta fit', 'calibration', 'evaluation'];
  return <EnsembleFlowFigure job="D35" title="A holdout blend serves the same base states that supplied its meta rows">
    <EnsembleFlowCanvas title="Ninety-six row IDs, each with exactly one role determined by its ID modulo 8" width={420} height={410}>
      <text x={16} y={24}>row ID i · role set by i mod 8</text>
      {Array.from({ length: 12 }, (_, block) => <g key={block}>
        <text x={16} y={60 + block * 24}>{8 * block}–{8 * block + 7}</text>
        {Array.from({ length: 8 }, (_, offset) => <g key={offset}>
          <rect x={82 + offset * 41} y={44 + block * 24} width={37} height={20} fill="#17171b" stroke={hues[roleOf(offset)]} />
          <text x={100 + offset * 41} y={59 + block * 24} textAnchor="middle" fill={hues[roleOf(offset)]}>{8 * block + offset}</text>
        </g>)}
      </g>)}
      {roleNames.map((name, index) => <g key={name}>
        <rect x={16 + (index % 2) * 200} y={346 + Math.floor(index / 2) * 30} width={14} height={14} fill={hues[index]} />
        <text x={38 + (index % 2) * 200} y={358 + Math.floor(index / 2) * 30} fill={hues[index]}>{name} ({Object.values(roles)[index].length})</text>
      </g>)}
    </EnsembleFlowCanvas>
    <EnsembleFlowSteps label="Roles of the four disjoint row sets" steps={[
      { title: 'Fit the bases on 36 rows', lines: ['save scaler, line and Bayes parameters'], color: hues[0] },
      { title: 'Read those bases on 24 meta rows', lines: ['member columns + targets → fit the combiner'], color: hues[1] },
      { title: 'Fit calibration on 12 rows', lines: ['whole-rule scores + targets → link'], color: hues[2] },
      { title: 'Assess on 24 evaluation rows', lines: ['saved probabilities + targets → scores'], color: hues[3] }
    ]} />
    <EnsembleFitTable label="All four disjoint role ID lists">
      <table><caption>Every row ID with its single role</caption><thead><tr><th>Role / count</th><th>Row IDs</th></tr></thead>
        <tbody>{Object.entries(roles).map(([role, rows], index) => <tr key={role}><th scope="row" style={{ color: hues[index] }}>{roleNames[index]} / {rows.length}</th><td>{ids(rows)}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <EnsembleFlowCanvas title="Six-row arithmetic: the same half-and-half rule with kept bases or with bases refitted on all rows" width={420} height={430}>
      <Box x={126} y={16} width={168} title={`query x = ${number(query)}`} />
      <path d="M180,50 V70 H110 V96 M240,50 V70 H310 V96" stroke="#92929b" fill="none" />
      <Head x={110} y={96} direction="down" color="#92929b" /><Head x={310} y={96} direction="down" color="#92929b" />
      <Box x={16} y={98} width={188} title={`neighbour on ${protocol === 'kept' ? 'A–C' : 'A–F'}`} color={hues[2]} lines={[`nearest row ${letter(state.nearest)}`, `reads y = ${number(state.predictions[0])}`]} />
      <Box x={216} y={98} width={188} title={`line on ${protocol === 'kept' ? 'A–C' : 'A–F'}`} color={hues[0]} lines={[`${number(state.slope)} × ${number(query)}`, `+ ${number(state.intercept)}`, `= ${number(state.predictions[1])}`]} />
      <path d="M110,180 V236 M310,204 V236" stroke="#92929b" fill="none" />
      <Head x={110} y={236} direction="down" color="#92929b" /><Head x={310} y={236} direction="down" color="#92929b" />
      <Box x={16} y={238} width={188} title="× .5" color={hues[2]} lines={[`= ${number(state.products[0])}`]} />
      <Box x={216} y={238} width={188} title="× .5" color={hues[0]} lines={[`= ${number(state.products[1])}`]} />
      <path d="M110,296 V318 H200 V340 M310,296 V318 H220 V340" stroke="#92929b" fill="none" />
      <Head x={200} y={340} direction="down" color="#92929b" /><Head x={220} y={340} direction="down" color="#92929b" />
      <Box x={86} y={342} width={248} title="add" color={amber} lines={[`forecast ${number(state.forecast)}`]} />
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls"><label>Serving bases<select value={protocol} onChange={event => setProtocol(event.target.value)}><option value="kept">Keep the bases fitted on A–C</option><option value="refit">Refit the bases on A–F</option></select></label>
      <EnsembleQuantity label="Query x" value={query} onChange={setQuery} min={0} max={5} step={.1} revision={revision} />
      <button type="button" onClick={() => { setProtocol('kept'); setQuery(2.5); setRevision(value => value + 1); }}>Reset</button></div>
    <p aria-live="polite">With bases fitted on {protocol === 'kept' ? 'A–C' : 'A–F'}, the outputs [{state.predictions.map(number).join(', ')}] give {number(state.forecast)} under the unchanged .5/.5 rule.
      Refitting changes what the combiner receives; it is a different workflow with no assessment attached.</p>
  </EnsembleFlowFigure>;
}
