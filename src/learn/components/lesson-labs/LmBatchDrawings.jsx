import { DOCS, IGNORE, padBatch, slots, packRow, WIDTH } from '../../data/lm-batches-model.js';
import './lm-batches.css';

// Visual vocabulary for this lesson: hue = document identity (A blue, B violet);
// padding is grey with a dashed outline and the word PAD; an ignored target is a
// dashed outline with "−100"; a white outline marks the selected item.
export const DOC_COLOR = ['#60a5fa', '#c084fc'];
export const PAD_COLOR = '#8b8f98';
const MINUS = '−';
export const fmtLabel = value => (value === IGNORE ? `${MINUS}100` : String(value));
export const pieceText = piece => (piece.startsWith(' ') ? `␣${piece.slice(1)}` : piece);

export function Figure({ name, label, children, caption, className = '' }) {
  return <figure className={`lmb-figure ${className}`.trim()} data-lmb-figure={name} aria-label={label}>
    {children}{caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// A text label with a dark halo so it stays readable over any mark.
export function T({ x, y, children, size = 13, anchor = 'middle', fill = '#ececec', weight = 400, mono = false, ...rest }) {
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={weight}
    className={mono ? 'lmb-mono' : undefined} paintOrder="stroke" stroke="#101010" strokeWidth={3} strokeLinejoin="round" {...rest}>{children}</text>;
}

// One token cell: hue for its document, grey dashed for padding.
export function Cell({ x, y, w, h, doc, real = true, selected = false, ignored = false, children }) {
  const color = real ? DOC_COLOR[doc] : PAD_COLOR;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={4} fill={real && !ignored ? color : 'none'} fillOpacity={real && !ignored ? 0.22 : 0}
      stroke={selected ? '#ffffff' : color} strokeWidth={selected ? 2.5 : 1.4} strokeDasharray={real && !ignored ? undefined : '4 3'} />
    {children}
  </g>;
}

export function TokenizeFigure() {
  return <Figure name="tokenize" label="Two documents become token pieces and IDs, with EOS appended"
    caption="Each chip is one token: its text piece above, its GPT-2 vocabulary ID below. ␣ marks a leading space inside the piece. The final EOS (ID 50256) is appended by our data pipeline, not by the tokenizer call.">
    {DOCS.map((doc, d) => <div className="lmb-doc" key={doc.name}>
      <p className="lmb-doc-title"><span style={{ color: DOC_COLOR[d] }}>Document {doc.name}</span> <q>{doc.text}</q></p>
      <ol className="lmb-chips" aria-label={`Document ${doc.name} tokens`}>
        {doc.ids.map((id, k) => <li key={k} className="lmb-chip" style={{ '--lmb-color': DOC_COLOR[d] }}
          data-appended={k === doc.ids.length - 1 ? '' : undefined}>
          <span className="lmb-chip-piece">{pieceText(doc.pieces[k])}</span>
          <span className="lmb-chip-id">{id}</span>
          {k === doc.ids.length - 1 && <span className="lmb-chip-note">appended</span>}
        </li>)}
      </ol>
    </div>)}
  </Figure>;
}

const GRID = { left: 8, top: 22, cw: 46, ch: 34, gap: 4 };

export function PadGridFigure() {
  const batch = padBatch('right');
  const blockH = 2 * GRID.ch + 3 * 22;
  return <Figure name="pad-grid" label="A 2 by 7 batch: input IDs with padding and the attention mask"
    caption="Row 0 holds document A and three padding cells; row 1 holds document B. The padding cells reuse ID 50256, the same number as EOS, so only the attention mask row says which cells are real.">
    <svg viewBox={`0 0 ${GRID.left * 2 + WIDTH * (GRID.cw + GRID.gap)} ${2 * blockH + 8}`} className="lmb-svg lmb-svg--grid" role="img"
      aria-label="Batch grid. Row 0: 5812, 13674, 0, 50256, then three PAD cells holding 50256; mask 1 1 1 1 0 0 0. Row 1: 35, 259, 993, 616, 13674, 0, 50256; mask all 1.">
      {batch.map((row, b) => {
        const y0 = b * blockH;
        return <g key={b}>
          <T x={GRID.left} y={y0 + 15} anchor="start" fill={DOC_COLOR[b]} weight={600}>row {b} · input_ids (document {DOCS[b].name})</T>
          {row.map(cell => {
            const x = GRID.left + cell.col * (GRID.cw + GRID.gap);
            return <Cell key={cell.col} x={x} y={y0 + GRID.top} w={GRID.cw} h={GRID.ch} doc={b} real={cell.real}>
              <T x={x + GRID.cw / 2} y={y0 + GRID.top + 22} size={13} mono>{cell.id}</T>
            </Cell>;
          })}
          {row.filter(c => !c.real).map(cell => <T key={`p${cell.col}`} x={GRID.left + cell.col * (GRID.cw + GRID.gap) + GRID.cw / 2} y={y0 + GRID.top - 4} size={13} fill={PAD_COLOR}>PAD</T>)}
          <T x={GRID.left} y={y0 + GRID.top + GRID.ch + 18} anchor="start" fill="#c9c9c9">attention_mask</T>
          {row.map(cell => {
            const x = GRID.left + cell.col * (GRID.cw + GRID.gap);
            const y = y0 + GRID.top + GRID.ch + 26;
            return <g key={`m${cell.col}`}>
              <rect x={x} y={y} width={GRID.cw} height={GRID.ch - 6} rx={4} fill="none" stroke={cell.mask ? '#d6d6d6' : PAD_COLOR} strokeDasharray={cell.mask ? undefined : '4 3'} />
              <T x={x + GRID.cw / 2} y={y + 19} mono fill={cell.mask ? '#f3d48f' : PAD_COLOR}>{cell.mask}</T>
            </g>;
          })}
        </g>;
      })}
    </svg>
  </Figure>;
}

export function ShiftBatchFigure() {
  const batch = padBatch('right');
  const cw = 46, gap = 4, left = 8, rowH = 150;
  return <Figure name="shift-batch" label="Each prediction slot is scored against the next position's label"
    caption="Upper cells: the input token read at slot i. Lower cells: the label one position later, which that slot is scored against. Solid lower cells count toward the loss; dashed −100 cells do not. Slot 6 does not exist because no label follows the last position.">
    <svg viewBox={`0 0 ${left * 2 + WIDTH * (cw + gap)} ${2 * rowH}`} className="lmb-svg lmb-svg--grid" role="img"
      aria-label="Row 0 has six slots; slots 0 to 2 count targets dear, exclamation mark and EOS, slots 3 to 5 are ignored. Row 1 has six counted targets.">
      <defs><marker id="lmb-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="#d6d6d6" /></marker></defs>
      {batch.map((row, b) => {
        const y0 = b * rowH;
        const pairs = slots(row);
        const counted = pairs.filter(p => p.counted).length;
        return <g key={b}>
          <T x={left} y={y0 + 14} anchor="start" fill={DOC_COLOR[b]} weight={600}>row {b}: {counted} counted targets</T>
          {row.map(cell => {
            const x = left + cell.col * (cw + gap);
            return <g key={cell.col}>
              <T x={x + cw / 2} y={y0 + 32} size={13} fill="#b9b9b9">i={cell.col}</T>
              <Cell x={x} y={y0 + 38} w={cw} h={30} doc={b} real={cell.real}><T x={x + cw / 2} y={y0 + 58}>{pieceText(cell.piece)}</T></Cell>
            </g>;
          })}
          {pairs.map(({ i, target, counted: isCounted }) => {
            const x = left + i * (cw + gap);
            const tx = left + (i + 1) * (cw + gap);
            return <g key={`t${i}`}>
              <line x1={tx + cw / 2} y1={y0 + 70} x2={x + cw / 2 + 4} y2={y0 + 100} stroke="#d6d6d6" strokeWidth={1.2} markerEnd="url(#lmb-arrow)" strokeDasharray={isCounted ? undefined : '3 3'} />
              <Cell x={x} y={y0 + 104} w={cw} h={30} doc={b} real={target.real} ignored={!isCounted}>
                <T x={x + cw / 2} y={y0 + 124} fill={isCounted ? '#ececec' : '#b9b9b9'}>{isCounted ? pieceText(target.piece) : `${MINUS}100`}</T>
              </Cell>
            </g>;
          })}
        </g>;
      })}
    </svg>
  </Figure>;
}

export function PipelineFigure() {
  const stages = [
    ['documents', 'text, one per example'],
    ['tokenizer', 'pieces → IDs, EOS appended'],
    ['collator', 'pad or pack; build masks and labels'],
    ['model', 'reads input_ids, attention_mask, position_ids'],
    ['loss', 'skip −100, divide by count: one number'],
  ];
  const tensors = ['text', 'lists of token IDs', 'four tensors: ids, mask, positions, labels', 'logits (B × T × V); labels skip the model'];
  const h = 44, gapY = 40, w = 330, x = 15;
  return <Figure name="pipeline" label="Where the batch tensors are made and consumed"
    caption="The collator decides every mask, position and label before the model runs. The model uses the attention mask and positions; only the loss uses the labels.">
    <svg viewBox={`0 0 360 ${stages.length * (h + gapY) - gapY + 10}`} className="lmb-svg lmb-svg--pipeline" role="img"
      aria-label="Flow from documents to tokenizer to collator to model to loss, with the tensors passed between them.">
      <defs><marker id="lmb-arrow-p" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#d6d6d6" /></marker></defs>
      {stages.map(([name, note], s) => {
        const y = 5 + s * (h + gapY);
        return <g key={name}>
          <rect x={x} y={y} width={w} height={h} rx={6} fill={s === 2 ? '#2c2517' : 'none'} stroke={s === 2 ? '#e4b752' : '#8a8a8a'} />
          <T x={x + 10} y={y + 18} anchor="start" weight={600} fill={s === 2 ? '#f3d48f' : '#ececec'}>{name}</T>
          <T x={x + 10} y={y + 36} anchor="start" size={13} fill="#c9c9c9">{note}</T>
          {s < stages.length - 1 && <>
            <line x1={x + 20} y1={y + h} x2={x + 20} y2={y + h + gapY - 2} stroke="#d6d6d6" markerEnd="url(#lmb-arrow-p)" />
            <T x={x + 32} y={y + h + gapY / 2 + 5} anchor="start" size={13} fill="#b9b9b9">{tensors[s]}</T>
          </>}
        </g>;
      })}
    </svg>
  </Figure>;
}

// The same allowed pattern written in four library conventions.
const CONV_ROW = { mask: [1, 1, 1, 0] };
export function ConventionsFigure() {
  const n = 4;
  const allowed = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j <= i && CONV_ROW.mask[j] === 1));
  const panels = [
    ['Boolean, True = may read', <>PyTorch <code>scaled_dot_<wbr />product_<wbr />attention</code> <code>attn_<wbr />mask</code></>, v => (v ? 'T' : 'F')],
    ['Boolean, True = blocked', <>PyTorch <code>nn.<wbr />Multihead<wbr />Attention</code> <code>attn_<wbr />mask</code></>, v => (v ? 'F' : 'T')],
    ['Additive float', 'added to the scores before the softmax', v => (v ? '0' : 'min')],
  ];
  const c = 34, left = 34, top = 30;
  return <Figure name="conventions" label="One causal and padding pattern written in three mask conventions"
    caption={<>Three spellings of one pattern for a 4-token row whose last position is padding (attention_mask <span className="lmb-nowrap">1 1 1 0</span>). Rows are queries, columns are keys. ‘min’ is the most negative finite number of the score's dtype, which avoids the NaN that −∞ produces in a row with no allowed key.</>}>
    <div className="lmb-panels">
      <p className="lmb-panel-key">Hugging Face <code>attention_mask</code> (one row per sequence): <span className="lmb-mono lmb-nowrap">1 1 1 0</span>. The model expands it, with the causal rule, into a query × key pattern:</p>
      {panels.map(([title, where, show]) => <div key={title} className="lmb-panel"><svg viewBox={`0 0 ${left + n * c + 8} ${top + n * c + 8}`} className="lmb-svg lmb-svg--small" role="img"
        aria-label={`${title}: ${allowed.map(r => r.map(show).join(' ')).join('; ')}`}>
        <T x={4} y={14} anchor="start" weight={600} size={13}>{title}</T>
        {Array.from({ length: n }, (_, i) => <g key={i}>
          <T x={left - 10} y={top + i * c + 22} size={13} fill="#b9b9b9">{i}</T>
          {Array.from({ length: n }, (_, j) => {
            const ok = allowed[i][j];
            return <g key={j}>
              <rect x={left + j * c} y={top + i * c} width={c - 3} height={c - 3} rx={3} fill={ok ? DOC_COLOR[0] : 'none'} fillOpacity={ok ? 0.28 : 0} stroke={ok ? DOC_COLOR[0] : '#5d5d5d'} strokeDasharray={ok ? undefined : '3 3'} />
              <T x={left + j * c + (c - 3) / 2} y={top + i * c + 21} size={13} mono fill={ok ? '#ececec' : '#b9b9b9'}>{show(ok)}</T>
            </g>;
          })}
        </g>)}
      </svg><p className="lmb-panel-where">{where}</p></div>)}
    </div>
  </Figure>;
}

export function WasteFigure() {
  const batch = padBatch('right');
  const packed = packRow('separate');
  const cw = 30, left = 8;
  return <Figure name="waste" label="The same two documents padded into a 2 by 7 batch or packed into one row of 11"
    caption="Padded: 14 cells, 3 of them padding (P, about 21%). Packed: 11 cells, none padding, with the document boundary at offset 4. The offsets 0, 4 and 11 are the cumulative sequence lengths that variable-length attention kernels receive.">
    <svg viewBox="0 0 360 196" className="lmb-svg lmb-svg--grid" role="img" aria-label="Padded batch of two rows of seven with three padding cells, and one packed row of eleven cells with a boundary after cell 4.">
      <T x={left} y={14} anchor="start" weight={600}>padded: 2 rows × 7</T>
      {batch.map((row, b) => row.map(cell => <Cell key={`${b}-${cell.col}`} x={left + cell.col * (cw + 3)} y={22 + b * (cw + 4)} w={cw} h={cw} doc={b} real={cell.real}>
        <T x={left + cell.col * (cw + 3) + cw / 2} y={22 + b * (cw + 4) + 20} size={13} fill={cell.real ? '#ececec' : '#b9b9b9'}>{cell.real ? DOCS[b].name : 'P'}</T>
      </Cell>))}
      <T x={left} y={120} anchor="start" weight={600}>packed: 1 row × 11</T>
      {packed.map(cell => <Cell key={cell.col} x={left + cell.col * (cw + 2)} y={128} w={cw} h={cw} doc={cell.doc}>
        <T x={left + cell.col * (cw + 2) + cw / 2} y={148} size={13}>{DOCS[cell.doc].name}</T>
      </Cell>)}
      {[0, 4, 11].map(o => <g key={o}>
        <line x1={left + o * (cw + 2) - 1} y1={124} x2={left + o * (cw + 2) - 1} y2={166} stroke="#f3d48f" strokeWidth={2} />
        <T x={Math.min(left + o * (cw + 2) + 4, 342)} y={184} size={13} fill="#f3d48f" anchor={o === 11 ? 'end' : 'start'}>{o}</T>
      </g>)}
    </svg>
  </Figure>;
}
