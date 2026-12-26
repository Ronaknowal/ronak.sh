import { C, Canvas, Figure, Key, L, Mark, Picture, R, T, Tc, fixed, ink } from './SslauShared.jsx';
import { drawHoles, pictureAddress, unpack } from '../../../data/ssl-audio-model.js';
import results from '../../../data/ssl-audio-results.js';

/* Drawings of the lesson on listening without a transcript. Every one fits the narrowest column (236 units). */

export const MINUTES = [1, 4, 16];
export const average = v => v.reduce((a, b) => a + b, 0) / v.length;
export const ARMS = {
  L: { name: 'written minutes only', c: ink.L, shape: 'square' }, H: { name: 'hand rule', c: ink.H, shape: 'triangle' },
  P1: { name: 'listener', c: ink.P1, shape: 'circle' }, HP: { name: 'hand rule and listener', c: ink.HP, shape: 'diamond' },
};
const Note = ({ children }) => <p className="sslau-caption-note">{children}</p>;
const LETTERS = 'abcdefghijkl';
const runs = sounds => sounds.reduce((all, s, t) => { const last = all[all.length - 1]; if (last && last[0] === s) last[2] += 1; else all.push([s, t, 1]); return all; }, []);

/** Error against written minutes; the minutes are spaced by their factor of four. */
export function minuteAxis(E, bottom, top) {
  const b = { x: n => 52 + Math.log(n) / Math.log(16) * (E - 78), y: v => bottom - v / top * (bottom - 28) }, ticks = [0, 0.1, 0.2, 0.3, 0.4, 0.5].filter(v => v <= top);
  return { b, frame: <g><T x={2} y={11} a="start">edits per sound</T><L plain c={ink.axis} p={[[30, 24], [30, bottom], [E - 6, bottom]]} />
    {ticks.map(v => <g key={v}><L plain c={ink.axis} p={[[27, b.y(v)], [30, b.y(v)]]} /><T x={25} y={b.y(v) + 4} a="end">{v ? fixed(v, 1).slice(1) : '0'}</T></g>)}
    {MINUTES.map(n => <g key={n}><L plain c={ink.axis} p={[[b.x(n), bottom], [b.x(n), bottom + 3]]} /><T x={b.x(n)} y={bottom + 14}>{n}</T></g>)}
    <T x={E - 6} y={bottom + 26} a="end">written minutes</T></g> };
}

/* ------------------------------------------------ the same words, two throats */
export function StripFigure() {
  const { low, high, sounds } = results.pair, n = sounds.length;
  return <Figure id="strip"><Canvas max={360} height={196} label={`Two spectrograms of 1.2 seconds. Both speakers say the same row of sounds, ${runs(sounds).map(([s]) => LETTERS[s]).join(' ')}, at the same tempo. The bright bands of the second speaker lie higher. Nothing in the picture marks where a sound ends.`}>
    {E => { const w = (E - 4) / n; return <g>{[['a speaker with a long throat', low, 14], ['a speaker with a short throat', high, 94]].map(([name, src, y]) => <g key={name}><T x={2} y={y - 4} a="start" c={ink.text}>{name}</T><Picture x={2} y={y} w={E - 4} h={62} src={pictureAddress(unpack(src), n, 24)} /></g>)}
      {runs(sounds).map(([s, t, k], i) => <g key={t}><R x={2 + t * w} y={163} w={k * w} h={15} c="none" fill={i % 2 ? '#3a362f' : '#5a5348'} sw={0} r={0} />{k * w > 9.5 && <T x={2 + (t + k / 2) * w} y={174} c={ink.text}>{LETTERS[s]}</T>}</g>)}
      <T x={2} y={192} a="start" c={ink.muted}>true sounds, known only to us</T></g>; }}
  </Canvas><Note>Drawn by <code>tapes.py</code>. Time runs to the right, high bands are at the top, and bright means strong. One column is one frame, 20 ms. A cell without a letter at the right edge is a sound cut off by the end of the strip.</Note></Figure>;
}

