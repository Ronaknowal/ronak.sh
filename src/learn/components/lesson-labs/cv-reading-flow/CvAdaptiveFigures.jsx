import React, { useState } from 'react';
import { FlowLab, FlowControls, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Panels, Panel, Key, Source, NumField, Select, Toggle, ResetButton, Table, tw, roleFill, tint, wrapped } from './CvPrimitives.jsx';
import { expectedImprovement, proposal, EVALUATOR, SUPPORT, tournament, HALVING_LOSSES, HALVING_RESOURCES, halvingSchedule, hyperband, fmt, Fr } from './cv-models.js';

/* ---------- D36 and L11: expected improvement on a loss axis ---------- */
function EIAxes({ incumbent, A, B }) {
  const cands = [['A', A], ['B', B]];
  return <Draw label={`Loss axis from 0 to 1 with the incumbent at ${fmt(incumbent, 2)}. Candidate A: ${A.map(([l, m]) => `mass ${fmt(m, 2)} at ${fmt(l, 2)}`).join(', ')}. Candidate B: ${B.map(([l, m]) => `mass ${fmt(m, 2)} at ${fmt(l, 2)}`).join(', ')}.`} layout={(w, fs) => ({ height: 2 * fs * 8.6 + fs * 0.6 })}>{(L, tools) => {
    const { fs, w } = tools, m = fs * 1.5, X = v => m + v * (w - 2 * m);
    return cands.map(([name, pts], k) => {
      const y0 = k * fs * 8.6, axisY = y0 + fs * 4.6, ei = expectedImprovement(pts, incumbent), mean = pts.reduce((s, [l, p]) => s + l * p, 0);
      return <g key={name}>
        <T x={0} y={y0 + fs} size={fs} weight="600" fill={name === 'A' ? C.T : C.V}>{`${name}: EI ${fmt(ei)} · mean ${fmt(mean)}`}</T>
        <line x1={X(0)} x2={X(1)} y1={axisY} y2={axisY} stroke={C.faint} />
        {[0, 0.5, 1].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={axisY} y2={axisY + 4} stroke={C.faint} /><T x={X(v)} y={axisY + fs * 2.9} size={fs} anchor="middle" fill={C.muted}>{v}</T></g>)}
        <line x1={X(incumbent)} x2={X(incumbent)} y1={axisY - fs * 0.8} y2={axisY + 2} stroke={C.amber} strokeWidth="2" strokeDasharray="5 3" />
        {pts.filter(([, p]) => p > 0).map(([l, p]) => ({ l, p, ls: [l], ps: [p] })).reduce((groups, g) => {
          // points closer than a label's width share one stem and one pair of labels
          const near = groups.find(h => Math.abs(X(h.l) - X(g.l)) < tw('mass 0.50 + 0.50', fs));
          if (near) { near.ls.push(g.l); near.ps.push(g.p); near.p += g.p; } else groups.push(g);
          return groups;
        }, []).map((g, i) => { const l = g.l, p = g.p, gain = Math.max(incumbent - l, 0), col = name === 'A' ? C.T : C.V, massText = g.ps.length > 1 ? `mass ${g.ps.map(v => fmt(v, 2)).join(' + ')}` : `mass ${fmt(p, 2)}`, lossText = g.ls.map(v => fmt(v, 2)).join(', ');
          return <g key={i}>
            {gain >= 0 && g.ls.filter(v => incumbent > v).map((v, j) => <rect key={j} x={X(v)} y={axisY - fs * 0.45} width={X(incumbent) - X(v)} height={fs * 0.9} fill={tint(C.amber, 0.45)} />)}
            <line x1={X(l)} x2={X(l)} y1={axisY} y2={axisY - (0.4 + 1.2 * p) * fs} stroke={col} strokeWidth="3" />
            <circle cx={X(l)} cy={axisY - (0.4 + 1.2 * p) * fs} r={4} fill={col} />
            <T x={Math.min(w - tw(massText, fs) / 2, Math.max(tw(massText, fs) / 2, X(l)))} y={axisY - (0.4 + 1.2 * Math.min(p, 1)) * fs - 7} size={fs} anchor="middle" fill={col}>{massText}</T>
            <T x={Math.min(w - tw(lossText, fs) / 2, Math.max(tw(lossText, fs) / 2, X(l)))} y={axisY + fs * 1.4} size={fs} anchor="middle" fill={C.muted}>{lossText}</T></g>; })}
        <path d={`M${X(mean)},${axisY + fs * 3.4}l-5,-7h10Z`} fill={C.neutral} />
      </g>;
    });
  }}</Draw>;
}
function D36() {
  return <Figure id="D36" name="Expected improvement against the mean for two predictive beliefs on one loss axis">
    <EIAxes incumbent={0.2} A={[[0.18, 1]]} B={[[0.05, 0.5], [0.45, 0.5]]} />
    <Key items={[[C.amber, 'incumbent 0.20 and the improvement it measures'], [C.neutral, 'mean (grey triangle)']]} />
    <Table caption="Multiply each improvement by its mass, then add" headers={['Candidate', 'Loss', 'Mass', 'Improvement', 'Contribution']} rows={[['A', '0.18', '1', '0.02', '0.02'], ['B', '0.05', '0.5', '0.15', '0.075'], ['B', '0.45', '0.5', '0', '0']]} />
    <Source>Assumed beliefs. EI: A 0.02, B 0.075; means 0.18 and 0.25. Moving B's 0.45 branch to 0.90 raises its mean to 0.475 and leaves its EI at 0.075.</Source>
  </Figure>;
}
function L11() {
  const [c, setC] = useState(0.2), [b1, setB1] = useState(0.05), [b2, setB2] = useState(0.45), [m, setM] = useState(0.5);
  const A = [[0.18, 1]], B = [[b1, m], [b2, 1 - m]];
  return <FlowLab id="cv-lab-ei" label="Move the incumbent and B's belief">
    <EIAxes incumbent={c} A={A} B={B} />
    <FlowControls>
      <FlowSlider name="Incumbent c" value={c} min={0} max={1} step={0.01} onChange={setC} format={v => fmt(v, 2)} />
      <FlowSlider name="B's first loss" value={b1} min={0} max={1} step={0.01} onChange={setB1} format={v => fmt(v, 2)} />
      <FlowSlider name="B's second loss" value={b2} min={0} max={1} step={0.01} onChange={setB2} format={v => fmt(v, 2)} />
      <FlowSlider name="B's first mass" value={m} min={0} max={1} step={0.05} onChange={setM} format={v => fmt(v, 2)} />
      <ResetButton onClick={() => { setC(0.2); setB1(0.05); setB2(0.45); setM(0.5); }} />
    </FlowControls>
    <FlowReadout>A: EI <strong>{fmt(expectedImprovement(A, c))}</strong>, mean <strong>0.18</strong>. B: EI <strong>{fmt(expectedImprovement(B, c))}</strong>, mean <strong>{fmt(b1 * m + b2 * (1 - m))}</strong>. The search would propose <strong>{expectedImprovement(B, c) > expectedImprovement(A, c) ? 'B' : 'A'}</strong>{expectedImprovement(B, c) === expectedImprovement(A, c) ? ' (equal EI: first candidate)' : ''}.</FlowReadout>
  </FlowLab>;
}

