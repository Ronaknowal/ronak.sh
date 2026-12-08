import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Readout,
  Table,
  Tokens,
  Drawing,
  Wire,
  Box,
  T,
  Code,
  Evidence,
  tokenColours,
  targetColour,
  draftColour,
  fmt,
  vector,
} from './SpeculativeElements.jsx';
import { mass, threshold } from '../../data/speculative-decoding-models.js';

const treeTokens = [2, 5, 8, 9],
  paths = [[0], [1], [0, 2], [1, 3]],
  boxes = [
    [20, 60],
    [190, 60],
    [20, 140],
    [190, 140],
  ];
const keyNames = ['p0', 'p1', 'p2', 'n0', 'n1', 'n2', 'n3'];
export function TreeAttention() {
  const [node, setNode] = useState('2');
  const selected = Number(node),
    allowed = [0, 1, 2, ...paths[selected].map((i) => i + 3)];
  return (
    <Figure id="D23" label="Packed tree attention preserves each ancestor path">
      <Drawing
        height={430}
        label="Four candidate nodes share a prefix; the mask lets each node read only its own path"
      >
        <Box x={105} y={8} w={150} h={32} label="prompt [1, 4, 7]" colour={targetColour} />
        {boxes.map(([x, y], i) => (
          <g key={i}>
            <Wire
              x1={i < 2 ? 180 : boxes[i - 2][0] + 75}
              y1={i < 2 ? 40 : 106}
              x2={x + 75}
              y2={y}
              colour={tokenColours[i % 3]}
            />
            <Box
              x={x}
              y={y}
              w={150}
              h={46}
              size={14}
              label={[`node ${i}: token ${treeTokens[i]}`, `position ${i < 2 ? 3 : 4}`]}
              colour={tokenColours[i % 3]}
              selected={selected === i}
            />
          </g>
        ))}
        <T x={4} y={212}>
          Selected path: prompt → {paths[selected].map((i) => treeTokens[i]).join(' → ')}
        </T>
        <T x={4} y={250}>
          Packed mask (rows: queries; p = prompt key,
        </T>
        <T x={4} y={268}>
          n = node key; filled = may attend)
        </T>
        {keyNames.map((k, j) => (
          <T key={k} x={100 + j * 36} y={292} anchor="middle">
            {k}
          </T>
        ))}
        {paths.map((path, i) => (
          <g key={i}>
            <T x={4} y={321 + i * 34} fill={i === selected ? '#fff' : '#ccc'}>
              node {i}
            </T>
            {keyNames.map((k, j) => {
              const ok = j < 3 || path.includes(j - 3);
              return (
                <g key={k}>
                  <rect
                    x={86 + j * 36}
                    y={302 + i * 34}
                    width="28"
                    height="28"
                    fill={ok ? targetColour : '#191919'}
                    fillOpacity={ok ? 0.4 : 1}
                    stroke={i === selected ? '#fff' : '#666'}
                    strokeWidth={i === selected ? 2 : 1}
                  />
                  {!ok && (
                    <path
                      d={`M${95 + j * 36} ${311 + i * 34}l10 10m0 -10l-10 10`}
                      stroke="#999"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
          </g>
        ))}
      </Drawing>
      <Controls reset={() => setNode('2')}>
        <Select
          label="Select node/path"
          value={node}
          onChange={setNode}
          options={treeTokens.map((t, i) => [String(i), `node ${i}, token ${t}`])}
        />
      </Controls>
      <Readout>
        Selected node {selected} can read packed keys {allowed.join(', ')}. Packed array index is
        not logical depth; sibling roots both occupy absolute position 3.
      </Readout>
      <Evidence>
        {(data) => {
          const record = data.journal_evidence.tree.find((r) => r.event === 'packed-tree');
          // The packed tensor starts with three prompt rows, then four tree nodes.
          const logits = record?.logits?.[3 + selected];
          return logits ? (
            <Table
              caption
              label="Saved FP64 target score row after this node's actual path"
              headers={['Vocabulary ID', 'Next-token logit']}
              rows={logits.map((v, i) => [i, fmt(v, 7)])}
            />
          ) : (
            <p>The saved node-score record is unavailable.</p>
          );
        }}
      </Evidence>
    </Figure>
  );
}
export function GreedyTraversal() {
  const [mode, setMode] = useState('match');
  const firstPresent = mode !== 'missing',
    emitted = firstPresent ? [0, 1, 2] : [0];
  return (
    <Figure id="D24" label="Greedy target traversal through a candidate tree">
      <Drawing
        height={330}
        label="Target argmax follows matching children and stops when the selected ID is absent"
      >
        <Box x={130} y={8} w={100} h={34} label="prefix h" />
        <Wire x1={160} y1={42} x2={95} y2={70} colour={tokenColours[0]} dashed={!firstPresent} />
        <Wire x1={200} y1={42} x2={265} y2={70} colour={tokenColours[1]} />
        <Box
          x={20}
          y={70}
          w={150}
          h={34}
          label={firstPresent ? 'child A' : 'A absent'}
          colour={tokenColours[0]}
          selected={firstPresent}
          dashed={!firstPresent}
        />
        <Box
          x={190}
          y={70}
          w={150}
          h={34}
          label="child B (unused)"
          size={14}
          colour={tokenColours[1]}
        />
        <Wire x1={95} y1={104} x2={95} y2={150} colour={tokenColours[1]} dashed={!firstPresent} />
        <Box
          x={20}
          y={150}
          w={150}
          h={34}
          label="child B"
          colour={tokenColours[1]}
          selected={firstPresent}
          dashed={!firstPresent}
        />
        <Wire x1={95} y1={184} x2={95} y2={230} colour={tokenColours[2]} dashed={!firstPresent} />
        <Box x={20} y={230} w={150} h={34} label="C absent" colour={tokenColours[2]} dashed />
        <T x={190} y={132}>
          1. target chooses A
        </T>
        <T x={190} y={172}>
          2. then B
        </T>
        <T x={190} y={252}>
          3. then C: emit, stop
        </T>
        <T x={4} y={300}>
          The unused B branch stays visible; its depth
        </T>
        <T x={4} y={318}>
          does not override the target&apos;s choice.
        </T>
      </Drawing>
      <Controls reset={() => setMode('match')}>
        <Select
          label="Tree/target case"
          value={mode}
          onChange={setMode}
          options={[
            ['match', 'A child present'],
            ['missing', 'A child missing'],
            ['tie', 'A/B target tie'],
          ]}
        />
      </Controls>
      <Readout>
        {mode === 'tie' ? 'Target scores tie A and B; the stated lowest-ID rule selects A. ' : ''}
        {firstPresent
          ? 'A and B are verified child matches. Emit C at the first absent child and finish the round.'
          : 'No A child exists: emit target A and finish immediately.'}
      </Readout>
      <Tokens ids={emitted} />
      <p className="speculative-note">
        This constructed greedy path is not beam search or stochastic longest-path selection.
      </p>
    </Figure>
  );
}
export function TwoProposals() {
  const [first, setFirst] = useState('1'),
    [second, setSecond] = useState('1'),
    [u, setU] = useState(0.8);
  const p = [0.7, 0.3],
    q = [0.4, 0.6],
    a = threshold(p, q, Number(first)),
    accepted = u < a,
    residual = mass(p, q).repair;
  const secondAlpha = threshold(residual, q, Number(second)),
    secondAccepted = 0.8 < secondAlpha;
  const output = accepted ? Number(first) : secondAccepted ? Number(second) : 0;
  return (
    <Figure id="D25" label="Update the residual between stochastic proposals">
      <Drawing
        height={304}
        label="A rejected first q draw changes the desired row before the second q draw"
      >
        <Box x={60} y={8} w={240} h={34} label="desired p = (0.7, 0.3)" colour={targetColour} />
        <Wire x1={180} y1={42} x2={180} y2={58} />
        <Box
          x={60}
          y={58}
          w={240}
          h={34}
          label={`q draw 1: ${['A', 'B'][first]}`}
          colour={tokenColours[first]}
        />
        <T x={180} y={116} anchor="middle">
          a₁ = {fmt(a)}; u₁ = {fmt(u)}
        </T>
        <Wire x1={180} y1={124} x2={180} y2={144} colour={accepted ? targetColour : draftColour} />
        {accepted ? (
          <Box
            x={60}
            y={146}
            w={240}
            h={34}
            label={`accept ${['A', 'B'][first]}; stop`}
            colour={tokenColours[first]}
          />
        ) : (
          <>
            <Box
              x={60}
              y={146}
              w={240}
              h={34}
              label="new desired r₁ = (1, 0)"
              colour={targetColour}
            />
            <Wire x1={180} y1={180} x2={180} y2={204} />
            <Box
              x={60}
              y={206}
              w={240}
              h={34}
              label={`q draw 2: ${['A', 'B'][second]}`}
              colour={tokenColours[second]}
            />
            <T x={180} y={264} anchor="middle">
              a₂ = {fmt(secondAlpha)}; fixed u₂ = 0.8
            </T>
            <T x={180} y={290} anchor="middle" weight={600}>
              {secondAccepted ? '→ accept A' : '→ repair A'}
            </T>
          </>
        )}
      </Drawing>
      <Controls
        reset={() => {
          setFirst('1');
          setSecond('1');
          setU(0.8);
        }}
      >
        <Select
          label="First q proposal"
          value={first}
          onChange={setFirst}
          options={[
            ['0', 'A'],
            ['1', 'B'],
          ]}
        />
        <Slider
          label="First acceptance uniform"
          value={u}
          max={0.99}
          onChange={setU}
          disabled={first === '0'}
        />
        <Select
          label="Second q proposal"
          value={second}
          onChange={setSecond}
          options={[
            ['0', 'A'],
            ['1', 'B'],
          ]}
          disabled={accepted}
        />
      </Controls>
      <Readout>
        Emitted {['A', 'B'][output]}.{' '}
        {accepted
          ? 'First acceptance short-circuits the second proposal.'
          : `After first rejection, the second desired row is ${vector(residual)}, not p itself.`}
      </Readout>
      <Table
        caption
        label="Exact binary masses from the finite enumeration"
        headers={['Output', 'Correct sequential residual law', 'Biased preferred accepted ID']}
        rows={[
          ['A', 0.7, 0.703],
          ['B', 0.3, 0.297],
        ]}
      />
    </Figure>
  );
}
export function MedusaHeads() {
  const [mode, setMode] = useState('frozen');
  return (
    <Figure id="D26" label="Residual proposal heads and gradient ownership">
      <Drawing
        height={350}
        label="One backbone state branches into three independent residual heads and shifted losses"
      >
        <Box x={105} y={8} w={150} h={34} label="backbone hₜ" colour={targetColour} />
        {[1, 2, 3].map((offset, i) => {
          const cx = 60 + i * 120;
          return (
            <g key={offset}>
              <Wire x1={180} y1={42} x2={cx} y2={70} colour={draftColour} />
              <Box
                x={cx - 48}
                y={70}
                w={96}
                h={46}
                size={14}
                label={[`head ${offset}`, `h+SiLU(W${'₀₁₂₃₄₅₆₇₈₉'[offset]}h)`]}
                colour={draftColour}
              />
              <Wire x1={cx} y1={116} x2={cx} y2={150} />
              <Box
                x={cx - 48}
                y={150}
                w={96}
                h={46}
                size={14}
                label={['logits', `for t + ${offset}`]}
                colour={tokenColours[i]}
              />
              <Wire x1={cx} y1={196} x2={cx} y2={230} />
              <Box
                x={cx - 48}
                y={230}
                w={96}
                h={46}
                size={14}
                label={['CE vs', `xₜ₊${'₀₁₂₃₄₅₆₇₈₉'[offset]}`]}
                colour={tokenColours[i]}
              />
              <Wire x1={cx + 54} y1={252} x2={cx + 54} y2={96} colour={tokenColours[2]} dashed />
            </g>
          );
        })}
        <path
          d="M12 93H5V25H103"
          fill="none"
          stroke={tokenColours[2]}
          strokeWidth="3"
          strokeDasharray={mode === 'frozen' ? '2 6' : undefined}
        />
        <T x={4} y={300}>
          Dashed arrows: loss gradient into each head.
        </T>
        <T x={4} y={320}>
          {mode === 'frozen'
            ? 'Dotted path: h detached, no backbone grad.'
            : 'Solid path: the gradient reaches h.'}
        </T>
        <T x={4} y={340}>
          Every head reads the same hₜ.
        </T>
      </Drawing>
      <Controls reset={() => setMode('frozen')}>
        <Select
          label="Training gradient route"
          value={mode}
          onChange={setMode}
          options={[
            ['frozen', 'Frozen backbone'],
            ['joint', 'Joint training'],
          ]}
        />
      </Controls>
      <Evidence>
        {(data) => {
          const row = data.stages.heads.outcomes.find(
            (r) => r.frozen_backbone === (mode === 'frozen'),
          );
          return (
            <>
              <Readout>
                Total initial loss {fmt(row.loss, 9)}. Backbone weight changed:{' '}
                {String(row.changed['backbone.weight'])}; embedding changed:{' '}
                {String(row.changed['embedding.weight'])}.
              </Readout>
              <Table
                caption
                label="Actual constructed one-update diagnostic"
                headers={['Head offset', 'Supervised positions', 'Mean CE']}
                rows={row.heads.map((h) => [h.offset, h.positions, fmt(h.mean_ce, 8)])}
              />
            </>
          );
        }}
      </Evidence>
      <p className="speculative-note">
        One constructed SGD update per mode, not trained Medusa quality. The heads do not consume
        one another&apos;s proposed token. Exact verification is separate; Medusa typical acceptance
        deliberately relaxes the policy and is approximate.
      </p>
    </Figure>
  );
}
export function EagleOne() {
  const [token, setToken] = useState('0');
  const name = ['A', 'B', 'C'][token];
  return (
    <Figure id="D27" label="EAGLE-1 feature and advanced-token dependency">
      <Drawing
        height={392}
        label="The advanced token distinguishes continuations sharing the same prior target feature"
      >
        <Box
          x={10}
          y={8}
          w={165}
          h={46}
          size={14}
          label={['target feature', 'hₜ']}
          colour={targetColour}
        />
        <Box
          x={185}
          y={8}
          w={165}
          h={46}
          size={14}
          label={['embedding of', `selected ${name}`]}
          colour={tokenColours[token]}
        />
        <Wire x1={92} y1={54} x2={148} y2={84} />
        <Wire x1={268} y1={54} x2={212} y2={84} />
        <rect x="150" y="84" width="60" height="70" fill="none" stroke="#ddd" />
        <rect x="156" y="90" width="48" height="27" fill={targetColour} fillOpacity=".5" />
        <rect x="156" y="121" width="48" height="27" fill={tokenColours[token]} fillOpacity=".5" />
        <T x={220} y={124}>
          concatenate
        </T>
        <Wire x1={180} y1={154} x2={180} y2={172} />
        <Box
          x={60}
          y={172}
          w={240}
          h={34}
          size={14}
          label="projection + draft decoder"
          colour={draftColour}
        />
        <Wire x1={140} y1={206} x2={95} y2={232} />
        <Box x={20} y={232} w={150} h={34} size={14} label="predicted hₜ₊₁" colour={draftColour} />
        <Wire x1={170} y1={249} x2={188} y2={249} />
        <Box
          x={190}
          y={232}
          w={160}
          h={34}
          size={14}
          label="frozen LM head"
          colour={targetColour}
        />
        <Wire x1={95} y1={266} x2={95} y2={290} />
        <T x={4} y={308}>
          feature loss against target hₜ₊₁
        </T>
        <Wire x1={270} y1={266} x2={270} y2={316} />
        <T x={356} y={334} anchor="end">
          token loss against xₜ₊₂
        </T>
        <T x={4} y={364}>
          A feature-only comparison removes the
        </T>
        <T x={4} y={382}>
          selected-token input.
        </T>
      </Drawing>
      <Controls reset={() => setToken('0')}>
        <Select
          label="Advanced selected token"
          value={token}
          onChange={setToken}
          options={['A', 'B', 'C'].map((t, i) => [String(i), t])}
        />
      </Controls>
      <Readout>
        Changing the advanced token to {name} changes which conditional future the proposer must
        represent, even with the same hₜ.
      </Readout>
      <p className="speculative-note">
        This is a structural dependency illustration; no fitted local EAGLE feature accuracy is
        assigned.
      </p>
    </Figure>
  );
}
export function EagleThree() {
  const [state, setState] = useState('own');
  const own = state === 'own';
  return (
    <Figure id="D28" label="EAGLE-3 feature fusion and own-state training">
      <Drawing
        height={512}
        label="Three feature taps fuse before two unrolled proposer training steps"
      >
        {[1, 2, 3, 4, 5, 6].map((n, i) => (
          <g key={n}>
            <Box x={10} y={8 + i * 36} w={110} h={28} label={`layer ${n}`} colour={targetColour} />
            {i < 5 && <Wire x1={65} y1={36 + i * 36} x2={65} y2={44 + i * 36} head={5} />}
          </g>
        ))}
        {[0, 2, 5].map((i, j) => (
          <g key={i}>
            <Wire x1={120} y1={22 + i * 36} x2={198} y2={64 + j * 40} colour={tokenColours[j]} />
            <rect
              x="200"
              y={50 + j * 40}
              width="120"
              height="28"
              fill={tokenColours[j]}
              fillOpacity=".35"
              stroke={tokenColours[j]}
            />
            <T x={260} y={69 + j * 40} anchor="middle">
              {['low', 'middle', 'high'][j]}
            </T>
          </g>
        ))}
        <T x={200} y={184}>
          concatenate → project
        </T>
        <Wire x1={260} y1={192} x2={272} y2={248} colour={draftColour} />
        <Box
          x={10}
          y={250}
          w={165}
          h={46}
          size={14}
          label={['advanced token', 'e(xₜ₊₁)']}
          colour={tokenColours[0]}
        />
        <Wire x1={175} y1={273} x2={188} y2={273} />
        <Box
          x={190}
          y={250}
          w={165}
          h={46}
          size={14}
          label={['draft step 1', '→ head → CE']}
          colour={draftColour}
        />
        <Wire
          x1={272}
          y1={296}
          x2={272}
          y2={340}
          colour={own ? draftColour : '#777'}
          dashed={!own}
        />
        <T x={10} y={322}>
          {own ? 'own state feeds step 2' : 'fresh target state at step 2'}
        </T>
        <Box
          x={10}
          y={342}
          w={165}
          h={46}
          size={14}
          label={['advanced token', 'e(xₜ₊₂)']}
          colour={tokenColours[1]}
        />
        <Wire x1={175} y1={365} x2={188} y2={365} />
        <Box
          x={190}
          y={342}
          w={165}
          h={46}
          size={14}
          label={['draft step 2', '→ head → CE']}
          colour={draftColour}
        />
        {!own && (
          <>
            <Box
              x={190}
              y={420}
              w={165}
              h={34}
              size={14}
              label="fresh target state"
              colour={targetColour}
            />
            <Wire x1={272} y1={420} x2={272} y2={390} colour={targetColour} />
          </>
        )}
        <T x={4} y={484}>
          Each step also receives its advanced token;
        </T>
        <T x={4} y={502}>
          token objective, no feature-regression target.
        </T>
      </Drawing>
      <Controls reset={() => setState('own')}>
        <Select
          label="Second training-step state"
          value={state}
          onChange={setState}
          options={[
            ['own', 'Own draft state'],
            ['teacher', 'Fresh target state'],
          ]}
        />
      </Controls>
      <Readout>
        {own
          ? 'Training exposes the draft to its own recursively produced state.'
          : 'Feeding a fresh target state removes the own-state training exposure, although all three taps remain.'}
      </Readout>
      <p className="speculative-note">
        All three target feature taps remain part of the proposer. Proposal training and exact
        verification remain separate claims.
      </p>
    </Figure>
  );
}
export function PromptLookup() {
  const [match, setMatch] = useState('yes'),
    [budget, setBudget] = useState('4');
  const ids = match === 'yes' ? [0, 1, 2, 3, 0, 1] : [0, 1, 2, 3, 4, 5],
    proposes = match === 'yes' && budget !== '1';
  const cx = (i) => 30 + i * 60;
  return (
    <Figure id="D34" label="Copy a prompt continuation and verify it">
      <Drawing
        height={246}
        label="Current suffix matches an earlier token span; only its following IDs are proposed"
      >
        {match === 'yes' && (
          <>
            <path d={`M${cx(4)} 46V32H${cx(0)}V46`} fill="none" stroke="#fff" />
            <T x={180} y={18} anchor="middle">
              suffix AB matches earlier AB
            </T>
          </>
        )}
        {ids.map((id, i) => (
          <g key={i}>
            <Box
              x={cx(i) - 25}
              y={46}
              w={50}
              h={34}
              label={String.fromCharCode(65 + id)}
              colour={tokenColours[id % 3]}
              selected={i >= 4}
            />
            <T x={cx(i)} y={100} anchor="middle">
              pos {i}
            </T>
          </g>
        ))}
        <Wire x1={120} y1={108} x2={120} y2={134} colour={draftColour} dashed={!proposes} />
        <Box
          x={10}
          y={136}
          w={340}
          h={34}
          label={proposes ? 'copied candidates: C, D' : 'no candidate IDs'}
          colour={draftColour}
        />
        <Wire x1={180} y1={170} x2={180} y2={196} />
        <Box
          x={10}
          y={198}
          w={340}
          h={34}
          label={proposes ? 'target verifies candidate rows' : 'one ordinary target step'}
          colour={targetColour}
        />
      </Drawing>
      <Controls
        reset={() => {
          setMatch('yes');
          setBudget('4');
        }}
      >
        <Select
          label="Prompt row"
          value={match}
          onChange={setMatch}
          options={[
            ['yes', 'A B C D A B'],
            ['no', 'A B C D E F'],
          ]}
        />
        <Select
          label="Remaining output slots"
          value={budget}
          onChange={setBudget}
          options={[
            ['1', '1'],
            ['4', '4'],
          ]}
        />
      </Controls>
      <Readout>
        {proposes
          ? 'The proposed C, D IDs come from the earlier continuation. The target still verifies them.'
          : budget === '1'
            ? 'With one output slot left, the reserve-a-bonus convention proposes nothing.'
            : 'No matching suffix: the proposal lane is empty.'}
      </Readout>
      <p className="speculative-note">
        Native prompt lookup supplies no learned q-score tensor; it uses target-choice matching, not
        an invented proposal probability.
      </p>
    </Figure>
  );
}
export function EarlyExit() {
  const [exit, setExit] = useState('4'),
    [trained, setTrained] = useState('yes');
  const e = Number(exit),
    ok = trained === 'yes',
    hy = 64 + (e - 1) * 36;
  return (
    <Figure id="D35" label="A trained early exit uses one model">
      <Drawing
        height={448}
        label="One sequential decoder keeps full-depth verification and lower and upper cache state"
      >
        <Box x={20} y={8} w={150} h={30} label="embedding" colour={targetColour} />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <Wire x1={95} y1={38 + i * 36} x2={95} y2={50 + i * 36} head={5} />
            <Box
              x={20}
              y={50 + i * 36}
              w={150}
              h={28}
              label={`layer ${i + 1}`}
              colour={i < e ? draftColour : targetColour}
              selected={i + 1 === e}
            />
          </g>
        ))}
        <Wire x1={170} y1={hy} x2={198} y2={hy} colour={draftColour} dashed={!ok} />
        <Box
          x={200}
          y={hy - 17}
          w={150}
          h={34}
          size={14}
          label={ok ? 'shared head → ID' : 'no trained exit'}
          colour={draftColour}
          dashed={!ok}
        />
        {ok && (
          <path
            d={`M275 ${hy + 17}V342H8V23H18`}
            fill="none"
            stroke={draftColour}
            strokeDasharray="5 4"
            strokeWidth="1.6"
          />
        )}
        <T x={4} y={366}>
          Amber: layers 1–{e} propose; their K/V is
        </T>
        <T x={4} y={384}>
          the lower-layer cache.{ok ? ' Dashed: each draft' : ''}
        </T>
        <T x={4} y={402}>
          {ok ? 'ID feeds the next shallow step. Blue: all' : 'Blue: all'}
        </T>
        <T x={4} y={420}>
          layers restore full depth to verify the
        </T>
        <T x={4} y={438}>
          known candidate IDs.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setExit('4');
          setTrained('yes');
        }}
      >
        <Select
          label="Illustrated exit boundary"
          value={exit}
          onChange={setExit}
          options={['2', '4', '6'].map((x) => [x, x])}
        />
        <Select
          label="Checkpoint condition"
          value={trained}
          onChange={setTrained}
          options={[
            ['yes', 'Trained exit'],
            ['no', 'Arbitrary layer'],
          ]}
        />
      </Controls>
      <Readout>
        {ok ? (
          <>
            Illustrated trained exit e = {exit}. The ordinary optional call uses{' '}
            <Code>assistant_early_exit</Code>; a qualified LayerSkip checkpoint is required.
          </>
        ) : (
          'Unavailable: arbitrary intermediate layers do not supply qualified trained exit logits.'
        )}
      </Readout>
      <p className="speculative-note">
        One model shares weights; this diagram does not claim the pinned library avoids every
        repeated activation or byte. The local Pythia experiment uses a separate draft instead.
      </p>
    </Figure>
  );
}
export function CheckpointMtp() {
  const [selected, setSelected] = useState('1'),
    [supported, setSupported] = useState('yes');
  const ok = supported === 'yes';
  return (
    <Figure id="D36" label="Sequential checkpoint-trained MTP modules">
      <Drawing
        height={452}
        label="Each trained module consumes both the previous state and the advanced token embedding"
      >
        <Box x={4} y={8} w={150} h={34} label="main state hₜ" colour={targetColour} />
        <path d="M12 42V153H14" fill="none" stroke={targetColour} strokeWidth="1.6" />
        <path d="M20 153l-7 -4v8z" fill={targetColour} />
        {[0, 1].map((i) => {
          const x = i ? 210 : 20,
            w = 150;
          return (
            <g key={i}>
              <Box
                x={x}
                y={60}
                w={w}
                h={46}
                size={14}
                label={
                  i ? ['embedding of xₜ₊₂', 'chosen by head 1'] : ['shared embedding', 'of xₜ₊₁']
                }
                colour={tokenColours[i]}
              />
              <Wire x1={x + 75} y1={106} x2={x + 75} y2={130} />
              <Box
                x={x}
                y={130}
                w={w}
                h={46}
                size={14}
                label={['norms → concat', '→ projection']}
                colour={draftColour}
              />
              <Wire x1={x + 75} y1={176} x2={x + 75} y2={200} />
              <Box
                x={x}
                y={200}
                w={w}
                h={46}
                size={14}
                label={[`trained MTP ${i + 1}`, ok ? 'module' : 'weights absent']}
                colour={draftColour}
                selected={Number(selected) === i + 1}
                dashed={!ok}
              />
              <Wire x1={x + 75} y1={246} x2={x + 75} y2={270} />
              <Box
                x={x}
                y={270}
                w={w}
                h={46}
                size={14}
                label={['shared head', `→ xₜ₊${'₀₁₂₃₄₅₆₇₈₉'[i + 2]}`]}
                colour={targetColour}
              />
            </g>
          );
        })}
        <path d="M170 223H190V153H202" fill="none" stroke={draftColour} strokeWidth="2" />
        <path d="M209 153l-7 -4v8z" fill={draftColour} />
        <Wire x1={285} y1={316} x2={285} y2={348} />
        <Box
          x={4}
          y={350}
          w={352}
          h={46}
          size={14}
          label={['main verifier: accept a prefix, or crop', 'and rebuild after a rejection']}
          colour={targetColour}
        />
        <T x={4} y={424} fill={draftColour}>
          Amber line: module 1 state → module 2
        </T>
        <T x={4} y={444}>
          Module 2 also embeds head 1&apos;s token.
        </T>
      </Drawing>
      <Controls
        reset={() => {
          setSelected('1');
          setSupported('yes');
        }}
      >
        <Select
          label="Highlight module"
          value={selected}
          onChange={setSelected}
          options={[
            ['1', '1'],
            ['2', '2'],
          ]}
        />
        <Select
          label="Checkpoint support"
          value={supported}
          onChange={setSupported}
          options={[
            ['yes', 'Trained MTP'],
            ['no', 'No MTP weights'],
          ]}
        />
      </Controls>
      <Readout>
        {ok ? (
          <>
            Module {selected} selected. The checkpoint must contain supported trained MTP weights
            and its resolved <Code>num_mtp_layers</Code> configuration.
          </>
        ) : (
          'Unavailable: a positive layer count or random extra heads cannot substitute for trained supported MTP weights.'
        )}
      </Readout>
      <p className="speculative-note">
        Unlike independent Medusa heads, module 2 consumes the previous module state and the
        advanced token. No large-checkpoint MTP run was performed.
      </p>
    </Figure>
  );
}
