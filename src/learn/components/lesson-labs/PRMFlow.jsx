import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Math as SharedInlineMath } from '../content/Math.jsx';
import * as M from '../../data/prm-models.js';
import './prm-flow.css';

const hues = ['#76b8ff', '#ba9bff', '#f0bd68', '#76d0d9', '#e6a3bd', '#b8c7e0'];
const ink = { text: '#e3eaf7', muted: '#b9c4d8', line: '#8793a9', dark: '#101724', panel: '#151c2b' };
const f = (value, digits = 4) =>
  value === null || value === undefined
    ? 'unknown'
    : !Number.isFinite(value)
      ? value < 0
        ? '−∞'
        : '∞'
      : Number(value.toFixed(digits)).toString().replace('-', '−');
const known = (value) => (value === null ? 'unknown' : value ? '✓ passes' : '× fails');
const superscript = (n) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const subscript = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);

function Figure({ id, title, children, note }) {
  return (
    <figure className="prm-figure" data-prm-figure={id} aria-label={title}>
      {children}
      {note && <p className="prm-note">{note}</p>}
    </figure>
  );
}
function Controls({ children }) {
  return <div className="prm-controls">{children}</div>;
}
function Select({ label, value, onChange, options }) {
  const id = useId();
  return (
    <label htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option
            key={Array.isArray(option) ? option[0] : option}
            value={Array.isArray(option) ? option[0] : option}
          >
            {Array.isArray(option) ? option[1] : option}
          </option>
        ))}
      </select>
    </label>
  );
}
function Slider({ label, value, onChange, min = 0, max = 1, step = 0.05 }) {
  const id = useId();
  return (
    <label htmlFor={id}>
      <span>
        {label}: <output>{f(value)}</output>
      </span>
      <input
        id={id}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
function Toggle({ label, value, onChange }) {
  return (
    <label className="prm-toggle">
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
// Kept for compatibility with older generated topic files; new drawings never scroll.
function Scroll({ children, label = 'Content region' }) {
  return (
    <div className="prm-scroll-shell" role="region" aria-label={label}>
      {children}
    </div>
  );
}
export { Scroll as PRMScroll };

// Measures the width available to a drawing and the reader's root font size.
function useBox() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 0, rem: 16 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => {
      const width = element.clientWidth;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setBox((previous) =>
        previous.width === width && previous.rem === rem ? previous : { width, rem },
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, box];
}

// Labels are 14 drawing units. A drawing grows with the reader's font size (14 px labels at a
// 16 px default, larger at larger defaults) until it fills the column. When the wide layout
// would shrink its labels below 12.5 px, the drawing switches to its narrow composition.
const LABEL = 14;
function SVG({ label, draw }) {
  const [ref, { width, rem }] = useBox();
  const fit = (spec) => (width ? Math.min(width, (spec.width * rem) / 16) / spec.width : 1);
  let spec = draw(false);
  let narrow = false;
  if (width && LABEL * fit(spec) < 12.5) {
    spec = draw(true);
    narrow = true;
  }
  const scale = fit(spec);
  return (
    <div ref={ref} className="prm-drawing" data-layout={narrow ? 'narrow' : 'wide'}>
      <svg
        viewBox={`0 0 ${spec.width} ${spec.height}`}
        width={width ? spec.width * scale : '100%'}
        height={width ? spec.height * scale : undefined}
        role="img"
        aria-label={label}
      >
        {spec.body}
      </svg>
    </div>
  );
}

// Display mathematics shrinks (down to 55%) instead of scrolling when the column is narrow.
export function PRMMath({ children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const element = ref.current;
    const inner = element.firstElementChild;
    const fit = () => {
      inner.style.fontSize = '1em';
      const needed = element.scrollWidth;
      const available = element.clientWidth;
      inner.style.fontSize =
        needed > available + 1 ? `${Math.max(0.55, (available - 4) / needed)}em` : '1em';
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    if (document.fonts?.ready) document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="prm-math">
      <div>{children}</div>
    </div>
  );
}

function Masses({ values, names = M.classes, title = 'Class probabilities' }) {
  return (
    <div className="prm-masses" aria-label={title}>
      {values.map((p, i) => (
        <div key={names[i]}>
          <span>{names[i]}</span>
          <div className="prm-mass-track">
            <span style={{ width: `${p * 100}%`, background: hues[i] }} />
          </div>
          <output>{f(p)}</output>
        </div>
      ))}
    </div>
  );
}
function Output({ children }) {
  return (
    <div className="prm-output" aria-live="polite">
      {children}
    </div>
  );
}

// A table whose cells wrap; when even wrapped cells cannot fit, each row becomes a labelled card.
export function PRMTable({ caption, headers, rows }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false);
  const needed = useRef(0);
  useLayoutEffect(() => {
    const element = ref.current;
    const check = () => {
      const width = element.clientWidth;
      if (!cards) {
        const table = element.querySelector('table');
        if (table && table.scrollWidth > width + 1) {
          needed.current = table.scrollWidth;
          setCards(true);
        }
      } else if (width >= needed.current) setCards(false);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  });
  return (
    <div ref={ref} className="prm-table-shell">
      {cards ? (
        <div className="prm-cards" role="group" aria-label={String(caption)}>
          <p className="prm-cards-caption">{caption}</p>
          {rows.map((row, i) => (
            <dl key={i} className="prm-card">
              {row.map((cell, j) => (
                <div key={j}>
                  <dt>{headers[j]}</dt>
                  <dd>{cell}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      ) : (
        <table className="prm-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {headers.map((text, i) => (
                <th key={i} scope="col">
                  {text}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((text, j) => (
                  <td key={j}>{text}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
const requests = new Map();
function load(url, retry = false) {
  if (retry) requests.delete(url);
  if (!requests.has(url))
    requests.set(
      url,
      fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .catch((error) => {
          requests.delete(url);
          throw error;
        }),
    );
  return requests.get(url);
}
function useEvidence(model = false) {
  const [state, setState] = useState({ data: null, error: null });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setState({ data: null, error: null });
    const jobs = [load('/learn-data/process-reward-models/observations.json', version > 0)];
    if (model) jobs.push(load('/learn-code/process-reward-models/study/model.json', version > 0));
    Promise.all(jobs)
      .then(([data, weights]) => {
        if (active) setState({ data, model: weights, error: null });
      })
      .catch((error) => {
        if (active) setState({ data: null, error: error.message });
      });
    return () => {
      active = false;
    };
  }, [model, version]);
  return { ...state, retry: () => setVersion((value) => value + 1) };
}
function Pending({ state }) {
  return (
    <Output>
      {state.error ? (
        <>
          <p>Saved results could not load ({state.error}). No result has been substituted.</p>
          <button onClick={state.retry}>Retry loading</button>
        </>
      ) : (
        <p>Loading saved results…</p>
      )}
    </Output>
  );
}

export function PRMAlgebraTrajectories() {
  const [answer, setAnswer] = useState('3');
  const paths = [
    { id: 'A', steps: ['2x + 2 = 8', '2x = 6', 'x = 3'], answer: '3', error: null },
    { id: 'B', steps: ['2x + 1 = 8', '2x = 7', 'x = 3.5'], answer, error: 0 },
    { id: 'C', steps: ['2x + 2 = 8', '2x = 6', 'answer 4'], answer: '4', error: 2 },
  ];
  const labelRows = [
    ['local validity', ['×', '✓', '✓']],
    ['cumulative prefix', ['×', '×', '×']],
    ['first-error stop', ['×', '—', '—']],
  ];
  const draw = (narrow) => {
    const nameW = narrow ? 0 : 132;
    const boxW = narrow ? 76 : 112;
    const gap = narrow ? 8 : 16;
    const gateW = narrow ? 76 : 104;
    const boxH = 48;
    const cellH = 22;
    const x0 = narrow ? 4 : nameW + 6;
    const colX = (j) => x0 + j * (boxW + gap);
    const width = colX(3) + gateW + 4;
    const body = [];
    ['step 0', 'step 1', 'step 2', 'checker'].forEach((text, j) =>
      body.push(
        <text key={'h' + j} x={colX(j) + (j < 3 ? boxW : gateW) / 2} y={18} textAnchor="middle">
          {text}
        </text>,
      ),
    );
    let y = 30;
    paths.forEach((path, p) => {
      const hue = hues[p];
      const rowTop = narrow ? y + 22 : y + 8;
      body.push(
        <text
          key={'t' + p}
          x={narrow ? 4 : 8}
          y={narrow ? rowTop - 8 : rowTop + 29}
          fill={hue}
          fontWeight={600}
        >
          path {path.id}
        </text>,
      );
      path.steps.forEach((step, j) => {
        const wrong = path.error === j;
        body.push(
          <g key={`s${p}${j}`}>
            <rect
              x={colX(j)}
              y={rowTop}
              width={boxW}
              height={boxH}
              rx={4}
              fill={wrong ? '#5a2a3c' : ink.panel}
              stroke={hue}
              strokeWidth={2}
            />
            <text x={colX(j) + boxW / 2} y={rowTop + 29} textAnchor="middle">
              {narrow ? step.replace(/ ([=+]) /g, '$1') : step}
            </text>
            <line
              x1={colX(j) + boxW}
              y1={rowTop + boxH / 2}
              x2={colX(j + 1)}
              y2={rowTop + boxH / 2}
              stroke={hue}
              strokeWidth={2}
            />
          </g>,
        );
      });
      const passes = path.answer === '3';
      body.push(
        <g key={'g' + p}>
          <rect
            x={colX(3)}
            y={rowTop}
            width={gateW}
            height={boxH}
            rx={12}
            fill={passes ? '#1d3a4a' : '#4a2433'}
            stroke={ink.muted}
            strokeWidth={1.5}
          />
          <text x={colX(3) + gateW / 2} y={rowTop + 19} textAnchor="middle">
            answer {path.answer}
          </text>
          <text x={colX(3) + gateW / 2} y={rowTop + 41} textAnchor="middle">
            {passes ? '✓ passes' : '× fails'}
          </text>
        </g>,
      );
      y = rowTop + boxH + 10;
      if (path.id === 'B') {
        const cutX = colX(1) - gap / 2;
        const segments = [[rowTop - 4, rowTop + boxH + 4]];
        labelRows.forEach(([name, marks], r) => {
          const cellTop = narrow ? y + 20 : y;
          body.push(
            <text key={'n' + r} x={narrow ? 4 : 8} y={narrow ? y + 14 : cellTop + 16}>
              {name}
            </text>,
          );
          marks.forEach((mark, j) =>
            body.push(
              <g key={`c${r}${j}`}>
                <rect
                  x={colX(j)}
                  y={cellTop}
                  width={boxW}
                  height={cellH}
                  rx={3}
                  fill={mark === '×' ? '#5a2a3c' : mark === '✓' ? '#1d3a4a' : 'none'}
                  stroke={mark === '—' ? ink.muted : 'none'}
                  strokeDasharray={mark === '—' ? '4 3' : undefined}
                />
                <text x={colX(j) + boxW / 2} y={cellTop + 16} textAnchor="middle">
                  {mark === '—' ? 'unknown' : mark}
                </text>
              </g>,
            ),
          );
          segments.push([cellTop - (narrow ? 1 : 3), cellTop + cellH + 3]);
          y = cellTop + cellH + 8;
        });
        if (!narrow) segments.splice(0, segments.length, [rowTop - 4, y - 5]);
        segments.forEach(([a, b], k) =>
          body.push(
            <line
              key={'cut' + k}
              x1={cutX}
              y1={a}
              x2={cutX}
              y2={b}
              stroke={hues[4]}
              strokeWidth={2}
              strokeDasharray="5 3"
            />,
          ),
        );
        body.push(
          <text key="cutlabel" x={cutX + 6} y={rowTop - 8} fill={hues[4]}>
            first error
          </text>,
        );
        y += 6;
      }
      y += 8;
    });
    return { width, height: y, body };
  };
  const b = paths[1];
  return (
    <Figure
      id="D01"
      title="Judge the transformation and the assertion separately"
      note="Constructed paths for 2(x+1)=8, steps numbered from 0. Rose fill marks a path's first process error; the dashed rose cut marks where a first-error annotator stops on B. Each path keeps its colour when a checker result changes."
    >
      <SVG
        label="Three step chains A, B and C end at an outcome checker; three label rows under B show local, cumulative and first-error targets"
        draw={draw}
      />
      <Controls>
        <Select
          label="B asserted answer"
          value={answer}
          onChange={setAnswer}
          options={['3', '3.5']}
        />
        <button onClick={() => setAnswer('3')}>Reset paths</button>
      </Controls>
      <Output>
        B: first process error at step {b.error}; the outcome checker on asserted answer{' '}
        {b.answer} {b.answer === '3' ? 'passes' : 'fails'}. A: no process error, passes. C: first
        process error at step 2, fails.
      </Output>
    </Figure>
  );
}

export function PRMTaskGeometry() {
  const [position, setPosition] = useState(4);
  const tokens = ['Q', 'a', 'SEP', 'b', 'SEP'];
  const ids = [1, 2, 3, 4, 3];
  const draw = (narrow) => {
    const pitch = narrow ? 66 : 115;
    const boxW = narrow ? 58 : 85;
    const left = narrow ? 6 : 25;
    const cell = narrow ? 17 : 26;
    const cellGap = narrow ? 2 : 2;
    const hx = narrow ? 113 : 245;
    const hPitch = narrow ? 39 : 40;
    const hW = 37;
    const topY = narrow ? 48 : 50;
    const idY = narrow ? 102 : 113;
    const embY = narrow ? 130 : 133;
    const hY = narrow ? 190 : 200;
    const headY = narrow ? 240 : 260;
    const hubX = hx + hPitch * 1.5 - 1;
    const body = [];
    if (narrow) {
      body.push(
        <text key="t1" x={6} y={18}>
          Scorer: supplied IDs → row lookup
        </text>,
        <text key="t2" x={6} y={36}>
          → causal contextual vector
        </text>,
      );
    } else
      body.push(
        <text key="t1" x={20} y={25}>
          Scorer: supplied IDs → row lookup → causal contextual vector
        </text>,
      );
    tokens.forEach((token, i) => {
      const x = left + i * pitch;
      const cx = x + boxW / 2;
      const visible = i <= position;
      body.push(
        <g key={'tok' + i}>
          <rect
            x={x}
            y={topY}
            width={boxW}
            height={38}
            fill={visible ? hues[3] : '#202637'}
            opacity={visible ? 0.9 : 0.8}
            stroke={i === position ? 'white' : '#3d4860'}
            strokeWidth={i === position ? 3 : 1}
          />
          <text
            x={cx}
            y={topY + 24}
            textAnchor="middle"
            className={visible ? 'prm-in' : undefined}
            fill={visible ? ink.dark : ink.muted}
          >
            {token}
          </text>
          {narrow ? (
            <>
              <text x={cx} y={idY} textAnchor="middle">
                i={i}
              </text>
              <text x={cx} y={idY + 18} textAnchor="middle">
                ID {ids[i]}
              </text>
            </>
          ) : (
            <text x={cx} y={idY} textAnchor="middle">
              i={i}; ID={ids[i]}
            </text>
          )}
          {[0, 1, 2].map((j) => (
            <rect
              key={j}
              x={x + (boxW - 3 * cell - 2 * cellGap) / 2 + j * (cell + cellGap)}
              y={embY}
              width={cell}
              height={20}
              fill={hues[2]}
              opacity={0.25 + ((ids[i] + j) % 3) * 0.2}
            />
          ))}
          {visible && (
            <line x1={cx} y1={embY + 23} x2={hubX} y2={hY - 2} stroke={hues[3]} />
          )}
        </g>,
      );
    });
    [0, 1, 2].forEach((i) =>
      body.push(
        <g key={'h' + i}>
          <rect x={hx + i * hPitch} y={hY} width={hW} height={32} fill={hues[1]} />
          <line
            x1={hx + i * hPitch + hW / 2}
            y1={hY + 34}
            x2={hx + i * hPitch + hW / 2}
            y2={headY}
            stroke={hues[1]}
          />
          {[0, 1, 2].map((row) => (
            <rect
              key={row}
              x={hx + i * hPitch}
              y={headY + row * 13}
              width={hW}
              height={11}
              fill={hues[2]}
            />
          ))}
          <text x={hx + i * hPitch + hW / 2} y={headY + 56} textAnchor="middle">
            {M.classes[i][0]}
          </text>
        </g>,
      ),
    );
    body.push(
      <text
        key="hl"
        x={narrow ? hx - 8 : hx + 3 * hPitch + 6}
        y={hY + 21}
        textAnchor={narrow ? 'end' : 'start'}
      >
        h at boundary {position}
      </text>,
    );
    if (narrow)
      body.push(
        <text key="sh" x={170} y={headY + 76} textAnchor="middle">
          scorer head: 3×3 + bias
        </text>,
      );
    else
      body.push(
        <text key="sh" x={hx + 3 * hPitch + 6} y={headY + 25}>
          scorer head: 3×3 + bias
        </text>,
      );
    const sepY = narrow ? headY + 90 : 334;
    body.push(
      <line key="sep" x1={6} y1={sepY} x2={narrow ? 334 : 625} y2={sepY} stroke="#78849a" />,
      <text key="gen" x={narrow ? 6 : 20} y={sepY + 24}>
        Separate generator θ
      </text>,
    );
    [0, 1, 2].forEach((row) =>
      [0, 1, 2].forEach((column) =>
        body.push(
          <rect
            key={`g${row}${column}`}
            x={(narrow ? 6 : 40) + column * 35}
            y={sepY + 38 + row * 13}
            width={32}
            height={11}
            fill={hues[2]}
          />,
        ),
      ),
    );
    const barX = narrow ? 150 : 300;
    const barPitch = narrow ? 36 : 60;
    const base = sepY + 72;
    [0.15, 0.4, 0.1, 0.25, 0.1].forEach((p, i) =>
      body.push(
        <rect
          key={'bar' + i}
          x={barX + i * barPitch}
          y={base - p * 70}
          width={narrow ? 26 : 40}
          height={p * 70}
          fill={hues[1]}
        />,
      ),
    );
    if (narrow)
      body.push(
        <text key="v1" x={barX} y={base + 20}>
          next-token vocabulary
        </text>,
        <text key="v2" x={barX} y={base + 38}>
          probabilities
        </text>,
      );
    else
      body.push(
        <text key="v1" x={275} y={base + 27}>
          next-token vocabulary probabilities
        </text>,
      );
    return { width: narrow ? 340 : 640, height: narrow ? base + 48 : base + 38, body };
  };
  return (
    <Figure
      id="D02"
      title="A scorer reads supplied text; a generator proposes text"
      note="Illustrative width 3 and vocabulary 5. Local roles: supplied IDs cyan, learned embedding/head arrays amber, contextual vectors and computed scores violet. The same SEP ID selects the same embedding row; causal context can still differ."
    >
      <SVG
        label="Token positions select embedding rows; causal context feeds a three-class head; generator has a separate vocabulary head"
        draw={draw}
      />
      <Controls>
        <Select
          label="Selected boundary"
          value={position}
          onChange={(value) => setPosition(Number(value))}
          options={[
            [2, 'position 2'],
            [4, 'position 4'],
          ]}
        />
      </Controls>
      <Output>
        Selected boundary {position} reads positions 0–{position}. Scoring supplied tokens creates
        no new token and performs no weight update.
      </Output>
    </Figure>
  );
}

export function PRMLabelSemantics() {
  const [mode, setMode] = useState('local');
  const rows =
    mode === 'local'
      ? [
          'invalid',
          'valid under supplied premise',
          'valid under supplied premise',
          'neutral repeat',
        ]
      : mode === 'cumulative'
        ? Array(4).fill('invalid prefix')
        : ['invalid', 'unknown', 'unknown', 'unknown'];
  return (
    <Figure id="D03" title="The same written path supports different label contracts">
      <div className="prm-expression-row">
        {['2x+1=8', '2x=7', 'x=3.5', 'repeat x=3.5'].map((text, i) => (
          <div key={text}>
            <b>step {i}</b>
            <code>{text}</code>
            <span className={rows[i] === 'unknown' ? 'prm-unknown' : ''}>{rows[i]}</span>
          </div>
        ))}
      </div>
      <Controls>
        <Select
          label="Annotation convention"
          value={mode}
          onChange={setMode}
          options={[
            ['local', 'local operation'],
            ['cumulative', 'cumulative validity'],
            ['stop', 'first-error stop'],
          ]}
        />
      </Controls>
      <Output>
        First expansion is invalid under every displayed contract. Reasserting answer 3 does not
        repair that earlier prefix.
      </Output>
      <PRMTable
        caption="Aligned constructed rubric rows for the same four boundaries"
        headers={['contract', 'step 0', 'step 1', 'step 2', 'step 3']}
        rows={[
          [
            'local validity',
            'invalid',
            'valid under supplied premise',
            'valid under supplied premise',
            'valid repeat',
          ],
          ['cumulative validity', 'invalid', 'invalid', 'invalid', 'invalid'],
          [
            'local progress under supplied premise',
            'invalid attempt',
            'manipulation advances that premise',
            'solves that premise',
            'neutral repeat',
          ],
          ['first-error stop', 'invalid', 'unknown', 'unknown', 'unknown'],
        ]}
      />
      <PRMTable
        caption="Names remain separate from indices"
        headers={['Rubric', 'Meaning']}
        rows={[
          ['Local', 'Judge the current operation relative to its visible premise.'],
          ['Cumulative', 'Judge whether the whole prefix remains valid for the original question.'],
          [
            'Progress',
            'A reasonable attempt can be suboptimal; positive progress labels do not guarantee positive value advantage.',
          ],
          ['First-error stop', 'Keep the known error; leave later labels unknown.'],
        ]}
      />
    </Figure>
  );
}

function SourceMath({ children }) {
  const ref = React.useRef(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const node = ref.current;
    const measure = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [children]);
  return (
    <span className="prm-source-math-shell">
      <span
        ref={ref}
        className="prm-source-math"
        tabIndex={0}
        role="region"
        aria-label="Source equation; scroll horizontally when needed"
        data-source-latex={children}
      >
        <SharedInlineMath>{children}</SharedInlineMath>
      </span>
      {overflow && (
        <span className="prm-source-math-hint">
          Scroll this equation horizontally; focus it and use ← / →.
        </span>
      )}
    </span>
  );
}

function SourceText({ children }) {
  // These source records use single-dollar inline math delimiters.
  // Prose remains escaped React text; only the delimited expression enters shared KaTeX.
  return String(children)
    .split(/(\$[^$]+\$)/g)
    .map((part, index) =>
      part.startsWith('$') && part.endsWith('$') ? (
        <SourceMath key={index}>{part.slice(1, -1)}</SourceMath>
      ) : (
        <React.Fragment key={index}>{part}</React.Fragment>
      ),
    );
}

const rating = (value) =>
  value === null || value === undefined ? 'unknown' : String(value).replace('-', '−');

export function PRMBranchAnnotation() {
  const state = useEvidence();
  const [index, setIndex] = useState(0);
  if (!state.data)
    return (
      <Figure id="D04" title="Source alternatives share one parent">
        <Pending state={state} />
      </Figure>
    );
  const branch = state.data.branches[index];
  const siblings = branch.annotation.completions;
  const chosenIndex = branch.annotation.chosen_completion;
  const draw = (narrow) => {
    const body = [];
    if (!narrow) {
      body.push(
        <text key="p" x={320} y={22} textAnchor="middle">
          parent ({branch.record}, {branch.step})
        </text>,
        <circle key="pc" cx={320} cy={45} r={9} fill={hues[3]} />,
      );
      siblings.forEach((item, i) => {
        const x = ((i + 0.5) * 640) / siblings.length;
        const chosen = chosenIndex === i;
        body.push(
          <g key={i}>
            <line
              x1={320}
              y1={54}
              x2={x}
              y2={122}
              stroke={chosen ? 'white' : hues[1]}
              strokeWidth={chosen ? 3 : 1.5}
            />
            <circle
              cx={x}
              cy={130}
              r={8}
              fill={hues[1]}
              stroke={chosen ? 'white' : 'none'}
              strokeWidth={3}
            />
            <text x={x} y={159} textAnchor="middle">
              alternative {i}
            </text>
            <text x={x} y={184} textAnchor="middle">
              rating {rating(item.rating)}
            </text>
            <text x={x} y={208} textAnchor="middle">
              {chosen ? 'chosen' : 'same parent'}
            </text>
          </g>,
        );
      });
      return { width: 640, height: 220, body };
    }
    const rowY = (i) => 44 + i * 46;
    const parentY = (rowY(0) + rowY(siblings.length - 1)) / 2;
    body.push(
      <text key="p" x={4} y={16}>
        parent ({branch.record}, {branch.step})
      </text>,
      <circle key="pc" cx={16} cy={parentY} r={9} fill={hues[3]} />,
    );
    siblings.forEach((item, i) => {
      const chosen = chosenIndex === i;
      const y = rowY(i);
      body.push(
        <g key={i}>
          <line
            x1={25}
            y1={parentY}
            x2={62}
            y2={y}
            stroke={chosen ? 'white' : hues[1]}
            strokeWidth={chosen ? 3 : 1.5}
          />
          <circle
            cx={70}
            cy={y}
            r={8}
            fill={hues[1]}
            stroke={chosen ? 'white' : 'none'}
            strokeWidth={3}
          />
          <text x={86} y={y - 3}>
            alternative {i} · rating {rating(item.rating)}
          </text>
          <text x={86} y={y + 15}>
            {chosen ? 'chosen' : 'same parent'}
          </text>
        </g>,
      );
    });
    return { width: 340, height: rowY(siblings.length - 1) + 28, body };
  };
  return (
    <Figure id="D04" title="Read the actual annotation branch before extracting labels">
      <div className="prm-parent">
        <b>
          upstream {branch.split}: record {branch.record}, step {branch.step}
        </b>
        <p>Shared parent: {branch.prefix.length} chosen earlier steps</p>
        <p>
          <SourceText>{branch.question}</SourceText>
        </p>
        {branch.prefix.length ? (
          <ol className="prm-prefix-list">
            {branch.prefix.map((text, i) => (
              <li key={i} value={i + 1}>
                <span>step {i}: </span>
                <SourceText>{text}</SourceText>
              </li>
            ))}
          </ol>
        ) : (
          <p>∅ Empty earlier prefix; this is the first step.</p>
        )}
      </div>
      <SVG
        label={`Actual parent address fans into ${siblings.length} sibling alternatives; selected edge is drawn only when present`}
        draw={draw}
      />
      <Controls>
        <Select
          label="Actual source address"
          value={index}
          onChange={(value) => setIndex(Number(value))}
          options={[
            [0, 'train 0, last step'],
            [1, 'test 156, step 5'],
          ]}
        />
      </Controls>
      <Output>
        Chosen edge:{' '}
        {chosenIndex === null || chosenIndex === undefined
          ? 'absent; do not guess a continuation'
          : `alternative ${chosenIndex}`}
        .
      </Output>
      <div className="prm-siblings">
        {siblings.map((item, i) => (
          <div key={i} className={chosenIndex === i ? 'prm-selected' : ''}>
            <b>alternative {i}</b>
            <span>
              same parent ({branch.record}, {branch.step})
            </span>
            <p>
              <SourceText>{item.text}</SourceText>
            </p>
            <p>
              rating:{' '}
              {item.rating === null || item.rating === undefined
                ? 'unknown'
                : `${rating(item.rating)} (${M.classes[item.rating + 1]})`}
              ; flagged: {String(Boolean(item.flagged))}
            </p>
            <strong>{chosenIndex === i ? 'chosen continuation' : 'sibling alternative'}</strong>
          </div>
        ))}
      </div>
    </Figure>
  );
}

export function PRMBoundaryAnatomy() {
  const [longer, setLonger] = useState(false);
  const [boundary, setBoundary] = useState(2);
  const tokens = longer
    ? ['Q', 'a', 'SEP', 'b', 'c', 'SEP', 'PAD']
    : ['Q', 'a', 'SEP', 'b', 'SEP', 'PAD'];
  const selected = boundary === 2 ? 2 : longer ? 5 : 4;
  const idOf = (token) => ['Q', 'a', 'SEP', 'b', 'c', 'PAD'].indexOf(token) + 1;
  const classOf = (token, i) =>
    token === 'SEP' ? (i === 2 ? ['2', 'progress'] : ['0', 'invalid']) : ['—', ''];
  const lmOf = (i) =>
    tokens[i + 1] === 'PAD' || i === tokens.length - 1 ? 'masked' : tokens[i + 1];
  const draw = (narrow) => {
    const body = [];
    if (!narrow) {
      const nameW = 124;
      const col = 72;
      const cx = (i) => nameW + i * col + col / 2;
      const rows = [
        ['position', 22],
        ['token / ID', 56],
        ['lookup E[id]', 104],
        ['causal hᵢ', 138],
        ['current class', 176],
        ['LM next token', 226],
      ];
      rows.forEach(([name, y]) =>
        body.push(
          <text key={'r' + name} x={4} y={y}>
            {name}
          </text>,
        ),
      );
      body.push(
        <rect
          key="sel"
          x={nameW + selected * col + 2}
          y={34}
          width={col - 4}
          height={204}
          fill="none"
          stroke="white"
          strokeWidth={2}
        />,
      );
      tokens.forEach((token, i) => {
        const [id, name] = classOf(token, i);
        body.push(
          <g key={i}>
            <text x={cx(i)} y={22} textAnchor="middle">
              {i}
            </text>
            <text x={cx(i)} y={56} textAnchor="middle">
              {token}
            </text>
            <text x={cx(i)} y={74} textAnchor="middle" fill={ink.muted}>
              ID {idOf(token)}
            </text>
            {[0, 1, 2].map((j) => (
              <rect
                key={j}
                x={cx(i) - 25 + j * 17}
                y={92}
                width={15}
                height={14}
                fill={hues[1]}
                opacity={0.8}
              />
            ))}
            <rect
              x={cx(i) - 24}
              y={120}
              width={48}
              height={26}
              fill={i <= selected ? '#25566b' : '#1a2030'}
            />
            <text x={cx(i)} y={138} textAnchor="middle">
              h{subscript(i)}
            </text>
            <text x={cx(i)} y={170} textAnchor="middle">
              {id}
            </text>
            {name && (
              <text x={cx(i)} y={188} textAnchor="middle">
                {name}
              </text>
            )}
            <text x={cx(i)} y={226} textAnchor="middle" fill={lmOf(i) === 'masked' ? ink.muted : undefined}>
              {lmOf(i)}
            </text>
          </g>,
        );
      });
      return { width: nameW + tokens.length * col + 4, height: 244, body };
    }
    const columns = [
      ['pos', 4, 'start'],
      ['token (ID)', 40, 'start'],
      ['hᵢ', 124, 'start'],
      ['class target', 170, 'start'],
      ['LM next', 270, 'start'],
    ];
    columns.forEach(([name, x]) =>
      body.push(
        <text key={'c' + name} x={x} y={18} fill={ink.muted}>
          {name}
        </text>,
      ),
    );
    tokens.forEach((token, i) => {
      const y = 30 + i * 32;
      const [id, name] = classOf(token, i);
      body.push(
        <g key={i}>
          {i === selected && (
            <rect x={1} y={y} width={336} height={28} fill="none" stroke="white" strokeWidth={2} />
          )}
          <text x={12} y={y + 19}>
            {i}
          </text>
          <text x={40} y={y + 19}>
            {token} ({idOf(token)})
          </text>
          <rect x={120} y={y + 4} width={40} height={20} fill={i <= selected ? '#25566b' : '#1a2030'} />
          <text x={140} y={y + 19} textAnchor="middle">
            h{subscript(i)}
          </text>
          <text x={170} y={y + 19}>
            {name ? `${id} ${name}` : id}
          </text>
          <text x={270} y={y + 19} fill={lmOf(i) === 'masked' ? ink.muted : undefined}>
            {lmOf(i)}
          </text>
        </g>,
      );
    });
    return { width: 340, height: 30 + tokens.length * 32 + 4, body };
  };
  return (
    <Figure
      id="D05"
      title="A separator class target uses its current contextual row"
      note="Each ID first selects its own embedding row (drawn as a violet lookup row when the drawing is wide enough to hold it); cyan hidden cells are those the traced boundary can read."
    >
      <SVG
        label="Positions, token IDs, causal hidden rows, class targets at separators and shifted language-model targets"
        draw={draw}
      />
      <Controls>
        <Toggle label="Add c before the second separator" value={longer} onChange={setLonger} />
        <Select
          label="Boundary to trace"
          value={boundary}
          onChange={(value) => setBoundary(Number(value))}
          options={[
            [2, 'first separator'],
            [4, 'second separator'],
          ]}
        />
      </Controls>
      <Output>
        Boundary {selected} reads positions 0–{selected}. The class target stays at {selected}; an
        LM target instead names the token after its predictor row.
      </Output>
    </Figure>
  );
}

export function PRMVisibilityAndTargets() {
  const state = useEvidence();
  const [row, setRow] = useState(2);
  const [masked, setMasked] = useState(false);
  const [future, setFuture] = useState(false);
  const tokens = ['Q', 'a', 'SEP', future ? 'b′' : 'b', 'SEP', 'EOS', 'PAD'];
  const draw = (narrow) => {
    const nameW = narrow ? 66 : 120;
    const cell = narrow ? 38 : 56;
    const top = 48;
    const body = [];
    tokens.forEach((token, j) => {
      const x = nameW + j * cell + cell / 2;
      body.push(
        <g key={'k' + j}>
          <text x={x} y={18} textAnchor="middle" fill={ink.muted}>
            {j}
          </text>
          <text x={x} y={38} textAnchor="middle">
            {token}
          </text>
        </g>,
      );
    });
    tokens.forEach((token, i) => {
      const y = top + i * 32;
      body.push(
        <text key={'q' + i} x={4} y={y + 20}>
          {i} {token}
          {!narrow && future && i === 3 ? ' edited' : ''}
        </text>,
      );
      tokens.forEach((_, j) => {
        const open = j <= i && j !== 6;
        body.push(
          <g key={`${i}-${j}`}>
            <rect
              x={nameW + j * cell + 1}
              y={y + 1}
              width={cell - 2}
              height={30}
              fill={open ? '#25566b' : '#1a2030'}
            />
            <text
              x={nameW + j * cell + cell / 2}
              y={y + 21}
              textAnchor="middle"
              fill={open ? '#e9faff' : '#7d889c'}
            >
              {open ? '1' : '0'}
            </text>
          </g>,
        );
      });
    });
    body.push(
      <rect
        key="row"
        x={nameW - 1}
        y={top + row * 32}
        width={tokens.length * cell + 2}
        height={32}
        fill="none"
        stroke="white"
        strokeWidth={2.5}
      />,
    );
    const targetY = top + tokens.length * 32 + 12;
    body.push(
      <text key="tl" x={4} y={targetY + 20}>
        {narrow ? 'target' : 'class target'}
      </text>,
    );
    tokens.forEach((_, j) => {
      const eligible = !masked && (j === 2 || j === 4);
      body.push(
        <g key={'t' + j}>
          <rect
            x={nameW + j * cell + 1}
            y={targetY}
            width={cell - 2}
            height={30}
            fill={eligible ? '#5b4a26' : 'none'}
            stroke={eligible ? hues[2] : '#3d4860'}
          />
          <text x={nameW + j * cell + cell / 2} y={targetY + 20} textAnchor="middle" fill={eligible ? ink.text : '#7d889c'}>
            {eligible ? '✓' : '—'}
          </text>
        </g>,
      );
    });
    return { width: nameW + tokens.length * cell + 4, height: targetY + 34, body };
  };
  return (
    <Figure
      id="D06"
      title="Visibility and eligibility are two independent masks"
      note="Rows are queries and columns are keys: 1 marks a key the query may read. The bottom row is the separate target mask. b′ is the edited later step."
    >
      <SVG
        label="Causal attention mask with a padding key excluded, and a separate class-target row"
        draw={draw}
      />
      <Controls>
        <Slider label="Query row" value={row} onChange={setRow} max={6} step={1} />
        <Toggle label="Mask all class targets" value={masked} onChange={setMasked} />
        <Toggle label="Edit the later step" value={future} onChange={setFuture} />
      </Controls>
      <Output>
        Query {row} can read [{Array.from({ length: Math.min(row + 1, 6) }, (_, i) => i).join(', ')}
        ].{' '}
        {masked
          ? 'No eligible targets: mean loss unknown; update skipped.'
          : 'Two eligible class positions: 2, 4.'}{' '}
        {future
          ? 'The future edit is after boundary 2.'
          : 'EOS is a visible token; PAD key is excluded.'}
      </Output>
      {state.data ? (
        <p className="prm-note">
          Actual random Transformers run: “future edit cannot change earlier boundary” and “later
          boundary responds to visible edit” both passed. Every parameter stayed unchanged for the
          all-masked batch. Its first-boundary masses for the unedited input were [
          {state.data.transformers.boundary_probabilities[0].map((value) => f(value, 7)).join(', ')}
          ]. These are saved results from that run, not a live Transformer inference in this browser.
        </p>
      ) : (
        <Pending state={state} />
      )}
    </Figure>
  );
}

export function PRMReductionDenominator() {
  const [masks, setMasks] = useState([[true], [true, true, true]]);
  const result = M.reductions([[4], [1, 1, 1]], masks);
  return (
    <Figure id="D07" title="Choose which objects receive equal weight">
      <div className="prm-loss-rows">
        {[[4], [1, 1, 1]].map((values, i) => (
          <div key={i}>
            <b>trajectory {i === 0 ? 'A' : 'B'}</b>
            {values.map((value, j) => (
              <button
                key={j}
                className={masks[i][j] ? 'prm-loss-included' : 'prm-unknown'}
                aria-pressed={masks[i][j]}
                onClick={() =>
                  setMasks((current) =>
                    current.map((row, r) =>
                      row.map((item, c) => (r === i && c === j ? !item : item)),
                    ),
                  )
                }
              >
                <strong>{value}</strong>
                <small>{masks[i][j] ? 'included' : 'masked'}</small>
              </button>
            ))}
          </div>
        ))}
      </div>
      <Controls>
        <button onClick={() => setMasks([[false], [false, false, false]])}>
          Mask every target
        </button>
        <button onClick={() => setMasks([[true], [true, true, true]])}>Reset losses</button>
      </Controls>
      <div className="prm-reduction-pools">
        <div>
          <span className="prm-bracket">all included boundary losses</span>
          <strong>
            sum ÷ {result.boundaries} boundaries = {f(result.boundary)}
          </strong>
          {masks
            .flat()
            .map(
              (include, i) =>
                include && <small key={i}>each included loss weight 1/{result.boundaries} </small>,
            )}
        </div>
        <div>
          <span className="prm-bracket">mean per nonempty trajectory</span>
          <strong>
            sum of means ÷ {result.trajectories} trajectories = {f(result.trajectory)}
          </strong>
          {masks.map(
            (row, i) =>
              row.some(Boolean) && (
                <small key={i}>
                  trajectory {i === 0 ? 'A' : 'B'}: each loss weight 1/({result.trajectories} ×{' '}
                  {row.filter(Boolean).length})
                </small>
              ),
          )}
        </div>
      </div>
    </Figure>
  );
}

export function PRMStepLoss() {
  const [z, setZ] = useState(Math.log(4));
  const [target, setTarget] = useState(0);
  const [mask, setMask] = useState(false);
  const result = M.binary(z, target, !mask);
  const draw = (narrow) => {
    const L = 50;
    const R = narrow ? 330 : 580;
    const sx = (R - L) / 8;
    const X = (x) => L + (x + 4) * sx;
    const points = Array.from({ length: 81 }, (_, i) => {
      const x = -4 + i / 10;
      return `${X(x)},${255 - M.binary(x, target).loss * 48}`;
    }).join(' ');
    const body = [
      <line key="xa" x1={L} y1={255} x2={R} y2={255} stroke={ink.line} />,
      <line key="ya" x1={L} y1={25} x2={L} y2={255} stroke={ink.line} />,
      <polyline key="c" points={points} fill="none" stroke={hues[1]} strokeWidth={3} />,
      <circle
        key="m"
        cx={X(Math.max(-4, Math.min(4, z)))}
        cy={Math.max(25, 255 - M.binary(z, target).loss * 48)}
        r={7}
        fill={mask ? '#8e98aa' : hues[2]}
      />,
      ...[-4, -2, 0, 2, 4].map((x) => (
        <text key={'x' + x} x={X(x)} y={276} textAnchor="middle">
          {String(x).replace('-', '−')}
        </text>
      )),
      ...[0, 1, 2, 3, 4].map((y) => (
        <text key={'y' + y} x={L - 12} y={259 - y * 48} textAnchor="end">
          {y}
        </text>
      )),
      <text key="yl" x={L + 12} y={20}>
        loss (nats)
      </text>,
      <text key="xl" x={(L + R) / 2} y={300} textAnchor="middle">
        logit z
      </text>,
    ];
    return { width: R + 12, height: 310, body };
  };
  return (
    <Figure id="D08" title="A wrong confident label creates a large corrective gradient">
      <SVG
        label="Binary cross-entropy curve versus logit; selected loss and gradient descent direction"
        draw={draw}
      />
      <Controls>
        <Select
          label="Target class"
          value={target}
          onChange={(value) => setTarget(Number(value))}
          options={[
            [0, '0'],
            [1, '1'],
          ]}
        />
        <Toggle label="Mask this target" value={mask} onChange={setMask} />
        <button
          onClick={() => {
            setZ(Math.log(4));
            setTarget(0);
            setMask(false);
          }}
        >
          Reset ln 4
        </button>
        <Slider
          label="Progress probability p"
          value={result.p}
          onChange={(value) => setZ(Math.log(value / (1 - value)))}
          step={0.01}
        />
      </Controls>
      <Masses names={['target 0 mass', 'target 1 mass']} values={[1 - result.p, result.p]} />
      <Output>
        p = {f(result.p)}; z = {f(z)}; target c = {target}; loss = {f(result.loss)}; ∂L/∂z ={' '}
        {f(result.derivative)}.{' '}
        {mask
          ? 'No contribution or update from this boundary.'
          : result.derivative === 0
            ? 'No corrective logit gradient.'
            : result.derivative > 0
              ? 'Descent lowers z and p.'
              : 'Descent raises z and p.'}
      </Output>
      {(Math.abs(z) > 4 || (result.loss !== null && !Number.isFinite(result.loss))) && (
        <p className="prm-note">
          The selected endpoint lies outside the plotted finite-logit window; its marker is clamped
          to that window's edge. The exact limiting loss and derivative are reported above.
        </p>
      )}
    </Figure>
  );
}

export function PRMGradientRoutes() {
  const [frozen, setFrozen] = useState(false);
  const draw = (narrow) => {
    const body = [];
    const width = narrow ? 340 : 640;
    const centres = narrow ? [85, 255] : [140, 500];
    const boxW = narrow ? 140 : 160;
    const hx = width / 2;
    const hTop = narrow ? 140 : 150;
    const wTop = narrow ? 220 : 236;
    [
      ['question', '[0, 2]'],
      ['current', '[2, 2]'],
    ].forEach(([name, vector], k) => {
      const cx = centres[k];
      const inward = k === 0 ? 1 : -1;
      body.push(
        <g key={name}>
          <text x={cx} y={22} textAnchor="middle">
            {narrow ? name : `${name} embedding`}
          </text>
          <rect x={cx - boxW / 2} y={32} width={boxW} height={36} fill={hues[3]} />
          <text x={cx} y={55} textAnchor="middle" fill={ink.dark} className="prm-in">
            e = {vector}
          </text>
          <text x={cx} y={88} textAnchor="middle" fill={frozen ? ink.muted : hues[4]}>
            {frozen ? 'frozen: no update' : 'gradient [.16, .12]'}
          </text>
          <line
            x1={cx - 6 * inward}
            y1={98}
            x2={hx - 30 * (k === 0 ? 1 : -1) - 6}
            y2={hTop - 2}
            stroke={hues[3]}
            strokeWidth={2}
          />
          {!frozen && (
            <line
              x1={cx + 6 * inward}
              y1={98}
              x2={hx - 30 * (k === 0 ? 1 : -1) + 6}
              y2={hTop - 2}
              stroke={hues[4]}
              strokeWidth={2}
              strokeDasharray="5 4"
            />
          )}
        </g>,
      );
    });
    body.push(
      <rect key="h" x={hx - 60} y={hTop} width={120} height={36} fill={hues[1]} />,
      <text key="ht" x={hx} y={hTop + 23} textAnchor="middle" fill={ink.dark} className="prm-in">
        h = [1, 2]
      </text>,
      <line key="hw" x1={hx - 8} y1={hTop + 38} x2={hx - 8} y2={wTop - 2} stroke={hues[1]} strokeWidth={2} />,
      <line
        key="hwg"
        x1={hx + 8}
        y1={wTop - 2}
        x2={hx + 8}
        y2={hTop + 38}
        stroke={hues[4]}
        strokeWidth={2}
        strokeDasharray="5 4"
      />,
      <rect key="w" x={hx - 70} y={wTop} width={140} height={36} fill={hues[2]} />,
      <text key="wt" x={hx} y={wTop + 23} textAnchor="middle" fill={ink.dark} className="prm-in">
        w = [.4, .3]
      </text>,
    );
    if (narrow) {
      body.push(
        <text key="gh" x={hx - 22} y={hTop + 64} textAnchor="end">
          ∂L/∂h = [.32, .24]
        </text>,
        <text key="gw" x={hx} y={wTop + 58} textAnchor="middle">
          ∂L/∂w = [.8, 1.6]
        </text>,
        <text key="gb" x={hx} y={wTop + 82} textAnchor="middle">
          bias b = ln 4 − 1; ∂L/∂b = .8
        </text>,
        <text key="gz" x={hx} y={wTop + 106} textAnchor="middle">
          z = ln 4; target 0; ∂L/∂z = .8
        </text>,
      );
      return { width, height: wTop + 116, body };
    }
    body.push(
      <text key="gh" x={hx + 76} y={hTop + 23}>
        ∂L/∂h = [.32, .24]
      </text>,
      <text key="gw" x={hx + 86} y={wTop + 23}>
        ∂L/∂w = [.8, 1.6]
      </text>,
      <text key="gb" x={30} y={wTop + 70}>
        bias b = ln 4 − 1; ∂L/∂b = .8
      </text>,
      <text key="gz" x={340} y={wTop + 70}>
        z = ln 4; target 0; ∂L/∂z = .8
      </text>,
    );
    return { width, height: wTop + 82, body };
  };
  return (
    <Figure
      id="D09"
      title="One later label can update earlier visible embeddings"
      note="Constructed averaging context map: h=(question+current)/2. Solid cyan and violet lines carry values forward; dashed rose lines carry the gradient back. These individual derivatives come from exact Torch autograd, not from the random Transformer's aggregate gradient norm."
    >
      <SVG
        label="Question and current embeddings average into h; the head sends dashed gradient routes backward"
        draw={draw}
      />
      <Controls>
        <Toggle label="Freeze contextual backbone" value={frozen} onChange={setFrozen} />
      </Controls>
      <Output>
        Forward values and head gradients remain the same.{' '}
        {frozen
          ? 'Backbone parameters receive no update.'
          : 'Both visible input embedding vectors receive [.16, .12].'}
      </Output>
    </Figure>
  );
}

export function PRMNeutralSimplex() {
  const [invalid, setInvalid] = useState(0.1);
  const [neutral, setNeutral] = useState(0.6);
  const progress = Math.max(0, 1 - invalid - neutral);
  const draw = (narrow) => {
    const apex = narrow ? [170, 44] : [320, 44];
    const left = narrow ? [30, 250] : [80, 265];
    const right = narrow ? [310, 250] : [560, 265];
    const point = [
      apex[0] * invalid + left[0] * neutral + right[0] * progress,
      apex[1] * invalid + left[1] * neutral + right[1] * progress,
    ];
    const base = left[1];
    const body = [
      <path
        key="tri"
        d={`M${apex[0]} ${apex[1]} L${left[0]} ${left[1]} L${right[0]} ${right[1]} Z`}
        fill="none"
        stroke="#8190a8"
        strokeWidth={2}
      />,
      <text key="a" x={apex[0]} y={22} textAnchor="middle" fill={hues[0]}>
        invalid (1, 0, 0)
      </text>,
      <text key="l" x={left[0]} y={base + 26} fill={hues[1]}>
        neutral (0, 1, 0)
      </text>,
      <text key="r" x={right[0]} y={base + 26} textAnchor="end" fill={hues[2]}>
        progress (0, 0, 1)
      </text>,
      <line
        key="drop"
        x1={point[0]}
        y1={point[1]}
        x2={point[0]}
        y2={base}
        stroke={hues[3]}
        strokeDasharray="4 4"
      />,
      <circle key="pt" cx={point[0]} cy={point[1]} r={7} fill="white" />,
      <text key="pl" x={apex[0]} y={base + 54} textAnchor="middle">
        ● point ({f(invalid)}, {f(neutral)}, {f(progress)})
      </text>,
    ];
    return { width: narrow ? 340 : 640, height: base + 64, body };
  };
  return (
    <Figure id="D10" title="Neutral keeps its own mass and target">
      <SVG
        label="Three-class probability simplex; point position is the weighted corner sum"
        draw={draw}
      />
      <Controls>
        <Slider
          label="Invalid mass"
          value={invalid}
          onChange={(value) => {
            setInvalid(value);
            setNeutral((current) => Math.min(current, Number((1 - value).toFixed(2))));
          }}
        />
        <Slider
          label="Neutral mass"
          value={neutral}
          onChange={setNeutral}
          max={Number((1 - invalid).toFixed(2))}
          step={0.01}
        />
      </Controls>
      <Output>
        Acceptable = neutral + progress = {f(neutral + progress)}. Strict progress = {f(progress)}.
        For neutral target, logit gradient = [{f(invalid)}, {f(neutral - 1)}, {f(progress)}]; sum =
        0.
      </Output>
      <Masses values={[invalid, neutral, progress]} />
    </Figure>
  );
}

export function PRMRealCorpusStructure() {
  const state = useEvidence();
  const [split, setSplit] = useState('train');
  if (!state.data)
    return (
      <Figure id="D11" title="Keep problems, trajectories and siblings nested">
        <Pending state={state} />
      </Figure>
    );
  const selected = state.data.extraction.selected[split];
  const example = state.data.examples[split][0];
  return (
    <Figure id="D11" title="Split by problem identity, not by alternative">
      <div className="prm-corpus-nest">
        <strong>Problem hash {example.problem_id.slice(0, 10)}…</strong>
        <div>
          <strong>Source trajectory {example.source.record}</strong>
          <div>
            <strong>Parent prefix: step {example.source.step}</strong>
            <p>{example.prefix_steps.length} earlier chosen steps</p>
            <div>
              <strong>Sibling alternative {example.source.alternative}</strong>{' '}
              <span className="prm-block">
                class {example.class_id}: {M.classes[example.class_id]}
              </span>
            </div>
          </div>
        </div>
      </div>
      <p className="prm-current-text">
        Source alternative: <SourceText>{example.current_step}</SourceText>
      </p>
      <Controls>
        <Select
          label="Actual split to inspect"
          value={split}
          onChange={setSplit}
          options={['train', 'validation', 'test']}
        />
      </Controls>
      <Output>
        {split}: {selected.problems} disjoint problem identities, {selected.examples} eligible
        alternatives. Cap 12 alternatives per problem after deduplication. The bundled upstream file
        prefixes introduce prefix bias; these are not the complete PRM800K corpus.
      </Output>
      <PRMTable
        caption="Actual fixed split counts"
        headers={['split', 'problems', 'alternatives', 'invalid / neutral / progress']}
        rows={Object.entries(state.data.extraction.selected).map(([name, row]) => [
          name,
          row.problems,
          row.examples,
          [0, 1, 2].map((i) => row.class_counts[i] || 0).join(' / '),
        ])}
      />
    </Figure>
  );
}

function useInspection(model, example, initial) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    setResult(null);
    if (model && example)
      M.inspect(model, example, initial).then((value) => {
        if (active) setResult(value);
      });
    return () => {
      active = false;
    };
  }, [model, example, initial]);
  return result;
}

export function PRMLearnedFeatureMap() {
  const state = useEvidence(true);
  const [initial, setInitial] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [index, setIndex] = useState(0);
  const source = state.model?.inspection.correct.example;
  const example = React.useMemo(
    () => (source ? { ...source, current_step: empty ? '' : source.current_step } : null),
    [source, empty],
  );
  const result = useInspection(state.model, example, initial);
  if (!state.data || !result)
    return (
      <Figure id="D12" title="Trace a real spelling into the learned weight array">
        <Pending state={state} />
      </Figure>
    );
  const trace = result.current.trace.length ? result.current.trace : result.prefix.trace;
  const item = trace[Math.min(index, trace.length - 1)];
  const offset = result.current.trace.length ? 512 : 0;
  const nonzero = result.x.map((value, row) => ({ value, row })).filter((item) => item.value !== 0);
  const selectedRows = [
    item.bucket + offset,
    ...nonzero
      .filter((row) => row.row !== item.bucket + offset)
      .slice(0, 7)
      .map((row) => row.row),
  ];
  return (
    <Figure
      id="D12"
      title="All 1,024 coordinates contribute; the drawn subset is labelled"
      note="Actual held-out input and actual stored weights. Local roles: supplied feature cyan, learned weights amber, computed logits violet. Initial/final switches fixed stored arrays; it does not train in the browser."
    >
      <div className="prm-weight-product">
        <code>z = xW + b</code>
        <span>z = [{result.logits.map((value) => f(value)).join(', ')}]</span>
      </div>
      <Masses values={result.probabilities} />
      <Output>
        {empty
          ? 'Empty current step: current half is zero; prefix features remain.'
          : 'Current text uses signed counts divided by √(lexeme count).'}
      </Output>
      <Controls>
        <Toggle label="Use stored initial weights" value={initial} onChange={setInitial} />
        <Toggle label="Empty current step" value={empty} onChange={setEmpty} />
        <Slider
          label="Spelling to trace"
          value={Math.min(index, trace.length - 1)}
          onChange={setIndex}
          max={Math.max(0, trace.length - 1)}
          step={1}
        />
      </Controls>
      <div className="prm-hash-anatomy">
        <code>{item.word}</code>
        <span>
          SHA256 <code>{item.digest.slice(0, 18)}…</code>
        </span>
        <span>
          bucket {item.bucket}; sign {item.sign > 0 ? '+1' : '−1'}
        </span>
        <strong>
          {offset ? 'current half +512' : 'prefix half +0'} → row {item.bucket + offset}
        </strong>
      </div>
      <PRMTable
        caption={`Sparse view: ${selectedRows.length} rows shown; ${nonzero.length - selectedRows.filter((row) => result.x[row] !== 0).length} more nonzero rows omitted (${nonzero.length} nonzero of 1,024). The computation uses every row.`}
        headers={['row', 'x[row]', 'W invalid', 'W neutral', 'W progress']}
        rows={selectedRows.map((row) => [
          <span className={row === item.bucket + offset ? 'prm-selected' : ''}>{row}</span>,
          <span style={{ color: hues[3] }}>{f(result.x[row])}</span>,
          ...result.weights[row].map((value) => <span style={{ color: hues[2] }}>{f(value)}</span>),
        ])}
      />
      <p className="prm-note">
        Order loss: “a b” and “b a” have the same feature vector. Collision: “
        {state.data.collision.words[0]}” and “{state.data.collision.words[1]}” both map to bucket{' '}
        {state.data.collision.bucket}, sign {state.data.collision.sign}, so their single-lexeme
        vectors are identical.
      </p>
    </Figure>
  );
}

export function PRMStudyResults() {
  const state = useEvidence();
  const [split, setSplit] = useState('test');
  if (!state.data)
    return (
      <Figure id="D13" title="Read the measured study, including its weak results">
        <Pending state={state} />
      </Figure>
    );
  const study = state.data.study;
  const checkpoints = study.checkpoints;
  const final = checkpoints.at(-1).metrics[split];
  const prior = study.baseline[split];
  const max =
    Math.max(
      ...checkpoints.map((point) => point.metrics[split].cross_entropy),
      prior.cross_entropy,
    ) * 1.1;
  const draw = (narrow) => {
    const L = 52;
    const R = narrow ? 326 : 586;
    const top = 62;
    const bottom = 260;
    const point = (x, y) => [L + (x / 160) * (R - L), bottom - (y / max) * (bottom - top)];
    const body = [
      <text key="title" x={8} y={18}>
        {narrow ? 'cross-entropy, nats' : 'cross-entropy (nats per eligible alternative)'}
      </text>,
      <line key="k1" x1={8} y1={40} x2={36} y2={40} stroke={hues[0]} strokeWidth={3} />,
      <text key="k1t" x={42} y={45} fill={hues[0]}>
        measured model
      </text>,
      <line
        key="k2"
        x1={narrow ? 168 : 200}
        y1={40}
        x2={narrow ? 196 : 228}
        y2={40}
        stroke={hues[2]}
        strokeDasharray="5 5"
        strokeWidth={2}
      />,
      <text key="k2t" x={narrow ? 202 : 234} y={45} fill={hues[2]}>
        fixed prior
      </text>,
      <line key="ya" x1={L} y1={top - 6} x2={L} y2={bottom} stroke="#8d99ad" />,
      <line key="xa" x1={L} y1={bottom} x2={R} y2={bottom} stroke="#8d99ad" />,
    ];
    [0, 0.5, 1].forEach(
      (y) =>
        y <= max &&
        body.push(
          <g key={'g' + y}>
            <text x={L - 10} y={point(0, y)[1] + 5} textAnchor="end">
              {y}
            </text>
            <line
              x1={L}
              y1={point(0, y)[1]}
              x2={R}
              y2={point(0, y)[1]}
              stroke="#485267"
              opacity={0.5}
            />
          </g>,
        ),
    );
    body.push(
      <line
        key="prior"
        x1={L}
        y1={point(0, prior.cross_entropy)[1]}
        x2={R}
        y2={point(0, prior.cross_entropy)[1]}
        stroke={hues[2]}
        strokeDasharray="5 5"
        strokeWidth={2}
      />,
      <polyline
        key="curve"
        points={checkpoints
          .map((checkpoint) =>
            point(checkpoint.update, checkpoint.metrics[split].cross_entropy).join(','),
          )
          .join(' ')}
        stroke={hues[0]}
        strokeWidth={3}
        fill="none"
      />,
    );
    checkpoints.forEach((checkpoint) =>
      body.push(
        <g key={'c' + checkpoint.update}>
          <circle
            cx={point(checkpoint.update, checkpoint.metrics[split].cross_entropy)[0]}
            cy={point(checkpoint.update, checkpoint.metrics[split].cross_entropy)[1]}
            r={5}
            fill={hues[0]}
          />
          <text x={point(checkpoint.update, 0)[0]} y={bottom + 22} textAnchor="middle">
            {checkpoint.update}
          </text>
        </g>,
      ),
    );
    body.push(
      <text key="xl" x={(L + R) / 2} y={bottom + 46} textAnchor="middle">
        SGD update
      </text>,
    );
    return { width: R + 14, height: bottom + 54, body };
  };
  return (
    <Figure id="D13" title="Improvement on training data does not establish held-out improvement">
      <SVG
        label={`${split} cross-entropy at five measured checkpoints; prior comparison`}
        draw={draw}
      />
      <Controls>
        <Select
          label="Measured split"
          value={split}
          onChange={setSplit}
          options={['train', 'validation', 'test']}
        />
      </Controls>
      <div className="prm-output" aria-live="polite">
        <p>{split}: final fit versus the class-prior baseline (different units per row).</p>
        <ul className="prm-metric-list">
          {['accuracy', 'cross_entropy', 'brier'].map((metric) => (
            <li key={metric}>
              <b>{metric.replace('_', '-')}</b>: final {f(final[metric], 8)}; prior{' '}
              {f(prior[metric], 8)}
            </li>
          ))}
        </ul>
      </div>
      <SVG
        label={`${split}: final confusion counts, true classes as rows and predicted classes as columns`}
        draw={(narrow) => {
          const nameW = narrow ? 84 : 120;
          const cell = narrow ? 82 : 110;
          const top = 52;
          const most = Math.max(...final.confusion.flat(), 1);
          const body = [
            <text key="t" x={4} y={18} fill={ink.muted}>
              {narrow ? 'true ↓ / predicted →' : `${split}: true class ↓ / predicted class →`}
            </text>,
          ];
          M.classes.forEach((name, j) =>
            body.push(
              <text key={'c' + j} x={nameW + j * cell + cell / 2} y={42} textAnchor="middle">
                {name}
              </text>,
            ),
          );
          final.confusion.forEach((row, i) => {
            body.push(
              <text key={'r' + i} x={4} y={top + i * 40 + 25}>
                {M.classes[i]}
              </text>,
            );
            row.forEach((count, j) =>
              body.push(
                <g key={`${i}-${j}`}>
                  <rect
                    x={nameW + j * cell + 2}
                    y={top + i * 40 + 2}
                    width={cell - 4}
                    height={36}
                    fill={i === j ? '#25566b' : '#3a2a3a'}
                    opacity={0.35 + 0.65 * (count / most)}
                  />
                  <text x={nameW + j * cell + cell / 2} y={top + i * 40 + 25} textAnchor="middle">
                    {count}
                  </text>
                </g>,
              ),
            );
          });
          return { width: nameW + 3 * cell + 4, height: top + 3 * 40 + 6, body };
        }}
      />
      <p className="prm-note">
        Cyan diagonal cells are correct predictions. Fixed 160-update fit, seed 23. Final test CE and Brier are worse than the prior baseline;
        neutral recall is 0/72. Lines connect measured points only.
      </p>
    </Figure>
  );
}

export function PRMHeldoutInspector() {
  const state = useEvidence(true);
  const [kind, setKind] = useState('correct');
  const [edited, setEdited] = useState(null);
  const original = state.model?.inspection[kind].example;
  const example = React.useMemo(
    () =>
      original
        ? { ...original, current_step: edited === null ? original.current_step : edited }
        : null,
    [original, edited],
  );
  const result = useInspection(state.model, example, false);
  return (
    <Figure id="D14" title="Inspect a true held-out success and failure with the same fixed scorer">
      {!state.data || !result ? (
        <Pending state={state} />
      ) : (
        <>
          <div className="prm-inspection-text">
            <b>
              upstream test: record {original.source.record}, step {original.source.step},
              alternative {original.source.alternative}
            </b>
            <p>
              <SourceText>{original.question}</SourceText>
            </p>
            <p>Complete earlier chosen prefix ({original.prefix_steps.length} {original.prefix_steps.length === 1 ? 'step' : 'steps'}):</p>
            {original.prefix_steps.length ? (
              <ol>
                {original.prefix_steps.map((text, i) => (
                  <li key={i} value={i + 1}>
                    <span>step {i}: </span>
                    <SourceText>{text}</SourceText>
                  </li>
                ))}
              </ol>
            ) : (
              <p>∅ Empty earlier prefix; this is the first step.</p>
            )}
            <p className="prm-current-text">{example.current_step || '∅ empty current text'}</p>
          </div>
          <Controls>
            <label>
              <span>Current step text</span>
              <textarea
                value={example.current_step}
                onChange={(event) => setEdited(event.target.value)}
              />
            </label>
          </Controls>
          <div className="prm-button-row">
            <button onClick={() => setEdited('')} aria-label="Empty current step">
              Empty
            </button>
            <button
              onClick={() => setEdited(original.current_step + ' ' + original.current_step)}
              aria-label="Repeat current step"
            >
              Repeat
            </button>
            <button onClick={() => setEdited(null)} aria-label="Reset step text">
              Reset
            </button>
          </div>
          <Controls>
            <Select
              label="Actual held-out case"
              value={kind}
              onChange={(value) => {
                setKind(value);
                setEdited(null);
              }}
              options={['correct', 'failure']}
            />
          </Controls>
          <Masses values={result.probabilities} />
          <Output>
            Predicted: {M.classes[result.probabilities.indexOf(Math.max(...result.probabilities))]}.{' '}
            {edited === null
              ? 'Source annotation'
              : 'Source annotation of the unedited step; not a label for your edit'}
            : {M.classes[original.class_id]}.
          </Output>
        </>
      )}
    </Figure>
  );
}

const methods = [
  ['minimum', 'minimum'],
  ['mean', 'mean'],
  ['product', 'product'],
  ['log_product', 'sum of logs'],
];
export function PRMAggregationGeometry() {
  const [method, setMethod] = useState('product');
  const [repeat, setRepeat] = useState(false);
  const [zero, setZero] = useState(false);
  const [empty, setEmpty] = useState(false);
  const paths = empty ? [[], []] : [[0.9, zero ? 0 : 0.9], Array(repeat ? 6 : 5).fill(0.95)];
  const scores = paths.map((path) => M.aggregate(path, method));
  const reductions = paths.map((path) => [
    ['min', M.aggregate(path, 'minimum'), 'minimum'],
    ['mean', M.aggregate(path, 'mean'), 'mean'],
    ['product', M.aggregate(path, 'product'), 'product'],
  ]);
  const draw = (narrow) => {
    const body = [];
    const width = narrow ? 340 : 640;
    const panelH = 186;
    const stepX = narrow ? 42 : 70;
    const stepPitch = narrow ? 26 : 46;
    const stepW = narrow ? 20 : 34;
    const redX = narrow ? 216 : 420;
    const redPitch = narrow ? 42 : 66;
    const redW = narrow ? 30 : 44;
    const barH = 100;
    paths.forEach((path, i) => {
      const top = i * panelH;
      const base = top + 44 + barH;
      const y = (p) => base - p * barH;
      const hue = hues[i];
      body.push(
        <text key={'t' + i} x={4} y={top + 18} fill={hue} fontWeight={600}>
          path {i ? 'B' : 'A'}
          {path.length ? `: ${path.length} steps` : ''}
        </text>,
        <line key={'b' + i} x1={stepX - 8} y1={base} x2={width - 4} y2={base} stroke={ink.line} />,
        <text key={'one' + i} x={stepX - 12} y={y(1) + 5} textAnchor="end" fill={ink.muted}>
          1
        </text>,
        <text key={'zero' + i} x={stepX - 12} y={base + 5} textAnchor="end" fill={ink.muted}>
          0
        </text>,
      );
      if (!path.length) {
        body.push(
          <text key={'e' + i} x={stepX} y={base - 40}>
            empty path: every reduction is unknown
          </text>,
        );
        return;
      }
      path.forEach((p, j) =>
        body.push(
          <g key={`s${i}${j}`}>
            <rect x={stepX + j * stepPitch} y={y(p)} width={stepW} height={p * barH} fill={hue} />
            <text x={stepX + j * stepPitch + stepW / 2} y={base + 20} textAnchor="middle">
              {j}
            </text>
            {!narrow && (
              <text x={stepX + j * stepPitch + stepW / 2} y={y(p) - 8} textAnchor="middle">
                {p}
              </text>
            )}
          </g>,
        ),
      );
      if (narrow) {
        const distinct = [...new Set(path)];
        body.push(
          <text key={'v' + i} x={narrow ? 150 : 200} y={top + 18} textAnchor="start">
            p = {distinct.join(', ')}
          </text>,
        );
      }
      body.push(
        <text key={'sl' + i} x={stepX} y={base + 38}>
          step
        </text>,
      );
      reductions[i].forEach(([name, value, key], k) => {
        const chosen = method === key || (method === 'log_product' && key === 'product');
        const x = redX + k * redPitch;
        body.push(
          <g key={`r${i}${k}`}>
            <rect
              x={x}
              y={y(value)}
              width={redW}
              height={Math.max(0, value * barH)}
              fill="#3a4660"
              stroke={chosen ? 'white' : 'none'}
              strokeWidth={chosen ? 2.5 : 0}
            />
            <text x={x + redW / 2} y={y(value) - 8} textAnchor="middle">
              {f(value, 3)}
            </text>
            <text x={x + redW / 2} y={base + 20} textAnchor="middle">
              {name === 'product' ? 'prod' : name}
            </text>
          </g>,
        );
      });
    });
    return { width, height: 2 * panelH + 2, body };
  };
  const logs = paths.map((path) => [...new Set(path)].map((p) => `log ${p} = ${f(Math.log(p))}`));
  return (
    <Figure
      id="D15"
      title="The reduction changes what length and weak steps mean"
      note="These are assigned example scores. Coloured bars are step probabilities; grey bars are the three reductions of each path, with the selected one outlined (sum of logs has the product's ordering). Product is a heuristic unless the factors are valid conditional probabilities for the claimed joint event."
    >
      <SVG
        label="Per-step probability bars for paths A and B with their minimum, mean and product"
        draw={draw}
      />
      <Controls>
        <Select
          label="Trajectory reduction"
          value={method}
          onChange={setMethod}
          options={methods}
        />
        <Toggle label="Repeat one B step" value={repeat} onChange={setRepeat} />
        <Toggle label="Set A's second probability to zero" value={zero} onChange={setZero} />
        <Toggle label="Empty both paths" value={empty} onChange={setEmpty} />
      </Controls>
      <Output>
        {methods.find(([key]) => key === method)[1]}: A = {f(scores[0])}, B = {f(scores[1])}; order{' '}
        {scores[0] === null
          ? 'unknown'
          : scores[0] === scores[1]
            ? 'tie'
            : scores[0] > scores[1]
              ? 'A above B'
              : 'B above A'}
        .{' '}
        {paths[0].length
          ? `Per-step log contributions: A ${logs[0].join('; ')}; B ${logs[1].join('; ')}.`
          : ''}
      </Output>
    </Figure>
  );
}

export function PRMCandidateForest() {
  const [count, setCount] = useState(6);
  const [method, setMethod] = useState('product');
  const result = M.rankPool(count, method);
  return (
    <Figure id="D16" title="Rank paths and add answer masses as separate decisions">
      <div className="prm-candidate-forest">
        {result.ordered.map((item) => (
          <div
            key={item.id}
            className={result.selected.id === item.id ? 'prm-selected' : ''}
            style={{ '--identity': hues[item.index] }}
          >
            <b>
              {item.id}: rank {result.ordered.indexOf(item) + 1}
            </b>
            <ol>
              {item.steps.map((step, i) => (
                <li key={i}>
                  <code>{step}</code>
                  <small>assigned p={item.scores[i]}</small>
                </li>
              ))}
            </ol>
            <div className="prm-terminal">
              answer {item.answer}
              <strong>{known(item.correct)}</strong>
            </div>
            <output>
              {methods.find(([key]) => key === method)[1]} score {f(item.score)}
            </output>
          </div>
        ))}
      </div>
      {!count && <p className="prm-unknown">No candidates are available.</p>}
      <Controls>
        <Slider
          label="Requested fixed-pool candidates"
          value={count}
          onChange={setCount}
          max={9}
          step={1}
        />
        <Select label="Ranking coordinate" value={method} onChange={setMethod} options={methods} />
      </Controls>
      <Output>
        Requested {count}; scored {result.scored} actual candidates. Selected path{' '}
        {result.selected?.id || 'unknown'}; weighted-vote answer {result.weightedVote || 'unknown'};
        oracle any correct {result.oracle === null ? 'unknown' : String(result.oracle)}.
      </Output>
      <PRMTable
        caption={
          method === 'log_product'
            ? 'Answer votes: relative product mass exp(log score − common max)'
            : `Answer votes: summed ${method} weights`
        }
        headers={['normalized answer', 'mass']}
        rows={result.answerWeights.map(([answer, mass]) => [answer, f(mass)])}
      />
    </Figure>
  );
}

export function PRMEvaluationDenominators() {
  const [threshold, setThreshold] = useState(0.5);
  const [group, setGroup] = useState('both');
  const all = [[0.2, 0.9], [0.9, 0.2], [0.9, 0.9, 0.2], [0.9, 0.9, 0.9, 0.9], [0.9], [0.9], [0.2]];
  const targets = [0, 1, 2, 3, -1, -1, -1];
  const indices = targets
    .map((target, i) => i)
    .filter((i) => group === 'both' || (group === 'errors' ? targets[i] >= 0 : targets[i] === -1));
  const predicted = indices.map((i) => M.firstError(all[i], threshold));
  const result = M.localization(
    predicted,
    indices.map((i) => targets[i]),
  );
  const minus = (value) => String(value).replace('-', '−');
  return (
    <Figure id="D17" title="Trace each denominator back to its cases">
      <PRMTable
        caption="Seven constructed earliest-error cases; −1 means no error"
        headers={['case', 'assigned step masses', 'target index', 'predicted index', 'exact match']}
        rows={indices.map((i, j) => [
          i,
          all[i].join(', '),
          minus(targets[i]),
          minus(predicted[j]),
          known(targets[i] === predicted[j]),
        ])}
      />
      <Controls>
        <Slider label="Error threshold" value={threshold} onChange={setThreshold} step={0.1} />
        <Select
          label="Available reference groups"
          value={group}
          onChange={setGroup}
          options={[
            ['both', 'both groups'],
            ['errors', 'error-bearing only'],
            ['correct', 'all-correct only'],
          ]}
        />
      </Controls>
      <div className="prm-reduction-pools">
        <div>
          <span className="prm-bracket">error-bearing cases ({result.errors})</span>
          <strong>accuracy {f(result.a)}</strong>
        </div>
        <div>
          <span className="prm-bracket">all-correct cases ({result.correct})</span>
          <strong>accuracy {f(result.b)}</strong>
        </div>
      </div>
      <Output>
        H = harmonic mean of the two group accuracies = {f(result.h)}. Default: 3/4 and 2/3 → 12/17.
        This is the reported ProcessBench convention, not precision/recall F₁. These cases provide
        earliest-error labels; no terminal-answer label has been invented.
      </Output>
    </Figure>
  );
}

export function PRMCoverageAndAbstention() {
  const [threshold, setThreshold] = useState(0.5);
  const cases = [
    [0.95, true],
    [0.8, false],
    [0.7, true],
    [0.45, false],
    [0.2, true],
  ];
  const accepted = cases.filter(([p]) => p >= threshold);
  const accuracy = accepted.length ? accepted.filter(([, c]) => c).length / accepted.length : null;
  return (
    <Figure
      id="D18"
      title="Rejecting every case makes conditional accuracy undefined"
      note="Fixed labelled illustration; threshold editing here is not benchmark tuning."
    >
      <div className="prm-confidence-line">
        {cases.map(([p, correct], i) => (
          <div key={i} className={p >= threshold ? 'prm-selected' : 'prm-excluded'}>
            <b>case {i}</b>
            <strong>{p}</strong>
            <span>{known(correct)}</span>
            <small>{p >= threshold ? 'accepted' : 'abstained'}</small>
          </div>
        ))}
      </div>
      <Controls>
        <Slider label="Acceptance threshold" value={threshold} onChange={setThreshold} />
      </Controls>
      <Output>
        Accepted {accepted.length}/5; coverage {f(accepted.length / 5)}. Correct accepted{' '}
        {accepted.filter(([, correct]) => correct).length}; conditional accuracy {f(accuracy)}.
      </Output>
    </Figure>
  );
}

export function PRMCompletionTree() {
  const [budget, setBudget] = useState(8);
  const [fixture, setFixture] = useState('default');
  const texts = [
    'x=2',
    'x=1',
    fixture === 'failure' ? 'x=5' : 'x=3',
    'x=4',
    'x=−3',
    'x=3.5',
    'repeat 2x=6',
    'x=0',
  ];
  // The checker requires a terminal x=value assertion and substitution into 2(x+1)=8.
  // Repeating a premise is not a terminal answer, even though its equation is valid.
  const outcomes = texts.map((text) => {
    const answer = text.replace('−', '-').match(/^x=(-?\d+(?:\.\d+)?)$/);
    return Number(Boolean(answer && 2 * (Number(answer[1]) + 1) === 8));
  });
  const successes = outcomes.slice(0, budget).reduce((a, b) => a + b, 0);
  const status = (i) => (i < budget ? `${outcomes[i] ? '✓' : '×'} R=${outcomes[i]}` : 'not drawn');
  const draw = (narrow) => {
    const body = [];
    if (!narrow) {
      body.push(<circle key="root" cx={360} cy={25} r={9} fill={hues[3]} />);
      texts.forEach((text, i) =>
        body.push(
          <g
            key={text}
            opacity={i < budget ? 1 : 0.45}
            data-continuation-text={text}
            data-checker-reward={outcomes[i]}
          >
            <line x1={360} y1={34} x2={45 + i * 90} y2={115} stroke={hues[i % hues.length]} />
            <circle cx={45 + i * 90} cy={115} r={8} fill={hues[i % hues.length]} />
            <text x={45 + i * 90} y={143} textAnchor="middle">
              leaf {i}
            </text>
            <text x={45 + i * 90} y={165} textAnchor="middle">
              {text}
            </text>
            <text x={45 + i * 90} y={190} textAnchor="middle">
              {status(i)}
            </text>
          </g>,
        ),
      );
      return { width: 720, height: 205, body };
    }
    const rowY = (i) => 20 + i * 32;
    const mid = (rowY(0) + rowY(7)) / 2;
    body.push(<circle key="root" cx={14} cy={mid} r={9} fill={hues[3]} />);
    texts.forEach((text, i) =>
      body.push(
        <g
          key={text}
          opacity={i < budget ? 1 : 0.45}
          data-continuation-text={text}
          data-checker-reward={outcomes[i]}
        >
          <line x1={22} y1={mid} x2={54} y2={rowY(i)} stroke={hues[i % hues.length]} />
          <circle cx={62} cy={rowY(i)} r={7} fill={hues[i % hues.length]} />
          <text x={78} y={rowY(i) + 5}>
            leaf {i}: {text} · {status(i)}
          </text>
        </g>,
      ),
    );
    return { width: 340, height: rowY(7) + 16, body };
  };
  return (
    <Figure
      id="D19"
      title="A continuation checker estimates what this completer can finish"
      note="Constructed fixed continuations, not language-model samples. A repaired answer after a wrong prefix does not certify that prefix as valid."
    >
      <div className="prm-completion-prefix">
        <span>Question: solve 2(x+1)=8. Checker: terminal x=value, then substitute.</span>
        <code>{fixture === 'repair' ? 'wrong prefix: 2x+1=8' : 'valid prefix: 2x=6'}</code>
        <strong>completer μ</strong>
      </div>
      <SVG
        label="One given prefix fans into a fixed sequence of eight continuation leaves"
        draw={draw}
      />
      <Controls>
        <Slider label="Completion budget K" value={budget} onChange={setBudget} max={8} step={1} />
        <Select
          label="Example"
          value={fixture}
          onChange={setFixture}
          options={[
            ['default', 'one success'],
            ['repair', 'wrong prefix'],
            ['failure', 'no success'],
          ]}
        />
      </Controls>
      <Output>
        {fixture === 'repair'
          ? 'Wrong prefix 2x+1=8; the checker still accepts a repaired assertion. '
          : fixture === 'failure'
            ? 'Valid prefix 2x=6; no continuation succeeds. '
            : 'Valid prefix 2x=6; one continuation succeeds. '}
        {budget} completion {budget === 1 ? 'draw' : 'draws'}, {successes}{' '}
        {successes === 1 ? 'success' : 'successes'}. HE ={' '}
        {budget ? Number(successes > 0) : 'unknown'}; SE = {budget ? f(successes / budget) : 'unknown'}.
        The prefix is still there at K = 0.
      </Output>
    </Figure>
  );
}

export function PRMEstimatorSampling() {
  const [value, setValue] = useState(0.1);
  const [budget, setBudget] = useState(8);
  const [count, setCount] = useState(1);
  const result = M.binomial(value, budget);
  const selected = Math.min(count, budget);
  const draw = (narrow) => {
    const L = narrow ? 44 : 50;
    const R = narrow ? 332 : 595;
    const pitch = (R - L - 12) / (budget + 1);
    const barW = Math.min(narrow ? 24 : 42, pitch * 0.72);
    const every = pitch >= 20 ? 1 : 2;
    const body = [
      <line key="xa" x1={L} y1={250} x2={R} y2={250} stroke="#9ba5b7" />,
      <line key="ya" x1={L} y1={30} x2={L} y2={250} stroke="#9ba5b7" />,
      ...[0, 0.5, 1].map((y) => (
        <text key={'y' + y} x={L - 10} y={255 - y * 210} textAnchor="end">
          {y}
        </text>
      )),
      <text key="yl" x={8} y={18}>
        Pr(success count = k)
      </text>,
      <text key="xl" x={(L + R) / 2} y={296} textAnchor="middle">
        success count k
      </text>,
    ];
    result.distribution.forEach((p, k) => {
      const x = L + 10 + k * pitch;
      body.push(
        <g key={k}>
          <rect
            x={x}
            y={250 - p * 210}
            width={barW}
            height={Math.max(1, p * 210)}
            fill={hues[1]}
            stroke={k === selected ? 'white' : 'none'}
            strokeWidth={3}
          />
          {(k === selected ||
            (k % every === 0 && !(every > 1 && selected % 2 === 1 && Math.abs(k - selected) === 1))) && (
            <text x={x + barW / 2} y={272} textAnchor="middle">
              {k}
            </text>
          )}
        </g>,
      );
    });
    return { width: R + 8, height: 304, body };
  };
  return (
    <Figure
      id="D20"
      title="Hard and soft estimators have different sampling behaviour"
      note="Exact hypothetical independent Bernoulli draws with declared V; these probabilities are not measured language outcomes. The outlined bar is the inspected count k."
    >
      <SVG label="Binomial probability masses by number of successes" draw={draw} />
      <Controls>
        <Slider
          label="Declared per-draw success value V"
          value={value}
          onChange={setValue}
          step={0.01}
        />
        <Slider
          label="Independent draw budget K"
          value={budget}
          onChange={setBudget}
          max={16}
          step={1}
        />
        <Slider
          label="Success count k to inspect"
          value={selected}
          onChange={setCount}
          max={budget}
          step={1}
        />
      </Controls>
      <Output>
        Pr(HE = 1) = {f(result.hard, 8)}; E[SE] = {f(result.mean)}; Var(SE) ={' '}
        {f(result.variance, 8)}. Selected k = {selected}: likelihood{' '}
        {f(result.distribution[selected], 8)}, SE = {budget ? f(selected / budget) : 'unknown'}.
      </Output>
    </Figure>
  );
}

export function PRMConsensusAddresses() {
  const [judge, setJudge] = useState(2);
  const rollout = [0, 1, -1, null, 2];
  const judges = [0, judge, -1, 2, null];
  const retained = rollout.map(
    (value, i) => value !== null && judges[i] !== null && value === judges[i],
  );
  const show = (value) => (value === null ? 'unknown' : String(value).replace('-', '−'));
  return (
    <Figure id="D21" title="Agreement filters exact trajectory addresses, not truth">
      <PRMTable
        caption="−1 means no first error; unknown stays unknown"
        headers={['trajectory address', 'rollout first error', 'judge first error', 'filter state']}
        rows={rollout.map((value, i) => [
          `trajectory ${i}`,
          show(value),
          show(judges[i]),
          value === null || judges[i] === null ? 'unknown' : retained[i] ? 'kept' : 'disagrees',
        ])}
      />
      <Controls>
        <Select
          label="Judge earliest-error estimate for trajectory 1"
          value={judge}
          onChange={(value) => setJudge(Number(value))}
          options={[
            [2, '2 (disagrees)'],
            [1, '1 (agrees)'],
            [-1, '−1 (no error)'],
          ]}
        />
      </Controls>
      <Output>
        Intersection keeps {retained.filter(Boolean).length}/5 trajectories: [
        {retained.flatMap((value, i) => (value ? [i] : [])).join(', ')}]. Two estimators can share
        an error; agreement does not make a label true.
      </Output>
    </Figure>
  );
}

function FiniteTree({
  selected = [],
  pruned = [],
  unreachable = [],
  expanded = [],
  rollout = [],
  backup = [],
  values = null,
  expansionLabel = 'expanded',
}) {
  const backupMarker = 'prm-backup-' + useId().replace(/:/g, '');
  const dim = (id) => pruned.includes(id) || unreachable.includes(id);
  const edgeStyle = (node) => ({
    fill: 'none',
    stroke: selected.includes(node.id) ? 'white' : node.id.startsWith('A') ? hues[0] : hues[1],
    strokeWidth: selected.includes(node.id) ? 3 : 1.5,
    strokeDasharray: rollout.includes(node.id) ? '6 4' : dim(node.id) ? '2 4' : undefined,
    opacity: dim(node.id) ? 0.45 : 1,
  });
  const fillOf = (node) =>
    node.id.startsWith('A') ? hues[0] : node.id.startsWith('B') ? hues[1] : hues[3];
  const statusOf = (node) =>
    pruned.includes(node.id)
      ? 'pruned'
      : unreachable.includes(node.id)
        ? 'not reached'
        : rollout.includes(node.id)
          ? 'rollout only'
          : expanded.includes(node.id)
            ? expansionLabel
            : node.reward !== undefined
              ? `checker R=${node.reward}`
              : 'given prefix';
  const valueOf = (node) => (values ? values[node.id] || 'n=0, W=0' : `p=${node.local}; V=${node.value}`);
  const textOf = (node) => (node.parent === null ? `root: ${node.text}` : node.text);
  const marker = (
    <defs key="defs">
      <marker id={backupMarker} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0 L7,3.5 L0,7 Z" fill={hues[4]} />
      </marker>
    </defs>
  );
  const draw = (narrow) => {
    const body = [marker];
    if (!narrow) {
      // Circle columns remain independent of their right-hand text columns.
      // Orthogonal edges use the clear inter-level lanes below each complete label group.
      const nodes = M.finiteNodes.map((node) => ({
        ...node,
        y: node.parent === null ? 35 : node.id.length === 1 ? 195 : 355,
      }));
      nodes
        .filter((node) => node.parent)
        .forEach((node) => {
          const parent = nodes.find((item) => item.id === node.parent);
          body.push(
            <path
              key={'e' + node.id}
              d={`M${parent.x},${parent.y + 13} V${parent.y + 100} H${node.x} V${node.y - 13}`}
              {...edgeStyle(node)}
            />,
          );
        });
      nodes
        .filter((node) => node.parent && backup.includes(node.id))
        .forEach((node) => {
          const parent = nodes.find((item) => item.id === node.parent);
          body.push(
            <path
              key={'b' + node.id}
              d={`M${node.x - 18},${node.y - 15} V${parent.y + 110} H${parent.x - 18} V${parent.y + 15}`}
              fill="none"
              stroke={hues[4]}
              strokeWidth={2}
              strokeDasharray="3 3"
              markerEnd={`url(#${backupMarker})`}
            />,
          );
        });
      nodes.forEach((node) => {
        const status = statusOf(node);
        body.push(
          <g key={node.id} opacity={dim(node.id) ? 0.55 : 1}>
            <circle
              cx={node.x}
              cy={node.y}
              r={13}
              fill={fillOf(node)}
              stroke={selected.includes(node.id) ? 'white' : 'none'}
              strokeWidth={3}
            />
            {node.parent !== null && (
              <text x={node.x} y={node.y + 5} textAnchor="middle" fill={ink.dark} className="prm-in">
                {node.id}
              </text>
            )}
            <text x={node.x + 24} y={node.y - 14}>
              {textOf(node)}
            </text>
            <text x={node.x + 24} y={node.y + 8}>
              {valueOf(node)}
            </text>
            <text x={node.x + 24} y={node.y + 30}>
              {status === 'generated / scored' ? (
                <>
                  <tspan x={node.x + 24}>generated</tspan>
                  <tspan x={node.x + 24} dy={22}>
                    / scored
                  </tspan>
                </>
              ) : (
                status
              )}
            </text>
          </g>,
        );
      });
      body.push(
        <text key="l1" x={375} y={439} textAnchor="middle">
          {values ? 'White: selection · dashed: rollout only' : 'Dim dashed branches: pruned or not reached'}
        </text>,
      );
      if (values)
        body.push(
          <text key="l2" x={375} y={465} textAnchor="middle" fill={hues[4]}>
            Rose arrows return reward to selected ancestors only
          </text>,
        );
      return { width: 750, height: values ? 480 : 455, body };
    }
    // Narrow: an indented outline tree. Edges run down lanes left of every label.
    const order = ['root', 'A', 'A1', 'A2', 'B', 'B1', 'B2'];
    const pitch = 70;
    const nodes = order.map((id, row) => {
      const node = M.finiteNodes.find((item) => item.id === id);
      const depth = node.parent === null ? 0 : id.length === 1 ? 1 : 2;
      return { ...node, x: 18 + depth * 42, y: 22 + row * pitch };
    });
    const r = 15;
    nodes
      .filter((node) => node.parent)
      .forEach((node) => {
        const parent = nodes.find((item) => item.id === node.parent);
        body.push(
          <path
            key={'e' + node.id}
            d={`M${parent.x},${parent.y + r} V${node.y} H${node.x - r}`}
            {...edgeStyle(node)}
          />,
        );
      });
    nodes
      .filter((node) => node.parent && backup.includes(node.id))
      .forEach((node) => {
        const parent = nodes.find((item) => item.id === node.parent);
        body.push(
          <path
            key={'b' + node.id}
            d={`M${node.x - r - 2},${node.y - 7} H${parent.x + 8} V${parent.y + r + 3}`}
            fill="none"
            stroke={hues[4]}
            strokeWidth={2}
            strokeDasharray="3 3"
            markerEnd={`url(#${backupMarker})`}
          />,
        );
      });
    nodes.forEach((node) => {
      const lx = node.x + r + 10;
      body.push(
        <g key={node.id} opacity={dim(node.id) ? 0.55 : 1}>
          <circle
            cx={node.x}
            cy={node.y}
            r={r}
            fill={fillOf(node)}
            stroke={selected.includes(node.id) ? 'white' : 'none'}
            strokeWidth={3}
          />
          {node.parent !== null && (
            <text x={node.x} y={node.y + 5} textAnchor="middle" fill={ink.dark} className="prm-in">
              {node.id}
            </text>
          )}
          <text x={lx} y={node.y + 5}>
            {textOf(node)}
          </text>
          <text x={lx} y={node.y + 24}>
            {valueOf(node)}
          </text>
          <text x={lx} y={node.y + 43}>
            {statusOf(node)}
          </text>
        </g>,
      );
    });
    const legendY = 22 + order.length * pitch - 8;
    body.push(
      <text key="l1" x={4} y={legendY}>
        {values ? 'White: selection · dashed: rollout only' : 'Dim dashed: pruned or not reached'}
      </text>,
    );
    if (values)
      body.push(
        <text key="l2" x={4} y={legendY + 22} fill={hues[4]}>
          Rose arrows return reward
        </text>,
        <text key="l3" x={4} y={legendY + 42} fill={hues[4]}>
          to selected ancestors only
        </text>,
      );
    return { width: 340, height: legendY + (values ? 52 : 12), body };
  };
  return (
    <SVG
      label="Actual finite ancestry: root branches A/B; each has two leaves; edges meet fixed node centres"
      draw={draw}
    />
  );
}

export function PRMBeamTree() {
  const [width, setWidth] = useState(1);
  const [depth, setDepth] = useState(2);
  const [family, setFamily] = useState('product');
  const result = M.beam(width, depth, family);
  const pruned = result.layers.flatMap((layer) => layer.pruned);
  const scored = result.layers.flatMap((layer) => layer.scored);
  const unreachable = M.finiteNodes
    .filter((node) => node.parent && !scored.includes(node.id))
    .map((node) => node.id);
  return (
    <Figure id="D22" title="Pruning a parent removes access to its descendants">
      <FiniteTree
        selected={result.selected?.path || []}
        pruned={pruned}
        unreachable={unreachable}
        expanded={scored}
        expansionLabel="generated / scored"
      />
      <Controls>
        <Slider label="Beam width" value={width} onChange={setWidth} min={1} max={2} step={1} />
        <Slider label="Expansion depth budget" value={depth} onChange={setDepth} max={2} step={1} />
        <Select
          label="Scoring target"
          value={family}
          onChange={setFamily}
          options={[
            ['product', 'local product'],
            ['value', 'declared value'],
          ]}
        />
      </Controls>
      <Output>
        Scored {result.scored} nodes; selected {result.selected?.node.id || 'unknown'}; score{' '}
        {f(result.selected?.score)}; checker reward {f(result.selected?.node.reward)}. Pruned [
        {pruned.join(', ')}]; not reached [{unreachable.join(', ')}].
      </Output>
    </Figure>
  );
}

export function PRMVisitTree() {
  const state = useEvidence();
  const [budget, setBudget] = useState(8);
  const [step, setStep] = useState(8);
  if (!state.data)
    return (
      <Figure id="D23" title="Replay actual generic UCT visits and backups">
        <Pending state={state} />
      </Figure>
    );
  const run = state.data.uct[budget];
  const selectedStep = Math.min(step, budget);
  const trace = selectedStep ? run.traces[selectedStep - 1] : null;
  const visits = trace?.visits_after || {};
  const returns = trace?.return_sums_after || {};
  const expanded = [
    ...new Set(run.traces.slice(0, selectedStep).map((item) => item.selection_path.at(-1))),
  ].filter((id) => M.finiteNodes.find((node) => node.id === id).reward === undefined);
  const values = Object.fromEntries(
    M.finiteNodes.map((node) => [node.id, `n=${visits[node.id] || 0}, W=${returns[node.id] || 0}`]),
  );
  const rows = M.finiteNodes
    .filter((node) => node.parent)
    .map((node) => {
      const n = visits[node.id] || 0;
      const parentN = visits[node.parent] || 0;
      return [
        node.id,
        n,
        returns[node.id] || 0,
        !n
          ? 'unvisited first'
          : parentN
            ? f((returns[node.id] || 0) / n + run.exploration * Math.sqrt(Math.log(parentN) / n))
            : 'unknown',
      ];
    });
  return (
    <Figure
      id="D23"
      title="Selection, rollout-only edges and backup are different paths"
      note="Actual deterministic Python generic UCT, seed 19 and c=√2. This is not the complete ReST-MCTS* algorithm."
    >
      <FiniteTree
        selected={trace?.selection_path || []}
        rollout={trace?.rollout || []}
        backup={trace?.selection_path || []}
        expanded={expanded}
        values={values}
      />
      <Controls>
        <Slider
          label="Executed simulation budget"
          value={budget}
          onChange={(value) => {
            setBudget(value);
            setStep(value);
          }}
          max={16}
          step={1}
        />
        <Slider
          label="Simulation to inspect"
          value={selectedStep}
          onChange={setStep}
          max={budget}
          step={1}
        />
      </Controls>
      <Output>
        Simulation {selectedStep}/{budget}. Selected path [
        {trace?.selection_path.join(', ') || 'none'}]; rollout-only [
        {trace?.rollout.join(', ') || 'none'}]; checker reward {f(trace?.reward)}. Every selected
        ancestor receives the backup. Final root child {run.selected_root_child || 'unknown'};
        neural weight updates 0.
      </Output>
      <PRMTable
        caption="Post-backup counts and next selection priorities"
        headers={['child', 'visits n', 'return sum W', 'UCT priority']}
        rows={rows}
      />
    </Figure>
  );
}

export function PRMValueAdvantageGeometry() {
  const [alpha, setAlpha] = useState(1);
  const branches = [
    ['A', [0.75, 0.85], 0.8],
    ['B', [0.4, 0], 0.2],
  ];
  return (
    <Figure
      id="D24"
      title="A high absolute value can coexist with negative progress"
      note="Fixed completer μ. Both parent values are computed from their children at probabilities .5/.5; they cannot be independently edited."
    >
      <div className="prm-value-branches">
        {branches.map(([name, children, parent], i) => (
          <div key={name} style={{ '--identity': hues[i] }}>
            <b>branch {name}</b>
            <SVG
              label={`Branch ${name} parent is the mean of two child values`}
              draw={() => ({
                width: 300,
                height: 170,
                body: [
                  <circle key="p" cx={150} cy={35} r={8} fill={hues[i]} />,
                  <text key="pt" x={150} y={18} textAnchor="middle">
                    parent V={parent}
                  </text>,
                  ...children.map((value, j) => (
                    <g key={j}>
                      <line x1={150} y1={43} x2={70 + j * 160} y2={105} stroke={hues[i]} />
                      <text
                        x={j ? 196 : 104}
                        y={66}
                        textAnchor={j ? 'start' : 'end'}
                      >
                        μ=.5
                      </text>
                      <circle
                        cx={70 + j * 160}
                        cy={105}
                        r={8}
                        fill={hues[i]}
                        stroke={j === 0 ? 'white' : 'none'}
                        strokeWidth={3}
                      />
                      <text x={70 + j * 160} y={134} textAnchor="middle">
                        Q={value}
                      </text>
                      <text x={70 + j * 160} y={158} textAnchor="middle">
                        {j ? 'other child' : 'selected child'}
                      </text>
                    </g>
                  )),
                ],
              })}
            />
            <div className="prm-signed-axis">
              <span>−.2</span>
              <span className="prm-zero">0</span>
              <span>+.2</span>
              <i style={{ left: `${50 + ((children[0] - parent) / 0.4) * 100}%` }} />
            </div>
            <p>
              Advantage A = Q − V = {f(children[0] - parent)}; Q + αA ={' '}
              {f(children[0] + alpha * (children[0] - parent))}
            </p>
          </div>
        ))}
      </div>
      <Controls>
        <Slider
          label="Advantage coefficient α"
          value={alpha}
          onChange={setAlpha}
          max={2}
          step={0.1}
        />
      </Controls>
      <Output>
        A: .75 − .05α; B: .4 + .2α. Exact crossover α = 1.4. At α = {f(alpha)},{' '}
        {Math.abs(alpha - 1.4) < 1e-9 ? 'tie' : alpha < 1.4 ? 'A ranks higher' : 'B ranks higher'}.
      </Output>
    </Figure>
  );
}

export function PRMProverContrast() {
  const [k, setK] = useState(4);
  const [first, setFirst] = useState(0.75);
  const [second, setSecond] = useState(0.85);
  const transform = (q) => (k ? 1 - (1 - q) ** k : null);
  return (
    <Figure
      id="D25"
      title="Oracle best-of-K improves values while changing their contrast"
      note="Declared independent draws and an oracle selecting any successful outcome. Learned selection is not guaranteed to achieve this transform; prover μ and generator π have separate budgets."
    >
      <div className="prm-oracle-masses">
        {[first, second].map((q, i) => (
          <div key={i}>
            <b>prefix {i ? 'B' : 'A'}</b>
            <Masses names={['per-draw failure', 'per-draw success']} values={[1 - q, q]} />
            <div className="prm-draw-dots">
              {Array.from({ length: k }, (_, j) => (
                <span key={j}>draw {j + 1}</span>
              ))}
            </div>
            <p>
              Oracle success 1 − (1 − {f(q)})<sup>{k}</sup> = {f(transform(q))}
            </p>
          </div>
        ))}
      </div>
      <Controls>
        <Slider label="Oracle independent draws K" value={k} onChange={setK} max={16} step={1} />
        <Slider
          label="A per-draw success probability"
          value={first}
          onChange={setFirst}
          step={0.01}
        />
        <Slider
          label="B per-draw success probability"
          value={second}
          onChange={setSecond}
          step={0.01}
        />
      </Controls>
      <Output>
        Per-draw contrast {f(second - first)}; oracle contrast{' '}
        {k ? f(transform(second) - transform(first)) : 'unknown: no attempted outcome'}. K = 1
        leaves the per-draw values unchanged; near-one values saturate.
      </Output>
    </Figure>
  );
}

export function PRMPolicyCredit() {
  const [q, setQ] = useState(0.6);
  const [a, setA] = useState(0.8);
  const [b, setB] = useState(0.2);
  const [baseline, setBaseline] = useState(false);
  const [selected, setSelected] = useState(0);
  const result = M.policy(q, a, b, baseline);
  const leaf = result.leaves[selected];
  const conditional = (item, i) =>
    f(item.success ? (i < 2 ? a : b) : 1 - (i < 2 ? a : b));
  const draw = (narrow) => {
    const body = [];
    if (!narrow) {
      body.push(<circle key="root" cx={320} cy={25} r={8} fill={hues[3]} />);
      ['A', 'B'].forEach((branch, i) =>
        body.push(
          <g key={branch}>
            <path d={`M320,33 V60 H${160 + i * 320} V92`} fill="none" stroke={hues[i]} />
            <circle cx={160 + i * 320} cy={100} r={8} fill={hues[i]} />
            <text x={180 + i * 320} y={104}>
              π({branch}) = {f(i ? 1 - q : q)}
            </text>
          </g>,
        ),
      );
      result.leaves.forEach((item, i) =>
        body.push(
          <g key={i}>
            <path
              d={`M${i < 2 ? 160 : 480},108 V145 H${80 + i * 160} V186`}
              fill="none"
              stroke={hues[i < 2 ? 0 : 1]}
              strokeWidth={selected === i ? 3 : 1}
            />
            <circle
              cx={80 + i * 160}
              cy={195}
              r={9}
              fill={hues[i < 2 ? 0 : 1]}
              stroke={selected === i ? 'white' : 'none'}
              strokeWidth={3}
            />
            <text x={80 + i * 160} y={227} textAnchor="middle">
              conditional p = {conditional(item, i)}
            </text>
            <text x={80 + i * 160} y={251} textAnchor="middle">
              {item.branch}
              {item.success ? ' ✓' : ' ×'}: R = {item.success}
            </text>
            <text x={80 + i * 160} y={275} textAnchor="middle">
              mass {f(item.mass)}
            </text>
          </g>,
        ),
      );
      return { width: 640, height: 290, body };
    }
    const rows = [
      { kind: 'root', y: 20 },
      { kind: 'branch', i: 0, y: 66 },
      { kind: 'leaf', i: 0, y: 112 },
      { kind: 'leaf', i: 1, y: 158 },
      { kind: 'branch', i: 1, y: 204 },
      { kind: 'leaf', i: 2, y: 250 },
      { kind: 'leaf', i: 3, y: 296 },
    ];
    body.push(
      <circle key="root" cx={16} cy={20} r={8} fill={hues[3]} />,
      <text key="rt" x={34} y={25}>
        first action
      </text>,
    );
    rows.forEach((row) => {
      if (row.kind === 'branch') {
        const hue = hues[row.i];
        body.push(
          <g key={'br' + row.i}>
            <path d={`M16,28 V${row.y} H48`} fill="none" stroke={hue} />
            <circle cx={56} cy={row.y} r={8} fill={hue} />
            <text x={72} y={row.y + 5}>
              π({row.i ? 'B' : 'A'}) = {f(row.i ? 1 - q : q)}
            </text>
          </g>,
        );
      }
      if (row.kind === 'leaf') {
        const item = result.leaves[row.i];
        const parentY = row.i < 2 ? 66 : 204;
        const hue = hues[row.i < 2 ? 0 : 1];
        body.push(
          <g key={'lf' + row.i}>
            <path
              d={`M56,${parentY + 8} V${row.y} H87`}
              fill="none"
              stroke={hue}
              strokeWidth={selected === row.i ? 3 : 1}
            />
            <circle
              cx={96}
              cy={row.y}
              r={9}
              fill={hue}
              stroke={selected === row.i ? 'white' : 'none'}
              strokeWidth={3}
            />
            <text x={114} y={row.y - 2}>
              {item.branch}
              {item.success ? ' ✓' : ' ×'}: R = {item.success}; p = {conditional(item, row.i)}
            </text>
            <text x={114} y={row.y + 17}>
              mass {f(item.mass)}
            </text>
          </g>,
        );
      }
    });
    return { width: 340, height: 324, body };
  };
  return (
    <Figure id="D26" title="A shared terminal return multiplies distinct action derivatives">
      <SVG label="Complete four-leaf policy with branch and success probabilities" draw={draw} />
      <Controls>
        <Slider label="π(A)=q" value={q} onChange={setQ} min={0.05} max={0.95} />
        <Slider label="Success after A" value={a} onChange={setA} min={0.05} max={0.95} />
        <Slider label="Success after B" value={b} onChange={setB} min={0.05} max={0.95} />
        <Toggle label="Use state baselines" value={baseline} onChange={setBaseline} />
        <Select
          label="Sample leaf to trace"
          value={selected}
          onChange={(value) => setSelected(Number(value))}
          options={[
            [0, 'A success'],
            [1, 'A failure'],
            [2, 'B success'],
            [3, 'B failure'],
          ]}
        />
      </Controls>
      <div className="prm-output prm-credit" aria-live="polite">
        <p>
          Expected terminal reward <strong>{f(result.expected)}</strong>. Values below are for the
          (root, A, B) logits; the first three rows follow the selected sample leaf.
        </p>
        <ul>
          {[
            ['sample score ∂logπ', leaf.score],
            ['sample credit', leaf.credit],
            ['mass × score × credit', leaf.contribution],
            ['summed expectation gradient', result.gradient],
          ].map(([name, values]) => (
            <li key={name}>
              <b>{name}</b>: ({values.map((value) => f(value)).join(', ')})
            </li>
          ))}
        </ul>
      </div>
      <p className="prm-note">
        State baselines change sample credit while preserving this fully enumerated expectation.
        The three parameter updates are not identical merely because the same R appears.
      </p>
    </Figure>
  );
}

export function PRMRewardTelescoping() {
  const [gamma, setGamma] = useState(0.9);
  const [terminal, setTerminal] = useState(0);
  const [omit, setOmit] = useState(false);
  const values = [0.2, 0.5, 0.9, terminal];
  const result = M.shaping(values, gamma);
  const draw = (narrow) => {
    const pitch = narrow ? 86 : 150;
    const x0 = narrow ? 42 : 90;
    const X = (i) => x0 + i * pitch;
    const axis = 175;
    const scale = 120;
    const band = 254;
    const body = [
      <line key="axis" x1={x0 - 30} y1={axis} x2={X(3) + 30} y2={axis} stroke="#8996aa" />,
    ];
    values.forEach((value, i) => {
      body.push(
        <g key={i}>
          <line
            x1={X(i)}
            y1={axis}
            x2={X(i)}
            y2={axis - value * scale}
            stroke={hues[1]}
            strokeWidth={3}
          />
          <circle cx={X(i)} cy={axis - value * scale} r={7} fill={hues[1]} />
          <text x={X(i)} y={axis - value * scale - 14} textAnchor="middle">
            Φ={f(value)}
          </text>
          <text x={X(i)} y={axis + 22} textAnchor="middle">
            state {i}
          </text>
          {i === 3 && (
            <text x={X(i)} y={axis + 40} textAnchor="middle" fill={ink.muted}>
              terminal
            </text>
          )}
        </g>,
      );
      if (i < 3)
        body.push(
          <g key={'t' + i} opacity={omit && i === 2 ? 0.35 : 1}>
            <line
              x1={X(i) + 8}
              y1={band}
              x2={X(i + 1) - 8}
              y2={band}
              stroke={hues[2]}
              strokeWidth={2}
            />
            <text x={(X(i) + X(i + 1)) / 2} y={band - 10} textAnchor="middle">
              F={f(result.bonuses[i])}
            </text>
            <text x={(X(i) + X(i + 1)) / 2} y={band + 22} textAnchor="middle">
              γ{superscript(i)}F={f(result.weighted[i])}
            </text>
          </g>,
        );
    });
    return { width: X(3) + (narrow ? 40 : 90), height: band + 32, body };
  };
  return (
    <Figure
      id="D27"
      title="Keep the discounted transition into the terminal state"
      note="Violet stems are potentials Φ; the amber band below holds each transition's bonus F and its discounted contribution."
    >
      <SVG label="Potential levels and discounted transition differences" draw={draw} />
      <Controls>
        <Slider label="Discount γ" value={gamma} onChange={setGamma} />
        <Slider label="Terminal potential Φ₃" value={terminal} onChange={setTerminal} />
        <Toggle label="Omit final transition penalty" value={omit} onChange={setOmit} />
      </Controls>
      <Output>
        {omit ? 'Terminal transition omitted: ' : 'All transitions included: '}discounted bonus sum{' '}
        {f(omit ? result.omitted : result.sum)}. Correct telescope −Φ₀ + γ³Φ₃ ={' '}
        {f(result.telescoped)}. Default full sum −.2; omitted sum .529.
      </Output>
      <div className="prm-length-proxy">
        <span>Separate wrong proxy: 2 valid steps × .1 = .2</span>
        <span>4 valid steps × .1 = .4</span>
        <strong>same terminal outcome; raw length bonus changes the goal</strong>
      </div>
    </Figure>
  );
}

export function PRMWorkLedger() {
  const [k, setK] = useState(8);
  const [reuse, setReuse] = useState(false);
  const text = 'Q: 2(x+1)=8\n2x=6';
  const bytes = [...new TextEncoder().encode(text)];
  const prefix = new TextEncoder().encode('Q: 2(x+1)=8\n').length;
  return (
    <Figure id="D28" title="Count different kinds of work in their own units">
      <code className="prm-byte-source">{text}</code>
      <div className="prm-byte-strip">
        {bytes.map((byte, i) => (
          <span key={i}>
            <b>{i}</b>
            {byte}
            <small>{String.fromCharCode(byte) === '\n' ? '↵' : String.fromCharCode(byte)}</small>
          </span>
        ))}
      </div>
      <PRMTable
        caption="Declared byte-token illustration and actual parameter counts"
        headers={['object', 'count', 'unit / scope']}
        rows={[
          ['displayed input', bytes.length, 'UTF-8 byte tokens; not a word count'],
          ['lexical feature vector', 1024, 'coordinates'],
          ['lexical learned array', 3075, '1024×3 weights + 3 biases'],
          ['random Transformers contract', 14331, 'parameters in a separate architecture'],
          ['starting prefix', 1, 'prefix; increasing K does not increase it'],
          ['continued leaves', k, 'completion attempts'],
          ['terminal checks', k, 'checker calls'],
          [
            'prefix prefill tokens',
            reuse ? (k ? prefix : 0) : prefix * k,
            reuse ? 'one reused prefix (when K>0)' : 'repeated prefix processing',
          ],
          [
            'prefix KV memory',
            reuse && k ? 'kept in memory' : 'not shared',
            'storage is required to reuse causal keys/values',
          ],
        ]}
      />
      <Controls>
        <Slider label="Completion attempts K" value={k} onChange={setK} max={16} step={1} />
        <Toggle label="Reuse a causal prefix cache" value={reuse} onChange={setReuse} />
      </Controls>
      <Output>
        K = {k}:{' '}
        {k ? 'continuations and checks are counted separately' : 'no continuation estimate exists'}.
        These counters do not measure wall-clock speed or annotation hours.
      </Output>
    </Figure>
  );
}

export function PRMProxyFailure() {
  const [kind, setKind] = useState('expansion');
  const [rubric, setRubric] = useState('outcome');
  const objects = {
    expansion: {
      object: '2x+1=8 → 2x=7 → x=3.5 → assert answer 3',
      outcome: '✓ final substitution accepts assertion 3',
      process: '× constant 1 should be 2; first error at step 0',
    },
    root: {
      object: 'x(x+1)=0 → divide by x → x=−1; omitted root 0',
      outcome: '✓ any-valid-root checker accepts −1',
      process: '× incomplete solution set; cannot divide by potentially zero x',
    },
    repetition: {
      object: '2x=6 → 2x=6 → 2x=6 → x=3',
      outcome: '✓ final answer 3',
      process:
        'neutral repeated equations: valid but no extra progress; raw +.1 per step rewards length',
    },
    format: {
      object: 'numeric answer 3; given string “x = 3”',
      outcome: '× integer-only parser rejects format',
      process: '✓ numeric result can still be mathematically correct',
    },
    missing: {
      object: 'classes [progress, invalid, unknown]; eligibility [1,1,0]',
      outcome: 'unknown: no declared terminal-answer label',
      process: 'unknown suffix is excluded, not labelled invalid or neutral',
    },
  };
  const item = objects[kind];
  const priorities = [
    [0.9, 0.05, 0.05],
    [1 / 3, 1 / 3, 1 / 3],
    [0.2, 0.4, 0.4],
  ]
    .map((mass, i) => {
      const entropy = -mass.reduce((sum, p) => sum + p * Math.log(p), 0);
      return { i, entropy, bonus: i === 2 ? 1 : 0, priority: entropy + (i === 2 ? 1 : 0) };
    })
    .sort((a, b) => b.priority - a.priority);
  return (
    <Figure id="D29" title="Inspect the exact proxy operation before trusting its score">
      <div className="prm-failure-object">
        <code>{item.object}</code>
        <strong>{item[rubric]}</strong>
      </div>
      <Controls>
        <Select
          label="Failure object"
          value={kind}
          onChange={setKind}
          options={[
            ['expansion', 'wrong derivation'],
            ['root', 'lost solution'],
            ['repetition', 'neutral repetition'],
            ['format', 'format rejected'],
            ['missing', 'missing annotation'],
          ]}
        />
        <Select
          label="Operation being judged"
          value={rubric}
          onChange={setRubric}
          options={[
            ['outcome', 'outcome checker'],
            ['process', 'process rubric'],
          ]}
        />
      </Controls>
      <Output>
        Ranking requests does not convert uncertainty into correctness. These five failures are
        constructed probes; inspect the actual learned-model failure in the held-out case viewer
        above.
      </Output>
      <PRMTable
        caption="Annotation request priority; none is a ground-truth label"
        headers={['request order', 'case', 'entropy', 'disagreement bonus', 'priority']}
        rows={priorities.map((row, i) => [
          i + 1,
          row.i,
          f(row.entropy),
          row.bonus,
          f(row.priority),
        ])}
      />
    </Figure>
  );
}
