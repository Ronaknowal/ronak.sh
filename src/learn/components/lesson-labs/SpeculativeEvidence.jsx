import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Readout,
  Table,
  Drawing,
  Wire,
  Box,
  T,
  Code,
  Evidence,
  targetColour,
  draftColour,
  tokenColours,
  fmt,
} from './SpeculativeElements.jsx';

const argmax = (row) => row.indexOf(Math.max(...row));
/** Plain text with line-break opportunities after underscores. */
const breakable = (text) =>
  String(text)
    .split(/(?<=_)/)
    .map((part, i) => (
      <React.Fragment key={i}>
        {i > 0 && <wbr />}
        {part}
      </React.Fragment>
    ));

function LogitComparison({ record }) {
  const points = [...record.actual, ...record.reference],
    low = Math.min(...points),
    high = Math.max(...points),
    scale = 170 / (high - low || 1);
  const y = (v) => 220 - (v - low) * scale,
    x = (i) => 62 + i * 17;
  return (
    <Drawing
      height={292}
      label="Actual cache and independent full-prefix next-token logits on the same axes"
    >
      <T x={4} y={16}>
        FP64 next-token logits for 17 IDs
      </T>
      <T x={4} y={34} fill={targetColour}>
        ○ cache
      </T>
      <T x={70} y={34} fill={draftColour}>
        × full-prefix reference
      </T>
      <path d="M52 44V220H352" fill="none" stroke="#aaa" />
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line x1="46" y1={220 - 170 * t} x2="52" y2={220 - 170 * t} stroke="#aaa" />
          <T x={44} y={225 - 170 * t} anchor="end">
            {fmt(low + (high - low) * t, 2)}
          </T>
        </g>
      ))}
      {record.actual.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="5" fill="none" stroke={targetColour} strokeWidth="2" />
          <path
            d={`M${x(i) - 4} ${y(record.reference[i]) - 4}l8 8m0 -8l-8 8`}
            stroke={draftColour}
            strokeWidth="1.8"
          />
          {i % 2 === 0 && (
            <T x={x(i)} y={242} anchor="middle">
              {i}
            </T>
          )}
        </g>
      ))}
      <T x={200} y={268} anchor="middle">
        vocabulary ID (even IDs labelled)
      </T>
    </Drawing>
  );
}
function CachePane({ data }) {
  const [route, setRoute] = useState('3:true'),
    [comparison, setComparison] = useState('44');
  const [k, poison] = route.split(':'),
    result = data.stages.cache.greedy.find(
      (r) => r.lookahead === Number(k) && String(r.poison) === poison,
    ).result;
  const record = data.journal_evidence.cache[Number(comparison)],
    error = Math.max(...record.actual.map((x, i) => Math.abs(x - record.reference[i])));
  return (
    <>
      <LogitComparison record={record} />
      <Controls
        reset={() => {
          setRoute('3:true');
          setComparison('44');
        }}
      >
        <Select
          label="Score comparison"
          value={comparison}
          onChange={setComparison}
          options={[
            ['0', 'Next score, step 18'],
            ['44', 'Rollback, 0 kept'],
            ['45', 'Rollback, 2 kept'],
          ]}
        />
        <Select
          label="Greedy cache route"
          value={route}
          onChange={setRoute}
          options={data.stages.cache.greedy.map((r) => [
            `${r.lookahead}:${r.poison}`,
            `K ${r.lookahead}, ${r.poison ? 'poisoned' : 'clean'}`,
          ])}
        />
      </Controls>
      <Readout>
        Comparison event {record.event_index}; prefix IDs [{record.prefix.join(', ')}]. Maximum
        error {fmt(error)}; argmax equal:{' '}
        {String(argmax(record.actual) === argmax(record.reference))}.
      </Readout>
      <Table
        headers={[
          'Selected greedy route',
          'Returned IDs',
          'Final cache lengths',
          'Stop',
          'Capacity refusal atomic',
        ]}
        rows={[
          [
            `K ${k}, unused storage ${poison === 'true' ? 'poisoned' : 'clean'}`,
            result.ids.join(', '),
            result.cache_lengths.join(', '),
            result.stop,
            String(data.stages.cache.capacity_atomic),
          ],
        ]}
      />
      <Table
        caption
        label="Exact saved score operands"
        headers={['ID', 'Cache logit', 'Full reference', 'Absolute difference']}
        rows={record.actual.map((v, i) => [
          i,
          v.toPrecision(17),
          record.reference[i].toPrecision(17),
          fmt(Math.abs(v - record.reference[i])),
        ])}
      />
      <p className="speculative-note">
        Tolerances are 10⁻¹² absolute and relative. A tiny nonzero difference is not bitwise
        equality.
      </p>
    </>
  );
}
export function CacheParity() {
  return (
    <Figure id="D18" label="Saved cache parity on the actual decoder">
      <Evidence>{(data) => <CachePane data={data} />}</Evidence>
    </Figure>
  );
}

