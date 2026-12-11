import React, { useState } from 'react';
import * as model from '../../data/grouped-preference-models.js';
import {
  Figure,
  Identity,
  Controls,
  Select,
  NumberField,
  Table,
  Bars,
  Branches,
  Branch,
  Cloud,
  Curves,
  Canvas,
  T,
  Node,
  Arrow2,
  CellGrid,
  RewardRows,
  colours,
  ink,
  muted,
  fmt,
  vector,
} from './GroupedPreferenceElements.jsx';

const probabilities = [0.2, 0.3, 0.5];
const identities = ['A ◇', 'B ○', 'C △'];
const answerTokens = [
  ['negative', 'EOS'],
  ['no', 'impact', 'EOS'],
  ['positive', 'EOS'],
];
const sizes = (first = 2, last = 4) =>
  Array.from({ length: last - first + 1 }, (_, index) => [first + index, `G = ${first + index}`]);

export function BaselineAnatomy() {
  const reward = (value) => 80 + 160 * value;
  const axis = 300;
  return (
    <Figure id="D01" label="Policy, reward and baseline anatomy">
      <Canvas
        height={368}
        label="A prompt branches into three sampled token paths: negative then EOS, no then impact then EOS, positive then EOS. Each completed path drops to a reward dot at 0, 1 and 2. A critic baseline of 1 sits on the reward axis, and an arrow from the baseline to reward 2 is the advantage +1."
      >
        <Node x={170} y={4} w={140} h={36} lines="prompt x" />
        <Arrow2 x1={210} y1={40} x2={88} y2={78} colour={colours[0]} />
        <Arrow2 x1={240} y1={40} x2={240} y2={78} colour={colours[1]} />
        <Arrow2 x1={270} y1={40} x2={392} y2={78} colour={colours[2]} />
        <Node x={22} y={80} w={116} h={34} lines="negative" colour={colours[0]} text={colours[0]} />
        <Node x={205} y={80} w={70} h={34} lines="no" colour={colours[1]} text={colours[1]} />
        <Node x={342} y={80} w={116} h={34} lines="positive" colour={colours[2]} text={colours[2]} />
        <Arrow2 x1={80} y1={114} x2={80} y2={146} colour={colours[0]} />
        <Arrow2 x1={240} y1={114} x2={240} y2={146} colour={colours[1]} />
        <Arrow2 x1={400} y1={114} x2={400} y2={146} colour={colours[2]} />
        <Node x={50} y={148} w={60} h={34} lines="EOS" colour="#fff" />
        <Node x={190} y={148} w={100} h={34} lines="impact" colour={colours[1]} text={colours[1]} />
        <Node x={370} y={148} w={60} h={34} lines="EOS" colour="#fff" />
        <Arrow2 x1={240} y1={182} x2={240} y2={212} colour={colours[1]} />
        <Node x={210} y={214} w={60} h={34} lines="EOS" colour="#fff" />
        <path d={`M80 182V${axis - 8}M400 182V${axis - 8}M240 248V${axis - 8}`} stroke="#777" strokeDasharray="3 4" />
        <path d={`M40 ${axis}H440`} stroke="#888" />
        <Arrow2 x1={reward(1)} y1={axis - 20} x2={reward(2) - 4} y2={axis - 20} colour={colours[2]} width={3} />
        <T x={330} y={axis - 40} anchor="middle" colour={colours[2]}>
          advantage +1
        </T>
        <path d={`M${reward(1)} ${axis - 14}v28`} stroke={colours[2]} strokeWidth="4" />
        {[0, 1, 2].map((value) => (
          <g key={value}>
            <circle cx={reward(value)} cy={axis} r="7" fill={colours[value]} stroke="#111" />
            <T x={reward(value)} y={axis + 30} anchor="middle" colour={muted}>
              r = {value}
            </T>
          </g>
        ))}
        <T x={240} y={axis + 54} anchor="middle" colour={colours[2]}>
          baseline b = 1 from a critic V
        </T>
      </Canvas>
      <p>
        Advantage = reward − baseline = 2 − 1 = +1, and it multiplies C’s log-probability score in
        the policy update. The old sampling policy and the frozen reference policy are separate
        objects; neither is this baseline. Values here are constructed.
      </p>
    </Figure>
  );
}

