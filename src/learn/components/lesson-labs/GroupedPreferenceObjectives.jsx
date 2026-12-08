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
  Branches,
  Branch,
  Arrow,
  Curves,
  curvePoints,
  Canvas,
  T,
  Node,
  Arrow2,
  StopBar,
  CellGrid,
  Sub,
  colours,
  ink,
  muted,
  fmt,
  vector,
} from './GroupedPreferenceElements.jsx';

const roleColour = { current: colours[2], old: colours[0], reference: colours[1] };
const roleDash = { current: undefined, old: '6 4', reference: '2 4' };

export function PolicySnapshots() {
  const columns = [160, 245, 330, 420];
  const lanes = [
    { key: 'current', y: 76, lines: ['current', 'trained'], nodes: ['θ₀', 'θ₁', 'θ₂', 'θ₂'] },
    { key: 'old', y: 150, lines: ['old', 'samples'], nodes: ['θ₀', 'θ₀', 'θ₀', 'θ₂'] },
    { key: 'reference', y: 224, lines: ['reference', 'frozen'], nodes: ['θ₀', 'θ₀', 'θ₀', 'θ₀'] },
  ];
  return (
    <Figure id="D13" label="Old current and reference policy lifetimes">
      <Canvas
        height={262}
        label="Three lanes over time. The current policy moves θ0 to θ1 to θ2 through two gradient steps. The old policy is a copy of θ0 used for sampling and cached until the next rollout copies θ2. The reference stays a frozen copy of θ0."
      >
        {['sample', 'step 1', 'step 2', 'rollout 2'].map((text, index) => (
          <T key={text} x={columns[index]} y={16} anchor="middle" colour={muted}>
            {text}
          </T>
        ))}
        <path d={`M${columns[0] - 40} 34H470`} stroke="#555" />
        {lanes.map((lane) => {
          const colour = roleColour[lane.key];
          return (
            <g key={lane.key}>
              <T x={4} y={lane.y - 13} colour={colour}>
                {lane.lines[0]}
              </T>
              <T x={4} y={lane.y + 13} colour={muted}>
                {lane.lines[1]}
              </T>
              {columns.slice(1).map((x, index) =>
                lane.key === 'current' ? (
                  <Arrow2
                    key={x}
                    x1={columns[index] + 22}
                    y1={lane.y}
                    x2={x - 22}
                    y2={lane.y}
                    colour={colour}
                    width={3}
                  />
                ) : (
                  <path
                    key={x}
                    d={`M${columns[index] + 22} ${lane.y}H${x - 22}`}
                    stroke={colour}
                    strokeWidth="2.5"
                    strokeDasharray={roleDash[lane.key]}
                  />
                ),
              )}
              {lane.nodes.map((text, index) => (
                <g key={index}>
                  <circle
                    cx={columns[index]}
                    cy={lane.y}
                    r="20"
                    fill="#1c1c1c"
                    stroke={colour}
                    strokeWidth="2.5"
                    strokeDasharray={roleDash[lane.key]}
                  />
                  <T x={columns[index]} y={lane.y} anchor="middle">
                    {text}
                  </T>
                </g>
              ))}
            </g>
          );
        })}
        <Arrow2 x1={columns[0]} y1={96} x2={columns[0]} y2={128} colour={colours[0]} />
        <Arrow2 x1={columns[2] + 16} y1={90} x2={columns[3] - 14} y2={134} colour={colours[0]} />
      </Canvas>
      <p>
        Solid arrows on the current lane are optimizer steps; only that lane receives gradients.
        The old lane copies θ₀ to generate the rollout, keeps its cached log probabilities through
        both steps, and is refreshed by copying θ₂ at the next rollout (purple arrows). The
        reference lane is a frozen copy of θ₀; refreshing it would be a separate, explicitly chosen
        recipe event.
      </p>
      <p>
        This two-update lifetime diagram is constructed; a recipe using one update per rollout
        refreshes old sooner. The saved native demonstration below uses one rollout iteration.
      </p>
    </Figure>
  );
}

