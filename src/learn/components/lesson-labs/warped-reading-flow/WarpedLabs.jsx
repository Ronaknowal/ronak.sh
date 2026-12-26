import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, T, fixed, ink } from './WarpedShared.jsx';
import { Ground, cut } from './WarpedFigures.jsx';
import { bottom, box, demand, discomfort, error, foreign, learner, noNetwork, walk } from '../../../data/warped-model.js';
import { LAB } from '../../../data/warped-results.js';

/* Labs of the Warped Gradient Descent lesson. Everything is computed in the page. */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', power = v => { let e = Math.floor(Math.log10(v)), m = v / 10 ** e; if (m >= 9.95) { m /= 10; e += 1; } return `${fixed(m, 1)}\u00a0×\u00a010${String(e).split('').map(d => SUP[+d]).join('')}`; };
const big = v => (v >= 1e6 ? power(v) : v >= 1000 ? Math.round(v).toLocaleString('en-US') : fixed(v, v >= 100 ? 0 : v >= 10 ? 1 : 2));
const WISHES = [['down', 'downstairs +3°'], ['up', 'upstairs +3°'], ['both', 'both +3°']], WISH = { down: [3, 0], up: [0, 3], both: [3, 3] };
const twelfths = v => fixed(v / 12, 2);

export function BoxLab() {
  const [own, setOwn] = useState(5), [other, setOther] = useState(0), [wish, setWish] = useState('down');
  const b = box(own / 12, other / 12), places = walk(b.P, WISH[wish], 6), left = places.map(w => discomfort(w, WISH[wish])), out = cut(places, -3.6, 4.6).out;
  const alike = Math.abs(1 - b.sharp[0]), differ = Math.abs(1 - b.sharp[1]), grows = Math.max(alike, differ) > 1 + 1e-9, stays = !grows && Math.max(alike, differ) > 1 - 1e-9, arrives = Math.max(alike, differ) < 1e-9;
  return <FlowLab id="wgd-box-lab" label="Build the box yourself">
    <Canvas label={`Map of the valve settings with the walk of this box. Discomfort after six evenings ${big(left[6])}.`} height={E => Math.min(E - 34, 170) + 50} max={280}>
      {E => { const size = Math.min(E - 34, 170); return <Ground x={(E - size - 30) / 2 + 28} y={18} size={size} lo={-3.6} hi={4.6} goal={bottom(WISH[wish])} steep={9} flat={1} ticks={[-2, 0, 2, 4]} xName="turns downstairs" yName="turns upstairs" paths={[{ p: places, c: ink.box }]} />; }}
    </Canvas>
    <FlowChoice label="Wish" options={WISHES} value={wish} onChange={setWish} />
    <FlowControls>
      <FlowSlider name="One new dial turns its own valve by" value={own} onChange={setOwn} min={0} max={12} step={1} format={twelfths} />
      <FlowSlider name="and the other valve by" value={other} onChange={setOther} min={-8} max={8} step={1} format={twelfths} />
    </FlowControls>
    <FlowReadout>Discomfort on the first evenings: {left.slice(0, 4).map(big).join(' → ')}, after six <strong>{big(left[6])}</strong>. {arrives ? <strong>One step is enough, whatever the wish.</strong> : grows ? 'One direction grows from evening to evening.' : stays ? 'Neither direction gets better.' : 'Both directions shrink, step by step.'}{out ? ' The walk leaves the map.' : ''} One new dial warms its own floor by {fixed(b.near, 2)} degrees and the other by {fixed(b.far, 2)}.</FlowReadout>
  </FlowLab>;
}

