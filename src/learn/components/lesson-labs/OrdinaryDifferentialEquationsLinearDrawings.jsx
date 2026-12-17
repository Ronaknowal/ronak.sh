import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { exponential2, linearSystemState } from '../../data/ordinary-differential-equations-models.js';
import {
  OdeFigure, OdeScene, OdePanels, OdePlot, OdeLabel, OdeArrow, OdeTable,
  odeSamples, odeFormat as f, odeColours as colour, odePlaceLabels, odeSegments, OdePlacedLabels,
} from './OrdinaryDifferentialEquationsReadingPrimitives.jsx';

const matrixText = matrix => matrix.map(row => `[${row.map(value => f(value, 4)).join(', ')}]`).join(' ');
const vectorText = vector => `(${vector.map(value => f(value, 4)).join(', ')})`;
const determinant = matrix => matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];

export function CoupledCompartments({ first = 9, second = 0 }) {
  return <OdeScene label="Two stored amounts and conserved transfers in opposite directions" width={440} height={285}>
    {[[80, first, colour.state, 'x₁'], [360, second, colour.second, 'x₂']].map(([x, amount, identity, name]) => <g key={name}>
      <rect x={x - 60} y={60} width={120} height={150} rx={5} fill={identity} fillOpacity={.1} stroke={identity} />
      <OdeLabel x={x} y={125} anchor="middle" colour={identity}>{name}={f(amount)}</OdeLabel>
      <OdeLabel x={x} y={155} anchor="middle">stored</OdeLabel>
    </g>)}
    {first !== 0 && <OdeArrow x1={146} y1={92} x2={294} y2={92} colour={colour.state} />}
    <OdeLabel x={220} y={72} anchor="middle" colour={colour.state}>x₁={f(first)} per time</OdeLabel>
    {second !== 0 && <OdeArrow x1={294} y1={178} x2={146} y2={178} colour={colour.second} />}
    <OdeLabel x={220} y={204} anchor="middle" colour={colour.second}>2x₂={f(2 * second)} per time</OdeLabel>
    <OdeLabel x={20} y={248}>x₁′=−x₁+2x₂={f(-first + 2 * second)}</OdeLabel>
    <OdeLabel x={20} y={276}>x₂′=x₁−2x₂={f(first - 2 * second)}</OdeLabel>
  </OdeScene>;
}

export function CouplingAtAState() {
  return <OdeFigure id="E29" caption="Amber is compartment x₁ and its outgoing transfer; violet is x₂ and its outgoing transfer 2x₂. Each transfer removes exactly the amount it adds elsewhere, so the two rates sum to 0 and the total stays inside the boundary. At (9,0) the complete rate is (−9, 9); each matrix row computes one coordinate rate.">
    <CoupledCompartments />
    <OdeTable label="Actual row products and column contributions"
      columns={['Rate coordinate', 'From x₁=9', 'From x₂=0', 'Total']}
      rows={[["x₁′", -9, 0, -9], ["x₂′", 9, 0, 9]]} />
  </OdeFigure>;
}