export function RatioBranches() {
  const [logs, setLogs] = useState([Math.log(1.5), Math.log(0.8), 0, 0]);
  const [length, setLength] = useState(2);
  const selected = logs.slice(0, length);
  const total = model.sum(selected);
  return (
    <Figure id="D14" label="Token sequence and geometric ratios">
      <Table
        label="Same tokens, fixed old probability 0.2"
        headers={['Token', 'Old p', 'Current p', 'Log change', 'Token ratio']}
        rows={selected.map((value, index) => [
          index + 1,
          0.2,
          fmt(0.2 * Math.exp(value)),
          fmt(value),
          fmt(Math.exp(value)),
        ])}
      />
      <Controls
        reset={() => {
          setLogs([Math.log(1.5), Math.log(0.8), 0, 0]);
          setLength(2);
        }}
      >
        <Select
          label="Response length"
          value={length}
          onChange={(value) => setLength(Number(value))}
          options={[
            [2, 'Two tokens'],
            [4, 'Four tokens'],
          ]}
        />
        {selected.map((value, index) => (
          <NumberField
            key={index}
            label={`Token ${index + 1} log change`}
            value={value}
            min={-1.5}
            max={1.5}
            onChange={(next) => setLogs(logs.map((old, i) => (i === index ? next : old)))}
          />
        ))}
        <button type="button" onClick={() => setLogs([0, 0, 0, 0])}>
          Equal old and current
        </button>
      </Controls>
      <Branches>
        <Branch index={0}>
          <p>Each log change → exp separately</p>
          <Strip values={selected.map((value) => fmt(Math.exp(value)))} />
          <p>Token ratios retain {length} separate terms.</p>
        </Branch>
        <Branch index={1}>
          <p>Σ log changes = {fmt(total)}</p>
          <Arrow>↓ exp (equivalently multiply ratios)</Arrow>
          <output>Full response ratio {fmt(Math.exp(total))}</output>
        </Branch>
        <Branch index={2}>
          <p>Σ log changes / L = {fmt(total / length)}</p>
          <Arrow>↓ exp</Arrow>
          <output>Geometric ratio {fmt(Math.exp(total / length))}</output>
        </Branch>
      </Branches>
      <p>
        The bounded current probabilities remain below one. Geometric averaging changes the weight;
        it is not ordinary whole-response importance sampling.
      </p>
    </Figure>
  );
}

function ClipPanel({ advantage, ratio, epsilon }) {
  const result = model.clipped(ratio, advantage, epsilon);
  return (
    <div>
      <Curves
        domain={[0, 2]}
        yDomain={[-2, 2]}
        marker={ratio}
        markerLabel={`ρ = ${fmt(ratio, 3)}`}
        guides={[
          { x: 1 - epsilon, label: `1−ε = ${fmt(1 - epsilon, 3)}`, anchor: 'end' },
          { x: 1 + epsilon, label: `1+ε = ${fmt(1 + epsilon, 3)}`, anchor: 'start' },
        ]}
        xTitle="ratio ρ"
        yTitle="surrogate S"
        label={`Advantage ${fmt(advantage)}: unclipped ρA and the clipped minimum surrogate against the ratio, with guides at 1 minus and 1 plus epsilon`}
        series={[
          {
            name: 'Unclipped ρA',
            short: 'ρA',
            dashed: true,
            colour: 1,
            points: curvePoints(0, 2, (value) => value * advantage),
          },
          {
            name: 'Minimum surrogate',
            short: 'clipped',
            colour: 2,
            points: curvePoints(0, 2, (value) => model.clipped(value, advantage, epsilon).surrogate),
          },
        ]}
      />
      <p>
        Advantage A = {fmt(advantage)}; bounds {fmt(1 - epsilon)} and {fmt(1 + epsilon)}. Raw{' '}
        {fmt(result.raw)}; bounded branch {fmt(result.bounded)}; minimum{' '}
        {fmt(result.surrogate)}; derivative dS/dρ {fmt(result.derivative)}. Loss is −S.{' '}
        {(advantage > 0 && ratio === 1 + epsilon) || (advantage < 0 && ratio === 1 - epsilon)
          ? 'At the kink, one-sided slopes differ; this readout uses the plateau-side slope.'
          : ''}
      </p>
    </div>
  );
}

