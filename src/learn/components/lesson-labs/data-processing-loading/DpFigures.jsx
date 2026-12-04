import { Canvas, Label, Lines, Markers, ink, textWidth, wrap } from './DpShared.jsx';
import { ROW_PATH, SHUFFLE_TRACE } from '../../../data/data-processing-models.js';

/* Drawings for the Data Processing & Loading lesson. Every number comes from
 * data-processing-models.js, whose constants are the real output of data_pipeline.py. */

export const roles = {
  data: { stroke: ink.data, fill: ink.dataFill, text: ink.data },
  param: { stroke: ink.param, fill: ink.paramFill, text: ink.param },
  computed: { stroke: ink.computed, fill: ink.computedFill, text: ink.computed },
  neutral: { stroke: ink.axis, fill: '#141516', text: ink.text },
  dim: { stroke: ink.dim, fill: 'none', text: ink.muted, dash: '4 3' },
  wrong: { stroke: ink.wrong, fill: ink.wrongFill, text: ink.wrong, dash: '5 3' },
};

const LINE = 1.3;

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

/** A rectangle with one centred label. `traced` adds the white outline used for
 * the element being followed. */
export function Cell({ x, y, w, h, text, role = 'neutral', fs, traced, hatch }) {
  const s = roles[role];
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="2" fill={hatch ? `url(#${hatch})` : s.fill} stroke={s.stroke} strokeWidth="1.3" strokeDasharray={s.dash} />
    {traced && <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="3" fill="none" stroke={ink.trace} strokeWidth="2" />}
    {text !== undefined && text !== '' && <Label x={x + w / 2} y={y + h / 2 + 0.36 * fs} anchor="middle" fill={s.text}>{text}</Label>}
  </g>;
}

/* ============================================================ §1 · one row through the pipeline */

const fmt = value => String(value).replace(/-/g, '−');

function stripCells(values, fs) {
  const pad = 0.8 * fs;
  return [
    { text: `ID ${ROW_PATH.id}`, role: 'data', traced: true },
    ...values.map(v => ({ text: fmt(v), role: values === ROW_PATH.raw ? 'data' : 'computed' })),
    { text: `class ${ROW_PATH.target}`, role: 'data' },
  ].map(cell => ({ ...cell, w: textWidth(cell.text, fs) + pad }));
}