export function BasisDrawing({ matrix = [[-1, 0], [0, -2]], initial = [1, 1], time = .75, positiveFrame = false, showKey = false }) {
  const result = linearSystemState(matrix, initial, time);
  const columns = [[result.transition[0][0], result.transition[1][0]], [result.transition[0][1], result.transition[1][1]]];
  const weighted = columns.map((column, index) => column.map(value => value * initial[index]));
  const corners = [[0, 0], columns[0], columns[0].map((value, index) => value + columns[1][index]), columns[1], [0, 0]];
  const extent = Math.max(1, ...[...columns, ...weighted, ...corners, initial, result.state].flat().map(Math.abs)) * 1.3;
  const low = positiveFrame ? -.15 * extent / 1.3 : -extent;
  const v = vector => `(${vector.map(value => f(Math.abs(value) < 1e-12 ? 0 : value, 2)).join(', ')})`;
  return <>
    <OdePlot label="Initial and evolved basis columns, their parallelogram and the weighted state"
      xDomain={[low, extent]} yDomain={[low, extent]} height={640}
      xLabel="state coordinate x₁" yLabel="state coordinate x₂"
      references={[{ value: 0 }, { axis: 'x', value: 0 }]}
      series={[
        { points: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], colour: '#777', dashed: true },
        { points: corners, colour: '#999' },
      ]}>
      {({ x, y, left, right, top, bottom, labelScale }) => {
        const labels = odePlaceLabels([
          { point: [x(columns[0][0]), y(columns[0][1])], from: [x(0), y(0)], text: `U(t)e₁=${v(columns[0])}`, colour: colour.state },
          { point: [x(columns[1][0]), y(columns[1][1])], from: [x(0), y(0)], text: `U(t)e₂=${v(columns[1])}`, colour: colour.second },
          { point: [x(result.state[0]), y(result.state[1])], from: [x(weighted[0][0]), y(weighted[0][1])], text: 'x(t)', colour: '#eee' },
          { point: [x(initial[0]), y(initial[1])], from: [x(0), y(0)], text: `x₀=${v(initial)}`, colour: colour.comparison },
        ], { left: left + 4, right, top: top - 2, bottom: bottom - 4 }, { obstacles: [
          [x(low), y(0), x(extent), y(0)], [x(0), y(low), x(0), y(extent)],
          ...odeSegments([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(([a, b]) => [x(a), y(b)])),
          ...odeSegments(corners.map(([a, b]) => [x(a), y(b)])),
          ...[columns[0], columns[1], initial, weighted[0]].map(([a, b]) => [x(0), y(0), x(a), y(b)]),
          [x(weighted[0][0]), y(weighted[0][1]), x(result.state[0]), y(result.state[1])],
          [x(result.state[0]) - 6, y(result.state[1]), x(result.state[0]) + 6, y(result.state[1])],
        ], scale: labelScale });
        return <>
          {columns.map((column, index) => <OdeArrow key={index} x1={x(0)} y1={y(0)} x2={x(column[0])} y2={y(column[1])}
            colour={index ? colour.second : colour.state} />)}
          <OdeArrow x1={x(0)} y1={y(0)} x2={x(initial[0])} y2={y(initial[1])} colour={colour.comparison} dashed />
          <OdeArrow x1={x(0)} y1={y(0)} x2={x(weighted[0][0])} y2={y(weighted[0][1])} colour={colour.state} dashed width={3} />
          <OdeArrow x1={x(weighted[0][0])} y1={y(weighted[0][1])} x2={x(result.state[0])} y2={y(result.state[1])}
            colour={colour.second} dashed width={3} />
          <circle cx={x(result.state[0])} cy={y(result.state[1])} r={5} fill="#eee" />
          <OdePlacedLabels labels={labels} />
        </>;
      }}
    </OdePlot>
    {showKey && <p className="ode-diagram-key">Solid amber and violet arrows are the evolved columns U(t)e₁ and U(t)e₂, each labelled at its own arrowhead, by a short leader where the label had to move clear of other lines. Dashed amber and violet are the weighted pieces aU(t)e₁ and bU(t)e₂ placed head to tail; they meet at the white point x(t)=U(t)x₀. Rose dashed is x₀ = (a, b). Dashed grey is the unit square and solid grey its image.</p>}
    <OdeTable label="The two actual independent columns combine linearly"
      columns={['Object', 'Coordinates or value', 'Meaning']}
      rows={[
        ['amber column', vectorText(columns[0]), 'initial e₁ evolved'],
        ['violet column', vectorText(columns[1]), 'initial e₂ evolved'],
        ['selected x₀', vectorText(initial), 'weights a, b of the columns'],
        ['current state', vectorText(result.state), 'aU(t)e₁+bU(t)e₂'],
        ['det U(t)', f(determinant(result.transition)), 'nonzero for this flow'],
      ]} />
  </>;
}