export function ClippingSurfaces() {
  const [ratio, setRatio] = useState(1.5);
  const [epsilon, setEpsilon] = useState(0.2);
  const [zero, setZero] = useState(false);
  return (
    <Figure id="D15" label="Sign-sensitive clipped surrogate">
      <ClipPanel advantage={zero ? 0 : 1} ratio={ratio} epsilon={epsilon} />
      <Controls
        reset={() => {
          setRatio(1.5);
          setEpsilon(0.2);
          setZero(false);
        }}
      >
        <NumberField
          label="Current / old ratio"
          value={ratio}
          min={0}
          max={2}
          onChange={setRatio}
        />
        <NumberField
          label="Clipping ε"
          value={epsilon}
          min={0.05}
          max={0.5}
          onChange={setEpsilon}
        />
        <Select
          label="Reward advantage"
          value={zero ? 'zero' : 'signed'}
          onChange={(value) => setZero(value === 'zero')}
          options={[
            ['signed', 'Compare +1 and −1'],
            ['zero', 'Zero advantage'],
          ]}
        />
      </Controls>
      <ClipPanel advantage={zero ? 0 : -1} ratio={ratio} epsilon={epsilon} />
      <p>A plateau in a sampled loss term does not impose a hard probability or parameter bound.</p>
    </Figure>
  );
}

const fraction = (value) => {
  if (Math.abs(value) < 1e-12) return '0';
  for (let d = 1; d <= 64; d += 1) {
    const n = value * d;
    if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? String(Math.round(n)) : `${Math.round(n)}/${d}`;
  }
  return fmt(value, 3);
};

export function ReductionGrid() {
  const [rows, setRows] = useState([
    [1, 3],
    [2, 2, 2, 2],
  ]);
  const [equal, setEqual] = useState(false);
  const active = [rows[0], equal ? rows[1].slice(0, 2) : rows[1]];
  const results = model.reductions(active);
  const maxWeight = Math.max(...results.flatMap((result) => result.weights.flat()));
  const rowLabels = ['response 1', 'response 2'];
  const columnLabels = ['t1', 't2', 't3', 't4'];
  return (
    <Figure id="D16" label="Loss cells and reduction derivatives">
      <p>
        Rows are responses; columns t1–t4 are token positions. A dark cell marked “mask” contributes
        neither loss nor gradient.
      </p>
      <CellGrid
        label="Token-loss grid: response 1 has two selected tokens, response 2 has four or two; other cells are masked."
        corner="token losses"
        rowLabels={rowLabels}
        rowColours={[colours[0], colours[1]]}
        columnLabels={columnLabels}
        cellWidth={80}
        cell={(row, column) =>
          active[row][column] === undefined
            ? { text: 'mask', colour: muted, fill: '#111', stroke: '#333' }
            : { text: fmt(active[row][column], 3), colour: colours[row] }
        }
      />
      <Controls
        reset={() => {
          setRows([
            [1, 3],
            [2, 2, 2, 2],
          ]);
          setEqual(false);
        }}
      >
        <NumberField
          label="Short response, first loss"
          value={rows[0][0]}
          min={0}
          max={5}
          onChange={(next) => setRows([[next, rows[0][1]], rows[1]])}
        />
        <button
          type="button"
          onClick={() =>
            setRows([
              [1, 1],
              [3, 3, 3, 3],
            ])
          }
        >
          Changed losses 1 versus 3
        </button>
        <Select
          label="Response lengths"
          value={equal ? 'equal' : 'unequal'}
          onChange={(value) => setEqual(value === 'equal')}
          options={[
            ['unequal', '2 and 4 tokens'],
            ['equal', '2 and 2 tokens'],
          ]}
        />
      </Controls>
      {results.map((result) => (
        <CellGrid
          key={result.name}
          label={`${result.name} = ${fmt(result.value)}; derivative weight of each cell, shaded by size.`}
          corner={`${result.name} = ${fmt(result.value, 4)}; cell weights`}
          rowLabels={rowLabels}
          rowColours={[colours[0], colours[1]]}
          columnLabels={columnLabels}
          cellWidth={80}
          cell={(row, column) => {
            const weight = result.weights[row][column];
            return weight === undefined
              ? { text: '0', colour: muted, fill: '#111', stroke: '#333' }
              : {
                  text: fraction(weight),
                  fill: `rgba(239, 182, 107, ${(0.15 + 0.55 * (weight / maxWeight)).toFixed(3)})`,
                  colour: '#fff',
                };
          }}
        />
      ))}
      <p>
        Darker amber means a larger derivative weight; masked cells carry weight 0 under every
        reduction.
      </p>
    </Figure>
  );
}

