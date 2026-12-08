import React, { useState } from 'react';
import * as model from '../../data/grouped-preference-models.js';
import {
  Figure,
  Identity,
  Controls,
  Select,
  NumberField,
  Table,
  Strip,
  Bars,
  Curves,
  curvePoints,
  Canvas,
  T,
  Node,
  Arrow2,
  StopBar,
  niceTicks,
  separate,
  textWidth,
  colours,
  ink,
  muted,
  fmt,
  vector,
} from './GroupedPreferenceElements.jsx';

const desirableColour = colours[2];
const undesirableColour = colours[3];

export function PairAndBinaryLabels() {
  const [fixture, setFixture] = useState('poor');
  const [threshold, setThreshold] = useState(0.5);
  const qualities = { poor: [0.2, 0.1], good: [0.9, 0.8], mixed: [0.8, 0.2] }[fixture];
  const left = 170;
  const right = 460;
  const x = (value) => left + value * (right - left);
  const tracks = [76, 150];
  const thresholdText = `threshold ${fmt(threshold, 3)}`;
  return (
    <Figure id="D21" label="Pair ordering versus individual labels">
      <Canvas
        height={252}
        label={`Two responses on a quality axis from 0 to 1, response 1 at ${qualities[0]} and response 2 at ${qualities[1]}, with a dashed threshold at ${fmt(threshold, 3)}. Response 1 is preferred to response 2 in every case; the threshold decides each one's individual label.`}
      >
        <T
          x={Math.max(4 + textWidth(thresholdText) / 2, Math.min(476 - textWidth(thresholdText) / 2, x(threshold)))}
          y={18}
          anchor="middle"
          colour="#fff"
        >
          {thresholdText}
        </T>
        <path d={`M${x(threshold)} 34V178`} stroke="#fff" strokeDasharray="5 4" strokeWidth="2" />
        {qualities.map((quality, index) => {
          const good = quality >= threshold;
          return (
            <g key={index}>
              <T x={4} y={tracks[index] - 13} colour={colours[index]}>
                response {index + 1}
              </T>
              <T x={4} y={tracks[index] + 13} colour={good ? desirableColour : undesirableColour}>
                {good ? '+ desirable' : '− undesirable'}
              </T>
              <path d={`M${left} ${tracks[index]}H${right}`} stroke="#444" strokeWidth="6" strokeLinecap="round" />
              <circle cx={x(quality)} cy={tracks[index]} r="9" fill={colours[index]} stroke="#111" strokeWidth="2" />
            </g>
          );
        })}
        <path d={`M${left} 190H${right}`} stroke="#888" />
        {[0, 0.25, 0.5, 0.75, 1].map((value) => (
          <g key={value}>
            <path d={`M${x(value)} 190v6`} stroke="#888" />
            <T x={x(value)} y={208} anchor="middle" colour={muted}>
              {fmt(value)}
            </T>
          </g>
        ))}
        <T x={(left + right) / 2} y={238} anchor="middle">
          declared quality →
        </T>
      </Canvas>
      <Controls
        reset={() => {
          setFixture('poor');
          setThreshold(0.5);
        }}
      >
        <Select
          label="Underlying quality"
          value={fixture}
          onChange={setFixture}
          options={[
            ['poor', 'Both poor'],
            ['good', 'Both good'],
            ['mixed', 'One good'],
          ]}
        />
        <NumberField
          label="Desirability threshold"
          value={threshold}
          min={0}
          max={1}
          onChange={setThreshold}
        />
      </Controls>
      <p>
        Comparison: response 1 ≻ response 2 in every case (quality {fmt(qualities[0])} versus{' '}
        {fmt(qualities[1])}). The threshold changes individual labels without changing the
        ordering. These quality numbers are illustrative, not measured human scores.
      </p>
    </Figure>
  );
}

