import { useId } from 'react';
import { Canvas, Label, Markers, ink, levels, textWidth } from './NlpShared.jsx';
import { anchorText, bioTags, tokenizeWithOffsets } from '../../../data/text-alignment-model.js';

/* ============================================================ the character strip
 *
 * A sentence drawn as code-point cells with their indices, annotated spans as
 * brackets above the cells and tokens as brackets beneath them. When the column is
 * too narrow for one line, the strip wraps at a token boundary. */

const halfOpen = (start, end) => `[${start},${end})`;

/** Lay out a strip in CSS pixels. spans: [{start, end, label, colour, fill, dash}];
 * tokenLabels(token, index) returns [{text, colour}] lines printed under the token. */
export function layoutStrip(W, fs, { chars, tokens, spans = [], tokenLabels = () => [] }) {
  const n = chars.length;
  const cw = Math.max(textWidth(String(Math.max(0, n - 1)), fs) + 0.45 * fs, textWidth('W', fs) + 0.55 * fs);
  const perLine = Math.max(1, Math.floor((W - 2) / cw));
  const inside = position => tokens.some(token => token.start < position && position < token.end);
  const breaks = [];
  for (let lineStart = 0; lineStart < n;) {
    let lineEnd = Math.min(n, lineStart + perLine);
    if (lineEnd < n) {
      let b = lineEnd;
      while (b > lineStart + 1 && inside(b)) b -= 1;
      if (b > lineStart && !inside(b)) lineEnd = b;
    }
    breaks.push([lineStart, lineEnd]);
    lineStart = lineEnd;
  }
  const levelH = 1.35 * fs, bracketH = 0.7 * fs, cellH = 1.6 * fs, tickH = 0.6 * fs;
  const lines = [];
  const tokenAnchor = {};
  let y = 2;
  breaks.forEach(([from, to], lineIndex) => {
    const xOf = i => 1 + (i - from) * cw;
    const segment = item => {
      const a = Math.max(item.start, from), b = Math.min(item.end, to);
      return b > a ? { a, b, x0: xOf(a), x1: xOf(b), opensLeft: a > item.start, opensRight: b < item.end } : null;
    };
    const clamp = (centre, width) => Math.min(Math.max(centre, 1 + width / 2), W - 1 - width / 2);
    const spanSegs = spans.map(span => ({ span, seg: segment(span) })).filter(item => item.seg);
    const spanLabels = spanSegs.filter(item => item.span.label && !item.seg.opensLeft).map(item => {
      const width = textWidth(item.span.label, fs);
      const cx = clamp((item.seg.x0 + item.seg.x1) / 2, width);
      return { ...item, width, cx };
    }).sort((p, q) => p.cx - q.cx);
    const spanLevels = levels(spanLabels.map(item => [item.cx - item.width / 2, item.cx + item.width / 2]));
    const nSpanLevels = spanLabels.length ? Math.max(...spanLevels) + 1 : 0;
    const top = y;
    const bracketRows = spanSegs.length ? Math.max(...spanSegs.map(item => item.span.raise || 0)) + 1 : 0;
    const bracketY = top + nSpanLevels * levelH + (nSpanLevels ? 0.2 * fs : 0);
    const cellsY = bracketY + bracketRows * (bracketH + 0.2 * fs);
    const rowY = raise => cellsY - (raise + 1) * (bracketH + 0.2 * fs);
    const indexY = cellsY + cellH + 1.05 * fs;
    const tokenY = cellsY + cellH + 1.5 * fs;
    const tokenSegs = tokens.map((token, index) => ({ token, index, seg: segment(token) })).filter(item => item.seg);
    const tokenBlocks = tokenSegs.filter(item => !item.seg.opensLeft).map(item => {
      const rows = tokenLabels(item.token, item.index);
      const width = Math.max(0, ...rows.map(row => textWidth(row.text, fs)));
      const cx = clamp((item.seg.x0 + item.seg.x1) / 2, width);
      return { ...item, rows, width, cx };
    }).filter(item => item.rows.length).sort((p, q) => p.cx - q.cx);
    const rowsPerBlock = Math.max(1, ...tokenBlocks.map(item => item.rows.length));
    const tokenLevels = levels(tokenBlocks.map(item => [item.cx - item.width / 2, item.cx + item.width / 2]));
    const nTokenLevels = tokenBlocks.length ? Math.max(...tokenLevels) + 1 : 0;
    const labelTop = tokenY + tickH;
    const bottom = labelTop + nTokenLevels * rowsPerBlock * levelH + 0.35 * fs;
    tokenSegs.forEach(item => { if (!item.seg.opensRight) tokenAnchor[item.index] = { x: (item.seg.x0 + item.seg.x1) / 2, y: bottom, line: lineIndex }; });
    lines.push({
      from, to, xOf, cw, top, bracketY, rowY, cellsY, indexY, tokenY, labelTop, bottom, spanSegs, spanLabels, spanLevels,
      tokenSegs, tokenBlocks, tokenLevels, rowsPerBlock,
    });
    y = bottom + 0.7 * fs;
  });
  return { lines, height: y, cw, tokenAnchor, levelH, bracketH, cellH, tickH, chars, spans };
}

