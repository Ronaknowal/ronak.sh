import { Canvas, Figure, Key, L, Mark, Picture, R, T, fixed, ink, num, signed } from './MbenchShared.jsx';
import results from '../../../data/meta-bench-results.js';

/* Drawings of the lesson Meta-Learning Benchmarks. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
export const difficulties = ['very steady hands', 'steady hands', 'ordinary hands', 'shaky hands'], strengths = ['0.25', '0.5', '1', '1.5'];
export const looks = {
  'linear map': { name: 'linear map, learned', shape: 'diamond', c: ink.linear },
  '8 passes': { name: 'network, learned', shape: 'square', c: ink.network },
  'stroke directions': { name: 'stroke directions, nothing learned', shape: 'triangle', c: ink.strokes },
  '1 pass': { name: 'network after 1 pass', shape: 'circle', c: ink.early },
};

export function ChartRowsFigure() {
  const one = results.scores['1 shot'];
  const rows = strengths.map((_, i) => [percent(one['1 pass'][i][0], 1), percent(one['8 passes'][i][0], 1)]);
  return <Figure id="chart-rows"><Canvas label={`Four rows of the same six signs, from very steady hands at the top to shaky hands at the bottom, with two scores after each row. ${rows.map((r, i) => `${difficulties[i]}: ${r[0]} after 1 pass, ${r[1]} after 8 passes`).join('. ')}.`} height={228} max={330}>
    {E => { const size = Math.min(26, (E - 104) / 6 - 2), step = (E - 104) / 6; return <g>
      <T x={E - 54} y={10} a="end">1 pass</T><T x={E - 2} y={10} a="end">8 passes</T>
      {rows.map((r, i) => { const y = 32 + i * 50; return <g key={i}><T x={2} y={y - 5} a="start" c={ink.text}>{difficulties[i]}</T>
        {[0, 1, 2, 3, 4, 5].map(k => <Picture key={k} index={6 * i + k} x={2 + k * step} y={y} size={size} />)}
        <T x={E - 54} y={y + size / 2 + 4} a="end" c={ink.early}>{r[0]}</T><T x={E - 2} y={y + size / 2 + 4} a="end" b c={ink.network}>{r[1]}</T></g>; })}</g>; }}
  </Canvas></Figure>;
}

export function TagsFigure() {
  const tags = [['49.4%', ['small network, 4 layers', 'learned from the 64 past', 'classes and nothing else', 'one example, 5 classes']], ['93.1%', ['large network', 'first learned from the', 'pictures of ImageNet', 'then from the 64 classes', 'one example, 5 classes']]];
  return <Figure id="tags"><Canvas label={`Two price tags, both headed miniImageNet, 5-way 1-shot. The first says 49.4% and lists: ${tags[0][1].join(' ')}. The second says 93.1% and lists: ${tags[1][1].join(' ')}.`} height={236} max={330}>
    {E => <g>{tags.map(([score, lines], i) => { const y = 4 + i * 112, h = i ? 118 : 104; return <g key={score}>
      <L plain close c={ink.line} fill={ink.fill} p={[[16, y], [E - 2, y], [E - 2, y + h], [16, y + h], [2, y + h - 14], [2, y + 14]]} />
      <Mark x={13} y={y + 24} shape="circle" size={3} hollow c={ink.line} />
      <T x={24} y={y + 15} a="start">miniImageNet, 5-way 1-shot</T><T x={24} y={y + 33} a="start" b c={ink.text}>{score}</T>
      {lines.map((line, k) => <T key={line} x={24} y={y + 50 + k * 14.5} a="start">{line}</T>)}</g>; })}</g>}
  </Canvas></Figure>;
}

export function GapFigure() {
  const rows = results.gaps['8 passes - 1 pass']['1 shot'], worlds = results.worlds.length, top = 5 * Math.ceil(Math.max(...rows.flatMap(r => r.worlds)) / 5);
  return <Figure id="gap"><Canvas label={`Lead of the network with 8 passes over the one with 1 pass, for ${worlds} worlds and four strengths of the hands. The mean lead is ${rows.map((r, i) => `${fixed(r.mean[0], 2)} points with ${difficulties[i]}`).join(', ')}.`} height={196} max={340}>
    {E => { const x0 = 30, x1 = E - 14, y0 = 20, y1 = 150, b = plot({ x0: x0 + 14, x1: x1 - 12, y0, y1, xs: [0, 3], ys: [0, top] }); return <g>
      <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
      {[0, 10, 20, 30].filter(v => v <= top).map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}<T x={2} y={10} a="start">lead in points</T>
      {strengths.map((s, i) => <T key={s} x={b.x(i)} y={y1 + 13}>{num(Number(s))}</T>)}<T x={(x0 + x1) / 2} y={y1 + 27}>strength of the writers’ habits</T><T x={(x0 + x1) / 2} y={y1 + 41}>(1 = ordinary hands)</T>
      {results.worlds.map((w, j) => <L key={w} plain c={ink.line} sw={1} p={rows.map((r, i) => [b.x(i), b.y(r.worlds[j])])} />)}
      <L plain c={ink.network} sw={2.6} p={rows.map((r, i) => [b.x(i), b.y(r.mean[0])])} />{rows.map((r, i) => <Mark key={i} x={b.x(i)} y={b.y(r.mean[0])} shape="square" size={3.6} c={ink.network} />)}</g>; }}
  </Canvas><Key items={[{ name: 'one world', line: true, c: ink.line }, { name: `mean of ${worlds} worlds`, line: true, shape: 'square', c: ink.network }]} /></Figure>;
}

export function LabelsFigure() {
  const example = i => 12 + i, query = (i, w) => 33 + 4 * i + w;
  return <Figure id="labels"><Canvas label="The same drawings asked in two ways. Above: three examples in frames with the labels 1, 2 and 3, and beside them one unframed drawing with the question 1, 2 or 3. Below: fifteen drawings without any label, gathered in three dashed groups of five, with the question which belong together." height={218} max={330}>
    {E => { const size = 27, w = (E - 12) / 3; return <g>
      <T x={2} y={10} a="start" c={ink.text}>with labels: which number is it?</T>
      {[0, 1, 2].map(i => { const x = 6 + i * 38; return <g key={i}><R x={x - 2} y={18} w={size + 4} h={size + 4} c={ink.support} sw={2.4} r={1} /><Picture index={example(i)} x={x} y={20} size={size} /><T x={x + size / 2} y={62} b c={ink.text}>{i + 1}</T></g>; })}
      <Picture index={query(1, 0)} x={E - 92} y={20} size={size} /><T x={E - 58} y={30} a="start">1, 2</T><T x={E - 58} y={44} a="start">or 3?</T>
      <L plain c={ink.axis} p={[[2, 74], [E - 2, 74]]} />
      <T x={2} y={90} a="start" c={ink.text}>without: which belong together?</T>
      {[2, 0, 1].map((s, g) => { const x = 3 + g * (w + 3); return <g key={s}><R x={x} y={98} w={w} h={112} c={ink.line} dash="4 3" r={8} />
        {[query(s, 0), example(s), query(s, 1), query(s, 2), query(s, 3)].map((n, k) => <Picture key={n} index={n} x={x + w / 2 + (k === 4 ? -size / 2 : k % 2 ? 2 : -size - 2)} y={105 + Math.floor(k / 2) * 34} size={size} />)}</g>; })}</g>; }}
  </Canvas></Figure>;
}

export const papers = [['ordinary', 'ordinary paper', 12], ['specks', 'specks', 24], ['negative', 'negative', 27], ['pale', 'pale ink', 30]];
export function PaperFigure() {
  const all = ['linear map', '8 passes'].flatMap(k => Object.values(results.paper[k]).flatMap(r => r.worlds)), lo = Math.floor(Math.min(...all) / 5) * 5, hi = Math.ceil(Math.max(...all) / 5) * 5;
  const rows = [...papers, ['mean', 'mean of the four', null]];
  return <Figure id="papers"><Canvas label={`Lead over stroke directions on four kinds of paper. ${rows.map(([k, name]) => `${name}: linear map ${signed(results.paper['linear map'][k].mean[0], 1)}, network ${signed(results.paper['8 passes'][k].mean[0], 1)} points`).join('. ')}.`} height={rows.length * 58 + 34} max={340}>
    {E => { const b = plot({ x0: 78, x1: E - 8, y0: 0, y1: 1, xs: [lo, hi], ys: [0, 1] }), y1 = rows.length * 58 + 4, ticks = []; for (let v = Math.ceil(lo / 10) * 10; v <= hi; v += 10) ticks.push(v); return <g>
      <L plain c={ink.text} dash="3 3" p={[[b.x(0), 4], [b.x(0), y1]]} />
      {rows.map(([k, name, index], i) => { const y = 14 + i * 58; return <g key={k}>{index === null && <L plain c={ink.axis} p={[[2, y - 9], [E - 2, y - 9]]} />}
        <T x={2} y={y + 3} a="start" c={ink.text}>{name}</T>{index !== null && [0, 1].map(j => <Picture key={j} index={index + j} x={2 + j * 33} y={y + 9} size={30} />)}
        {['linear map', '8 passes'].map((r, j) => { const row = results.paper[r][k], at = y + 16 + j * 17; return <g key={r}>{row.worlds.map((v, n) => <L key={n} plain c={looks[r].c} sw={1.2} p={[[b.x(v), at - 5], [b.x(v), at + 5]]} />)}<Mark x={b.x(row.mean[0])} y={at} shape={looks[r].shape} size={3.8} c={looks[r].c} /></g>; })}</g>; })}
      <L plain c={ink.axis} p={[[b.x(lo), y1], [b.x(hi), y1]]} />{ticks.map(v => <T key={v} x={b.x(v)} y={y1 + 13} a={v === hi ? 'end' : 'middle'}>{v > 0 ? `+${v}` : num(v)}</T>)}
      <T x={E - 2} y={y1 + 27} a="end">lead over stroke directions, points</T></g>; }}
  </Canvas><Key items={[{ ...looks['linear map'] }, { ...looks['8 passes'] }, { name: 'thin strokes: single worlds', line: true, c: ink.line }]} /></Figure>;
}

/* Invented scores for the museum case of section 8. */
export const candidates = [['A: flowers', 0.97, null, [0.975, 0.985, 0.99]], ['B: animals', 0.70, null, [0.69, 0.72, 0.73]], ['C: moths', 0.28, null, [0.46, 0.55, 0.67]]];
export function CandidatesFigure() {
  return <Figure id="candidates"><Canvas label={`Three possible charts on a scale from 0 to 100%, with invented scores. ${candidates.map(([name, floor, , known]) => `${name}: the rule that learned nothing gets ${percent(floor)}, three known methods get ${known.map(v => percent(v)).join(', ')}`).join('. ')}. Guessing gets 10%.`} height={146} max={340}>
    {E => { const b = plot({ x0: 6, x1: E - 8, y0: 0, y1: 1, xs: [0, 1], ys: [0, 1] }); return <g>
      <L plain c={ink.muted} dash="2 4" sw={2} p={[[b.x(0.1), 4], [b.x(0.1), 112]]} />
      {candidates.map(([name, floor, , known], i) => { const y = 26 + i * 37; return <g key={name}><T x={b.x(0.1) + 6} y={y - 10} a="start" c={ink.text}>{name}</T><L plain c={ink.axis} p={[[b.x(0), y], [b.x(1), y]]} />
        {known.map(v => <Mark key={v} x={b.x(v)} y={y - 5} shape="square" size={3.4} hollow c={ink.network} />)}<Mark x={b.x(floor)} y={y + 6} shape="triangle" size={3.8} c={ink.strokes} /></g>; })}
      {[0, 0.5, 1].map(v => <T key={v} x={b.x(v)} a={v === 0 ? 'start' : v === 1 ? 'end' : 'middle'} y={125}>{percent(v)}</T>)}<T x={E / 2} y={138}>invented scores, 10 ways</T></g>; }}
  </Canvas><Key items={[{ name: 'rule that learned nothing', shape: 'triangle', c: ink.strokes }, { name: 'known methods', shape: 'square', hollow: true, c: ink.network }, { name: 'guessing', line: true, dash: '2 4', c: ink.muted }]} /></Figure>;
}
