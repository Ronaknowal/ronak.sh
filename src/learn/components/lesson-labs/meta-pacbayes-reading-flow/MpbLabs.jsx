import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './MpbShared.jsx';
import { ShareBars, Stripes, shareKeys } from './MpbFigures.jsx';
import { HAND_ERRORS, TRUTH_LIMIT_3, adapt, generator, newTask, oneTask, priceOf, sharesBefore, signedPromise, trueError, wilson } from '../../../data/meta-pacbayes-model.js';
import results from '../../../data/meta-pacbayes-results.js';

/* Labs of the lesson PAC-Bayes Bounds for Meta-Learning. */

const FAIR_LIST = 0.556; // seven rules, one picked, square-root form of the plain union bound
const worth = promise => (promise >= 0.5 ? 'worthless' : promise >= 0.4 ? 'only a little better than a coin' : 'clearly better than a coin');
// Both forms are judged as they are printed.
function Verdict({ root, sharp, digits }) {
  const a = fixed(root, digits), b = fixed(sharp, digits), first = worth(Number(a)), second = worth(Number(b));
  return <>Promise <strong>{a}</strong>, {first}; sharper form {b}, {first === second ? `also ${second}` : second}.</>;
}

export function PriceLab() {
  const [place, setPlace] = useState(3), [sharpness, setSharpness] = useState(0), [trust, setTrust] = useState(16);
  const before = sharesBefore(place, sharpness), after = adapt(before, trust, HAND_ERRORS);
  const paid = priceOf(after, before);
  const seen = after.reduce((total, share, i) => total + share * HAND_ERRORS[i], 0) / 8;
  const truth = after.reduce((total, share, i) => total + share * trueError(i, 3), 0);
  const { root, sharp } = oneTask(seen, paid, 8);
  return <FlowLab id="mpb-price-lab" label="Why can eight walks promise so little?">
    <Key items={shareKeys} />
    <Canvas label={`Shares before and after on the seven limits. Price ${fixed(paid, 2)}, promise ${fixed(root, 3)}, true error ${fixed(truth, 3)}.`} height={196} fit max={340}>
      {E => {
        const x = v => 8 + v / 1.4 * (E - 16);
        return <g>
          <ShareBars x0={4} x1={E - 4} y0={8} y1={84} before={before} after={after} />
          <T x={E / 2} y={112}>limit</T>
          <L plain c={ink.axis} p={[[x(0), 160], [x(1.4), 160]]} />
          {[0, 1].map(v => <T key={v} x={x(v)} y={175}>{v}</T>)}
          <L plain c={ink.muted} dash="3 3" p={[[x(0.5), 148], [x(0.5), 166]]} /><T x={x(0.5)} y={179}>coin</T>
          <L plain c={ink.truth} sw={2.8} p={[[x(truth), 146], [x(truth), 166]]} />
          <L plain c={ink.one} sw={2} dash="2 3" p={[[x(FAIR_LIST), 146], [x(FAIR_LIST), 166]]} />
          <L plain c={ink.after} sw={3.2} p={[[x(root), 146], [x(root), 166]]} />
          <T x={Math.min(x(root), E - 28)} y={141} c={ink.after} b>{fixed(root, 2)}</T>
          <T x={E / 2} y={193}>error</T>
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'promise', line: true, c: ink.after }, { name: 'true error', line: true, c: ink.truth }, { name: 'promise of the plain list of seven, 0.556', line: true, dash: '2 3', c: ink.one }]} />
    <FlowControls>
      <FlowSlider name="Shares before lie around limit" value={place} min={0} max={6} step={1} onChange={setPlace} />
      <FlowSlider name="How sharply" value={sharpness} min={0} max={4} step={0.25} onChange={setSharpness} />
      <FlowSlider name="Trust in the eight walks" value={trust} min={0} max={16} step={0.25} onChange={setTrust} />
    </FlowControls>
    <FlowReadout>Price <strong>{fixed(paid, 2)}</strong>, errors on the noted walks {fixed(seen, 3)}. <Verdict root={root} sharp={sharp} digits={3} /> True error {fixed(truth, 3)}.</FlowReadout>
  </FlowLab>;
}