/* ------------------------------------------------ from a hole to a loss */
export function ListenFigure() {
  const { picture, sounds } = results.strip, all = unpack(picture), n = 40, hidden = drawHoles(n, 6, 0.45, 9);
  const cut = Array.from({ length: 24 * n }, (_, i) => all[Math.floor(i / n) * sounds.length + (i % n)]);
  return <Figure id="listen"><Canvas max={340} height={226} label="From top to bottom. A strip of tape with holes goes into the listener. For every hidden frame the listener gives a chance to each of 50 names. Beside it, the full strip was sorted into 50 heaps beforehand, and the number of the heap is the right answer.">
    {E => { const m = E * 0.5 - 6, w = m / n, x2 = E - m, box = (x, y, text, c) => <g><R x={x} y={y} w={m} h={22} c={c} fill={ink.fill} /><T x={x + m / 2} y={y + 15} c={ink.text}>{text}</T></g>; return <g>
      <T x={m / 2} y={10} c={ink.text}>with holes</T><T x={x2 + m / 2} y={10} c={ink.text}>the full tape</T>
      {[0, x2].map(x => <Picture key={x} x={x} y={16} w={m} h={50} src={pictureAddress(cut, n, 24)} />)}
      {runs(hidden).map(([h, t, k]) => h && <R key={t} x={t * w} y={16} w={k * w} h={50} c={ink.P1} fill={ink.ground} sw={1} r={0} />)}
      <L c={ink.line} p={[[m / 2, 68], [m / 2, 82]]} /><L c={ink.line} p={[[x2 + m / 2, 68], [x2 + m / 2, 82]]} />
      {box(0, 84, 'the listener', ink.P1)}{box(x2, 84, '50 heaps', ink.line)}
      <L c={ink.line} p={[[m / 2, 108], [m / 2, 122]]} /><L c={ink.line} p={[[x2 + m / 2, 108], [x2 + m / 2, 122]]} />
      {Array.from({ length: 12 }, (_, i) => { const h = [3, 5, 2, 8, 26, 6, 3, 4, 12, 3, 5, 2][i]; return <R key={i} x={6 + i * (m - 12) / 12} y={152 - h} w={(m - 12) / 12 - 2} h={h} c="none" fill={i === 4 ? ink.P1 : ink.axis} sw={0} r={0} />; })}
      <T x={m / 2} y={166}>50 chances</T><T x={x2 + m / 2} y={140} c={ink.text} b>name 31</T><T x={x2 + m / 2} y={154} c={ink.muted}>its heap</T>
      <L c={ink.line} p={[[m / 2, 172], [E / 2 - 8, 190]]} /><L c={ink.line} p={[[x2 + m / 2, 162], [E / 2 + 8, 190]]} />
      <T x={E / 2} y={203} c={ink.text}>loss = −ln(chance of name 31),</T><T x={E / 2} y={217} c={ink.text}>in the holes only</T></g>; }}
  </Canvas><Note>The strip is real program output; the bars and the number 31 only show the idea.</Note></Figure>;
}

/* ------------------------------------------------ the main result */
export function ResultFigure() {
  const f = results.finals;
  return <Figure id="result"><Key items={Object.values(ARMS)} /><Canvas max={360} height={220} label={Object.entries(ARMS).map(([k, a]) => `${a.name}: ${MINUTES.map(n => `${fixed(average(f[k][n]), 3)} with ${n}`).join(', ')} written minutes`).join('. ')}>
    {E => { const { b, frame } = minuteAxis(E, 184, 0.5), off = { L: -7.5, H: -2.5, P1: 2.5, HP: 7.5 }; return <g>{frame}
      {Object.entries(ARMS).map(([k, a]) => <g key={k}><L plain c={a.c} sw={1.8} p={MINUTES.map(n => [b.x(n) + off[k], b.y(average(f[k][n]))])} />
        {MINUTES.map(n => f[k][n].map((v, i) => <C key={`${n}-${i}`} x={b.x(n) + off[k]} y={b.y(Math.min(v, 0.5))} r={1.1} c={a.c} fill={a.c} sw={0} />))}
        {MINUTES.map(n => <Mark key={n} x={b.x(n) + off[k]} y={b.y(average(f[k][n]))} shape={a.shape} c={a.c} size={3.8} />)}</g>)}</g>; }}
  </Canvas><Note>Large marks are averages, small dots the single languages. The four marks of one number of minutes stand side by side only so that they can be told apart.</Note></Figure>;
}