/** Draw a laid-out strip. */
export function StripMarks({ layout, fs }) {
  const { lines, levelH, bracketH, cellH, tickH, chars, spans } = layout;
  const spanAt = i => spans.find(span => span.fill && i >= span.start && i < span.end);
  return <>{lines.map((line, li) => <g key={li}>
    {line.spanLabels.map((item, k) => <Label key={`sl${k}`} x={item.cx} y={line.bracketY - 0.45 * fs - line.spanLevels[k] * levelH} anchor="middle" fill={item.span.colour}>{item.span.label}</Label>)}
    {line.spanSegs.map(({ span, seg }, k) => {
      const x0 = seg.x0 + 2, x1 = seg.x1 - 2, yb = line.rowY(span.raise || 0), yt = yb + bracketH;
      const d = `${seg.opensLeft ? `M${x0 - 2},${yb}` : `M${x0},${yt} L${x0},${yb}`} L${seg.opensRight ? x1 + 2 : x1},${yb}${seg.opensRight ? '' : ` L${x1},${yt}`}`;
      return <path key={`sb${k}`} d={d} fill="none" stroke={span.colour} strokeWidth="2.2" strokeDasharray={span.dash || undefined} />;
    })}
    {Array.from({ length: line.to - line.from }, (_, k) => {
      const i = line.from + k, x = line.xOf(i), span = spanAt(i);
      const space = /\s/u.test(chars[i]);
      return <g key={`c${i}`}>
        <rect x={x + 0.5} y={line.cellsY} width={line.cw - 1} height={cellH} fill={span ? span.fill : ink.cellFill} stroke={ink.cell} strokeWidth="1" />
        <Label x={x + line.cw / 2} y={line.cellsY + 1.12 * fs} anchor="middle" fill={space ? ink.dim : ink.text}>{space ? '·' : chars[i]}</Label>
        <Label x={x + line.cw / 2} y={line.indexY} anchor="middle" fill={ink.muted}>{i}</Label>
      </g>;
    })}
    {line.tokenSegs.map(({ seg, index }) => {
      const x0 = seg.x0 + 3, x1 = seg.x1 - 3, yt = line.tokenY, yb = yt + tickH;
      const d = `${seg.opensLeft ? `M${x0 - 3},${yb}` : `M${x0},${yt} L${x0},${yb}`} L${seg.opensRight ? x1 + 3 : x1},${yb}${seg.opensRight ? '' : ` L${x1},${yt}`}`;
      return <path key={`tb${index}`} d={d} fill="none" stroke={ink.axis} strokeWidth="1.6" />;
    })}
    {line.tokenBlocks.map((item, k) => item.rows.map((row, r) => <Label key={`tl${k}-${r}`} x={item.cx}
      y={line.labelTop + (line.tokenLevels[k] * line.rowsPerBlock + r) * levelH + 1.0 * fs} anchor="middle" fill={row.colour || ink.muted}>{row.text}</Label>))}
  </g>)}</>;
}

const tagColour = tag => (tag.endsWith('PERSON') ? ink.person : tag.endsWith('PLACE') ? ink.place : ink.muted);

