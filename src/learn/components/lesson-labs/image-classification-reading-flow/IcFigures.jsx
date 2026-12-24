import { Bars } from './IcLabs.jsx';
import { Canvas, Figure, Img, Key, L, Mark, R, T, fixed, ink } from './IcShared.jsx';
import { KINDS, SIDE, softmax } from '../../../data/image-classification-model.js';
import { ANSWERS, CHANGED, DIGITS, GALLERY, HANDLE, LADDER, PICTURES, SHEET } from '../../../data/image-classification-results.js';

/* Static drawings of the image classification lesson, in reading order. Pictures come from the
 * programmes; every plotted number is read from image-classification-results.js. */

const href = '/learn-code/image-classification/page/figures.webp';
const cell = i => ({ href, size: [SHEET[0] * SIDE, SHEET[1] * SIDE], view: [(i % SHEET[0]) * SIDE, Math.floor(i / SHEET[0]) * SIDE, SIDE, SIDE] });
const Pic = ({ name, x, y, w, c }) => <Img x={x} y={y} w={w} h={w} {...cell(PICTURES[name])} c={c} />;
const axis = (at, y1, y2, ticks, format = v => fixed(v, 1)) => ticks.map(v => <g key={v}><L plain c={ink.axis} sw={0.8} p={[[at(v), y1], [at(v), y2]]} /><T x={at(v)} y={y2 + 12} c={ink.muted}>{format(v)}</T></g>);

/* ------------------------------------------------------------ opening */

