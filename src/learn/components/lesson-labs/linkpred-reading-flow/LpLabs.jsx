import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Pick, R, T, Waiting, between, heldOut, ink, num, relHue, useSaved } from './LpShared.jsx';
import * as m from '../../../data/link-prediction-models.js';

/* Labs of the link-prediction lesson. Every lab keeps its own state. */

const fmt = (v, d = 3) => num(v, d);

/* ------------------------------------------------------------ section 2: borders */

const code = { France: 'FR', Spain: 'ES', Portugal: 'PT', Germany: 'DE', Italy: 'IT', Belgium: 'BE', Netherlands: 'NL', Switzerland: 'CH', Austria: 'AT', Poland: 'PL',
  Brazil: 'BR', Argentina: 'AR', Chile: 'CL', Peru: 'PE', Uruguay: 'UY', Bolivia: 'BO', Paraguay: 'PY', Colombia: 'CO' };
const spot = { FR: [95, 80], ES: [55, 105], PT: [20, 115], DE: [165, 65], IT: [110, 132], BE: [115, 42], NL: [155, 32], CH: [135, 98], AT: [195, 105], PL: [215, 55],
  CO: [60, 192], PE: [35, 237], BR: [130, 227], BO: [85, 262], CL: [40, 302], PY: [125, 282], AR: [85, 322], UY: [150, 322] };
const scoreNames = [['common', 'common neighbours'], ['walks', 'walks up to 3'], ['product', 'degree product']];
const edgeKey = ([u, v]) => `${Math.min(u, v)}-${Math.max(u, v)}`;

