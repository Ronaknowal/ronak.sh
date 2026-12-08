import React, { useState } from 'react';
import saved from '../../data/grouped-preference-observations.json';
import * as model from '../../data/grouped-preference-models.js';
import {
  Figure,
  Identity,
  Controls,
  Select,
  Table,
  Strip,
  Bars,
  Branches,
  Branch,
  Arrow,
  Cloud,
  Canvas,
  T,
  Node,
  Arrow2,
  StopBar,
  Sub,
  colours,
  muted,
  fmt,
  vector,
} from './GroupedPreferenceElements.jsx';

const labels = ['negative', 'no impact', 'positive'];
const first = saved.rows[0];

export function KTOBatch() {
  const batch = saved.routes.find((route) => route.name === 'native-kto').batches[0];
  const rows = saved.prepared;
  const same = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
  const source = rows.map((row, index) => {
    const previous = (index + rows.length - 1) % rows.length;
    return same(row.KL_completion_ids, rows[previous].completion_ids) ? previous : null;
  });
  const cardX = (index) => 6 + index * 118;
  const amber = colours[2];
  return (
    <Figure id="D26" label="Actual prepared KTO records and masks">
      <Canvas
        height={612}
        label="Four prepared KTO records, each a prompt, a completion and a desirable or undesirable label. Each record also receives the previous record's completion as its KL completion. All sequences are scored by the current and frozen reference models. The labelled branch forms d and u = β(d − k); the KL branch averages its log ratios, clamps at zero and is detached to give k; each record's class loss follows."
      >
        <T x={4} y={14} colour={muted}>
          prepared records (prompt, completion, label)
        </T>
        {rows.map((row, index) => (
          <Node
            key={index}
            x={cardX(index)}
            y={26}
            w={112}
            h={80}
            lines={[`row ${index + 1}`, row.candidate, row.label ? '+ D' : '− U']}
            colour={row.label ? amber : colours[3]}
          />
        ))}
        {rows.map((row, index) =>
          source[index] === null ? null : (
            <Arrow2
              key={index}
              x1={cardX(source[index]) + 56 + (source[index] < index ? 16 : -16)}
              y1={108}
              x2={cardX(index) + 56 + (source[index] < index ? -12 : 12)}
              y2={146}
              colour="#bbb"
            />
          ),
        )}
        {rows.map((row, index) => (
          <Node
            key={index}
            x={cardX(index)}
            y={148}
            w={112}
            h={36}
            lines={source[index] === null ? 'KL: own' : `KL: row ${source[index] + 1}`}
            colour="#888"
            dash="4 3"
          />
        ))}
        <path d="M6 204H466" stroke="#777" />
        <T x={236} y={220} anchor="middle" colour={muted}>
          all 8 sequences, both models
        </T>
        <Arrow2 x1={120} y1={230} x2={120} y2={250} colour={amber} />
        <Arrow2 x1={360} y1={230} x2={360} y2={250} colour={colours[1]} />
        <Node x={24} y={252} w={206} h={52} lines={[<>current π<Sub>θ</Sub></>, 'gradient']} colour={amber} />
        <Node x={252} y={252} w={222} h={52} lines={[<>reference π<Sub>ref</Sub></>, 'frozen']} colour={colours[1]} dash="2 4" />
        <Arrow2 x1={110} y1={304} x2={110} y2={334} colour={amber} />
        <Arrow2 x1={268} y1={304} x2={200} y2={334} colour={colours[1]} />
        <Arrow2 x1={210} y1={304} x2={300} y2={334} colour={amber} />
        <Arrow2 x1={400} y1={304} x2={400} y2={334} colour={colours[1]} />
        <Node x={24} y={336} w={206} h={58} lines={[<>d = log π<Sub>θ</Sub></>, <>− log π<Sub>ref</Sub></>]} />
        <Node x={252} y={336} w={222} h={52} lines={['mean KL', 'log-ratio']} colour={colours[0]} />
        <Arrow2 x1={363} y1={388} x2={363} y2={418} colour={colours[0]} />
        <Node x={252} y={420} w={222} h={40} lines="max(0, ·)" colour={colours[0]} />
        <Arrow2 x1={363} y1={460} x2={363} y2={494} colour={colours[0]} />
        <StopBar x={363} y={476} />
        <Node x={252} y={496} w={222} h={40} lines={`k = ${fmt(batch.reference_point)}`} colour={colours[0]} />
        <Arrow2 x1={127} y1={394} x2={127} y2={494} />
        <Node x={24} y={496} w={206} h={40} lines="u = β(d − k)" />
        <Arrow2 x1={252} y1={516} x2={232} y2={516} colour={colours[0]} />
        <Arrow2 x1={127} y1={536} x2={127} y2={562} />
        <Node x={24} y={564} w={206} h={40} lines="λ σ(∓u) per row" />
        <path d="M24 584H10V278H22" stroke={amber} strokeWidth="2" strokeDasharray="6 4" fill="none" />
        <Arrow2 x1={14} y1={278} x2={24} y2={278} colour={amber} />
      </Canvas>
      <p>
        These are the first four of 48 prepared records, in actual sequential order. Each record
        (top) carries one completion and a Boolean label: + D desirable or − U undesirable. The
        trainer also gives each record the previous record’s completion as its KL completion
        (dashed chips), wrapping the last completion to row 1. Both the current and the frozen
        reference model score all eight sequences. On the labelled branch, d is the sequence
        log-ratio and u = β(d − k) enters each row’s class loss; the dashed amber path is the only
        gradient route. On the KL branch the mismatched log-ratios are averaged, clamped below at
        zero and detached (double red bar) to give k.
      </p>
      <Table
        label="Observed records and their rotated KL completions"
        headers={[
          'Row / source ID',
          'Candidate / label',
          'Prompt tokens',
          'Selected completion IDs',
          'KL completion IDs',
        ]}
        rows={rows.map((row, index) => [
          `${index + 1} / ${row.source_id}`,
          `${row.candidate} / ${row.label ? '+ D' : '− U'}`,
          row.prompt_ids.length,
          vector(row.completion_ids),
          vector(row.KL_completion_ids),
        ])}
      />
      <p>
        Token 0 is genuine EOS in each selected completion. The target mask is zero over the prompt
        tokens, one over the completion tokens and zero over padding.
      </p>
      <Table
        label="Observed first update: policy equals initial reference"
        headers={['Row', 'Sequence log-ratio d', 'β(d−k)', 'Weighted utility term']}
        rows={batch.details.log_ratios.map((value, index) => [
          index + 1,
          fmt(value),
          fmt(batch.details.utility_input[index]),
          fmt(batch.details.weighted_terms[index]),
        ])}
      />
      <p>
        Actual weighted mean {fmt(batch.loss)}. The saved report records score differences, not
        separate absolute current/reference sequence sums. Repeated prompts and labels are
        legitimate: row 1’s rotated completion has the same IDs as its own completion.
      </p>
      <p>
        Four records coexist in this microbatch. Accumulating four one-record microbatches would not
        construct these pairings.
      </p>
    </Figure>
  );
}