/* ---------- mass grid for D37 and L12 ---------- */
function MassGrid({ rows, propose, label }) {
  // rows: [[name, [Fr,Fr,Fr], max]]
  return <Draw label={label} layout={(w, fs) => ({ height: fs * 1.8 + rows.length * (fs * 2.3) + 4 })}>{(L, tools) => {
    const { fs, w } = tools, lab = tw('l/p', fs) + 12, cw = (w - lab) / 3 - 6, rowH = fs * 2.3;
    return <g>
      {SUPPORT.map((s, j) => <T key={s} x={lab + j * (cw + 6) + 4} y={fs * 1.2} size={fs} fill={propose === s ? C.amber : C.muted}>{`setting ${s}`}</T>)}
      {rows.map(([name, vals, max, col], i) => { const y = fs * 1.8 + i * rowH;
        return <g key={name}><T x={0} y={y + rowH / 2 + fs * 0.3} size={fs} fill={col}>{name}</T>
          {vals.map((v, j) => { const text = v.toString(), tlen = tw(text, fs) + 8, bw = Math.max(1, Math.min(1, v.value / max) * (cw - tlen - 4));
            return <g key={j}><rect x={lab + j * (cw + 6)} y={y + fs * 0.4} width={bw} height={fs * 1.2} fill={tint(col, 0.75)} />
              {name === 'l/p' && propose === SUPPORT[j] && <rect x={lab + j * (cw + 6) - 3} y={y + fs * 0.1} width={cw} height={fs * 1.8} fill="none" stroke={C.amber} strokeWidth="2" />}
              <T x={lab + j * (cw + 6) + bw + 5} y={y + fs * 1.4} size={fs}>{text}</T></g>; })}</g>; })}
    </g>;
  }}</Draw>;
}
function D37() {
  const l = [new Fr(2, 5), new Fr(1, 5), new Fr(2, 5)], g = [new Fr(1, 10), new Fr(2, 5), new Fr(1, 2)], gamma = new Fr(1, 4);
  const p = l.map((x, j) => gamma.mul(x).add(new Fr(3, 4).mul(g[j]))), a = l.map((x, j) => x.div(p[j]));
  return <Figure id="D37" name="Hand-chosen better and other densities, their mixture and the ratio that ranks the settings">
    <MassGrid rows={[['l', l, 0.6, C.T], ['g', g, 0.6, C.V], ['p', p, 0.6, C.neutral], ['l/p', a, 2.5, C.amber]]} propose="A" label="Masses for settings A, B, C: l 2/5, 1/5, 2/5; g 1/10, 2/5, 1/2; with gamma 1/4 the mixture p is 7/40, 7/20, 19/40; l/p is 16/7, 4/7, 16/19 and A is largest" />
    <Source>Assumed beliefs: l, g and p each sum to one; p = γ·l + (1 − γ)·g with γ = 1/4. The ratio l/p is a relative proposal utility on its own scale, not a probability. discrete_adaptive_search.py prints this table.</Source>
  </Figure>;
}
const HISTORY = [{ id: 0, setting: 'A', loss: 0.1 }, { id: 1, setting: 'B', loss: 0.2 }, { id: 2, setting: 'C', loss: 0.4 }, { id: 3, setting: 'C', loss: 0.4 }];
function L12() {
  const [history, setHistory] = useState(HISTORY), [gamma, setGamma] = useState(0.5), [trial, setTrial] = useState(0);
  const p = proposal(history, gamma), better = new Set(p.better || []);
  const current = history.find(h => h.id === trial) || history[0];
  return <FlowLab id="cv-lab-history" label="Edit the trial history and the better share">
    <Draw label={`History of ${history.length} trials split into better trials ${[...better].join(', ') || 'none'} and the rest`} layout={(w, fs) => ({ height: 0 })}>{(L, tools) => {
      const { fs, w } = tools, cw = Math.min(fs * 4.6, (w - 4) / 6 - 4), rowH = fs * 1.9, perLine = Math.max(1, Math.floor((w + 4) / (cw + 4)));
      const out = [<T key="h" x={0} y={fs} size={fs} fill={C.muted}>{`trials sorted by loss; the first ${p.m ?? 0} are “better” (γ = ${fmt(gamma, 2)})`}</T>];
      const sorted = history.slice().sort((a, b) => a.loss - b.loss || a.id - b.id);
      sorted.forEach((h, i) => { const x = (i % perLine) * (cw + 4), y = fs * 1.5 + Math.floor(i / perLine) * (rowH * 2 + 8), b = better.has(h.id);
        out.push(<g key={h.id}><Cell x={x} y={y} w={cw} h={rowH} size={fs} text={`#${h.id} ${h.setting}`} fill={b ? tint(C.T, 0.4) : tint(C.V, 0.2)} outline={h.id === trial ? C.amber : undefined} /><Cell x={x} y={y + rowH + 2} w={cw} h={rowH} size={fs} text={fmt(h.loss, 2)} /></g>); });
      L.height = fs * 1.5 + Math.ceil(sorted.length / perLine) * (rowH * 2 + 8);
      return out;
    }}</Draw>
    <MassGrid rows={[['l', p.l, 0.8, C.T], ['g', p.g, 0.8, C.V], ['p', p.p, 0.8, C.neutral], ['l/p', p.a, 2.5, C.amber]]} propose={p.propose} label={`Fitted masses and the ratio l/p: ${p.a.map(x => x.toString()).join(', ')}; proposal ${p.propose}`} />
    <FlowControls>
      <Select label="Trial" value={String(trial)} onChange={v => setTrial(Number(v))} options={history.map(h => [String(h.id), `trial ${h.id} (${h.setting})`])} />
      <NumField label={`Loss of trial ${current.id} (0–1)`} value={current.loss} min={0} max={1} step={0.05} onChange={v => setHistory(hs => hs.map(h => (h.id === current.id ? { ...h, loss: v } : h)))} width={5} />
      <FlowSlider name="γ" value={gamma} min={0.1} max={0.9} step={0.05} onChange={v => setGamma(Math.round(v * 100) / 100)} format={v => fmt(v, 2)} />
      <button type="button" disabled={history.length >= 12} onClick={() => setHistory(hs => [...hs, { id: hs.length, setting: p.propose, loss: EVALUATOR[p.propose] }])}>Step: evaluate the proposal</button>
      <ResetButton onClick={() => { setHistory(HISTORY); setGamma(0.5); setTrial(0); }} />
    </FlowControls>
    <FlowReadout>{p.equal ? 'All losses are equal: uniform masses, l/p = (1, 1, 1), ' : ''}l/p for A, B, C <strong>({p.a.map(x => x.toString()).join(', ')})</strong>; proposal <strong>{p.propose}</strong>{p.m ? <>; better trials <strong>{p.better.join(', ')}</strong> (m = {p.m}, π = {p.pi.toString()})</> : ''}.</FlowReadout>
    <p className="cv-source">Smoothing α = 1; the evaluator returns A 0.1, B 0.2, C 0.4; ties go to A, then B. Step appends trial {history.length} with the proposed setting.</p>
  </FlowLab>;
}