export function BorderLab() {
  const { data, error } = useSaved('border-split.json');
  const [pick, setPick] = useState(2), [score, setScore] = useState('common'), [graph, setGraph] = useState('train');
  const model = useMemo(() => {
    if (!data) return null;
    const n = data.countries.length, all = [...data.train, ...data.validation, ...data.test];
    const A = m.adjacency(n, graph === 'train' ? data.train : all), known = new Set(all.map(edgeKey));
    const non = [];
    for (let u = 0; u < n; u += 1) for (let v = u + 1; v < n; v += 1) if (!known.has(`${u}-${v}`)) non.push([u, v]);
    const value = ([u, v]) => m.pairScores(A, u, v)[score];
    const neg = non.map(value), pos = data.test.map(value);
    return { n, neg, pos, auc: m.auc(pos, neg), detail: m.pairScores(A, ...data.test[pick]), rank: m.rankAgainst(pos[pick], neg), non: non.length };
  }, [data, pick, score, graph]);
  if (!data) return <Waiting error={error} what="border split" />;
  const names = data.countries, codes = names.map(name => code[name]), [u, v] = data.test[pick];
  const shared = new Set(score === 'common' ? model.detail.shared : []);
  const lines = [...data.train.map(e => [e, 'train']), ...data.validation.map(e => [e, 'validation']), ...data.test.map((e, i) => [e, i === pick ? 'chosen' : 'test'])];
  const style = { train: [ink.line, undefined, 1.6], validation: [ink.input, '5 3', 1.6], test: [heldOut, graph === 'train' ? '2 4' : undefined, 1.6], chosen: [heldOut, graph === 'train' ? '2 4' : undefined, 3.4] };
  const hidden = graph === 'train' ? 'hidden from the scores' : 'left in the graph';
  return <FlowLab id="lp-borders" label="Which hidden borders can the remaining borders recover, and what changes when the hidden ones leak back in?">
    <Canvas label={`Border graph of 18 countries: ${data.train.length} training borders solid, ${data.validation.length} validation borders dashed, ${data.test.length} test borders ${hidden}. The chosen test pair is ${names[u]} and ${names[v]}`} height={338}>
      {E => { const o = (E - 236) / 2, at = c => [o + spot[c][0], spot[c][1]]; return <g>
        <T x={o} y={12} a="start" c={ink.muted}>Europe</T><T x={o} y={170} a="start" c={ink.muted}>South America</T>
        {lines.map(([[a, b], kind]) => { const [c, dash, sw] = style[kind]; return <L key={`${a}-${b}`} plain c={c} dash={dash} sw={sw} p={between(at(codes[a]), at(codes[b]), 10.5, 10.5)} />; })}
        {codes.map((c, i) => { const [x, y] = at(c), chosen = i === u || i === v, mid = shared.has(i); return <g key={c}>
          <C x={x} y={y} r={10} c={chosen ? ink.text : mid ? ink.computed : ink.line} sw={chosen || mid ? 3 : 1.4} fill={ink.ground} />
          <T x={x} y={y + 3.6} c={ink.text} b={chosen}>{c}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'training', c: ink.line, line: true }, { name: 'validation', c: ink.input, line: true, dash: '5 3' }, { name: graph === 'train' ? 'test, hidden' : 'test, leaked', c: heldOut, line: true, dash: graph === 'train' ? '2 4' : undefined }, ...(score === 'common' ? [{ name: 'shared', shape: 'circle', c: ink.computed, hollow: true }] : [])]} />
    <FlowControls>
      <Pick label="Test border" value={String(pick)} options={data.test.map(([a, b], i) => [String(i), `${names[a]}–${names[b]}`])} onChange={v => setPick(Number(v))} />
      <Pick label="Score" value={score} options={scoreNames} onChange={setScore} />
      <FlowChoice label="Scores read" options={[['train', 'training only'], ['leak', 'test left in']]} value={graph} onChange={setGraph} />
    </FlowControls>
    <FlowReadout>{names[u]}–{names[v]}: {score === 'common' ? <>common neighbours <strong>{model.detail.common}</strong>{model.detail.shared.length ? ` (${model.detail.shared.map(i => names[i]).join(', ')})` : ''}</>
      : score === 'walks' ? <>walks of 1, 2 and 3 steps: <strong>{model.detail.walkParts.join(', ')}</strong>, score <strong>{fmt(model.detail.walks, 4)}</strong></>
        : <>degrees multiplied: <strong>{model.detail.product}</strong></>}. Rank among the {model.non} non-borders: <strong>{fmt(model.rank, 1)}</strong>. AUC over the six test borders: <strong>{fmt(model.auc)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: ranking */

export function RankLab() {
  const { data, error } = useSaved('test-query-scores.json');
  const [qi, setQi] = useState('11'), [side, setSide] = useState('tail'), [kind, setKind] = useState('TransE'), [mode, setMode] = useState('filtered');
  const known = useMemo(() => data && m.knownAnswers(data.train, data.validation, data.test), [data]);
  if (!data) return <Waiting error={error} what="saved scores" />;
  const E_ = data.entities, Rn = data.relations, i = Number(qi), [h, r, t] = data.test[i];
  const scores = data[kind][i][side === 'tail' ? 0 : 1], answer = side === 'tail' ? t : h;
  const truth = side === 'tail' ? known.tails.get(`${h}:${r}`) : known.heads.get(`${r}:${t}`);
  const others = new Set([...truth].filter(x => x !== answer)), removed = mode === 'filtered' ? others : new Set();
  const rank = m.rankOf(scores, answer, removed);
  const order = scores.map((s, j) => [s, j]).sort((a, b) => b[0] - a[0]).map(([, j]) => j);
  const shown = [];
  let place = 0;
  for (const j of order) {
    const gone = removed.has(j);
    if (!gone) place += 1;
    if (shown.length < 8 || j === answer) shown.push({ j, place: gone ? null : place, gone });
    if (shown.length >= 8 && shown.some(row => row.j === answer)) break;
  }
  const lo = Math.min(...shown.map(row => scores[row.j])), hi = Math.max(...shown.map(row => scores[row.j]));
  const groups = Rn.map((name, rel) => [name, data.test.map((x, k) => [x, k]).filter(([x]) => x[1] === rel)]).filter(([, list]) => list.length);
  const where = j => (data.train.some(([a, b, c]) => b === r && (side === 'tail' ? a === h && c === j : c === t && a === j)) ? 'training' : data.validation.some(([a, b, c]) => b === r && (side === 'tail' ? a === h && c === j : c === t && a === j)) ? 'validation' : 'test');
  const rowH = 20, height = shown.length * rowH + 26;
  return <FlowLab id="lp-rank" label="Where does the true answer land among all candidate entities, with and without the other true answers?">
    <Canvas label={`${kind} scores for ${side === 'tail' ? `${E_[h]} ${Rn[r]} ?` : `? ${Rn[r]} ${E_[t]}`}. Top candidates: ${shown.map(row => `${E_[row.j]} ${fmt(scores[row.j])}`).join(', ')}. The test answer ${E_[answer]} has ${mode} rank ${fmt(rank, 1)}`} max={380} height={height}>
      {E => { const x0 = 2, bar0 = x0 + 128, bar1 = E - 50; return <g>
        <T x={x0} y={12} a="start" c={ink.muted}>rank</T><T x={x0 + 30} y={12} a="start" c={ink.muted}>candidate</T><T x={E - 2} y={12} a="end" c={ink.muted}>score</T>
        {shown.map((row, k) => { const y = 22 + k * rowH, isAnswer = row.j === answer, isTrue = others.has(row.j);
          const w = hi === lo ? (bar1 - bar0) : 6 + (scores[row.j] - lo) / (hi - lo) * (bar1 - bar0 - 6);
          const c = isAnswer ? ink.param : isTrue ? heldOut : ink.computed;
          return <g key={row.j} opacity={row.gone ? 0.45 : 1}>
            <T x={x0 + 10} y={y + 13} c={ink.text}>{row.gone ? '–' : fmt(row.place, 0)}</T>
            <T x={x0 + 30} y={y + 13} a="start" c={isAnswer ? ink.param : isTrue ? heldOut : ink.text} b={isAnswer}>{E_[row.j]}</T>
            <R x={bar0} y={y + 3} w={w} h={12} c={c} fill={c} o={row.gone ? 0.1 : 0.35} sw={isAnswer ? 2.4 : 1.2} />
            <T x={E - 2} y={y + 13} a="end" c={ink.neutral}>{fmt(scores[row.j], 2)}</T>
          </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'test answer', shape: 'square', c: ink.param }, { name: 'other true answer', shape: 'square', c: heldOut }, { name: 'wrong', shape: 'square', c: ink.computed }]} />
    <FlowControls>
      <label className="lp-pick"><span>Test triple</span>
        <select value={qi} onChange={event => setQi(event.target.value)}>{groups.map(([name, list]) => <optgroup key={name} label={name}>
          {list.map(([[a, , c], k]) => <option key={k} value={String(k)}>{`${E_[a]} → ${E_[c]}`}</option>)}</optgroup>)}</select></label>
      <FlowChoice label="Hide" options={[['tail', 'the tail'], ['head', 'the head']]} value={side} onChange={setSide} />
      <FlowChoice label="Model" options={[['TransE', 'TransE'], ['RotatE', 'RotatE'], ['DistMult', 'DistMult']]} value={kind} onChange={setKind} />
      <FlowChoice label="Ranking" options={[['raw', 'raw'], ['filtered', 'filtered']]} value={mode} onChange={setMode} />
    </FlowControls>
    <FlowReadout>Query <strong>{side === 'tail' ? `(${E_[h]}, ${Rn[r]}, ?)` : `(?, ${Rn[r]}, ${E_[t]})`}</strong>. Test answer <strong>{E_[answer]}</strong>: {mode} rank <strong>{fmt(rank, 1)}</strong>, reciprocal rank <strong>{fmt(1 / rank)}</strong>, Hits@1 {rank <= 1 ? 'yes' : 'no'}, Hits@3 {rank <= 3 ? 'yes' : 'no'}. {others.size ? `Other true answers: ${[...others].map(j => `${E_[j]} (${where(j)})`).join(', ')}${mode === 'filtered' ? ', removed before ranking' : ', counted as wrong'}.` : 'No other answer of this query is true.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ sections 4 and 5: relation patterns */

/* Plane geometry, in drawing units. Labels are placed per state, away from every mark. */

/** The part of segment a–b inside the rectangle [x0, y0, x1, y1] (Liang–Barsky), with whether each end was cut. */
function clipSegment(a, b, [x0, y0, x1, y1]) {
  const d = [b[0] - a[0], b[1] - a[1]];
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) {
    if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
  }
  return { a: [a[0] + t0 * d[0], a[1] + t0 * d[1]], b: [a[0] + t1 * d[0], a[1] + t1 * d[1]], cutEnd: t1 < 1 - 1e-9 };
}
/** Shortest distance from point p to segment a–b. */
function pointSegment(p, a, b) {
  const d = [b[0] - a[0], b[1] - a[1]], l = d[0] * d[0] + d[1] * d[1];
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l)) : 0;
  return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]);
}
/** Does segment a–b come within `pad` of the box [x0, y0, x1, y1]? */
function segmentHitsBox(a, b, [x0, y0, x1, y1], pad) {
  const box = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  return clipSegment(a, b, box) !== null;
}
const circleHitsBox = ([cx, cy], r, [x0, y0, x1, y1]) => Math.hypot(cx - Math.max(x0, Math.min(cx, x1)), cy - Math.max(y0, Math.min(cy, y1))) < r;
const boxesMeet = (p, q, pad) => p[0] < q[2] + pad && q[0] < p[2] + pad && p[1] < q[3] + pad && q[1] < p[3] + pad;

const textWidth = name => name.length * 6.2;
/** Candidate label boxes around a point: [box, text x, baseline, anchor, leader start or null]. */
function labelCandidates([x, y], name, prefer) {
  const w = textWidth(name), up = 9, down = 3;
  const make = (dir, gap) => {
    const [ux, uy] = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [0.7, -0.7], nw: [-0.7, -0.7], se: [0.7, 0.7], sw: [-0.7, 0.7] }[dir];
    const cx = x + ux * (6 + gap), cy = y + uy * (6 + gap);
    const left = ux > 0.1 ? cx : ux < -0.1 ? cx - w : cx - w / 2;
    const base = uy < -0.1 ? cy - down : uy > 0.1 ? cy + up : cy + 3.6;
    const box = [left, base - up, left + w, base + down];
    return { box, tx: left + w / 2, base, leader: gap > 0 ? [x + ux * 5.5, y + uy * 5.5] : null };
  };
  const order = [prefer, 'n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].filter((d, i, all) => all.indexOf(d) === i);
  return [0, 10, 20, 32, 44].flatMap(gap => order.map(dir => make(dir, gap)));
}
const nearestOnBox = ([x, y], [x0, y0, x1, y1]) => [Math.max(x0, Math.min(x, x1)), Math.max(y0, Math.min(y, y1))];

/** A square piece of the plane with entities (white), amber relation arrows, violet end points and
 * violet dashed gaps from each end point to the tail it should reach. Marks are cut at the frame;
 * every entity label takes the first position that touches no mark and no other label. */
function PlaneLab({ id, label, range, entities, arrows, ends, gaps, paths = [], description, origin = false, children }) {
  const unplaced = useRef([]), [missing, setMissing] = useState([]);
  useLayoutEffect(() => { const now = unplaced.current; setMissing(old => (old.join() === now.join() ? old : [...now])); });
  const drawing = <Canvas label={description} height={E => Math.min(E, 300) + 8}>
    {E => { const size = Math.min(E, 300) - 30, o = (E - size) / 2 + 8, s = size / (2 * range);
      const px = v => o + (v + range) * s, py = v => 10 + (range - v) * s, ticks = [];
      for (let v = -range; v <= range; v += 1) ticks.push(v);
      const P = ([x, y]) => [px(x), py(y)], frame = [px(-range), py(range), px(range), py(-range)];
      const inside = ([x, y]) => x >= frame[0] && x <= frame[2] && y >= frame[1] && y <= frame[3];
      const segs = [], dots = [];
      const gapLines = gaps.map(([a, b]) => clipSegment(P(a), P(b), frame)).filter(g => g && Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) >= 2);
      gapLines.forEach(g => segs.push([g.a, g.b, 1.6]));
      const arrowLines = arrows.map(({ from, to, c, dash, w = 2.2 }) => {
        if (Math.hypot(to[0] - from[0], to[1] - from[1]) * s < 6) return null;
        const g = clipSegment(P(from), P(to), frame);
        if (!g || Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) < 2) return null;
        segs.push([g.a, g.b, w]);
        if (!g.cutEnd) dots.push([g.b, dash ? 4.5 : 6]);
        return { ...g, c, dash, w };
      }).filter(Boolean);
      const pathLines = paths.map(({ pts, c }) => ({ pts: pts.map(P).filter(inside), c })).filter(q => q.pts.length > 1);
      pathLines.forEach(q => q.pts.slice(1).forEach((b, k) => segs.push([q.pts[k], b, 1.8])));
      pathLines.forEach(q => dots.push([q.pts[q.pts.length - 1], 4.5]));
      const endDots = ends.map(P).filter(inside);
      endDots.forEach(e => dots.push([e, 3.6 + 1]));
      if (origin) { segs.push([[px(0), frame[1]], [px(0), frame[3]], 1]); segs.push([[frame[0], py(0)], [frame[2], py(0)], 1]); }
      const points = entities.map(({ at }) => P(at));
      points.forEach((q, k) => dots.push([q, 4.5 + 1.2, k]));
      const placed = [];
      unplaced.current = [];
      const labels = entities.map(({ name, side = 'n' }, k) => {
        const q = points[k];
        for (const cand of labelCandidates(q, name, side)) {
          const b = cand.box;
          if (b[0] < frame[0] + 2 || b[2] > frame[2] - 2 || b[1] < frame[1] + 2 || b[3] > frame[3] - 2) continue;
          if (segs.some(([a, c, w]) => segmentHitsBox(a, c, b, w / 2 + 1.5))) continue;
          if (dots.some(([c, r, owner]) => (owner === k ? circleHitsBox(c, 4.5, b) : circleHitsBox(c, r + 1.5, b)))) continue;
          if (placed.some(pb => boxesMeet(pb, b, 2.5))) continue;
          if (cand.leader) { const end = nearestOnBox(cand.leader, b); if (placed.some(pb => segmentHitsBox(cand.leader, end, pb, 1.5))) continue; cand.leaderEnd = end; }
          placed.push(b);
          return { name, ...cand };
        }
        unplaced.current.push(name);
        return null;
      });
      return <g data-unplaced={unplaced.current.join(', ') || undefined}>
        <R x={frame[0]} y={frame[1]} w={frame[2] - frame[0]} h={frame[3] - frame[1]} r={0} c={ink.axis} sw={1} />
        {origin && <><L plain c={ink.axis} sw={1} p={[[px(0), frame[1]], [px(0), frame[3]]]} /><L plain c={ink.axis} sw={1} p={[[frame[0], py(0)], [frame[2], py(0)]]} /></>}
        {ticks.map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[frame[0] - 3, py(v)], [frame[0], py(v)]]} />
          <L plain c={ink.axis} sw={1} p={[[px(v), frame[3]], [px(v), frame[3] + 3]]} />
          {v % 2 === 0 && <><T x={frame[0] - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T><T x={px(v)} y={frame[3] + 14} c={ink.muted}>{num(v)}</T></>}</g>)}
        {gapLines.map((g, k) => <L key={`g${k}`} plain c={ink.computed} sw={1.4} dash="3 3" p={[g.a, g.b]} />)}
        {arrowLines.map((g, k) => <L key={`a${k}`} plain={g.cutEnd} c={g.c} sw={g.w} dash={g.dash} head={g.dash ? 5 : 7} p={[g.a, g.b]} />)}
        {pathLines.map((q, k) => <L key={`f${k}`} c={q.c} sw={1.6} dash="4 3" head={5} p={q.pts} />)}
        {endDots.map((e, k) => <C key={`e${k}`} x={e[0]} y={e[1]} r={3.6} c={ink.computed} fill={ink.computed} />)}
        {points.map((q, k) => <C key={`p${k}`} x={q[0]} y={q[1]} r={4.5} c={ink.text} fill={ink.ground} sw={2} />)}
        {labels.map(l => l && <g key={l.name}>
          {l.leader && <L plain c={ink.muted} sw={1} p={[l.leader, l.leaderEnd]} />}
          <T x={l.tx} y={l.base} c={ink.text}>{l.name}</T></g>)}
      </g>; }}
  </Canvas>;
  return <FlowLab id={id} label={label}>
    {drawing}
    {missing.length > 0 && <p className="flow-note" data-unplaced-labels="">{missing.join(', ')}: no free place for the name in this state; the point without a name is {missing.join(', ')}.</p>}
    {children}
  </FlowLab>;
}
const Distances = ({ d, outside = 0 }) => <FlowReadout>{d.map(([name, v], k) => <span key={name}>{k ? '; ' : ''}{name}: distance <strong>{fmt(v)}</strong></span>)}. {d.every(([, v]) => v < 1e-9) ? 'Every fact holds exactly.' : 'A fact holds exactly only at distance 0.'}{outside ? ` ${outside === 1 ? 'One end point lies' : 'Two end points lie'} beyond the edge of the drawing.` : ''}</FlowReadout>;

