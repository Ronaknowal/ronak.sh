import { Canvas, Hatch, Label, Lines, Markers, ink, requestInk, textWidth, wrap } from './SrvShared.jsx';
import { SHARED_EXAMPLE } from '../../../data/serving-framework-models.js';

/* Drawings for the LLM Serving Frameworks lesson. Requests A, B, C are cyan, violet and
 * rose; amber is work done in the current pass, a shared page or the token budget;
 * dimmed dashed marks are masked, free, unused or not recomputed (see SrvShared.jsx). */

/* ============================================================ §1 · the layers one request crosses */

const LAYERS = [
  { name: 'application', text: 'builds the prompt: retrieval, tools, conversation history' },
  { name: 'endpoint', text: 'messages → chat template → token IDs; on the way back returns the text with the finish reason and token usage' },
  { name: 'engine', text: 'scheduler admits the request; KV manager gives it cache pages, and frees them on stop or cancel' },
  { name: 'model kernels', text: 'prefill and decode passes: attention, matrix products, sampling' },
];

function layersLayout(W, fs) {
  const gut = 1.9 * fs;
  const x0 = gut, x1 = W - gut;
  const pad = 0.5 * fs;
  let y = 2;
  const headY = y; y += 1.5 * fs;
  const bands = LAYERS.map(layer => {
    const lines = wrap(layer.text, fs, x1 - x0 - 2 * pad);
    const top = y;
    const h = (1 + lines.length) * 1.3 * fs + 0.7 * fs;
    y += h + 0.5 * fs;
    return { ...layer, lines, top, h };
  });
  return { gut, x0, x1, pad, headY, bands, height: y + 2 };
}

export function ServiceLayersFigure() {
  const describe = 'Four stacked layers of a serving system, from the top: application, endpoint, engine and model kernels. An amber arrow on the left carries one request down through all four layers; a grey arrow on the right carries the answer back up. ' + LAYERS.map(l => `${l.name}: ${l.text}.`).join(' ');
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => layersLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = layersLayout(W, fs);
    const out = [];
    out.push(<Label key="hr" x={2} y={L.headY + 0.95 * fs} fill={ink.work}>request ↓</Label>);
    out.push(<Label key="ha" x={W - 2} y={L.headY + 0.95 * fs} anchor="end" fill={ink.muted}>answer ↑</Label>);
    L.bands.forEach((band, i) => {
      out.push(<rect key={`r${i}`} x={L.x0} y={band.top} width={L.x1 - L.x0} height={band.h} fill="#101113" stroke={ink.axis} strokeWidth="1.3" rx="3" />);
      out.push(<Label key={`n${i}`} x={L.x0 + L.pad} y={band.top + 1.2 * fs} fill={ink.trace} weight={600}>{band.name}</Label>);
      out.push(<Lines key={`t${i}`} x={L.x0 + L.pad} y={band.top + 2.5 * fs} lines={band.lines} fs={fs} fill={ink.text} />);
    });
    const first = L.bands[0], last = L.bands[L.bands.length - 1];
    const ax = L.gut / 2, bx = W - L.gut / 2;
    out.push(<line key="down" x1={ax} x2={ax} y1={first.top} y2={last.top + last.h - 2} stroke={ink.work} strokeWidth="2.2" markerEnd="url(#srv-layers-work)" />);
    out.push(<line key="up" x1={bx} x2={bx} y1={last.top + last.h} y2={first.top + 2} stroke={ink.muted} strokeWidth="2" markerEnd="url(#srv-layers-muted)" />);
    return <><Markers id="srv-layers" />{out}</>;
  }}</Canvas>;
}

/* ============================================================ §2 · prefill and one decode step */

const TOKENS = ['the', 'red', 'fox'];
const NEXT = 'ran';