export function SamePromptGroups() {
  const [size, setSize] = useState(4);
  const [reward, setReward] = useState(2);
  const [equal, setEqual] = useState(false);
  const first = (equal ? [2, 2, 2, 2] : [0, 1, 1, reward]).slice(0, size);
  const second = Array(size).fill(2);
  const ids = [0, 1, 1, 2];
  const rows = (values) =>
    values.map((value, index) => ({
      reward: value,
      identity: ids[index],
      tokens: answerTokens[ids[index]],
    }));
  return (
    <Figure id="D02" label="Separate same-prompt reward groups">
      <RewardRows
        label={`Two prompts, each with ${size} sampled responses drawn as token strips. Each strip ends in a reward dot on a shared reward axis; a dashed line marks the prompt's own mean, and arrows run from that mean to each reward.`}
        groups={[
          { title: 'prompt 1', rows: rows(first) },
          { title: 'prompt 2', rows: rows(second) },
        ]}
      />
      <Controls
        reset={() => {
          setSize(4);
          setReward(2);
          setEqual(false);
        }}
      >
        <Select
          label="Group size"
          value={size}
          onChange={(value) => setSize(Number(value))}
          options={sizes()}
        />
        <NumberField
          label="Prompt 1, draw 4 reward"
          disabled={size < 4 || equal}
          value={reward}
          onChange={setReward}
        />
        <Select
          label="Rewards"
          value={equal ? 'equal' : 'vary'}
          onChange={(value) => setEqual(value === 'equal')}
          options={[
            ['vary', 'Varied group'],
            ['equal', 'All equal to 2'],
          ]}
        />
      </Controls>
      {[first, second].map((values, row) => (
        <p key={row}>
          Prompt {row + 1}: own-prompt mean {fmt(model.mean(values))}; centered rewards{' '}
          {vector(values.map((value) => value - model.mean(values)))}.
        </p>
      ))}
      <p>
        Changing size takes the first G declared draws; it does not sample more responses. Draws 2
        and 3 repeat answer B. White outlines mark the genuine EOS token.
      </p>
    </Figure>
  );
}

export function CausalResponseScore() {
  const [length, setLength] = useState(2);
  const [step, setStep] = useState(0);
  const response = [1, 2, 1].slice(0, length);
  const targets = [...response, 3];
  const names = ['other', 'a₁', 'a₂', 'EOS'];
  const selected = Math.min(step, targets.length - 1);
  const tokens = ['x₀', 'x₁', ...response.map((index) => names[index]), 'EOS', 'PAD'];
  const rows = Array.from({ length: length + 3 }, (_, row) => {
    const action = targets[row - 1];
    return action === undefined
      ? [0.25, 0.25, 0.25, 0.25]
      : Array.from({ length: 4 }, (_, column) => (column === action ? 0.7 : 0.1));
  });
  const cell = 64;
  const stripLeft = 4;
  const gridLeft = 160;
  const colW = 78;
  const gridTop = 128;
  const rowH = 34;
  return (
    <Figure id="D03" label="One causal shift and response score">
      <Canvas
        height={gridTop + 34 + rowH * rows.length + 6}
        label={`Input positions ${tokens.join(', ')} and the logit row before each target. Selected target position ${selected + 2} is predicted by logit row ${selected + 1}.`}
      >
        <T x={4} y={15} colour={muted}>
          input positions
        </T>
        {tokens.map((token, index) => {
          const isTarget = index === selected + 2;
          const role = index < 2 ? 3 : index === tokens.length - 1 ? 3 : 2;
          return (
            <g key={index}>
              <rect
                x={stripLeft + index * (cell + 2)}
                y={28}
                width={cell}
                height={34}
                fill={isTarget ? colours[2] : '#1e1e1e'}
                stroke={token === 'EOS' && index === tokens.length - 2 ? '#fff' : colours[role]}
                strokeWidth={isTarget ? 3 : 1.5}
                strokeDasharray={index === tokens.length - 1 ? '4 3' : undefined}
              />
              <T
                x={stripLeft + index * (cell + 2) + cell / 2}
                y={45}
                anchor="middle"
                colour={isTarget ? '#191919' : colours[role]}
                halo={!isTarget}
              >
                {token}
              </T>
              <T x={stripLeft + index * (cell + 2) + cell / 2} y={76} anchor="middle" colour={muted}>
                {index}
              </T>
            </g>
          );
        })}
        <T x={4} y={gridTop - 22} colour={muted}>
          logit row → target
        </T>
        {names.map((name, column) => (
          <T key={name} x={gridLeft + colW * column + colW / 2} y={gridTop + 14} anchor="middle">
            {name}
          </T>
        ))}
        {rows.map((row, index) => {
          const unused = index < 1 || index > length + 1;
          const y0 = gridTop + 30 + rowH * index;
          return (
            <g key={index}>
              <T x={4} y={y0 + rowH / 2} colour={unused ? muted : ink}>
                row {index} → {index + 1}
              </T>
              {row.map((value, column) => {
                const target = index === selected + 1 && column === targets[selected];
                return (
                  <g key={column}>
                    <rect
                      x={gridLeft + colW * column + 1}
                      y={y0 + 1}
                      width={colW - 2}
                      height={rowH - 2}
                      fill={target ? colours[2] : unused ? '#151515' : '#1e1e1e'}
                      stroke={target ? '#fff' : '#3c3c3c'}
                      strokeWidth={target ? 2 : 1}
                    />
                    <T
                      x={gridLeft + colW * column + colW / 2}
                      y={y0 + rowH / 2}
                      anchor="middle"
                      colour={target ? '#191919' : unused ? muted : ink}
                      halo={!target}
                    >
                      {fmt(value)}
                    </T>
                  </g>
                );
              })}
            </g>
          );
        })}
      </Canvas>
      <Controls
        reset={() => {
          setLength(2);
          setStep(0);
        }}
      >
        <button
          type="button"
          onClick={() => setStep(Math.max(0, selected - 1))}
          disabled={selected === 0}
        >
          Previous target
        </button>
        <button
          type="button"
          onClick={() => setStep(Math.min(targets.length - 1, selected + 1))}
          disabled={selected === targets.length - 1}
        >
          Next target
        </button>
        <Select
          label="Answer tokens before EOS"
          value={length}
          onChange={(value) => {
            setLength(Number(value));
            setStep(0);
          }}
          options={[
            [2, 'Two'],
            [3, 'Three'],
          ]}
        />
      </Controls>
      <p>
        Selected target position {selected + 2} ({names[targets[selected]]}) ← logit row{' '}
        {selected + 1}. Selected response sum through this target:{' '}
        {fmt((selected + 1) * Math.log(0.7))}; full sum: {fmt(targets.length * Math.log(0.7))}{' '}
        log-probability units.
      </p>
      <p>
        Grey rows predict a prompt token or the final storage padding; they are excluded. The
        genuine EOS (white outline) is selected; the dashed PAD cell stores the same integer but is
        not. These normalized vocabulary rows are a constructed score trace.
      </p>
    </Figure>
  );
}

