import { Canvas, Scene, docInk, fixed, ink, textWidth, wrapLines } from './AppShared.jsx';
import { postings, retrieveEvidence, packEvidence } from '../../../data/application-framework-models.js';

/* Static drawings for the LLM Application Frameworks lesson. Each one is laid out in CSS
 * pixels at the measured column width: text wraps into lines, card rows wrap, and two-panel
 * drawings stack when the panels do not fit side by side. */

const LH = 1.4; // line height, in label sizes

/** A small layout writer: keeps the running y and collects scene items. */
export function writer(width, fs) {
  const items = [];
  const lh = LH * fs;
  const w = {
    items, y: 0, lh, fs, width,
    text(s, x, top, fill = ink.text, weight, anchor) { items.push({ t: 'text', x, y: top + fs, s, fill, weight, anchor }); },
    para(s, { x = 0, fill = ink.text, weight, max = width - x } = {}) {
      for (const line of wrapLines(s, max, fs)) { w.text(line, x, w.y, fill, weight); w.y += lh; }
    },
    gap(k = 0.5) { w.y += k * fs; },
    /** Boxes with one or more text lines, laid out left to right and wrapped into rows. */
    cards(list, { x0 = 0 } = {}) {
      const pad = 0.6 * fs, gap = 0.6 * fs;
      let x = x0, rowH = 0;
      for (const c of list) {
        const inner = width - x0 - 2 * pad - 2;
        const lines = c.lines.flatMap(line => wrapLines(line, inner, fs));
        const cw = Math.min(width - x0 - 1, Math.max(...lines.map(line => textWidth(line, fs))) + 2 * pad);
        const ch = lines.length * lh + 0.5 * fs;
        if (x > x0 && x + cw > width - 1) { x = x0; w.y += rowH + gap; rowH = 0; }
        items.push({ t: 'rect', x: x + 0.5, y: w.y + 0.5, w: cw, h: ch, stroke: c.stroke, fill: c.fill || ink.background, dash: c.dash, sw: 1.6 });
        lines.forEach((line, i) => w.text(line, x + pad, w.y + 0.25 * fs + i * lh, i === 0 ? (c.color || c.stroke) : (c.sub || ink.muted), i === 0 ? 600 : undefined));
        x += cw + gap;
        rowH = Math.max(rowH, ch);
      }
      w.y += rowH + 1;
    },
    /** A downward arrow with the operation (grey) and what can fail there (rose) beside it. */
    arrow(op, fail) {
      const x = 0.9 * fs, tx = 2.1 * fs, max = width - tx;
      const opLines = op ? wrapLines(op, max, fs) : [];
      const failLines = fail ? wrapLines(`✕ ${fail}`, max, fs) : [];
      const top = w.y + 0.3 * fs;
      const len = Math.max(2.4 * fs, (opLines.length + failLines.length) * lh + 0.6 * fs);
      items.push({ t: 'line', x1: x, y1: top, x2: x, y2: top + len, arrow: true, sw: 2 });
      let ty = top + 0.3 * fs;
      for (const line of opLines) { w.text(line, tx, ty, ink.text); ty += lh; }
      for (const line of failLines) { w.text(line, tx, ty, ink.invalid); ty += lh; }
      w.y = top + len + 0.4 * fs;
    },
    rule() { items.push({ t: 'line', x1: 0, y1: w.y, x2: width, y2: w.y, stroke: ink.frame, sw: 1, dash: '6 5' }); w.y += 0.8 * fs; },
  };
  return w;
}

/* ============================================================ §1 · the pipeline */

const QUESTION = 'file exception';
const ranked = retrieveEvidence(QUESTION).filter(d => d.score > 0);
const packed = packEvidence(QUESTION, 60, 10, 20, 3);

