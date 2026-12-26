import { C, Canvas, Figure, Key, L, Mark, Picture, R, T, fixed, ink } from './MatShared.jsx';
import { album, ballot, kinds, loose, mean, readPage } from '../../../data/matching-model.js';
import results from '../../../data/matching-results.js';

/* Drawings of the lesson Matching Networks. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
export const plants = [{ shape: 'circle', c: ink.ivy }, { shape: 'square', c: ink.lilac }, { shape: 'triangle', c: ink.maple }];
/** One look for each rule, in every drawing. */
export const rules = {
  vote: { name: 'votes', shape: 'circle', c: ink.vote }, sum: { name: 'votes added up', shape: 'cross', c: ink.near },
  average: { name: 'class average', shape: 'square', c: ink.average }, pulled: { name: 'average, pulled', shape: 'square', hollow: true, c: ink.average },
  nearest: { name: 'nearest example', shape: 'triangle', c: ink.near }, corrected: { name: 'corrected votes', shape: 'diamond', c: ink.neutral },
  known: { name: 'told the forms', shape: 'diamond', hollow: true, c: ink.text },
};
export const plantKey = [...kinds.map((name, k) => ({ name, ...plants[k] })), { name: 'the loose leaf', shape: 'cross', c: ink.text }];

/** Leaves in the plane of the two measurements. A line from the loose leaf to each leaf is as wide as its share. */
export function Leaves({ b, leaves, asked, share, small }) {
  return <g>{share && leaves.map((l, i) => share[i] > 0.002 && <L key={i} plain c={plants[l.kind].c} sw={1 + 11 * share[i]} p={[[b.x(asked[0]), b.y(asked[1])], [b.x(l.at[0]), b.y(l.at[1])]]} />)}
    {leaves.map((l, i) => <Mark key={i} x={b.x(l.at[0])} y={b.y(l.at[1])} size={small ?? 4.6} {...plants[l.kind]} />)}
    <Mark x={b.x(asked[0])} y={b.y(asked[1])} shape="cross" c={ink.text} size={4.6} /></g>;
}
export function Bars({ x, w, y, values, gap = 14, name = i => kinds[i] }) {
  return <g>{values.map((v, i) => <g key={i}><T x={x} y={y + i * gap + 4} a="start" c={plants[i].c}>{name(i)}</T><R x={x + 38} y={y + i * gap - 4} w={w - 80} h={8} r={0} c={ink.faint} sw={1} />
    <R x={x + 38} y={y + i * gap - 4} w={Math.max(0.6, v * (w - 80))} h={8} r={0} c="none" sw={0} fill={plants[i].c} /><T x={x + w} y={y + i * gap + 4} a="end">{fixed(v, 3)}</T></g>)}</g>;
}
const axes = (E, bottom) => <g><L plain c={ink.axis} p={[[14, 8], [14, bottom], [E - 6, bottom]]} /><T x={E - 6} y={bottom + 13} a="end">depth of the lobes →</T><T x={19} y={14} a="start">↑ width</T></g>;

export function AlbumFigure() {
  return <Figure id="album"><Canvas label="Nine pressed leaves by depth of the lobes and width. Two ivy leaves are lobed and wide, one is plain and narrow. The lilac leaves are plain. The maple leaves are deeply lobed and wide. The loose leaf, 2 by 6, lies beside the plain ivy leaf and below the lilac leaves." height={166} max={320}>
    {E => { const b = plot({ x0: 14, x1: E - 8, y0: 18, y1: 148, xs: [0, 10], ys: [4.6, 12.4] }); return <g>{axes(E, 150)}<Leaves b={b} leaves={album} asked={loose} />
      <T x={b.x(1) - 6} y={b.y(6) + 16} a="start" c={ink.ivy}>plain ivy</T><T x={b.x(6.6)} y={b.y(9) + 4} a="end" c={ink.ivy}>lobed ivy</T><T x={b.x(2.4)} y={b.y(9) + 1} a="start" c={ink.lilac}>lilac</T><T x={b.x(8.5)} y={b.y(12) + 2} a="end" c={ink.maple}>maple</T><T x={b.x(2) + 9} y={b.y(6) + 4} a="start" c={ink.text}>loose leaf</T></g>; }}
  </Canvas><Key items={plantKey} /></Figure>;
}

