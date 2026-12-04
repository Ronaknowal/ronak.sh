import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Scene, Slider, Table, docInk, fixed, ink, round, textWidth } from './application-frameworks/AppShared.jsx';
import { writer } from './application-frameworks/AppFigures.jsx';
import { documentLengths, frequencyFactor, packEvidence, retrieveEvidence } from '../../data/application-framework-models.js';

/* Two investigations. Each draws first, puts its controls directly under the drawing,
 * then a live readout and a table. Both offer three fixed questions only. */

const QUESTIONS = [['file exception', 'file exception'], ['dictionary key', 'dictionary key'], ['quantum banana', 'quantum banana']];

/* ------------------------------------------------------------ a small line plot */

/** Draw a plot frame at the writer's current y and return coordinate maps. */
function plotFrame(w, { title, xLabel, yLabel, xMax, xTicks, yMax = 4 }) {
  const { fs, width } = w;
  w.para(title, { fill: ink.muted });
  w.text(yLabel, 0, w.y, ink.muted);
  w.y += w.lh + 0.9 * fs;
  const gutter = textWidth('4', fs) + 0.9 * fs;
  const left = gutter, right = width - 0.6 * fs;
  const plotH = Math.max(6 * fs, Math.min(9 * fs, 0.55 * (right - left)));
  const top = w.y, bottom = top + plotH;
  const X = v => left + (v / xMax) * (right - left);
  const Y = v => bottom - (v / yMax) * plotH;
  const segments = [];
  for (let v = 0; v <= yMax; v++) {
    w.items.push({ t: 'line', x1: left, y1: Y(v), x2: right, y2: Y(v), stroke: v ? ink.grid : ink.axis, sw: v ? 1 : 1.5 });
    segments.push([left, Y(v), right, Y(v)]);
    w.text(String(v), left - 0.5 * fs, Y(v) - 0.65 * fs, ink.muted, undefined, 'end');
  }
  w.items.push({ t: 'line', x1: left, y1: top, x2: left, y2: bottom, stroke: ink.axis, sw: 1.5 });
  segments.push([left, top, left, bottom]);
  for (const t of xTicks) {
    w.items.push({ t: 'line', x1: X(t), y1: bottom, x2: X(t), y2: bottom + 0.35 * fs, stroke: ink.axis, sw: 1.5 });
    w.text(String(t), X(t), bottom + 0.35 * fs, ink.muted, undefined, 'middle');
  }
  w.y = bottom + 0.35 * fs + w.lh;
  w.para(xLabel, { fill: ink.muted });
  return { X, Y, segments, frame: { left: left + 1, right: right - 1, top: top + 1, bottom: bottom - 1 }, left, right };
}

function curve(w, f, xs, X, Y, style) {
  const pts = xs.map(x => [X(x), Y(f(x))]);
  w.items.push({ t: 'path', d: `M${pts.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' L')}`, ...style });
  return pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]);
}

/* ============================================================ §3 · lexical scores */

const SCALE = 3.5;
const K1_REFERENCES = [0.5, 3];

function saturationLayout(k1) {
  return (width, fs) => {
    const w = writer(width, fs);
    // Panel 2: the frequency factor against the count f, at the average passage length.
    const p2 = plotFrame(w, { title: 'Repeating a word saturates (passage of average length)', yLabel: 'frequency factor', xLabel: 'count f of the word in the passage', xMax: 8, xTicks: [0, 2, 4, 6, 8] });
    const fs8 = Array.from({ length: 81 }, (_, i) => i / 10);
    const refs = K1_REFERENCES.filter(ref => Math.abs(ref - k1) >= 0.05);
    for (const ref of refs) curve(w, f => frequencyFactor(f, ref, 0, 1, 1), fs8, p2.X, p2.Y, { stroke: ink.muted, sw: 1.6, dash: '6 4' });
    curve(w, f => frequencyFactor(f, k1, 0, 1, 1), fs8, p2.X, p2.Y, { stroke: ink.query, sw: 2.6 });
    for (const f of [1, 2]) w.items.push({ t: 'circle', cx: p2.X(f), cy: p2.Y(frequencyFactor(f, k1, 0, 1, 1)), r: Math.max(4, 0.3 * fs), fill: ink.query, stroke: '#111', sw: 1.2 });
    key(w, [
      { line: ink.query, text: `k₁ = ${round(k1, 2)}, set by the slider` },
      ...(refs.length ? [{ line: ink.muted, dash: '6 4', text: refs.length === 2 ? 'k₁ = 3 (higher) and k₁ = 0.5 (lower), for comparison' : `k₁ = ${refs[0]}, for comparison` }] : []),
      { dot: ink.query, text: 'f = 1 and f = 2, the counts that occur in these passages' },
    ]);

    return { height: w.y + 2, items: w.items };
  };
}

