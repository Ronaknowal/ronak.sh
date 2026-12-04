import React, { useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Panels, Panel, Key, Source, NumField, Toggle, ResetButton, Table, tw, roleFill, tint, wrapped, spreadY } from './CvPrimitives.jsx';
import { packCells } from './CvFoundationFigures.jsx';
import { hitProbabilities, sampleCards, decadeMasses, fmt } from './cv-models.js';

/* ---------- D22: parameter trees and recipe cards ---------- */
function Tree({ nodes, label }) {
  // nodes: [{text, depth, colour}] in display order
  return <Draw label={label} layout={(w, fs) => ({ height: nodes.length * fs * 1.9 + fs * 0.4 })}>{(L, tools) => {
    const { fs } = tools, ind = fs * 1.6, rowH = fs * 1.9, y = i => i * rowH + fs * 1.3;
    const out = [];
    nodes.forEach((n, i) => {
      if (n.depth > 0) {
        let p = i - 1; while (nodes[p].depth >= n.depth) p--;
        const px = (n.depth - 1) * ind + fs * 0.4;
        out.push(<path key={`l${i}`} d={`M${px},${y(p) + fs * 0.4}V${y(i) - fs * 0.35}H${n.depth * ind - 4}`} fill="none" stroke={C.line} />);
      }
      out.push(<T key={i} x={n.depth * ind} y={y(i)} size={fs} fill={n.colour || C.text}>{n.text}</T>);
    });
    return out;
  }}</Draw>;
}
function Cards({ cards, label }) {
  return <Draw label={label} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, cw = Math.max(...cards.map(c => tw(c, fs))) + 18, h = fs * 3.6;
    const packed = packCells(cards.map(c => ({ text: c, w: cw })), w, 0, h, 8);
    L.height = packed.height + 4;
    return packed.cells.map((c, i) => { const y = c.line * (h + 8); return <g key={i}>
      <rect x={c.x} y={y} width={c.w} height={h} fill="none" stroke={C.neutral} />
      <T x={c.x + 8} y={y + fs * 1.3} size={fs}>{c.text}</T>
      <rect x={c.x + 8} y={y + fs * 1.9} width={c.w - 16} height={fs * 1.3} fill="none" stroke={C.cyan} strokeDasharray="3 3" />
      <T x={c.x + 12} y={y + fs * 2.9} size={fs} fill={C.muted}>no state yet</T></g>; });
  }}</Draw>;
}
function D22() {
  const knn = [{ text: 'pipeline', depth: 0 }, { text: 'prepare', depth: 1 }, { text: 'numeric', depth: 2 }, { text: 'scale ∈ {standard, robust}', depth: 3, colour: C.cyan }, { text: 'classify', depth: 1 }, { text: 'n_neighbors ∈ {3, 5, 11}', depth: 2, colour: C.cyan }];
  const svm = [{ text: 'model', depth: 0 }, { text: 'linear', depth: 1 }, { text: 'C ∈ {1, 10}', depth: 2, colour: C.cyan }, { text: 'RBF', depth: 1 }, { text: 'C ∈ {1, 10}', depth: 2, colour: C.cyan }, { text: 'gamma ∈ {0.1, 1}', depth: 2, colour: C.cyan }];
  return <Figure id="D22" name="Parameter trees and the complete recipe cards they enumerate">
    <Panels min={20}>
      <Panel title="The Penguins search: 3 × 2 = 6 cards">
        <Tree nodes={knn} label="Pipeline tree: prepare, numeric, scale with standard or robust; classify, n_neighbors with 3, 5 or 11" />
        <Cards cards={[3, 5, 11].flatMap(k => ['standard', 'robust'].map(s => `k ${k} · ${s}`))} label="Six recipe cards, k 3, 5 or 11 with standard or robust scaling, each with an empty fitted-state slot" />
      </Panel>
      <Panel title="A conditional space: 2 + 2 × 2 = 6 cards">
        <Tree nodes={svm} label="Model tree: linear with C 1 or 10; RBF with C 1 or 10 and gamma 0.1 or 1" />
        <Cards cards={['linear · C 1', 'linear · C 10', 'RBF · C 1 · γ 0.1', 'RBF · C 1 · γ 1', 'RBF · C 10 · γ 0.1', 'RBF · C 10 · γ 1']} label="Six recipe cards: two linear cards with no gamma, four RBF cards" />
      </Panel>
    </Panels>
    <Source>The paths read prepare__numeric__scale and classify__n_neighbors in scikit-learn's parameter names; cv_penguins.py and parameter_spaces_and_sampling.py enumerate these cards.</Source>
  </Figure>;
}