export function SampledKL() {
  const [logits, setLogits] = useState([0.2, 0.3, 0.5].map(Math.log));
  const [sampling, setSampling] = useState('current');
  const q = [0.4, 0.4, 0.2];
  const p = model.softmax(logits);
  const weights = sampling === 'current' ? p : [0.2, 0.3, 0.5];
  const result = model.sampledKL(p, q, weights);
  return (
    <Figure id="D17" label="Sampled KL value and its weighting">
      <Bars
        label="Current probability"
        maximum={1}
        rows={p.map((value, index) => ({ label: ['A ◇', 'B ○', 'C △'][index], value }))}
      />
      <Controls
        reset={() => {
          setLogits([0.2, 0.3, 0.5].map(Math.log));
          setSampling('current');
        }}
      >
        <NumberField
          label="Current A logit"
          value={logits[0]}
          onChange={(value) => setLogits([value, logits[1], logits[2]])}
        />
        <Select
          label="Sampling weights"
          value={sampling}
          onChange={setSampling}
          options={[
            ['current', 'Current p'],
            ['old', 'Old (0.2, 0.3, 0.5)'],
          ]}
        />
        <button type="button" onClick={() => setLogits(q.map(Math.log))}>
          Current equals reference
        </button>
      </Controls>
      <p>
        Weighted k₃ = {fmt(result.sampled)}; exact KL(p || q) = {fmt(result.exact)}. Weights ={' '}
        {vector(weights)}.{' '}
        {sampling === 'current'
          ? 'Current-policy weighting gives the value identity.'
          : 'Fixed old weights need not give the current-policy KL.'}
      </p>
      <Table
        label="Per-action KL terms"
        headers={['Action', 'Current p', 'Reference q', 'log(p/q)', 'k₃', 'Sampling weight × k₃']}
        rows={p.map((value, index) => [
          <Identity index={index}>{['A ◇', 'B ○', 'C △'][index]}</Identity>,
          fmt(value),
          fmt(q[index]),
          fmt(result.logRatio[index]),
          fmt(result.k3[index]),
          fmt(weights[index] * result.k3[index]),
        ])}
      />
      <p>
        The expectation identity concerns values. Detaching a sampled quantity changes its
        derivative path.
      </p>
    </Figure>
  );
}

