import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, num } from './ProShared.jsx';
import { Boundary, Frame, Snippets, percent, planeOf, plot, wool } from './ProFigures.jsx';
import { average, bestStandIns, costs, linearForm, nearestClass, score, share, unevenMargins } from '../../../data/prototypes-model.js';

/* Labs of the lesson Prototypical Networks. */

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
/** A clock that calls `tick` while `playing`. */
function useClock(playing, tick, every) {
  const now = useRef(tick); now.current = tick;
  useEffect(() => { if (!playing) return undefined; const timer = setInterval(() => now.current(), every); return () => clearInterval(timer); }, [playing, every]);
}
const Run = ({ playing, toggle, reset }) => <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button><button type="button" onClick={reset}>Reset</button></div>;
const round = v => Math.round(10 * v) / 10;

const ways = [['squared', 'squared distance', 'circle', ink.one, undefined], ['plain', 'plain distance', 'square', ink.two, '7 4'], ['largest', 'largest distance', 'diamond', ink.bad, '2 4']];
export function StandInLab() {
  const box = useRef(null), clock = useRef(0), [xs, setXs] = useState([1, 2, 9]), [a, setA] = useState(0), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useClock(playing, () => { clock.current += 0.02; setA(round(5 - 5 * Math.cos(clock.current))); }, 50);
  const best = bestStandIns(xs), now = costs(xs, a), grid = Array.from({ length: 101 }, (_, i) => i / 10), top = Object.fromEntries(ways.map(([k]) => [k, Math.max(1e-9, ...grid.map(g => costs(xs, g)[k]))]));
  const stop = () => { touched(); setPlaying(false); };
  return <FlowLab id="pro-standin-lab" label="Which point costs least?">
    <Key items={ways.map(([, name, , c, dash]) => ({ name, line: true, c, dash }))} />
    <div ref={box}><Canvas label={`Stand-in at ${num(a, 1)} for the numbers ${xs.join(', ')}. Cheapest points: squared distance ${num(best.squared, 2)}, plain distance ${num(best.plain, 2)}, largest distance ${num(best.largest, 2)}.`} height={172} fit={3.9} max={330}>
      {E => { const g = { x0: 12, x1: E - 12, y0: 18, y1: 128 }, b = plot({ ...g, xs: [0, 10], ys: [0, 1.02] }); return <g><T x={12} y={10} a="start">cost (each curve on its own scale)</T>
        <L plain c={ink.axis} p={[[12, 142], [E - 12, 142]]} />{[0, 5, 10].map(v => <T key={v} x={b.x(v)} y={168}>{v}</T>)}
        <L plain c={ink.text} sw={1.4} p={[[b.x(a), 18], [b.x(a), 142]]} />
        {ways.map(([k, , , c, dash]) => <L key={k} plain c={c} sw={2.2} dash={dash} p={grid.map(v => [b.x(v), b.y(costs(xs, v)[k] / top[k])])} />)}
        {ways.map(([k, , shape, c]) => <Mark key={k} x={b.x(best[k])} y={b.y(costs(xs, best[k])[k] / top[k])} shape={shape} c={c} size={3.8} />)}
        {xs.map((v, i) => <Mark key={i} x={b.x(v)} y={142} c={ink.text} size={3.6} hollow />)}<Mark x={b.x(a)} y={142} shape="triangle" c={ink.text} size={3.6} /></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Stand-in a" value={a} min={0} max={10} step={0.1} onChange={v => { stop(); setA(v); }} />
      {['First', 'Second', 'Third'].map((n, i) => <FlowSlider key={n} name={`${n} number`} value={xs[i]} min={0} max={10} step={0.5} onChange={v => { touched(); setXs(xs.map((x, j) => (j === i ? v : x))); }} />)}
      <Run playing={playing} toggle={() => { touched(); setPlaying(!playing); }} reset={() => { stop(); clock.current = 0; setXs([1, 2, 9]); setA(0); }} />
    </FlowControls>
    <FlowReadout aria-live="off">At {num(a, 1)}: squared {fixed(now.squared, 1)}, plain {fixed(now.plain, 1)}, largest {fixed(now.largest, 1)}. Cheapest at <strong>{num(best.squared, 2)}</strong>, {num(best.plain, 2)} and {num(best.largest, 2)}.</FlowReadout>
  </FlowLab>;
}

const stroll = t => [round(5 + 4.2 * Math.cos(t)), round(5 + 3.6 * Math.sin(2 * t + 1))];
/** Light shading of the map: whose is a snippet that falls here? */
const Shade = ({ b, kept, colours }) => <g>{Array.from({ length: 24 }, (_, i) => Array.from({ length: 24 }, (_, j) => { const x = -0.8 + (i + 0.5) * 11.6 / 24, y = -0.8 + (j + 0.5) * 12.4 / 24, w = Math.abs(b.x(11.6 / 24) - b.x(0)), h = Math.abs(b.y(0) - b.y(12.4 / 24)); return <R key={`${i},${j}`} x={b.x(x) - w / 2} y={b.y(y) - h / 2} w={w + 0.15} h={h + 0.15} r={0} c="none" sw={0} fill={colours[nearestClass(kept, [x, y]).answer]} o={0.17} />; }))}</g>;

export function LineLab() {
  const box = useRef(null), clock = useRef(0), [at, setAt] = useState([8, 2]), [x, setX] = useState(wool.loose), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useClock(playing, () => { clock.current += 0.012; setX(stroll(clock.current)); }, 60);
  const nora = [[1, 0], [0, 1], [-1, -1]].map(d => [at[0] + d[0], at[1] + d[1]]), c = [at, average(wool.tom)], f = c.map(linearForm), s = f.map(v => score(v, x)), same = Math.abs(s[0] - s[1]) < 1e-9;
  const say = ({ w, b }) => `${num(w[0], 1)} · redness + ${num(w[1], 1)} · lightness − ${num(-b, 2)}`;
  return <FlowLab id="pro-line-lab" label="Two averages make one line">
    <Key items={[{ name: 'Nora', shape: 'circle', c: ink.one }, { name: 'Tom', shape: 'square', c: ink.two }, { name: 'loose snippet', shape: 'diamond', c: ink.text }]} />
    <div ref={box}><Canvas label={`Nora’s average at redness ${num(at[0], 1)}, lightness ${num(at[1], 1)}; Tom’s at 2 and 8. The loose snippet at ${num(x[0], 1)}, ${num(x[1], 1)} goes to ${same ? 'neither: a tie' : s[0] > s[1] ? 'Nora' : 'Tom'}.`} height={176} fit max={310}>
      {E => { const { g, b } = planeOf(E, 16, 144); return <g><Shade b={b} kept={c.map(v => [v])} colours={[ink.one, ink.two]} /><Frame g={g} /><Boundary b={b} g={g} p={c[0]} q={c[1]} />
        <Snippets b={b} points={nora} c={ink.one} /><Snippets b={b} points={wool.tom} c={ink.two} shape="square" /><Mark x={b.x(at[0])} y={b.y(at[1])} c={ink.one} size={5} /><Mark x={b.x(2)} y={b.y(8)} shape="square" c={ink.two} size={4.6} /><Mark x={b.x(x[0])} y={b.y(x[1])} shape="diamond" c={ink.text} size={4} /></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Nora’s average redness" value={at[0]} min={5} max={9} step={0.5} onChange={v => { touched(); setAt([v, at[1]]); }} />
      <FlowSlider name="Nora’s average lightness" value={at[1]} min={1} max={9} step={0.5} onChange={v => { touched(); setAt([at[0], v]); }} />
      <Run playing={playing} toggle={() => { touched(); setPlaying(!playing); }} reset={() => { touched(); setPlaying(false); clock.current = 0; setAt([8, 2]); setX(wool.loose); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Nora: {say(f[0])} = {fixed(s[0], 1)}. Tom: {say(f[1])} = {fixed(s[1], 1)}. For ({num(x[0], 1)}, {num(x[1], 1)}): <strong>{same ? 'a tie' : s[0] > s[1] ? 'Nora' : 'Tom'}</strong>.</FlowReadout>
  </FlowLab>;
}

const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);
export function ClubLab() {
  const box = useRef(null), clock = useRef(0), [kept, setKept] = useState('one'), [light, setLight] = useState(6), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useClock(playing, () => { clock.current += 0.03; setLight(round(5.5 - 3.5 * Math.cos(clock.current + 1.7))); }, 60);
  const uma = shift(wool.uma, 0, light - 6), club = [...wool.red, ...wool.white], stand = kept === 'one' ? [average(club)] : [average(wool.red), average(wool.white)], lists = [stand, [average(uma)]];
  const side = p => { const { d } = nearestClass(lists, p); return Math.abs(d[0] - d[1]) < 1e-9 ? -1 : d[0] < d[1] ? 0 : 1; };
  const lost = club.filter(p => side(p) === 1).length, wrong = uma.filter(p => side(p) === 0).length, ties = [...club, ...uma].filter(p => side(p) === -1).length;
  return <FlowLab id="pro-club-lab" label="A club that knits red and white">
    <Key items={[{ name: 'the club', shape: 'circle', c: ink.one }, { name: 'Uma', shape: 'square', c: ink.two }]} />
    <div ref={box}><Canvas label={`The club’s snippets lie in two groups, red and white. It keeps ${kept === 'one' ? 'one average, between the groups' : 'two averages, one in each group'}. Uma’s average has lightness ${num(light, 1)}. ${lost} of 6 club snippets and ${wrong} of 3 of Uma’s go to the wrong side.${ties ? ` ${ties} of the 9 are a tie.` : ''}`} height={176} fit max={310}>
      {E => { const { g, b } = planeOf(E, 16, 144); return <g><Shade b={b} kept={lists} colours={[ink.one, ink.two]} /><Frame g={g} /><Snippets b={b} points={club} c={ink.one} /><Snippets b={b} points={uma} c={ink.two} shape="square" />
        {stand.map(([x, y], i) => <Mark key={i} x={b.x(x)} y={b.y(y)} c={ink.one} size={5} />)}<Mark x={b.x(5)} y={b.y(light)} shape="square" c={ink.two} size={4.6} />
        {club.filter(p => side(p) === 1).map(([x, y], i) => <Mark key={i} x={b.x(x)} y={b.y(y)} shape="cross" c={ink.bad} size={4} />)}{uma.filter(p => side(p) === 0).map(([x, y], i) => <Mark key={i} x={b.x(x)} y={b.y(y)} shape="cross" c={ink.bad} size={4} />)}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="The club keeps" options={[['one', 'one average'], ['two', 'two averages']]} value={kept} onChange={v => { touched(); setKept(v); }} />
      <FlowSlider name="Lightness of Uma’s average" value={light} min={2} max={9} step={0.1} onChange={v => { touched(); setPlaying(false); setLight(v); }} />
      <Run playing={playing} toggle={() => { touched(); setPlaying(!playing); }} reset={() => { touched(); setPlaying(false); clock.current = 0; setKept('one'); setLight(6); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Given to the wrong one (crossed): <strong>{lost} of 6</strong> club snippets, {wrong} of 3 of Uma’s.{ties ? ` A tie, equally far from both: ${ties} of the 9.` : ''}</FlowReadout>
  </FlowLab>;
}

const repairs = [['average', 'nothing'], ['corrected', 'bias'], ['pulled', 'pull']], bins = Array.from({ length: 27 }, (_, i) => -56 + 8 * i);
export function UnevenLab() {
  const box = useRef(null), [K, setK] = useState(1), [rule, setRule] = useState('average'), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useClock(playing, () => { if (K < 10) setK(K + 1); else { setK(1); setPlaying(false); } }, 900);
  const m = unevenMargins(K, rule), few = share(m.few), many = share(m.many), rows = [['Nora’s snippets', m.few, few, ink.one], ['Tom’s snippets', m.many, many, ink.two]];
  return <FlowLab id="pro-uneven-lab" label="One snippet against ten">
    <div ref={box}><Canvas label={`Nora has ${K} ${K === 1 ? 'snippet' : 'snippets'} on file, Tom ten. Repair: ${repairs.find(([r]) => r === rule)[1]}. ${percent(few)} of Nora’s questions and ${percent(many)} of Tom’s are answered rightly.`} height={176} fit={4} max={330}>
      {E => { const b = plot({ x0: 6, x1: E - 6, y0: 0, y1: 1, xs: [-58, 154], ys: [0, 1] }); return <g>{rows.map(([name, values, right, c], i) => { const y1 = 70 + i * 74; return <g key={name}><T x={4} y={y1 - 56} a="start" c={c}>{name}</T><T x={E - 4} y={y1 - 56} a="end" c={ink.text}>{`${percent(right)} right`}</T>
          {bins.map(lo => { const n = values.filter(v => v >= lo && v < lo + 8).length, h = 48 * n / (0.325 * values.length); return n ? <R key={lo} x={b.x(lo) + 0.7} y={y1 - h} w={b.x(lo + 8) - b.x(lo) - 1.4} h={h} r={0} sw={1.2} c={lo < 0 ? ink.bad : c} fill={lo < 0 ? ink.ground : c} /> : null; })}
          <L plain c={ink.axis} p={[[4, y1], [E - 4, y1]]} /></g>; })}
        {[20, 94].map(y => <L key={y} plain c={ink.text} sw={1.6} dash="5 3" p={[[b.x(0), y], [b.x(0), y + 54]]} />)}
        <T x={b.x(0) - 6} y={161} a="end" c={ink.bad}>← wrong</T><T x={b.x(0) + 6} y={161} a="start">right →</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Nora’s snippets on file" value={K} min={1} max={10} step={1} onChange={v => { touched(); setPlaying(false); setK(v); }} />
      <FlowChoice label="Repair" options={repairs} value={rule} onChange={v => { touched(); setRule(v); }} />
      <Run playing={playing} toggle={() => { touched(); setPlaying(!playing); }} reset={() => { touched(); setPlaying(false); setK(1); setRule('average'); }} />
    </FlowControls>
    <FlowReadout aria-live="off"><strong>{percent(few)}</strong> of Nora’s and {percent(many)} of Tom’s new snippets go to the right knitter.</FlowReadout>
  </FlowLab>;
}
