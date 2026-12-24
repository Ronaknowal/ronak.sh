import { Canvas, Figure, Key, L, Mark, R, T, Table, ink } from './MgShared.jsx';
import { orders, runs, stepOf } from '../../../data/music-gen-model.js';
import { opening, curves, plain } from '../../../data/music-gen-results.js';

/* Figures of the music generation lesson. Every tune and count comes from music-gen-results.js. */

const parts = [0, 1, 2, 3], places = [0, 1, 2, 3, 4, 5, 6, 7];

/** 32 notes in four phrases: height is the step, the digit below says it too. `plan`: planned places, drawn as squares. */
export function TuneStrip({ tune, y, E, plan, compare = true }) {
  const gap = 5, w = (E - 3 * gap) / 32, top = y + 18, row = 6, at = i => i * w + Math.floor(i / 8) * gap + w / 2, high = step => top + (7 - step) * row + 4;
  return <g>{parts.map(p => { const x = p * (8 * w + gap); return <g key={p}>
    <R x={x} y={top - 2} w={8 * w} h={7 * row + 13} c={ink.faint} fill={ink.fill} />
    <T x={x + 4 * w} y={y + 11} c={p === 2 ? ink.B : ink.text}>{`phrase ${p + 1}`}</T>
    <L plain c={p === 2 ? ink.B : ink.A} sw={1.2} p={places.map(i => [at(8 * p + i), high(tune[8 * p + i])])} /></g>; })}
  {tune.map((step, i) => { const differs = compare && i >= 24 && i < 31 && step !== tune[i - 24], planned = plan?.includes(i % 8), c = differs ? ink.bad : i >= 16 && i < 24 ? ink.B : ink.A;
    return <g key={i}>{planned && <R x={at(i) - 3.7} y={high(step) - 3.7} w={7.4} h={7.4} c={ink.plan} sw={1.8} r={0} />}<Mark x={at(i)} y={high(step)} size={differs ? 2.6 : 2.1} shape={differs ? 'cross' : 'circle'} c={c} />
      <T x={at(i)} y={top + 7 * row + 22} c={c}>{step}</T></g>; })}</g>;
}
export const stripKey = [{ name: 'note of phrases 1, 2 and 4', shape: 'circle', c: ink.A }, { name: 'note of phrase 3', shape: 'circle', c: ink.B }, { name: 'phrase 4 differs from phrase 1 at this place', shape: 'cross', c: ink.bad }];

export function OpeningFigure() {
  const say = tune => parts.map(p => tune.slice(8 * p, 8 * p + 8).join(' ')).join(', ');
  return <Figure id="opening"><Canvas max={420} height={178} label={`Two tunes of four phrases. First: ${say(opening.lost)}. Second: ${say(opening.kept)}. Only in the second does phrase 4 repeat phrase 1.`}>
    {E => <g><TuneStrip tune={opening.lost} y={0} E={E} /><TuneStrip tune={opening.kept} y={91} E={E} /></g>}
  </Canvas><Key items={stripKey} /></Figure>;
}

export function OrdersFigure() {
  const frames = 6, w = 25, h = 15, block = 4 * h + 26, head = 27, top = n => head + n * block;
  return <Figure id="orders"><Canvas max={260} height={top(3)} label={['after', 'side', 'offset'].map(o => `${orders[o]}: ${parts.map(k => `row ${k + 1} is written in runs ${places.slice(0, frames).map(t => stepOf(o, k, t, 4)).join(', ')}`).join('; ')}`).join('. ')}>
    {E => { const x = (E - 40 - frames * w) / 2 + 40; return <g><T x={x} y={11} a="start" c={ink.muted}>code frame</T>{places.slice(0, frames).map(t => <T key={t} x={x + t * w + w / 2 - 1} y={24} c={ink.muted}>{t + 1}</T>)}{['after', 'side', 'offset'].map((o, n) => <g key={o}><T x={x} y={top(n) + 11} a="start" c={ink.text} b>{`${orders[o]}: ${runs(o, frames, 4)} runs`}</T>
      {parts.map(k => <g key={k}><T x={x - 6} y={top(n) + 28 + k * h} a="end">{`row ${k + 1}`}</T>{places.slice(0, frames).map(t => { const s = stepOf(o, k, t, 4), hit = s === 4; return <g key={t}><R x={x + t * w} y={top(n) + 17 + k * h} w={w - 2} h={h - 2} r={0} sw={hit ? 2 : 1} c={hit ? ink.now : ink.axis} fill={ink.fill} /><T x={x + t * w + w / 2 - 1} y={top(n) + 27 + k * h} c={hit ? ink.now : ink.neutral} b={hit}>{s}</T></g>; })}</g>)}</g>)}</g>; }}
  </Canvas><Key items={[{ name: 'tokens written in run 4', shape: 'square', c: ink.now, hollow: true }]} /></Figure>;
}

