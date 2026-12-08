import React, { useState } from 'react';
import {
  base,
  peaked,
  flat,
  tokens,
  filter,
  temperature,
  entropy,
  repetition,
  softmax,
  bans,
} from '../../data/decoding-strategies-models.js';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Bars,
  Strip,
  Readout,
  Table,
  Drawing,
  Canvas,
  SeriesBars,
  T,
  colours,
  fmt,
} from './DecodingElements.jsx';
function selectionWide(p, result) {
  return {
    width: 720,
    height: 300,
    body: (
      <>
        <T x={20} y={24} size={16}>
          ID order / p
        </T>
        <T x={262} y={24} size={16}>
          rank: cumulative mass
        </T>
        <T x={555} y={24} size={16}>
          kept q
        </T>
        {p.map((value, id) => {
          const rank = result.ranking.indexOf(id);
          const keep = result.mask[id];
          const cumulative = result.ranking.slice(0, rank + 1).reduce((a, i) => a + p[i], 0);
          return (
            <g key={id}>
              <T x={20} y={65 + id * 49} size={16} fill={colours[id]}>
                {tokens[id]} {fmt(value)}
              </T>
              <path
                d={`M160 ${60 + id * 49}L258 ${60 + rank * 49}M436 ${60 + rank * 49}H500L548 ${60 + id * 49}`}
                fill="none"
                stroke={colours[id]}
                strokeDasharray={keep ? undefined : '5 5'}
              />
              <rect
                x="262"
                y={67 + rank * 49}
                width={170 * value}
                height="8"
                fill={colours[id]}
                fillOpacity=".55"
              />
              <T x={264} y={60 + rank * 49} size={15}>
                {rank + 1}: Σ = {fmt(cumulative, 4)}
              </T>
              <T x={556} y={65 + id * 49} size={16} fill={colours[id]}>
                {keep ? fmt(result.q[id]) : 'excluded → 0'}
              </T>
            </g>
          );
        })}
      </>
    ),
  };
}
function selectionNarrow(p, result) {
  const rows = result.ranking;
  const rankTop = 30,
    qTop = rankTop + rows.length * 38 + 34;
  return {
    width: 340,
    height: qTop + p.length * 24 + 6,
    body: (
      <>
        <T x={0} y={16} size={14}>
          ranked by p (ties by ID): cumulative mass
        </T>
        {rows.map((id, rank) => {
          const cumulative = rows.slice(0, rank + 1).reduce((a, i) => a + p[i], 0);
          const y = rankTop + rank * 38;
          return (
            <g key={id}>
              <T x={0} y={y + 14} size={14} fill={colours[id]}>
                {rank + 1}. {tokens[id]} {fmt(p[id])} · Σ = {fmt(cumulative, 4)}
              </T>
              <rect
                x="0"
                y={y + 20}
                width={Math.max(2, 330 * p[id])}
                height="7"
                fill={colours[id]}
                fillOpacity={result.mask[id] ? 0.8 : 0.25}
              />
            </g>
          );
        })}
        <T x={0} y={qTop - 10} size={14}>
          kept and renormalized q, in ID order
        </T>
        {p.map((_, id) => (
          <g key={id}>
            <rect
              x="0"
              y={qTop + id * 24}
              width="12"
              height="12"
              fill={result.mask[id] ? colours[id] : 'none'}
              stroke={colours[id]}
              strokeDasharray={result.mask[id] ? undefined : '3 2'}
            />
            <T x={20} y={qTop + id * 24 + 11} size={14} fill={colours[id]}>
              {tokens[id]}: {result.mask[id] ? fmt(result.q[id]) : 'excluded → 0'}
            </T>
          </g>
        ))}
      </>
    ),
  };
}
function SelectionDrawing({ p, result, label }) {
  return (
    <Drawing
      label={`Candidate IDs connect to sorted ranks, kept mask and normalized output. ${label}`}
      wide={selectionWide(p, result)}
      narrow={selectionNarrow(p, result)}
      minFont={15}
    />
  );
}
export function RankedCut() {
  const [k, setK] = useState(4),
    [preset, setPreset] = useState('base'),
    [tie, setTie] = useState('threshold');
  const p = { base, peaked, flat }[preset];
  const r = filter(p, 'k', k, tie === 'exact');
  return (
    <Figure id="D08" label="Rank threshold and ties">
      <SelectionDrawing p={p} result={r} label={`kth probability threshold ${fmt(r.cutoff)}`} />
      <Controls
        reset={() => {
          setK(4);
          setPreset('base');
          setTie('threshold');
        }}
      >
        <Slider label="Requested k" min={1} max={5} step={1} value={k} onChange={setK} />
        <Select
          label="Row"
          value={preset}
          onChange={setPreset}
          options={['base', 'peaked', 'flat'].map((x) => [x, x])}
        />
        <Select
          label="Tie policy"
          value={tie}
          onChange={setTie}
          options={[
            ['threshold', 'Keep kth ties'],
            ['exact', 'Exactly k'],
          ]}
        />
      </Controls>
      <Readout>
        Requested k = {k}; kth probability threshold {fmt(r.cutoff)};{' '}
        {r.mask.filter(Boolean).length} survivors with kept mass {fmt(r.mass)}. Normalize only kept
        entries. Exactly k breaks a boundary tie by the smaller ID.
      </Readout>
    </Figure>
  );
}
const bare = (v) => fmt(v).replace(/^0\./, '.');
function cumulativeChart(rho, mask) {
  const masses = [0.5, 0.75, 0.875, 0.9375, 1];
  return (width) => {
    const left = 58,
      slot = (width - left - 6) / 5,
      bar = Math.min(80, slot * 0.72),
      top = 40,
      h = 150,
      baseY = top + h;
    const ty = baseY - rho * h;
    // The target line is drawn only in the gaps between bars, so it never crosses a label.
    const gaps = [[left - 10, left]].concat(
      masses.map((_, i) => [left + i * slot + bar, left + (i + 1) * slot]),
    );
    return {
      height: baseY + 28,
      body: (
        <>
          <T x={0} y={16} size={14}>
            cumulative mass; dashed = target ρ
          </T>
          {masses.map((mass, i) => (
            <g key={i}>
              <rect
                x={left + i * slot}
                y={baseY - mass * h}
                width={bar}
                height={mass * h}
                fill={colours[i]}
                fillOpacity={mask[i] ? 0.45 : 0.12}
                stroke={colours[i]}
                strokeDasharray={mask[i] ? undefined : '4 3'}
              />
              <T x={left + i * slot + bar / 2} y={baseY - mass * h - 6} anchor="middle" size={13}>
                {bare(mass)}
              </T>
              <T x={left + i * slot + bar / 2} y={baseY + 20} anchor="middle" size={13}>
                {tokens[i]}
              </T>
            </g>
          ))}
          <path d={`M${left - 4} ${baseY}H${width - 4}`} stroke="#888" />
          {gaps.map(([a, b], i) => (
            <path
              key={i}
              d={`M${a} ${ty}H${b}`}
              stroke="white"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
          ))}
          <T x={left - 14} y={ty + 5} anchor="end" size={13}>
            ρ {rho}
          </T>
        </>
      ),
    };
  };
}
export function NucleusBoundary() {
  const [rho, setRho] = useState(0.8);
  const r = filter(base, 'p', rho);
  return (
    <Figure id="D09" label="Nucleus cumulative crossing">
      <SelectionDrawing p={base} result={r} label={`Target mass ρ = ${rho}.`} />
      <Canvas
        label="Cumulative mass at each ranked candidate with the target line"
        max={620}
        render={cumulativeChart(rho, r.mask)}
      />
      <Controls reset={() => setRho(0.8)}>
        <Slider label="Target mass" min={0.05} max={1} step={0.01} value={rho} onChange={setRho} />
        {[0.5, 0.75, 0.8, 1].map((x) => (
          <button type="button" key={x} onClick={() => setRho(x)}>
            {x}
          </button>
        ))}
      </Controls>
      <Readout>
        Target mass ρ = {rho}: {r.mask.filter(Boolean).length} survivors, kept mass {fmt(r.mass)};
        the crossing token stays. This picture uses descending cumulative sums with stable ID ties.
        Exact floating boundaries can differ from the native ascending-tail calculation; inspect
        neighboring thresholds.
      </Readout>
    </Figure>
  );
}
export function PeakedFlat() {
  const [rho, setRho] = useState(0.8);
  return (
    <Figure id="D10" label="Adaptive nucleus size">
      {[
        [peaked, 'Peaked'],
        [flat, 'Flat'],
      ].map(([p, name], panel) => {
        const r = filter(p, 'p', rho);
        return (
          <div key={name}>
            {panel === 1 && (
              <Controls reset={() => setRho(0.8)}>
                <Slider
                  label="Shared target mass"
                  min={0.05}
                  max={1}
                  step={0.01}
                  value={rho}
                  onChange={setRho}
                />
                <button type="button" onClick={() => setRho(0.95)}>
                  0.95
                </button>
              </Controls>
            )}
            <p className="decoding-legend">
              {name} row: {r.mask.filter(Boolean).length} survivors; crossing mass {fmt(r.mass)} ≥{' '}
              {rho}. Bars: model p, then nucleus q.
            </p>
            <SeriesBars
              label={`${name} row before and after the nucleus cut`}
              names={tokens}
              series={[
                { tag: 'p', values: p, opacity: 0.45 },
                { tag: 'q', values: r.q.map((v, i) => (r.mask[i] ? v : null)), opacity: 0.9 },
              ]}
            />
          </div>
        );
      })}
    </Figure>
  );
}
function cutoffChart(p, r) {
  return (width) => {
    const left = 58,
      slot = (width - left - 6) / p.length,
      bar = Math.min(64, slot * 0.75),
      top = 44,
      h = 150,
      baseY = top + h,
      peak = Math.max(...p),
      scale = h / peak;
    const ty = baseY - r.cutoff * scale;
    const gaps = [[left - 10, left]].concat(
      p.map((_, i) => [left + i * slot + bar, left + (i + 1) * slot]),
    );
    return {
      height: baseY + 28,
      body: (
        <>
          <T x={0} y={14} size={14}>
            p, axis 0–{fmt(peak)}; dashed line = cutoff
          </T>
          {p.map((v, i) => (
            <g key={i}>
              <rect
                x={left + i * slot}
                y={baseY - v * scale}
                width={bar}
                height={v * scale}
                fill={colours[i]}
                fillOpacity={r.mask[i] ? 0.6 : 0.15}
                stroke={colours[i]}
                strokeDasharray={r.mask[i] ? undefined : '4 4'}
              />
              <T x={left + i * slot + bar / 2} y={baseY - v * scale - 6} anchor="middle" size={13}>
                {bare(v)}
              </T>
              <T x={left + i * slot + bar / 2} y={baseY + 20} anchor="middle" size={13}>
                {tokens[i]}
              </T>
            </g>
          ))}
          <path d={`M${left - 4} ${baseY}H${width - 4}`} stroke="#888" />
          {gaps.map(([a, b], i) => (
            <path
              key={i}
              d={`M${a} ${ty}H${b}`}
              stroke="white"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
          ))}
          <T x={left - 14} y={Math.max(30, ty + 5)} anchor="end" size={13}>
            {fmt(r.cutoff, 3)}
          </T>
        </>
      ),
    };
  };
}
export function RelativeCut() {
  const [m, setM] = useState(0.25),
    [preset, setPreset] = useState('base');
  const p = { base, peaked, flat }[preset],
    r = filter(p, 'min', m);
  return (
    <Figure id="D11" label="Relative peak cutoff">
      <Canvas
        label={`Probability bars and the relative cutoff ${fmt(r.cutoff)}`}
        max={640}
        render={cutoffChart(p, r)}
      />
      <Controls
        reset={() => {
          setM(0.25);
          setPreset('base');
        }}
      >
        <Slider label="Peak fraction m" value={m} onChange={setM} step={0.05} />
        <Select
          label="Row"
          value={preset}
          onChange={setPreset}
          options={['base', 'peaked', 'flat'].map((x) => [x, x])}
        />
      </Controls>
      <Bars p={r.q} label="Normalized q" />
      <Readout>
        Cutoff {fmt(r.cutoff)} = {m} × {Math.max(...p)}. Keep equality:{' '}
        {r.mask.filter(Boolean).length} entries survive, kept mass {fmt(r.mass)}. One maximum plus
        comparisons; no sort is required.
      </Readout>
    </Figure>
  );
}
export function OperatorComposition() {
  const [chain, setChain] = useState('min'),
    [t, setT] = useState(2),
    [cut, setCut] = useState(0.3),
    [k, setK] = useState(3),
    [rho, setRho] = useState(0.8);
  const hot = temperature(base, t),
    before = filter(base, 'min', cut),
    after = filter(hot, 'min', cut),
    ranked = filter(base, 'k', k),
    nucleus = filter(ranked.q, 'p', rho);
  const kept = (r) => r.q.map((v, i) => (r.mask[i] ? v : null));
  return (
    <Figure id="D12" label="Noncommuting filter order">
      {chain === 'min' ? (
        <>
          <Strip values={['p', `T ${t}`, `min-p ${cut}`]} />
          <SeriesBars
            label="Temperature first, then the relative cutoff"
            names={tokens}
            series={[
              { tag: 'heated', values: hot, opacity: 0.45 },
              { tag: 'q', values: kept(after), opacity: 0.9 },
            ]}
          />
          <p className="decoding-legend">
            Heated row, then cutoff {fmt(after.cutoff)} → q. Reversed order below.
          </p>
        </>
      ) : (
        <>
          <Strip values={['p', `top-k ${k}`, `top-p ${rho}`]} />
          <SeriesBars
            label="Top-k, then nucleus on the renormalized row"
            names={tokens}
            series={[
              { tag: 'top-k', values: kept(ranked), opacity: 0.45 },
              { tag: 'q', values: kept(nucleus), opacity: 0.9 },
            ]}
          />
          <p className="decoding-legend">
            Normalized after top-k, then nucleus on that current row.
          </p>
        </>
      )}
      <Controls
        reset={() => {
          setChain('min');
          setT(2);
          setCut(0.3);
          setK(3);
          setRho(0.8);
        }}
      >
        <Select
          label="Chain"
          value={chain}
          onChange={setChain}
          options={[
            ['min', 'T and min-p'],
            ['kp', 'Top-k, top-p'],
          ]}
        />
        {chain === 'min' ? (
          <>
            <Slider label="Temperature" min={0.1} max={3} step={0.1} value={t} onChange={setT} />
            <Slider label="Peak fraction" value={cut} onChange={setCut} step={0.05} />
          </>
        ) : (
          <>
            <Slider label="k" min={1} max={5} step={1} value={k} onChange={setK} />
            <Slider
              label="Target mass"
              min={0.05}
              max={1}
              step={0.05}
              value={rho}
              onChange={setRho}
            />
          </>
        )}
      </Controls>
      {chain === 'min' && (
        <>
          <Strip values={['p', `min-p ${cut}`, `T ${t}`]} />
          <SeriesBars
            label="Relative cutoff first, then temperature"
            names={tokens}
            series={[
              { tag: 'cut', values: kept(before), opacity: 0.45 },
              {
                tag: 'q',
                values: temperature(before.q, t).map((v, i) => (before.mask[i] ? v : null)),
                opacity: 0.9,
              },
            ]}
          />
          <p className="decoding-legend">
            Cutoff {fmt(before.cutoff)} on the unheated row, then temperature → q.
          </p>
        </>
      )}
      <Readout>
        Native core order: temperature → top-k → top-p → min-p. The reversed path is a
        counterfactual decoder. A removed score stays excluded under later finite temperature
        scaling.
      </Readout>
    </Figure>
  );
}
function surprisalChart(p, h) {
  return (width) => {
    const left = 44,
      scale = (width - left - 56) / 2.5,
      x = (s) => left + s * scale,
      top = 34,
      gap = 46,
      axisY = top + p.length * gap + 4;
    return {
      height: axisY + 50,
      body: (
        <>
          <path d={`M${left} ${axisY}H${width - 10}`} stroke="#aaa" />
          {[0, 0.5, 1, 1.5, 2, 2.5].map((v) => (
            <T key={v} x={x(v)} y={axisY + 20} size={13} anchor="middle">
              {v}
            </T>
          ))}
          <T x={(left + width) / 2} y={axisY + 44} anchor="middle" size={14}>
            surprisal −log p, nats
          </T>
          <path d={`M${x(h)} ${top - 8}V${axisY}`} stroke="white" strokeDasharray="4 4" />
          <T x={x(h)} y={top - 14} size={13} anchor="middle">
            H = {fmt(h, 4)}
          </T>
          {p.map((v, i) => {
            const s = -Math.log(v),
              y = top + 14 + i * gap,
              right = s > h;
            return (
              <g key={i}>
                <path d={`M${x(h)} ${y}H${x(s)}`} stroke={colours[i]} strokeWidth="3" />
                <circle cx={x(s)} cy={y} r="5" fill={colours[i]} />
                <T x={0} y={y + 5} size={13}>
                  ID {i}
                </T>
                <T
                  x={right ? x(s) + 9 : x(s) - 9}
                  y={y + 5}
                  anchor={right ? 'start' : 'end'}
                  size={13}
                  fill={colours[i]}
                >
                  {fmt(s, 3)}
                </T>
              </g>
            );
          })}
        </>
      ),
    };
  };
}
export function SurprisalGeometry() {
  const [rule, setRule] = useState('typical'),
    [amount, setAmount] = useState(0.25);
  const p = [0.4, 0.3, 0.2, 0.1],
    h = entropy(p),
    r = filter(p, rule, amount);
  return (
    <Figure id="D13" label="Surprisal and alternative filters">
      {rule === 'typical' ? (
        <Canvas
          label="Each surprisal connected to the mean surprisal H"
          max={660}
          render={surprisalChart(p, h)}
        />
      ) : (
        <Bars p={p} names={p.map((_, i) => `ID ${i}`)} label={`${rule} cutoff ${fmt(r.cutoff)}`} />
      )}
      <Table
        label="Surprisal, distance and kept mask"
        headers={['ID', 'p', 'surprisal', 'distance to H', 'keep', 'q']}
        rows={p.map((v, i) => [
          i,
          v,
          fmt(-Math.log(v)),
          fmt(Math.abs(-Math.log(v) - h)),
          r.mask[i] ? 'yes' : 'no',
          fmt(r.q[i]),
        ])}
      />
      <Controls
        reset={() => {
          setRule('typical');
          setAmount(0.25);
        }}
      >
        <Select
          label="Rule"
          value={rule}
          onChange={setRule}
          options={['typical', 'epsilon', 'eta'].map((x) => [x, x])}
        />
        <Slider
          label={rule === 'typical' ? 'Typical mass' : 'Epsilon parameter'}
          min={0.01}
          max={1}
          step={0.01}
          value={amount}
          onChange={setAmount}
        />
      </Controls>
      <Readout>
        {rule === 'typical'
          ? `Distance order: ${r.ranking.join(' → ')}. Equal-distance boundary entries remain; a nonmodal entry can satisfy the target alone.`
          : 'Entries at the cutoff remain; maximum-probability entries are kept if the cutoff would exclude all entries.'}
      </Readout>
    </Figure>
  );
}
export function SignedPenalty() {
  const [penalty, setPenalty] = useState(1.2),
    [shift, setShift] = useState(0),
    [seen, setSeen] = useState('02'),
    [bias, setBias] = useState(-0.5);
  const z = [2, 1, -1].map((x) => x + shift),
    ids = seen === 'none' ? [] : seen === 'all' ? [0, 1, 2] : [0, 2];
  const changed = repetition(z, ids, penalty),
    biased = z.map((x, i) => (i === 0 ? x + bias : x));
  return (
    <Figure id="D14" label="Signed repetition and additive bias">
      <p className="decoding-legend">
        Bars per ID: model p, q after the signed rule, q after the additive bias on ID 0.
      </p>
      <SeriesBars
        label="Model probabilities beside the two rules' results"
        names={['ID 0', 'ID 1', 'ID 2']}
        series={[
          { tag: 'p', values: softmax(z), opacity: 0.4 },
          { tag: 'signed', values: softmax(changed), opacity: 0.7 },
          { tag: 'bias', values: softmax(biased), opacity: 0.95 },
        ]}
      />
      <Table
        label="Scores before and after each rule"
        headers={['ID', 'raw z', 'seen?', 'operation', 'z after rule', 'z with bias']}
        rows={z.map((x, i) => [
          i,
          fmt(x),
          ids.includes(i) ? 'yes' : 'no',
          ids.includes(i) ? (x < 0 ? `× ${penalty}` : `÷ ${penalty}`) : 'none',
          fmt(changed[i]),
          fmt(biased[i]),
        ])}
      />
      <Controls
        reset={() => {
          setPenalty(1.2);
          setShift(0);
          setSeen('02');
          setBias(-0.5);
        }}
      >
        <Slider
          label="Penalty r"
          min={0.5}
          max={2}
          step={0.1}
          value={penalty}
          onChange={setPenalty}
        />
        <Slider
          label="Common shift"
          min={-3}
          max={3}
          step={0.5}
          value={shift}
          onChange={setShift}
        />
        <Select
          label="Seen IDs"
          value={seen}
          onChange={setSeen}
          options={[
            ['02', '0 and 2'],
            ['all', 'All'],
            ['none', 'None'],
          ]}
        />
        <Slider label="Bias on ID 0" min={-3} max={3} step={0.5} value={bias} onChange={setBias} />
      </Controls>
      <Readout>
        The signed rule adjusts each seen ID once. r = 1 is neutral; r below 1 rewards seen tokens.
        A common shift leaves model p as it was, but can change signed-rule q.
      </Readout>
    </Figure>
  );
}
export function NgramLookup() {
  const [history, setHistoryName] = useState('repeat'),
    [n, setN] = useState(2);
  const tokensSeen = {
    repeat: ['New', 'York', 'New'],
    empty: [],
    unmatched: ['New', 'York', 'City'],
    all: ['New', 'York', 'City'],
  }[history];
  const actualN = history === 'all' ? 1 : n;
  const result = bans(tokensSeen, actualN),
    names = ['New', 'York', 'City'],
    p = [0.4, 0.35, 0.25],
    mass = p.reduce((a, v, i) => a + (result.banned.includes(names[i]) ? 0 : v), 0);
  return (
    <Figure id="D15" label="History suffix lookup">
      <Strip
        values={tokensSeen.length ? tokensSeen : ['empty history']}
        identities={tokensSeen.map((token) => names.indexOf(token))}
      />
      <Table
        label="Prefix keys and observed next tokens"
        headers={['Prefix key', 'Previously observed next IDs']}
        rows={
          result.map.length
            ? result.map.map(([k, v]) => [k || 'empty prefix', v.join(', ')])
            : [['none', 'none']]
        }
      />
      <Controls
        reset={() => {
          setHistoryName('repeat');
          setN(2);
        }}
      >
        <Select
          label="History"
          value={history}
          onChange={setHistoryName}
          options={[
            ['repeat', 'New York New'],
            ['empty', 'Empty history'],
            ['unmatched', 'Unmatched suffix'],
            ['all', 'All banned, n=1'],
          ]}
        />
        <Slider
          label="n-gram length"
          min={1}
          max={2}
          step={1}
          value={actualN}
          onChange={setN}
          disabled={history === 'all'}
        />
      </Controls>
      <Strip
        arrows={false}
        values={[
          `current suffix: ${result.suffix || 'empty'}`,
          `lookup bans: ${result.banned.join(', ') || 'none'}`,
          mass ? `normalize remaining mass ${fmt(mass)}` : 'error: empty support',
        ]}
      />
      <Bars
        p={mass ? p.map((v, i) => (result.banned.includes(names[i]) ? 0 : v / mass)) : null}
        names={names}
        label="Allowed next-token q"
      />
      <Readout>
        These labelled tokens have IDs New = 0, York = 1, City = 2. Prompt IDs participate in this
        history. Word boundaries are constructed here; native subword IDs need not follow them.
      </Readout>
    </Figure>
  );
}
export function StopBoundary() {
  const [kind, setKind] = useState('cross'),
    [step, setStep] = useState(3),
    [trim, setTrim] = useState('yes');
  const chunks =
    kind === 'cross'
      ? ['s', 'to', 'pped']
      : kind === 'old'
        ? ['stop', ' at']
        : kind === 'eos'
          ? ['hello', 'EOS']
          : ['hello', ' world'];
  const used = chunks.slice(0, Math.min(step, chunks.length)),
    text = used.filter((x) => x !== 'EOS').join('');
  const prev = used.slice(0, -1).join('');
  const match = kind !== 'none' && text.includes('stop') && text.indexOf('stop') + 4 > prev.length;
  const index = text.indexOf('stop');
  const display = trim === 'yes' && match ? text.slice(0, index) : text;
  return (
    <Figure id="D16" label="Token and character stopping boundary">
      <Strip values={used} />
      <div className="decoding-token-row" aria-label="Decoded character positions">
        {Array.from(text).map((c, i) => (
          <span
            key={i}
            className="decoding-token"
            style={{ '--entity': match && i >= index && i < index + 4 ? colours[2] : colours[0] }}
          >
            {c === ' ' ? '␣' : c}
            <small> {i}</small>
          </span>
        ))}
      </div>
      <Controls
        reset={() => {
          setKind('cross');
          setStep(3);
          setTrim('yes');
        }}
      >
        <Select
          label="Case"
          value={kind}
          onChange={setKind}
          options={[
            ['cross', 's | to | pped'],
            ['old', 'Old stop | at'],
            ['eos', 'Genuine EOS'],
            ['cap', 'Generation cap'],
            ['none', 'Empty stop list'],
          ]}
        />
        <Slider
          label="Emitted tokens"
          min={1}
          max={chunks.length}
          step={1}
          value={Math.min(step, chunks.length)}
          onChange={setStep}
        />
        <Select
          label="Trim display before stop"
          value={trim}
          onChange={setTrim}
          options={[
            ['yes', 'Yes'],
            ['no', 'No'],
          ]}
        />
      </Controls>
      <Readout>
        Stop string: {kind === 'none' ? 'none' : '“stop”'}. A newly completed match must overlap the
        newest token. Trimming changes display only; the complete final token was generated.
      </Readout>
      <Table
        label="Returned and displayed text"
        headers={['Returned text', 'Displayed text', 'Reason', 'Overhang']}
        rows={[
          [
            JSON.stringify(text),
            JSON.stringify(display),
            used.includes('EOS')
              ? 'EOS'
              : match
                ? 'newly completed stop'
                : kind === 'cap' && used.length === 2
                  ? 'cap'
                  : 'active',
            match ? JSON.stringify(text.slice(index + 4)) : 'none',
          ],
        ]}
      />
    </Figure>
  );
}
