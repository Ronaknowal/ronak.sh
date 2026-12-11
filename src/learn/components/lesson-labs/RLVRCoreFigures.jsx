import React, { useId, useState } from 'react';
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
  Bars,
  Tokens,
  RLVRTable,
  DataView,
  Plot,
  palette,
  f,
  signed,
  reserved,
} from './RLVRFlow.jsx';

const state = (value) => (value === null ? 'unknown' : value ? 'accepted' : 'rejected');
const letters = 'ABCD';
function Editable({ label, value, onChange }) {
  const id = useId();
  return (
    <label htmlFor={id} className="rlvr-field">
      <span>{label}</span>
      <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
function Cells({ values, labels, columns = 2, colors = palette }) {
  return (
    <div className="rlvr-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))` }}>
      {values.map((value, i) => (
        <div
          className="rlvr-cell"
          style={{
            borderColor: colors[i % colors.length],
            background: Number.isFinite(value)
              ? `${colors[i % colors.length]}${Math.round(Math.min(1, Math.abs(value)) * 65 + 10)
                  .toString(16)
                  .padStart(2, '0')}`
              : 'transparent',
          }}
          key={i}
        >
          {labels && <span>{labels[i]}</span>}
          <strong>{f(value)}</strong>
        </div>
      ))}
    </div>
  );
}
/** Wrap text into lines of at most `width` characters, keeping each line's source offset. */
function wrapWithOffsets(text, width) {
  const lines = [];
  let offset = 0;
  for (const raw of text.split('\n')) {
    let line = '',
      start = offset,
      cursor = offset;
    for (const word of raw.split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (candidate.length > width && line) {
        lines.push({ text: line, start });
        start = cursor;
        line = word;
      } else line = candidate;
      cursor += word.length + 1;
    }
    lines.push({ text: line, start });
    offset += raw.length + 1;
  }
  return lines;
}

/* ------------------------------------------------------------------ the whole loop */
const Sub = ({ children }) => (
  <>
    <tspan dy="4">{children}</tspan>
    <tspan dy="-4">{' '}</tspan>
  </>
);
export function RLVRLoop() {
  const rewards = [1, 1, 0, 0],
    coefficients = [0.5, 0.5, -0.5, -0.5];
  const rowY = (i) => 150 + i * 36,
    cells = [6, 6, 2, 6];
  return (
    <Figure
      id="D00"
      label="One RLVR update: prompt, policy, four sampled responses, checker, rewards, group coefficients and the gradient back to the policy"
      note="One prompt, four sampled responses A–D, one update. The checker reads each finished response and returns a reward; nothing differentiates through it. Each response's coefficient, its reward minus the group mean .5, multiplies the log probabilities of all its token cells, and only those log probabilities carry the gradient back to the trainable policy. A white-edged cell is the generated EOS."
    >
      <Svg
        height={334}
        label="Prompt to policy to four token strips; the checker gives rewards 1, 1, 0, 0; coefficients plus or minus .5 return as a dashed gradient to the policy"
      >
        <rect x={10} y={8} width={340} height={30} rx="4" fill="none" stroke={M.roles.input} />
        <Text x={20} y={28} color={M.roles.input}>
          Prompt x · Natalia's clips question
        </Text>
        <Arrow x1={80} y1={38} x2={80} y2={58} color={M.roles.input} />
        <rect
          x={10}
          y={58}
          width={170}
          height={34}
          rx="4"
          fill={`${M.roles.parameter}22`}
          stroke={M.roles.parameter}
        />
        <text x={20} y={80} style={{ fill: M.roles.parameter }}>
          Policy π<Sub>θ</Sub> · trainable
        </text>
        <Text x={190} y={80} color="#b5b9c6">
          samples 4 responses
        </Text>
        <Text x={180} y={112} anchor="middle" color={M.roles.score}>
          Checker
        </Text>
        <Text x={180} y={128} anchor="middle" color="#b5b9c6">
          no gradient
        </Text>
        <Text x={232} y={112} anchor="middle" color="#b5b9c6">
          reward
        </Text>
        <Text x={290} y={112} anchor="middle" color="#b5b9c6">
          A = r − .5
        </Text>
        <rect
          x={164}
          y={138}
          width={32}
          height={rowY(3) + 26 - 138}
          rx="3"
          fill="none"
          stroke={M.roles.score}
          strokeDasharray="4 3"
        />
        <Line x1={10} y1={92} x2={10} y2={rowY(3) + 12} color={M.roles.parameter} />
        {rewards.map((r, i) => {
          const y = rowY(i),
            color = palette[i],
            end = 38 + cells[i] * 19;
          return (
            <g key={i}>
              <Arrow x1={10} y1={y + 12} x2={21} y2={y + 12} color={M.roles.parameter} head={5} />
              {Array.from({ length: cells[i] }, (_, j) => (
                <rect
                  key={j}
                  x={38 + j * 19}
                  y={y + 2}
                  width={16}
                  height={20}
                  rx="2"
                  fill={coefficients[i] > 0 ? `${color}66` : `${color}26`}
                  stroke={j === cells[i] - 1 ? '#ffffff' : color}
                  strokeWidth={j === cells[i] - 1 ? 1.8 : 1}
                />
              ))}
              <Text x={24} y={y + 17} color={color} weight={600}>
                {letters[i]}
              </Text>
              <Line x1={end + 2} y1={y + 12} x2={162} y2={y + 12} color={color} />
              <Arrow x1={196} y1={y + 12} x2={215} y2={y + 12} color={M.roles.score} head={6} />
              <circle
                cx={222}
                cy={y + 12}
                r="6"
                fill={r ? M.roles.score : 'none'}
                stroke={M.roles.score}
              />
              <Text x={234} y={y + 17}>
                {r}
              </Text>
              <Line x1={284} y1={y + 2} x2={284} y2={y + 22} color="#6b7080" />
              <rect
                x={coefficients[i] > 0 ? 284 : 254}
                y={y + 6}
                width={30}
                height={12}
                fill={coefficients[i] > 0 ? M.roles.parameter : M.roles.frozen}
              />
              <Text x={320} y={y + 17}>
                {coefficients[i] > 0 ? '+.5' : '−.5'}
              </Text>
            </g>
          );
        })}
        <path
          d={`M284,${rowY(3) + 26}V286H3V75H4`}
          fill="none"
          stroke={M.roles.parameter}
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />
        <path d="M10,75L3,71L3,79Z" fill={M.roles.parameter} />
        <text x={14} y={310} style={{ fill: M.roles.parameter }}>
          Update θ along Σ A × ∇ log π<Sub>θ</Sub>(each token)
        </text>
      </Svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D01 */
export function FullTaskAndVerdict() {
  const [edit, setEdit] = useState('as-written');
  const responses =
    edit === 'missing'
      ? M.exampleResponses.map((text) => text.replace('####', 'answer:'))
      : edit === 'wrong'
        ? M.exampleResponses.map((text) => text.replace(/#### 72/g, '#### 24'))
        : M.exampleResponses;
  const reasoning = ['valid', 'invalid', 'none', 'none'];
  const cards = responses.map((text, i) => {
    const result = M.extractNumber(text),
      verdict = M.verdict(text, '72');
    return {
      i,
      text,
      lines: wrapWithOffsets(text, 19),
      span: result.span,
      accepted: verdict.accepted,
      reward: verdict.reward,
      column: reasoning[i] === 'valid' ? 0 : 1,
      row: verdict.accepted ? 0 : 1,
    };
  });
  const cardHeight = (card) => 24 + card.lines.length * 17;
  const rows = [0, 1].map((row) =>
    Math.max(
      44,
      ...[0, 1].map((column) =>
        cards
          .filter((card) => card.row === row && card.column === column)
          .reduce((sum, card) => sum + cardHeight(card) + 6, 4),
      ),
    ),
  );
  const top = [52, 52 + rows[0] + 30];
  const height = top[1] + rows[1] + 8;
  const columnX = [8, 184];
  return (
    <Figure
      id="D01"
      label="Four responses placed by checker verdict and by whether their shown reasoning is valid"
      note="Rows are the checker's verdict under the final-number contract; columns are a separate reasoning annotation we wrote for these four short responses. The underlined violet characters are the span the checker extracted after the last #### marker."
    >
      <p className="rlvr-question">{M.taskQuestion}</p>
      <p>Gold answer: 72 (from the GSM8K label, not from the responses).</p>
      <Svg
        height={height}
        label="Two by two grid: checker accepts or rejects by valid or invalid reasoning, with response cards A to D"
      >
        <Text x={96} y={18} anchor="middle" color="#d6d8df">
          Valid reasoning
        </Text>
        <Text x={268} y={18} anchor="middle" color="#d6d8df">
          Invalid or none shown
        </Text>
        {['Checker accepts · reward 1', 'Checker rejects · reward 0'].map((name, row) => (
          <g key={name}>
            <Text x={8} y={top[row] - 10} color={row === 0 ? M.roles.score : M.roles.frozen}>
              {name}
            </Text>
            {[0, 1].map((column) => (
              <rect
                key={column}
                x={columnX[column]}
                y={top[row]}
                width={168}
                height={rows[row]}
                rx="4"
                fill={row === 0 ? `${M.roles.score}10` : 'none'}
                stroke="#454955"
              />
            ))}
          </g>
        ))}
        {[0, 1].map((row) =>
          [0, 1].map((column) => {
            let y = top[row] + 4;
            return cards
              .filter((card) => card.row === row && card.column === column)
              .map((card) => {
                const h = cardHeight(card),
                  x = columnX[column] + 4,
                  cy = y;
                y += h + 6;
                const color = palette[card.i];
                return (
                  <g key={card.i}>
                    <rect x={x} y={cy} width={160} height={h} rx="3" fill="#1b1d24" stroke={color} />
                    <Text x={x + 8} y={cy + 17} color={color} weight={600}>
                      {letters[card.i]} · reward {card.reward}
                    </Text>
                    {card.lines.map((line, k) => {
                      const s = card.span,
                        a = s ? Math.max(0, Math.min(line.text.length, s[0] - line.start)) : 0,
                        b = s ? Math.max(0, Math.min(line.text.length, s[1] - line.start)) : 0;
                      return (
                        <text
                          key={k}
                          x={x + 8}
                          y={cy + 35 + k * 17}
                          className="rlvr-mono"
                          style={{ fill: '#e4e5ec' }}
                        >
                          <tspan>{line.text.slice(0, a)}</tspan>
                          {b > a && (
                            <tspan style={{ fill: M.roles.score, textDecoration: 'underline' }}>
                              {line.text.slice(a, b)}
                            </tspan>
                          )}
                          <tspan>{line.text.slice(Math.max(a, b))}</tspan>
                        </text>
                      );
                    })}
                  </g>
                );
              });
          }),
        )}
      </Svg>
      <Controls label="Edit all four responses">
        <Select
          label="Response edit"
          value={edit}
          onChange={setEdit}
          options={[
            ['as-written', 'As written'],
            ['missing', 'No #### marker'],
            ['wrong', 'Final 72 → 24'],
          ]}
        />
      </Controls>
      <p>
        {cards
          .map(
            (card) =>
              `${letters[card.i]}: ${state(card.accepted)}, reasoning ${reasoning[card.i] === 'none' ? 'not shown' : reasoning[card.i]}`,
          )
          .join(' · ')}
        .
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D02 */
export function FeedbackAndUpdateAxes() {
  const [selected, setSelected] = useState('R1-Zero');
  const recipes = [
    ['Tülu PPO', 0, 0, 78, 'Programmatic rewards; policy update with a value model'],
    ['R1-Zero', 0, 0, 118, 'Accuracy and format rules; group policy update'],
    ['DeepSeekMath', 1, 0, 0, 'Learned reward model; group policy update'],
    ['Verified SFT', 0, 1, 98, 'Programmatic acceptance; imitate the accepted responses'],
  ];
  const rowTop = [48, 182],
    rowHeight = [96, 52],
    columnX = [8, 184];
  return (
    <Figure id="D02" label="Where feedback comes from versus how the update uses it">
      <Svg height={244} label="Recipe placements on feedback-source rows and learning-rule columns">
        <Text x={96} y={18} anchor="middle" color="#d6d8df">
          Policy update
        </Text>
        <Text x={268} y={18} anchor="middle" color="#d6d8df">
          Selected-response SFT
        </Text>
        {['Feedback: programmatic checks', 'Feedback: learned judgments'].map((name, row) => (
          <g key={name}>
            <Text x={8} y={rowTop[row] - 10} color={row === 0 ? M.roles.score : M.roles.frozen}>
              {name}
            </Text>
            {[0, 1].map((column) => (
              <rect
                key={column}
                x={columnX[column]}
                y={rowTop[row]}
                width={168}
                height={rowHeight[row]}
                rx="4"
                fill="none"
                stroke="#454955"
              />
            ))}
          </g>
        ))}
        {recipes.map(([name, row, column, dy], i) => {
          const cx = columnX[column] + 20,
            cy = row === 0 ? dy : rowTop[1] + 26,
            on = selected === name;
          return (
            <g key={name}>
              <circle
                cx={cx}
                cy={cy}
                r={on ? 8 : 6}
                fill={palette[i]}
                stroke={on ? '#fff' : 'none'}
                strokeWidth="2"
              />
              <Text x={cx + 16} y={cy + 5} color={palette[i]} weight={on ? 700 : 400}>
                {name}
              </Text>
            </g>
          );
        })}
      </Svg>
      <Controls label="Recipe">
        <Select
          label="Recipe"
          value={selected}
          onChange={setSelected}
          options={recipes.map((row) => row[0])}
        />
      </Controls>
      <p>
        {selected}: {recipes.find((row) => row[0] === selected)[4]}.
      </p>
      <p className="rlvr-note">
        Categories, not distances: the two rule-based policy recipes share one cell.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D03 */
export function ExtractionSpanAnatomy() {
  const [text, setText] = useState('48+24=72.\n#### 72'),
    [boxed, setBoxed] = useState(false);
  const result = M.extractNumber(text, boxed);
  return (
    <Figure id="D03" label="Response characters, chosen span and parsed rational number">
      <div className="rlvr-tokens">
        {Array.from(text).map((character, index) => (
          <span
            className="rlvr-token"
            key={index}
            style={{
              '--entity':
                result.span && index >= result.span[0] && index < result.span[1]
                  ? M.roles.score
                  : M.roles.input,
            }}
          >
            <small>{index}</small>
            <b>{character === '\n' ? '↵' : character === ' ' ? '␠' : character}</b>
          </span>
        ))}
      </div>
      <Controls label="Response text and extractor">
        <Editable label="Raw response" value={text} onChange={setText} />
        <Check label="Narrow boxed-number extractor" value={boxed} onChange={setBoxed} />
        <button
          type="button"
          onClick={() => {
            setText('\\boxed{\\frac{1}{2}}');
            setBoxed(true);
          }}
        >
          Nested fraction
        </button>
        <button
          type="button"
          onClick={() => {
            setText('#### 24\n#### 72');
            setBoxed(false);
          }}
        >
          Two markers
        </button>
        <Reset
          onClick={() => {
            setText('48+24=72.\n#### 72');
            setBoxed(false);
          }}
        />
      </Controls>
      <p>
        Selected span: {result.span ? `[${result.span.join(', ')})` : 'none'} · rational number:{' '}
        <strong>{result.parsed || 'none'}</strong> · {result.reason}
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D04 */
export function VerifierOutcomeMatrix() {
  const [index, setIndex] = useState('0');
  return (
    <Figure id="D04" label="Parser and verifier outcomes on complete raw cases">
      <DataView file="mechanisms.json">
        {(data) => {
          const rows = data.math.rows,
            row = rows[Number(index)] || rows[0];
          return (
            <>
              <Controls label="Parser case">
                <Select
                  label="Parser case"
                  value={index}
                  onChange={setIndex}
                  options={rows.map((item, i) => [String(i), item.name])}
                  menu
                />
              </Controls>
              <p style={{ color: M.roles.input }}>Gold source</p>
              <div className="rlvr-raw">{row.gold === null ? 'Gold unavailable' : row.gold}</div>
              <p>Raw prediction</p>
              <div className="rlvr-raw">{row.prediction}</div>
              <RLVRTable
                caption="Math-Verify and TRL 1.14.2 outputs saved from a local run; the strict final-marker contract is computed in the browser"
                headers={['Operation', 'Gold object', 'Prediction object', 'Verdict / reward']}
                rows={[
                  [
                    'Direct Math-Verify',
                    row.gold_extracted.join(' ; ') || 'none',
                    row.prediction_extracted.join(' ; ') || 'none',
                    state(row.direct_accepted),
                  ],
                  [
                    'Strict final marker',
                    row.strict_final_marker.gold_parsed || 'none',
                    row.strict_final_marker.parsed || 'none',
                    `${state(row.strict_final_marker.accepted)}; ${row.strict_final_marker.reason}`,
                  ],
                  [
                    'TRL accuracy reward',
                    'Pinned extraction configuration',
                    'Anchored LaTeX configuration',
                    row.TRL_accuracy_reward === null ? 'None (gold not parsed)' : f(row.TRL_accuracy_reward),
                  ],
                ]}
              />
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D05 */
function ExpressionDrawing({ tree, x = 2, y = 3 }) {
  const nodes = [],
    edges = [];
  let leaf = 0;
  function place(node, depth) {
    const childNodes = node.left
      ? [place(node.left, depth + 1), place(node.right, depth + 1)]
      : node.child
        ? [place(node.child, depth + 1)]
        : [];
    const px = childNodes.length
      ? childNodes.reduce((sum, child) => sum + child.x, 0) / childNodes.length
      : 100 + leaf++ * 140;
    const item = { node, x: px, y: 40 + depth * 80, value: M.evaluateTree(node, x, y) };
    nodes.push(item);
    childNodes.forEach((child) => edges.push([item, child]));
    return item;
  }
  if (tree) place(tree, 0);
  return (
    <Svg height={170} label="Restricted expression tree with each node's value at x=2, y=3">
      {edges.map(([a, b], i) => (
        <Arrow key={i} x1={b.x} y1={b.y - 23} x2={a.x} y2={a.y + 23} />
      ))}
      {nodes.map((node, i) => (
        <g key={i}>
          <circle
            cx={node.x}
            cy={node.y}
            r="21"
            fill="#1c2029"
            stroke={node.node.kind === 'name' ? M.roles.input : M.roles.score}
          />
          <Text x={node.x} y={node.y + 5} anchor="middle">
            {node.node.value ??
              (node.node.kind === '*' ? '×' : node.node.kind === 'negate' || node.node.kind === '-' ? '−' : node.node.kind)}
          </Text>
          <Text x={node.x + 28} y={node.y + 5} color={M.roles.score}>
            = {signed(node.value)}
          </Text>
        </g>
      ))}
      {!tree && (
        <Text x={20} y={70}>
          No allowed tree: expression rejected.
        </Text>
      )}
    </Svg>
  );
}
export function FiniteTestsAndCounterexample() {
  const [expression, setExpression] = useState('x'),
    [strong, setStrong] = useState(false);
  const result = M.checkExpression(expression, strong);
  return (
    <Figure id="D05" label="Expression tree, finite tests and an added counterexample">
      <ExpressionDrawing tree={result.tree} />
      <Controls label="Candidate and tests">
        <Select
          label="Candidate expression"
          value={expression}
          onChange={setExpression}
          options={[
            ['x', 'x'],
            ['x+y', 'x+y'],
            ['x-y', 'x−y'],
            ['x*y', 'x×y'],
            ['call()', 'call()'],
          ]}
        />
        <Check label="Add the (2,3) → 5 test" value={strong} onChange={setStrong} />
      </Controls>
      <p>
        Node values use x=2, y=3. Required function: x+y. Suite: {state(result.accepted)} ·{' '}
        {result.reason}
      </p>
      <RLVRTable
        headers={['x', 'y', 'Expected', 'Candidate output', 'Test verdict']}
        rows={result.rows.map((row) => [
          signed(row.x),
          signed(row.y),
          signed(row.expected),
          f(row.actual),
          row.passed ? 'pass' : 'fail',
        ])}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D06 */
export function ProofDerivationTree() {
  const [mode, setMode] = useState('valid');
  const left = mode === 'left' ? 'P' : 'Q',
    result = M.proofCase(mode),
    scope = mode === 'scope';
  return (
    <Figure id="D06" label="Conjunction elimination, introduction and assumption discharge">
      <Svg height={318} label="Proof tree with the binder's scope drawn as a dashed box">
        <Text x={10} y={22}>
          {scope ? 'No assumption binder' : 'Binder h : P ∧ Q opens a scope'}
        </Text>
        {!scope && (
          <path
            d="M10,34L10,240L350,240L350,34"
            fill="none"
            stroke={M.roles.input}
            strokeDasharray="5 4"
          />
        )}
        {[100, 260].map((x, i) => (
          <g key={x}>
            <Text x={x} y={62} anchor="middle" color={M.roles.input}>
              {scope ? 'h missing' : 'h : P ∧ Q'}
            </Text>
            <Arrow x1={x} y1={72} x2={x} y2={104} />
            <Text x={x} y={124} anchor="middle" weight={600}>
              {scope ? '—' : i === 0 ? left : 'P'}
            </Text>
            <Text x={x} y={146} anchor="middle" color="#b5b9c6">
              {i === 0 && mode !== 'left' ? 'right elimination' : 'left elimination'}
            </Text>
            <Arrow x1={x} y1={156} x2={x < 180 ? 168 : 192} y2={184} />
          </g>
        ))}
        <Text x={180} y={206} anchor="middle" color={M.roles.score}>
          {scope ? 'lookup of h fails' : `${left} ∧ P · introduction`}
        </Text>
        <Text x={20} y={230} color="#b5b9c6">
          {scope ? '' : 'h is valid only inside this box'}
        </Text>
        <Arrow x1={180} y1={250} x2={180} y2={276} />
        <Text x={180} y={300} anchor="middle" weight={600}>
          {scope ? 'No implication derived' : `(P ∧ Q) → (${left} ∧ P)`}
        </Text>
      </Svg>
      <Controls label="Proof edit">
        <Select
          label="Proof edit"
          value={mode}
          onChange={setMode}
          options={[
            ['valid', 'Right, then left'],
            ['left', 'Left twice'],
            ['scope', 'No binder'],
          ]}
        />
      </Controls>
      <p>
        Required goal: (P ∧ Q) → (Q ∧ P). {result.accepted ? 'Accepted' : 'Rejected'}: {result.reason}.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D07 */
export function ResponseProbabilitySimplex() {
  const [a, setA] = useState(0.2),
    [b, setB] = useState(0.5);
  const p = [a, b, Math.max(0, 1 - a - b)],
    result = M.objective(p);
  const masses = result.probabilities,
    corners = [
      [40, 222],
      [320, 222],
      [180, 48],
    ];
  const point = [0, 1].map((k) => corners.reduce((sum, c, i) => sum + c[k] * masses[i], 0));
  return (
    <Figure id="D07" label="Three-response probability triangle and exact logit gradient">
      <Svg height={256} label="Probability triangle with corners A correct, C wrong and D malformed">
        <path d="M40,222L320,222L180,48Z" fill="none" stroke="#9aa1b0" />
        {[
          [40, 246, 'A: correct', 'start', 0],
          [320, 246, 'C: wrong', 'end', 2],
          [180, 30, 'D: malformed', 'middle', 3],
        ].map(([x, y, label, anchor, color], i) => (
          <g key={label}>
            <circle cx={corners[i][0]} cy={corners[i][1]} r="6" fill={palette[color]} />
            <Text x={x} y={y} anchor={anchor} color={palette[color]}>
              {label}
            </Text>
          </g>
        ))}
        <circle cx={point[0]} cy={point[1]} r="7" fill={M.roles.parameter} stroke="#fff" />
      </Svg>
      <Controls label="Response masses">
        <Range label="A raw mass" value={a} onChange={setA} />
        <Range label="C raw mass" value={b} onChange={setB} />
      </Controls>
      <Bars
        labels={['A probability', 'C probability', 'D probability']}
        values={masses}
        colors={[palette[0], palette[2], palette[3]]}
        maximum={1}
      />
      <p>Expected reward J = {f(result.value)}.</p>
      <Bars
        labels={['∂J/∂z for A', '∂J/∂z for C', '∂J/∂z for D']}
        values={result.gradient}
        colors={[palette[0], palette[2], palette[3]]}
        signed
        maximum={0.3}
      />
      <p className="rlvr-note">
        If A + C exceeds 1, D gets zero raw mass and the masses are renormalized; the amber point
        sits at the resulting probabilities.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D08 */
export function CausalSampleAndGather() {
  const [eos, setEOS] = useState(true),
    [selected, setSelected] = useState(2);
  const ids = [258, 65, 259, 35, ...(eos ? [257] : []), 256],
    probabilities = eos ? [0.25, 0.5] : [0.25];
  const target = Math.min(selected + 1, ids.length - 1),
    included = target >= 3 && ids[target] !== 256;
  const probability = included ? probabilities[target - 3] : null;
  const sum = probabilities.reduce((value, p) => value + Math.log(p), 0);
  const cx = (i) => 30 + i * 60;
  const name = (id) => reserved[id] || id;
  return (
    <Figure
      id="D08"
      label="Predictor position, gathered probability, included log-sum and the detached reward"
      note="Top row: input IDs at positions 0–5. Bottom row: the target each position predicts, one place to the right. Violet targets are included in the response score; dashed grey targets are prompt context or padding."
    >
      <Svg height={346} label="Input row, shifted target row, gathered probability and the update route">
        <Text x={8} y={18}>
          Selected target {target} · predictor {target - 1}
        </Text>
        {ids.map((id, i) => (
          <g key={i}>
            <Text x={cx(i)} y={38} anchor="middle" color="#b5b9c6">
              {i}
            </Text>
            <rect
              x={cx(i) - 23}
              y={46}
              width={46}
              height={28}
              rx="3"
              fill="none"
              stroke={i < 3 ? M.roles.input : id === 256 ? M.roles.frozen : M.roles.score}
              strokeWidth={i === target - 1 ? 3 : 1.2}
            />
            <Text x={cx(i)} y={65} anchor="middle">
              {name(id)}
            </Text>
            {i > 0 && (
              <>
                <Arrow
                  x1={cx(i - 1) + 6}
                  y1={76}
                  x2={cx(i) - 6}
                  y2={104}
                  color={i === target ? M.roles.parameter : '#6b7080'}
                  head={6}
                />
                <rect
                  x={cx(i) - 23}
                  y={106}
                  width={46}
                  height={28}
                  rx="3"
                  fill={i >= 3 && id !== 256 ? `${M.roles.score}26` : 'none'}
                  stroke={i >= 3 && id !== 256 ? M.roles.score : M.roles.frozen}
                  strokeDasharray={i >= 3 && id !== 256 ? undefined : '4 3'}
                  strokeWidth={i === target ? 3 : 1.2}
                />
                <Text x={cx(i)} y={125} anchor="middle">
                  {name(id)}
                </Text>
              </>
            )}
          </g>
        ))}
        <Text x={8} y={160}>
          Gather predictor {target - 1}'s softmax at target {name(ids[target])}
        </Text>
        <rect
          x={16}
          y={172}
          width={170}
          height={32}
          rx="3"
          fill="none"
          stroke={included ? M.roles.score : M.roles.frozen}
        />
        <Text x={101} y={193} anchor="middle">
          {included ? `Selected p = ${probability}` : 'Excluded: no score'}
        </Text>
        <Text x={214} y={186} color={M.roles.frozen}>
          Reward R = 1
        </Text>
        <Text x={214} y={203} color={M.roles.frozen}>
          detached constant
        </Text>
        <Arrow x1={101} y1={206} x2={101} y2={228} color={M.roles.score} dashed={!included} />
        <Text x={101} y={246} anchor="middle">
          Σ included log p = {f(sum)}
        </Text>
        <Arrow x1={101} y1={252} x2={176} y2={268} color={M.roles.score} />
        <Arrow x1={262} y1={210} x2={186} y2={268} dashed />
        <Text x={180} y={288} anchor="middle">
          R × ∇ log π(response | prompt)
        </Text>
        <Arrow x1={180} y1={296} x2={180} y2={316} color={M.roles.parameter} />
        <Text x={180} y={336} anchor="middle" color={M.roles.parameter}>
          Shared trainable parameters θ
        </Text>
      </Svg>
      <Controls label="Target and EOS">
        <Tokens
          ids={ids.slice(1)}
          mask={M.responseMask(3, probabilities.length, ids.length)}
          selected={target - 1}
          onSelect={setSelected}
          offset={1}
        />
        <Check
          label="Response ends with a generated EOS"
          value={eos}
          onChange={(value) => {
            setEOS(value);
            setSelected(2);
          }}
        />
      </Controls>
      <p>
        Target {target}:{' '}
        {included
          ? `included, log p = ${f(Math.log(probability))}`
          : 'excluded, no response-score contribution'}
        . Product {probabilities.join(' × ')} = {f(probabilities.reduce((x, y) => x * y, 1))}; the
        log of the product equals the sum of included logs, {f(sum)}.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D09 */
export function GroupSamplingTree() {
  const [caseName, setCase] = useState('mixed');
  const rewards =
    caseName === 'mixed' ? [1, 0, 1, 0] : caseName === 'pass' ? [1, 1, 1, 1] : [0, 0, 0, 0];
  const mean = rewards.reduce((a, b) => a + b, 0) / 4;
  const xs = [50, 137, 223, 310];
  const sx = (r) => 40 + r * 280;
  return (
    <Figure
      id="D09"
      label="One prompt, four independently sampled responses and their rewards on a 0–1 scale"
    >
      <Svg height={214} label="Prompt root with four response branches, rewards and the group mean">
        <rect x={80} y={6} width={200} height={28} rx="4" fill="none" stroke={M.roles.input} />
        <Text x={180} y={25} anchor="middle" color={M.roles.input}>
          Same Natalia prompt x
        </Text>
        {rewards.map((r, i) => (
          <g key={i}>
            <Arrow x1={180} y1={34} x2={xs[i]} y2={58} color={palette[i]} head={6} />
            <circle cx={xs[i]} cy={72} r="13" fill="#1b1d24" stroke={palette[i]} strokeWidth="1.6" />
            <Text x={xs[i]} y={77} anchor="middle" color={palette[i]} weight={600}>
              {letters[i]}
            </Text>
            <Text x={xs[i]} y={106} anchor="middle" mono>
              {r ? '#### 72' : '#### 24'}
            </Text>
            <Text x={xs[i]} y={126} anchor="middle">
              reward {r}
            </Text>
          </g>
        ))}
        <Line x1={sx(0)} y1={170} x2={sx(1)} y2={170} />
        <Text x={sx(0)} y={190} anchor="middle">
          0
        </Text>
        <Text x={sx(1)} y={190} anchor="middle">
          1
        </Text>
        {rewards.map((r, i) => {
          const k = rewards.slice(0, i).filter((value) => value === r).length;
          return (
            <circle key={i} cx={sx(r)} cy={160 - k * 11} r="5" fill={palette[i]} stroke="#17181d" />
          );
        })}
        <Line x1={sx(mean)} y1={150} x2={sx(mean)} y2={178} color={M.roles.parameter} width={2.4} />
        <Text
          x={mean === 0 ? sx(mean) + 14 : mean === 1 ? sx(mean) - 14 : sx(mean)}
          y={206}
          anchor={mean === 0 ? 'start' : mean === 1 ? 'end' : 'middle'}
          color={M.roles.parameter}
        >
          group mean {f(mean)}
        </Text>
      </Svg>
      <Controls label="Constructed group">
        <Select
          label="Constructed group"
          value={caseName}
          onChange={setCase}
          options={[
            ['mixed', 'Mixed'],
            ['pass', 'All pass'],
            ['fail', 'All fail'],
          ]}
        />
      </Controls>
      <p>
        Centred rewards: {rewards.map((r, i) => `${letters[i]} ${f(r - mean)}`).join(', ')}. These
        four responses are a constructed group, separate from the measured study.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D10 */
export function CenteredAndScaledContributions() {
  const [mode, setMode] = useState('mixed'),
    [sample, setSample] = useState(false),
    [epsilon, setEpsilon] = useState(0);
  const rewards = {
    mixed: [1, 0, 1, 0],
    fail: [0, 0, 0, 0],
    pass: [1, 1, 1, 1],
    missing: [1, 0, null, 0],
    one: [1, null, null, null],
    none: [null, null, null, null],
  }[mode];
  const result = M.groupStatistics(rewards, { sample, epsilon });
  return (
    <Figure id="D10" label="Reward rows through the mean, centred values and scaled coefficients">
      <Bars labels={['A', 'B', 'C', 'D']} values={result.advantages} signed maximum={2} />
      <Controls label="Reward pattern and scale">
        <Select
          label="Reward pattern"
          value={mode}
          onChange={setMode}
          options={[
            ['mixed', 'Mixed'],
            ['fail', 'All fail'],
            ['pass', 'All pass'],
            ['missing', 'One missing'],
            ['one', 'One available'],
            ['none', 'None available'],
          ]}
        />
        <Check label="Sample SD (divide by G−1)" value={sample} onChange={setSample} />
        <Check
          label="Add .0001 to the scale"
          value={epsilon > 0}
          onChange={(value) => setEpsilon(value ? 0.0001 : 0)}
        />
      </Controls>
      <p>
        Available rows {result.count}; mean {f(result.mean)}; {sample ? 'sample' : 'population'} SD{' '}
        {f(result.std)}
        {result.std === null
          ? ' (not defined: too few available rows), so every coefficient is set to 0'
          : ''}
        . A missing row receives coefficient 0, not a failure label.
      </p>
      <RLVRTable
        headers={['Response', 'Reward', 'Minus mean', 'Divide by', 'Coefficient']}
        rows={rewards.map((r, i) => [
          <span style={{ color: palette[i] }}>{letters[i]}</span>,
          r === null ? 'missing' : f(r),
          f(result.centered[i]),
          result.std === null ? '—' : `${f(result.std)} + ${epsilon}`,
          f(result.advantages[i]),
        ])}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D11 */
export function BaselineEnumeration() {
  const [p, setP] = useState(0.25),
    [size, setSize] = useState('4');
  const result = M.enumerateBaselines(p, Number(size));
  const names = {
    raw: 'Raw reward',
    same: 'Same-group mean',
    loo: 'Leave-one-out',
    standardized: 'Standardized',
  };
  return (
    <Figure id="D11" label="Every binary outcome group with its probability and score estimator">
      <Controls label="Success probability and group size">
        <Range label="Success probability p" value={p} onChange={setP} min={0.05} max={0.95} />
        <Select
          label="Group size G"
          value={size}
          onChange={setSize}
          options={['2', '3', '4', '5']}
        />
      </Controls>
      <p>
        Exact return derivative p(1−p) = {f(p * (1 - p))}; same-group factor 1 − 1/G ={' '}
        {f(1 - 1 / Number(size))}. Per estimator:
      </p>
      <table className="rlvr-table rlvr-moments" aria-label="Each estimator's expected logit gradient and variance">
        <thead>
          <tr>
            <th scope="col">Estimator</th>
            <th scope="col">Expected gradient</th>
            <th scope="col">Variance</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(result.moments).map(([name, value]) => (
            <tr key={name}>
              <th scope="row">{names[name]}</th>
              <td>{f(value.mean)}</td>
              <td>{f(value.variance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <RLVRTable
        caption={`All ${result.rows.length} outcome groups for G = ${size}`}
        headers={['Outcomes', 'Probability', 'Raw', 'Same-group', 'Leave-one-out', 'Standardized']}
        rows={result.rows.map((row) => [
          row.outcomes.join(' '),
          f(row.probability),
          f(row.raw),
          f(row.same),
          f(row.loo),
          f(row.standardized),
        ])}
        limit={8}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D12 */
export function PolicySnapshotAddresses() {
  const [current, setCurrent] = useState(0.4),
    [old, setOld] = useState(0.4),
    [reference, setReference] = useState(0.5);
  return (
    <Figure id="D12" label="Current, old and reference probabilities at one sampled target">
      <Svg height={104} label="Current-over-old ratio and a separate reference comparison">
        <Text x={40} y={20} anchor="middle" color={M.roles.parameter}>
          current p
        </Text>
        <Text x={180} y={20} anchor="middle" color={palette[0]}>
          old p
        </Text>
        <Text x={310} y={20} anchor="middle" color={M.roles.frozen}>
          reference q
        </Text>
        <Arrow x1={44} y1={28} x2={96} y2={66} color={M.roles.parameter} />
        <Arrow x1={52} y1={28} x2={250} y2={66} color={M.roles.parameter} />
        <Arrow x1={170} y1={28} x2={112} y2={66} dashed />
        <Arrow x1={304} y1={28} x2={266} y2={66} dashed />
        <Text x={104} y={92} anchor="middle">
          ρ = {f(current / old)}
        </Text>
        <Text x={262} y={92} anchor="middle">
          q/p = {f(reference / current)}
        </Text>
      </Svg>
      <Controls label="Three probabilities">
        <Range
          label="Current p"
          value={current}
          onChange={setCurrent}
          min={0.05}
          max={0.95}
        />
        <Range label="Stored old p" value={old} onChange={setOld} min={0.05} max={0.95} />
        <Range
          label="Reference q"
          value={reference}
          onChange={setReference}
          min={0.05}
          max={0.95}
        />
      </Controls>
      <Bars
        labels={[
          'Current p (trainable)',
          'Old p (stored, detached)',
          'Reference q (fixed, detached)',
        ]}
        values={[current, old, reference]}
        colors={[M.roles.parameter, palette[0], M.roles.frozen]}
        maximum={1}
        caption="Probability each policy gives the same sampled token"
      />
      <p>
        Sampled-token log probabilities: current {f(Math.log(current))}, old {f(Math.log(old))},
        reference {f(Math.log(reference))}. The rest of each distribution, 1 − p, sits on the other
        token IDs.
      </p>
      <p className="rlvr-note">
        ρ divides current p by the stored old p. The reference comparison divides the fixed q by
        current p; current p enters both through its trainable path.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D13 */
function PlotPair({ ratio }) {
  const xs = Array.from({ length: 81 }, (_, i) => i / 40);
  const x = (r) => 44 + r * 150;
  const panels = [
    { a: 1, top: 34, base: 150, y: (v) => 150 - v * 80, label: 'A = 1: surrogate s(ρ, 1)' },
    { a: -1, top: 186, base: 190, y: (v) => 190 - v * 55, label: 'A = −1: surrogate s(ρ, −1)' },
  ];
  return (
    <Svg
      height={334}
      label="Two signed surrogates; the plateau starts at 1.2 for positive A and at .8 for negative A"
    >
      {panels.map((panel, i) => (
        <g key={panel.a}>
          <rect
            x={x(0.8)}
            y={panel.top}
            width={x(1.2) - x(0.8)}
            height={118}
            fill="#edbc6918"
          />
          <Line x1={44} y1={panel.base} x2={344} y2={panel.base} />
          <polyline
            points={xs.map((r) => `${x(r)},${panel.y(M.clippedTerm(r, panel.a).value)}`).join(' ')}
            fill="none"
            stroke={palette[i]}
            strokeWidth="2.5"
          />
          <circle
            cx={x(ratio)}
            cy={panel.y(M.clippedTerm(ratio, panel.a).value)}
            r="5"
            fill={palette[i]}
            stroke="#fff"
          />
          <Text x={44} y={panel.top - 12} color={palette[i]}>
            {panel.label}
          </Text>
        </g>
      ))}
      <Text x={44} y={326}>
        ρ = 0
      </Text>
      <Text x={x(0.8)} y={326} anchor="middle">
        .8
      </Text>
      <Text x={x(1.2)} y={326} anchor="middle">
        1.2
      </Text>
      <Text x={344} y={326} anchor="end">
        2
      </Text>
    </Svg>
  );
}
export function SignedClipGeometry() {
  const [ratio, setRatio] = useState(1.4),
    [advantage, setAdvantage] = useState('1');
  const a = Number(advantage),
    result = M.clippedTerm(ratio, a);
  return (
    <Figure id="D13" label="Positive and negative signed clipping curves with a live ratio">
      <PlotPair ratio={ratio} />
      <Controls label="Ratio and coefficient">
        <Range label="Ratio ρ" value={ratio} onChange={setRatio} min={0} max={2} step={0.1} />
        <Select
          label="Coefficient A"
          value={advantage}
          onChange={setAdvantage}
          options={[
            ['1', '1'],
            ['-1', '−1'],
          ]}
        />
      </Controls>
      <p>
        A = {signed(a)}; ρ = {f(ratio)}; surrogate = {f(result.value)}; loss = {f(-result.value)}.
        Ratio derivative of this loss:{' '}
        {result.boundary ? 'kink; depends on the chosen subgradient' : f(-result.derivative)}.
      </p>
      <RLVRTable
        caption="The four tokens worked in the text"
        headers={['ρ', 'A', 'Term', 'Mean-surrogate derivative']}
        rows={[
          [1.4, 1],
          [0.6, -1],
          [0.9, 1],
          [1.1, -1],
        ].map(([r, coefficient]) => [
          f(r),
          f(coefficient),
          f(M.clippedTerm(r, coefficient).value),
          f(M.clippedTerm(r, coefficient).derivative / 4),
        ])}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D14 */
export function TokenReductionGeometry() {
  const [length, setLength] = useState(6),
    [zero, setZero] = useState(false);
  const lengths = zero ? [0, 0] : [2, length],
    values = [1, 3],
    result = M.tokenReduction(lengths, values, 6);
  return (
    <Figure id="D14" label="Two token meshes and three reduction denominators">
      <div className="rlvr-columns">
        {lengths.map((n, i) => (
          <div key={i} className="rlvr-entity" style={{ '--entity': palette[i] }}>
            <p>
              Response {'AB'[i]} · {n} included tokens
            </p>
            <div className="rlvr-tokens">
              {Array.from({ length: n }, (_, j) => (
                <span className="rlvr-token" key={j} style={{ '--entity': palette[i] }}>
                  <small>t={j + 1}</small>
                  <b>{values[i]}</b>
                </span>
              ))}
            </div>
            {n === 0 && <p>No included targets.</p>}
          </div>
        ))}
      </div>
      <Controls label="Response B length">
        <Range
          label="Response B token length"
          disabled={zero}
          value={length}
          onChange={setLength}
          min={1}
          max={6}
          step={1}
        />
        <Check label="Exclude every target" value={zero} onChange={setZero} />
      </Controls>
      <RLVRTable
        headers={['Reduction', 'Numerator', 'Denominator', 'Value']}
        rows={[
          [
            'Equal response means',
            zero ? 'no response means' : '1 + 3',
            zero ? '0 available responses' : '2 responses',
            f(result.response),
          ],
          ['Pooled tokens', f(result.numerator), `${result.tokens} included tokens`, f(result.pooled)],
          ['Fixed cap', f(result.numerator), '2 responses × 6 positions', f(result.fixed)],
        ]}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D15 */
export function ExactFiniteKL() {
  const [p, setP] = useState(0.8),
    [q, setQ] = useState(0.5),
    result = M.klRoutes(p, q);
  return (
    <Figure id="D15" label="Directed two-action policy-to-reference KL with signed terms">
      <div className="rlvr-columns">
        <Bars labels={['Policy action 1', 'Policy action 2']} values={result.masses} maximum={1} />
        <Bars
          labels={['Reference action 1', 'Reference action 2']}
          values={result.reference}
          maximum={1}
          colors={[M.roles.frozen, M.roles.frozen]}
        />
      </div>
      <Controls label="Two distributions">
        <Range label="Policy p₁" value={p} onChange={setP} />
        <Range label="Reference q₁" value={q} onChange={setQ} />
        <button type="button" onClick={() => setQ(p)}>
          Match q to p
        </button>
        <button
          type="button"
          onClick={() => {
            setP(1);
            setQ(0);
          }}
        >
          Missing support
        </button>
      </Controls>
      <Bars
        labels={['p₁ log(p₁/q₁)', 'p₂ log(p₂/q₂)']}
        values={result.terms}
        signed
        maximum={Math.max(1, ...result.terms.filter(Number.isFinite).map(Math.abs))}
      />
      <p>
        Policy ∥ reference KL = <strong>{f(result.value)}</strong> nats; exact derivative with
        respect to the policy logit = {f(result.exactDerivative)}.
      </p>
      <p>
        {Number.isFinite(result.value)
          ? 'Zero policy mass contributes zero; individual terms may be negative.'
          : 'Positive policy mass outside the reference support: the divergence is infinite.'}
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D16 */
export function SampledK3AndGradientRoutes() {
  const [p, setP] = useState(0.8),
    [q, setQ] = useState(0.5),
    result = M.klRoutes(p, q);
  return (
    <Figure id="D16" label="Three derivative graphs with the same matched forward value">
      <Svg height={340} label="Exact weights, detached weights and a differentiable ratio weight">
        {['Exact expectation', 'Detached sample', 'Ratio weighted'].map((name, i) => {
          const y = 50 + i * 110;
          return (
            <g key={name}>
              <Text x={10} y={y - 30} weight={600}>
                {name}
              </Text>
              <circle cx={40} cy={y} r="18" fill="none" stroke={M.roles.parameter} />
              <Text x={40} y={y + 5} anchor="middle" color={M.roles.parameter}>
                p
              </Text>
              <circle cx={180} cy={y} r="20" fill="none" stroke={M.roles.score} />
              <Text x={180} y={y + 5} anchor="middle">
                {i === 0 ? 'log' : 'k₃'}
              </Text>
              <circle cx={318} cy={y} r="20" fill="none" stroke={M.roles.score} />
              <Text x={318} y={y + 5} anchor="middle">
                Σ
              </Text>
              <Arrow x1={58} y1={y} x2={160} y2={y} />
              <Arrow x1={200} y1={y} x2={298} y2={y} />
              <path
                d={`M40,${y + 18}V${y + 32}H318V${y + 20}`}
                fill="none"
                stroke={i === 1 ? M.roles.frozen : M.roles.parameter}
                strokeDasharray={i === 1 ? '4 5' : undefined}
              />
              <Text
                x={180}
                y={y + 52}
                anchor="middle"
                color={i === 1 ? M.roles.frozen : M.roles.parameter}
              >
                {i === 1
                  ? 'p weights detached'
                  : i === 2
                    ? 'ratio p / p(old), value 1, differentiates'
                    : 'p weights differentiate'}
              </Text>
            </g>
          );
        })}
      </Svg>
      <Controls label="Current and reference probabilities">
        <Range label="Current p" value={p} onChange={setP} min={0.05} max={0.95} />
        <Range label="Reference q" value={q} onChange={setQ} min={0.05} max={0.95} />
      </Controls>
      <RLVRTable
        headers={['Derivative route', 'Forward value', 'Policy-logit derivative']}
        rows={[
          ['Exact expectation', f(result.value), f(result.exactDerivative)],
          ['Fixed samples; p weights detached', f(result.sampledValue), f(result.partialDerivative)],
          ['Differentiable ratio, old = current', f(result.sampledValue), f(result.exactDerivative)],
        ]}
      />
      <RLVRTable
        headers={['Action', 'p mass', 'q/p', 'k₃', 'Weighted contribution']}
        rows={result.masses.map((mass, i) => [
          i + 1,
          f(mass),
          f(result.reference[i] / mass),
          f(result.k3[i]),
          f(mass === 0 ? 0 : mass * result.k3[i]),
        ])}
      />
      <p className="rlvr-note">
        The reference q is fixed. A solid amber weight route is differentiated; the dashed route is
        detached. Values agree under matched sampling and support; derivatives need not.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D17 */
export function AnySuccessVersusMixedGroup() {
  const [p, setP] = useState(0.25),
    [size, setSize] = useState('4'),
    g = Number(size),
    result = M.samplingEvents(p, g);
  const points = Array.from({ length: 101 }, (_, i) => i / 100),
    rows = M.enumerateBaselines(p, g).rows;
  return (
    <Figure id="D17" label="Outcome groups and the distinct any-success and mixed-group probabilities">
      <Plot
        series={[
          { color: palette[0], points: points.map((x) => [x, M.samplingEvents(x, g).any]) },
          { color: palette[1], points: points.map((x) => [x, M.samplingEvents(x, g).mixed]) },
        ]}
        xLabel="Pass probability p per response"
        yLabel="Group event probability (IID)"
        point={{ x: p }}
      />
      <p>
        <span style={{ color: palette[0] }}>Blue: at least one pass</span> ·{' '}
        <span style={{ color: palette[1] }}>Rose: mixed rewards</span>
      </p>
      <Controls label="Pass probability and group size">
        <Range label="Pass probability p" value={p} onChange={setP} />
        <Select
          label="Group size G"
          value={size}
          onChange={setSize}
          options={['2', '3', '4', '5']}
        />
        <button type="button" onClick={() => setP(0.9)}>
          p = .9
        </button>
      </Controls>
      <Cells
        values={[result.failure, result.mixed, result.success, result.any]}
        labels={['All fail', 'Mixed', 'All pass', 'Any pass']}
      />
      <RLVRTable
        caption={`All ${rows.length} outcome groups for G = ${g}`}
        headers={['Group', 'Event', 'Probability']}
        rows={rows.map((row) => [
          row.outcomes.join(' '),
          row.outcomes.every((r) => r === 0)
            ? 'All fail'
            : row.outcomes.every((r) => r === 1)
              ? 'All pass; any pass'
              : 'Mixed; any pass',
          f(row.probability),
        ])}
        limit={8}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D18 */
export function SupportAndEntropy() {
  const [temperature, setTemperature] = useState(1),
    [topK, setTopK] = useState('0'),
    result = M.samplingDistribution(temperature, Number(topK));
  return (
    <Figure id="D18" label="Temperature-scaled response masses and support deletion">
      <Bars
        labels={['A: correct 72', 'C: wrong 24', 'D: malformed']}
        values={result.probabilities}
        colors={[palette[0], palette[2], palette[3]]}
        maximum={1}
      />
      <Controls label="Temperature and top-k">
        <Range
          label="Temperature T"
          value={temperature}
          onChange={setTemperature}
          min={0.1}
          max={3}
          step={0.1}
        />
        <Select
          label="Top-k support"
          value={topK}
          onChange={setTopK}
          options={[['0', 'No truncation'], '1', '2', '3']}
        />
      </Controls>
      <div className="rlvr-tokens">
        {result.probabilities.map((mass, i) => (
          <span key={i} className="rlvr-token" style={{ '--entity': palette[[0, 2, 3][i]] }}>
            <b>{'ACD'[i]}</b>
            <small>{mass > 0 ? 'in support' : 'zero support'}</small>
          </span>
        ))}
      </div>
      <p>
        Entropy = {f(result.entropy)} nats; expected answer reward = {f(result.expectedReward)}.
        Reward is attached only to A.
      </p>
      <p className="rlvr-note">
        Three whole responses stand in for the support operation; the real program samples token
        distributions over 260 addresses.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D19 */
export function PromptSelectionAndContrast() {
  const [strategy, setStrategy] = useState('uniform'),
    [step, setStep] = useState(1),
    [theta, setTheta] = useState(0),
    [difficulty, setDifficulty] = useState(-2);
  return (
    <Figure
      id="D19"
      label="Two tasks sharing one parameter, with editable start, offset and selection rule"
    >
      <DataView file="mechanisms.json">
        {(data) => {
          const simulation = M.finiteScheduler(strategy, data.finiteUniformTape, theta, [
              difficulty,
              1,
            ]),
            row = simulation.history[step - 1],
            counts = [0, 0];
          simulation.history.slice(0, step).forEach((item) => counts[item.task]++);
          return (
            <>
              <Svg height={150} label="One shared theta feeding two task-conditioned probabilities">
                <circle cx={180} cy={26} r="18" fill="none" stroke={M.roles.parameter} />
                <Text x={180} y={31} anchor="middle">
                  θ
                </Text>
                <Text x={206} y={31} color={M.roles.parameter}>
                  = {f(row.theta_before)}
                </Text>
                {[0, 1].map((i) => (
                  <g key={i}>
                    <Arrow
                      x1={i ? 194 : 166}
                      y1={40}
                      x2={95 + i * 170}
                      y2={66}
                      color={row.task === i ? M.roles.parameter : M.roles.frozen}
                    />
                    <Text x={95 + i * 170} y={86} anchor="middle" color={palette[i]}>
                      Task {i + 1}: offset {f(simulation.task_offsets[i])}
                    </Text>
                    <Text x={95 + i * 170} y={108} anchor="middle">
                      p = {f(row.probabilities[i], 4)}
                    </Text>
                    <Text x={95 + i * 170} y={130} anchor="middle" color="#b5b9c6">
                      chosen {counts[i]} of {step} so far
                    </Text>
                  </g>
                ))}
              </Svg>
              <Controls label="Simulator settings">
                <Select
                  label="Selection rule"
                  value={strategy}
                  onChange={setStrategy}
                  options={['uniform', 'easy-first', 'mixed-rate']}
                />
                <Range label="Step" value={step} onChange={setStep} min={1} max={24} step={1} />
                <Range
                  label="Starting θ"
                  value={theta}
                  onChange={setTheta}
                  min={-2}
                  max={2}
                  step={0.25}
                />
                <Range
                  label="Task 1 logit offset"
                  value={difficulty}
                  onChange={setDifficulty}
                  min={-4}
                  max={0}
                  step={0.25}
                />
              </Controls>
              <Bars
                labels={['Task 1 sampling share', 'Task 2 sampling share']}
                values={row.proposed_weights}
                maximum={1}
              />
              <p>
                Pass probabilities now {f(row.probabilities[0], 4)} and {f(row.probabilities[1], 4)};
                mixed-group probabilities {f(row.mixed_probabilities[0], 4)} and{' '}
                {f(row.mixed_probabilities[1], 4)}. Step {step} draws task {row.task + 1}; outcomes{' '}
                {row.outcomes.join(' ')}; same-group
                gradient {f(row.same_group_logit_gradient)}; θ after the step {f(row.theta_after)}.
                Over all 24 steps the tasks are chosen {simulation.task_counts.join(' and ')} times,
                ending at θ = {f(simulation.history.at(-1).theta_after)} and task probabilities{' '}
                {simulation.task_offsets
                  .map((offset) =>
                    f(1 / (1 + Math.exp(-simulation.history.at(-1).theta_after - offset)), 4),
                  )
                  .join(' and ')}
                .
              </p>
              <p className="rlvr-note">
                Finite Bernoulli calculation using 120 uniform draws from Python seed 11. The
                default settings reproduce the program's three histories; other settings give a new
                finite illustration, not neural or GSM8K training.
              </p>
            </>
          );
        }}
      </DataView>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D20 */
function ByteStrip({ ids, color, label }) {
  const perRow = 8,
    cellW = 38,
    gap = 4,
    rowH = 44;
  const cells = [{ prompt: true }, ...ids.map((id) => ({ id })), { pad: true }];
  const rows = Math.ceil(cells.length / perRow);
  return (
    <Svg height={rows * (rowH + gap) + 4} label={label}>
      {cells.map((cell, i) => {
        const x = 10 + (i % perRow) * (cellW + gap) + 6,
          y = 4 + Math.floor(i / perRow) * (rowH + gap);
        const excluded = cell.prompt || cell.pad;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={cellW}
              height={rowH}
              rx="3"
              fill={excluded ? 'none' : `${color}33`}
              stroke={excluded ? M.roles.frozen : cell.id === 257 ? '#ffffff' : color}
              strokeDasharray={excluded ? '4 3' : undefined}
              strokeWidth={cell.id === 257 ? 2 : 1}
            />
            <Text x={x + cellW / 2} y={y + 18} anchor="middle" color={excluded ? M.roles.frozen : '#e4e5ec'} mono>
              {cell.prompt
                ? 'x…'
                : cell.pad
                  ? 'PAD'
                  : cell.id === 257
                    ? 'EOS'
                    : cell.id === 10
                      ? '↵'
                      : cell.id === 32
                        ? '␠'
                        : String.fromCharCode(cell.id)}
            </Text>
            <Text x={x + cellW / 2} y={y + 36} anchor="middle" color="#b5b9c6">
              {cell.prompt ? 'ctx' : cell.pad ? '256' : cell.id}
            </Text>
          </g>
        );
      })}
    </Svg>
  );
}
export function VerifiedSelectionLineage() {
  const [mode, setMode] = useState('as-sampled');
  const texts = M.exampleResponses.map((text) =>
      mode === 'none' ? text.replace(/#### 72/g, '#### 24') : text,
    ),
    rewards = texts.map((text) => M.verdict(text, '72').reward),
    coefficients = M.groupStatistics(rewards, { scaled: false }).advantages;
  const kept = rewards.flatMap((r, i) => (r ? [i] : []));
  return (
    <Figure
      id="D20"
      label="Sampled responses with their lineage, the kept response targets and the skipped case"
    >
      <Svg height={210} label="Each response's lineage and whether it becomes a likelihood target">
        {rewards.map((r, i) => {
          const y = 24 + i * 44;
          return (
            <g key={i}>
              <text x={10} y={y} style={{ fill: palette[i] }}>
                <tspan>W</tspan>
                <tspan dy="4" style={{ fontSize: 13 }}>
                  demo
                </tspan>
                <tspan dy="-4"> · Natalia · {letters[i]}</tspan>
              </text>
              <Text x={10} y={y + 22} color="#b5b9c6">
                reward {r} · centred {f(coefficients[i])}
              </Text>
              <Arrow x1={168} y1={y - 4} x2={244} y2={y - 4} color={palette[i]} dashed={!r} />
              <Text x={252} y={y} color={r ? '#e4e5ec' : M.roles.frozen}>
                {r ? 'target kept' : 'no target'}
              </Text>
            </g>
          );
        })}
        <Text x={10} y={200} color="#b5b9c6">
          Solid arrow: kept sequence. Dashed: discarded.
        </Text>
      </Svg>
      <Controls label="Selection case">
        <Select
          label="Selection case"
          value={mode}
          onChange={setMode}
          options={[
            ['as-sampled', 'As sampled'],
            ['none', 'Every answer wrong'],
          ]}
        />
      </Controls>
      <p>
        {kept.length
          ? `${kept.length} kept responses give one likelihood update. B's wrong derivation becomes a target because its final 72 passes.`
          : 'No accepted response: no response targets and no optimizer update.'}
      </p>
      {kept.map((i) => (
        <div key={i}>
          <p style={{ color: palette[i] }}>
            Response {letters[i]} target bytes plus EOS; the prompt (x…) and padding are excluded
          </p>
          <ByteStrip
            ids={[...new TextEncoder().encode(texts[i]), 257]}
            color={palette[i]}
            label={`Response ${letters[i]}: ${texts[i].length} byte targets and EOS, prompt and padding excluded`}
          />
        </div>
      ))}
      <p className="rlvr-note">
        Constructed lineage: checkpoint W<sub>demo</sub>, Natalia's prompt, responses A–D written as
        examples (no sampling seed), strict final-marker contract with gold 72.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D21 */
export function AcceptanceConfusionMatrix() {
  const [p, setP] = useState(0.2),
    [fp, setFP] = useState(0.1),
    [fn, setFN] = useState(0.2),
    result = M.confusion(p, fp, fn);
  const x0 = 40,
    y0 = 36,
    side = 280,
    split = x0 + side * p;
  const successAccepted = side * (1 - fn),
    failureAccepted = side * fp;
  const [tp, fnm] = result.cells[0],
    [fpm, tn] = result.cells[1];
  const area = (x, y, w, h, fill, stroke, text, key) => (
    <g key={key}>
      <rect x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} fill={fill} stroke={stroke} />
      {w > 52 && h > 22 && (
        <Text x={x + w / 2} y={y + h / 2 + 5} anchor="middle">
          {text}
        </Text>
      )}
    </g>
  );
  const barY = y0 + side + 34,
    acceptedWidth = side * result.accepted;
  return (
    <Figure
      id="D21"
      label="Unit square split by true success and by acceptance; the accepted region is outlined"
      note="Areas are probability masses. Columns split the responses by truth; within each column the upper part is accepted. The violet outline encloses everything accepted; precision is the blue share of that outline, drawn again as the bar below."
    >
      <Svg height={barY + 44} label="Area diagram of true success by acceptance with the precision bar">
        <Text x={x0} y={22} color={palette[0]}>
          ← true success
        </Text>
        <Text x={x0 + side} y={22} anchor="end" color={palette[1]}>
          true failure →
        </Text>
        {area(x0, y0, side * p, successAccepted, `${palette[0]}55`, palette[0], f(tp, 3), 'tp')}
        {area(x0, y0 + successAccepted, side * p, side - successAccepted, `${palette[0]}18`, palette[0], f(fnm, 3), 'fn')}
        {area(split, y0, side * (1 - p), failureAccepted, `${palette[1]}55`, palette[1], f(fpm, 3), 'fp')}
        {area(split, y0 + failureAccepted, side * (1 - p), side - failureAccepted, `${palette[1]}14`, palette[1], f(tn, 3), 'tn')}
        <path
          d={`M${x0},${y0}H${x0 + side}V${y0 + failureAccepted}H${split}V${y0 + successAccepted}H${x0}Z`}
          fill="none"
          stroke={M.roles.score}
          strokeWidth="3"
        />
        <Text x={x0 - 6} y={y0 + 14} anchor="end" color={M.roles.score}>
          acc.
        </Text>
        <Text x={x0 - 6} y={y0 + side - 4} anchor="end" color="#b5b9c6">
          rej.
        </Text>
        <rect x={x0} y={barY} width={acceptedWidth * (tp / Math.max(result.accepted, 1e-12))} height={14} fill={palette[0]} />
        <rect
          x={x0 + acceptedWidth * (tp / Math.max(result.accepted, 1e-12))}
          y={barY}
          width={acceptedWidth * (fpm / Math.max(result.accepted, 1e-12))}
          height={14}
          fill={palette[1]}
        />
        <rect x={x0} y={barY} width={Math.max(acceptedWidth, 0.5)} height={14} fill="none" stroke={M.roles.score} strokeWidth="2" />
        <Text x={x0} y={barY - 8} color={M.roles.score}>
          all accepted mass {f(result.accepted, 4)}
        </Text>
        <Text x={x0} y={barY + 34}>
          precision = blue / whole bar = {f(result.precision, 4)}
        </Text>
      </Svg>
      <Controls label="Prevalence and error rates">
        <Range label="True-success prevalence" value={p} onChange={setP} />
        <Range label="False-positive rate" value={fp} onChange={setFP} />
        <Range label="False-negative rate" value={fn} onChange={setFN} />
      </Controls>
      <p>
        Out of 100 responses: {f(tp * 100, 2)} true successes accepted, {f(fnm * 100, 2)} rejected;{' '}
        {f(fpm * 100, 2)} true failures accepted, {f(tn * 100, 2)} rejected. Accepted mass{' '}
        {f(result.accepted)}; precision = true successes accepted ÷ all accepted ={' '}
        {f(result.precision)}.
      </p>
      <p className="rlvr-note">
        The false-positive rate divides by true failures; the false-negative rate divides by true
        successes. Truth is known here only because the example is constructed.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D22 */
export function AffineRewardCorrection() {
  const [fp, setFP] = useState(0.1),
    [fn, setFN] = useState(0.2),
    [epsilon, setEpsilon] = useState(0),
    result = M.correctedRewards([1, 0, 1, 0], fp, fn, epsilon);
  return (
    <Figure id="D22" label="Observed rewards, the known-rate correction and the scaled coefficients">
      <div className="rlvr-columns">
        <Bars
          labels={['A raw', 'B raw', 'C raw', 'D raw']}
          values={result.raw.advantages}
          signed
          maximum={2}
        />
        <Bars
          labels={['A corrected', 'B corrected', 'C corrected', 'D corrected']}
          values={result.transformed?.advantages || [null, null, null, null]}
          signed
          maximum={2}
        />
      </div>
      <Controls label="Known error rates">
        <Range label="Known FP rate" value={fp} onChange={setFP} />
        <Range label="Known FN rate" value={fn} onChange={setFN} />
        <Check
          label="Fixed epsilon .0001"
          value={epsilon > 0}
          onChange={(value) => setEpsilon(value ? 0.0001 : 0)}
        />
      </Controls>
      <p>
        Scale 1 − FP − FN = {f(result.scale)}.{' '}
        {result.corrected
          ? `Raw SD ${f(result.raw.std)}; corrected SD ${f(result.transformed.std)}; fixed epsilon ${epsilon}.`
          : 'The scale is not positive, so the correction is not defined and the corrected columns show —.'}
      </p>
      <RLVRTable
        headers={['Response', 'Observed', 'Corrected', 'Raw scaled', 'Corrected scaled']}
        rows={[1, 0, 1, 0].map((r, i) => [
          letters[i],
          r,
          f(result.corrected?.[i]),
          f(result.raw.advantages[i]),
          f(result.transformed?.advantages[i]),
        ])}
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ D23 */
export function CorrelatedTestOutcomeGrid() {
  const [mode, setMode] = useState('none'),
    result = M.corruptionGrid(mode);
  return (
    <Figure id="D23" label="Four responses by three tests with corruption masks">
      <div className="rlvr-columns">
        {[
          ['Clean tests', result.clean],
          ['Edited tests', result.edited],
        ].map(([name, grid]) => (
          <div key={name}>
            <p>{name} · tests 1, 2, 3</p>
            <div className="rlvr-grid" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}>
              {grid.flatMap((row, i) =>
                row.map((value, j) => (
                  <div
                    className="rlvr-cell"
                    key={`${i}-${j}`}
                    style={{
                      borderColor: palette[i],
                      outline:
                        name === 'Edited tests' && result.mask[i][j] ? '2px solid #fff' : 'none',
                      background: value ? `${palette[i]}44` : 'transparent',
                    }}
                  >
                    <small>
                      {letters[i]}·T{j + 1}
                    </small>
                    <strong>{value}</strong>
                  </div>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
      <Controls label="Corruption pattern">
        <Select
          label="Corruption pattern"
          value={mode}
          onChange={setMode}
          options={[
            ['none', 'None'],
            ['cell', 'One cell'],
            ['row', 'Row A'],
            ['column', 'Test 2 column'],
            ['all', 'Every cell'],
          ]}
        />
      </Controls>
      <RLVRTable
        headers={['Response', 'Mean test reward', 'Centred', 'Scaled coefficient']}
        rows={result.rewards.map((r, i) => [
          letters[i],
          f(r),
          f(result.centered[i]),
          f(result.advantages[i]),
        ])}
      />
      <p className="rlvr-note">
        A white outline marks a flipped cell; row colours keep each response's identity. Rewards
        and coefficients come from the edited grid.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D24 */
export function SpecificationCounterexampleTrace() {
  const [kind, setKind] = useState('answer'),
    [strong, setStrong] = useState(false);
  const cases = {
    answer: [
      '48/2=20; 48+20=68.\n#### 72',
      'Final number equals 72',
      'Correct derivation plus final answer',
    ],
    tests: ['Candidate x, checked only at y=0', 'Passes the two y=0 tests', 'Also passes (2,3) → 5'],
    format: [
      '<answer></answer>',
      'Opening and closing answer tags',
      'Nonempty numeric answer to the task',
    ],
  };
  const row = cases[kind];
  return (
    <Figure id="D24" label="An accepted weak property and the first stronger check that differs">
      <div className="rlvr-raw">{row[0]}</div>
      <Controls label="Counterexample and contract">
        <Select
          label="Counterexample"
          value={kind}
          onChange={setKind}
          options={[
            ['answer', 'Answer vs steps'],
            ['tests', 'Program tests'],
            ['format', 'Empty answer tag'],
          ]}
        />
        <Check label="Apply the stronger contract" value={strong} onChange={setStrong} />
      </Controls>
      <RLVRTable
        headers={['Property', 'Verdict', 'What decides it']}
        rows={[
          [
            row[1],
            'accepted',
            kind === 'answer'
              ? 'Exact final numeric comparison'
              : kind === 'tests'
                ? 'The two y=0 tests'
                : 'Tag pattern',
          ],
          [
            row[2],
            strong ? 'rejected' : 'not checked',
            strong
              ? 'An explicit counterexample or a reasoning annotation'
              : 'Outside the weak contract',
          ],
        ]}
      />
      <p>
        {strong
          ? 'The stronger property exposes the gap.'
          : 'A high reward under the weak contract does not establish the stronger property.'}{' '}
        The counterexample says nothing about a model's intent.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D25 */
export function ReasoningAnswerJointMass() {
  const [pc, setPC] = useState(0.25),
    [alpha, setAlpha] = useState(0.8),
    [b, setB] = useState(0.2),
    result = M.reasoningMass(pc, alpha, b);
  const rows = [
    { height: 200 * pc, y: 40, probability: alpha, colors: [palette[0], palette[1]] },
    { height: 200 * (1 - pc), y: 40 + 200 * pc, probability: b, colors: [palette[2], palette[3]] },
  ];
  return (
    <Figure id="D25" label="Area-proportional joint masses of reasoning class and answer success">
      <Svg height={274} label="Unit rectangle split by reasoning class and by answer success">
        <Text x={10} y={22}>
          Correct answer left · wrong answer right
        </Text>
        {rows.map((row, i) => (
          <g key={i}>
            <rect
              x={10}
              y={row.y}
              width={220 * row.probability}
              height={row.height}
              fill={`${row.colors[0]}66`}
              stroke={row.colors[0]}
            />
            <rect
              x={10 + 220 * row.probability}
              y={row.y}
              width={220 * (1 - row.probability)}
              height={row.height}
              fill={`${row.colors[1]}55`}
              stroke={row.colors[1]}
            />
            <Text
              x={238}
              y={
                i === 0
                  ? Math.min(row.y + Math.max(14, row.height / 2 + 5), 222)
                  : Math.max(row.y + row.height / 2 + 5, rows[0].y + 30)
              }
            >
              {i === 0 ? 'Correct reasoning' : 'Wrong reasoning'}
            </Text>
          </g>
        ))}
        <Text x={10} y={264}>
          Whole rectangle = 1; each area is a joint probability.
        </Text>
      </Svg>
      <Controls label="Reasoning prevalence and conditional answer success">
        <Range label="P(correct reasoning)" value={pc} onChange={setPC} min={0.05} max={0.95} />
        <Range label="P(answer | correct reasoning) α" value={alpha} onChange={setAlpha} />
        <Range label="P(answer | wrong reasoning) b" value={b} onChange={setB} />
        <button
          type="button"
          onClick={() => {
            setAlpha(b);
            setB(alpha);
          }}
        >
          Swap α and b
        </button>
      </Controls>
      <Cells
        values={result.cells.flat()}
        labels={[
          'Correct reasoning, answer',
          'Correct reasoning, wrong answer',
          'Wrong reasoning, answer',
          'Neither',
        ]}
      />
      <p>
        Answer mean {f(result.mean)}; population SD {f(result.std)}. Expected coefficient given
        correct reasoning {f(result.correct)}; given wrong reasoning {f(result.incorrect)}
        {result.correct === null ? ' (not defined when every response or none passes)' : ''}.
      </p>
    </Figure>
  );
}

/* ------------------------------------------------------------------ D26 */
export function AnswerAndReasoningEvaluation() {
  const [none, setNone] = useState(false),
    [unknown, setUnknown] = useState(false);
  const answers = Array.from({ length: 8 }, (_, i) => !none && i < 2),
    reasoning = Array.from({ length: 8 }, (_, i) => (unknown ? null : i === 0)),
    count = answers.filter(Boolean).length,
    joint = unknown ? null : answers.filter((a, i) => a && reasoning[i]).length;
  return (
    <Figure id="D26" label="Eight annotated responses with answer and reasoning denominators">
      <Controls label="Annotation cases">
        <Check label="No answer passes" value={none} onChange={setNone} />
        <Check label="Reasoning annotations missing" value={unknown} onChange={setUnknown} />
      </Controls>
      <RLVRTable
        headers={['Quantity', 'Numerator / denominator', 'Value']}
        rows={[
          ['Answer fraction', `${count} / 8`, f(count / 8)],
          ['Correct answer and reasoning', `${joint === null ? '—' : joint} / 8`, f(joint === null ? null : joint / 8)],
          [
            'Reasoning among answer passes',
            `${joint === null ? '—' : joint} / ${count}`,
            count && joint !== null ? f(joint / count) : '— (no conditional sample)',
          ],
        ]}
      />
      <RLVRTable
        headers={['Response', 'Answer passes', 'Reasoning check']}
        rows={answers.map((a, i) => [
          <span style={{ color: palette[i % 4] }}>Response {i + 1}</span>,
          a ? 'yes' : 'no',
          reasoning[i] === null ? 'not annotated' : reasoning[i] ? 'yes' : 'no',
        ])}        limit={8}
      />
      <p className="rlvr-note">
        Constructed independent annotations, not a learned judge or a measured policy.
      </p>
    </Figure>
  );
}