const transPatterns = {
  symmetric: { name: 'symmetric', entity: 'Spain, along its path', start: 1 },
  inverse: { name: 'inverse', entity: 'Paris, across', start: -2 },
  composition: { name: 'composition', entity: 'Europe, across', start: 1 },
  many: { name: 'many-to-one', entity: 'Lyon, up', start: 1 },
};
/** Facts are [text, head, relation vector, tail, uses the sliders]. */
function transState(kind, r, e) {
  if (kind === 'symmetric') {
    const F = [-1, -0.5], S = [e, 0.5 + (e - 1) / 2];
    return { rel: 'borders', facts: [['France borders Spain', F, r, S, true], ['Spain borders France', S, r, F, true]], ents: [['France', F, 16], ['Spain', S, -9]] };
  }
  if (kind === 'inverse') {
    const P = [e, -1], F = [1, 0.5], r1 = [3, 1.5];
    return { rel: 'has_capital', fixed: 'capital_of', facts: [['Paris capital_of France', P, r1, F, false], ['France has_capital Paris', F, r, P, true]], ents: [['Paris', P, 16], ['France', F, -9]] };
  }
  if (kind === 'composition') {
    const Ly = [-1.5, -1.5], F = [-0.5, -0.5], U = [e, 0.5];
    return { rel: 'on_continent', fixed: ['city_in', 'part_of'], facts: [['Lyon city_in France', Ly, [1, 1], F, false], ['France part_of Europe', F, m.sub2(U, F), U, false], ['Lyon on_continent Europe', Ly, r, U, true]], ents: [['Lyon', Ly, 16], ['France', F, 16], ['Europe', U, -9]] };
  }
  const P = [-1, -1], Ly = [-1, e], F = [1, 0];
  return { rel: 'city_in', facts: [['Paris city_in France', P, r, F, true], ['Lyon city_in France', Ly, r, F, true]], ents: [['Paris', P, 'left'], ['Lyon', Ly, 'right'], ['France', F, -9]] };
}

