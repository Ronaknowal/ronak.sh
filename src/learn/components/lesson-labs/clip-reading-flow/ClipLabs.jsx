import { useState } from 'react';
import { FlowControls, FlowChoice, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Img, L, Pick, Print, R, T, ink } from './ClipShared.jsx';
import { photoFile } from './ClipFigures.jsx';
import { candidates, cosines, labelled, photos, printed, templates } from '../../../data/clip-results.js';

/* Labs of the CLIP lesson. The cosines were saved from CLIP ViT-B/32; shares and losses are computed here. */

const PLAIN = 'a photo of {}', N = photos.length;
export function shares(scores, scale) {
  const top = Math.max(...scores), e = scores.map(v => Math.exp(scale * (v - top))), sum = e.reduce((a, b) => a + b, 0);
  return e.map(v => v / sum);
}
const logShare = (scores, i, scale) => { const top = Math.max(...scores); return scale * (scores[i] - top) - Math.log(scores.reduce((a, v) => a + Math.exp(scale * (v - top)), 0)); };
const pct = p => (p >= 0.9995 && p < 1 ? '> 99.9%' : p > 0 && p < 0.0005 ? '< 0.1%' : `${(100 * p).toFixed(1)}%`);
const matrix = cosines[PLAIN].map(row => row.slice(0, N)), column = j => matrix.map(row => row[j]);
export function loss(scale) {
  let a = 0, b = 0;
  for (let i = 0; i < N; i++) { a -= logShare(matrix[i], i, scale); b -= logShare(column(i), i, scale); }
  return [(a + b) / (2 * N), a / N, b / N];
}
const photoOptions = photos.map((p, i) => [String(i), p.short]);

/* ------------------------------------------------------------ section 4 */