const SIZES = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
const NOTED = [4, 8, 16, 32, 64, 128];
export function GapsLab() {
  const [size, setSize] = useState(4), [noted, setNoted] = useState(1), [who, setWho] = useState('mild');
  const dogs = SIZES[size], walks = NOTED[noted];
  const [seen, paid, truth] = results.walks[walks][who];
  const { gapOne, gapTwo, root, sharp } = newTask(seen, paid, dogs, walks);
  const larger = Math.abs(gapOne - gapTwo) < 0.01 ? 'Both gaps are about equally wide.' : gapOne > gapTwo ? 'Gap one is the wider: more walks of each dog close it, and adapting less narrows it.' : 'Gap two is the wider: only more dogs close it.';
  return <FlowLab id="mpb-gaps-lab" label="Dogs or walks: what is missing?">
    <Key items={[{ name: 'errors on noted walks', shape: 'square', c: ink.before }, { name: 'gap one: few walks', shape: 'square', c: ink.one }, { name: 'gap two: few dogs (striped)', shape: 'square', c: ink.two }, { name: 'true error, known to us only', line: true, c: ink.truth }]} />
    <Canvas label={`Promise for ${dogs} dogs with ${walks} walks each: errors on noted walks ${fixed(seen, 3)}, gap one ${fixed(gapOne, 3)}, gap two ${fixed(gapTwo, 3)}, together ${fixed(root, 3)}. True error ${fixed(truth, 3)}.`} height={92} fit max={360}>
      {E => {
        const top = 1.9, x = v => 6 + Math.min(v, top) / top * (E - 12), y = 26, h = 30;
        return <g>
          <R x={x(0)} y={y} w={x(seen) - x(0)} h={h} c={ink.before} fill={ink.before} r={0} sw={0.5} />
          <R x={x(seen)} y={y} w={x(seen + gapOne) - x(seen)} h={h} c={ink.one} fill={ink.one} r={0} sw={0.5} />
          <R x={x(seen + gapOne)} y={y} w={x(root) - x(seen + gapOne)} h={h} c={ink.two} fill={ink.two} r={0} sw={0.5} />
          <Stripes x={x(seen + gapOne)} y={y} w={x(root) - x(seen + gapOne)} h={h} />
          <T x={Math.max(16, Math.min(x(root), E - 16))} y={18} c={ink.after} b>{fixed(root, 2)}</T>
          <L plain c={ink.truth} sw={3} p={[[x(truth), y - 6], [x(truth), y + h + 6]]} />
          <L plain c={ink.muted} dash="3 3" p={[[x(0.5), y + h], [x(0.5), 70]]} />
          <L plain c={ink.axis} p={[[x(0), 66], [x(top), 66]]} />
          {[0, 1].map(v => <T key={v} x={x(v)} y={82}>{v}</T>)}<T x={x(0.5)} y={82}>coin</T>
        </g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Past dogs" value={size} min={0} max={SIZES.length - 1} step={1} onChange={setSize} format={i => SIZES[i].toLocaleString('en-US')} />
      <FlowSlider name="Noted walks of each dog" value={noted} min={0} max={NOTED.length - 1} step={1} onChange={setNoted} format={i => NOTED[i]} />
      <FlowChoice label="Learner" options={[['none', 'does not adapt'], ['mild', 'mild'], ['strong', 'strong']]} value={who} onChange={setWho} />
    </FlowControls>
    <FlowReadout><Verdict root={root} sharp={sharp} digits={2} /> True error {fixed(truth, 2)}. {larger}</FlowReadout>
  </FlowLab>;
}

const KENNELS = 400;
export function KennelsLab() {
  const [way, setWay] = useState('bound'), [dogs, setDogs] = useState(100), [shown, setShown] = useState(0), [playing, setPlaying] = useState(false);
  const box = useRef(null), started = useRef(false);
  const promises = useMemo(() => {
    const random = generator(way === 'bound' ? 11 : way === 'dog' ? 12 : 13);
    return Array.from({ length: KENNELS }, () => signedPromise(way, dogs, random));
  }, [way, dogs]);
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    // Starts by itself when it comes into view, or shows the end at once if the reader asked for less motion.
    const observer = new IntersectionObserver(rows => {
      if (!rows.some(row => row.isIntersecting) || started.current) return;
      started.current = true;
      if (still()) setShown(KENNELS);
      else setPlaying(true);
    }, { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return undefined;
    if (shown >= KENNELS) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setShown(Math.min(KENNELS, shown + (shown < 20 ? 1 : 5))), 60);
    return () => clearTimeout(timer);
  });
  const restart = change => { started.current = true; change(); setShown(still() ? KENNELS : 0); setPlaying(!still()); };
  const signed = promises.slice(0, shown), broken = signed.filter(p => p < TRUTH_LIMIT_3).length;
  const [low, high] = shown ? wilson(broken, shown) : [0, 1];
  // Six bars up to the true error, so that no bar holds both kept and broken promises.
  const width = TRUTH_LIMIT_3 / 6, bins = Array.from({ length: 34 }, () => [0, 0]);
  signed.forEach(p => { bins[Math.min(33, Math.floor(p / width + 1e-9))][p < TRUTH_LIMIT_3 ? 1 : 0] += 1; });
  return <FlowLab id="mpb-kennels-lab" label="Do the promises hold?">
    <Key items={[{ name: 'kennels whose promise holds', shape: 'square', c: ink.after }, { name: 'broken promises', shape: 'cross', c: ink.broken }, { name: 'true error, 0.1775', line: true, c: ink.truth }]} />
    <div ref={box}><Canvas label={`${shown} kennels, sorted by the error they promise. The true error is 0.1775. ${broken} promises are broken.`} height={168} fit max={340}>
      {E => {
        const x = v => 8 + v * (E - 16), y1 = 134, tallest = Math.max(60, ...bins.map(([a, b]) => a + b)), scale = 108 / tallest;
        return <g>
          {bins.map(([kept, lost], i) => <g key={i}>
            {lost > 0 && <><R x={x(i * width) + 0.4} y={y1 - lost * scale} w={(E - 16) * width - 0.8} h={lost * scale} c={ink.broken} fill={ink.broken} o={0.6} r={0} sw={0.6} /><Mark x={x((i + 0.5) * width)} y={y1 - lost * scale - 5} shape="cross" size={2.4} c={ink.broken} /></>}
            {kept > 0 && <R x={x(i * width) + 0.4} y={y1 - (lost + kept) * scale - (lost ? 10 : 0)} w={(E - 16) * width - 0.8} h={kept * scale} c={ink.after} fill={ink.after} r={0} sw={0.6} />}
          </g>)}
          <L plain c={ink.truth} sw={2.4} p={[[x(TRUTH_LIMIT_3), 14], [x(TRUTH_LIMIT_3), y1]]} />
          <L plain c={ink.muted} dash="3 3" p={[[x(0.5), 14], [x(0.5), y1]]} /><T x={x(0.5)} y={10}>coin</T><T x={x(TRUTH_LIMIT_3)} y={10}>truth</T>
          <L plain c={ink.axis} p={[[x(0), y1], [x(1), y1]]} />{[0, 0.5, 1].map(v => <T key={v} x={x(v)} y={y1 + 13}>{v}</T>)}
          <T x={E / 2} y={y1 + 29}>promised error</T>
        </g>;
      }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Promise by" options={[['bound', 'the bound'], ['dog', 'one vote a dog'], ['walk', 'one vote a walk']]} value={way} onChange={next => restart(() => setWay(next))} />
      <FlowChoice label="Dogs" options={[[20, '20'], [100, '100']]} value={dogs} onChange={next => restart(() => setDogs(next))} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { started.current = true; if (shown >= KENNELS) setShown(0); setPlaying(!playing); }}>{playing ? 'Pause' : shown >= KENNELS ? 'Play again' : 'Play'}</button></div>
    </FlowControls>
    <FlowReadout aria-live="off"><strong>{broken}</strong> of {shown} promises broken.{shown > 0 ? ` With 95% confidence the true share lies between ${fixed(100 * low, 1)}% and ${fixed(100 * high, 1)}%; 5% are allowed.` : ''}</FlowReadout>
  </FlowLab>;
}
