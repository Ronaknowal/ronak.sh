import { Canvas, Label, Lines, Markers, ink, textWidth, wrap } from './ErShared.jsx';
import { lcgDraws } from '../../../data/exact-resume-models.js';

/* Static drawings for the exact-resume lesson. Every number is computed from
 * exact-resume-models.js, which mirrors scalar_trace in exact_resume.py. */

export const LINE = 1.3;

export const roles = {
  data: { stroke: ink.data, fill: ink.dataFill, text: ink.data },
  param: { stroke: ink.param, fill: ink.paramFill, text: ink.param },
  computed: { stroke: ink.computed, fill: ink.computedFill, text: ink.computed },
  neutral: { stroke: ink.axis, fill: '#141516', text: ink.text },
  used: { stroke: ink.axis, fill: '#2a2c2f', text: ink.muted },
  dim: { stroke: ink.dim, fill: 'none', text: ink.muted, dash: '4 3' },
  wrong: { stroke: ink.wrong, fill: ink.wrongFill, text: ink.wrong, dash: '5 3' },
  grad: { stroke: ink.grad, fill: '#2b1a10', text: ink.grad },
};

/** Lay cells of given widths left to right, starting a new line when the next cell
 * would pass maxWidth. Returns each cell's x and line index, and the line count. */
export function flow(widths, maxWidth, gap) {
  let x = 0, line = 0;
  const placed = widths.map(w => {
    if (x > 0 && x + w > maxWidth) { x = 0; line += 1; }
    const at = { x, line };
    x += w + gap;
    return at;
  });
  return { placed, lines: line + 1 };
}

/** A rectangle with one centred label; `traced` adds the white outline. */
export function Cell({ x, y, w, h, text, role = 'neutral', fs, traced, textFill }) {
  const s = roles[role];
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="2" fill={s.fill} stroke={s.stroke} strokeWidth="1.3" strokeDasharray={s.dash} />
    {traced && <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="3" fill="none" stroke={ink.trace} strokeWidth="2" />}
    {text !== undefined && text !== '' && <Label x={x + w / 2} y={y + h / 2 + 0.36 * fs} anchor="middle" fill={textFill || s.text}>{text}</Label>}
  </g>;
}

/** Signed value with a typographic minus and a fixed number of decimals. */
export const signedFixed = (value, digits) => {
  const text = Math.abs(value) < 0.5 * 10 ** -digits ? (0).toFixed(digits) : Math.abs(value).toFixed(digits);
  return value < 0 && text !== (0).toFixed(digits) ? `−${text}` : `+${text}`;
};
export const fixed = (value, digits) => {
  const text = Math.abs(value).toFixed(digits);
  return value < 0 && Number(text) !== 0 ? `−${text}` : text;
};

/* ============================================================ §2 · the checkpoint as a bundle */

export const BUNDLE = [
  { key: 'model', owner: 'model', state: 'weights w, persistent buffers', decides: 'the prediction for the next batch', role: 'param' },
  { key: 'optimizer', owner: 'optimizer', state: 'momentum v, step counts', decides: 'the step: v\u00a0←\u00a0μv\u00a0+\u00a0g, then w\u00a0←\u00a0w\u00a0−\u00a0ηv', role: 'computed' },
  { key: 'scheduler', owner: 'scheduler', state: 'clock: updates completed', decides: 'the learning rate η', role: 'neutral' },
  { key: 'rng', owner: 'random generators', state: 'position in each stream', decides: 'the input noise and the dropout mask', role: 'neutral' },
  { key: 'loader', owner: 'loader', state: 'permutation, cursor, epoch', decides: 'the row IDs of the next batch', role: 'data' },
  { key: 'loop', owner: 'loop', state: 'completed updates k', decides: 'the next update is number k + 1', role: 'neutral' },
];
const CONTRACT = { key: 'contract', owner: 'contract', state: 'schema version, data hash, configuration', decides: 'checked before anything loads: a mismatch stops the restart', role: 'dim' };