/* ============================================================ §1 · three coordinate systems */

export function CoordinateFigure() {
  const id = useId().replace(/:/g, '');
  const chars = Array.from(anchorText);
  const tokens = tokenizeWithOffsets(anchorText);
  const pieces = [{ text: '[CLS]' }, { text: 'New', token: 3 }, { text: 'York', token: 4 }, { text: '[SEP]' }];
  const options = {
    chars, tokens,
    spans: [{ start: 14, end: 22, label: 'PLACE [14,22)', colour: ink.place, fill: ink.placeFill }],
    tokenLabels: token => [{ text: halfOpen(token.start, token.end) }],
  };
  const layout = (W, fs) => {
    const strip = layoutStrip(W, fs, options);
    const boxH = 1.6 * fs;
    const piecesY = strip.height + 2.4 * fs;
    return { strip, piecesY, boxH, height: piecesY + boxH + 1.7 * fs };
  };
  return <Canvas label="The sentence Asha moved to New York. drawn as 23 code-point cells numbered 0 to 22. Brackets beneath the cells mark the six tokens with their half-open character intervals: Asha [0,4), moved [5,10), to [11,13), New [14,17), York [18,22) and the period [22,23). An amber bracket above the cells marks the PLACE span [14,22). Below, the model input for the words New and York is four pieces: [CLS] at piece 0, New at piece 1, York at piece 2 and [SEP] at piece 3; lines join New and York to their tokens."
    height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs);
    const slot = W / pieces.length;
    return <>
      <Markers id={id} />
      <StripMarks layout={L.strip} fs={fs} />
      {pieces.map((piece, k) => {
        const cx = slot * (k + 0.5), w = textWidth(piece.text, fs) + 0.9 * fs;
        const special = piece.token === undefined;
        const anchor = special ? null : L.strip.tokenAnchor[piece.token];
        return <g key={k}>
          {anchor && <line x1={anchor.x} y1={anchor.y} x2={cx} y2={L.piecesY - 2} stroke={ink.axis} strokeWidth="1.4" markerEnd={`url(#${id}-fwd)`} />}
          <rect x={cx - w / 2} y={L.piecesY} width={w} height={L.boxH} fill={special ? 'none' : ink.pieceFill} stroke={special ? ink.muted : ink.piece} strokeWidth="1.6" strokeDasharray={special ? '4 3' : undefined} />
          <Label x={cx} y={L.piecesY + 1.12 * fs} anchor="middle" fill={special ? ink.muted : ink.piece}>{piece.text}</Label>
          <Label x={cx} y={L.piecesY + L.boxH + 1.2 * fs} anchor="middle" fill={ink.muted}>{`piece ${k}`}</Label>
        </g>;
      })}
    </>;
  }}</Canvas>;
}

/* ============================================================ §3 · BIO tags over tokens */

export function BioFigure() {
  const chars = Array.from(anchorText);
  const tokens = tokenizeWithOffsets(anchorText);
  const spans = [
    { start: 0, end: 4, type: 'PERSON', label: 'PERSON [0,4)', colour: ink.person, fill: ink.personFill },
    { start: 14, end: 22, type: 'PLACE', label: 'PLACE [14,22)', colour: ink.place, fill: ink.placeFill },
  ];
  const tags = bioTags(tokens, spans);
  const options = { chars, tokens, spans, tokenLabels: (token, index) => [{ text: tags[index], colour: tagColour(tags[index]) }] };
  return <Canvas label="The same 23 cells with two annotated regions: a rose bracket over cells 0 to 3 labelled PERSON [0,4) and an amber bracket over cells 14 to 21 labelled PLACE [14,22). Under the six token brackets the BIO tags read B-PERSON, O, O, B-PLACE, I-PLACE, O."
    height={(W, fs) => layoutStrip(W, fs, options).height}>{({ width: W, fs }) => <StripMarks layout={layoutStrip(W, fs, options)} fs={fs} />}</Canvas>;
}

/* ============================================================ §4 · the spaCy pipeline */