export function KTOUtility() {
  const [distance, setDistance] = useState(0.7);
  const [beta, setBeta] = useState(0.5);
  const [weights, setWeights] = useState([1, 1]);
  const result = model.utility(distance, 0.2, beta, ...weights);
  const guide = [{ x: 0.2, label: 'k = 0.2', anchor: 'start' }];
  return (
    <Figure id="D22" label="KTO utility losses and derivative magnitudes">
      <Curves
        label="Weighted desirable and undesirable KTO losses against the unscaled log-ratio d, with the reference point k = 0.2 and the selected d marked"
        domain={[-12, 12]}
        marker={distance}
        markerLabel={`d = ${fmt(distance, 3)}`}
        guides={guide}
        xTitle="log-ratio d"
        yTitle="weighted loss"
        series={[
          {
            name: '+ desirable loss',
            short: 'desirable',
            colour: 2,
            points: curvePoints(
              -12,
              12,
              (value) => model.utility(value, 0.2, beta, ...weights).desirable,
            ),
          },
          {
            name: '− undesirable loss',
            short: 'undesirable',
            colour: 3,
            points: curvePoints(
              -12,
              12,
              (value) => model.utility(value, 0.2, beta, ...weights).undesirable,
            ),
          },
        ]}
      />
      <Controls
        reset={() => {
          setDistance(0.7);
          setBeta(0.5);
          setWeights([1, 1]);
        }}
      >
        <NumberField
          label="Log-ratio d"
          value={distance}
          min={-12}
          max={12}
          onChange={setDistance}
        />
        <NumberField label="β" value={beta} min={0.1} max={2} onChange={setBeta} />
        {weights.map((value, index) => (
          <NumberField
            key={index}
            label={index === 0 ? 'Desirable weight' : 'Undesirable weight'}
            value={value}
            min={0.1}
            max={3}
            onChange={(next) => setWeights(weights.map((old, i) => (i === index ? next : old)))}
          />
        ))}
      </Controls>
      <Curves
        label="Absolute derivatives of the two weighted KTO losses against d"
        domain={[-12, 12]}
        marker={distance}
        markerLabel={`d = ${fmt(distance, 3)}`}
        guides={guide}
        xTitle="log-ratio d"
        yTitle="|derivative|"
        series={[
          {
            name: '|desirable derivative|',
            short: 'desirable',
            colour: 2,
            points: curvePoints(
              -12,
              12,
              (value) => -model.utility(value, 0.2, beta, ...weights).desirableGradient,
            ),
          },
          {
            name: '|undesirable derivative|',
            short: 'undesirable',
            dashed: true,
            colour: 3,
            points: curvePoints(
              -12,
              12,
              (value) => model.utility(value, 0.2, beta, ...weights).undesirableGradient,
            ),
          },
        ]}
      />
      <p>
        Unscaled log-ratio d = {fmt(distance)}; fixed reference k = 0.2; signed distance d−k ={' '}
        {fmt(distance - 0.2)}; scaled u = β(d−k) = {fmt(result.u)}. Desirable loss{' '}
        {fmt(result.desirable)}, derivative {fmt(result.desirableGradient)}; undesirable loss{' '}
        {fmt(result.undesirable)}, derivative {fmt(result.undesirableGradient)}.
      </p>
      <p>
        Equal weights overlay the two derivative curves (the dashed undesirable curve lies on the
        desirable one); both extremes saturate.
      </p>
    </Figure>
  );
}

