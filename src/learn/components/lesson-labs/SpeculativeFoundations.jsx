import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Readout,
  Table,
  SeriesBars,
  Tokens,
  Drawing,
  Wire,
  Box,
  T,
  tokenColours,
  targetColour,
  draftColour,
  tokenNames,
  fmt,
  vector,
} from './SpeculativeElements.jsx';
import {
  policies,
  mass,
  threshold,
  firstRejection,
  stopRound,
  conditional,
  terminalLaw,
  roundLaw,
  processed,
} from '../../data/speculative-decoding-models.js';

const presetOptions = [
  ['overlap', 'Overlapping'],
  ['equal', 'Equal p and q'],
  ['disjoint', 'Disjoint'],
  ['targetOnly', 'Target-only A'],
];
const Preset = ({ value, onChange }) => (
  <Select label="Probability pair" value={value} onChange={onChange} options={presetOptions} />
);
const finiteNames = ['A', 'B', 'EOS'];

export function DecoderPaths() {
  const [depth, setDepth] = useState('3');
  const n = Number(depth);
  return (
    <Figure id="D01" label="Target and draft decoder structure">
      <Drawing
        height={790}
        label="Six sequential Pythia blocks; separate copied draft and expanded parallel residual block"
      >
        <T x={4} y={18}>
          Both decoders read the same committed
        </T>
        <T x={4} y={36}>
          token IDs; their blocks run in sequence.
        </T>
        {[
          ['Target', 6, targetColour, 20],
          ['Draft illustration', n, draftColour, 190],
        ].map(([name, count, colour, x]) => (
          <g key={name}>
            <T x={x + 75} y={62} anchor="middle" fill={colour}>
              {name}
            </T>
            <Box x={x} y={72} w={150} h={30} label="embed 128" colour={colour} />
            {Array.from({ length: count }, (_, i) => (
              <g key={i}>
                <Wire x1={x + 75} y1={102 + i * 40} x2={x + 75} y2={112 + i * 40} colour={colour} />
                <Box
                  x={x}
                  y={112 + i * 40}
                  w={150}
                  h={30}
                  label={`block ${i + 1}`}
                  colour={colour}
                />
              </g>
            ))}
            <Wire
              x1={x + 75}
              y1={102 + count * 40}
              x2={x + 75}
              y2={112 + count * 40}
              colour={colour}
            />
            <Box
              x={x}
              y={112 + count * 40}
              w={150}
              h={30}
              size={14}
              label="norm → vocab head"
              colour={colour}
            />
          </g>
        ))}
        <T x={4} y={412}>
          Inside one target block: parallel
        </T>
        <T x={4} y={430}>
          residual branches (checkpoint setting)
        </T>
        <Box x={130} y={445} w={100} h={30} label="state h" colour={targetColour} />
        <Wire x1={160} y1={475} x2={95} y2={505} />
        <Wire x1={200} y1={475} x2={265} y2={505} />
        <Box x={20} y={505} w={150} h={30} label="layer norm 1" />
        <Box x={190} y={505} w={150} h={30} label="layer norm 2" />
        <Wire x1={95} y1={535} x2={95} y2={555} />
        <Wire x1={265} y1={535} x2={265} y2={555} />
        <Box
          x={20}
          y={555}
          w={150}
          h={46}
          size={14}
          label={['causal attention', '4 heads']}
          colour={targetColour}
        />
        <Box
          x={190}
          y={555}
          w={150}
          h={46}
          size={14}
          label={['MLP', '128 → 512 → 128']}
          colour={draftColour}
        />
        <Wire x1={95} y1={601} x2={165} y2={630} />
        <Wire x1={265} y1={601} x2={195} y2={630} />
        <path d="M230 460H352V642H206" fill="none" stroke="#ddd" strokeWidth="1.6" />
        <path d="M206 642l8 -4v8z" fill="#ddd" />
        <T x={346} y={493} anchor="end">
          residual h
        </T>
        <circle cx="180" cy="642" r="18" fill="#191919" stroke="#ddd" />
        <T x={180} y={649} anchor="middle" size={22}>
          +
        </T>
        <Wire x1={180} y1={660} x2={180} y2={690} />
        <Box x={95} y={690} w={170} h={30} label="next block state" colour={targetColour} />
        <T x={4} y={752}>
          Both branches read the same incoming state;
        </T>
        <T x={4} y={772}>
          their outputs and the residual are summed.
        </T>
      </Drawing>
      <Controls reset={() => setDepth('3')}>
        <Select
          label="Illustrated draft depth"
          value={depth}
          onChange={setDepth}
          options={['1', '3', '6'].map((x) => [x, `${x} blocks`])}
        />
      </Controls>
      <Readout>
        {depth === '6'
          ? 'Equal depth removes the assumed block-count saving.'
          : `A ${depth}-block draft changes the proposal distribution; no speed measurement is assigned to this edit.`}
      </Readout>
      <p className="speculative-note">
        The native target has six blocks and the native draft three; this control only illustrates
        architecture.
      </p>
    </Figure>
  );
}
export function PolicyProposal() {
  const [preset, setPreset] = useState('overlap');
  const values = mass(policies[preset].p, policies[preset].q);
  return (
    <Figure id="D02" label="Desired target and draft proposal">
      <SeriesBars
        label="Target p (desired output law) and draft q (proposal law) for A, B and C"
        series={[
          { tag: 'p', values: values.p },
          { tag: 'q', values: values.q, opacity: 0.35 },
        ]}
      />
      <Controls reset={() => setPreset('overlap')}>
        <Preset value={preset} onChange={setPreset} />
      </Controls>
      <Readout>
        Shared probability mass = {fmt(values.overlap)}. Returning q directly{' '}
        {preset === 'equal'
          ? 'agrees with p in this equal-law case.'
          : 'would change the desired output law.'}
      </Readout>
    </Figure>
  );
}
export function VerificationMatrix() {
  const [k, setK] = useState(3),
    [row, setRow] = useState(1);
  const selected = Math.min(row, k);
  const cx = (j) => 126 + j * 31;
  return (
    <Figure id="D03" label="Causal verification matrix">
      <Drawing height={250} label="Each query can read only its actual prefix and itself">
        <T x={112} y={16}>
          Absolute key positions
        </T>
        {Array.from({ length: 8 }, (_, j) => (
          <T key={j} x={cx(j)} y={38} anchor="middle">
            {j}
          </T>
        ))}
        {Array.from({ length: k + 1 }, (_, i) => (
          <g key={i}>
            <T x={4} y={70 + i * 40}>
              {i === 0 ? 'prefix, pos 4' : `cand. ${i}, pos ${4 + i}`}
            </T>
            {Array.from({ length: 8 }, (_, j) => (
              <g key={j}>
                <rect
                  x={cx(j) - 14}
                  y={48 + i * 40}
                  width="28"
                  height="32"
                  fill={j <= 4 + i ? targetColour : '#191919'}
                  fillOpacity={j <= 4 + i ? 0.35 : 1}
                  stroke={i === selected ? '#fff' : '#666'}
                  strokeWidth={i === selected ? 2 : 1}
                />
                {j > 4 + i && (
                  <path
                    d={`M${cx(j) - 5} ${59 + i * 40}l10 10m0 -10l-10 10`}
                    stroke="#999"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            ))}
          </g>
        ))}
        <T x={4} y={226}>
          Filled: readable key · ×: masked. Row {4 + selected}
        </T>
        <T x={4} y={244}>
          reads keys 0–{4 + selected}; later positions are masked.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setK(3);
          setRow(1);
        }}
      >
        <Slider label="Candidate count K" value={k} min={0} max={3} step={1} onChange={setK} />
        <Slider
          label="Selected score row"
          value={selected}
          min={0}
          max={k}
          step={1}
          onChange={setRow}
          disabled={k === 0}
        />
      </Controls>
      <Readout>
        {k} known candidate IDs supply {k + 1} score rows including the saved prefix-tail score.{' '}
        {k === 0
          ? 'No candidates: one ordinary target choice remains.'
          : 'The candidate chunk groups target computation; every candidate position still does work.'}
      </Readout>
    </Figure>
  );
}
export function ShiftedScores() {
  const [prefix, setPrefix] = useState(5);
  return (
    <Figure id="D04" label="Input and next-token score alignment">
      <Drawing height={268} label="Each processed input row predicts the next absolute position">
        <T x={90} y={18} anchor="middle">
          Processed input
        </T>
        <T x={275} y={18} anchor="middle">
          Score predicts
        </T>
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i}>
            <Box
              x={10}
              y={30 + i * 58}
              w={160}
              h={46}
              size={14}
              label={[
                i === 0 ? (prefix ? 'prefix tail' : 'no context') : `candidate ${i}`,
                prefix ? `position ${prefix - 1 + i}` : 'context required',
              ]}
              colour={i === 0 ? targetColour : tokenColours[(i - 1) % 3]}
            />
            <Wire
              x1={170}
              y1={53 + i * 58}
              x2={198}
              y2={53 + i * 58}
              colour={prefix ? targetColour : '#777'}
              dashed={!prefix}
            />
            <Box
              x={200}
              y={30 + i * 58}
              w={150}
              h={46}
              size={14}
              label={[
                prefix ? (i === 3 ? 'bonus' : `candidate ${i + 1}`) : 'unavailable',
                prefix ? `position ${prefix + i}` : 'needs BOS/prefix',
              ]}
              colour={targetColour}
            />
          </g>
        ))}
      </Drawing>
      <Controls reset={() => setPrefix(5)}>
        <Slider
          label="Computed prefix length"
          value={prefix}
          min={0}
          max={8}
          step={1}
          onChange={setPrefix}
        />
      </Controls>
      <Readout>
        {prefix
          ? `Candidate 1 is tested by input row ${prefix - 1}, before that candidate is fed. The last candidate row scores the bonus.`
          : 'No score exists before a supplied context. Provide a nonempty prompt or explicit beginning-of-sequence input.'}
      </Readout>
    </Figure>
  );
}
export function RejectionTrace() {
  const [u, setU] = useState(0.6);
  const result = firstRejection(u);
  const state = (r) => (!r.tested ? 'discard' : r.accepted ? 'accept' : 'reject');
  return (
    <Figure id="D05" label="First rejection and discarded suffix">
      <Drawing height={282} label="Per-position test of the draft path and the committed outputs">
        <T x={4} y={16}>
          Draft path B → A → C, tested left to right
        </T>
        {result.rows.map((r, i) => {
          const cx = 60 + i * 120,
            s = state(r);
          return (
            <g key={i}>
              <Box
                x={cx - 45}
                y={28}
                w={90}
                h={34}
                label={`${i + 1}: ${tokenNames[r.id]}`}
                colour={tokenColours[r.id]}
                dashed={!r.tested}
              />
              <T x={cx} y={84} anchor="middle">
                q = {fmt(r.q)}
              </T>
              <T x={cx} y={102} anchor="middle">
                p = {fmt(r.p)}
              </T>
              <T x={cx} y={120} anchor="middle">
                a = {fmt(r.alpha)}
              </T>
              <T x={cx} y={138} anchor="middle">
                u = {r.tested ? fmt(r.uniform) : '—'}
              </T>
              <T
                x={cx}
                y={160}
                anchor="middle"
                weight={600}
                fill={s === 'accept' ? targetColour : s === 'reject' ? tokenColours[2] : '#bbb'}
              >
                {s}
              </T>
            </g>
          );
        })}
        <T x={4} y={198}>
          Commit:
        </T>
        {result.emitted.map((id, i) => (
          <Box
            key={i}
            x={70 + i * 70}
            y={178}
            w={62}
            h={30}
            label={tokenNames[id]}
            colour={tokenColours[id]}
          />
        ))}
        <T x={4} y={232}>
          Last output: {result.ending}. Repair r = (0, 2/3, 1/3)
        </T>
        <T x={4} y={250}>
          with repair uniform 0.8 → C; the bonus choice
        </T>
        <T x={4} y={268}>
          is fixed at C.
        </T>
      </Drawing>
      <Controls reset={() => setU(0.6)}>
        <Slider
          label="Second acceptance uniform"
          value={u}
          min={0}
          max={0.99}
          step={0.01}
          onChange={setU}
        />
      </Controls>
      <Readout>
        {result.acceptanceDraws} acceptance draws consumed.{' '}
        {result.rejectedAt < 0
          ? 'All proposals accepted; take the target-only bonus.'
          : `Stop at candidate ${result.rejectedAt + 1}; later proposal context is invalid.`}{' '}
        Equality u = 0.4 rejects under the strict rule.
      </Readout>
      <p className="speculative-note">
        The first and third acceptance uniforms are fixed at 0.2 and 0.1.
      </p>
    </Figure>
  );
}
export function BonusAndStop() {
  const [mode, setMode] = useState('bonus'),
    [budget, setBudget] = useState('4');
  const result = stopRound(mode, Number(budget));
  const row = (ids, y, states) =>
    ids.length ? (
      ids.map((id, i) => (
        <g key={i}>
          <Box
            x={10 + i * 80}
            y={y}
            w={70}
            h={32}
            label={finiteNames[id]}
            colour={tokenColours[id]}
            dashed={states?.[i] === 'discarded'}
          />
          {states && (
            <T x={45 + i * 80} y={y + 50} anchor="middle">
              {states[i]}
            </T>
          )}
        </g>
      ))
    ) : (
      <T x={10} y={y + 21}>
        none drafted
      </T>
    );
  return (
    <Figure id="D06" label="Bonus, EOS and output budget">
      <Drawing height={248} label="Drafted candidates, the round ending and the emitted outputs">
        <T x={4} y={16}>
          Drafted candidates
        </T>
        {row(
          result.candidates,
          26,
          result.candidates.map((_, i) => (i < result.accepted ? 'accepted' : 'discarded')),
        )}
        <Box
          x={10}
          y={96}
          w={140}
          h={34}
          label={`${result.accepted} accepted`}
          colour={targetColour}
        />
        <Wire x1={150} y1={113} x2={183} y2={113} />
        <Box
          x={185}
          y={96}
          w={170}
          h={34}
          size={14}
          label={result.end}
          colour={result.end.includes('EOS') ? tokenColours[2] : targetColour}
        />
        <T x={270} y={150} anchor="middle" weight={600}>
          {result.end.includes('EOS') ? 'STOP' : 'emit'}
        </T>
        <T x={4} y={180}>
          Emitted outputs
        </T>
        {row(result.emitted, 190)}
      </Drawing>
      <Controls
        reset={() => {
          setMode('bonus');
          setBudget('4');
        }}
      >
        <Select
          label="Stop scenario"
          value={mode}
          onChange={setMode}
          disabled={budget === '1'}
          options={[
            ['bonus', 'All pass, bonus'],
            ['acceptedEos', 'Accepted EOS'],
            ['repairEos', 'Repaired EOS'],
          ]}
        />
        <Select
          label="Remaining output budget"
          value={budget}
          onChange={setBudget}
          options={['1', '2', '4'].map((x) => [x, x])}
        />
      </Controls>
      <Readout>
        {Number(budget) === 1
          ? 'One slot left: no candidate is drafted and the stop scenario is inactive.'
          : 'EOS ends the round immediately; no bonus follows an accepted or repaired EOS.'}
      </Readout>
      <Table
        headers={['Proposed', 'Accepted', 'Emitted', 'Target score rows', 'Remaining budget']}
        rows={[
          [result.proposed, result.accepted, result.emitted.length, result.targetScoreRows, budget],
        ]}
      />
      <p className="speculative-note">
        The scratch convention reserves one slot for repair or bonus.
      </p>
    </Figure>
  );
}

