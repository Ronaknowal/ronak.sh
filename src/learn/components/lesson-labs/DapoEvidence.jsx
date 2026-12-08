import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Local,
  Table,
  Identity,
  Bars,
  Canvas,
  Label,
  Pointer,
  Box,
  Hatch,
  boxSize,
  textWidth,
  niceTicks,
  colours,
  ink,
  fmt,
} from './DapoElements.jsx';
import { integerParser, parserFixtures } from '../../data/dapo-models.js';

const EvidenceContext = createContext(null);
export function DapoEvidenceProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    fetch('/learn-code/dapo/runtime-observations.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Evidence unavailable');
        return response.json();
      })
      .then((value) => {
        if (!value.runs || value.parity.length !== 8) throw new Error('Unexpected evidence');
        setData(value);
      })
      .catch((reason) => {
        if (reason.name !== 'AbortError') setError(true);
      });
    return () => controller.abort();
  }, [attempt]);
  return (
    <EvidenceContext.Provider value={{ data, error, retry: () => setAttempt(attempt + 1) }}>
      {children}
    </EvidenceContext.Provider>
  );
}
function Evidence({ children }) {
  const state = useContext(EvidenceContext);
  if (state.error)
    return (
      <p role="alert">
        The saved run results could not load.{' '}
        <button type="button" onClick={state.retry}>
          Try again
        </button>
      </p>
    );
  if (!state.data) return <p role="status">Loading the saved run results…</p>;
  return children(state.data);
}
const runName = (run) =>
  `${run.arm === 'response-baseline' ? 'Baseline' : 'Combined'} ${run.seed}${run.status === 'failed' ? ' (stopped)' : ''}`;
function RunSelector({ data, value, onChange }) {
  return (
    <Select
      label="Run (method and seed)"
      value={value}
      onChange={(v) => onChange(Number(v))}
      options={data.runs.map((run, i) => [i, runName(run)])}
    />
  );
}
/* One run's rollout slots: each candidate prompt group is a small block of four response bars
 * (blue = correct, grey = wrong); kept groups have a solid white frame, discarded groups are
 * hatched; each slot ends in its number of completed updates. */