function bundleLayout(W, fs) {
  const pad = 0.5 * fs;
  const wide = W >= 30 * fs;
  let y = 4;
  const rows = [];
  if (wide) {
    const arrowW = 3 * fs;
    const colW = (W - 8 - arrowW) / 2;
    const bx = 4 + 0.6 * fs, bw = colW - 1.2 * fs, dx = 4 + colW + arrowW;
    const headL = wrap('checkpoint after update k', fs, colW);
    const headR = wrap('what it decides in update k + 1', fs, colW);
    const headY = y;
    y += Math.max(headL.length, headR.length) * LINE * fs + 0.5 * fs;
    const outlineTop = y;
    y += 0.6 * fs;
    const place = item => {
      const box = [item.owner, ...wrap(item.state, fs, bw - 2 * pad)];
      const dec = wrap(item.decides, fs, colW);
      const boxH = box.length * LINE * fs + 2 * pad;
      const decH = dec.length * LINE * fs;
      const h = Math.max(boxH, decH);
      const row = { item, box, dec, top: y, h, boxTop: y + (h - boxH) / 2, boxH, decTop: y + (h - decH) / 2, bx, bw, dx, wide };
      y += h + 0.6 * fs;
      return row;
    };
    BUNDLE.forEach(item => rows.push(place(item)));
    const outlineBottom = y;
    y += 1.2 * fs;
    const contract = place(CONTRACT);
    return { wide, pad, headL, headR, headY, colW, dx, outline: { x: 4, y: outlineTop, w: colW, h: outlineBottom - outlineTop }, rows, contract, height: y + 4 };
  }
  const head = wrap('each piece of a checkpoint taken after update k, and what it decides in update k + 1', fs, W - 8);
  const headY = y;
  y += head.length * LINE * fs + 0.6 * fs;
  const bx = 4, bw = W - 8, dx = 4 + 2.6 * fs;
  const place = item => {
    const box = [item.owner, ...wrap(item.state, fs, bw - 2 * pad)];
    const dec = wrap(item.decides, fs, W - 4 - dx);
    const boxH = box.length * LINE * fs + 2 * pad;
    const boxTop = y;
    const decTop = boxTop + boxH + 0.35 * fs;
    const h = boxH + 0.35 * fs + dec.length * LINE * fs;
    const row = { item, box, dec, top: y, h, boxTop, boxH, decTop, bx, bw, dx, wide };
    y += h + 0.9 * fs;
    return row;
  };
  BUNDLE.forEach(item => rows.push(place(item)));
  y += 0.4 * fs;
  const contract = place(CONTRACT);
  return { wide, pad, head, headY, rows, contract, height: y + 4 };
}

function BundleRow({ row, fs, pad, marker }) {
  const s = roles[row.item.role];
  const out = [];
  out.push(<rect key="b" x={row.bx} y={row.boxTop} width={row.bw} height={row.boxH} rx="3" fill={s.fill === 'none' ? 'none' : s.fill} stroke={s.stroke} strokeWidth="1.4" strokeDasharray={s.dash} />);
  row.box.forEach((line, i) => out.push(<Label key={`t${i}`} x={row.bx + pad} y={row.boxTop + pad + (i * LINE + 0.95) * fs} fill={i === 0 ? s.text : ink.text} weight={i === 0 ? 600 : undefined}>{line}</Label>));
  const dash = row.item.role === 'dim' ? '5 4' : undefined;
  if (row.wide) {
    const ay = row.boxTop + row.boxH / 2;
    out.push(<line key="a" x1={row.bx + row.bw} y1={ay} x2={row.dx - 0.4 * fs} y2={ay} stroke={ink.axis} strokeWidth="1.6" strokeDasharray={dash} markerEnd={`url(#${marker}-fwd)`} />);
  } else {
    const ax = row.bx + 1.1 * fs, ay = row.decTop + 0.6 * fs;
    out.push(<path key="a" d={`M${ax},${row.boxTop + row.boxH} L${ax},${ay} L${row.dx - 0.4 * fs},${ay}`} fill="none" stroke={ink.axis} strokeWidth="1.6" strokeDasharray={dash} markerEnd={`url(#${marker}-fwd)`} />);
  }
  out.push(<Lines key="d" x={row.dx} y={row.decTop + 0.95 * fs} lines={row.dec} fs={fs} fill={ink.text} />);
  return <g>{out}</g>;
}