export function StagesFigure() {
  const rows = [['1. plan, 25 tokens a second', 30, ink.plan], ['2. coarse sound, 200 a second', 10, ink.A], ['3. fine sound, 400 a second', 3, ink.B]];
  return <Figure id="stages"><Canvas max={320} height={132} label="How much sound each stage of AudioLM was trained to see at once: the plan 30 seconds, the coarse sound 10 seconds, the fine sound 3 seconds.">
    {E => { const k = (E - 8) / 30; return <g>{rows.map(([name, s, c], i) => <g key={name}><T x={2} y={12 + i * 36} a="start" c={c}>{name}</T><R x={2} y={17 + i * 36} w={30 * k} h={12} r={0} sw={1} c={ink.axis} /><R x={2} y={17 + i * 36} w={s * k} h={12} r={0} c={c} fill={c} o={0.45} /><T x={i ? 2 + s * k + 5 : 2 + 15 * k} y={27 + i * 36} a={i ? 'start' : 'middle'} c={ink.text}>{`${s} s`}</T></g>)}
      <L plain c={ink.axis} p={[[2, 112], [2 + 30 * k, 112]]} />{[0, 10, 20, 30].map(s => <g key={s}><L plain c={ink.axis} p={[[2 + s * k, 109], [2 + s * k, 115]]} /><T x={2 + s * k} y={127} a={s === 0 ? 'start' : s === 30 ? 'end' : 'middle'}>{s === 30 ? '30 s' : s}</T></g>)}</g>; }}
  </Canvas></Figure>;
}

export function WindowFigure() {
  return <Figure id="window"><Canvas max={320} height={118} label="A 66 second piece written with a view of 30 seconds that moves by 18 seconds. Views: 0 to 30, 18 to 48, 36 to 66. The opening, seconds 0 to 12, is only in the first view.">
    {E => { const k = (E - 4) / 66, X = s => 2 + s * k; return <g>{[0, 18, 36].map((s, i) => <g key={s}><R x={X(s)} y={6 + i * 26} w={30 * k} h={18} r={0} c={ink.line} fill={ink.fill} /><R x={X(s)} y={6 + i * 26} w={(i ? 12 : 0) * k} h={18} r={0} sw={0} c="none" fill={ink.seen} o={0.3} />{i === 0 && <R x={X(0)} y={6} w={12 * k} h={18} r={0} c={ink.A} fill={ink.A} o={0.45} />}<T x={X(s + 21)} y={19 + i * 26} c={ink.text}>{`view ${i + 1}`}</T></g>)}
      <L plain c={ink.axis} p={[[X(0), 94], [X(66), 94]]} />{[0, 18, 36, 48, 66].map(s => <g key={s}><L plain c={ink.axis} p={[[X(s), 91], [X(s), 97]]} /><T x={X(s)} y={110} a={s === 0 ? 'start' : s === 66 ? 'end' : 'middle'}>{s === 66 ? '66 s' : s}</T></g>)}</g>; }}
  </Canvas><Key items={[{ name: 'the opening', shape: 'square', c: ink.A }, { name: 'kept from the view before', shape: 'square', c: '#6b675f' }]} /></Figure>;
}