function lengthLayout(k1, b) {
  return (width, fs) => {
    const w = writer(width, fs);
    // Panel 3: the factor for one occurrence against passage length.
    const p3 = plotFrame(w, { title: 'Longer passages are discounted (one occurrence, f = 1)', yLabel: 'frequency factor', xLabel: 'passage length L in words', xMax: 60, xTicks: [0, 20, 40, 60] });
    const ls = Array.from({ length: 121 }, (_, i) => i / 2);
    if (b >= 0.05) curve(w, () => 1, ls, p3.X, p3.Y, { stroke: ink.muted, sw: 1.6, dash: '6 4' });
    curve(w, L => frequencyFactor(1, k1, b, L), ls, p3.X, p3.Y, { stroke: ink.query, sw: 2.6 });
    dots(w, Object.keys(documentLengths).map(id => ({ id, x: p3.X(documentLengths[id]), y: p3.Y(frequencyFactor(1, k1, b, documentLengths[id])) })));
    key(w, [
      { line: ink.query, text: `b = ${round(b, 2)}, set by the slider` },
      ...(b >= 0.05 ? [{ line: ink.muted, dash: '6 4', text: 'b = 0: no length correction' }] : []),
      { dot: 'passages', text: 'the four passages, 22 to 24 words' },
    ]);

    return { height: w.y + 2, items: w.items };
  };
}

function scoreLayout(results) {
  return (width, fs) => {
    const w = writer(width, fs);
    // Panel 1: one bar per passage, stacked by word contribution, on a fixed scale.
    w.para(`Score of each passage (one scale, 0 to ${SCALE})`, { fill: ink.muted });
    w.gap(0.2);
    const x0 = textWidth('dictionary', fs) + 0.8 * fs;
    const barMax = width - x0 - 0.8 * fs;
    for (const d of results) {
      const top = w.y;
      w.text(d.id, 0, top, docInk[d.id], 600);
      let x = x0;
      for (const c of d.contributions.filter(c => c.score > 0)) {
        const sw = barMax * c.score / SCALE;
        w.items.push({ t: 'rect', x, y: top + 0.3 * fs, w: Math.max(1, sw - 2), h: 0.85 * fs, fill: docInk[d.id], sw: 0 });
        x += sw;
      }
      if (x === x0) w.items.push({ t: 'line', x1: x0, y1: top + 0.25 * fs, x2: x0, y2: top + 1.2 * fs, stroke: ink.frame, sw: 1.5 });
      w.y += w.lh;
      const parts = d.contributions.filter(c => c.frequency);
      // Terms joined by +, then the total; lines break only between these pieces.
      const pieces = parts.length ? parts.map((c, i) => `${i ? '+ ' : ''}${c.term} ${fixed(c.score, 3)}`) : ['no query word occurs: 0'];
      if (parts.length > 1) pieces.push(`= ${fixed(d.score, 3)}`);
      const lines = [];
      for (const piece of pieces) {
        const next = lines.length ? `${lines[lines.length - 1]} ${piece}` : piece;
        if (lines.length && textWidth(next, fs) <= width - x0) lines[lines.length - 1] = next; else lines.push(piece);
      }
      for (const line of lines) { w.text(line, x0, w.y, parts.length ? ink.text : ink.muted); w.y += w.lh; }
      w.y += 0.3 * fs;
    }
    const axisY = w.y + 0.2 * fs;
    w.items.push({ t: 'line', x1: x0, y1: axisY, x2: x0 + barMax, y2: axisY, stroke: ink.axis, sw: 1.5 });
    for (let t = 0; t <= 3; t++) {
      const x = x0 + barMax * t / SCALE;
      w.items.push({ t: 'line', x1: x, y1: axisY, x2: x, y2: axisY + 0.35 * fs, stroke: ink.axis, sw: 1.5 });
      w.text(String(t), x, axisY + 0.35 * fs, ink.muted, undefined, 'middle');
    }
    w.y = axisY + 0.35 * fs + w.lh;

    return { height: w.y + 2, items: w.items };
  };
}

