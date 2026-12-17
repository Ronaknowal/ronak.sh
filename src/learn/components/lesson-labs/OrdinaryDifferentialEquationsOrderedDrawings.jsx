import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { orderedShears } from '../../data/ordinary-differential-equations-reading-models.js';
import { OdeFigure, OdePlot, OdeLabel, OdeArrow, OdeTable,
  odeFormat as f, odeColours as colour, odePlaceLabels, odeSegments, OdePlacedLabels } from './OrdinaryDifferentialEquationsReadingPrimitives.jsx';

const vector = values => `(${values.map(value => f(value, 4)).join(', ')})`;
const matrix = values => values.map(row => `[${row.map(value => f(value, 4)).join(', ')}]`).join(' ');
const square = operator => [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]
  .map(point => operator.map(row => row[0] * point[0] + row[1] * point[1]));

export function TwoTimeBasis() {
  const times = [.5, .75, 1], shear = time => time ** 2;
  return <OdeFigure id="E47" caption="For A(t)=2tN with N=[0,1; 0,0], U(t)=I+t²N. The cyan, violet and amber parallelograms are the evolved basis at s=0.5, r=0.75 and t=1, each with its second column U(·)e₂ labelled at the arrowhead. U(s)⁻¹ first removes the basis shear at s; U(t) then installs the basis at t. The two actual increments 0.3125 and 0.4375 add to 0.75, and the later transition multiplies on the left.">
    <OdePlot label="The actual evolving basis at s=.5, r=.75 and t=1"
      xDomain={[-.2, 2.2]} yDomain={[-.2, 2.2]} height={640}
      xLabel="first coordinate" yLabel="second coordinate"
      series={times.map((time, index) => ({ points: square([[1, shear(time)], [0, 1]]), colour: [colour.input, colour.second, colour.state][index] }))}>
      {({ x, y, left, right, top, bottom, labelScale }) => {
        const identities = [colour.input, colour.second, colour.state];
        const labels = odePlaceLabels(times.map((time, index) => ({ point: [x(shear(time)), y(1)], from: [x(0), y(0)],
          text: `U(${f(time)})e₂`, colour: identities[index] })), { left: left + 4, right, top: top - 2, bottom: bottom - 4 }, { obstacles: times.flatMap(time => [
          ...odeSegments(square([[1, shear(time)], [0, 1]]).map(([a, b]) => [x(a), y(b)])), [x(0), y(0), x(shear(time)), y(1)]]), scale: labelScale });
        return <>
          {times.map((time, index) => <OdeArrow key={time} x1={x(0)} y1={y(0)} x2={x(shear(time))} y2={y(1)} colour={identities[index]} />)}
          <OdePlacedLabels labels={labels} />
        </>;
      }}
    </OdePlot>
    <OdeTable label="Remove the old basis before installing the new one"
      columns={['Transition', 'Matrix', 'Second basis column at its end']}
      rows={[
        ['U(s), s=0.5', matrix([[1, .25], [0, 1]]), '(0.25, 1)'],
        ['Φ(r,s), r=0.75', matrix([[1, .3125], [0, 1]]), '(0.5625, 1)'],
        ['Φ(t,r), t=1', matrix([[1, .4375], [0, 1]]), '(1, 1)'],
        ['Φ(t,r)Φ(r,s)=Φ(t,s)', matrix([[1, .75], [0, 1]]), '(1, 1)'],
        ['det Φ for every interval here', 1, 'trace A=0'],
      ]} />
  </OdeFigure>;
}