function pipelineLayout(width, fs) {
  const w = writer(width, fs);
  w.para('Index time: once per corpus version', { weight: 600 });
  w.gap(0.3);
  w.para('1 · Four source passages', { fill: ink.muted });
  w.cards(['with', 'close', 'finally', 'dictionary'].map(id => ({ lines: [id], stroke: docInk[id] })));
  w.arrow('split at meaning boundaries; attach identity', 'a split separates a condition from its consequence');
  w.para('2 · Chunk records', { fill: ink.muted });
  w.cards(['with', 'close', 'finally', 'dictionary'].map(id => ({ lines: [id, 'url · version', 'access label'], stroke: docInk[id] })));
  w.arrow('count words; build one posting list per word', 'an edited source leaves a stale chunk behind');
  w.para('3 · Inverted index (two of its lists)', { fill: ink.muted });
  const index = postings();
  const col = textWidth('exception', fs) + 0.8 * fs;
  for (const term of ['file', 'exception']) {
    const top = w.y;
    w.text(term, 0, top + 0.25 * fs, ink.text, 600);
    w.cards(index.get(term).map(p => ({ lines: [`${p.id} ×${p.count}`], stroke: docInk[p.id] })), { x0: col });
    w.y = Math.max(w.y, top + w.lh + 0.5 * fs) + 0.3 * fs;
  }
  w.gap(0.6);
  w.rule();
  w.para('Query time: once per request', { weight: 600 });
  w.gap(0.3);
  w.para('4 · Question', { fill: ink.muted });
  w.cards([{ lines: [QUESTION], stroke: ink.query, fill: ink.queryFill }]);
  w.arrow('look up the query words in the passages this caller may read; score; keep the top 3', 'the passage that answers is never retrieved');
  w.para('5 · Ranked candidates', { fill: ink.muted });
  const x0 = textWidth('finally', fs) + 0.8 * fs;
  const barMax = width - x0 - textWidth('0.000', fs) - 1.2 * fs;
  for (const d of ranked) {
    const top = w.y;
    w.text(d.id, 0, top, docInk[d.id], 600);
    const bw = Math.max(2, barMax * d.score / ranked[0].score);
    w.items.push({ t: 'rect', x: x0, y: top + 0.3 * fs, w: bw, h: 0.85 * fs, fill: docInk[d.id], sw: 0 });
    w.text(fixed(d.score, 3), x0 + bw + 0.5 * fs, top, ink.text);
    w.y += w.lh;
  }
  w.arrow('pack whole passages into a 30-word evidence allowance', 'the passage that answers does not fit');
  w.para('6 · Context window of 60 words', { fill: ink.muted });
  const admitted = packed.candidates.filter(d => d.admitted);
  w.cards([
    { lines: ['instructions', '10 words'], stroke: ink.frame, color: ink.text },
    ...admitted.map(d => ({ lines: [d.id, `admitted, ${d.words.length} words`], stroke: docInk[d.id], fill: ink.queryFill })),
    { lines: ['unused', `${packed.unused} words`], stroke: ink.query, dash: '4 3', color: ink.text },
    { lines: ['output reserve', '20 words'], stroke: ink.frame, color: ink.text },
  ]);
  w.gap(0.6);
  w.cards(packed.candidates.filter(d => !d.admitted).map(d => ({ lines: [d.id, `left out, ${d.words.length} words`], stroke: ink.invalid, color: docInk[d.id], dash: '5 4' })));
  w.arrow('the model writes from this evidence only', 'the answer states a claim the evidence lacks');
  w.para('7 · Answer', { fill: ink.muted });
  w.cards([{ lines: ['answer text', 'cites [with]'], stroke: ink.query, fill: ink.queryFill }]);
  w.arrow('compare the answer with the admitted evidence', 'a cited ID is unknown, or its text does not support the claim');
  w.para('8 · Support check', { fill: ink.muted });
  w.cards([{ lines: ['cited IDs ⊆ admitted IDs', 'each claim supported by its cited text'], stroke: ink.frame, color: ink.text, sub: ink.text }]);
  return { height: w.y + 2, items: w.items };
}