export function EvolveIndependentColumns() {
  return <OdeFigure id="E30" caption="Dashed grey is the initial unit square and solid grey its image. Solid amber and violet arrows are the evolved columns U(t)e₁ and U(t)e₂, each labelled at its own arrowhead with its coordinates (a short leader in the same colour joins a label that had to move clear of other lines); they need not be eigenvectors. The dashed amber and violet arrows are the weighted pieces aU(t)e₁ and bU(t)e₂ placed head to tail, meeting at the white point x(t)=U(t)x₀. Rose dashed is x₀ itself. Here A=diag(−1,−2), t=0.75 and x₀=(1,1), so a=b=1 and each weighted piece lies on its column.">
    <BasisDrawing positiveFrame />
  </OdeFigure>;
}

function MatrixProductStage({ stage, layers }) {
  const generator = [[-1, 2], [1, -2]];
  const names = ['e₁', 'Ae₁', 'A²e₁'];
  const nodeX = [40, 300], nodeY = [80, 230];
  const identities = [colour.state, colour.second];
  // Each output node lists its two incoming contributions, coloured like the arrows they travel on.
  return <OdeScene label={`Matrix product ${stage + 1}: ${names[stage]} to ${names[stage + 1]}`} width={480} height={280}>
    {[0, 1].flatMap(source => [0, 1].map(target => {
      const contribution = generator[target][source] * layers[stage][source];
      return <OdeArrow key={`${source}/${target}`} x1={nodeX[0] + 25} y1={nodeY[source]} x2={nodeX[1] - 27} y2={nodeY[target]}
        colour={identities[source]} dashed={contribution === 0} />;
    }))}
    {[0, 1].map(side => <g key={side}>
      <OdeLabel x={nodeX[side]} y={36} anchor="middle">{names[stage + side]}</OdeLabel>
      {layers[stage + side].map((value, coordinate) => <g key={coordinate}>
        <circle cx={nodeX[side]} cy={nodeY[coordinate]} r={23} fill={identities[coordinate]} fillOpacity={.1} stroke={identities[coordinate]} />
        <OdeLabel x={nodeX[side]} y={nodeY[coordinate] + 6} anchor="middle">{f(value)}</OdeLabel>
      </g>)}
    </g>)}
    {[0, 1].map(target => <text key={target} x={nodeX[1] + 32} y={nodeY[target] + 6} className="ode-reading-label">
      <tspan fill="#ddd">= </tspan>
      {[0, 1].map(source => <tspan key={source} fill={identities[source]}>{source ? ' + ' : ''}{f(generator[target][source])}×{f(layers[stage][source])}</tspan>)}
    </text>)}
  </OdeScene>;
}

export function MatrixPowerPaths() {
  const layers = [[1, 0], [-1, 1], [3, -3]];
  const terms = [[1, 0], [-.25, .25], [.09375, -.09375]];
  const rows = ['I e₁', 'tA e₁', 't²A²e₁/2'];
  return <OdeFigure id="E31" caption="For A=[−1,2; 1,−2], each matrix product sends every coordinate (amber first, violet second) along two arrows; each output node adds its two incoming contributions, listed beside it in the colours of their arrows, and a dashed arrow carries zero. The second product combines the intermediate coordinates again. These layers are matrix-power coefficients, not successive physical times. The table applies the separate t=0.25 series weights.">
    <MatrixProductStage stage={0} layers={layers} />
    <MatrixProductStage stage={1} layers={layers} />
    <OdeTable label="The first three actual weighted series terms, t=0.25"
      columns={['Term', 'Vector', 'Partial sum']}
      rows={terms.map((term, index) => [rows[index], vectorText(term), vectorText(terms.slice(0, index + 1)
        .reduce((sum, vector) => sum.map((value, coordinate) => value + vector[coordinate]), [0, 0]))])} />
  </OdeFigure>;
}