function SlotTimeline({ run, slotIndex }) {
  const layout = (width, fs) => {
    const cellW = 2.4 * fs;
    const cellH = 2 * fs;
    const batchGap = 0.9 * fs;
    const slotH = 1.5 * fs + cellH + 1.2 * fs;
    return { cellW, cellH, batchGap, slotH, height: run.slots.length * slotH + 0.2 * fs };
  };
  return (
    <Canvas
      label={`${runName(run)}: rollout slots, candidate prompt groups by batch, kept and discarded groups, and completed updates`}
      layout={layout}
    >
      {({ cellW, cellH, batchGap, slotH, width, fs }) => (
        <g>
          <Hatch id="dapo-slot-hatch" />
          {run.slots.map((slot, s) => {
            const y = s * slotH;
            const stopped = run.status === 'failed' && slot.status === 'filled' && slot.updates.length === 0;
            const tail = stopped
              ? 'stopped, 0 updates'
              : `${slot.updates.length} update${slot.updates.length === 1 ? '' : 's'}`;
            let x = 0.6 * fs;
            const groups = [];
            slot.candidates.forEach((batch, b) => {
              for (let g = 0; g < batch.length / 4; g += 1) {
                const members = batch.slice(g * 4, g * 4 + 4);
                const uid = members[0].group_uid;
                const decision = slot.decisions.find((d) => d.group_uid === uid);
                groups.push({ x, members, kept: decision?.kept ?? false });
                x += cellW + 0.35 * fs;
              }
              x += batchGap - 0.35 * fs;
            });
            const on = s === Math.min(slotIndex, run.slots.length - 1);
            return (
              <g key={s}>
                {on && (
                  <rect x={1} y={y + 0.2 * fs} width={width - 2} height={slotH - 0.4 * fs} rx="4" fill="none" stroke="#fff" strokeWidth="1.5" />
                )}
                <Label x={0.6 * fs} y={y + 1.35 * fs} weight={on ? 700 : 400}>
                  Slot {slot.slot}: {slot.status} · {tail}
                </Label>
                {groups.map((group, g) => {
                  const gy = y + 1.8 * fs;
                  const bw = (cellW - 0.6 * fs) / 4;
                  return (
                    <g key={g}>
                      <rect
                        x={group.x}
                        y={gy}
                        width={cellW}
                        height={cellH}
                        rx="3"
                        fill={group.kept ? '#1c1b19' : 'url(#dapo-slot-hatch)'}
                        stroke={group.kept ? '#fff' : '#6a665e'}
                        strokeWidth={group.kept ? 2 : 1.2}
                        strokeDasharray={group.kept ? undefined : '4 3'}
                      />
                      {group.members.map((m, k) => (
                        <rect
                          key={k}
                          x={group.x + 0.3 * fs + k * bw + 1}
                          y={gy + 0.35 * fs}
                          width={bw - 2}
                          height={cellH - 0.7 * fs}
                          fill={m.correct ? colours[0] : '#6d6a64'}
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
  );
}
export function SavedRolloutLedger() {
  const [runIndex, setRunIndex] = useState(3);
  const [slotIndex, setSlotIndex] = useState(0);
  return (
    <Figure id="D24" label="Every saved run and rollout slot, including the stopped run and the exhausted slot">
      <Evidence>
        {(data) => {
          const run = data.runs[runIndex];
          const slot = run.slots[Math.min(slotIndex, run.slots.length - 1)];
          return (
            <>
              <p className="dapo-key">
                <span>Block: one candidate prompt group</span>
                <span style={{ color: colours[0] }}>Blue bar: correct response</span>
                <span>Grey bar: wrong</span>
                <span>White frame: kept; hatched: discarded</span>
              </p>
              <SlotTimeline run={run} slotIndex={slotIndex} />
              <Controls
                reset={() => {
                  setRunIndex(3);
                  setSlotIndex(0);
                }}
              >
                <RunSelector
                  data={data}
                  value={runIndex}
                  onChange={(v) => {
                    setRunIndex(v);
                    setSlotIndex(0);
                  }}
                />
                <Select
                  label="Rollout slot"
                  value={slotIndex}
                  onChange={(v) => setSlotIndex(Number(v))}
                  options={run.slots.map((row, i) => [i, `Slot ${row.slot}: ${row.status}`])}
                />
              </Controls>
              <p>
                Slot {slot.slot}: {slot.generated_tokens} generated, {slot.selected_tokens} selected.
              </p>
              <Table
                label={`Slot ${slot.slot}: every generated response`}
                headers={[
                  'Group / source ID',
                  'Response UID',
                  'Emitted text',
                  'Correct',
                  'Length / stop',
                  'Penalty / shaped reward',
                  'Selected (group decision)',
                ]}
                rows={slot.candidates
                  .flat()
                  .map((row) => [
                    `${row.group_uid} / ${row.id}`,
                    row.uid,
                    row.text ?? '[unmapped output IDs]',
                    String(row.correct),
                    `${row.completion_ids.length} / ${row.eos_stopped ? 'EOS' : 'cap'}`,
                    `${fmt(row.length_penalty)} / ${fmt(row.shaped_reward)}`,
                    `${slot.selected.includes(row.uid) ? 'yes' : 'no'} (${slot.decisions.find((d) => d.group_uid === row.group_uid)?.reason ?? '—'})`,
                  ])}
              />
              <p>
                Every planned slot stays visible, including exhausted slots. The
                score-consistency guard stopped combined seed 73 before its second slot’s updates,
                so that run has no terminal evaluation; a filled collector does not prove that its
                updates ran.
              </p>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}
/* The ordinary TRL route as one drawing: a prompt, four generated response strips, two reward
 * functions summed and group-normalized, signed clipping on the token ratios, and the
 * generation-batch denominator. The refill collector is drawn crossed out: TRL does not
 * provide it. */
export function NativeMechanism() {
  const [mask, setMask] = useState('no');
  const strips = [
    { id: 'A', n: 2, end: 'EOS' },
    { id: 'B', n: 3, end: 'EOS' },
    { id: 'C', n: 2, end: 'cap' },
    { id: 'D', n: 3, end: 'EOS' },
  ];
  const layout = (width, fs) => {
    const gapY = 2.2 * fs;
    const promptLines = ['One prompt', 'num_generations=4', 'T = 1, cap 8'];
    const prompt = boxSize(promptLines, fs);
    const refillLines = ['Refill collector', 'not provided'];
    const refillText = boxSize(refillLines, fs);
    const refill = { w: refillText.w + 1.6 * fs, h: refillText.h };
    const cell = Math.max(2 * fs, textWidth('EOS', fs) + 0.6 * fs);
    const stripH = 1.7 * fs;
    const rewardL = ['correctness', '+1 / −1'];
    const rewardR = ['soft length', 'cap 8, buffer 4'];
    const pairW = Math.max(boxSize(rewardL, fs).w, boxSize(rewardR, fs).w);
    const normLines = ['sum, then (R − mean)', '/ (sample SD + 10⁻⁴)', 'scale_rewards="group"'];
    const clipLines = ['ratio = exp(logp − old logp)', 'clip .8 to 1.28, signed', 'epsilon_high=.28, beta=0'];
    const lossLines = ['Σ selected terms', '/ generation-batch', 'token count', 'loss_type="dapo"'];
    const norm = boxSize(normLines, fs);
    const clip = boxSize(clipLines, fs);
    const loss = boxSize(lossLines, fs);
    const side = width >= prompt.w + 2 * refill.w + 3 * fs;
    const refillY = 0.2 * fs;
    const promptY = side ? refillY : refillY + refill.h + 0.8 * fs;
    let y = promptY + prompt.h + gapY;
    const stripsY = y;
    y += 4 * (stripH + 0.4 * fs) + gapY;
    const pairY = y;
    const pairH = boxSize(rewardL, fs).h;
    y += pairH + gapY;
    const normY = y;
    y += norm.h + gapY;
    const clipY = y;
    y += clip.h + gapY;
    const lossY = y;
    y += loss.h + gapY;
    const updatesY = y;
    const updates = boxSize(['two SGD updates'], fs);
    return {
      promptLines, prompt, refillLines, refill, side, cell, stripH, rewardL, rewardR, pairW, pairH,
      normLines, clipLines, lossLines, norm, clip, loss, updates, promptY, refillY, stripsY, pairY, normY, clipY, lossY, updatesY,
      height: updatesY + updates.h + 0.4 * fs,
    };
  };
  return (
    <Figure id="D25" label="Native trainer operations and the absent refill stage">
      <p className="dapo-key">
        <span>White outline: genuine EOS</span>
        <span>Hatched: C stopped at the cap (no EOS); with masking on, its whole row</span>
        <span style={{ color: ink.flat }}>Dashed box with ✕: the stage TRL does not provide</span>
      </p>
      <Canvas
        label={`TRL route: one prompt, four generated responses (C stopped at the cap), two reward functions summed and group-normalized, signed clipping on token ratios, then the generation-batch token denominator and two SGD updates. The refill collector is not provided. Truncation masking is ${mask === 'yes' ? 'on, so C has no loss tokens' : 'off'}.`}
        layout={layout}
      >
        {(g) => {
          const { fs, width } = g;
          const cx = (w) => Math.max(0, Math.min(width - w, (width - w) / 2));
          const px = cx(g.prompt.w);
          const rx = g.side ? width - g.refill.w - 2 : cx(g.refill.w);
          const ry = g.refillY;
          const stripW = 1.6 * fs + 4 * (g.cell + 3);
          const sx = cx(stripW);
          const centre = width / 2;
          const pairGap = 0.8 * fs;
          const lx = Math.max(0, centre - pairGap / 2 - g.pairW);
          const rx2 = Math.min(width - g.pairW, centre + pairGap / 2);
          const arrow = (y1, y2, x = centre) => <Pointer x1={x} y1={y1 + 2} x2={x} y2={y2 - 2} head={6} />;
          return (
            <g>
              <Hatch id="dapo-native-hatch" />
              <Box x={px} y={g.promptY} w={g.prompt.w} h={g.prompt.h} fs={fs} lines={g.promptLines} stroke={colours[0]} />
              <g>
                <rect x={rx} y={ry} width={g.refill.w} height={g.refill.h} rx="4" fill={ink.fill} stroke={ink.flat} strokeDasharray="6 4" strokeWidth="1.5" />
                <Label x={rx + 0.55 * fs} y={ry + g.refill.h / 2 - 0.3 * fs} fill={ink.muted}>
                  {g.refillLines[0]}
                </Label>
                <Label x={rx + 0.55 * fs} y={ry + g.refill.h / 2 + fs} fill={ink.muted}>
                  {g.refillLines[1]}
                </Label>
                <line x1={rx + g.refill.w - 1.3 * fs} y1={ry + g.refill.h / 2 - 0.45 * fs} x2={rx + g.refill.w - 0.4 * fs} y2={ry + g.refill.h / 2 + 0.45 * fs} stroke={ink.flat} strokeWidth="2.4" />
                <line x1={rx + g.refill.w - 1.3 * fs} y1={ry + g.refill.h / 2 + 0.45 * fs} x2={rx + g.refill.w - 0.4 * fs} y2={ry + g.refill.h / 2 - 0.45 * fs} stroke={ink.flat} strokeWidth="2.4" />
              </g>
              {arrow(g.promptY + g.prompt.h, g.stripsY)}
              {strips.map((strip, i) => {
                const y = g.stripsY + i * (g.stripH + 0.4 * fs);
                const removed = mask === 'yes' && strip.end === 'cap';
                return (
                  <g key={strip.id}>
                    <Label x={sx} y={y + g.stripH / 2 + 0.35 * fs} fill={colours[i]} weight={700}>
                      {strip.id}
                    </Label>
                    {Array.from({ length: 4 }, (_, j) => {
                      const x = sx + 1.6 * fs + j * (g.cell + 3);
                      const token = j < strip.n;
                      const endCell = j === strip.n;
                      if (!token && !endCell) return null;
                      const off = removed || (endCell && strip.end === 'cap');
                      return (
                        <g key={j}>
                          <rect
                            x={x}
                            y={y}
                            width={g.cell}
                            height={g.stripH}
                            rx="3"
                            fill={off ? 'url(#dapo-native-hatch)' : '#232220'}
                            stroke={endCell && strip.end === 'EOS' ? '#fff' : off ? '#6a665e' : colours[i]}
                            strokeWidth={endCell && strip.end === 'EOS' ? 2.4 : 1.4}
                            strokeDasharray={off ? '4 3' : undefined}
                          />
                          {endCell && (
                            <Label x={x + g.cell / 2} y={y + g.stripH / 2 + 0.35 * fs} anchor="middle" fill={strip.end === 'cap' ? ink.muted : ink.text}>
                              {strip.end}
                            </Label>
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
              {arrow(g.stripsY + 4 * (g.stripH + 0.4 * fs) - 0.4 * fs, g.pairY, lx + g.pairW / 2)}
              {arrow(g.stripsY + 4 * (g.stripH + 0.4 * fs) - 0.4 * fs, g.pairY, rx2 + g.pairW / 2)}
              <Box x={lx} y={g.pairY} w={g.pairW} h={g.pairH} fs={fs} lines={g.rewardL} stroke={colours[1]} />
              <Box x={rx2} y={g.pairY} w={g.pairW} h={g.pairH} fs={fs} lines={g.rewardR} stroke={colours[1]} />
              {arrow(g.pairY + g.pairH, g.normY, lx + g.pairW / 2)}
              {arrow(g.pairY + g.pairH, g.normY, rx2 + g.pairW / 2)}
              <Box x={cx(g.norm.w)} y={g.normY} w={g.norm.w} h={g.norm.h} fs={fs} lines={g.normLines} stroke={colours[2]} />
              {arrow(g.normY + g.norm.h, g.clipY)}
              <Box x={cx(g.clip.w)} y={g.clipY} w={g.clip.w} h={g.clip.h} fs={fs} lines={g.clipLines} stroke={colours[1]} />
              {arrow(g.clipY + g.clip.h, g.lossY)}
              <Box x={cx(g.loss.w)} y={g.lossY} w={g.loss.w} h={g.loss.h} fs={fs} lines={g.lossLines} stroke={colours[3]} />
              {arrow(g.lossY + g.loss.h, g.updatesY)}
              <Box x={cx(g.updates.w)} y={g.updatesY} w={g.updates.w} h={g.updates.h} fs={fs} lines={['two SGD updates']} stroke="#ddd" />
            </g>
          );
        }}
      </Canvas>
      <Controls reset={() => setMask('no')}>
        <Select
          label="Truncation masking"
          value={mask}
          onChange={setMask}
          options={[
            ['no', 'Off: keep C'],
            ['yes', 'On: drop C'],
          ]}
        />
      </Controls>
      <p>
        Selected-token mask: A 1, 1; B 1, 1, 1; C {mask === 'yes' ? '0, 0' : '1, 1'}; D 1, 1, 1. The
        toggle shows the resulting mask only; it does not rerun generation. The main native run
        keeps hard truncation masking off; the six preflight cases compare both mask states
        separately. A reward function cannot itself refill prompt groups.
      </p>
    </Figure>
  );
}
function parityLabel(r, i) {
  return r.kind === 'constructed'
    ? `${i + 1}: shift ${fmt(r.log_ratio_shift)}${r.mask_truncated ? ', mask' : ''}`
    : `Actual ${i - 5}`;
}
function ParityCase() {
  const [index, setIndex] = useState(0);
  return (
    <Figure id="D26" label="Saved native and mathematical losses and all-gradient checks">
      <Evidence>
        {(data) => {
          const row = data.parity[index];
          const inputs = row.inputs.inputs;
          const mask = inputs.completion_mask;
          return (
            <>
              <Local label="Selected response-address mask for this case">
                <div className="dapo-ragged">
                  {mask.map((values, i) => (
                    <div key={i}>
                      <Identity index={i}>response {i}</Identity>
                      {values.map((value, j) => (
                        <span
                          key={j}
                          className={value ? '' : 'dapo-masked'}
                          style={{ '--entity': colours[i % 4] }}
                        >
                          {value ? `t${j}` : 'excluded'}
                        </span>
                      ))}
                      <strong>A {fmt(inputs.advantages[i])}</strong>
                    </div>
                  ))}
                </div>
              </Local>
              <Controls reset={() => setIndex(0)}>
                <Select
                  label="Saved parity case (1–6 constructed)"
                  value={index}
                  onChange={(v) => setIndex(Number(v))}
                  options={data.parity.map((r, i) => [i, parityLabel(r, i)])}
                />
              </Controls>
              <p>
                <strong>
                  {row.kind === 'constructed' ? 'Constructed FP64 preflight' : 'Actual FP32 update'}
                </strong>
                {row.native_loss === 0 ? ': zero loss and gradient signal.' : ': nonzero objective.'}
              </p>
              <Table
                label="Saved parity values"
                headers={['Quantity', 'Value']}
                rows={[
                  ['Native loss', fmt(row.native_loss, 10)],
                  ['Mathematical loss', fmt(row.scratch_loss, 10)],
                  ['Denominator', fmt(row.inputs.normalizer)],
                  ['Gradient entries compared', row.gradient_elements.toLocaleString('en-US')],
                  ['Largest gradient difference', fmt(row.maximum_gradient_error, 12)],
                  [
                    'Shadow SGD comparison',
                    row.shadow_sgd_maximum_error === null
                      ? 'Not run for this case'
                      : fmt(row.shadow_sgd_maximum_error, 16),
                  ],
                  ['Loss tolerance (abs / rel)', row.kind === 'constructed' ? '1e−11 / 1e−10' : '3e−6 / 2e−5'],
                  ['Gradient tolerance (abs / rel)', row.kind === 'constructed' ? '1e−10 / 1e−9' : '2e−5 / 5e−4'],
                ]}
              />
              <p>
                Constructed and actual cases are separate kinds of evidence; no matched-sample
                comparison joins the native and scratch runs. An actual group with zero signal is
                legitimate; the nonzero constructed cases check the active branches. Only the first
                constructed case includes a shadow SGD step; the preflight then restores all FP32
                parameters exactly.
              </p>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}
function NativeOperands() {
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState(0);
  return (
    <Figure id="D26b" label="One saved response's emitted IDs and native objective operands">
      <Evidence>
        {(data) => {
          const row = data.parity[index];
          const inputs = row.inputs.inputs;
          const mask = inputs.completion_mask;
          return (
            <>
              <Controls
                label="Choose a saved case and response"
                reset={() => {
                  setIndex(0);
                  setResponse(0);
                }}
              >
                <Select
                  label="Saved parity case"
                  value={index}
                  onChange={(v) => setIndex(Number(v))}
                  options={data.parity.map((r, i) => [i, parityLabel(r, i)])}
                />
                <Select
                  label="Response"
                  value={response}
                  onChange={(value) => setResponse(Number(value))}
                  options={inputs.completion_ids.map((_, i) => [i, `${i}`])}
                />
              </Controls>
              <Table
                label={`Response ${response} (prompt IDs ${inputs.prompt_ids[response].join(', ')}; prompt mask ${inputs.prompt_mask[response].join(', ')}): emitted IDs and objective operands`}
                headers={['Position', 'Token ID', 'Selected', 'Old logp', 'Ratio', 'Masked loss term']}
                rows={inputs.completion_ids[response].map((token, position) => [
                  position,
                  token,
                  mask[response][position],
                  inputs.old_per_token_logps
                    ? fmt(inputs.old_per_token_logps[response][position], 8)
                    : 'not stored for an actual batch',
                  fmt(row.inputs.manual_details.ratio[response][position], 8),
                  fmt(row.inputs.manual_details.terms[response][position], 8),
                ])}
              />
              <p>
                Excluded addresses keep stored padding or placeholder scores. Those scores are not
                read as selected-action log probabilities; their masked loss terms are zero.
              </p>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}
export function NativeParity() {
  return (
    <>
      <ParityCase />
      <p>
        To read the individual operands behind a case, choose the case and one of its four
        responses:
      </p>
      <NativeOperands />
    </>
  );
}
function OutcomePlot({ rows, metric }) {
  const key = metric === 'nll' ? 'nll' : 'correct';
  const domain = metric === 'nll' ? [0.33, 0.36] : [0, 32];
  const ticks = metric === 'nll' ? [0.33, 0.34, 0.35, 0.36] : niceTicks(0, 32, 4);
  const name = (row) =>
    row.arm === 'native route' ? 'native' : row.arm === 'response-baseline' ? 'baseline' : 'combined';
  const layout = (width, fs) => {
    const labelW = textWidth('combined 101', fs) + 0.6 * fs;
    const left = labelW + 0.6 * fs;
    const right = width - Math.max(0.8 * fs, textWidth(fmt(domain[1], 3), fs) / 2 + 2);
    const x = (v) => left + ((v - domain[0]) / (domain[1] - domain[0])) * (right - left);
    const rowH = 2.9 * fs;
    const top = 0.6 * fs;
    return { x, left, right, rowH, top, height: top + rows.length * rowH + 2 * fs };
  };
  return (
    <Canvas
      label={
        metric === 'nll'
          ? 'Response NLL before (hollow) and after (filled) for every method and seed'
          : 'Strict free-label correct counts out of 32, before (hollow) and after (filled), for every method and seed'
      }
      layout={layout}
    >
      {({ x, left, right, rowH, top, fs }) => {
        const bottom = top + rows.length * rowH;
        return (
          <g>
            {ticks.map((v) => (
              <g key={v}>
                <path d={`M${x(v)} ${top}V${bottom}`} stroke="#34322e" />
                <path d={`M${x(v)} ${bottom}V${bottom + 6}`} stroke={ink.axis} />
                <Label x={x(v)} y={bottom + 1.4 * fs} anchor="middle">
                  {fmt(v, 3)}
                </Label>
              </g>
            ))}
            <path d={`M${left} ${top}V${bottom}H${right}`} stroke="#999" fill="none" />
            {rows.map((row, i) => {
              const colour = colours[row.arm === 'native route' ? 3 : row.arm === 'response-baseline' ? 0 : 1];
              const before = row.before[key];
              const after = row.after?.[key];
              const y = top + i * rowH + rowH / 2;
              const has = after !== undefined && after !== null;
              return (
                <g key={i}>
                  <Label x={0} y={y + (has ? 0.35 : -0.35) * fs} fill={colour}>
                    {name(row)} {row.seed}
                  </Label>
                  {!has && (
                    <Label x={0} y={y + 1.1 * fs} fill="#efb66b">
                      stopped
                    </Label>
                  )}
                  {has && <path d={`M${x(before)} ${y}H${x(after)}`} stroke={colour} strokeWidth="2.4" />}
                  {has && <circle cx={x(after)} cy={y} r="6.5" fill={colour} />}
                  <circle cx={x(before)} cy={y} r="7.5" fill="none" stroke="#eee" strokeWidth="2" />
                </g>
              );
            })}
          </g>
        );
      }}
    </Canvas>
  );
}
export function ObservedOutcomes() {
  const [metric, setMetric] = useState('nll');
  return (
    <Figure id="D27" label="Every planned before-and-after outcome without selecting a winner">
      <Evidence>
        {(data) => {
          const rows = [
            ...data.runs,
            {
              arm: 'native route',
              seed: 73,
              status: 'passed',
              before: data.native.before,
              after: data.native.after,
            },
          ];
          const key = metric === 'nll' ? 'nll' : 'correct';
          return (
            <>
              <p className="dapo-key">
                <span>○ hollow: shared initial checkpoint</span>
                <span>● filled: terminal result</span>
                <span style={{ color: colours[0] }}>baseline</span>
                <span style={{ color: colours[1] }}>combined</span>
                <span style={{ color: colours[3] }}>native route</span>
              </p>
              <OutcomePlot rows={rows} metric={metric} />
              <Controls reset={() => setMetric('nll')}>
                <Select
                  label="Outcome"
                  value={metric}
                  onChange={setMetric}
                  options={[
                    ['nll', 'Response NLL'],
                    ['accuracy', 'Correct of 32'],
                  ]}
                />
              </Controls>
              <p>
                Axis:{' '}
                {metric === 'nll' ? 'response NLL; lower is better' : 'correct of 32; higher is better'}.
              </p>
              <Table
                label="Exact measured values and update states"
                headers={['Method / seed', 'Before', 'After', 'Updates and slot states']}
                rows={rows.map((row) => [
                  `${row.arm} / ${row.seed}`,
                  fmt(row.before[key], 6),
                  row.after ? fmt(row.after[key], 6) : 'not observed',
                  row.arm === 'native route'
                    ? '2 updates, no refill'
                    : `${row.optimizer_updates} updates; ${row.slots.filter((s) => s.status === 'exhausted').length} exhausted slots; ${row.status}`,
                ])}
              />
              <p>
                Response NLL is drawn from .33 to .36 and the strict free-label correct count from 0
                to 32. Every run starts from the same checkpoint, so all hollow dots coincide. No
                terminal dot is drawn for combined seed 73, which stopped.
              </p>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}
export function WorkAccounting() {
  const [index, setIndex] = useState(5);
  return (
    <Figure id="D28" label="Generated, selected and optimizer-used token positions">
      <Evidence>
        {(data) => {
          const row = data.runs[index];
          return (
            <>
              <Bars
                label="Saved work counts; shared token-position axis"
                axisBelow
                maximum={Math.max(row.generated_tokens, row.optimizer_token_positions)}
                rows={[
                  { label: 'Generated response tokens', value: row.generated_tokens, colour: 0 },
                  {
                    label: 'Selected tokens, including a partial batch with no update',
                    value: row.selected_tokens,
                    colour: 1,
                  },
                  {
                    label: 'Token positions used by optimizer steps',
                    value: row.optimizer_token_positions,
                    colour: 2,
                  },
                ]}
              />
              <Controls reset={() => setIndex(5)}>
                <RunSelector data={data} value={index} onChange={setIndex} />
              </Controls>
              <p>
                <strong>{runName(row)}</strong>: {row.optimizer_updates} completed updates.
              </p>
              <Table
                label="Counts with their denominators and measurement boundaries"
                headers={['Quantity', 'Saved value']}
                rows={[
                  ['Generated prompt groups', row.generated_groups],
                  ['Completed optimizer updates', row.optimizer_updates],
                  [
                    'Optimizer positions per completed update',
                    row.optimizer_updates
                      ? fmt(row.optimizer_token_positions / row.optimizer_updates)
                      : 'no completed update',
                  ],
                  [
                    'Collection + training seconds',
                    row.timing ? fmt(row.timing.training_and_collection_seconds) : 'no complete-run timing',
                  ],
                  [
                    'Total seconds, including evaluation and start-up',
                    row.timing ? fmt(row.timing.total_seconds) : 'no complete-run timing',
                  ],
                ]}
              />
              <p>
                A stopped run keeps its generated work and its completed updates; no complete-run
                timing or terminal score is inferred. An exhausted partial slot can contribute
                selected tokens but zero optimizer positions. Reusing a filled slot for two updates counts its selected positions twice. Time on a
                shared machine is a local observation, not a paper-scale speed claim.
              </p>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}
export function IntegerParser() {
  const [index, setIndex] = useState(0);
  const text = parserFixtures[index][1];
  const result = integerParser(text);
  return (
    <Figure id="D29" label="The last literal boxed marker defines a narrow integer parser">
      <Local label="Exact characters and the parser's extraction boundary">
        <div className="dapo-character-strip">
          {[...text].map((character, i) => (
            <span
              key={i}
              className={
                i >= result.start && result.start >= 0 && (result.end < 0 || i <= result.end)
                  ? 'dapo-focus'
                  : ''
              }
            >
              <small>{i}</small>
              {character === ' ' ? '␠' : character}
            </span>
          ))}
        </div>
      </Local>
      <Controls reset={() => setIndex(0)}>
        <Select
          label="Parser input"
          value={index}
          onChange={(v) => setIndex(Number(v))}
          options={parserFixtures.map(([label], i) => [i, label])}
        />
      </Controls>
      <p>
        Last literal marker at {result.start} → next closing brace at {result.end} → strip the body.
        Graded body: <code>{result.body ?? 'none'}</code>. <strong>{result.reason}</strong>
        {result.value !== null ? `; integer ${result.value}` : ''}.
      </p>
      <p>
        This local parser scans the whole input and follows its last literal marker even when
        nested. It does not parse general LaTeX, evaluate expressions or validate the reasoning. The
        pinned official scorer’s trailing-window and balanced-brace rules are a separate contract.
      </p>
    </Figure>
  );
}
export function CircleCollision() {
  const [selected, setSelected] = useState('derived');
  const radius = Math.sqrt(72);
  const derived = 11 - radius;
  const printed = 11 - 2 * Math.sqrt(6);
  const layout = (width, fs) => {
    const left = textWidth('15', fs) + 0.8 * fs;
    const top = 3.8 * fs;
    const unit = Math.min((width - left - 0.6 * fs) / 21, 26);
    const x = (v) => left + v * unit;
    const y = (v) => top + (18 - v) * unit;
    return { x, y, unit, left, top, height: top + 19 * unit + 1.8 * fs };
  };
  return (
    <Figure id="D30" label="A source-local geometry error survives the integer mapping">
      <Canvas
        label="Circle with centre (11, 8) and radius square root of 72, drawn with equal x and y units; the derived leftmost x 2.5147 differs from the printed candidate 6.1010"
        layout={layout}
      >
        {({ x, y, unit, left, top, fs }) => (
          <g>
            <path d={`M${left} ${y(0)}H${x(21)} M${left} ${top}V${y(-1)}`} stroke="#888" fill="none" />
            {[0, 5, 10, 15, 20].map((v) => (
              <g key={`x${v}`}>
                <path d={`M${x(v)} ${y(-1)}V${y(-1) + 5}`} stroke="#888" />
                <Label x={x(v)} y={y(-1) + 1.3 * fs} anchor="middle">
                  {v}
                </Label>
              </g>
            ))}
            {[0, 5, 10, 15].map((v) => (
              <g key={`y${v}`}>
                <path d={`M${left - 5} ${y(v)}H${left}`} stroke="#888" />
                <Label x={left - 0.5 * fs} y={y(v) + 0.35 * fs} anchor="end">
                  {v}
                </Label>
              </g>
            ))}
            <circle cx={x(11)} cy={y(8)} r={radius * unit} fill="none" stroke="#aaa" strokeWidth="2" />
            <circle cx={x(11)} cy={y(8)} r="4" fill="#eee" />
            <Label x={x(11) + 0.5 * fs} y={y(8) - 0.6 * fs}>
              (11, 8)
            </Label>
            <path d={`M${x(derived)} ${y(8)}H${x(11)}`} stroke={colours[0]} strokeWidth="3" />
            {[
              ['derived', derived, 0, 1.1],
              ['printed', printed, 1, 2.6],
            ].map(([label, value, colour, row]) => (
              <g key={label}>
                <path
                  d={`M${x(value)} ${(row - 0.6) * fs}V${y(0)}`}
                  stroke={colours[colour]}
                  strokeWidth={selected === label ? 3.2 : 1.3}
                  strokeDasharray={label === 'printed' ? '6 4' : undefined}
                />
                <Label x={x(value) + 5} y={row * fs} fill={colours[colour]} weight={selected === label ? 700 : 400}>
                  {label}
                </Label>
              </g>
            ))}
          </g>
        )}
      </Canvas>
      <Controls reset={() => setSelected('derived')}>
        <Select
          label="Highlight"
          value={selected}
          onChange={setSelected}
          options={[
            ['derived', 'Derived x'],
            ['printed', 'Printed answer'],
          ]}
        />
      </Controls>
      <p>
        Thick line:{' '}
        <strong>
          {selected === 'derived' ? `derived leftmost x = ${fmt(derived)}` : `printed candidate ${fmt(printed)}, inside the circle`}
        </strong>
        .
      </p>
      <Table
        label="Two distinct answers collapse to the same transformed integer"
        headers={['Answer source', 'Coefficient triple', 'Sum']}
        rows={[
          [<Identity index={0}>Derived geometry</Identity>, '(11, 6, 2)', 19],
          [<Identity index={1}>Printed source candidate</Identity>, '(11, 2, 6)', 19],
        ]}
      />
      <p>
        Completing the square gives (x − 11)² + (y − 8)² = 72. Derived minimum x = 11 − 6√2 ={' '}
        {fmt(derived)}. The paper prints 11 − 2√6 = {fmt(printed)}, which lies inside the actual
        circle’s horizontal range. This is one verified source example, not an estimate of the dataset’s error rate.
      </p>
    </Figure>
  );
}
export function PaperProgression() {
  const [index, setIndex] = useState(5);
  const labels = [
    'naive GRPO',
    '+ overlong filtering',
    '+ Clip-Higher',
    '+ soft punishment',
    '+ token-level loss',
    '+ dynamic sampling',
  ];
  const scores = [30, 36, 38, 41, 42, 50];
  return (
    <Figure id="D31" label="The paper’s cumulative intervention sequence, not independent effects">
      <Bars
        label="AIME 2024 avg@32, percent; common 0–100 axis"
        maximum={100}
        rows={[
          ...scores.map((value, i) => ({
            label: `${i === index ? '→ ' : ''}${labels[i]}`,
            value,
            colour: i === index ? 1 : 0,
          })),
          { label: 'Separate comparison: R1-Zero-Qwen-32B', value: 47, colour: 2 },
        ]}
      />
      <Controls reset={() => setIndex(5)}>
        <Select
          label="Cumulative row"
          value={index}
          onChange={(v) => setIndex(Number(v))}
          options={labels.map((label, i) => [i, label])}
        />
      </Controls>
      <p>
        The selected row includes <strong>{labels.slice(0, index + 1).join(' → ')}</strong>.{' '}
        {index
          ? `Its conditional increment from the row before is ${scores[index] - scores[index - 1]} points.`
          : 'This is the starting baseline.'}{' '}
        It is not an isolated factorial effect. These are the camera-ready Table 1 values, not this
        lesson’s tiny-model results or a current leaderboard.
      </p>
    </Figure>
  );
}
export function RecipeComparison() {
  const [focus, setFocus] = useState('selection');
  const rows = [
    [
      'selection',
      'Group selection',
      'Mixed correctness refill',
      'Mixed correctness; up to 10 batches',
      'Mixed correctness; up to 10 batches',
      'No refill',
      'Mixed correctness; up to 3 batches',
    ],
    [
      'clip',
      'Clip / dual cap',
      '.2/.28; primary equation',
      '.2/.28; c = 10',
      '.2/.28; c = 10',
      '.2/.28; no dual',
      '.2/.28; no dual',
    ],
    ['length', 'Cap / buffer', '20,480 / 4,096', '20,480 / 4,096', '20,480 / 4,096', '8 / 4', '8 / 4'],
    [
      'mask',
      'Hard overlong handling',
      'Filtering appears in the cumulative table',
      'Best reproductions mostly omit it',
      'README: not implemented',
      'Off in the main run; on in one constructed case',
      'Off',
    ],
    [
      'reduction',
      'Normalization',
      'Pooled response tokens',
      'Token mean; actor batching caveat',
      'Configured token mean',
      'Generation-batch token denominator',
      'Global selected-token mean',
    ],
    ['group', 'Group / target prompts', '16 / 512', '16 / 512', '16 / 512', '4 / 1', '4 / 2'],
    [
      'optimizer',
      'Optimizer / warm-up',
      'AdamW 1e−6 / 20 rollout steps',
      'AdamW 1e−6 / script field 10',
      'AdamW 1e−6 / script field 10',
      'SGD 1e−4 / none',
      'SGD 1e−4 / none',
    ],
    ['reference', 'Reference KL', 'Removed', 'Off', 'Off', 'β = 0', 'β = 0'],
  ];
  const headings = [
    'Paper',
    'verl reproduction 4f80e465',
    'Later recipe 242c73fc',
    'TRL 1.14.2 local route',
    'Local scratch combined',
  ];
  const chosen = rows.find((row) => row[0] === focus);
  return (
    <Figure
      id="D32"
      label="Paper, two recipe snapshots and two local routes have distinct contracts"
    >
      <Table
        label="Source-bound mechanism comparison"
        headers={[
          'Mechanism',
          'Paper',
          'verl reproduction 4f80e465',
          'Later recipe 242c73fc',
          'TRL 1.14.2 local route',
          'Local scratch combined',
        ]}
        rows={rows.map(([key, ...cells]) =>
          cells.map((value, i) => (
            <span className={key === focus ? 'dapo-focus' : ''} key={i}>
              {value}
            </span>
          )),
        )}
      />
      <Controls reset={() => setFocus('selection')}>
        <Select
          label="Highlight mechanism"
          value={focus}
          onChange={setFocus}
          options={rows.map((row) => [row[0], row[1]])}
        />
      </Controls>
      <p className="dapo-readout" aria-live="polite">
        <strong>{chosen[1]}</strong> (outlined in the table above):{' '}
        {headings.map((heading, i) => (
          <React.Fragment key={heading}>
            {i ? ' · ' : ''}
            <em>{heading}</em>: {chosen[i + 2]}
          </React.Fragment>
        ))}
        .
      </p>
      <p>
        The selected mechanism is outlined in every implementation. The pinned reproduction’s
        actor weights microbatches by response count, which need not equal a global token mean.
        Similar configuration names do not establish identical batching, task, sampling or compute.
      </p>
    </Figure>
  );
}
