import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, signed } from './MoverShared.jsx';
import { Response, g1, plot } from './MoverFigures.jsx';
import { TRUTH, answer, imaginedMiss, imaginedShare, learnerNames, learners, record } from '../../../data/meta-overfit-model.js';
import results from '../../../data/meta-overfit-results.js';

/* Labs of the lesson Meta-Overfitting & When Meta-Learning Helps. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Plays `steps` states once when the lab comes into view, unless the reader asked for less motion or has already acted. */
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

/* ---------------------------------------------------------------- exchange the examples */

const curveNames = { heart: 'by heart', list10: 'the list rule, 10 scales', list200: 'the list rule, 200 scales', plain: 'the average of all scales', pull: 'pull to the average' };
export function ExchangeLab() {
  const [kind, setKind] = useState('heart'), [at, setAt] = useState(50);
  const sweep = [-50, -25, 0, 25, 50], play = usePlay(sweep.length, 900, i => setAt(sweep[i])), act = f => v => { play.stop(); f(v); };
  const now = useMemo(() => record(kind), [kind]), says = answer(kind, [at, TRUTH[1]])[0];
  return <FlowLab id="mover-exchange-lab" label="Does the answer go along when the examples are exchanged?">
    <Key items={[{ name: curveNames[kind], c: kind === 'pull' ? ink.rule : kind === 'plain' ? ink.average : ink.net, line: true }, { name: 'the photos taken at their word', c: ink.own, line: true, dash: '2 3' }, { name: 'true zero of this scale', c: ink.truth, line: true, dash: '7 4' }].concat(kind === 'heart' ? [{ name: 'stored zero of the scale that looks most alike', c: ink.muted, line: true }] : kind.startsWith('list') ? [{ name: 'stored past scales', c: ink.muted, line: true }] : [])} />
    <div ref={play.box}><Canvas label={`The zero of the answer against the zero that the three photos give, for the learner ${learnerNames[kind]}. The photos say ${fixed(at, 0)} grams and the answer is ${fixed(says, 0)} grams. The true zero is ${TRUTH[0]} grams. Over many scales the reaction is ${signed(now.reaction[0], 2)} in the zero and ${signed(now.reaction[1], 2)} in the stretch.`} height={178} fit max={330}>
      {E => <g><Response E={E} kind={kind} at={at} truth /><T x={E - 6} y={174} a="end">what the three photos say, g</T></g>}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="The photos say, g" value={at} min={-100} max={100} step={5} onChange={act(setAt)} format={v => signed(v, 0)} />
      <FlowChoice label="Learner" options={learners.map(k => [k, learnerNames[k]])} value={kind} onChange={act(setKind)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>Answer <strong>{signed(says, 0)} g</strong>, reaction <strong>{signed(now.reaction[0], 2)}</strong>. Miss on known scales <strong>{g1(now.past)} g</strong>, on new ones <strong>{g1(now.fresh)} g</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- where is the trust judged */

const judges = { held: 'held-out scales', seen: 'seen scales' }, tells = { 0: 'nothing', 0.5: 'half', 1: 'everything' }, short = { held: 'held-out', seen: 'seen' };
const lowest = row => row.indexOf(Math.min(...row));
export function JudgeLab() {
  const [judge, setJudge] = useState('seen'), [past, setPast] = useState(10), [share, setShare] = useState(0);
  const play = usePlay(2, 1800, i => setJudge(i ? 'seen' : 'held')), act = f => v => { play.stop(); f(v); };
  const cell = results.judge[`${share}|${past}`], pick = lowest(cell[judge]), top = 70, trust = v => (v < 0.005 ? '0' : v > 0.995 ? '1' : fixed(v, 2).replace(/^0\./, '.'));
  return <FlowLab id="mover-judge-lab" label="Which trust do the judging scales pick, and what does it cost on new scales?">
    <Key items={[{ name: `what the ${judges[judge]} say`, c: ink.truth, line: true, dash: '2 3' }, { name: 'their lowest point', c: ink.truth, shape: 'circle', hollow: true }, { name: 'typical miss on new scales', c: ink.rule, line: true }, { name: 'what that choice costs', c: ink.rule, shape: 'square' }]} />
    <div ref={play.box}><Canvas label={`Typical miss against the trust in the examples, mean of 100 worlds with ${past} past scales whose look tells ${tells[share]}. Judged on ${judges[judge]}, the lowest point is at a trust of ${trust(cell.trust[pick])}. There the miss on new scales is ${g1(cell.new[pick])} grams.`} height={176} fit max={330}>
      {E => { const x0 = 26, x1 = E - 8, y0 = 18, y1 = 130, b = plot({ x0, x1, y0, y1, xs: [-0.4, 9.4], ys: [0, top] }), line = key => cell[key].map((v, i) => [b.x(i), b.y(Math.min(v, top))]); return <g>
        <T x={2} y={10} a="start">typical miss, g</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 20, 40, 60].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        <L plain c={ink.line} dash="3 3" p={[[b.x(pick), y0], [b.x(pick), y1]]} />
        <L plain c={ink.truth} sw={1.8} dash="2 3" p={line(judge)} /><L plain c={ink.rule} sw={2.4} p={line('new')} />
        <Mark x={b.x(pick)} y={b.y(Math.min(cell[judge][pick], top))} hollow c={ink.truth} size={4.4} /><Mark x={b.x(pick)} y={b.y(Math.min(cell.new[pick], top))} shape="square" c={ink.rule} size={3.4} />
        {[0, 3, 5, 7, 9].map(i => <T key={i} x={b.x(i)} y={y1 + 13}>{trust(cell.trust[i])}</T>)}
        <T x={x0} y={y1 + 28} a="start">start only</T><T x={x1} y={y1 + 28} a="end">trust in the photos</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Judging scales" options={Object.entries(short)} value={judge} onChange={act(setJudge)} />
      <FlowChoice label="Past scales" options={[[10, '10'], [40, '40'], [200, '200']]} value={past} onChange={act(setPast)} />
      <FlowChoice label="Look tells" options={[[0, 'nothing'], [0.5, 'half'], [1, 'all']]} value={share} onChange={act(setShare)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>Lowest point at a trust of <strong>{trust(cell.trust[pick])}</strong>. World by world this choice costs <strong>{g1(cell[`${judge} picks`])} g</strong> on new scales.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- imagined scales */

export function ImaginedLab() {
  const [tau, setTau] = useState(0);
  const sweep = [0, 0.2, 0.4, 0.6, 1, 2, 3, 0], play = usePlay(sweep.length, 800, i => setTau(sweep[i])), act = f => v => { play.stop(); f(v); };
  const share = imaginedShare(tau), nothing = imaginedMiss(tau, false), all = imaginedMiss(tau, true), grid = Array.from({ length: 121 }, (_, i) => i / 40);
  return <FlowLab id="mover-imagined-lab" label="How strong must the imagined scales be?">
    <Key items={[{ name: 'share of the way to the photos: zero', c: ink.rule, line: true }, { name: 'stretch', c: ink.rule, line: true, dash: '6 3' }]} />
    <div ref={play.box}><Canvas label={`Share of the way that the learner goes towards the photos against the size of the imagined scales. At size ${fixed(tau, 2)} it is ${signed(share[0], 2)} for the zero and ${signed(share[1], 2)} for the stretch. Typical miss on new scales: ${g1(nothing)} grams if the look tells nothing, ${g1(all)} grams if it tells everything.`} height={214} fit max={330}>
      {E => { const x0 = 34, x1 = E - 8, y0 = 18, y1 = 112, b = plot({ x0, x1, y0, y1, xs: [0, 3], ys: [-0.4, 1] }), w = plot({ x0: 2, x1: E - 34, y0: 0, y1: 1, xs: [0, 70], ys: [0, 1] }); return <g>
        <T x={2} y={10} a="start">share of the way</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><L plain c={ink.axis} dash="2 4" p={[[x0, b.y(0)], [x1, b.y(0)]]} />
        {[0, 0.5, 1].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        <L plain c={ink.line} dash="3 3" p={[[b.x(tau), y0], [b.x(tau), y1]]} />
        <L plain c={ink.rule} sw={2.4} p={grid.map(t => [b.x(t), b.y(imaginedShare(t)[0])])} /><L plain c={ink.rule} sw={2.4} dash="6 3" p={grid.map(t => [b.x(t), b.y(imaginedShare(t)[1])])} />
        <Mark x={b.x(tau)} y={b.y(share[0])} c={ink.rule} size={3.6} /><Mark x={b.x(tau)} y={b.y(share[1])} c={ink.rule} size={3.6} hollow />
        {[0, 1, 2, 3].map(v => <T key={v} x={b.x(v)} y={y1 + 13}>{v}</T>)}<T x={x1} y={y1 + 27} a="end">size of the imagined scales</T>
        {[['miss if the look tells nothing', nothing, ink.net], ['miss if the look tells everything', all, ink.net]].map(([name, value], i) => <g key={name}><T x={2} y={160 + 27 * i} a="start">{name}</T><R x={2} y={164 + 27 * i} w={Math.max(0.5, w.x(value) - 2)} h={9} r={0} c="none" fill={ink.net} /><T x={w.x(value) + 4} y={172.5 + 27 * i} a="start" b>{g1(value)}</T></g>)}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Size of the imagined scales" value={tau} min={0} max={3} step={0.05} onChange={act(setTau)} format={v => fixed(v, 2)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>Share <strong>{signed(share[0], 2)}</strong> and <strong>{signed(share[1], 2)}</strong>. Miss <strong>{g1(nothing)} g</strong> if the look tells nothing, <strong>{g1(all)} g</strong> if everything.</FlowReadout>
  </FlowLab>;
}