/* ---------- D23: projections of a grid and a random set ---------- */
const GRID = [0, 0.5, 1].flatMap(x => [0, 0.5, 1].map(y => [x, y]));
const RANDOM = [[0.39353466, 0.99681694], [0.28936495, 0.14825979], [0.26107857, 0.26043719], [0.32736701, 0.26791084], [0.10764394, 0.32549974], [0.31106507, 0.56924002], [0.20163093, 0.07078772], [0.20255203, 0.54244259], [0.38856181, 0.73347057]];
const stripeLoss = x => Math.abs(x - 0.3); // constructed: only the horizontal coordinate matters
function Projection({ points, name }) {
  return <Draw label={`${name}: nine points in the unit square with vertical loss stripes, projected onto the horizontal ruler below`} layout={(w, fs) => { const s = Math.min(w - fs * 3, fs * 16); return { s, height: s + fs * 7.4 }; }}>{(L, tools) => {
    const { fs } = tools, x0 = fs * 2, s = L.s, X = v => x0 + v * s, Y = v => s - v * s + fs * 0.6, rY = s + fs * 4.6;
    const counts = new Map(); points.forEach(([x]) => counts.set(x, (counts.get(x) || 0) + 1));
    return <g>
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={X(i / 20)} y={Y(1)} width={s / 20 + 0.5} height={s} fill={C.peach} fillOpacity={0.05 + 0.5 * (1 - Math.min(1, stripeLoss((i + 0.5) / 20) / 0.7))} />)}
      <rect x={X(0)} y={Y(1)} width={s} height={s} fill="none" stroke={C.faint} />
      {[0, 0.5, 1].map(v => <g key={v}><T x={X(v)} y={Y(0) + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{v}</T>{v > 0 && <T x={X(0) - 6} y={Y(v) + fs * 0.35} size={fs} anchor="end" fill={C.muted}>{v}</T>}</g>)}
      {points.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={5} fill={C.T} stroke="#101010" />)}
      <line x1={X(0)} x2={X(1)} y1={rY} y2={rY} stroke={C.line} />
      {[...counts.entries()].map(([x, n], i) => <g key={i}><circle cx={X(x)} cy={rY} r={n > 1 ? 7 : 4.5} fill={n > 1 ? 'none' : C.T} stroke={C.T} strokeWidth="2" />{n > 1 && <T x={X(x)} y={rY + fs * 1.6} size={fs} anchor="middle" fill={C.T}>{`×${n}`}</T>}</g>)}
      <T x={X(0)} y={rY - fs * 0.7} size={fs} fill={C.muted}>{`projection: ${counts.size} distinct horizontal values`}</T>
    </g>;
  }}</Draw>;
}
function D23() {
  return <Figure id="D23" name="A three-by-three grid and nine seeded random points over the same loss stripes, each projected onto the horizontal ruler">
    <Panels min={18}><Panel title="Grid: 9 fits"><Projection points={GRID} name="Grid" /></Panel><Panel title="Random: 9 fits (seed 19)"><Projection points={RANDOM} name="Random" /></Panel></Panels>
    <Source>Constructed example: the stripes are a loss that depends only on the horizontal coordinate (darker means lower loss). The random points are those printed by parameter_spaces_and_sampling.py.</Source>
  </Figure>;
}