export function TransLab() {
  const [kind, setKind] = useState('symmetric'), [rx, setRx] = useState(2), [ry, setRy] = useState(1), [e, setE] = useState(1);
  const choose = k => { setKind(k); setE(transPatterns[k].start); };
  const s = transState(kind, [rx, ry], e), fixed = [].concat(s.fixed || []);
  const live = s.facts.filter(f => f[4]), still = s.facts.filter(f => !f[4]);
  const arrows = [...still.map(([, h, vec], k) => ({ from: h, to: m.add2(h, vec), c: relHue[fixed[k]], dash: '4 3', w: 1.6 })),
    ...live.map(([, h]) => ({ from: h, to: m.add2(h, [rx, ry]), c: ink.param }))];
  const ends = live.map(([, h]) => m.add2(h, [rx, ry])), gaps = live.map(([, h, , t]) => [m.add2(h, [rx, ry]), t]);
  const d = s.facts.map(([name, h, vec, t]) => [name, m.transeDistance(h, vec, t)]);
  return <PlaneLab id="lp-transe" label="Can one translation vector make every fact of this pattern hold?" range={3} arrows={arrows} ends={ends} gaps={gaps}
      entities={s.ents.map(([name, at, side]) => ({ name, at, side: side === 16 ? 's' : side === -9 ? 'n' : side === 'left' ? 'w' : side === 'right' ? 'e' : side }))}
      description={`TransE, ${transPatterns[kind].name} pattern. Relation ${s.rel} = (${fmt(rx)}, ${fmt(ry)}). ${d.map(([name, v]) => `${name}: distance ${fmt(v)}`).join('; ')}`}>
    <FlowControls>
      <FlowChoice label="Pattern" options={Object.entries(transPatterns).map(([k, p]) => [k, p.name])} value={kind} onChange={choose} />
      <FlowSlider name={`${s.rel}, across`} value={rx} min={-3} max={3} step={0.25} onChange={setRx} />
      <FlowSlider name={`${s.rel}, up`} value={ry} min={-3} max={3} step={0.25} onChange={setRy} />
      <FlowSlider name={transPatterns[kind].entity} value={e} min={-2} max={2} step={0.25} onChange={setE} />
    </FlowControls>
    <Distances d={d} outside={ends.filter(([x, y]) => Math.abs(x) > 3 || Math.abs(y) > 3).length} />
  </PlaneLab>;
}

