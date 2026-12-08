import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  NumberField,
  Local,
  Table,
  Identity,
  Strip,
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
  collectGroups,
  collectorPresets,
  identityRecords,
  mixedProbability,
  binaryPaths,
  acceptedPopulation,
  groupStatistics,
  clippedTerm,
  sum,
  budget,
} from '../../data/dapo-models.js';

function Decisions({ decisions, label }) {
  return (
    <Local label={label}>
      <div className="dapo-ragged">
        {decisions.map((row) => (
          <div key={row.id}>
            <strong>{row.id}</strong>
            {row.correct.map((r, i) => (
              <span
                key={i}
                className={row.keep ? '' : 'dapo-masked'}
                style={{ '--entity': colours[i] }}
              >
                {String.fromCharCode(65 + i)} {r ? '✓' : '×'}
              </span>
            ))}
            <span>{row.reason}</span>
          </div>
        ))}
      </div>
    </Local>
  );
}
export function WholeGroupCollector() {
  const [preset, setPreset] = useState('filled');
  const [step, setStep] = useState(1);
  const target = preset === 'overflow' ? 1 : 2;
  const result = collectGroups(preset, step, target);
  return (
    <Figure id="D13" label="A finite collector keeps complete mixed groups in arrival order">
      <Local label="Accepted prompt-group slots stay whole">
        <div className="dapo-slots">
          {Array.from({ length: target }, (_, i) => (
            <div key={i} className={result.selected[i] ? 'dapo-filled' : ''}>
              <strong>
                target slot {i + 1}: {result.selected[i] ?? 'unfilled'}
              </strong>
              <Strip
                label="Four responses kept together"
                values={['A', 'B', 'C', 'D'].map((id) => (result.selected[i] ? id : '—'))}
              />
            </div>
          ))}
        </div>
      </Local>
      <Controls
        reset={() => {
          setPreset('filled');
          setStep(1);
        }}
      >
        <Select
          label="Candidate sequence"
          value={preset}
          onChange={(v) => {
            setPreset(v);
            setStep(1);
          }}
          options={[
            ['filled', 'Fills'],
            ['exhausted', 'Runs out'],
            ['overflow', 'Over quota'],
          ]}
        />
        <button
          type="button"
          disabled={step >= collectorPresets[preset].length || result.status === 'filled'}
          onClick={() => setStep(step + 1)}
        >
          Next candidate batch
        </button>
      </Controls>
      <p>
        Budget {collectorPresets[preset].length} batches, {target} {target === 1 ? 'slot' : 'slots'};{' '}
        mixed groups available:{' '}
        {collectorPresets[preset].flat().filter(([, c]) => c.some(Boolean) && !c.every(Boolean)).length}
        . <strong>{result.status}</strong>: {result.generated} candidate prompt groups generated;{' '}
        {result.selected.length} accepted of {target}.{' '}
        {result.status === 'exhausted'
          ? 'The partial batch stays visible for inspection and gives zero optimizer updates.'
          : result.status === 'filled'
            ? 'The quota is filled; no later candidate batch is generated.'
            : 'A further candidate batch is allowed within the fixed budget.'}
      </p>
      <Decisions
        decisions={result.decisions}
        label="Generated prompt groups, their four checks and whole-group decisions"
      />
    </Figure>
  );
}
export function IdentityJoin() {
  const [reversed, setReversed] = useState('no');
  const [broken, setBroken] = useState('no');
  const source = reversed === 'yes' ? [...identityRecords].reverse() : identityRecords;
  const selected = ['C', 'A'].map((id) => source.find((row) => row.id === id));
  return (
    <Figure id="D14" label="Persistent UIDs join every field despite storage reordering">
      <Table
        label="Current storage order"
        headers={['Address', 'UID', 'Prompt IDs', 'Completion IDs', 'Old logps', 'Mask', 'Reward']}
        rows={source.map((row, i) => [
          i,
          row.uid,
          vector(row.prompt),
          vector(row.completion),
          vector(row.old),
          vector(row.mask),
          fmt(row.reward),
        ])}
      />
      <Controls
        reset={() => {
          setReversed('no');
          setBroken('no');
        }}
      >
        <Select
          label="Storage order"
          value={reversed}
          onChange={setReversed}
          options={[
            ['no', 'A B C D'],
            ['yes', 'D C B A'],
          ]}
        />
        <Select
          label="Prompt join"
          value={broken}
          onChange={setBroken}
          options={[
            ['no', 'Whole records'],
            ['yes', 'Broken join'],
          ]}
        />
      </Controls>
      <p>
        Select UIDs C:0 and A:0.{' '}
        <strong>{broken === 'yes' ? 'Broken join: wrong scoring context.' : 'Whole records: fields stay together.'}</strong>
      </p>
      <Table
        label="Selected records and the prompts used to score them"
        headers={['Response UID', 'Stored prompt', 'Scoring prompt', 'Agreement']}
        rows={selected.map((row, i) => [
          <Identity index={identityRecords.findIndex((r) => r.id === row.id)}>{row.uid}</Identity>,
          row.id,
          broken === 'yes' ? source[i].id : row.id,
          broken === 'yes' && source[i].id !== row.id ? 'MISMATCH' : 'same record',
        ])}
      />
      <p>
        Selecting completions but slicing the first prompt rows can pass shape checks while scoring
        the wrong context; gathering whole records keeps prompt, emitted tokens, old scores, masks
        and reward together. Storage reordering is distinct from changing which eligible group
        arrives first at a quota.
      </p>
    </Figure>
  );
}
export function MixedGroupCost() {
  const [p, setP] = useState(0.5);
  const [group, setGroup] = useState(2);
  const probability = mixedProbability(p, group);
  const paths = binaryPaths(p, group);
  return (
    <Figure id="D15" label="Mixed-group probability and finite path mass">
      <Curves
        label="Correctness probability p → mixed-group probability a(p)"
        domain={[0, 1]}
        marker={p}
        yDomain={[0, 1]}
        yTicks={[0, 0.5, 1]}
        series={[2, 4, 8].map((g) => ({
          name: `G = ${g}`,
          points: curvePoints(0, 1, (x) => mixedProbability(x, g)),
        }))}
      />
      <Controls
        reset={() => {
          setP(0.5);
          setGroup(2);
        }}
      >
        <NumberField
          label="Correctness probability p"
          value={p}
          onChange={setP}
          min={0}
          max={1}
          step={0.05}
        />
        <Select
          label="Path tree for"
          value={group}
          onChange={(v) => setGroup(Number(v))}
          options={[
            [2, 'G = 2'],
            [3, 'G = 3'],
          ]}
        />
      </Controls>
      <p>
        G = {group}: acceptance a = <strong>{fmt(probability)}</strong>; expected candidates for 3
        accepted groups: <strong>{probability > 0 ? fmt(3 / probability) : 'no finite expectation'}</strong>.
      </p>
      <Local label="Independent pass/fail paths end in homogeneous or mixed groups">
        <div className="dapo-paths">
          <strong>root mass 1</strong>
          {paths.map((row, i) => (
            <div key={i} style={{ borderColor: row.mixed ? colours[0] : '#777' }}>
              <span>
                {row.bits.map((b, j) => (
                  <React.Fragment key={j}>
                    {j ? ' → ' : ''}
                    <strong>{b ? 'pass' : 'fail'}</strong>
                  </React.Fragment>
                ))}
              </span>
              <span>
                mass {fmt(row.probability)} · {row.mixed ? 'mixed' : 'homogeneous'}
              </span>
            </div>
          ))}
        </div>
      </Local>
      <p>
        Every path is possible in the binary space; a zero-probability path contributes zero.
        Independence and the same p for every response are assumptions.
      </p>
    </Figure>
  );
}
export function AcceptedMixture() {
  const [easy, setEasy] = useState(1);
  const [middle, setMiddle] = useState(0.5);
  const [weight, setWeight] = useState(0.5);
  const result = acceptedPopulation([weight, 1 - weight], [easy, middle], 2);
  const collector = collectGroups('filled', 3, 2);
  return (
    <Figure id="D16" label="Acceptance reweights prompt populations and consumes rejected work">
      <Bars
        label="Candidate prompt mass"
        maximum={1}
        rows={[
          { label: 'Type A', value: weight, colour: 0 },
          { label: 'Type B', value: 1 - weight, colour: 1 },
        ]}
      />
      {result.accepted ? (
        <Bars
          label="Accepted prompt mass after renormalizing"
          maximum={1}
          rows={result.accepted.map((value, i) => ({
            label: `Type ${i === 0 ? 'A' : 'B'}`,
            value,
            colour: i,
          }))}
        />
      ) : (
        <p>
          <strong>No accepted population: both weighted acceptance masses are zero.</strong>
        </p>
      )}
      <Controls
        reset={() => {
          setEasy(1);
          setMiddle(0.5);
          setWeight(0.5);
        }}
      >
        <NumberField
          label="Type A correctness p"
          value={easy}
          onChange={setEasy}
          min={0}
          max={1}
          step={0.1}
        />
        <NumberField
          label="Type B correctness p"
          value={middle}
          onChange={setMiddle}
          min={0}
          max={1}
          step={0.1}
        />
        <NumberField
          label="Candidate mass of A"
          value={weight}
          onChange={setWeight}
          min={0}
          max={1}
          step={0.1}
        />
      </Controls>
      <p>
        Acceptance: type A <strong>{fmt(mixedProbability(easy, 2))}</strong>, type B{' '}
        <strong>{fmt(mixedProbability(middle, 2))}</strong>.
      </p>
      <Table
        label="Multiply candidate mass by mixed-group acceptance"
        headers={['Type', 'Candidate mass', 'Acceptance a(p), G = 2', 'Accepted mass before renormalizing']}
        rows={[
          [<Identity index={0}>A</Identity>, fmt(weight), fmt(mixedProbability(easy, 2)), fmt(result.masses[0])],
          [<Identity index={1}>B</Identity>, fmt(1 - weight), fmt(mixedProbability(middle, 2)), fmt(result.masses[1])],
        ]}
      />
      <p>
        With two responses per prompt, a type is accepted only when its p lies strictly between 0
        and 1: at p = 0 or p = 1 its groups are always homogeneous. The work count is separate from
        the population model. The fixed collector from section 7 generated{' '}
        {collector.generated * 4} responses and kept {collector.selected.length * 4}; response
        lengths are not drawn as equal token costs. The population model does not predict observed
        throughput.
      </p>
      <Decisions
        decisions={collector.decisions}
        label="Fixed collector work: each small cell is one generated response; hatched cells were discarded"
      />
    </Figure>
  );
}
export function RecordMemory() {
  const [chosen, setChosen] = useState('C');
  const record = identityRecords.find((row) => row.id === chosen);
  return (
    <Figure id="D21" label="One immutable response record gathers all its variable-length fields">
      <Local label="UID-addressed records, one card per response">
        <div className="dapo-memory">
          {identityRecords.map((row, i) => (
            <div
              key={row.id}
              className={row.id === chosen ? 'dapo-selected' : ''}
              style={{ '--entity': colours[i] }}
            >
              <strong>UID {row.uid}</strong>
              <span>group {row.id}</span>
              <span>prompt {vector(row.prompt)}</span>
              <span>completion {vector(row.completion)}</span>
              <span>old {vector(row.old)}</span>
              <span>mask {vector(row.mask)}</span>
              <span>reward {fmt(row.reward)}</span>
            </div>
          ))}
        </div>
      </Local>
      <Controls reset={() => setChosen('C')}>
        <Select
          label="Gather record"
          value={chosen}
          onChange={setChosen}
          options={identityRecords.map((row) => [row.id, row.uid])}
        />
      </Controls>
      <p>
        Gather UID {record.uid}: one whole record, not separately sliced arrays. Scoring prefix{' '}
        {vector(record.prompt)} stays attached to completion {vector(record.completion)}. The
        shared token ID 0 is a genuine emitted EOS at its valid position.
      </p>
    </Figure>
  );
}
export function FiniteBatchDebugger() {
  const [stage, setStage] = useState('loss');
  const [last, setLast] = useState(1);
  const rewards = [-1, -1, 1, last];
  const stats = groupStatistics(rewards);
  const lengths = [2, 3, 1, 3];
  const count = sum(lengths);
  const old = [[-1, -0.2], [-0.8, -0.6, -0.2], [-0.4], [-0.5, -0.7, -0.4]];
  const ratios = [[1.1, 0.9], [1.05, 1.4, 1], [0.7], [1, 1.2, 1.3]];
  const terms = ratios.map((row, i) => row.map((r) => clippedTerm(r, stats.advantages[i])));
  const total = sum(terms.flat().map((t) => t.loss));
  const rows = old.map((row, i) => ({
    id: String.fromCharCode(65 + i),
    colour: i,
    adv: fmt(stats.advantages[i], 3),
    cells: [0, 1, 2].map((j) => {
      if (j >= lengths[i]) return { text: 'PAD', kind: 'pad' };
      const t = terms[i][j];
      const text =
        stage === 'mask'
          ? '1'
          : stage === 'ratio'
            ? fmt(ratios[i][j], 3)
            : fmt(t.loss, 3);
      return {
        text,
        kind: 'token',
        flat: stage === 'loss' && stats.advantages[i] !== 0 && t.derivative === 0,
      };
    }),
  }));
  return (
    <Figure id="D22" label="One finite batch keeps tensor addresses through every operation">
      <p className="dapo-key">
        <span>Hatched: PAD, not selected</span>
        <span style={{ color: ink.flat }}>Dashed red: flat clipping branch</span>
      </p>
      <TensorUpdate
        label={`Four responses by up to three positions; cells show the ${stage === 'mask' ? 'selected mask' : stage === 'ratio' ? 'current-to-old ratio' : 'signed token loss'}; each advantage is broadcast along its row; ${count} selected cells are summed and divided by ${count}`}
        rows={rows}
        sumLabel={`Σ / ${count}`}
      />
      <Controls
        reset={() => {
          setStage('loss');
          setLast(1);
        }}
      >
        <Select
          label="Cells show"
          value={stage}
          onChange={setStage}
          options={[
            ['mask', 'Mask'],
            ['ratio', 'Ratio'],
            ['loss', 'Token loss'],
          ]}
        />
        <Select
          label="D reward"
          value={last}
          onChange={(v) => setLast(Number(v))}
          options={[
            [1, '+1'],
            [-1, '−1'],
          ]}
        />
      </Controls>
      <p>
        Fixed dimensions: 4 responses × up to 3 response targets; {count} selected addresses. Sum of
        token losses {fmt(total)} / {count} → <strong>{fmt(total / count)}</strong>.
      </p>
      <Table
        label="The complete trace behind the drawing"
        headers={['Response', 'old logp', 'current logp', 'R → A', 'token loss']}
        rows={old.map((row, i) => [
          <Identity index={i}>{String.fromCharCode(65 + i)}</Identity>,
          vector(row, 3),
          vector(
            row.map((v, j) => v + Math.log(ratios[i][j])),
            3,
          ),
          `${fmt(rewards[i])} → ${fmt(stats.advantages[i], 3)}`,
          vector(
            terms[i].map((t) => t.loss),
            3,
          ),
        ])}
      />
    </Figure>
  );
}
export function FailureTrace() {
  const [mode, setMode] = useState('homogeneous');
  const rewards = mode === 'homogeneous' ? [1, 1, 1, 1] : [-1, -1, 1, 1];
  const stats = groupStatistics(rewards);
  const selected = mode === 'masked' ? 0 : 8;
  return (
    <Figure
      id="D33"
      label="Failure diagnosis follows response, mask, coefficient and update boundaries"
    >
      <Local label="Selected tensor: two response tokens per group member">
        <div className="dapo-ragged">
          {rewards.map((_, i) => (
            <div key={i}>
              <Identity index={i}>
                {String.fromCharCode(65 + i)}: R {fmt(rewards[i])}
              </Identity>
              {[0, 1].map((j) => (
                <span
                  key={j}
                  className={selected ? '' : 'dapo-masked'}
                  style={{ '--entity': colours[i] }}
                >
                  {selected ? 'selected' : 'excluded'}
                </span>
              ))}
              <span>A = {fmt(stats.advantages[i])}</span>
            </div>
          ))}
        </div>
      </Local>
      <Controls reset={() => setMode('homogeneous')}>
        <Select
          label="Diagnosis"
          value={mode}
          onChange={setMode}
          options={[
            ['homogeneous', 'Equal rewards'],
            ['masked', 'All masked'],
            ['stale', 'Old-score gap'],
          ]}
        />
      </Controls>
      <p>
        <strong>
          {mode === 'stale'
            ? 'sampled old −.60 ≠ rescored old −.55 → guard stops before the update'
            : mode === 'masked'
              ? 'count 0 → reject the empty denominator'
              : 'zero coefficient vector → zero reward gradient → no policy movement at β = 0'}
        </strong>
      </p>
      <p>
        {mode === 'homogeneous'
          ? 'A valid all-correct group with no relative signal; this is not itself a numerical failure.'
          : mode === 'masked'
            ? 'All selected terms were removed. Do not report this as a successful zero-loss observation.'
            : 'The scores refer to a mismatched snapshot, context or numerical computation. Keep the operands before diagnosing; do not silently redefine old scores or widen the tolerance.'}
      </p>
    </Figure>
  );
}
export function MetricDenominators() {
  const [metric, setMetric] = useState('clip');
  const [mask, setMask] = useState('all');
  const correctness = [1, 1, 0, 0];
  const ratios = [
    [1.4, 1],
    [1, 0.9],
    [0.7, 1.1],
    [1.3, 1],
  ];
  const advantages = [1, 1, -1, -1];
  const cells = ratios.flatMap((row, i) =>
    row.map((r, j) => ({
      r,
      i,
      j,
      selected: mask === 'all' || j === 0,
      clipped: (advantages[i] > 0 && r > 1.28) || (advantages[i] < 0 && r < 0.8),
    })),
  );
  const selected = cells.filter((c) => c.selected);
  const clipped = selected.filter((c) => c.clipped).length;
  return (
    <Figure id="D34" label="A metric highlights the actual objects in its denominator">
      <Local label="Response-group and selected-token denominator map">
        <div className="dapo-ragged">
          {ratios.map((row, i) => (
            <div key={i}>
              <Identity index={i}>
                R{i}: {correctness[i] ? '✓' : '×'}
              </Identity>
              {row.map((r, j) => {
                const cell = cells.find((c) => c.i === i && c.j === j);
                return (
                  <span
                    key={j}
                    className={
                      !cell.selected
                        ? 'dapo-masked'
                        : metric === 'clip' && cell.clipped
                          ? 'dapo-focus'
                          : ''
                    }
                    style={{ '--entity': colours[i] }}
                  >
                    r {fmt(r)}
                    {cell.clipped ? ' clipped' : ''}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </Local>
      <Controls
        reset={() => {
          setMetric('clip');
          setMask('all');
        }}
      >
        <Select
          label="Metric"
          value={metric}
          onChange={setMetric}
          options={[
            ['correctness', 'Correctness'],
            ['acceptance', 'Acceptance'],
            ['clip', 'Clip fraction'],
            ['work', 'Tokens/update'],
          ]}
        />
        <Select
          label="Selected positions"
          value={mask}
          onChange={setMask}
          options={[
            ['all', 'Both tokens'],
            ['first', 'First token only'],
          ]}
        />
      </Controls>
      <p>
        <strong>
          {metric === 'correctness'
            ? 'Correct responses / sampled responses = 2 / 4 = .5'
            : metric === 'acceptance'
              ? 'Mixed groups / generated groups = 1 / 1 = 1'
              : metric === 'clip'
                ? `Active clipped selected tokens / selected tokens = ${clipped} / ${selected.length} = ${fmt(clipped / selected.length)}`
                : `Selected token positions / optimizer update = ${selected.length} / 1 = ${selected.length}`}
        </strong>
      </p>
      <p>
        Changing the token mask changes selected-token metrics. It does not rewrite terminal
        correctness or the identity of the one generated group.
      </p>
    </Figure>
  );
}
export function ComputeBudget() {
  const [target, setTarget] = useState(2);
  const [candidates, setCandidates] = useState(2);
  const [batches, setBatches] = useState(3);
  const [group, setGroup] = useState(4);
  const [cap, setCap] = useState(8);
  const result = budget(target, candidates, batches, group, cap);
  const layout = (width, fs) => {
    const rowLabel = textWidth('B4', fs) + 0.6 * fs;
    const colW = (width - rowLabel) / candidates;
    const barH = Math.max(3, Math.min(0.5 * fs, 9));
    const cellH = group * (barH + 3) + 1.2 * fs;
    const top = 1.6 * fs;
    return { rowLabel, colW, barH, cellH, top, height: top + batches * (cellH + 0.5 * fs) + 0.2 * fs };
  };
  return (
    <Figure id="D36" label="A generation budget is an upper bound, not a success forecast">
      <p className="dapo-key">
        <span>Rows B: candidate batches</span>
        <span>Columns Q: prompts per batch</span>
        <span>Each bar: one response, its length the new-token cap (full width = 32 tokens)</span>
      </p>
      <Canvas
        label={`Budget plane: ${batches} candidate batches by ${candidates} prompts; each prompt has ${group} responses of at most ${cap} new tokens`}
        layout={layout}
      >
        {({ rowLabel, colW, barH, cellH, top, fs }) => (
          <g>
            {Array.from({ length: candidates }, (_, c) => (
              <Label key={c} x={rowLabel + (c + 0.5) * colW} y={1.1 * fs} anchor="middle" fill={ink.muted}>
                Q{c + 1}
              </Label>
            ))}
            {Array.from({ length: batches }, (_, b) => {
              const y = top + b * (cellH + 0.5 * fs);
              return (
                <g key={b}>
                  <Label x={0} y={y + cellH / 2 + 0.35 * fs} fill={ink.muted}>
                    B{b + 1}
                  </Label>
                  {Array.from({ length: candidates }, (_, c) => {
                    const x = rowLabel + c * colW + 3;
                    const w = colW - 6;
                    return (
                      <g key={c}>
                        <rect x={x} y={y} width={w} height={cellH} rx="3" fill="#1c1b19" stroke="#55514a" />
                        {Array.from({ length: group }, (_, g) => (
                          <rect
                            key={g}
                            x={x + 0.4 * fs}
                            y={y + 0.6 * fs + g * (barH + 3)}
                            width={((w - 0.8 * fs) * cap) / 32}
                            height={barH}
                            fill={colours[g % 4]}
                          />
                        ))}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        )}
      </Canvas>
      <Controls
        reset={() => {
          setTarget(2);
          setCandidates(2);
          setBatches(3);
          setGroup(4);
          setCap(8);
        }}
      >
        <NumberField label="Target groups" value={target} onChange={setTarget} min={1} max={10} step={1} />
        <NumberField
          label="Prompts per batch"
          value={candidates}
          onChange={setCandidates}
          min={1}
          max={4}
          step={1}
        />
        <NumberField label="Maximum batches" value={batches} onChange={setBatches} min={1} max={4} step={1} />
        <NumberField label="Responses per prompt" value={group} onChange={setGroup} min={2} max={8} step={1} />
        <NumberField label="New-token cap" value={cap} onChange={setCap} min={1} max={32} step={1} />
      </Controls>
      <p>
        {batches} × {candidates} × {group} × {cap} = <strong>{result.bound} tokens</strong> at most.{' '}
        {result.possible ? 'Target fits the budget.' : 'Target cannot be filled.'} Needs ≥{' '}
        {result.minimumResponses} kept responses.
      </p>
      <p>
        The bound multiplies batches, prompts per batch, responses per prompt and the new-token cap.
        A budget that can contain the target may still fail to fill it when groups are homogeneous;
        a target above the number of candidate groups is impossible. EOS can reduce work; refill
        stops when filled. No accuracy or expected-work prediction follows from this rectangle.
      </p>
    </Figure>
  );
}