export function ScoreGeometry() {
  const [logits, setLogits] = useState([Math.log(0.2), Math.log(0.3)]);
  const [answer, setAnswer] = useState(2);
  const [equal, setEqual] = useState(false);
  const p = model.softmax([...logits, Math.log(0.5)]);
  const rewards = equal ? [1, 1, 1] : [0, 1, 2];
  const exact = model.target(p, rewards);
  const vertices = [
    [70, 318],
    [410, 318],
    [240, 46],
  ];
  const point = [0, 1].map((axis) => p.reduce((total, value, index) => total + value * vertices[index][axis], 0));
  const score = p.map((value, index) => (index === answer ? 1 : 0) - value);
  return (
    <Figure id="D04" label="Probability and score-coordinate geometry">
      <Canvas
        height={396}
        label={`Probability triangle with corners A, B and C. The current policy p = ${vector(p)} is a point inside; arrows from p to each corner are the three score vectors, and the arrow to ${identities[answer]} is the selected one.`}
      >
        <path
          d={`M${vertices[0].join(' ')}L${vertices[1].join(' ')}L${vertices[2].join(' ')}Z`}
          fill="#1a1a1a"
          stroke="#777"
        />
        {vertices.map(([vx, vy], index) =>
          index === answer ? null : (
            <path
              key={index}
              d={`M${point[0]} ${point[1]}L${vx} ${vy}`}
              stroke={colours[index]}
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />
          ),
        )}
        <Arrow2
          x1={point[0]}
          y1={point[1]}
          x2={vertices[answer][0]}
          y2={vertices[answer][1]}
          colour={colours[answer]}
          width={3.5}
          head={14}
        />
        <circle cx={point[0]} cy={point[1]} r="7" fill="#fff" />
        <circle cx={140} cy={380} r="6" fill="#fff" />
        <T x={152} y={380} colour="#fff">
          p = current policy
        </T>
        <T x={70} y={346} anchor="middle" colour={colours[0]}>
          A (1, 0, 0)
        </T>
        <T x={410} y={346} anchor="middle" colour={colours[1]}>
          B (0, 1, 0)
        </T>
        <T x={240} y={20} anchor="middle" colour={colours[2]}>
          C (0, 0, 1)
        </T>
      </Canvas>
      <Controls
        reset={() => {
          setLogits([Math.log(0.2), Math.log(0.3)]);
          setAnswer(2);
          setEqual(false);
        }}
      >
        <Select
          label="Selected answer"
          value={answer}
          onChange={(value) => setAnswer(Number(value))}
          options={identities.map((label, index) => [index, label])}
        />
        {logits.map((value, index) => (
          <NumberField
            key={index}
            label={`Logit ${identities[index]}`}
            value={value}
            onChange={(next) => setLogits(logits.map((old, i) => (i === index ? next : old)))}
          />
        ))}
        <Select
          label="Rewards"
          value={equal ? 'equal' : 'varied'}
          onChange={(value) => setEqual(value === 'equal')}
          options={[
            ['varied', '(0, 1, 2)'],
            ['equal', '(1, 1, 1)'],
          ]}
        />
      </Controls>
      <p>
        p = {vector(p)}; score of {identities[answer]}: {vector(score)}; J ={' '}
        {fmt(exact.reward)}; contributions sum to {vector(exact.gradient)}.
      </p>
      <Table
        label="Weighted contributions to the expected gradient"
        headers={['Draw', 'Reward', 'p × reward × score']}
        rows={p.map((value, index) => [
          <Identity index={index}>{identities[index]}</Identity>,
          rewards[index],
          vector(
            p.map((coordinate, j) => value * rewards[index] * ((index === j ? 1 : 0) - coordinate)),
          ),
        ])}
      />
      <p>
        The white dot is p. The solid arrow from p to the selected corner is its score e
        <sub>y</sub> − p; the dashed segments are the other two scores. Weighting the three arrows
        by p puts their sum back at p: the probability-weighted score sum is (0, 0, 0).
      </p>
    </Figure>
  );
}