export function ForeignLab() {
  const [share, setShare] = useState(0), [house, setHouse] = useState('weak');
  const f = foreign(share / 10, house === 'weak'), worst = Math.max(...f.sharp.map(mu => Math.abs(1 - mu))), names = ['both floors alike', 'one up, one down'];
  return <FlowLab id="wgd-foreign-lab" label="A box from one kind of house, used in another">
    <Canvas label={`Sharpness that the box leaves: ${fixed(f.sharp[0], 2)} along both floors alike, ${fixed(f.sharp[1], 2)} along one up and one down. Between 0 and 2 the miss shrinks.`} height={150} max={300}>
      {E => { const x0 = 8, x1 = E - 34, xs = v => x0 + v / 9 * (x1 - x0); return <g>
        {f.sharp.map((mu, i) => <g key={i}><T x={x0} y={18 + 36 * i} a="start" c={ink.neutral}>{names[i]}</T><R x={xs(0)} y={22 + 36 * i} w={xs(2) - xs(0)} h={16} c={ink.neutral} sw={1.2} dash="3 3" fill={ink.truth} o={0.07} r={0} /><R x={x0} y={24 + 36 * i} w={xs(mu) - x0} h={12} r={0} c={mu > 2 ? ink.none : ink.calc} fill={mu > 2 ? ink.none : ink.calc} o={0.35} /><T x={E - 2} y={34 + 36 * i} a="end" c={mu > 2 ? ink.none : ink.calc} b>{fixed(mu, 2)}</T></g>)}
        {[0, 2, 4, 6, 8].map(v => <T key={v} x={xs(v)} y={94} a={v ? 'middle' : 'start'} c={ink.muted}>{v}</T>)}
        <T x={2} y={116} a="start" c={ink.muted}>discomfort after evening</T>
        {f.left.map((v, j) => <g key={j}><T x={10 + (j + 0.5) * (E - 20) / 5} y={131} c={ink.muted}>{j}</T><T x={10 + (j + 0.5) * (E - 20) / 5} y={146} c={ink.text}>{v >= 1e5 ? `${fixed(v / 1e6, 1)} m` : big(v)}</T></g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Weak-pump houses among the past ones" value={share} onChange={setShare} min={0} max={10} step={1} format={v => `${v * 10}%`} /></FlowControls>
    <FlowChoice label="The new house" options={[['street', 'ordinary'], ['weak', 'weak pump']]} value={house} onChange={setHouse} />
    <FlowReadout>{worst > 1 + 1e-9 ? <><strong>Outside the band.</strong> That part of the miss is multiplied by {fixed(worst, 2)} every evening, with its side changing each time.</> : worst < 1e-9 ? <strong>Both at 1: one evening is enough.</strong> : <>Both inside the band. The slower part of the miss keeps {fixed(100 * worst, 0)}% of its size every evening.</>}</FlowReadout>
    <Key items={[{ name: 'between 0 and 2 the miss shrinks', line: true, dash: '3 3', c: ink.neutral }]} />
    <p className="wgd-caption-note">The box is the inverse of the average curvature of the past houses. Wish: downstairs 3 degrees warmer. “m” means million.</p>
  </FlowLab>;
}

const ARMS = [['plain', 'ordinary start'], ['fixed', 'with fixed layers'], ['start', 'learned start'], ['both', 'start and fixed layers'], ['none', 'no network']];
const COLORS = { plain: ink.plain, fixed: ink.box, start: ink.start, both: ink.box, none: ink.none }, COUNTS = [0, 1, 3, 10], WINDS = [['-1', 'calm'], ['0', 'medium'], ['1', 'strong']];

export function CurveLab() {
  const [arm, setArm] = useState('plain'), [at, setAt] = useState(3), [house, setHouse] = useState(0), [windy, setWindy] = useState('0');
  const wind = Number(windy), count = COUNTS[at], h = LAB.houses[house], none = arm === 'none', curve = none ? noNetwork(house) : learner(arm, house, count), e = error(curve, house);
  const near = h.days.filter(d => Math.abs(d[1] - wind) <= 0.35), grid = Array.from({ length: 41 }, (_, i) => -1 + i / 20);
  const [low, top] = useMemo(() => {
    const all = LAB.houses[house].days.map(d => d[2]);
    for (const u of [-1, 0, 1]) for (let i = 0; i <= 20; i += 1) { const v = -1 + i / 10; all.push(demand(LAB.houses[house], v, u), noNetwork(house)(v, u)); for (const a of ['plain', 'fixed', 'start', 'both']) for (const n of COUNTS) all.push(learner(a, house, n)(v, u)); }
    return [Math.min(...all) - 0.1, Math.max(...all) + 0.1];
  }, [house]);
  const mean = none ? LAB.noNetwork : LAB.mean[arm][at];
  return <FlowLab id="wgd-curve-lab" label="A new house, twenty days">
    <Canvas label={`Heat demand of house ${house + 1} over outside warmth, true and as learned. Error of this house ${fixed(e, 4)}.`} height={170} max={300}>
      {E => { const x0 = 24, x1 = E - 8, y0 = 18, y1 = 138, xs = v => x0 + (v + 1) / 2 * (x1 - x0), ys = v => y1 - (v - low) / (top - low) * (y1 - y0); return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><T x={2} y={11.5} a="start" c={ink.muted}>heat demand</T>
        {[0, 2, 4].filter(v => v < top).map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        <T x={xs(-1)} y={y1 + 14} a="start" c={ink.muted}>cold</T><T x={xs(1)} y={y1 + 14} a="end" c={ink.muted}>warm</T><T x={(x0 + x1) / 2} y={y1 + 14} c={ink.muted}>outside</T>
        <L plain c={ink.truth} sw={1.8} dash="5 3" p={grid.map(v => [xs(v), ys(demand(h, v, wind))])} />
        <L plain c={COLORS[arm]} sw={2.4} p={grid.map(v => [xs(v), ys(curve(v, wind))])} />
        {near.map((d, i) => <C key={i} x={xs(d[0])} y={ys(d[2])} r={2.8} c={ink.truth} fill={ink.ground} sw={1.5} />)}
      </g>; }}
    </Canvas>
    <FlowChoice label="Learner" options={ARMS} value={arm} onChange={setArm} />
    <FlowControls>
      <FlowSlider name="Steps" value={at} onChange={setAt} min={0} max={3} step={1} format={v => (none ? 'none needed' : String(COUNTS[v]))} />
      <FlowSlider name="House" value={house} onChange={setHouse} min={0} max={5} step={1} format={v => String(v + 1)} />
    </FlowControls>
    <FlowChoice label="Wind" options={WINDS} value={windy} onChange={setWindy} />
    <FlowReadout>Error of this house at all winds: <strong>{fixed(e, 4)}</strong>. Mean over the 400 new houses of this world (421): <strong>{fixed(mean, 4)}</strong>.</FlowReadout>
    <Key items={[{ name: 'true demand', line: true, dash: '5 3', c: ink.truth }, { name: 'as learned', line: true, c: COLORS[arm] }, { name: 'measured days with about this wind', shape: 'circle', hollow: true, c: ink.truth }]} />
  </FlowLab>;
}
