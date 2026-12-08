import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Readout,
  Table,
  Drawing,
  Wire,
  Box,
  T,
  tokenColours,
  targetColour,
  draftColour,
  fmt,
} from './SpeculativeElements.jsx';
import { lengthModel, costModel } from '../../data/speculative-decoding-models.js';

const signed = (n) => String(n).replace('-', '−');

export function RollbackGrid() {
  const [keep, setKeep] = useState(1),
    [poison, setPoison] = useState('123');
  const length = 5 + keep;
  const heads = ['L0 H0', 'L0 H1', 'L1 H0', 'L1 H1'];
  return (
    <Figure id="D15" label="Logical cache rollback across layers and heads">
      <Drawing
        height={452}
        label="Constructed K/V backing values and a separately marked logical visibility boundary"
      >
        <T x={4} y={16}>
          Rows: absolute position · columns: layer, head
        </T>
        {heads.map((h, r) => (
          <T key={h} x={84 + r * 78} y={40} anchor="middle">
            {h}
          </T>
        ))}
        {Array.from({ length: 8 }, (_, p) => (
          <g key={p}>
            <T x={4} y={74 + p * 44}>
              pos {p}
            </T>
            {heads.map((h, r) => (
              <g key={h}>
                <rect
                  x={48 + r * 78}
                  y={50 + p * 44}
                  width="72"
                  height="38"
                  fill={p < 5 ? '#252525' : p < length ? '#213334' : '#191919'}
                  stroke={p < 5 ? '#aaa' : tokenColours[(p - 5) % 3]}
                  strokeDasharray={p >= length ? '5 3' : undefined}
                />
                <text x={84 + r * 78} y={66 + p * 44} textAnchor="middle" fontSize="14">
                  K {p < length ? r * 100 + p : signed(poison)}
                </text>
                <text x={84 + r * 78} y={83 + p * 44} textAnchor="middle" fontSize="14">
                  V {p < length ? signed(-(r * 100 + p)) : '−77'}
                </text>
              </g>
            ))}
          </g>
        ))}
        <line
          x1="44"
          y1={47 + length * 44}
          x2="358"
          y2={47 + length * 44}
          stroke="#fff"
          strokeWidth="3"
        />
        <T x={4} y={424}>
          Visible positions 0–{length - 1}. Dashed rows still exist in
        </T>
        <T x={4} y={442}>
          memory, but attention must not read them.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setKeep(1);
          setPoison('123');
        }}
      >
        <Slider
          label="Accepted candidate rows"
          value={keep}
          min={0}
          max={3}
          step={1}
          onChange={setKeep}
        />
        <Select
          label="Unused key poison"
          value={poison}
          onChange={setPoison}
          disabled={keep === 3}
          options={[
            ['123', '123'],
            ['999', '999'],
            ['-321', '−321'],
          ]}
        />
      </Controls>
      <Readout>
        Computed length = {length}. {3 - keep} speculative rows are logically discarded.
      </Readout>
      <p className="speculative-note">
        K/V numbers here are constructed address markers; the neural poison test on real arrays
        follows in section 8.
      </p>
    </Figure>
  );
}
export function PendingToken() {
  const [stage, setStage] = useState('2'),
    [mode, setMode] = useState('repair');
  const n = Number(stage),
    refused = mode === 'capacity' && n > 0;
  const computed = refused ? 5 : [5, 8, 6, 7][n],
    committed = refused ? 5 : [5, 5, 7, 7][n];
  const columns = ['Committed', 'Target cache', 'Draft cache'];
  return (
    <Figure id="D16" label="Committed output versus computed cache state">
      <Drawing height={418} label="Both scratch caches crop before the pending repair is processed">
        {columns.map((label, r) => (
          <T
            key={label}
            x={100 + r * 104}
            y={34}
            anchor="middle"
            fill={r === 1 ? targetColour : r === 2 ? draftColour : '#ddd'}
          >
            {label}
          </T>
        ))}
        {Array.from({ length: 8 }, (_, p) => (
          <g key={p}>
            <T x={4} y={68 + p * 40}>
              pos {p}
            </T>
            {columns.map((label, r) => {
              const filled = r === 0 ? p < committed : p < computed;
              const pending = r === 0 && p === 6 && n === 2 && !refused;
              const identity =
                p < 5 ? '#aaa' : tokenColours[p === 5 ? 0 : p === 6 && n === 1 && r > 0 ? 1 : 2];
              return (
                <g key={label}>
                  <rect
                    x={52 + r * 104}
                    y={46 + p * 40}
                    width="96"
                    height="34"
                    fill="#191919"
                    stroke={filled ? identity : '#555'}
                    strokeDasharray={pending || !filled ? '4 3' : undefined}
                  />
                  <text
                    x={100 + r * 104}
                    y={68 + p * 40}
                    textAnchor="middle"
                    fontSize="15"
                    style={{ fill: filled ? identity : '#ccc' }}
                  >
                    {filled
                      ? p < 5
                        ? `h${p}`
                        : p === 5
                          ? 'A'
                          : p === 6
                            ? n === 1 && r > 0
                              ? 'B'
                              : mode === 'eos'
                                ? 'EOS'
                                : `C${pending ? ' pending' : ''}`
                            : 'draft C'
                      : '—'}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        <T x={4} y={390}>
          Committed length {committed}; each computed
        </T>
        <T x={4} y={408}>
          cache length {computed}.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setStage('2');
          setMode('repair');
        }}
      >
        <Select
          label="Round condition"
          value={mode}
          onChange={(v) => {
            setMode(v);
            if (v === 'eos' && stage === '3') setStage('2');
          }}
          options={[
            ['repair', 'Repair continues'],
            ['eos', 'Repair is EOS'],
            ['capacity', 'Cache too small'],
          ]}
        />
        <Select
          label="Current operation"
          value={stage}
          onChange={setStage}
          options={[
            ['0', 'Before drafting'],
            ['1', 'Candidates scored'],
            ['2', 'Commit and crop'],
            ...(mode === 'eos' ? [] : [['3', 'Append pending']]),
          ]}
        />
      </Controls>
      <Readout>
        {refused
          ? 'Capacity 5 cannot hold candidate positions through 7. Refuse before any layer writes; both caches remain at length 5.'
          : n === 0
            ? 'Start with five committed, computed positions.'
            : n === 1
              ? 'Both scratch caches computed all three candidate positions; no candidate is committed yet.'
              : n === 2
                ? mode === 'eos'
                  ? 'The selected repair EOS is committed and generation stops. Its K/V stays uncomputed.'
                  : 'One candidate passes; repair C is committed at position 6 but pending. Both caches crop to length 6.'
                : 'Append precisely repair C into both caches. Its K/V now agrees with the committed history.'}
      </Readout>
    </Figure>
  );
}
export function ScratchAnatomy() {
  const [layer, setLayer] = useState('1'),
    [head, setHead] = useState('0');
  return (
    <Figure id="D17" label="Actual TinyLM scratch architecture">
      <Drawing
        height={864}
        label="Three sequential TinyLM blocks with sequential residual operations and per-layer K/V arrays"
      >
        <Box
          x={20}
          y={8}
          w={200}
          h={32}
          size={14}
          label="token + learned position"
          colour={targetColour}
        />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Wire x1={95} y1={40 + i * 50} x2={95} y2={56 + i * 50} />
            <Box
              x={20}
              y={56 + i * 50}
              w={150}
              h={32}
              label={`block ${i}`}
              colour={targetColour}
              selected={String(i) === layer}
            />
            <Wire x1={170} y1={72 + i * 50} x2={208} y2={72 + i * 50} colour={tokenColours[i]} />
            <Box
              x={210}
              y={56 + i * 50}
              w={140}
              h={32}
              label={`K/V layer ${i}`}
              colour={tokenColours[i]}
            />
          </g>
        ))}
        <Wire x1={95} y1={188} x2={95} y2={204} />
        <Box
          x={20}
          y={204}
          w={150}
          h={32}
          size={14}
          label="norm → 17 logits"
          colour={targetColour}
        />
        <T x={4} y={262}>
          Expanded block {layer}: width 16, four heads,
        </T>
        <T x={4} y={280}>
          MLP width 64
        </T>
        <Box x={110} y={296} w={80} h={30} label="h" />
        <Wire x1={150} y1={326} x2={150} y2={338} />
        <Box x={80} y={338} w={140} h={30} label="norm 1" />
        <Wire x1={150} y1={368} x2={150} y2={380} />
        <Box x={80} y={380} w={140} h={30} label="attention" colour={targetColour} />
        <Wire x1={150} y1={410} x2={150} y2={424} />
        <circle cx="150" cy="440" r="16" fill="#222" stroke="#ddd" />
        <T x={150} y={447} anchor="middle" size={20}>
          +
        </T>
        <path d="M110 311H40V440H126" fill="none" stroke="#aaa" strokeWidth="1.6" />
        <path d="M134 440l-8 -4v8z" fill="#aaa" />
        <T x={4} y={305}>
          residual
        </T>
        <Wire x1={150} y1={456} x2={150} y2={478} />
        <path d="M150 466H300V604H174" fill="none" stroke="#aaa" strokeWidth="1.6" />
        <path d="M166 604l8 -4v8z" fill="#aaa" />
        <T x={230} y={459} anchor="middle">
          residual
        </T>
        <Box x={80} y={478} w={140} h={30} label="norm 2" />
        <Wire x1={150} y1={508} x2={150} y2={520} />
        <Box x={80} y={520} w={140} h={30} label="MLP 16/64/16" colour={draftColour} />
        <Wire x1={150} y1={550} x2={150} y2={588} />
        <circle cx="150" cy="604" r="16" fill="#222" stroke="#ddd" />
        <T x={150} y={611} anchor="middle" size={20}>
          +
        </T>
        <Wire x1={150} y1={620} x2={150} y2={642} />
        <Box x={110} y={642} w={80} h={30} label="h′" />
        <T x={4} y={708}>
          Head {head}, layer {layer}: K and V are each
        </T>
        <T x={4} y={726}>
          [batch 1, heads 4, capacity 24, features 4]
        </T>
        {[0, 1, 2, 3].map((h) => (
          <g key={h}>
            <T x={4} y={751 + h * 24} fill={h === Number(head) ? '#fff' : '#bbb'}>
              head {h}
            </T>
            {Array.from({ length: 12 }, (_, p) => (
              <rect
                key={p}
                x={64 + p * 24}
                y={738 + h * 24}
                width="20"
                height="18"
                fill={h === Number(head) ? tokenColours[Number(layer)] : '#222'}
                stroke={h === Number(head) ? '#fff' : '#777'}
              />
            ))}
          </g>
        ))}
        <T x={64} y={854}>
          first 12 of 24 capacity slots shown
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setLayer('1');
          setHead('0');
        }}
      >
        <Select
          label="Expanded layer"
          value={layer}
          onChange={setLayer}
          options={['0', '1', '2'].map((x) => [x, x])}
        />
        <Select
          label="K/V head"
          value={head}
          onChange={setHead}
          options={['0', '1', '2', '3'].map((x) => [x, x])}
        />
      </Controls>
      <Readout>
        Block {layer}, head {head} selected.
      </Readout>
      <p className="speculative-note">
        The draft keeps block 0 from identical initialized weights; the target has three blocks.
        Unlike Pythia's parallel branches, norm 2 here reads the attention-updated residual. No
        corpus fit is implied.
      </p>
    </Figure>
  );
}
export function TailSum() {
  const [alpha, setAlpha] = useState(0.7),
    [k, setK] = useState(4);
  const result = lengthModel(alpha, k);
  const y = (v) => 230 - 180 * v;
  return (
    <Figure id="D19" label="Expected accepted and emitted counts">
      <Drawing
        height={284}
        label="Tail probabilities of reaching and accepting each draft position"
      >
        <T x={4} y={16}>
          Probability of ≥ j accepted proposals
        </T>
        <path d="M40 40V230H352" stroke="#bbb" fill="none" />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1="34" y1={y(v)} x2="40" y2={y(v)} stroke="#bbb" />
            <T x={30} y={y(v) + 5} anchor="end">
              {v}
            </T>
          </g>
        ))}
        {result.tails.map((p, i) => (
          <g key={i}>
            <rect x={48 + i * 38} y={y(p)} width="26" height={180 * p} fill={tokenColours[i % 3]} />
            <T x={61 + i * 38} y={y(p) - 6} anchor="middle">
              {p < 0.005 ? '≈0' : Number(p.toFixed(2)).toString()}
            </T>
            <T x={61 + i * 38} y={250} anchor="middle">
              {i + 1}
            </T>
          </g>
        ))}
        {k === 0 && (
          <T x={196} y={140} anchor="middle">
            K = 0: no proposals
          </T>
        )}
        <T x={196} y={276} anchor="middle">
          accepted-position index j
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setAlpha(0.7);
          setK(4);
        }}
      >
        <Slider label="Common acceptance α" value={alpha} onChange={setAlpha} />
        <Slider label="Lookahead K" value={k} min={0} max={8} step={1} onChange={setK} />
      </Controls>
      <Readout>
        Accepted expectation {fmt(result.accepted)} + one guaranteed repair/bonus ={' '}
        {fmt(result.emitted)} emitted.{' '}
        {k === 0
          ? 'K = 0 leaves only the target step.'
          : alpha === 1
            ? 'At α = 1, every proposal passes; the finite sum is K + 1.'
            : ''}
      </Readout>
      <p className="speculative-note">
        Independent common α, no EOS and enough output budget. Bar labels are rounded to two
        decimals.
      </p>
    </Figure>
  );
}
export function CostTimeline() {
  const [draft, setDraft] = useState(2),
    [growth, setGrowth] = useState(1),
    [k, setK] = useState(3);
  const result = costModel(0.7, k, draft, growth);
  const maximum = Math.max(result.total, result.baseline, 10),
    scale = 330 / maximum;
  const parts = [
    ['draft', result.draftTotal, draftColour],
    ['verify', result.verification, targetColour],
    ['overhead', result.overhead, '#ccc'],
  ];
  return (
    <Figure id="D20" label="Constructed cost and speedup">
      <Drawing
        height={262}
        label="Same time axis compares expected baseline and a complete speculative round"
      >
        <T x={10} y={16}>
          Expected baseline for the same outputs
        </T>
        <rect
          x="10"
          y="24"
          width={result.baseline * scale}
          height="28"
          fill={targetColour}
          fillOpacity=".55"
        />
        <T x={10} y={72}>
          {fmt(result.baseline, 2)} ms
        </T>
        <T x={10} y={102}>
          Speculative round
        </T>
        {parts.map(([label, value, colour], i) => {
          const offset = parts.slice(0, i).reduce((s, x) => s + x[1], 0);
          return (
            <rect
              key={label}
              x={10 + offset * scale}
              y="110"
              width={value * scale}
              height="28"
              fill={colour}
              fillOpacity=".55"
              stroke={colour}
            />
          );
        })}
        {parts.map(([label, value, colour], i) => (
          <g key={label}>
            <rect x={10 + i * 116} y={150} width="12" height="12" fill={colour} fillOpacity=".7" />
            <T x={28 + i * 116} y={161}>
              {label} {fmt(value, 2)}
            </T>
          </g>
        ))}
        <line x1="10" y1="196" x2="340" y2="196" stroke="#aaa" />
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={10 + 330 * t} y1="196" x2={10 + 330 * t} y2="203" stroke="#aaa" />
            <T
              x={Math.min(336, Math.max(14, 10 + 330 * t))}
              y={222}
              anchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}
            >
              {fmt(t * maximum, 1)}
            </T>
          </g>
        ))}
        <T x={175} y={248} anchor="middle">
          milliseconds
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setDraft(2);
          setGrowth(1);
          setK(3);
        }}
      >
        <Slider
          label="Draft ms per proposal"
          value={draft}
          min={0}
          max={10}
          step={0.25}
          onChange={setDraft}
        />
        <Slider
          label="Verification growth ms per candidate"
          value={growth}
          min={0}
          max={5}
          step={0.25}
          onChange={setGrowth}
        />
        <Slider label="Lookahead K" value={k} min={0} max={6} step={1} onChange={setK} />
      </Controls>
      <Readout>
        At α = 0.7, expected outputs = {fmt(result.emitted)}. Speedup = {fmt(result.baseline)} /{' '}
        {fmt(result.total)} = {fmt(result.speedup)};{' '}
        {result.speedup > 1
          ? 'the constructed model predicts a saving.'
          : result.speedup === 1
            ? 'break-even.'
            : 'the constructed model predicts a slowdown.'}
      </Readout>
      <p className="speculative-note">
        Target step 10 ms and overhead 1 ms; these are illustrative costs.
      </p>
    </Figure>
  );
}
export function WorkMemory() {
  const [k, setK] = useState(3),
    [batch, setBatch] = useState(1);
  const bytes = 2 * 3 * 4 * (8 + k) * 4 * 8 * batch,
    draftBytes = bytes / 3;
  return (
    <Figure id="D21" label="Separate weight reuse, row work and cache memory">
      <Drawing
        height={300}
        label="Weight matrices feed multiple query rows; target and draft cache allocations remain separate"
      >
        <T x={20} y={18}>
          target weights
        </T>
        <rect x="20" y="30" width="130" height="126" fill="#18242d" stroke={targetColour} />
        {[1, 2, 3].map((i) => (
          <React.Fragment key={i}>
            <line x1={20 + i * 32.5} y1="30" x2={20 + i * 32.5} y2="156" stroke={targetColour} />
            <line x1="20" y1={30 + i * 31.5} x2="150" y2={30 + i * 31.5} stroke={targetColour} />
          </React.Fragment>
        ))}
        <Wire x1={152} y1={93} x2={186} y2={93} />
        <T x={190} y={18}>
          query rows
        </T>
        {Array.from({ length: k + 1 }, (_, i) => (
          <rect
            key={i}
            x="190"
            y={30 + i * 18}
            width="160"
            height="14"
            fill={tokenColours[i % 3]}
            fillOpacity=".6"
            stroke={tokenColours[i % 3]}
          />
        ))}
        <T x={190} y={176}>
          {batch * (k + 1)} target query rows
        </T>
        <Box
          x={10}
          y={194}
          w={165}
          h={46}
          size={14}
          label={['target K/V', `${bytes} B`]}
          colour={targetColour}
        />
        <Box
          x={185}
          y={194}
          w={165}
          h={46}
          size={14}
          label={['draft K/V', `${draftBytes} B`]}
          colour={draftColour}
        />
        <T x={4} y={270}>
          Constructed shape: FP64, 4 heads × 4 features,
        </T>
        <T x={4} y={288}>
          history 8 + K; target 3 layers, draft 1.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setK(3);
          setBatch(1);
        }}
      >
        <Slider label="Lookahead K" value={k} min={0} max={6} step={1} onChange={setK} />
        <Slider
          label="Concurrent requests"
          value={batch}
          min={1}
          max={8}
          step={1}
          onChange={setBatch}
        />
      </Controls>
      <Readout>
        Concurrency {batch} multiplies per-request K/V: {bytes + draftBytes} bytes in all.
      </Readout>
      <p className="speculative-note">
        In this simple grouped-call model, one weight load serves several rows, but row operations
        and two cache payloads remain. No bandwidth, wall-time or production batch threshold
        follows.
      </p>
    </Figure>
  );
}
export function LookaheadPolicies() {
  const [cut, setCut] = useState(0.5),
    [trace, setTrace] = useState('mixed');
  const confidence = trace === 'mixed' ? [0.95, 0.8, 0.45, 0.9, 0.2] : [0.2, 0.15, 0.1, 0.12, 0.05],
    passes =
      trace === 'mixed' ? [true, true, false, true, false] : [false, true, false, false, false];
  const firstLow = confidence.findIndex((x) => x < cut),
    dynamic = firstLow < 0 ? 5 : firstLow,
    firstFail = passes.findIndex((x) => !x),
    oracle = firstFail < 0 ? 5 : firstFail;
  const rows = [
    ['Fixed cap', 5],
    ['Confidence stop', dynamic],
    ['Retrospective oracle', oracle],
  ];
  const cx = (i) => 112 + i * 56;
  return (
    <Figure id="D22" label="Lookahead policies on the same constructed trace">
      <Drawing
        height={262}
        label="Proposal effort and accepted prefix differ for fixed, confidence and oracle policies"
      >
        <T x={4} y={18}>
          position
        </T>
        <T x={4} y={40}>
          draft q
        </T>
        <T x={4} y={62}>
          target
        </T>
        {confidence.map((c, i) => (
          <g key={i}>
            <T x={cx(i)} y={18} anchor="middle">
              {i + 1}
            </T>
            <T x={cx(i)} y={40} anchor="middle">
              {fmt(c)}
            </T>
            <T x={cx(i)} y={62} anchor="middle" fill={passes[i] ? targetColour : tokenColours[2]}>
              {passes[i] ? 'pass' : 'fail'}
            </T>
          </g>
        ))}
        {rows.map(([name, count], r) => (
          <g key={name}>
            <T x={4} y={94 + r * 60}>
              {name}
            </T>
            {confidence.map((c, i) => (
              <g key={i}>
                <rect
                  x={cx(i) - 25}
                  y={102 + r * 60}
                  width="50"
                  height="30"
                  fill={i < count ? '#333' : '#181818'}
                  stroke={tokenColours[i % 3]}
                  strokeDasharray={i < count ? undefined : '4 4'}
                />
                <text x={cx(i)} y={122 + r * 60} textAnchor="middle" fontSize="14">
                  {i < count ? 'draft' : 'skip'}
                </text>
              </g>
            ))}
          </g>
        ))}
      </Drawing>
      <Controls
        reset={() => {
          setCut(0.5);
          setTrace('mixed');
        }}
      >
        <Slider
          label="Minimum draft confidence"
          value={cut}
          min={0}
          max={1}
          step={0.05}
          onChange={setCut}
        />
        <Select
          label="Constructed trace"
          value={trace}
          onChange={setTrace}
          options={[
            ['mixed', 'Mixed confidence'],
            ['low', 'All low'],
          ]}
        />
      </Controls>
      <Readout>
        The confidence policy drafts {dynamic} of 5 candidates
        {dynamic === 0 ? ' and falls back to one target step' : ''}; the oracle would stop after{' '}
        {oracle}.
      </Readout>
      <Table
        headers={['Policy', 'Drafted', 'Accepted prefix', 'Target verification calls']}
        rows={rows.map(([name, count]) => [name, count, Math.min(count, oracle), 1])}
      />
      <p className="speculative-note">
        This constructed confidence policy checks its row before drawing the next candidate. The
        oracle sees future target tests; it is not an available free predictor. The native
        measurements use fixed caps and confidence threshold zero.
      </p>
    </Figure>
  );
}
