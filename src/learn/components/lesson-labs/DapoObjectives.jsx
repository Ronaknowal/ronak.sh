import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  NumberField,
  Local,
  Table,
  Strip,
  Identity,
  Arrow,
  Bars,
  Curves,
  Canvas,
  Label,
  curvePoints,
  textWidth,
  colours,
  ink,
  fmt,
  vector,
} from './DapoElements.jsx';
import { TensorUpdate } from './DapoTensor.jsx';
import {
  clippedTerm,
  probabilityStep,
  entropy,
  raggedLoss,
  lengthPenalty,
  groupStatistics,
  sum,
  workedTrace,
} from '../../data/dapo-models.js';

export function SignedClip() {
  const [ratio, setRatio] = useState(1.25);
  const [advantage, setAdvantage] = useState(1);
  const [high, setHigh] = useState(0.28);
  const term = clippedTerm(ratio, advantage, high);
  return (
    <Figure id="D07" label="Signed clipping changes which side is flat">
      <Curves
        label="Ratio r → maximized surrogate S"
        domain={[0.2, 1.8]}
        marker={ratio}
        vertical={[0.8, 1 + high]}
        yTicks={[-1, 0, 1]}
        knees={[
          [1 + high, 1 + high],
          [0.8, -0.8],
        ]}
        series={[
          {
            name: 'positive A = +1',
            points: curvePoints(0.2, 1.8, (r) => clippedTerm(r, 1, high).surrogate, 100, [
              0.8,
              1 + high,
            ]),
          },
          {
            name: 'negative A = −1',
            points: curvePoints(0.2, 1.8, (r) => clippedTerm(r, -1, high).surrogate, 100, [
              0.8,
              1 + high,
            ]),
          },
        ]}
      />
      <Controls
        reset={() => {
          setRatio(1.25);
          setAdvantage(1);
          setHigh(0.28);
        }}
      >
        <NumberField
          label="Likelihood ratio"
          value={ratio}
          onChange={setRatio}
          min={0.2}
          max={1.8}
          step={0.01}
        />
        <Select
          label="Advantage"
          value={advantage}
          onChange={(v) => setAdvantage(Number(v))}
          options={[
            [1, '+1'],
            [-1, '−1'],
            [0, '0'],
          ]}
        />
        <Select
          label="Upper epsilon"
          value={high}
          onChange={(v) => setHigh(Number(v))}
          options={[
            [0.2, '.20 symmetric'],
            [0.28, '.28 Clip-Higher'],
          ]}
        />
      </Controls>
      <p>
        Selected A = {fmt(advantage)}: raw rA = {fmt(ratio * advantage)}; clipped-ratio
        contribution = {fmt(term.clipped * advantage)}; surrogate = {fmt(term.surrogate)}; loss ={' '}
        {fmt(term.loss)}.
      </p>
      <p>
        {term.kink
          ? 'This active signed knee has no unique mathematical derivative.'
          : `Selected-logp loss derivative = ${fmt(term.derivative)}.`}{' '}
        Positive A flattens only at the upper boundary; negative A flattens only below the lower
        boundary; zero A is flat everywhere.
      </p>
    </Figure>
  );
}
export function ProbabilitySimplex() {
  const [old, setOld] = useState(0.1);
  const [rate, setRate] = useState(2);
  const result = probabilityStep([old, 1 - old], 0, 1, rate);
  const next = result.after[0];
  const ceiling = old * 1.28;
  const layout = (width, fs) => {
    const m = textWidth('0.5', fs) / 2 + 0.6 * fs;
    const x = (p) => m + p * (width - 2 * m);
    return { x, lineY: 2.6 * fs, height: 5.2 * fs };
  };
  return (
    <Figure id="D08" label="An optimizer step is not a hard clipping projection">
      <p className="dapo-key">
        <span>Line: p(action 0); p(action 1) = 1 − p(action 0)</span>
        <span>○ old</span>
        <span style={{ color: colours[0] }}>● after the step</span>
        <span style={{ color: colours[1] }}>┆ nominal upper ratio boundary, when it lies inside [0, 1]</span>
      </p>
      <Canvas
        label={`Probability line from 0 to 1: old selected probability ${fmt(old)}, new ${fmt(next)}; dashed line at 1.28 times old (${fmt(ceiling)})`}
        layout={layout}
      >
        {({ x, lineY, width, fs }) => {
          const cx = x(ceiling);
          const text = '1.28 × old';
          const fits = cx + 6 + textWidth(text, fs) <= width;
          return (
            <g>
              <path d={`M${x(0)} ${lineY}H${x(1)}`} stroke="#aaa" strokeWidth="2" />
              {[0, 0.5, 1].map((p) => (
                <g key={p}>
                  <path d={`M${x(p)} ${lineY + 4}V${lineY + 10}`} stroke={ink.axis} />
                  <Label x={x(p)} y={lineY + 1.9 * fs} anchor="middle">
                    {fmt(p)}
                  </Label>
                </g>
              ))}
              <path d={`M${x(old)} ${lineY}H${x(next)}`} stroke={colours[0]} strokeWidth="5" />
              <circle cx={x(old)} cy={lineY} r="7" fill="#141311" stroke="#ddd" strokeWidth="2" />
              <circle cx={x(next)} cy={lineY} r="7" fill={colours[0]} />
              {ceiling <= 1 && (
                <g>
                  <path d={`M${cx} ${0.4 * fs}V${lineY + 0.9 * fs}`} stroke={colours[1]} strokeDasharray="4 4" strokeWidth="1.8" />
                  <Label x={fits ? cx + 6 : cx - 6} y={1.1 * fs} anchor={fits ? 'start' : 'end'} fill={colours[1]}>
                    {text}
                  </Label>
                </g>
              )}
            </g>
          );
        }}
      </Canvas>
      <Controls
        reset={() => {
          setOld(0.1);
          setRate(2);
        }}
      >
        <Select
          label="Old action probability"
          value={old}
          onChange={(v) => setOld(Number(v))}
          options={[
            [0.1, '.10 rare'],
            [0.8, '.80 common'],
          ]}
        />
        <NumberField
          label="Logit step size"
          value={rate}
          onChange={setRate}
          min={0}
          max={8}
          step={0.25}
        />
      </Controls>
      <p>
        Old p = {fmt(old)}; after one logit SGD step p = {fmt(next)}; ratio ={' '}
        <strong>{fmt(next / old)}</strong>. Other probability = {fmt(1 - next)}.{' '}
        {next / old > 1.28
          ? 'The step crosses the nominal threshold.'
          : 'This step stays below the nominal threshold.'}{' '}
        Its gradient was computed at ratio 1 before the step.
      </p>
    </Figure>
  );
}
export function EntropyChange() {
  const [selected, setSelected] = useState(0);
  const [high, setHigh] = useState(0.28);
  const before = [0.8, 0.15, 0.05];
  const result = probabilityStep(before, selected, 1, 0.7, high, 1.24);
  return (
    <Figure id="D09" label="A wider ratio incentive does not determine entropy direction">
      <Bars
        label="Token probability before"
        maximum={1}
        rows={before.map((value, i) => ({ label: `Token ${i}`, value, colour: i }))}
      />
      <Bars
        label="Token probability after one illustrative logit step"
        maximum={1}
        rows={result.after.map((value, i) => ({ label: `Token ${i}`, value, colour: i }))}
      />
      <Controls
        reset={() => {
          setSelected(0);
          setHigh(0.28);
        }}
      >
        <Select
          label="Rewarded token"
          value={selected}
          onChange={(v) => setSelected(Number(v))}
          options={[
            [0, 'Common token 0'],
            [2, 'Rare token 2'],
          ]}
        />
        <Select
          label="Clipping"
          value={high}
          onChange={(v) => setHigh(Number(v))}
          options={[
            [0.2, 'Symmetric .20'],
            [0.28, 'Upper .28'],
          ]}
        />
      </Controls>
      <p>
        Entropy <strong>{fmt(entropy(before))} → {fmt(entropy(result.after))}</strong> nats.{' '}
        {high === 0.2
          ? 'The positive term is already flat: no further step from it.'
          : 'The wider upper boundary still allows a gradient.'}
      </p>
      <Table
        label="Each token's contribution to categorical entropy"
        headers={['Token', 'Before −p log p', 'After −p log p']}
        rows={before.map((p, i) => [
          <Identity index={i}>{i}</Identity>,
          fmt(-p * Math.log(p)),
          fmt(-result.after[i] * Math.log(result.after[i])),
        ])}
      />
      <p>
        The ratio 1.24 describes an already changed sampled score; the display adds one
        illustrative logit step with rate .7.
      </p>
    </Figure>
  );
}
export function NegativeDualClip() {
  const [ratio, setRatio] = useState(12);
  const [enabled, setEnabled] = useState('yes');
  const term = clippedTerm(ratio, -2, 0.28, 0.2, enabled === 'yes' ? 10 : null);
  return (
    <Figure id="D10" label="Optional dual clipping caps a different negative-advantage branch">
      <Curves
        label="Ratio r → minimized loss for A = −2"
        domain={[0.2, 15]}
        marker={ratio}
        vertical={[0.8, 10]}
        yTicks={[0, 10, 20, 30]}
        series={[
          {
            name: 'ordinary asymmetric loss',
            points: curvePoints(0.2, 15, (r) => clippedTerm(r, -2).loss, 100, [0.8, 10]),
          },
          {
            name: 'optional c = 10',
            dashed: true,
            points: curvePoints(
              0.2,
              15,
              (r) => clippedTerm(r, -2, 0.28, 0.2, 10).loss,
              100,
              [0.8, 10],
            ),
          },
        ]}
      />
      <Controls
        reset={() => {
          setRatio(12);
          setEnabled('yes');
        }}
      >
        <NumberField
          label="Ratio"
          value={ratio}
          onChange={setRatio}
          min={0.2}
          max={15}
          step={0.1}
        />
        <Select
          label="Optional dual cap"
          value={enabled}
          onChange={setEnabled}
          options={[
            ['yes', 'On, c = 10'],
            ['no', 'Off'],
          ]}
        />
      </Controls>
      <p>
        Current loss {fmt(term.loss)};{' '}
        {term.kink
          ? 'at a nondifferentiable active knee'
          : `logp derivative ${fmt(term.derivative)}`}
        . The extra negative-advantage loss ceiling is −cA = 20. The primary local study leaves it
        off.
      </p>
    </Figure>
  );
}
export function RaggedWeights() {
  const [long, setLong] = useState(6);
  const [reduction, setReduction] = useState('response');
  const lengths = [2, long];
  return (
    <Figure id="D11" label="Response-equal versus token-equal coefficients on actual ragged cells">
      <Local label="Ragged token-weight rows">
        <div className="dapo-ragged">
          {lengths.map((length, row) => (
            <div key={row}>
              <Identity index={row}>{row === 0 ? 'A' : 'B'}</Identity>
              <span className="dapo-masked">prompt</span>
              {Array.from({ length }, (_, i) => (
                <span key={i} style={{ '--entity': colours[row] }}>
                  {fmt(reduction === 'response' ? 1 / (2 * length) : 1 / (2 + long), 4)}
                </span>
              ))}
              {Array.from({ length: Math.max(...lengths) - length }, (_, i) => (
                <span key={`pad${i}`} className="dapo-masked">
                  PAD
                </span>
              ))}
              <strong>Σ = {fmt(reduction === 'response' ? 0.5 : length / (2 + long))}</strong>
            </div>
          ))}
        </div>
      </Local>
      <Controls
        reset={() => {
          setLong(6);
          setReduction('response');
        }}
      >
        <NumberField
          label="B selected length"
          value={long}
          onChange={setLong}
          min={2}
          max={10}
          step={1}
        />
        <Select
          label="Equal weight for"
          value={reduction}
          onChange={setReduction}
          options={[
            ['response', 'Responses'],
            ['token', 'Tokens'],
          ]}
        />
      </Controls>
      <p>
        Selected counts: 2 and {long}.{' '}
        {reduction === 'response'
          ? 'Each response receives total coefficient 1/2.'
          : 'Each selected token receives the same coefficient; longer responses receive more total weight.'}{' '}
        Prompt and positional padding are excluded.
      </p>
    </Figure>
  );
}
export function LossMass() {
  const [value, setValue] = useState(3);
  const [mask, setMask] = useState('all');
  const rows = [2, 6].map((length, row) =>
    Array.from({ length }, (_, i) => ({
      value: row === 0 ? 1 : i === 0 ? value : 3,
      selected: mask !== 'empty' && (mask !== 'drop' || row === 0 || i !== 0),
    })),
  );
  const total = raggedLoss(rows);
  return (
    <Figure id="D12" label="Signed token terms feed one numerator and one selected count">
      <Local label="Selected values stay at their ragged token addresses">
        <div className="dapo-ragged">
          {rows.map((row, i) => (
            <div key={i}>
              <Identity index={i}>{i === 0 ? 'A' : 'B'}</Identity>
              {row.map((cell, j) => (
                <span
                  key={j}
                  className={cell.selected ? '' : 'dapo-masked'}
                  style={{ '--entity': colours[i] }}
                >
                  {cell.selected ? fmt(cell.value) : 'excluded'}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Local>
      <Controls
        reset={() => {
          setValue(3);
          setMask('all');
        }}
      >
        <NumberField
          label="B first token loss"
          disabled={mask !== 'all'}
          value={value}
          onChange={setValue}
          min={-5}
          max={5}
          step={0.5}
        />
        <Select
          label="Selected mask"
          value={mask}
          onChange={setMask}
          options={[
            ['all', 'All tokens'],
            ['drop', 'Drop B’s first'],
            ['empty', 'Drop all'],
          ]}
        />
      </Controls>
      {mask !== 'all' && (
        <p>This mask excludes B’s first token, so its loss field is disabled.</p>
      )}
      <p>
        selected terms → numerator {fmt(sum(total.sums))}; selected cells → count {total.count}.{' '}
        <strong>
          {total.loss === null
            ? 'Undefined: zero selected-token denominator. The scratch program rejects this input.'
            : `Token mean = ${fmt(sum(total.sums))} / ${total.count} = ${fmt(total.loss)}`}
        </strong>
      </p>
    </Figure>
  );
}
export function TerminationMasks() {
  const [intervention, setIntervention] = useState('reward');
  const [sibling, setSibling] = useState(1);
  const sequences = [
    ['x', '12', 'EOS'],
    ['x', 'x', 'x', '…'],
    ['x', 'x', '12', 'EOS'],
  ];
  const terminated = [true, false, true];
  const baseRewards = [1, intervention === 'reward' ? 0 : -1, sibling, 1];
  const rewards = baseRewards.map(
    (value, index) => value + (intervention === 'soft' ? [-0.5, -1, -1, 0][index] : 0),
  );
  const stats = groupStatistics(rewards);
  return (
    <Figure id="D17" label="Reward changes, loss masks and EOS stopping are distinct">
      <Local label="Three aligned response traces under a four-token cap">
        <div className="dapo-ragged">
          {sequences.map((row, i) => (
            <div key={i}>
              <Identity index={i}>{['early EOS', 'cap, no EOS', 'EOS at cap'][i]}</Identity>
              {Array.from({ length: 4 }, (_, j) => (
                <span
                  key={j}
                  className={
                    j >= row.length || (intervention === 'mask' && !terminated[i])
                      ? 'dapo-masked'
                      : ''
                  }
                  style={{ '--entity': colours[i] }}
                >
                  {row[j] ?? 'PAD'}
                </span>
              ))}
              <strong>{terminated[i] ? 'terminated' : 'truncated'}</strong>
            </div>
          ))}
        </div>
      </Local>
      <Controls
        reset={() => {
          setIntervention('reward');
          setSibling(1);
        }}
      >
        <Select
          label="Intervention"
          value={intervention}
          onChange={setIntervention}
          options={[
            ['reward', 'Middle reward 0'],
            ['mask', 'Mask middle row'],
            ['soft', 'Soft penalties'],
          ]}
        />
        <Select
          label="Third sibling reward"
          value={sibling}
          onChange={(v) => setSibling(Number(v))}
          options={[
            [1, '+1'],
            [-1, '−1'],
          ]}
        />
      </Controls>
      <p>
        {intervention === 'mask'
          ? 'The middle row’s whole loss mask is removed; its reward can still enter sibling normalization.'
          : intervention === 'soft'
            ? 'Soft penalties change the rewards; token validity stays unchanged.'
            : 'Reward zero does not erase selected token terms.'}{' '}
        Middle coefficient: <strong>{fmt(stats.advantages[1])}</strong>.
      </p>
      <Strip
        label="Reward normalization including a fourth sibling"
        values={rewards.map((r, i) => `${fmt(r)} → A ${fmt(stats.advantages[i])}`)}
      />
      <p>
        The last row’s EOS at the cap is still a selected action. Soft penalties at lengths 3, 4, 4
        with cap 4 and buffer 2 are −.5, −1, −1; the fourth sibling has no penalty. They enter the
        rewards above only under “Soft penalties”.
      </p>
    </Figure>
  );
}
export function LengthBuffer() {
  const [length, setLength] = useState(6);
  const [buffer, setBuffer] = useState(4);
  const [eos, setEos] = useState('yes');
  const [hard, setHard] = useState('no');
  const penalty = lengthPenalty(length, 8, buffer);
  const rewards = [1 + penalty, -1, 1, 1];
  const stats = groupStatistics(rewards);
  const masked = hard === 'yes' && eos === 'no';
  return (
    <Figure id="D18" label="Length shaping changes a reward before group normalization">
      <Curves
        label="Emitted length → additive reward penalty"
        domain={[0, 10]}
        marker={length}
        yDomain={[-1.1, 0.1]}
        yTicks={[-1, -0.5, 0]}
        vertical={[8 - buffer, 8]}
        series={[
          {
            name: `Cap 8; buffer ${buffer}`,
            points: curvePoints(0, 10, (x) => lengthPenalty(x, 8, buffer), 100, [8 - buffer, 8]),
          },
        ]}
      />
      <Controls
        reset={() => {
          setLength(6);
          setBuffer(4);
          setEos('yes');
          setHard('no');
        }}
      >
        <NumberField
          label="Emitted length"
          value={length}
          onChange={setLength}
          min={1}
          max={8}
          step={1}
        />
        <NumberField
          label="Positive buffer"
          value={buffer}
          onChange={setBuffer}
          min={1}
          max={8}
          step={1}
        />
        <Select
          label="How A stopped"
          value={eos}
          onChange={setEos}
          options={[
            ['yes', 'EOS'],
            ['no', 'No EOS'],
          ]}
        />
        <Select
          label="Hard truncation mask"
          value={hard}
          onChange={setHard}
          options={[
            ['no', 'Off'],
            ['yes', 'On'],
          ]}
        />
      </Controls>
      <p>
        A is {eos === 'yes' ? 'terminated (EOS)' : 'truncated (no EOS)'}; mask{' '}
        {hard === 'yes' ? 'on' : 'off'}. A’s selected count: <strong>{masked ? 0 : length}</strong>.
      </p>
      <Strip
        label="Correctness plus penalty becomes a group coefficient"
        values={[
          `A: +1 ${fmt(penalty)} = ${fmt(rewards[0])}`,
          `mean ${fmt(stats.mean)}`,
          `SD ${fmt(stats.sd)}`,
          `A coefficient ${fmt(stats.advantages[0])}`,
        ]}
      />
      <p>
        The hard truncation mask removes a response only when it is truncated, so the two choices
        act together; the penalty depends on neither. EOS at length 8 still counts as terminated.
        “No EOS” marks A as truncated in this constructed example whatever its length.
      </p>
    </Figure>
  );
}
export function SoftmaxGradient() {
  const [action, setAction] = useState(0);
  const [advantage, setAdvantage] = useState(1);
  const probabilities = [0.5, 0.3, 0.2];
  const result = probabilityStep(probabilities, action, advantage, 0.1, 0.28, 1.1);
  return (
    <Figure id="D19" label="A selected log probability backpropagates to all logits">
      <Strip
        label="One prefix's normalized vocabulary probabilities; the outlined token is selected"
        values={probabilities.map((p, i) => `p${i} = ${p}`)}
        selected={[action]}
      />
      <Controls
        reset={() => {
          setAction(0);
          setAdvantage(1);
        }}
      >
        <Select
          label="Selected token"
          value={action}
          onChange={(v) => setAction(Number(v))}
          options={[
            [0, 'Token 0'],
            [1, 'Token 1'],
            [2, 'Token 2'],
          ]}
        />
        <Select
          label="Advantage"
          value={advantage}
          onChange={(v) => setAdvantage(Number(v))}
          options={[
            [1, '+1'],
            [-1, '−1'],
            [0, '0'],
          ]}
        />
      </Controls>
      <p>
        gather action {action} → ratio 1.1 → −rA = <strong>{fmt(-1.1 * advantage)}</strong>;
        coordinates sum to {fmt(sum(result.gradient))}.
      </p>
      <Bars
        label="All-coordinate loss gradient (Z = 1), with each logit's 1[k = a] − p"
        signed
        rows={result.gradient.map((value, i) => ({
          label: `z${i}: 1[k = a] − p = ${fmt((i === action ? 1 : 0) - probabilities[i])}`,
          value,
          colour: i,
        }))}
      />
      <p>
        An additive shift to all logits cannot change probabilities, so the coordinates sum to
        zero. For a selected-token batch denominator Z, divide each contribution by Z before
        summing.
      </p>
    </Figure>
  );
}
export function MicrobatchCount() {
  const [split, setSplit] = useState(2);
  const terms = [1, 1, 3, 3, 3, 3, 3, 3];
  const partitions = [terms.slice(0, split), terms.slice(split)];
  const wrong = sum(partitions.map((row) => sum(row) / row.length)) / 2;
  return (
    <Figure id="D20" label="Changing a microbatch partition must preserve the global denominator">
      <Local label="The same eight loss cells split into two microbatches">
        <div className="dapo-ragged">
          {partitions.map((row, i) => (
            <div key={i}>
              <Identity index={i}>batch {i + 1}</Identity>
              {row.map((v, j) => (
                <span key={j} style={{ '--entity': colours[i] }}>
                  {v}
                </span>
              ))}
              <strong>
                sum {sum(row)} / count {row.length}
              </strong>
            </div>
          ))}
        </div>
      </Local>
      <Controls reset={() => setSplit(2)}>
        <NumberField
          label="Tokens in batch 1"
          value={split}
          onChange={setSplit}
          min={1}
          max={7}
          step={1}
        />
      </Controls>
      <p>
        Correct: {sum(partitions[0])}/8 + {sum(partitions[1])}/8 = <strong>2.5</strong>. Mean of
        local means = <strong>{fmt(wrong)}</strong>. Only the incorrect estimator changes when the
        partition moves.
      </p>
    </Figure>
  );
}
export function FullTrace() {
  const [reward, setReward] = useState(-1);
  const result = workedTrace(reward);
  const rows = result.rows.map((row, i) => ({
    id: i === 0 ? 'A' : 'B',
    colour: i,
    adv: fmt(result.stats.advantages[i], 3),
    cells: row.map((cell) => ({
      text: `r ${fmt(cell.ratio)}`,
      kind: 'token',
      flat: result.stats.advantages[i] !== 0 && cell.derivative === 0,
    })),
  }));
  return (
    <Figure
      id="D35"
      label="A complete two-response trace through coefficients, clipping and gradients"
    >
      <p className="dapo-key">
        <span>Box left of each row: its advantage</span>
        <span style={{ color: ink.flat }}>Dashed red: flat branch, zero derivative</span>
      </p>
      <TensorUpdate
        label="Two responses: each coefficient broadcast along its token ratios; dashed red cells are on a flat clipping branch; the five selected terms are summed and divided by 5"
        rows={rows}
        sumLabel="Σ / 5"
      />
      <Controls reset={() => setReward(-1)}>
        <Select
          label="A outcome reward"
          value={reward}
          onChange={(v) => setReward(Number(v))}
          options={[
            [-1, '−1 (mixed)'],
            [1, '+1 (all equal)'],
          ]}
        />
      </Controls>
      <p>
        Rewards {vector(result.rewards)}, SD {fmt(result.stats.sd)}; advantages{' '}
        {vector(result.stats.advantages)}; pooled loss{' '}
        <strong>{fmt(result.loss)}</strong>.{' '}
        {reward === 1
          ? 'Equal rewards: zero advantages and zero policy terms at β = 0.'
          : 'B’s ratio 1.3 is on the flat branch.'}{' '}
        B’s first action, p = (.2, .5, .3): logit gradient{' '}
        {vector([0.8, -0.5, -0.3].map((value) => value * result.rows[1][0].derivative))}.
      </p>
      <Table
        label="Each selected token keeps its identity and local derivative"
        headers={['Response: position', 'ratio', 'A', 'loss term', '∂loss / ∂logp, after /5']}
        rows={result.rows.flatMap((row, i) =>
          row.map((cell, j) => [
            <Identity index={i}>
              {i === 0 ? 'A' : 'B'}:{j}
            </Identity>,
            fmt(cell.ratio),
            fmt(result.stats.advantages[i]),
            fmt(cell.loss),
            fmt(cell.derivative),
          ]),
        )}
      />
      <p>
        In the mixed group A’s two negative terms stay active. The
        selected-logp scalar reaches every coupled logit.
      </p>
    </Figure>
  );
}
