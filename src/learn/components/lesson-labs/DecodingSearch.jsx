import React, { useState } from 'react';
import { beam, localGlobal, work } from '../../data/decoding-strategies-models.js';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Bars,
  Readout,
  Table,
  Drawing,
  Canvas,
  T,
  Arrow,
  colours,
  fmt,
} from './DecodingElements.jsx';
const destination = (current, row) =>
  row.token === 'EOS'
    ? 'finished'
    : current.alive.some((x) => x.path === row.path)
      ? 'live'
      : 'pruned';
function latticeWide(parents, current) {
  return {
    width: 760,
    height: Math.max(150, 70 + current.candidates.length * 46, 70 + parents.length * 85),
    body: (
      <>
        <T x={15} y={24} size={16}>
          previous live frontier
        </T>
        <T x={315} y={24} size={16}>
          all extensions, globally ranked
        </T>
        {parents.map((row, i) => (
          <g key={row.path}>
            <rect x="15" y={60 + i * 85} width="220" height="48" fill="#222" stroke={colours[i]} />
            <T x={27} y={90 + i * 85} size={17} fill={colours[i]}>
              {row.path || 'root'} · {fmt(row.probability)}
            </T>
          </g>
        ))}
        {current.candidates.map((row, i) => {
          const where = destination(current, row);
          return (
            <g key={row.path}>
              <path
                d={`M235 ${84 + row.parent * 85}L305 ${55 + i * 46}`}
                stroke={colours[row.parent % 5]}
                fill="none"
                strokeDasharray={where === 'pruned' ? '5 4' : undefined}
              />
              <T x={315} y={60 + i * 46} size={16} fill={colours[row.parent % 5]}>
                {row.path} · p = {fmt(row.probability)} · edge {fmt(row.edge)}
              </T>
              <T x={745} y={60 + i * 46} size={15} anchor="end">
                {where}
              </T>
            </g>
          );
        })}
      </>
    ),
  };
}
function latticeNarrow(parents, current) {
  const bx = (i) => 4 + i * 112,
    bus = (i) => 64 + i * 6,
    gutter = (i) => 6 + i * 7,
    rowY = (r) => 122 + r * 26;
  const last = parents.map((_, i) =>
    current.candidates.reduce((m, row, r) => (row.parent === i ? r : m), -1),
  );
  return {
    width: 340,
    height: rowY(current.candidates.length - 1) + 12,
    body: (
      <>
        <T x={0} y={16} size={14}>
          previous live frontier
        </T>
        {parents.map((row, i) => (
          <g key={row.path}>
            <rect x={bx(i)} y="26" width="104" height="30" fill="#222" stroke={colours[i]} />
            <T x={bx(i) + 8} y={46} size={14} fill={colours[i]}>
              {row.path || 'root'} · {fmt(row.probability)}
            </T>
            {last[i] >= 0 && (
              <path
                d={`M${bx(i) + 52} 56V${bus(i)}H${gutter(i)}V${rowY(last[i]) - 5}`}
                stroke={colours[i]}
                fill="none"
              />
            )}
          </g>
        ))}
        <T x={46} y={100} size={14}>
          extensions, globally ranked
        </T>
        {current.candidates.map((row, r) => {
          const where = destination(current, row);
          return (
            <g key={row.path}>
              <path
                d={`M${gutter(row.parent)} ${rowY(r) - 5}H40`}
                stroke={colours[row.parent % 5]}
                strokeDasharray={where === 'pruned' ? '4 3' : undefined}
              />
              <T x={46} y={rowY(r)} size={14} fill={colours[row.parent % 5]}>
                {row.path} · p = {fmt(row.probability)} · edge {fmt(row.edge)}
              </T>
              <T x={338} y={rowY(r)} size={14} anchor="end">
                {where}
              </T>
            </g>
          );
        })}
      </>
    ),
  };
}
export function BeamExpansion() {
  const [width, setWidth] = useState(2),
    [step, setStep] = useState(2);
  const states = beam(width);
  const s = Math.max(1, Math.min(step, states.length - 1));
  const current = states[s],
    parents = states[s - 1]?.alive || [];
  return (
    <Figure id="D17" label="Beam expansion and ancestry">
      <Drawing
        label="Beam parent rows connected to expanded candidate paths"
        wide={latticeWide(parents, current)}
        narrow={latticeNarrow(parents, current)}
      />
      <Table
        label="Expanded candidates at this step"
        headers={['Path', 'Parent', 'log edge', 'log path', 'Goes to']}
        rows={current.candidates.map((row) => [
          row.path,
          row.parent,
          fmt(Math.log(row.edge), 4),
          fmt(Math.log(row.probability), 4),
          {
            finished: 'finished pool',
            live: 'next live',
            pruned: 'pruned',
          }[destination(current, row)],
        ])}
      />
      <Controls
        reset={() => {
          setWidth(2);
          setStep(2);
        }}
      >
        <Slider label="Beam width" min={1} max={3} step={1} value={width} onChange={setWidth} />
        <Slider
          label="Expansion step"
          min={1}
          max={states.length - 1}
          step={1}
          value={s}
          onChange={setStep}
        />
      </Controls>
      <Readout>
        Keep at most {width} live prefixes across all parents. The finite oracle's best complete
        route is B X EOS, probability 0.315. Pruned prefixes are outside later stopping
        certificates.
      </Readout>
    </Figure>
  );
}
function lanes(s, step) {
  return [
    [step === 3 ? 'nonterminal survivors' : 'next live', s.alive, 0],
    ['finished; no next call', s.finished, 4],
    ['capped at horizon', step === 3 ? s.alive : [], 2],
  ];
}
const tag = (s, row, step) =>
  row.token === 'EOS'
    ? 'finished'
    : s.alive.includes(row)
      ? step === 3
        ? 'capped'
        : 'next live'
      : 'pruned';