function rowPathLayout(W, fs) {
  const h = 1.75 * fs, gap = 0.45 * fs, stageGap = 1.5 * fs;
  const maxW = W - 8;
  let y = 4;
  const stages = [];
  const head = text => { const lines = wrap(text, fs, maxW); const at = y; y += lines.length * LINE * fs + 0.35 * fs; return { lines, y: at }; };
  const strip = values => {
    const cells = stripCells(values, fs);
    const f = flow(cells.map(c => c.w), maxW - 6, gap);
    const top = y + 3;
    y = top + f.lines * (h + gap) - gap + 3;
    return { cells, placed: f.placed, top };
  };
  // 1 · CSV row
  stages.push({ key: 'csv', head: head('1 · one CSV row, in cm: sepal length, sepal width, petal length, petal width'), strip: strip(ROW_PATH.raw) });
  y += stageGap;
  // 2 · split, then fit on the training branch
  const s2 = head('2 · split by ID, then fit the scaler');
  const bw2 = (maxW - 1.2 * fs) / 2;
  const side = bw2 >= 9 * fs;
  const bw = side ? bw2 : maxW;
  const pad = 0.5 * fs;
  const trainLines = wrap(`training: ID mod 5 ≠ 0 · ${ROW_PATH.trainRows} rows, ID ${ROW_PATH.id} included`, fs, bw - 2 * pad);
  const validLines = wrap(`validation: ID mod 5 = 0 · ${ROW_PATH.validRows} rows; uses the fitted scaler, never fits it`, fs, bw - 2 * pad);
  const scalerLines = wrap(`scaler fitted on the ${ROW_PATH.trainRows} training rows only: mean ${ROW_PATH.mean.join(', ')}; scale ${ROW_PATH.scale.join(', ')}`, fs, maxW - 2 * pad);
  const boxTop = y + 3;
  const trainH = trainLines.length * LINE * fs + 2 * pad;
  const validH = validLines.length * LINE * fs + 2 * pad;
  const scalerH = scalerLines.length * LINE * fs + 2 * pad;
  let train, valid, scaler;
  if (side) {
    const top = Math.max(trainH, validH);
    train = { x: 4, y: boxTop, w: bw, h: top, lines: trainLines };
    valid = { x: 4 + bw + 1.2 * fs, y: boxTop, w: bw, h: top, lines: validLines };
    scaler = { x: 4, y: boxTop + top + 1.6 * fs, w: maxW, h: scalerH, lines: scalerLines };
    y = scaler.y + scaler.h;
  } else {
    train = { x: 4, y: boxTop, w: bw, h: trainH, lines: trainLines };
    scaler = { x: 4, y: boxTop + trainH + 1.6 * fs, w: maxW, h: scalerH, lines: scalerLines };
    valid = { x: 4, y: scaler.y + scalerH + 0.8 * fs, w: bw, h: validH, lines: validLines };
    y = valid.y + valid.h;
  }
  stages.push({ key: 'split', head: s2, train, valid, scaler, side, pad });
  y += stageGap;
  // 3 · transformed row
  stages.push({ key: 'scaled', head: head('3 · the same row after (x − mean) ÷ scale'), strip: strip(ROW_PATH.scaled) });
  y += stageGap;
  // 4 · sampler order and batch groups
  const s4 = head(`4 · sampler order (seed ${ROW_PATH.seed}): the first ${ROW_PATH.order.length} of ${ROW_PATH.trainRows} positions`);
  const orderCells = ROW_PATH.order.map(id => ({ text: String(id), w: textWidth(String(id), fs) + 0.9 * fs, traced: id === ROW_PATH.id }));
  const of = flow(orderCells.map(c => c.w), maxW - 6, gap + 2);
  const orderTop = y + 3;
  y = orderTop + of.lines * (h + gap + 2) - gap;
  const posLines = wrap(`ID ${ROW_PATH.id} sits at position ${ROW_PATH.position}`, fs, maxW);
  const posY = y + 0.2 * fs; y = posY + posLines.length * LINE * fs + 0.6 * fs;
  const groupHead = wrap(`batch sampler: groups of ${ROW_PATH.batchSize}; batch 1 holds positions 1–${ROW_PATH.batchSize}`, fs, maxW);
  const groupHeadY = y; y += groupHead.length * LINE * fs + 0.3 * fs;
  const barTop = y; y += 1.4 * fs + 0.4 * fs;
  const groupFoot = wrap(`${ROW_PATH.batchSizes.length - 1} groups of ${ROW_PATH.batchSize} + a last group of ${ROW_PATH.batchSizes[ROW_PATH.batchSizes.length - 1]} = ${ROW_PATH.trainRows}`, fs, maxW);
  const groupFootY = y; y += groupFoot.length * LINE * fs;
  stages.push({ key: 'order', head: s4, orderCells, orderPlaced: of.placed, orderTop, posLines, posY, groupHead, groupHeadY, barTop, groupFoot, groupFootY });
  y += stageGap;
  // 5 · collated tensors
  const s5 = head(`5 · collate batch 1: row ${ROW_PATH.position} of every tensor is ID ${ROW_PATH.id}`);
  const colW = (maxW - 2 * fs) / 3;
  const titles = [`features ${ROW_PATH.batchSize} × 4`, `targets ${ROW_PATH.batchSize}`, `IDs ${ROW_PATH.batchSize}`].map(t => wrap(t, fs, colW));
  const titleTop = y;
  y += Math.max(...titles.map(t => t.length)) * LINE * fs + 0.3 * fs;
  const rh = Math.max(7, 0.55 * fs);
  const tensorTop = y + 3;
  y = tensorTop + ROW_PATH.batchSize * rh + 6;
  stages.push({ key: 'collate', head: s5, colW, titles, titleTop, rh, tensorTop });
  return { h, gap, maxW, stages, height: y + 4 };
}