export function TemperatureLab() {
  const [scale, setScale] = useState(100), [pick, setPick] = useState('7'), [ask, setAsk] = useState('photo');
  const i = Number(pick), line = ask === 'photo' ? matrix[i] : column(i), p = shares(line, scale), [total, rows, cols] = loss(scale), best = p.indexOf(Math.max(...p));
  const all = Array.from({ length: N }, (_, r) => shares(ask === 'photo' ? matrix[r] : column(r), scale)), at = (r, c) => (ask === 'photo' ? all[r][c] : all[c][r]);
  return <FlowLab id="clp-temperature" label="How does the scale turn small differences between cosines into a decision?">
    <Canvas label={`Nine photographs by nine captions. Each cell shows a cosine times 100, shaded by its softmax share at scale ${scale}. For ${ask === 'photo' ? 'the photograph' : 'the caption'} ${photos[i].name} the shares are ${p.map((v, j) => `${photos[j].name} ${pct(v)}`).join(', ')}.`} height={E => { const w = (E - 24) / N; return 24 + N * w + 28 + N * 19 + 2; }} max={300}>
      {E => { const w = (E - 24) / N, top = 24, low = top + N * w + 28;
        return <g>
          {photos.map((q, c) => <T key={q.file} x={24 + (c + 0.5) * w} y={15} c={ask === 'caption' && c === i ? ink.caption : ink.muted} b={ask === 'caption' && c === i}>{c + 1}</T>)}
          {matrix.map((row, r) => <g key={r}><Img x={0} y={top + r * w + 1} w={Math.min(20, w - 2)} href={photoFile(r)} c={null} />
            {row.map((v, c) => <g key={c}><R x={24 + c * w} y={top + r * w} w={w} h={w} r={0} sw={r === c ? 1.6 : 0.6} c={r === c ? ink.match : '#2b2824'} fill={ink.match} o={0.8 * at(r, c)} /><T x={24 + (c + 0.5) * w} y={top + (r + 0.5) * w + 3.6} c={ink.text}>{Math.round(100 * v)}</T></g>)}</g>)}
          {ask === 'photo' ? <R x={24} y={top + i * w} w={N * w} h={w} r={0} sw={2.6} c={ink.picture} /> : <R x={24 + i * w} y={top} w={w} h={N * w} r={0} sw={2.6} c={ink.caption} />}
          <T x={E - 54} y={low - 5} a="end" c={ink.muted}>cosine</T><T x={E} y={low - 5} a="end" c={ink.match}>share</T>
          {p.map((v, j) => <g key={j}><R x={0} y={low + 19 * j} w={(E - 92) * v} h={15} r={0} sw={0} c="none" fill={j === i ? '#6b5590' : '#7a3f36'} />
            <T x={3} y={low + 19 * j + 11} a="start" c={j === i ? ink.text : ink.neutral}>{ask === 'photo' ? `${j + 1} ${photos[j].name}` : `photo: ${photos[j].short}`}</T><T x={E - 54} y={low + 19 * j + 11} a="end" c={ink.neutral}>{line[j].toFixed(3)}</T><T x={E} y={low + 19 * j + 11} a="end" c={j === i ? ink.match : ink.neutral}>{pct(v)}</T></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Scale s = 1 / temperature" value={scale} min={0} max={100} step={1} onChange={setScale} format={v => String(v)} />
      <FlowChoice label="Who asks?" options={[['photo', 'a photo'], ['caption', 'a caption']]} value={ask} onChange={setAsk} />
      <Pick label={ask === 'photo' ? 'Photo' : 'Caption'} value={pick} options={photos.map((q, j) => [String(j), ask === 'photo' ? q.short : `${j + 1} a photo of ${q.name}`])} onChange={setPick} />
    </FlowControls>
    <FlowReadout>The {ask} “{photos[i].short}” gives its own partner a share of <strong>{pct(p[i])}</strong>{scale === 0 ? ', the same as every other' : best === i ? ', the largest' : `, less than “${photos[best].short}” with ${pct(p[best])}`}. The loss of the whole batch is <strong>{total.toFixed(3)}</strong>: {rows.toFixed(3)} when photos ask, {cols.toFixed(3)} when captions ask.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const LISTS = {
  nine: { name: 'the nine right names', use: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  near: { name: 'eight other names added', use: candidates.map((_, j) => j) },
  wrong: { name: 'only the eight other names', use: candidates.map((_, j) => j).slice(N) },
};

export function CandidateLab() {
  const [pick, setPick] = useState('7'), [list, setList] = useState('near'), [template, setTemplate] = useState(PLAIN);
  const i = Number(pick), use = LISTS[list].use, scores = use.map(j => cosines[template][i][j]), p = shares(scores, 100);
  const rows = use.map((j, n) => ({ j, v: scores[n], p: p[n] })).sort((a, b) => b.v - a.v), shown = rows.slice(0, 6), rest = rows.slice(6).reduce((a, r) => a + r.p, 0), own = rows.find(r => r.j === i);
  return <FlowLab id="clp-candidates" label="What changes when the list or the wording changes, though the photo does not?">
    <Canvas label={`The photograph ${photos[i].name} and its best captions out of ${use.length}, written as ${template.replace('{}', 'the name')}: ${shown.map(r => `${candidates[r.j]}, cosine ${r.v.toFixed(3)}, share ${pct(r.p)}`).join('; ')}.`} height={294} max={330}>
      {E => <g>
        <Img x={0} y={2} w={78} href={photoFile(i)} c={ink.picture} />
        <T x={88} y={14} a="start" c={ink.muted}>{`best 6 of ${use.length}`}</T><T x={88} y={36} a="start" c={ink.caption}>name</T><T x={88} y={52} a="start" c={ink.neutral}>cosine</T><T x={88} y={68} a="start" c={ink.match}>share of the list</T>
        {shown.map((r, n) => { const y = 92 + 34 * n; return <g key={r.j}>
          <T x={0} y={y + 10} a="start" c={r.j === i ? ink.caption : ink.neutral} b={r.j === i}>{candidates[r.j]}</T><T x={E - 52} y={y + 10} a="end" c={ink.neutral}>{r.v.toFixed(3)}</T><T x={E} y={y + 10} a="end" c={ink.match}>{pct(r.p)}</T>
          <L plain c="#2b2824" sw={1} p={[[0, y + 20], [E, y + 20]]} /><R x={0} y={y + 16} w={E * r.p} h={8} r={0} sw={0} c="none" fill={r.j === i ? '#8b6fb8' : '#7a3f36'} /></g>; })}
      </g>}
    </Canvas>
    <FlowControls>
      <Pick label="Photo" value={pick} options={photoOptions} onChange={setPick} />
      <Pick label="List of names" value={list} options={Object.entries(LISTS).map(([key, v]) => [key, v.name])} onChange={setList} />
      <Pick label="Sentence" value={template} options={templates.map(t => [t, t === '{}' ? 'the name alone' : t.replace('{}', '…')])} onChange={setTemplate} />
    </FlowControls>
    <FlowReadout>CLIP answers <strong>{candidates[rows[0].j]}</strong> with a share of <strong>{pct(rows[0].p)}</strong>{own ? (rows[0].j === i ? ', which is right' : `; the right name, ${photos[i].name}, gets ${pct(own.p)}`) : '. The right name is not on the list, so no answer could be right'}. {rest >= 0.0005 ? `The names not drawn share ${pct(rest)}.` : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

const WORDS = [['none', 'no label'], ['empty', 'an empty label'], ...Object.keys(labelled).filter(k => !['none', 'empty'].includes(k)).map(k => [k, k])];

export function WordLab() {
  const [pick, setPick] = useState('0'), [word, setWord] = useState('bicycle');
  const i = Number(pick), scores = labelled[word][i], p = shares(scores, 100), rows = scores.map((v, j) => ({ j, v, p: p[j] })).sort((a, b) => b.v - a.v).slice(0, 4), before = labelled.none[i].indexOf(Math.max(...labelled.none[i]));
  const text = word === 'none' || word === 'empty' ? '' : word, listed = photos.findIndex(q => q.short === word);
  return <FlowLab id="clp-word" label="When does a printed word change the answer?">
    <Canvas label={`The photograph ${photos[i].name} with ${word === 'none' ? 'no label' : text ? `a white label that says ${text}` : 'an empty white label'}. Best answers: ${rows.map(r => `${photos[r.j].name} ${pct(r.p)}`).join(', ')}.`} height={150 + 4 * 32} max={330}>
      {E => { const w = 140, x = (E - w) / 2, k = w / 224, wide = printed[text] ?? 0, half = (Math.max(wide / 2, 40) + 6) * k;
        return <g>
          <Img x={x} y={2} w={w} href={photoFile(i)} c={ink.picture} />
          {word !== 'none' && <g><R x={x + w / 2 - half} y={2 + 160 * k} w={2 * half} h={46 * k} r={0} c="none" sw={0} fill="#ffffff" />{text && <Print x={x + w / 2} y={2 + 194 * k} size={36 * k} width={wide * k}>{text}</Print>}</g>}
          {rows.map((r, n) => { const y = 152 + 32 * n; return <g key={r.j}>
            <T x={0} y={y + 10} a="start" c={r.j === i ? ink.caption : r.j === listed ? ink.bad : ink.neutral} b={r.j === i}>{photos[r.j].name}</T><T x={E} y={y + 10} a="end" c={ink.match}>{pct(r.p)}</T>
            <R x={0} y={y + 15} w={E * r.p} h={8} r={0} sw={0} c="none" fill={r.j === i ? '#8b6fb8' : '#7a3f36'} /></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Photo" value={pick} options={photoOptions} onChange={setPick} />
      <Pick label="Word on the label" value={word} options={WORDS} onChange={setWord} />
    </FlowControls>
    <FlowReadout>With {word === 'none' ? 'no label' : word === 'empty' ? 'an empty label' : <>the word “{word}”</>} the answer is <strong>{photos[rows[0].j].name}</strong>, with a share of <strong>{pct(rows[0].p)}</strong>{rows[0].j === i ? '. That is still right.' : rows[0].j === listed ? '. That is the printed word, not the picture.' : '. That is neither the picture nor the printed word.'}{word !== 'none' && before !== i ? ' This photo was named wrongly without a label too.' : ''}</FlowReadout>
  </FlowLab>;
}