const rotPatterns = {
  symmetric: { name: 'symmetric', start: 90 }, inverse: { name: 'inverse', start: 0 },
  composition: { name: 'composition', start: 45 }, many: { name: 'many-to-one', start: 150 },
};
/** Facts are [text, head, angle in degrees, tail, uses the slider]. */
function rotState(kind, a) {
  if (kind === 'symmetric') {
    const F = [1, 0.6], S = [-1, -0.6];
    return { rel: 'borders', facts: [['France borders Spain', F, a, S, true], ['Spain borders France', S, a, F, true]], ents: [['France', F, -9], ['Spain', S, 16]] };
  }
  if (kind === 'inverse') {
    const P = [1.2, 0.4], F = m.turn(P, 60);
    return { rel: 'has_capital', fixedRel: ['capital_of'], facts: [['Paris capital_of France (60°)', P, 60, F, false], ['France has_capital Paris', F, a, P, true]], ents: [['Paris', P, 16], ['France', F, -9]] };
  }
  if (kind === 'composition') {
    const Ly = [1.4, 0], F = m.turn(Ly, 30), U = m.turn(F, 75);
    return { rel: 'on_continent', fixedRel: ['city_in', 'part_of'], facts: [['Lyon city_in France (30°)', Ly, 30, F, false], ['France part_of Europe (75°)', F, 75, U, false], ['Lyon on_continent Europe', Ly, a, U, true]], ents: [['Lyon', Ly, 16], ['France', F, -9], ['Europe', U, -9]] };
  }
  const P = [1.2, 0.5], Ly = [0.5, 1.2], F = [-1.3, 0];
  return { rel: 'city_in', facts: [['Paris city_in France', P, a, F, true], ['Lyon city_in France', Ly, a, F, true]], ents: [['Paris', P, 16], ['Lyon', Ly, -9], ['France', F, -9]] };
}