/* ------------------------------------------------ the line-up */
export function LineupFigure() {
  return <Figure id="lineup"><Canvas max={330} height={140} label="The network's answer for a hidden frame is compared with six codes from the same recording. The true code is 3-7. Another candidate is also 3-7: it is struck out, because no network could tell the two apart.">
    {E => { const w = (E - 4) / 6, codes = ['3·7', '1·4', '3·2', '3·7', '8·7', '5·5']; return <g><R x={E / 2 - 62} y={3} w={124} h={20} c={ink.P1} fill={ink.fill} /><T x={E / 2} y={17} c={ink.text}>answer for the hole</T>
      {codes.map((c, i) => { const x = 2 + i * w, out = i === 3, right = i === 0; return <g key={i}><L c={out ? ink.axis : ink.line} dash={out ? '3 3' : undefined} p={[[E / 2 + (i - 2.5) * 16, 25], [x + w / 2, 60]]} />
        <R x={x + 2} y={62} w={w - 4} h={22} c={right ? ink.P1 : out ? ink.axis : ink.line} fill={ink.fill} dash={out ? '3 2' : undefined} sw={right ? 2.4 : 1.4} /><T x={x + w / 2} y={77} c={out ? ink.muted : ink.text}>{c}</T></g>; })}
      <T x={2} y={100} a="start" c={ink.P1}>true code</T><Tc x={2 + 3.5 * w} y={100} hi={E - 2} c={ink.muted}>struck out</Tc><T x={2} y={118} a="start">3·7 means: entry 3 of the first book,</T><T x={2} y={132} a="start">entry 7 of the second.</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ hole length, two exams */
export function LengthFigure() {
  const q = results.lengths, rows = [['a lost sound, named rightly', q.lost, 0.6, '(up is better)'], ['written with 4 minutes, edits', q.written, 0.25, '(down is better)']];
  return <Figure id="lengths"><Key items={[{ name: 'single frames hidden', shape: 'circle', c: ink.P1 }, { name: 'stretches of eight hidden', shape: 'circle', c: ink.P1, hollow: true }]} />
    <Canvas max={340} height={250} label={rows.map(([name, v]) => `${name}: ${fixed(average(v.P1), 3)} with single frames, ${fixed(average(v.P8), 3)} with stretches of eight`).join('. ')}>
      {E => <g>{rows.map(([name, v, top, better], r) => { const y0 = 24 + r * 126, h = 82, y = u => y0 + h - u / top * h, n = v.P1.length, x = i => 44 + i * (E - 54) / (n - 1), ticks = r ? [0, 0.1, 0.2] : [0, 0.2, 0.4]; return <g key={name}><T x={2} y={y0 - 13} a="start" c={ink.text}>{name}</T>
        <L plain c={ink.axis} p={[[30, y0], [30, y0 + h], [E - 2, y0 + h]]} />{ticks.map(t => <g key={t}><L plain c={ink.axis} p={[[27, y(t)], [30, y(t)]]} /><T x={25} y={y(t) + 4} a="end">{t ? fixed(t, 1).slice(1) : '0'}</T></g>)}
        {v.P1.map((u, i) => <g key={i}><L plain c={ink.axis} p={[[x(i), y(u)], [x(i), y(v.P8[i])]]} /><Mark x={x(i)} y={y(v.P8[i])} c={ink.P1} size={5} hollow /><Mark x={x(i)} y={y(u)} c={ink.P1} size={2.2} /></g>)}
        <T x={34} y={y0 + h + 14} a="start" c={ink.muted}>{`${n} languages ${better}`}</T></g>; })}</g>}
    </Canvas></Figure>;
}