/* ---------- D24 and L07b: log rulers ---------- */
const sci = v => (v >= 1 ? fmt(v, 0) : String(Number(v.toPrecision(3))));
function LogRulers({ a, b }) {
  const decades = decadeMasses(a, b);
  return <Draw label={`Three aligned rulers for endpoints ${sci(a)} and ${sci(b)}: U from 0 to 1, log C, and ordinary C. Each decade between the endpoints has its own bin; equal U lengths map to equal log lengths and unequal ordinary lengths.`} layout={(w, fs) => ({ height: fs * 14.5 })}>{(L, tools) => {
    const { fs, w } = tools, m = tw('log C', fs) + 12, span = w - m - fs * 1.2, la = Math.log10(a), lb = Math.log10(b);
    const xU = u => m + u * span, xLog = v => m + (Math.log10(v) - la) / (lb - la) * span, xLin = v => m + (v - a) / (b - a) * span;
    const yU = fs * 2, yL = fs * 6.4, yC = fs * 10.8, edges = [a, ...decades.map(d => d.hi)];
    const cum = edges.map(e => Math.log(e / a) / Math.log(b / a));
    const hue = i => (i % 2 ? C.T : C.cyan);
    const ruler = (y, title, xs) => <g><T x={0} y={y + fs * 0.35} size={fs} fill={C.muted}>{title}</T>
      {xs.slice(1).map((x, i) => <rect key={i} x={xs[i]} y={y - 5} width={Math.max(0.8, x - xs[i])} height={10} fill={tint(hue(i), 0.55)} stroke={hue(i)} strokeWidth="0.8" />)}</g>;
    const uX = cum.map(xU), lX = edges.map(xLog), cX = edges.map(xLin);
    return <g>
      {ruler(yU, 'U', uX)}
      {ruler(yL, 'log C', lX)}
      {ruler(yC, 'C', cX)}
      {edges.map((e, i) => <g key={i}><line x1={uX[i]} x2={lX[i]} y1={yU + 6} y2={yL - 6} stroke={C.line} strokeDasharray="2 3" /><line x1={lX[i]} x2={cX[i]} y1={yL + 6} y2={yC - 6} stroke={C.line} strokeDasharray="2 3" /></g>)}
      {[0, edges.length - 1].map(i => <T key={`c${i}`} x={cX[i]} y={yC + fs * 1.5} size={fs} anchor={i ? 'end' : 'start'} fill={C.muted}>{sci(edges[i])}</T>)}
      <T x={0} y={yC + fs * 3} size={fs} fill={C.muted}>{`top decade's ordinary width: ${fmt(decades[decades.length - 1].linear * 100, 1)}% of the ruler`}</T>
    </g>;
  }}</Draw>;
}
function D24() {
  return <Figure id="D24" name="Log-uniform sampling: equal lengths of U become equal decades of log C and very unequal lengths of C">
    <LogRulers a={0.001} b={1000} />
    <p className="cv-source">Top ruler: U, uniform on 0 to 1, so each bin has the same length. Middle: log C = log a + U·log(b/a), so each decade has the same length. Bottom: C = exp(log C) on an ordinary ruler, where the same bins have very unequal lengths.</p>
    <Source>Exact calculation for a = 0.001 and b = 1000: each of the six decades has probability 1/6. A linear-uniform draw would give the top decade [100, 1000] a share of 900/999.999, about 90%.</Source>
  </Figure>;
}