function NativePane({ data }) {
  const [setting, setSetting] = useState('none'),
    [round, setRound] = useState('0'),
    [condition, setCondition] = useState('supported');
  const native = data.stages.native,
    dynamic = setting === 'dynamic';
  const failedRound = native.failed_greedy_events.find(
    (r) => r.event === 'native-round-update',
  )?.round;
  const row = native.rows[0],
    rounds = dynamic ? [failedRound] : row.work.rounds,
    index = Math.min(Number(round), rounds.length - 1),
    current = rounds[index];
  const error = native.failed_greedy.failure.trim().split('\n').at(-1);
  const supported = condition === 'supported';
  return (
    <>
      <Drawing
        height={276}
        label="Actual native generate call and candidate-to-verification-to-crop data path"
      >
        <Box
          x={10}
          y={8}
          w={165}
          h={46}
          size={14}
          label={['target: Pythia,', 'six blocks']}
          colour={targetColour}
        />
        <Box
          x={185}
          y={8}
          w={165}
          h={46}
          size={14}
          label={['assistant: copied', 'three blocks']}
          colour={draftColour}
        />
        <Wire x1={92} y1={54} x2={150} y2={82} colour={targetColour} />
        <Wire x1={268} y1={54} x2={210} y2={82} colour={draftColour} />
        <Box
          x={20}
          y={84}
          w={320}
          h={34}
          size={14}
          label="generate(assistant_model=draft)"
          colour={targetColour}
        />
        <Wire x1={180} y1={118} x2={180} y2={134} />
        <T x={180} y={150} anchor="middle">
          candidate q rows → K + 1 target rows
        </T>
        <Wire x1={180} y1={158} x2={180} y2={172} />
        <Box
          x={20}
          y={172}
          w={320}
          h={34}
          size={14}
          label="test → emit → crop caches"
          colour={targetColour}
        />
        <T x={4} y={232}>
          K = 3, constant schedule, confidence 0,
        </T>
        <T x={4} y={250}>
          ensemble None, batch 1,
        </T>
        <T x={4} y={268} fill={dynamic ? tokenColours[2] : '#e8e8e8'}>
          cache_implementation={dynamic ? '"dynamic"' : 'None'}
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setSetting('none');
          setRound('0');
          setCondition('supported');
        }}
      >
        <Select
          label="Cache setting"
          value={setting}
          onChange={(v) => {
            setSetting(v);
            setRound('0');
          }}
          options={[
            ['none', 'None'],
            ['dynamic', '"dynamic"'],
          ]}
        />
        <Select
          label="Round"
          value={String(index)}
          onChange={setRound}
          disabled={dynamic || !supported}
          options={rounds.map((_, i) => [String(i), String(i + 1)])}
        />
        <Select
          label="Configuration"
          value={condition}
          onChange={setCondition}
          options={[
            ['supported', 'Batch of 1'],
            ['batch', 'Batch > 1'],
            ['static', 'Static cache'],
          ]}
        />
      </Controls>
      {!supported ? (
        <Readout>
          {condition === 'batch'
            ? 'Unavailable route: this pinned assisted call requires batch size one.'
            : 'Unavailable route: a static cache is not supported by the pinned assisted-generation branch.'}{' '}
          This is a source-checked restriction, not an attempted model call.
        </Readout>
      ) : (
        <>
          <Readout>
            {dynamic
              ? 'Greedy diagnostic with the explicit setting: round 1 completed; round 2 raised an error.'
              : `Sampled diagnostic, round ${index + 1} of ${rounds.length}.`}
          </Readout>
          <p>
            Prefix IDs [{(current?.prefix_ids ?? row.prompt_ids).join(', ')}]; emitted IDs [
            {current?.emitted_ids?.join(', ') ?? 'none'}]; score shapes{' '}
            {current?.proposal_score_shape?.join(' × ') ?? '—'} and{' '}
            {current?.processed_target_score_shape?.join(' × ') ?? '—'}; target cache after crop{' '}
            {current?.target_cache_after_crop ?? '—'}.
          </p>
          <Table
            headers={['Candidate position', 'ID', 'Actual selected q', 'Actual selected p']}
            rows={(current?.candidate_ids ?? []).map((id, i) => [
              i + 1,
              id,
              fmt(current.q_selected?.[i]),
              fmt(current.p_selected_candidates?.[i]),
            ])}
          />
        </>
      )}
      <p className="speculative-note">
        With <Code>cache_implementation=None</Code> the pinned route creates a cache when none
        exists and reuses the assistant&apos;s cache object when one is passed. With the explicit
        setting, the saved greedy diagnostic stopped at the start of round 2 with:{' '}
        {breakable(error)} The sampled diagnostic completed eight outputs over seven rounds. A
        separate constructed probe of the installed sampling helper accepted p = 0, q = 1 at u = 0
        under its ≤ comparison; the strict reference rejects.
      </p>
    </>
  );
}
export function NativeCall() {
  return (
    <Figure id="D29" label="Actual native call, cache setting and crop">
      <Evidence>{(data) => <NativePane data={data} />}</Evidence>
    </Figure>
  );
}