export function CheckpointBundleFigure() {
  const describe = `A checkpoint taken after update k holds six pieces of state, each deciding part of update k + 1. ${BUNDLE.map(b => `The ${b.owner} holds ${b.state}; it decides ${b.decides}.`).join(' ')} A seventh entry, the contract (${CONTRACT.state}), is not restored into anything: it is checked before anything loads, and a mismatch stops the restart.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => bundleLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = bundleLayout(W, fs);
    const out = [<Markers key="m" id="erb" />];
    if (L.wide) {
      out.push(<Lines key="hl" x={4} y={L.headY + 0.95 * fs} lines={L.headL} fs={fs} fill={ink.text} weight={600} />);
      out.push(<Lines key="hr" x={L.dx} y={L.headY + 0.95 * fs} lines={L.headR} fs={fs} fill={ink.text} weight={600} />);
      out.push(<rect key="o" x={L.outline.x} y={L.outline.y} width={L.outline.w} height={L.outline.h} rx="6" fill="none" stroke={ink.muted} strokeWidth="1.6" />);
    } else {
      out.push(<Lines key="h" x={4} y={L.headY + 0.95 * fs} lines={L.head} fs={fs} fill={ink.text} weight={600} />);
    }
    L.rows.forEach((row, i) => out.push(<BundleRow key={i} row={row} fs={fs} pad={L.pad} marker="erb" />));
    out.push(<BundleRow key="c" row={L.contract} fs={fs} pad={L.pad} marker="erb" />);
    return out;
  }}</Canvas>;
}

/* ============================================================ §2 · seed versus state */

const DRAWS = lcgDraws(7, 8);
export const TAPES = [
  { title: '1 · the run after update 3', used: 3, head: 3, repeat: false, note: `draws 1–3 went to updates 1–3; the generator state is now ${DRAWS[2].state}` },
  { title: '2 · restart by seeding with 7 again', used: 0, head: 0, repeat: true, note: `update 4 gets draw 1, noise ${signedFixed(DRAWS[0].noise, 3)}: a repeat of update 1's draw` },
  { title: `3 · restart by restoring the saved state ${DRAWS[2].state}`, used: 3, head: 3, repeat: false, note: `update 4 gets draw 4, noise ${signedFixed(DRAWS[3].noise, 3)}, as in the run that never stopped` },
];

function tapeLayout(W, fs) {
  const maxW = W - 8;
  const cw = Math.max(textWidth('8', fs) + 0.9 * fs, 2.2 * fs), ch = 1.6 * fs, gap = 0.3 * fs;
  const n = Math.max(5, Math.min(8, Math.floor((maxW - 6) / (cw + gap))));
  let y = 4;
  const tapes = TAPES.map(tape => {
    const title = wrap(tape.title, fs, maxW);
    const titleY = y; y += title.length * LINE * fs + 0.3 * fs;
    const headY = y; y += 1.5 * fs;
    const cellTop = y; y += ch + 0.35 * fs;
    const note = wrap(tape.note, fs, maxW);
    const noteY = y; y += note.length * LINE * fs + 1.1 * fs;
    return { tape, title, titleY, headY, cellTop, note, noteY };
  });
  return { cw, ch, gap, n, tapes, height: y - 0.7 * fs };
}

export function SeedTapeFigure() {
  const describe = `The scalar model's generator drawn as a tape of draws. ${TAPES.map(t => `${t.title}: the read head waits before draw ${t.head + 1}; ${t.note}.`).join(' ')}`;
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => tapeLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = tapeLayout(W, fs);
    const out = [];
    L.tapes.forEach((t, r) => {
      out.push(<Lines key={`t${r}`} x={4} y={t.titleY + 0.95 * fs} lines={t.title} fs={fs} fill={ink.text} weight={600} />);
      for (let i = 0; i < L.n; i += 1) {
        const x = 6 + i * (L.cw + L.gap);
        const used = i < t.tape.used;
        const repeat = t.tape.repeat && i < 3;
        out.push(<Cell key={`c${r}${i}`} x={x} y={t.cellTop} w={L.cw} h={L.ch} text={String(i + 1)} role={repeat ? 'wrong' : used ? 'used' : 'neutral'} fs={fs} traced={i === t.tape.head} />);
      }
      const hx = 6 + t.tape.head * (L.cw + L.gap) + L.cw / 2;
      const ty = t.headY + 1.3 * fs;
      out.push(<path key={`h${r}`} d={`M${hx - 0.45 * fs},${ty - 0.7 * fs} L${hx + 0.45 * fs},${ty - 0.7 * fs} L${hx},${ty} Z`} fill={ink.trace} />);
      out.push(<Label key={`hl${r}`} x={hx + 0.8 * fs} y={ty - 0.15 * fs} fill={ink.text}>head</Label>);
      out.push(<Lines key={`n${r}`} x={4} y={t.noteY + 0.95 * fs} lines={t.note} fs={fs} fill={t.tape.repeat ? ink.wrong : ink.muted} />);
    });
    return out;
  }}</Canvas>;
}

