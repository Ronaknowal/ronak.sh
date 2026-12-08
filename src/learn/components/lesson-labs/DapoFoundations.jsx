import React, { useState } from 'react';
import {
  Local,
  Figure,
  Controls,
  Select,
  NumberField,
  Table,
  Identity,
  Strip,
  Arrow,
  Bars,
  Canvas,
  Label,
  Pointer,
  Box,
  boxSize,
  textWidth,
  colours,
  ink,
  fmt,
} from './DapoElements.jsx';
import { TensorUpdate } from './DapoTensor.jsx';
import { groupStatistics, lengthPenalty } from '../../data/dapo-models.js';

const responseTokens = [['13'], ['twelve', 'is', 'the answer'], ['12'], ['7', '+5', '=', '12']];
const letter = (index) => String.fromCharCode(65 + index);

export function AnswerPaths() {
  const [selected, setSelected] = useState(0);
  const layout = (width, fs) => {
    const rowH = 2.9 * fs;
    const top = 2.6 * fs;
    const trunkX = 0.9 * fs;
    const startX = 3.2 * fs;
    const gap = 0.9 * fs;
    const rows = responseTokens.map((tokens, row) => {
      const y = top + row * rowH + 1.4 * fs;
      let x = startX + 0.6 * fs;
      const placed = tokens.map((token) => {
        const item = { token, x };
        x += textWidth(token, fs) + gap;
        return item;
      });
      return { y, placed, end: x - gap };
    });
    const leafX = Math.max(...rows.map((r) => r.end)) + 1.2 * fs;
    const mid = (rows[1].y + rows[2].y) / 2;
    return { rows, leafX, trunkX, startX, mid, height: top + 4 * rowH + 0.6 * fs };
  };
  return (
    <Figure id="D01" label="A shared prefix branches into four sampled responses">
      <Canvas
        label="Prompt 7 plus 5 branches into four sampled token sequences; the selected path is drawn thicker"
        layout={layout}
      >
        {({ rows, leafX, trunkX, startX, mid, fs }) => (
          <g>
            <Label x={0} y={1.1 * fs}>
              Prompt: 7 + 5?
            </Label>
            <path d={`M${trunkX} ${1.6 * fs}V${mid}`} stroke="#aaa" strokeWidth="2" fill="none" />
            {rows.map(({ y, placed, end }, row) => (
              <g key={row}>
                <path
                  d={`M${trunkX} ${mid}L${startX} ${y}H${end}`}
                  stroke={colours[row]}
                  fill="none"
                  strokeWidth={selected === row ? 4.5 : 2}
                />
                {placed.map(({ token, x }, column) => (
                  <g key={column}>
                    <circle cx={x + 4} cy={y} r="4.5" fill={colours[row]} />
                    <Label x={x} y={y - 0.75 * fs} fill={colours[row]}>
                      {token}
                    </Label>
                  </g>
                ))}
                <Label x={leafX} y={y + 0.35 * fs} fill={colours[row]} weight={selected === row ? 700 : 400}>
                  {letter(row)}: {row >= 2 ? '+1' : '−1'}
                </Label>
              </g>
            ))}
          </g>
        )}
      </Canvas>
      <Controls reset={() => setSelected(0)}>
        <Select
          label="Trace response"
          value={selected}
          onChange={(v) => setSelected(Number(v))}
          options={['A', 'B', 'C', 'D'].map((id, i) => [i, id])}
        />
      </Controls>
      <p>
        <Identity index={selected}>Response {letter(selected)}</Identity>: each token is chosen
        given the prompt and every earlier token on its path.{' '}
        {selected === 0
          ? 'Wrong integer 13.'
          : selected === 1
            ? 'Malformed for this exact integer checker, despite its understandable wording.'
            : 'Checked final integer 12.'}{' '}
        The token boundaries are chosen for illustration, not produced by a tokenizer.
      </p>
    </Figure>
  );
}
export function RewardToUpdate() {
  const [reward, setReward] = useState(-1);
  const rewards = [-1, reward, 1, 1];
  const stats = groupStatistics(rewards);
  const rows = rewards.map((r, i) => ({
    id: letter(i),
    colour: i,
    adv: fmt(stats.advantages[i], 3),
    cells: responseTokens[i].map((token) => ({ text: token, kind: 'token' })),
  }));
  return (
    <Figure
      id="D02"
      label="The same responses become coefficients, token losses and a parameter update"
    >
      <p className="dapo-key">
        <span>Grey q: prompt context</span>
        <span>Box left of each row: that response's coefficient</span>
        <span>Σ / Z: sum of selected token terms over their count</span>
        <span style={{ color: '#efb66b' }}>Dashed orange: gradient to the shared weights</span>
      </p>
      <TensorUpdate
        label="Each response's coefficient is broadcast along its sampled tokens; the selected terms are summed, divided by their count Z, and the gradient returns to shared weights"
        rows={rows}
        gradient
      />
      <Controls reset={() => setReward(-1)}>
        <Select
          label="B terminal reward"
          value={reward}
          onChange={(v) => setReward(Number(v))}
          options={[
            [-1, '−1 (fails check)'],
            [1, '+1 (what if)'],
          ]}
        />
      </Controls>
      <Table
        label="Reward and relative coefficient per response"
        headers={['Response', 'Checked reward', 'Coefficient']}
        rows={rewards.map((r, i) => [<Identity index={i}>{letter(i)}</Identity>, fmt(r), fmt(stats.advantages[i])])}
      />
      <p>
        A is wrong, B malformed, C directly correct and D correct after a longer calculation.
        Editing B to +1 is a what-if reward, not this checker's verdict on its malformed text. It
        changes the group mean and every relative coefficient. The gradient follows the scored
        token probabilities into the shared weights.
      </p>
    </Figure>
  );
}
export function FrozenRollout() {
  const [tick, setTick] = useState(1);
  const probabilities = [0.08, 0.1, 0.12];
  const current = probabilities[tick];
  const title = 'Fixed rollout snapshot: p old = .08';
  const layout = (width, fs) => {
    const twoLines = textWidth(title, fs) > width - 0.5 * fs;
    const top = twoLines ? 3.2 * fs : 2 * fs;
    const col = width / 3;
    return { twoLines, top, col, lineY: top + 3.6 * fs, height: top + 7.6 * fs };
  };
  return (
    <Figure id="D03" label="One fixed rollout snapshot spans two updates">
      <Canvas
        label={`Old probability stays .08 across both updates; current tick ${tick} has probability ${current}`}
        layout={layout}
      >
        {({ twoLines, top, col, lineY, width, fs }) => (
          <g>
            {twoLines ? (
              <>
                <Label x={width / 2} y={1 * fs} anchor="middle">
                  Fixed rollout snapshot:
                </Label>
                <Label x={width / 2} y={2.2 * fs} anchor="middle">
                  p old = .08
                </Label>
              </>
            ) : (
              <Label x={width / 2} y={1.1 * fs} anchor="middle">
                {title}
              </Label>
            )}
            <path
              d={`M${col / 2} ${top + 1.2 * fs}V${top + 0.4 * fs}H${width - col / 2}V${top + 1.2 * fs}`}
              stroke="#bbb"
              strokeDasharray="6 4"
              fill="none"
              strokeWidth="2"
            />
            <path d={`M${col / 2} ${lineY}H${width - col / 2}`} stroke="#777" />
            {[0, 1, 2].map((i) => {
              const cx = col / 2 + i * col;
              const on = i === tick;
              return (
                <g key={i}>
                  <Label x={cx} y={lineY - 1.1 * fs} anchor="middle" fill={on ? colours[1] : ink.text} weight={on ? 700 : 400}>
                    tick {i}
                  </Label>
                  <circle cx={cx} cy={lineY} r="8" fill={on ? colours[1] : '#777'} />
                  <Label x={cx} y={lineY + 1.8 * fs} anchor="middle">
                    p = {probabilities[i]}
                  </Label>
                  <Label x={cx} y={lineY + 3.2 * fs} anchor="middle">
                    θ{i}: {i === 0 ? 'initial' : 'updated'}
                  </Label>
                </g>
              );
            })}
          </g>
        )}
      </Canvas>
      <Controls reset={() => setTick(1)}>
        <Select
          label="Optimizer tick"
          value={tick}
          onChange={(v) => setTick(Number(v))}
          options={[
            [0, '0: before'],
            [1, '1: after 1st'],
            [2, '2: after 2nd'],
          ]}
        />
      </Controls>
      <p>
        Current / old = {fmt(current)} / .08 = <strong>{fmt(current / 0.08)}</strong>. The old
        denominator stays detached. A regularization reference would be a third role; β = 0 omits
        that role here.
      </p>
      <Strip
        label="The same stored prefix and target"
        values={['prompt: 7 + 5', 'prefix: 7 +', 'target: 5', 'old logp: ' + fmt(Math.log(0.08))]}
      />
    </Figure>
  );
}
const causalTokens = ['Q', '7', '+5', '12', 'EOS', 'PAD'];
export function CausalAddresses() {
  const [target, setTarget] = useState(3);
  const [current, setCurrent] = useState(0.1);
  const layout = (width, fs) => {
    const labelW = textWidth('PAD', fs) + 0.8 * fs;
    const size = Math.min((width - labelW - 4) / 6, 3.2 * fs);
    const top = 2.6 * fs;
    return { labelW, size, top, height: top + 1.6 * fs + 6 * size + 0.4 * fs };
  };
  return (
    <Figure id="D04" label="Shifted causal prediction and positional EOS mask">
      <p className="dapo-key">
        <span style={{ color: colours[0] }}>● key the query can read</span>
        <span>· hidden key</span>
        <span>white frame: predictor row</span>
        <span style={{ color: '#efb66b' }}>amber column: its target</span>
      </p>
      <Canvas
        label={`Causal attention grid: row ${target - 1} predicts target ${causalTokens[target]} at position ${target}; filled dots are visible keys`}
        layout={layout}
      >
        {({ labelW, size, top, fs }) => {
          const gx = labelW;
          const gy = top + 1.6 * fs;
          const predictor = target - 1;
          return (
            <g>
              <Label x={0} y={1 * fs}>
                query row ↓, key column →
              </Label>
              {causalTokens.map((token, i) => (
                <g key={i}>
                  <Label
                    x={gx + (i + 0.5) * size}
                    y={top + 0.9 * fs}
                    anchor="middle"
                    fill={i === target ? '#efb66b' : ink.muted}
                    weight={i === target ? 700 : 400}
                  >
                    {token}
                  </Label>
                  <Label
                    x={labelW - 0.5 * fs}
                    y={gy + (i + 0.5) * size + 0.35 * fs}
                    anchor="end"
                    fill={i === predictor ? '#fff' : ink.muted}
                    weight={i === predictor ? 700 : 400}
                  >
                    {token}
                  </Label>
                </g>
              ))}
              {causalTokens.map((_, row) =>
                causalTokens.map((__, col) => {
                  const visible = col <= row && col < 5;
                  return (
                    <g key={`${row}/${col}`}>
                      <rect
                        x={gx + col * size + 1}
                        y={gy + row * size + 1}
                        width={size - 2}
                        height={size - 2}
                        fill={col === target ? '#2e2618' : '#1c1b19'}
                        stroke="#3d3b37"
                      />
                      {visible ? (
                        <circle cx={gx + (col + 0.5) * size} cy={gy + (row + 0.5) * size} r={Math.min(6, size / 5)} fill={colours[0]} />
                      ) : (
                        <circle cx={gx + (col + 0.5) * size} cy={gy + (row + 0.5) * size} r="2" fill="#666" />
                      )}
                    </g>
                  );
                }),
              )}
              <rect
                x={gx - 2}
                y={gy + predictor * size - 1}
                width={6 * size + 4}
                height={size + 2}
                fill="none"
                stroke="#fff"
                strokeWidth="2.2"
              />
            </g>
          );
        }}
      </Canvas>
      <Controls
        reset={() => {
          setTarget(3);
          setCurrent(0.1);
        }}
      >
        <Select
          label="Scored response target"
          value={target}
          onChange={(v) => setTarget(Number(v))}
          options={[
            [3, '12 at position 3'],
            [4, 'EOS at position 4'],
          ]}
        />
        <NumberField
          label="Current probability"
          value={current}
          min={0.01}
          max={0.99}
          step={0.01}
          onChange={setCurrent}
        />
      </Controls>
      <p>
        Predictor {target - 1} → target {target}: <strong>{causalTokens[target]}</strong>. Ratio:{' '}
        {fmt(Math.log(current))} − {fmt(Math.log(0.08))} = {fmt(Math.log(current / 0.08))}; exp ={' '}
        <strong>{fmt(current / 0.08)}</strong>.
      </p>
      <Strip
        label="Loss target validity"
        values={[
          'Q: context',
          '7: context',
          '+5: context',
          '12: selected',
          'EOS ID 0: selected',
          'PAD ID 0: excluded',
        ]}
        selected={[target]}
      />
      <p>
        The ratio is current logp − frozen old logp, then exp; these illustrative probabilities
        describe the selected target. The target itself is outside its predictor’s causal prefix.
        The padding query’s output is unused; the mask shown excludes padding keys, which does not
        mean every implementation zeros its query output.
      </p>
    </Figure>
  );
}
export function RewardRuler() {
  const [last, setLast] = useState(1);
  const rewards = [-1, -1, 1, last];
  const stats = groupStatistics(rewards);
  const layout = (width, fs) => {
    const left = 2 * fs;
    const valueW = textWidth('−1.5', fs) + 0.8 * fs;
    const lo = left + 0.6 * fs;
    const hi = width - valueW - 0.6 * fs;
    const x = (v) => lo + ((v + 1) / 2) * (hi - lo);
    const rowH = 2.4 * fs;
    const top = 2 * fs;
    return { x, rowH, top, hi, valueX: width - 2, height: top + 4 * rowH + 2.2 * fs };
  };
  return (
    <Figure id="D05" label="Rewards, centered displacements and sample standard deviation">
      <Canvas
        label={`Four reward rulers joined to the mean ${fmt(stats.mean)}; sample variance ${fmt(stats.variance)}; sample standard deviation ${fmt(stats.sd)}`}
        layout={layout}
      >
        {({ x, rowH, top, valueX, fs }) => {
          const bottom = top + 4 * rowH - 0.6 * rowH;
          return (
            <g>
              <Label x={x(stats.mean)} y={1.1 * fs} anchor="middle">
                mean {fmt(stats.mean)}
              </Label>
              <path d={`M${x(stats.mean)} ${1.5 * fs}V${bottom}`} stroke="#fff" strokeDasharray="4 4" />
              <Label x={valueX} y={1.1 * fs} anchor="end" fill={ink.muted}>
                R − mean
              </Label>
              {rewards.map((reward, row) => {
                const y = top + row * rowH + 0.8 * fs;
                return (
                  <g key={row}>
                    <Label x={0} y={y + 0.35 * fs} fill={colours[row]} weight={700}>
                      {letter(row)}
                    </Label>
                    <path d={`M${x(-1)} ${y}H${x(1)}`} stroke="#555" />
                    <path d={`M${x(stats.mean)} ${y}H${x(reward)}`} stroke={colours[row]} strokeWidth="4" />
                    <circle cx={x(reward)} cy={y} r="6" fill={colours[row]} />
                    <Label x={valueX} y={y + 0.35 * fs} anchor="end" fill={colours[row]}>
                      {fmt(stats.centered[row])}
                    </Label>
                  </g>
                );
              })}
              {[-1, 0, 1].map((v) => (
                <g key={v}>
                  <path d={`M${x(v)} ${bottom + 2}V${bottom + 8}`} stroke={ink.axis} />
                  <Label x={x(v)} y={bottom + 1.8 * fs} anchor="middle">
                    {fmt(v)}
                  </Label>
                </g>
              ))}
            </g>
          );
        }}
      </Canvas>
      <Controls reset={() => setLast(1)}>
        <Select
          label="D reward"
          value={last}
          onChange={(v) => setLast(Number(v))}
          options={[
            [-1, '−1'],
            [1, '+1'],
          ]}
        />
      </Controls>
      <p>
        White mean line: {fmt(stats.mean)}. Squared displacements sum to {fmt(stats.variance * 3)};
        divide by <strong>G − 1 = 3</strong> → variance {fmt(stats.variance)} → SD {fmt(stats.sd)}.
      </p>
      <Strip
        label="Standardized advantages in response order"
        values={stats.advantages.map((v) => fmt(v))}
      />
    </Figure>
  );
}
export function HomogeneousGroups() {
  const [group, setGroup] = useState(2);
  const [metric, setMetric] = useState('correctness');
  const patterns = [
    [1, 1, 1, 1],
    [-1, -1, -1, -1],
    [-1, -1, 1, 1],
  ];
  const lengths = [2, 4, 6, 8];
  const rewards = patterns[group].map(
    (r, i) => r + (metric === 'shaped' ? lengthPenalty(lengths[i], 8, 4) : 0),
  );
  const stats = groupStatistics(rewards);
  return (
    <Figure id="D06" label="Homogeneous correctness can differ from homogeneous shaped reward">
      <Local label="Three prompts, four response identities each; the arrow marks the selected group">
        <div className="dapo-ragged">
          {patterns.map((values, i) => (
            <div key={i} className={i === group ? 'dapo-focus' : ''}>
              <strong>
                {i === group ? '→ ' : ''}
                {['all correct', 'all wrong', 'mixed'][i]}
              </strong>
              {values.map((r, j) => (
                <span key={j} style={{ '--entity': colours[j] }}>
                  <Identity index={j}>{letter(j)}</Identity> {r > 0 ? '✓' : '×'}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Local>
      <Controls
        reset={() => {
          setGroup(2);
          setMetric('correctness');
        }}
      >
        <Select
          label="Prompt group"
          value={group}
          onChange={(v) => setGroup(Number(v))}
          options={[
            [0, 'All correct'],
            [1, 'All wrong'],
            [2, 'Mixed'],
          ]}
        />
        <Select
          label="Reward used"
          value={metric}
          onChange={setMetric}
          options={[
            ['correctness', 'Correctness'],
            ['shaped', 'Correct + length'],
          ]}
        />
      </Controls>
      <p>
        Reward SD <strong>{fmt(stats.sd)}</strong>.{' '}
        {stats.sd === 0 ? 'Zero relative advantage.' : 'A within-group contrast.'}
      </p>
      <Strip
        label="Selected reward per response, with response length L"
        values={rewards.map((r, i) => `${letter(i)} L${lengths[i]}: ${fmt(r)}`)}
      />
      <Bars
        label="Selected group's advantages"
        signed
        rows={stats.advantages.map((value, i) => ({
          label: letter(i),
          value,
          colour: i,
        }))}
      />
      <p>
        With zero SD, task success and failure still differ even though the relative advantage is
        zero. The main collector filters on correctness before adding length shaping.
      </p>
    </Figure>
  );
}
export function ModelStructure() {
  const [layer, setLayer] = useState(0);
  const layout = (width, fs) => {
    const chainLines = ['Embedding', '50,304 × 128'];
    const headLines = ['Untied head', '128 × 50,304'];
    const chainW = Math.max(boxSize(chainLines, fs).w, boxSize(headLines, fs).w, 9 * fs);
    const blockH = 1.9 * fs;
    const step = blockH + 0.9 * fs;
    const top = 1.6 * fs;
    const chain = [];
    let y = top;
    chain.push({ kind: 'embed', y, h: boxSize(chainLines, fs).h, lines: chainLines });
    y += boxSize(chainLines, fs).h + 0.9 * fs;
    for (let i = 0; i < 6; i += 1) {
      chain.push({ kind: 'block', index: i, y, h: blockH, lines: [`block ${i + 1}`] });
      y += step;
    }
    chain.push({ kind: 'norm', y, h: blockH, lines: ['Final norm'] });
    y += step;
    chain.push({ kind: 'head', y, h: boxSize(headLines, fs).h, lines: headLines });
    const chainBottom = y + boxSize(headLines, fs).h;
    // expanded block
    const lnLines = ['Layer norm 1'];
    const attLines = ['Causal', 'attention', '4 heads × 32', 'width 128'];
    const mlpLines = ['MLP + GELU', '128 → 512', '→ 128'];
    const colW = Math.max(boxSize(attLines, fs).w, boxSize(mlpLines, fs).w, boxSize(lnLines, fs).w);
    const laneW = 1.6 * fs;
    const blockW = 2 * colW + 1.2 * fs + laneW;
    const side = width >= chainW + 2.5 * fs + blockW;
    const ex = side ? chainW + 2.5 * fs : 0;
    const ey = side ? top : chainBottom + 2.4 * fs;
    const plusBottom =
      ey + 3.4 * fs + boxSize(lnLines, fs).h + 1.4 * fs + boxSize(attLines, fs).h + 1.8 * fs + 4.6 * fs;
    const height = Math.max(chainBottom, plusBottom) + 0.4 * fs;
    return { chain, chainW, colW, laneW, side, ex, ey, height, lnH: boxSize(lnLines, fs).h, attH: boxSize(attLines, fs).h };
  };
  return (
    <Figure id="D23" label="The configured Pythia 14m decoder and trainable tensors">
      <Canvas
        label="Embedding feeds blocks one to six in sequence, a final layer norm and an untied head. In the expanded block, the input goes through two separate layer norms into parallel attention and MLP branches, and both outputs are added to the residual input."
        layout={layout}
      >
        {({ chain, chainW, colW, laneW, side, ex, ey, lnH, attH, fs }) => {
          const colourFor = (kind) =>
            kind === 'embed' ? colours[0] : kind === 'head' ? colours[3] : kind === 'block' ? colours[1] : '#bbb';
          const inX = ex + colW + 0.6 * fs;
          const lnY = ey + 3.4 * fs;
          const attY = lnY + lnH + 1.4 * fs;
          const plusY = attY + attH + 1.8 * fs;
          const leftX = ex;
          const rightX = ex + colW + 1.2 * fs;
          const laneX = rightX + colW + laneW / 2;
          const selected = chain.find((c) => c.kind === 'block' && c.index === layer);
          return (
            <g>
              <Label x={0} y={1 * fs} fill={ink.muted}>
                prompt, label and EOS IDs
              </Label>
              {chain.map((item, i) => (
                <g key={i}>
                  {i > 0 && (
                    <Pointer
                      x1={chainW / 2}
                      y1={chain[i - 1].y + chain[i - 1].h + 1}
                      x2={chainW / 2}
                      y2={item.y - 1}
                      head={6}
                    />
                  )}
                  <Box
                    x={0}
                    y={item.y}
                    w={chainW}
                    h={item.h}
                    fs={fs}
                    lines={item.lines}
                    stroke={item.kind === 'block' && item.index === layer ? '#fff' : colourFor(item.kind)}
                    strokeWidth={item.kind === 'block' && item.index === layer ? 2.6 : 1.5}
                    colour={colourFor(item.kind)}
                    fill={item.kind === 'block' && item.index === layer ? '#383530' : ink.fill}
                  />
                </g>
              ))}
              {side && (
                <path
                  d={`M${chainW + 2} ${selected.y + selected.h / 2}H${chainW + 1.2 * fs}V${ey + 0.6 * fs}H${ex - 4}`}
                  stroke="#8a857c"
                  strokeDasharray="4 4"
                  fill="none"
                />
              )}
              <Label x={ex} y={ey + 1 * fs} weight={700}>
                Block {layer + 1}, expanded
              </Label>
              <Label x={inX} y={ey + 2.4 * fs} anchor="middle">
                input x
              </Label>
              <path
                d={`M${inX} ${ey + 2.8 * fs}V${lnY - 0.7 * fs}M${leftX + colW / 2} ${lnY - 0.7 * fs}H${laneX}V${plusY}H${inX + 1.2 * fs}`}
                stroke="#aaa"
                fill="none"
              />
              {[leftX, rightX].map((x, i) => (
                <g key={i}>
                  <Pointer x1={x + colW / 2} y1={lnY - 0.7 * fs} x2={x + colW / 2} y2={lnY - 1} head={6} />
                  <Box x={x} y={lnY} w={colW} h={lnH} fs={fs} lines={[`Layer norm ${i + 1}`]} stroke={colours[0]} colour={colours[0]} />
                  <Pointer x1={x + colW / 2} y1={lnY + lnH + 1} x2={x + colW / 2} y2={attY - 1} head={6} />
                </g>
              ))}
              <Box
                x={leftX}
                y={attY}
                w={colW}
                h={attH}
                fs={fs}
                lines={[['Causal', colours[1]], ['attention', colours[1]], '4 heads × 32', 'width 128']}
                stroke={colours[1]}
              />
              <Box
                x={rightX}
                y={attY}
                w={colW}
                h={attH}
                fs={fs}
                lines={[['MLP + GELU', colours[2]], '128 → 512', '→ 128']}
                stroke={colours[2]}
              />
              <path
                d={`M${leftX + colW / 2} ${attY + attH + 1}V${plusY}H${inX - 1.2 * fs}M${rightX + colW / 2} ${attY + attH + 1}V${plusY - 1.2 * fs}`}
                stroke="#aaa"
                fill="none"
              />
              <path d={`M${rightX + colW / 2} ${plusY - 1.2 * fs}L${inX + 0.85 * fs} ${plusY - 0.85 * fs}`} stroke="#aaa" fill="none" />
              <circle cx={inX} cy={plusY} r={1.2 * fs} fill="#1c1b19" stroke="#ddd" strokeWidth="1.6" />
              <Label x={inX} y={plusY + 0.4 * fs} anchor="middle" weight={700}>
                +
              </Label>
              <Pointer x1={inX} y1={plusY + 1.2 * fs + 1} x2={inX} y2={plusY + 3 * fs} head={6} />
              <Label x={inX} y={plusY + 4.1 * fs} anchor="middle">
                to block {layer < 5 ? layer + 2 : 'output'}
              </Label>
            </g>
          );
        }}
      </Canvas>
      <Controls reset={() => setLayer(0)}>
        <Select
          label="Expand decoder block"
          value={layer}
          onChange={(v) => setLayer(Number(v))}
          options={Array.from({ length: 6 }, (_, i) => [i, `${i + 1}`])}
        />
      </Controls>
      <p>
        Block {layer + 1} computes output = x + attention(LN₁ x) + MLP(LN₂ x). The saved
        configuration sets use_parallel_residual = true: within each block, attention and the MLP
        read separately normalized copies of the same input and both add to its residual. The
        selected-token loss differentiates through all six blocks in sequence. Transformers
        computes this decoder; the lesson's own code collects responses and computes the loss. The
        saved checkpoint has 14,067,712 parameters. The drawing shows its configuration; it is not
        a training result.
      </p>
    </Figure>
  );
}