function attentionPanel(W, fs, top, decode) {
  const keys = decode ? [...TOKENS, NEXT] : TOKENS;
  const gutter = textWidth('cache', fs) + 0.5 * fs;
  const right = textWidth(decode ? 'reads 4 keys' : '→ ran', fs) + 1.2 * fs;
  const cell = Math.max(textWidth('K,V', fs) + 0.5 * fs, Math.min(3.2 * fs, (W - 4 - gutter - right) / keys.length));
  let y = top;
  const title = wrap(decode ? `Decode: one more position, “${NEXT}”` : 'Prefill: three prompt positions in one pass', fs, W - 4);
  const titleY = y; y += title.length * 1.3 * fs + 0.3 * fs;
  const headY = y; y += 1.5 * fs;
  const gridY = y, rowH = 1.7 * fs; y += keys.length * rowH;
  y += 0.6 * fs;
  const cacheY = y; y += rowH;
  const noteY = y; y += decode ? 1.6 * fs : 0.2 * fs;
  return { keys, gutter, right, cell, title, titleY, headY, gridY, rowH, cacheY, noteY, x0: 2 + gutter, bottom: y };
}

export function PrefillDecodeFigure() {
  const describe = `Two attention grids for the prompt “the red fox”. Upper grid, prefill: rows are queries and columns are keys for the, red and fox; the lower triangle is computed in one pass and the upper triangle is masked. Their keys and values are written, in this pass, into a cache row of three columns. The fox row's logits give the first output, ran. Lower grid, one decode step: the rows for the, red and fox are not recomputed; only the row for ran is computed, and it reads all four keys. The cache row has the three reused columns plus one added column for ran.`;
  const height = (W, fs) => {
    const a = attentionPanel(W, fs, 2, false);
    return attentionPanel(W, fs, a.bottom + 1.4 * fs, true).bottom + 4;
  };
  return <Canvas label={describe} maxWidth={620} height={height}>{({ width: W, fs }) => {
    const panel = (decode, top) => {
      const P = attentionPanel(W, fs, top, decode);
      const out = [];
      const k = decode ? 'd' : 'p';
      const cx = j => P.x0 + (j + 0.5) * P.cell;
      out.push(<Lines key={`${k}t`} x={2} y={P.titleY + 0.95 * fs} lines={P.title} fs={fs} fill={ink.trace} />);
      P.keys.forEach((name, j) => out.push(<Label key={`${k}h${j}`} x={cx(j)} y={P.headY + 1.05 * fs} anchor="middle" fill={ink.muted}>{name}</Label>));
      P.keys.forEach((name, i) => {
        const y = P.gridY + i * P.rowH;
        const fresh = decode ? i === P.keys.length - 1 : true;
        out.push(<Label key={`${k}r${i}`} x={2} y={y + 1.15 * fs} fill={fresh ? ink.text : ink.dim}>{name}</Label>);
        P.keys.forEach((_, j) => {
          const allowed = j <= i;
          const computed = allowed && fresh;
          out.push(<rect key={`${k}c${i}-${j}`} x={P.x0 + j * P.cell + 1.5} y={y + 1.5} width={P.cell - 3} height={P.rowH - 3}
            fill={computed ? ink.workFill : 'none'} stroke={computed ? ink.work : ink.dim} strokeWidth={computed ? 1.4 : 1}
            strokeDasharray={computed ? undefined : '3 3'} />);
        });
      });
      const last = P.gridY + (P.keys.length - 1) * P.rowH;
      const gx = P.x0 + P.keys.length * P.cell;
      if (!decode) {
        out.push(<line key="pout" x1={gx + 0.2 * fs} x2={gx + 1.1 * fs} y1={last + P.rowH / 2} y2={last + P.rowH / 2} stroke={ink.work} strokeWidth="1.8" markerEnd="url(#srv-pd-work)" />);
        out.push(<Label key="poutl" x={gx + 1.3 * fs} y={last + 1.15 * fs} fill={ink.work}>{NEXT}</Label>);
      } else {
        out.push(<Label key="dread" x={gx + 0.5 * fs} y={last + 1.15 * fs} fill={ink.work}>reads 4 keys</Label>);
      }
      out.push(<Label key={`${k}cl`} x={2} y={P.cacheY + 1.15 * fs} fill={ink.a}>cache</Label>);
      P.keys.forEach((_, j) => {
        const appended = !decode || j === P.keys.length - 1;
        out.push(<rect key={`${k}k${j}`} x={P.x0 + j * P.cell + 1.5} y={P.cacheY + 1.5} width={P.cell - 3} height={P.rowH - 3}
          fill={appended ? ink.workFill : ink.aFill} stroke={appended ? ink.work : ink.a} strokeWidth="1.4" />);
        out.push(<Label key={`${k}kl${j}`} x={cx(j)} y={P.cacheY + 1.15 * fs} anchor="middle" fill={appended ? ink.work : ink.a}>K,V</Label>);
      });
      if (decode) {
        const n = P.keys.length;
        out.push(<Label key="dreuse" x={P.x0 + 0.2 * fs} y={P.noteY + 1.15 * fs} fill={ink.a}>{(n - 1) * P.cell > textWidth('reused', fs) + 0.4 * fs ? 'reused' : 'old'}</Label>);
        out.push(<Label key="dnew" x={P.x0 + (n - 0.5) * P.cell} y={P.noteY + 1.15 * fs} anchor="middle" fill={ink.work}>added</Label>);
      }
      return { out, bottom: P.bottom };
    };
    const a = panel(false, 2);
    const b = panel(true, a.bottom + 1.4 * fs);
    return <><Markers id="srv-pd" />{a.out}{b.out}</>;
  }}</Canvas>;
}