function lanesWide(s, step) {
  const laneY = [65, 160, 250];
  return {
    width: 760,
    height: Math.max(335, 65 + s.candidates.length * 34),
    body: (
      <>
        <T x={15} y={32} size={17}>
          expanded candidates
        </T>
        {s.candidates.map((row, i) => (
          <g key={row.path}>
            <T x={15} y={65 + i * 34} size={15} fill={colours[row.parent % 5]}>
              {row.path} · {fmt(row.probability)}
            </T>
            {(row.token === 'EOS' || s.alive.includes(row)) && (
              <path
                d={`M240 ${60 + i * 34}L398 ${row.token === 'EOS' ? laneY[1] : step === 3 ? laneY[2] : laneY[0]}`}
                stroke={row.token === 'EOS' ? colours[4] : colours[0]}
                fill="none"
              />
            )}
          </g>
        ))}
        {lanes(s, step).map(([label, rows, c], k) => (
          <g key={label}>
            <path d={`M400 ${laneY[k]}H735`} stroke={colours[c]} strokeWidth="2" />
            <T x={405} y={laneY[k] - 14} size={16} fill={colours[c]}>
              {label}
            </T>
            {(rows.length ? rows : [null]).map((r, i) => (
              <T key={i} x={405} y={laneY[k] + 23 + i * 18} size={14}>
                {r ? `${r.path} (${fmt(r.probability)})` : 'none'}
              </T>
            ))}
          </g>
        ))}
      </>
    ),
  };
}
function lanesNarrow(s, step) {
  const rowY = (i) => 40 + i * 24;
  let y = rowY(s.candidates.length) + 14;
  const blocks = lanes(s, step).map(([label, rows, c]) => {
    const top = y;
    const list = rows.length ? rows : [null];
    y = top + 30 + list.length * 20 + 12;
    return (
      <g key={label}>
        <T x={0} y={top + 14} size={14} fill={colours[c]}>
          {label}
        </T>
        <path d={`M0 ${top + 22}H336`} stroke={colours[c]} strokeWidth="2" />
        {list.map((r, i) => (
          <T key={i} x={10} y={top + 40 + i * 20} size={14}>
            {r ? `${r.path} (${fmt(r.probability)})` : 'none'}
          </T>
        ))}
      </g>
    );
  });
  return {
    width: 340,
    height: y,
    body: (
      <>
        <T x={0} y={16} size={14}>
          expanded candidates → destination
        </T>
        {s.candidates.map((row, i) => (
          <g key={row.path}>
            <T x={0} y={rowY(i)} size={14} fill={colours[row.parent % 5]}>
              {row.path} · {fmt(row.probability)}
            </T>
            <T x={336} y={rowY(i)} size={14} anchor="end">
              → {tag(s, row, step)}
            </T>
          </g>
        ))}
        {blocks}
      </>
    ),
  };
}
export function FinishedAlive() {
  const [tree, setTree] = useState('standard'),
    [width, setWidth] = useState(2),
    [step, setStep] = useState(2);
  const states = beam(width, 3, tree),
    s = states[Math.min(step, states.length - 1)];
  return (
    <Figure id="D18" label="Live, finished and capped lanes">
      <Drawing
        label="EOS exits the live frontier into separate finished storage"
        wide={lanesWide(s, step)}
        narrow={lanesNarrow(s, step)}
      />
      <Controls
        reset={() => {
          setTree('standard');
          setWidth(2);
          setStep(2);
        }}
      >
        <Select
          label="Tree"
          value={tree}
          onChange={setTree}
          options={[
            ['standard', 'A/B tree'],
            ['early', 'Early EOS saved'],
            ['no-eos', 'No EOS (capped)'],
          ]}
        />
        <Slider label="Width" min={1} max={3} step={1} value={width} onChange={setWidth} />
        <Slider label="Step" min={1} max={3} step={1} value={step} onChange={setStep} />
      </Controls>
      <Readout>
        Teaching convention: admit every EOS child, and keep the top finished and top nonterminal
        pools separately.{' '}
        {tree === 'early'
          ? 'Width 1 saves early EOS with probability 0.4; greedy instead follows A then X with probability 0.3.'
          : tree === 'no-eos'
            ? 'At the horizon all surviving prefixes are capped, not EOS-completed.'
            : 'Finished sequences have no outgoing model call.'}{' '}
        Native admission can differ.
      </Readout>
    </Figure>
  );
}
const alphaText = (alpha) => fmt(alpha);
export function LengthScore() {
  const [alpha, setAlpha] = useState(1),
    [prompt, setPrompt] = useState(8);
  const rows = [
    [0.5, 2],
    [0.4, 4],
  ].map(([p, l]) => ({ p, l, s: Math.log(p) / l ** alpha }));
  return (
    <Figure id="D19" label="Generated-length score">
      <Canvas
        label="Two generated paths, their prompts and their score denominators"
        max={700}
        render={(width) => {
          const box = Math.min(56, (width - 40) / 7),
            cell = Math.min(10, (width - 4 * (box + 6) - 30) / 20);
          return {
            height: rows.length * 110,
            body: rows.map((r, i) => {
              const y0 = i * 110,
                genX = 20 + prompt * cell + 10;
              return (
                <g key={i}>
                  <T x={0} y={y0 + 16} size={14} fill={colours[i]}>
                    path {i + 1}: p = {r.p}, S = log p = {fmt(Math.log(r.p), 4)}
                  </T>
                  {Array.from({ length: prompt }, (_, j) => (
                    <rect
                      key={j}
                      x={20 + j * cell}
                      y={y0 + 30}
                      width={Math.max(2, cell - 2)}
                      height="22"
                      fill="#555"
                    />
                  ))}
                  {Array.from({ length: r.l }, (_, j) => (
                    <g key={j}>
                      <rect
                        x={genX + j * (box + 6)}
                        y={y0 + 26}
                        width={box}
                        height="30"
                        fill={colours[i]}
                        fillOpacity=".25"
                        stroke={colours[i]}
                      />
                      <T x={genX + j * (box + 6) + box / 2} y={y0 + 46} size={13} anchor="middle">
                        {j === r.l - 1 ? 'EOS' : j + 1}
                      </T>
                    </g>
                  ))}
                  <T x={0} y={y0 + 74} size={14}>
                    grey: {prompt} prompt tokens, outside the score
                  </T>
                  <text x={0} y={y0 + 99} fontSize={14} className="decoding-label">
                    score S / {r.l}
                    <tspan dy={-6} fontSize={12}>
                      {alphaText(alpha)}
                    </tspan>
                    <tspan dy={6}> = {fmt(r.s, 4)}</tspan>
                  </text>
                </g>
              );
            }),
          };
        }}
      />
      <Controls
        reset={() => {
          setAlpha(1);
          setPrompt(8);
        }}
      >
        <Slider
          label="Length exponent α"
          min={0}
          max={2}
          step={0.5}
          value={alpha}
          onChange={setAlpha}
        />
        <Slider
          label="Prompt length"
          min={0}
          max={20}
          step={1}
          value={prompt}
          onChange={setPrompt}
        />
      </Controls>
      <Readout>
        Path {rows[0].s >= rows[1].s ? 1 : 2} wins this score. Generated length includes EOS and
        excludes the prompt. The normalized score is not a probability.
      </Readout>
    </Figure>
  );
}
export function StoppingBound() {
  const [alpha, setAlpha] = useState(0),
    [horizon, setHorizon] = useState(6),
    [available, setAvailable] = useState('yes');
  const live = [-1.2, -1.6],
    bounds = live.map((s) => s / horizon ** alpha),
    best = -0.5;
  const stop = available === 'yes' && best >= Math.max(...bounds);
  return (
    <Figure id="D20" label="Stopping certificate for the kept frontier">
      <Canvas
        label="Completed score compared with live upper bounds; scores increase to the right"
        max={690}
        render={(width) => {
          const left = 60,
            right = width - 16,
            x = (s) => left + ((s + 2) / 2) * (right - left),
            rowY = [70, 120],
            axisY = 150;
          const fx = x(best),
            label = `finished −0.5`,
            fits = fx + 6 + label.length * 7.6 < width;
          return {
            height: axisY + 30 + live.length * 22 + 46,
            body: (
              <>
                {available === 'yes' && (
                  <>
                    <path d={`M${fx} 30V${axisY}`} stroke="white" strokeDasharray="5 3" />
                    <T x={fits ? fx + 6 : fx - 6} y={22} anchor={fits ? 'start' : 'end'} size={14}>
                      {label}
                    </T>
                  </>
                )}
                {bounds.map((b, i) => (
                  <g key={i}>
                    <T x={0} y={rowY[i] + 5} size={14} fill={colours[i]}>
                      live {i}
                    </T>
                    <path
                      d={`M${x(live[i])} ${rowY[i]}H${x(b)}`}
                      stroke={colours[i]}
                      strokeWidth="3"
                    />
                    <circle cx={x(live[i])} cy={rowY[i]} r="3" fill={colours[i]} />
                    <circle cx={x(b)} cy={rowY[i]} r="6" fill={colours[i]} />
                  </g>
                ))}
                <path d={`M${left} ${axisY}H${right}`} stroke="#aaa" />
                {[-2, -1.5, -1, -0.5, 0].map((s) => (
                  <T key={s} x={x(s)} y={axisY + 20} anchor="middle" size={13}>
                    {fmt(s)}
                  </T>
                ))}
                {bounds.map((b, i) => (
                  <T key={i} x={0} y={axisY + 44 + i * 22} size={14} fill={colours[i]}>
                    live {i}: S = {fmt(live[i])}, bound {fmt(b, 4)}
                  </T>
                ))}
                <T x={0} y={axisY + 44 + live.length * 22} size={14}>
                  previously pruned branches are
                </T>
                <T x={0} y={axisY + 64 + live.length * 22} size={14}>
                  outside this certificate
                </T>
              </>
            ),
          };
        }}
      />
      <Controls
        reset={() => {
          setAlpha(0);
          setHorizon(6);
          setAvailable('yes');
        }}
      >
        <Slider label="α" min={0} max={2} step={0.5} value={alpha} onChange={setAlpha} />
        <Slider
          label="Maximum generated length"
          min={2}
          max={12}
          step={1}
          value={horizon}
          onChange={setHorizon}
        />
        <Select
          label="Completed candidate"
          value={available}
          onChange={setAvailable}
          options={[
            ['yes', 'Available'],
            ['no', 'None yet'],
          ]}
        />
      </Controls>
      <Readout>
        {stop
          ? 'May stop: the completed score is at least every surviving bound.'
          : available === 'no'
            ? 'No completion exists: this certificate cannot stop the search.'
            : 'Continue: at least one live prefix has an optimistic score above the completed score.'}{' '}
        Current prefix length is 2; the finite horizon is {horizon}.
      </Readout>
    </Figure>
  );
}
function modelWide(block) {
  return {
    width: 780,
    height: 490,
    body: (
      <>
        <T x={20} y={26} size={16}>
          tokenizer IDs → embedding, width 128
        </T>
        <Arrow x1={82} y1={34} x2={82} y2={51} />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect
              x={35 + i * 120}
              y="52"
              width="95"
              height="48"
              fill="#222"
              stroke={i === block ? 'white' : colours[i % 5]}
              strokeWidth={i === block ? 3 : 1}
            />
            <T x={82 + i * 120} y={81} anchor="middle" size={16}>
              block {i + 1}
            </T>
            {i < 5 && <Arrow x1={130 + i * 120} y1={76} x2={154 + i * 120} y2={76} colour="#bbb" />}
          </g>
        ))}
        <path d="M730 76H752V155H70V166" fill="none" stroke="#aaa" />
        <T x={90} y={139} size={16}>
          final norm → head [128 × 50,304] → decoder → append → feedback
        </T>
        <T x={20} y={192} size={17}>
          Inside block {block + 1}: parallel pre-normalized branches
        </T>
        <path
          d="M60 235H190M125 235V310H190M125 235V410H610V330M355 235H410M355 310H410M575 235H610V290M575 310H635M675 310H745"
          fill="none"
          stroke="#aaa"
          strokeWidth="2"
        />
        <T x={20} y={241} size={17}>
          x
        </T>
        {[
          [190, 210, 'norm A'],
          [190, 285, 'norm M'],
          [410, 210, 'attention'],
          [410, 285, 'MLP'],
        ].map(([x, y, name]) => (
          <g key={name}>
            <rect
              x={x}
              y={y}
              width="165"
              height="50"
              fill="#222"
              stroke={name === 'MLP' ? colours[2] : colours[0]}
            />
            <T x={x + 82} y={y + 31} anchor="middle" size={17}>
              {name}
            </T>
          </g>
        ))}
        <circle cx="655" cy="310" r="20" fill="#222" stroke="white" />
        <path d="M645 310H665M655 300V320" stroke="white" strokeWidth="2" />
        <T x={430} y={202} size={14}>
          4 heads × width 32
        </T>
        <T x={425} y={358} size={14}>
          128 → 512 → 128
        </T>
        <T x={265} y={438} size={16}>
          residual x bypasses both branches
        </T>
        <T x={25} y={472} size={15}>
          y = x + attention(norm A(x)) + MLP(norm M(x))
        </T>
      </>
    ),
  };
}
function modelNarrow(block) {
  const bx = (i) => 14 + (i % 3) * 110,
    by = (i) => (i < 3 ? 34 : 92);
  return {
    width: 340,
    height: 432,
    body: (
      <>
        <T x={0} y={16} size={14}>
          tokenizer IDs → embedding, width 128
        </T>
        <Arrow x1={4} y1={22} x2={4} y2={51} />
        <path d="M4 51H14" stroke="#aaa" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect
              x={bx(i)}
              y={by(i)}
              width="88"
              height="34"
              fill="#222"
              stroke={i === block ? 'white' : colours[i % 5]}
              strokeWidth={i === block ? 3 : 1}
            />
            <T x={bx(i) + 44} y={by(i) + 22} anchor="middle" size={14}>
              block {i + 1}
            </T>
            {i % 3 < 2 && (
              <Arrow
                x1={bx(i) + 88}
                y1={by(i) + 17}
                x2={bx(i) + 110}
                y2={by(i) + 17}
                colour="#bbb"
              />
            )}
          </g>
        ))}
        <path d="M278 68V80H4V109" fill="none" stroke="#bbb" />
        <Arrow x1={4} y1={109} x2={14} y2={109} colour="#bbb" />
        <path d="M322 109H334V136H4V148" fill="none" stroke="#aaa" />
        <T x={10} y={166} size={14}>
          final norm → head [128 × 50,304]
        </T>
        <T x={10} y={186} size={14}>
          → decoder → append → feedback
        </T>
        <T x={0} y={210} size={14}>
          Inside block {block + 1}: parallel branches
        </T>
        <T x={0} y={287} size={15}>
          x
        </T>
        <path
          d="M14 282H24M24 252V340M24 252H34M24 312H34M114 252H140M114 312H140M260 252H300V298M260 312H286M24 340H300V326"
          fill="none"
          stroke="#aaa"
          strokeWidth="2"
        />
        {[
          [34, 236, 'norm A', 80],
          [34, 296, 'norm M', 80],
          [140, 236, 'attention', 120],
          [140, 296, 'MLP', 120],
        ].map(([x, y, name, w]) => (
          <g key={name}>
            <rect
              x={x}
              y={y}
              width={w}
              height="32"
              fill="#222"
              stroke={name === 'MLP' ? colours[2] : colours[0]}
            />
            <T x={x + w / 2} y={y + 21} anchor="middle" size={14}>
              {name}
            </T>
          </g>
        ))}
        <circle cx="300" cy="312" r="14" fill="#222" stroke="white" />
        <path d="M292 312H308M300 304V320" stroke="white" strokeWidth="2" />
        <T x={140} y={230} size={13}>
          4 heads × width 32
        </T>
        <T x={140} y={292} size={13}>
          128 → 512 → 128
        </T>
        <T x={40} y={362} size={14}>
          residual x bypasses both branches
        </T>
        <T x={0} y={398} size={14}>
          y = x + attention(norm A(x))
        </T>
        <T x={16} y={420} size={14}>
          + MLP(norm M(x))
        </T>
      </>
    ),
  };
}
export function NativeModel() {
  const [block, setBlock] = useState(0);
  return (
    <Figure id="D23" label="Actual Pythia decoder architecture">
      <Drawing
        label="Pythia: six sequential GPTNeoX blocks and the selected block's parallel attention and MLP branches"
        wide={modelWide(block)}
        narrow={modelNarrow(block)}
      />
      <Controls reset={() => setBlock(0)}>
        <Slider label="Inspect block" min={0} max={5} step={1} value={block} onChange={setBlock} />
      </Controls>
      <Readout>
        Pinned EleutherAI/pythia-14m, revision cf967c0a…; its configuration turns the parallel
        residual on. Every block has this structure. The coordinates are schematic, with no claimed
        measured activations.
      </Readout>
    </Figure>
  );
}
export function UtilityDecision() {
  const [a, setA] = useState(0),
    [b, setB] = useState(1),
    [c, setC] = useState(1);
  const u = [a, b, c],
    p = [0.5, 0.3, 0.2],
    expected = u.reduce((s, v, i) => s + p[i] * v, 0),
    best = Math.max(...u);
  return (
    <Figure id="D28" label="Probability and assigned utility">
      <Bars
        p={p}
        names={['candidate 1', 'candidate 2', 'candidate 3']}
        label="Fixed model probability"
      />
      <Table
        label="Probability, utility and decision for each candidate"
        headers={['Complete candidate', 'Assigned utility', 'p × utility', 'Decision']}
        rows={u.map((v, i) => [
          i + 1,
          fmt(v),
          fmt(p[i] * v),
          [i === 0 ? 'modal choice' : '', v === best ? 'utility preferred' : '']
            .filter(Boolean)
            .join('; ') || '—',
        ])}
      />
      <Controls
        reset={() => {
          setA(0);
          setB(1);
          setC(1);
        }}
      >
        {u.map((v, i) => (
          <Slider
            key={i}
            label={`Utility ${i + 1}`}
            value={v}
            onChange={[setA, setB, setC][i]}
            step={0.1}
          />
        ))}
      </Controls>
      <Readout>
        Sampling from p gives expected assigned utility {fmt(expected)}. These are constructed
        external utilities; they are not measured language quality or model confidence.
      </Readout>
    </Figure>
  );
}
function globalWide(a, b, r) {
  const edge = (p) => (p > 0 ? undefined : '6 4');
  return {
    width: 740,
    height: 320,
    body: (
      <>
        <T x={15} y={175} size={17}>
          root
        </T>
        {[a, b].map((p, i) => {
          const ny = i === 0 ? 80 : 255,
            dy = i === 0 ? 0 : 175;
          return (
            <g key={i}>
              <path d={`M70 170L225 ${ny}`} fill="none" stroke={colours[i]} strokeWidth="2" />
              <path
                d={`M250 ${ny}L495 ${40 + dy}`}
                fill="none"
                stroke={colours[i]}
                strokeWidth="2"
                strokeDasharray={edge(p)}
              />
              <path
                d={`M250 ${ny}L495 ${115 + dy}`}
                fill="none"
                stroke={colours[i]}
                strokeWidth="2"
                strokeDasharray={edge(1 - p)}
              />
              <T x={i === 0 ? 112 : 100} y={i === 0 ? 122 : 222} size={17} fill={colours[i]}>
                {i === 0 ? '.6' : '.4'}
              </T>
              <T x={230} y={ny + 6} size={17}>
                {i === 0 ? 'A' : 'B'}
              </T>
              <T x={330} y={46 + dy} size={16}>
                accept {fmt(p)}
              </T>
              <T x={330} y={122 + dy} size={16}>
                reject {fmt(1 - p)}
              </T>
              <T x={505} y={45 + dy} size={16} fill={colours[i]}>
                accepted mass {fmt(r.accepted[i])}
              </T>
              <T x={505} y={120 + dy} size={15}>
                discarded by local mask
              </T>
            </g>
          );
        })}
      </>
    ),
  };
}
function globalNarrow(a, b, r) {
  const block = (i) => (i === 0 ? 46 : 136);
  return {
    width: 340,
    height: 200,
    body: (
      <>
        <T x={0} y={16} size={15}>
          root
        </T>
        <path d={`M8 22V${block(1) - 5}`} stroke="#999" />
        {[a, b].map((p, i) => {
          const y = block(i);
          return (
            <g key={i}>
              <path d={`M8 ${y - 5}H22`} stroke={colours[i]} strokeWidth="2" />
              <T x={26} y={y} size={15} fill={colours[i]}>
                {i === 0 ? 'A · root mass .6' : 'B · root mass .4'}
              </T>
              <path d={`M38 ${y + 6}V${y + 47}`} stroke={colours[i]} strokeWidth="2" />
              <path
                d={`M38 ${y + 23}H54`}
                stroke={colours[i]}
                strokeWidth="2"
                strokeDasharray={p > 0 ? undefined : '4 3'}
              />
              <path
                d={`M38 ${y + 47}H54`}
                stroke={colours[i]}
                strokeWidth="2"
                strokeDasharray={p < 1 ? undefined : '4 3'}
              />
              <T x={58} y={y + 28} size={14}>
                accept {fmt(p)} → mass {fmt(r.accepted[i])}
              </T>
              <T x={58} y={y + 52} size={14}>
                reject {fmt(1 - p)} → discarded locally
              </T>
            </g>
          );
        })}
      </>
    ),
  };
}
export function LocalGlobal() {
  const [a, setA] = useState(0.6),
    [b, setB] = useState(0.9);
  const r = localGlobal(a, b);
  return (
    <Figure id="D29" label="Local masking and global conditioning">
      <Drawing
        label="Two-step tree with accepted and rejected leaves"
        wide={globalWide(a, b, r)}
        narrow={globalNarrow(a, b, r)}
        minFont={15}
      />
      <Table
        label="Terminal masses under each route"
        headers={['Route', 'A terminal mass', 'B terminal mass', 'Failure / denominator']}
        rows={[
          [
            'Local masked decoder',
            fmt(r.local[0]),
            fmt(r.local[1]),
            `failure ${fmt(r.failure)}; child denominators ${fmt(a)}, ${fmt(b)}`,
          ],
          [
            'Global conditional',
            r.global ? fmt(r.global[0]) : 'not defined',
            r.global ? fmt(r.global[1]) : 'not defined',
            `global accepted mass ${fmt(r.mass)}`,
          ],
        ]}
      />
      <Controls
        reset={() => {
          setA(0.6);
          setB(0.9);
        }}
      >
        <Slider label="A accepted-child probability" value={a} onChange={setA} step={0.05} />
        <Slider label="B accepted-child probability" value={b} onChange={setB} step={0.05} />
        <button type="button" onClick={() => setA(0)}>
          A dead end
        </button>
        <button
          type="button"
          onClick={() => {
            setA(0);
            setB(0);
          }}
        >
          Both dead ends
        </button>
      </Controls>
      <Readout>
        {r.failure > 0
          ? `Local empty-support branches fail with probability ${fmt(r.failure)}; root mass is not redistributed.`
          : 'Both local child normalizations are defined.'}{' '}
        {r.global
          ? `Global conditioning normalizes accepted masses by ${fmt(r.mass)}.`
          : 'The event has zero mass: global conditioning is not defined.'}
      </Readout>
    </Figure>
  );
}
export function DecoderWork() {
  const [v, setV] = useState(1000),
    [b, setB] = useState(4),
    [steps, setSteps] = useState(3),
    [ends, setEnds] = useState(2),
    [policy, setPolicy] = useState('none');
  const finishes = Math.min(ends, b),
    r = work(v, b, steps, finishes, policy === 'replenish');
  return (
    <Figure id="D30" label="Active prefix work grid">
      <Canvas
        label="Active prefix rows across generation steps; every active cell scores V candidates"
        max={720}
        render={(width) => {
          const x0 = 86,
            cw = Math.min(100, (width - x0) / steps);
          if (cw >= 84) {
            return {
              height: b * 45 + 46,
              body: (
                <>
                  {r.rows.map((_, t) => (
                    <T key={t} x={x0 + t * cw + (cw - 14) / 2} y={20} anchor="middle" size={14}>
                      step {t + 1}
                    </T>
                  ))}
                  {Array.from({ length: b }, (_, row) => (
                    <g key={row}>
                      <T x={0} y={58 + row * 45} size={14}>
                        prefix {row}
                      </T>
                      {r.rows.map((count, t) => (
                        <g key={t}>
                          <rect
                            x={x0 + t * cw}
                            y={35 + row * 45}
                            width={cw - 14}
                            height="32"
                            fill={row < count ? colours[row % 5] : '#222'}
                            fillOpacity={row < count ? 0.3 : 1}
                            stroke={row < count ? colours[row % 5] : '#666'}
                            strokeDasharray={row < count ? undefined : '4 3'}
                          />
                          <T
                            x={x0 + t * cw + (cw - 14) / 2}
                            y={56 + row * 45}
                            anchor="middle"
                            size={13}
                          >
                            {row < count ? `V = ${v}` : 'inactive'}
                          </T>
                        </g>
                      ))}
                    </g>
                  ))}
                </>
              ),
            };
          }
          const nx = 64,
            col = (width - nx) / b;
          return {
            height: steps * 40 + 66,
            body: (
              <>
                <T x={0} y={16} size={14}>
                  each active cell V scores {v} entries
                </T>
                <T x={0} y={44} size={14}>
                  prefix
                </T>
                {Array.from({ length: b }, (_, row) => (
                  <T key={row} x={nx + row * col + (col - 8) / 2} y={44} anchor="middle" size={14}>
                    {row}
                  </T>
                ))}
                {r.rows.map((count, t) => (
                  <g key={t}>
                    <T x={0} y={78 + t * 40} size={14}>
                      step {t + 1}
                    </T>
                    {Array.from({ length: b }, (_, row) => (
                      <g key={row}>
                        <rect
                          x={nx + row * col}
                          y={56 + t * 40}
                          width={col - 8}
                          height="30"
                          fill={row < count ? colours[row % 5] : '#222'}
                          fillOpacity={row < count ? 0.3 : 1}
                          stroke={row < count ? colours[row % 5] : '#666'}
                          strokeDasharray={row < count ? undefined : '4 3'}
                        />
                        <T
                          x={nx + row * col + (col - 8) / 2}
                          y={76 + t * 40}
                          anchor="middle"
                          size={13}
                        >
                          {row < count ? 'V' : 'off'}
                        </T>
                      </g>
                    ))}
                  </g>
                ))}
              </>
            ),
          };
        }}
      />
      <Table
        label="Active rows and candidate cells per step"
        headers={['Step', 'Active rows', 'Candidate cells']}
        rows={r.rows.map((n, i) => [i + 1, n, r.cells[i]])}
      />
      <Controls
        reset={() => {
          setV(1000);
          setB(4);
          setSteps(3);
          setEnds(2);
          setPolicy('none');
        }}
      >
        <Slider label="Vocabulary size" min={100} max={2000} step={100} value={v} onChange={setV} />
        <Slider label="Initial prefixes" min={1} max={5} step={1} value={b} onChange={setB} />
        <Slider label="Steps" min={1} max={6} step={1} value={steps} onChange={setSteps} />
        <Slider
          label="Finish after step 1"
          min={0}
          max={b}
          step={1}
          value={finishes}
          onChange={setEnds}
        />
        <Select
          label="Frontier"
          value={policy}
          onChange={setPolicy}
          options={[
            ['none', 'No replacement'],
            ['replenish', 'Replenish'],
          ]}
        />
      </Controls>
      <Readout>
        Total {r.total} candidate cells = V × sum of active rows. “Replenish” refills finished rows
        up to the initial width. Each step still projects full vocabulary rows; filtering then
        chooses candidates and parent-state gather reorders surviving prefixes. This is an analytic
        count, not a latency measurement.
      </Readout>
    </Figure>
  );
}
