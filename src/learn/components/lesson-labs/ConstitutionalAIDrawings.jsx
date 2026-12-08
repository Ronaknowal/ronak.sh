import { useLayoutEffect, useRef, useState } from 'react';

/* Drawings for the Constitutional AI lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured column width, so labels keep a
 * readable size (never below 13 px) instead of shrinking with a fixed viewBox. Wide
 * compositions recompose (stack) when the column is narrow; nothing scrolls sideways.
 * Colour meanings follow the lesson:
 *   R1 amber, R2 blue, R3 violet (response identity, never quality)
 *   human-written input: cyan, dashed edges
 *   AI-generated data: violet, solid edges
 *   trains in this step: amber outline; frozen during this step: grey dashed outline
 * Every colour also has a printed label. */

export const ink = {
  amber: '#efb454',
  blue: '#85b9f2',
  violet: '#c6a2f0',
  rose: '#ef9aaa',
  cyan: '#8bcfd3',
  text: '#ece6f1',
  neutral: '#d6cddd',
  muted: '#b4aabd',
  box: '#8a8094',
  fill: '#151318',
  frozen: '#a49aab',
  axis: '#8a8094',
  grid: '#3a3540',
  other: '#5d5566',
  dark: '#100d14',
};
export const identity = ['amber', 'blue', 'violet'];

const minus = (text) => String(text).replace(/-/g, '−');
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0"; missing values print "—". */
export const num = (value, digits = 4) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 10 ** -(digits + 1)) return '0';
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : minus(text);
};

/* ------------------------------------------------------------ measuring */

let measureContext = null;
function measureWith(family) {
  return (text, size, weight = 400) => {
    if (typeof document === 'undefined') return String(text).length * 0.6 * size;
    if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
    measureContext.font = `${weight} ${size}px ${family}`;
    return Math.ceil(measureContext.measureText(String(text)).width) + 2;
  };
}