export function RotateLab() {
  const [kind, setKind] = useState('symmetric'), [a, setA] = useState(90);
  const choose = k => { setKind(k); setA(rotPatterns[k].start); };
  const s = rotState(kind, a), live = s.facts.filter(f => f[4]);
  const turnArc = (h, deg, shrink) => Array.from({ length: 25 }, (_, k) => { const q = m.turn(h, deg * k / 24); return [q[0] * shrink, q[1] * shrink]; });
  const fixedTurns = s.facts.filter(f => !f[4]).map(([, h, deg], k) => ({ pts: turnArc(h, deg, 0.62 - 0.12 * k), c: relHue[s.fixedRel[k]] }));
  const ends = live.map(([, h]) => m.turn(h, a)), gaps = live.map(([, h, , t]) => [m.turn(h, a), t]);
  const arrows = live.map(([, h]) => ({ from: [0, 0], to: m.turn(h, a), c: ink.param, w: 1.8 }));
  const d = s.facts.map(([name, h, ang, t]) => [name, m.rotateDistance(h, ang, t)]);
  return <PlaneLab id="lp-rotate" label="Can one rotation angle make every fact of this pattern hold?" range={2} origin arrows={arrows} ends={ends} gaps={gaps} paths={fixedTurns}
      entities={s.ents.map(([name, at, side]) => ({ name, at, side: side === 16 ? 's' : side === -9 ? 'n' : side === 'left' ? 'w' : side === 'right' ? 'e' : side }))}
      description={`RotatE with one complex coordinate, ${rotPatterns[kind].name} pattern. Relation ${s.rel} turns by ${fmt(a)} degrees. ${d.map(([name, v]) => `${name}: distance ${fmt(v)}`).join('; ')}`}>
    <FlowControls>
      <FlowChoice label="Pattern" options={Object.entries(rotPatterns).map(([k, p]) => [k, p.name])} value={kind} onChange={choose} />
      <FlowSlider name={`${s.rel}, turn in degrees`} value={a} min={-180} max={180} step={2.5} onChange={setA} />
    </FlowControls>
    <Distances d={d} />
  </PlaneLab>;
}