export function MeasuredCandidates() {
  const masses = first.candidate_logp.map(Math.exp);
  const selectedMass = model.sum(masses);
  return (
    <Figure id="D27" label="Measured model scores and restricted action space">
      <blockquote>“{first.verse}”</blockquote>
      <p>
        Fixed evaluation ID {first.id}; dataset annotation: {first.gold}.
      </p>
      <Branches>
        {labels.map((label, index) => (
          <Branch key={label} index={index}>
            <Identity index={index}>{label} + EOS</Identity>
            <Arrow>↓ selected SFT causal model</Arrow>
            <p>Sequence log probability {fmt(first.candidate_logp[index], 6)}</p>
            <p>Sequence probability {fmt(masses[index], 6)}</p>
          </Branch>
        ))}
      </Branches>
      <Bars
        label="Mass in the full response distribution"
        maximum={1}
        rows={[
          ...masses.map((value, index) => ({
            label: `${labels[index]} + EOS`,
            value,
            colour: index,
          })),
          { label: 'All other response strings (excluded)', value: 1 - selectedMass, colour: 3 },
        ]}
      />
      <Arrow>↓ condition on these three responses; divide by {fmt(selectedMass, 6)}</Arrow>
      <Bars
        label="Restricted three-action probabilities"
        maximum={1}
        rows={first.restricted_probabilities.map((value, index) => ({
          label: labels[index],
          value,
          colour: index,
        }))}
      />
      <p>
        Renormalization changes the action space. This is not unrestricted generation accuracy.
        Model: Pythia-14M → exact SFT response-17 checkpoint. Dataset: Poem Sentiment.
      </p>
      <p className="grouped-source-note">
        Model weights SHA256 begins{' '}
        <code>{saved.model_weights_sha256.slice(0, 12)}</code> and ends{' '}
        <code>{saved.model_weights_sha256.slice(-8)}</code>; the full value is in the{' '}
        <a href="/learn-code/grpo-rloo-kto/evidence/finite/report.json">
          complete saved finite report
        </a>
        .
      </p>
    </Figure>
  );
}