function MeasurementPane({ data }) {
  const [mode, setMode] = useState('greedy'),
    [prompt, setPrompt] = useState('all'),
    [unit, setUnit] = useState('whole');
  const rows = data.stages.study.records.filter(
    (r) => r.mode === mode && (prompt === 'all' || r.prompt_id === prompt),
  );
  const value = (r) => (unit === 'whole' ? r.elapsed_ns / 1e6 : r.ns_per_emitted_token / 1e6),
    maximum = Math.max(...rows.map(value)) * 1.08;
  const arms = [0, 1, 3, 5],
    x = (k) => 92 + arms.indexOf(k) * 80,
    y = (v) => 240 - (190 * v) / maximum;
  return (
    <>
      <Drawing
        height={330}
        label={`Every saved ${mode} ${unit === 'whole' ? 'whole-call' : 'per-output-token'} timing point`}
      >
        <T x={4} y={16}>
          {unit === 'whole' ? 'Whole-call milliseconds' : 'Milliseconds per emitted ID'}
        </T>
        <T x={4} y={34}>
          Each point is one actual call.
        </T>
        <path d="M52 44V240H356" stroke="#aaa" fill="none" />
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1="46" y1={240 - t * 190} x2="52" y2={240 - t * 190} stroke="#aaa" />
            <T x={44} y={245 - t * 190} anchor="end">
              {fmt(maximum * t, 0)}
            </T>
          </g>
        ))}
        {rows.map((r) => (
          <circle
            key={`${r.prompt_id}:${r.lookahead}:${r.repetition}`}
            cx={x(r.lookahead) + (Number(r.prompt_id.at(-1)) - 2.5) * 9 + (r.repetition - 1) * 3}
            cy={y(value(r))}
            r="4.5"
            fill={tokenColours[r.repetition]}
            stroke="#fff"
            strokeWidth=".7"
          >
            <title>{`${r.prompt_id}, K${r.lookahead}, repeat ${r.repetition}: ${fmt(value(r), 2)} ms`}</title>
          </circle>
        ))}
        {arms.map((k) => (
          <T key={k} x={x(k)} y={262} anchor="middle">
            {k ? `K = ${k}` : 'target'}
          </T>
        ))}
        <T x={4} y={296}>
          Repeat 0 cyan · 1 violet · 2 rose; horizontal
        </T>
        <T x={4} y={314}>
          offsets separate the four prompts.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setMode('greedy');
          setPrompt('all');
          setUnit('whole');
        }}
      >
        <Select
          label="Sampling policy"
          value={mode}
          onChange={setMode}
          options={[
            ['greedy', 'Greedy'],
            ['sample', 'Sampled T = 0.8'],
          ]}
        />
        <Select
          label="Prompt subset"
          value={prompt}
          onChange={setPrompt}
          options={[
            ['all', 'All four prompts'],
            ...['1', '2', '3', '4'].map((n) => [`line-${n}`, `Line ${n}`]),
          ]}
        />
        <Select
          label="Time unit"
          value={unit}
          onChange={setUnit}
          options={[
            ['whole', 'Whole call, ms'],
            ['token', 'Per output ID'],
          ]}
        />
      </Controls>
      <Readout>
        {rows.length} measured {mode === 'greedy' ? 'greedy' : 'sampled'} calls shown; the target
        arm&apos;s median is {fmt(median(rows.filter((r) => r.lookahead === 0).map(value)), 2)} ms.
      </Readout>
      <Table
        caption
        label="All currently selected measured calls, including outliers"
        headers={['Prompt', 'K', 'Repeat', 'Emitted IDs', 'Call ms', 'ms/ID', 'Paired speedup']}
        rows={rows.map((r) => {
          const paired = data.stages.study.paired.find(
            (p) =>
              p.prompt_id === r.prompt_id &&
              p.mode === r.mode &&
              p.repetition === r.repetition &&
              p.lookahead === r.lookahead,
          );
          return [
            r.prompt_id.replace('line-', 'line '),
            r.lookahead,
            r.repetition,
            r.ids.length,
            fmt(r.elapsed_ns / 1e6, 3),
            fmt(r.ns_per_emitted_token / 1e6, 4),
            paired ? fmt(paired.whole_call_speedup) : 'baseline',
          ];
        })}
      />
      <p className="speculative-note">
        Every saved call emitted 24 IDs. All 72 speculative/baseline pairs in the complete study
        were slower; the model weights stayed unchanged. Sampled strings need not match. These CPU
        measurements include common forward-hook overhead.
      </p>
    </>
  );
}
const median = (values) => {
  const s = [...values].sort((a, b) => a - b),
    m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export function PairedObservations() {
  return (
    <Figure id="D30" label="Actual paired CPU measurements">
      <Evidence>{(data) => <MeasurementPane data={data} />}</Evidence>
    </Figure>
  );
}

function WorkPane({ data }) {
  const [mode, setMode] = useState('greedy'),
    [arm, setArm] = useState('3'),
    [round, setRound] = useState('0');
  const summary = data.summary.find((r) => r.mode === mode && r.lookahead === Number(arm)),
    native = data.stages.native.rows[0],
    current = native.work.rounds[Number(round)];
  const items = [
    ['Target calls', summary.target_calls, targetColour],
    ['Draft calls', summary.draft_calls, draftColour],
    ['Target input rows', summary.target_rows, targetColour],
    ['Draft input rows', summary.draft_rows, draftColour],
  ];
  const max = Math.max(...items.map((i) => i[1]), 1);
  return (
    <>
      <Drawing
        height={268}
        label="Actual aggregate forward calls and input rows measure different kinds of work"
      >
        {items.map(([label, n, colour], i) => (
          <g key={label}>
            <T x={4} y={16 + i * 56}>
              {label}
            </T>
            <rect
              x="4"
              y={24 + i * 56}
              width={(280 * n) / max}
              height="22"
              fill={colour}
              fillOpacity=".65"
            />
            <T x={10 + (280 * n) / max} y={41 + i * 56}>
              {n}
            </T>
          </g>
        ))}
        <T x={4} y={242}>
          Sums over 12 measured calls; calls and input
        </T>
        <T x={4} y={260}>
          rows are separate counts.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setMode('greedy');
          setArm('3');
        }}
      >
        <Select
          label="Measured mode"
          value={mode}
          onChange={setMode}
          options={[
            ['greedy', 'Greedy'],
            ['sample', 'Sampled'],
          ]}
        />
        <Select
          label="Measured arm"
          value={arm}
          onChange={setArm}
          options={['0', '1', '3', '5'].map((x) => [x, x === '0' ? 'Target only' : `K = ${x}`])}
        />
      </Controls>
      <Readout>
        {summary.target_calls} target calls over {summary.target_rows} input rows;{' '}
        {summary.draft_calls} draft calls over {summary.draft_rows} rows.
      </Readout>
      <p>
        One round of the separate eight-output sampled diagnostic shows what a single round
        contains.
      </p>
      <Controls reset={() => setRound('0')}>
        <Select
          label="Diagnostic round"
          value={round}
          onChange={setRound}
          options={native.work.rounds.map((_, i) => [String(i), String(i + 1)])}
        />
      </Controls>
      <Readout>
        Candidate IDs [{current.candidate_ids.join(', ')}] → emitted IDs [
        {current.emitted_ids.join(', ')}].
      </Readout>
      <Table
        headers={[
          'Diagnostic round',
          'Candidates',
          'Emitted',
          'Score rows',
          'Cache after crop',
          'Post-stop internal n_matches',
        ]}
        rows={[
          [
            Number(round) + 1,
            current.candidate_ids.length,
            current.emitted_ids.length,
            current.processed_target_score_shape[1],
            current.target_cache_after_crop,
            current.native_post_stop_n_matches,
          ],
        ]}
      />
      <p className="speculative-note">
        The timing study keeps forward counters and IDs but no per-round trace. The native post-stop{' '}
        <Code>n_matches</Code> equals emitted count − 1 here; it is not relabelled as literal
        accepted proposals.
      </p>
    </>
  );
}
export function WorkLedger() {
  return (
    <Figure id="D31" label="Measured work and one native diagnostic round">
      <Evidence>{(data) => <WorkPane data={data} />}</Evidence>
    </Figure>
  );
}