/* ============================================================ §3 · logical blocks into physical pages */

function pageLayout(W, fs, requests, block, frames) {
  const labL = textWidth('A0', fs) + 0.5 * fs;
  const labR = textWidth(`#${frames - 1} ×2`, fs) + 0.5 * fs;
  const minGutter = 3 * fs;
  const cell = Math.max(6, Math.min(1.5 * fs, (W - 4 - labL - labR - minGutter) / (2 * block)));
  const leftW = labL + block * cell;
  const gutter = Math.min(9 * fs, W - 4 - leftW - block * cell - labR);
  const xL = 2 + labL, xR = 2 + leftW + gutter;
  let y = 2;
  const headL = wrap('logical blocks', fs, leftW + gutter / 2 - 4);
  const headR = wrap('physical pages', fs, block * cell + labR - 2);
  const headY = y; y += Math.max(headL.length, headR.length) * 1.3 * fs + 0.4 * fs;
  const rowH = 1.55 * fs, top = y;
  const blockRows = [];
  let row = 0;
  requests.forEach((request, r) => {
    if (r) row += 0.6;
    request.table.forEach((_, i) => { blockRows.push({ r, i, y: top + row * rowH }); row += 1; });
  });
  const rows = Math.max(row, frames);
  return { labL, labR, cell, gutter, xL, xR, headL, headR, headY, rowH, top, blockRows, height: top + rows * rowH + 4 };
}

/** The block tables of two requests and the page pool they point into. `requests` holds
 * { name, length, table: [page per logical block], repeat: [positions stored again] }. */