export function MeasuredEstimators() {
  const [record, setRecord] = useState(0);
  const [method, setMethod] = useState('loo');
  const [size, setSize] = useState(2);
  const row = saved.rows[record];
  const d = row.comparisons.find((item) => item.method === method && item.group_size === size);
  return (
    <Figure id="D28" label="All saved finite estimator results">
      <Cloud
        distribution={d}
        label="Saved exact distribution at measured candidate probabilities"
        controls={
      <>
      <Controls
        reset={() => {
          setRecord(0);
          setMethod('loo');
          setSize(2);
        }}
      >
        <Select label="Estimator" value={method} onChange={setMethod} options={model.methods} />
        <Select
          label="Group size"
          value={size}
          onChange={(value) => setSize(Number(value))}
          options={[
            [2, 'G = 2'],
            [4, 'G = 4'],
          ]}
        />
        <Select
          label="Fixed evaluation verse"
          value={record}
          onChange={(value) => setRecord(Number(value))}
          options={saved.rows.map((item, index) => [
            index,
            `${item.id}: ${item.verse.length > 16 ? `${item.verse.slice(0, 15).trimEnd()}…` : item.verse}`,
          ])}
        />
      </Controls>
      <p>
        Record {row.id}, “{row.verse}”: gold {row.gold}; restricted p = {vector(row.restricted_probabilities)}; J ={' '}
        {fmt(d.expected_reward)}. MSE with calls ÷ G groups at 4, 8, 16, 32 calls:{' '}
        {[4, 8, 16, 32]
          .map((calls) => fmt(d.covariance_trace / (calls / size) + d.bias_squared, 4))
          .join('; ')}
        .
      </p>
      </>
        }
      />
      <p>
        This reads all 32 saved rows and their saved ordered-group gradients. Coordinates are
        candidate logits, not neural weights. Selecting a row performs no model inference or fit.
      </p>
    </Figure>
  );
}