export function TokenizerBoundary() {
  const [mode, setMode] = useState('cross');
  const text = mode === 'cross' ? 'unhappy' : 'unhappiness';
  const target =
    mode === 'cross'
      ? [
          [0, 2, '12: un'],
          [2, 7, '49: happy'],
        ]
      : [
          [0, 2, '12: un'],
          [2, 7, '50: happi'],
          [7, 11, '81: ness'],
        ];
  const draft =
    mode === 'cross'
      ? [
          [0, 3, '7: unh'],
          [3, 7, '31: appy'],
        ]
      : [
          [0, 3, '7: unh'],
          [3, 11, '44: appiness'],
        ];
  const bx = (i) => 58 + i * 27;
  return (
    <Figure id="D32" label="Character spans connect incompatible token IDs">
      <Drawing
        height={198}
        label="Constructed tokenizations align by character spans, not integer IDs"
      >
        {[
          ['Target', target, targetColour, 8, 48, 60],
          ['Draft', draft, draftColour, 104, 86, 104],
        ].map(([name, tokens, colour, y, g1, g2]) => (
          <g key={name}>
            <T x={4} y={y + 25} fill={colour}>
              {name}
            </T>
            {tokens.map(([start, end, label]) => (
              <g key={start}>
                <rect
                  x={bx(start) + 2}
                  y={y}
                  width={(end - start) * 27 - 4}
                  height="40"
                  fill="#191919"
                  stroke={colour}
                  strokeWidth="2"
                />
                <text
                  x={bx(start) + ((end - start) * 27) / 2}
                  y={y + 25}
                  textAnchor="middle"
                  fontSize="14"
                  style={{ fill: colour }}
                >
                  {label}
                </text>
                <line
                  x1={bx(start)}
                  y1={g1}
                  x2={bx(start)}
                  y2={g2}
                  stroke={colour}
                  strokeDasharray="3 3"
                />
              </g>
            ))}
          </g>
        ))}
        {[...text].map((char, i) => (
          <T key={i} x={bx(i) + 13.5} y={80} anchor="middle" size={20}>
            {char}
          </T>
        ))}
        <T x={4} y={170}>
          Numbers are invented IDs in two separate
        </T>
        <T x={4} y={188}>
          vocabularies; dashed guides mark boundaries.
        </T>
      </Drawing>
      <Controls reset={() => setMode('cross')}>
        <Select
          label="Text and boundaries"
          value={mode}
          onChange={setMode}
          options={[
            ['cross', 'unhappy'],
            ['changed', 'unhappiness'],
          ]}
        />
      </Controls>
      <Readout>
        {mode === 'cross'
          ? 'The target boundary after “un” crosses the draft piece “unh”. No direct integer-ID substitution preserves the text segmentation.'
          : 'After changing the ending to “unhappiness”, both tokenizations revise their suffix pieces. Re-encoding can invalidate more than the final ID.'}
      </Readout>
      <p className="speculative-note">
        This depicts the alignment problem; maintained universal assisted decoding owns the general
        algorithm.
      </p>
    </Figure>
  );
}
export function ResourceCompetition() {
  const [mode, setMode] = useState('shared');
  const shared = mode === 'shared';
  const tx = (t) => 110 + t * 40;
  const block = ([label, start, end, colour], y) => (
    <g key={label}>
      <rect
        x={tx(start) + 2}
        y={y}
        width={(end - start) * 40 - 4}
        height="40"
        fill={colour}
        fillOpacity=".35"
        stroke={colour}
      />
      <T x={tx((start + end) / 2)} y={y + 25} anchor="middle">
        {label}
      </T>
    </g>
  );
  return (
    <Figure id="D33" label="Draft work competes with other requests">
      <Drawing height={268} label="Constructed compute schedule and independent cache occupancy">
        <T x={4} y={16}>
          Constructed time units, not measured latency
        </T>
        {[0, 1, 2, 3, 4, 5, 6].map((t) => (
          <T key={t} x={tx(t)} y={38} anchor="middle">
            {t}
          </T>
        ))}
        <T x={4} y={62}>
          Target
        </T>
        <T x={4} y={80}>
          resource
        </T>
        {(shared
          ? [
              ['A draft', 0, 2, draftColour],
              ['B target', 2, 4, tokenColours[1]],
              ['A verify', 4, 6, targetColour],
            ]
          : [
              ['B target', 0, 2, tokenColours[1]],
              ['A verify', 2, 4, targetColour],
            ]
        ).map((b) => block(b, 48))}
        <T x={4} y={114}>
          Separate
        </T>
        <T x={4} y={132}>
          draft
        </T>
        {!shared && block(['A draft', 0, 2, draftColour], 100)}
        <T x={4} y={170}>
          Cache allocations coexist:
        </T>
        <Box x={4} y={180} w={112} h={34} size={14} label="A target K/V" colour={targetColour} />
        <Box x={124} y={180} w={112} h={34} size={14} label="A draft K/V" colour={draftColour} />
        <Box
          x={244}
          y={180}
          w={112}
          h={34}
          size={14}
          label="B target K/V"
          colour={tokenColours[1]}
        />
        <T x={4} y={242}>
          Moving compute does not make the assistant&apos;s
        </T>
        <T x={4} y={260}>
          weights or K/V disappear.
        </T>
      </Drawing>
      <Controls reset={() => setMode('shared')}>
        <Select
          label="Constructed resource placement"
          value={mode}
          onChange={setMode}
          options={[
            ['shared', 'Shared resource'],
            ['separate', 'Separate resource'],
          ]}
        />
      </Controls>
      <Readout>
        {shared
          ? 'A’s draft occupies the shared compute resource before B can run. B completes at time 4 and A at 6 in this constructed serial schedule.'
          : 'With a separate available draft resource, B and A’s draft overlap; B completes at 2 and A verification at 4.'}
      </Readout>
      <p className="speculative-note">
        Different hardware, queueing or memory limits can reverse the benefit; no optimal-policy
        claim follows.
      </p>
    </Figure>
  );
}