export function PageMapDrawing({ requests, block, frames, label }) {
  const owners = new Map();
  requests.forEach((request, r) => request.table.forEach((frame, i) => {
    if (!owners.has(frame)) owners.set(frame, []);
    owners.get(frame).push({ r, i });
  }));
  const id = `srv-pages-${requests.map(q => q.length).join('-')}-${block}-${frames}`;
  return <Canvas label={label} maxWidth={560} height={(W, fs) => pageLayout(W, fs, requests, block, frames).height}>{({ width: W, fs }) => {
    const L = pageLayout(W, fs, requests, block, frames);
    const out = [];
    const cellH = L.rowH - 0.4 * fs;
    out.push(<Lines key="hl" x={2} y={L.headY + 0.95 * fs} lines={L.headL} fs={fs} fill={ink.muted} />);
    out.push(<Lines key="hr" x={L.xR} y={L.headY + 0.95 * fs} lines={L.headR} fs={fs} fill={ink.muted} />);
    const slots = (x, y, request, i, shared, key) => {
      const [hue, fill] = requestInk[request.name];
      for (let s = 0; s < block; s += 1) {
        const p = i * block + s;
        const used = p < request.length;
        const repeat = used && (request.repeat || []).includes(p);
        const colour = !used ? ink.dim : shared ? ink.work : hue;
        out.push(<rect key={`${key}-${s}`} x={x + s * L.cell + 1} y={y + 0.2 * fs} width={L.cell - 2} height={cellH}
          fill={!used ? `url(#${id}-h)` : shared ? ink.workFill : fill} stroke={colour}
          strokeWidth={used ? 1.3 : 1} strokeDasharray={used && !repeat ? undefined : '3 2'} />);
      }
    };
    L.blockRows.forEach(({ r, i, y }) => {
      const request = requests[r];
      const frame = request.table[i];
      const shared = owners.get(frame).length > 1;
      const [hue] = requestInk[request.name];
      out.push(<Label key={`bl${r}-${i}`} x={2} y={y + 1.05 * fs} fill={hue}>{`${request.name}${i}`}</Label>);
      slots(L.xL, y, request, i, shared, `b${r}-${i}`);
      const fy = L.top + frame * L.rowH + L.rowH / 2 - 0.2 * fs + 0.2 * fs;
      out.push(<line key={`ar${r}-${i}`} x1={L.xL + block * L.cell + 2} y1={y + L.rowH / 2} x2={L.xR - 3} y2={fy}
        stroke={shared ? ink.work : hue} strokeWidth="1.5" markerEnd={`url(#${id}-${shared ? 'work' : request.name.toLowerCase()})`} />);
    });
    for (let f = 0; f < frames; f += 1) {
      const y = L.top + f * L.rowH;
      const own = owners.get(f);
      const lx = L.xR + block * L.cell + 0.4 * fs;
      if (!own) {
        for (let s = 0; s < block; s += 1) out.push(<rect key={`f${f}-${s}`} x={L.xR + s * L.cell + 1} y={y + 0.2 * fs} width={L.cell - 2} height={cellH} fill="none" stroke={ink.dim} strokeWidth="1" strokeDasharray="2 3" />);
        out.push(<Label key={`fl${f}`} x={lx} y={y + 1.05 * fs} fill={ink.dim}>{`#${f}`}</Label>);
        continue;
      }
      const { r, i } = own[0];
      const shared = own.length > 1;
      const request = own.reduce((best, o) => (requests[o.r].length > requests[best.r].length ? o : best), own[0]);
      slots(L.xR, y, requests[shared ? request.r : r], shared ? request.i : i, shared, `f${f}`);
      const [hue] = requestInk[requests[r].name];
      out.push(<Label key={`fl${f}`} x={lx} y={y + 1.05 * fs} fill={shared ? ink.work : hue}>{shared ? `#${f} ×${own.length}` : `#${f}`}</Label>);
    }
    return <><Markers id={id} /><Hatch id={`${id}-h`} />{out}</>;
  }}</Canvas>;
}

export function SharedPrefixFigure() {
  const S = SHARED_EXAMPLE;
  const repeat = Array.from({ length: S.common - S.shared * S.block }, (_, k) => S.shared * S.block + k);
  const requests = [
    { name: 'A', length: S.lengths[0], table: S.tables[0] },
    { name: 'B', length: S.lengths[1], table: S.tables[1], repeat },
  ];
  const label = `Page size ${S.block}. Request A has ${S.lengths[0]} positions in blocks A0 to A2, mapped to pages #${S.tables[0].join(', #')}. Request B has ${S.lengths[1]} positions in blocks B0 to B2. Their first ${S.common} tokens are identical: block 0 is complete and identical, so A0 and B0 both point to page #${S.tables[0][0]}, drawn amber with 2 references. B1 holds the identical positions ${repeat.join(' and ')} again, outlined dashed, followed by its own tokens, in its own page #${S.tables[1][1]}; B2 is page #${S.tables[1][2]}. ${S.physical} pages, ${S.capacity} slots, ${S.useful} occupied slots, ${S.slack} unused slots.`;
  return <PageMapDrawing requests={requests} block={S.block} frames={S.frames} label={label} />;
}

/* ============================================================ §5 · three ways to use two GPUs */

const PLANS = [
  { title: 'Tensor parallel: each GPU holds half of every layer', kind: 'tensor', note: 'partial results combined inside every layer' },
  { title: 'Pipeline parallel: each GPU holds half of the layers', kind: 'pipe', note: 'activations passed on once per pass' },
  { title: 'Replicas: each GPU holds the whole model', kind: 'replica', note: 'no traffic between them; requests are split' },
];