export function TallyFigure() {
  const tau = 4, r = ballot(album, loose, tau);
  return <Figure id="tally"><Canvas label={`Nine shares at tau 4, one bar for each leaf, then the sums: ivy ${fixed(r.sum[0], 3)}, lilac ${fixed(r.sum[1], 3)}, maple ${fixed(r.sum[2], 3)}.`} height={150} max={300}>
    {E => { const w = (E - 12) / 9, top = 14, floor = 72; return <g>{r.share.map((a, i) => { const x = 6 + i * w, h = a * 90, look = plants[album[i].kind]; return <g key={i}><R x={x + 3} y={floor - h} w={w - 6} h={Math.max(0.6, h)} r={0} c="none" sw={0} fill={look.c} /><Mark x={x + w / 2} y={floor + 9} size={3.6} {...look} />{a > 0.05 && <T x={x + w / 2} y={floor - h - 3}>{fixed(a, 2).slice(1)}</T>}</g>; })}
      <L plain c={ink.axis} p={[[6, floor], [E - 6, floor]]} /><T x={E - 6} y={top} a="end">share of each leaf</T><T x={6} y={101} a="start">added up by name</T><Bars x={6} w={E - 12} y={114} values={r.sum} /></g>; }}
  </Canvas></Figure>;
}

export function DialFigure() {
  const at = Array.from({ length: 91 }, (_, i) => 10 ** (-0.5 + i / 30)), rows = at.map(t => ballot(album, loose, t).sum);
  return <Figure id="dial"><Canvas label="The three class shares while tau goes from 0.3 to 300. Ivy starts at 1 and falls, lilac rises and crosses ivy at tau 4.54, maple comes in late. All three end at one third." height={168} max={330}>
    {E => { const b = plot({ x0: 26, x1: E - 8, y0: 12, y1: 128, xs: [-0.5, 2.5], ys: [0, 1] }); return <g>
      {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.faint} p={[[26, b.y(v)], [E - 8, b.y(v)]]} /><T x={22} y={b.y(v) + 4} a="end">{v}</T></g>)}
      {[0, 1, 2].map(k => <L key={k} plain c={plants[k].c} sw={2.4} dash={[undefined, '8 4', '2 4'][k]} p={rows.map((r, i) => [b.x(-0.5 + i / 30), b.y(r[k])])} />)}
      <L plain c={ink.text} dash="3 3" p={[[b.x(Math.log10(4.5415)), 14], [b.x(Math.log10(4.5415)), 128]]} /><T x={b.x(Math.log10(4.5415)) + 4} y={22} a="start" c={ink.text}>4.54</T>
      {[1, 10, 100].map(v => <T key={v} x={b.x(Math.log10(v))} y={142}>{v}</T>)}<T x={26} y={160} a="start">← loud</T><T x={(E + 18) / 2} y={160}>tau</T><T x={E - 8} y={160} a="end">quiet →</T></g>; }}
  </Canvas><Key items={kinds.map((name, k) => ({ name, line: true, dash: [undefined, '8 4', '2 4'][k], c: plants[k].c }))} /></Figure>;
}

export function FormsFigure() {
  const s = 30;
  return <Figure id="forms"><Canvas label="Two different signs, each by four writers, share one name. The pixel average of all eight is a smear that resembles neither." height={112} max={300}>
    {E => { const x = (E - 226) / 2; return <g>{[0, 1].map(form => <g key={form}><T x={x} y={form ? 72 : 14} a="start">{form ? 'form 2' : 'form 1'}</T>{[0, 1, 2, 3].map(w => <Picture key={w} sign={form} writer={w} x={x + w * (s + 4)} y={(form ? 76 : 18)} size={s} />)}</g>)}
      <T x={x + 183} y={38}>average</T><R x={x + 160} y={43} w={46} h={46} c={ink.average} r={1} /><Picture sign={2} writer={0} x={x + 161.5} y={44.5} size={43} /></g>; }}
  </Canvas></Figure>;
}

