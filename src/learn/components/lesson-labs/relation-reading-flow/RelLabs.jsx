import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, Tc, fixed, ink } from './RelShared.jsx';
import { Pencil, childKey, children, percent, plot } from './RelFigures.jsx';
import { bestScore, bins, dropCard, firstBin, found, handRuler, least, morning, most, names, outside, squaredDistance, stream, usual } from '../../../data/relation-model.js';
import results from '../../../data/relation-results.js';

/* Labs of the lesson Relation Networks. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Starts once when the lab comes into view, unless the reader asked for less motion. */
function useStart(box, begin) {
  const seen = useRef(false);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; begin(); } }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return () => { seen.current = true; };
}
const Run = ({ playing, onPlay, onReset }) => <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={onPlay}>{playing ? 'Pause' : 'Play'}</button><button type="button" onClick={onReset}>Reset</button></div>;

export function PencilLab() {
  const box = useRef(null), clock = useRef(0), [asked, setAsked] = useState(found), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => { clock.current += 0.02; setAsked(a => [Math.round(10 * (10.5 - 5.5 * Math.cos(clock.current + 1.66))) / 10, a[1]]); }, 60);
    return () => clearInterval(timer);
  }, [playing]);
  const near = least(morning.map(e => squaredDistance(asked, e))), moved = least(morning.map(e => squaredDistance(asked, e, usual))), score = morning.map(e => handRuler(asked, e)), best = most(score.map(v => v.s));
  const move = next => { touched(); setPlaying(false); setAsked(next); };
  return <FlowLab id="rul-pencil-lab" label="The found pencil gets shorter and longer">
    <div ref={box}><Canvas label={`Found pencil ${asked[0]} cm, darkness ${asked[1]}. Scores of the ruler: ${names.map((n, i) => `${n} ${fixed(score[i].r, 3)}`).join(', ')}.`} height={150} fit max={320}>
      {E => { const x0 = 38, k = (E - x0 - 50) / 16; return <g>
        {names.map((name, i) => { const y = 12 + i * 34; return <g key={name}><T x={4} y={y + 4} a="start" c={children[i].c}>{name}</T><Pencil x={x0} y={y} w={morning[i][0] * k} c={children[i].c} />
          <R x={x0} y={y + 9} w={E - x0 - 48} h={7} r={0} c={ink.faint} sw={1} /><R x={x0} y={y + 9} w={Math.max(0.6, score[i].r * (E - x0 - 48))} h={7} r={0} c="none" sw={0} fill={children[i].c} /><T x={E - 4} y={y + 17} a="end">{score[i].r < 0.0005 ? '<.001' : fixed(score[i].r, 3)}</T></g>; })}
        <L plain c={ink.faint} p={[[4, 110], [E - 4, 110]]} /><T x={4} y={128} a="start" c={ink.text}>found</T><Pencil x={x0} y={124} w={asked[0] * k} c={ink.text} /><Tc x={x0} y={144} a="start" hi={E - 4}>{`${fixed(asked[0], 1)} cm, darkness ${fixed(asked[1], 1)}`}</Tc>
        <L plain dash="2 3" c={ink.line} p={[[x0 + asked[0] * k, 3], [x0 + asked[0] * k, 116]]} /></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Found: length" value={asked[0]} min={5} max={16} step={0.1} onChange={v => move([v, asked[1]])} />
      <FlowSlider name="Found: darkness" value={asked[1]} min={0} max={10} step={0.1} onChange={v => move([asked[0], v])} />
      <Run playing={playing} onPlay={() => { touched(); setPlaying(!playing); }} onReset={() => { move(found); clock.current = 0; }} />
    </FlowControls>
    <FlowReadout aria-live="off">Nearest: {names[near]}. Nearest after adding 2 cm: {names[moved]}. Ruler: <strong>{names[best]}</strong>.</FlowReadout>
  </FlowLab>;
}

const empty = () => ({ own: Array(bins).fill(0), others: Array(bins).fill(0), cards: 0 });
const full = 6000;
export function BinsLab() {
  const box = useRef(null), random = useRef(stream(7)), [count, setCount] = useState(5), [pile, setPile] = useState(empty), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  const more = (cards, from, n) => { const next = { own: [...from.own], others: [...from.others], cards: from.cards + cards }; for (let c = 0; c < cards; c += 1) { const d = dropCard(random.current, n); next.own[d.own] += 1; d.others.forEach(i => { next.others[i] += 1; }); } return next; };
  useEffect(() => { if (calm()) setPile(more(full, empty(), 5)); }, []);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => setPile(now => (now.cards >= full ? now : more(now.cards < 200 ? 10 : 60, now, count))), 80);
    return () => clearInterval(timer);
  }, [playing, count]);
  useEffect(() => { if (pile.cards >= full) setPlaying(false); }, [pile]);
  const change = n => { touched(); setCount(n); random.current = stream(7); if (calm()) setPile(more(full, empty(), n)); else { setPile(empty()); setPlaying(true); } };
  const share = pile.own.map((v, i) => (v + pile.others[i] ? v / (v + pile.others[i]) : null)), at = 0 - firstBin;
  return <FlowLab id="rul-bins-lab" label="Which score is best for pairs that look alike?">
    <Key items={[{ name: 'share of true pairs in the box so far', shape: 'circle', c: ink.ruler }, { name: 'worked out in advance', line: true, c: ink.text }]} />
    <div ref={box}><Canvas label={`${pile.cards} cards with ${count} children. Share of true pairs by how much longer the morning pencil is: ${share.map((v, i) => `${i + firstBin} to ${i + firstBin + 1} cm ${v === null ? 'none yet' : percent(v)}`).join(', ')}.`} height={150} fit max={330}>
      {E => { const b = plot({ x0: 34, x1: E - 8, y0: 8, y1: 112, xs: [firstBin, firstBin + bins], ys: [0, 1] }); return <g>
        {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.faint} p={[[34, b.y(v)], [E - 8, b.y(v)]]} /><T x={30} y={b.y(v) + 4} a="end">{percent(v)}</T></g>)}
        {share.map((v, i) => { const a = i + firstBin, x0 = b.x(a), x1 = b.x(a + 1); return <g key={i}>{v !== null && v > 0 && <R x={x0 + 1.5} y={b.y(v)} w={x1 - x0 - 3} h={112 - b.y(v)} r={0} c="none" sw={0} fill={ink.ruler} o={0.3} />}<L plain c={ink.text} sw={1.8} p={[[x0, b.y(bestScore(a, count))], [x1, b.y(bestScore(a, count))]]} />{v !== null && <Mark x={(x0 + x1) / 2} y={b.y(v)} size={2.8} shape="circle" c={ink.ruler} />}</g>; })}
        {[-4, -2, 0, 2, 4, 6].map(v => <T key={v} x={b.x(v)} y={126}>{fixed(v, 0)}</T>)}<T x={(E + 26) / 2} y={143} c={ink.muted}>morning − found, in cm</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Children on a card" value={count} min={2} max={20} step={1} onChange={change} />
      <Run playing={playing} onPlay={() => { touched(); if (pile.cards >= full) { random.current = stream(7); setPile(empty()); } setPlaying(!playing); }} onReset={() => change(5)} />
    </FlowControls>
    <FlowReadout aria-live="off">{pile.cards} cards. Among pairs worn by 0 to 1 cm, <strong>{share[at] === null ? '—' : percent(share[at])}</strong> are true; the best score is {fixed(bestScore(0, count), 2)}.</FlowReadout>
  </FlowLab>;
}