export function RecordedUpdates() {
  return (
    <Figure id="D29" label="All five saved two-update outcomes">
      <Table
        label="Fixed 32-verse evaluation; each row has exactly two updates"
        headers={[
          'Route',
          'Before NLL',
          'After NLL',
          'Correct labels',
          'Valid / EOS',
          'Generated tokens',
          'Weight-change L2',
          'Exact reload',
        ]}
        rows={saved.routes.map((route) => [
          route.name,
          fmt(route.before.nll, 6),
          fmt(route.after.nll, 6),
          `${route.after.accuracy * 32} / 32`,
          `${route.after.valid * 32} / ${route.after.eos * 32}`,
          `${route.before.generation_tokens} → ${route.after.generation_tokens}`,
          fmt(route.change.l2, 7),
          route.reload_exact ? 'yes' : 'no',
        ])}
      />
      <p>
        NLL pools 84 selected target tokens. “Valid / EOS” gives counts out of 32 for each
        criterion. Every route kept 20/32 candidate and greedy accuracy. A changed probability
        need not change the chosen label.
      </p>
      <Table
        label="Online evidence: rewards, response lengths and actual scalar loss"
        headers={['Route / step', 'Rewards', 'Selected response lengths', 'Loss']}
        rows={saved.routes
          .filter((route) => route.name !== 'native-kto')
          .flatMap((route) =>
            route.batches.map((batch, index) => [
              `${route.name} / ${index + 1}`,
              vector(batch.rewards),
              vector(batch.lengths),
              fmt(batch.loss),
            ]),
          )}
      />
      <p>
        The native all-success first group had zero reward advantage and zero initial reference
        penalty. Nearly zero mean loss in a later mixed group can coexist with nonzero gradient.
      </p>
      <Table
        label="KTO evidence: labelled utility has its own units"
        headers={['Step', 'Labels', 'Weighted utility terms', 'Reference k', 'Mean loss']}
        rows={saved.routes
          .find((route) => route.name === 'native-kto')
          .batches.map((batch, index) => [
            index + 1,
            batch.labels.map((label) => (label ? '+ D' : '− U')).join(', '),
            vector(batch.details.weighted_terms),
            fmt(batch.reference_point),
            fmt(batch.loss),
          ])}
      />
      <p>
        These overlapping demonstrations use different evidence and seeds; two updates do not
        establish convergence or superiority. Saved reloads are exact. Constructed online parity
        uses float64 and restores the starting float32 state; actual training checks stay float32.
        Earlier failed checks remain provenance, not updates.
      </p>
    </Figure>
  );
}

export function MethodObjects() {
  const columns = [
    { x: 4, colour: 0, data: ['reward fn +', 'generation'], method: ['GRPO /', 'RLOO'] },
    { x: 164, colour: 2, data: ['labelled', 'responses'], method: ['KTO'] },
    { x: 324, colour: 3, data: ['preference', 'pairs'], method: ['DPO /', 'SimPO'] },
  ];
  return (
    <Figure id="D30" label="Decision map by available data object">
      <Canvas
        height={252}
        label="Decision map. From the question what evidence do you have, three branches: a reward function with online generation leads to GRPO or RLOO; individually labelled responses lead to KTO; preference pairs lead to DPO or SimPO."
      >
        <Node x={80} y={4} w={320} h={40} lines="what evidence do you have?" />
        {columns.map((column) => (
          <g key={column.x}>
            <Arrow2
              x1={240 + (column.x + 76 - 240) * 0.35}
              y1={44}
              x2={column.x + 76}
              y2={84}
              colour={colours[column.colour]}
            />
            <Node
              x={column.x}
              y={86}
              w={152}
              h={56}
              lines={column.data}
              colour={colours[column.colour]}
              text={colours[column.colour]}
            />
            <Arrow2 x1={column.x + 76} y1={142} x2={column.x + 76} y2={182} colour={colours[column.colour]} />
            <Node
              x={column.x + 16}
              y={184}
              w={120}
              h={column.method.length > 1 ? 60 : 40}
              lines={column.method}
              colour={colours[column.colour]}
              width={3}
            />
          </g>
        ))}
      </Canvas>
      <ul className="grouped-list">
        <li>
          <Identity index={0}>Callable reward and online generation</Identity> give a same-prompt
          sampled group. GRPO standardizes within the group, uses token ratios and a declared
          reduction; RLOO uses the other-response mean with a sequence score or ratio. Keep old and
          reference roles explicit, count reward calls and mixed groups, and examine missing
          feedback.
        </li>
        <li>
          <Identity index={2}>Individually labelled responses</Identity> need a defensible + / −
          criterion. KTO turns policy/reference sequence scores, a detached practical reference and
          class weights into a utility loss; inspect the actual microbatch pairings, class
          frequency, label validity and saturation.
        </li>
        <li>
          <Identity index={3}>Paired preference records</Identity> carry comparative evidence. DPO
          and SimPO score chosen and rejected responses under their own declared objectives; a
          preferred winner need not meet an absolute quality threshold.
        </li>
      </ul>
      <p>
        These are compatible possibilities, not exclusive laws. Price generation and reward calls
        separately from reference-model memory and current-model activations.
      </p>
    </Figure>
  );
}