export function BaselineDependency() {
  const [method, setMethod] = useState('constant');
  const [baseline, setBaseline] = useState(1);
  const d = model.distribution(probabilities, [0, 1, 2], 2, method, baseline);
  const own = method === 'own';
  return (
    <Figure id="D05" label="Baseline dependency graph">
      <Canvas
        height={286}
        label={
          own
            ? 'Dependency graph: the draw y feeds the reward and the score; the reward also feeds the baseline, so reward minus baseline is always zero.'
            : 'Dependency graph: the draw y feeds the reward and the score; the baseline is an independent constant with no edge from y.'
        }
      >
        <Node x={170} y={6} w={140} h={36} lines="draw y" />
        <Arrow2 x1={205} y1={42} x2={110} y2={78} />
        <Arrow2 x1={275} y1={42} x2={370} y2={78} />
        <Node x={10} y={80} w={150} h={38} lines="reward r(y)" colour={colours[0]} />
        <Node x={320} y={80} w={150} h={38} lines="score s(y)" colour={colours[1]} />
        <Node
          x={165}
          y={140}
          w={150}
          h={52}
          lines={own ? ['own baseline', 'b = r(y)'] : ['constant', `b = ${String(Number(baseline.toFixed(3)) || 0).replace('-', '−')}`]}
          colour={own ? colours[3] : colours[2]}
          dash={own ? '6 4' : undefined}
        />
        {own && <Arrow2 x1={150} y1={118} x2={185} y2={138} colour={colours[3]} dash="5 4" />}
        <Arrow2 x1={85} y1={118} x2={168} y2={228} colour={colours[0]} />
        <Arrow2 x1={240} y1={192} x2={240} y2={228} colour={own ? colours[3] : colours[2]} />
        <Arrow2 x1={395} y1={118} x2={312} y2={228} colour={colours[1]} />
        <Node x={120} y={230} w={240} h={40} lines="(r − b) × s(y)" />
      </Canvas>
      <Controls
        reset={() => {
          setMethod('constant');
          setBaseline(1);
        }}
      >
        <Select
          label="Baseline dependence"
          value={method}
          onChange={setMethod}
          options={[
            ['constant', 'Independent constant'],
            ['own', 'Own reward'],
          ]}
        />
        <NumberField
          label="Constant baseline b"
          disabled={own}
          value={baseline}
          onChange={setBaseline}
        />
      </Controls>
      <p>
        Exactly enumerated G = 2: covariance trace {fmt(d.covariance_trace)}, target{' '}
        {vector(d.target_gradient)}.{' '}
        {own
          ? 'Own-reward dependence makes every advantage zero.'
          : 'The independent baseline changes spread while preserving the mean.'}
      </p>
      <Bars
        label="Expected gradient and target on the same coordinate scale"
        signed
        maximum={0.4}
        rows={d.mean_gradient.flatMap((value, index) => [
          { label: `Mean ${identities[index]}`, value, colour: index },
          { label: `Target ${identities[index]}`, value: d.target_gradient[index], colour: index },
        ])}
      />
    </Figure>
  );
}