/* ---------- D25: hit probability against trial count ---------- */
function D25() {
  const curves = [[0.05, C.T, false], [0.01, C.V, false], [0.02, C.amber, true]];
  return <Figure id="D25" name="Probability of at least one draw in the acceptable region against the number of independent draws">
    <Draw label="Curves of 1 − (1 − p) to the power T for p = 0.05, 0.01 and 0.02, T from 0 to 200; marks at T = 60 give 0.9539 and 0.4528; the dashed p = 0.02 curve reaches 0.95 at T = 149" layout={(w, fs) => ({ height: fs * 15 })}>{(L, tools) => {
      const { fs, w } = tools, left = tw('0.75', fs) + 10, right = w - tw('p = 0.05', fs) - 10, top = fs, bottom = fs * 12, X = t => left + t / 200 * (right - left), Y = v => bottom - v * (bottom - top);
      const endY = spreadY(curves.map(([p]) => Y(1 - (1 - p) ** 200) + fs * 0.35), fs * 1.45);
      return <g>
        <line x1={left} x2={left} y1={top} y2={bottom} stroke={C.faint} /><line x1={left} x2={right} y1={bottom} y2={bottom} stroke={C.faint} />
        {[0, 0.25, 0.5, 0.75, 1].map(v => <T key={v} x={left - 5} y={Y(v) + fs * 0.35} size={fs} anchor="end" fill={C.muted}>{v}</T>)}
        {[50, 100, 150, 200].map(t => <T key={t} x={X(t)} y={bottom + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{t}</T>)}
        <T x={right} y={bottom + fs * 2.6} size={fs} anchor="end" fill={C.muted}>draws T</T>
        {curves.map(([p, col, dash], ci) => <g key={p}><polyline points={Array.from({ length: 101 }, (_, i) => `${X(i * 2)},${Y(1 - (1 - p) ** (i * 2))}`).join(' ')} fill="none" stroke={col} strokeWidth="2" strokeDasharray={dash ? '6 4' : undefined} />
          <T x={right + 6} y={endY[ci]} size={fs} fill={col}>{`p = ${p}`}</T></g>)}
        <line x1={X(60)} x2={X(60)} y1={Y(0.9539302010)} y2={bottom} stroke={C.line} strokeDasharray="2 3" />
        {[[60, 0.9539302010, C.T], [60, 0.4528433576, C.V], [149, 1 - 0.98 ** 149, C.amber]].map(([t, v, col], i) => <circle key={i} cx={X(t)} cy={Y(v)} r={5} fill={col} stroke="#101010" />)}
        <line x1={left} x2={X(149)} y1={Y(0.95)} y2={Y(0.95)} stroke={C.amber} strokeDasharray="2 3" />
      </g>;
    }}</Draw>
    <Table caption="Marked values: probabilities of visiting the region, not accuracies" headers={['Sampling mass p', 'Draws T', 'P(at least one hit)']} rows={[['0.05', '60', '0.9539302010'], ['0.01', '60', '0.4528433576'], ['0.02', '149', 'at least 0.95 (first T to reach it)']]} />
    <Source>Exact calculation with independent draws with replacement.</Source>
  </Figure>;
}

/* ---------- D26 and L07a: finite cards ---------- */
function CardPaths({ acceptable, draws, withRep, without, label }) {
  return <Draw label={label} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, cs = Math.min(fs * 2.4, (w - 10) / 6 - 4), rowH = cs;
    const deck = (x0, y, ids, mark) => ids.map((id, i) => <Cell key={i} x={x0 + i * (cs + 4)} y={y} w={cs} h={rowH} size={fs} text={String(id)} fill={acceptable.includes(id) ? tint(C.amber, 0.35) : 'none'} outline={mark === id ? C.T : undefined} />);
    let y = 0; const out = [];
    out.push(<T key="h0" x={0} y={fs} size={fs} fill={C.muted}>six cards; amber = acceptable</T>); y = fs * 1.4;
    out.push(<g key="d0">{deck(0, y, [0, 1, 2, 3, 4, 5])}</g>); y += rowH + fs * 1.4;
    const path = (title, seq, remove) => {
      out.push(<T key={title} x={0} y={y + fs} size={fs} weight="600">{title}</T>); y += fs * 1.4;
      let left = [0, 1, 2, 3, 4, 5];
      seq.forEach((card, t) => {
        out.push(<T key={`${title}t${t}`} x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{`draw ${t + 1}`}</T>);
        out.push(<g key={`${title}d${t}`}>{deck(tw('draw 6', fs) + 10, y, left, card)}</g>);
        y += rowH + 6;
        if (remove) left = left.filter(c => c !== card);
      });
      y += fs * 0.8;
    };
    path('without replacement: a drawn card leaves the deck', without, true);
    path('with replacement: a drawn card returns', withRep, false);
    L.height = y;
    return out;
  }}</Draw>;
}
function D26() {
  return <Figure id="D26" name="Six cards, two acceptable, drawn three times without and with replacement">
    <CardPaths acceptable={[0, 1]} without={[0, 4, 1]} withRep={[5, 0, 4]} label="Six cards, acceptable IDs 0 and 1. Without replacement the seed-19 draws are 0, 4, 1 and each drawn card leaves the deck. With replacement the draws are 5, 0, 4 and the deck stays whole." />
    <Table caption="This draw against the probability of a hit" headers={['Route', 'Seed-19 draws', 'P(at least one acceptable)']} rows={[['without replacement', '0, 4, 1', '1 − 4/20 = 4/5'], ['with replacement', '5, 0, 4', '1 − (4/6)³ = 19/27 ≈ 0.703704']]} />
    <Source>Exact calculation; the draws are printed by parameter_spaces_and_sampling.py. Blue outlines mark the card drawn at each step.</Source>
  </Figure>;
}
function L07a() {
  const [acc, setAcc] = useState([0, 1]), [draws, setDraws] = useState(3), [seed, setSeed] = useState(19);
  const p = hitProbabilities(acc, draws), s = sampleCards(seed, draws);
  return <FlowLab id="cv-lab-cards" label="Mark acceptable cards and change the budget and seed">
    <CardPaths acceptable={acc} without={s.without} withRep={s.withRep} label={`Acceptable cards ${acc.join(', ') || 'none'}; ${draws} draws with seed ${seed}`} />
    <FlowControls>
      <div className="cv-group" role="group" aria-label="Acceptable cards"><span className="cv-group-label">acceptable cards</span>{[0, 1, 2, 3, 4, 5].map(c => <Toggle key={c} pressed={acc.includes(c)} label={`card ${c} acceptable`} onClick={() => setAcc(a => (a.includes(c) ? a.filter(x => x !== c) : [...a, c].sort()))}>{c}</Toggle>)}</div>
      <NumField label="Draws T (0–6)" value={draws} min={0} max={6} onChange={v => setDraws(Math.round(v))} width={3} />
      <NumField label="Seed (0–99)" value={seed} min={0} max={99} onChange={v => setSeed(Math.round(v))} width={3} />
      <ResetButton onClick={() => { setAcc([0, 1]); setDraws(3); setSeed(19); }} />
    </FlowControls>
    <FlowReadout>Hit probability without replacement <strong>{p.without.toString()}</strong> ({fmt(p.without.value)}); with replacement <strong>{p.withRep.toString()}</strong> ({fmt(p.withRep.value)}). This seed drew <strong>{s.without.join(', ') || 'nothing'}</strong> and <strong>{s.withRep.join(', ') || 'nothing'}</strong>.</FlowReadout>
    <p className="cv-source">The seed drives a small generator in this page, so its draws differ from NumPy's; the probabilities do not depend on it.</p>
  </FlowLab>;
}
function L07b() {
  const [a, setA] = useState(0.001), [b, setB] = useState(1000);
  const valid = a > 0 && b > a, d = valid ? decadeMasses(a, b) : null;
  return <FlowLab id="cv-lab-log" label="Move the endpoints of a log-uniform range">
    {valid ? <LogRulers a={a} b={b} /> : <p className="cv-refusal" role="alert">Refused: the endpoints must satisfy 0 &lt; a &lt; b.</p>}
    <FlowControls>
      <NumField label="Lower endpoint a" value={a} min={0.0001} max={10000} step={0.0001} onChange={setA} width={8} />
      <NumField label="Upper endpoint b" value={b} min={0.0001} max={10000} step={0.0001} onChange={setB} width={8} />
      <ResetButton onClick={() => { setA(0.001); setB(1000); }} />
    </FlowControls>
    {valid && <Table caption="Mass per decade: log-uniform against linear-uniform" headers={['Decade', 'Log-uniform mass', 'Linear-uniform mass']} rows={d.map(x => [`${sci(x.lo)} to ${sci(x.hi)}`, fmt(x.mass, 4), fmt(x.linear, 6)])} />}
  </FlowLab>;
}

export const searchDrawings = { D22, D23, D24, D25, D26, L07a, L07b };