const PIPE = [
  { kind: 'box', role: 'data', lines: ['"Asha moved to New York."'] },
  { kind: 'op', lines: ['tokenizer of spacy.blank("en")'] },
  { kind: 'doc', title: 'Doc: the text plus 6 tokens' },
  { kind: 'op', lines: ['sentencizer'] },
  { kind: 'op', lines: ['entity_ruler', 'PERSON: "Asha"', 'PLACE: "New York"'] },
  { kind: 'doc', title: 'Doc after both components', marks: true },
  { kind: 'op', lines: ['nlp.to_disk(folder)'] },
  { kind: 'box', role: 'folder', lines: ['folder: config.cfg plus', 'tokenizer rules and', 'ruler patterns'] },
  { kind: 'op', lines: ['spacy.load(folder)'] },
  { kind: 'box', role: 'ents', lines: ['reloaded Doc.ents:', 'Asha PERSON [0,4)', 'New York PLACE [14,22)', 'asserted equal'] },
];

export function PipelineFigure() {
  const id = useId().replace(/:/g, '');
  const tokens = tokenizeWithOffsets(anchorText);
  const layout = (W, fs) => {
    const gap = 0.35 * fs, lineH = 1.3 * fs, arrow = 1.7 * fs;
    let y = 2;
    const items = [];
    PIPE.forEach((item, index) => {
      if (index > 0) y += arrow;
      if (item.kind === 'doc') {
        const titleY = y + 1.0 * fs;
        const boxY = titleY + 0.45 * fs, boxH = 1.6 * fs;
        let x = 1;
        const boxes = tokens.map(token => { const w = textWidth(token.text, fs) + 0.7 * fs; const box = { token, x, w }; x += w + gap; return box; });
        let yy = boxY + boxH;
        const marks = [];
        if (item.marks) {
          const sentence = { x0: boxes[0].x, x1: boxes.at(-1).x + boxes.at(-1).w, label: 'sentence 1 [0,23)', colour: ink.muted };
          const ents = [
            { x0: boxes[0].x, x1: boxes[0].x + boxes[0].w, label: 'PERSON [0,4)', colour: ink.person },
            { x0: boxes[3].x, x1: boxes[4].x + boxes[4].w, label: 'PLACE [14,22)', colour: ink.place },
          ];
          const placed = ents.map(ent => { const w = textWidth(ent.label, fs); const cx = Math.min(Math.max((ent.x0 + ent.x1) / 2, 1 + w / 2), W - 1 - w / 2); return { ...ent, w, cx }; });
          const lv = levels(placed.map(ent => [ent.cx - ent.w / 2, ent.cx + ent.w / 2]));
          const nl = Math.max(...lv) + 1;
          const entY = yy + 0.35 * fs;
          placed.forEach((ent, k) => marks.push({ ...ent, by: entY, ty: entY + 0.5 * fs + 1.05 * fs + lv[k] * 1.35 * fs }));
          yy = entY + 0.5 * fs + nl * 1.35 * fs + 0.3 * fs;
          const sw = textWidth(sentence.label, fs);
          marks.push({ ...sentence, w: sw, cx: Math.min(Math.max((sentence.x0 + sentence.x1) / 2, 1 + sw / 2), W - 1 - sw / 2), by: yy + 0.2 * fs, ty: yy + 0.2 * fs + 0.5 * fs + 1.05 * fs, dash: '5 4' });
          yy += 0.2 * fs + 0.5 * fs + 1.35 * fs + 0.2 * fs;
        }
        items.push({ ...item, top: y, titleY, boxY, boxH, boxes, marks, bottom: yy });
        y = yy;
      } else {
        const w = Math.min(W - 2, Math.max(...item.lines.map(line => textWidth(line, fs))) + 1.2 * fs);
        const h = item.lines.length * lineH + 0.75 * fs;
        items.push({ ...item, top: y, w, h, bottom: y + h });
        y += h;
      }
    });
    return { items, height: y + 2, spine: 1 + 1.4 * fs };
  };
  const colours = { data: [ink.data, ink.dataFill], folder: [ink.op, 'none'], ents: [ink.text, 'none'] };
  return <Canvas label="The spaCy pipeline from top to bottom. The text Asha moved to New York. goes through the tokenizer of spacy.blank en and becomes a Doc holding the text and six tokens. The sentencizer and the entity_ruler, with patterns PERSON Asha and PLACE New York, then annotate the same Doc: one sentence over all tokens, a PERSON span [0,4) and a PLACE span [14,22). nlp.to_disk writes a folder with config.cfg, tokenizer rules and ruler patterns; spacy.load reads it back, and the programme asserts that the reloaded Doc.ents are the same two spans."
    height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs);
    return <>
      <Markers id={id} />
      {L.items.slice(1).map((item, k) => <line key={`a${k}`} x1={L.spine} y1={L.items[k].bottom + 2} x2={L.spine} y2={item.top - 2}
        stroke={ink.axis} strokeWidth="1.6" markerEnd={`url(#${id}-fwd)`} />)}
      {L.items.map((item, k) => {
        if (item.kind === 'doc') return <g key={k}>
          <Label x={1} y={item.titleY} fill={ink.text}>{item.title}</Label>
          {item.boxes.map((box, b) => <g key={b}>
            <rect x={box.x} y={item.boxY} width={box.w} height={item.boxH} fill={ink.cellFill} stroke={ink.axis} strokeWidth="1.4" />
            <Label x={box.x + box.w / 2} y={item.boxY + 1.12 * fs} anchor="middle">{box.token.text}</Label>
          </g>)}
          {item.marks.map((mark, m) => <g key={`m${m}`}>
            <path d={`M${mark.x0 + 2},${mark.by} L${mark.x0 + 2},${mark.by + 0.5 * fs} L${mark.x1 - 2},${mark.by + 0.5 * fs} L${mark.x1 - 2},${mark.by}`} fill="none" stroke={mark.colour} strokeWidth="2" strokeDasharray={mark.dash || undefined} />
            <Label x={mark.cx} y={mark.ty} anchor="middle" fill={mark.colour}>{mark.label}</Label>
          </g>)}
        </g>;
        const op = item.kind === 'op';
        const [stroke, fill] = op ? [ink.op, ink.ground] : colours[item.role];
        return <g key={k}>
          {item.role === 'folder' && <path d={`M1,${item.top} L${1 + 2.2 * fs},${item.top} L${1 + 2.8 * fs},${item.top + 0.4 * fs}`} fill="none" stroke={stroke} strokeWidth="1.6" />}
          <rect x={1} y={item.top + (item.role === 'folder' ? 0.4 * fs : 0)} width={item.w} height={item.h - (item.role === 'folder' ? 0.4 * fs : 0)} rx={op ? 0.5 * fs : 2}
            fill={fill} stroke={stroke} strokeWidth="1.6" />
          {item.lines.map((line, j) => <Label key={j} x={1 + 0.6 * fs} y={item.top + (item.role === 'folder' ? 0.4 * fs : 0) + 0.3 * fs + (j + 0.8) * 1.3 * fs}
            fill={op && j === 0 ? ink.op : item.role === 'data' ? ink.data : j === 0 || line === 'asserted equal' ? ink.muted : line.includes('PERSON') ? ink.person : line.includes('PLACE') ? ink.place : ink.text}>{line}</Label>)}
        </g>;
      })}
    </>;
  }}</Canvas>;
}