export function SingularGeneratorFlow() {
  return <OdeFigure id="E32" caption="The generator N is singular, but U=I+tN is an invertible shear. At t=0.75 the amber column U(t)e₁ stays (1, 0) and the violet column U(t)e₂ is (1.5, 1); the grey parallelogram keeps area 1. The start x₀=(0, 1) (rose dashed) has weights a=0, b=1, so the white point x(t) is the violet column itself.">
    <BasisDrawing matrix={[[0, 2], [0, 0]]} initial={[0, 1]} time={.75} positiveFrame />
  </OdeFigure>;
}

export function BasisEvolutionLab() {
  const presets = {
    diagonal: [[-1, 0], [0, -2]],
    rotation: [[0, -2], [2, 0]],
    shear: [[0, 2], [0, 0]],
  };
  const [preset, setPreset] = useState('diagonal');
  const [time, setTime] = useState(.75);
  const [first, setFirst] = useState(1);
  const [second, setSecond] = useState(1);
  return <FlowLab id="ode-E33" label="Evolving basis columns combine into the selected complete state">
    <OdeFigure id="E33"><BasisDrawing matrix={presets[preset]} initial={[first, second]} time={time}
      positiveFrame={preset !== 'rotation' && first >= 0 && second >= 0} showKey /></OdeFigure>
    <FlowControls>
      <FlowChoice label="Introduced generator" value={preset} onChange={setPreset}
        options={[[ 'diagonal', 'Diagonal decay' ], [ 'rotation', 'Rotation' ], [ 'shear', 'Nilpotent shear' ]]} />
      <FlowSlider name="Time" value={time} min={0} max={2} step={.05} onChange={setTime} />
      <FlowSlider name="Weight a" value={first} min={-2} max={2} step={.25} onChange={setFirst} />
      <FlowSlider name="Weight b" value={second} min={-2} max={2} step={.25} onChange={setSecond} />
      <button type="button" onClick={() => { setPreset('diagonal'); setTime(.75); setFirst(1); setSecond(1); }}>Reset</button>
    </FlowControls>
    <FlowReadout>The unweighted columns keep their amber and violet identities; the dashed pieces use the chosen weights a and b. Axes expand to include the displayed vectors, and every exact coordinate remains in the table.</FlowReadout>
  </FlowLab>;
}

export function RepeatedModeCoupling() {
  const matrix = [[-1, 3], [0, -1]];
  const path = odeSamples(0, 3, time => time).map(([time]) => linearSystemState(matrix, [0, 1], time));
  return <OdeFigure id="E34" caption="The second coordinate decays while feeding the first. Its accumulated contribution is 3te⁻ᵗ. A missing second eigenvector does not remove the second independent solution.">
    <OdePlot label="Actual coupled coordinates of a decaying Jordan block"
      xDomain={[0, 3]} yDomain={[0, 1.3]} xLabel="time" yLabel="state coordinates"
      series={[
        { points: path.map(row => [row.time, row.state[0]]) },
        { points: path.map(row => [row.time, row.state[1]]), colour: colour.second },
      ]}>
      {({ x, y }) => <>
        <OdeLabel x={x(1.25)} y={y(1.12)}>amber x₁=3te⁻ᵗ</OdeLabel>
        <OdeLabel x={x(1.05)} y={y(.5)} colour={colour.second}>violet x₂=e⁻ᵗ</OdeLabel>
      </>}
    </OdePlot>
    <OdePlot label="The decaying-frame input is constant, so its integral grows linearly"
      xDomain={[0, 1]} yDomain={[0, 4]} xLabel="input time s" yLabel="eˢ·3x₂(s)=3"
      series={[{ points: [[0, 3], [1, 3]], colour: colour.input }]}>
      {({ x, y }) => <>
        <rect x={x(0)} y={y(3)} width={x(1) - x(0)} height={y(0) - y(3)} fill={colour.input} fillOpacity={.12} />
        <OdeLabel x={x(.5)} y={y(1.5)} anchor="middle">area 3t; multiply back by e⁻ᵗ</OdeLabel>
      </>}
    </OdePlot>
    <OdeTable label="The repeated mode produces two nonzero coordinates"
      columns={['Time', 'x₁', 'x₂', 'U(t)']}
      rows={[[1, f(3 / Math.E), f(1 / Math.E), matrixText(exponential2(matrix, 1))]]} />
  </OdeFigure>;
}