/** Dots in each passage's hue; dots that coincide are drawn on top of one another. */
function dots(w, points) {
  const r = Math.max(4, 0.3 * w.fs);
  for (const p of points) w.items.push({ t: 'circle', cx: p.x, cy: p.y, r, fill: docInk[p.id], stroke: '#111', sw: 1.2 });
}

/** A drawn key under a plot: a line or dot sample, then its meaning, one row each. */
function key(w, rows) {
  const { fs, lh, width } = w;
  const sample = 2.6 * fs;
  for (const row of rows) {
    const top = w.y, mid = top + 0.62 * fs;
    const s = row.dot === 'passages' ? 3.4 * fs : sample;
    if (row.line) w.items.push({ t: 'line', x1: 0, y1: mid, x2: sample - 0.6 * fs, y2: mid, stroke: row.line, sw: row.dash ? 1.6 : 2.6, dash: row.dash });
    else if (row.dot === 'passages') ['with', 'close', 'finally', 'dictionary'].forEach((id, i) => w.items.push({ t: 'circle', cx: 0.4 * fs + i * 0.75 * fs, cy: mid, r: Math.max(4, 0.3 * fs), fill: docInk[id], stroke: '#111', sw: 1.2 }));
    else w.items.push({ t: 'circle', cx: 0.4 * fs, cy: mid, r: Math.max(4, 0.3 * fs), fill: row.dot, stroke: '#111', sw: 1.2 });
    const lines = [];
    for (const word of row.text.split(' ')) {
      const next = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && textWidth(next, fs) <= width - s) lines[lines.length - 1] = next; else lines.push(word);
    }
    for (const line of lines) { w.text(line, s, w.y, ink.text); w.y += lh; }
  }
}

export function EvidenceRetrievalLab() {
  const [query, setQuery] = useState('file exception');
  const [k1, setK1] = useState(1.5);
  const [b, setB] = useState(0.75);
  const results = retrieveEvidence(query, k1, b);
  const matched = results.filter(d => d.score > 0);
  const reset = () => { setQuery('file exception'); };
  const rows = results.flatMap(d => d.contributions.filter(c => c.frequency).map(c => [d.id, c.term, String(c.frequency), `${c.df} of 4`, fixed(c.idf, 3), fixed(c.factor, 3), fixed(c.score, 3)]));
  return <Investigation id="evidence-retrieval" kicker="Investigation" title="Which words lift each passage, and how do k₁ and b change their lift?">
    <Canvas label={`The frequency factor against the count f for k₁ = ${round(k1, 2)}, with k₁ = 0.5 and 3 for comparison; marks at f = 1 and f = 2.`}
      layout={saturationLayout(k1)}>{({ L }) => <Scene id="afw-sat" items={L.items} />}</Canvas>
    <div className="afw-controls">
      <Slider label="Saturation k₁:" value={k1} onChange={setK1} min={0.1} max={3} step={0.1} format={v => round(v, 1)} />
    </div>
    <Canvas label={`The frequency factor for one occurrence against passage length L, for b = ${round(b, 2)} and b = 0, with the four passages of 22 to 24 words marked.`}
      layout={lengthLayout(k1, b)}>{({ L }) => <Scene id="afw-len" items={L.items} />}</Canvas>
    <div className="afw-controls">
      <Slider label="Length correction b:" value={b} onChange={setB} min={0} max={1} step={0.05} format={v => round(v, 2)} />
    </div>
    <Canvas label={`Scores for the question “${query}” with k₁ = ${round(k1, 2)} and b = ${round(b, 2)}: ${results.map(d => `${d.id} ${fixed(d.score, 3)}`).join(', ')}.`}
      layout={scoreLayout(results)}>{({ L }) => <Scene id="afw-score" items={L.items} />}</Canvas>
    <div className="afw-controls">
      <Choice label="Question" value={query} onChange={setQuery} options={QUESTIONS} />
      <button type="button" className="afw-reset" onClick={reset}>Reset</button>
    </div>
    <p className="afw-readout" aria-live="polite">{matched.length
      ? <>Ranking: <strong>{matched.map(d => `${d.id} ${fixed(d.score, 3)}`).join(', ')}</strong>{results.length > matched.length ? <>; {results.filter(d => !d.score).map(d => d.id).join(', ')} {results.length - matched.length === 1 ? 'scores' : 'score'} 0</> : null}. Each contribution is rarity × frequency factor.</>
      : <>No passage contains a word of “{query}”, so every score is 0. An evidence-only application should say that it found no evidence.</>}</p>
    <Table caption={`Every word of “${query}” that occurs in a passage`} headings={['Passage', 'Word', 'Count f', 'Passages with it', 'Rarity', 'Frequency factor', 'Contribution']}
      rows={rows.length ? rows : [['—', '—', '0', '0 of 4', '—', '—', '0']]} />
  </Investigation>;
}