export function PipelineFigure() {
  return <Canvas label={`A retrieval-augmented pipeline in eight stages. Index time: four source passages (with, close, finally, dictionary) become chunk records with ID, URL, version and access label, then posting lists such as file and exception. Query time: the question “${QUESTION}” is looked up in the passages the caller may read and scored; the top three are ${ranked.map(d => `${d.id} ${fixed(d.score, 3)}`).join(', ')}. A 60-word context window holds 10 words of instructions, ${admitted(packed)}, ${packed.unused} unused words and a 20-word output reserve; ${packed.candidates.filter(d => !d.admitted).map(d => d.id).join(' and ')} are left out. The model's answer cites with, and a support check compares cited IDs and claims with the admitted evidence. Each arrow names what can fail at that step.`}
    layout={pipelineLayout}>{({ L }) => <Scene id="afw-pipe" items={L.items} />}</Canvas>;
}
const admitted = p => p.candidates.filter(d => d.admitted).map(d => `the admitted passage ${d.id} (${d.words.length} words)`).join(' and ');

/* ============================================================ §2 · authorization and top-k */

const HITS = ['A', 'B', 'C', 'D', 'E', 'F'].map((id, i) => ({ id, restricted: i < 3 }));

function authPanel(w, x, title, panelW, mode) {
  const { fs, lh } = w;
  const startY = w.y;
  for (const line of wrapLines(title, panelW, fs)) { w.text(line, x, w.y, ink.text, 600); w.y += lh; }
  w.y += 0.3 * fs;
  const status = (h, i) => {
    if (mode === 'after') return h.restricted ? ['restricted → removed', ink.invalid] : ['never fetched', ink.muted];
    return h.restricted ? ['excluded before ranking', ink.invalid] : [`returned, rank ${i - 2}`, ink.query];
  };
  HITS.forEach((h, i) => {
    const top = w.y;
    const [s, fill] = status(h, i);
    const box = { x: x + 1.9 * fs, y: top + 0.1 * fs, w: 2.2 * fs, h: 1.2 * fs };
    const fetched = mode === 'after' ? i < 3 : !h.restricted;
    const stroke = h.restricted ? ink.invalid : fetched ? ink.query : ink.frame;
    w.text(String(i + 1), x + 1.2 * fs, top, ink.muted, undefined, 'end');
    w.items.push({ t: 'rect', ...box, stroke, fill: ink.background, dash: h.restricted ? '4 3' : undefined, sw: 1.6 });
    w.text(h.id, box.x + box.w / 2, top, h.restricted ? ink.invalid : fetched ? ink.query : ink.muted, 600, 'middle');
    for (const [k, line] of wrapLines(s, panelW - 4.7 * fs, fs).entries()) w.text(line, x + 4.7 * fs, top + k * lh, fill);
    w.y += Math.max(1, wrapLines(s, panelW - 4.7 * fs, fs).length) * lh + 0.2 * fs;
    if (mode === 'after' && i === 2) {
      const mid = w.y + 0.5 * lh;
      w.items.push({ t: 'line', x1: x, y1: mid, x2: x + 4.1 * fs, y2: mid, stroke: ink.query, sw: 2, dash: '6 4' });
      w.text('top-3 cut', x + 4.7 * fs, w.y, ink.query);
      w.y += lh + 0.2 * fs;
    }
  });
  if (mode !== 'after') w.y += lh + 0.2 * fs;
  w.y += 0.3 * fs;
  const result = mode === 'after' ? ['0 passages returned', ink.invalid] : ['D, E, F returned', ink.query];
  for (const line of wrapLines(result[0], panelW, fs)) { w.text(line, x, w.y, result[1], 600); w.y += lh; }
  return w.y - startY;
}

function authLayout(width, fs) {
  const statusW = textWidth('excluded before ranking', fs);
  const panelW = Math.min(width, 4.7 * fs + statusW + 0.5 * fs);
  const side = width >= 2 * panelW + 2 * fs;
  const w = writer(width, fs);
  if (side) {
    const h1 = authPanel(w, 0, 'Top 3 first, then filter', panelW, 'after');
    w.y = 0;
    const h2 = authPanel(w, width - panelW, 'Filter inside retrieval, then top 3', panelW, 'inside');
    w.y = Math.max(h1, h2);
  } else {
    const narrowW = Math.min(width, panelW);
    authPanel(w, 0, 'Top 3 first, then filter', narrowW, 'after');
    w.gap(1.2);
    w.rule();
    authPanel(w, 0, 'Filter inside retrieval, then top 3', narrowW, 'inside');
  }
  return { height: w.y + 2, items: w.items };
}

