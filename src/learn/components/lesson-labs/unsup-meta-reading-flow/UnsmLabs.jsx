import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './UnsmShared.jsx';
import { plot, potShape, s3 } from './UnsmFigures.jsx';
import { CARD, CROCK, CUP, NAMINGS, POTS, handCase, namingNames, taml } from '../../../data/unsup-meta-model.js';
import results from '../../../data/unsup-meta-results.js';

/* Labs of the lesson Task-Agnostic & Unsupervised Meta-Learning. Each plays once when it comes into view. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function usePlay(steps, pause, show) {
  const box = useRef(null), seen = useRef(false), [frame, setFrame] = useState(null);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; setFrame(0); } }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (frame === null) return undefined;
    show(frame);
    const timer = setTimeout(() => setFrame(frame + 1 < steps ? frame + 1 : null), pause);
    return () => clearTimeout(timer);
  }, [frame]); // eslint-disable-line react-hooks/exhaustive-deps
  return { box, playing: frame !== null, stop: () => { seen.current = true; setFrame(null); }, toggle: () => { seen.current = true; setFrame(frame === null ? 0 : null); } };
}
const PlayButton = ({ play }) => <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={play.toggle}>{play.playing ? 'Pause' : 'Play again'}</button></div>;
const small = v => (v >= 100 ? fixed(v, 0) : v >= 10 ? fixed(v, 1) : v >= 1 ? fixed(v, 2) : fixed(v, 3));

/* ---------------------------------------------------------------- 1. make up the answer sheet */