/** Rows of dots, one dot a world, with the mean as a large mark. */
function Worlds({ E, b, y, values, look }) {
  return <g>{values.map((v, i) => <C key={i} x={b.x(v)} y={y} r={1.7} c={look.c} fill={ink.ground} sw={1.2} />)}<Mark x={b.x(mean(values))} y={y} size={4.2} {...look} /></g>;
}
const formRules = ['average', 'nearest', 'vote', 'known'];
export function FormsResultFigure() {
  const map = results.even['linear map'], exams = ['1 form', '2 forms', '4 forms'], every = exams.flatMap(e => formRules.flatMap(r => map[e][r] ?? [])), xs = [Math.floor(10 * Math.min(...every)) / 10, 1];
  return <Figure id="forms-result"><Canvas label={exams.map(e => `${e}: ${formRules.filter(r => map[e][r]).map(r => `${rules[r].name} ${percent(mean(map[e][r]), 1)}`).join(', ')}`).join('. ')} height={214} max={330}>
    {E => { const b = plot({ x0: 10, x1: E - 12, y0: 0, y1: 1, xs, ys: [0, 1] }); let y = 4; return <g>{[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].filter(v => v >= xs[0]).map((v, i) => <g key={v}>{exams.map((e, j) => { const rows = exams.slice(0, j).reduce((n, o) => n + 1 + formRules.filter(r => map[o][r]).length, 0), top = 4 + 12 * (rows + 1); return <L key={e} plain c={ink.faint} p={[[b.x(v), top + 5], [b.x(v), top + 12 * formRules.filter(r => map[e][r]).length + 2]]} />; })}{(i % 2 === 0) && <T x={b.x(v)} y={197}>{percent(v)}</T>}</g>)}<T x={E / 2} y={211}>right answers</T>
      {exams.map(e => { y += 12; const head = y; return <g key={e}><T x={10} y={head} a="start" b c={ink.text}>{e}</T>{formRules.filter(r => map[e][r]).map(r => { y += 12; return <Worlds key={r} E={E} b={b} y={y - 3} values={map[e][r]} look={rules[r]} />; })}</g>; })}</g>; }}
  </Canvas><Key items={formRules.map(r => ({ ...rules[r], name: `${rules[r].name}, mean of ${results.worlds} worlds` })).concat({ name: 'one world', shape: 'circle', hollow: true, c: ink.neutral })} /></Figure>;
}

export function CountFigure() {
  const c = results.count['linear map']['uneven 5-way'], shown = ['sum', 'average', 'vote', 'pulled'], dash = { sum: '2 4', average: undefined, vote: undefined, pulled: '8 4' };
  return <Figure id="count"><Canvas label={`Right answers by the number of examples of the class, 1 to 10. ${shown.map(r => `${rules[r].name}: ${percent(c[r][0])} with one, ${percent(c[r][9])} with ten`).join('. ')}.`} height={176} max={330}>
    {E => { const low = Math.floor(10 * Math.min(...shown.flatMap(r => c[r]))) / 10, b = plot({ x0: 34, x1: E - 10, y0: 8, y1: 138, xs: [1, 10], ys: [low, 1] }); return <g>
      {[0, 0.2, 0.4, 0.6, 0.8, 1].filter(v => v >= low).map(v => <g key={v}><L plain c={ink.faint} p={[[34, b.y(v)], [E - 10, b.y(v)]]} /><T x={30} y={b.y(v) + 4} a="end">{percent(v)}</T></g>)}
      {shown.map(r => <g key={r}><L plain c={rules[r].c} sw={1.8} dash={dash[r]} p={c[r].map((v, i) => [b.x(i + 1), b.y(v)])} />{c[r].map((v, i) => <Mark key={i} x={b.x(i + 1)} y={b.y(v)} size={2.8} {...rules[r]} />)}</g>)}
      {[1, 2, 5, 10].map(k => <T key={k} x={b.x(k)} y={153}>{k}</T>)}<T x={(E + 24) / 2} y={170}>examples of the class</T></g>; }}
  </Canvas><Key items={shown.map(r => ({ ...rules[r], name: r === 'vote' ? 'votes averaged for each class' : rules[r].name }))} /></Figure>;
}

