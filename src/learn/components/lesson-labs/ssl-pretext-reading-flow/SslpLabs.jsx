import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, Print, R, T, fixed, ink } from './SslpShared.jsx';
import { Up } from './SslpFigures.jsx';
import { LAYERS } from '../../../data/ssl-pretext-data.js';
import { AMBER, BLUE, answer, compose, css, paints, picture, seamOrder, top } from '../../../data/ssl-pretext-model.js';

/* Labs of the lesson on pretext tasks. */

const TURN = ['no turn', '1 quarter', '2 quarters', '3 quarters'];
const CUES = [['thing', 'thing'], ['light', 'light'], ['date', 'date']];

/** What the lab says about one network in one state. */
export function verdict(shares, state) {
  const said = top(shares), there = CUES.filter(([c]) => state[c] !== null), agree = there.filter(([c]) => state[c] === said).map(([c]) => c);
  if (!there.length) return 'though no cue is left';
  if (!agree.length) return there.length === 1 ? `but the ${there[0][0]} points elsewhere` : 'but no cue points there';
  if (there.length === 1) return `where the ${agree[0]} points`;
  return agree.length === there.length ? 'where every cue points' : `where the ${agree.join(' and the ')} point${agree.length > 1 ? '' : 's'}`;
}

/* ------------------------------------------------------- 1. whom does it follow? */
export function SuspectsLab() {
  const [which, setWhich] = useState(0), [state, setState] = useState({ thing: 0, light: 1, date: 0 });
  const src = useMemo(() => picture(compose(which, state)), [which, state]);
  const said = [['scanned', 'trained as scanned'], ['both', 'trained with both repairs']].map(([key, name]) => ({ key, name, shares: answer(key, which, state) }));
  const step = cue => setState(s => ({ ...s, [cue]: s[cue] === null ? 0 : s[cue] === 3 ? null : s[cue] + 1 }));
  return <FlowLab id="sslp-suspects-lab" label="Whom does the answer follow?">
    <Canvas max={300} height={204} label={`Print with ${CUES.map(([c]) => `${c} ${state[c] === null ? 'left out' : TURN[state[c]]}`).join(', ')}. ${said.map(n => `${n.name}: ${n.shares.map((v, k) => `${TURN[k]} ${v}%`).join(', ')}`).join('. ')}.`}>
      {E => { const s = 78, x0 = 96, w = (E - x0 - 4) / 3; return <g><Print x={3} y={6} size={s} src={src} />
        {CUES.map(([c, name], i) => { const x = x0 + (i + 0.5) * w; return <g key={c}><T x={x} y={20} c={ink[c]} b>{name}</T>{state[c] === null ? <T x={x} y={50} c={ink.muted}>–</T> : <Up x={x} y={46} k={state[c]} c={ink[c]} size={24} />}<T x={x} y={76} c={ink.neutral}>{state[c] === null ? 'out' : state[c]}</T></g>; })}
        {said.map(({ key, name, shares }, j) => { const y = 104 + j * 50, bw = (E - 8) / 4; return <g key={key}><T x={3} y={y} a="start" c={ink.text}>{name}</T>
          {shares.map((v, k) => <g key={k}><R x={4 + k * bw} y={y + 6} w={bw - 4} h={13} r={0} c={k === top(shares) ? ink.text : ink.axis} sw={k === top(shares) ? 2 : 1} /><R x={4 + k * bw} y={y + 6} w={(bw - 4) * v / 100} h={13} r={0} c="none" fill={ink.text} o={0.5} /><T x={4 + (k + 0.5) * bw - 2} y={y + 32} c={k === top(shares) ? ink.text : ink.muted} b={k === top(shares)}>{`k=${k}`}</T></g>)}</g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Turn a cue by one quarter; after three quarters it is left out"><span className="flow-choice-label">Turn:</span>
        {CUES.map(([c, name]) => <button key={c} type="button" onClick={() => step(c)}>{name}</button>)}</div>
      <FlowChoice label="Only:" options={CUES} value={null} onChange={c => setState({ thing: null, light: null, date: null, [c]: 1 })} />
      <FlowChoice label="Print:" options={LAYERS.map((l, i) => [i, l.kind])} value={which} onChange={setWhich} />
    </FlowControls>
    <FlowReadout>{said.map(({ key, name, shares }) => <span key={key} className="sslp-line">{name[0].toUpperCase() + name.slice(1)}: <strong>{`k\u00a0=\u00a0${top(shares)}`}</strong>, {verdict(shares, state)}.</span>)}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 2. seams */
export function SeamLab() {
  const [print, setPrint] = useState(0), [gap, setGap] = useState(0), [light, setLight] = useState(false), [even, setEven] = useState(false);
  const order = seamOrder(print, light, even, gap), right = order.every((t, i) => t === i), side = (32 - gap) / 2, first = light ? 38 : 32;
  const corner = [[0, 0], [32 - side, 0], [0, 32 - side], [32 - side, 32 - side]];
  return <FlowLab id="sslp-seam-lab" label="Solve a puzzle without looking at the thing">
    <Canvas max={300} height={E => (E - 24) / 2 + 26} label={`A print cut into four tiles with ${gap} pixels thrown away between them. The seam rule puts them together ${right ? 'rightly' : 'wrongly'}.`}>
      {E => { const s = (E - 24) / 2, u = s / 34; const place = (x0, tile, where) => <Print key={`${x0}${where}`} x={x0 + (where % 2) * 17 * u + (16 - side) * u / 2} y={4 + Math.floor(where / 2) * 17 * u + (16 - side) * u / 2} size={side * u} i={first + print} part={[...corner[tile], side, side]} />;
        return <g>{[2, 0, 3, 1].map((tile, where) => place(4, tile, where))}{order.map((tile, where) => place(E - s, tile, where))}<T x={4 + s / 2} y={s + 20}>four tiles</T><T x={E - s / 2 - 2} y={s + 20} c={ink.text} b>{right ? 'solved' : 'wrong'}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pixels thrown away between tiles" value={gap} min={0} max={6} step={2} onChange={setGap} />
      <FlowChoice label="Light from above:" options={[[false, 'no'], [true, 'yes']]} value={light} onChange={setLight} />
      <FlowChoice label="Every tile evened out:" options={[[false, 'no'], [true, 'yes']]} value={even} onChange={setEven} />
      <div className="flow-choice"><button type="button" onClick={() => setPrint((print + 1) % 6)}>Another print</button></div>
    </FlowControls>
    <FlowReadout>The rule only compares touching edges. On this print its order is <strong>{right ? 'right' : 'wrong'}</strong>. Over 4,000 new prints it solves <strong>{fixed(100 * SEAM[light ? 1 : 0][even ? 1 : 0][gap / 2] / 4000, 0)}%</strong>; guessing solves 4%.</FlowReadout>
  </FlowLab>;
}
/** Puzzles solved out of 4,000: printed by puzzle.py; [light][evened out][gap 0, 2, 4, 6]. */
export const SEAM = [[[3146, 1276, 559, 240], [2808, 1330, 678, 289]], [[3519, 2185, 1501, 1122], [1755, 857, 457, 252]]];

/* ------------------------------------------------------- 3. one paint or two */
export function PaintLab() {
  const [tenths, setTenths] = useState(75), q = tenths / 100, { mean, error, loss } = paints(q);
  return <FlowLab id="sslp-paint-lab" label="One paint or two?">
    <Canvas max={300} height={128} label={`Amber in ${tenths} of 100 cases, blue in the rest. Best single colour: a mixture. Best choice: amber ${fixed(q, 2)}, blue ${fixed(1 - q, 2)}.`}>
      {E => { const x = 92, w = E - x - 40; return <g>
        <T x={3} y={13} a="start" c={ink.text} b>answer with one colour</T><R x={3} y={20} w={E - 6} h={28} r={2} c={ink.line} fill={css(mean)} />
        <T x={3} y={70} a="start" c={ink.text} b>answer with shares</T>
        {[['amber', AMBER, q], ['blue', BLUE, 1 - q]].map(([name, c, v], i) => <g key={name}><T x={3} y={90 + i * 24} a="start">{name}</T><R x={x - 40} y={79 + i * 24} w={w + 40} h={16} r={0} c={ink.axis} /><R x={x - 40} y={79 + i * 24} w={(w + 40) * v} h={16} r={0} c="none" fill={css(c)} /><T x={E - 3} y={91 + i * 24} a="end" c={ink.text}>{fixed(v, 2)}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Amber in" value={tenths} min={0} max={100} step={5} onChange={setTenths} format={v => `${v} of 100 cases`} /></FlowControls>
    <FlowReadout>{q === 0 || q === 1 ? <>Only one paint ever occurs. Both answers name it, and both can reach a loss of <strong>0</strong>.</>
      : <>The one colour with the smallest squared error is a mixture that no {'thing'} ever has; its error is <strong>{fixed(error, 3)}</strong>. The shares name both paints, at a loss of <strong>{fixed(loss, 3)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}