function SquaringStage({ title, matrix, generator = false, label }) {
  const X = value => 15 + (value + .2) * 68, Y = value => 30 + (1.4 - value) * 68;
  const image = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(point => matrix.map(row => row[0] * point[0] + row[1] * point[1]));
  const column = [matrix[0][1], matrix[1][1]];
  return <OdeScene label={title} width={250} height={190}>
    <OdeLabel x={10} y={18}>{title}</OdeLabel>
    <line x1={X(-.2)} x2={X(3.1)} y1={Y(0)} y2={Y(0)} stroke={colour.axis} />
    <line x1={X(0)} x2={X(0)} y1={Y(1.4)} y2={Y(-.3)} stroke={colour.axis} />
    <polyline points={[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')} fill="none" stroke="#777" strokeDasharray="5 4" />
    {!generator && <polygon points={image.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')} fill={colour.input} fillOpacity={.12} stroke={colour.input} />}
    <OdeArrow x1={X(0)} y1={Y(0)} x2={X(column[0])} y2={Y(column[1])} colour={colour.state} width={3} />
    {generator && <OdeArrow x1={X(0)} y1={Y(1)} x2={X(1)} y2={Y(1)} colour={colour.comparison} dashed />}
    <OdeLabel x={generator || column[0] < 1.5 ? X(column[0] + (generator ? 1 : 0)) + 6 : X(column[0]) - 4} y={Y(column[1]) - 12} anchor={generator || column[0] < 1.5 ? 'start' : 'end'} colour={generator ? colour.comparison : colour.state}>{label}</OdeLabel>
    {generator && <OdeLabel x={X(0) + 6} y={Y(.5)} colour={colour.state}>e₂</OdeLabel>}
    <OdeLabel x={125} y={182} anchor="middle">{generator ? 'B=[0,1; 0,0]' : `[${matrix[0].map(value => f(value)).join(',')}; ${matrix[1].map(value => f(value)).join(',')}]`}</OdeLabel>
  </OdeScene>;
}

export function ScalingAndSquaring() {
  const operators = [
    ['P=I+B/2', [[1, .5], [0, 1]]],
    ['Q=I−B/2', [[1, -.5], [0, 1]]],
    ['R=Q⁻¹P (solve QR=P)', [[1, 1], [0, 1]]],
    ['R² = exp(A)', [[1, 2], [0, 1]]],
  ];
  return <OdeFigure id="E35" caption="Three stages for A=[0,2; 0,0] with one halving (s=1). Stage 1 scales to B=A/2; the rose dashed arrow is B applied to the amber second basis vector e₂, a velocity (1, 0). Stage 2, the rational Padé step R=Q⁻¹P with P=I+B/2 and Q=I−B/2 maps the dashed unit square to the cyan parallelogram and e₂ to (1, 1). Stage 3 squares once to give R², which sends e₂ to (2, 1). The toy [1/1] approximation is exact here because B²=0; SciPy chooses orders and scaling from the actual matrix, so this special case is not its universal algorithm.">
    <OdePanels columns={3}>
      <SquaringStage title="1. scale: B=A/2" matrix={[[1, 0], [0, 1]]} generator label="Be₂=(1, 0)" />
      <SquaringStage title="2. Padé: R≈exp(B)" matrix={[[1, 1], [0, 1]]} label="Re₂=(1, 1)" />
      <SquaringStage title="3. square: R²" matrix={[[1, 2], [0, 1]]} label="R²e₂=(2, 1)" />
    </OdePanels>
    <OdeTable label="Every actual operator and its image of the second basis vector"
      columns={['Stage', 'Matrix', 'Image of e₂']}
      rows={operators.map(([name, matrix]) => [name, matrixText(matrix), vectorText([matrix[0][1], matrix[1][1]])])} />
  </OdeFigure>;
}