export function SheetLab() {
  const [naming, setNaming] = useState('groups'), [gap, setGap] = useState(7);
  const play = usePlay(NAMINGS.length, 2200, i => setNaming(NAMINGS[i])), act = f => v => { play.stop(); f(v); };
  const now = handCase(naming, gap), most = Math.max(...now.trust), far = Math.max(now.toD, now.toE);
  const byGroup = naming === 'groups' || naming === 'ignore';
  return <FlowLab id="unsm-sheet-lab" label="Who names the six pieces, which reading is trusted, and where does the new piece go?">
    <Key items={[{ name: 'pots A, B, C: circle, square, triangle', c: ink.pot, shape: 'circle' }, ...(byGroup ? [{ name: 'hollow: second group', c: ink.pot, shape: 'circle', hollow: true }] : []), { name: 'new pots D, E', c: ink.truth, shape: 'diamond' }, { name: 'piece asked about (truly D)', c: ink.truth, shape: 'cross' }, { name: 'solid line: nearer', c: ink.truth, line: true }]} />
    <div ref={play.box}><Canvas label={`Six pieces by stain and glaze, named by ${namingNames[naming]}. Trust in the stain ${small(now.trust[0])}, trust in the glaze ${small(now.trust[1])}. The piece asked about is at a distance of ${small(now.toD)} from D and ${small(now.toE)} from E, so it is put with ${now.says}. It truly belongs to D.`} height={190} fit share={0.45} max={330}>
      {E => { const x0 = 16, x1 = E - 8, y0 = 8, y1 = 104, b = plot({ x0, x1, y0, y1, xs: [0, 14], ys: [0, 10] }), q = CARD.question, bar = E - 96; return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><T x={x1} y={y1 + 11} a="end" c={ink.patch}>stain</T><T x={x0 + 3} y={y0 + 4} a="start" c={ink.pot}>glaze</T>
        {['D', 'E'].map(k => <L key={k} plain c={now.says === k ? ink.truth : ink.muted} sw={now.says === k ? 2 : 1.3} dash={now.says === k ? undefined : '3 3'} p={[[b.x(q[0]), b.y(q[1])], [b.x(CARD[k][0]), b.y(CARD[k][1])]]} />)}
        {now.x.map(([s, g], i) => <Mark key={i} x={b.x(s + (i > 2 ? 0.35 : 0))} y={b.y(g)} shape={potShape[POTS[i]]} c={ink.pot} size={4} hollow={byGroup && now.groups[i] === 1} />)}
        <Mark x={b.x(CARD.D[0])} y={b.y(CARD.D[1])} shape="diamond" c={ink.truth} size={4} /><T x={b.x(CARD.D[0]) + 8} y={b.y(CARD.D[1]) - 5} a="start" b c={ink.text}>D</T>
        <Mark x={b.x(CARD.E[0])} y={b.y(CARD.E[1])} shape="diamond" c={ink.truth} size={4} /><T x={b.x(CARD.E[0]) - 8} y={b.y(CARD.E[1]) + 10} a="end" b c={ink.text}>E</T>
        <Mark x={b.x(q[0])} y={b.y(q[1])} shape="cross" c={ink.truth} size={3.6} />
        {[['trust in stain', now.trust[0] / most, small(now.trust[0]), ink.patch], ['trust in glaze', now.trust[1] / most, small(now.trust[1]), ink.pot], ['distance to D', now.toD / far, small(now.toD), ink.plain], ['distance to E', now.toE / far, small(now.toE), ink.plain]].map(([name, share, text, c], i) => { const y = 130 + 15 * i; return <g key={name}>
          <T x={2} y={y + 4} a="start">{name}</T><R x={92} y={y - 5} w={Math.max(1, share * (bar - 52))} h={9} r={0} c="none" fill={c} /><T x={E - 2} y={y + 4} a="end" b>{text}</T></g>; })}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Named by" options={NAMINGS.map(k => [k, namingNames[k]])} value={naming} onChange={act(setNaming)} />
      <FlowSlider name="Extra stain, second patch" value={gap} min={0} max={10} step={1} onChange={act(setGap)} format={v => fixed(v, 0)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>The new piece goes to <strong>{now.says}</strong>{now.says === 'D' ? ', its true pot.' : ', the wrong pot.'} {byGroup ? <>Groups: pieces {now.groups.map((g, i) => (g === 0 ? i + 1 : null)).filter(Boolean).join(', ')} | {now.groups.map((g, i) => (g === 1 ? i + 1 : null)).filter(Boolean).join(', ')}.</> : naming === 'copies' ? 'Each piece is its own class.' : 'Needs names nobody has.'}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- 2. what may differ */

const CHANGES = ['stain', 'part', 'glaze'], EXAMS = ['which pot, pile’s patches', 'which pot, new patches', 'which patch'];
const subsetArm = on => { const key = CHANGES.filter(c => on[c]).join('+'); return key ? `copies (${key}), formula` : 'whitened start (10 directions)'; };
const STORY = [{}, { stain: true }, { stain: true, part: true }, { stain: true, part: true, glaze: true }];
export function DifferLab() {
  const [on, setOn] = useState({ stain: true }), play = usePlay(STORY.length, 2200, i => setOn(STORY[i]));
  const name = subsetArm(on), r = results.arms[name], list = CHANGES.filter(c => on[c]);
  return <FlowLab id="unsm-differ-lab" label="Which changes may a copy have, and what does the description then answer well?" note="Saved results of the final runs: the formula told these changes, median of twelve gardens, thin line from the lowest to the highest garden. With no change switched on, the bar is the whitened start. The dotted upright line marks guessing, .2.">
    <div ref={play.box}><Canvas label={`Copies may differ in ${list.length ? list.join(', ') : 'nothing'}. ${EXAMS.map((e, i) => `${e}: ${s3(r.median[i])}`).join('; ')}. Guessing gives .2.`} height={112} fit max={330}>
      {E => { const b = plot({ x0: 4, x1: E - 34, y0: 0, y1: 1, xs: [0, 1], ys: [0, 1] }); return <g>
        {EXAMS.map((e, i) => { const y = 34 * i; return <g key={e}><T x={2} y={y + 11} a="start">{e}</T>
          <R x={4} y={y + 16} w={b.x(r.median[i]) - 4} h={9} r={0} c="none" fill={i === 2 ? ink.patch : ink.pot} /><L plain c={ink.truth} sw={1.2} p={[[b.x(r.min[i]), y + 29], [b.x(r.max[i]), y + 29]]} />
          <L plain c={ink.muted} dash="2 3" sw={1} p={[[b.x(0.2), y + 14], [b.x(0.2), y + 31]]} /><T x={E - 1} y={y + 24.5} a="end" b>{s3(r.median[i])}</T></g>; })}</g>; }}
    </Canvas></div>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="A copy may differ from its piece in"><span className="flow-choice-label">A copy may differ in</span>
        {CHANGES.map(c => <button key={c} type="button" aria-pressed={!!on[c]} onClick={() => { play.stop(); setOn({ ...on, [c]: !on[c] }); }}>{c}</button>)}</div>
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>Copies differ in <strong>{list.length ? list.join(' and ') : 'nothing'}</strong>: pots <strong>{s3(r.median[0])}</strong> and <strong>{s3(r.median[1])}</strong>, patches <strong>{s3(r.median[2])}</strong>. {on.glaze ? 'The glaze is what tells pots apart: declared unimportant, the pots are lost.' : on.stain && on.part ? 'Everything that differs inside a pot is covered, and nothing else.' : on.stain ? 'Soil is forgotten; rim, belly and base still confuse the pots.' : on.part ? 'The part is forgotten, the soil is not.' : 'Nothing is declared unimportant.'}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- 3. where should the start stand */

const WEIGHTS = [0, 1, 3, 10, 30, 100];
export function StartLab() {
  const [w, setW] = useState(0), [crocks, setCrocks] = useState(0.2);
  const play = usePlay(WEIGHTS.length, 1300, i => setW(i)), act = f => v => { play.stop(); f(v); };
  const now = taml(WEIGHTS[w], crocks), plain = taml(0, crocks);
  return <FlowLab id="unsm-start-lab" label="Where does the start stand as the weight on evenness grows, and when does that pay?">
    <div ref={play.box}><Canvas label={`Wall thickness in millimetres. Cups want ${CUP}, crocks want ${CROCK}. With a weight of ${WEIGHTS[w]} on evenness the start stands at ${fixed(now.start, 2)}. Loss before the step: cups ${fixed(now.before[0], 1)}, crocks ${fixed(now.before[1], 1)}. After the step: cups ${fixed(now.after[0], 2)}, crocks ${fixed(now.after[1], 2)}.`} height={150} fit max={330}>
      {E => { const b = plot({ x0: 10, x1: E - 10, y0: 0, y1: 1, xs: [2, 16], ys: [0, 1] }), y = 44, top = Math.max(64, ...taml(0).before), bw = E - 120; return <g>
        <T x={b.x(now.start)} y={12} a={now.start > 12 ? 'end' : 'middle'} b c={ink.text}>start {fixed(now.start, 2)} mm</T><L c={ink.truth} head={4.5} p={[[b.x(now.start), 16], [b.x(now.start), y - 5]]} />
        <L plain c={ink.axis} sw={1.6} p={[[b.x(2), y], [b.x(16), y]]} /><Mark x={b.x(CUP)} y={y} c={ink.pot} size={4} /><Mark x={b.x(CROCK)} y={y} c={ink.part} shape="square" size={4} />
        <T x={b.x(CUP)} y={y + 16} c={ink.pot}>8 cups want 4</T><T x={b.x(CROCK)} y={y + 16} a="end" c={ink.part}>2 crocks want 14</T>
        {[['cup, before', now.before[0], ink.pot, 1], ['cup, after', now.after[0], ink.pot, 0.5], ['crock, before', now.before[1], ink.part, 1], ['crock, after', now.after[1], ink.part, 0.5]].map(([name, v, c, o], i) => { const yy = 84 + 16 * i; return <g key={name}>
          <T x={2} y={yy + 4} a="start">{name}</T><R x={84} y={yy - 5} w={Math.max(1, v / top * bw)} h={9} r={0} c="none" fill={c} o={o} /><T x={E - 2} y={yy + 4} a="end" b>{fixed(v, v < 10 ? 2 : 1)}</T></g>; })}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Weight on evenness" value={w} min={0} max={WEIGHTS.length - 1} step={1} onChange={act(setW)} format={v => String(WEIGHTS[v])} />
      <FlowSlider name="Future share of crocks" value={crocks} min={0} max={1} step={0.05} onChange={act(setCrocks)} format={v => fixed(v, 2)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>Past tasks, after the step: <strong>{fixed(now.past, 2)}</strong>. Theil index before: <strong>{fixed(now.theil, 3)}</strong>. Future tasks: <strong>{fixed(now.future, 2)}</strong>, without the term <strong>{fixed(plain.future, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}