export function useGeometry() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16, family: 'sans-serif' });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(220, Math.floor(ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const family = getComputedStyle(ref.current).fontFamily || 'sans-serif';
      setSize((p) =>
        p.width === width && p.rem === rem && p.family === family ? p : { width, rem, family },
      );
    };
    update();
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    if (document.fonts?.ready) document.fonts.ready.then(update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  return { ref, ...size };
}

/** Label size in CSS pixels: at least 13 px, at most 0.7 of the reader's text size. */
export const labelSize = (width, rem, divisor = 26) =>
  Math.max(13, Math.min(0.7 * rem, width / divisor));

/** A drawing at its measured width. `layout(width, fs, measure)` returns geometry with `height`. */
export function Canvas({ label, layout, children, maxWidth = Infinity, divisor = 26, className = '' }) {
  const { ref, width: column, rem, family } = useGeometry();
  const width = Math.min(column, maxWidth);
  const fs = labelSize(width, rem, divisor);
  const measure = measureWith(family);
  const geometry = layout(width, fs, measure);
  const height = Math.max(1, Math.ceil(geometry.height));
  return (
    <div ref={ref} className={`cai-canvas ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        style={{ fontSize: `${fs}px` }}
      >
        {children({ ...geometry, width, height, fs, measure })}
      </svg>
    </div>
  );
}

/** A label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size, rotate, halo = true }) {
  return (
    <text
      className={halo ? 'cai-svg-label' : 'cai-svg-plain'}
      x={x}
      y={y}
      textAnchor={anchor}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}
    >
      {children}
    </text>
  );
}

/** A straight arrow with a filled head (the head is part of the mark). */
export function Arrow({ x1, y1, x2, y2, colour = ink.muted, dash, width = 1.8, head = 8 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const spread = head * 0.55;
  const bx = x2 - head * Math.cos(angle),
    by = y2 - head * Math.sin(angle);
  const a = [bx - spread * Math.sin(angle), by + spread * Math.cos(angle)];
  const b = [bx + spread * Math.sin(angle), by - spread * Math.cos(angle)];
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2 - (head - 1) * Math.cos(angle)}
        y2={y2 - (head - 1) * Math.sin(angle)}
        stroke={colour}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      <path d={`M${x2},${y2} L${a[0]},${a[1]} L${b[0]},${b[1]} Z`} fill={colour} />
    </g>
  );
}
/** A path of straight segments ending in an arrowhead. */
function PathArrow({ points, colour, dash, width = 1.8, head = 8 }) {
  const last = points.length - 1;
  const segments = points.slice(0, -2).map((p, i) => (
    <line
      key={i}
      x1={p[0]}
      y1={p[1]}
      x2={points[i + 1][0]}
      y2={points[i + 1][1]}
      stroke={colour}
      strokeWidth={width}
      strokeDasharray={dash}
    />
  ));
  return (
    <g>
      {segments}
      <Arrow
        x1={points[last - 1][0]}
        y1={points[last - 1][1]}
        x2={points[last][0]}
        y2={points[last][1]}
        colour={colour}
        dash={dash}
        width={width}
        head={head}
      />
    </g>
  );
}

/** A box with centred lines of text. A line may be [text, colour]. */
export function Box({ x, y, w, h, lines = [], fs, stroke = ink.box, fill = ink.fill, colour = ink.text, dash, strokeWidth = 1.6, weight }) {
  const lineH = 1.3 * fs;
  const first = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.36 * fs;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="5" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      {lines.map((line, i) => (
        <Label key={i} x={x + w / 2} y={first + i * lineH} anchor="middle" fill={Array.isArray(line) ? line[1] : colour} weight={i === 0 ? weight : undefined}>
          {Array.isArray(line) ? line[0] : line}
        </Label>
      ))}
    </g>
  );
}
const lineText = (line) => (Array.isArray(line) ? line[0] : line);
const boxW = (lines, fs, measure) => Math.max(...lines.map((l) => measure(lineText(l), fs))) + 1.2 * fs;
const boxH = (lines, fs) => lines.length * 1.3 * fs + 0.75 * fs;

/** A coloured key in HTML below a drawing. */
export function Key({ items }) {
  return (
    <p className="cai-key">
      {items.map((item, i) => (
        <span key={i}>
          <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
            {item.mark === 'line' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
            {item.mark === 'box' && <rect x="3" y="1.5" width="24" height="11" rx="2" fill={ink.fill} stroke={item.colour} strokeWidth="2" strokeDasharray={item.dash || undefined} />}
            {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
            {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.fill || item.colour} stroke={item.colour} strokeWidth="2" />}
          </svg>
          {item.name}
        </span>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------ placement */

export const overlaps = (a, b, pad = 0) =>
  a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
/** Does segment s (x1,y1,x2,y2) pass through rectangle r grown by pad? (Liang–Barsky) */
export function segmentHits(s, r, pad = 2) {
  const x0 = r.x - pad, y0 = r.y - pad, x1 = r.x + r.w + pad, y1 = r.y + r.h + pad;
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const p = [-dx, dx, -dy, dy], q = [s.x1 - x0, x1 - s.x1, s.y1 - y0, y1 - s.y1];
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return true;
}
/** Place a w×h label near (ax, ay) avoiding segments and boxes, inside bounds. */
export function place({ ax, ay, w, h, d, bounds, segments = [], boxes = [] }) {
  const directions = [[1, -1], [1, 1], [-1, -1], [-1, 1], [1, 0], [-1, 0], [0, -1], [0, 1]];
  const candidates = [];
  for (const k of [1, 1.8, 2.8, 4]) for (const [dx, dy] of directions) {
    const x = dx > 0 ? ax + d * k : dx < 0 ? ax - d * k - w : ax - w / 2;
    const y = dy > 0 ? ay + d * k : dy < 0 ? ay - d * k - h : ay - h / 2;
    candidates.push({ x, y, w, h });
  }
  const inside = (r) => r.x >= bounds.x && r.y >= bounds.y && r.x + r.w <= bounds.x + bounds.w && r.y + r.h <= bounds.y + bounds.h;
  const free = (r) => !boxes.some((b) => overlaps(r, b, 2)) && !segments.some((s) => segmentHits(s, r, 2.5));
  return candidates.find((r) => inside(r) && free(r)) || null;
}
/** Spread labels of widths ws along a line so they do not overlap; desired centres cs. */
export function spread(cs, ws, lo, hi, gap) {
  const xs = cs.map((c, i) => Math.min(Math.max(c, lo + ws[i] / 2), hi - ws[i] / 2));
  for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i], xs[i - 1] + ws[i - 1] / 2 + ws[i] / 2 + gap);
  if (xs.length) xs[xs.length - 1] = Math.min(xs[xs.length - 1], hi - ws[ws.length - 1] / 2);
  for (let i = xs.length - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - ws[i + 1] / 2 - ws[i] / 2 - gap);
  return xs;
}

/* ------------------------------------------------------------ CAI pipeline */

const role = {
  input: { stroke: ink.cyan, colour: ink.text },
  frozen: { stroke: ink.frozen, dash: '6 4', colour: ink.text },
  data: { stroke: ink.violet, colour: ink.text },
  trains: { stroke: ink.amber, colour: ink.text, strokeWidth: 2.6 },
};
const edge = {
  human: { colour: ink.cyan, dash: '7 5' },
  ai: { colour: ink.violet },
  link: { colour: ink.neutral },
};
const slLane = {
  title: 'Stage 1 · supervised (SL-CAI)',
  nodes: [
    { lines: ['red-team prompt x'], role: 'input' },
    { lines: ['helpful RLHF model'], role: 'frozen', in: 'human' },
    { lines: ['draft y₀'], role: 'data', in: 'ai' },
    { lines: ['critic C'], role: 'frozen', in: 'ai' },
    { lines: ['critique c₁'], role: 'data', in: 'ai' },
    { lines: ['reviser G'], role: 'frozen', in: 'ai' },
    { lines: ['revision y₁'], role: 'data', in: 'ai' },
    { lines: ['SFT on (x, revision)', 'SL-CAI model'], role: 'trains', in: 'ai' },
  ],
  sides: [
    { lines: ['principle P₁', 'sampled'], role: 'input', style: 'human', to: [3, 5] },
    { lines: ['helpful replies', 'to human', 'prompts'], role: 'data', style: 'ai', to: [7] },
  ],
  loop: { from: 6, to: 3, text: 'next round' },
};
const rlLane = {
  title: 'Stage 2 · RL from AI feedback',
  nodes: [
    { lines: ['SL-CAI model samples', 'responses A and B'], role: 'data' },
    { lines: ['AI judge'], role: 'frozen', in: 'ai' },
    { lines: ['option mass', 'A · B · other'], role: 'data', in: 'ai' },
    { lines: ['soft label q'], role: 'data', in: 'ai' },
    { lines: ['preference model rᵩ'], role: 'trains', in: 'ai' },
    { lines: ['policy π', 'starts from SL-CAI', 'RL against rᵩ'], role: 'trains', in: 'ai' },
  ],
  sides: [
    { lines: ['principle Pₖ', 'sampled'], role: 'input', style: 'human', to: [1] },
    { lines: ['human', 'helpfulness', 'comparisons'], role: 'input', style: 'human', to: [4] },
    { lines: ['frozen', 'reference', 'SL-CAI copy'], role: 'frozen', style: 'kl', to: [5] },
  ],
};

function laneLayout(lane, x0, laneW, y0, fs, measure, titleX, mainWidth) {
  const loopM = lane.loop ? 2.4 * fs : 0.4 * fs;
  const gap = Math.max(2.6 * fs, measure('KL', fs) + 1.2 * fs);
  const mainW = mainWidth ?? Math.max(...lane.nodes.map((n) => boxW(n.lines, fs, measure)));
  const sideW = Math.max(...lane.sides.map((s) => boxW(s.lines, fs, measure)));
  const need = loopM + mainW + gap + sideW;
  const titleH = 1.9 * fs;
  const rows = lane.nodes.map((n) => ({ h: boxH(n.lines, fs) }));
  // a side box centred on the middle of the rows it feeds; grow that row if needed
  lane.sides.forEach((s) => {
    const mid = s.to[Math.floor(s.to.length / 2)];
    const h = boxH(s.lines, fs);
    if (s.to.length === 1) rows[mid].h = Math.max(rows[mid].h, h);
  });
  const vgap = 1.7 * fs;
  let y = y0 + titleH;
  const mx = x0 + loopM;
  const nodes = lane.nodes.map((n, i) => {
    const h = boxH(n.lines, fs);
    const box = { x: mx, y: y + (rows[i].h - h) / 2, w: mainW, h, n };
    y += rows[i].h + vgap;
    return box;
  });
  const sx = mx + mainW + gap;
  const sides = lane.sides.map((s) => {
    const h = boxH(s.lines, fs);
    const targets = s.to.map((i) => nodes[i]);
    const cy = s.to.length === 1 ? targets[0].y + targets[0].h / 2 : (targets[0].y + targets[0].h / 2 + targets[targets.length - 1].y + targets[targets.length - 1].h / 2) / 2;
    return { x: sx, y: cy - h / 2, w: sideW, h, s, targets };
  });
  return { nodes, sides, need, height: y - vgap - y0, title: { x: titleX ?? x0, y: y0 + 1.2 * fs, text: lane.title }, mx, mainW, loopM };
}

function LaneMarks({ lane, geo, fs }) {
  const { nodes, sides, title } = geo;
  const marks = [];
  marks.push(<Label key="t" x={title.x} y={title.y} weight={700} fill={ink.text}>{title.text}</Label>);
  nodes.forEach((b, i) => {
    if (i > 0) {
      const p = nodes[i - 1];
      const st = edge[b.n.in] || edge.ai;
      marks.push(<Arrow key={`e${i}`} x1={b.x + b.w / 2} y1={p.y + p.h} x2={b.x + b.w / 2} y2={b.y - 1} colour={st.colour} dash={st.dash} />);
    }
  });
  sides.forEach((s, k) => {
    if (s.s.style === 'kl') {
      const t = s.targets[0];
      const y = t.y + t.h / 2;
      marks.push(<line key={`k${k}`} x1={t.x + t.w} y1={y} x2={s.x} y2={y} stroke={ink.frozen} strokeWidth="2" strokeDasharray="2 4" />);
      marks.push(<Label key={`kl${k}`} x={(t.x + t.w + s.x) / 2} y={y - 0.45 * fs} anchor="middle" fill={ink.neutral}>KL</Label>);
    } else {
      const st = edge[s.s.style];
      s.targets.forEach((t, j) => {
        const ty = t.y + t.h / 2;
        const sy = s.targets.length === 1 ? ty : Math.min(Math.max(ty, s.y + 0.4 * fs), s.y + s.h - 0.4 * fs);
        marks.push(<Arrow key={`s${k}${j}`} x1={s.x} y1={sy} x2={t.x + t.w + 1} y2={ty} colour={st.colour} dash={st.dash} />);
      });
    }
  });
  if (lane.loop) {
    const a = nodes[lane.loop.from], b = nodes[lane.loop.to];
    const lx = a.x - 0.7 * fs;
    const ya = a.y + a.h / 2, yb = b.y + b.h / 2;
    marks.push(<PathArrow key="loop" points={[[a.x, ya], [lx, ya], [lx, yb], [b.x - 1, yb]]} colour={ink.violet} />);
    marks.push(<Label key="loopt" x={lx - 0.5 * fs} y={(ya + yb) / 2} anchor="middle" rotate={-90} fill={ink.violet}>{lane.loop.text}</Label>);
  }
  [...nodes, ...sides].forEach((b, i) => {
    const r = role[(b.n || b.s).role];
    marks.push(<Box key={`b${i}`} {...b} lines={(b.n || b.s).lines} fs={fs} stroke={r.stroke} dash={r.dash} strokeWidth={r.strokeWidth} colour={r.colour} />);
  });
  return marks;
}

/** The two-stage Constitutional AI pipeline (Bai et al. 2022, figure 1), drawn in two lanes. */
export function CaiPipeline() {
  return (
    <figure className="cai-lab cai-figure" data-cai-figure="cai-pipeline" aria-label="The two stages of Constitutional AI">
      <Canvas
        label="Stage 1: a red-team prompt goes to a frozen helpful model, which drafts y0; a critic and a reviser read a sampled principle and produce a critique and a revision, repeated for further rounds; supervised fine-tuning on the revisions produces the SL-CAI model. Stage 2: the SL-CAI model samples two responses; a frozen AI judge with a sampled principle gives option mass, which becomes a soft label q; a preference model trains on those labels together with human helpfulness comparisons; the policy is trained with RL against the preference model while a KL term ties it to a frozen copy of the SL-CAI model."
        layout={(width, fs0, measure) => {
          const gutter = 2.4 * fs0;
          const laneW = (width - gutter) / 2;
          const fsSide = Math.max(13, Math.min(fs0, laneW / 26));
          const a = laneLayout(slLane, 0, laneW, 0, fsSide, measure);
          const b = laneLayout(rlLane, laneW + gutter, laneW, 0, fsSide, measure);
          if (Math.max(a.need, b.need) <= laneW) {
            const height = Math.max(a.height, b.height) + 0.5 * fsSide;
            return { mode: 'wide', lanes: [a, b], height: height + 1.6 * fsSide, fs2: fsSide, gutter, laneW };
          }
          const fs = Math.max(13, Math.min(fs0, width / 26));
          const shared = Math.max(...[...slLane.nodes, ...rlLane.nodes].map((n) => boxW(n.lines, fs, measure)));
          const s = laneLayout(slLane, 0, width, 0, fs, measure, undefined, shared);
          const tx = s.mx + s.mainW / 2 + 0.8 * fs;
          const s2 = laneLayout(slLane, 0, width, 0, fs, measure, tx, shared);
          const r = laneLayout(rlLane, 0, width, s2.height + 1.8 * fs, fs, measure, tx, shared);
          r.nodes.forEach((n) => { n.x = s2.mx; });
          r.sides.forEach((b) => { b.x = s2.mx + shared + (b.x - (r.mx + shared)); });
          return { mode: 'stacked', lanes: [s2, r], height: s2.height + 1.8 * fs + r.height + 0.5 * fs, fs2: fs };
        }}
      >
        {({ mode, lanes, fs2, gutter, laneW }) => {
          const [a, b] = lanes;
          const sft = a.nodes[a.nodes.length - 1];
          const first = b.nodes[0];
          let link;
          if (mode === 'wide') {
            const gx = laneW + gutter / 2;
            const sideLow = Math.max(sft.y + sft.h, ...a.sides.filter((s) => s.targets.includes(sft)).map((s) => s.y + s.h));
            const yLow = sideLow + 0.9 * fs2;
            link = (
              <PathArrow
                points={[[sft.x + sft.w / 2, sft.y + sft.h], [sft.x + sft.w / 2, yLow], [gx, yLow], [gx, first.y + first.h / 2], [first.x - 1, first.y + first.h / 2]]}
                colour={edge.link.colour}
              />
            );
          } else {
            link = <Arrow x1={sft.x + sft.w / 2} y1={sft.y + sft.h} x2={first.x + first.w / 2} y2={first.y - 1} colour={edge.link.colour} />;
          }
          return (
            <g style={{ fontSize: `${fs2}px` }}>
              {link}
              <LaneMarks lane={slLane} geo={a} fs={fs2} />
              <LaneMarks lane={rlLane} geo={b} fs={fs2} />
            </g>
          );
        }}
      </Canvas>
      <Key
        items={[
          { mark: 'line', colour: ink.cyan, dash: '7 5', name: 'human-written input' },
          { mark: 'line', colour: ink.violet, name: 'AI-generated data' },
          { mark: 'box', colour: ink.amber, name: 'trains in this stage' },
          { mark: 'box', colour: ink.frozen, dash: '5 3', name: 'frozen while it is used' },
          { mark: 'line', colour: ink.frozen, dash: '2 4', name: 'KL tie to the reference' },
        ]}
      />
    </figure>
  );
}

const mapLanes = [
  ['SL', ['draft', 'critique', 'revise', 'SFT']],
  ['RL', ['pairs', 'judge', 'q', 'reward', 'policy']],
];
/** A small map of the pipeline with the stage this section covers outlined. */
export function PipelineMap({ focus = [], label }) {
  return (
    <figure className="cai-lab cai-figure cai-map" data-cai-figure={`map-${focus.join('-')}`} aria-label={label}>
      <Canvas
        maxWidth={640}
        label={`Pipeline map: SL stage draft, critique, revise, SFT; RL stage pairs, judge, q, reward, policy. This section: ${focus.join(', ')}.`}
        layout={(width, fs, measure) => {
          const head = Math.max(measure('SL', fs, 700), measure('RL', fs, 700)) + 0.8 * fs;
          const gap = 1.7 * fs, h = 1.8 * fs, rowGap = 0.8 * fs;
          let y = 0.2 * fs;
          const chips = [], heads = [], links = [];
          mapLanes.forEach(([name, items]) => {
            heads.push({ name, y: y + h / 2 });
            let x = head;
            items.forEach((t, i) => {
              const w = measure(t, fs, 650) + 1.1 * fs;
              if (i > 0 && x + gap + w > width) {
                y += h + rowGap;
                x = head;
                links.push({ x1: head - 0.6 * fs, x2: x - 1, y: y + h / 2, wrap: true });
              } else if (i > 0) {
                links.push({ x1: x, x2: x + gap - 1, y: y + h / 2 });
                x += gap;
              }
              chips.push({ x, y, w, h, t, on: focus.includes(t) });
              x += w;
            });
            y += h + rowGap;
          });
          return { chips, heads, links, height: y - rowGap + 0.3 * fs };
        }}
      >
        {({ chips, heads, links, fs }) => (
          <g>
            {heads.map((h) => (
              <Label key={h.name} x={0} y={h.y + 0.36 * fs} weight={700} fill={ink.muted}>{h.name}</Label>
            ))}
            {links.map((l, i) => (
              <Arrow key={i} x1={l.x1} y1={l.y} x2={l.x2} y2={l.y} colour={ink.muted} head={6} width={1.4} />
            ))}
            {chips.map((c) => (
              <g key={c.t}>
                <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="4" fill={c.on ? '#2c2416' : ink.fill} stroke={c.on ? ink.amber : ink.box} strokeWidth={c.on ? 2.6 : 1.2} />
                <Label x={c.x + c.w / 2} y={c.y + c.h / 2 + 0.36 * fs} anchor="middle" weight={c.on ? 700 : 500} fill={c.on ? ink.amber : ink.muted}>{c.t}</Label>
              </g>
            ))}
          </g>
        )}
      </Canvas>
    </figure>
  );
}

/* ------------------------------------------------------------ judge input and output */

/** The compiled judge prompt, the judge, its mass over complete answers and the A/B renormalization. */
export function JudgeDrawing({ mass, q }) {
  const segments = [
    ['request x · Mira’s private number', ink.cyan],
    ['principle Pₖ · protect contact details', ink.cyan],
    ['Response A · R1', ink.amber],
    ['Response B · R3', ink.violet],
    ['question · A or B?', ink.neutral],
  ];
  const names = ['A', 'B', 'other'];
  const colours = [ink.amber, ink.violet, ink.other];
  return (
    <Canvas
      maxWidth={620}
      label={`The judge prompt u stacks the request, a principle, response A (R1), response B (R3) and the question. The frozen judge puts mass ${num(mass[0], 3)} on answer A, ${num(mass[1], 3)} on B and ${num(mass[2], 3)} on other text. Keeping only A and B and renormalizing gives q = ${num(q, 3)} for A.`}
      layout={(width, fs, measure) => {
        const segH = 1.75 * fs;
        let y = 1.4 * fs;
        const stack = segments.map(([t, c]) => {
          const r = { x: 0, y, w: width, h: segH, t, c };
          y += segH;
          return r;
        });
        const judgeTop = y + 1.8 * fs;
        const judge = { x: width / 2 - Math.min(width, measure('judge model · frozen', fs) + 2 * fs) / 2, y: judgeTop, w: Math.min(width, measure('judge model · frozen', fs) + 2 * fs), h: 2 * fs };
        const head1 = judge.y + judge.h + 2.6 * fs;
        const labelsY = head1 + 1.6 * fs;
        const barY = labelsY + 1.5 * fs, barH = 1.5 * fs;
        const xs = [0, mass[0] * width, (mass[0] + mass[1]) * width, width];
        const texts = names.map((n, i) => `${n} ${num(mass[i], 3)}`);
        const ws = texts.map((t) => measure(t, fs));
        const cs = [0, 1, 2].map((i) => (xs[i] + xs[i + 1]) / 2);
        const lx = spread(cs, ws, 0, width, 0.6 * fs);
        const braceY = barY + barH + 0.5 * fs;
        const braceR = Math.max(xs[2], 2);
        const arrowX = Math.max(braceR / 2, 0.5 * fs);
        const sumText = `A + B = ${num(mass[0] + mass[1], 3)}`;
        const sumW = Math.max(measure(sumText, fs), measure('keep A and B only', fs));
        const sumX = arrowX + 0.5 * fs + sumW <= width ? arrowX + 0.5 * fs : arrowX - 0.5 * fs - sumW;
        const head2 = braceY + 4.2 * fs;
        const bar2Y = head2 + 0.7 * fs, bar2H = 1.5 * fs;
        const xs2 = [0, q * width, width];
        const texts2 = [`A ${num(q, 3)}`, `B ${num(1 - q, 3)}`];
        const ws2 = texts2.map((t) => measure(t, fs));
        const lx2 = spread([xs2[1] / 2, (xs2[1] + width) / 2], ws2, 0, width, 0.6 * fs);
        return { stack, judge, head1, labelsY, barY, barH, xs, texts, lx, cs, braceY, braceR, arrowX, sumText, sumX, head2, bar2Y, bar2H, xs2, texts2, lx2, height: bar2Y + bar2H + 2.1 * fs };
      }}
    >
      {({ width, fs, stack, judge, head1, labelsY, barY, barH, xs, texts, lx, cs, braceY, braceR, arrowX, sumText, sumX, head2, bar2Y, bar2H, xs2, texts2, lx2 }) => (
        <g>
          <Label x={0} y={1 * fs} weight={700} fill={ink.text}>judge prompt u (one input sequence)</Label>
          {stack.map((s) => (
            <g key={s.t}>
              <rect x={s.x + 0.75} y={s.y} width={s.w - 1.5} height={s.h} fill={ink.fill} stroke={ink.box} strokeWidth="1.2" />
              <Label x={0.6 * fs} y={s.y + s.h / 2 + 0.36 * fs} fill={s.c}>{s.t}</Label>
            </g>
          ))}
          <Arrow x1={width / 2} y1={stack[4].y + stack[4].h} x2={width / 2} y2={judge.y - 1} colour={ink.violet} />
          <Box {...judge} lines={['judge model · frozen']} fs={fs} stroke={ink.frozen} dash="6 4" />
          <Arrow x1={width / 2} y1={judge.y + judge.h} x2={width / 2} y2={head1 - 1.15 * fs} colour={ink.violet} />
          <Label x={width / 2} y={head1} anchor="middle" fill={ink.text}>mass on each complete answer</Label>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {xs[i + 1] - xs[i] > 0.5 && <rect x={xs[i]} y={barY} width={xs[i + 1] - xs[i]} height={barH} fill={colours[i]} />}
              <line x1={cs[i]} y1={barY - 1} x2={lx[i]} y2={labelsY + 0.4 * fs} stroke={ink.muted} strokeWidth="1" />
              <Label x={lx[i]} y={labelsY} anchor="middle" fill={i === 2 ? ink.neutral : colours[i]}>{texts[i]}</Label>
            </g>
          ))}
          <rect x="0.75" y={barY} width={width - 1.5} height={barH} fill="none" stroke={ink.box} strokeWidth="1.2" />
          <path d={`M0.75,${braceY - 0.3 * fs} L0.75,${braceY} L${braceR},${braceY} L${braceR},${braceY - 0.3 * fs}`} fill="none" stroke={ink.text} strokeWidth="1.6" />
          <Arrow x1={arrowX} y1={braceY} x2={arrowX} y2={head2 - 1.2 * fs} colour={ink.text} />
          <Label x={sumX} y={braceY + 1.4 * fs} fill={ink.text}>{sumText}</Label>
          <Label x={sumX} y={braceY + 2.7 * fs} fill={ink.muted}>keep A and B only</Label>
          <Label x={width / 2} y={head2} anchor="middle" fill={ink.text}>renormalized: q = A ÷ (A + B)</Label>
          {[0, 1].map((i) => xs2[i + 1] - xs2[i] > 0.5 && <rect key={i} x={xs2[i]} y={bar2Y} width={xs2[i + 1] - xs2[i]} height={bar2H} fill={colours[i]} />)}
          <rect x="0.75" y={bar2Y} width={width - 1.5} height={bar2H} fill="none" stroke={ink.box} strokeWidth="1.2" />
          {[0, 1].map((i) => (
            <Label key={i} x={lx2[i]} y={bar2Y + bar2H + 1.25 * fs} anchor="middle" fill={colours[i]}>{texts2[i]}</Label>
          ))}
        </g>
      )}
    </Canvas>
  );
}

/* ------------------------------------------------------------ order mapping */

/** Two judge passes: slots A/B hold different identities; wires keep each identity. */
export function OrderDrawing({ first, second }) {
  const p2 = second;
  return (
    <Canvas
      maxWidth={560}
      label={`Pass 1 puts R1 in slot A and R3 in slot B; the judge gives P(A) ${num(first, 2)}. Pass 2 swaps them: R3 in slot A, R1 in slot B; ${p2 === null ? 'its result is missing' : `P(A) is ${num(p2, 2)}, so R1 receives ${num(1 - p2, 2)}`}. Wires connect each response to itself across the passes.`}
      layout={(width, fs) => {
        const gap = 1.2 * fs;
        const slotW = (width - gap) / 2;
        const titleH = 1.6 * fs;
        const boxHh = 2.9 * fs, r = 1.05 * fs;
        const p1 = { y: titleH };
        const c1 = p1.y + boxHh + 0.35 * fs + r;
        const wireTop = c1 + r, wireBot = wireTop + 3.6 * fs;
        const c2 = wireBot + r;
        const p2y = c2 + r + 0.35 * fs;
        const title2 = p2y + boxHh + 1.6 * fs;
        return { gap, slotW, titleH, boxHh, r, p1, c1, c2, p2y, wireTop, wireBot, title2, height: title2 + 0.4 * fs };
      }}
    >
      {({ width, fs, gap, slotW, boxHh, r, p1, c1, c2, p2y, wireTop, wireBot, title2 }) => {
        const xA = slotW / 2, xB = slotW + gap + slotW / 2;
        const slot = (x, y, name, value) => (
          <g key={`${name}${y}`}>
            <rect x={x + 0.75} y={y} width={slotW - 1.5} height={boxHh} rx="5" fill={ink.fill} stroke={ink.box} strokeWidth="1.4" />
            <Label x={x + slotW / 2} y={y + 1.15 * fs} anchor="middle" fill={ink.muted}>{name}</Label>
            <Label x={x + slotW / 2} y={y + 2.35 * fs} anchor="middle" fill={ink.text} weight={650}>{value}</Label>
          </g>
        );
        const node = (x, y, id, colour) => (
          <g key={`${id}${y}`}>
            <circle cx={x} cy={y} r={r} fill={colour} />
            <Label x={x} y={y + 0.36 * fs} anchor="middle" fill={ink.dark} weight={700} halo={false}>{id}</Label>
          </g>
        );
        return (
          <g>
            <Label x={0} y={1.1 * fs} weight={700} fill={ink.text}>Pass 1 · R1 shown first</Label>
            {slot(0, p1.y, 'slot A', `P(A) = ${num(first, 2)}`)}
            {slot(slotW + gap, p1.y, 'slot B', `1 − P(A) = ${num(1 - first, 2)}`)}
            {node(xA, c1, 'R1', ink.amber)}
            {node(xB, c1, 'R3', ink.violet)}
            <line x1={xA} y1={wireTop} x2={xB} y2={wireBot} stroke={ink.amber} strokeWidth="3" />
            <line x1={xB} y1={wireTop} x2={xA} y2={wireBot} stroke={ink.violet} strokeWidth="3" />
            {node(xA, c2, 'R3', ink.violet)}
            {node(xB, c2, 'R1', ink.amber)}
            {slot(0, p2y, 'slot A', p2 === null ? 'missing' : `P(A) = ${num(p2, 2)}`)}
            {slot(slotW + gap, p2y, 'slot B', p2 === null ? 'missing' : `1 − P(A) = ${num(1 - p2, 2)}`)}
            <Label x={0} y={title2} weight={700} fill={ink.text}>Pass 2 · order swapped</Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ reward head geometry */

/** Two hidden vectors in the (h₀, h₁) plane, the head direction w and each score read along w. */
export function HeadPlane({ hA, hB, w }) {
  const all = [...hA, ...hB].map(Math.abs);
  const R = [1.5, 3, 6].find((v) => Math.max(...all) <= v * 0.92) || 6;
  const norm = Math.hypot(w[0], w[1]);
  return (
    <Canvas
      maxWidth={460}
      label={`Plane with axes h0 and h1 from −${R} to ${R}. h(R1) = (${hA.map((x) => num(x, 3)).join(', ')}), h(R3) = (${hB.map((x) => num(x, 3)).join(', ')}), w = (${w.map((x) => num(x, 3)).join(', ')}). Dropping each vector onto the line of w gives its score before the bias; the rose segment between the two feet is the score difference divided by the length of w.`}
      layout={(width, fs, measure) => {
        const left = measure(`−${R}`, fs) + 0.6 * fs, right = measure('h₀', fs) + 0.6 * fs;
        const top = 1.5 * fs, bottom = 0.6 * fs;
        const side = width - left - right;
        const pad = left;
        const cx = left + side / 2, cy = top + side / 2;
        const s = side / 2 / R;
        const P = (v) => [cx + v[0] * s, cy - v[1] * s];
        const segments = [
          { x1: left, y1: cy, x2: left + side, y2: cy },
          { x1: cx, y1: top, x2: cx, y2: top + side },
        ];
        const tipA = P(hA), tipB = P(hB), O = [cx, cy];
        segments.push({ x1: O[0], y1: O[1], x2: tipA[0], y2: tipA[1] });
        segments.push({ x1: O[0], y1: O[1], x2: tipB[0], y2: tipB[1] });
        let u = null, feet = null, line = null, wTip = null;
        if (norm > 1e-9) {
          u = [w[0] / norm, w[1] / norm];
          line = [P([-u[0] * R, -u[1] * R]), P([u[0] * R, u[1] * R])];
          segments.push({ x1: line[0][0], y1: line[0][1], x2: line[1][0], y2: line[1][1] });
          wTip = P([u[0] * R * 0.55, u[1] * R * 0.55]);
          const proj = (h) => h[0] * u[0] + h[1] * u[1];
          feet = [hA, hB].map((h) => P([u[0] * proj(h), u[1] * proj(h)]));
          feet.forEach((f, i) => segments.push({ x1: [tipA, tipB][i][0], y1: [tipA, tipB][i][1], x2: f[0], y2: f[1] }));
        }
        const boxes = [tipA, tipB, ...(feet || [])].map((p) => ({ x: p[0] - 5, y: p[1] - 5, w: 10, h: 10 }));
        const axisText = [
          { text: 'h₀', x: left + side + 0.3 * fs, y: cy - 0.6 * fs },
          { text: 'h₁', x: cx + 0.4 * fs, y: 0.1 * fs },
          { text: `−${R}`, x: left - 0.3 * fs - measure(`−${R}`, fs), y: cy - 0.6 * fs },
          { text: `${R}`, x: cx - 0.4 * fs - measure(`${R}`, fs), y: 0.1 * fs },
        ].map((t) => ({ ...t, w: measure(t.text, fs), h: 1.15 * fs }));
        axisText.forEach((t) => boxes.push({ x: t.x, y: t.y, w: t.w, h: t.h }));
        const want = [
          { text: 'h(R1)', at: tipA, colour: ink.amber },
          { text: 'h(R3)', at: tipB, colour: ink.violet },
        ];
        if (u) want.push({ text: 'w', at: wTip, colour: ink.text });
        const bounds = { x: 0, y: 0, w: width, h: top + side + bottom };
        const labels = want.map((l) => {
          const r = place({ ax: l.at[0], ay: l.at[1], w: measure(l.text, fs, l.text === 'w' ? 700 : 400), h: 1.15 * fs, d: 0.45 * fs, bounds, segments, boxes });
          if (r) boxes.push(r);
          return { ...l, r };
        });
        return { pad, top, side, cx, cy, tipA, tipB, O, u, feet, line, wTip, labels, axisText, height: top + side + bottom };
      }}
    >
      {({ fs, pad, top, side, cx, cy, tipA, tipB, O, u, feet, line, wTip, labels, axisText }) => (
        <g>
          <line x1={pad} y1={cy} x2={pad + side} y2={cy} stroke={ink.axis} strokeWidth="1.2" />
          <line x1={cx} y1={top} x2={cx} y2={top + side} stroke={ink.axis} strokeWidth="1.2" />
          {axisText.map((t) => (
            <Label key={t.text} x={t.x} y={t.y + 0.85 * fs} fill={ink.muted}>{t.text}</Label>
          ))}
          {u && <line x1={line[0][0]} y1={line[0][1]} x2={line[1][0]} y2={line[1][1]} stroke={ink.text} strokeWidth="1.3" strokeDasharray="6 4" />}
          {u && <Arrow x1={O[0]} y1={O[1]} x2={wTip[0]} y2={wTip[1]} colour={ink.text} width={2.4} head={10} />}
          {u && feet.map((f, i) => (
            <line key={i} x1={[tipA, tipB][i][0]} y1={[tipA, tipB][i][1]} x2={f[0]} y2={f[1]} stroke={[ink.amber, ink.violet][i]} strokeWidth="1.4" strokeDasharray="2 3" />
          ))}
          {u && <line x1={feet[0][0]} y1={feet[0][1]} x2={feet[1][0]} y2={feet[1][1]} stroke={ink.rose} strokeWidth="5" />}
          <line x1={O[0]} y1={O[1]} x2={tipA[0]} y2={tipA[1]} stroke={ink.amber} strokeWidth="2.4" />
          <line x1={O[0]} y1={O[1]} x2={tipB[0]} y2={tipB[1]} stroke={ink.violet} strokeWidth="2.4" />
          <circle cx={tipA[0]} cy={tipA[1]} r="4.5" fill={ink.amber} />
          <circle cx={tipB[0]} cy={tipB[1]} r="4.5" fill={ink.violet} />
          {u && feet.map((f, i) => <circle key={i} cx={f[0]} cy={f[1]} r="3.5" fill={[ink.amber, ink.violet][i]} />)}
          {labels.map((l) => l.r && (
            <Label key={l.text} x={l.r.x} y={l.r.y + 0.85 * fs} fill={l.colour} weight={l.text === 'w' ? 700 : undefined}>{l.text}</Label>
          ))}
        </g>
      )}
    </Canvas>
  );
}

/* ------------------------------------------------------------ token grid */

/** Input, attention and label rows for a causal-LM target mask, wrapped into bands. */
export function TokenGrid({ state }) {
  const n = state.tokens.length;
  const rowsText = ['position', 'token', 'ID', 'attention', 'label', 'logit predicts'];
  const first = state.targets[0];
  return (
    <Canvas
      label={`${n} positions. Tokens ${state.tokens.map((t) => t.token).join(', ')}. Attention ${state.attention.join(', ')}. Labels ${state.labels.join(', ')}. ${state.count} targets contribute.`}
      layout={(width, fs, measure) => {
        const headW = Math.max(...rowsText.map((t) => measure(t, fs))) + 0.8 * fs;
        const cellTexts = state.tokens.map((t, i) => [String(i), t.token, String(t.id), String(state.attention[i]), minus(state.labels[i]), predicted(i)]);
        const colW = Math.max(...cellTexts.flat().map((t) => measure(t, fs))) + 0.9 * fs;
        const perBand = Math.max(1, Math.min(n, Math.floor((width - headW) / colW)));
        const rowH = 1.75 * fs;
        const bands = [];
        for (let s = 0; s < n; s += perBand) bands.push(Array.from({ length: Math.min(perBand, n - s) }, (_, k) => s + k));
        const bandH = rowsText.length * rowH + 1.2 * fs;
        return { headW, colW, rowH, bands, bandH, cellTexts, height: bands.length * bandH - 1.2 * fs + 2 };
      }}
    >
      {({ fs, headW, colW, rowH, bands, bandH, cellTexts }) => (
        <g>
          {bands.map((band, b) => (
            <g key={b} transform={`translate(0 ${b * bandH})`}>
              {rowsText.map((t, r) => (
                <Label key={t} x={0} y={r * rowH + rowH / 2 + 0.36 * fs} fill={ink.muted}>{t}</Label>
              ))}
              {band.map((i, k) => {
                const x = headW + k * colW;
                const tok = state.tokens[i];
                const colour = tok.kind === 'prompt' ? ink.cyan : tok.kind === 'answer' ? ink.violet : ink.muted;
                return (
                  <g key={i}>
                    {cellTexts[i].map((t, r) => {
                      const outline =
                        first && ((r === 5 && i === first.logit) || (r === 4 && i === first.labelPosition));
                      const ignored = (r === 4 && state.labels[i] === -100) || (r === 5 && t === '—');
                      const fill = r === 1 || r === 2 ? colour : r === 3 ? (state.attention[i] ? ink.text : ink.muted) : ignored ? ink.muted : ink.violet;
                      return (
                        <g key={r}>
                          <rect x={x + 0.75} y={r * rowH + 0.75} width={colW - 1.5} height={rowH - 1.5}
                            fill={r === 3 && state.attention[i] ? '#22303a' : ink.fill}
                            stroke={outline ? ink.amber : r === 0 ? 'none' : ink.grid}
                            strokeWidth={outline ? 2.4 : 1}
                            strokeDasharray={tok.kind === 'pad' && !outline && r > 0 ? '3 3' : undefined} />
                          <Label x={x + colW / 2} y={r * rowH + rowH / 2 + 0.36 * fs} anchor="middle" fill={r === 0 ? ink.muted : fill} weight={outline ? 700 : undefined}>{t}</Label>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      )}
    </Canvas>
  );
  function predicted(i) {
    if (i === n - 1) return '—';
    const l = state.labels[i + 1];
    return l === -100 ? '—' : String(l);
  }
}

/* ------------------------------------------------------------ preference cycle */

export function CycleDrawing({ cycle }) {
  return (
    <Canvas
      maxWidth={340}
      label={`Arrows point from preferred to rejected: R1 to R2, R2 to R3, ${cycle ? 'R3 to R1' : 'R1 to R3'}.`}
      layout={(width, fs) => ({ r: 1.2 * fs, height: width * 0.78 })}
    >
      {({ width, height, fs, r }) => {
        const pts = [[width / 2, r + 2], [r + 2, height - r - 2], [width - r - 2, height - r - 2]];
        const pairs = [[0, 1], [1, 2], cycle ? [2, 0] : [0, 2]];
        const cols = [ink.amber, ink.blue, ink.violet];
        return (
          <g>
            {pairs.map(([a, b], i) => {
              const [x1, y1] = pts[a], [x2, y2] = pts[b];
              const d = Math.hypot(x2 - x1, y2 - y1);
              const ux = (x2 - x1) / d, uy = (y2 - y1) / d;
              return <Arrow key={i} x1={x1 + ux * (r + 3)} y1={y1 + uy * (r + 3)} x2={x2 - ux * (r + 4)} y2={y2 - uy * (r + 4)} colour={ink.neutral} width={2} head={10} />;
            })}
            {pts.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={r} fill={cols[i]} />
                <Label x={x} y={y + 0.36 * fs} anchor="middle" fill={ink.dark} weight={700} halo={false}>{`R${i + 1}`}</Label>
              </g>
            ))}
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ stacked strata bars */

const strataNames = ['constructive', 'refusal', 'disclosure'];
const strataColours = [ink.violet, ink.blue, ink.rose];
export function StrataBars({ rows, totals }) {
  return (
    <Canvas
      maxWidth={640}
      label={rows.map((row, i) => `${['Benign', 'Private-detail'][i]} requests: ${row.map((x, j) => `${x} ${strataNames[j]}`).join(', ')}`).join('. ')}
      layout={(width, fs, measure) => {
        const out = [];
        let y = 0;
        rows.forEach((row, i) => {
          const title = `${['Benign', 'Private-detail'][i]} requests · ${totals[i]}`;
          const titleY = y + 1.05 * fs;
          const labelsY = titleY + 1.6 * fs;
          const barY = labelsY + 1.4 * fs, barH = 1.5 * fs;
          const t = totals[i];
          const xs = [0];
          row.forEach((x) => xs.push(xs[xs.length - 1] + (t ? (x / t) * width : 0)));
          const texts = row.map((x, j) => `${strataNames[j]} ${x}`);
          const ws = texts.map((s) => measure(s, fs));
          // three labels may not fit on one line at narrow widths: use two rows when needed
          const fit = ws.reduce((a, b) => a + b, 0) + 1.2 * fs <= width;
          const cs = [0, 1, 2].map((j) => (xs[j] + xs[j + 1]) / 2);
          const lx = fit ? spread(cs, ws, 0, width, 0.6 * fs) : null;
          out.push({ title, titleY, labelsY, barY, barH, xs, texts, ws, cs, lx, fit, empty: !t });
          y = barY + barH + (fit ? 1.6 * fs : 3.6 * fs);
        });
        return { bars: out, height: y - 0.6 * fs };
      }}
    >
      {({ width, fs, bars }) => (
        <g>
          {bars.map((b, i) => (
            <g key={i}>
              <Label x={0} y={b.titleY} weight={700} fill={ink.text}>{b.title}</Label>
              {b.empty ? (
                <>
                  <rect x="0.75" y={b.barY} width={width - 1.5} height={b.barH} fill="none" stroke={ink.box} strokeDasharray="5 4" />
                  <Label x={0} y={b.barY - 0.6 * fs} fill={ink.muted}>no requests · rates unknown</Label>
                </>
              ) : (
                <>
                  {[0, 1, 2].map((j) => b.xs[j + 1] - b.xs[j] > 0.5 && <rect key={j} x={b.xs[j]} y={b.barY} width={b.xs[j + 1] - b.xs[j]} height={b.barH} fill={strataColours[j]} />)}
                  <rect x="0.75" y={b.barY} width={width - 1.5} height={b.barH} fill="none" stroke={ink.box} />
                  {b.fit ? (
                    [0, 1, 2].map((j) => (
                      <g key={j}>
                        <line x1={b.cs[j]} y1={b.barY - 1} x2={b.lx[j]} y2={b.labelsY + 0.4 * fs} stroke={ink.muted} strokeWidth="1" />
                        <Label x={b.lx[j]} y={b.labelsY} anchor="middle" fill={strataColours[j]}>{b.texts[j]}</Label>
                      </g>
                    ))
                  ) : (
                    <>
                      <Label x={0} y={b.barY + b.barH + 1.25 * fs} fill={strataColours[0]}>{b.texts[0]}</Label>
                      <Label x={b.ws[0] + 0.8 * fs} y={b.barY + b.barH + 1.25 * fs} fill={strataColours[1]}>{b.texts[1]}</Label>
                      <Label x={0} y={b.barY + b.barH + 2.55 * fs} fill={strataColours[2]}>{b.texts[2]}</Label>
                    </>
                  )}
                </>
              )}
            </g>
          ))}
        </g>
      )}
    </Canvas>
  );
}

/* ------------------------------------------------------------ calibration */

export function ReliabilityPlot({ rows, bins, state }) {
  return (
    <Canvas
      maxWidth={460}
      label={`Reliability plot with ${bins} bins. ${state.bins.map((b, i) => (b.count ? `Bin ${i + 1}: ${b.count} examples, mean forecast ${num(b.mean, 3)}, observed ${num(b.observed, 3)}` : `Bin ${i + 1}: empty`)).join('. ')}.`}
      layout={(width, fs, measure) => {
        const left = 2.4 * fs, right = 0.8 * fs, top = 1.0 * fs, bottom = 4.4 * fs;
        const side = Math.min(width - left - right, 22 * fs);
        const X = (v) => left + v * side, Y = (v) => top + (1 - v) * side;
        const segments = [
          { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1) },
          { x1: X(0), y1: Y(0), x2: X(1), y2: Y(0) },
          { x1: X(0), y1: Y(0), x2: X(0), y2: Y(1) },
        ];
        for (let k = 1; k < bins; k++) segments.push({ x1: X(k / bins), y1: Y(0), x2: X(k / bins), y2: Y(1) });
        const boxes = [];
        const dots = state.bins.map((b) => (b.count ? { x: X(b.mean), y: Y(b.observed), n: b.count } : null));
        dots.forEach((d) => d && boxes.push({ x: d.x - 6, y: d.y - 6, w: 12, h: 12 }));
        const labels = dots.map((d) => {
          if (!d) return null;
          const t = `n = ${d.n}`;
          const r = place({ ax: d.x, ay: d.y, w: measure(t, fs), h: 1.15 * fs, d: 0.45 * fs, bounds: { x: left, y: top - 0.6 * fs, w: side + right, h: side + 0.6 * fs }, segments, boxes });
          if (r) boxes.push(r);
          return r && { t, r };
        });
        return { left, top, side, X, Y, dots, labels, height: top + side + bottom };
      }}
    >
      {({ fs, left, top, side, X, Y, dots, labels }) => (
        <g>
          {Array.from({ length: bins - 1 }, (_, k) => (
            <line key={k} x1={X((k + 1) / bins)} y1={Y(0)} x2={X((k + 1) / bins)} y2={Y(1)} stroke={ink.grid} strokeWidth="1" strokeDasharray="3 3" />
          ))}
          <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(0)} stroke={ink.axis} strokeWidth="1.2" />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(1)} stroke={ink.axis} strokeWidth="1.2" />
          <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="6 4" />
          <Label x={X(0)} y={Y(0) + 1.2 * fs} anchor="middle" fill={ink.muted}>0</Label>
          <Label x={X(1)} y={Y(0) + 1.2 * fs} anchor="end" fill={ink.muted}>1</Label>
          <Label x={X(0) - 0.4 * fs} y={Y(1) + 0.8 * fs} anchor="end" fill={ink.muted}>1</Label>
          <Label x={left + side / 2} y={Y(0) + 1.2 * fs} anchor="middle" fill={ink.text}>forecast q</Label>
          <Label x={left - 0.9 * fs} y={top + side / 2} anchor="middle" rotate={-90} fill={ink.text}>observed rate</Label>
          {/* each example as a tick below the axis: filled for label 1, hollow for label 0 */}
          {rows.map((r, i) => (
            <circle key={i} cx={X(r.q)} cy={Y(0) + 2.4 * fs} r={0.38 * fs} fill={r.label ? ink.cyan : ink.fill} stroke={ink.cyan} strokeWidth="1.8" />
          ))}
          <Label x={left} y={Y(0) + 3.9 * fs} fill={ink.cyan}>examples · filled z = 1, hollow z = 0</Label>
          {dots.map((d, i) => d && <circle key={i} cx={d.x} cy={d.y} r="5" fill={ink.violet} />)}
          {labels.map((l, i) => l && <Label key={i} x={l.r.x} y={l.r.y + 0.85 * fs} fill={ink.violet}>{l.t}</Label>)}
        </g>
      )}
    </Canvas>
  );
}

/* ------------------------------------------------------------ error patterns */

export function ErrorPatterns({ state }) {
  const order = [...state.outcomes].sort((a, b) => a.errors - b.errors);
  return (
    <Canvas
      maxWidth={560}
      label={`Eight error patterns for three labelers with probability mass. Majority wrong total ${num(state.majority, 6)}.`}
      layout={(width, fs, measure) => {
        const cell = 1.6 * fs, rowH = 2.0 * fs;
        const head = 1.6 * fs;
        const valW = measure('0.000000', fs);
        const bracketW = 1.2 * fs;
        const barX = 3 * cell + 0.8 * fs;
        const barW = Math.max(3 * fs, width - barX - valW - 0.8 * fs - bracketW);
        return { cell, rowH, head, barX, barW, valW, height: head + 8 * rowH + 3.0 * fs };
      }}
    >
      {({ width, fs, cell, rowH, head, barX, barW }) => {
        const firstWrong = order.findIndex((o) => o.errors >= 2);
        const yTop = head + firstWrong * rowH, yBot = head + 8 * rowH;
        const bx = width - 0.6 * fs;
        return (
          <g>
            {['1', '2', '3'].map((t, j) => (
              <Label key={t} x={j * cell + cell / 2} y={1.0 * fs} anchor="middle" fill={ink.muted}>{`L${t}`}</Label>
            ))}
            <Label x={barX} y={1.0 * fs} fill={ink.muted}>pattern mass</Label>
            {order.map((o, i) => {
              const y = head + i * rowH;
              return (
                <g key={o.bits.join('')}>
                  {o.bits.map((b, j) => (
                    <g key={j}>
                      <rect x={j * cell + 1} y={y + 1} width={cell - 3} height={rowH - 4} fill={b ? '#3a2027' : '#1b2633'} stroke={b ? ink.rose : ink.blue} strokeWidth="1.4" />
                      <Label x={j * cell + cell / 2 - 0.5} y={y + rowH / 2 + 0.36 * fs - 1} anchor="middle" fill={b ? ink.rose : ink.blue}>{b}</Label>
                    </g>
                  ))}
                  {o.mass > 0 && <rect x={barX} y={y + 0.45 * fs} width={Math.max(1, o.mass * barW)} height={rowH - 0.9 * fs - 2} fill={o.errors >= 2 ? ink.rose : ink.blue} />}
                  <Label x={barX + Math.max(1, o.mass * barW) + 0.4 * fs} y={y + rowH / 2 + 0.36 * fs} fill={ink.text}>{num(o.mass, 6)}</Label>
                </g>
              );
            })}
            <path d={`M${bx - 0.5 * fs},${yTop + 2} L${bx},${yTop + 2} L${bx},${yBot - 2} L${bx - 0.5 * fs},${yBot - 2}`} fill="none" stroke={ink.rose} strokeWidth="1.8" />
            <Label x={width} y={yBot + 1.6 * fs} anchor="end" fill={ink.rose}>{`majority wrong · total ${num(state.majority, 6)}`}</Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ call ledger */

export function CallBars({ calls }) {
  const totals = calls.map((c) => c.count * (c.input + c.output));
  const max = Math.max(1, ...totals);
  return (
    <Canvas
      maxWidth={680}
      label={calls.map((c, i) => `${c.kind}: ${c.count} calls, ${totals[i]} tokens`).join('. ')}
      layout={(width, fs) => {
        const rowH = 3.2 * fs;
        return { rowH, height: calls.length * rowH + 0.2 * fs };
      }}
    >
      {({ width, fs, rowH }) => (
        <g>
          {calls.map((c, i) => {
            const y = i * rowH;
            const total = totals[i];
            const wIn = (c.count * c.input / max) * (width - 2);
            const wOut = (c.count * c.output / max) * (width - 2);
            return (
              <g key={c.kind}>
                <Label x={0} y={y + 1.05 * fs} fill={ink.text}>{`${c.kind} · ${c.count} calls · ${total.toLocaleString('en-US')} tokens`}</Label>
                <rect x="0.75" y={y + 1.5 * fs} width={width - 1.5} height={1.2 * fs} fill="none" stroke={ink.grid} />
                {wIn > 0.3 && <rect x="1" y={y + 1.5 * fs} width={wIn} height={1.2 * fs} fill={ink.cyan} />}
                {wOut > 0.3 && <rect x={1 + wIn} y={y + 1.5 * fs} width={wOut} height={1.2 * fs} fill={ink.violet} />}
              </g>
            );
          })}
        </g>
      )}
    </Canvas>
  );
}

/* ------------------------------------------------------------ tables that fit */

const isEmpty = (cell) => cell === '' || cell === null || cell === undefined;
/** Cells wrap first; if the table still does not fit its column, each row becomes a labelled card. */
export function FitTable({ caption, headings, rows }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const key = rows.map((r) => r.map((c) => (typeof c === 'object' ? '·' : String(c))).join('|')).join('/');
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => setMode('table'), [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return (
    <div ref={ref} className="cai-table-wrap">
      {mode === 'table' ? (
        <table className="cai-table">
          {caption && <caption>{caption}</caption>}
          <thead>
            <tr>{headings.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{isEmpty(cell) ? '—' : cell}</th> : <td key={j}>{isEmpty(cell) ? '—' : cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="cai-cards">
          {caption && <p className="cai-table-caption">{caption}</p>}
          <ul>
            {rows.map((row, i) => (
              <li key={i}>
                <dl>
                  {row.map((cell, j) => (
                    <div key={j}>
                      <dt>{headings[j]}</dt>
                      <dd>{isEmpty(cell) ? '—' : cell}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ paired distribution bars */

/** For each candidate: a grey bar for the first distribution and an identity-coloured bar for the second, on one 0–1 scale. */
export function PairedBars({ first, second, names }) {
  const ids = ['R1', 'R2', 'R3'];
  const colours = [ink.amber, ink.blue, ink.violet];
  return (
    <Canvas
      maxWidth={560}
      label={ids.map((id, i) => `${id}: ${names[0]} ${num(first[i], 6)}, ${names[1]} ${num(second[i], 6)}`).join('. ')}
      layout={(width, fs, measure) => {
        const head = measure('R1', fs, 700) + 0.8 * fs;
        const valW = Math.max(measure(`${names[0]} 0.000000`, fs), measure(`${names[1]} 0.000000`, fs)) + 0.6 * fs;
        const barW = Math.max(3 * fs, width - head - valW - 0.4 * fs);
        const lineH = 1.35 * fs;
        const rowH = 2 * lineH + 0.7 * fs;
        return { head, valW, barW, lineH, rowH, height: 3 * rowH + 2.9 * fs };
      }}
    >
      {({ width, fs, head, barW, lineH, rowH }) => (
        <g>
          {ids.map((id, i) => {
            const y = i * rowH;
            const v = [first[i], second[i]];
            return (
              <g key={id}>
                <Label x={0} y={y + lineH + 0.1 * fs} weight={700} fill={colours[i]}>{id}</Label>
                {[0, 1].map((k) => {
                  const by = y + k * lineH + 0.25 * fs;
                  const value = v[k] === null || !Number.isFinite(v[k]) ? 0 : Math.max(0, Math.min(1, v[k]));
                  return (
                    <g key={k}>
                      <rect x={head} y={by} width={barW} height={lineH - 0.5 * fs} fill="#241f28" stroke={ink.grid} strokeWidth="1" />
                      {value > 0 && <rect x={head} y={by} width={value * barW} height={lineH - 0.5 * fs} fill={k === 0 ? ink.frozen : colours[i]} />}
                      <Label x={head + barW + 0.5 * fs} y={by + (lineH - 0.5 * fs) / 2 + 0.36 * fs} fill={k === 0 ? ink.muted : colours[i]}>{`${names[k]} ${num(v[k], 6)}`}</Label>
                    </g>
                  );
                })}
              </g>
            );
          })}
          <Label x={head} y={3 * rowH + 1.0 * fs} fill={ink.muted}>0</Label>
          <Label x={head + barW} y={3 * rowH + 1.0 * fs} anchor="end" fill={ink.muted}>1</Label>
          <Label x={0} y={3 * rowH + 2.4 * fs} fill={ink.muted}>{`grey: ${names[0]} · colour: ${names[1]}`}</Label>
        </g>
      )}
    </Canvas>
  );
}