/* ============================================================ §3 · the update loop and its checkpoint boundary */

export const STAGES = [
  { text: 'fetch: the loader hands over the next row IDs', grad: false },
  { text: 'forward pass and loss', grad: false },
  { text: 'backward: gradients add into .grad', grad: true },
  { text: 'optimizer.step(): w and v change', grad: true },
  { text: 'scheduler.step(): the clock advances, η may change', grad: true },
  { text: 'zero_grad(): .grad is emptied', grad: false },
];
export const LOOP_NOTES = [
  { mark: 'safe', text: 'checkpoint here: the update is complete, .grad is empty and the next update has not started' },
  { mark: 'A', text: 'inside an accumulation group (dashed loop): would also need the partial gradient sums, the target count for the loss denominator and the position in the group' },
  { mark: 'B', text: 'between optimizer.step() and scheduler.step(): w and v have moved but η has not; would need a record of which steps already ran' },
];

function loopLayout(W, fs) {
  const pad = 0.5 * fs;
  const laneOuter = 4 + 0.9 * fs, laneInner = 4 + 2.7 * fs, colX = 4 + 3.9 * fs;
  const s = 1.3 * fs;
  const bw = Math.min(W - 4 - s - 1 * fs - colX, 22 * fs);
  const slotX = colX + bw + 0.8 * fs;
  let y = 4;
  const slotHeadY = y; y += LINE * fs + 0.3 * fs;
  const gap = 2.2 * fs;
  const stages = STAGES.map(stage => {
    const lines = wrap(stage.text, fs, bw - 2 * pad);
    const h = lines.length * LINE * fs + 2 * pad;
    const at = { stage, lines, top: y, h, mid: y + h / 2 };
    y += h + gap;
    return at;
  });
  y += -gap + 1.6 * fs;
  const noteX = 4 + 2.4 * fs;
  const notes = LOOP_NOTES.map(note => {
    const lines = wrap(note.text, fs, W - 4 - noteX);
    const at = { note, lines, top: y };
    y += lines.length * LINE * fs + 0.7 * fs;
    return at;
  });
  return { pad, laneOuter, laneInner, colX, bw, s, slotX, slotHeadY, stages, gap, noteX, notes, height: y + 4 };
}

/** The safe-checkpoint mark: an amber diamond with a white outline and a check drawn as strokes. */
function SafeMark({ x, y, r }) {
  return <g>
    <path d={`M${x},${y - r} L${x + r},${y} L${x},${y + r} L${x - r},${y} Z`} fill={ink.param} stroke={ink.trace} strokeWidth="1.6" />
    <path d={`M${x - 0.42 * r},${y + 0.02 * r} L${x - 0.08 * r},${y + 0.36 * r} L${x + 0.45 * r},${y - 0.34 * r}`} fill="none" stroke={ink.ground} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </g>;
}
/** An unsafe point: a dashed blue ring with its letter. */
function UnsafeMark({ x, y, r, letter, fs }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={ink.wrongFill} stroke={ink.wrong} strokeWidth="1.6" strokeDasharray="3 2" />
    <text x={x} y={y + 0.36 * fs} textAnchor="middle" style={{ fill: ink.wrong, fontWeight: 600 }}>{letter}</text>
  </g>;
}

