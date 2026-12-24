import { C, Canvas, Figure, Img, Key, L, Mark, R, T, Tc, ink } from './ClipShared.jsx';
import { cosines, gap, photos } from '../../../data/clip-results.js';
import { countAnswers, probeAnswers, matchRates, shotCurve, zeroShotDigits } from '../../../data/clip-tables.js';

/* Drawings of the CLIP lesson, in reading order. Every plotted value comes from a run of the lesson's programs,
 * except in the robustness sketch, which says that it is a sketch. */

export const photoFile = i => `/learn-code/clip/photos/${photos[i].file}.jpg`;
const PLAIN = 'a photo of {}';
/** A word in a box, as wide as the word. */
const chip = word => 6.2 * word.length + 10;
function Words({ x, y, words, c, shared = [] }) {
  let at = x;
  return <g>{words.map((word, i) => { const w = chip(word), left = at, on = shared.includes(i); at += w + 3;
    return <g key={i}><R x={left} y={y} w={w} h={17} c={c} sw={on ? 2.4 : 1} fill={on ? '#4a3b17' : ink.fill} /><T x={left + w / 2} y={y + 12} c={ink.text}>{word}</T></g>; })}</g>;
}

/* ------------------------------------------------------------ section 1 */

export function TargetsFigure() {
  return <Figure id="clp-targets">
    <Canvas label="One photograph of a cat and two kinds of target. As a class number: a row of numbered slots, of which only slot 281 is on. The slots have no relation to each other. As a caption: a photo of a cat, drawn as five words. The words a photo of a also occur in the caption of a horse, and the word cat also occurs in a cat on a chair." height={250} max={330}>
      {() => <g>
        <Img x={0} y={4} w={70} href={photoFile(0)} c={ink.picture} />
        <T x={82} y={14} a="start" c={ink.muted}>target: a class number</T>
        {['280', '281', '282', '283'].map((n, i) => <g key={n}><R x={82 + i * 32} y={22} w={28} h={18} r={0} c={i === 1 ? ink.match : ink.line} sw={i === 1 ? 2.4 : 1} fill={i === 1 ? '#40364d' : ink.fill} /><T x={96 + i * 32} y={35} c={i === 1 ? ink.text : ink.muted}>{n}</T></g>)}
        <T x={216} y={35} c={ink.muted}>…</T>
        <T x={82} y={58} a="start" c={ink.muted}>its neighbours share</T><T x={82} y={71} a="start" c={ink.muted}>nothing with it</T>
        <T x={0} y={102} a="start" c={ink.caption}>target: a caption</T>
        <Words x={0} y={110} words={['a', 'photo', 'of', 'a', 'cat']} c={ink.caption} shared={[0, 1, 2, 3, 4]} />
        <T x={0} y={150} a="start" c={ink.muted}>captions of other pictures</T>
        <Words x={0} y={158} words={['a', 'photo', 'of', 'a', 'horse']} c={ink.caption} shared={[0, 1, 2, 3]} />
        <Words x={0} y={181} words={['a', 'cat', 'on', 'a', 'chair']} c={ink.caption} shared={[0, 1]} />
        <Words x={0} y={204} words={['cup', 'of', 'coffee']} c={ink.caption} shared={[1]} />
        <T x={0} y={242} a="start" c={ink.muted}>bright: a word from the first caption</T>
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function MatchFigure() {
  const list = ['grass', 'a photo of a cat', 'a red motorcycle'];
  return <Figure id="clp-match">
    <Canvas label="Two tasks for the same photograph of a cat. Write the caption: several sentences would all be right, such as a tabby cat up close, my cat this morning and green eyes and whiskers, but only the one that came with the picture counts. Match the caption: choose among grass, a photo of a cat and a red motorcycle." height={212} max={330}>
      {E => <g>
        <Img x={0} y={70} w={62} href={photoFile(0)} c={ink.picture} />
        <L c={ink.line} p={[[64, 86], [80, 62]]} /><L c={ink.line} p={[[64, 116], [80, 142]]} />
        <T x={84} y={12} a="start" c={ink.bad}>write it, word by word</T>
        {['“a tabby cat up close”', '“my cat this morning”', '“green eyes, whiskers”'].map((s, i) => <T key={s} x={84} y={32 + 17 * i} a="start" c={ink.text}>{s}</T>)}
        <T x={84} y={86} a="start" c={ink.muted}>all fit, one is scored</T>
        <T x={84} y={122} a="start" c={ink.match}>pick it from a list</T>
        {list.map((s, i) => <g key={s}><R x={84} y={130 + 24 * i} w={Math.min(E - 84, 150)} h={19} c={i === 1 ? ink.match : ink.line} sw={i === 1 ? 2.4 : 1} fill={i === 1 ? '#40364d' : ink.fill} /><T x={90} y={143.5 + 24 * i} a="start" c={i === 1 ? ink.text : ink.neutral}>{s}</T></g>)}
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

function Strip({ x, y, w = 9, n = 9, c, seed }) {
  return <g>{Array.from({ length: n }, (_, i) => <R key={i} x={x} y={y + i * 6} w={w} h={6} r={0} sw={0.7} c={ink.ground} fill={c} o={0.25 + 0.75 * Math.abs(Math.sin(seed + 2.3 * i))} />)}</g>;
}

export function AnatomyFigure() {
  return <Figure id="clp-anatomy">
    <Canvas label="The two encoders. Upper path: a photograph of 224 by 224 pixels is cut into 7 by 7 patches. These 49 patches and one class token go through 12 transformer layers, 768 numbers each. The class token's state is multiplied by a matrix and becomes 512 numbers, then is scaled to length 1. Lower path: the caption a photo of a cat between a start and an end token goes through 12 layers of 512 numbers, each token seeing only itself and the tokens before it. The end token's state is multiplied by a matrix and becomes 512 numbers of length 1. The dot product of the two vectors is the cosine, 0.29 for this pair." height={346} max={330}>
      {E => { const p = 84, k = p / 7, xs = 116, xv = E - 14, mid = (xs + xv) / 2 + 2;
        return <g>
          <T x={0} y={11} a="start" c={ink.picture}>picture encoder</T>
          <Img x={0} y={18} w={p} href={photoFile(0)} c={ink.picture} />
          {[1, 2, 3, 4, 5, 6].map(i => <g key={i}><L plain sw={0.9} c="#0a0a0a" p={[[i * k, 18], [i * k, 18 + p]]} /><L plain sw={0.9} c="#0a0a0a" p={[[0, 18 + i * k], [p, 18 + i * k]]} /></g>)}
          <T x={0} y={116} a="start" c={ink.muted}>49 patches</T><T x={0} y={129} a="start" c={ink.muted}>+ class token</T>
          <L c={ink.picture} p={[[88, 60], [xs - 3, 60]]} />
          {[0, 1, 2].map(i => <R key={i} x={xs + 4 * i} y={26 + 3 * i} w={mid - xs - 8} h={60} c={ink.picture} fill="#122a30" sw={1.2} />)}
          <T x={(xs + mid) / 2} y={57} c={ink.text}>12</T><T x={(xs + mid) / 2} y={70} c={ink.text}>layers</T>
          <T x={(xs + mid) / 2} y={108} c={ink.muted}>768 wide</T>
          <L c={ink.picture} p={[[mid + 5, 60], [xv - 4, 60]]} />
          <T x={(mid + xv) / 2} y={50} c={ink.muted}>class</T>
          <Strip x={xv} y={33} c={ink.picture} seed={1} />
          <T x={E} y={22} a="end" c={ink.picture}>512</T>

          <T x={0} y={196} a="start" c={ink.caption}>caption encoder</T>
          {['start', 'a photo', 'of a cat', 'end'].map((w, i) => <g key={w}><R x={0} y={204 + 21 * i} w={p} h={17} c={ink.caption} sw={i === 3 ? 2.4 : 1} fill={i === 3 ? '#4a3b17' : ink.fill} /><T x={p / 2} y={216 + 21 * i} c={ink.text}>{w}</T></g>)}
          <L c={ink.caption} p={[[88, 246], [xs - 3, 246]]} />
          {[0, 1, 2].map(i => <R key={i} x={xs + 4 * i} y={212 + 3 * i} w={mid - xs - 8} h={60} c={ink.caption} fill="#2e2610" sw={1.2} />)}
          <T x={(xs + mid) / 2} y={243} c={ink.text}>12</T><T x={(xs + mid) / 2} y={256} c={ink.text}>layers</T>
          <T x={(xs + mid) / 2} y={294} c={ink.muted}>512 wide</T>
          <L c={ink.caption} p={[[mid + 5, 246], [xv - 4, 246]]} />
          <T x={(mid + xv) / 2} y={236} c={ink.muted}>end</T>
          <Strip x={xv} y={219} c={ink.caption} seed={2} />
          <T x={E} y={284} a="end" c={ink.caption}>512</T>

          <L c={ink.match} p={[[xv + 4.5, 90], [xv + 4.5, 140]]} /><L c={ink.match} p={[[xv + 4.5, 215], [xv + 4.5, 172]]} />
          <R x={E - 112} y={143} w={112} h={26} c={ink.match} sw={2} fill="#40364d" /><T x={E - 56} y={160} c={ink.text}>{`cosine ${cosines[PLAIN][0][0].toFixed(2)}`}</T>
          <T x={0} y={322} a="start" c={ink.muted}>a caption token sees only itself</T><T x={0} y={336} a="start" c={ink.muted}>and the tokens before it</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

export function GapFigure() {
  const rows = [['photo, its own caption', gap.own, ink.match], ['photo, another caption', gap.other, ink.base], ['two different photos', gap.photos, ink.picture], ['two different captions', gap.captions, ink.caption]];
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  return <Figure id="clp-gap">
    <Canvas label={`Cosines between vectors, one dot per pair. ${rows.map(([name, v]) => `${name}: ${Math.min(...v).toFixed(2)} to ${Math.max(...v).toFixed(2)}, mean ${mean(v).toFixed(2)}`).join('. ')}.`} height={rows.length * 36 + 22} max={360}>
      {E => { const x = v => 8 + v * (E - 16), bottom = rows.length * 36 + 2;
        return <g>
          {rows.map(([name, v, c], i) => { const y = i * 36 + 25; return <g key={name}>
            <Tc x={0} y={y - 11} a="start" c={c} hi={E}>{`${name}: ${mean(v).toFixed(2)}`}</Tc>
            <L plain c="#2b2824" sw={1} p={[[x(0), y], [x(1), y]]} />
            {v.map((d, j) => <C key={j} x={x(d)} y={y} r={2} c={c} fill={ink.ground} sw={1.1} />)}
            <L plain c={c} sw={2.6} p={[[x(mean(v)), y - 6], [x(mean(v)), y + 6]]} /></g>; })}
          {[0, 0.5, 1].map(v => <T key={v} x={x(v)} y={bottom + 15} c={ink.muted}>{v}</T>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one pair', shape: 'circle', hollow: true, c: ink.neutral }, { name: 'mean, printed beside the name', line: true, c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

/** Shares of one photo's row at a scale, sorted. */
function ranked(i, scale) {
  const row = cosines[PLAIN][i].slice(0, photos.length), top = Math.max(...row), e = row.map(v => Math.exp(scale * (v - top))), sum = e.reduce((a, b) => a + b, 0);
  return row.map((v, j) => ({ j, v, p: e[j] / sum })).sort((a, b) => b.v - a.v);
}
const share = p => (p >= 0.0005 ? p.toFixed(3) : '< 0.001');

export function NearMissFigure() {
  const i = photos.findIndex(p => p.file === 'grass'), rows = ranked(i, 100);
  return <Figure id="clp-near">
    <Canvas label={`The grass photograph and the nine captions, sorted by cosine, with their softmax shares at scale 100. ${rows.map(r => `${photos[r.j].name}: ${r.v.toFixed(3)}, share ${share(r.p)}`).join('. ')}.`} height={rows.length * 20 + 22} max={360}>
      {E => <g>
        <Img x={0} y={20} w={56} href={photoFile(i)} c={ink.picture} />
        <T x={E} y={11} a="end" c={ink.match}>share</T>
        {rows.map((r, n) => { const y = 20 + n * 20, own = r.j === i, x = 66, w = E - x - 48;
          return <g key={r.j}><R x={x} y={y + 1} w={w * r.p} h={15} r={0} sw={0} c="none" fill={own ? '#6b5590' : '#7a3f36'} />
            <T x={x + 3} y={y + 12} a="start" c={own ? ink.text : ink.neutral}>{photos[r.j].name}</T><T x={E} y={y + 12} a="end" c={own ? ink.match : ink.neutral}>{share(r.p)}</T></g>; })}
      </g>}
    </Canvas>
    <Key items={[{ name: 'its own caption', shape: 'square', c: '#6b5590' }, { name: 'captions of other photos', shape: 'square', c: '#7a3f36' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function ClassifierFigure() {
  const show = [0, 5, 7], k = 13;
  return <Figure id="clp-classifier">
    <Canvas label={`Sentences as a classifier. The vectors of three sentences, a photo of a cat, a photo of a horse and a photo of grass, are stacked as the rows of a matrix. Multiplied by the vector of the cat photograph they give three scores: ${show.map(j => cosines[PLAIN][0][j].toFixed(2)).join(', ')}.`} height={154} max={330}>
      {E => { const x0 = 62, cols = 7;
        return <g>
          <T x={x0 + cols * k / 2} y={11} c={ink.caption}>sentences</T>
          {show.map((j, r) => <g key={j}><T x={x0 - 6} y={34 + r * 26} a="end" c={ink.caption}>{photos[j].short}</T>
            {Array.from({ length: cols }, (_, c) => <R key={c} x={x0 + c * k} y={20 + r * 26} w={k} h={20} r={0} sw={0.8} c={ink.ground} fill={ink.caption} o={0.2 + 0.7 * Math.abs(Math.sin(1.7 * c + 4 * r + 1))} />)}</g>)}
          <T x={x0 + cols * k + 9} y={61} c={ink.text}>×</T>
          <Strip x={x0 + cols * k + 18} y={30} c={ink.picture} seed={1} w={12} />
          <T x={x0 + cols * k + 24} y={98} c={ink.picture}>photo</T>
          <T x={x0 + cols * k + 40} y={61} c={ink.text}>=</T>
          {show.map((j, r) => <T key={j} x={x0 + cols * k + 62} y={34 + r * 26} c={r ? ink.neutral : ink.match} b={!r}>{cosines[PLAIN][0][j].toFixed(2)}</T>)}
          <T x={0} y={126} a="start" c={ink.muted}>K rows of 512 numbers, one per</T><T x={0} y={140} a="start" c={ink.muted}>class. A new class is a new row.</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function ShotsFigure() {
  const rows = shotCurve, n = rows.length;
  return <Figure id="clp-shots">
    <Canvas label={`Accuracy on 797 test digits against the number of labelled digits per class. ${rows.map(r => `${r.shots}: CLIP vectors ${r.clip[0].toFixed(3)}, raw pixels ${r.pixels[0].toFixed(3)}`).join('. ')}. Zero-shot, without labels: ${zeroShotDigits.toFixed(3)}. Guessing: 0.1.`} height={214} max={360}>
      {E => { const x0 = 26, x = i => x0 + 14 + i * (E - x0 - 24) / (n - 1), y = v => 182 - 170 * v;
        return <g>
          {[0, 0.5, 1].map(v => <g key={v}><T x={x0 - 6} y={y(v) + 3.6} a="end" c={ink.muted}>{v}</T><L plain c="#2b2824" sw={1} p={[[x0, y(v)], [E, y(v)]]} /></g>)}
          <L plain c={ink.caption} sw={2.2} dash="6 4" p={[[x0, y(zeroShotDigits)], [E, y(zeroShotDigits)]]} />
          <L plain c={ink.base} sw={1.4} dash="2 4" p={[[x0, y(0.1)], [E, y(0.1)]]} />
          {[['pixels', ink.base, 'square'], ['clip', ink.picture, 'circle']].map(([key, c, shape]) => <g key={key}>
            <L plain c={c} sw={2} p={rows.map((r, i) => [x(i), y(r[key][0])])} />
            {rows.map((r, i) => <g key={i}><L plain c={c} sw={1.4} p={[[x(i), y(r[key][0] - r[key][1])], [x(i), y(r[key][0] + r[key][1])]]} /><Mark x={x(i)} y={y(r[key][0])} c={c} shape={shape} size={2.8} /></g>)}</g>)}
          {rows.map((r, i) => <T key={r.shots} x={x(i)} y={196} c={ink.muted}>{r.shots}</T>)}
          <T x={(x0 + E) / 2} y={210} c={ink.muted}>labelled digits per class</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'probe on CLIP vectors', shape: 'circle', c: ink.picture }, { name: 'probe on raw pixels', shape: 'square', c: ink.base }, { name: `zero-shot, no labels: ${zeroShotDigits.toFixed(3)}`, line: true, dash: '6 4', c: ink.caption }, { name: 'guessing: 0.1', line: true, dash: '2 4', c: ink.base }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function RobustnessFigure() {
  return <Figure id="clp-robustness">
    <Canvas label="A sketch, not measured data. Each dot is a model: accuracy on the usual test set across, accuracy on a shifted test set up. Ordinary models lie along a rising line that stays under the diagonal of equal accuracy. One model lies above the line. Its vertical distance from the line is its effective robustness." height={E => Math.min(E, 260) + 6} max={300}>
      {E => { const s = Math.min(E, 260) - 34, x = v => 28 + v * s, y = v => 6 + (1 - v) * s, line = v => 0.78 * v - 0.12, m = [0.72, 0.68];
        return <g>
          <L plain c={ink.axis} p={[[x(0), y(1)], [x(0), y(0)], [x(1), y(0)]]} />
          <L plain c={ink.muted} sw={1.2} dash="3 4" p={[[x(0), y(0)], [x(1), y(1)]]} />
          <L plain c={ink.base} sw={2} p={[[x(0.2), y(line(0.2))], [x(1), y(line(1))]]} />
          {[[0.32, 0.02], [0.42, -0.02], [0.5, 0.015], [0.6, -0.015], [0.66, 0.02], [0.8, -0.02], [0.88, 0.012], [0.94, -0.01]].map(([a, d]) => <C key={a} x={x(a)} y={y(line(a) + d)} r={2.8} c={ink.base} fill={ink.ground} />)}
          <L c={ink.match} sw={2.4} p={[[x(m[0]), y(line(m[0]))], [x(m[0]), y(m[1]) + 5]]} />
          <Mark x={x(m[0])} y={y(m[1])} c={ink.match} shape="diamond" size={4} />
          <T x={x(0.5)} y={s + 22} c={ink.muted}>usual test accuracy</T>
          <T x={x(0) + 5} y={16} a="start" c={ink.muted}>shifted test</T><T x={x(0) + 5} y={29} a="start" c={ink.muted}>accuracy</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'ordinary models and the line through them', shape: 'circle', hollow: true, c: ink.base }, { name: 'a model above the line', shape: 'diamond', c: ink.match }, { name: 'arrow: its effective robustness', line: true, c: ink.match }, { name: 'dashed: equal accuracy on both', line: true, dash: '3 4', c: ink.muted }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function CountFigure() {
  const tables = [['the caption that won', countAnswers], ['the probe’s answer', probeAnswers]];
  const tell = rows => rows.map((row, i) => `True ${i + 1}: ${row.map((v, j) => (v ? `${v} answered ${j + 1}` : '')).filter(Boolean).join(', ')}`).join('. ');
  return <Figure id="clp-count">
    <Canvas label={`Two tables of answers for 720 drawn pictures, 120 for each true count from 1 to 6. ${tables.map(([name, rows]) => `${name}. ${tell(rows)}.`).join(' ')}`} height={388} max={300}>
      {E => { const w = (E - 24) / 6;
        return <g>{tables.map(([name, rows], t) => <g key={name}>
          <T x={24 + 3 * w} y={200 * t + 12} c={t ? ink.picture : ink.caption}>{name}</T>
          {rows.map((row, i) => <g key={i}><T x={24 + (i + 0.5) * w} y={200 * t + 29} c={ink.neutral}>{i + 1}</T><T x={8} y={200 * t + 51 + 24 * i} c={ink.neutral}>{i + 1}</T>
            {row.map((v, j) => <g key={j}><R x={24 + j * w} y={200 * t + 36 + 24 * i} w={w} h={24} r={0} c="#2b2824" sw={1} fill={ink.match} o={0.75 * v / 120} /><T x={24 + (j + 0.5) * w} y={200 * t + 51 + 24 * i} c={v ? ink.text : ink.muted}>{v}</T></g>)}</g>)}
          {rows.map((row, i) => <R key={i} x={24 + i * w} y={200 * t + 36 + 24 * i} w={w} h={24} r={0} c={ink.match} sw={2.2} />)}
        </g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'rows: true number of circles', shape: 'square', c: ink.neutral }, { name: 'columns: the number answered', shape: 'square', c: ink.neutral }, { name: 'outlined: correct', shape: 'square', hollow: true, c: ink.match }]} />
  </Figure>;
}

export function ExchangeFigure() {
  return <Figure id="clp-exchange">
    <Canvas label="A drawn scene: a red circle to the left of a blue square. Four captions compared with the true one: one wrong colour, a green circle; one wrong shape, a triangle; colours exchanged, a blue circle left of a red square; sides exchanged, a blue square left of a red circle." height={204} max={330}>
      {() => <g>
        <R x={0} y={2} w={104} h={62} r={0} fill="#ffffff" c={ink.picture} /><C x={30} y={34} r={16} c="none" fill="#e02020" /><R x={60} y={20} w={28} h={28} r={0} c="none" fill="#2040e0" />
        <T x={114} y={22} a="start" c={ink.match}>true caption</T><T x={114} y={38} a="start" c={ink.text}>red circle,</T><T x={114} y={52} a="start" c={ink.text}>blue square</T>
        {[['one wrong colour', 'green circle, blue square'], ['one wrong shape', 'red triangle, blue square'], ['colours exchanged', 'blue circle, red square'], ['sides exchanged', 'blue square, red circle']].map(([name, words], i) => <g key={name}>
          <T x={0} y={86 + 31 * i} a="start" c={ink.bad}>{name}</T><T x={8} y={100 + 31 * i} a="start" c={ink.neutral}>{words}</T></g>)}
      </g>}
    </Canvas>
  </Figure>;
}

export function MatchRateFigure() {
  return <Figure id="clp-rates">
    <Canvas label={`How often the true caption wins against a changed one, three draws of 600 scenes. ${matchRates.map(r => `${r.name}: caption score ${r.score.map(v => v.toFixed(3)).join(', ')}${r.learned ? `; learned match ${r.learned.map(v => v.toFixed(3)).join(', ')}` : ''}`).join('. ')}. Guessing gives 0.5.`} height={matchRates.length * 40 + 24} max={360}>
      {E => { const x = v => 6 + (v - 0.4) / 0.6 * (E - 18), bottom = matchRates.length * 40 + 4;
        return <g>
          <L plain c={ink.base} sw={1.4} dash="2 4" p={[[x(0.5), 16], [x(0.5), bottom]]} />
          {matchRates.map((r, i) => { const y = 40 * i + 28; return <g key={r.name}>
            <L plain c="#2b2824" sw={1} p={[[x(0.4), y], [x(1), y]]} />
            {r.score.map((v, j) => <Mark key={j} x={x(v)} y={y} c={ink.caption} size={3} />)}
            {r.learned && r.learned.map((v, j) => <Mark key={j} x={x(v)} y={y} c={ink.picture} shape="diamond" size={3} />)}
            <Tc x={x(0.53)} y={y - 9} a="start" c={ink.neutral} hi={E}>{r.name}</Tc></g>; })}
          {[0.5, 0.75, 1].map(v => <T key={v} x={x(v)} y={bottom + 15} c={ink.muted}>{v}</T>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'caption score', shape: 'circle', c: ink.caption }, { name: 'learned match, same vectors', shape: 'diamond', c: ink.picture }, { name: 'guessing: 0.5', line: true, dash: '2 4', c: ink.base }]} />
  </Figure>;
}
