import React, { useState } from 'react';
import * as M from '../../data/rlvr-models.js';
import {
  Figure,
  Controls,
  Select,
  Range,
  Check,
  Reset,
  Svg,
  Text,
  Line,
  Arrow,
  RLVRTable,
  DataView,
  Plot,
  TokenStrip,
  Hash,
  palette,
  f,
  sci,
  visible,
} from './RLVRFlow.jsx';

const arms = ['group-scaled-grpo', 'unscaled-centred-grpo', 'verified-sample-sft'];
const grpoArms = arms.slice(0, 2);
const seeds = [17, 29, 43];
const recordById = (data, id) => [...data.train, ...data.test].find((row) => row.id === id);
const shortId = (id) => id.replace('gsm8k-', '');
const Sub = ({ children }) => (
  <>
    <tspan dy="4">{children}</tspan>
    <tspan dy="-4">{' '}</tspan>
  </>
);

const runValue = (seed, arm) => `${seed}|${arm}`;
const parseRun = (run) => {
  const [seed, arm] = run.split('|');
  return [Number(seed), arm];
};
function RunControls({ run, setRun, children, label, armChoices = arms }) {
  return (
    <Controls label={label || 'Run selection'}>
      <Select
        label="Run (seed · arm)"
        value={run}
        onChange={setRun}
        options={seeds.flatMap((seed) =>
          armChoices.map((arm) => [runValue(seed, arm), `${seed} · ${M.armLabel(arm)}`]),
        )}
        menu
      />
      {children}
    </Controls>
  );
}
function Question({ record, solution = false, open = false }) {
  const [shown, setShown] = useState(open);
  return (
    <details
      className="rlvr-more"
      open={shown}
      onToggle={(event) => setShown(event.currentTarget.open)}
    >
      <summary>
        {shortId(record.id)} question{solution ? ' and reference solution' : ''} · gold{' '}
        {record.gold} · {record.split} row {record.source_row}, {record.question_bytes} bytes
      </summary>
      {shown && (
        <>
          <p className="rlvr-question">{record.question}</p>
          {solution && <div className="rlvr-raw">{record.answer}</div>}
          <p className="rlvr-note">The gold answer is not part of the generation prompt.</p>
        </>
      )}
    </details>
  );
}
function HashDetails({ rows }) {
  const [shown, setShown] = useState(false);
  return (
    <details className="rlvr-more" onToggle={(event) => setShown(event.currentTarget.open)}>
      <summary>Weight hashes (SHA-256)</summary>
      {shown &&
        rows.map(([name, value]) => (
          <p key={name} className="rlvr-note">
            {name}: <Hash value={value} />
          </p>
        ))}
    </details>
  );
}
function IdDetails({ ids }) {
  const [shown, setShown] = useState(false);
  return (
    <details className="rlvr-more" onToggle={(event) => setShown(event.currentTarget.open)}>
      <summary>All encoder input IDs</summary>
      {shown && <div className="rlvr-raw">{ids.join(', ')}</div>}
    </details>
  );
}
function SampleDetail({ sample, record }) {
  const prefix = M.byteIds(record.question);
  return (
    <>
      <div className="rlvr-raw">{visible(sample.response) || '(empty response)'}</div>
      <TokenStrip
        ids={sample.response_ids}
        offset={prefix.length}
        logps={sample.generated_logps}
        label={`Response targets at positions ${prefix.length} onward, each with its saved log probability`}
      />
      <p>
        Extracted {sample.verdict.parsed || 'nothing'} · {sample.verdict.reason} · reward{' '}
        {f(sample.verdict.reward)} · {sample.length} generated positions ·{' '}
        {sample.ended_with_EOS
          ? 'generated EOS included'
          : sample.truncated
            ? 'cap reached without EOS'
            : 'no EOS'}
        . Prompt positions 0–{prefix.length - 1} are context only; the first target is position{' '}
        {prefix.length}, predicted from position {prefix.length - 1}.
      </p>
      <p className="rlvr-note">
        Each cell: target position, byte (# and a number for a non-printing byte), saved generation
        log probability. Padding after the response is never a target.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ D27 */
export function SelectedCorpusContext() {
  const [split, setSplit] = useState('train'),
    [index, setIndex] = useState('0');
  return (
    <Figure id="D27" label="All selected GSM8K records with their question and reference solution">
      <DataView file="records.json">
        {(data) => {
          const rows = data[split],
            record = rows[Number(index)] || rows[0];
          return (
            <>
              <Controls label="Record">
                <Select
                  label="Split"
                  value={split}
                  onChange={(value) => {
                    setSplit(value);
                    setIndex('0');
                  }}
                  options={['train', 'test']}
                />
                <Select
                  label="Record"
                  value={index}
                  onChange={setIndex}
                  options={rows.map((row, i) => [String(i), shortId(row.id)])}
                  menu
                />
              </Controls>
              <p>
                Warm-up target: <code>{`#### ${record.gold}`}</code> plus EOS.
              </p>
              <Question record={record} solution open />
              <p className="rlvr-note">
                Selection: the first 24 train and 12 test rows in source order whose question fits
                240 UTF-8 bytes and whose answer is an integer from 0 to 99.
              </p>
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D28 */
export function TinyCausalModelAnatomy() {
  const [position, setPosition] = useState(0);
  return (
    <Figure
      id="D28"
      label="Byte tensor shapes, two attention heads, causal mask and residual paths"
    >
      <DataView file="records.json">
        {(data) => {
          const record = data.train[0],
            ids = M.byteIds(record.question),
            at = Math.min(position, ids.length - 2);
          return (
            <>
              <Svg height={514} label="One TinyLM block with causal score grids and the MLP widths">
                <Text x={30} y={20}>
                  IDs [B,T] · token table [260,24]
                </Text>
                <Text x={30} y={40}>
                  + position table [320,24] → x [B,T,24]
                </Text>
                <path d="M26,34H14V300H164" fill="none" stroke={M.roles.input} />
                <Arrow x1={180} y1={48} x2={180} y2={64} color={M.roles.input} />
                <Text x={180} y={82} anchor="middle">
                  LayerNorm → Q,K,V [B,2,T,12]
                </Text>
                {[0, 1].map((head) => (
                  <g key={head}>
                    <Text x={100 + head * 160} y={108} anchor="middle" color={palette[head]}>
                      Head {head + 1} · score [T,T]
                    </Text>
                    {Array.from({ length: 6 }, (_, i) =>
                      Array.from({ length: 6 }, (_, j) => (
                        <rect
                          key={`${i}-${j}`}
                          x={52 + head * 160 + j * 16}
                          y={118 + i * 16}
                          width={14}
                          height={14}
                          fill={j <= i ? `${palette[head]}77` : 'transparent'}
                          stroke={j <= i ? palette[head] : M.roles.frozen}
                          strokeDasharray={j > i ? '2 2' : undefined}
                        />
                      )),
                    )}
                    <Text x={100 + head * 160} y={232} anchor="middle">
                      keys j ≤ query i
                    </Text>
                    <Arrow x1={100 + head * 160} y1={240} x2={head ? 188 : 172} y2={258} />
                  </g>
                ))}
                <Text x={180} y={276} anchor="middle">
                  Concat 2×12 → projection 24
                </Text>
                <circle cx={180} cy={300} r={15} fill="none" stroke={M.roles.input} />
                <Text x={180} y={305} anchor="middle">
                  +
                </Text>
                <path d="M195,300H346V452H196" fill="none" stroke={M.roles.input} />
                <Arrow x1={180} y1={316} x2={180} y2={336} />
                <Text x={180} y={354} anchor="middle">
                  LayerNorm → MLP
                </Text>
                <polygon
                  points="140,362 220,362 290,392 70,392"
                  fill={`${M.roles.parameter}22`}
                  stroke={M.roles.parameter}
                />
                <Text x={180} y={384} anchor="middle">
                  24 → 96 · GELU
                </Text>
                <polygon
                  points="70,398 290,398 220,428 140,428"
                  fill={`${M.roles.parameter}22`}
                  stroke={M.roles.parameter}
                />
                <Text x={180} y={418} anchor="middle">
                  96 → 24
                </Text>
                <Line x1={180} y1={428} x2={180} y2={437} color={M.roles.parameter} />
                <circle cx={180} cy={452} r={15} fill="none" stroke={M.roles.input} />
                <Text x={180} y={457} anchor="middle">
                  +
                </Text>
                <Arrow x1={180} y1={468} x2={180} y2={486} />
                <Text x={180} y={504} anchor="middle">
                  Final norm → 260 logits → softmax
                </Text>
              </Svg>
              <Controls label="Prefix position">
                <Range
                  label="Predictor position"
                  value={at}
                  onChange={setPosition}
                  min={0}
                  max={ids.length - 2}
                  step={1}
                />
              </Controls>
              <p>
                Position {at} (ID {ids[at]}) predicts position {at + 1} (ID {ids[at + 1]}) using
                only positions 0–{at}. The grids show which cells attention may use, not learned
                attention weights. This byte model starts with no pretrained knowledge.
              </p>
              <TokenStrip
                ids={ids.slice(Math.max(0, at - 2), at + 3)}
                offset={Math.max(0, at - 2)}
                mask={ids.slice(Math.max(0, at - 2), at + 3).map(() => false)}
                label={`Prompt bytes around position ${at}`}
              />
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D29 */
export function GeneratedGroupAndMasks() {
  const [run, setRun] = useState(runValue(17, arms[0])),
    [step, setStep] = useState(1),
    [prompt, setPrompt] = useState('0');
  const [runB, setRunB] = useState(runValue(17, arms[0])),
    [stepB, setStepB] = useState(1),
    [selected, setSelected] = useState('0');
  const [seed, arm] = parseRun(run),
    [seedB, armB] = parseRun(runB);
  return (
    <>
      <Figure
        id="D29"
        label="Every saved sampled group: response, reward, group mean, spread and coefficient"
      >
        <DataView file="records.json">
          {(records) => (
            <DataView file={`train-${seed}-${arm}.json`}>
              {(run) => {
                const row = run.steps[step - 1];
                const prompts = [...new Set(row.samples.map((item) => item.record_id))];
                const id = prompts[Number(prompt)] || prompts[0];
                const group = row.samples.filter((item) => item.record_id === id);
                return (
                  <>
                    <RunControls run={runValue(seed, arm)} setRun={setRun} label="Saved rollout">
                      <Range
                        label="Rollout"
                        value={step}
                        onChange={setStep}
                        min={1}
                        max={48}
                        step={1}
                      />
                      <Select
                        label="Prompt group"
                        value={prompt}
                        onChange={setPrompt}
                        options={prompts.map((item, i) => [String(i), shortId(item)])}
                      />
                    </RunControls>
                    <p>
                      Seed {seed} · {M.armLabel(arm)} · rollout {step}: two prompts, four responses
                      each.
                    </p>
                    <Question record={recordById(records, id)} />
                    {arm === 'verified-sample-sft' ? (
                      <p className="rlvr-note">
                        Verified SFT computes no group mean, spread or coefficient, so the
                        coefficient column shows —; it keeps only the accepted responses.
                      </p>
                    ) : (
                      <p>
                        The four responses share one group mean{' '}
                        <strong>{f(group[0].group_mean)}</strong> and population SD{' '}
                        <strong>{f(group[0].population_std)}</strong>.
                      </p>
                    )}
                    <RLVRTable
                      headers={['Sample', 'Response', 'Reward', 'Coefficient']}
                      rows={group.map((item) => [
                        <span style={{ color: palette[item.sample % 4] }}>{item.sample}</span>,
                        <span className="rlvr-raw">{visible(item.response) || '(empty)'}</span>,
                        f(item.verdict.reward),
                        f(item.advantage),
                      ])}
                    />
                  </>
                );
              }}
            </DataView>
          )}
        </DataView>
      </Figure>
      <p>
        Choose one of those responses to read its targets one position at a time. This inspector
        keeps its own run and rollout.
      </p>
      <Figure id="D29b" label="One saved response: targets, bytes and saved log probabilities">
        <DataView file="records.json">
          {(records) => (
            <DataView file={`train-${seedB}-${armB}.json`}>
              {(run) => {
                const row = run.steps[stepB - 1],
                  sample = row.samples[Number(selected)] || row.samples[0],
                  record = recordById(records, sample.record_id);
                return (
                  <>
                    <RunControls run={runB} setRun={setRunB} label="Saved response">
                      <Range
                        label="Rollout"
                        value={stepB}
                        onChange={(value) => {
                          setStepB(value);
                          setSelected('0');
                        }}
                        min={1}
                        max={48}
                        step={1}
                      />
                      <Select
                        label="Response"
                        value={selected}
                        onChange={setSelected}
                        options={row.samples.map((item, i) => [
                          String(i),
                          `${shortId(item.record_id)} · ${item.sample}`,
                        ])}
                        menu
                      />
                    </RunControls>
                    <Question record={record} />
                    <SampleDetail sample={sample} record={record} />
                  </>
                );
              }}
            </DataView>
          )}
        </DataView>
      </Figure>
    </>
  );
}

/* ------------------------------------------------------------------ D30 */
function UpdateDrawing({ sft, row, update }) {
  if (sft)
    return (
      <Svg height={200} label="Verified-SFT selection and likelihood update, or a skipped update">
        <text x={10} y={22} style={{ fill: '#e0e2e9' }}>
          Generate once from W<Sub>old</Sub> · {row.samples.length} responses
        </text>
        <Arrow x1={180} y1={32} x2={180} y2={52} />
        <Text x={180} y={70} anchor="middle" color={M.roles.score}>
          Verifier accepts {update.accepted_ids?.length || 0} of {row.samples.length}
        </Text>
        <Arrow
          x1={180}
          y1={80}
          x2={180}
          y2={100}
          color={update.updates ? M.roles.parameter : M.roles.frozen}
          dashed={!update.updates}
        />
        <Text x={180} y={118} anchor="middle" color={update.updates ? M.roles.parameter : M.roles.frozen}>
          {update.updates ? 'Accepted IDs → likelihood loss' : 'No accepted targets:'}
        </Text>
        <Text x={180} y={136} anchor="middle" color={update.updates ? M.roles.parameter : M.roles.frozen}>
          {update.updates ? '→ one step on trainable W' : 'the optimizer step is skipped'}
        </Text>
        <Text x={10} y={168} color="#b5b9c6">
          The frozen reference is not used by this update.
        </Text>
        <Text x={10} y={188} color="#b5b9c6">
          No group coefficients, ratios or KL penalty.
        </Text>
      </Svg>
    );
  return (
    <Svg height={232} label="One generation snapshot scored three ways: old, reference and current">
      <text x={10} y={22} style={{ fill: '#e0e2e9' }}>
        Generate once from W<Sub>old</Sub>
      </text>
      <Arrow x1={60} y1={30} x2={60} y2={50} />
      <Text x={10} y={68}>
        Saved batch: {row.samples.length} responses
      </Text>
      {[
        ['old', 'detached', 60],
        ['reference', 'fixed', 180],
        ['current', 'trainable', 300],
      ].map(([name, role, x], j) => (
        <g key={name}>
          <Arrow
            x1={60}
            y1={76}
            x2={x}
            y2={110}
            dashed={j < 2}
            color={j === 2 ? M.roles.parameter : M.roles.frozen}
          />
          <Text x={x} y={130} anchor="middle" color={j === 2 ? M.roles.parameter : '#e0e2e9'}>
            {name}
          </Text>
          <Text x={x} y={148} anchor="middle" color="#b5b9c6">
            {role}
          </Text>
          <Text x={x} y={170} anchor="middle">
            same target IDs
          </Text>
        </g>
      ))}
      <Text x={10} y={202}>
        Current is rescored after each update;
      </Text>
      <Text x={10} y={222}>
        the old scores stay fixed for both epochs.
      </Text>
    </Svg>
  );
}
export function RolloutReuseAndUpdate() {
  const [run, setRun] = useState(runValue(17, arms[0])),
    [step, setStep] = useState(1);
  const [runB, setRunB] = useState(runValue(17, arms[0])),
    [stepB, setStepB] = useState(1),
    [epoch, setEpoch] = useState('0'),
    [sampleIndex, setSample] = useState('0');
  const [seed, arm] = parseRun(run),
    [seedB, armB] = parseRun(runB);
  return (
    <>
      <Figure id="D30" label="One rollout's update boundary: scores, update count and weight hashes">
        <DataView file={`train-${seed}-${arm}.json`}>
          {(data) => {
            const row = data.steps[step - 1],
              update = row.update,
              epochs = update.epochs || [],
              sft = arm === 'verified-sample-sft';
            return (
              <>
                <RunControls run={run} setRun={setRun} label="Saved rollout">
                  <Range label="Rollout" value={step} onChange={setStep} min={1} max={48} step={1} />
                </RunControls>
                <UpdateDrawing sft={sft} row={row} update={update} />
                <p>
                  Rollout {step} adds <strong>{update.updates}</strong> optimizer update
                  {update.updates === 1 ? '' : 's'}.
                  {sft && !update.updates ? ` Reason: ${update.skip}.` : ''}
                  {sft && update.updates ? ` Likelihood loss ${f(update.loss, 9)}.` : ''}
                </p>
                {sft ? (
                  <RLVRTable
                    caption={
                      update.accepted_ids?.length
                        ? 'Accepted responses used as targets'
                        : 'No accepted responses'
                    }
                    headers={['Accepted record', 'Sample', 'Included targets']}
                    rows={(update.accepted_ids || []).map((item, j) => [
                      shortId(item.record_id),
                      item.sample,
                      update.target_counts?.[j] ?? '—',
                    ])}
                  />
                ) : (
                  <RLVRTable
                    headers={['Epoch', 'Response-equal loss', 'Gradient L₂', 'Parameter change L₂', 'Sampled k₃ mean']}
                    rows={epochs.map((e) => [
                      e.epoch,
                      f(e.loss, 10),
                      f(e.gradient_l2),
                      f(e.parameter_delta_l2),
                      f(e.sampled_k3_response_mean, 9),
                    ])}
                  />
                )}
                <HashDetails
                  rows={[
                    ['Generating weights', row.generating_state_sha256],
                    ['Frozen reference', data.reference_sha256],
                  ]}
                />
                <p className="rlvr-note">The browser reads saved values; it takes no optimizer step.</p>
              </>
            );
          }}
        </DataView>
      </Figure>
      <p>
        The second inspector opens one GRPO response inside a rollout and compares its token scores
        across the two epochs. It keeps its own run and rollout.
      </p>
      <Figure
        id="D30b"
        label="Token scores of one response under the old, reference and current weights"
      >
        <DataView file={`train-${seedB}-${armB}.json`}>
          {(data) => {
            const row = data.steps[stepB - 1],
              update = row.update,
              epochs = update.epochs || [],
              current = epochs[Number(epoch)] || epochs[0],
              i = Number(sampleIndex),
              sample = row.samples[i] || row.samples[0];
            return (
              <>
                <RunControls
                  run={runB}
                  setRun={setRunB}
                  armChoices={grpoArms}
                  label="Saved response and epoch"
                >
                  <Range label="Rollout" value={stepB} onChange={setStepB} min={1} max={48} step={1} />
                  <Select
                    label="Epoch"
                    value={epoch}
                    onChange={setEpoch}
                    options={[
                      ['0', 'First'],
                      ['1', 'Second'],
                    ]}
                  />
                  <Select
                    label="Response"
                    value={sampleIndex}
                    onChange={setSample}
                    options={row.samples.map((s, j) => [
                      String(j),
                      `${shortId(s.record_id)} · ${s.sample}`,
                    ])}
                    menu
                  />
                </RunControls>
                <p>
                  {shortId(sample.record_id)} sample {sample.sample}: reward {sample.verdict.reward},
                  coefficient {f(sample.advantage)}.
                  {current
                    ? ` After the ${Number(epoch) ? 'second' : 'first'} epoch this response's loss is ${f(current.response_losses[i], 10)}.`
                    : ''}
                </p>
                <div className="rlvr-raw">{visible(sample.response) || '(empty response)'}</div>
                {current && (
                  <HashDetails rows={[['Weights after this epoch', current.state_sha256]]} />
                )}
                {current && (
                  <RLVRTable
                    headers={['Target ID', 'Old log p', 'Reference log q', 'Current log p', 'ρ', 'k₃', 'Clipped surrogate']}
                    rows={sample.response_ids.map((id, t) => [
                      id,
                      f(update.old_state_logps[i][t], 9),
                      f(update.reference_logps[i][t], 9),
                      f(current.token_logps[i][t], 9),
                      f(current.token_ratios[i][t], 9),
                      f(current.token_k3[i][t], 9),
                      f(M.clippedTerm(current.token_ratios[i][t], sample.advantage).value, 9),
                    ])}
                    limit={6}
                  />
                )}
              </>
            );
          }}
        </DataView>
      </Figure>
    </>
  );
}

/* ------------------------------------------------------------------ D31 */
export function SharedWarmStartAndArms() {
  const [seed, setSeed] = useState('17');
  return (
    <Figure id="D31" label="Three arms that start from one identical warm checkpoint per seed">
      <DataView file="study-index.json">
        {(data) => {
          const warm = data.warm_runs.find((row) => row.seed === Number(seed)),
            runs = data.runs.filter((row) => row.seed === Number(seed));
          return (
            <>
              <Svg height={196} label="One warm parameter object copied into three independent arms">
                <Text x={180} y={22} anchor="middle" color={M.roles.parameter}>
                  Seed {seed} · one warm W
                </Text>
                <Text x={180} y={42} anchor="middle" color="#b5b9c6">
                  192 teacher-forced updates
                </Text>
                {runs.map((run, i) => (
                  <g key={run.arm}>
                    <Arrow x1={180} y1={52} x2={60 + i * 120} y2={92} color={palette[i]} />
                    <Text x={60 + i * 120} y={114} anchor="middle" color={palette[i]}>
                      {M.armLabel(run.arm)}
                    </Text>
                    <Text x={60 + i * 120} y={136} anchor="middle">
                      start = warm
                    </Text>
                    <Text x={60 + i * 120} y={158} anchor="middle">
                      {run.optimizer_updates} updates
                    </Text>
                  </g>
                ))}
                <Text x={10} y={188} color="#b5b9c6">
                  Same starting bytes, different later samples.
                </Text>
              </Svg>
              <Controls label="Warm seed">
                <Select label="Seed" value={seed} onChange={setSeed} options={seeds.map(String)} />
              </Controls>
              <p>
                Warm weights <Hash value={warm.warm_sha256} />.
              </p>
              <RLVRTable
                headers={['Arm', 'Starting hash', 'Reference hash', 'Final hash', 'Updates']}
                rows={runs.map((run) => [
                  M.armLabel(run.arm),
                  run.start_sha256,
                  run.reference_sha256,
                  run.final_sha256,
                  run.optimizer_updates,
                ])}
              />
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D32 */
export function ActualRewardAndContrastHistory() {
  const [run, setRun] = useState(runValue(17, arms[0])),
    [metric, setMetric] = useState('answer_pass_fraction');
  const [seed, arm] = parseRun(run);
  const metrics = [
    ['answer_pass_fraction', 'Answers accepted'],
    ['mixed_group_fraction', 'Mixed groups'],
    ['mean_length', 'Mean length'],
    ['updates', 'Updates'],
    ['sampled_k3_response_mean', 'Sampled k₃'],
  ];
  const axisName = {
    answer_pass_fraction: 'Fraction of answers accepted',
    mixed_group_fraction: 'Fraction of mixed groups',
    mean_length: 'Mean generated positions',
    updates: 'Optimizer updates this rollout',
    sampled_k3_response_mean: 'Last-epoch sampled k₃',
  };
  return (
    <Figure id="D32" label="Every scheduled rollout of the three arms on shared axes">
      <DataView file="metrics.json">
        {(data) => {
          const current = data.runs.find((row) => row.seed === seed && row.arm === arm),
            all = data.runs.filter((row) => row.seed === seed);
          const value = (row) =>
            metric === 'sampled_k3_response_mean' ? (row[metric]?.at(-1) ?? null) : row[metric];
          const max = metric.includes('fraction')
            ? 1
            : metric === 'mean_length'
              ? 12
              : metric === 'updates'
                ? 2
                : Math.max(1e-8, ...all.flatMap((r) => r.history.map(value).filter(Number.isFinite)));
          return (
            <>
              <Plot
                domainX={[1, 48]}
                domainY={[0, max]}
                ticksX={[1, 24, 48]}
                xLabel="Scheduled rollout"
                yLabel={axisName[metric]}
                series={all.map((r, i) => ({
                  color: palette[i],
                  points: r.history.map((row) => [row.step, value(row)]),
                }))}
              />
              <Controls label="Seed, arm and quantity">
                <Select
                  label="Run (seed · arm for the tables)"
                  value={run}
                  onChange={setRun}
                  options={seeds.flatMap((s) =>
                    arms.map((a) => [runValue(s, a), `${s} · ${M.armLabel(a)}`]),
                  )}
                  menu
                />
                <Select label="Quantity" value={metric} onChange={setMetric} options={metrics} />
              </Controls>
              <p>
                Seed {seed}:{' '}
                {all.map((r, i) => (
                  <span key={r.arm} style={{ color: palette[i], marginRight: '1rem' }}>
                    {M.armLabel(r.arm)}
                  </span>
                ))}
                {metric === 'sampled_k3_response_mean'
                  ? ' (Verified SFT has no k₃ value, so its line is absent.)'
                  : ''}
              </p>
              <RLVRTable
                headers={['Arm', 'Prompt groups', 'Training responses', 'Generated positions', 'Updates', 'Skipped rollouts']}
                rows={[
                  [
                    M.armLabel(arm),
                    current.work.prompt_groups,
                    current.work.training_responses,
                    current.work.training_generated_tokens,
                    current.work.optimizer_updates,
                    current.work.skipped_rollouts,
                  ],
                ]}
              />
              <RLVRTable
                caption="Held-out checkpoints, fixed before the run (no best-checkpoint selection)"
                headers={['Checkpoint', 'Answers accepted', 'Mean pass@4 over 12 records']}
                rows={current.evaluations.map((row) => [
                  row.step,
                  `${row.pass_count} / ${row.sample_count}`,
                  f(row.mean_record_pass_at_4_estimator),
                ])}
              />
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D33 */
export function HeldoutResponseInspector() {
  const [run, setRun] = useState(runValue(17, arms[0])),
    [checkpoint, setCheckpoint] = useState('48'),
    [recordIndex, setRecord] = useState('0');
  const [runB, setRunB] = useState(runValue(17, arms[0])),
    [checkpointB, setCheckpointB] = useState('48'),
    [recordB, setRecordB] = useState('0'),
    [sampleB, setSampleB] = useState('0'),
    [initial, setInitial] = useState(false);
  const [seed, arm] = parseRun(run),
    [seedB, armB] = parseRun(runB);
  const checkpoints = ['0', '16', '32', '48'];
  return (
    <>
      <Figure
        id="D33"
        label="All eight fresh samples for one untouched test record at one checkpoint"
      >
        <DataView file="records.json">
          {(records) => (
            <DataView file={`eval-${seed}-${arm}.json`}>
              {(evaluations) => {
                const evaluation = evaluations.find((row) => row.step === Number(checkpoint)),
                  row = evaluation.records[Number(recordIndex)],
                  record = recordById(records, row.record_id);
                return (
                  <>
                    <RunControls run={run} setRun={setRun} label="Checkpoint and test record">
                      <Select
                        label="Checkpoint"
                        value={checkpoint}
                        onChange={setCheckpoint}
                        options={checkpoints}
                      />
                      <Select
                        label="Test record"
                        value={recordIndex}
                        onChange={setRecord}
                        options={evaluation.records.map((r, i) => [String(i), shortId(r.record_id)])}
                        menu
                      />
                    </RunControls>
                    <p>
                      {M.armLabel(arm)}, seed {seed}, checkpoint {checkpoint}: accepted{' '}
                      {row.samples.filter((s) => s.verdict.reward === 1).length} of 8.
                    </p>
                    <Question record={record} solution />
                    <RLVRTable
                      headers={['Sample', 'Full response', 'Parsed answer', 'Verdict', 'Length']}
                      rows={row.samples.map((s) => [
                        s.sample,
                        <span className="rlvr-raw">{visible(s.response) || '(empty)'}</span>,
                        s.verdict.parsed || 'none',
                        s.verdict.reason,
                        s.length,
                      ])}
                      limit={8}
                    />
                    <HashDetails rows={[['Weights at this checkpoint', evaluation.state_sha256]]} />
                  </>
                );
              }}
            </DataView>
          )}
        </DataView>
      </Figure>
      <p>Pick one of those samples to read its targets and saved log probabilities.</p>
      <Figure id="D33b" label="One fresh held-out sample, target by target">
        <DataView file="records.json">
          {(records) => (
            <DataView file={`eval-${seedB}-${armB}.json`}>
              {(evaluations) => {
                const evaluation = evaluations.find((row) => row.step === Number(checkpointB)),
                  row = evaluation.records[Number(recordB)],
                  record = recordById(records, row.record_id),
                  sample = row.samples[Number(sampleB)],
                  first = evaluations[0].records[Number(recordB)].samples[Number(sampleB)];
                return (
                  <>
                    <RunControls run={runB} setRun={setRunB} label="One held-out sample">
                      <Select
                        label="Checkpoint"
                        value={checkpointB}
                        onChange={setCheckpointB}
                        options={checkpoints}
                      />
                      <Select
                        label="Test record"
                        value={recordB}
                        onChange={setRecordB}
                        options={evaluation.records.map((r, i) => [String(i), shortId(r.record_id)])}
                        menu
                      />
                      <Select
                        label="Sample"
                        value={sampleB}
                        onChange={setSampleB}
                        options={Array.from({ length: 8 }, (_, i) => String(i))}
                        menu
                      />
                      <Check label="Also show checkpoint 0" value={initial} onChange={setInitial} />
                    </RunControls>
                    {initial && (
                      <p>
                        Checkpoint 0, same record and sample number but a separate draw (samples are
                        not paired): <span className="rlvr-raw">{visible(first.response) || '(empty)'}</span>{' '}
                        — {first.verdict.reason}.
                      </p>
                    )}
                    <Question record={record} solution />
                    <SampleDetail sample={sample} record={record} />
                  </>
                );
              }}
            </DataView>
          )}
        </DataView>
      </Figure>
    </>
  );
}

/* ------------------------------------------------------------------ D34 */
export function PretrainedToolOutputs() {
  const [index, setIndex] = useState('0');
  return (
    <Figure
      id="D34"
      label="Encoder-decoder baseline: prompt, decoder start and generated positions"
    >
      <DataView file="flan.json">
        {(data) => {
          const row = data.records[Number(index)];
          return (
            <>
              <Controls label="Baseline record">
                <Select
                  label="Test record"
                  value={index}
                  onChange={setIndex}
                  options={data.records.map((r, i) => [String(i), shortId(r.record_id)])}
                  menu
                />
              </Controls>
              <Svg
                height={290}
                label="Encoder input memory feeding the decoder through cross-attention"
              >
                <Text x={10} y={20} color={M.roles.input}>
                  Encoder input · {row.input_ids.length} IDs
                </Text>
                <rect
                  x={10}
                  y={30}
                  width={340}
                  height={56}
                  rx="4"
                  fill={`${M.roles.input}22`}
                  stroke={M.roles.input}
                />
                <Text x={180} y={54} anchor="middle">
                  Bidirectional encoder
                </Text>
                <Text x={180} y={74} anchor="middle" color="#b5b9c6">
                  input memory
                </Text>
                <Arrow x1={180} y1={88} x2={180} y2={124} />
                <Text x={192} y={111} color="#b5b9c6">
                  cross-attention
                </Text>
                <rect
                  x={10}
                  y={126}
                  width={340}
                  height={56}
                  rx="4"
                  fill={`${M.roles.parameter}22`}
                  stroke={M.roles.parameter}
                />
                <Text x={180} y={150} anchor="middle">
                  Causal decoder
                </Text>
                <Text x={180} y={170} anchor="middle" color="#b5b9c6">
                  starts from ID {row.decoder_start_token_id}
                </Text>
                <Arrow x1={180} y1={184} x2={180} y2={206} />
                <Text x={10} y={226}>
                  Returned positions: {row.generated_ids.join(' → ')}
                </Text>
                <Text x={10} y={250}>
                  Start excluded: {row.new_decoder_tokens} new tokens,
                </Text>
                <Text x={10} y={270}>
                  {row.generated_decoder_positions} returned positions in all
                </Text>
              </Svg>
              <p>
                Greedy output <span className="rlvr-raw">{row.prediction || '(empty)'}</span>; gold{' '}
                {row.gold}; parsed {row.verdict.parsed || 'nothing'}; {row.verdict.reason}; reward{' '}
                {f(row.verdict.reward)}. Strict acceptance over all twelve records: {data.accepted}{' '}
                of {data.records.length}.
              </p>
              <p>Prompt given to the encoder:</p>
              <div className="rlvr-raw">{row.prompt}</div>
              <IdDetails ids={row.input_ids} />
              <p className="rlvr-note">
                Checkpoint {data.checkpoint.checkpoint} at revision{' '}
                <Hash value={data.checkpoint.revision} />. A separate pretrained baseline, not a
                paired arm of the custom study.
              </p>
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D35 */
export function NativeTrainerContract() {
  const [sample, setSample] = useState('0'),
    [mode, setMode] = useState('sampled');
  return (
    <Figure
      id="D35"
      label="Native GRPO step: response rows, target mask, loss and gradient comparison and the update check"
      note="Generated bytes that are not valid UTF-8 are shown as the replacement character �, and control bytes as their Unicode control pictures (for example ␐ for byte 16)."
    >
      <DataView file="native.json">
        {(data) => {
          const event = (kind) => data.events.find((row) => row.kind === kind)?.observation;
          const batch = event('native-batch-captured').batch,
            rows = event('native-rewards-generated').rows,
            i = Number(sample),
            row = rows[i],
            actual = event('native-loss-gradient-parity'),
            constructed = data.continuation.mixed_fixture;
          const comparison = mode === 'sampled' ? actual : constructed,
            details = comparison.details,
            audit = data.continuation.own_step_analytical_audit;
          return (
            <>
              <p>
                Native-versus-explicit update check: <strong>failed</strong> (largest parameter
                difference {sci(audit.cross_implementation_parameter_difference, 5)}, above the
                5×10⁻⁵ tolerance). Local GPT-2, seed 19, 64 warm updates, one native optimizer step.
              </p>
              {/* The coefficient comparison sits above the fields; the row's details follow them, so
                  each field stays within one screen of everything it changes. */}
              <RLVRTable
                headers={['Coefficients', 'Native loss', 'Explicit loss', 'Largest gradient difference', 'Optimizer steps']}
                rows={[
                  [
                    mode === 'sampled' ? 'Sampled group (all 0)' : 'Constructed 1, −1, 1, −1',
                    f(comparison.native_loss, 12),
                    f(comparison.explicit_loss, 12),
                    sci(comparison.max_gradient_difference, 5),
                    mode === 'sampled' ? '1 native + 1 explicit twin' : '0',
                  ],
                ]}
              />
              <Controls label="Response row and coefficients">
                <Select
                  label="Response row"
                  value={sample}
                  onChange={setSample}
                  options={['0', '1', '2', '3']}
                />
                <Select
                  label="Coefficients"
                  value={mode}
                  onChange={setMode}
                  options={[
                    ['sampled', 'Sampled (all 0)'],
                    ['constructed', 'Constructed ±1'],
                  ]}
                />
              </Controls>
              <p>
                Row {i}: {shortId(row.record_id)}, gold {row.gold}, reward {row.verdict.reward} (
                {row.verdict.reason}); coefficient{' '}
                {f(mode === 'sampled' ? batch.advantages[i] : constructed.advantages[i])}.{' '}
                <span className="rlvr-raw">{visible(row.response)}</span>
              </p>
              <TokenStrip
                ids={batch.completion_ids[i]}
                offset={batch.prompt_ids[i].length}
                mask={batch.completion_mask[i].map(Boolean)}
                label={`Row ${i} completion targets; dashed cells are excluded padding`}
              />
              <RLVRTable
                headers={['Column', 'ID', 'Included', 'Coefficient', 'Current log p', 'k₃ (padding may be large)']}
                rows={batch.completion_ids[i].map((id, t) => [
                  t,
                  id,
                  batch.completion_mask[i][t] ? 'yes' : 'no',
                  f(mode === 'sampled' ? batch.advantages[i] : constructed.advantages[i]),
                  f(details.current_logps[i][t], 9),
                  f(details.token_k3[i][t], 9),
                ])}
                limit={6}
              />
              <RLVRTable
                caption="Why the update check failed although losses and gradients agreed"
                headers={['Check', 'Value', 'Meaning']}
                rows={[
                  [
                    'Native vs explicit parameter gap',
                    sci(audit.cross_implementation_parameter_difference, 6),
                    'above the 5×10⁻⁵ tolerance',
                  ],
                  [
                    'Native step vs its own AdamW arithmetic',
                    audit.native.consistent ? 'consistent' : 'inconsistent',
                    <>
                      native gradient inferred from its first moment (not logged after{' '}
                      <code>zero_grad</code>)
                    </>,
                  ],
                  [
                    'Explicit step vs its own AdamW arithmetic',
                    audit.explicit.consistent ? 'consistent' : 'inconsistent',
                    'uses its logged gradient and moments',
                  ],
                  [
                    'Sensitive explicit gradient',
                    sci(data.alignment.first_step_adamw_sensitivity.explicit_gradient, 6),
                    <>
                      coordinate <code>c_proj.bias[17]</code>
                    </>,
                  ],
                  [
                    'AdamW epsilon',
                    sci(data.alignment.first_step_adamw_sensitivity.epsilon, 0),
                    'a tiny gradient can still move a parameter by about the learning rate',
                  ],
                ]}
              />
              <p>
                Each step agreeing with its own arithmetic does not make the two updates equal. Row
                matching inferred from saved scores:{' '}
                {data.alignment.best_reference_row_to_manual_row_mapping.join(', ')}; largest
                matched gap {sci(data.alignment.best_maximum_difference, 5)}. The trainer did not
                log this permutation.
              </p>
              <details className="rlvr-more">
                <summary>Full pinned trainer configuration</summary>
                <RLVRTable
                  headers={['Setting', 'Value']}
                  rows={Object.entries(data.protocol).map(([key, value]) => [
                    <code>
                      {key.split('_').map((part, k, all) => (
                        <React.Fragment key={k}>
                          {part}
                          {k < all.length - 1 && (
                            <>
                              _<wbr />
                            </>
                          )}
                        </React.Fragment>
                      ))}
                    </code>,
                    typeof value === 'object' ? JSON.stringify(value) : String(value),
                  ])}
                />
              </details>
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D36 */
export function PassAtKSamplingGeometry() {
  const [k, setK] = useState(4),
    [mode, setMode] = useState('two');
  const answers =
    mode === 'two'
      ? ['72', '72', '24', '24', '24', '5', null, null]
      : mode === 'none'
        ? ['24', '24', '5', '5', null, null, null, null]
        : ['72', '72', '24', '24', '5', '5', null, null];
  const count = answers.filter((answer) => answer === '72').length,
    vote = M.answerVote(answers),
    estimate = M.passAtK(8, count, k),
    denominator = M.binomial(8, k),
    failure = M.binomial(8 - count, k);
  const subsets = [];
  function choose(start, chosen) {
    if (chosen.length === Math.min(k, 8)) {
      subsets.push(chosen);
      return;
    }
    for (let i = start; i < 8; i++) choose(i + 1, [...chosen, i]);
  }
  if (k <= 8) choose(0, []);
  return (
    <Figure id="D36" label="Eight response slots, every k-subset and separate voting rules">
      <div className="rlvr-tokens">
        {answers.map((answer, i) => (
          <span key={i} className="rlvr-token" style={{ '--entity': palette[i % 4] }}>
            <small>Response {i + 1}</small>
            <b>{answer || 'invalid'}</b>
            <small>{answer === '72' ? 'passes' : 'fails'}</small>
          </span>
        ))}
      </div>
      <Controls label="Subset size and answers">
        <Range label="Subset size k" value={k} onChange={setK} min={1} max={9} step={1} />
        <Select
          label="Answers"
          value={mode}
          onChange={setMode}
          options={[
            ['two', 'Two pass'],
            ['none', 'None pass'],
            ['tie', 'Three-way tie'],
          ]}
        />
      </Controls>
      <p>
        pass@{k} estimate from these 8:{' '}
        {k > 8
          ? 'unavailable, because k exceeds the 8 responses'
          : `${f(estimate, 9)} (${denominator} subsets, ${failure} with no pass)`}
        . IID any-pass probability at a known p = .25: 1 − .75<sup>{k}</sup> ={' '}
        {f(1 - 0.75 ** k, 9)}. Observed answer fraction: {count}/8 = {f(count / 8)}.
      </p>
      <p>
        Plurality (invalid answers not counted; a top tie has no winner):{' '}
        {vote.plurality || (vote.tied ? 'tie, no winner' : 'none')}. Strict majority (more than 4
        of all 8): {vote.majority || 'none'}.
      </p>
      {k <= 8 && (
        <div className="rlvr-subsets" aria-label={`All ${subsets.length} subsets of size ${k}`}>
          {subsets.map((subset, i) => (
            <span
              key={i}
              style={{
                borderColor: subset.some((j) => answers[j] === '72') ? M.roles.score : M.roles.frozen,
              }}
            >
              {subset.map((j) => j + 1).join('·')}{' '}
              {subset.some((j) => answers[j] === '72') ? 'pass' : 'fail'}
            </span>
          ))}
        </div>
      )}
      <p className="rlvr-note">
        Each subset uses distinct responses from this set of eight. The IID line assumes a known p;
        it is neither the subset estimate nor a correctness check on the winning vote.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D37 */
export function PaperProtocolComparison() {
  const [selected, setSelected] = useState('r1zero');
  const recipes = [
    [
      'tulu',
      'Tülu 3 v3',
      'PPO with a value model',
      'Programmatic success 10; missing EOS −10',
      '7,473 GSM8K + 7,500 MATH + 14,973 constraint prompts',
      'Selected checkpoints and domain evaluations',
      'https://arxiv.org/html/2411.15124v3',
    ],
    [
      'math',
      'DeepSeekMath v2',
      'GRPO',
      'Learned reward model trained from rule judgments',
      'Group objective; later reference and reward-model refresh',
      'Separate mathematics and reward-model recipe',
      'https://arxiv.org/html/2402.03300v2',
    ],
    [
      'r1zero',
      'R1-Zero (Jan. v1)',
      'Rule-reward GRPO',
      'Accuracy and format rules',
      'No cold-start SFT',
      'AIME pass@1 15.6 → 71.0; final consensus@64 86.7; the training curve uses a 16-response description',
      'https://arxiv.org/html/2501.12948v1',
    ],
    [
      'r1',
      'R1 (Jan. v1)',
      'Several stages',
      'Rules, then broader learned feedback',
      'Cold-start SFT → reasoning RL → rejection-sampled and non-reasoning SFT → general RL',
      'Distilled models are described separately',
      'https://arxiv.org/html/2501.12948v1',
    ],
    [
      'nature',
      'R1 (Nature)',
      'Revised published recipe',
      'Its own methods and results',
      'Group 16; β .001; reference refresh every 400 steps',
      'Do not combine its denominators with the January report',
      'https://www.nature.com/articles/s41586-025-09422-z',
    ],
    [
      'open',
      'Open-R1 (pinned)',
      'Reproduction roadmap',
      'Implementation and status notes',
      'Distillation marked complete; repository no longer maintained',
      'A roadmap does not show that every planned stage was completed',
      'https://github.com/huggingface/open-r1/tree/5b6ff22b3fb7aa069c54866e517f39dfc3160e09',
    ],
  ];
  const row = recipes.find((r) => r[0] === selected);
  return (
    <Figure id="D37" label="Each source's protocol kept in its own column, without mixing versions">
      <Controls label="Source">
        <Select
          label="Source"
          value={selected}
          onChange={setSelected}
          options={recipes.map((r) => [r[0], r[1]])}
        />
      </Controls>
      <Svg height={150} label="The selected source's feedback, update and evaluation stay together">
        <Text x={10} y={22} color={M.roles.input} weight={600}>
          {row[1]}
        </Text>
        <Line x1={40} y1={50} x2={320} y2={50} />
        {[
          ['Feedback', 40, M.roles.input],
          ['Update', 180, M.roles.parameter],
          ['Evaluation', 320, M.roles.score],
        ].map(([name, x, color]) => (
          <g key={name}>
            <circle cx={x} cy={50} r={7} fill={color} />
            <Text x={x} y={78} anchor="middle">
              {name}
            </Text>
          </g>
        ))}
        <Text x={10} y={112}>
          These fields belong to one source; they are
        </Text>
        <Text x={10} y={132}>
          not defaults to carry into another recipe.
        </Text>
      </Svg>
      <RLVRTable
        caption={`${row[1]}, as its source reports it`}
        headers={['Field', 'Source claim']}
        rows={[
          ['Feedback', row[3]],
          ['Update', row[2]],
          ['Training context', row[4]],
          ['Evaluation / scope', row[5]],
        ]}
      />
      <RLVRTable
        caption="All six sources side by side"
        headers={['Source / version', 'Update route', 'Feedback', 'Training context', 'Evaluation / scope']}
        rows={recipes.map((r) => [<a href={r[6]}>{r[1]}</a>, ...r.slice(2, 6)])}
      />
      <p className="rlvr-note">The custom and native programs in this lesson declare their own options.</p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D38 */
function LedgerBars({ groups }) {
  let y = 6;
  const items = [];
  for (const group of groups) {
    items.push({ kind: 'title', y: y + 14, text: group.title });
    y += 22;
    const max = Math.max(...group.rows.map((r) => r[1]), 1);
    for (const [name, value, color] of group.rows) {
      items.push({ kind: 'bar', y, name, value, color, width: (value / max) * 150 });
      y += 26;
    }
    y += 10;
  }
  return (
    <Svg height={y} label="Work counts grouped by unit, each group on its own scale">
      {items.map((item, i) =>
        item.kind === 'title' ? (
          <Text key={i} x={10} y={item.y} weight={600}>
            {item.text}
          </Text>
        ) : (
          <g key={i}>
            <Text x={10} y={item.y + 15} color="#c8cbd4">
              {item.name}
            </Text>
            <rect x={150} y={item.y + 4} width={Math.max(item.width, item.value ? 1.5 : 0)} height={14} fill={item.color} />
            <Text x={150 + Math.max(item.width, 0) + 6} y={item.y + 15}>
              {item.value.toLocaleString('en-US')}
            </Text>
          </g>
        ),
      )}
    </Svg>
  );
}
export function WorkAndMetricLedger() {
  const [objects, setObjects] = useState('grpo');
  const ppo = objects === 'ppo';
  return (
    <Figure id="D38" label="Counted work in each role and the storage objects each update route keeps">
      <Controls label="Storage route">
        <Select
          label="Storage roles"
          value={objects}
          onChange={setObjects}
          options={[
            ['grpo', 'Group-relative'],
            ['ppo', 'PPO with value model'],
          ]}
        />
      </Controls>
      <Svg height={ppo ? 336 : 220} label="Policy, frozen reference, score buffer and optimizer storage">
        <rect x={10} y={10} width={164} height={84} rx="4" fill={`${M.roles.parameter}22`} stroke={M.roles.parameter} />
        <Text x={92} y={34} anchor="middle">
          Policy weights W
        </Text>
        <Text x={92} y={56} anchor="middle">
          trainable gradients
        </Text>
        <Text x={92} y={78} anchor="middle">
          AdamW m and v
        </Text>
        <rect x={186} y={10} width={164} height={84} rx="4" fill="none" stroke={M.roles.frozen} strokeDasharray="5 4" />
        <text x={268} y={40} textAnchor="middle" style={{ fill: '#e0e2e9' }}>
          Frozen reference W<Sub>ref</Sub>
        </text>
        <Text x={268} y={66} anchor="middle">
          no optimizer moments
        </Text>
        <Text x={10} y={120}>
          Old target log-p buffer: detached numbers
        </Text>
        <Text x={10} y={138}>
          saved at rollout time
        </Text>
        {ppo ? (
          <>
            <rect x={10} y={156} width={164} height={92} rx="4" fill={`${M.roles.score}22`} stroke={M.roles.score} />
            <text x={92} y={180} textAnchor="middle" style={{ fill: M.roles.score }}>
              Value model φ
            </text>
            <Text x={92} y={204} anchor="middle">
              own gradients
            </Text>
            <text x={92} y={228} textAnchor="middle" style={{ fill: '#e0e2e9' }}>
              own m<Sub>φ</Sub> and v<Sub>φ</Sub>
            </text>
            <Arrow x1={176} y1={202} x2={196} y2={202} color={M.roles.score} />
            <Text x={202} y={192}>
              predicts a baseline;
            </Text>
            <Text x={202} y={212}>
              its own loss trains φ
            </Text>
            <Text x={10} y={278} color="#b5b9c6">
              Storage roles only: no PPO run was measured.
            </Text>
          </>
        ) : (
          <Text x={10} y={170} color="#b5b9c6">
            The group baseline comes from rewards, not a critic.
          </Text>
        )}
        <Text x={10} y={ppo ? 304 : 196} color="#b5b9c6">
          Bytes depend on sizes, dtype and batching;
        </Text>
        <Text x={10} y={ppo ? 324 : 214} color="#b5b9c6">
          there is no universal percentage saving.
        </Text>
      </Svg>
      <DataView file="metrics.json">
        {(data) => {
          const work = (key) => data.runs.reduce((sum, r) => sum + r.work[key], 0),
            warmUpdates = data.warm.reduce((sum, r) => sum + r.updates, 0),
            targets = data.warm.reduce((sum, r) => sum + r.response_target_count, 0);
          return (
            <>
              <p>Counted work, grouped by unit (each group has its own bar scale):</p>
              <LedgerBars
                groups={[
                  {
                    title: 'Optimizer updates',
                    rows: [
                      ['Custom warm-up', warmUpdates, M.roles.parameter],
                      ['Custom arms', work('optimizer_updates'), M.roles.parameter],
                      ['Native GPT-2 warm', 64, M.roles.frozen],
                      ['Native GRPO step', 1, M.roles.frozen],
                      ['±1 coefficient check', 0, M.roles.frozen],
                    ],
                  },
                  {
                    title: 'Responses',
                    rows: [
                      ['Training samples', work('training_responses'), palette[0]],
                      ['Held-out samples', work('evaluation_responses'), palette[0]],
                      ['Flan greedy', 12, M.roles.frozen],
                    ],
                  },
                  {
                    title: 'Token positions',
                    rows: [
                      ['Warm-up targets', targets, M.roles.score],
                      ['Generated in training', work('training_generated_tokens'), M.roles.score],
                    ],
                  },
                ]}
              />
              <RLVRTable
                headers={['Role', 'Count', 'How it is counted']}
                rows={[
                  ['Custom warm optimizer updates', warmUpdates, '3 seeds × 192'],
                  ['Warm drawn training rows', warmUpdates * 6, '6 draws per update; draws can repeat'],
                  ['Warm response targets', targets, 'Teacher-forced response positions'],
                  ['Training prompt groups', work('prompt_groups'), '9 arm runs × 48 × 2'],
                  ['Training generated responses', work('training_responses'), '4 responses per group'],
                  ['Training generated positions', work('training_generated_tokens'), 'Includes EOS; not prompt or padding'],
                  ['Training optimizer updates', work('optimizer_updates'), '576 GRPO + 94 verified SFT'],
                  ['Skipped SFT rollouts', work('skipped_rollouts'), 'No accepted target, no update'],
                  ['Held-out evaluation responses', work('evaluation_responses'), '9 × 4 × 12 × 8'],
                  ['Native warm / GRPO update', '64 / 1', 'The explicit twin step is comparison arithmetic'],
                  ['±1 coefficient check updates', 0, 'Loss and gradient comparison only'],
                  ['Flan greedy outputs', 12, 'Decoder start excluded from new tokens'],
                  ['Independent reasoning assessment', 'not measured', 'Numeric acceptance is not a reasoning label'],
                  ['Human usefulness', 'not measured', 'No human evaluation in this study'],
                ]}
              />
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D39 */
export function ControlledUseDecision() {
  const [example, setExample] = useState('numeric');
  const cases = {
    numeric: [6, 'Exact numeric goal with gold, support and an untouched evaluation'],
    style: [0, 'Subjective style: consider human or learned feedback'],
    missing: [1, 'Numeric task without gold: return unknown, not an automatic reward'],
    support: [2, 'Target never sampled: repair the representation or sampling'],
    contrast: [3, 'Every sampled reward identical: inspect sampling or a supervised warm start'],
    gap: [4, 'Finite y=0 tests accept x: strengthen the specification'],
  };
  const stop = cases[example][0],
    predicates = [
      'Intended property checkable?',
      'Valid gold or specification?',
      'Candidates in support?',
      'Groups show reward contrast?',
      'Specification gap checked?',
      'Untouched evaluation?',
    ],
    leaves = [
      'human or learned feedback',
      'unknown; get a specification',
      'repair support or sampling',
      'inspect sampling, warm start',
      'add the (2,3) counterexample',
      'qualify the generalization claim',
    ];
  const rowY = (i) => 26 + i * 76;
  return (
    <Figure id="D39" label="Decision tree: six questions, each with a no-branch action">
      <Svg height={rowY(6) + 30} label="Six stacked yes/no questions; each no leads to an action">
        {predicates.map((predicate, i) => {
          const y = rowY(i),
            reached = i <= stop,
            stopsHere = i === stop;
          const on = reached ? M.roles.parameter : M.roles.frozen;
          return (
            <g key={predicate}>
              <circle cx={18} cy={y - 5} r="6" fill={reached ? M.roles.parameter : 'none'} stroke={on} />
              <Text x={34} y={y} color={reached ? '#f0d39c' : '#b5b9c6'} weight={reached ? 600 : 400}>
                {predicate}
              </Text>
              <Text x={40} y={y + 27} color={stopsHere ? M.roles.score : '#8c91a0'}>
                no
              </Text>
              <Arrow x1={62} y1={y + 22} x2={90} y2={y + 22} color={stopsHere ? M.roles.score : M.roles.frozen} head={6} />
              <Text x={96} y={y + 27} color={stopsHere ? M.roles.score : '#b5b9c6'} weight={stopsHere ? 600 : 400}>
                {leaves[i]}
              </Text>
              <Arrow
                x1={18}
                y1={y + 2}
                x2={18}
                y2={rowY(i + 1) - 13}
                color={i < stop ? M.roles.parameter : M.roles.frozen}
                head={6}
              />
              <Text x={26} y={y + 52} color={i < stop ? M.roles.parameter : '#8c91a0'}>
                yes
              </Text>
            </g>
          );
        })}
        <Text x={34} y={rowY(6)} color={stop === 6 ? M.roles.score : '#b5b9c6'} weight={stop === 6 ? 600 : 400}>
          Compare the declared RLVR recipe
        </Text>
      </Svg>
      <Controls label="Task case">
        <Select
          label="Task case"
          value={example}
          onChange={setExample}
          options={[
            ['numeric', 'All conditions met'],
            ['style', 'Subjective style'],
            ['missing', 'No gold'],
            ['support', 'No support'],
            ['contrast', 'No contrast'],
            ['gap', 'Weak tests'],
          ]}
        />
      </Controls>
      <p>
        {cases[example][1]}. The amber route marks the questions answered yes; the violet branch is
        where this case stops.
      </p>
    </Figure>
  );
}