export function ReferencePairing() {
  const [offset, setOffset] = useState(1);
  const [first, setFirst] = useState(0.4);
  const [partition, setPartition] = useState(4);
  const [negative, setNegative] = useState(false);
  const scores = [
    [0.9, -0.3, 0.1, 0.4],
    [-0.2, 0.8, 0.6, -0.1],
    [0.5, 0.3, 0.7, -0.4],
    [0.2, 0.6, 0.1, 1.1],
  ];
  const effectiveOffset = partition === 2 ? 1 : offset;
  const paired = (row) =>
    Math.floor(row / partition) * partition +
    (((row % partition) - effectiveOffset + partition) % partition);
  const scoreAt = (row, column) => {
    if (row === 0 && column === paired(0)) return first;
    return negative ? -Math.abs(scores[row][column]) - 0.1 : scores[row][column];
  };
  const selected = scores.map((_, index) => scoreAt(index, paired(index)));
  const batches = Array.from({ length: 4 / partition }, (_, index) =>
    selected.slice(index * partition, (index + 1) * partition),
  );
  const centres = [64, 176, 288, 400];
  return (
    <Figure id="D23" label="Previous-completion mismatch pairing">
      <Canvas
        height={262}
        label={`Four prompts above four completions. Each prompt receives a mismatched completion: ${selected
          .map((_, index) => `x${index + 1} with y${paired(index) + 1}`)
          .join(', ')}. The chip under each prompt is that pair's log-ratio score; brackets show the microbatches.`}
      >
        {centres.map((cx, index) => (
          <g key={index}>
            <path d={`M${cx} 66V164`} stroke="#3a3a3a" strokeDasharray="2 5" />
            <Node x={cx - 44} y={4} w={88} h={34} lines={`x${'₁₂₃₄'[index]}`} colour={colours[index]} />
            <rect x={cx - 38} y={40} width={76} height={26} fill="#1e1e1e" stroke={colours[index]} />
            <T x={cx} y={53} anchor="middle" colour={colours[index]}>
              {String(Number(selected[index].toFixed(3)) || 0).replace('-', '−')}
            </T>
            <Node x={cx - 44} y={166} w={88} h={34} lines={`y${'₁₂₃₄'[index]}`} />
          </g>
        ))}
        {centres.map((cx, index) => {
          const source = centres[paired(index)];
          return (
            <Arrow2
              key={index}
              x1={source + (cx > source ? 14 : cx < source ? -14 : 0)}
              y1={164}
              x2={cx + (cx > source ? -10 : cx < source ? 10 : 0)}
              y2={70}
              colour={colours[index]}
              width={2.5}
            />
          );
        })}
        {batches.map((_, index) => {
          const from = centres[index * partition] - 44;
          const to = centres[index * partition + partition - 1] + 44;
          return (
            <g key={index}>
              <path d={`M${from} 210v8H${to}v-8`} stroke="#bbb" fill="none" />
              <T x={(from + to) / 2} y={240} anchor="middle" colour={muted}>
                microbatch {index + 1}
              </T>
            </g>
          );
        })}
      </Canvas>
      <Controls
        reset={() => {
          setOffset(1);
          setFirst(0.4);
          setPartition(4);
          setNegative(false);
        }}
      >
        <NumberField
          label="First selected mismatch score"
          value={first}
          onChange={(value) => {
            setFirst(value);
            setNegative(false);
          }}
        />
        <Select
          label="Positive positional roll"
          value={effectiveOffset}
          disabled={partition === 2}
          onChange={(value) => setOffset(Number(value))}
          options={[
            [1, '+1 (previous)'],
            [2, '+2'],
            [3, '+3'],
          ]}
        />
        <Select
          label="Actual microbatch partition"
          value={partition}
          onChange={(value) => setPartition(Number(value))}
          options={[
            [4, 'One batch of four'],
            [2, 'Two batches of two'],
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setFirst(-0.8);
            setNegative(true);
          }}
        >
          All mismatch scores negative
        </button>
      </Controls>
      {batches.map((batch, index) => (
        <p key={index}>
          Microbatch {index + 1}: {vector(batch)} → mean {fmt(model.mean(batch))} → max(0, mean) ={' '}
          {fmt(Math.max(0, model.mean(batch)))} → <span className="grouped-stop">detached</span>{' '}
          reference point.
        </p>
      ))}
      <p>
        Pairs: {selected.map((_, index) => `(x${index + 1}, y${paired(index) + 1})`).join(', ')}.
        Each chip is a constructed sequence log-ratio score for that mismatched pair; the dotted
        verticals are the observed records.
      </p>
      <p>
        Offset zero is excluded. Splitting the records into microbatches changes both the available
        partners and the reference estimates.
      </p>
    </Figure>
  );
}

export function WeightedClasses() {
  const [count, setCount] = useState(1);
  const [weight, setWeight] = useState(1);
  const terms = [...Array(count).fill(0.5 * weight), 0.5, 0.5, 0.5];
  const total = model.sum(terms);
  return (
    <Figure id="D24" label="Individual weighted terms and total-count reduction">
      <Strip
        label="Individual records"
        values={terms.map((value, index) => `${index < count ? '+ D' : '− U'}: ${fmt(value)}`)}
        coloursByIndex={terms.map((_, index) => (index < count ? 2 : 3))}
      />
      <Controls
        reset={() => {
          setCount(1);
          setWeight(1);
        }}
      >
        <NumberField
          label="Desirable class weight"
          value={weight}
          min={0.1}
          max={8}
          onChange={setWeight}
        />
        <Select
          label="Desirable record copies"
          value={count}
          onChange={(value) => setCount(Number(value))}
          options={[
            [1, 'One'],
            [2, 'Two'],
            [3, 'Three'],
          ]}
        />
      </Controls>
      <Bars
        label={`Class totals, ratio ${fmt((count * weight) / 3)} : 1`}
        maximum={Math.max(1.5, count * weight * 0.5)}
        rows={[
          {
            label: `${count} desirable × ${fmt(weight)} × 0.5`,
            value: count * weight * 0.5,
            colour: 2,
          },
          { label: '3 undesirable × 1 × 0.5', value: 1.5, colour: 3 },
        ]}
      />
      <Table
        label="Different denominators define different objectives"
        headers={['Reduction', 'Denominator', 'Value']}
        rows={[
          ['Actual KTO total example mean', count + 3, fmt(total / (count + 3))],
          [
            'Alternative weight-sum normalization',
            fmt(count * weight + 3),
            fmt(total / (count * weight + 3)),
          ],
          ['Alternative mean of class means', 2, fmt((weight * 0.5 + 0.5) / 2)],
        ]}
      />
      <p>
        The ratio n<sub>D</sub> λ<sub>D</sub> / n<sub>U</sub> λ<sub>U</sub> compares the two
        class totals for matched distances; here every unweighted term is 0.5.
      </p>
    </Figure>
  );
}