/* ---------- D39 and L13a: paid cells ---------- */
function PaidMatrix({ losses, editing, label }) {
  const t = tournament(losses);
  const paid = t.rounds.map(r => new Set(r.paid.map(p => p.name))), names = Object.keys(losses);
  return <Draw label={label} layout={(w, fs) => ({ height: fs * 1.8 + names.length * (fs * 1.8 + 2) + 4 })}>{(L, tools) => {
    const { fs, w } = tools, lab = tw('I', fs) + 14, cw = Math.min(fs * 5, (w - lab - tw('kept to 90', fs) - 16) / 3 - 4), rowH = fs * 1.8;
    return <g>
      {HALVING_RESOURCES.map((r, j) => <T key={r} x={lab + j * (cw + 4) + cw / 2} y={fs * 1.2} size={fs} anchor="middle" fill={C.muted}>{j === 0 ? `r = ${r}` : String(r)}</T>)}
      {names.map((n, i) => { const y = fs * 1.8 + i * (rowH + 2), last = t.rounds[2].keep.includes(n) ? 'kept to 90' : t.rounds[1].paid.some(p => p.name === n) ? 'out at 30' : 'out at 10';
        return <g key={n}><T x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{n}</T>
          {HALVING_RESOURCES.map((r, j) => { const isPaid = paid[j].has(n);
            return <Cell key={j} x={lab + j * (cw + 4)} y={y} w={cw} h={rowH} size={fs} text={isPaid ? losses[n][j].toFixed(2) : 'absent'} hatch={isPaid ? undefined : tools.hatch} textFill={isPaid ? C.text : C.muted} fill={isPaid ? tint(C.T, 0.22) : 'none'} outline={editing === `${n}${j}` ? C.amber : undefined} />; })}
          <T x={lab + 3 * (cw + 4) + 4} y={y + rowH / 2 + fs * 0.35} size={fs} fill={last === 'kept to 90' ? C.amber : C.muted}>{last}</T></g>; })}
    </g>;
  }}</Draw>;
}
function D39() {
  const t = tournament(HALVING_LOSSES);
  return <Figure id="D39" name="Nine candidates by three resources: elimination pays for 9, then 3, then 1 cell">
    <PaidMatrix losses={HALVING_LOSSES} label="Losses paid at resource 10 for all nine candidates, at 30 for A, C and B, and at 90 for B; every other cell is absent" />
    <Table caption="Two resource ledgers for the same schedule" headers={['Ledger', 'Rounds', 'Total']} rows={[['fresh fits', '9×10 + 3×30 + 1×90', String(t.fresh)], ['continuing saved state', '9×10 + 3×20 + 1×60', String(t.resumed)], ['all nine at 90', '9×90', String(t.all)]]} />
    <h4>A slow starter, eliminated before it improves</h4>
    <Draw label="Two candidates: A 0.30, 0.25, 0.24; B 0.40 then, in hindsight only, 0.20 and 0.10. A factor-two elimination at resource 10 keeps A, so B's later cells are never paid." layout={(w, fs) => ({ height: fs * 1.8 + 2 * (fs * 1.8 + 2) + fs * 0.4 })}>{(L, tools) => {
      const { fs, w } = tools, lab = tw('B', fs) + 14, cw = Math.min(fs * 6.4, (w - lab) / 3 - 4), rowH = fs * 1.8;
      const rows = [['A', ['0.30', '0.25', '0.24'], [true, true, true]], ['B', ['0.40', 'never paid 0.20', 'never paid 0.10'], [true, false, false]]];
      return <g>{HALVING_RESOURCES.map((r, j) => <T key={r} x={lab + j * (cw + 4) + cw / 2} y={fs * 1.2} size={fs} anchor="middle" fill={C.muted}>{r}</T>)}
        {rows.map(([n, vals, paid], i) => <g key={n}><T x={0} y={fs * 1.8 + i * (rowH + 2) + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{n}</T>{vals.map((v, j) => <Cell key={j} x={lab + j * (cw + 4)} y={fs * 1.8 + i * (rowH + 2)} w={cw} h={rowH} size={fs} text={paid[j] ? v : v.replace('never paid ', '')} hatch={paid[j] ? undefined : tools.hatch} fill={paid[j] ? tint(C.T, 0.22) : 'none'} textFill={paid[j] ? C.text : C.peach} dash={!paid[j]} />)}</g>)}</g>;
    }}</Draw>
    <p className="cv-source">Hatched peach cells are a hindsight diagnostic: the elimination never paid for them.</p>
    <h4>A real continuation keeps a sum and a count</h4>
    <Draw label="A running mean extended from 1 to 3 to 9 observations: sum 1 count 1, sum 6 count 3, sum 27 count 9; the means 1, 2 and 3 equal the fresh means" layout={(w, fs) => ({ height: fs * 3.4 })}>{(L, tools) => {
      const { fs, w } = tools, states = [['sum 1 · count 1', 'mean 1'], ['sum 6 · count 3', 'mean 2'], ['sum 27 · count 9', 'mean 3']], cw = (w - 2 * fs * 1.6) / 3;
      return <g>{states.map(([a, b], i) => <g key={i}><Cell x={i * (cw + fs * 1.6)} y={0} w={cw} h={fs * 1.9} size={fs} text={a} stroke={C.cyan} />
        <T x={i * (cw + fs * 1.6) + cw / 2} y={fs * 3.1} size={fs} anchor="middle" fill={C.muted}>{b}</T>
        {i < 2 && <Arrow x1={i * (cw + fs * 1.6) + cw + 2} y1={fs * 0.95} x2={(i + 1) * (cw + fs * 1.6) - 2} y2={fs * 0.95} colour={C.cyan} tools={tools} />}</g>)}</g>;
    }}</Draw>
    <Source>Constructed example; resource_tournaments.py prints both ledgers and the continuation. Ties go to the candidate listed first.</Source>
  </Figure>;
}
function L13a() {
  const [losses, setLosses] = useState(HALVING_LOSSES), [cand, setCand] = useState('D'), [res, setRes] = useState(2);
  const t = tournament(losses);
  return <FlowLab id="cv-lab-elimination" label="Edit a loss cell and follow the survivors">
    <PaidMatrix losses={losses} editing={`${cand}${res}`} label={`Survivors ${t.rounds.map(r => r.keep.join(', ')).join(' then ')}`} />
    <FlowControls>
      <Select label="Candidate" value={cand} onChange={setCand} options={Object.keys(HALVING_LOSSES).map(n => [n, n])} />
      <Select label="Resource" value={String(res)} onChange={v => setRes(Number(v))} options={HALVING_RESOURCES.map((r, j) => [String(j), String(r)])} />
      <NumField label="Loss (0–1)" value={losses[cand][res]} min={0} max={1} step={0.01} onChange={v => setLosses(L => ({ ...L, [cand]: L[cand].map((x, j) => (j === res ? v : x)) }))} width={5} />
      <ResetButton onClick={() => { setLosses(HALVING_LOSSES); setCand('D'); setRes(2); }} />
    </FlowControls>
    <FlowReadout>Kept after 10: <strong>{t.rounds[0].keep.join(', ')}</strong>; after 30: <strong>{t.rounds[1].keep.join(', ')}</strong>; chosen at 90: <strong>{t.rounds[2].keep.join(', ')}</strong>. Fresh ledger <strong>{t.fresh}</strong>; continuation <strong>{t.resumed}</strong>. {t.rounds[res].paid.some(p => p.name === cand) ? `${cand} at ${HALVING_RESOURCES[res]} is a paid cell.` : `${cand} at ${HALVING_RESOURCES[res]} is unpaid: editing it cannot change the decision.`}</FlowReadout>
  </FlowLab>;
}

/* ---------- allocation rows (L13b) and Hyperband brackets (D40) ---------- */
function Rounds({ rounds, label, title }) {
  return <Draw label={label} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, lab = tw('(12, 10)', fs) + 12, maxRes = Math.max(...rounds.map(r => r.resource)), out = [];
    let y = fs * 0.4;
    if (title) { out.push(<T key="t" x={0} y={fs} size={fs} weight="600">{title}</T>); y = fs * 2; }
    rounds.forEach((r, i) => {
      const unit = Math.min(fs * 1.4, (w - lab) / Math.max(1, r.count) - 3), len = Math.max(3, (r.resource / maxRes) * fs * 1.6);
      out.push(<T key={`l${i}`} x={0} y={y + Math.max(len, fs * 1.3) / 2 + fs * 0.35} size={fs} fill={C.muted}>{`(${r.count}, ${r.resource})`}</T>);
      for (let k = 0; k < r.count; k++) out.push(<rect key={`${i}-${k}`} x={lab + k * (unit + 3)} y={y} width={unit} height={len} fill={tint(C.T, 0.55)} stroke={C.T} strokeWidth="0.8" />);
      y += Math.max(len, fs * 1.3) + fs * 0.7;
    });
    L.height = y;
    return out;
  }}</Draw>;
}
function D40() {
  const hb = hyperband(9, 3), hb27 = hyperband(27, 3);
  return <Figure id="D40" name="Hyperband at R = 9 and η = 3: three brackets with separate candidate pools">
    <Panels min={14}>{hb.brackets.map(b => <Panel key={b.s} title={`Bracket s = ${b.s}: its own pool`}>
      <Rounds rounds={b.rounds} label={`Bracket s = ${b.s}: rounds ${b.rounds.map(r => `(${r.count}, ${r.resource})`).join(', ')}; fresh ${b.fresh}, continuation ${b.resumed}`} />
      <p className="cv-source">{`fresh ${b.fresh} · continuation ${b.resumed}`}</p></Panel>)}</Panels>
    <Source>{`Exact calculation: the largest bracket index is ${hb.sMax} and the nominal budget is B = ${hb.B} per bracket. Each block is one candidate; its height grows with the round's resource. Rounding makes the fresh totals ${hb.brackets.map(b => b.fresh).join(' + ')} = 78, not 3 × 27 = 81; continuation totals ${hb.brackets.map(b => b.resumed).join(' + ')} = 69. At R = 27 the brackets start at ${hb27.brackets.map(b => `(${b.rounds[0].count}, ${b.rounds[0].resource})`).join(', ')}, as resource_tournaments.py prints.`}</Source>
  </Figure>;
}
function L13b() {
  const [n0, setN0] = useState(9), [eta, setEta] = useState(3), [r0, setR0] = useState(10);
  const cap = eta === 2 ? 7 : 12, n = Math.min(n0, cap), h = halvingSchedule(n, eta, r0);
  return <FlowLab id="cv-lab-allocation" label="Change the starting count, the factor and the first resource">
    <Rounds rounds={h.rounds} label={`Rounds ${h.rounds.map(r => `(${r.count}, ${r.resource})`).join(', ')}`} title="one halving run: (candidates, resource) per round" />
    <FlowControls>
      <NumField label={`Starting count n₀ (2–${cap})`} value={n} min={2} max={cap} onChange={v => setN0(Math.round(v))} width={3} />
      <div className="cv-group" role="group" aria-label="Factor"><span className="cv-group-label">factor η</span>{[2, 3].map(v => <Toggle key={v} pressed={eta === v} onClick={() => { setEta(v); setN0(x => Math.min(x, v === 2 ? 7 : 12)); }}>{v}</Toggle>)}</div>
      <NumField label="First resource r₀ (1–10)" value={r0} min={1} max={10} onChange={v => setR0(Math.round(v))} width={3} />
      <ResetButton onClick={() => { setN0(9); setEta(3); setR0(10); }} />
    </FlowControls>
    <FlowReadout>Rounds <strong>{h.rounds.map(r => `(${r.count}, ${r.resource})`).join(', ')}</strong>; fresh work <strong>{h.fresh}</strong>; continuation work <strong>{h.resumed}</strong>.</FlowReadout>
    <p className="cv-source">Each round keeps ⌈n/η⌉ candidates, as resource_tournaments.py does, until one remains. With η = 2 the starting count stops at 7.</p>
  </FlowLab>;
}

export const adaptiveDrawings = { D36, D37, D39, D40, L11, L12, L13a, L13b };