export function SelfMeanFactor() {
  const [size, setSize] = useState(4);
  const [reward, setReward] = useState(2);
  const [equal, setEqual] = useState(false);
  const d = model.distribution(
    probabilities,
    equal ? [1, 1, 1] : [0, 1, reward],
    size,
    'self_mean',
  );
  const labels = Array.from({ length: size }, (_, index) => `row ${index + 1}`);
  return (
    <Figure id="D06" label="Own-reward influence in a group mean">
      <CellGrid
        label={`Influence matrix for G = ${size}: every row's mean reads every reward with weight 1/${size}; the outlined diagonal is each response's own reward.`}
        corner="mean of each row ← weight on each reward"
        rowLabels={labels}
        rowColours={labels.map((_, index) => colours[index % colours.length])}
        columnLabels={Array.from({ length: size }, (_, index) => `r${index + 1}`)}
        cell={(row, column) =>
          row === column
            ? { text: `own 1/${size}`, stroke: '#fff', strokeWidth: 3, fill: '#2a2417', colour: colours[2] }
            : { text: `1/${size}` }
        }
      />
      <Controls
        reset={() => {
          setSize(4);
          setReward(2);
          setEqual(false);
        }}
      >
        <Select
          label="Independent draws"
          value={size}
          onChange={(value) => setSize(Number(value))}
          options={sizes(2, 5)}
        />
        <NumberField label="Answer C reward" disabled={equal} value={reward} onChange={setReward} />
        <Select
          label="Rewards"
          value={equal ? 'equal' : 'varied'}
          onChange={(value) => setEqual(value === 'equal')}
          options={[
            ['varied', 'Varied rewards'],
            ['equal', 'All rewards 1'],
          ]}
        />
      </Controls>
      <p>
        Each response subtracts {fmt(1 / size)} of its own reward signal. Factor (G−1)/G ={' '}
        {fmt((size - 1) / size)}; enumerated mean {vector(d.mean_gradient)} from{' '}
        {3 ** size} ordered groups.
      </p>
      <Bars
        label="Exactly enumerated expectation versus analytic target"
        signed
        maximum={Math.max(0.05, ...d.target_gradient.map(Math.abs))}
        rows={d.mean_gradient.flatMap((value, index) => [
          { label: `Centered ${identities[index]}`, value, colour: index },
          { label: `Target ${identities[index]}`, value: d.target_gradient[index], colour: index },
        ])}
      />
      <p>
        Outlined diagonal: each response subtracts 1/G of its own reward signal.
        Off-diagonal independent terms have zero expected score product.
      </p>
    </Figure>
  );
}

export function LeaveOneOutMatrix() {
  const [rewards, setRewards] = useState([0, 1, 1, 2]);
  const [size, setSize] = useState(4);
  const active = rewards.slice(0, size);
  const values = model.advantages(active, 'loo');
  const labels = Array.from({ length: size }, (_, index) => `row ${index + 1}`);
  return (
    <Figure id="D07" label="Leave-one-out exclusion matrix">
      <CellGrid
        label={`Exclusion matrix for G = ${size}: each row averages the other rows' rewards; its own diagonal cell is crossed out.`}
        corner={size > 1 ? `baseline of row = other rewards ÷ ${size - 1}` : 'no other reward to average'}
        rowLabels={labels}
        rowColours={labels.map((_, index) => colours[index % colours.length])}
        columnLabels={Array.from({ length: size }, (_, index) => `r${index + 1}`)}
        cell={(row, column) =>
          row === column ? { cross: true, fill: '#151515' } : { text: fmt(active[column], 3) }
        }
      />
      <RewardRows
        label="Each draw's reward dot, its own leave-one-out baseline tick, and an arrow from that baseline to the reward."
        mode="loo"
        groups={[
          {
            title: size > 1 ? 'tick = own leave-one-out baseline' : 'G = 1: no baseline exists',
            rows: active.map((value, index) => ({
              reward: value,
              identity: index,
              tokens: [`draw ${index + 1}`],
            })),
          },
        ]}
      />
      <Controls
        reset={() => {
          setRewards([0, 1, 1, 2]);
          setSize(4);
        }}
      >
        <Select
          label="Group size"
          value={size}
          onChange={(value) => setSize(Number(value))}
          options={sizes(1)}
        />
        {active.map((reward, index) => (
          <NumberField
            key={index}
            label={`Draw ${index + 1} reward`}
            value={reward}
            onChange={(next) => setRewards(rewards.map((old, i) => (i === index ? next : old)))}
          />
        ))}
        <button type="button" onClick={() => setRewards([1, 1, 1, 1])}>
          All rewards 1
        </button>
      </Controls>
      <p>
        {size > 1
          ? `LOO = ${fmt(size / (size - 1))} × raw centered for this group, before scaling or clipping.`
          : 'G = 1 has no other response, so no leave-one-out baseline exists; the cells below show —.'}
      </p>
      <Table
        label="Result for each draw"
        headers={['Draw', 'Reward', 'Other mean', 'LOO advantage', 'Raw centered']}
        rows={active.map((reward, index) => [
          `draw ${index + 1}`,
          fmt(reward),
          size > 1 ? fmt((model.sum(active) - reward) / (size - 1)) : '—',
          values ? fmt(values[index]) : '—',
          fmt(reward - model.mean(active)),
        ])}
      />
    </Figure>
  );
}