export function MelodyFigure() {
  const played = ['C4', 'C5', 'G4', 'E4', 'E5', 'C4'];
  return <Figure id="melody"><Canvas max={300} height={66} label={`Played: ${played.join(', ')}. Kept: ${played.map(n => n[0]).join(', ')}.`}>
    {E => { const x = 44, w = (E - x) / played.length; return [['played', played, ink.A], ['kept', played.map(n => n[0]), ink.neutral]].map(([name, row, c], i) => <g key={name}><T x={0} y={20 + i * 32} a="start">{name}</T>{row.map((n, j) => <g key={j}><R x={x + j * w} y={6 + i * 32} w={w - 3} h={20} r={0} c={c} fill={ink.fill} /><T x={x + j * w + w / 2 - 1.5} y={20 + i * 32} c={ink.text}>{n}</T></g>)}</g>); }}
  </Canvas></Figure>;
}

export function CanvasFigure() {
  const cells = places;
  return <Figure id="canvas"><Canvas max={320} height={150} label="Writing in order: after run 1, 3, 5 and 8 the first 1, 3, 5 and 8 pieces exist. Filling the whole length: after every pass all eight pieces exist, first noisy, then clearer.">
    {E => { const half = (E - 14) / 2, w = half / 8; return [['in order', [1, 3, 5, 8]], ['whole length', [0.15, 0.4, 0.7, 1]]].map(([name, rows], side) => { const x = side * (half + 14); return <g key={name}><T x={x} y={11} a="start" c={ink.text} b>{name}</T>
      {rows.map((v, i) => <g key={i}>{cells.map(j => { const o = side ? v : j < v ? 1 : 0; return <R key={j} x={x + j * w} y={20 + i * 32} w={w - 1.5} h={22} r={0} sw={1} c={ink.axis} fill={o ? ink.A : ink.ground} o={o || 1} />; })}</g>)}</g>; }); }}
  </Canvas><p className="mg-caption-note">Four moments, from top to bottom. Full colour is finished sound, pale colour is still noisy, black is nothing yet.</p></Figure>;
}

const groups = [['repeated', 'trained 20 times', ink.A, 'circle'], ['once', 'trained once', ink.B, 'square'], ['never', 'never trained', ink.neutral, 'triangle']];
export function CopyCurveFigure() {
  return <Figure id="copies"><Canvas max={340} height={196} label={`Copied phrases of 30 at steps 250 to 4,000. ${groups.map(([k, name]) => `${name}: ${curves[k].join(', ')}`).join('. ')}.`}>
    {E => { const X = i => 22 + (i + 1) * (E - 32) / 16, Y = v => 160 - v * 4.7; return <g><T x={0} y={10} a="start">copied, of 30</T>{[0, 10, 20, 30].map(v => <g key={v}><L plain c={ink.faint} p={[[22, Y(v)], [E - 4, Y(v)]]} /><T x={17} y={Y(v) + 3.5} a="end">{v}</T></g>)}
      {[3, 7, 11, 15].map(i => <T key={i} x={X(i)} y={176} a={i === 15 ? 'end' : 'middle'}>{((i + 1) * 250).toLocaleString('en-US')}</T>)}<T x={E - 4} y={191} a="end">training steps</T>
      <L plain dash="4 3" c={ink.plan} p={[[X(curves.best / 250 - 1), 18], [X(curves.best / 250 - 1), 160]]} />
      {groups.map(([k, , c, shape]) => <g key={k}><L plain c={c} p={curves[k].map((v, i) => [X(i), Y(v)])} />{curves[k].map((v, i) => <Mark key={i} x={X(i)} y={Y(v)} size={2.6} shape={shape} c={c} />)}</g>)}</g>; }}
  </Canvas><Key items={[...groups.map(([, name, c, shape]) => ({ name, c, shape })), { name: `best development loss, step ${curves.best.toLocaleString('en-US')}`, line: true, dash: '4 3', c: ink.plan }]} /></Figure>;
}

/** The result table of section 5, straight from the saved answers. */
export function ResultTable({ caption }) {
  return <Table caption={caption} headings={['What wrote phrases 2 to 4', 'Moves that obey both rules', 'Phrase 4 like phrase 1', 'only the two planned places', 'only the other five', 'Phrase 3 like phrase 1']} rows={plain} limit={20} />;
}