export function RegularizationPaths() {
  const [fixture, setFixture] = useState('sameOld');
  const values = { sameOld: [-1, -1, -0.5], differentOld: [-1, -1.4, -0.5], equal: [-1, -1, -1] }[
    fixture
  ];
  const [current, old, reference] = values;
  const plain = model.penaltyDerivative(current, old, reference);
  const corrected = model.penaltyDerivative(current, old, reference, true);
  const amber = roleColour.current;
  return (
    <Figure id="D18" label="Regularization gradient paths">
      <Canvas
        height={402}
        label="Two computation graphs. GRPO route: current score l and frozen reference h feed a k3 penalty added to the loss, and the gradient returns to l. RLOO route: old and reference scores form a penalty subtracted from the reward, leave-one-out centres it, a stop-gradient detaches the advantage, and it multiplies the current ratio before the loss."
      >
        <T x={4} y={15} weight="600">
          GRPO route: k₃ added to the loss
        </T>
        <path d="M410 70V30H75V40" stroke={amber} strokeWidth="2" strokeDasharray="6 4" fill="none" />
        <Arrow2 x1={75} y1={34} x2={75} y2={44} colour={amber} />
        <T x={250} y={48} anchor="middle" colour={amber}>
          gradient reaches l
        </T>
        <Node x={10} y={44} w={140} h={36} lines="current l" colour={amber} />
        <Node x={10} y={110} w={140} h={36} lines="reference h" colour={colours[1]} dash="2 4" />
        <Node x={196} y={74} w={112} h={40} lines="k₃(l, h)" />
        <Node x={336} y={74} w={134} h={40} lines="β k₃ → loss" />
        <Arrow2 x1={150} y1={66} x2={194} y2={88} colour={amber} />
        <Arrow2 x1={150} y1={126} x2={194} y2={102} colour={colours[1]} />
        <StopBar x={172} y={114} horizontal={false} />
        <Arrow2 x1={308} y1={94} x2={334} y2={94} />

        <T x={4} y={186} weight="600">
          RLOO route: penalty shapes the reward
        </T>
        <Node x={10} y={204} w={140} h={36} lines="old o" colour={colours[0]} dash="6 4" />
        <Node x={10} y={252} w={140} h={36} lines="reference h" colour={colours[1]} dash="2 4" />
        <Node x={178} y={226} w={130} h={40} lines="β Σ(o − h)" />
        <Node x={332} y={226} w={140} h={40} lines="r − penalty" />
        <Arrow2 x1={150} y1={224} x2={176} y2={240} colour={colours[0]} />
        <Arrow2 x1={150} y1={268} x2={176} y2={252} colour={colours[1]} />
        <Arrow2 x1={308} y1={246} x2={330} y2={246} />
        <Node x={322} y={300} w={150} h={40} lines="LOO advantage" />
        <Arrow2 x1={402} y1={266} x2={402} y2={298} />
        <Node x={178} y={300} w={120} h={40} lines="× ratio(l)" />
        <Arrow2 x1={322} y1={320} x2={300} y2={320} />
        <StopBar x={311} y={320} horizontal={false} />
        <Node x={10} y={300} w={140} h={40} lines="current l" colour={amber} />
        <Arrow2 x1={150} y1={320} x2={176} y2={320} colour={amber} />
        <Node x={178} y={358} w={120} h={36} lines="loss" />
        <Arrow2 x1={238} y1={340} x2={238} y2={356} />
        <path d="M178 376H70V344" stroke={amber} strokeWidth="2" strokeDasharray="6 4" fill="none" />
        <Arrow2 x1={70} y1={350} x2={70} y2={342} colour={amber} />
      </Canvas>
      <p>
        Double red bars are stop-gradients. In the GRPO route the reference input is detached and
        the gradient reaches l through k₃. In the RLOO route the whole advantage is detached, so the
        gradient reaches l only through the current sequence ratio.
      </p>
      <Controls reset={() => setFixture('sameOld')}>
        <Select
          label="Constructed scores"
          value={fixture}
          onChange={setFixture}
          options={[
            ['sameOld', 'Old = current ≠ ref'],
            ['differentOld', 'Old ≠ current ≠ ref'],
            ['equal', 'All three equal'],
          ]}
        />
      </Controls>
      <p>
        l = {fmt(current)}, o = {fmt(old)}, h = {fmt(reference)}; coefficient exp(l−o) ={' '}
        {fmt(plain.ratio)}. The table omits the common positive β multiplier. A coefficient equal
        to one can still have a nonzero derivative.
      </p>
      <Table
        label="Derivative with respect to one selected current log score l"
        headers={['Branch', 'Penalty value', 'd penalty / dl']}
        rows={[
          ['k₃', fmt(plain.value), fmt(plain.derivative)],
          ['exp(l−o) × k₃', fmt(corrected.value), fmt(corrected.derivative)],
          ['Wrong: wholly detached penalty', fmt(plain.value), '0'],
        ]}
      />
      <p>
        Fresh on-policy reward shaping can recover a score-function derivative. Reusing old samples
        with clipping creates a surrogate; these trainer paths are not universally equivalent.
      </p>
    </Figure>
  );
}