export function IndependenceTrees() {
  const leafX = [
    [10, 84, 158],
    [260, 334, 408],
  ];
  return (
    <Figure id="D08" label="Two independent conditional draws">
      <Canvas
        height={330}
        label="Two separate draws j and i from the same prompt, each branching into A 0.2, B 0.3, C 0.5. Draw j's reward feeds the baseline of i; draw i supplies the score. Their expected product factors and equals zero."
      >
        <Node x={170} y={4} w={140} h={34} lines="prompt x" />
        <Arrow2 x1={210} y1={38} x2={130} y2={68} colour={colours[0]} />
        <Arrow2 x1={270} y1={38} x2={350} y2={68} colour={colours[1]} />
        <Node x={40} y={70} w={150} h={34} lines="draw j" colour={colours[0]} text={colours[0]} />
        <Node x={290} y={70} w={150} h={34} lines="draw i" colour={colours[1]} text={colours[1]} />
        {leafX.map((row, tree) =>
          row.map((x0, leaf) => (
            <g key={`${tree}${leaf}`}>
              <path
                d={`M${tree ? 365 : 115} 104L${x0 + 31} 138`}
                stroke={colours[tree]}
                strokeWidth="1.5"
              />
              <Node
                x={x0}
                y={138}
                w={62}
                h={30}
                lines={`${'ABC'[leaf]} ${['.2', '.3', '.5'][leaf]}`}
                colour={colours[leaf]}
              />
              <path
                d={`M${x0 + 31} 168L${tree ? 370 : 120} 206`}
                stroke="#777"
                strokeWidth="1.5"
              />
            </g>
          )),
        )}
        <Node x={20} y={208} w={200} h={34} lines="reward rⱼ → b₋ᵢ" colour={colours[0]} />
        <Node x={270} y={208} w={200} h={34} lines="score sᵢ = eᵢ − p" colour={colours[1]} />
        <Arrow2 x1={120} y1={242} x2={190} y2={276} colour={colours[0]} />
        <Arrow2 x1={370} y1={242} x2={300} y2={276} colour={colours[1]} />
        <Node x={30} y={278} w={420} h={40} lines="E[b₋ᵢ sᵢ] = E[b₋ᵢ] · E[sᵢ] = 0" colour={colours[2]} />
      </Canvas>
      <p>
        Two separate random draws hang from the same fixed prompt. The joint weight p(y
        <sub>j</sub>|x) p(y<sub>i</sub>|x) factors, so the expected product is E[b
        <sub>−i</sub>|x] × E[s<sub>i</sub>|x] = E[b<sub>−i</sub>|x] × 0 = 0. Reusing draw i’s own
        reward inside its baseline adds an edge from y<sub>i</sub> to b<sub>i</sub>, and the
        factorization fails.
      </p>
      <p>
        Independent samples can have identical text. Copying one sample gives identical rewards by
        dependence and makes LOO zero even when the target is nonzero.
      </p>
    </Figure>
  );
}

