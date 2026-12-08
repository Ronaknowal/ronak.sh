import { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Table,
  SvgTable,
  Status,
  Plot,
  Drawing,
  T,
  useEvidence,
  EvidenceState,
  colors,
  fmt,
} from './TestTimeShared.jsx';

const muted = '#9aa1ad';

export function CandidateInspector() {
  const state = useEvidence(),
    [question, setQuestion] = useState(1),
    [seed, setSeed] = useState(29),
    [count, setCount] = useState(8);
  if (!state.data)
    return (
      <Figure id="D14" caption="Saved fixed-model outputs">
        <EvidenceState state={state} />
      </Figure>
    );
  const { detail, questions } = state.data,
    q = questions[question];
  const row = detail.find(
      (r) => r.question_id === q.id && r.seed === seed && r.method === `vote${count}`,
    ),
    greedy = detail.find((r) => r.question_id === q.id && r.method === 'greedy');
  return (
    <Figure
      id="D14"
      caption="Saved CPU outputs from the pinned Flan-T5-small model. Selection uses candidate text only; gold joins after the evaluation boundary. Sample colours keep identity within the current pool."
    >
      <p>
        <strong>Question {question + 1}.</strong> {q.question}
      </p>
      <Controls
        reset={() => {
          setQuestion(1);
          setSeed(29);
          setCount(8);
        }}
      >
        <Select
          label="Question"
          value={question}
          options={questions.map((_, i) => [i, String(i + 1)])}
          onChange={(v) => setQuestion(Number(v))}
        />
        <Select
          label="Seed"
          value={seed}
          options={[17, 29, 43].map((v) => [v, String(v)])}
          onChange={(v) => setSeed(Number(v))}
        />
        <Select
          label="Candidates N"
          value={count}
          options={[1, 4, 8].map((v) => [v, String(v)])}
          onChange={(v) => setCount(Number(v))}
        />
      </Controls>
      <Status>
        Selected {row.answer ?? 'abstain'} · {row.tokens} tokens · {fmt(row.cpu_seconds, 3)} CPU s ·{' '}
        {`greedy “${greedy.candidates[0].text || 'empty'}” → ${greedy.answer ?? 'invalid'}`}
      </Status>
      <hr style={{ border: 0, borderTop: '1px dashed #ffc56b' }} />
      <p>
        Gold {row.gold}: selected {row.correct ? '✓' : '×'}; correct in pool: {row.oracle ? 'yes' : 'no'}; greedy{' '}
        {greedy.correct ? '✓' : '×'}.
      </p>
      <SvgTable
        label="Candidates in the current pool"
        headers={['#', 'Raw text', 'Group', 'Tokens', 'CPU s']}
        rows={row.candidates.map((c, i) => [
          i + 1,
          c.text || '(empty)',
          c.answer ?? 'invalid',
          c.generated_tokens,
          fmt(c.cpu_seconds, 4),
        ])}
        color={(i, j) => (j === 0 ? colors[i] : undefined)}
        outline={(i, j) => j === 2 && row.candidates[i].answer != null && row.candidates[i].answer === row.answer}
      />
    </Figure>
  );
}
export function OutcomeGrid() {
  const state = useEvidence();
  if (!state.data)
    return (
      <Figure id="D15" caption="Saved question-by-method outcomes">
        <EvidenceState state={state} />
      </Figure>
    );
  const { detail, questions, summary } = state.data;
  function marks(id, method) {
    return detail
      .filter((r) => r.question_id === id && r.method === method)
      .map((r) => (
        <span
          key={r.seed ?? 'greedy'}
          className={`ttc-cell ${r.correct ? 'ttc-selected' : ''}`}
          style={{ color: r.correct ? colors[0] : r.coverage ? colors[2] : '#adb3be' }}
        >
          {r.seed != null ? `${r.seed}: ` : ''}
          {r.correct ? '✓' : r.coverage ? '×' : '∅'}
        </span>
      ));
  }
  return (
    <Figure
      id="D15"
      caption="✓ correct; × wrong numeric answer; ∅ abstain. Sampling cells label seeds 17/29/43; these repeats are not independent questions."
    >
      <Table
        headers={['Question', 'Greedy', 'N = 1', 'N = 4', 'N = 8']}
        rows={questions.map((q, i) => [
          i + 1,
          ...['greedy', 'vote1', 'vote4', 'vote8'].map((m) => marks(q.id, m)),
        ])}
      />
      <Table
        headers={['Method', 'Correct / all trials', 'Parsed / all trials']}
        rows={summary.map((r) => [
          r.method,
          `${Math.round(r.correct * r.question_seed_rows)} / ${r.question_seed_rows}`,
          `${Math.round(r.coverage * r.question_seed_rows)} / ${r.question_seed_rows}`,
        ])}
      />
    </Figure>
  );
}
export function ObservedCost() {
  const state = useEvidence(),
    [metric, setMetric] = useState('tokens');
  if (!state.data)
    return (
      <Figure id="D16" caption="Four observed policy means">
        <EvidenceState state={state} />
      </Figure>
    );
  const rows = state.data.summary,
    label = metric === 'tokens' ? 'Mean generated tokens' : 'Mean serial CPU seconds',
    max = metric === 'tokens' ? 20 : 1;
  return (
    <Figure
      id="D16"
      caption="Four observed policy means, no fitted scaling curve. Only the sampled N = 1/4/8 points are connected. The nearby greedy and N = 1 coordinates are distinguished by their exact table values."
    >
      <Plot
        xMax={max}
        yMax={5}
        xLabel={label}
        yLabel="Selected accuracy (%)"
        series={[
          { name: 'Greedy', color: colors[2], points: [[rows[0][metric], rows[0].correct * 100]] },
          {
            name: 'Sampled plurality N = 1 → 4 → 8',
            color: colors[0],
            line: true,
            points: rows.slice(1).map((r) => [r[metric], r.correct * 100]),
          },
        ]}
      />
      <Controls reset={() => setMetric('tokens')}>
        <Select
          label="Cost axis"
          value={metric}
          options={[
            ['tokens', 'Tokens'],
            ['cpu_seconds', 'CPU seconds'],
          ]}
          onChange={setMetric}
        />
      </Controls>
      <Status>
        Sampled accuracy stays at 1/36 while mean token work grows from {fmt(rows[1].tokens)} to{' '}
        {fmt(rows[3].tokens)}. The zero-width greedy interval does not prove population accuracy is
        zero.
      </Status>
      <SvgTable
        label="Observed policy means with question-bootstrap intervals"
        headers={['Method', metric === 'tokens' ? 'Tokens' : 'CPU s', 'Accuracy %', '95% interval %']}
        rows={rows.map((r) => [
          r.method,
          fmt(r[metric], 6),
          fmt(r.correct * 100, 6),
          r.question_bootstrap95.map((x) => fmt(x * 100, 3)).join(' to '),
        ])}
      />
    </Figure>
  );
}
const correct = [4, 7];
export function PassAtK() {
  const pairs = [];
  for (let i = 1; i <= 8; i++) for (let j = i + 1; j <= 8; j++) pairs.push([i, j]);
  const hits = pairs.filter(([i, j]) => correct.includes(i) || correct.includes(j)).length;
  return (
    <Figure
      id="D22"
      caption="A constructed pool of eight attempts with two correct (attempts 4 and 7). Blue ✓ = correct attempt, × = wrong. The same pool gives three different numbers: realized prefix opportunity, the random-subset pass@2 estimate, and selected correctness."
    >
      <Drawing
        label="Eight attempts, the first-two prefix, all 28 two-attempt subsets and the selector's returned attempt"
        layout={(w, fs) => {
          const cs = Math.min(2.6 * fs, w / 8 - 0.3 * fs),
            step = w / 8,
            rowY = 3 * fs,
            gs = Math.min(2.2 * fs, (w - 2.2 * fs) / 7.3),
            gx = 2.2 * fs,
            gy = rowY + cs + 8.4 * fs;
          return { cs, step, rowY, gs, gx, gy, height: gy + 7 * gs + 4.2 * fs };
        }}
      >
        {({ fs, cs, step, rowY, gs, gx, gy }) => (
          <>
            <path
              d={`M${0.15 * step} ${rowY - 0.6 * fs}V${rowY - 1.1 * fs}H${1.85 * step}V${rowY - 0.6 * fs}`}
              fill="none"
              stroke="#ffc56b"
            />
            <T x={0} y={1.1 * fs} fill="#ffc56b">
              First two: no correct → prefix opportunity 0
            </T>
            {Array.from({ length: 8 }, (_, k) => {
              const n = k + 1,
                ok = correct.includes(n),
                x = k * step + (step - cs) / 2;
              return (
                <g key={n}>
                  <rect
                    x={x}
                    y={rowY}
                    width={cs}
                    height={cs}
                    fill={ok ? colors[0] : '#30343c'}
                    fillOpacity={ok ? 0.35 : 1}
                    stroke={n === 5 ? '#fff' : ok ? colors[0] : '#5d626d'}
                    strokeWidth={n === 5 ? 3 : 1}
                  />
                  <T x={x + cs / 2} y={rowY + cs / 2 + 0.36 * fs} anchor="middle">
                    {n}
                  </T>
                  <T x={x + cs / 2} y={rowY + cs + 1.3 * fs} anchor="middle" fill={ok ? colors[0] : muted}>
                    {ok ? '✓' : '×'}
                  </T>
                </g>
              );
            })}
            <T x={0} y={rowY + cs + 3 * fs}>
              Selector returns attempt 5 (white outline)
            </T>
            <T x={0} y={rowY + cs + 4.4 * fs}>
              → selected correctness 0
            </T>
            <T x={0} y={gy - 2 * fs} weight={600}>
              All 28 ways to choose 2 of the 8 attempts
            </T>
            {Array.from({ length: 7 }, (_, k) => (
              <g key={k}>
                <T x={gx - 0.5 * fs} y={gy + k * gs + gs / 2 + 0.36 * fs} anchor="end" fill={muted}>
                  {k + 1}
                </T>
                <T x={gx + k * gs + gs / 2} y={gy - 0.3 * fs} anchor="middle" fill={muted}>
                  {k + 2}
                </T>
              </g>
            ))}
            {pairs.map(([i, j]) => {
              const hit = correct.includes(i) || correct.includes(j);
              return (
                <rect
                  key={`${i}-${j}`}
                  x={gx + (j - 2) * gs + 1}
                  y={gy + (i - 1) * gs + 1}
                  width={gs - 2}
                  height={gs - 2}
                  fill={hit ? colors[0] : '#24272d'}
                  fillOpacity={hit ? 0.55 : 1}
                  stroke={hit ? colors[0] : '#4b505b'}
                />
              );
            })}
            <T x={0} y={gy + 7 * gs + 1.5 * fs}>
              {hits} of 28 pairs contain a correct attempt
            </T>
            <T x={0} y={gy + 7 * gs + 3 * fs}>
              pass@2 = 1 − 15/28 = 13/28
            </T>
          </>
        )}
      </Drawing>
      <p>
        Rows and columns of the triangle are the two attempt numbers in a pair; shaded cells are pairs that
        include attempt 4 or 7.
      </p>
    </Figure>
  );
}