export function ReportPolicy() {
  const p = [0.25, 0.75];
  const reports = [
    [0.8, 0.2],
    [0.4, 0.6],
  ];
  const rewards = [Math.log(0.8), Math.log(0.4)];
  const exact = model.target(p, rewards);
  const actions = [0, 1, 1];
  const advantages = model.advantages(
    actions.map((index) => rewards[index]),
    'loo',
  );
  const gradient = p.map((probability, coordinate) =>
    model.mean(
      actions.map(
        (action, index) => advantages[index] * ((action === coordinate ? 1 : 0) - probability),
      ),
    ),
  );
  const panelX = [10, 250];
  return (
    <Figure id="D31" label="A policy samples probability reports">
      <Canvas
        height={262}
        label="A report-selection policy chooses report A with probability 0.25 or report B with probability 0.75. Report A gives class 1 probability 0.8 and class 2 probability 0.2; report B gives 0.4 and 0.6. Class 1 is observed, so the rewards are log 0.8 and log 0.4."
      >
        <Node x={150} y={4} w={180} h={36} lines="report policy" />
        {reports.map((report, index) => {
          const x0 = panelX[index];
          return (
            <g key={index}>
              <Arrow2
                x1={index ? 280 : 200}
                y1={40}
                x2={x0 + 110}
                y2={74}
                colour={colours[index]}
              />
              <T x={index ? 352 : 128} y={56} anchor={index ? 'start' : 'end'} colour={colours[index]}>
                {fmt(p[index])}
              </T>
              <rect x={x0} y={76} width={220} height={112} rx="4" fill="#1a1a1a" stroke={colours[index]} />
              <T x={x0 + 10} y={94} colour={colours[index]}>
                report {'AB'[index]}
              </T>
              {report.map((value, row) => (
                <g key={row}>
                  <T x={x0 + 10} y={124 + row * 32} colour={row === 0 ? '#fff' : muted}>
                    class {row + 1}
                  </T>
                  <rect
                    x={x0 + 96}
                    y={113 + row * 32}
                    width={value * 80}
                    height={22}
                    fill={colours[index]}
                    fillOpacity={row === 0 ? 0.9 : 0.4}
                    stroke={row === 0 ? '#fff' : 'none'}
                    strokeWidth="2"
                  />
                  <T x={x0 + 102 + value * 80} y={124 + row * 32}>
                    {fmt(value)}
                  </T>
                </g>
              ))}
              <T x={x0 + 110} y={214} anchor="middle">
                reward log {fmt(report[0])}
              </T>
              <T x={x0 + 110} y={240} anchor="middle" colour={colours[index]}>
                = {fmt(rewards[index])}
              </T>
            </g>
          );
        })}
      </Canvas>
      <p>
        The observed outcome is class 1 (white outline), so each report’s reward is the log of the
        probability it gave class 1. Expected reward {fmt(exact.reward)} → exact selection-logit
        gradient {vector(exact.gradient)}.
      </p>
      <Table
        label="Changed sampled group: A, B, B"
        headers={['Drawn report', 'Reward', 'Other mean', 'LOO advantage']}
        rows={actions.map((action, index) => [
          action === 0 ? 'A' : 'B',
          fmt(rewards[action]),
          fmt(rewards[action] - advantages[index]),
          fmt(advantages[index]),
        ])}
      />
      <p>
        This one group's score estimate is {vector(gradient)}, different from its expectation. The
        random action is an entire report vector. The policy logits change only the probability of
        choosing each fixed report; a separate, direct path would differentiate log q₁ with respect
        to the coordinates inside a report.
      </p>
      <p>
        Normalizing or clipping a sampled selection estimator does not turn it into direct
        proper-score differentiation or guarantee calibration.
      </p>
    </Figure>
  );
}