export function RowPathFigure() {
  const describe = `Row ID ${ROW_PATH.id} of the Iris CSV, measurements ${ROW_PATH.raw.join(', ')} centimetres and class ${ROW_PATH.target}, followed through the pipeline. The split sends IDs that are not multiples of 5 to training (${ROW_PATH.trainRows} rows, including ID ${ROW_PATH.id}) and multiples of 5 to validation (${ROW_PATH.validRows} rows). The scaler is fitted on training rows only, with mean ${ROW_PATH.mean.join(', ')} and scale ${ROW_PATH.scale.join(', ')}. After scaling, ID ${ROW_PATH.id} holds ${ROW_PATH.scaled.join(', ')}, and its ID and class stay the same. The seeded sampler order starts ${ROW_PATH.order.join(', ')}, so ID ${ROW_PATH.id} is at position ${ROW_PATH.position}. Groups of ${ROW_PATH.batchSize} put it in batch 1, and the collator stacks batch 1 into a ${ROW_PATH.batchSize} by 4 feature tensor, ${ROW_PATH.batchSize} targets and ${ROW_PATH.batchSize} IDs, with ID ${ROW_PATH.id} in row ${ROW_PATH.position} of all three.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => rowPathLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = rowPathLayout(W, fs);
    const out = [];
    const heading = (st, key) => out.push(<Lines key={`h${key}`} x={4} y={st.head.y + 0.95 * fs} lines={st.head.lines} fs={fs} fill={ink.text} weight={600} />);
    const drawStrip = (st, key) => st.strip.cells.forEach((cell, i) => {
      const p = st.strip.placed[i];
      out.push(<Cell key={`${key}${i}`} x={7 + p.x} y={st.strip.top + p.line * (L.h + L.gap)} w={cell.w} h={L.h} text={cell.text} role={cell.role} fs={fs} traced={cell.traced} />);
    });
    L.stages.forEach(st => {
      heading(st, st.key);
      if (st.strip) drawStrip(st, st.key);
      if (st.key === 'split') {
        const box = (b, role, k, traced) => {
          const s = roles[role];
          out.push(<rect key={`${k}r`} x={b.x} y={b.y} width={b.w} height={b.h} rx="3" fill={s.fill} stroke={s.stroke} strokeWidth="1.4" strokeDasharray={s.dash} />);
          if (traced) out.push(<rect key={`${k}t`} x={b.x - 3} y={b.y - 3} width={b.w + 6} height={b.h + 6} rx="4" fill="none" stroke={ink.trace} strokeWidth="2" />);
          out.push(<Lines key={`${k}l`} x={b.x + st.pad} y={b.y + st.pad + 0.95 * fs} lines={b.lines} fs={fs} fill={s.text} />);
        };
        box(st.train, 'data', 'tr', true);
        box(st.valid, 'dim', 'va');
        box(st.scaler, 'param', 'sc');
        const x = st.train.x + Math.min(st.train.w / 2, 2 * fs);
        out.push(<line key="tra" x1={x} x2={x} y1={st.train.y + st.train.h + 4} y2={st.scaler.y - 5} stroke={ink.axis} strokeWidth="1.6" markerEnd="url(#dp-row-fwd)" />);
      }
      if (st.key === 'order') {
        st.orderCells.forEach((cell, i) => {
          const p = st.orderPlaced[i];
          out.push(<Cell key={`o${i}`} x={7 + p.x} y={st.orderTop + p.line * (L.h + L.gap + 2)} w={cell.w} h={L.h} text={cell.text} role="data" fs={fs} traced={cell.traced} />);
        });
        out.push(<Lines key="pos" x={4} y={st.posY + 0.95 * fs} lines={st.posLines} fs={fs} fill={ink.trace} />);
        out.push(<Lines key="gh" x={4} y={st.groupHeadY + 0.95 * fs} lines={st.groupHead} fs={fs} fill={ink.text} />);
        const total = ROW_PATH.trainRows, x0 = 4, span = L.maxW;
        let at = 0;
        ROW_PATH.batchSizes.forEach((size, g) => {
          const x = x0 + (at / total) * span, w = Math.max(2, (size / total) * span);
          out.push(<rect key={`g${g}`} x={x} y={st.barTop} width={w} height={1.4 * fs} fill={g === 0 ? ink.dataFill : '#141516'} stroke={g === 0 ? ink.data : ink.axis} strokeWidth="1.2" />);
          at += size;
        });
        out.push(<rect key="g0t" x={x0 - 3} y={st.barTop - 3} width={(ROW_PATH.batchSize / total) * span + 6} height={1.4 * fs + 6} fill="none" stroke={ink.trace} strokeWidth="2" />);
        out.push(<Lines key="gf" x={4} y={st.groupFootY + 0.95 * fs} lines={st.groupFoot} fs={fs} fill={ink.muted} />);
      }
      if (st.key === 'collate') {
        const cw = Math.min(1.3 * fs, (st.colW - 4) / 4);
        const cols = [4, 1, 1];
        const roleOf = ['computed', 'data', 'data'];
        cols.forEach((n, c) => {
          const x = 4 + c * (st.colW + fs);
          out.push(<Lines key={`ct${c}`} x={x} y={st.titleTop + 0.95 * fs} lines={st.titles[c]} fs={fs} fill={roles[roleOf[c]].text} />);
          const s = roles[roleOf[c]];
          for (let r = 0; r < ROW_PATH.batchSize; r += 1) {
            for (let k = 0; k < n; k += 1) {
              out.push(<rect key={`c${c}-${r}-${k}`} x={x + k * cw} y={st.tensorTop + r * st.rh} width={cw} height={st.rh} fill={s.fill} stroke={s.stroke} strokeWidth="0.8" />);
            }
          }
          out.push(<rect key={`ctr${c}`} x={x - 3} y={st.tensorTop + (ROW_PATH.position - 1) * st.rh - 2} width={n * cw + 6} height={st.rh + 4} fill="none" stroke={ink.trace} strokeWidth="2" />);
        });
      }
    });
    return <><Markers id="dp-row" />{out}</>;
  }}</Canvas>;
}

/* ============================================================ §2 · access, order and collation */

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = n => String(n).split('').map(d => SUB[Number(d)]).join('');
const ORDER = [4, 1, 3, 0, 2];
const GROUPS = [[4, 1], [3, 0], [2]];

function accessLayout(W, fs) {
  const maxW = W - 8, h = 1.75 * fs, gap = 0.6 * fs;
  let y = 4;
  const head = text => { const lines = wrap(text, fs, maxW); const at = y; y += lines.length * LINE * fs + 0.35 * fs; return { lines, y: at }; };
  // dataset records
  const h1 = head('dataset: index i → record (xᵢ, yᵢ)');
  const recW = textWidth('x₀, y₀', fs) + 0.9 * fs;
  const rf = flow(ORDER.map(() => recW), maxW - 6, gap);
  const recTop = y + 1.25 * fs;
  y = recTop + rf.lines * (h + 1.25 * fs + gap) - 1.25 * fs - gap + 1.6 * fs;
  // sampler
  const h2 = head('sampler: the order of indices');
  const idxW = textWidth('0', fs) + 1.2 * fs;
  const sf = flow(ORDER.map(() => idxW), maxW - 6, gap);
  const ordTop = y + 3;
  y = ordTop + sf.lines * (h + gap) - gap + 1.6 * fs;
  // batch sampler
  const h3 = head('batch sampler: groups of two indices');
  const groupW = GROUPS.map(g => g.length * idxW + (g.length - 1) * 0.3 * fs + 1.0 * fs);
  const gf = flow(groupW, maxW - 6, 1.2 * fs);
  const grpTop = y + 3;
  const rowH = h + 0.8 * fs;
  y = grpTop + gf.lines * (rowH + 0.5 * fs);
  const dropLines = wrap('drop_last=True removes the dashed last group', fs, maxW);
  const dropY = y; y += dropLines.length * LINE * fs + 1.4 * fs;
  // collator
  const h4 = head('collator: fetch each record, stack features and targets');
  const fw = textWidth('x₄', fs) + 2.4 * fs, tw = textWidth('y₄', fs) + 0.8 * fs;
  const blockW = fw + 0.4 * fs + tw;
  const titleW = textWidth('batch 3', fs);
  const bf = flow(GROUPS.map(() => Math.max(blockW, titleW)), maxW - 6, 1.4 * fs);
  const colTop = y + 3;
  const blockH = 1.3 * fs + 2 * 1.5 * fs + 0.8 * fs;
  y = colTop + bf.lines * blockH;
  return { maxW, h, gap, h1, recW, rf, recTop, h2, idxW, sf, ordTop, h3, groupW, gf, grpTop, rowH, dropLines, dropY, h4, fw, tw, bf, colTop, blockH, height: y + 4 };
}

export function AccessOrderFigure() {
  const describe = 'Five dataset records, index 0 to 4, each returning its own features x and target y. The sampler orders the indices 4, 1, 3, 0, 2. The batch sampler groups them in pairs: [4, 1], [3, 0] and a last group [2], which drop_last=True would remove. The collator fetches each record of a group and stacks them, so batch 1 holds features x4 and x1 with targets y4 and y1 in the same rows; batch 2 holds x3, x0 with y3, y0; batch 3 holds x2 with y2.';
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => accessLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = accessLayout(W, fs);
    const out = [];
    [L.h1, L.h2, L.h3, L.h4].forEach((hd, i) => out.push(<Lines key={`h${i}`} x={4} y={hd.y + 0.95 * fs} lines={hd.lines} fs={fs} fill={ink.text} weight={600} />));
    [0, 1, 2, 3, 4].forEach(i => {
      const p = L.rf.placed[i];
      const top = L.recTop + p.line * (L.h + 1.25 * fs + L.gap);
      out.push(<Label key={`ri${i}`} x={7 + p.x + L.recW / 2} y={top - 0.35 * fs} anchor="middle" fill={ink.muted}>{String(i)}</Label>);
      out.push(<Cell key={`r${i}`} x={7 + p.x} y={top} w={L.recW} h={L.h} text={`x${sub(i)}, y${sub(i)}`} role="data" fs={fs} />);
    });
    ORDER.forEach((index, i) => {
      const p = L.sf.placed[i];
      out.push(<Cell key={`s${i}`} x={7 + p.x} y={L.ordTop + p.line * (L.h + L.gap)} w={L.idxW} h={L.h} text={String(index)} role="neutral" fs={fs} />);
    });
    GROUPS.forEach((group, g) => {
      const p = L.gf.placed[g];
      const top = L.grpTop + p.line * (L.rowH + 0.5 * fs);
      const last = g === GROUPS.length - 1;
      const x = 7 + p.x;
      out.push(<rect key={`gb${g}`} x={x} y={top} width={L.groupW[g]} height={L.h + 0.8 * fs} rx="4" fill="none" stroke={last ? ink.dim : ink.axis} strokeWidth="1.4" strokeDasharray={last ? '5 4' : undefined} />);
      group.forEach((index, k) => out.push(<Cell key={`gc${g}${k}`} x={x + 0.5 * fs + k * (L.idxW + 0.3 * fs)} y={top + 0.4 * fs} w={L.idxW} h={L.h} text={String(index)} role={last ? 'dim' : 'neutral'} fs={fs} />));
    });
    out.push(<Lines key="drop" x={4} y={L.dropY + 0.95 * fs} lines={L.dropLines} fs={fs} fill={ink.muted} />);
    GROUPS.forEach((group, g) => {
      const p = L.bf.placed[g];
      const x = 7 + p.x, top = L.colTop + p.line * L.blockH;
      const last = g === GROUPS.length - 1;
      out.push(<Label key={`bt${g}`} x={x} y={top + 0.95 * fs} fill={last ? ink.muted : ink.text}>{`batch ${g + 1}`}</Label>);
      group.forEach((index, r) => {
        const ry = top + 1.3 * fs + r * 1.5 * fs;
        out.push(<Cell key={`bf${g}${r}`} x={x} y={ry} w={L.fw} h={1.5 * fs} text={`x${sub(index)}`} role={last ? 'dim' : 'data'} fs={fs} />);
        out.push(<Cell key={`by${g}${r}`} x={x + L.fw + 0.4 * fs} y={ry} w={L.tw} h={1.5 * fs} text={`y${sub(index)}`} role={last ? 'dim' : 'data'} fs={fs} />);
      });
    });
    return out;
  }}</Canvas>;
}

/* ============================================================ §7 · bounded shuffle buffer */

function bufferLayout(W, fs) {
  const maxW = W - 8;
  const cw = textWidth('12', fs) + 1.0 * fs, ch = 1.6 * fs, gap = 0.3 * fs;
  const inW = textWidth('in 12', fs) + 0.6 * fs;
  const bufX = 4 + inW;
  const bufW = 4 * cw + 3 * gap;
  const outX = bufX + bufW + 0.8 * fs;
  let y = 4;
  const head = wrap('each arrival: emit one buffered ID at random, put the arrival in its slot', fs, maxW);
  const headY = y; y += head.length * LINE * fs + 0.2 * fs;
  const colHeadY = y; y += LINE * fs + 0.2 * fs;
  const rows = SHUFFLE_TRACE.steps.map(() => { const at = y; y += ch + gap; return at; });
  y += 0.4 * fs;
  const drainLines = wrap(`end of stream: drain the buffer in random order, ${SHUFFLE_TRACE.drain.join(', ')}`, fs, maxW);
  const drainY = y; y += drainLines.length * LINE * fs + 0.6 * fs;
  const outHead = wrap('output order', fs, maxW);
  const outHeadY = y; y += outHead.length * LINE * fs + 0.2 * fs;
  const of = flow(SHUFFLE_TRACE.output.map(() => cw), maxW - 6, gap);
  const outTop = y + 3; y = outTop + of.lines * (ch + gap) - gap + 0.6 * fs;
  return { maxW, cw, ch, gap, inW, bufX, outX, head, headY, colHeadY, rows, drainLines, drainY, outHead, outHeadY, of, outTop, height: y + 4 };
}

export function ShuffleBufferFigure() {
  const t = SHUFFLE_TRACE;
  const describe = `A shuffle buffer of four slots over the stream of IDs 0 to 12, seed ${t.seed}. IDs 0 to 3 fill the buffer. Each later arrival makes the buffer emit the ID in a randomly chosen slot and take its place: ${t.steps.map(s => `${s.incoming} arrives, ${s.emitted} leaves`).join('; ')}. At the end the remaining IDs ${t.drain.join(', ')} drain in random order. The output order is ${t.output.join(', ')}. ID 12 enters only at the ninth emission, so it cannot be among the first nine outputs.`;
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => bufferLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = bufferLayout(W, fs);
    const out = [];
    out.push(<Lines key="hd" x={4} y={L.headY + 0.95 * fs} lines={L.head} fs={fs} fill={ink.text} weight={600} />);
    out.push(<Label key="c1" x={4} y={L.colHeadY + 0.95 * fs} fill={ink.muted}>in</Label>);
    out.push(<Label key="c2" x={L.bufX} y={L.colHeadY + 0.95 * fs} fill={ink.muted}>buffer</Label>);
    out.push(<Label key="c3" x={L.outX} y={L.colHeadY + 0.95 * fs} fill={ink.muted}>out</Label>);
    t.steps.forEach((s, r) => {
      const y = L.rows[r];
      out.push(<Label key={`i${r}`} x={4} y={y + L.ch / 2 + 0.36 * fs} fill={ink.data}>{String(s.incoming)}</Label>);
      s.before.forEach((id, k) => out.push(<Cell key={`b${r}${k}`} x={L.bufX + k * (L.cw + L.gap)} y={y} w={L.cw} h={L.ch} text={String(id)} role={k === s.slot ? 'computed' : 'neutral'} fs={fs} traced={k === s.slot} />));
      out.push(<Label key={`o${r}`} x={L.outX} y={y + L.ch / 2 + 0.36 * fs} fill={ink.computed}>{String(s.emitted)}</Label>);
    });
    out.push(<Lines key="dr" x={4} y={L.drainY + 0.95 * fs} lines={L.drainLines} fs={fs} fill={ink.text} />);
    out.push(<Lines key="oh" x={4} y={L.outHeadY + 0.95 * fs} lines={L.outHead} fs={fs} fill={ink.text} weight={600} />);
    t.output.forEach((id, i) => {
      const p = L.of.placed[i];
      out.push(<Cell key={`out${i}`} x={7 + p.x} y={L.outTop + p.line * (L.ch + L.gap)} w={L.cw} h={L.ch} text={String(id)} role="computed" fs={fs} traced={id === 12} />);
    });
    return out;
  }}</Canvas>;
}
