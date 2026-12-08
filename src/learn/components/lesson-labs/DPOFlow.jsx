import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { MathBlock as SharedMathBlock } from '../content/Math.jsx';
import * as model from '../../data/dpo-models.js';
import { observations as saved } from '../../data/dpo-observations.js';
import './dpo-flow.css';

const fmt = (value, digits = 4) =>
  Number.isFinite(value)
    ? Number(value.toFixed(digits)).toString().replace('-', '−')
    : value === -Infinity
      ? '−∞'
      : '∞';
const vector = (values) => `[${values.map((value) => fmt(value)).join(', ')}]`;
const colours = ['#efb66b', '#c5a3ed', '#86c9f1'];
const tones = { policy: '#86c9f1', reward: '#e7a3b5' };
const records = saved.records.records;

function Figure({ id, label, children }) {
  return (
    <figure
      className="dpo-figure"
      id={`dpo-${id.toLowerCase()}`}
      data-dpo-figure={id}
      aria-label={label}
    >
      {children}
    </figure>
  );
}
function Controls({ children, reset, legend = 'Change this example' }) {
  return (
    <fieldset className="dpo-controls">
      <legend>{legend}</legend>
      {children}
      <button type="button" onClick={reset}>
        Reset
      </button>
    </fieldset>
  );
}
function NumberField({ label, value, onChange, min = -5, max = 5, step = 0.1, disabled = false }) {
  const id = useId();
  return (
    <label className="dpo-field dpo-field-number" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (event.target.value !== '' && Number.isFinite(next))
            onChange(Math.max(min, Math.min(max, step === 1 ? Math.round(next) : next)));
        }}
      />
    </label>
  );
}
function Select({ label, value, onChange, options, compact = false }) {
  const id = useId();
  return (
    <label className={`dpo-field${compact ? ' dpo-field-number' : ''}`} htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([key, title]) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
    </label>
  );
}
function Arrow({ children = '↓' }) {
  return <div className="dpo-arrow">{children}</div>;
}
function Identity({ index = 0, children }) {
  return <strong style={{ color: colours[index] }}>{children}</strong>;
}
function Matrix({ label, rows = 3, columns = 4, frozen = false, tone = 'policy' }) {
  return (
    <div
      className={`dpo-matrix ${frozen ? 'dpo-frozen' : ''}`}
      style={frozen ? undefined : { color: tones[tone] }}
    >
      <span>{label}</span>
      <div
        className="dpo-matrix-cells"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        aria-hidden="true"
      >
        {Array.from({ length: rows * columns }, (_, i) => (
          <i key={i} style={{ opacity: 0.3 + (i % 5) * 0.15 }} />
        ))}
      </div>
      <small>
        {rows} × {columns} schematic weights{frozen ? ' · fixed' : ''}
      </small>
    </div>
  );
}
function Branches({ children, pair = false }) {
  return <div className={`dpo-branches${pair ? ' dpo-pair' : ''}`}>{children}</div>;
}
function Response({ index = 0, title, children, literal = false }) {
  return (
    <div className="dpo-response" style={{ '--dpo-entity': colours[index] }}>
      <Identity index={index}>{title}</Identity>
      <div className={literal ? 'dpo-literal' : undefined}>{children}</div>
    </div>
  );
}
/* Display equations shrink to their column instead of scrolling sideways. */
export function MathEquation({ children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    let width = -1;
    let live = true;
    const fit = (force = false) => {
      if (!force && node.clientWidth === width) return;
      width = node.clientWidth;
      node.style.fontSize = '';
      let scale = 1;
      for (let pass = 0; pass < 4 && node.scrollWidth > width + 1 && scale > 0.45; pass += 1) {
        scale = Math.max(0.45, (scale * (width - 2)) / node.scrollWidth);
        node.style.fontSize = `${scale}em`;
      }
    };
    fit(true);
    const observer = new ResizeObserver(() => fit());
    observer.observe(node);
    if (document.fonts) document.fonts.ready.then(() => live && fit(true));
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [children]);
  return (
    <div ref={ref} className="dpo-math" role="group" aria-label="Mathematical relationship">
      <SharedMathBlock>{children}</SharedMathBlock>
    </div>
  );
}
/* A table that becomes one labelled card per row when its columns no longer fit. */
function Table({ label, headers, rows }) {
  const ref = useRef(null);
  const needed = useRef(0);
  const [cards, setCards] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    const check = () => {
      if (!cards) {
        if (node.scrollWidth > node.clientWidth + 1) {
          needed.current = node.scrollWidth;
          setCards(true);
        }
      } else if (node.clientWidth >= needed.current) setCards(false);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [cards, rows]);
  return (
    <div className="dpo-table-wrap">
      <p>{label}</p>
      <div ref={ref} className={`dpo-local ${cards ? 'dpo-cards' : ''}`}>
        <table aria-label={label}>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} data-label={headers[j]}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
/* Data tables in the reading flow use the same card fallback as the figures. */
export function DataTable({ caption, headers, rows }) {
  return (
    <div className="dpo-figure dpo-data-table">
      <Table label={caption} headers={headers} rows={rows} />
    </div>
  );
}
function Tokens({ values, selected = [], index = 0 }) {
  return (
    <div className="dpo-tokens">
      {values.map((value, i) => (
        <span
          key={i}
          className={selected.includes(i) ? 'dpo-selected-token' : ''}
          style={{ '--dpo-entity': colours[index] }}
        >
          <small>{i}</small>
          {value}
        </span>
      ))}
    </div>
  );
}
function Bars({ rows, min = 0, max = 1, unit = 'probability' }) {
  const zero = ((0 - min) / (max - min)) * 100;
  return (
    <div className="dpo-bars" aria-label={unit}>
      {rows.map(([label, value, colour], i) => (
        <div className="dpo-bar-row" key={label}>
          <span>{label}</span>
          <strong>{fmt(value)}</strong>
          <div className="dpo-bar-track">
            <i className="dpo-bar-zero" style={{ left: `${zero}%` }} />
            <i
              className="dpo-bar-fill"
              style={{
                left: `${Math.min(zero, ((value - min) / (max - min)) * 100)}%`,
                width: `${(Math.abs(value) / (max - min)) * 100}%`,
                background: colour || colours[i % 3],
              }}
            />
          </div>
        </div>
      ))}
      <div className="dpo-bar-scale">
        <div className="dpo-axis">
          <span>{fmt(min)}</span>
          <span>{unit}</span>
          <span>{fmt(max)}</span>
        </div>
        <span />
      </div>
    </div>
  );
}
function niceTicks(min, max, target = 4) {
  const raw = (max - min) / target;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normal = raw / magnitude;
  const step = (normal < 1.5 ? 1 : normal < 3 ? 2 : normal < 7 ? 5 : 10) * magnitude;
  const values = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-6; v += step)
    values.push(Number(v.toFixed(10)));
  return values;
}
const tickText = (value) =>
  String(Math.abs(value) < 1e-12 ? 0 : Number(value.toFixed(3))).replace('-', '−');
const halo = { paintOrder: 'stroke', stroke: '#111', strokeWidth: 5, strokeLinejoin: 'round' };
function Chart({ series, xLabel, yLabel, xMin, xMax, yMin, yMax, point }) {
  const left = 92;
  const right = 585;
  const top = 15;
  const bottom = 215;
  const x = (v) => left + ((right - left) * (v - xMin)) / (xMax - xMin);
  const y = (v) => bottom - ((bottom - top) * (v - yMin)) / (yMax - yMin);
  const xTicks = niceTicks(xMin, xMax);
  const yTicks = niceTicks(yMin, yMax);
  return (
    <div className="dpo-chart">
      <p className="dpo-chart-label">{yLabel}</p>
      <svg
        viewBox="0 0 600 268"
        role="img"
        aria-label={`${yLabel} versus ${xLabel}; exact selected values follow`}
      >
        {yTicks.map((v) => (
          <path key={`g${v}`} d={`M${left} ${y(v)}H${right}`} stroke="#34312c" />
        ))}
        <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke="#8d877b" />
        {xTicks.map((v) => (
          <g key={`x${v}`}>
            <path d={`M${x(v)} ${bottom}v7`} stroke="#8d877b" />
            <text x={x(v)} y={bottom + 42} textAnchor="middle" fontSize="23" fill="#c9c3b7" style={halo}>
              {tickText(v)}
            </text>
          </g>
        ))}
        {yTicks.map((v) => (
          <g key={`y${v}`}>
            <path d={`M${left - 7} ${y(v)}h7`} stroke="#8d877b" />
            <text x={left - 12} y={y(v) + 8} textAnchor="end" fontSize="23" fill="#c9c3b7" style={halo}>
              {tickText(v)}
            </text>
          </g>
        ))}
        {xMin < 0 && xMax > 0 && (
          <path d={`M${x(0)} ${top}V${bottom}`} stroke="#6d675e" strokeDasharray="4 5" />
        )}
        {series.map((line, i) => (
          <polyline
            key={line.label}
            points={line.points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
            fill="none"
            stroke={line.colour || colours[i % 3]}
            strokeWidth="3"
            strokeDasharray={i === 1 ? '7 4' : undefined}
          />
        ))}
        {point && <circle cx={x(point[0])} cy={y(point[1])} r="6" fill="#fff" />}
      </svg>
      <p className="dpo-chart-label dpo-chart-x">{xLabel}</p>
      <div className="dpo-legend">
        {series.map((line, i) => (
          <span key={line.label} style={{ color: line.colour || colours[i % 3] }}>
            {i === 1 ? '┄' : '━'} {line.label}
          </span>
        ))}
      </div>
    </div>
  );
}
function curve(fn, min, max, count = 80) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = min + ((max - min) * i) / count;
    return [x, fn(x)];
  });
}