export function GradientDistribution() {
  const [method, setMethod] = useState('loo');
  const [size, setSize] = useState(2);
  const [reward, setReward] = useState(2);
  const [equal, setEqual] = useState(false);
  const [logits, setLogits] = useState([Math.log(0.2), Math.log(0.3)]);
  const p = model.softmax([...logits, Math.log(0.5)]);
  const d = model.distribution(p, equal ? [1, 1, 1] : [0, 1, reward], size, method);
  return (
    <Figure id="D09" label="Exact estimator gradient cloud">
      <Cloud
        distribution={d}
        controls={
      <>
      <Controls
        reset={() => {
          setMethod('loo');
          setLogits([Math.log(0.2), Math.log(0.3)]);
          setSize(2);
          setReward(2);
          setEqual(false);
        }}
      >
        <Select label="Estimator" value={method} onChange={setMethod} options={model.methods} />
        <Select
          label="Group size"
          value={size}
          onChange={(value) => setSize(Number(value))}
          options={sizes()}
        />
        <NumberField label="Answer C reward" disabled={equal} value={reward} onChange={setReward} />
        <Select
          label="Rewards"
          value={equal ? 'equal' : 'varied'}
          onChange={(value) => setEqual(value === 'equal')}
          options={[
            ['varied', 'Varied'],
            ['equal', 'All equal'],
          ]}
        />
        {logits.map((value, index) => (
          <NumberField
            key={index}
            label={`Constructed ${index === 0 ? 'A' : 'B'} logit`}
            value={value}
            onChange={(next) => setLogits(logits.map((old, i) => (i === index ? next : old)))}
          />
        ))}
      </Controls>
      <p>Constructed p = {vector(p)}.</p>
      </>
        }
      />
      <p>
        A and B logits are editable; C stays at log(0.5). Constant baseline is 0.5.
        Standardization uses sample spread plus 0.0001 and can change the expected target.
      </p>
    </Figure>
  );
}

export function RewardBudget() {
  const [method, setMethod] = useState('loo');
  const [scale, setScale] = useState(1);
  const budgets = [4, 8, 16, 32];
  const distributions = [2, 4].map((size) =>
    model.distribution(probabilities, [0, scale, 2 * scale], size, method),
  );
  const series = distributions.map((d, index) => ({
    name: `G = ${[2, 4][index]}`,
    points: budgets.map((budget) => [
      budget,
      d.covariance_trace / (budget / [2, 4][index]) + d.bias_squared,
    ]),
  }));
  return (
    <Figure id="D10" label="MSE per equal reward-call budget">
      <Curves
        series={series}
        domain={[4, 32]}
        xTitle="reward calls"
        yTitle="MSE"
        label="Mean squared error against the number of reward calls, one line per group size"
      />
      <Controls
        reset={() => {
          setMethod('loo');
          setScale(1);
        }}
      >
        <Select label="Estimator" value={method} onChange={setMethod} options={model.methods} />
        <NumberField label="Reward scale" value={scale} min={0} max={3} onChange={setScale} />
      </Controls>
      <Table
        label="Exact budget arithmetic; connecting segments guide the eye"
        headers={['Reward calls', 'G = 2 MSE', 'G = 4 MSE']}
        rows={budgets.map((budget, index) => [
          budget,
          fmt(series[0].points[index][1]),
          fmt(series[1].points[index][1]),
        ])}
      />
      <p>
        MSE = covariance trace / independent groups + squared bias. The policy stays fixed and all
        calls have equal cost. Standardized estimates can target a different expectation; MSE here
        remains relative to the raw reward gradient.
      </p>
    </Figure>
  );
}

export function StandardizationRows() {
  const [rewards, setRewards] = useState([0, 1, 1, 2]);
  const [sample, setSample] = useState(true);
  const [valid, setValid] = useState(4);
  const data = model.standardize(
    rewards.map((value, index) => (index < valid ? value : null)),
    sample,
  );
  const cellText = (value) => (value === null || value === undefined ? 'missing' : fmt(value, 4));
  return (
    <Figure id="D11" label="Centering and standardization rows">
      <Table
        label="Aligned transformations; missing entries stay missing"
        headers={['Stage', 'draw 1', 'draw 2', 'draw 3', 'draw 4']}
        rows={[
          ['Reward', ...rewards.map((value, index) => (index < valid ? fmt(value) : 'missing'))],
          ['Subtract mean', ...data.deviations.map(cellText)],
          ['Divide by spread + ε', ...data.values.map(cellText)],
        ]}
      />
      <Controls
        reset={() => {
          setRewards([0, 1, 1, 2]);
          setSample(true);
          setValid(4);
        }}
      >
        {rewards.map((value, index) => (
          <NumberField
            key={index}
            label={`Reward ${index + 1}`}
            disabled={index >= valid}
            value={value}
            onChange={(next) => setRewards(rewards.map((old, i) => (i === index ? next : old)))}
          />
        ))}
        <Select
          label="Spread convention"
          value={sample ? 'sample' : 'population'}
          onChange={(value) => setSample(value === 'sample')}
          options={[
            ['sample', 'Sample / (n−1)'],
            ['population', 'Population / n'],
          ]}
        />
        <Select
          label="Observed rewards"
          value={valid}
          onChange={(value) => setValid(Number(value))}
          options={[
            [4, 'All four'],
            [3, 'First three'],
            [1, 'Only first'],
          ]}
        />
        <button type="button" onClick={() => setRewards([1, 1, 1, 1])}>
          All equal
        </button>
      </Controls>
      <p>
        Valid count {valid}; mean {fmt(data.center)}; {sample ? 'sample' : 'population'} variance{' '}
        {fmt(data.variance)}; standard deviation {fmt(data.std)}; ε = 0.0001.
      </p>
      <p>
        {data.std === null
          ? 'One valid reward cannot define sample spread. Native handling returns zero reward advantage with the valid count; that is a missing-comparison fallback.'
          : data.std === 0
            ? 'Equal observed rewards give zero numerator. This differs from missing feedback.'
            : 'The denominator is computed from this same observed group.'}{' '}
        A separate reference penalty may still contribute.
      </p>
    </Figure>
  );
}