const kinds = [['joined', 'sees both'], ['gap only', 'sees the gap'], ['two maps', 'two maps'], ['two-sided', 'two-sided weights']];
const inside = { longer: 3, darker: 1 };          // up to here all four pencils of the card lie inside the training range
export function OutsideLab() {
  const box = useRef(null), [kind, setKind] = useState('joined'), [way, setWay] = useState('darker'), [step, setStep] = useState(0), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => { if (step < 20) setStep(step + 1); else setPlaying(false); }, 260);
    return () => clearTimeout(timer);
  }, [playing, step]);
  const { runs } = results.slide[kind][way], { right, low, high } = outside(results.slide[kind][way], step), start = way === 'longer' ? found[0] : found[1];
  return <FlowLab id="rul-outside-lab" label="The same card, moved out of the training range">
    <Key items={[...names.map((name, i) => ({ name: `${name}'s score`, line: true, c: children[i].c, dash: ['2 3', undefined, '7 4'][i] })), { name: 'inside the training range', shape: 'square', c: ink.faint }]} />
    <div ref={box}><Canvas label={`All four pencils ${step} ${way === 'longer' ? 'cm longer' : 'steps darker'}. ${right} of ${runs.length} trained rulers choose Bela. Scores of Bela: ${runs.map(r => fixed(r[step][1], 2)).join(', ')}.`} height={150} fit max={330}>
      {E => { const b = plot({ x0: 34, x1: E - 10, y0: 8, y1: 112, xs: [0, 20], ys: [0, 1] }); return <g>
        <R x={34} y={8} w={b.x(inside[way]) - 34} h={104} r={0} c="none" sw={0} fill={ink.faint} o={0.55} />
        {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.faint} p={[[34, b.y(v)], [E - 10, b.y(v)]]} /><T x={v ? 30 : 26} y={b.y(v) + (v ? 4 : 1)} a="end">{v}</T></g>)}
        {runs.map((run, s) => names.map((name, i) => <L key={`${s}${name}`} plain c={children[i].c} sw={1.3} dash={['2 3', undefined, '7 4'][i]} p={run.map((v, x) => [b.x(x), b.y(v[i])])} />))}
        <L plain c={ink.text} sw={1.4} p={[[b.x(step), 8], [b.x(step), 112]]} />
        {[0, 5, 10, 15, 20].map(v => <T key={v} x={b.x(v)} y={126}>{start + v}</T>)}<T x={(E + 24) / 2} y={143} c={ink.muted}>{way === 'longer' ? 'found pencil: length in cm' : 'found pencil: darkness'}</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Ruler" options={kinds} value={kind} onChange={v => { touched(); setKind(v); }} />
      <FlowChoice label="All pencils get" options={[['darker', 'darker'], ['longer', 'longer']]} value={way} onChange={v => { touched(); setWay(v); }} />
      <FlowSlider name="By" value={step} min={0} max={20} step={1} onChange={v => { touched(); setPlaying(false); setStep(v); }} />
      <Run playing={playing} onPlay={() => { touched(); if (!playing && step === 20) setStep(0); setPlaying(!playing); }} onReset={() => { touched(); setPlaying(false); setStep(0); setKind('joined'); setWay('darker'); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Bela’s score in the {runs.length} training runs: <strong>{fixed(low, 2)} to {fixed(high, 2)}</strong>. {right} of {runs.length} choose Bela.</FlowReadout>
  </FlowLab>;
}