export function OnlineLoop() {
  const groups = [
    [0, 1, 1, 2],
    [2, 2, 2, 2],
  ];
  const left = 92;
  const cell = 58;
  const rowH = 30;
  const rowY = (group, row) => 56 + group * (4 * rowH + 14) + row * rowH;
  const amber = roleColour.current;
  return (
    <Figure id="D19" label="Complete grouped causal-model batch">
      <Canvas
        height={56 + 2 * (4 * rowH + 14) + 6}
        label="The batch as 8 rows, two prompts times four responses, by three token positions. Answer cells are selected, EOS cells are outlined in white, padding cells are hatched and masked out, and the fourth response of each prompt is cut at the length cap without EOS. Rewards and centred rewards sit at the right."
      >
        <defs>
          <pattern id="grouped-pad" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V8" stroke="#555" strokeWidth="3" />
          </pattern>
        </defs>
        <T x={4} y={15} colour={muted}>
          B × G = 8 rows, T = 3 positions
        </T>
        {['t1', 't2', 't3'].map((text, index) => (
          <T key={text} x={left + cell * index + cell / 2} y={42} anchor="middle" colour={muted}>
            {text}
          </T>
        ))}
        <T x={320} y={42} anchor="middle" colour={muted}>
          reward
        </T>
        <T x={418} y={42} anchor="middle" colour={muted}>
          centred
        </T>
        {groups.map((rewards, group) => {
          const center = model.mean(rewards);
          return rewards.map((reward, row) => {
            const y0 = rowY(group, row);
            const truncated = group === 0 && row === 0;
            const cells = truncated ? ['ans', 'tok', 'tok'] : ['ans', 'EOS', 'PAD'];
            return (
              <g key={`${group}${row}`}>
                <T x={4} y={y0 + rowH / 2} colour={colours[group]}>
                  p{group + 1} · d{row + 1}
                </T>
                {cells.map((text, index) => {
                  const pad = text === 'PAD';
                  return (
                    <g key={index}>
                      <rect
                        x={left + cell * index + 1}
                        y={y0 + 2}
                        width={cell - 2}
                        height={rowH - 4}
                        fill={pad ? 'url(#grouped-pad)' : 'rgba(239, 182, 107, .18)'}
                        stroke={text === 'EOS' ? '#fff' : pad ? '#444' : colours[group]}
                        strokeWidth={text === 'EOS' ? 2 : 1}
                      />
                      {!pad && (
                        <T x={left + cell * index + cell / 2} y={y0 + rowH / 2} anchor="middle" size={17}>
                          {text}
                        </T>
                      )}
                    </g>
                  );
                })}
                {truncated && (
                  <path d={`M${left + cell * 3 + 3} ${y0}v${rowH}`} stroke={colours[3]} strokeWidth="3" />
                )}
                <T x={320} y={y0 + rowH / 2} anchor="middle">
                  {fmt(reward)}
                </T>
                <T x={418} y={y0 + rowH / 2} anchor="middle" colour={colours[group]}>
                  {fmt(reward - center)}
                </T>
              </g>
            );
          });
        })}
      </Canvas>
      <p>
        The batch holds B = 2 prompts × G = 4 sampled responses as 8 rows of selected token
        positions. White-outlined cells are genuine EOS actions; hatched PAD cells are masked out.
        The red bar marks a response cut at the three-token cap with no manufactured EOS; the strict parser rejects it, so its reward is 0. Prompt 2’s
        rewards are all 2, so its centred rewards are zero; a nonzero reference term can still
        contribute.
      </p>
      <Canvas
        height={420}
        label="The same token batch is scored by three models: the current policy, which is trained, the old policy, whose scores are cached, and the frozen reference. Their per-token log probabilities feed the ratio and the k3 penalty, then the surrogate, then the masked reduction to a scalar loss, whose gradient returns only to the current model."
      >
        <Node x={110} y={4} w={260} h={34} lines="batch tokens + mask" />
        <Arrow2 x1={170} y1={38} x2={80} y2={70} colour={amber} />
        <Arrow2 x1={240} y1={38} x2={240} y2={70} colour={colours[0]} />
        <Arrow2 x1={310} y1={38} x2={400} y2={70} colour={colours[1]} />
        <Node x={10} y={72} w={140} h={52} lines={[<>current π<Sub>θ</Sub></>, 'trained']} colour={amber} />
        <Node x={170} y={72} w={140} h={52} lines={[<>old π<Sub>old</Sub></>, 'cached']} colour={colours[0]} dash="6 4" />
        <Node x={330} y={72} w={140} h={52} lines={['reference', 'frozen']} colour={colours[1]} dash="2 4" />
        {[80, 240, 400].map((cx, index) => (
          <g key={cx}>
            <path d={`M${cx} 124V146`} stroke={[amber, colours[0], colours[1]][index]} strokeWidth="2" />
            {[0, 1, 2].map((t) => (
              <rect
                key={t}
                x={cx - 45 + t * 30}
                y={148}
                width={28}
                height={24}
                fill="#1e1e1e"
                stroke={[amber, colours[0], colours[1]][index]}
              />
            ))}
            <T x={cx} y={190} anchor="middle" colour={[amber, colours[0], colours[1]][index]}>
              {[<>log π<Sub>θ</Sub></>, <>log π<Sub>old</Sub></>, <>log π<Sub>ref</Sub></>][index]}
            </T>
          </g>
        ))}
        <StopBar x={226} y={212} />
        <StopBar x={394} y={212} />
        <Arrow2 x1={80} y1={202} x2={120} y2={238} colour={amber} />
        <path d="M104 202V226H300" stroke={amber} strokeWidth="2" fill="none" />
        <Arrow2 x1={300} y1={226} x2={300} y2={238} colour={amber} />
        <Arrow2 x1={240} y1={202} x2={190} y2={238} colour={colours[0]} />
        <Arrow2 x1={400} y1={202} x2={380} y2={238} colour={colours[1]} />
        <Node x={60} y={240} w={170} h={40} lines={<>ρ: π<Sub>θ</Sub> vs π<Sub>old</Sub></>} />
        <Node x={260} y={240} w={170} h={40} lines={<>k₃: π<Sub>θ</Sub> vs π<Sub>ref</Sub></>} />
        <Arrow2 x1={145} y1={280} x2={200} y2={306} />
        <Arrow2 x1={345} y1={280} x2={290} y2={306} />
        <Node x={100} y={308} w={280} h={40} lines="−S(ρ, A) + β k₃" />
        <Arrow2 x1={240} y1={348} x2={240} y2={368} />
        <Node x={100} y={370} w={280} h={40} lines="mask → reduce → loss" />
        <path d="M100 390H16V132" stroke={amber} strokeWidth="2" strokeDasharray="6 4" fill="none" />
        <Arrow2 x1={16} y1={140} x2={16} y2={126} colour={amber} />
        <T x={24} y={296} colour={amber}>
          backward
        </T>
      </Canvas>
      <p>
        All three models read the same tokens. Only the current model keeps a gradient; the old and
        reference scores pass through stop-gradients (double red bars). The ratio compares the current
        scores with the old ones and k₃ compares them with the reference; these terms
        combine with the detached advantages A, the selected-token mask chooses which cells count,
        the declared reduction gives one scalar, and backward runs through the current decoder
        before the optimizer saves the updated weights. Generation and reward work scale with B × G
        selected responses.
      </p>
    </Figure>
  );
}