// One row per estimator with both questions' bars side by side on a common axis, so the
// eight values form a short chart that stays next to the controls.
function QuestionBars({ rows, maximum }) {
  const names = ['exact q(1−q)', 'self mean', 'LOO', 'standardized'];
  const heading = React.useId();
  // The visible heading names the table; the table holds only rows.
  return (
    <div className="grouped-qbars">
      <p id={heading}>Expected success-logit gradient · common axis 0 to {fmt(maximum)}</p>
      <div role="table" aria-labelledby={heading}>
      <div className="grouped-qbars-row grouped-qbars-head" role="row">
        <span role="columnheader">Estimator</span>
        {rows.map((_, index) => (
          <span key={index} role="columnheader" style={{ color: colours[index] }}>
            Question {index + 1}
          </span>
        ))}
      </div>
      {names.map((name, k) => (
        <div className="grouped-qbars-row" role="row" key={name}>
          <span role="rowheader">{name}</span>
          {rows.map((row, index) => {
            const value = k === 0 ? row.target : row.estimates[k - 1];
            return (
              <span className="grouped-qbars-cell" role="cell" key={index}>
                <span className="grouped-bar-axis" aria-hidden="true">
                  <i
                    style={{
                      background: colours[index],
                      width: `${(Math.min(Math.abs(value), maximum) / maximum) * 100}%`,
                    }}
                  />
                </span>
                <output>{fmt(value)}</output>
              </span>
            );
          })}
        </div>
      ))}
      </div>
    </div>
  );
}

export function QuestionWeighting() {
  const [q, setQ] = useState([0.1, 0.7]);
  const rows = q.map((probability) => ({
    probability,
    target: probability * (1 - probability),
    mixed: 1 - probability ** 4 - (1 - probability) ** 4,
    estimates: ['self_mean', 'loo', 'standardized'].map(
      (method) =>
        model.distribution([1 - probability, probability], [0, 1], 4, method).mean_gradient[1],
    ),
  }));
  return (
    <Figure id="D12" label="Bernoulli questions and group weighting">
      <Branches>
        {rows.map((row, index) => (
          <Branch key={index} index={index}>
            <Identity index={index}>Question {index + 1}, four independent draws</Identity>
            <Branches pair>
              <Branch index={0}>Failure: {fmt(1 - row.probability)} → reward 0</Branch>
              <Branch index={2}>Success: {fmt(row.probability)} → reward 1</Branch>
            </Branches>
            <p>Mixed-group probability {fmt(row.mixed)}</p>
          </Branch>
        ))}
      </Branches>
      <Controls>
        <div className="grouped-qfields">
          {q.map((value, index) => (
            <NumberField
              key={index}
              label={`Question ${index + 1} success probability`}
              value={value}
              min={0}
              max={1}
              onChange={(next) => setQ(q.map((old, i) => (i === index ? next : old)))}
            />
          ))}
        </div>
        <button type="button" onClick={() => setQ([0.5, 0.5])}>
          Equal questions
        </button>
        <button type="button" onClick={() => setQ([0.1, 0.7])}>
          Reset
        </button>
      </Controls>
      <QuestionBars rows={rows} maximum={Math.max(0.3, ...rows.flatMap((row) => row.estimates))} />
      <p>
        The expectation sums over 16 possible binary groups per question; zero-probability groups
        contribute zero and are omitted from enumeration. The coordinates belong to these separate
        constructed Bernoulli logits.
      </p>
    </Figure>
  );
}