function OrderDrawing({ horizontal = 1, vertical = 1, selected = 'upper', bases = false }) {
  const result = orderedShears(horizontal, vertical);
  const paths = [result.upperFirst, result.lowerFirst];
  const identities = [colour.state, colour.second];
  // The fixed figure keeps its unit shears large; the lab keeps one frame for every strength.
  const extent = bases ? 7.5 : 3.6;
  return <>
    <OdePlot label="Both real two-stage state paths expose their different intermediates"
      xDomain={[-.4, extent]} yDomain={[-.4, extent]} height={640}
      xLabel="state x₁" yLabel="state x₂" references={[{ value: 0 }, { axis: 'x', value: 0 }]}
      series={paths.map((path, index) => ({ points: [result.initial, path.intermediate, path.final],
        colour: identities[index], dashed: (selected === 'upper' ? 0 : 1) !== index, dots: true }))}>
      {({ x, y, left, right, top, bottom, labelScale }) => {
        const point = vector => `(${vector.map(value => f(value, 3)).join(', ')})`;
        const items = [{ point: result.initial, from: [0, 0], text: `start ${point(result.initial)}`, colour: '#eee' }];
        paths.forEach((path, index) => {
          items.push({ point: path.intermediate, from: result.initial, text: point(path.intermediate), colour: identities[index] });
          items.push({ point: path.final, from: path.intermediate, text: point(path.final), colour: identities[index] });
        });
        const seen = new Set();
        const unique = items.filter(item => {
          const key = item.point.map(value => value.toFixed(6)).join('/');
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        const labels = odePlaceLabels(unique.map(item => ({ ...item, point: [x(item.point[0]), y(item.point[1])],
          from: [x(item.from[0]), y(item.from[1])] })), { left: left + 4, right, top: top - 2, bottom: bottom - 4 }, { obstacles: [
          [x(-.4), y(0), x(extent), y(0)], [x(0), y(-.4), x(0), y(extent)],
          ...paths.flatMap(path => odeSegments([result.initial, path.intermediate, path.final].map(([a, b]) => [x(a), y(b)]))),
        ], scale: labelScale });
        return <>
          {paths.map((path, index) => <g key={index}>
            <OdeArrow x1={x(result.initial[0])} y1={y(result.initial[1])} x2={x(path.intermediate[0])} y2={y(path.intermediate[1])} colour={identities[index]} />
            <OdeArrow x1={x(path.intermediate[0])} y1={y(path.intermediate[1])} x2={x(path.final[0])} y2={y(path.final[1])} colour={identities[index]} />
          </g>)}
          <circle cx={x(result.initial[0])} cy={y(result.initial[1])} r={5} fill="#eee" />
          <OdePlacedLabels labels={labels} />
        </>;
      }}
    </OdePlot>
    {bases && <p className="ode-diagram-key">Amber is horizontal then vertical (YX). Violet is vertical then horizontal (XY). Both complete paths stay visible; the emphasized order is solid and the other dashed. Each intermediate and final state is labelled with its coordinates.</p>}
    {bases && <OdePlot label="The same two ordered operators produce different images of the unit square"
      xDomain={[-.3, 7.5]} yDomain={[-.3, 7.5]} height={640} xLabel="first basis coordinate" yLabel="second basis coordinate"
      series={[{ points: square([[1, 0], [0, 1]]), colour: '#888', dashed: true },
        ...paths.map((path, index) => ({ points: square(path.matrix), colour: identities[index] }))]} />}
    <OdeTable label="Actual operators, intermediate states and finals"
      columns={['Stage or comparison', 'Matrix or state']}
      rows={[
        ['horizontal X', matrix(result.upper)], ['vertical Y', matrix(result.lower)],
        ['amber Xx₀', vector(result.upperFirst.intermediate)], ['amber YXx₀', vector(result.upperFirst.final)],
        ['violet Yx₀', vector(result.lowerFirst.intermediate)], ['violet XYx₀', vector(result.lowerFirst.final)],
        ['YX', matrix(result.upperFirst.matrix)], ['XY', matrix(result.lowerFirst.matrix)],
        ['amber final minus violet final', vector(result.difference)],
      ]} />
  </>;
}

export function SwappedShearPaths() {
  return <OdeFigure id="E48" caption="Start at the white point (1,1). Amber is X then Y: it reaches (2,1), then (2,3). Violet is Y then X: it reaches (1,2), then (3,2). Each later shear sees the intermediate state produced by the first, and its factor acts on the left.">
    <OrderDrawing />
  </OdeFigure>;
}

export function OrderedShearLab() {
  const [horizontal, setHorizontal] = useState(1), [vertical, setVertical] = useState(1);
  const [selected, setSelected] = useState('upper');
  return <FlowLab id="ode-E49" label="Which intermediate state creates the final order difference?">
    <OdeFigure id="E49"><OrderDrawing horizontal={horizontal} vertical={vertical} selected={selected} bases /></OdeFigure>
    <FlowControls>
      <FlowSlider name="Horizontal shear strength" value={horizontal} min={0} max={2} step={.1} onChange={setHorizontal} />
      <FlowSlider name="Vertical shear strength" value={vertical} min={0} max={2} step={.1} onChange={setVertical} />
      <FlowChoice label="Emphasized order" value={selected} onChange={setSelected}
        options={[[ 'upper', 'Horizontal then vertical' ], [ 'lower', 'Vertical then horizontal' ]]} />
      <button type="button" onClick={() => { setHorizontal(1); setVertical(1); setSelected('upper'); }}>Reset</button>
    </FlowControls>
    <FlowReadout>The initial state (1,1) and axes stay fixed. A zero-strength shear is the identity; both orders then agree. In the lower drawing dashed grey is the original unit square, and the amber and violet parallelograms show both complete ordered maps.</FlowReadout>
  </FlowLab>;
}

export function CommutingVariableShear() {
  return <OdeFigure id="E50" caption="Every A(t)=2tN uses the same nilpotent direction N, so all pairs commute. The cyan parallelogram is the first increment 0.3125 and the amber one the combined shear: between s=0.5 and t=1 the integrated shear is t²−s²=0.75. Pairwise commutation is sufficient for the integral-exponential formula; perpendicular shear generators generally do not commute.">
    <OdePlot label="Successive same-direction shear increments combine into one actual shear"
      xDomain={[-.2, 2]} yDomain={[-.2, 1.5]} height={535} xLabel="first coordinate" yLabel="second coordinate"
      series={[{ points: square([[1, 0], [0, 1]]), colour: '#888', dashed: true },
        { points: square([[1, .3125], [0, 1]]), colour: colour.input },
        { points: square([[1, .75], [0, 1]]), colour: colour.state }]} />
    <OdeTable label="Same-direction increments commute; changing direction can change the operator"
      columns={['Operation', 'Actual operator']}
      rows={[
        ['first .3125, then .4375', '[1,.75;0,1]'],
        ['first .4375, then .3125', '[1,.75;0,1]'],
        ['unit horizontal then unit vertical', '[1,1;1,2]'],
        ['unit vertical then unit horizontal', '[2,1;1,1]'],
      ]} />
  </OdeFigure>;
}