function planLayout(W, fs, top, plan) {
  let y = top;
  const title = wrap(plan.title, fs, W - 4);
  const titleY = y; y += title.length * 1.3 * fs + 0.3 * fs;
  const gap = 3 * fs;
  const boxW = (W - 4 - gap) / 2;
  const boxY = y, slabH = 1.5 * fs, boxH = 1.5 * fs + 4 * (slabH + 0.25 * fs) + 0.4 * fs;
  y += boxH + 0.3 * fs;
  const note = wrap(plan.note, fs, W - 4);
  const noteY = y; y += note.length * 1.3 * fs;
  return { title, titleY, gap, boxW, boxY, slabH, boxH, note, noteY, bottom: y };
}

export function ParallelismFigure() {
  const describe = 'Three ways to place a four-layer model on GPU 0 and GPU 1. Tensor parallel: both GPUs hold half of each of layers 1 to 4, and an amber two-way arrow between them marks partial results combined inside every layer. Pipeline parallel: GPU 0 holds layers 1 and 2, GPU 1 holds layers 3 and 4, and an amber arrow passes activations from GPU 0 to GPU 1. Replicas: each GPU holds all four layers, with no arrow between them; requests are split between the copies.';
  const height = (W, fs) => {
    let y = 2;
    PLANS.forEach(plan => { y = planLayout(W, fs, y, plan).bottom + 1.2 * fs; });
    return y;
  };
  return <Canvas label={describe} maxWidth={620} height={height}>{({ width: W, fs }) => {
    const out = [];
    let y = 2;
    PLANS.forEach((plan, p) => {
      const L = planLayout(W, fs, y, plan);
      out.push(<Lines key={`t${p}`} x={2} y={L.titleY + 0.95 * fs} lines={L.title} fs={fs} fill={ink.trace} />);
      [0, 1].forEach(g => {
        const x = 2 + g * (L.boxW + L.gap);
        out.push(<rect key={`g${p}-${g}`} x={x} y={L.boxY} width={L.boxW} height={L.boxH} fill="#101113" stroke={ink.axis} strokeWidth="1.3" rx="3" />);
        out.push(<Label key={`gl${p}-${g}`} x={x + 0.4 * fs} y={L.boxY + 1.15 * fs} fill={ink.muted}>{`GPU ${g}`}</Label>);
        const layers = plan.kind === 'pipe' ? (g ? [3, 4] : [1, 2]) : [1, 2, 3, 4];
        layers.forEach((n, k) => {
          const row = plan.kind === 'pipe' ? n - 1 : k;
          const sy = L.boxY + 1.5 * fs + row * (L.slabH + 0.25 * fs);
          const sx = x + 0.4 * fs, sw = L.boxW - 0.8 * fs;
          const text = plan.kind === 'tensor' ? (sw > textWidth(`layer ${n}, half`, fs) + fs ? `layer ${n}, half` : `L${n} ½`) : (sw > textWidth(`layer ${n}`, fs) + fs ? `layer ${n}` : `L${n}`);
          out.push(<rect key={`s${p}-${g}-${n}`} x={sx} y={sy} width={sw} height={L.slabH} fill={ink.aFill} stroke={ink.a} strokeWidth="1.2" rx="2" />);
          out.push(<Label key={`sl${p}-${g}-${n}`} x={sx + sw / 2} y={sy + 1.05 * fs} anchor="middle" fill={ink.text}>{text}</Label>);
        });
      });
      const ax1 = 2 + L.boxW + 0.3 * fs, ax2 = 2 + L.boxW + L.gap - 0.3 * fs;
      const my = L.boxY + L.boxH / 2;
      if (plan.kind === 'tensor') out.push(<line key={`a${p}`} x1={ax1} x2={ax2} y1={my} y2={my} stroke={ink.work} strokeWidth="2" markerStart="url(#srv-par-work)" markerEnd="url(#srv-par-work)" />);
      if (plan.kind === 'pipe') out.push(<line key={`a${p}`} x1={ax1} x2={ax2} y1={my} y2={my} stroke={ink.work} strokeWidth="2" markerEnd="url(#srv-par-work)" />);
      out.push(<Lines key={`n${p}`} x={2} y={L.noteY + 0.95 * fs} lines={L.note} fs={fs} fill={plan.kind === 'replica' ? ink.muted : ink.work} />);
      y = L.bottom + 1.2 * fs;
    });
    return <><Markers id="srv-par" />{out}</>;
  }}</Canvas>;
}