/* ============================================================ §6 · word → pieces → two masks */

export function SubwordFigure() {
  const id = useId().replace(/:/g, '');
  const pieces = ['[CLS]', 'play', '##ing', '[SEP]'];
  const rows = [
    { name: 'word id', values: ['None', '0', '0', 'None'] },
    { name: 'attention', values: ['1', '1', '1', '1'], colour: ink.data, fill: ink.dataFill },
    { name: 'loss label', values: ['−100', '0', '−100', '−100'] },
  ];
  const layout = (W, fs) => {
    const gutterWide = textWidth('loss label', fs) + 0.8 * fs;
    const need = textWidth('[CLS]', fs) + 0.8 * fs;
    const stacked = (W - gutterWide) / 4 < need;
    const gutter = stacked ? 0 : gutterWide;
    const col = (W - 2 - gutter) / 4;
    const cx = k => 1 + gutter + col * (k + 0.5);
    const cellH = 1.6 * fs, nameH = stacked ? 1.35 * fs : 0;
    let y = 2;
    const wordLabelY = y + 1.0 * fs; y += 1.35 * fs;
    const wordY = y; y += cellH;
    const arrowTop = y + 2; y += 2.0 * fs;
    const pieceNameY = y + (stacked ? 1.0 * fs : 0); y += nameH;
    const pieceY = y; y += cellH + 0.6 * fs;
    const rowYs = rows.map(() => { const nameY = y + (stacked ? 1.0 * fs : 0); y += nameH; const top = y; y += cellH + 0.5 * fs; return { nameY, top }; });
    return { stacked, gutter, col, cx, cellH, wordLabelY, wordY, arrowTop, pieceNameY, pieceY, rowYs, height: y + 2 };
  };
  return <Canvas label="The word playing, word 0 with class label 0, is split into the pieces play and ##ing, with [CLS] before and [SEP] after. Three rows sit under the four pieces: word id None, 0, 0, None; attention mask 1, 1, 1, 1; loss label −100, 0, −100, −100. The three −100 cells are hatched: they are ignored by the loss although attention still sees them."
    height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs);
    const cellW = Math.min(L.col - 0.3 * fs, textWidth('[CLS]', fs) + 1.6 * fs);
    const word = { x0: L.cx(1) - cellW / 2, x1: L.cx(2) + cellW / 2 };
    const rowName = (name, yRow, yName) => (L.stacked
      ? <Label x={1} y={yName} fill={ink.muted}>{name}</Label>
      : <Label x={1} y={yRow + 1.12 * fs} fill={ink.muted}>{name}</Label>);
    return <>
      <Markers id={id} />
      <Label x={(word.x0 + word.x1) / 2} y={L.wordLabelY} anchor="middle" fill={ink.place}>word 0 · class 0</Label>
      <rect x={word.x0} y={L.wordY} width={word.x1 - word.x0} height={L.cellH} fill={ink.placeFill} stroke={ink.place} strokeWidth="1.8" />
      <Label x={(word.x0 + word.x1) / 2} y={L.wordY + 1.12 * fs} anchor="middle" fill={ink.text}>playing</Label>
      {[1, 2].map(k => <line key={k} x1={L.cx(k)} y1={L.arrowTop} x2={L.cx(k)} y2={L.pieceY - 2} stroke={ink.axis} strokeWidth="1.6" markerEnd={`url(#${id}-fwd)`} />)}
      {rowName('pieces', L.pieceY, L.pieceNameY)}
      {pieces.map((piece, k) => {
        const special = piece.startsWith('[');
        return <g key={k}>
          <rect x={L.cx(k) - cellW / 2} y={L.pieceY} width={cellW} height={L.cellH} fill={special ? 'none' : ink.pieceFill} stroke={special ? ink.muted : ink.piece} strokeWidth="1.6" strokeDasharray={special ? '4 3' : undefined} />
          <Label x={L.cx(k)} y={L.pieceY + 1.12 * fs} anchor="middle" fill={special ? ink.muted : ink.piece}>{piece}</Label>
        </g>;
      })}
      {rows.map((row, r) => <g key={row.name}>
        {rowName(row.name, L.rowYs[r].top, L.rowYs[r].nameY)}
        {row.values.map((value, k) => {
          const ignored = value === '−100';
          return <g key={k}>
            <rect x={L.cx(k) - cellW / 2} y={L.rowYs[r].top} width={cellW} height={L.cellH}
              fill={ignored ? `url(#${id}-hatch)` : row.fill || ink.cellFill} stroke={ignored ? ink.muted : row.colour || (value === '0' && row.name === 'loss label' ? ink.place : ink.cell)}
              strokeWidth={value === '0' && row.name === 'loss label' ? 2 : 1.2} strokeDasharray={ignored ? '4 3' : undefined} />
            <Label x={L.cx(k)} y={L.rowYs[r].top + 1.12 * fs} anchor="middle" fill={ignored ? ink.muted : row.colour || ink.text}>{value}</Label>
          </g>;
        })}
      </g>)}
    </>;
  }}</Canvas>;
}