export function OpeningFigure() {
  return <Figure id="imgc-opening">
    <Canvas label="Two rows of four generated pictures. The upper row shows one mug four times; in the last picture its handle is turned behind the body and cannot be seen. The lower row shows one tumbler four times." height={E => 2 * Math.min(88, (E - 18) / 4) + 40} max={390}>
      {E => { const w = Math.min(88, (E - 18) / 4), x0 = (E - 4 * w - 18) / 2;
        return <g>{['mug', 'tumbler'].map((kind, r) => <g key={kind}>
          <T x={x0} y={r * (w + 20) + 11} a="start" c={ink.text}>{`one ${kind}, four pictures`}</T>
          {[0, 1, 2, 3].map(i => <Pic key={i} name={`${kind}${i}`} x={x0 + i * (w + 6)} y={r * (w + 20) + 16} w={w} />)}</g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

const YES = z => 1 / (1 + Math.exp(-z));

export function AnswersFigure() {
  const one = softmax(ANSWERS), each = ANSWERS.map(YES);
  const panel = (title, note, p, x, y, w, all) => <g><T x={x} y={y + 9} a="start" c={ink.text} b>{title}</T><T x={x} y={y + 22} a="start" c={ink.muted}>{note}</T>
    {all ? <g>{KINDS.map((name, i) => { const on = p[i] > 0.5, c = on ? ink.test : ink.line; return <g key={name}>
      <T x={x + 46} y={y + 39 + i * 16} a="end" c={ink.muted}>{name}</T><R x={x + 50} y={y + 30 + i * 16} w={w - 78} h={11} r={0} sw={0.8} c={ink.axis} />
      <R x={x + 50} y={y + 30 + i * 16} w={(w - 78) * p[i]} h={11} r={0} sw={1} c={c} fill={c} o={on ? 0.75 : 0.35} /><T x={x + w} y={y + 39 + i * 16} a="end" c={on ? ink.text : ink.muted}>{fixed(p[i], 2)}</T></g>; })}</g>
      : <Bars x={x} y={y + 30} w={w} names={KINDS} p={p} />}</g>;
  return <Figure id="imgc-answers">
    <Canvas label={`A picture with a mug and a bowl, and the same five scores turned into two kinds of answer. One name out of five: ${KINDS.map((n, i) => `${n} ${fixed(one[i], 2)}`).join(', ')}, adding up to 1. Yes or no for each name: ${KINDS.map((n, i) => `${n} ${fixed(each[i], 2)}`).join(', ')}; two of them are above one half.`} height={E => (E >= 380 ? 222 : 330)} max={420}>
      {E => { const wide = E >= 380, w = wide ? E / 2 - 10 : E, s = 94;
        return <g><Pic name="both" x={(E - s) / 2} y={0} w={s} />
          {panel('one name out of five', 'the shares add up to 1', one, 0, s + 10, w)}
          {panel('yes or no for each', 'each from 0 to 1 by itself', each, wide ? E / 2 + 10 : 0, wide ? s + 10 : s + 124, w, true)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

const BY_PICTURE = new Set([1, 3, 6, 8, 13, 18, 20, 23, 24, 30, 33, 36, 39, 41, 44, 45]);

export function SplitFigure() {
  const grid = (title, out, x, y, k) => <g><T x={x} y={y + 9} a="start" c={ink.text}>{title}</T>
    {Array.from({ length: 48 }, (_, i) => { const held = out(i); return <R key={i} x={x + (i % 8) * k + 1} y={y + 16 + Math.floor(i / 8) * k} w={k - 3} h={k - 3} r={1} sw={1.4} c={held ? ink.test : ink.train} fill={held ? ink.test : '#4a3c1c'} o={held ? 0.85 : 1} />; })}</g>;
  return <Figure id="imgc-line">
    <Canvas label="Six objects in rows, eight pictures of each in columns, split twice. Split by picture, the held-out third is scattered and every object has pictures on both sides. Split by object, two whole rows are held out, again a third of the pictures, and no object is on both sides." height={E => 6 * Math.min(19, (E - 24) / 16) + 22} max={360}>
      {E => { const k = Math.min(19, (E - 24) / 16), x2 = E - 8 * k; return <g>{grid('by picture', i => BY_PICTURE.has(i), 0, 0, k)}{grid('by object', i => i >= 32 && i < 40 || i < 8, x2, 0, k)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'training picture', shape: 'square', c: ink.train }, { name: 'held-out picture', shape: 'square', c: ink.test }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function SeesFigure() {
  const rows = [['mug', 'a mug'], ['bottle', 'a bottle in the same colours']];
  return <Figure id="imgc-sees">
    <Canvas label="A mug and a bottle with the same glaze on the same surface, each shown three ways. As a picture they are easy to tell apart. As 16 by 16 pixels the outline is coarse but the two still differ. As a strip of sorted colours, which is all a colour histogram keeps, they look almost the same." height={E => 2 * Math.min(84, (E - 16) / 3) + 58} max={330}>
      {E => { const w = Math.min(84, (E - 16) / 3), x0 = (E - 3 * w - 16) / 2;
        return <g>{['picture', '16 × 16', 'colours'].map((t, i) => <T key={t} x={x0 + i * (w + 8) + w / 2} y={10} c={ink.neutral}>{t}</T>)}
          {rows.map(([name, text], r) => <g key={name}>{['', '-small', '-colours'].map((part, i) => <Pic key={part} name={`same-${name}${part}`} x={x0 + i * (w + 8)} y={16 + r * (w + 20)} w={w} />)}
            <T x={x0} y={16 + r * (w + 20) + w + 13} a="start" c={ink.muted}>{text}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function ShapesFigure() {
  const steps = [['64 × 64', '3', 64], ['32 × 32', '16', 32], ['16 × 16', '32', 16], ['8 × 8', '64', 8], ['4 × 4', '64', 4]];
  return <Figure id="imgc-shapes">
    <Canvas label="The small network, top to bottom. The picture is 64 by 64 with 3 numbers per place. Four blocks each halve the height and width: 32 by 32 with 16 numbers per place, 16 by 16 with 32, 8 by 8 with 64, 4 by 4 with 64. Those 1,024 numbers go into one linear layer that gives five scores." height={214} max={300}>
      {E => <g>
        <T x={62} y={11} c={ink.neutral}>places</T><T x={E - 60} y={11} c={ink.neutral}>numbers at each</T>
        {steps.map(([size, depth, n], i) => <g key={size}>
          <T x={62} y={i * 34 + 32} c={ink.text}>{size}</T><R x={4} y={i * 34 + 28 - n * 0.2} w={n * 0.4 + 1} h={n * 0.4 + 1} r={0} c={ink.test} fill={ink.test} o={0.25} />
          <T x={E - 60} y={i * 34 + 32} c={ink.text}>{depth}</T>
          <L c={ink.line} p={[[62, i * 34 + 37], [62, i * 34 + 52]]} />{i < 4 && <T x={74} y={i * 34 + 48} a="start" c={ink.muted}>block</T>}</g>)}
        <T x={74} y={184} a="start" c={ink.muted}>one linear layer</T><T x={0} y={204} a="start" c={ink.test} b>five scores, one per name</T>
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const Digit = ({ values, x, y, w }) => <g>{values.map((v, i) => { const g = Math.round(18 + 222 * v); return <R key={i} x={x + (i % 8) * w / 8} y={y + Math.floor(i / 8) * w / 8} w={w / 8} h={w / 8} r={0} sw={0.6} c={`rgb(${g},${g},${g})`} fill={`rgb(${g},${g},${g})`} />; })}<R x={x} y={y} w={w} h={w} r={0} sw={1.2} /></g>;

export function ChangesFigure() {
  const items = [['as taken', 'plain'], ['mirror', 'mirror'], ['mild crop', 'mild'], ['colour', 'colour'], ['upside down', 'down'], ['severe crop', 'severe']];
  return <Figure id="imgc-changes">
    <Canvas label="One training mug and five changed copies: mirrored, mildly cropped, recoloured, upside down, and severely cropped so that only part of the body fills the picture and the handle is gone." height={E => { const n = 3, w = Math.min(100, (E - 12) / n); return 2 * (w + 20); }} max={330}>
      {E => { const w = Math.min(100, (E - 12) / 3), x0 = (E - 3 * w - 12) / 2; return <g>{items.map(([title, name], i) => <g key={name}>
        <T x={x0 + (i % 3) * (w + 6) + w / 2} y={Math.floor(i / 3) * (w + 20) + 11} c={name === 'severe' ? ink.bad : ink.neutral}>{title}</T>
        <Pic name={`change-${name}`} x={x0 + (i % 3) * (w + 6)} y={Math.floor(i / 3) * (w + 20) + 16} w={w} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

export function HalfTurnFigure() {
  const six = DIGITS.six, turned = [...six].reverse(), nine = DIGITS.nine;
  return <Figure id="imgc-turn">
    <Canvas label="A real handwritten 6 on an 8 by 8 grid, the same 6 after a half turn, which now looks like a 9, and a real handwritten 9 beside it." height={E => Math.min(86, (E - 20) / 3) + 20} max={300}>
      {E => { const w = Math.min(86, (E - 20) / 3); return <g>{[['a real 6', six], ['half turn', turned], ['a real 9', nine]].map(([t, v], i) => <g key={t}><T x={i * (w + 10) + w / 2} y={11} c={i === 1 ? ink.bad : ink.neutral}>{t}</T><Digit values={v} x={i * (w + 10)} y={17} w={w} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the ladder with its intervals */

export function LadderFigure() {
  const h = 30;
  return <Figure id="imgc-ladder">
    <Canvas label={`Share of the test pictures named correctly, with 95% intervals, for training sets A and B. ${LADDER.map(m => `${m.name}: ${m.sets.map(s => `${fixed(s[0], 2)} (${fixed(s[1], 2)} to ${fixed(s[2], 2)})`).join(' and ')}`).join('. ')}.`} height={LADDER.length * h + 26} max={440}>
      {E => { const at = v => 10 + v * (E - 20);
        return <g>{axis(at, 4, LADDER.length * h + 6, [0, 0.2, 0.4, 0.6, 0.8, 1])}
          {LADDER.map((m, i) => { const left = m.sets[0][0] < 0.55; return <g key={m.name}>
            <T x={left ? at(Math.max(...m.sets.map(s => s[2]))) + 8 : at(Math.min(...m.sets.map(s => s[1]))) - 8} y={i * h + 23} a={left ? 'start' : 'end'} c={ink.text}>{m.name}</T>
            {m.sets.map(([v, lo, hi], j) => { const y = i * h + 16 + j * 9, c = j ? ink.sure : ink.test; return <g key={j}><L plain c={c} sw={2} p={[[at(lo), y], [at(hi), y]]} /><Mark x={at(v)} y={y} c={c} size={3} shape={j ? 'square' : 'circle'} /></g>; })}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'training set A', shape: 'circle', c: ink.test }, { name: 'training set B', shape: 'square', c: ink.sure }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function GalleryFigure() {
  return <Figure id="imgc-gallery">
    <Canvas label={`Ten test pictures that the probe names wrongly with the highest confidence. ${GALLERY.map((g, i) => `${i + 1}: a ${g.kind} called ${g.says}, confidence ${fixed(g.p, 2)}`).join('. ')}.`} height={E => { const n = E >= 380 ? 5 : 3, w = Math.min(84, (E - 6 * (n - 1)) / n); return Math.ceil(GALLERY.length / n) * (w + 36); }} max={460}>
      {E => { const n = E >= 380 ? 5 : 3, w = Math.min(84, (E - 6 * (n - 1)) / n), x0 = (E - n * w - 6 * (n - 1)) / 2;
        return <g>{GALLERY.map((g, i) => { const x = x0 + (i % n) * (w + 6), y = Math.floor(i / n) * (w + 36); return <g key={i}>
          <Pic name={`wrong${i}`} x={x} y={y + 2} w={w} /><T x={x + w / 2} y={y + w + 14} c={ink.exact}>{g.kind}</T><T x={x + w / 2} y={y + w + 27} c={ink.bad}>{`${g.says} ${fixed(g.p, 2)}`}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'what it is', shape: 'square', c: ink.exact }, { name: 'what the probe says, and its confidence', shape: 'square', c: ink.bad }]} />
  </Figure>;
}

export function HandleFigure() {
  return <Figure id="imgc-handle">
    <Canvas label={`Share of pictures called mug, by how far the handle sticks out of the body. ${HANDLE.map(g => `${g.name}: probe ${g.probe.map(v => fixed(v, 2)).join(' and ')}, small networks ${g.net.map(v => fixed(v, 2)).join(', ')}`).join('. ')}.`} height={200} max={420}>
      {E => { const x0 = 24, w = (E - x0) / HANDLE.length, y = v => 150 - v * 138;
        return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} sw={0.8} dash={v === 0.5 ? '4 4' : undefined} p={[[x0, y(v)], [E, y(v)]]} /><T x={x0 - 4} y={y(v) + 4} a="end" c={ink.muted}>{fixed(v, 1)}</T></g>)}
          {HANDLE.map((g, i) => { const x = x0 + (i + 0.5) * w; return <g key={g.name}>
            {i === HANDLE.length - 1 && <L plain c={ink.line} sw={1} p={[[x - w / 2, 6], [x - w / 2, 156]]} />}
            {g.net.map((v, j) => <Mark key={j} x={x + 7} y={y(v)} c={ink.sure} size={2.4} hollow />)}{g.probe.map((v, j) => <Mark key={j} x={x - 7} y={y(v)} c={ink.test} size={3.4} shape="diamond" />)}
            {i < HANDLE.length - 1 ? <T x={x} y={165} c={ink.text}>{g.short}</T> : <T x={E} y={172} a="end" c={ink.text}>tumblers</T>}</g>; })}
          <T x={x0 + (HANDLE.length - 1) * w / 2} y={192} c={ink.neutral}>mugs: handle, pixels</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'probe, training sets A and B', shape: 'diamond', c: ink.test }, { name: 'small network, training set A, five seeds', shape: 'circle', c: ink.sure, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function ChangedFigure() {
  return <Figure id="imgc-changed">
    <Canvas label={`One test picture in seven conditions, with the share correct and the mean confidence of the small network over five seeds. ${CHANGED.map(c => `${c.name}: correct ${fixed(c.right, 2)}, confidence ${fixed(c.sure, 2)}`).join('. ')}.`} height={CHANGED.length * 44 + 22} max={420}>
      {E => { const s = 38, x0 = 112, at = v => x0 + v * (E - x0 - 11);
        return <g>{axis(at, 2, CHANGED.length * 44 + 4, [0, 0.5, 1])}
          {CHANGED.map((c, i) => { const y = i * 44 + 22; return <g key={c.name}><Pic name={`condition${i}`} x={0} y={y - s / 2} w={s} /><T x={s + 6} y={y + 4} a="start" c={ink.text}>{c.name}</T>
            {c.rights.map((v, j) => <L key={`r${j}`} plain c={ink.test} sw={1.6} p={[[at(v), y - 14], [at(v), y - 4]]} />)}{c.sures.map((v, j) => <L key={`s${j}`} plain c={ink.sure} sw={1.6} p={[[at(v), y + 4], [at(v), y + 14]]} />)}
            <L plain c={ink.axis} sw={1} p={[[at(0), y], [at(1), y]]} /></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'above the line: share correct, one mark per seed', line: true, c: ink.test }, { name: 'below the line: mean confidence', line: true, c: ink.sure }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function CornersFigure() {
  return <Figure id="imgc-corners">
    <Canvas label="Mugs and tumblers on brick and on gravel. In tied training 38 of 40 mugs stand on brick and 38 of 40 tumblers on gravel; the other two of each stand on the other surface. The swapped test uses only the two rare combinations." height={E => 2 * Math.min(92, (E - 70) / 2) + 66} max={300}>
      {E => { const w = Math.min(92, (E - 70) / 2), x0 = 60 + (E - 68 - 2 * w) / 2;
        return <g>{['brick', 'gravel'].map((t, i) => <T key={t} x={x0 + i * (w + 8) + w / 2} y={11} c={ink.neutral}>{t}</T>)}
          {['mug', 'tumbler'].map((kind, r) => <g key={kind}><T x={x0 - 6} y={16 + r * (w + 24) + w / 2 + 4} a="end" c={ink.neutral}>{kind}</T>
            {['brick', 'gravel'].map((s, i) => { const usual = r === i; return <g key={s}><Pic name={`${kind}-${s}`} x={x0 + i * (w + 8)} y={16 + r * (w + 24)} w={w} c={usual ? ink.train : ink.test} />
              <T x={x0 + i * (w + 8) + w / 2} y={16 + r * (w + 24) + w + 13} c={usual ? ink.train : ink.test}>{usual ? '38 of 40' : '2 of 40'}</T></g>; })}</g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'usual in tied training', shape: 'square', c: ink.train }, { name: 'the swapped test', shape: 'square', c: ink.test }]} />
  </Figure>;
}

export function StampFigure() {
  return <Figure id="imgc-stamp">
    <Canvas label="A bowl, and the same picture with a small light label in the top left corner." height={E => Math.min(110, (E - 10) / 2) + 20} max={240}>
      {E => { const w = Math.min(110, (E - 10) / 2); return <g><T x={w / 2} y={11}>plain</T><T x={w * 1.5 + 10} y={11}>stamped</T><Pic name="stamp-off" x={0} y={16} w={w} /><Pic name="stamp-on" x={w + 10} y={16} w={w} /></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 11 */

export function DoubtFigure() {
  return <Figure id="imgc-doubt">
    <Canvas label={`Eight real handwritten digits with the least believed labels in the reused public test set. Their labels are ${DIGITS.doubt.map(d => d.label).join(', ')}.`} height={E => { const w = Math.min(64, (E - 18) / 4); return 2 * (w + 22); }} max={300}>
      {E => { const w = Math.min(64, (E - 18) / 4), x0 = (E - 4 * w - 18) / 2; return <g>{DIGITS.doubt.map((d, i) => <g key={i}><Digit values={d.values} x={x0 + (i % 4) * (w + 6)} y={Math.floor(i / 4) * (w + 22) + 2} w={w} /><T x={x0 + (i % 4) * (w + 6) + w / 2} y={Math.floor(i / 4) * (w + 22) + w + 15} c={ink.exact}>{`label ${d.label}`}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}