/* ============================================================ §4 · packing whole passages */

const TOTAL = 60;
const INSTRUCTIONS = 10;

function packingLayout(result, reserve) {
  return (width, fs) => {
    const w = writer(width, fs);
    const unit = (width - 2) / TOTAL;
    const X = v => 1 + v * unit;
    const limit = INSTRUCTIONS + result.budget;
    w.para(`Context window of ${TOTAL} words, drawn to one scale`, { fill: ink.muted });
    w.gap(0.2);
    // The window itself.
    const top = w.y, h = 1.3 * fs;
    const seg = (from, to, style) => { if (to > from) w.items.push({ t: 'rect', x: X(from), y: top, w: X(to) - X(from), h, sw: 1.5, ...style }); };
    seg(0, INSTRUCTIONS, { fill: '#3a3d42', stroke: ink.frame });
    for (const d of result.candidates.filter(c => c.admitted)) seg(INSTRUCTIONS + d.start, INSTRUCTIONS + d.start + d.words.length, { fill: docInk[d.id], stroke: '#111' });
    seg(INSTRUCTIONS + result.used, limit, { fill: ink.background, stroke: ink.query, dash: '4 3' });
    seg(limit, TOTAL, { fill: '#2a2c30', stroke: ink.frame });
    w.y = top + h + 0.2 * fs;
    for (const t of [0, 10, 20, 30, 40, 50, 60]) {
      w.items.push({ t: 'line', x1: X(t), y1: w.y, x2: X(t), y2: w.y + 0.3 * fs, stroke: ink.axis, sw: 1.5 });
      w.text(String(t), Math.min(Math.max(X(t), textWidth('0', fs) / 2), width - textWidth('60', fs) / 2), w.y + 0.3 * fs, ink.muted, undefined, 'middle');
    }
    w.y += 0.3 * fs + w.lh + 0.6 * fs;
    // One row per part: its label on one line, its extent on the same scale below.
    const row = (parts, from, to, style, labelFill) => {
      // Break only between the parts of a label, so a sum such as 22 + 23 > 30 stays whole.
      const lines = [];
      for (const part of parts) {
        const next = lines.length ? `${lines[lines.length - 1]} · ${part}` : part;
        if (lines.length && textWidth(next, fs) <= width) lines[lines.length - 1] = next; else lines.push(part);
      }
      const lw = Math.max(...lines.map(line => textWidth(line, fs)));
      const lx = Math.max(0, Math.min(X(Math.max(0, from)), width - lw));
      for (const line of lines) { w.text(line, lx, w.y, labelFill); w.y += w.lh; }
      const y = w.y + 0.1 * fs;
      if (to > from) w.items.push({ t: 'rect', x: X(from), y, w: X(to) - X(from), h: 0.9 * fs, sw: 1.5, ...style });
      w.y = y + 0.9 * fs + 0.6 * fs;
    };
    row(['instructions', `${INSTRUCTIONS} words`], 0, INSTRUCTIONS, { fill: '#3a3d42', stroke: ink.frame }, ink.text);
    for (const d of result.candidates) {
      const from = INSTRUCTIONS + d.start, to = from + d.words.length;
      if (d.admitted) row([d.id, `${d.words.length} words`, 'admitted'], from, to, { fill: docInk[d.id], stroke: '#111' }, docInk[d.id]);
      else {
        const label = [d.id, `${d.words.length} words`, `skipped: ${d.start} + ${d.words.length} > ${result.budget}`];
        row(label, from, to, { fill: ink.invalidFill, stroke: ink.invalid, dash: '5 4' }, ink.invalid);
        // Mark where the evidence allowance ends inside the skipped passage's extent.
        const barTop = w.y - 1.5 * fs;
        if (limit > from && limit < to) w.items.push({ t: 'line', x1: X(limit), y1: barTop - 0.1 * fs, x2: X(limit), y2: barTop + 1.0 * fs, stroke: ink.query, sw: 2.4 });
      }
    }
    if (result.unused > 0) row(['unused allowance', `${result.unused} words`], INSTRUCTIONS + result.used, limit, { fill: ink.background, stroke: ink.query, dash: '4 3' }, ink.query);
    if (reserve > 0) row(['output reserve', `${reserve} words`], limit, TOTAL, { fill: '#2a2c30', stroke: ink.frame }, ink.text);
    return { height: w.y + 2, items: w.items };
  };
}