export function PairAnatomy() {
  const [criterion, setCriterion] = useState('word');
  const instructions = {
    word: "Name France's capital in one word.",
    sentence: "Name France's capital in a complete sentence.",
    unknown: "Tell me about France's capital.",
  };
  return (
    <Figure id="D01" label="A request and its supplied comparison">
      <p className="dpo-prompt">{instructions[criterion]}</p>
      <Controls reset={() => setCriterion('word')}>
        <Select
          label="Requested form"
          value={criterion}
          onChange={setCriterion}
          options={[
            ['word', 'One word'],
            ['sentence', 'A sentence'],
            ['unknown', 'Unspecified'],
          ]}
        />
      </Controls>
      <div className="dpo-fork" aria-hidden="true">
        ↙ same request ↘
      </div>
      <Branches>
        <Response title="A">Paris</Response>
        <Response index={1} title="B">
          Paris is the capital of France.
        </Response>
      </Branches>
      <p className="dpo-bracket">
        {criterion === 'unknown'
          ? 'No format preference supplied: do not invent a winner.'
          : `Supplied format preference: ${criterion === 'word' ? 'A over B' : 'B over A'}. Both answers contain the correct fact.`}
      </p>
    </Figure>
  );
}
export function OperationAnatomy() {
  return (
    <Figure id="D02" label="Sampled reward training and direct comparison training">
      <Branches>
        <div>
          <p>Learn a reward, then sample</p>
          <Tokens values={['prompt', 'A preferred', 'B']} />
          <Arrow>↓ fit scalar score</Arrow>
          <Matrix label="Reward head + language representation" tone="reward" />
          <Branches>
            <Matrix label="Policy generates a continuation" />
            <Matrix label="Fixed reference scores that continuation" frozen />
          </Branches>
          <Arrow>sampled policy continuation → score</Arrow>
          <div className="dpo-loop">Policy update ← reward and reference penalty</div>
          <p>Some methods also learn a critic; roles can share a backbone.</p>
        </div>
        <div>
          <p>Score the supplied pair directly</p>
          <Tokens values={['same prompt', 'A', 'B']} />
          <Arrow>↓ teacher-forced paths</Arrow>
          <Branches>
            <Matrix label="Trainable policy" />
            <Matrix label="Frozen reference" frozen />
          </Branches>
          <Arrow>four sequence scores ↓</Arrow>
          <div className="dpo-loop">Pair loss → policy gradient only</div>
          <p>The supplied target tokens are scored, not sampled here.</p>
        </div>
      </Branches>
    </Figure>
  );
}
export function ModelBranches() {
  const marker = useId().replace(/:/g, '');
  const label = { fontSize: 20, textAnchor: 'middle', style: halo };
  const neutral = '#e8e5df';
  return (
    <Figure id="D03" label="Two responses through a trainable policy and a frozen reference give four scores">
      <svg
        className="dpo-anatomy"
        viewBox="0 0 480 572"
        role="img"
        aria-label="Prompt x forks into responses A and B. Each response is scored by the trainable policy and by the frozen reference, giving policy scores s and reference scores f. Each row's gain is s minus f; the margin m is A's gain minus B's gain; the loss gradient returns only to the policy."
      >
        <defs>
          <marker id={`${marker}-n`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill={neutral} />
          </marker>
          <marker id={`${marker}-g`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill={tones.policy} />
          </marker>
        </defs>
        <rect x="140" y="10" width="200" height="40" rx="4" fill="#1a1917" stroke="#aaa7a1" />
        <text x="240" y="37" fill={neutral} {...label}>
          prompt x
        </text>
        <path d="M200 50L120 84M280 50L360 84" stroke="#8d877b" strokeWidth="2" />
        <rect x="20" y="84" width="200" height="42" rx="4" fill="#1a1917" stroke={colours[0]} strokeWidth="2" />
        <text x="120" y="112" fill={colours[0]} {...label}>
          A · chosen y⁺
        </text>
        <rect x="260" y="84" width="200" height="42" rx="4" fill="#1a1917" stroke={colours[1]} strokeWidth="2" />
        <text x="360" y="112" fill={colours[1]} {...label}>
          B · rejected y⁻
        </text>
        <path d="M95 126L85 176M145 126L325 176" stroke={colours[0]} strokeWidth="3" />
        <path d="M335 126L155 176M385 126L395 176" stroke={colours[1]} strokeWidth="3" />
        <rect x="20" y="176" width="200" height="92" rx="8" fill="rgba(134,201,241,.08)" stroke={tones.policy} strokeWidth="2" />
        <text x="120" y="204" fill={tones.policy} fontWeight="600" {...label}>
          policy θ
        </text>
        <text x="120" y="230" fill={neutral} {...label}>
          trainable
        </text>
        <text x="120" y="256" fill={neutral} {...label}>
          gets gradients
        </text>
        <rect x="260" y="176" width="200" height="92" rx="8" fill="#1a1917" stroke="#aaa7a1" strokeWidth="2" strokeDasharray="7 5" />
        <text x="360" y="204" fill="#cac5bb" fontWeight="600" {...label}>
          reference
        </text>
        <text x="360" y="230" fill={neutral} {...label}>
          frozen copy
        </text>
        <text x="360" y="256" fill={neutral} {...label}>
          no gradient
        </text>
        <path d="M120 268L146 318" stroke={tones.policy} strokeWidth="3" />
        <path d="M360 268L256 318" stroke="#aaa7a1" strokeWidth="3" strokeDasharray="6 5" />
        <path d="M327.9 267.9L340.1 293.1" stroke={neutral} strokeWidth="5" />
        <text x="381" y="304" fill="#cac5bb" {...label}>
          gain
        </text>
        {[
          ['A', 318, colours[0], '−2', '−3', '1'],
          ['B', 366, colours[1], '−4', '−3.5', '−0.5'],
        ].map(([name, top, colour, s, f, gain]) => (
          <g key={name}>
            <text x="60" y={top + 27} fill={colour} fontWeight="700" {...label}>
              {name}
            </text>
            <rect x="96" y={top} width="100" height="40" fill="rgba(134,201,241,.1)" stroke={tones.policy} />
            <text x="146" y={top + 27} fill={neutral} {...label}>
              s = {s}
            </text>
            <rect x="206" y={top} width="100" height="40" fill="#1a1917" stroke="#aaa7a1" strokeDasharray="5 4" />
            <text x="256" y={top + 27} fill={neutral} {...label}>
              f = {f}
            </text>
            <rect x="322" y={top} width="118" height="40" fill="#1a1917" stroke={colour} />
            <text x="381" y={top + 27} fill={colour} {...label}>
              {gain}
            </text>
          </g>
        ))}
        <path d="M444 338H456V386H444" fill="none" stroke={neutral} strokeWidth="2" />
        <path d="M456 362V452H442" fill="none" stroke={neutral} strokeWidth="2" markerEnd={`url(#${marker}-n)`} />
        <rect x="200" y="432" width="240" height="40" rx="4" fill="#1a1917" stroke={neutral} />
        <text x="320" y="459" fill={neutral} {...label}>
          m = 1 − (−0.5) = 1.5
        </text>
        <path d="M320 472V492" stroke={neutral} strokeWidth="2" markerEnd={`url(#${marker}-n)`} />
        <rect x="200" y="494" width="240" height="40" rx="4" fill="#1a1917" stroke={neutral} />
        <text x="320" y="521" fill={neutral} {...label}>
          loss −log σ(βm)
        </text>
        <path
          d="M200 514H10V222H18"
          fill="none"
          stroke={tones.policy}
          strokeWidth="2.5"
          strokeDasharray="8 6"
          markerEnd={`url(#${marker}-g)`}
        />
        <text x="14" y="558" fill={tones.policy} fontSize="20" style={halo}>
          gradient reaches the policy only
        </text>
      </svg>
      <figcaption>
        Solid amber and violet paths carry the two supplied responses, teacher-forced through both
        models. One trainable parameter set θ scores A and B; the dashed frozen reference scores
        the same tokens, and the white bar marks where no gradient passes. Each row's gain is its
        policy score s minus its reference score f, and the bracket subtracts B's gain from A's to
        give the margin m. The dashed blue return path is the loss gradient: contributions through the A and B
        paths add into θ alone. Four forward scores do not mean four separately trained model copies.
      </figcaption>
    </Figure>
  );
}
export function FourScores() {
  const [scores, setScores] = useState([-2, -4, -3, -3.5]);
  const result = model.pair(scores.slice(0, 2), scores.slice(2));
  const labels = ['Policy A', 'Policy B', 'Reference A', 'Reference B'];
  return (
    <Figure id="D04" label="Four sequence log-probabilities and two gains">
      <Table
        label="Response log-probability, nats"
        headers={['Model', 'A', 'B']}
        rows={[
          ['Policy s', fmt(scores[0]), fmt(scores[1])],
          ['Reference f', fmt(scores[2]), fmt(scores[3])],
          ['Gain s − f', fmt(result.gains[0]), fmt(result.gains[1])],
        ]}
      />
      <div className="dpo-fork">A gain − B gain ↓</div>
      <p>
        Relative margin: <strong>{fmt(result.margin)} nats</strong>. Raw policy gap:{' '}
        {fmt(scores[0] - scores[1])} nats.
      </p>
      {!result.massesValid && (
        <p role="status">
          These two response probabilities sum above one. Choose lower scores for a possible model
          distribution.
        </p>
      )}
      <Controls reset={() => setScores([-2, -4, -3, -3.5])}>
        {labels.map((label, i) => (
          <NumberField
            key={label}
            label={label}
            value={scores[i]}
            min={-30}
            max={-0.01}
            onChange={(value) => setScores(scores.map((old, index) => (index === i ? value : old)))}
          />
        ))}
        <button type="button" onClick={() => setScores([-3, -3.5, -3, -3.5])}>
          Policy = reference
        </button>
      </Controls>
    </Figure>
  );
}
export function RelativeShift() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-0.5);
  const [base, setBase] = useState('original');
  const reference = base === 'original' ? [-3, -3.5] : [-5, -3];
  return (
    <Figure id="D05" label="Signed gains and relative preference">
      <Bars
        min={-2}
        max={2}
        unit="gain in nats"
        rows={[
          ['A gain', a],
          ['B gain', b],
        ]}
      />
      <p className="dpo-bracket">
        A − B = <strong>{fmt(a - b)} nats</strong>
      </p>
      <Controls
        reset={() => {
          setA(1);
          setB(-0.5);
          setBase('original');
        }}
      >
        <NumberField label="A gain" value={a} onChange={setA} min={-2} max={2} />
        <NumberField label="B gain" value={b} onChange={setB} min={-2} max={2} />
        <Select
          label="Reference scores"
          value={base}
          onChange={setBase}
          options={[
            ['original', 'A −3, B −3.5'],
            ['raw-reversal', 'A −5, B −3'],
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setA(0);
            setB(0);
          }}
        >
          Equal gains
        </button>
      </Controls>
      <p>
        Reference scores fixed at A {reference[0]} and B {reference[1]}. Policy scores are{' '}
        {fmt(reference[0] + a)} and {fmt(reference[1] + b)}; raw A − B ={' '}
        {fmt(reference[0] - reference[1] + a - b)}, so the raw ranking can differ from the sign of
        the relative margin.
      </p>
    </Figure>
  );
}
export function LossSlope() {
  const [margin, setMargin] = useState(1.5);
  const [beta, setBeta] = useState(0.4);
  const result = model.pair([margin - 10, -10], [-10, -10], beta);
  return (
    <Figure id="D06" label="DPO logistic loss and update weight">
      <Chart
        xMin={-5}
        xMax={5}
        yMin={0}
        yMax={model.softplus(5 * beta)}
        xLabel="Relative margin m, nats"
        yLabel="Pair loss, nats"
        series={[
          { label: 'Calculated loss', points: curve((x) => model.softplus(-beta * x), -5, 5) },
        ]}
        point={[margin, result.loss]}
      />
      <Chart
        xMin={-5}
        xMax={5}
        yMin={0}
        yMax={1}
        xLabel="Relative margin m, nats"
        yLabel="Modeled comparison probability"
        series={[
          {
            label: 'Probability of the A preference label',
            colour: colours[1],
            points: curve((x) => model.sigmoid(beta * x), -5, 5),
          },
        ]}
        point={[margin, result.probability]}
      />
      <Controls
        reset={() => {
          setMargin(1.5);
          setBeta(0.4);
        }}
      >
        <NumberField label="Relative margin m" value={margin} onChange={setMargin} />
        <NumberField label="Beta" value={beta} onChange={setBeta} min={0.05} max={2} step={0.05} />
        <button type="button" onClick={() => setMargin(0)}>
          Zero margin
        </button>
      </Controls>
      <Chart
        xMin={-5}
        xMax={5}
        yMin={0}
        yMax={beta}
        xLabel="Relative margin m, nats"
        yLabel="Gradient magnitude |d loss / d m|"
        series={[
          {
            label: 'Update weight beta × sigmoid(−beta m)',
            colour: colours[2],
            points: curve((x) => beta * model.sigmoid(-beta * x), -5, 5),
          },
        ]}
        point={[margin, result.weight]}
      />
      <p>
        At m = {fmt(margin, 6)} and β = {fmt(beta, 6)}: logit {fmt(result.logit, 6)}, modeled A
        preference {fmt(result.probability, 6)}, loss <strong>{fmt(result.loss, 6)}</strong>, signed
        slope <strong>−{fmt(result.weight, 6)}</strong>.
      </p>
    </Figure>
  );
}
export function TokenScore() {
  const fixture = model.tokenFixture();
  const [selected, setSelected] = useState('1');
  const row = Number(selected);
  return (
    <Figure id="D07" label="Causal vocabulary matrix and response gather">
      <Tokens values={fixture.tokens} selected={[row, row + 1]} />
      <Arrow>predictor row t → target at t + 1</Arrow>
      <Controls reset={() => setSelected('1')}>
        <Select
          label="Predictor row"
          value={selected}
          onChange={setSelected}
          options={[
            ['0', 'BOS predicts Q'],
            ['1', 'Q predicts Paris'],
            ['2', 'Paris predicts EOS'],
          ]}
        />
      </Controls>
      <p>
        Selected row {row} sees {fixture.tokens.slice(0, row + 1).join(', ')}. Its next target is{' '}
        {fixture.tokens[row + 1]}. Response sum = <strong>{fmt(fixture.responseSum)}</strong> nats.
        This is a constructed four-symbol calculation, separate from the measured tensor example
        below.
      </p>
      <Table
        label="Constructed vocabulary logits; selected cells are next-token targets"
        headers={['Predictor', ...fixture.vocabulary]}
        rows={fixture.logits.map((values, i) => [
          fixture.tokens[i],
          ...values.map((value, k) => (
            <span className={fixture.targets[i] === k ? 'dpo-gathered' : ''}>{fmt(value)}</span>
          )),
        ])}
      />
      <Table
        label="Gather after log-softmax; then keep response targets"
        headers={['t → target', 'Log probability', 'Response target?']}
        rows={fixture.targets.map((target, i) => [
          `${i} → ${target === null ? 'padding' : fixture.vocabulary[target]}`,
          target === null ? 'excluded' : fmt(fixture.contributions[i]),
          fixture.selected[i] ? 'yes' : 'no',
        ])}
      />
    </Figure>
  );
}
export function Masks() {
  const [mode, setMode] = useState('separate');
  const tokens = ['BOS', 'Q', 'Paris', 'EOS', mode === 'shared' ? 'EOS (padding)' : 'PAD'];
  return (
    <Figure id="D08" label="Attention visibility and target supervision differ">
      <p>Causal attention: a query row can use earlier genuine key positions (● may attend).</p>
      <div
        className="dpo-attention"
        role="img"
        aria-label={`Causal attention grid over ${tokens.join(', ')}: rows 0 to 3 attend to themselves and earlier positions; the padded position attends to nothing and is never attended to.`}
      >
        <span className="dpo-attention-corner">query ↓ key →</span>
        {tokens.map((_, i) => (
          <span key={`h${i}`} className="dpo-attention-head">
            {i}
          </span>
        ))}
        {tokens.map((token, row) => (
          <React.Fragment key={token + row}>
            <span className="dpo-attention-row">
              {row} {token}
            </span>
            {tokens.map((_, column) => (
              <i
                key={column}
                className={row < 4 && column <= row ? 'dpo-attention-on' : 'dpo-attention-off'}
              >
                {row < 4 && column <= row ? '●' : '·'}
              </i>
            ))}
          </React.Fragment>
        ))}
      </div>
      <Controls reset={() => setMode('separate')}>
        <Select
          label="Token convention"
          value={mode}
          onChange={setMode}
          options={[
            ['separate', 'Distinct PAD and EOS'],
            ['shared', 'PAD shares EOS ID'],
            ['empty', 'Empty targets'],
          ]}
        />
      </Controls>
      <p>Unshifted token roles; move the target mask with targets when shifting</p>
      <div className="dpo-position" style={{ '--dpo-entity': colours[0] }}>
        {tokens.map((token, i) => {
          const supervised = mode !== 'empty' && i >= 2 && i < 4;
          return (
            <span
              key={i}
              className={supervised ? 'dpo-position-target' : i < 4 ? '' : 'dpo-position-pad'}
            >
              <small>position {i}</small>
              <strong>{token}</strong>
              <span>visible {i < 4 ? 1 : 0}</span>
              <span>target {supervised ? 1 : 0}</span>
            </span>
          );
        })}
      </div>
      <p>
        {mode === 'empty'
          ? 'Invalid example: no response targets. Reject this pair before computing its loss.'
          : 'Paris and the genuine EOS are supervised; the padded position is excluded by position. Q remains visible context even though its target is ignored.'}
      </p>
    </Figure>
  );
}
export function BoundaryAudit() {
  const [budget, setBudget] = useState(6);
  const [merge, setMerge] = useState('merge');
  return (
    <Figure id="D09" label="Tokenization boundary and whole-pair context rejection">
      <Branches>
        <div>
          <p>Separately tokenize</p>
          <Tokens
            values={merge === 'merge' ? ['a → ID 0', 'b → ID 1'] : ['a → ID 0', 'space + b → ID 1']}
          />
          <Arrow>join raw text, then tokenize ↓</Arrow>
          <Tokens values={merge === 'merge' ? ['ab → ID 2'] : ['a → ID 0', 'b → ID 1']} />
          <Controls reset={() => setMerge('merge')} legend="Change the boundary">
            <Select
              label="Boundary example"
              value={merge}
              onChange={setMerge}
              options={[
                ['merge', 'BPE merge'],
                ['stable', 'Stable delimiter'],
              ]}
            />
          </Controls>
          <p>
            {merge === 'merge'
              ? 'Actual BPE tokenizer example: the prompt token is no longer a prefix. Reject the assumed boundary.'
              : 'Schematic stable delimiter: the full prompt IDs remain a prefix.'}
          </p>
        </div>
        <div>
          <p>Complete target sequence</p>
          <Tokens values={['BOS', 'request', 'Paris', 'is', 'correct', 'EOS']} selected={[4, 5]} />
          <div
            className="dpo-capacity"
            style={{ width: `${(budget / 6) * 100}%` }}
            aria-hidden="true"
          />
          <Controls reset={() => setBudget(6)} legend="Change the context budget">
            <NumberField
              label="Context positions"
              value={budget}
              onChange={setBudget}
              min={3}
              max={6}
              step={1}
            />
          </Controls>
          <p>
            Context budget {budget};{' '}
            {budget < 6
              ? 'the full pair is rejected, not relabelled after truncation.'
              : 'all decisive targets and EOS fit.'}
          </p>
        </div>
      </Branches>
    </Figure>
  );
}
export function TiltNormalize() {
  const [rewardA, setRewardA] = useState(1);
  const [beta, setBeta] = useState(1);
  const [shift, setShift] = useState(0);
  const [rewardC, setRewardC] = useState(-1);
  const reference = [0.5, 0.3, 0.2];
  const rewards = [rewardA, 0, rewardC].map((value) => value + shift);
  const result = model.tilt(reference, rewards, beta);
  return (
    <Figure id="D10" label="Exponential reweighting and shared normalization">
      <Table
        label="Three complete response outcomes; weight = reference mass × exp(reward / β)"
        headers={['Response', 'Reference mass', 'Reward', 'Weight', 'Normalized mass']}
        rows={reference.map((p, i) => [
          <Identity index={i}>{'ABC'[i]}</Identity>,
          p,
          fmt(rewards[i]),
          fmt(result.weights[i]),
          fmt(result.probabilities[i]),
        ])}
      />
      <Controls
        reset={() => {
          setRewardA(1);
          setBeta(1);
          setShift(0);
          setRewardC(-1);
        }}
      >
        <NumberField
          label="A reward before shift"
          value={rewardA}
          onChange={setRewardA}
          min={-2}
          max={2}
        />
        <NumberField label="Beta" value={beta} onChange={setBeta} min={0.2} max={3} />
        <NumberField
          label="Common reward shift"
          value={shift}
          onChange={setShift}
          min={-2}
          max={2}
        />
        <button
          type="button"
          onClick={() => {
            setRewardA(0);
            setRewardC(0);
          }}
        >
          Equal rewards
        </button>
      </Controls>
      <Arrow>
        pool all weighted masses → one shared normalizer Z = {fmt(Math.exp(result.logZ))}
      </Arrow>
      <Bars rows={result.probabilities.map((p, i) => [`${'ABC'[i]} after tilt`, p])} />
      <p>
        The masses sum to {fmt(model.sum(result.probabilities))}. A common reward shift changes Z
        but leaves normalized probabilities unchanged.
      </p>
    </Figure>
  );
}
export function ObjectiveGeometry() {
  const [beta, setBeta] = useState(0.7);
  const [p, setP] = useState(0.7);
  const reference = [0.6, 0.4];
  const rewards = [1, 0];
  const point = model.objective([p, 1 - p], reference, rewards, beta);
  const optimum = model.tilt(reference, rewards, beta).probabilities[0];
  const series = ['reward', 'penalty', 'objective'].map((key) => ({
    label:
      key === 'penalty'
        ? 'beta × KL'
        : key === 'objective'
          ? 'Reward minus penalty'
          : 'Expected reward',
    points: curve((a) => model.objective([a, 1 - a], reference, rewards, beta)[key], 0.001, 0.999),
  }));
  const values = series.flatMap((line) => line.points.map((point) => point[1]));
  const yMin = Math.min(0, ...values) - 0.05;
  const yMax = Math.max(1, ...values) + 0.05;
  return (
    <Figure id="D11" label="Exact two-response regularized objective">
      <p>Two-response simplification: reference A/B = 0.6/0.4; rewards = 1/0.</p>
      <Chart
        xMin={0}
        xMax={1}
        yMin={yMin}
        yMax={yMax}
        xLabel="Candidate probability of A"
        yLabel="Reward and regularized objective units"
        series={series}
        point={[p, point.objective]}
      />
      <Controls
        reset={() => {
          setBeta(0.7);
          setP(0.7);
        }}
      >
        <NumberField
          label="Candidate A probability"
          value={p}
          onChange={setP}
          min={Number.EPSILON}
          max={1 - Number.EPSILON}
          step="any"
        />
        <NumberField label="Beta" value={beta} onChange={setBeta} min={0.1} max={3} />
        <button type="button" onClick={() => setP(optimum)}>
          Move to exact optimum
        </button>
      </Controls>
      <p>
        At A mass {fmt(p, 8)}, reward {fmt(point.reward, 8)} − beta KL {fmt(point.penalty)} ={' '}
        <strong>{fmt(point.objective)}</strong>. The global optimum in this two-response space is A
        ≈ <strong>{fmt(optimum, 8)}</strong>.
      </p>
    </Figure>
  );
}
export function Cancellation() {
  const [constant, setConstant] = useState(2);
  const [same, setSame] = useState('same');
  const cB = same === 'same' ? constant : -1;
  return (
    <Figure id="D12" label="Only a shared prompt constant cancels">
      <p className="dpo-prompt">
        {same === 'same'
          ? `One prompt x supplies c(x) = ${fmt(constant)} to both paths`
          : `Different prompts: c(xA) = ${fmt(constant)}, c(xB) = −1`}
      </p>
      <Controls
        reset={() => {
          setConstant(2);
          setSame('same');
        }}
      >
        <NumberField label="Prompt A constant" value={constant} onChange={setConstant} />
        <Select
          label="Prompt identity"
          value={same}
          onChange={setSame}
          options={[
            ['same', 'Same prompt'],
            ['different', 'Different prompts'],
          ]}
        />
      </Controls>
      <div className="dpo-fork">↙ shared or separate constants ↘</div>
      <Branches>
        <Response title="A reward">
          0.4 × gain 1 + {fmt(constant)} = {fmt(0.4 + constant)}
        </Response>
        <Response index={1} title="B reward">
          0.4 × gain −0.5 + {fmt(cB)} = {fmt(-0.2 + cB)}
        </Response>
      </Branches>
      <Arrow>subtract the two rewards ↓</Arrow>
      <p>
        Score-derived difference 0.6{' '}
        {same === 'same'
          ? '+ c(x) − c(x) = 0.6'
          : `+ ${fmt(constant)} − (${fmt(cB)}) = ${fmt(0.6 + constant - cB)}`}
        .
      </p>
      <p>
        {same === 'same'
          ? 'The normalizer cancels because both answers share x.'
          : 'The uncancelled prompt term prevents using the same-prompt derivation.'}
      </p>
    </Figure>
  );
}
export function RankingChoices() {
  const result = model.ranking([1, 0, -1]);
  return (
    <Figure id="D12-ranking" label="A ranking uses successive remaining-choice denominators">
      <p>Constructed rewards: A = 1, B = 0, C = −1. Observed ranking: A, then B, then C.</p>
      <Branches>
        <Response title="First: choose A among A, B, C">
          exp(1) / [exp(1) + exp(0) + exp(−1)] = {fmt(result.first[0])}
          <div className="dpo-fork">A removed ↘</div>
        </Response>
        <Response index={1} title="Then: choose B among B, C">
          exp(0) / [exp(0) + exp(−1)] = {fmt(result.second[0])}
          <div className="dpo-fork">B removed ↘</div>
        </Response>
        <Response index={2} title="Finally: only C remains">
          Probability 1
        </Response>
      </Branches>
      <p className="dpo-bracket">
        Multiply conditional choices: ranking probability <strong>{fmt(result.probability)}</strong>
        . The second denominator excludes A.
      </p>
    </Figure>
  );
}
export function RewardClasses() {
  const [shift, setShift] = useState(2);
  const [support, setSupport] = useState('full');
  const reference = support === 'full' ? [0.5, 0.3, 0.2] : [0.6, 0.4, 0];
  const base = [1, 0, -1];
  const result = model.tilt(
    reference,
    base.map((r) => r + shift),
    1,
  );
  return (
    <Figure id="D13" label="Reward shifts preserve policy, support limits remain">
      <Table
        label="Same normalized policy under an additive reward constant"
        headers={['Response', 'r', 'r + shift', 'Reference mass', 'Tilted mass']}
        rows={base.map((r, i) => [
          <Identity index={i}>{'ABC'[i]}</Identity>,
          fmt(r),
          fmt(r + shift),
          reference[i],
          fmt(result.probabilities[i]),
        ])}
      />
      <Controls
        reset={() => {
          setShift(2);
          setSupport('full');
        }}
      >
        <NumberField label="Common reward shift" value={shift} onChange={setShift} />
        <Select
          label="Reference support"
          value={support}
          onChange={setSupport}
          options={[
            ['full', 'Full support'],
            ['zero', 'C: zero mass'],
          ]}
        />
      </Controls>
      <p>
        {support === 'full'
          ? 'Adding the same constant to all rewards leaves every normalized probability unchanged.'
          : 'Reference C mass is zero. A candidate with positive C mass has infinite KL; a finite reward tilt cannot create supported C mass.'}
      </p>
    </Figure>
  );
}
export function GradientFanIn() {
  const [margin, setMargin] = useState(1.5);
  const [beta, setBeta] = useState(0.4);
  const [mode, setMode] = useState('different');
  const effectiveMargin = mode === 'same' ? 0 : margin;
  const weight = beta * model.sigmoid(-beta * effectiveMargin);
  const probabilities = [0.2, 0.5, 0.3];
  const jacobian = probabilities.map((p, i) => (i === 1 ? 1 : 0) - p);
  return (
    <Figure id="D14" label="One pair weight multiplies distinct token Jacobians">
      <Branches>
        <Response title="A response targets">
          <Tokens values={['Paris', 'EOS']} />
          <p>Each selected log-probability receives direct coefficient −w.</p>
        </Response>
        <Response index={1} title="B response targets">
          <Tokens
            index={1}
            values={mode === 'same' ? ['Paris', 'EOS'] : ['Paris', 'is', 'capital', 'EOS']}
          />
          <p>Each selected log-probability receives direct coefficient +w.</p>
        </Response>
      </Branches>
      <Arrow>token Jacobians fan back into the same parameter matrix ↓</Arrow>
      <Matrix label="One shared θ receives the summed path derivatives" />
      <Controls
        reset={() => {
          setMargin(1.5);
          setBeta(0.4);
          setMode('different');
        }}
      >
        <Select
          label="Completions"
          value={mode}
          onChange={setMode}
          options={[
            ['different', 'Different'],
            ['same', 'Identical'],
          ]}
        />
        <NumberField
          label="Relative margin"
          value={margin}
          onChange={setMargin}
          min={-5}
          max={5}
          disabled={mode === 'same'}
        />
        <NumberField label="Beta" value={beta} onChange={setBeta} min={0.05} max={2} />
      </Controls>
      <p>
        Pair loss → relative margin {fmt(effectiveMargin)}; weight w ={' '}
        <strong>{fmt(weight, 6)}</strong>. A loss derivative for the selected row below, −w × (d
        log p(target) / d logit): [{jacobian.map((value) => fmt(-weight * value)).join(', ')}].
      </p>
      <p>
        {mode === 'same'
          ? 'Identical full response paths have identical Jacobians; the opposite signs cancel exactly.'
          : 'Different tokens and contexts have different Jacobians. Equal direct coefficients do not mean equal parameter updates.'}
      </p>
      <Table
        label="One selected vocabulary row: target is the middle token"
        headers={['Vocabulary coordinate', 'Softmax probability', 'd log p(target) / d logit']}
        rows={probabilities.map((p, i) => [i, p, fmt(jacobian[i])])}
      />
    </Figure>
  );
}
export function SharedMass() {
  const [theta, setTheta] = useState(0);
  const [rate, setRate] = useState(0.1);
  const [third, setThird] = useState('10');
  const result = model.displacement(theta, rate, Number(third));
  return (
    <Figure id="D15" label="Shared parameters can move both compared probabilities down">
      <p className="dpo-prompt">One parameter θ = {fmt(theta)} feeds all three logits</p>
      <p className="dpo-logit-line">
        {[1, -1, Number(third)].map((coefficient, i) => (
          <Identity key={i} index={i}>
            {'ABC'[i]}: {coefficient} × θ = {fmt(coefficient * theta)}
          </Identity>
        ))}
      </p>
      <Bars unit="probability before update" rows={result.before.map((p, i) => ['ABC'[i], p])} />
      <Controls
        reset={() => {
          setTheta(0);
          setRate(0.1);
          setThird('10');
        }}
      >
        <NumberField
          label="Initial theta"
          value={theta}
          onChange={setTheta}
          min={-0.2}
          max={0.2}
          step={0.02}
        />
        <NumberField
          label="Step size eta"
          value={rate}
          onChange={setRate}
          min={0}
          max={0.3}
          step={0.01}
        />
        <Select
          label="Third logit coupling"
          value={third}
          onChange={setThird}
          options={[
            ['10', '10 × theta'],
            ['0', 'Constant zero'],
          ]}
        />
      </Controls>
      <p>
        Relative A/B margin {fmt(result.beforeMargin)} → <strong>{fmt(result.afterMargin)}</strong>;
        derivative {fmt(result.derivative)}. A mass change {fmt(result.after[0] - result.before[0])}
        ; B change {fmt(result.after[1] - result.before[1])}.
      </p>
      <Arrow>one descent step: θ − η × derivative = {fmt(result.next)}</Arrow>
      <Bars unit="probability after update" rows={result.after.map((p, i) => ['ABC'[i], p])} />
    </Figure>
  );
}
export function BetaQuestions() {
  const [beta, setBeta] = useState(0.4);
  const [margin, setMargin] = useState(0);
  const probabilities = model.tilt([0.5, 0.5], [1, 0], beta).probabilities;
  return (
    <Figure
      id="D16"
      label="Beta changes a fixed-reward optimum differently from a fixed-margin gradient"
    >
      <p>Question 1: hold rewards [1, 0] and reference [0.5, 0.5] fixed</p>
      <Bars rows={probabilities.map((p, i) => [`${'AB'[i]} optimum`, p])} />
      <p>Higher beta makes this optimum closer to the reference.</p>
      <Controls
        reset={() => {
          setBeta(0.4);
          setMargin(0);
        }}
      >
        <NumberField
          label="Beta in both questions"
          value={beta}
          onChange={setBeta}
          min={0.1}
          max={3}
        />
        <NumberField
          label="Current relative margin"
          value={margin}
          onChange={setMargin}
          min={-2}
          max={2}
        />
      </Controls>
      <p>Question 2: hold the current relative margin m = {fmt(margin)} fixed</p>
      <Bars
        min={0}
        max={3}
        unit="gradient magnitude"
        rows={[['beta × sigmoid(−beta m)', beta * model.sigmoid(-beta * margin)]]}
      />
      <p>At zero margin, the gradient magnitude is beta / 2.</p>
    </Figure>
  );
}
export function UpdateGraph() {
  const [checkpoint, setCheckpoint] = useState('0');
  const [pairIndex, setPairIndex] = useState('0');
  const run = saved.scratch.methods[0];
  const current = run.checkpoints[Number(checkpoint)];
  const pair = current.pairs[Number(pairIndex)];
  const history = current.step ? run.history.find((row) => row.update === current.step) : null;
  return (
    <Figure id="D17" label="One real causal DPO batch and its saved scores">
      <Branches>
        <div>
          <p>16 response paths × at most 10 positions</p>
          <Tokens
            values={['BOS', 'instruction', 'country', 'response', 'EOS', 'padding']}
            selected={[3, 4]}
          />
          <Arrow>IDs → embeddings; width 32 ↓</Arrow>
          <Matrix label="Two causal blocks; two heads each" rows={2} columns={4} />
          <Arrow>16 × T × 13 vocabulary logits ↓</Arrow>
          <div className="dpo-loop">Gather 72 genuine response targets → 16 sequence sums</div>
        </div>
        <div>
          <Matrix label="Same frozen starting decoder" frozen rows={2} columns={4} />
          <Arrow>16 reference sums, cached ↓</Arrow>
          <p>Reference remains fixed across all 40 updates.</p>
        </div>
      </Branches>
      <Arrow>8 relative margins → 8 losses → mean → optimizer → policy only</Arrow>
      <Controls
        reset={() => {
          setCheckpoint('0');
          setPairIndex('0');
        }}
      >
        <Select
          label="Saved checkpoint"
          compact
          value={checkpoint}
          onChange={setCheckpoint}
          options={run.checkpoints.map((row, i) => [String(i), `Step ${row.step}`])}
        />
        <Select
          label="Pair"
          value={pairIndex}
          onChange={setPairIndex}
          options={current.pairs.map((row, i) => [String(i), `Comparison ${row.index}`])}
        />
      </Controls>
      <p>
        Selected margin <strong>{fmt(pair.margin)}</strong>; loss {fmt(pair.loss)}. Full batch pair
        loss {fmt(current.pair_loss)}.{' '}
        {history
          ? `Measured pre-clip gradient norm at update ${current.step}: ${fmt(history.gradient_norm_before_clip)}.`
          : 'Checkpoint zero is the shared SFT initializer, before any DPO update.'}
      </p>
      <Table
        label={`Saved pair ${pairIndex} at step ${current.step}`}
        headers={['Score', 'A', 'B']}
        rows={[
          ['Policy sum', fmt(pair.chosen_logp), fmt(pair.rejected_logp)],
          ['Reference sum', fmt(pair.reference_chosen_logp), fmt(pair.reference_rejected_logp)],
          ['Targets', pair.chosen_targets, pair.rejected_targets],
        ]}
      />
      <figcaption>
        Shapes, scores and gradient norms are saved measurements. The small weight grids show
        structure; parameter arrays between checkpoints were not saved.
      </figcaption>
    </Figure>
  );
}
export function ConstructedRun() {
  const [method, setMethod] = useState('0');
  const [checkpoint, setCheckpoint] = useState('4');
  const [prompt, setPrompt] = useState('0');
  const run = saved.scratch.methods[Number(method)];
  const current = run.checkpoints[Number(checkpoint)];
  const outputs = current.generation.outputs.slice(Number(prompt) * 8, Number(prompt) * 8 + 8);
  return (
    <Figure id="D18" label="Measured constructed training and independent request checks">
      <Chart
        xMin={0}
        xMax={40}
        yMin={0}
        yMax={32}
        xLabel="Continuation update"
        yLabel="Exact request successes / 32 generated samples"
        series={saved.scratch.methods.map((item) => ({
          label: item.method,
          points: item.checkpoints.map((row) => [row.step, row.generation.criterion_count]),
        }))}
        point={[current.step, current.generation.criterion_count]}
      />
      <p>
        {run.method}, step {current.step}: pair loss <strong>{fmt(current.pair_loss)}</strong>;
        relative margin {fmt(current.mean_relative_margin)}; exact request successes{' '}
        <strong>{current.generation.criterion_count}/32</strong>; mean length{' '}
        {fmt(current.generation.mean_length)} targets.
      </p>
      <Controls
        reset={() => {
          setMethod('0');
          setCheckpoint('4');
          setPrompt('0');
        }}
      >
        <Select
          label="Continuation"
          compact
          value={method}
          onChange={setMethod}
          options={saved.scratch.methods.map((row, i) => [String(i), row.method])}
        />
        <Select
          label="Saved checkpoint"
          compact
          value={checkpoint}
          onChange={setCheckpoint}
          options={run.checkpoints.map((row, i) => [String(i), `Step ${row.step}`])}
        />
        <Select
          label="Training prompt"
          value={prompt}
          onChange={setPrompt}
          options={[
            'One word: France',
            'One word: Italy',
            'Sentence: France',
            'Sentence: Italy',
          ].map((text, i) => [String(i), text])}
        />
      </Controls>
      <p>
        All eight saved samples for <code>{outputs[0].prompt}</code>, with exact-task pass or
        fail:
      </p>
      <ol className="dpo-samples">
        {outputs.map((row) => (
          <li key={row.sample}>
            <span className={row.criterion ? 'dpo-pass' : 'dpo-fail'}>
              {row.sample} {row.criterion ? 'pass' : 'fail'}
            </span>
            <span>
              {row.response}
              {row.stop === 'EOS' ? '' : ` · stopped at the ${row.stop}`}
            </span>
          </li>
        ))}
      </ol>
      <figcaption>
        These are the four constructed training prompts, temperature 1 and seed 941. The methods use
        different token/compute budgets. Lines join the saved checkpoints as a guide;
        nothing was measured between them.
      </figcaption>
    </Figure>
  );
}
export function RealDataSplit() {
  const [split, setSplit] = useState('train');
  const [index, setIndex] = useState('0');
  const available = saved.selection.retained[split];
  const selection = available[Math.min(Number(index), available.length - 1)];
  const row = records.find((item) => item.row_id === selection.row_id);
  const groups = ['train', 'heldout'].map(
    (part) => new Set(saved.selection.retained[part].map((item) => item.family_id)).size,
  );
  return (
    <Figure id="D19" label="Released comparisons and prompt-family separation">
      <Branches>
        <div className="dpo-loop">
          Training: 128 pairs from {groups[0]} families → fit tokenizer vocabulary
        </div>
        <div className="dpo-loop">Held out: 64 pairs from {groups[1]} families → score only</div>
      </Branches>
      <p>
        Shared family identities across the two sets: <strong>0</strong>. All 192 selected pairs fit
        the declared whole-pair context filter. Labels are released comparisons; the text may
        contain factual errors.
      </p>
      <p className="dpo-prompt dpo-literal">{row.prompt}</p>
      <Controls
        reset={() => {
          setSplit('train');
          setIndex('0');
        }}
      >
        <Select
          label="Split"
          compact
          value={split}
          onChange={(value) => {
            setSplit(value);
            setIndex('0');
          }}
          options={[
            ['train', 'Training'],
            ['heldout', 'Held out'],
          ]}
        />
        <Select
          label="Actual row"
          compact
          value={index}
          onChange={setIndex}
          options={available.map((item, i) => [String(i), `Row ${item.row_id}`])}
        />
      </Controls>
      <p>
        Row {row.row_id}; {row.split}; family {row.family_id.slice(0, 12)}…; prepared response
        targets A {selection.chosen_ids.length}, B {selection.rejected_ids.length}, including EOS.
      </p>
      <Branches pair>
        <Response title="A · supplied chosen" literal>
          {row.chosen}
        </Response>
        <Response index={1} title="B · supplied rejected" literal>
          {row.rejected}
        </Response>
      </Branches>
    </Figure>
  );
}
export function NativeParity() {
  const [pair, setPair] = useState('0');
  const [side, setSide] = useState('0');
  const [position, setPosition] = useState(30);
  const parity = saved.native.parity;
  const index = Number(pair) + Number(side) * 8;
  const ids = parity.batch.input_ids[index];
  const visible = parity.batch.attention_mask[index];
  const targets = parity.batch.completion_mask[index];
  const width = ids.length;
  const vocabulary = Object.fromEntries(
    Object.entries(saved.selection.vocabulary).map(([token, id]) => [id, token]),
  );
  return (
    <Figure id="D20" label="Actual TRL batch masks and same-state loss gradient comparison">
      <Branches>
        <div>
          <Matrix label="Same GPT2 weights, manual response scoring" />
          <p>Gather → genuine response sum → four-score loss</p>
        </div>
        <div>
          <Matrix label="Same GPT2 weights, DPOTrainer" />
          <p>Native collator → concatenated forward → sigmoid DPO loss</p>
        </div>
      </Branches>
      <p>
        Full batch: 16 rows × {width} positions, drawn at the column's width. Gray = prompt context;
        amber/violet = A/B response targets; dark = padding. White outline = selected row; the white
        tick marks the inspected position.
      </p>
      <div
        className="dpo-native-matrix"
        role="img"
        aria-label={`Full native target mask: 16 rows by ${width} positions; row ${index} selected at position ${position}.`}
      >
        {parity.batch.input_ids.map((row, r) => (
          <div key={r} className={`dpo-native-row ${r === index ? 'dpo-native-selected' : ''}`}>
            <span>
              {r < 8 ? 'A' : 'B'}
              {r % 8}
            </span>
            <svg viewBox={`0 0 ${width} 1`} preserveAspectRatio="none" aria-hidden="true">
              {row.map((_, c) => (
                <rect
                  key={c}
                  x={c}
                  y="0"
                  width="0.86"
                  height="1"
                  fill={
                    parity.batch.completion_mask[r][c]
                      ? colours[r < 8 ? 0 : 1]
                      : parity.batch.attention_mask[r][c]
                        ? '#77716a'
                        : '#262420'
                  }
                />
              ))}
              {r === index && (
                <rect
                  x={position}
                  y="0"
                  width="0.86"
                  height="1"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>
          </div>
        ))}
        <div className="dpo-native-row dpo-native-axis" aria-hidden="true">
          <span />
          <div className="dpo-axis">
            <span>position 0</span>
            <span>{width - 1}</span>
          </div>
        </div>
      </div>
      <Controls
        reset={() => {
          setPair('0');
          setSide('0');
          setPosition(30);
        }}
      >
        <Select
          label="Native batch pair"
          compact
          value={pair}
          onChange={setPair}
          options={Array.from({ length: 8 }, (_, i) => [String(i), `Pair ${i}`])}
        />
        <Select
          label="Response"
          compact
          value={side}
          onChange={setSide}
          options={[
            ['0', 'A chosen'],
            ['1', 'B rejected'],
          ]}
        />
        <NumberField
          label="Inspect token position"
          value={position}
          onChange={setPosition}
          min={0}
          max={width - 1}
          step={1}
        />
      </Controls>
      <div className="dpo-position" style={{ '--dpo-entity': colours[index < 8 ? 0 : 1] }}>
        {ids
          .map((id, i) => [id, i])
          .slice(Math.max(0, position - 2), Math.min(width, position + 3))
          .map(([id, i]) => (
            <span
              key={i}
              className={[
                targets[i] ? 'dpo-position-target' : visible[i] ? '' : 'dpo-position-pad',
                i === position ? 'dpo-position-current' : '',
              ].join(' ')}
            >
              <small>
                position {i} · ID {id}
              </small>
              <strong>{vocabulary[id]}</strong>
              <span>
                {visible[i] ? 'visible' : 'padding'} ·{' '}
                {targets[i] ? `target ← ${i - 1}` : 'no target'}
              </span>
            </span>
          ))}
      </div>
      <p>
        Genuine response targets in selected row {index}: <strong>{model.sum(targets)}</strong>.
        Policy sum {fmt(parity.policy_sums[index])}; reference sum{' '}
        {fmt(parity.reference_sums[index])}. Positions {Math.max(0, position - 2)}–
        {Math.min(width - 1, position + 2)} of row {index} follow; the outlined box is the inspected
        position, and “target ← t” marks a response target predicted from position t.
      </p>
      <Table
        label="Same eight pairs and same fixed weights"
        headers={['Quantity', 'Native', 'Manual']}
        rows={[
          ['Mean pair loss', fmt(parity.native_loss, 10), fmt(parity.manual_loss, 10)],
          [
            'Maximum absolute policy-gradient difference',
            parity.max_gradient_difference.toExponential(3),
            'tolerance 2e−5',
          ],
        ]}
      />
      <figcaption>
        398 total genuine targets across the 16 rows. This receipt stores masks and sequence sums,
        not per-token numerical logits. The scratch TinyLM is a different architecture; parity here
        uses the same GPT2 on both routes.
      </figcaption>
    </Figure>
  );
}
export function CacheLineage() {
  const [change, setChange] = useState('policy');
  const valid = change === 'policy';
  const entry = saved.cache.cache;
  const failures = {
    reference: 'Reference weights changed',
    tokenizer: 'Token IDs / tokenizer changed',
    template: 'Rendered prompt boundary changed',
    mask: 'Response target mask changed',
    order: 'Pair-row alignment changed',
  };
  return (
    <Figure id="D21" label="Two frozen response scores depend on exact scoring identity">
      <Branches>
        <div>
          <Matrix label="Frozen reference" frozen />
          <p>Tokenizer + rendered prompt + token IDs</p>
          <Arrow>identical causal shift and masks ↓</Arrow>
          <Tokens values={['A sum', 'B sum']} />
        </div>
        <div className="dpo-loop">
          <p>Content-addressed cache row 0</p>
          <Response title="A score">{fmt(entry.scores[0])}</Response>
          <Response index={1} title="B score">
            {fmt(entry.scores[8])}
          </Response>
          <p>
            Reference digest {entry.key.reference_weights.slice(0, 12)}…<br />
            Batch digest {entry.key.batch_sha256.slice(0, 12)}…
          </p>
        </div>
      </Branches>
      <Arrow>join by exact pair order → current policy loss</Arrow>
      <Controls reset={() => setChange('policy')}>
        <Select
          label="Change one dependency"
          value={change}
          onChange={setChange}
          options={[
            ['policy', 'Policy weights only'],
            ['reference', 'Reference weights'],
            ['tokenizer', 'Tokenizer / token IDs'],
            ['template', 'Chat template'],
            ['mask', 'Target mask'],
            ['order', 'Pair order'],
          ]}
        />
      </Controls>
      <p role="status">
        {valid
          ? `Policy-only changes keep this reference cache valid. Measured changed-policy loss: ${fmt(saved.cache.changed_policy.cached_loss, 10)}; cached/direct gradient difference: 0.`
          : `${failures[change]}. Reject this cache and recompute the affected reference scores.`}
      </p>
      <figcaption>
        The numerical score cache records semantic scoring conventions. The surrounding runner
        separately binds exact source files. Caching removes repeated reference forwards; policy
        forward and backward still run.
      </figcaption>
    </Figure>
  );
}
function Scatter({ rows, selected, field, xLabel }) {
  const values = rows.map(field);
  const margins = rows.map((row) => row.margin);
  const boundX = Math.max(1, ...values.map(Math.abs));
  const boundY = Math.max(1, ...margins.map(Math.abs));
  const left = 100;
  const right = 566;
  const top = 18;
  const bottom = 262;
  const x = (value) => (left + right) / 2 + (value / boundX) * ((right - left) / 2);
  const y = (value) => (top + bottom) / 2 - (value / boundY) * ((bottom - top) / 2);
  const tick = { fontSize: 23, fill: '#c9c3b7', style: halo };
  const order = rows.map((_, i) => i).filter((i) => i !== selected).concat(selected);
  return (
    <div className="dpo-chart">
      <svg
        viewBox="0 0 600 316"
        role="img"
        aria-label={`${xLabel} from −${fmt(boundX)} to ${fmt(boundX)} against relative margin from −${fmt(boundY)} to ${fmt(boundY)} nats, for 64 held-out pairs`}
      >
        <rect x={left} y={top} width={right - left} height={bottom - top} fill="none" stroke="#3a3630" />
        <path
          d={`M${left} ${y(0)}H${right}M${x(0)} ${top}V${bottom}`}
          stroke="#797267"
          strokeDasharray="4 5"
        />
        {order.map((i) => {
          const row = rows[i];
          return (
            <circle
              key={row.row_id}
              cx={x(values[i])}
              cy={y(row.margin)}
              r={i === selected ? 9 : 4.5}
              fill={row.margin >= 0 ? colours[0] : colours[1]}
              stroke={i === selected ? '#fff' : 'none'}
              strokeWidth="3"
            >
              <title>
                Row {row.row_id}: {fmt(values[i])}, margin {fmt(row.margin)}
              </title>
            </circle>
          );
        })}
        <text x={left} y={bottom + 34} textAnchor="start" {...tick}>
          −{fmt(boundX)}
        </text>
        <text x={x(0)} y={bottom + 34} textAnchor="middle" {...tick}>
          0
        </text>
        <text x={right} y={bottom + 34} textAnchor="end" {...tick}>
          {fmt(boundX)}
        </text>
        <text x={left - 10} y={top + 16} textAnchor="end" {...tick}>
          {fmt(boundY)}
        </text>
        <text x={left - 10} y={y(0) + 8} textAnchor="end" {...tick}>
          0
        </text>
        <text x={left - 10} y={bottom} textAnchor="end" {...tick}>
          −{fmt(boundY)}
        </text>
      </svg>
      <p className="dpo-chart-label dpo-chart-x">{xLabel}</p>
      <p className="dpo-chart-label">Vertical: relative margin, nats</p>
    </div>
  );
}
export function EvidenceReadout() {
  const [checkpoint, setCheckpoint] = useState('after');
  const [selected, setSelected] = useState('0');
  const rows = saved.native[checkpoint].predictions;
  const row = rows[Number(selected)];
  return (
    <Figure id="D22" label="Real held-out margins, lengths and absolute likelihood changes">
      <Scatter
        rows={rows}
        selected={Number(selected)}
        field={(item) => item.chosen_length - item.rejected_length}
        xLabel="Chosen minus rejected length, targets"
      />
      <Controls
        reset={() => {
          setCheckpoint('after');
          setSelected('0');
        }}
      >
        <Select
          label="Measured checkpoint"
          compact
          value={checkpoint}
          onChange={setCheckpoint}
          options={[
            ['before', 'Before DPO'],
            ['after', 'After 40 updates'],
          ]}
        />
        <Select
          label="Held-out row"
          compact
          value={selected}
          onChange={setSelected}
          options={rows.map((item, i) => [String(i), `Row ${item.row_id}`])}
        />
      </Controls>
      <ul className="dpo-facts" aria-label={`Selected held-out row ${row.row_id}`}>
        <li>Selected held-out row {row.row_id}</li>
        <li>
          Reference A − B {fmt(row.reference_chosen_logp - row.reference_rejected_logp)}; policy A −
          B {fmt(row.chosen_logp - row.rejected_logp)}
        </li>
        <li>
          Relative margin {fmt(row.margin)}; implicit preference probability {fmt(row.probability)}
        </li>
        <li>
          A / B targets {row.chosen_length} / {row.rejected_length}
        </li>
      </ul>
      <Scatter
        rows={rows}
        selected={Number(selected)}
        field={(item) => item.chosen_logp - item.reference_chosen_logp}
        xLabel="Chosen log-probability change, nats"
      />
      <p>
        Amber marks nonnegative margin; violet marks negative margin. The white-outlined point in
        both plots, above and below the controls, is the selected held-out row. No fitted trend or causal length effect is implied.
      </p>
      <figcaption>
        To read the selected row's prompt and both supplied responses, choose Held out and the same
        row number in the <a href="#dpo-d19">split figure of section 8</a>; the two figures list the
        same 64 held-out rows in the same order.
      </figcaption>
    </Figure>
  );
}
export function GenerationAudit() {
  const [checkpoint, setCheckpoint] = useState('final');
  const [prompt, setPrompt] = useState('0');
  const all =
    checkpoint === 'final' ? saved.native.final_generations : saved.native.baseline_generations;
  const outputs = all.slice(Number(prompt) * 2, Number(prompt) * 2 + 2);
  const row = records.find((item) => item.row_id === outputs[0].row_id);
  return (
    <Figure id="D23" label="Scored pair paths and actual freely generated continuations">
      <p className="dpo-prompt dpo-literal">{row.prompt}</p>
      <Branches>
        <Response title="A supplied continuation, teacher-forced" literal>
          {row.chosen}
        </Response>
        <Response index={1} title="B supplied continuation, teacher-forced" literal>
          {row.rejected}
        </Response>
      </Branches>
      <Controls
        reset={() => {
          setCheckpoint('final');
          setPrompt('0');
        }}
      >
        <Select
          label="Policy checkpoint"
          compact
          value={checkpoint}
          onChange={setCheckpoint}
          options={[
            ['baseline', 'Before DPO'],
            ['final', 'After 40 updates'],
          ]}
        />
        <Select
          label="Held-out prompt"
          compact
          value={prompt}
          onChange={setPrompt}
          options={Array.from({ length: 4 }, (_, i) => [
            String(i),
            `Row ${all[i * 2].row_id}`,
          ])}
        />
      </Controls>
      <Branches pair>
        {outputs.map((output, i) => (
          <Response key={i} index={2} title={`Free sample ${output.sample}`} literal>
            <p>
              {output.length} new actions · {output.stop}; token IDs{' '}
              {output.response_ids.join(', ')}
            </p>
            <p>{output.response}</p>
          </Response>
        ))}
      </Branches>
      <figcaption>
        The supplied continuations are scored teacher-forced; the free samples are generated
        autoregressively from the same prompt, token IDs first and decoded text below. Temperature
        1, seed 943, EOS or 24 actions. These literal outputs receive no human
        helpfulness labels. Generated tokens can leave both supplied paths immediately.
      </figcaption>
    </Figure>
  );
}
export function RepeatedLabels() {
  const [a, setA] = useState(8);
  const [b, setB] = useState(2);
  const [z, setZ] = useState(0);
  const result = model.repeated(a, b, z);
  return (
    <Figure id="D24" label="Repeated comparison labels determine a finite or unbounded target">
      {result ? (
        <>
          <Chart
            xMin={-5}
            xMax={5}
            yMin={0}
            yMax={5.1}
            xLabel="Modeled preference logit z"
            yLabel="Mean negative log-likelihood, nats"
            series={[
              {
                label: 'Repeated-label objective',
                points: curve((x) => model.repeated(a, b, x).loss, -5, 5),
              },
            ]}
            point={[z, result.loss]}
          />
        </>
      ) : (
        <p role="status">
          No labels: there is no empirical fraction and no mean loss to plot. Add at least one
          label.
        </p>
      )}
      <Branches pair>
        <Response title="A preferred">{a} labels</Response>
        <Response index={1} title="B preferred">
          {b} labels
        </Response>
      </Branches>
      {result && <Arrow>empirical fraction q = {fmt(result.q)}</Arrow>}
      <Controls
        reset={() => {
          setA(8);
          setB(2);
          setZ(0);
        }}
      >
        <NumberField
          label="A-preferred labels"
          value={a}
          onChange={setA}
          min={0}
          max={20}
          step={1}
        />
        <NumberField
          label="B-preferred labels"
          value={b}
          onChange={setB}
          min={0}
          max={20}
          step={1}
        />
        <NumberField label="Current logit z" value={z} onChange={setZ} />
        <button
          type="button"
          onClick={() => {
            setA(10);
            setB(0);
          }}
        >
          All labels prefer A
        </button>
      </Controls>
      {result && (
        <p>
          At z = {fmt(z)}, loss {fmt(result.loss)}, derivative {fmt(result.derivative)}.{' '}
          {Number.isFinite(result.optimum)
            ? `Exact optimum z = ${fmt(result.optimum)}.`
            : `There is no finite optimum: the target tends to ${fmt(result.optimum)}.`}
        </p>
      )}
    </Figure>
  );
}
export function ObjectiveContrast() {
  const [kind, setKind] = useState('logistic');
  const [lengthA, setLengthA] = useState(3);
  const [lengthB, setLengthB] = useState(6);
  const reduction = model.reduction(0.9, 1.2, lengthA, lengthB);
  const losses = {
    logistic: (m) => model.softplus(-m),
    conservative: (m) => 0.8 * model.softplus(-m) + 0.2 * model.softplus(m),
    ipo: (m) => (m - 1.25) ** 2,
  };
  const labels = {
    logistic: 'Logistic DPO, beta 1',
    conservative: 'Smoothed logistic, epsilon 0.2',
    ipo: 'IPO quadratic, tau 0.4',
  };
  return (
    <Figure id="D25" label="Objective targets and length reductions are separate choices">
      <Chart
        xMin={-2}
        xMax={4}
        yMin={0}
        yMax={kind === 'ipo' ? 11 : 3}
        xLabel="Relative gap under the selected reduction"
        yLabel={kind === 'ipo' ? 'Squared gap units' : 'Logistic loss, nats'}
        series={[{ label: labels[kind], points: curve(losses[kind], -2, 4) }]}
      />
      <Controls reset={() => setKind('logistic')} legend="Change the objective">
        <Select
          label="Objective"
          value={kind}
          onChange={setKind}
          options={[
            ['logistic', 'Logistic, β 1'],
            ['conservative', 'Smoothed, ε 0.2'],
            ['ipo', 'IPO, τ 0.4'],
          ]}
        />
      </Controls>
      <p>
        {kind === 'logistic'
          ? 'The separable logistic target is unbounded.'
          : kind === 'conservative'
            ? `The smoothed target is log(4) = ${fmt(Math.log(4))}.`
            : 'IPO targets the finite gap 1 / (2 tau) = 1.25 under its own score convention.'}
      </p>
      <Table
        label="Stipulated relative gains, same pair but different reduction"
        headers={['Response', 'Sum gain', 'Targets', 'Mean gain']}
        rows={[
          ['A', 0.9, lengthA, fmt(0.9 / lengthA)],
          ['B', 1.2, lengthB, fmt(1.2 / lengthB)],
        ]}
      />
      <p>
        Summed margin <strong>{fmt(reduction.summed)}</strong>; mean-normalized margin{' '}
        <strong>{fmt(reduction.mean)}</strong>. Current standard TRL DPO sums response
        log-probabilities; its IPO branch averages them.
      </p>
      <Controls
        legend="Change the target counts"
        reset={() => {
          setLengthA(3);
          setLengthB(6);
        }}
      >
        <NumberField
          label="A target count"
          value={lengthA}
          onChange={setLengthA}
          min={1}
          max={12}
          step={1}
        />
        <NumberField
          label="B target count"
          value={lengthB}
          onChange={setLengthB}
          min={1}
          max={12}
          step={1}
        />
      </Controls>
    </Figure>
  );
}
export function DataRefresh() {
  return (
    <Figure id="D26" label="New data, policy version and reference choice are separate">
      <Branches>
        <div>
          <p>Round 0: fixed comparisons D₀</p>
          <Tokens values={['prompt family', 'A preferred', 'B']} />
          <Arrow>frozen reference φ₀ + trainable θ₀ ↓</Arrow>
          <Matrix label="Offline DPO updates produce θ₁" />
          <div className="dpo-loop">The loss can reuse D₀ without generating new pairs.</div>
        </div>
        <div>
          <p>Optional new collection round</p>
          <Matrix label="θ₁ generates new candidate paths" />
          <Arrow>human, model or stated verifiable rule ↓</Arrow>
          <Tokens values={['new candidates', 'new judgment', 'dataset D₁']} />
          <Arrow>choose reference version explicitly ↓</Arrow>
          <div className="dpo-loop">Another offline pair update, with new data provenance</div>
        </div>
      </Branches>
      <figcaption>
        Refreshing pairs is a data-collection decision. A newer policy does not automatically change
        the reference or make the evaluator reliable. Keep held-out prompt families separate
        throughout.
      </figcaption>
    </Figure>
  );
}
