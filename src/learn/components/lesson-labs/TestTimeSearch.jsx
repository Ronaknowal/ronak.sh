import { useState } from 'react';
import {
  tree,
  beam,
  revisions,
  select,
  hybrid,
  controller,
} from '../../data/test-time-compute-models.js';
import {
  Figure,
  Drawing,
  Controls,
  Range,
  SvgTable,
  Status,
  T,
  Arrow,
  colors,
  fmt,
  tw,
  fit,
} from './TestTimeShared.jsx';

const muted = '#9aa1ad';
const order = ['root', 'A', 'A1', 'A2', 'B', 'B1', 'B2'];
const depthOf = (id) => (id === 'root' ? 0 : id.length);
const hue = (id) => (id.startsWith('A') ? colors[0] : id.startsWith('B') ? colors[1] : '#747d90');

/* The PRM tree drawn as an indented outline: each node is one row, children sit
   below their parent with elbow connectors on the left, and the step text and
   scores sit to the right of the node, away from every connector. */
function TreeDrawing({ width = 1, depth = 2, family = 'product' }) {
  const value = beam(width, depth, family);
  const frontier = depth === 0 ? ['root'] : value.kept.slice(-width);
  const famLabel = family === 'product' ? 'product' : 'value';
  return (
    <Drawing
      label={`${family} search tree, width ${width}, depth ${depth}`}
      layout={(w, fs) => {
        const row = 2.6 * fs,
          r = 1.05 * fs,
          indent = 2.3 * fs,
          top = 2.6 * fs,
          cx = (id) => 0.5 * fs + r + depthOf(id) * indent,
          cy = (id) => top + order.indexOf(id) * row + r,
          stepX = 0.5 * fs + 2 * indent + 2 * r + 1 * fs,
          scoreX = stepX + tw('2(x+1)=8', fs) + 1 * fs;
        return { row, r, cx, cy, stepX, scoreX, top, height: top + order.length * row + 0.2 * fs };
      }}
    >
      {({ fs, r, cx, cy, stepX, scoreX }) => (
        <>
          <T x={stepX} y={1.3 * fs} fill={muted}>
            step
          </T>
          <T x={scoreX} y={1.3 * fs} fill={muted}>
            local → {famLabel}
          </T>
          {tree.slice(1).map((n) => {
            const active = value.scored.includes(n.id);
            return (
              <path
                key={n.id}
                d={`M${cx(n.parent)} ${cy(n.parent) + r}V${cy(n.id)}H${cx(n.id) - r}`}
                fill="none"
                stroke={hue(n.id)}
                strokeWidth={active ? 2 : 1.4}
                opacity={active ? 1 : 0.5}
                strokeDasharray={active ? undefined : '5 4'}
              />
            );
          })}
          {tree.map((n) => {
            const active = n.id === 'root' || value.scored.includes(n.id),
              keep = value.kept.includes(n.id),
              x = cx(n.id),
              y = cy(n.id),
              c = r + 0.35 * fs,
              k = 0.45 * fs;
            return (
              <g key={n.id} data-node={n.id} data-scored={active}>
                {frontier.includes(n.id) && (
                  <path
                    data-current-frontier={n.id}
                    d={`M${x - c + k} ${y - c}h${-k}v${k} M${x + c - k} ${y - c}h${k}v${k} M${x - c + k} ${y + c}h${-k}v${-k} M${x + c - k} ${y + c}h${k}v${-k}`}
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.6"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={hue(n.id)}
                  fillOpacity={active ? 0.3 : 0.06}
                  strokeDasharray={active ? undefined : '4 3'}
                  stroke={n.id === value.selected ? '#fff' : keep ? '#d3d6e0' : '#737a87'}
                  strokeWidth={n.id === value.selected ? 3 : 1}
                />
                <T x={x} y={y + 0.36 * fs} anchor="middle" fill={active ? undefined : muted}>
                  {n.id === 'root' ? 'R' : n.id}
                </T>
                <T x={stepX} y={y + 0.36 * fs} fill={active ? undefined : muted}>
                  {n.step}
                </T>
                {n.id !== 'root' && (
                  <T x={scoreX} y={y + 0.36 * fs} fill={active ? undefined : muted}>
                    {fmt(n.local)} → {fmt(n[family])}
                  </T>
                )}
              </g>
            );
          })}
        </>
      )}
    </Drawing>
  );
}
function treeStatus(width, depth, family = 'product') {
  const value = beam(width, depth, family),
    frontier = depth === 0 ? ['root'] : value.kept.slice(-width);
  return (
    <>
      {value.scored.length} nodes scored. Completed selection: {value.selected || 'none'}. Current{' '}
      {depth === 2 ? 'terminal frontier' : 'frontier'}: {frontier.join(', ')}.
      {depth === 2 && width === 1 && family === 'product' ? ' A1 was unreachable after pruning A.' : ''}
    </>
  );
}
export function SearchTree() {
  const [width, setWidth] = useState(1),
    [depth, setDepth] = useState(2);
  return (
    <Figure
      id="D09"
      caption="R is the root. Each row shows the step text, then local score → cumulative product. Dashed nodes and connectors are unscored counterfactuals, not charged as generated; their labels stay visible for comparison. White corners mark the current frontier; the white ring marks the selected completed leaf."
    >
      <TreeDrawing width={width} depth={depth} />
      <Controls
        reset={() => {
          setWidth(1);
          setDepth(2);
        }}
      >
        <Range label="Beam width" value={width} min={1} max={2} onChange={setWidth} />
        <Range label="Expansion depth" value={depth} min={0} max={2} onChange={setDepth} />
      </Controls>
      <Status>{treeStatus(width, depth)}</Status>
    </Figure>
  );
}
function FrontierSketch() {
  return (
    <Drawing
      label="One shared frontier versus two separately budgeted roots"
      layout={(w, fs) => {
        const side = w >= 34 * fs,
          pw = side ? (w - 2 * fs) / 2 : w,
          ph = 8.2 * fs;
        return { side, pw, ph, height: side ? ph : 2 * ph + 0.8 * fs };
      }}
    >
      {({ fs, side, pw, ph }) => {
        const ox = side ? pw + 2 * fs : 0,
          oy = side ? 0 : ph + 0.8 * fs,
          leafY = 5.2 * fs,
          rootY = 1.2 * fs,
          midY = 3.2 * fs;
        const sx = (t) => 0.06 * pw + t * 0.88 * pw;
        return (
          <>
            <T x={0} y={7.3 * fs}>
              Shared frontier: one cut for all prefixes
            </T>
            <circle cx={sx(0.5)} cy={rootY} r={0.35 * fs} fill={colors[0]} />
            {[0.25, 0.75].map((m) => (
              <g key={m}>
                <path d={`M${sx(0.5)} ${rootY}L${sx(m)} ${midY}`} stroke={colors[0]} />
                {[-0.12, 0.12].map((d) => (
                  <path key={d} d={`M${sx(m)} ${midY}L${sx(m + d)} ${leafY}`} stroke={colors[0]} />
                ))}
              </g>
            ))}
            <path d={`M0 ${4.2 * fs}H${pw}`} stroke="#fff" strokeDasharray="4 4" />
            {[0, 1].map((i) => {
              const cxr = ox + (i ? 0.75 : 0.25) * pw;
              return (
                <g key={i}>
                  <circle cx={cxr} cy={oy + rootY} r={0.35 * fs} fill={colors[i]} />
                  <path
                    d={`M${cxr} ${oy + rootY}L${cxr - 0.14 * pw} ${oy + leafY - 0.6 * fs}M${cxr} ${oy + rootY}L${cxr + 0.14 * pw} ${oy + leafY - 0.6 * fs}`}
                    fill="none"
                    stroke={colors[i]}
                  />
                  <path
                    d={`M${cxr - 0.2 * pw} ${oy + leafY}H${cxr + 0.2 * pw}`}
                    stroke={colors[i]}
                    strokeWidth="2.5"
                  />
                  <T x={cxr} y={oy + 6.3 * fs} anchor="middle">
                    Root {i + 1} budget
                  </T>
                </g>
              );
            })}
            <T x={ox} y={oy + 7.7 * fs} fill={muted}>
              Separate roots: each keeps its own cut
            </T>
          </>
        );
      }}
    </Drawing>
  );
}
export function SearchWork() {
  return (
    <Figure
      id="D10"
      caption="Finite scoring-policy comparison, not independently generated DVTS responses. The rollout accounting at the end is a separate hypothetical plan."
    >
      <p>A shared beam applies one cut to every prefix; separately budgeted roots each keep their own.</p>
      <FrontierSketch />
      <p>Independent root 1: product policy (local → cumulative product).</p>
      <TreeDrawing family="product" />
      <p>Independent root 2: value policy (local → predicted value).</p>
      <TreeDrawing family="value" />
      <p>Lookahead accounting: each of four candidate steps is charged one step plus two rollout steps.</p>
      <Drawing
        label="Four candidate steps each incur two extra rollout steps"
        layout={(w, fs) => ({ col: w / 4, height: 6.4 * fs })}
      >
        {({ fs, col }) =>
          [0, 1, 2, 3].map((i) => {
            const x = i * col + 0.8 * fs;
            return (
              <g key={i}>
                <circle cx={x} cy={1 * fs} r={0.4 * fs} fill={colors[i]} />
                <path
                  d={`M${x} ${1.6 * fs}v${1.6 * fs}l${1.2 * fs} ${1.2 * fs}`}
                  fill="none"
                  stroke={colors[i]}
                  strokeDasharray="4 4"
                />
                <T x={x - 0.5 * fs} y={5.8 * fs}>
                  1 + 2
                </T>
              </g>
            );
          })
        }
      </Drawing>
      <p>
        Four candidates × (one candidate step + two lookahead steps) = 12 step units. The two finite
        policy trees above score eight nodes in total.
      </p>
    </Figure>
  );
}
export function Revisions() {
  const [count, setCount] = useState(3),
    rows = revisions.slice(0, count),
    last = rows.at(-1).answer,
    best = select(rows, 'best'),
    vote = select(rows);
  return (
    <Figure
      id="D11"
      caption="Constructed dependent revisions. Keeping a correct earlier answer does not guarantee that a score or vote will choose it."
    >
      <Drawing
        label="Dependent revisions connected to the pool of kept answers"
        layout={(w, fs) => {
          const col = w / 3,
            r = 1.2 * fs;
          return { col, r, cx: (i) => col * i + col / 2, height: 9.6 * fs };
        }}
      >
        {({ fs, col, r, cx }) => (
          <>
            {revisions.map((rv, i) => {
              const inPool = i < count,
                x = cx(i),
                y = 1.6 * fs;
              return (
                <g key={rv.id} data-revision={rv.id} data-kept={inPool}>
                  <circle
                    cx={x}
                    cy={y}
                    r={r}
                    fill={colors[i]}
                    fillOpacity={inPool ? 0.25 : 0.06}
                    strokeDasharray={inPool ? undefined : '4 3'}
                    stroke={colors[i]}
                  />
                  <T x={x} y={y + 0.36 * fs} anchor="middle" fill={inPool ? undefined : muted}>
                    {rv.id}
                  </T>
                  <T x={x} y={y + r + 1.4 * fs} anchor="middle" fill={inPool ? undefined : muted}>
                    {rv.text}
                  </T>
                  <T x={x} y={y + r + 2.8 * fs} anchor="middle" fill={inPool ? undefined : muted}>
                    score {rv.score}
                  </T>
                  {inPool ? (
                    <path d={`M${x} ${y + r + 3.4 * fs}V${7 * fs}`} stroke={colors[i]} />
                  ) : (
                    <T x={x} y={y + r + 4.6 * fs} anchor="middle" fill={muted}>
                      {fit(['outside pool', 'outside'], col - 0.4 * fs, fs)}
                    </T>
                  )}
                  {i < 2 && (
                    <Arrow x1={x + r + 0.3 * fs} y1={y} x2={cx(i + 1) - r - 0.3 * fs} y2={y} color="#c6ccd7" />
                  )}
                </g>
              );
            })}
            <path d={`M${cx(0)} ${7 * fs}H${cx(count - 1) + (count === 1 ? 1 : 0)}`} stroke="#fff" strokeWidth="2" />
            <T x={0} y={8.8 * fs}>
              Pool after {count} response{count > 1 ? 's' : ''}
            </T>
          </>
        )}
      </Drawing>
      <Controls reset={() => setCount(3)}>
        <Range label="Responses kept" value={count} min={1} max={3} onChange={setCount} />
      </Controls>
      <SvgTable
        label="Policy answers for the kept responses"
        headers={['Policy', 'Answer', 'Gold 11/2']}
        rows={[
          ['Last response', last],
          ['Best score, kept', best],
          ['Plurality, kept', vote],
        ].map(([name, answer]) => [name, answer, answer === '11/2' ? '✓ correct' : '× wrong'])}
      />
    </Figure>
  );
}
export function HybridSchedule() {
  const [b, setB] = useState(2),
    [d, setD] = useState(3),
    value = hybrid(b, d);
  return (
    <Figure
      id="D12"
      caption="Each block is one call: the first number is the prompt positions it reads, and every call emits ten tokens (+10). Arrows impose a dependency within a chain; different chains may run concurrently with enough workers."
    >
      <Drawing
        label={`${b} branches with ${d} sequential calls each`}
        layout={(w, fs) => {
          const gap = 1.8 * fs,
            bw = (w - 0.2 * fs - gap * 3) / 4,
            rowH = 4.6 * fs;
          return { gap, bw, rowH, height: b * rowH + 0.2 * fs };
        }}
      >
        {({ fs, gap, bw, rowH }) =>
          Array.from({ length: b }, (_, i) => (
            <g key={i}>
              <T x={0} y={i * rowH + 1.1 * fs}>
                Chain {'ABCD'[i]}
              </T>
              {Array.from({ length: d }, (_, j) => {
                const x = j * (bw + gap),
                  y = i * rowH + 1.6 * fs;
                return (
                  <g key={j}>
                    <rect
                      x={x}
                      y={y}
                      width={bw}
                      height={2.4 * fs}
                      fill={colors[i]}
                      fillOpacity=".25"
                      stroke={colors[i]}
                    />
                    <T x={x + 0.4 * fs} y={y + 1.55 * fs}>
                      {fit([`prompt ${20 + j * 10} · +10`, `p${20 + j * 10} +10`, `${20 + j * 10}`], bw - 0.6 * fs, fs)}
                    </T>
                    {j < d - 1 && (
                      <Arrow
                        x1={x + bw + 0.2 * fs}
                        y1={y + 1.2 * fs}
                        x2={x + bw + gap - 0.2 * fs}
                        y2={y + 1.2 * fs}
                        color="#d3d7e0"
                        head={6}
                      />
                    )}
                  </g>
                );
              })}
            </g>
          ))
        }
      </Drawing>
      <Controls
        reset={() => {
          setB(2);
          setD(3);
        }}
      >
        <Range label="Breadth" value={b} min={1} max={4} onChange={setB} />
        <Range label="Depth" value={d} min={1} max={4} onChange={setD} />
      </Controls>
      <Status>
        {value.calls} calls · {value.generated} generated tokens · {value.promptWork} prompt
        positions · ideal critical path {value.critical} calls.
      </Status>
    </Figure>
  );
}
export function BudgetController() {
  const [cap, setCap] = useState(4),
    [context, setContext] = useState(5),
    result = controller(cap, context);
  const phaseColor = {
    think: colors[0],
    continue: colors[2],
    boundary: '#aeb4c0',
    final: colors[1],
  };
  return (
    <Figure
      id="D13"
      caption="Blue = emitted thinking, amber diamond = injected Wait, violet = final tokens. A dashed boundary is a control event, not an emitted delimiter. The token source is a fixed constructed sequence, not a neural reasoning model."
    >
      <Drawing
        label="Thinking controller: think, reach a boundary, then continue with Wait or stop and finalize"
        layout={(w, fs) => {
          const bw = tw('THINK', fs) + 1.6 * fs,
            dh = 1.8 * fs,
            dw = tw('boundary', fs) / 2 + 1.6 * fs,
            cx = dw + 0.4 * fs,
            bx = cx - bw / 2,
            dy = 5.6 * fs;
          return { bx, bw, cx, dy, dh, dw, height: 13.4 * fs };
        }}
      >
        {({ fs, bx, bw, cx, dy, dh, dw }) => (
          <>
            <rect x={bx} y={0.4 * fs} width={bw} height={2.2 * fs} fill="none" stroke={colors[0]} />
            <T x={cx} y={1.85 * fs} anchor="middle">
              THINK
            </T>
            <Arrow x1={cx} y1={2.6 * fs} x2={cx} y2={dy - dh} color={colors[0]} />
            <path
              d={`M${cx} ${dy - dh}L${cx + dw} ${dy}L${cx} ${dy + dh}L${cx - dw} ${dy}Z`}
              fill="none"
              stroke="#bec5d2"
              strokeDasharray="5 4"
            />
            <T x={cx} y={dy + 0.36 * fs} anchor="middle">
              boundary
            </T>
            <path
              d={`M${cx + dw} ${dy}H${cx + dw + 1.6 * fs}V${1.5 * fs}`}
              fill="none"
              stroke={colors[2]}
            />
            <Arrow x1={cx + dw + 1.6 * fs} y1={1.5 * fs} x2={bx + bw} y2={1.5 * fs} color={colors[2]} />
            <T x={cx + dw + 2.2 * fs} y={3.4 * fs} fill={colors[2]}>
              ◇ continue + Wait
            </T>
            <T x={cx + dw + 2.2 * fs} y={4.8 * fs} fill={muted}>
              (while allowance remains)
            </T>
            <Arrow x1={cx} y1={dy + dh} x2={cx} y2={10.2 * fs} color={colors[1]} />
            <T x={cx + 0.6 * fs} y={8.9 * fs} fill={colors[1]}>
              stop
            </T>
            <rect x={bx} y={10.2 * fs} width={bw} height={2.2 * fs} fill="none" stroke={colors[1]} />
            <T x={cx} y={11.65 * fs} anchor="middle">
              FINAL
            </T>
            <T x={bx + bw + 0.8 * fs} y={11.65 * fs} fill={muted}>
              2 reserved positions
            </T>
          </>
        )}
      </Drawing>
      <p>Two final positions are reserved before any thinking allowance is spent.</p>
      <div className="ttc-token-row">
        {result.trace.map((t, i) => (
          <span
            className="ttc-token"
            style={{
              '--token-color': phaseColor[t.phase],
              borderBottomStyle: t.charged ? 'solid' : 'dashed',
            }}
            key={i}
          >
            {t.phase === 'continue' ? '◇ ' : ''}
            {t.token}
            <br />
            <small>{t.charged ? '1 position' : '0 positions'}</small>
          </span>
        ))}
      </div>
      <Controls
        reset={() => {
          setCap(4);
          setContext(5);
        }}
      >
        <Range label="Thinking cap" value={cap} min={0} max={6} onChange={setCap} />
        <Range
          label="Available context positions"
          value={context}
          min={2}
          max={10}
          onChange={setContext}
        />
      </Controls>
      <Status>
        Thinking + injected: {result.used}; final: 2; context charged: {result.charged} of {context}.{' '}
        {result.stop === 'thinking_cap'
          ? 'Thinking stopped at the allowance.'
          : 'The thinking segments ended before the allowance ran out.'}{' '}
        Final answer complete: yes.
      </Status>
    </Figure>
  );
}