export function ContextPackingLab() {
  const [query, setQuery] = useState('file exception');
  const [reserve, setReserve] = useState(20);
  const result = packEvidence(query, TOTAL, INSTRUCTIONS, reserve, 3);
  const reset = () => { setQuery('file exception'); setReserve(20); };
  const admitted = result.candidates.filter(d => d.admitted);
  const skipped = result.candidates.filter(d => !d.admitted);
  const list = ds => ds.map(d => `${d.id} (${d.words.length} words)`).join(', ');
  return <Investigation id="context-packing" kicker="Investigation" title="Which whole passages fit after the instruction and output reservations?">
    <Canvas label={`A ${TOTAL}-word context window for “${query}”: ${INSTRUCTIONS} words of instructions, an evidence allowance of ${result.budget} words${admitted.length ? ` holding ${list(admitted)}` : ' holding nothing'}, ${result.unused} unused words and an output reserve of ${reserve} words.${skipped.length ? ` Skipped: ${list(skipped)}.` : ''}`}
      layout={packingLayout(result, reserve)}>{({ L }) => <Scene id="afw-pack" items={L.items} />}</Canvas>
    <div className="afw-controls">
      <Choice label="Question" value={query} onChange={setQuery} options={QUESTIONS} />
      <Slider label="Output reserve, words:" value={reserve} onChange={setReserve} min={0} max={TOTAL - INSTRUCTIONS} step={1} format={v => String(v)} />
      <button type="button" className="afw-reset" onClick={reset}>Reset</button>
    </div>
    <p className="afw-readout" aria-live="polite">Evidence allowance: <strong><span className="afw-nowrap">{`${TOTAL} − ${INSTRUCTIONS} − ${reserve} = ${result.budget}`}</span> words</strong>.{' '}
      {!result.candidates.length
        ? <>No passage matches this question, so nothing is admitted; the application should report that it found no evidence.</>
        : <>Admitted: <strong>{admitted.length ? list(admitted) : 'nothing'}</strong>{skipped.length ? <>; skipped: {list(skipped)}</> : null}. {admitted.length ? `${result.used} of ${result.budget} words used.` : 'With no evidence admitted, the application should not answer from memory.'}</>}</p>
    <Table caption="Greedy decisions in rank order" headings={['Rank', 'Passage', 'Words', 'Words already used', 'Decision']}
      rows={result.candidates.length ? result.candidates.map((d, i) => [String(i + 1), d.id, String(d.words.length), String(d.start), d.admitted ? 'admitted' : <>skipped: <span className="afw-nowrap">{`${d.start} + ${d.words.length} > ${result.budget}`}</span></>]) : [['—', '—', '—', '—', 'no matching passage']]} />
  </Investigation>;
}