export const letters = ['A', 'B', 'C'];
export const pageAsked = [4, 8], pageStart = [[2, 7], [5, 5]];
/** A place for each letter: the first side that is free of marks, the line, other letters and the frame [left, top, right, bottom]. */
function places(marks, answer, [left, top, right, bottom]) {
  const line = Array.from({ length: 21 }, (_, i) => marks[3].map((v, k) => v + (marks[answer][k] - v) * i / 20)), taken = [], hit = (p, q, w, h) => Math.max(0, w - Math.abs(p[0] - q[0])) * Math.max(0, h - Math.abs(p[1] - q[1]));
  return marks.slice(0, 3).map((m, i) => {
    const sides = [[0, 13], [12, 4], [0, -7], [-12, 4], [11, 13], [-11, 13], [11, -7], [-11, -7], [0, 24], [22, 4], [0, -18], [-22, 4]], order = i === 2 ? [1, 0, ...sides.keys()] : sides.keys();
    let best = null, least = Infinity;
    for (const s of order) {
      const x = m[0] + sides[s][0], y = m[1] + sides[s][1], middle = [x, y - 4];
      const cost = marks.reduce((n, q, j) => n + (j === i ? 0 : hit(middle, q, 9.5, 10)), 0) + 0.2 * line.reduce((n, q) => n + hit(middle, q, 4.5, 5.5), 0) + 3 * taken.reduce((n, q) => n + hit(middle, q, 9, 12), 0) + (x < left + 4 || x > right - 4 || y < top + 9 || y > bottom - 1 ? 1000 : 0);
      if (cost < least - 1e-9) { least = cost; best = [x, y]; }
    }
    taken.push([best[0], best[1] - 4]);
    return best;
  });
}
/** One page with three leaves. Both axes are stretched by the spread of their measurement over the page. */
export function Page({ b, page, asked, answer, frame }) {
  const at = p => [b.x(p[0]), b.y(p[1])], letter = places([...page, asked].map(at), answer, frame);
  return <g>{page.map((p, i) => <g key={i}>{answer === i && <L plain c={plants[i].c} sw={3} p={[at(asked), at(p)]} />}<Mark x={at(p)[0]} y={at(p)[1]} {...plants[i]} /></g>)}<Mark x={at(asked)[0]} y={at(asked)[1]} shape="cross" c={ink.text} />{letter.map(([x, y], i) => <T key={i} x={x} y={y} c={plants[i].c}>{letters[i]}</T>)}</g>;
}
export function ThirdFigure() {
  const pages = [[8, 6], [3, 14]].map(c => { const page = [...pageStart, c], r = readPage(page, pageAsked); return { page, r, answer: r.weighted.indexOf(Math.min(...r.weighted)) }; });
  return <Figure id="third"><Canvas label="Two pages with the same leaves A and B. With C at 8, 6 the depth varies most and the answer is B. With C at 3, 14 the width varies most and the answer is A." height={150} max={330}>
    {E => { const w = (E - 12) / 2; return <g>{pages.map(({ page, answer }, i) => { const x = 2 + i * (w + 8), b = plot({ x0: x + 8, x1: x + w - 14, y0: 24, y1: 118, xs: [1, 9], ys: [4, 14.5] }); return <g key={i}><R x={x} y={16} w={w} h={108} c={ink.faint} r={1} /><T x={x + w / 2} y={11}>{i ? 'width varies' : 'depth varies'}</T><Page b={b} page={page} asked={pageAsked} answer={answer} frame={[x, 16, x + w, 124]} /><T x={x + w / 2} y={141} c={plants[answer].c} b>{`answer ${letters[answer]}`}</T></g>; })}</g>; }}
  </Canvas><Key items={[...letters.map((name, i) => ({ name: `leaf ${name}`, ...plants[i] })), { name: 'the loose leaf', shape: 'cross', c: ink.text }]} /></Figure>;
}
