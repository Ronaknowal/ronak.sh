import { useState } from 'react';
import {
  pool,
  schedule,
  opportunity,
  plurality,
  risk,
} from '../../data/test-time-compute-models.js';
import {
  Figure,
  Drawing,
  Controls,
  Range,
  Select,
  SvgTable,
  Status,
  Plot,
  T,
  Arrow,
  colors,
  fmt,
  tw,
  fit,
} from './TestTimeShared.jsx';

const muted = '#9aa1ad';

export function CandidateBoundary() {
  const groups = [
    { key: '11/2', label: '11/2 · A+B · 2 votes', short: '11/2 · 2 votes', rows: [0, 1] },
    { key: '15/2', label: '15/2 · C · 1 vote', short: '15/2 · 1 vote', rows: [2] },
    { key: '2/11', label: '2/11 · D · 1 vote', short: '2/11 · 1 vote', rows: [3] },
    { key: 'invalid', label: 'invalid · E · no vote', short: 'invalid · no vote', rows: [4] },
  ];
  return (
    <Figure
      id="D01"
      caption="Candidate colour carries identity. Solid lines carry information available at inference; the dashed amber gold line joins only after selection."
    >
      <Drawing
        label="One frozen model branches into five candidates, then numeric answer groups, selection and evaluation"
        layout={(w, fs) => {
          const row = 2.3 * fs,
            top = 2.6 * fs,
            candX = 1.6 * fs,
            candEnd = candX + 0.9 * fs + tw('E roughly five', fs),
            railX = w - 1 * fs,
            labelRoom = railX - 1.2 * fs - (candEnd + 2.5 * fs),
            useLong = groups.every((g) => tw(g.label, fs) <= labelRoom),
            gw = Math.max(...groups.map((g) => tw(useLong ? g.label : g.short, fs))),
            gx = railX - 1.2 * fs - gw,
            rowY = (i) => top + i * row,
            groupY = (g) => (rowY(g.rows[0]) + rowY(g.rows.at(-1))) / 2,
            selY = rowY(4) + 2.6 * fs,
            evalY = selY + 2.8 * fs;
          return { row, top, candX, candEnd, railX, useLong, gx, rowY, groupY, selY, evalY, height: evalY + 2.6 * fs };
        }}
      >
        {({ w, fs, candX, candEnd, railX, useLong, gx, rowY, groupY, selY, evalY }) => (
          <>
            <T x={0} y={1.1 * fs}>
              One prompt · one frozen generator
            </T>
            <path
              d={`M${0.5 * fs} ${1.6 * fs}V${rowY(4)}`}
              stroke="#b8beca"
              fill="none"
            />
            {pool.map((r, i) => {
              const g = groups.find((x) => x.rows.includes(i));
              return (
                <g key={r.id}>
                  <path d={`M${0.5 * fs} ${rowY(i)}H${candX}`} stroke="#b8beca" />
                  <circle cx={candX} cy={rowY(i)} r={0.3 * fs} fill={colors[i]} />
                  <T x={candX + 0.7 * fs} y={rowY(i) + 0.35 * fs} fill={colors[i]}>
                    {r.id} {r.text}
                  </T>
                  <path
                    d={`M${candEnd + 0.4 * fs} ${rowY(i)}L${gx - 0.6 * fs} ${groupY(g)}`}
                    stroke={colors[i]}
                    strokeWidth="2"
                    strokeDasharray={g.key === 'invalid' ? '4 4' : undefined}
                    fill="none"
                  />
                </g>
              );
            })}
            {groups.map((g) => (
              <T key={g.key} x={gx} y={groupY(g) + 0.35 * fs} fill={g.key === 'invalid' ? muted : undefined}>
                {useLong ? g.label : g.short}
              </T>
            ))}
            <path
              d={`M${gx + tw(useLong ? groups[0].label : groups[0].short, fs) - 0.6 * fs} ${groupY(groups[0])}H${railX}V${selY - 1.4 * fs}`}
              stroke="#f2f3f5"
              strokeWidth="2"
              fill="none"
            />
            <Arrow x1={railX} y1={selY - 1.4 * fs} x2={railX} y2={selY - 0.9 * fs} color="#f2f3f5" />
            <T x={railX} y={selY} anchor="end" weight={600}>
              Selected: 11/2 (most votes)
            </T>
            <path
              d={`M0 ${selY + 1.1 * fs}H${w}`}
              stroke="#ffc56b"
              strokeDasharray="6 5"
            />
            <T x={0} y={evalY - 0.2 * fs} fill="#ffc56b">
              Evaluation only: gold 11/2
            </T>
            <T x={0} y={evalY + 1.3 * fs}>
              ✓ selected answer equals gold
            </T>
          </>
        )}
      </Drawing>
    </Figure>
  );
}
export function WorkTimeline() {
  const [workers, setWorkers] = useState(3),
    value = schedule(workers);
  return (
    <Figure
      id="D02"
      caption="Declared two-second jobs with ideal independent durations; contention and shared-device slowdowns are excluded."
    >
      <Drawing
        label="Parallel worker lanes above a serial dependency path"
        layout={(w, fs) => {
          const lane = 3.4 * fs,
            x0 = 0.4 * fs,
            x1 = w - 1.2 * fs,
            x = (t) => x0 + ((x1 - x0) * t) / 6,
            laneY = (i) => 1.6 * fs + i * lane,
            serialY = laneY(3) + 0.6 * fs,
            axisY = serialY + 2.4 * fs;
          return { lane, x0, x1, x, laneY, serialY, axisY, height: axisY + 2.8 * fs };
        }}
      >
        {({ fs, x0, x1, x, laneY, serialY, axisY }) => (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <T x={x0} y={laneY(i) - 0.35 * fs}>
                  Worker {i + 1}
                </T>
                <path d={`M${x0} ${laneY(i) + 1.6 * fs}H${x1}`} stroke="#4b505b" />
                {i >= workers && (
                  <T x={x(0) + 0.4 * fs} y={laneY(i) + 1.1 * fs} fill={muted}>
                    not allocated
                  </T>
                )}
              </g>
            ))}
            {value.jobs.map((j, i) => (
              <g key={j.id}>
                <rect
                  x={x(j.start) + 1}
                  y={laneY(j.worker) + 0.1 * fs}
                  width={x(2) - x(0) - 2}
                  height={1.5 * fs}
                  fill={colors[i]}
                  fillOpacity=".25"
                  stroke={colors[i]}
                />
                <T x={x(j.start) + 0.5 * fs} y={laneY(j.worker) + 1.2 * fs}>
                  {j.id} {j.start}→{j.end}
                </T>
              </g>
            ))}
            <T x={x0} y={serialY - 0.35 * fs}>
              Serial chain: each call waits for the previous answer
            </T>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect
                  x={x(i * 2) + 1}
                  y={serialY + 0.1 * fs}
                  width={x(2) - x(0) - 2}
                  height={1.5 * fs}
                  stroke={colors[i]}
                  fill={colors[i]}
                  fillOpacity=".18"
                />
                <T x={x(i * 2) + 0.5 * fs} y={serialY + 1.2 * fs}>
                  {'ABC'[i]} {i * 2}→{i * 2 + 2}
                </T>
              </g>
            ))}
            <path d={`M${x0} ${axisY - 0.9 * fs}H${x1}`} stroke="#8a919f" />
            {[0, 2, 4, 6].map((t) => (
              <T key={t} x={x(t)} y={axisY + 0.4 * fs} anchor={t === 0 ? 'start' : t === 6 ? 'end' : 'middle'}>
                {t}
              </T>
            ))}
            <T x={(x0 + x1) / 2} y={axisY + 1.9 * fs} anchor="middle">
              Elapsed seconds
            </T>
          </>
        )}
      </Drawing>
      <Controls reset={() => setWorkers(3)}>
        <Range label="Workers" value={workers} min={1} max={3} onChange={setWorkers} />
      </Controls>
      <Status>
        Independent makespan: {value.makespan} s. Serial dependency: 6 s. Both use 6 worker-seconds.
      </Status>
    </Figure>
  );
}
export function ComputeLedger() {
  return (
    <Figure
      id="D03"
      caption="Blue = processed prompt positions; amber = newly emitted tokens (10 per call). Each call's output becomes part of the next prompt. This count assumes no cache saving."
    >
      <Drawing
        label="Two revision chains with growing prompts and equal output segments"
        layout={(w, fs) => {
          const x0 = tw('A3', fs) + 0.8 * fs,
            u = (w - x0 - 0.6 * fs) / 50,
            row = 2.5 * fs,
            rowY = (chain, j) => 2.3 * fs + chain * (3 * row + 1.6 * fs) + j * row;
          return { x0, u, row, rowY, height: rowY(1, 2) + 4.2 * fs };
        }}
      >
        {({ fs, x0, u, rowY }) => (
          <>
            {[0, 1].map((chain) => (
              <g key={chain}>
                <T x={0} y={rowY(chain, 0) - 0.9 * fs} fill={muted}>
                  Chain {chain ? 'B' : 'A'}
                </T>
                {[0, 1, 2].map((j) => {
                  const p = 20 + 10 * j,
                    y = rowY(chain, j);
                  return (
                    <g key={j}>
                      <T x={0} y={y + 1.1 * fs}>
                        {chain ? 'B' : 'A'}
                        {j + 1}
                      </T>
                      <rect x={x0} y={y} width={p * u} height={1.5 * fs} fill={colors[0]} fillOpacity=".3" />
                      <T x={x0 + 0.4 * fs} y={y + 1.1 * fs}>
                        {fit([`${p} prompt`, `${p}`], p * u - 0.6 * fs, fs)}
                      </T>
                      <rect x={x0 + p * u} y={y} width={10 * u} height={1.5 * fs} fill={colors[2]} fillOpacity=".4" />
                      <T x={x0 + p * u + 0.3 * fs} y={y + 1.1 * fs}>
                        {fit(['10 output', '10 out', '10'], 10 * u - 0.4 * fs, fs)}
                      </T>
                    </g>
                  );
                })}
              </g>
            ))}
            <T x={0} y={rowY(1, 2) + 3.3 * fs}>
              Prompt work 180 positions · generated 60 tokens
            </T>
          </>
        )}
      </Drawing>
      <p>Parsing and verifier calls add separate work; no quantity is invented for them here.</p>
    </Figure>
  );
}
export function Opportunity() {
  const [p, setP] = useState(0.3),
    [n, setN] = useState(4),
    fail = (1 - p) ** n;
  return (
    <Figure
      id="D04"
      caption="Analytical opportunity: at least one correct candidate exists. This is not selected-answer accuracy."
    >
      <Plot
        xMax={8}
        yMax={1}
        xTicks={[0, 2, 4, 6, 8]}
        xLabel="Candidate count N"
        yLabel="Probability of any correct candidate"
        selectedX={n}
        series={[
          {
            name: 'iid attempts',
            color: colors[0],
            line: true,
            points: Array.from({ length: 8 }, (_, i) => [i + 1, opportunity(p, i + 1)]),
          },
          {
            name: 'identical copies',
            color: colors[1],
            line: true,
            dashed: true,
            points: Array.from({ length: 8 }, (_, i) => [i + 1, p]),
          },
        ]}
      />
      <Controls
        reset={() => {
          setP(0.3);
          setN(4);
        }}
      >
        <Range
          label="Single-attempt success probability"
          value={p}
          min={0}
          max={1}
          step={0.05}
          onChange={setP}
        />
        <Range label="Candidates N" value={n} min={1} max={8} onChange={setN} />
      </Controls>
      <Status>
        At N = {n}: iid {fmt(opportunity(p, n))}; identical copies {fmt(p)}.
      </Status>
      <p>
        Each attempt below fails with probability {fmt(1 - p)}. All fail jointly: {fmt(1 - p)}
        <sup>{n}</sup> = {fmt(fail)}. Complement: {fmt(1 - fail)}.
      </p>
      <div className="ttc-token-row" aria-label="Failure probability of each attempt">
        {Array.from({ length: n }, (_, i) => (
          <span className="ttc-token" key={i}>
            {i + 1}: {fmt(1 - p)}
          </span>
        ))}
      </div>
    </Figure>
  );
}
function scoreRows(fs, count) {
  const row = 3.2 * fs;
  return { row, height: 0.4 * fs + count * row + 0.4 * fs };
}
export function ScoreSelection() {
  const [score, setScore] = useState(0.9),
    rows = pool.map((r) => (r.id === 'C' ? { ...r, score } : r));
  const eligible = rows
      .filter((r) => r.answer != null)
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)),
    chosen = eligible[0];
  return (
    <Figure
      id="D05"
      caption="Bars show each candidate's score on a 0 to 1 axis, in fixed candidate order; the white outline marks the selected candidate. Ranking scores are not correctness probabilities. Candidate E was generated and cost work, but its answer fails the numeric parser."
    >
      <Drawing
        label="Candidate score bars with the highest eligible score outlined"
        layout={(w, fs) => scoreRows(fs, rows.length)}
      >
        {({ w, fs, row }) =>
          rows.map((r, i) => {
            const y = 0.4 * fs + i * row,
              on = r.id === chosen.id,
              barW = w - 0.6 * fs;
            return (
              <g key={r.id}>
                {on && (
                  <rect
                    x={1}
                    y={y - 0.1 * fs}
                    width={w - 2}
                    height={row - 0.3 * fs}
                    fill="none"
                    stroke="#f7f7fb"
                    strokeWidth="2"
                  />
                )}
                <T x={0.3 * fs} y={y + 1.1 * fs} fill={colors[i]}>
                  {r.id}: {r.text}
                </T>
                <T x={w - 0.3 * fs} y={y + 1.1 * fs} anchor="end" fill={r.answer == null ? muted : undefined}>
                  {fmt(r.score)}
                  {r.answer == null ? ' · excluded' : on ? ' · selected' : ''}
                </T>
                <rect x={0.3 * fs} y={y + 1.6 * fs} width={barW} height={0.7 * fs} fill="#30343c" />
                <rect
                  x={0.3 * fs}
                  y={y + 1.6 * fs}
                  width={barW * r.score}
                  height={0.7 * fs}
                  fill={colors[i]}
                  fillOpacity={r.answer == null ? 0.35 : 1}
                />
              </g>
            );
          })
        }
      </Drawing>
      <Controls reset={() => setScore(0.9)}>
        <Range
          label="Candidate C score"
          value={score}
          min={0}
          max={1}
          step={0.05}
          onChange={setScore}
        />
      </Controls>
      <Status>
        Selected {chosen.id}: {chosen.answer}. Evaluation against gold 11/2:{' '}
        {chosen.answer === '11/2' ? '✓ correct' : '× wrong'}. A correct candidate is present at
        every score.
      </Status>
    </Figure>
  );
}
export function AnswerGroups() {
  const rows = [...pool, { id: 'F', text: '22/4', answer: '11/2' }],
    groups = [
      { key: '11/2', lines: ['11/2 ← A, B, F', '22/4 = 11/2'] },
      { key: '15/2', lines: ['15/2 ← C'] },
      { key: '2/11', lines: ['2/11 ← D'] },
      { key: 'invalid', lines: ['invalid ← E'] },
    ];
  return (
    <Figure
      id="D06"
      caption="F is an added spelling example: six generated strings, five valid numeric strings, three numeric answer groups and one invalid bin."
    >
      <Drawing
        label="Spelling strands converge into exact reduced-fraction groups"
        layout={(w, fs) => {
          const row = 2.2 * fs,
            rowY = (i) => 1.2 * fs + i * row,
            leftEnd = tw('E: roughly five', fs) + 0.6 * fs,
            gx = w - Math.max(...groups.flatMap((g) => g.lines.map((l) => tw(l, fs)))) - 0.2 * fs,
            gy = { '11/2': rowY(0.5), '15/2': rowY(2.4), '2/11': rowY(3.4), invalid: rowY(4.6) };
          return { rowY, leftEnd, gx, gy, height: rowY(5) + 1.2 * fs };
        }}
      >
        {({ fs, rowY, leftEnd, gx, gy }) => (
          <>
            {rows.map((r, i) => {
              const y = rowY(i),
                ty = gy[r.answer || 'invalid'],
                mid = (leftEnd + gx) / 2;
              return (
                <g key={r.id}>
                  <T x={0} y={y + 0.35 * fs} fill={colors[i]}>
                    {r.id}: {r.text}
                  </T>
                  <path
                    d={`M${leftEnd} ${y}C${mid} ${y},${mid} ${ty},${gx - 0.5 * fs} ${ty}`}
                    stroke={colors[i]}
                    fill="none"
                    strokeWidth="2"
                    strokeDasharray={r.answer ? undefined : '4 4'}
                  />
                </g>
              );
            })}
            {groups.map((g) =>
              g.lines.map((l, k) => (
                <T key={l} x={gx} y={gy[g.key] + 0.35 * fs + k * 1.4 * fs} fill={k ? muted : g.key === 'invalid' ? muted : undefined}>
                  {l}
                </T>
              )),
            )}
          </>
        )}
      </Drawing>
    </Figure>
  );
}
export function VoteDistribution() {
  const [n, setN] = useState(7),
    distributions = [
      [0.4, 0.35, 0.25],
      [0.4, 0.5, 0.1],
    ],
    values = distributions.map((p) => plurality(p, n));
  return (
    <Figure
      id="D07"
      caption="Here colour encodes answer class: blue correct, violet wrong 1, amber wrong 2. Enumeration uses first-occurrence ties; no binary collapse."
    >
      <Plot
        xMax={7}
        yMax={1}
        xTicks={[1, 3, 5, 7]}
        xLabel="Candidate count N"
        yLabel="Exact probability of selecting the correct class"
        series={distributions.map((p, i) => ({
          name: `Distribution ${i + 1} · ${i ? 'dashed / hollow' : 'solid / filled'}`,
          color: colors[0],
          dashed: i === 1,
          line: true,
          points: [1, 3, 5, 7].map((k) => [k, plurality(p, k)[0]]),
        }))}
        selectedX={n}
      />
      <Controls reset={() => setN(7)}>
        <Select
          label="Number of votes"
          value={n}
          options={[1, 3, 5, 7].map((v) => [v, String(v)])}
          onChange={(v) => setN(Number(v))}
        />
      </Controls>
      <SvgTable
        label={`Class probabilities and exact selection probabilities at N = ${n}`}
        headers={['Class', 'D1 p', 'D1 chosen', 'D2 p', 'D2 chosen']}
        rows={['correct', 'wrong 1', 'wrong 2'].map((c, k) => [
          c,
          fmt(distributions[0][k]),
          fmt(values[0][k], 6),
          fmt(distributions[1][k]),
          fmt(values[1][k], 6),
        ])}
        color={(k, j) => (j === 0 ? colors[k] : undefined)}
      />
      <p>
        p is each class's probability; chosen is the exact probability that plurality returns that class with N = {n} votes. Distribution 1 has mode correct; distribution 2 has mode wrong 1.
      </p>
    </Figure>
  );
}
export function Aggregation() {
  const groups = [
      { key: '11/2', members: [0, 1] },
      { key: '15/2', members: [2] },
      { key: '2/11', members: [3] },
    ],
    rules = [
      { name: 'Highest single score', value: (m) => Math.max(...m.map((i) => pool[i].score)), stack: false },
      { name: 'Summed score', value: (m) => m.reduce((s, i) => s + pool[i].score, 0), stack: true },
      { name: 'Mean score', value: (m) => m.reduce((s, i) => s + pool[i].score, 0) / m.length, stack: false },
    ].map((r) => {
      const vals = groups.map((g) => r.value(g.members));
      return { ...r, vals, win: vals.indexOf(Math.max(...vals)) };
    });
  return (
    <Figure
      id="D21"
      caption="The same eligible pool A–D (E is excluded by the parser) under three answer-group rules. Bars use one scale from 0 to 1.4; summed bars stack each member's score in its candidate colour; a white outline marks each rule's winner."
    >
      <Drawing
        label="One candidate pool aggregated by maximum, sum and mean; the winner changes with the rule"
        layout={(w, fs) => {
          const cols = w >= 44 * fs ? 3 : 1,
            gap = 1.6 * fs,
            pw = (w - gap * (cols - 1)) / cols,
            ph = 1.8 * fs + groups.length * 2.1 * fs + 0.6 * fs,
            items = [];
          let cx = 0,
            line = 0;
          pool.slice(0, 4).forEach((r, i) => {
            const text = `${r.id} ${r.text} (${fmt(r.score)})`,
              width = tw(text, fs);
            if (cx > 0 && cx + width > w) {
              cx = 0;
              line += 1;
            }
            items.push({ text, i, x: cx, y: 1.1 * fs + line * 1.5 * fs });
            cx += width + 1.2 * fs;
          });
          const head = 1.1 * fs + line * 1.5 * fs + 1.3 * fs,
            pos = (k) => ({ x: cols === 3 ? k * (pw + gap) : 0, y: head + (cols === 3 ? 0 : k * ph) });
          return { cols, pw, ph, pos, items, height: head + (cols === 3 ? ph : 3 * ph) };
        }}
      >
        {({ fs, pw, pos, items }) => (
          <>
            {items.map((it) => (
              <T key={it.i} x={it.x} y={it.y} fill={colors[it.i]}>
                {it.text}
              </T>
            ))}
            {rules.map((r, k) => {
              const { x, y } = pos(k),
                lab = tw('15/2', fs) + 0.6 * fs,
                valW = tw('0.675', fs) + 0.4 * fs,
                bw = pw - lab - valW,
                scale = (v) => (bw * v) / 1.4;
              return (
                <g key={r.name}>
                  <T x={x} y={y + 1 * fs} weight={600}>
                    {r.name}
                  </T>
                  {groups.map((g, j) => {
                    const gy = y + 1.8 * fs + j * 2.1 * fs,
                      on = j === r.win;
                    let off = 0;
                    return (
                      <g key={g.key}>
                        <T x={x} y={gy + 1.05 * fs}>
                          {g.key}
                        </T>
                        {r.stack ? (
                          g.members.map((i) => {
                            const width = scale(pool[i].score),
                              rect = (
                                <rect
                                  key={i}
                                  x={x + lab + off}
                                  y={gy + 0.2 * fs}
                                  width={width}
                                  height={1.2 * fs}
                                  fill={colors[i]}
                                  fillOpacity=".75"
                                  stroke="#08090b"
                                />
                              );
                            off += width;
                            return rect;
                          })
                        ) : (
                          <rect
                            x={x + lab}
                            y={gy + 0.2 * fs}
                            width={scale(r.vals[j])}
                            height={1.2 * fs}
                            fill={colors[g.members[0]]}
                            fillOpacity=".75"
                          />
                        )}
                        {on && (
                          <rect
                            x={x + lab - 2}
                            y={gy + 0.2 * fs - 2}
                            width={scale(r.vals[j]) + 4}
                            height={1.2 * fs + 4}
                            fill="none"
                            stroke="#f7f7fb"
                            strokeWidth="2"
                          />
                        )}
                        <T x={x + lab + scale(r.vals[j]) + 0.4 * fs} y={gy + 1.05 * fs}>
                          {fmt(r.vals[j], 3)}
                        </T>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </>
        )}
      </Drawing>
      <p>
        Winners: highest single score {groups[rules[0].win].key}; summed score{' '}
        {groups[rules[1].win].key}; mean score {groups[rules[2].win].key}. The pool did not change,
        only the rule.
      </p>
    </Figure>
  );
}
export function RiskMatrix() {
  const [kind, setKind] = useState('absolute'),
    r = risk(kind),
    max = Math.max(...r.matrix.flat());
  return (
    <Figure
      id="D08"
      caption="Rows are candidate actions a; columns are sampled-reference possibilities, headed reference (weight), not evaluation gold; risk is the expected loss. Cell shading encodes loss magnitude from zero to the largest entry; ✓ and the white box mark the minimum expected loss."
    >
      <SvgTable
        label="Loss matrix: actions in rows, references in columns, expected loss at the right"
        headers={['a', ...r.actions.map((a, k) => `${a} (${String(r.weights[k]).replace(/^0/, '')})`), 'risk']}
        rows={r.matrix.map((row, i) => [
          `${r.actions[i]}${i === r.selected ? ' ✓' : ''}`,
          ...row.map((v) => fmt(v)),
          fmt(r.risks[i]),
        ])}
        fill={(i, j) => (j >= 1 && j <= 3 ? `rgba(125,184,255,${0.04 + (0.5 * r.matrix[i][j - 1]) / max})` : null)}
        outline={(i, j) => i === r.selected && j === 4}
      />
      <Controls reset={() => setKind('absolute')}>
        <Select
          label="Loss"
          value={kind}
          options={[
            ['absolute', 'Absolute'],
            ['exact', 'Exact match'],
          ]}
          onChange={setKind}
        />
      </Controls>
      <Status>
        Action {r.actions[r.selected]}:{' '}
        {r.matrix[r.selected].map((v, j) => `${v} × ${r.weights[j]}`).join(' + ')} ={' '}
        {fmt(r.risks[r.selected])} expected loss.
      </Status>
    </Figure>
  );
}