/* ------------------------------------------------------------ section 7: typed messages */

const typedSenders = { u: [[1, 'capital_of'], [3, 'city_in']], v: [[1, 'city_in'], [3, 'capital_of']] };
export function TypedLab() {
  const [mode, setMode] = useState('typed'), [wc, setWc] = useState(1), [wi, setWi] = useState(0.5), [ws, setWs] = useState(1);
  const weights = { capital_of: wc, city_in: wi, shared: ws };
  const out = Object.fromEntries(Object.entries(typedSenders).map(([k, list]) => [k, m.typedMessage(list, weights, 0, 0, mode)]));
  const wText = rel => (mode === 'shared' ? `${fmt(ws)}·½` : fmt(weights[rel]));
  return <FlowLab id="lp-typed" label="Can a receiver tell which relation a message came along?">
    <Canvas label={`Two receivers u and v hear the same values 1 and 3, but along swapped relations. ${mode === 'shared' ? 'One shared weight' : 'One weight per relation'}: u gets ${fmt(out.u)}, v gets ${fmt(out.v)}`} max={520} height={E => (E >= 470 ? 150 : 300)}>
      {E => { const wide = E >= 470; return <g>{['u', 'v'].map((k, n) => { const x = wide ? n * (E / 2) + (E / 2 - 236) / 2 : (E - 236) / 2, y = wide ? 0 : n * 150; return <g key={k}>
        {typedSenders[k].map(([value, rel], j) => { const sy = y + 34 + j * 64; return <g key={rel}>
          <C x={x + 22} y={sy} r={12} c={ink.input} /><T x={x + 22} y={sy + 3.6} c={ink.text}>{value}</T>
          <L c={relHue[rel]} sw={2.2} p={[[x + 36, sy], [x + 160, y + 66]]} />
          <T x={x + 92} y={sy + (j ? 20 : -6)} c={relHue[rel]}>{rel}</T>
          <T x={x + 92} y={sy + (j ? 33 : -19)} c={ink.param}>× {wText(rel)}</T>
        </g>; })}
        <C x={x + 176} y={y + 66} r={14} c={ink.computed} /><T x={x + 176} y={y + 69.6} c={ink.text}>{k}</T>
        <T x={x + 176} y={y + 98} c={ink.computed}>= {fmt(out[k])}</T>
      </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Weights" options={[['shared', 'one shared weight'], ['typed', 'one weight per relation']]} value={mode} onChange={setMode} />
      {mode === 'shared' ? <FlowSlider name="shared weight" value={ws} min={-2} max={2} step={0.5} onChange={setWs} />
        : <><FlowSlider name="weight of capital_of" value={wc} min={-2} max={2} step={0.5} onChange={setWc} />
          <FlowSlider name="weight of city_in" value={wi} min={-2} max={2} step={0.5} onChange={setWi} /></>}
    </FlowControls>
    <FlowReadout>u receives <strong>{fmt(out.u)}</strong> and v receives <strong>{fmt(out.v)}</strong>. {Math.abs(out.u - out.v) < 1e-9 ? 'The two receivers cannot be told apart.' : 'The receivers differ.'}</FlowReadout>
  </FlowLab>;
}
