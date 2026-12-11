import { useEffect, useRef, useState } from 'react';
import { energyObservations as saved } from '../../data/multilabel-reading-flow-energy-observations.js';
import { energyForestForward, energyLinearForward } from '../../data/multilabel-reading-flow-energy-models.js';
import { FlowControls, FlowReadout, MultiLabelCanvas, MultiLabelFigure, MultiLabelQuantity, MultiLabelTable, multilabelNumber as number } from './MultiLabelReadingFlowControls.jsx';
const colors = ['#f0b45b', '#75adff'];
const names = ['Heating', 'Cooling'];
const shortFeatures = ['X1 compactness', 'X2 surface', 'X3 wall', 'X4 roof', 'X5 height', 'X7 glazing', 'X6=2', 'X6=3', 'X6=4', 'X6=5', 'X8=0', 'X8=1', 'X8=2', 'X8=3', 'X8=4', 'X8=5'];
const sha256 = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(value => value.toString(16).padStart(2, '0')).join('');
function useSavedForest(ref, attempt) {
  const [near, setNear] = useState(false),
    [model, setModel] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true);
        observer.disconnect();
      }
    }, {
      rootMargin: '600px'
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  useEffect(() => {
    if (!near) return;
    const controller = new AbortController();
    setError('');
    async function load() {
      const response = await fetch('/learn-code/multi-label-multi-output-learning/energy-multioutput-models.json', {
        signal: controller.signal
      });
      if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw Error('The saved forest could not load.');
      const bytes = await response.arrayBuffer();
      if ((await sha256(bytes)) !== saved.provenance['energy-multioutput-models.json']) throw Error('The saved model file differs from this recorded experiment.');
      const state = JSON.parse(new TextDecoder('utf-8', {
        fatal: true
      }).decode(bytes));
      if (state.models.S2?.forests?.[0]?.trees?.length !== 300 || state.models.S2.training_rows !== 512) throw Error('The complete recorded S2 forest is required.');
      if (!controller.signal.aborted) setModel(state.models.S2);
    }
    load().catch(failure => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [near, attempt]);
  return {
    model,
    error,
    near
  };
}
// Encoded coordinate i comes from original input X(j + 1): numeric X1–X5, then X7, then the
// four X6 indicators and the six X8 indicators.
const sourceInput = i => i < 5 ? i : i === 5 ? 6 : i < 10 ? 5 : 7;
const BLOCK = 190;
// Only coordinates with a nonzero coefficient for some output are drawn; every other
// coordinate is one explicit zero-contribution row, because 0 × value adds exactly 0.
function LinearCircuit({
  point,
  forward
}) {
  const coef = saved.savedLinear.coef_output_by_feature;
  const active = forward.encoded.map((_, i) => i).filter(i => coef.some(row => row[i] !== 0));
  const zero = forward.encoded.length - active.length;
  const zeroInputs = [...new Set(forward.encoded.map((_, i) => i).filter(i => !active.includes(i)).map(sourceInput))].sort((a, b) => a - b).map(j => `X${j + 1}`);
  const columns = [150, 320];
  const outer = [-1, 1];
  const shift = (active.length - 1) * BLOCK;
  const zeroTop = 278 + shift, zeroBottom = 364 + shift, sumY = 404 + shift;
  return <MultiLabelCanvas
    width={470}
    height={sumY + 330}
    title={`Actual G3 linear fitted state for one CSV row: the ${active.length === 1 ? 'one encoded coordinate' : `${active.length} encoded coordinates`} with a nonzero coefficient, a row for the ${zero} zero-coefficient coordinates, then the sum, bias and target inverse for Heating (amber) and Cooling (blue)`}
  >
    <text x={16} y={26}>Heating amber · Cooling blue</text>
    {active.map((i, k) => {
      const top = k * BLOCK, j = sourceInput(i), value = forward.encoded[i];
      return <g key={i}>
        <circle cx={40} cy={top + 74} r={17} fill="#111114" stroke="#d5c3df" />
        <text x={40} y={top + 81} textAnchor="middle">{j + 1}</text>
        <text x={66} y={top + 81}>X{j + 1} = {number(point[j])}</text>
        <path d={`M40,${top + 91} V${top + 140} H180`} stroke="#d5c3df" fill="none" />
        <rect x={180} y={top + 121} width={110} height={38} fill="#111114" stroke="#d5c3df" />
        <text x={235} y={top + 147} textAnchor="middle">{number(value)}</text>
        <text x={298} y={top + 135}>{shortFeatures[i]}</text>
        <text x={298} y={top + 157}>scaled</text>
        <path d={`M235,${top + 159} V${top + 176} M${columns[0]},${top + 176} H${columns[1]} M${columns[0]},${top + 176} V${top + 188} M${columns[1]},${top + 176} V${top + 188}`} stroke="#d5c3df" fill="none" />
        {[0, 1].map(o => <g key={o}>
          <text x={columns[o]} y={top + 210} textAnchor="middle" style={{ fill: colors[o] }}>{number(coef[o][i])} × {number(value)}</text>
          <text x={columns[o]} y={top + 234} textAnchor="middle" style={{ fill: colors[o] }}>→ {number(forward.contributions[i][o])}</text>
          <path d={`M${columns[o]},${top + 242} V${top + 252} H${o ? 444 : 26} V${sumY} H${columns[o] + (o ? 24 : -24)}`} stroke={colors[o]} fill="none" />
        </g>)}
      </g>;
    })}
    {zero > 0 && <g>
      <rect x={62} y={zeroTop} width={346} height={zeroBottom - zeroTop} fill="#111114" stroke="#77747c" strokeDasharray="5 4" />
      <text x={235} y={zeroTop + 26} textAnchor="middle" style={{ fill: '#c7c0ce' }}>{zero} zero-coefficient features</text>
      <text x={235} y={zeroTop + 50} textAnchor="middle" style={{ fill: '#c7c0ce' }}>from {zeroInputs.join(', ')}</text>
      <text x={235} y={zeroTop + 74} textAnchor="middle" style={{ fill: '#c7c0ce' }}>contribute 0 to both sums</text>
      {[0, 1].map(o => <path key={o} d={`M${columns[o]},${zeroBottom} V${sumY - 24}`} stroke="#77747c" strokeDasharray="5 4" fill="none" />)}
    </g>}
    {[0, 1].map(o => {
      const x = columns[o], side = outer[o], labelX = x + side * 32, anchor = side < 0 ? 'end' : 'start';
      return <g key={o}>
        <circle cx={x} cy={sumY} r={24} fill="#111114" stroke={colors[o]} />
        <text x={x} y={sumY + 7} textAnchor="middle" style={{ fill: colors[o] }}>Σ</text>
        <path d={`M${x},${sumY + 24} V${sumY + 44} M${x},${sumY + 86} V${sumY + 104} M${x},${sumY + 142} V${sumY + 160} M${x},${sumY + 202} V${sumY + 220} M${x},${sumY + 262} V${sumY + 280}`} stroke={colors[o]} fill="none" />
        <circle cx={x} cy={sumY + 65} r={21} fill="#111114" stroke={colors[o]} />
        <text x={x} y={sumY + 72} textAnchor="middle">+</text>
        <text x={labelX} y={sumY + 72} textAnchor={anchor} style={{ fill: colors[o] }}>b {number(saved.savedLinear.intercept[o])}</text>
        <rect x={x - 52} y={sumY + 104} width={104} height={38} fill="#111114" stroke={colors[o]} />
        <text x={x} y={sumY + 130} textAnchor="middle" style={{ fill: colors[o] }}>{number(forward.standardized[o])}</text>
        <text x={x + side * 60} y={sumY + 130} textAnchor={anchor} style={{ fill: colors[o] }}>scaled</text>
        <circle cx={x} cy={sumY + 181} r={21} fill="#111114" stroke={colors[o]} />
        <text x={x} y={sumY + 188} textAnchor="middle">×</text>
        <text x={labelX} y={sumY + 188} textAnchor={anchor} style={{ fill: colors[o] }}>σ {number(saved.savedLinear.target_scale[o])}</text>
        <circle cx={x} cy={sumY + 241} r={21} fill="#111114" stroke={colors[o]} />
        <text x={x} y={sumY + 248} textAnchor="middle">+</text>
        <text x={labelX} y={sumY + 248} textAnchor={anchor} style={{ fill: colors[o] }}>μ {number(saved.savedLinear.target_mean[o])}</text>
        <text x={x} y={sumY + 306} textAnchor="middle" style={{ fill: colors[o] }}>{names[o]} {number(forward.prediction[o])}</text>
      </g>;
    })}
  </MultiLabelCanvas>;
}
// One narrow composition (470 units, like LinearCircuit) so every label stays whole and at
// least 12 CSS px in a narrow column with large text: each split is a small diamond on the
// path with its test written beside it, then the leaf, all 300 member leaves, their mean and
// the target inverse for each output.
function ForestCircuit({
  model,
  forward,
  member
}) {
  const step = 96,
    first = 104;
  const lastY = first + (forward.selected.path.length - 1) * step;
  const leafTop = lastY + 60,
    gridTop = leafTop + 140,
    perRow = 15,
    gridBottom = gridTop + Math.ceil(forward.leaves.length / perRow) * 15,
    meanY = gridBottom + 60,
    columns = [110, 330],
    cells = [120, 345];
  return <MultiLabelCanvas
    width={470}
    height={meanY + 440}
    title={`Actual S2 member ${member} complete query path into a two-output leaf, followed by all 300 standardized member leaves, their mean and connected target inverse`}
  >
    <text x={16} y={26}>S2 shared forest · member {member} of 300</text>
    <text x={16} y={60}>Encoded query → float32 inputs ≤ saved float64 thresholds. This is the real member path.</text>
    {forward.selected.path.map((split, i) => {
      const y = first + i * step;
      return <g key={split.node}>
        <path d={`M40,${y - 24} L64,${y} L40,${y + 24} L16,${y} Z`} fill="#111114" stroke="#d5c3df" />
        {i > 0 && <path d={`M40,${y - step + 24} V${y - 24}`} fill="none" stroke="#eee8f0" />}
        <path d={split.left ? `M64,${y} H72` : `M16,${y} H6`} fill="none" stroke="#655f6c" />
        <text x={80} y={y - 12}>node {split.node} · {shortFeatures[split.feature]}</text>
        <text x={80} y={y + 12}>{number(split.value, 12)} ≤ {number(split.threshold, 12)}</text>
        <text x={80} y={y + 36}>taken: {split.left ? 'true → left' : 'false → right'} {split.next}</text>
      </g>;
    })}
    <path d={`M40,${lastY + 24} V${leafTop}`} stroke="#d5c3df" fill="none" />
    <rect x={16} y={leafTop} width={438} height={78} fill="#111114" stroke="#d5c3df" />
    <text x={32} y={leafTop + 28}>leaf node {forward.selected.node} · one vector</text>
    {[0, 1].map(j => <text
      key={j}
      x={32 + j * 218}
      y={leafTop + 62}
      style={{
        fill: colors[j]
      }}
    >{names[j]} {number(forward.selected.leaf[j])}</text>)}
    <text x={16} y={leafTop + 112}>All 300 actual member leaves contribute; white outline is member {member}.</text>
    {forward.leaves.map((row, i) => {
      const x = 16 + i % perRow * 29,
        y = gridTop + Math.floor(i / perRow) * 15;
      return <g key={i}>
        <rect x={x} y={y} width={26} height={11} fill="#151519" stroke={i === member ? '#fff' : '#655f6c'} strokeWidth={i === member ? 3 : 1} />
        <path d={`M${x + 2},${y + 3} h9 M${x + 13},${y + 8} h7`} stroke={colors[0]} />
        <circle cx={x + 22} cy={y + 8} r={2} fill={colors[1]} />
      </g>;
    })}
    <path d={`M60,${gridBottom + 4} V${meanY - 25}`} fill="none" stroke="#d5c3df" />
    <circle cx={60} cy={meanY} r={25} fill="#111114" stroke="#d5c3df" />
    <text x={60} y={meanY + 7} textAnchor="middle">Σ</text>
    <path d={`M85,${meanY} H157`} stroke="#d5c3df" fill="none" />
    <circle cx={190} cy={meanY} r={33} fill="#111114" stroke="#d5c3df" />
    <text x={190} y={meanY + 7} textAnchor="middle">÷300</text>
    <text x={235} y={meanY + 7}>standardized means</text>
    <path d={`M190,${meanY + 33} V${meanY + 60}`} stroke="#d5c3df" fill="none" />
    <rect x={16} y={meanY + 60} width={438} height={42} fill="#111114" stroke="#d5c3df" />
    <path d={`M235,${meanY + 60} V${meanY + 102}`} stroke="#d5c3df" fill="none" />
    {[0, 1].map(j => {
      const x = columns[j];
      return <g key={j}>
        <text
          x={cells[j]}
          y={meanY + 88}
          textAnchor="middle"
          style={{
            fill: colors[j]
          }}
        >{names[j]} {number(forward.standardized[j])}</text>
        <path d={`M${x},${meanY + 102} V${meanY + 129} M${x},${meanY + 171} V${meanY + 189} M${x},${meanY + 231} V${meanY + 250}`} stroke={colors[j]} fill="none" />
        <circle cx={x} cy={meanY + 150} r={21} fill="#111114" stroke={colors[j]} />
        <text x={x} y={meanY + 157} textAnchor="middle">×</text>
        <text
          x={x + 30}
          y={meanY + 157}
          style={{
            fill: colors[j]
          }}
        >σ {number(model.target_scale[j])}</text>
        <circle cx={x} cy={meanY + 210} r={21} fill="#111114" stroke={colors[j]} />
        <text x={x} y={meanY + 217} textAnchor="middle">+</text>
        <text
          x={x + 30}
          y={meanY + 217}
          style={{
            fill: colors[j]
          }}
        >μ {number(model.target_mean[j])}</text>
        <text
          x={16}
          y={meanY + 282 + j * 32}
          style={{
            fill: colors[j]
          }}
        >{names[j]} forest prediction {number(forward.prediction[j])}</text>
        <text
          x={16}
          y={meanY + 356 + j * 32}
          style={{
            fill: colors[j]
          }}
        >{names[j]} member raw leaf {number(forward.selectedPrediction[j])}</text>
      </g>;
    })}
    <text x={16} y={meanY + 426}>Short side stubs are untaken branches. A member leaf and the mean of 300 members are different outputs.</text>
  </MultiLabelCanvas>;
}
export function EnergySavedForwardFigure() {
  // The G3 path and the S2 path each keep their own row, so every field stays within one screen
  // of what it changes; "Use G3 row" copies the upper row into the forest path.
  const [rowId, setRowId] = useState(4),
    [forestRow, setForestRow] = useState(4),
    [member, setMember] = useState(0),
    [revision, setRevision] = useState(0),
    [forestRevision, setForestRevision] = useState(0),
    [attempt, setAttempt] = useState(0);
  const forestRef = useRef(null),
    loading = useSavedForest(forestRef, attempt);
  const row = saved.rows[rowId],
    point = row.slice(0, 8),
    truth = row.slice(8);
  const linear = energyLinearForward(saved.savedLinear, point);
  const forestPoint = saved.rows[forestRow].slice(0, 8);
  const forest = loading.model ? energyForestForward(loading.model, forestPoint, member) : null;
  const split = Object.keys(saved.rowIds).find(name => saved.rowIds[name].includes(rowId));
  return <MultiLabelFigure
    job="D64"
    description="Actual G3 coefficient contributions and a separately saved S2 forest both reconstruct one named source row; truth stays outside both prediction paths"
  >
    <LinearCircuit point={point} forward={linear} />
    <FlowControls>
      <MultiLabelQuantity
        label="CSV row ID (G3 path)"
        value={rowId}
        min={0}
        max={767}
        integer
        revision={revision}
        onChange={setRowId}
      />
      <button
        type="button"
        onClick={() => {
          setRowId(4);
          setRevision(value => value + 1);
        }}
      >Reset G3 row</button>
    </FlowControls>
    <FlowReadout>CSV row {rowId}, worksheet row {saved.sourceWorksheetRows[rowId]}, geometry G{String(saved.ranks[rowId]).padStart(2, '0')} is {split}. Saved overall G3 predicts [{linear.prediction.map(value => number(value)).join(', ')}]. Diagnostics after prediction: truth [{truth.join(', ')}], prediction − truth [{linear.prediction.map((value, j) => number(value - truth[j])).join(', ')}].</FlowReadout>
    <MultiLabelTable caption="Every actual G3 encoded feature, fitted coefficient and contribution">
      <thead>
        <tr>
          <th>Feature</th>
          <th>Training mean</th>
          <th>Training scale</th>
          <th>Scaled query</th>
          <th>Heating coefficient</th>
          <th>Heating product</th>
          <th>Cooling coefficient</th>
          <th>Cooling product</th>
        </tr>
      </thead>
      <tbody>
        {linear.encoded.map((value, i) => <tr key={i}>
          <th>
            {saved.savedLinear.feature_names[i]}
          </th>
          <td>
            {number(saved.savedLinear.input_mean[i])}
          </td>
          <td>
            {number(saved.savedLinear.input_scale[i])}
          </td>
          <td>
            {number(value)}
          </td>
          {[0, 1].flatMap(j => [<td
            key={j + 'coef'}
            style={{
              color: colors[j]
            }}
          >
            {number(saved.savedLinear.coef_output_by_feature[j][i])}
          </td>, <td
            key={j + 'product'}
            style={{
              color: colors[j]
            }}
          >
            {number(linear.contributions[i][j])}
          </td>])}
        </tr>)}
      </tbody>
    </MultiLabelTable>
    <p>The drawing shows only the coordinate with a nonzero coefficient; the table above lists all 16 (orientation X6 makes 4 indicators, distribution X8 makes 6, plus numeric X1–X5 and X7). The 15 fitted zeros are actual zeros, so those coordinates add exactly 0 whatever their values. Height&apos;s mean 5.25 and scale 1.75 were fitted on training rows, not on this query, and observed truth enters only the post-prediction diagnostics.</p>
    <div ref={forestRef} data-saved-energy-forest="">
      {loading.error ? <p role="alert">{loading.error} <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry saved forest</button></p> : forest ? <ForestCircuit model={loading.model} forward={forest} member={member} /> : <p role="status">
        {loading.near ? 'Loading and checking the complete saved forest…' : 'The complete saved forest loads as you approach its actual path.'}
      </p>}
    </div>
    <FlowControls>
      <MultiLabelQuantity
        label="CSV row ID (S2 path)"
        value={forestRow}
        min={0}
        max={767}
        integer
        revision={forestRevision}
        onChange={setForestRow}
      />
      <MultiLabelQuantity
        label="S2 member ID"
        value={member}
        min={0}
        max={299}
        integer
        revision={forestRevision}
        onChange={setMember}
      />
      <button
        type="button"
        disabled={forestRow === rowId}
        onClick={() => {
          setForestRow(rowId);
          setForestRevision(value => value + 1);
        }}
      >Use the G3 path's row</button>
      <button
        type="button"
        onClick={() => {
          setForestRow(4);
          setMember(0);
          setForestRevision(value => value + 1);
        }}
      >Reset S2 row and member</button>
    </FlowControls>
    {forest && <>
      <MultiLabelTable
        live
        caption={`CSV row ${forestRow}: S2 member ${member} reaches node ${forest.selected.node}, standardized vector [${forest.selected.leaf.map(value => number(value)).join(', ')}], raw leaf [${forest.selectedPrediction.map(value => number(value)).join(', ')}]; all ${forest.members} members give forest mean [${forest.prediction.map(value => number(value)).join(', ')}]. All 300 actual S2 leaf vectors for this row, before their standardized mean and raw-target inverse.`}
      >
        <thead>
          <tr>
            <th>Member ID</th>
            <th>Heating standardized leaf</th>
            <th>Cooling standardized leaf</th>
          </tr>
        </thead>
        <tbody>
          {forest.leaves.map((leaf, id) => <tr key={id} aria-current={id === member ? 'true' : undefined}>
            <th>
              {id}
              {id === member ? ' · inspected' : ''}
            </th>
            {leaf.map((value, j) => <td
              key={j}
              style={{
                color: colors[j]
              }}
            >
              {number(value)}
            </td>)}
          </tr>)}
        </tbody>
      </MultiLabelTable>
      <p>This different saved family was its validation-selected family winner; it does not replace overall G3 or change the lock.</p>
    </>}
  </MultiLabelFigure>;
}