export function AuthorizationFigure() {
  return <Canvas label="Six retrieved passages ranked 1 to 6; A, B and C are restricted for this caller, D, E and F are public. Taking the top 3 first and filtering afterwards keeps A, B and C, removes all three and returns nothing; D, E and F were never fetched. Filtering inside retrieval excludes A, B and C before ranking and returns D, E and F as ranks 1 to 3."
    layout={authLayout}>{({ L }) => <Scene id="afw-auth" items={L.items} />}</Canvas>;
}

/* ============================================================ §3 · the inverted index */

const QUERY_TERMS = ['file', 'exception'];
const OTHER_TERMS = ['close', 'cleanup', 'resource', 'key'];

function indexLayout(width, fs) {
  const w = writer(width, fs);
  const index = postings();
  const col = textWidth('exception', fs) + 0.8 * fs;
  w.para('Posting lists: word → passage ×count', { fill: ink.muted });
  w.gap(0.2);
  for (const term of [...QUERY_TERMS, ...OTHER_TERMS]) {
    const top = w.y;
    const query = QUERY_TERMS.includes(term);
    w.text(term, 0, top + 0.25 * fs, query ? ink.query : ink.muted, query ? 600 : undefined);
    w.cards(index.get(term).map(p => ({ lines: [`${p.id} ×${p.count}`], stroke: query ? docInk[p.id] : ink.grid, color: query ? docInk[p.id] : ink.muted })), { x0: col });
    w.y = Math.max(w.y, top + w.lh + 0.5 * fs) + 0.3 * fs;
  }
  w.para(`… and ${index.size - QUERY_TERMS.length - OTHER_TERMS.length} more words, each with its own list`, { fill: ink.muted });
  w.arrow('visit only the lists of file and exception; add each posting’s contribution to its passage’s total');
  w.para('Score totals', { fill: ink.muted });
  const results = retrieveEvidence(QUESTION);
  const idW = textWidth('dictionary', fs) + 0.8 * fs;
  for (const d of results) {
    const parts = d.contributions.filter(c => c.frequency);
    const s = parts.length ? (parts.length > 1 ? `${parts.map(c => fixed(c.score, 3)).join(' + ')} = ${fixed(d.score, 3)}` : fixed(d.score, 3)) : 'not visited, stays 0';
    const top = w.y;
    w.text(d.id, 0, top, docInk[d.id], 600);
    const lines = wrapLines(s, width - idW, fs);
    lines.forEach((line, k) => w.text(line, idW, top + k * w.lh, parts.length ? ink.text : ink.muted));
    w.y += lines.length * w.lh;
  }
  w.arrow('keep the best 3 in a bounded heap');
  w.cards(results.filter(d => d.score > 0).slice(0, 3).map((d, i) => ({ lines: [`${i + 1} · ${d.id}`, fixed(d.score, 3)], stroke: docInk[d.id], fill: ink.queryFill, sub: ink.text })));
  return { height: w.y + 2, items: w.items };
}

export function InvertedIndexFigure() {
  const index = postings();
  const list = term => index.get(term).map(p => `${p.id} ${p.count}`).join(', ');
  const results = retrieveEvidence(QUESTION);
  return <Canvas label={`Posting lists for six words: ${[...QUERY_TERMS, ...OTHER_TERMS].map(t => `${t}: ${list(t)}`).join('; ')}. The query visits only file and exception. Totals: ${results.map(d => `${d.id} ${d.score ? fixed(d.score, 3) : 'not visited'}`).join(', ')}. A bounded heap keeps the best three.`}
    layout={indexLayout}>{({ L }) => <Scene id="afw-index" items={L.items} />}</Canvas>;
}