export function SharedMass() {
  const [preset, setPreset] = useState('overlap');
  const m = mass(policies[preset].p, policies[preset].q);
  const y = (v) => 250 - 200 * v;
  return (
    <Figure id="D07" label="Common, excess and missing probability">
      <Drawing
        height={284}
        label="Per-token draft and target columns show shared and unmatched probability mass"
      >
        <T x={4} y={16}>
          Solid: common mass · dashed top: unmatched
        </T>
        <line x1="40" y1="44" x2="40" y2="250" stroke="#999" />
        <line x1="40" y1="250" x2="356" y2="250" stroke="#999" />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1="35" y1={y(v)} x2="40" y2={y(v)} stroke="#999" />
            <T x={31} y={y(v) + 5} anchor="end">
              {v}
            </T>
          </g>
        ))}
        {m.p.map((_, i) =>
          [
            ['q', m.q[i], m.excess[i]],
            ['p', m.p[i], m.deficit[i]],
          ].map(([name, total, extra], j) => {
            const x = 52 + i * 104 + j * 46;
            return (
              <g key={`${i}${name}`}>
                <rect
                  x={x}
                  y={y(m.common[i])}
                  width="38"
                  height={200 * m.common[i]}
                  fill={tokenColours[i]}
                  fillOpacity=".6"
                />
                {extra > 0 && (
                  <rect
                    x={x}
                    y={y(total)}
                    width="38"
                    height={200 * extra}
                    fill="none"
                    stroke={tokenColours[i]}
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                )}
                <T x={x + 19} y={y(total) - 6} anchor="middle">
                  {fmt(total)}
                </T>
                <T x={x + 19} y={272} anchor="middle" fill={tokenColours[i]}>
                  {name}({tokenNames[i]})
                </T>
              </g>
            );
          }),
        )}
      </Drawing>
      <Controls reset={() => setPreset('overlap')}>
        <Preset value={preset} onChange={setPreset} />
      </Controls>
      <Readout>
        Kept {fmt(m.overlap)} + rejected {fmt(m.rejected)} = 1. The deficit total is also{' '}
        {fmt(m.rejected)}.
      </Readout>
      <Table
        headers={['Token', 'Common min(p,q)', 'q-only rejected', 'p-only deficit']}
        rows={tokenNames.map((n, i) => [n, fmt(m.common[i]), fmt(m.excess[i]), fmt(m.deficit[i])])}
      />
    </Figure>
  );
}
export function AcceptanceInterval() {
  const [preset, setPreset] = useState('overlap'),
    [id, setId] = useState('0'),
    [u, setU] = useState(0.3);
  const { p, q } = policies[preset],
    a = threshold(p, q, Number(id));
  const x = (v) => 30 + 300 * v;
  return (
    <Figure id="D08" label="Uniform acceptance interval">
      <Drawing height={160} label="Unit acceptance interval, strict boundary and current uniform">
        <T x={4} y={18}>
          Proposed {tokenNames[id]}: p = {fmt(p[id])}; q = {fmt(q[id])}
        </T>
        <rect x="30" y="60" width="300" height="32" fill="#222" stroke="#aaa" />
        {a !== null && (
          <>
            <rect
              x="30"
              y="60"
              width={300 * a}
              height="32"
              fill={tokenColours[id]}
              fillOpacity=".6"
            />
            <line x1={x(a)} y1="54" x2={x(a)} y2="98" stroke="#fff" strokeWidth="2" />
            <T x={Math.min(300, Math.max(60, x(a)))} y={46} anchor="middle">
              a = {fmt(a)}
            </T>
            <path d={`M${x(u)} 100l-6 12h12z`} fill="#fff" />
            <T x={Math.min(300, Math.max(60, x(u)))} y={132} anchor="middle">
              u = {fmt(u)}
            </T>
          </>
        )}
        {a === null && (
          <T x={180} y={81} anchor="middle">
            q = 0: never proposed
          </T>
        )}
        <T x={30} y={152} anchor="middle">
          0
        </T>
        <T x={330} y={152} anchor="middle">
          1
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setPreset('overlap');
          setId('0');
          setU(0.3);
        }}
      >
        <Preset value={preset} onChange={setPreset} />
        <Select
          label="Proposed token"
          value={id}
          onChange={setId}
          options={tokenNames.map((n, i) => [String(i), n])}
        />
        <Slider
          label="Acceptance uniform"
          value={u}
          max={0.99}
          onChange={setU}
          disabled={a === null}
        />
      </Controls>
      <Readout>
        {a === null
          ? 'Unavailable proposal: q is zero, so a valid categorical sampler cannot propose this ID.'
          : u < a
            ? 'Accept: u is strictly below the threshold.'
            : 'Reject: u is at or above the threshold.'}{' '}
        {a === 0 ? 'Even u = 0 rejects.' : ''}
      </Readout>
    </Figure>
  );
}
export function ResidualRouting() {
  const [preset, setPreset] = useState('overlap');
  const m = mass(policies[preset].p, policies[preset].q);
  return (
    <Figure id="D09" label="Route rejected mass into target deficits">
      <Drawing
        height={200}
        label="Rejected event branches into each positive deficit, then normalizes"
      >
        <Box
          x={105}
          y={8}
          w={150}
          h={36}
          label={`rejected ${fmt(m.rejected)}`}
          colour={draftColour}
        />
        {m.deficit.map((v, i) => {
          const cx = 60 + i * 120;
          return (
            <g key={i}>
              <Wire x1={180} y1={44} x2={cx} y2={88} colour={tokenColours[i]} dashed={v === 0} />
              <Box
                x={cx - 54}
                y={90}
                w={108}
                h={46}
                size={14}
                label={[`${tokenNames[i]} deficit`, fmt(v)]}
                colour={tokenColours[i]}
              />
              <Wire
                x1={cx}
                y1={136}
                x2={cx}
                y2={160}
                colour={tokenColours[i]}
                dashed={m.repair === null}
              />
              <T x={cx} y={184} anchor="middle">
                {m.repair ? `r = ${fmt(m.repair[i])}` : 'unreachable'}
              </T>
            </g>
          );
        })}
      </Drawing>
      <Controls reset={() => setPreset('overlap')}>
        <Preset value={preset} onChange={setPreset} />
      </Controls>
      <Readout>
        {m.repair
          ? `Conditional repair r = ${vector(m.repair)}. Multiplying by rejection mass ${fmt(m.rejected)} returns the unconditional deficits.`
          : 'p = q: no rejection can occur. The zero-denominator residual is an unreachable branch, not a uniform distribution.'}
      </Readout>
    </Figure>
  );
}
export function MassRecovery() {
  const [preset, setPreset] = useState('overlap'),
    [selected, setSelected] = useState('1');
  const m = mass(policies[preset].p, policies[preset].q);
  const x = (v) => 30 + 240 * v;
  return (
    <Figure id="D10" label="Accepted and repaired mass recover the target">
      <Drawing height={222} label="Stacked unconditional masses share a probability axis">
        <T x={4} y={16}>
          Solid: accepted · outline: repaired · sum = p
        </T>
        {tokenNames.map((n, i) => (
          <g key={i}>
            {Number(selected) === i && (
              <rect x="2" y={26 + i * 56} width="356" height="44" fill="none" stroke="#fff" />
            )}
            <T x={8} y={54 + i * 56} size={16} fill={tokenColours[i]}>
              {n}
            </T>
            <rect
              x="30"
              y={34 + i * 56}
              width={240 * m.common[i]}
              height="28"
              fill={tokenColours[i]}
              fillOpacity=".65"
            />
            {m.deficit[i] > 0 && (
              <rect
                x={x(m.common[i])}
                y={34 + i * 56}
                width={240 * m.deficit[i]}
                height="28"
                fill="none"
                stroke={tokenColours[i]}
                strokeWidth="2"
              />
            )}
            <T x={284} y={54 + i * 56}>
              p = {fmt(m.p[i])}
            </T>
          </g>
        ))}
        <line x1="30" y1="196" x2="270" y2="196" stroke="#999" />
        {[0, 0.5, 1].map((v) => (
          <T key={v} x={x(v)} y={214} anchor="middle">
            {v}
          </T>
        ))}
      </Drawing>
      <Controls
        reset={() => {
          setPreset('overlap');
          setSelected('1');
        }}
      >
        <Preset value={preset} onChange={setPreset} />
        <Select
          label="Track token"
          value={selected}
          onChange={setSelected}
          options={tokenNames.map((n, i) => [String(i), n])}
        />
      </Controls>
      <Readout>
        {tokenNames[selected]}: accepted {fmt(m.common[selected])} + unconditional repaired{' '}
        {fmt(m.deficit[selected])} = target {fmt(m.p[selected])}. The proof includes target-only
        support.
      </Readout>
    </Figure>
  );
}
export function PrefixFork() {
  const [depth, setDepth] = useState('1');
  const rejected = Number(depth) < 3;
  return (
    <Figure id="D11" label="Rejection changes the subsequent conditional prefix">
      <Drawing
        height={258}
        label="Old draft continuation and repaired branch remain visibly distinct"
      >
        <Box
          x={80}
          y={8}
          w={200}
          h={34}
          label={`committed h + ${depth} kept`}
          colour={targetColour}
        />
        <Wire x1={150} y1={42} x2={90} y2={78} colour={tokenColours[1]} />
        <Box
          x={10}
          y={80}
          w={160}
          h={34}
          label="proposal B"
          colour={tokenColours[1]}
          dashed={rejected}
        />
        <Wire x1={90} y1={114} x2={90} y2={146} colour={draftColour} dashed={rejected} />
        <Box
          x={10}
          y={148}
          w={160}
          h={34}
          size={14}
          label="old A: q(A | h, B)"
          colour={tokenColours[0]}
          dashed={rejected}
        />
        <T x={10} y={206}>
          {rejected ? 'rejected: discard A' : 'no rejection: valid'}
        </T>
        {rejected && (
          <>
            <Wire x1={210} y1={42} x2={270} y2={78} colour={tokenColours[2]} />
            <Box x={190} y={80} w={160} h={34} label="repair C" colour={tokenColours[2]} />
            <Wire x1={270} y1={114} x2={270} y2={146} colour={targetColour} />
            <Box
              x={190}
              y={148}
              w={160}
              h={34}
              size={14}
              label="new q(· | h, C)"
              colour={targetColour}
            />
            <T x={190} y={206}>
              recompute from C
            </T>
            <T x={10} y={244}>
              The old A probability belongs to the B history.
            </T>
          </>
        )}
      </Drawing>
      <Controls reset={() => setDepth('1')}>
        <Select
          label="Accepted before rejection"
          value={depth}
          onChange={setDepth}
          options={[
            ['0', '0 kept'],
            ['1', '1 kept'],
            ['2', '2 kept'],
            ['3', 'All 3 accepted'],
          ]}
        />
      </Controls>
      <Readout>
        {rejected
          ? `After ${depth} accepted candidates, the next proposal fails. A later score must be conditioned on the repaired branch.`
          : 'All three candidates pass; no history fork is introduced. The target may supply a bonus.'}
      </Readout>
    </Figure>
  );
}
export function SequenceLaw() {
  const [k, setK] = useState('2'),
    [chosen, setChosen] = useState('0,1,2');
  const baseline = terminalLaw(),
    actual = terminalLaw(Number(k));
  const row = actual.find((r) => r.ids.join(',') === chosen);
  const prefixes = chosen.split(',').map(Number),
    contexts = prefixes.map((id, i) => ({ id, p: conditional(prefixes.slice(0, i))[id] }));
  const contributions = [];
  roundLaw([], 3, Number(k), contributions);
  const contributing = contributions
    .filter((r) => r.ids.every((id, i) => prefixes[i] === id))
    .map((r) => {
      const continuation = prefixes
        .slice(r.ids.length)
        .reduce((value, id, i) => value * conditional(prefixes.slice(0, r.ids.length + i))[id], 1);
      return { ...r, continuation, terminalMass: r.probability * continuation };
    });
  const pathName = (ids) => ids.map((id) => finiteNames[id]).join(' → ');
  const bottom = 8 + contexts.length * 62 + 34;
  return (
    <Figure id="D12" label="Complete finite terminal sequence law">
      <Drawing height={366} label="Selected terminal path multiplies actual context probabilities">
        <Box x={40} y={8} w={110} h={34} label="prefix ∅" />
        {contexts.map((c, i) => (
          <g key={i}>
            <Wire x1={95} y1={42 + i * 62} x2={95} y2={68 + i * 62} colour={tokenColours[c.id]} />
            <T x={110} y={61 + i * 62}>
              p = {fmt(c.p)}
            </T>
            <Box
              x={40}
              y={70 + i * 62}
              w={110}
              h={34}
              label={finiteNames[c.id]}
              colour={tokenColours[c.id]}
            />
          </g>
        ))}
        <T x={4} y={bottom + 22}>
          Terminal mass:
        </T>
        <T x={4} y={bottom + 42}>
          {contexts.map((c) => fmt(c.p)).join(' × ')} = {fmt(row?.probability)}
        </T>
        <T x={4} y={338}>
          EOS ends a path immediately; every
        </T>
        <T x={4} y={356}>
          other path stops at three outputs.
        </T>
      </Drawing>
      <Controls reset={() => setChosen('0,1,2')}>
        <Select
          label="Trace terminal path"
          value={chosen}
          onChange={setChosen}
          options={actual.map((r) => [r.ids.join(','), pathName(r.ids)])}
        />
      </Controls>
      <Readout>
        Path {pathName(prefixes)}: the first-round events below sum to{' '}
        {fmt(contributing.reduce((sum, r) => sum + r.terminalMass, 0))}, the direct target mass.
      </Readout>
      <Table
        caption
        label="First-round events that lead to the selected path"
        headers={[
          'Proposed IDs',
          'Proposal probability',
          'Acceptance / repair event',
          'Round emission',
          'Round mass',
          'Target continuation',
          'Terminal contribution',
        ]}
        rows={contributing.map((r) => [
          pathName(r.proposal) || 'none',
          fmt(r.proposalMass),
          r.event,
          pathName(r.ids),
          fmt(r.probability),
          fmt(r.continuation),
          fmt(r.terminalMass),
        ])}
      />
      <Controls reset={() => setK('2')}>
        <Select
          label="Lookahead K"
          value={k}
          onChange={setK}
          options={['0', '1', '2'].map((x) => [x, x])}
        />
      </Controls>
      <Table
        caption
        label={`All 15 terminal paths, direct target versus speculative rounds with K = ${k}`}
        headers={['Terminal IDs', 'Direct target', 'Speculative', 'Difference']}
        rows={actual.map((r, i) => [
          pathName(r.ids),
          fmt(baseline[i].probability),
          fmt(r.probability),
          fmt(
            Math.abs(r.probability - baseline[i].probability) < 1e-12
              ? 0
              : r.probability - baseline[i].probability,
          ),
        ])}
      />
      <p className="speculative-note">
        Each event multiplies its round mass by the remaining target conditional probabilities;
        later rounds preserve those same conditionals. Browser arithmetic is floating point; the
        complete Python program enumerates exact fractions.
      </p>
      <Table
        caption
        label="Separate deliberately stale-history counterexample, horizon two"
        headers={['Path', 'Correct mass', 'Wrong stale-target mass']}
        rows={[
          ['A A', 0.1, 0.16],
          ['A B', 0.25, 0.13],
          ['A EOS', 0.15, 0.21],
        ]}
      />
    </Figure>
  );
}
export function SupportCases() {
  const [choice, setChoice] = useState('targetOnly');
  const invalid = choice === 'invalid';
  const pair = invalid ? null : policies[choice];
  return (
    <Figure id="D13" label="Target and proposal support">
      <Drawing height={256} label="Support membership separates proposal acceptance and repair">
        <rect
          x="8"
          y="40"
          width="200"
          height="124"
          rx="45"
          fill="none"
          stroke={targetColour}
          strokeWidth="2"
        />
        <rect
          x="152"
          y="40"
          width="200"
          height="124"
          rx="45"
          fill="none"
          stroke={draftColour}
          strokeWidth="2"
        />
        <T x={12} y={28} fill={targetColour}>
          target p &gt; 0
        </T>
        <T x={350} y={28} anchor="end" fill={draftColour}>
          proposal q &gt; 0
        </T>
        <T x={10} y={192}>
          absent from both:
        </T>
        {pair &&
          tokenNames.map((n, i) => {
            const absent = !(pair.p[i] > 0) && !(pair.q[i] > 0);
            const x = absent
              ? 150 + i * 26
              : pair.p[i] > 0 && pair.q[i] > 0
                ? 180
                : pair.p[i] > 0
                  ? 80
                  : 280;
            return (
              <T
                key={i}
                x={x}
                y={absent ? 192 : 78 + i * 32}
                anchor="middle"
                size={20}
                fill={tokenColours[i]}
              >
                {n}
              </T>
            );
          })}
        <T x={4} y={226}>
          p-only → repair · q-only → reject
        </T>
        <T x={4} y={246}>
          common → accept some or all · absent → no mass
        </T>
      </Drawing>
      <Controls reset={() => setChoice('targetOnly')}>
        <Select
          label="Support case"
          value={choice}
          onChange={setChoice}
          options={[...presetOptions, ['invalid', 'All-zero rows']]}
        />
      </Controls>
      {invalid ? (
        <Readout role="alert">
          Invalid all-zero rows: no probability distribution exists. Normalization is refused.
        </Readout>
      ) : (
        <Table
          headers={['Token', 'p', 'q', 'Role']}
          rows={tokenNames.map((n, i) => [
            n,
            pair.p[i],
            pair.q[i],
            pair.p[i] && pair.q[i]
              ? 'common'
              : pair.p[i]
                ? 'target only'
                : pair.q[i]
                  ? 'proposal only'
                  : 'absent',
          ])}
        />
      )}
    </Figure>
  );
}
export function ProcessedPolicy() {
  const [temperature, setTemperature] = useState('1'),
    [cut, setCut] = useState('2');
  const p = processed([6, 3, 1], Number(temperature), Number(cut)),
    q = [0.2, 0.3, 0.5],
    correct = mass(p, q);
  const stale = [0.6, 0.3, 0.1];
  const accepted = q.map((v, i) => v * Math.min(1, p[i] / stale[i]));
  const reject = 1 - accepted.reduce((a, b) => a + b, 0);
  const wrongRepair = mass(p, stale).repair;
  const wrong = wrongRepair ? accepted.map((v, i) => v + reject * wrongRepair[i]) : accepted;
  return (
    <Figure id="D14" label="Use actual processed probability rows">
      <Drawing
        height={244}
        label="Raw scores become declared sampling probabilities before verification"
      >
        {[
          ['scores log 6, log 3, log 1', '#ccc'],
          [`temperature ${temperature}`, '#ccc'],
          [`keep top ${cut}`, '#ccc'],
          ['normalize → target p', targetColour],
        ].map(([text, colour], i) => (
          <g key={i}>
            {i > 0 && <Wire x1={180} y1={i * 50 - 10} x2={180} y2={i * 50 + 6} />}
            <Box x={60} y={8 + i * 50} w={240} h={32} size={14} label={text} colour={colour} />
          </g>
        ))}
        <T x={4} y={218}>
          The draft samples q = (0.2, 0.3, 0.5); the
        </T>
        <T x={4} y={236}>
          ratio must use that exact row.
        </T>
      </Drawing>
      <SeriesBars
        label="Processed desired p and the correct repaired output law"
        series={[
          { tag: 'p', values: p },
          { tag: 'output', values: correct.final, opacity: 0.35 },
        ]}
      />
      <Controls
        reset={() => {
          setTemperature('1');
          setCut('2');
        }}
      >
        <Select
          label="Target temperature"
          value={temperature}
          onChange={setTemperature}
          options={[
            ['.5', '0.5'],
            ['1', '1'],
            ['2', '2'],
          ]}
        />
        <Select
          label="Target top-k"
          value={cut}
          onChange={setCut}
          options={['1', '2', '3'].map((x) => [x, x])}
        />
      </Controls>
      <Readout>
        Correct repair r = {vector(correct.repair)}. The wrong branch divides by stale q while
        proposals actually follow q; its total variation error is{' '}
        {fmt(wrong.reduce((sum, v, i) => sum + Math.abs(v - p[i]), 0) / 2)}.
      </Readout>
      <Table
        headers={['Token', 'Actual q', 'Wrong stale q', 'Wrong output mass']}
        rows={tokenNames.map((n, i) => [n, q[i], stale[i], fmt(wrong[i])])}
      />
    </Figure>
  );
}