export function NativeConfigurations() {
  return (
    <Figure id="D20" label="Exact native configuration correspondence">
      <Table
        label="Pinned TRL 1.14.2; names alone do not define a recipe"
        headers={[
          'Object',
          'Selected DeepSeekMath-style GRPO',
          'Selected RLOO',
          'Current GRPO default',
        ]}
        rows={[
          [
            <a href="#grouped-D11">Advantage scaling (section 6)</a>,
            'group sample std + ε',
            <code key="na">normalize_<wbr />advantages=<wbr />False</code>,
            'group',
          ],
          [
            <a href="#grouped-D14">Importance ratio (section 7)</a>,
            'token',
            'whole-sequence product',
            'token',
          ],
          [
            <a href="#grouped-D16">Reduction (section 8)</a>,
            "loss_type='grpo' response mean",
            'sequence mean',
            "loss_type='dapo' pooled tokens",
          ],
          [
            <a href="#grouped-D18">Reference path (section 9)</a>,
            'loss-side k₃, beta=.01',
            'reward-side old/ref, beta=.01',
            'beta=0',
          ],
          ['Bias correction KL', 'explicit False', 'not this GRPO branch', 'True when KL used'],
          [
            'Dropout',
            'explicit disable_dropout=True',
            'explicit disable_dropout=True',
            'inspect resolved configuration',
          ],
          [
            'This demonstration',
            'G=4, batch=4, 2 SGD steps',
            'G=4, batch=4, 2 SGD steps',
            'not a study recipe',
          ],
        ]}
      />
      <p>
        Selected learning rate 10⁻⁵, one rollout iteration, no weight decay or gradient clipping.
        These settings locate the implementation; they do not reproduce an entire paper.
      </p>
    </Figure>
  );
}