export function DetachedReference() {
  const [distance, setDistance] = useState(0.7);
  const reference = Math.max(0, 0.2 + 0.25 * distance);
  const result = model.utility(distance, reference, 0.5);
  const referenceSlope = 0.2 + 0.25 * distance > 0 ? 0.25 : 0;
  const amber = colours[2];
  return (
    <Figure id="D25" label="Detached mismatch branch and saturation">
      <Canvas
        height={226}
        label={`Two branches. The labelled score d feeds u = 0.5(d − k) and then the desirable loss, and the gradient returns to d. The mismatch mean 0.2 + 0.25d is clamped at zero to give k = ${fmt(reference, 4)}, which passes a stop-gradient before it enters u.`}
      >
        <Node x={24} y={8} w={196} h={40} lines="labelled d" colour={amber} />
        <Node x={24} y={92} w={196} h={40} lines="u = 0.5(d − k)" />
        <Node x={24} y={176} w={196} h={40} lines="desirable loss" />
        <Arrow2 x1={122} y1={48} x2={122} y2={90} colour={amber} />
        <Arrow2 x1={122} y1={132} x2={122} y2={174} />
        <path d="M24 196H10V28H22" stroke={amber} strokeWidth="2" strokeDasharray="6 4" fill="none" />
        <Arrow2 x1={14} y1={28} x2={24} y2={28} colour={amber} />
        <Node x={252} y={8} w={222} h={40} lines="0.2 + 0.25d" colour={colours[0]} dash="6 4" />
        <Node x={252} y={92} w={222} h={40} lines={`k = max(0,·) = ${fmt(reference, 3)}`} colour={colours[0]} />
        <Arrow2 x1={363} y1={48} x2={363} y2={90} colour={colours[0]} />
        <Arrow2 x1={252} y1={112} x2={222} y2={112} colour={colours[0]} />
        <StopBar x={238} y={112} horizontal={false} />
      </Canvas>
      <Curves
        domain={[-16, 8]}
        marker={distance}
        markerLabel={`d = ${fmt(distance, 3)}`}
        xTitle="labelled d"
        yTitle="desirable loss"
        label="Desirable loss against the labelled log-ratio d, with k recomputed at each displayed value"
        series={[
          {
            name: 'Loss at each displayed reference value',
            short: 'loss',
            colour: 2,
            points: curvePoints(
              -16,
              8,
              (value) => model.utility(value, Math.max(0, 0.2 + 0.25 * value), 0.5).desirable,
            ),
          },
        ]}
      />
      <Controls reset={() => setDistance(0.7)}>
        <NumberField
          label="Labelled log-ratio d"
          value={distance}
          min={-16}
          max={8}
          onChange={setDistance}
        />
        <button type="button" onClick={() => setDistance(-16)}>
          Confidently wrong desirable record
        </button>
      </Controls>
      <p>
        Current loss {fmt(result.desirable)}; intended gradient magnitude{' '}
        {fmt(-result.desirableGradient)}.
        {0.2 + 0.25 * distance === 0
          ? ' At this reference threshold the connected curve is nondifferentiable; its readout uses the zero-reference-side slope. The detached update derivative remains defined.'
          : ''}
      </p>
      <Table
        label="Derivative conventions at the selected point"
        headers={['Path', 'Derivative with respect to d']}
        rows={[
          ['Intended: hold k fixed', fmt(result.desirableGradient)],
          [
            'Wrong for this update: reconnect k(d)',
            fmt(result.desirableGradient * (1 - referenceSlope)),
          ],
        ]}
      />
      <p>
        The left branch carries the gradient (dashed amber return path) through d. The right branch
        is the constructed mismatch mean, clamped at zero; the double red bar stops its gradient
        before k enters u.
      </p>
      <p>
        The curve displays values with recomputed k; its geometric slope is the connected
        alternative, not the detached update derivative. At very negative d the desirable loss is
        high but both corrections become small.
      </p>
    </Figure>
  );
}
