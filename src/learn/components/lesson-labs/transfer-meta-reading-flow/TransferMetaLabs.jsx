import { useEffect, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, fixed, ink } from './TransferMetaShared.jsx';
import { Axes } from './TransferMetaFigures.jsx';
import { NOISE, PASTS, PATCHES, corrected, family, marksAlone, marksOf } from '../../../data/transfer-meta-model.js';

/* Labs. Everything is computed in the page from the exact formulas. */

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Runs `step` every `ms` until it returns false, a control is touched, or the reader asked for less motion. */
function usePlay(step, ms) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => { if (!still()) setPlaying(true); }, []);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => { if (!step()) setPlaying(false); }, ms);
    return () => clearInterval(timer);
  });
  return [playing, setPlaying];
}
const Play = ({ playing, onClick }) => <div className="flow-choice"><button type="button" onClick={onClick}>{playing ? 'Pause' : 'Play'}</button></div>;

export function BlendLab() {
  const [common, setCommon] = useState(1);
  const [playing, setPlaying] = usePlay(() => { const next = Math.max(0, Math.round((common - 0.02) * 100) / 100); setCommon(next); return next > 0; }, 160);
  const { likes, shared, left } = family(common);
  return <FlowLab id="tmeta-blend-lab" label="What becomes of the best single line when clients differ?">
    <Canvas label={`Eight past clients with ${fixed(100 * common, 0)} percent of taste in common. The best single line has slope ${fixed(shared, 2)}.`} height={178} max={320}>
      {E => { const x0 = 24, x1 = E - 8, y0 = 24, y1 = 144, xs = v => x0 + (v + 2) / 4 * (x1 - x0), ys = v => (y0 + y1) / 2 - v / 4 * (y1 - y0) / 2, line = w => [[xs(-2), ys(-2 * w)], [xs(2), ys(2 * w)]]; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[-2, 0, 2].map(v => [v, fixed(v, 0)])} yTicks={[-3, 0, 3].map(v => [v, fixed(v, 0)])} xName="warmth of the colour" yName="liking" />
        {likes.map((w, i) => <L key={i} plain c={ink.muted} sw={1.3} p={line(w)} />)}
        <L plain c={ink.one} sw={3.2} dash="8 4" p={line(shared)} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <Play playing={playing} onClick={() => { if (!playing && common === 0) setCommon(1); setPlaying(!playing); }} />
      <FlowSlider name="Taste in common" value={common} onChange={v => { setPlaying(false); setCommon(v); }} min={0} max={1} step={0.01} format={v => `${fixed(100 * v, 0)}%`} />
    </FlowControls>
    <FlowReadout>The best single line has slope <strong>{fixed(shared, 2)}</strong> and leaves <strong>{fixed(100 * left, 0)}%</strong> of the clients’ taste unexplained.</FlowReadout>
    <Key items={[{ name: 'eight past clients', line: true, c: ink.muted }, { name: 'best single line', line: true, dash: '8 4', c: ink.one }]} />
  </FlowLab>;
}

export function PatchLab() {
  const [count, setCount] = useState(0), [past, setPast] = useState('against'), [like, setLike] = useState(-1);
  const [playing, setPlaying] = usePlay(() => { const next = Math.min(PATCHES.length, count + 1); setCount(next); return next < PATCHES.length; }, 1300);
  const { usual, spread } = PASTS[past], marks = marksOf(like, count), alone = marksAlone(marks), both = corrected(usual, spread, NOISE, marks);
  const touch = change => value => { setPlaying(false); change(value); };
  return <FlowLab id="tmeta-patch-lab" label="How much should the past count?">
    <Canvas label={`After ${count} marks: the past alone says ${fixed(usual, 2)}, the marks alone ${fixed(alone, 2)}, both together ${fixed(both, 2)}. The client's true like is ${fixed(like, 1)}.`} height={168} max={320}>
      {E => { const x0 = 24, x1 = E - 8, y0 = 24, y1 = 134, xs = v => x0 + (v + 2) / 4 * (x1 - x0), ys = v => (y0 + y1) / 2 - v / 4.3 * (y1 - y0) / 2, line = w => [[xs(-2), ys(-2 * w)], [xs(2), ys(2 * w)]]; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[-2, 0, 2].map(v => [v, fixed(v, 0)])} yTicks={[-3, 0, 3].map(v => [v, fixed(v, 0)])} xName="warmth of the patch" yName="liking" />
        <L plain c={ink.truth} sw={1.6} dash="2 3" p={line(like)} />
        <L plain c={ink.one} sw={2.2} dash="8 4" p={line(usual)} /><L plain c={ink.ready} sw={2.2} dash="4 3" p={line(alone)} /><L plain c={ink.practise} sw={3} p={line(both)} />
        {marks.map(([x, y]) => <Mark key={x} x={xs(x)} y={ys(y)} c={ink.truth} size={3.2} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <Play playing={playing} onClick={() => { if (!playing && count === PATCHES.length) setCount(0); setPlaying(!playing); }} />
      <FlowSlider name="Marks" value={count} onChange={touch(setCount)} min={0} max={PATCHES.length} step={1} format={v => fixed(v, 0)} />
      <FlowChoice label="Past clients" value={past} onChange={touch(setPast)} options={[['against', 'contradict each other'], ['agree', 'agree']]} />
      <FlowSlider name="New client’s like" value={like} onChange={touch(setLike)} min={-1.5} max={1.5} step={0.1} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>After {count} {count === 1 ? 'mark' : 'marks'}: past alone {fixed(usual, 2)}, marks alone {fixed(alone, 2)}, both together <strong>{fixed(both, 2)}</strong>. The true like is {fixed(like, 1)}.</FlowReadout>
    <Key items={[{ name: 'past alone', line: true, dash: '8 4', c: ink.one }, { name: 'marks alone', line: true, dash: '4 3', c: ink.ready }, { name: 'both together', line: true, c: ink.practise }, { name: 'the client’s true line and marks', line: true, dash: '2 3', c: ink.truth }]} />
  </FlowLab>;
}
