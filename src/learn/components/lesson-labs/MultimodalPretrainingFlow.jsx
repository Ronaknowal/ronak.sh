import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  FlowLab,
  FlowControls,
  FlowSlider,
  FlowChoice,
  FlowReadout,
  flowNumber as f,
} from './LessonFlow.jsx';
import {
  IMAGES,
  TEXTS,
  BASE_SCORES,
  dot,
  normalize,
  softmax,
  paired,
  alignmentStep,
  positiveSet,
  sigmoidPairs,
  savedForward,
  queryRead,
  qformerMask,
  detailCounts,
} from '../../data/multimodal-pretraining-models.js';
import './multimodal-pretraining-flow.css';

const BLUE = '#60a5fa',
  AMBER = '#e2b55a',
  VIOLET = '#c084fc',
  ROSE = '#f472b6',
  CYAN = '#67d4df';
const identities = [BLUE, ROSE, CYAN];
const digitNames = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const requests = new Map();
function useStudy(name = 'scratch') {
  const [state, setState] = useState({ data: null, error: false }),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    setState({ data: null, error: false });
    const url = `/learn-code/multimodal-pretraining/${name}-study.json`;
    if (!requests.has(url))
      requests.set(
        url,
        fetch(url)
          .then((r) => {
            if (!r.ok) throw new Error('unavailable');
            return r.json();
          })
          .catch((e) => {
            requests.delete(url);
            throw e;
          }),
      );
    requests
      .get(url)
      .then((data) => active && setState({ data, error: false }))
      .catch(() => active && setState({ data: null, error: true }));
    return () => {
      active = false;
    };
  }, [name, attempt]);
  return { ...state, retry: () => retry((n) => n + 1) };
}
function Loading({ state }) {
  return (
    <p role="status">
      {state.error ? (
        <>
          Saved study could not load. <button onClick={state.retry}>Retry saved study</button>
        </>
      ) : (
        'Loading saved study…'
      )}
    </p>
  );
}
function Figure({ name, children, caption }) {
  return (
    <figure className="mmp-figure" data-mmp-figure={name} aria-label={name}>
      {caption && <figcaption>{caption}</figcaption>}
      {children}
    </figure>
  );
}
/* Drawings at the measured column width: one SVG unit is one CSS pixel, so labels keep their size. */
function useGeometry() {
  const ref = useRef(null),
    [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(220, ref.current.clientWidth),
        rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize((p) => (p.width === width && p.rem === rem ? p : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  return { ref, ...size };
}
const labelSize = (width, rem) => Math.max(14, Math.min(0.75 * rem, width / 22));
const textW = (text, px) => String(text).length * 0.6 * px + 2;
function wrapWords(text, maxWidth, px) {
  const lines = [];
  String(text)
    .split(' ')
    .forEach((word) => {
      const last = lines[lines.length - 1];
      if (last !== undefined && textW(`${last} ${word}`, px) <= maxWidth) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    });
  return lines;
}
function Canvas({ label, layout, children, className = '' }) {
  const { ref, width, rem } = useGeometry(),
    fs = labelSize(width, rem),
    g = layout(width, fs),
    h = Math.max(1, Math.ceil(g.height));
  return (
    <div ref={ref} className={`mmp-canvas ${className}`.trim()}>
      <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
        {children({ ...g, width, height: h, fs })}
      </svg>
    </div>
  );
}
function Label({ x, y, anchor = 'start', fill = '#e8e2d6', children, size, weight }) {
  return (
    <text className="mmp-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontSize: size ? `${size}px` : undefined, fontWeight: weight }}>
      {children}
    </text>
  );
}
function Sub({ children }) {
  return (
    <tspan baselineShift="-0.22em" fontSize="0.8em">
      {children}
    </tspan>
  );
}
function Arrow({ x1, y1, x2, y2, colour = '#a59d90', dash, width = 1.8, head = 8 }) {
  const a = Math.atan2(y2 - y1, x2 - x1),
    s = head * 0.55,
    bx = x2 - head * Math.cos(a),
    by = y2 - head * Math.sin(a);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - (head - 1) * Math.cos(a)} y2={y2 - (head - 1) * Math.sin(a)} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
      <path d={`M${x2},${y2} L${bx - s * Math.sin(a)},${by + s * Math.cos(a)} L${bx + s * Math.sin(a)},${by - s * Math.cos(a)} Z`} fill={colour} />
    </g>
  );
}
function Box({ x, y, w, h, lines, fs, stroke = '#6f685e', colour = '#e8e2d6', dash, fill = '#151412' }) {
  const lh = 1.3 * fs,
    first = y + h / 2 - ((lines.length - 1) * lh) / 2 + 0.35 * fs;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth="1.6" strokeDasharray={dash} />
      {lines.map((line, i) => (
        <Label key={i} x={x + w / 2} y={first + i * lh} anchor="middle" fill={colour}>
          {line}
        </Label>
      ))}
    </g>
  );
}
/* A vertical position table: one row per sequence position, so long streams never scroll sideways. */
function PositionTable({ caption, headers, rows }) {
  const id = useId();
  return (
    <div className="mmp-grid-wrap">
    <strong className="mmp-small" id={id}>{caption}</strong>
    <table className="mmp-matrix mmp-positions" aria-labelledby={id}>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row">
                  {cell.text ?? cell}
                </th>
              ) : (
                <td key={j} style={{ '--mmp-hue': cell.hue || AMBER, '--mmp-alpha': cell.hue ? 0.14 : 0, color: cell.hue }}>
                  {cell.text ?? cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
/* A matrix as a table; when the table is wider than its column, each row becomes a labelled card. */
function Grid({ values, rows, columns, label, color = VIOLET, select, chosen, boolean = false, sub, compact = false }) {
  const ref = useRef(null),
    [cards, setCards] = useState(false),
    [digits, setDigits] = useState(3),
    [width, setWidth] = useState(0),
    shape = `${values.length}x${values[0]?.length ?? 0}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    setCards(false);
    setDigits(3);
  }, [width, shape]);
  useLayoutEffect(() => {
    if (cards || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) {
      if (digits > 2 && !boolean) setDigits(2);
      else setCards(true);
    }
  });
  const alpha = (v) => (boolean ? (v ? 0.25 : 0) : 0.04 + Math.min(1, Math.abs(v) / 3) * 0.27),
    text = (v, i, j) => (
      <>
        {boolean ? (v ? '1' : '×') : f(v, cards ? 3 : digits)}
        {sub && <small className="mmp-sub">{sub[i][j]}</small>}
      </>
    ),
    rowName = (i) => rows?.[i] ?? i,
    colName = (j) => columns?.[j] ?? j,
    cell = (v, i, j) =>
      select ? (
        <button onClick={() => select(i, j)} aria-label={`${label}, row ${rowName(i)}, column ${colName(j)}: ${boolean ? (v ? 'permitted' : 'blocked') : f(v, 3)}`}>
          {cards && <small>{colName(j)}</small>}
          {text(v, i, j)}
        </button>
      ) : (
        <>
          {cards && <small>{colName(j)}</small>}
          {text(v, i, j)}
        </>
      );
  return (
    <div className="mmp-grid-wrap" ref={ref}>
      <strong className="mmp-small">{label}</strong>
      {cards ? (
        <ul className={`mmp-cards ${compact ? 'mmp-cards-compact' : ''}`.trim()} aria-label={label}>
          {values.map((row, i) => (
            <li key={i}>
              <strong>row {rowName(i)}</strong>
              <span>
                {row.map((v, j) => (
                  <span key={j} className={`mmp-card-cell ${chosen?.[0] === i && chosen?.[1] === j ? 'mmp-chosen' : ''}`} style={{ '--mmp-hue': color, '--mmp-alpha': alpha(v) }}>
                    {cell(v, i, j)}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <table className="mmp-matrix">
          <thead>
            <tr>
              <th scope="col">
                <span className="mmp-sr">row ↓, column →</span>
              </th>
              {values[0]?.map((_, j) => (
                <th key={j} scope="col">
                  {colName(j)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((row, i) => (
              <tr key={i}>
                <th scope="row">{rowName(i)}</th>
                {row.map((v, j) => (
                  <td key={j} style={{ '--mmp-hue': color, '--mmp-alpha': alpha(v) }} className={chosen?.[0] === i && chosen?.[1] === j ? 'mmp-chosen' : ''}>
                    {cell(v, i, j)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
function Pixels({ pixels, selected, onSelect, label = 'Measured 8 by 8 image' }) {
  return (
    <div className="mmp-pixels" role={onSelect ? 'group' : 'img'} aria-label={label}>
      {pixels.map((v, i) =>
        onSelect ? (
          <button
            key={i}
            onClick={() => onSelect(i)}
            aria-label={`Pixel ${Math.floor(i / 8)}, ${i % 8}: ${v}`}
            aria-pressed={selected === i}
            style={{
              background: `rgb(${25 + (v / 16) * 220} ${25 + (v / 16) * 220} ${25 + (v / 16) * 220})`,
            }}
          />
        ) : (
          <span
            key={i}
            style={{
              background: `rgb(${25 + (v / 16) * 220} ${25 + (v / 16) * 220} ${25 + (v / 16) * 220})`,
            }}
          />
        ),
      )}
    </div>
  );
}
function Bars({
  values,
  labels,
  max = Math.max(1, ...values.map(Math.abs)),
  color = VIOLET,
  suffix = '',
}) {
  const signed = values.some((v) => v < 0);
  return (
    <div className="mmp-bars">
      {values.map((v, i) => (
        <div className="mmp-bar" key={i}>
          <span>{labels[i]}</span>
          <div className={`mmp-bar-track ${signed ? 'mmp-signed' : ''}`}>
            <i
              style={{
                width: `${(Math.abs(v) / max) * (signed ? 50 : 100)}%`,
                marginLeft: signed ? `${v < 0 ? 50 - (Math.abs(v) / max) * 50 : 50}%` : 0,
                background: color,
              }}
            />
          </div>
          <output>
            {f(v, 3)}
            {suffix}
          </output>
        </div>
      ))}
    </div>
  );
}
function Tokens({ label, words, colors = [], labels = [] }) {
  return (
    <div className="mmp-token-lane">
      <strong>{label}</strong>
      <div className="mmp-tokens">
        {words.map((w, i) => (
          <div className="mmp-token" key={i} style={{ '--mmp-hue': colors[i] || AMBER }}>
            <small>{labels[i] ?? `pos ${i}`}</small>
            <span>{w}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function MatrixEditor({ scores, setScores, selected, setSelected, children, readout, after, sub, subLabel, readoutFirst = false }) {
  return (
    <>
      <Grid
        label={sub ? `S: image rows × caption columns · pink: ${subLabel}` : 'S: image rows × caption columns'}
        values={scores}
        rows={['A', 'B', 'C']}
        columns={['a', 'b', 'c']}
        chosen={selected}
        select={(i, j) => setSelected([i, j])}
        sub={sub}
      />
      {after}
      {readoutFirst && readout}
      <FlowControls>
        <FlowSlider
          name={`Score S[${selected.join(',')}]`}
          value={scores[selected[0]][selected[1]]}
          min={-8}
          max={8}
          step={0.1}
          onChange={(v) =>
            setScores(
              scores.map((r, i) =>
                r.map((x, j) => (i === selected[0] && j === selected[1] ? v : x)),
              ),
            )
          }
        />
        <button onClick={() => setScores(BASE_SCORES.map((r) => [...r]))}>Reset scores</button>
        <button onClick={() => setScores(BASE_SCORES.map((r) => r.map(() => 0)))}>
          Equal scores
        </button>
        {children}
      </FlowControls>
      {!readoutFirst && readout}
    </>
  );
}
function useScores() {
  const [scores, setScores] = useState(BASE_SCORES),
    [selected, setSelected] = useState([0, 0]);
  return { scores, setScores, selected, setSelected, p: paired(scores) };
}

export function PairedArchive() {
  const state = useStudy();
  if (!state.data) return <Loading state={state} />;
  const d = state.data,
    rows = [0, 20, 40];
  return (
    <Figure
      name="01 Paired archive"
      caption="Real optical-digit measurements. Captions are written from the dataset's class labels; these are not natural-image web captions."
    >
      <div className="mmp-archive">
        {rows.map((r, i) => {
          const source = d.final.assessment.source_ids[r],
            label = d.data.labels[source];
          return (
            <div key={r} style={{ '--mmp-hue': identities[i] }}>
              <small>
                pair {String.fromCharCode(65 + i)} · source {source}
              </small>
              <Pixels pixels={d.assessment_pixels[r]} label={`Source ${source}: digit ${label}`} />
              <div className="mmp-pair-line">↕ paired supervision</div>
              <strong>“digit {digitNames[label]}”</strong>
              <small>class {label} ≠ source ID</small>
            </div>
          );
        })}
      </div>
    </Figure>
  );
}
export function OutputInterfaces() {
  return (
    <Figure
      name="02 Three output interfaces"
      caption="The same visual evidence can feed different output objects; a matching score alone does not generate text or pixels."
    >
      <div className="mmp-output-types">
        <div>
          <strong>Retrieve</strong>
          <Bars
            values={[0.8, 0.15, 0.05]}
            labels={['seven · rank 1', 'one · rank 2', 'nine · rank 3']}
            color={BLUE}
          />
          <small>Illustrative ranking over candidates</small>
        </div>
        <div>
          <strong>Answer</strong>
          <Tokens label="next IDs → words" words={['It', 'is', 'seven', 'EOS']} />
          <small>Autoregressive text decoder required</small>
        </div>
        <div>
          <strong>Draw</strong>
          <Grid
            label="Image code grid (constructed)"
            values={[
              [6, 7],
              [8, 9],
            ]}
            color={CYAN}
          />
          <div className="mmp-arrow">↓ image decoder → pixels</div>
        </div>
      </div>
    </Figure>
  );
}
const patchValues = (pixels, k) => {
  const r = Math.floor(k / 4) * 2,
    c = (k % 4) * 2;
  return [pixels[r * 8 + c], pixels[r * 8 + c + 1], pixels[(r + 1) * 8 + c], pixels[(r + 1) * 8 + c + 1]];
};
function PatchImage({ pixels, patch, setPatch }) {
  return (
    <Canvas
      label={`Eight by eight digit divided into sixteen two by two patches; patch ${patch} is outlined and its values are ${patchValues(pixels, patch).join(', ')}. Select a patch to change it.`}
      layout={(W, fs) => {
        const lh = 1.3 * fs,
          img = Math.min(W * 0.6, 12 * fs),
          lines = textW(`8 × 8 pixels · 4 × 4 patches · patch 15 values: 16, 16, 16, 16`, fs) < W - fs
            ? [`8 × 8 pixels · 4 × 4 patches · patch ${patch} values: ${patchValues(pixels, patch).join(', ')}`]
            : ['8 × 8 pixels · 4 × 4 patches', `patch ${patch} values: ${patchValues(pixels, patch).join(', ')}`];
        return { lh, img, ix: (W - img) / 2, iy: 0.3 * fs, lines, height: 0.3 * fs + img + 0.6 * fs + lines.length * lh };
      }}
    >
      {(g) => {
        const px = g.img / 8,
          pr = Math.floor(patch / 4),
          pc = patch % 4;
        return (
          <>
            {pixels.map((v, i) => (
              <rect key={i} x={g.ix + (i % 8) * px} y={g.iy + Math.floor(i / 8) * px} width={px + 0.5} height={px + 0.5} fill={`rgb(${25 + (v / 16) * 220} ${25 + (v / 16) * 220} ${25 + (v / 16) * 220})`} />
            ))}
            {[1, 2, 3].map((k) => (
              <g key={k}>
                <line x1={g.ix + k * 2 * px} x2={g.ix + k * 2 * px} y1={g.iy} y2={g.iy + g.img} stroke="#60a5fa" strokeWidth="1.2" opacity="0.8" />
                <line y1={g.iy + k * 2 * px} y2={g.iy + k * 2 * px} x1={g.ix} x2={g.ix + g.img} stroke="#60a5fa" strokeWidth="1.2" opacity="0.8" />
              </g>
            ))}
            <rect x={g.ix} y={g.iy} width={g.img} height={g.img} fill="none" stroke="#68625a" />
            <rect x={g.ix + pc * 2 * px + 1.5} y={g.iy + pr * 2 * px + 1.5} width={2 * px - 3} height={2 * px - 3} fill="none" stroke={ROSE} strokeWidth="3" />
            {Array.from({ length: 16 }, (_, k) => (
              <rect
                key={k}
                className="mmp-hit"
                x={g.ix + (k % 4) * 2 * px}
                y={g.iy + Math.floor(k / 4) * 2 * px}
                width={2 * px}
                height={2 * px}
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-pressed={k === patch}
                aria-label={`Select patch ${k}`}
                onClick={() => setPatch(k)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPatch(k);
                  }
                }}
              />
            ))}
            {g.lines.map((line, i) => (
              <Label key={i} x={g.width / 2} anchor="middle" y={g.iy + g.img + 1.2 * g.fs + i * g.lh} fill={i === g.lines.length - 1 ? ROSE : '#e8e2d6'}>
                {line}
              </Label>
            ))}
          </>
        );
      }}
    </Canvas>
  );
}
function PatchRows({ patch }) {
  return (
    <Canvas
      label={`The selected patch's four values pass through patch projection, position and encoder, becoming row h${patch} in a stack of 17 rows (CLS plus 16 patch rows). The stack is either pooled to one vector for a shared embedding or kept as 16 rows for a language-model connector.`}
      layout={(W, fs) => {
        const lh = 1.3 * fs,
          encW = Math.min(W - 0.4 * fs, 18 * fs),
          encLines = wrapWords('patch projection + position → encoder', encW - fs, fs),
          encH = encLines.length * lh + 0.7 * fs,
          encY = 1.6 * fs,
          headY = encY + encH + 2.6 * fs,
          rowH = 1.4 * fs,
          labW = textW('CLS', fs) + 0.4 * fs,
          cw = Math.min(1.5 * fs, (Math.min(W, 16 * fs) - labW) / 8),
          slabW = labW + 8 * cw,
          sx = (W - slabW) / 2 + labW,
          sy = headY + 0.6 * fs,
          slabBottom = sy + 17 * rowH,
          branchY = slabBottom + 2.4 * fs,
          bw = (W - 0.8 * fs) / 2,
          bLines = [
            wrapWords('pool or CLS → 1 × dᵥ → projection → shared width d', bw - fs, fs),
            wrapWords('keep 16 × dᵥ rows → connector → language model', bw - fs, fs),
          ],
          bh = Math.max(...bLines.map((l) => l.length)) * lh + 0.7 * fs;
        return { lh, encW, encLines, encH, encX: (W - encW) / 2, encY, headY, rowH, cw, sx, sy, slabBottom, branchY, bw, bLines, bh, height: branchY + bh + 0.4 * fs };
      }}
    >
      {(g) => (
        <>
          <Arrow x1={g.width / 2} y1={0} x2={g.width / 2} y2={g.encY - 2} />
          <Box x={g.encX} y={g.encY} w={g.encW} h={g.encH} lines={g.encLines} fs={g.fs} stroke="#527394" colour="#a9d1ff" />
          <Arrow x1={g.width / 2} y1={g.encY + g.encH} x2={g.width / 2} y2={g.headY - 1.2 * g.fs} />
          <Label x={g.sx + 4 * g.cw} y={g.headY} anchor="middle">
            17 rows × d<Sub>v</Sub> channels
          </Label>
          {Array.from({ length: 17 }, (_, r) => {
            const y = g.sy + r * g.rowH,
              isCls = r === 0,
              isSel = r === patch + 1;
            return (
              <g key={r}>
                <Label x={g.sx - 0.3 * g.fs} y={y + g.rowH / 2 + 0.35 * g.fs} anchor="end" fill={isSel ? BLUE : isCls ? VIOLET : '#a59d90'}>
                  {isCls ? 'CLS' : `h${r - 1}`}
                </Label>
                {Array.from({ length: 8 }, (_, c) => (
                  <rect key={c} x={g.sx + c * g.cw} y={y + 1} width={g.cw - 2} height={g.rowH - 2} fill={isSel ? 'rgba(96,165,250,.55)' : isCls ? 'rgba(192,132,252,.35)' : '#26231f'} />
                ))}
              </g>
            );
          })}
          <rect x={g.sx - 1} y={g.sy + (patch + 1) * g.rowH - 1} width={8 * g.cw + 1} height={g.rowH + 1} fill="none" stroke={BLUE} strokeWidth="2" />
          {[0, 1].map((k) => (
            <g key={k}>
              <Arrow x1={g.sx + (k ? 6 : 2) * g.cw} y1={g.slabBottom + 0.2 * g.fs} x2={0.2 * g.fs + k * (g.bw + 0.4 * g.fs) + g.bw / 2} y2={g.branchY - 2} />
              <Box x={0.2 * g.fs + k * (g.bw + 0.4 * g.fs)} y={g.branchY} w={g.bw} h={g.bh} lines={g.bLines[k]} fs={g.fs} stroke={k ? AMBER : BLUE} colour={k ? AMBER : '#a9d1ff'} />
            </g>
          ))}
        </>
      )}
    </Canvas>
  );
}
export function FeatureAnatomy() {
  const state = useStudy(),
    [patch, setPatch] = useState(5);
  if (!state.data) return <Loading state={state} />;
  const pixels = state.data.assessment_pixels[0],
    r = Math.floor(patch / 4) * 2,
    c = (patch % 4) * 2;
  return (
    <FlowLab label="Trace one patch into feature rows">
      <Figure
        name="03 Spatial feature anatomy"
        caption="Pixel values are measured. Select a patch on the image. The encoder rows show shapes, not invented learned values: CLS is the extra summary row, and the selected patch's row is outlined."
      >
        <PatchImage pixels={pixels} patch={patch} setPatch={setPatch} />
        <FlowReadout>
          Patch {patch} begins at pixel ({r}, {c}) and becomes row h{patch}. Spatial position is not a feature-channel index; pooling
          discards the explicit row list.
        </FlowReadout>
        <FlowControls>
          <FlowSlider name="Patch index" value={patch} min={0} max={15} step={1} onChange={setPatch} />
          <button onClick={() => setPatch(5)}>Reset patch</button>
        </FlowControls>
        <PatchRows patch={patch} />
      </Figure>
    </FlowLab>
  );
}
export function DualEncoder() {
  const state = useStudy(),
    d = state.data,
    picks = [0, 20, 40],
    thumbs = d ? picks.map((r) => d.assessment_pixels[r]) : null,
    labels = d ? picks.map((r) => d.data.labels[d.final.assessment.source_ids[r]]) : [null, null, null];
  const captionNames = labels.map((l, i) => `${'abc'[i]} = “digit ${l === null ? '…' : digitNames[l]}”`).join(', ');
  return (
    <Figure
      name="Dual encoder towers"
      caption={`Images A, B, C and captions ${captionNames} are archive pairs from the first figure. The hand calculations that follow use stipulated two-dimensional vectors, not these encoders' outputs.`}
    >
      <Canvas
        label="Dual encoder: images A, B, C pass through image encoder, projection W sub I and L2 normalization to unit vectors u A, u B, u C; captions a, b, c pass through text encoder, projection W sub T and normalization to v a, v b, v c; both meet in the 3 by 3 score matrix S with scale s, diagonal outlined as the given pairs; dashed gradient routes return from the matrix into both encoders."
        layout={(W, fs) => {
          const lh = 1.3 * fs,
            m = 1.4 * fs,
            gap = 0.9 * fs,
            colW = (W - 2 * m - gap) / 2,
            xs = [m, m + colW + gap],
            t = Math.min((colW - 1.2 * fs) / 3, 3.4 * fs),
            boxH = (n) => n * lh + 0.7 * fs,
            enc = [wrapWords('image encoder', colW - fs, fs), wrapWords('text encoder', colW - fs, fs)],
            norm = wrapWords('L2 normalize', colW - fs, fs);
          let y = 0.3 * fs;
          const inputY = y;
          y += t + lh + 0.2 * fs;
          const encY = y + 1.4 * fs,
            encH = boxH(Math.max(enc[0].length, enc[1].length));
          const projY = encY + encH + 1.4 * fs,
            projH = boxH(2);
          const normY = projY + projH + 1.4 * fs,
            normH = boxH(norm.length);
          const vecY = normY + normH + 1.4 * fs,
            vecH = 1.7 * fs;
          const c = Math.min(2.6 * fs, (W - 2 * m - 6 * fs) / 3),
            colLabY = vecY + vecH + 2.6 * fs,
            my = colLabY + 0.6 * fs,
            mx = W / 2 - 1.5 * c + fs,
            myB = my + 3 * c,
            notes = [
              ...wrapWords('outlined diagonal = given pairs', W - 2 * m, fs).map((t) => [t, '#e8e2d6']),
              ...wrapWords('dashed: gradients flow back into both towers', W - 2 * m, fs).map((t) => [t, AMBER]),
            ];
          return { lh, m, colW, xs, t, inputY, enc, norm, encY, encH, projY, projH, normY, normH, vecY, vecH, c, colLabY, my, mx, myB, notes, height: myB + 2.2 * fs + (notes.length + 1.4) * lh };
        }}
      >
        {(g) => {
          const { fs } = g,
            mid = (k) => g.xs[k] + g.colW / 2,
            slot = (k, i) => g.xs[k] + 0.6 * fs + i * (g.t + (g.colW - 1.2 * fs - 3 * g.t) / 2),
            px = g.t / 8,
            letters = [['A', 'B', 'C'], ['a', 'b', 'c']],
            dash = '7 5',
            routeY = g.myB + 0.7 * fs,
            encMid = g.encY + g.encH / 2;
          return (
            <>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  {thumbs
                    ? thumbs[i].map((v, p) => (
                        <rect key={p} x={slot(0, i) + (p % 8) * px} y={g.inputY + Math.floor(p / 8) * px} width={px + 0.4} height={px + 0.4} fill={`rgb(${25 + (v / 16) * 220} ${25 + (v / 16) * 220} ${25 + (v / 16) * 220})`} />
                      ))
                    : null}
                  <rect x={slot(0, i)} y={g.inputY} width={g.t} height={g.t} fill="none" stroke={identities[i]} strokeWidth="2" />
                  <Label x={slot(0, i) + g.t / 2} y={g.inputY + g.t + 1.05 * fs} anchor="middle" fill={identities[i]}>
                    {letters[0][i]}
                  </Label>
                  <rect x={slot(1, i)} y={g.inputY} width={g.t} height={g.t} rx="4" fill="#151412" stroke={identities[i]} strokeWidth="2" />
                  <Label x={slot(1, i) + g.t / 2} y={g.inputY + g.t / 2 + 0.35 * fs} anchor="middle" fill={identities[i]}>
                    {labels[i] === null ? '…' : labels.every((l) => l !== null && textW(`“${digitNames[l]}”`, fs) < g.t - 4) ? `“${digitNames[labels[i]]}”` : `“${labels[i]}”`}
                  </Label>
                  <Label x={slot(1, i) + g.t / 2} y={g.inputY + g.t + 1.05 * fs} anchor="middle" fill={identities[i]}>
                    {letters[1][i]}
                  </Label>
                </g>
              ))}
              {[0, 1].map((k) => (
                <g key={k}>
                  <Arrow x1={mid(k)} y1={g.inputY + g.t + 1.4 * fs} x2={mid(k)} y2={g.encY - 2} />
                  <Box x={g.xs[k]} y={g.encY} w={g.colW} h={g.encH} lines={g.enc[k]} fs={fs} stroke={k ? AMBER : BLUE} colour={k ? AMBER : '#a9d1ff'} />
                  <Arrow x1={mid(k)} y1={g.encY + g.encH} x2={mid(k)} y2={g.projY - 2} />
                  <rect x={g.xs[k]} y={g.projY} width={g.colW} height={g.projH} rx="4" fill="#151412" stroke="#6f685e" strokeWidth="1.6" />
                  <Label x={mid(k)} y={g.projY + 0.35 * fs + g.projH / 2 - g.lh / 2} anchor="middle">
                    projection
                  </Label>
                  <Label x={mid(k)} y={g.projY + 0.35 * fs + g.projH / 2 + g.lh / 2} anchor="middle">
                    W<Sub>{k ? 'T' : 'I'}</Sub>
                  </Label>
                  <Arrow x1={mid(k)} y1={g.projY + g.projH} x2={mid(k)} y2={g.normY - 2} />
                  <Box x={g.xs[k]} y={g.normY} w={g.colW} h={g.normH} lines={g.norm} fs={fs} />
                  <Arrow x1={mid(k)} y1={g.normY + g.normH} x2={mid(k)} y2={g.vecY - 2} />
                  {[0, 1, 2].map((i) => {
                    const w = (g.colW - 0.6 * fs) / 3,
                      x = g.xs[k] + i * (w + 0.3 * fs);
                    return (
                      <g key={i}>
                        <rect x={x} y={g.vecY} width={w} height={g.vecH} rx="4" fill="#151412" stroke={identities[i]} strokeWidth="1.6" />
                        <Label x={x + w / 2} y={g.vecY + g.vecH / 2 + 0.3 * fs} anchor="middle" fill={identities[i]}>
                          {k ? 'v' : 'u'}
                          <Sub>{letters[k][i]}</Sub>
                        </Label>
                      </g>
                    );
                  })}
                </g>
              ))}
              <Arrow x1={mid(0)} y1={g.vecY + g.vecH + 0.2 * fs} x2={g.mx - 1.4 * fs} y2={g.my - 0.2 * fs} />
              <Arrow x1={mid(1)} y1={g.vecY + g.vecH + 0.2 * fs} x2={g.mx + 3 * g.c + 0.4 * fs} y2={g.colLabY - 0.9 * fs} />
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <Label x={g.mx + (i + 0.5) * g.c} y={g.colLabY} anchor="middle" fill={identities[i]}>
                    v<Sub>{letters[1][i]}</Sub>
                  </Label>
                  <Label x={g.mx - 0.3 * fs} y={g.my + (i + 0.5) * g.c + 0.35 * fs} anchor="end" fill={identities[i]}>
                    u<Sub>{letters[0][i]}</Sub>
                  </Label>
                  {[0, 1, 2].map((j) => (
                    <rect
                      key={j}
                      x={g.mx + j * g.c + 1}
                      y={g.my + i * g.c + 1}
                      width={g.c - 2}
                      height={g.c - 2}
                      fill={i === j ? `color-mix(in srgb, ${identities[i]} 30%, #151412)` : '#211f1b'}
                      stroke={i === j ? identities[i] : '#4a453e'}
                      strokeWidth={i === j ? 3 : 1}
                    />
                  ))}
                </g>
              ))}
              <Label x={W2(g)} y={g.myB + 2.1 * fs} anchor="middle">
                S<Sub>ij</Sub> = s u<Sub>i</Sub>ᵀv<Sub>j</Sub>, scale s &gt; 0
              </Label>
              {g.notes.map((line, i) => (
                <Label key={i} x={W2(g)} y={g.myB + 2.1 * fs + (i + 1.35) * g.lh} anchor="middle" fill={line[1]}>
                  {line[0]}
                </Label>
              ))}
              <path d={`M${g.mx},${routeY} H${0.6 * fs} V${encMid}`} fill="none" stroke={AMBER} strokeWidth="1.8" strokeDasharray={dash} />
              <Arrow x1={0.6 * fs} y1={encMid} x2={g.xs[0] - 1} y2={encMid} colour={AMBER} dash={dash} />
              <path d={`M${g.mx + 3 * g.c},${routeY} H${g.width - 0.6 * fs} V${encMid}`} fill="none" stroke={AMBER} strokeWidth="1.8" strokeDasharray={dash} />
              <Arrow x1={g.width - 0.6 * fs} y1={encMid} x2={g.xs[1] + g.colW + 1} y2={encMid} colour={AMBER} dash={dash} />
            </>
          );
        }}
      </Canvas>
    </Figure>
  );
}
const W2 = (g) => g.width / 2;
export function SharedDirections() {
  const [x, setX] = useState(0.6),
    [y, setY] = useState(0.8),
    v = normalize([x, y]);
  const texts = [TEXTS[0], v, TEXTS[2]];
  return (
    <FlowLab label="Normalize and compare directions">
      <Figure
        name="04 Shared unit directions"
        caption="Stipulated two-dimensional vectors. Image A overlaps text a; image C overlaps text c. The dashed text b direction is editable."
      >
        <svg
          className="mmp-circle"
          viewBox="0 0 400 330"
          role="img"
          aria-label={v ? `Normalized text b ${f(v[0], 3)}, ${f(v[1], 3)}` : 'Text b has no cosine direction at zero norm'}
        >
          <line x1="30" y1="170" x2="370" y2="170" stroke="#777" />
          <line x1="200" y1="48" x2="200" y2="315" stroke="#777" />
          <circle cx="200" cy="170" r="115" fill="none" stroke="#555" />
          {IMAGES.map((a, i) => (
            <g key={i}>
              <line x1="200" y1="170" x2={200 + 115 * a[0]} y2={170 - 115 * a[1]} stroke={BLUE} strokeWidth="5" />
              <text className="mmp-label" x={a[1] ? 200 : 200 + 152 * a[0]} y={a[1] ? 36 : 156} fill={BLUE} textAnchor="middle">
                {['A / a', 'B', 'C / c'][i]}
              </text>
            </g>
          ))}
          {v && (
            <>
              <line x1="200" y1="170" x2={200 + 115 * v[0]} y2={170 - 115 * v[1]} stroke={AMBER} strokeWidth="3" strokeDasharray="6 4" />
              <circle cx={200 + 115 * v[0]} cy={170 - 115 * v[1]} r="6" fill={AMBER} />
              <text className="mmp-label" x="318" y="64" fill={AMBER} textAnchor="middle">
                text b
              </text>
            </>
          )}
        </svg>
        <FlowReadout>
          Raw norm {f(Math.hypot(x, y), 3)}.{' '}
          {v ? 'Scaling both coordinates by the same positive factor preserves direction.' : 'No fallback vector is presented as a cosine direction.'}
        </FlowReadout>
        <FlowControls>
          <FlowSlider name="Raw text b: x" value={x} min={-2} max={2} step={0.1} onChange={setX} />
          <FlowSlider name="Raw text b: y" value={y} min={-2} max={2} step={0.1} onChange={setY} />
          <button
            onClick={() => {
              setX(0);
              setY(0);
            }}
          >
            Zero vector
          </button>
          <button
            onClick={() => {
              setX(0.6);
              setY(0.8);
            }}
          >
            Reset direction
          </button>
        </FlowControls>
        {v ? (
          <Grid label="2 × cosine: image rows / text columns" rows={['A', 'B', 'C']} columns={['a', 'b', 'c']} values={IMAGES.map((a) => texts.map((t) => 2 * dot(a, t)))} />
        ) : (
          <p role="status">Zero vector: it has no direction, so no cosine score exists.</p>
        )}
      </Figure>
    </FlowLab>
  );
}
export function PairMatrix() {
  const s = useScores(),
    i = s.selected[0];
  return (
    <FlowLab label="Inspect a paired score row and both directional losses">
      <Figure name="05 Pair scores, row probabilities and two directional reductions">
        <MatrixEditor
          {...s}
          readoutFirst
          sub={s.p.rowP.map((r) => r.map((v) => `p ${f(v, 3)}`))}
          subLabel="row probability p over the three captions"
          readout={
            <FlowReadout>
          Image {['A', 'B', 'C'][i]}: target probability {f(s.p.rowP[i][i], 4)}, loss {f(s.p.rowLoss[i], 4)} nats; its denominator
          includes all three captions. Targets stay on the diagonal here, so swapping captions alone changes which pairs count as
          correct.
        </FlowReadout>
          }
        >
          <button onClick={() => s.setScores(s.scores.map((r) => [r[2], r[1], r[0]]))}>Swap caption columns only</button>
          <button onClick={() => s.setScores([...s.scores].reverse().map((r) => [...r].reverse()))}>Reverse both paired axes</button>
        </MatrixEditor>
        <div className="mmp-equation">
          ½ × {f(s.p.rowLoss.reduce((a, b) => a + b) / 3, 4)} + ½ × {f(s.p.colLoss.reduce((a, b) => a + b) / 3, 4)} = <strong>{f(s.p.loss, 4)} nats</strong>
        </div>
        <div className="mmp-two mmp-two-keep">
          <div>
            <strong className="mmp-small">Row losses (image → caption)</strong>
            <Bars values={s.p.rowLoss} labels={['A → a', 'B → b', 'C → c']} color={BLUE} />
          </div>
          <div>
            <strong className="mmp-small">Column losses (caption → image)</strong>
            <Bars values={s.p.colLoss} labels={['a → A', 'b → B', 'c → C']} color={AMBER} />
          </div>
        </div>
      </Figure>
    </FlowLab>
  );
}
export function ScoreGradients() {
  const s = useScores(),
    [i, j] = s.selected,
    g = s.p.gradient[i][j];
  return (
    <FlowLab label="Inspect signed score derivatives">
      <Figure name="07 Score credit">
        <MatrixEditor
          {...s}
          readoutFirst
          sub={s.p.gradient.map((r) => r.map((v) => `∂ ${f(v, 3)}`))}
          subLabel="∂L/∂S, negative raises the score under descent"
          readout={
            <FlowReadout>
          Selected cell: ({f(s.p.rowP[i][j], 4)} + {f(s.p.colP[i][j], 4)} − {i === j ? 2 : 0}) / 6 = <strong>{f(g, 5)}</strong>. Update the
          logit by subtracting its derivative times the step size.
        </FlowReadout>
          }
        />
        <strong className="mmp-small">Row {['A', 'B', 'C'][i]} derivatives: left of zero raises a score, right of zero lowers it</strong>
        <Bars
          values={s.p.gradient[i]}
          labels={['a', 'b', 'c'].map((x, k) => `${['A', 'B', 'C'][i]},${x}${k === i ? ' · pair' : ''}`)}
          max={Math.max(0.05, ...s.p.gradient[i].map(Math.abs))}
          color={ROSE}
        />
      </Figure>
    </FlowLab>
  );
}
export function BackwardRoute() {
  const [rate, setRate] = useState(0.05),
    a = alignmentStep(rate);
  return (
    <FlowLab label="Follow an actual two-tower update">
      <Figure name="08 Backward route into both towers" caption="Left: image tower (blue). Right: text tower (amber). Each column follows the dashed gradient route of the dual-encoder drawing from the unit vector back to the projection weights.">
        <div className="mmp-two">
          <div>
            <Grid label="Image ∂L/∂u" values={a.before.du} color={BLUE} />
            <div className="mmp-gradient-arrow">↓ remove radial component; divide by raw norm</div>
            <Grid label="Image ∂L/∂raw" values={a.before.drawU} color={BLUE} />
          </div>
          <div>
            <Grid label="Text ∂L/∂v" values={a.before.dv} color={AMBER} />
            <div className="mmp-gradient-arrow">↓ remove radial component; divide by raw norm</div>
            <Grid label="Text ∂L/∂raw" values={a.before.drawV} color={AMBER} />
          </div>
        </div>
        <div className="mmp-gradient-arrow">↓ outer products with tower inputs → parameter gradients → step</div>
        <FlowReadout>
          Loss before {f(a.before.loss, 6)} → after {f(a.after?.loss, 6)}. Learned log scale updates too.{' '}
          {rate === 0 ? 'Zero step leaves every parameter and loss unchanged.' : 'Both towers receive gradients, including the tower used as candidates.'}
        </FlowReadout>
        <FlowControls>
          <FlowSlider name="SGD step size" value={rate} min={0} max={2} step={0.01} onChange={setRate} />
          <button onClick={() => setRate(0.05)}>Reset step</button>
        </FlowControls>
        <div className="mmp-two">
          <Grid label="Updated image W [out,in]" values={a.wi} color={BLUE} />
          <Grid label="Updated text W [out,in]" values={a.wt} color={AMBER} />
        </div>
      </Figure>
    </FlowLab>
  );
}
export function CandidateClassifier() {
  const state = useStudy(),
    [candidates, setCandidates] = useState([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
    [row, setRow] = useState(0);
  if (!state.data) return <Loading state={state} />;
  const d = state.data,
    result = savedForward(d, d.assessment_pixels[row]),
    scores = candidates.map((i) => result.scores[i]),
    p = scores.length ? softmax(scores) : [];
  return (
    <FlowLab label="Change the candidate set">
      <Figure name="09 Candidate-conditioned classification" caption="Only the ten trained caption templates are offered; no unknown-word embedding is invented.">
        <Pixels pixels={d.assessment_pixels[row]} />
        {candidates.length > 0 && (
          <>
            <p>Text query “digit {digitNames[candidates[0]]}” → top three assessment images</p>
            <div className="mmp-gallery">
              {d.final.assessment.top5_gallery_rows_by_caption[candidates[0]]
                .slice(0, 3)
                .map((r, i) => (
                  <div key={r}>
                    <Pixels pixels={d.assessment_pixels[r]} />
                    <small>
                      Rank {i + 1} · source {d.final.assessment.source_ids[r]}
                    </small>
                  </div>
                ))}
            </div>
          </>
        )}
        <FlowControls>
          <button
            onClick={() => {
              setCandidates([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
              setRow(0);
            }}
          >
            Reset candidates
          </button>
          <FlowSlider
            name="Assessment image row"
            value={row}
            min={0}
            max={199}
            step={1}
            onChange={setRow}
          />
          <button onClick={() => setCandidates([...candidates].reverse())}>
            Reverse candidate order
          </button>
          <button onClick={() => setCandidates([])}>Empty candidates</button>
          <button
            disabled={!candidates.length}
            onClick={() => setCandidates(candidates.slice(0, -1))}
          >
            Remove last candidate
          </button>
          <button
            disabled={candidates.length >= 12}
            onClick={() => setCandidates([...candidates, 7])}
          >
            Add duplicate “digit seven”
          </button>
        </FlowControls>
        <FlowReadout>
          {candidates.length
            ? `${candidates.length} entries share the probability; a duplicate keeps its score but adds a denominator entry.`
            : 'The model still computed the image vector. Candidate selection needs at least one caption.'}
        </FlowReadout>
        <div>
            {candidates.length ? (
              <Bars
                values={p}
                labels={candidates.map(
                  (i, j) => `${j}: digit ${digitNames[i]} · s=${f(scores[j], 2)}`,
                )}
                max={1}
              />
            ) : (
              <p>No candidates: no probability distribution.</p>
            )}
        </div>
      </Figure>
    </FlowLab>
  );
}
export function DatasetGroups() {
  const state = useStudy();
  if (!state.data) return <Loading state={state} />;
  const d = state.data;
  return (
    <Figure
      name="10 Source-grouped study splits"
      caption="UCI optical digits via scikit-learn: 1,797 real images; first 100 unique pixel groups per class kept. Exact pixel groups are formed before splitting. Writer IDs are unavailable."
    >
      <div className="mmp-data-stream">
        <div className="mmp-source-stack">
          {[0, 1, 2].map((i) => (
            <Pixels key={i} pixels={d.assessment_pixels[i]} label={`Kept dataset image ${i}`} />
          ))}
        </div>
        <div className="mmp-arrow">pixel hash → unique source group → seed 17 split</div>
        <div className="mmp-split-lanes">
          {Object.entries(d.data.splits).map(([name, ids], i) => (
            <div key={name} style={{ '--mmp-hue': identities[i] }}>
              <span className="mmp-count-object">
                {Array.from({ length: ids.length / 20 }, (_, j) => (
                  <i key={j} />
                ))}
              </span>
              <strong>
                {name}: {ids.length}
              </strong>
              <small>Each mark = 20 image groups</small>
            </div>
          ))}
        </div>
        <div className="mmp-arrow">class label → written caption “digit seven”</div>
      </div>
    </Figure>
  );
}
function LinePlot({ records, lines, max, label, suffix = '' }) {
  return (
    <div className="mmp-plot">
      <strong className="mmp-small">{label}</strong>
      <Canvas
        label={`${label}. ${lines.map(([key, name]) => `${name}: ${records.map((r) => `${r.step} steps ${f(r[key], 4)}`).join('; ')}`).join('. ')}`}
        layout={(W, fs) => {
          const left = textW(`${f(max / 2, 2)}${suffix}`, fs) + 0.8 * fs,
            right = 1.2 * fs,
            top = 0.8 * fs,
            plotH = Math.max(8 * fs, Math.min(W * 0.42, 14 * fs));
          return { left, right, top, plotH, height: top + plotH + 2.9 * fs };
        }}
      >
        {(g) => {
          const x = (s) => g.left + (s / 400) * (g.width - g.left - g.right),
            y = (v) => g.top + g.plotH - (v / max) * g.plotH;
          return (
            <>
              {[0, 0.5, 1].map((frac) => (
                <g key={frac}>
                  <line x1={g.left} y1={y(frac * max)} x2={g.width - g.right} y2={y(frac * max)} stroke="#444" />
                  <Label x={g.left - 0.4 * g.fs} y={y(frac * max) + 0.35 * g.fs} anchor="end" fill="#bbb5aa">
                    {`${f(frac * max, 2)}${suffix}`}
                  </Label>
                </g>
              ))}
              {[0, 100, 200, 300, 400].map((s) => (
                <Label key={s} x={x(s)} y={g.top + g.plotH + 1.2 * g.fs} anchor="middle" fill="#bbb5aa">
                  {s}
                </Label>
              ))}
              <Label x={(g.left + g.width - g.right) / 2} y={g.top + g.plotH + 2.5 * g.fs} anchor="middle" fill="#bbb5aa">
                optimizer steps
              </Label>
              {lines.map(([key, , color]) => (
                <g key={key}>
                  <polyline points={records.map((r) => `${x(r.step)},${y(r[key])}`).join(' ')} fill="none" stroke={color} strokeWidth="2.5" />
                  {records.map((r) => (
                    <circle key={r.step} cx={x(r.step)} cy={y(r[key])} r="4" fill={color} />
                  ))}
                </g>
              ))}
            </>
          );
        }}
      </Canvas>
    </div>
  );
}
export function AlignmentStudy() {
  const [name, setName] = useState('scratch'),
    loaded = useStudy(name),
    last = useRef(null);
  if (loaded.data) last.current = loaded.data;
  // keep the previous record on screen while the other saved study loads, so nothing jumps
  const state = { ...loaded, data: loaded.data || last.current };
  return (
    <FlowLab label="Inspect executed alignment studies">
      <Figure
        name="11 Measured fit and held-out curves"
        caption="Every point comes from the single saved fit. Fixed duration: 400 steps; final checkpoint reported even when an earlier assessment point was higher."
      >
        {state.data ? (
          <LinePlot records={state.data.logs} lines={[['fixed_fit_loss', 'fixed fit loss', VIOLET]]} max={3} label="Fixed-fit symmetric loss · nats" />
        ) : (
          <Loading state={state} />
        )}
        {state.data && (
          <>
            <LinePlot
              records={state.data.logs}
              lines={[
                ['development_accuracy', 'development', AMBER],
                ['assessment_accuracy', 'assessment', BLUE],
              ]}
              max={1}
              label="Classification accuracy · fraction"
            />
            <div className="mmp-legend">
              <span style={{ color: AMBER }}>● Development</span>
              <span style={{ color: BLUE }}>● Assessment</span>
            </div>
          </>
        )}
        <FlowControls>
          <FlowChoice
            label="Executed model"
            value={name}
            onChange={setName}
            options={[
              ['scratch', 'MLP + mean words'],
              ['library', 'Tiny library CLIP'],
            ]}
          />
        </FlowControls>
        <FlowReadout>
          {state.data
            ? `${state.data.model}; seed 17, AdamW learning rate ${state.data.learning_rate}. Selection loads saved results and performs no training. Retrieval relevance means same class, not one unique image–caption pair.`
            : 'Waiting for the saved record.'}
        </FlowReadout>
        {state.data && (
          <>
            <div className="mmp-equation">Final {state.data.final.assessment.correct} / 200 · pixel-centroid baseline 185 / 200</div>
            <Bars values={state.data.final.assessment.precision_at_5_by_caption} labels={digitNames.map((n) => `digit ${n} · P@5`)} max={1} />
          </>
        )}
      </Figure>
    </FlowLab>
  );
}
export function SavedImageLab() {
  const state = useStudy(),
    [row, setRow] = useState(0),
    [pixel, setPixel] = useState(36),
    [edited, setEdited] = useState(null);
  if (!state.data) return <Loading state={state} />;
  const d = state.data,
    original = d.assessment_pixels[row],
    pixels = edited || original,
    result = savedForward(d, pixels);
  return (
    <FlowLab label="Edit pixels and run the full saved MLP">
      <Figure name="12 Saved-model pixel intervention">
        <div className="mmp-two mmp-two-keep">
          <div>
            <strong>Source image {d.final.assessment.source_ids[row]}</strong>
            <Pixels pixels={original} />
          </div>
          <div>
            <strong>Current input · select a pixel</strong>
            <Pixels pixels={pixels} selected={pixel} onSelect={setPixel} />
          </div>
        </div>
        <strong className="mmp-small mmp-strip-label">pixels/16 → MLP → normalize → image vector (colour = value)</strong>
        <div
          className="mmp-vector-strip"
          aria-label={`Full 32-dimensional image vector: ${result.vector.map((v) => f(v, 4)).join(', ')}`}
        >
          {result.vector.map((v, i) => (
            <span
              key={i}
              title={`channel ${i}: ${v}`}
              style={{
                background: `color-mix(in srgb, ${BLUE} ${20 + Math.abs(v) * 75}%, transparent)`,
              }}
            >
              <i className="mmp-num">{f(v, 2)}</i>
            </span>
          ))}
        </div>
        <FlowControls>
          <FlowSlider
            name="Assessment image row"
            value={row}
            min={0}
            max={199}
            step={1}
            onChange={(v) => {
              setRow(v);
              setEdited(null);
            }}
          />
          <FlowSlider
            name={`Pixel (${Math.floor(pixel / 8)}, ${pixel % 8}) value`}
            value={pixels[pixel]}
            min={0}
            max={16}
            step={1}
            onChange={(v) => setEdited(pixels.map((x, i) => (i === pixel ? v : x)))}
          />
          <button onClick={() => setEdited(Array(64).fill(0))}>Blank image</button>
          <button onClick={() => setEdited([...d.assessment_pixels[(row + 1) % 200]])}>
            Next image
          </button>
          <button
            onClick={() => {
              setEdited(null);
              setPixel(36);
            }}
          >
            Restore
          </button>
        </FlowControls>
        <FlowReadout>
          Top caption: <strong>digit {digitNames[result.predicted]}</strong>. Every saved parameter and caption vector takes part; a
          pixel edit can change the true class, and the image is not relabelled.
        </FlowReadout>
        <Bars
          values={result.scores}
          labels={digitNames.map((n, i) => `${i === result.predicted ? '★ ' : ''}digit ${n}`)}
        />
      </Figure>
    </FlowLab>
  );
}
export function PositiveSets() {
  const [mask, setMask] = useState([
      [true, true, false],
      [true, true, false],
      [false, false, true],
    ]),
    [score, setScore] = useState(1.2),
    s = BASE_SCORES.map((r, i) => r.map((x, j) => (i === 0 && j === 1 ? score : x))),
    loss = positiveSet(s, mask);
  return (
    <FlowLab label="Change which pairings are valid">
      <Figure name="13 More than one valid caption">
        <Grid
          label="Positive sets: 1 valid, × invalid; click to toggle"
          values={mask}
          rows={['A', 'B', 'C']}
          columns={['a', 'b', 'c']}
          boolean
          color={BLUE}
          select={(i, j) =>
            setMask(mask.map((r, k) => r.map((v, l) => (i === k && j === l ? !v : v))))
          }
        />
        <div className="mmp-equation">
          Diagonal CE: {f(paired(s).loss, 4)} · set-mass loss: {loss === null ? '—' : f(loss, 4)}
        </div>
        <FlowReadout>
          {loss === null
            ? 'Invalid objective: every image row and caption column needs a nonempty positive set.'
            : `This loss rewards total probability assigned to each positive set. It does not require equal probability for every positive member. ${loss === 0 ? 'All entries valid makes this objective zero.' : ''}`}
        </FlowReadout>
        <FlowControls>
          <FlowSlider
            name="Score of A with caption b"
            min={-8}
            max={8}
            step={0.1}
            value={score}
            onChange={setScore}
          />
          <button onClick={() => setMask(mask.map((r) => r.map(() => true)))}>All pairs valid</button>
          <button onClick={() => setMask(mask.map((r) => r.map(() => false)))}>No positives</button>
          <button
            onClick={() => {
              setMask([
                [true, true, false],
                [true, true, false],
                [false, false, true],
              ]);
              setScore(1.2);
            }}
          >
            Reset positive sets
          </button>
        </FlowControls>
        <Grid
          label="Scores remain separate from target identity"
          values={s}
          rows={['A', 'B', 'C']}
          columns={['a', 'b', 'c']}
        />
      </Figure>
    </FlowLab>
  );
}
export function SigmoidPairs() {
  const [score, setScore] = useState(2),
    [bias, setBias] = useState(-1),
    [positive, setPositive] = useState(true),
    [other, setOther] = useState(1.2);
  const s = BASE_SCORES.map((r) => [...r]);
  s[0][0] = score;
  s[0][1] = other;
  const mask = [
      [positive, false, false],
      [false, true, false],
      [false, false, true],
    ],
    r = sigmoidPairs(s, mask, bias),
    z = score + bias,
    y = positive ? 1 : -1;
  return (
    <FlowLab label="Inspect independent signed logistic terms">
      <Figure name="14 Pairwise sigmoid learning">
        <Grid
          label="Per-pair softplus terms"
          values={r.terms}
          rows={['A', 'B', 'C']}
          columns={['a', 'b', 'c']}
          chosen={[0, 0]}
        />
        <FlowReadout>
          Selected term {f(r.terms[0][0], 5)}; derivative with respect to its z is{' '}
          {f(-y / (1 + Math.exp(y * z)), 5)}. Editing A,b alone changes the total but leaves this term
          unchanged.
        </FlowReadout>
        <FlowControls>
          <FlowSlider
            name="Selected raw score"
            min={-40}
            max={40}
            step={0.5}
            value={score}
            onChange={setScore}
          />
          <FlowSlider
            name="Shared bias"
            min={-5}
            max={5}
            step={0.1}
            value={bias}
            onChange={setBias}
          />
          <FlowSlider
            name="Other cell A,b raw score"
            min={-8}
            max={8}
            step={0.1}
            value={other}
            onChange={setOther}
          />
          <label className="mmp-check">
            <input type="checkbox" checked={positive} onChange={(e) => setPositive(e.target.checked)} />
            <span>A,a is positive</span>
          </label>
          <button
            onClick={() => {
              setScore(2);
              setBias(-1);
              setPositive(true);
              setOther(1.2);
            }}
          >
            Reset logistic pairs
          </button>
        </FlowControls>
        <div className="mmp-equation">
          A,a: y={y > 0 ? '+1' : '−1'} · z={f(z, 2)} · sigmoid={f(1 / (1 + Math.exp(-z)), 4)}
        </div>
        <div className="mmp-equation">
          Σ nine terms / 3 = <strong>{f(r.loss, 4)}</strong> · an N² mean would be{' '}
          {f(r.loss / 3, 4)}
        </div>
      </Figure>
    </FlowLab>
  );
}
export function VisualProjector() {
  const [count, setCount] = useState(4),
    [width, setWidth] = useState(6),
    [zero, setZero] = useState(false),
    [mlp, setMlp] = useState(false);
  const rows = Array.from({ length: count }, (_, i) => [0.1 * (i + 1), 0.2, -0.1]);
  const weights = Array.from({ length: width }, (_, j) => [0.1 * (j + 1), -0.2, 0.3]);
  const output = rows.map((r) => weights.map((w) => (zero ? 0.05 : dot(r, w) + 0.05)));
  const blocks = [
    { name: 'X', shape: `${count} × 3`, note: 'N × dᵥ', r: count, c: 3, hue: BLUE },
    { name: mlp ? 'W₁ᵀ' : 'Wᵀ', shape: `3 × ${width}`, note: mlp ? 'first map' : 'dᵥ × dₗₘ', r: 3, c: width, hue: zero ? '#8d867b' : AMBER },
    { name: 'Z', shape: `${count} × ${width}`, note: 'N × dₗₘ', r: count, c: width, hue: CYAN },
  ];
  return (
    <FlowLab label="Map continuous features into language width">
      <Figure
        name="15 Visual projector shapes"
        caption="Drawn to scale, one square per number. The projector multiplies every visual row by the same weight matrix: the number of rows N passes through unchanged while the width changes from dᵥ to dₗₘ. Matching widths makes the interface legal; learning must establish useful alignment."
      >
        <Canvas
          label={`X with ${count} rows and 3 columns, times W transpose with 3 rows and ${width} columns, gives Z with ${count} rows and ${width} columns.`}
          layout={(W, fs) => {
            const lh = 1.3 * fs,
              wide = (W - 7 * fs) / 19 >= 0.7 * fs,
              cs = wide ? Math.min(1.4 * fs, (W - 7 * fs) / 19) : Math.min(1.3 * fs, (W - 9 * fs) / 8);
            if (wide) {
              const sym = 2.2 * fs,
                xs = [0.3 * fs];
              xs.push(xs[0] + 3 * cs + sym);
              xs.push(xs[1] + 8 * cs + sym);
              const top = 0.3 * fs;
              return { wide, cs, lh, xs, top, height: top + 6 * cs + 3.6 * lh };
            }
            const ys = [0.3 * fs];
            ys.push(ys[0] + 6 * cs + 1.6 * fs);
            ys.push(ys[1] + 3 * cs + 1.6 * fs);
            return { wide, cs, lh, ys, x0: 0.3 * fs, height: ys[2] + Math.max(6 * cs, 3 * lh) + 0.5 * fs };
          }}
        >
          {(g) => (
            <>
              {blocks.map((b, k) => {
                const x = g.wide ? g.xs[k] : g.x0,
                  y = g.wide ? g.top + (6 * g.cs - b.r * g.cs) / 2 : g.ys[k],
                  lx = g.wide ? x : x + 8 * g.cs + 0.8 * g.fs,
                  ly = g.wide ? g.top + 6 * g.cs + 1.2 * g.fs : y + 0.95 * g.fs;
                return (
                  <g key={k}>
                    {Array.from({ length: b.r }, (_, i) =>
                      Array.from({ length: b.c }, (_, j) => (
                        <rect key={`${i}-${j}`} x={x + j * g.cs} y={y + i * g.cs} width={g.cs - 2} height={g.cs - 2} fill={`color-mix(in srgb, ${b.hue} 28%, #151412)`} stroke={b.hue} strokeWidth="1" strokeDasharray={k === 1 && zero ? '3 2' : undefined} />
                      )),
                    )}
                    {[b.name, b.shape, b.note].map((t, i) => (
                      <Label key={i} x={lx} y={ly + i * g.lh} fill={i ? '#bbb5aa' : b.hue}>
                        {t}
                      </Label>
                    ))}
                    {g.wide && k < 2 && (
                      <Label x={g.xs[k + 1] - 1.1 * g.fs} y={g.top + 3 * g.cs + 0.35 * g.fs} anchor="middle" size={1.2 * g.fs}>
                        {k ? '=' : '×'}
                      </Label>
                    )}
                    {!g.wide && k < 2 && (
                      <Label x={g.x0 + 1.5 * g.cs} y={g.ys[k + 1] - 0.45 * g.fs} anchor="middle" size={1.1 * g.fs}>
                        {k ? '=' : '×'}
                      </Label>
                    )}
                  </g>
                );
              })}
            </>
          )}
        </Canvas>
        <FlowReadout>
          {zero ? 'All outputs equal the bias; no image-dependent variation survives this map.' : 'Distinct image rows remain separate positions.'}{' '}
          {mlp ? 'LLaVA 1.5 uses a two-layer MLP connector, W₁ → GELU → W₂; the drawing and numbers isolate the first linear map.' : ''}
        </FlowReadout>
        <FlowControls>
          <FlowChoice
            label="Published connector recipe"
            value={mlp}
            onChange={setMlp}
            options={[
              [false, 'Linear'],
              [true, 'GELU MLP'],
            ]}
          />
          <FlowSlider name="Output feature width" min={2} max={8} step={1} value={width} onChange={setWidth} />
          <FlowSlider name="Visual row count" min={1} max={6} step={1} value={count} onChange={setCount} />
          <button
            onClick={() => {
              setCount(4);
              setWidth(6);
              setZero(false);
              setMlp(false);
            }}
          >
            Reset projector
          </button>
          <label className="mmp-check">
            <input type="checkbox" checked={zero} onChange={(e) => setZero(e.target.checked)} />
            <span>Zero linear weights</span>
          </label>
        </FlowControls>
        <div className="mmp-two mmp-two-keep">
          <Grid label={`Selected visual rows [${count}, 3] · stipulated`} values={rows} color={BLUE} />
          <Grid label={`Linear outputs [${count}, ${width}] · bias .05 · columns are output channels 0–${width - 1}`} values={output} color={CYAN} compact />
        </div>
      </Figure>
    </FlowLab>
  );
}
export function PrefixTargets() {
  const [targets, setTargets] = useState(true),
    [placeholders, setPlaceholders] = useState(4),
    [query, setQuery] = useState(5);
  const words = ['v₀', 'v₁', 'v₂', 'v₃', 'Which', 'digit?', 'seven', 'EOS'],
    colors = words.map((_, i) => (i < 4 ? BLUE : i < 6 ? AMBER : ROSE)),
    mask = words.map((_, i) => words.map((_, j) => j <= i)),
    labels = words.map((w, i) => (targets && i >= 6 ? w : '−100')),
    scores = words.map((_, i) => (targets && i === 5 ? 'seven' : targets && i === 6 ? 'EOS' : 'ignored')),
    columns = [words.map((_, i) => String(i)), words, labels, scores],
    heads = [['', 'pos'], ['', 'input'], ['', 'label'], ['logit', 'scores']];
  return (
    <FlowLab label="Separate visual inputs, access and answer targets">
      <Figure
        name="16 Prefix inputs and shifted answer targets"
        caption="One row per input position. Blue rows are visual vectors, amber rows prompt tokens, rose rows answer tokens. Each rose arrow runs from the logit at position t to the label it is scored against at position t + 1."
      >
        <Canvas
          label={`Positions 0 to 7: four visual rows, prompt Which digit?, answer seven and EOS. ${targets ? 'The logit at position 5 is scored against label seven at position 6; the logit at position 6 is scored against EOS at position 7; all other labels are −100 and ignored.' : 'All labels are −100; no target is scored.'}`}
          layout={(W, fs) => {
            const widths = columns.map((col, k) => Math.max(...col.map((t) => textW(t, fs)), ...heads[k].map((t) => textW(t, fs))) + 0.8 * fs),
              gaps = [0.4 * fs, 0.5 * fs, 2 * fs],
              total = widths.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0),
              x0 = Math.max(0.2 * fs, (W - total) / 2),
              xs = widths.map((_, k) => x0 + widths.slice(0, k).reduce((a, b) => a + b, 0) + gaps.slice(0, k).reduce((a, b) => a + b, 0)),
              lh = 1.3 * fs,
              top = 2 * lh + 0.6 * fs,
              rh = 1.75 * fs;
            return { widths, xs, lh, top, rh, height: top + 8 * rh + 0.4 * fs };
          }}
        >
          {(g) => (
            <>
              {heads.map((h, k) =>
                h.map((t, r) => (
                  <Label key={`${k}${r}`} x={g.xs[k] + g.widths[k] / 2} y={1.15 * g.fs + r * g.lh} anchor="middle" fill="#bbb5aa">
                    {t}
                  </Label>
                )),
              )}
              {words.map((_, i) => {
                const y = g.top + i * g.rh;
                return (
                  <g key={i}>
                    {columns.map((col, k) => {
                      const muted = (k === 2 && col[i] === '−100') || (k === 3 && col[i] === 'ignored'),
                        hue = k === 0 ? '#bbb5aa' : muted ? '#8d867b' : colors[i];
                      return (
                        <g key={k}>
                          {k > 0 && <rect x={g.xs[k]} y={y + 2} width={g.widths[k]} height={g.rh - 4} rx="3" fill="#151412" stroke={muted ? '#45413a' : colors[i]} strokeWidth="1.5" />}
                          <Label x={g.xs[k] + g.widths[k] / 2} y={y + g.rh / 2 + 0.35 * g.fs} anchor="middle" fill={hue}>
                            {col[i]}
                          </Label>
                        </g>
                      );
                    })}
                    {scores[i] !== 'ignored' && (
                      <Arrow x1={g.xs[3] - 2} y1={y + g.rh / 2} x2={g.xs[2] + g.widths[2] + 2} y2={y + 1.5 * g.rh} colour={ROSE} width={2.2} />
                    )}
                  </g>
                );
              })}
            </>
          )}
        </Canvas>
        <FlowControls>
          <label className="mmp-check">
            <input type="checkbox" checked={targets} onChange={(e) => setTargets(e.target.checked)} />
            <span>Score answer and EOS</span>
          </label>
          <FlowSlider name="Image placeholders inserted" min={2} max={6} step={1} value={placeholders} onChange={setPlaceholders} />
          <button
            onClick={() => {
              setTargets(true);
              setPlaceholders(4);
              setQuery(5);
            }}
          >
            Reset prefix
          </button>
        </FlowControls>
        <Grid label="Causal permission: rows = query, columns = key; select a row" values={mask} boolean chosen={[query, query]} select={(i) => setQuery(i)} />
        <FlowReadout>
          {placeholders !== 4
            ? `Invalid assembly: ${placeholders} placeholder positions cannot accept 4 visual rows.`
            : !targets
              ? 'No selected targets: loss mean is undefined; skip the update.'
              : `Two targets. The final prompt logit at position 5 predicts answer seven at 6. Query ${query} can read keys 0 through ${query}; ignored visual targets remain readable inputs.`}
        </FlowReadout>
      </Figure>
    </FlowLab>
  );
}
export function FrozenGradients() {
  const [detach, setDetach] = useState(false),
    [frozen, setFrozen] = useState(true),
    [upstream, setUpstream] = useState(2),
    x = upstream,
    w = 0.5,
    k = 3,
    h = w * x,
    y = k * h,
    loss = (y - 1) ** 2 / 2,
    grad = (y - 1) * k * x;
  return (
    <FlowLab label="Distinguish frozen parameters from detached computation">
      <Figure name="17 Frozen parameter and live input derivative">
        <div className="mmp-chain">
          <span className="mmp-feature-block">x = {x}</span>
          <b>→</b>
          <span className="mmp-weight-block">
            w = .5
            <br />
            trainable
          </span>
          <b>→</b>
          <span className="mmp-feature-block">h = {f(h)}</span>
          <b>→</b>
          <span className={`mmp-weight-block ${frozen ? 'mmp-frozen' : ''}`}>
            k = 3<br />
            {frozen ? 'frozen' : 'trainable'}
          </span>
          <b>→</b>
          <span className="mmp-feature-block">y = {f(y)}</span>
        </div>
        <FlowControls>
          <label className="mmp-check">
            <input type="checkbox" checked={frozen} onChange={(e) => setFrozen(e.target.checked)} />
            <span>Freeze receiver k</span>
          </label>
          <label className="mmp-check">
            <input type="checkbox" checked={detach} onChange={(e) => setDetach(e.target.checked)} />
            <span>Detach projected h</span>
          </label>
          <FlowSlider
            name="Upstream feature x"
            min={0}
            max={4}
            step={0.25}
            value={upstream}
            onChange={setUpstream}
          />
          <button
            onClick={() => {
              setDetach(false);
              setFrozen(true);
              setUpstream(2);
            }}
          >
            Reset derivatives
          </button>
        </FlowControls>
        <div className={`mmp-gradient-route ${detach ? 'mmp-cut' : ''}`}>
          {detach
            ? '✕ detach at h: no derivative reaches w'
            : '← (y − 1) × k × x: derivative reaches w through fixed k'}
        </div>
        <Bars
          values={[detach ? 0 : grad, frozen ? 0 : (y - 1) * h]}
          labels={['w gradient', frozen ? 'k update: frozen' : 'k gradient']}
          color={AMBER}
        />
        <FlowReadout>
          Constructed scalar loss ½(y−1)² = {f(loss, 4)}.{' '}
          {detach
            ? 'Zero shown for w means no gradient path, not a computed zero derivative.'
            : `Receiver input derivative dy/dh = 3 whether k is frozen or trainable.`}{' '}
          Actual decoder/autograd behavior is verified by the programs.
        </FlowReadout>
      </Figure>
    </FlowLab>
  );
}
export function TrainingStages() {
  return (
    <Figure
      name="18 Parameter owners across stages"
      caption="Published LLaVA-style stages. Frozen is dashed and named; these are update permissions, not measured relative parameter sizes."
    >
      <div className="mmp-stage-owners">
        {[
          ['Alignment', 'frozen', 'updates', 'frozen'],
          ['Instruction tuning', 'frozen', 'updates', 'updates'],
        ].map(([name, ...owners]) => (
          <div key={name}>
            <strong>{name}</strong>
            {owners.map((state, i) => (
              <span
                key={i}
                className={`mmp-weight-block ${state === 'frozen' ? 'mmp-frozen' : ''}`}
              >
                <span>{['Vision backbone', 'Projector', 'Language model'][i]}</span>
                <b>{state}</b>
                <i className="mmp-parameter-dots">▪ ▪ ▪ ▪</i>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mmp-run-note">
        <strong>Mini-LLaVA run · measured with Transformers 5.17.0</strong>
        <span>16 visual rows · width 16 · one vision and one text layer</span>
        <span>Parameter counts: vision 2,640 · projector 544 · language backbone + head 3,632</span>
        <span>Projector gradient norm 2.720619 · frozen parameter bytes unchanged</span>
        <span>Library loss = explicit shifted CE: 3.665634 nats</span>
      </div>
    </Figure>
  );
}
export function LearnedQueries() {
  const [q, setQ] = useState(1),
    [value, setValue] = useState(-0.8),
    [permissions, setPermissions] = useState([
      [true, true, false, false],
      [false, true, true, true],
    ]),
    r = queryRead(q, value, permissions);
  return (
    <FlowLab label="Trace two learned queries into image memory">
      <Figure name="19 Learned query reads" caption="One attention head reading four image rows. Changing a key could change the attention shares; the full Q-Former also repeats self-attention and feed-forward sublayers.">
        <Grid
          label="Fixed image keys [4,2]"
          values={[
            [1, 0],
            [0, 1],
            [1, 1],
            [-1, 0],
          ]}
          rows={['m₀', 'm₁', 'm₂', 'm₃']}
          color={BLUE}
        />
        <Grid
          label="Permission: click to toggle"
          values={permissions}
          rows={['q₀', 'q₁']}
          columns={['m₀', 'm₁', 'm₂', 'm₃']}
          boolean
          select={(i, j) => setPermissions(permissions.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))))}
        />
        <FlowControls>
          <button
            onClick={() =>
              setPermissions([
                [true, true, false, false],
                [false, true, true, true],
              ])
            }
          >
            Reset permissions
          </button>
          <button onClick={() => setPermissions(permissions.map((row) => row.map(() => false)))}>Block every donor</button>
        </FlowControls>
        <FlowReadout>
          {r ? 'm₃’s value cannot reach q₀ while that cell is blocked; keys stay fixed in this value-only edit.' : 'No softmax is computed for an empty permitted set.'}
        </FlowReadout>
        <div className="mmp-two">
          {r ? <Grid label="Row-softmax attention shares" values={r.weights} rows={['q₀', 'q₁']} columns={['m₀', 'm₁', 'm₂', 'm₃']} /> : <p role="status">No attention shares: a query has no permitted memory row.</p>}
          {r ? (
            <Grid label="Returned image-dependent query states A V" values={r.output} rows={['q₀', 'q₁']} color={VIOLET} />
          ) : (
            <p role="status">Invalid read: at least one query has no permitted memory row.</p>
          )}
        </div>
        <FlowControls>
          <button
            onClick={() => {
              setQ(1);
              setValue(-0.8);
            }}
          >
            Reset query and value
          </button>
          <FlowSlider name="Learned q₀ coordinate" min={-3} max={3} step={0.1} value={q} onChange={setQ} />
          <FlowSlider name="Value m₃ channel 0" min={-3} max={3} step={0.1} value={value} onChange={setValue} />
        </FlowControls>
        <div className="mmp-two">
          <Grid
            label="Query vectors: learned positions, not image quadrants"
            values={[
              [q, 0],
              [0, 1],
            ]}
            rows={['q₀', 'q₁']}
            color={VIOLET}
          />
          <Grid label="Projected values V · edit m₃ channel 0" values={queryRead(q, value, [[true, true, true, true], [true, true, true, true]]).values} rows={['m₀', 'm₁', 'm₂', 'm₃']} color={BLUE} />
        </div>
      </Figure>
    </FlowLab>
  );
}
function QFormerBlock() {
  return (
    <Canvas
      label="One Q-Former block: query rows q0, q1 and text rows t0, t1, t2 enter a shared self-attention layer whose mask depends on the objective. Query rows then pass through cross-attention that reads image keys and values, then a query feed-forward layer. Text rows skip the image read and pass through a text feed-forward layer. The block repeats; final query states are projected into a frozen language model in stage two."
      layout={(W, fs) => {
        const lh = 1.3 * fs,
          gap = 0.8 * fs,
          colW = (W - 0.4 * fs - gap) / 2,
          xs = [0.2 * fs, 0.2 * fs + colW + gap],
          wrap = (t, w) => wrapWords(t, w - fs, fs),
          bh = (n) => n * lh + 0.7 * fs,
          tokY = 0.3 * fs,
          tokH = 1.7 * fs,
          saLines = wrap('shared self-attention, mask set by objective', W - 0.4 * fs),
          saY = tokY + tokH + 1.6 * fs,
          saH = bh(saLines.length),
          imgLines = wrap('image keys, values', colW - 1.4 * fs),
          imgY = saY + saH + 1.0 * fs,
          imgH = bh(imgLines.length),
          caLines = wrap('cross-attention', colW),
          caY = imgY + imgH + 1.4 * fs,
          caH = bh(caLines.length),
          ffLines = [wrap('query feed-forward', colW), wrap('text feed-forward', colW)],
          ffY = caY + caH + 1.4 * fs,
          ffH = bh(Math.max(ffLines[0].length, ffLines[1].length)),
          noteLines = wrap('↻ repeat block · final query states → projection → frozen LM (stage 2)', W - 0.4 * fs),
          noteY = ffY + ffH + 1.4 * fs;
        return { lh, colW, xs, tokY, tokH, saLines, saY, saH, imgLines, imgY, imgH, caLines, caY, caH, ffLines, ffY, ffH, noteLines, noteY, height: noteY + noteLines.length * lh + 0.2 * fs };
      }}
    >
      {(g) => {
        const { fs } = g,
          mid = (k) => g.xs[k] + g.colW / 2,
          tokens = [
            ['q₀', 'q₁'],
            ['t₀', 't₁', 't₂'],
          ];
        return (
          <>
            {tokens.map((group, k) =>
              group.map((t, i) => {
                const w = (g.colW - (group.length - 1) * 0.3 * fs) / group.length,
                  x = g.xs[k] + i * (w + 0.3 * fs);
                return (
                  <g key={t}>
                    <rect x={x} y={g.tokY} width={w} height={g.tokH} rx="4" fill="#151412" stroke={k ? AMBER : VIOLET} strokeWidth="1.6" />
                    <Label x={x + w / 2} y={g.tokY + g.tokH / 2 + 0.35 * fs} anchor="middle" fill={k ? AMBER : VIOLET}>
                      {t}
                    </Label>
                  </g>
                );
              }),
            )}
            {[0, 1].map((k) => (
              <Arrow key={k} x1={mid(k)} y1={g.tokY + g.tokH} x2={mid(k)} y2={g.saY - 2} />
            ))}
            <Box x={g.xs[0]} y={g.saY} w={g.width - 0.4 * fs} h={g.saH} lines={g.saLines} fs={fs} />
            <Box x={g.xs[1]} y={g.imgY} w={g.colW - 1.4 * fs} h={g.imgH} lines={g.imgLines} fs={fs} stroke={BLUE} colour="#a9d1ff" />
            <Arrow x1={mid(0)} y1={g.saY + g.saH} x2={mid(0)} y2={g.caY - 2} colour={VIOLET} />
            <Box x={g.xs[0]} y={g.caY} w={g.colW} h={g.caH} lines={g.caLines} fs={fs} stroke={VIOLET} colour={VIOLET} />
            <Arrow x1={g.xs[1] + 0.6 * fs} y1={g.imgY + g.imgH} x2={g.xs[0] + g.colW + 1} y2={g.caY + g.caH / 2} colour={BLUE} />
            <Arrow x1={mid(0)} y1={g.caY + g.caH} x2={mid(0)} y2={g.ffY - 2} colour={VIOLET} />
            <path d={`M${g.xs[1] + g.colW - 0.6 * fs},${g.saY + g.saH} V${g.ffY - 9}`} stroke={AMBER} strokeWidth="1.8" fill="none" />
            <Arrow x1={g.xs[1] + g.colW - 0.6 * fs} y1={g.ffY - 12} x2={g.xs[1] + g.colW - 0.6 * fs} y2={g.ffY - 2} colour={AMBER} />
            {[0, 1].map((k) => (
              <Box key={k} x={g.xs[k]} y={g.ffY} w={g.colW} h={g.ffH} lines={g.ffLines[k]} fs={fs} stroke={k ? AMBER : VIOLET} colour={k ? AMBER : VIOLET} />
            ))}
            {g.noteLines.map((line, i) => (
              <Label key={i} x={g.width / 2} y={g.noteY + i * g.lh + 0.35 * fs} anchor="middle" fill="#bbb5aa">
                {line}
              </Label>
            ))}
          </>
        );
      }}
    </Canvas>
  );
}
export function QFormerObjectives() {
  const [selection, setSelection] = useState(['ITG', 2, 4]);
  return (
    <FlowLab label="Compare Q-Former self-attention objectives">
      <Figure
        name="20 Q-Former blocks and objective masks"
        caption="q₀/q₁ are query rows; t₀/t₁/t₂ are text rows. Only query rows read the image keys and values. One block drawing stands for the repeated stack. Choose an objective, then select a mask cell to read it."
      >
        <QFormerBlock />
        <FlowControls>
          <FlowChoice
            label="Objective mask"
            value={selection[0]}
            onChange={(mode) => setSelection([mode, selection[1], selection[2]])}
            options={[
              ['ITC', 'ITC'],
              ['ITM', 'ITM'],
              ['ITG', 'ITG'],
            ]}
          />
        </FlowControls>
        <FlowReadout>
          {selection[0]} row {['q₀', 'q₁', 't₀', 't₁', 't₂'][selection[1]]} may {qformerMask(selection[0])[selection[1]][selection[2]] ? 'read' : 'not read'} column{' '}
          {['q₀', 'q₁', 't₀', 't₁', 't₂'][selection[2]]}. ITG excludes future text; ITC separates query/text branches; ITM permits fusion.
        </FlowReadout>
        <Grid
          label={`${selection[0]} self-attention permissions · select a cell`}
          values={qformerMask(selection[0])}
          rows={['q₀', 'q₁', 't₀', 't₁', 't₂']}
          columns={['q₀', 'q₁', 't₀', 't₁', 't₂']}
          boolean
          select={(i, j) => setSelection([selection[0], i, j])}
          chosen={selection.slice(1)}
        />
        <div className="mmp-objective-heads">
          <span>ITC: image/text contrast · max query similarity</span>
          <span>ITM: fused query states → pair match classifier</span>
          <span>ITG: causal text states → next token CE</span>
        </div>
      </Figure>
    </FlowLab>
  );
}
export function VisualMemory() {
  const [gate, setGate] = useState(0),
    [b, setB] = useState(4),
    [boundary, setBoundary] = useState(3);
  const last = [-1, 0, 0, 0, 1, 1].map((v, i) => (i === 0 ? -1 : i < boundary ? 0 : 1)),
    memory = [1, 2, b, b + 1],
    ids = [0, 0, 1, 1],
    weights = last.map((id) => ids.map((x) => (id === x ? 0.5 : 0))),
    read = weights.map((r) => dot(r, memory)),
    output = read.map((v) => 1 + Math.tanh(gate) * v);
  return (
    <FlowLab label="Read only the currently available image memory">
      <Figure
        name="21 Interleaved image memory and gate"
        caption="Before any image, the visual residual is explicitly skipped. Earlier image information may persist through text self-attention."
      >
        <Tokens
          label="Visual memory"
          words={memory.map((v) => f(v, 2))}
          labels={['A latent 0', 'A latent 1', 'B latent 0', 'B latent 1']}
          colors={[BLUE, BLUE, ROSE, ROSE]}
        />
        <FlowReadout>
          Constructed scalar memory with equal permitted shares; base hidden value h=1.{' '}
          {gate === 0
            ? 'Gate zero leaves every text-only hidden value unchanged.'
            : 'Only positions after B can change when B changes.'}
        </FlowReadout>
        <FlowControls>
          <FlowSlider
            name="Visual gate g"
            min={-2}
            max={2}
            step={0.1}
            value={gate}
            onChange={setGate}
          />
          <FlowSlider
            name="Image B memory value"
            min={0}
            max={8}
            step={0.5}
            value={b}
            onChange={setB}
          />
          <FlowSlider
            name="First text position after image B"
            min={2}
            max={5}
            step={1}
            value={boundary}
            onChange={setBoundary}
          />
          <button
            onClick={() => {
              setGate(0);
              setB(4);
              setBoundary(3);
            }}
          >
            Reset memory
          </button>
        </FlowControls>
        <PositionTable
          caption="Text timeline, one row per text position; h′ = h + tanh(g) × read"
          headers={['text', 'image', 'read', 'h′']}
          rows={['BOS', 'look', 'at A', 'then', 'look B', 'answer'].map((w, i) => [
            `${i} ${w}`,
            { text: last[i] < 0 ? 'none' : last[i] === 0 ? 'A' : 'B', hue: last[i] < 0 ? undefined : last[i] === 0 ? BLUE : ROSE },
            { text: last[i] < 0 ? 'skip' : f(read[i], 3), hue: last[i] < 0 ? undefined : last[i] === 0 ? BLUE : ROSE },
            { text: f(output[i], 3), hue: VIOLET },
          ])}
        />
        <Grid
          label="Text query × image-memory permission"
          values={weights.map((r) => r.map(Boolean))}
          columns={['A₀', 'A₁', 'B₀', 'B₁']}
          boolean
        />
      </Figure>
    </FlowLab>
  );
}
export function DetailBudget() {
  const [h, setH] = useState(280),
    [w, setW] = useState(420),
    [p, setP] = useState(14),
    [m, setM] = useState(32),
    [t, setT] = useState(80),
    n = detailCounts(h, w, p, m, t);
  return (
    <FlowLab label="Separate visual and language pair counts">
      <Figure name="22 Resolution and attention budget">
        <div
          className="mmp-resolution"
          style={{ aspectRatio: `${w}/${h}` }}
          aria-label={`${w} by ${h} image divided at patch size ${p}`}
        >
          <div style={{ backgroundSize: `${(p / w) * 100}% ${(p / h) * 100}%` }} />
          <span>
            {h} × {w} pixels · patch {p}
          </span>
        </div>
        <FlowControls>
          <button
            onClick={() => {
              setH(280);
              setW(420);
              setP(14);
              setM(32);
              setT(80);
            }}
          >
            Reset budget
          </button>
          {[
            ['Patch side', p, setP, 7, 28, 7],
            ['Height', h, setH, 140, 420, 14],
          ].map(([name, value, onChange, min, max, step]) => (
            <FlowSlider key={name} {...{ name, value, onChange, min, max, step }} />
          ))}
          <button onClick={() => setH(281)}>Nondivisible height 281</button>
          <FlowSlider name="Width" value={w} onChange={setW} min={140} max={560} step={14} />
        </FlowControls>
        {n ? (
          <>
            <div className="mmp-count-branches">
              <div>
                <strong>Vision backbone</strong>
                <span>{n.n} patch positions</span>
                <b>{n.vision.toLocaleString('en-US')} N² pairs</b>
              </div>
              <div>
                <strong>Direct prefix</strong>
                <span>{n.directPositions} LM positions</span>
                <b>{n.direct.toLocaleString('en-US')} (T+N)² pairs</b>
              </div>
              <div>
                <strong>Query prefix</strong>
                <span>{n.queryPositions} LM positions</span>
                <b>{n.queryPrefix.toLocaleString('en-US')} (T+M)² pairs</b>
              </div>
              <div>
                <strong>Separate memory</strong>
                <span>{t} text positions</span>
                <b>
                  {n.textOnly.toLocaleString('en-US')} T² + {n.memoryRead.toLocaleString('en-US')} TM
                </b>
              </div>
              <div>
                <strong>One query-to-image read</strong>
                <span>vision backbone still upstream in every route</span>
                <b>{n.queryRead.toLocaleString('en-US')} MN pairs</b>
              </div>
            </div>
          </>
        ) : (
          <p role="status">
            Nondivisible image shape: choose and declare a resize, crop or padding policy before
            counting patches.
          </p>
        )}
        <FlowControls>
          {[
            ['Learned queries M', m, setM, 8, 64, 8],
            ['Text positions T', t, setT, 16, 160, 8],
          ].map(([name, value, onChange, min, max, step]) => (
            <FlowSlider key={name} {...{ name, value, onChange, min, max, step }} />
          ))}
        </FlowControls>
        <FlowReadout>
          Each count is a full query–key pair proxy for one operation, excluding channels, layers,
          heads, MLPs and implementation savings. It is not a measured latency or memory result.
        </FlowReadout>
      </Figure>
    </FlowLab>
  );
}
export function SupervisionReach() {
  const state = useStudy(),
    [crop, setCrop] = useState(8);
  if (!state.data) return <Loading state={state} />;
  const original = state.data.assessment_pixels[0],
    pixels = original.map((v, i) => (i % 8 < crop ? v : 0)),
    removed = original.reduce((s, v, i) => s + (i % 8 >= crop && v > 0 ? 1 : 0), 0);
  return (
    <FlowLab label="See which visual evidence survives preprocessing">
      <Figure name="23 Global match and local supervision">
        <div className="mmp-two">
          <div>
            <strong>Source measurement</strong>
            <Pixels pixels={original} />
          </div>
          <div>
            <strong>Keep columns 0–{crop - 1}; zero-fill the rest</strong>
            <Pixels pixels={pixels} />
          </div>
        </div>
        <FlowReadout>
          {removed} nonzero measured pixels are removed. This zero-filled intervention illustrates
          evidence loss, not the complete SigLIP 2 crop pipeline. The lower routes summarize distinct
          SigLIP 2 supervision objectives; no trained attention is shown.
        </FlowReadout>
        <FlowControls>
          <FlowSlider
            name="Kept image columns"
            min={1}
            max={8}
            step={1}
            value={crop}
            onChange={setCrop}
          />
          <button onClick={() => setCrop(8)}>Restore all columns</button>
        </FlowControls>
        <div className="mmp-feature-map">
          <div className="mmp-patch-grid">
            {Array.from({ length: 16 }, (_, i) => (
              <span
                key={i}
                style={{
                  background: `color-mix(in srgb, ${BLUE} ${25 + (i % 4) * 10}%, transparent)`,
                }}
              >
                h{i}
              </span>
            ))}
          </div>
          <div className="mmp-supervision-paths">
            <span>all rows → global representation ↔ caption pair</span>
            <span>local rows → teacher–student feature targets</span>
            <span>masked rows → reconstruct teacher features</span>
            <span>visual evidence → caption / localization text targets</span>
          </div>
        </div>
      </Figure>
    </FlowLab>
  );
}
export function MixedSequence() {
  const [joint, setJoint] = useState(true),
    [order, setOrder] = useState(false);
  const ids = order ? [1, 4, 10, 6, 7, 8, 9, 11, 2] : [1, 10, 6, 7, 8, 9, 11, 4, 2],
    words = ids.map(
      (i) =>
        ({ 1: 'BOS', 2: 'EOS', 4: 'text:4', 10: 'IMG_START', 11: 'IMG_END' })[i] || `image:${i}`,
    ),
    isImage = (i) => i >= 6 && i <= 9,
    targets = ids.slice(1).map((i) => (joint || !isImage(i) ? String(i) : '−100'));
  return (
    <FlowLab label="Inspect a joint image and text ID stream">
      <Figure name="24 Mixed causal targets">
        <div className="mmp-legend">
          <span style={{ color: AMBER }}>Text IDs 0–5</span>
          <span style={{ color: BLUE }}>Image IDs 6–9</span>
          <span style={{ color: CYAN }}>Boundary IDs 10–11</span>
        </div>
        <PositionTable
          caption="Mixed stream: one row per position"
          headers={['pos', 'input ID', 'next target']}
          rows={words.map((w, i) => {
            const hue = (id) => (isImage(id) ? BLUE : id >= 10 ? CYAN : AMBER);
            return [String(i), { text: w, hue: hue(ids[i]) }, i < ids.length - 1 ? { text: targets[i], hue: targets[i] === '−100' ? undefined : hue(ids[i + 1]) } : { text: 'no next token' }];
          })}
        />
        <FlowControls>
          <FlowChoice
            label="Loss target family"
            value={joint}
            onChange={setJoint}
            options={[
              [true, 'Joint image + text'],
              [false, 'Text and boundaries only'],
            ]}
          />
          <FlowChoice
            label="Block ordering"
            value={order}
            onChange={setOrder}
            options={[
              [false, 'Image then text'],
              [true, 'Text then image'],
            ]}
          />
          <button
            onClick={() => {
              setJoint(true);
              setOrder(false);
            }}
          >
            Reset mixed stream
          </button>
        </FlowControls>
        <FlowReadout>
          {targets.filter((x) => x !== '−100').length} scored targets among 8 available next
          positions. BOS is an input; EOS is a target. Image codes require an image decoder to become
          pixels. The tiny namespaces are constructed teaching IDs, not Chameleon’s vocabulary.
        </FlowReadout>
        <div className="mmp-two">
          <Grid
            label="Image code IDs → image decoder"
            values={[
              [6, 7],
              [8, 9],
            ]}
            color={BLUE}
          />
          <Grid
            label="Causal access remains lower triangular"
            values={ids.map((_, i) => ids.map((_, j) => j <= i))}
            boolean
          />
        </div>
      </Figure>
    </FlowLab>
  );
}
export function EvaluationControls() {
  const state = useStudy(),
    [row, setRow] = useState(0),
    [swap, setSwap] = useState(20);
  if (!state.data) return <Loading state={state} />;
  const d = state.data,
    source = d.assessment_pixels[row],
    other = d.assessment_pixels[swap],
    inputs = [source, other, Array(64).fill(0)],
    results = inputs.map((x) => savedForward(d, x)),
    target = d.data.labels[d.final.assessment.source_ids[row]],
    otherLabel = d.data.labels[d.final.assessment.source_ids[swap]];
  return (
    <FlowLab label="Compare actual saved-model input controls">
      <Figure name="25 Evidence under image intervention">
        <FlowReadout>
          Fixed target: digit {digitNames[target]}. Replacement label: digit {digitNames[otherLabel]};{' '}
          {target === otherLabel
            ? 'class relevance is preserved, so this is a weak class-level swap control.'
            : 'class relevance changes.'}{' '}
          The saved full shuffle preserved {d.controls.same_class_after_shuffle} of 200 labels; those
          aggregate values stay fixed while the selected examples change.
        </FlowReadout>
        <FlowControls>
          <FlowSlider
            name="Source assessment row"
            value={row}
            min={0}
            max={199}
            step={1}
            onChange={setRow}
          />
          <FlowSlider
            name="Replacement assessment row"
            value={swap}
            min={0}
            max={199}
            step={1}
            onChange={setSwap}
          />
          <button onClick={() => setSwap(row)}>Use unchanged image</button>
          <button
            onClick={() => {
              setRow(0);
              setSwap(20);
            }}
          >
            Reset intervention
          </button>
        </FlowControls>
        <div className="mmp-archive mmp-archive-row">
          {inputs.map((x, i) => (
            <div key={i} style={{ '--mmp-hue': identities[i] }}>
              <strong>{['Source', 'Swapped', 'Blank'][i]}</strong>
              <Pixels pixels={x} />
              <span>predicts</span>
              <span>{digitNames[results[i].predicted]}</span>
              <span>P(target)</span>
              <span>{f(results[i].probabilities[target], 4)}</span>
            </div>
          ))}
        </div>
        <Bars
          values={[
            d.final.assessment.accuracy,
            d.controls.shuffled.accuracy,
            d.controls.blank.accuracy,
          ]}
          labels={['Full assessment, unaltered images', 'Full assessment shuffle', 'Full assessment blank']}
          max={1}
          color={BLUE}
        />
      </Figure>
    </FlowLab>
  );
}