export function LoopBoundaryFigure() {
  const describe = `One training update drawn as a loop of six steps: ${STAGES.map((st, i) => `${i + 1}, ${st.text}, gradient buffer ${st.grad ? 'full' : 'empty'}`).join('; ')}. A return arrow from step 6 back to step 1 carries the safe checkpoint mark. A dashed inner loop from step 3 back to step 1 repeats for each micro-batch of an accumulation group and carries unsafe point A. Unsafe point B sits on the arrow between step 4 and step 5. ${LOOP_NOTES.map(n => `${n.mark === 'safe' ? 'Safe point' : `Point ${n.mark}`}: ${n.text}.`).join(' ')}`;
  return <Canvas label={describe} maxWidth={680} height={(W, fs) => loopLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = loopLayout(W, fs);
    const out = [<Markers key="m" id="erl" />];
    const r = 0.75 * fs;
    out.push(<Label key="gh" x={L.slotX + L.s} y={L.slotHeadY + 0.95 * fs} anchor="end" fill={ink.grad}>grad</Label>);
    const first = L.stages[0], third = L.stages[2], last = L.stages[5];
    // Outer return loop: zero_grad back to fetch, through the safe checkpoint.
    out.push(<path key="outer" d={`M${L.colX},${last.mid} L${L.laneOuter},${last.mid} L${L.laneOuter},${first.mid - 0.3 * fs} L${L.colX - 1},${first.mid - 0.3 * fs}`} fill="none" stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#erl-fwd)" />);
    // Inner accumulation loop: backward back to fetch, dashed.
    // The ring A interrupts the dashed loop rather than sitting on top of it.
    const aY = (first.mid + 0.3 * fs + third.mid) / 2;
    out.push(<path key="inner1" d={`M${L.colX},${third.mid} L${L.laneInner},${third.mid} L${L.laneInner},${aY + r + 2}`} fill="none" stroke={ink.muted} strokeWidth="1.6" strokeDasharray="5 4" />);
    out.push(<path key="inner2" d={`M${L.laneInner},${aY - r - 2} L${L.laneInner},${first.mid + 0.3 * fs} L${L.colX - 1},${first.mid + 0.3 * fs}`} fill="none" stroke={ink.muted} strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#erl-fwd)" />);
    L.stages.forEach((st, i) => {
      out.push(<rect key={`b${i}`} x={L.colX} y={st.top} width={L.bw} height={st.h} rx="3" fill="#141516" stroke={ink.op} strokeWidth="1.3" />);
      out.push(<Lines key={`t${i}`} x={L.colX + L.pad} y={st.top + L.pad + 0.95 * fs} lines={st.lines} fs={fs} fill={ink.text} />);
      out.push(<rect key={`g${i}`} x={L.slotX} y={st.mid - L.s / 2} width={L.s} height={L.s} rx="2" fill={st.stage.grad ? ink.grad : 'none'} stroke={st.stage.grad ? ink.grad : ink.dim} strokeWidth="1.4" strokeDasharray={st.stage.grad ? undefined : '3 2'} />);
      if (i < L.stages.length - 1) {
        const next = L.stages[i + 1];
        const ax = L.colX + L.bw / 2;
        if (i === 3) {
          const bY = (st.top + st.h + next.top) / 2;
          out.push(<line key={`a${i}a`} x1={ax} y1={st.top + st.h} x2={ax} y2={bY - r - 2} stroke={ink.axis} strokeWidth="1.6" />);
          out.push(<line key={`a${i}b`} x1={ax} y1={bY + r + 2} x2={ax} y2={next.top - 1} stroke={ink.axis} strokeWidth="1.6" markerEnd="url(#erl-fwd)" />);
          out.push(<UnsafeMark key="B" x={ax} y={bY} r={r} letter="B" fs={fs} />);
        } else out.push(<line key={`a${i}`} x1={ax} y1={st.top + st.h} x2={ax} y2={next.top - 1} stroke={ink.axis} strokeWidth="1.6" markerEnd="url(#erl-fwd)" />);
      }
    });
    out.push(<UnsafeMark key="A" x={L.laneInner} y={aY} r={r} letter="A" fs={fs} />);
    out.push(<SafeMark key="S" x={L.laneOuter} y={last.mid - 2 * fs} r={0.85 * fs} />);
    L.notes.forEach((n, i) => {
      const cy = n.top + 0.6 * fs;
      if (n.note.mark === 'safe') out.push(<SafeMark key={`nm${i}`} x={4 + 0.9 * fs} y={cy} r={0.75 * fs} />);
      else out.push(<UnsafeMark key={`nm${i}`} x={4 + 0.9 * fs} y={cy} r={r} letter={n.note.mark} fs={fs} />);
      out.push(<Lines key={`nt${i}`} x={L.noteX} y={n.top + 0.95 * fs} lines={n.lines} fs={fs} fill={n.note.mark === 'safe' ? ink.text : ink.wrong} />);
    });
    return out;
  }}</Canvas>;
}
