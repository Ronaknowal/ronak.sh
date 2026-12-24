import { wilson } from '../../../data/text-to-image-systems-models.js';
import { C, Canvas, Figure, Key, L, Mark, Node, Pixels, R, T, Table, Waiting, ink, useSaved } from './T2iShared.jsx';

/* Drawings of the text-to-image systems lesson. Every picture here is drawn by hand. */

const noise = Array.from({ length: 64 }, (_, i) => ((i * 37 + (i >> 3) * 53 + 11) % 64) / 64);
const code = Array.from({ length: 64 }, (_, i) => { const x = i % 8 - 3.5, y = (i >> 3) - 2.5; return x * x + y * y < 5 ? 0.95 : i >> 3 > 5 ? 0.6 : 0.18; });

/** A small poster: a lantern and up to three lines of words. */
function Poster({ x, y, w = 50, h = 62, lines = ['NIGHT', 'MARKET'], c = ink.fake }) {
  const mid = x + w / 2;
  return <g><R x={x} y={y} w={w} h={h} c={c} fill="#16233d" />
    <L plain c={ink.fake} sw={1.2} p={[[mid, y], [mid, y + 6]]} />
    <C x={mid} y={y + 14} r={8} c={ink.fake} fill="#8a5a18" />
    {lines.map((line, i) => <T key={i} x={mid} y={y + h - 8 - 13 * (lines.length - 1 - i)} c={ink.text}>{line}</T>)}</g>;
}

/* ------------------------------------------------------------ section 2: the map */

export function MapFigure() {
  return <Figure id="map">
    <Canvas label="One poster on its way through a system, with eight numbered places. The typed prompt goes to 1, prompt rewriting, which gives a longer text. 2, the text encoder, turns its words into columns of numbers. They enter 5, the picture maker, together with what it learned from 3, the training data, and with 4, control, here a box that shows where the words go. The picture maker turns noise into a picture code in several steps and decodes it into a picture. 6, checks and marks, comes last. A dashed frame around everything carries 7, the licence, and 8, where it runs and its price." max={300} height={552}>
      {E => { const mid = E / 2, wide = E - 24, colL = E / 4 + 2, colR = 3 * E / 4 - 2, step = (E - 40) / 3;
        const at = i => 20 + step * (i + 0.5);
        return <g>
          <R x={2} y={2} w={E - 4} h={548} c={ink.axis} dash="6 5" r={6} />
          <T x={12} y={18} a="start" c={ink.input}>typed prompt</T>
          <R x={12} y={24} w={wide} h={20} c={ink.input} fill={ink.fill} /><T x={18} y={37.5} a="start" c={ink.text}>poster for our night market</T>
          <L p={[[mid, 46], [mid, 58]]} />
          <Node x={22} y={68} c={ink.input}>1</Node><T x={36} y={71.6} a="start" c={ink.input}>prompt rewriting</T>
          <R x={12} y={82} w={wide} h={34} c={ink.input} fill={ink.fill} />
          <T x={18} y={95.5} a="start" c={ink.text}>dark blue poster, one paper</T><T x={18} y={109.5} a="start" c={ink.text}>lantern, words NIGHT MARKET</T>
          <L p={[[mid, 118], [mid, 130]]} />
          <Node x={22} y={140} c={ink.input}>2</Node><T x={36} y={143.6} a="start" c={ink.input}>text encoder</T>
          {['night', 'market', 'lantern'].map((word, i) => <g key={word}><T x={at(i)} y={166} c={ink.text}>{word}</T>
            {[0, 1, 2, 3].map(j => <R key={j} x={at(i) - 20} y={171 + j * 8} w={40} h={8} r={0} c={ink.input} fill={ink.input} o={0.1 + 0.22 * ((i * 2 + j * 3) % 4)} sw={1} />)}</g>)}
          <L p={[[mid, 206], [mid, 314]]} />
          <Node x={22} y={222} c={ink.computed}>3</Node><T x={36} y={223} a="start" c={ink.computed}>training</T><T x={36} y={237.4} a="start" c={ink.computed}>data</T>
          {[0, 1].map(i => <g key={i}><Pixels x={16 + i * 42} y={246} values={i ? code : [...code].reverse()} cell={3.4} />
            <L plain c={ink.input} sw={2} p={[[16 + i * 42, 280], [42 + i * 42, 280]]} /><L plain c={ink.input} sw={2} p={[[16 + i * 42, 286], [34 + i * 42, 286]]} /></g>)}
          <L p={[[colL, 292], [colL, 314]]} />
          <Node x={mid + 18} y={222} c={ink.text}>4</Node><T x={mid + 32} y={225.6} a="start" c={ink.text}>control</T>
          <R x={colR - 22} y={238} w={44} h={50} c={ink.text} fill={ink.fill} /><R x={colR - 17} y={264} w={34} h={18} c={ink.text} dash="3 3" /><T x={colR} y={276.6} c={ink.text}>abc</T>
          <L p={[[colR, 292], [colR, 314]]} />
          <R x={10} y={318} w={E - 20} h={116} c={ink.fake} r={6} />
          <Node x={24} y={332} c={ink.fake}>5</Node><T x={38} y={335.6} a="start" c={ink.fake}>picture maker</T>
          <Pixels x={at(0) - 22} y={354} values={noise} cell={5.4} /><Pixels x={at(1) - 22} y={354} values={code} cell={5.4} /><Poster x={at(2) - 25} y={345} />
          {[0, 1].map(i => <L key={i} p={[[at(i) + 24, 375], [at(i + 1) - (i ? 28 : 25), 375]]} />)}
          <T x={at(0)} y={422} c={ink.muted}>noise</T><T x={at(1)} y={422} c={ink.muted}>picture code</T><T x={at(2)} y={422} c={ink.muted}>picture</T>
          <L p={[[at(2), 436], [at(2), 452]]} />
          <Node x={22} y={464} c={ink.fake}>6</Node><T x={36} y={465} a="start" c={ink.fake}>checks</T><T x={36} y={479.4} a="start" c={ink.fake}>and marks</T>
          <L plain close c={ink.fake} sw={1.8} p={[[at(2) - 18, 456], [at(2) + 18, 456], [at(2) + 18, 474], [at(2), 490], [at(2) - 18, 474]]} />
          <L plain c={ink.fake} sw={2.4} p={[[at(2) - 8, 469], [at(2) - 2, 476], [at(2) + 9, 463]]} />
          <L plain c={ink.axis} sw={1} dash="6 5" p={[[2, 500], [E - 2, 500]]} />
          <Node x={22} y={513} c={ink.muted}>7</Node><T x={36} y={516.6} a="start" c={ink.neutral}>licence</T>
          <Node x={22} y={536} c={ink.muted}>8</Node><T x={36} y={539.6} a="start" c={ink.neutral}>where it runs, and its price</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: captions */

const tasks = [['right colour on right object', 11.75, 24.75], ['position', 6.5, 18], ['two objects', 41.41, 52.53], ['counting', 33.44, 41.56], ['one object', 95, 93.75], ['colours', 71.54, 68.09]];
export function CaptionsFigure() {
  return <Figure id="captions">
    <Canvas label={`Share of pictures that pass a check, before and after half of the training captions were rewritten: ${tasks.map(([name, a, b]) => `${name} ${a} to ${b} percent`).join('; ')}.`} max={320} height={tasks.length * 32 + 24}>
      {E => { const px = v => 14 + v / 100 * (E - 44);
        return <g>
          {[0, 50, 100].map(v => <T key={v} x={px(v)} y={tasks.length * 32 + 18} c={ink.muted}>{v}%</T>)}
          {tasks.map(([name, a, b], i) => { const y = i * 32 + 22; return <g key={name}>
            <T x={14} y={y - 10} a="start" c={ink.text}>{b > a ? name : `${name}: lower`}</T>
            <L plain c="#2b2824" sw={1} p={[[px(0), y], [px(100), y]]} />
            <L plain c={b > a ? ink.score : ink.bad} sw={3} p={[[px(a), y], [px(b), y]]} />
            <Mark x={px(a)} y={y} c={ink.muted} size={4} hollow /><Mark x={px(b)} y={y} c={b > a ? ink.score : ink.bad} size={4} /></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'captions as found', shape: 'circle', c: ink.muted, hollow: true }, { name: 'half of them rewritten', shape: 'circle', c: ink.score }, { name: 'half rewritten, and lower than before', shape: 'circle', c: ink.bad }]} />
  </Figure>;
}

export function MethodsFigure() {
  return <Figure id="methods">
    <Canvas label="Three methods under one name. 2021: text pieces are followed by 1,024 picture pieces, written one after another; 512 pictures are made and one is kept. 2022: the caption becomes one column of numbers, which becomes a picture of 64 pixels, enlarged to 256 and then 1,024. 2023: a training picture gets a long written caption in place of a short one from the web." max={300} height={300}>
      {E => { const x0 = 12;
        return <g>
          <T x={x0} y={12} a="start" c={ink.text} b>2021: piece by piece</T>
          {[0, 1, 2, 3].map(i => <R key={i} x={x0 + i * 11} y={30} w={9} h={9} r={0} c={ink.input} fill={ink.input} o={0.35} sw={1} />)}
          <T x={x0} y={54} a="start" c={ink.input}>words</T>
          <L p={[[x0 + 48, 34], [x0 + 64, 34]]} />
          {Array.from({ length: 64 }, (_, i) => <R key={i} x={x0 + 70 + i % 8 * 7} y={20 + (i >> 3) * 7} w={6} h={6} r={0} sw={0.8} c={i < 38 ? ink.fake : ink.axis} fill={i < 38 ? ink.fake : 'none'} o={i < 38 ? 0.25 + 0.5 * code[i] : undefined} />)}
          <T x={x0 + 140} y={38} a="start" c={ink.fake}>512 pictures</T><T x={x0 + 140} y={52} a="start" c={ink.fake}>one is kept</T>
          <L plain c="#2b2824" sw={1} p={[[4, 88], [E - 4, 88]]} />
          <T x={x0} y={106} a="start" c={ink.text} b>2022: through one column</T>
          {[0, 1, 2, 3].map(i => <L key={i} plain c={ink.input} sw={2} p={[[x0, 128 + i * 8], [x0 + 30 - i * 5, 128 + i * 8]]} />)}
          <T x={x0} y={182} a="start" c={ink.input}>caption</T>
          <L p={[[x0 + 36, 140], [x0 + 52, 140]]} />
          {[0, 1, 2, 3, 4].map(i => <R key={i} x={x0 + 58} y={118 + i * 9} w={12} h={9} r={0} c={ink.computed} fill={ink.computed} o={0.15 + 0.17 * ((i * 3) % 5)} sw={1} />)}
          <L p={[[x0 + 76, 140], [x0 + 92, 140]]} />
          <R x={x0 + 98} y={138} w={3.3} h={3.3} r={0} c={ink.fake} fill={ink.fake} sw={1} /><L p={[[x0 + 106, 140], [x0 + 118, 140]]} />
          <R x={x0 + 122} y={133} w={13} h={13} r={0} c={ink.fake} sw={1.4} /><L p={[[x0 + 139, 140], [x0 + 152, 140]]} />
          <R x={x0 + 156} y={114} w={52} h={52} r={0} c={ink.fake} sw={1.4} />
          <T x={x0 + 208} y={182} a="end" c={ink.fake}>64, 256, 1,024 pixels</T>
          <L plain c="#2b2824" sw={1} p={[[4, 192], [E - 4, 192]]} />
          <T x={x0} y={210} a="start" c={ink.text} b>2023: better captions</T>
          <Pixels x={x0} y={222} values={code} cell={6} />
          <T x={x0 + 62} y={232} a="start" c={ink.muted}>from the web:</T><T x={x0 + 62} y={246} a="start" c={ink.neutral}>“IMG 204 lamp”</T>
          <T x={x0 + 62} y={264} a="start" c={ink.input}>written for training:</T><T x={x0 + 62} y={278} a="start" c={ink.text}>“a round paper lantern</T><T x={x0 + 62} y={291} a="start" c={ink.text}>over a wooden stall”</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: one text encoder removed */

const without = [['how good it looks', 50], ['how well it follows the prompt', 46], ['written words', 38]];
export function EncoderFigure() {
  return <Figure id="encoder">
    <Canvas label={`Share of comparisons won by the version without the largest text encoder: ${without.map(([name, v]) => `${name} ${v} percent`).join(', ')}. One half means no difference.`} max={320} height={136}>
      {E => { const px = v => 12 + v / 60 * (E - 24);
        return <g>
          {without.map(([name, v], i) => <g key={name}><T x={12} y={i * 36 + 12} a="start" c={ink.text}>{name}</T>
            <R x={12} y={i * 36 + 17} w={px(v) - 12} h={12} r={0} c={ink.score} fill={ink.score} o={0.35} />
            <T x={18} y={i * 36 + 26.6} a="start" c={ink.text}>{v}%</T>
            <L plain c={ink.exact} dash="4 3" sw={1.6} p={[[px(50), i * 36 + 15], [px(50), i * 36 + 32]]} /></g>)}
          <T x={px(50)} y={124} c={ink.exact}>50%</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ sections 5 and 6: the facts */

const shapes = { 'maker says': ['square', ink.fake, false], 'outsider reports': ['triangle', ink.score, false], 'not stated in the pages we read': ['square', ink.muted, true], 'not confirmed by us': ['cross', ink.bad, false] };
export function GapsFigure() {
  const { data, error } = useSaved('facts.json');
  if (!data) return <Figure id="gaps"><Waiting error={error} what="facts" /></Figure>;
  const names = [...new Set(data.facts.map(fact => fact.system))];
  return <Figure id="gaps">
    <Canvas label={`Which of the eight questions each system’s pages answer. ${names.map(name => `${name}: ${data.facts.filter(f => f.system === name).map(f => `${f.question} ${f.evidence}`).join(', ')}`).join('. ')}.`} max={390} height={E => (E >= 330 ? names.length * 22 + 20 : names.length * 36 + 18)}>
      {E => { const wide = E >= 330, x = q => (wide ? 178 + (q - 0.5) * (E - 182) / 8 : 6 + (q - 0.5) * (E - 12) / 8);
        return <g>{[1, 2, 3, 4, 5, 6, 7, 8].map(q => <T key={q} x={x(q)} y={12} c={ink.muted}>{q}</T>)}
          {names.map((name, i) => { const y = wide ? 30 + i * 22 : 46 + i * 36;
            return <g key={name}><T x={6} y={wide ? y + 3.6 : y - 12} a="start" c={ink.text}>{name}</T>
              {data.facts.filter(f => f.system === name).map(f => { const [shape, c, hollow] = shapes[f.evidence]; return <Mark key={f.question} x={x(f.question)} y={y} shape={shape} c={c} hollow={hollow} size={4.6} />; })}</g>; })}</g>; }}
    </Canvas>
    <Key items={Object.entries(shapes).filter(([label]) => label !== 'outsider reports').map(([name, [shape, c, hollow]]) => ({ name, shape, c, hollow }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: two invented ratings */

const rated = [['system X', 1180, 12], ['system Y', 1172, 12]];
export function RatingFigure() {
  return <Figure id="rating">
    <Canvas label="Invented ratings. System X: 1180, interval 1168 to 1192. System Y: 1172, interval 1160 to 1184. The intervals overlap from 1168 to 1184." max={320} height={92}>
      {E => { const px = v => 14 + (v - 1150) / 50 * (E - 28);
        return <g>{rated.map(([name, v, d], i) => { const y = 24 + i * 32, c = i ? ink.input : ink.fake; return <g key={name}>
          <T x={px(1150)} y={y - 10} a="start" c={c}>{name}: {v}</T><L plain c={c} sw={3} p={[[px(v - d), y], [px(v + d), y]]} /><Mark x={px(v)} y={y} c={c} size={4} /></g>; })}
          <L plain c={ink.axis} sw={1} p={[[px(1150), 70], [px(1200), 70]]} />
          {[1160, 1180].map(v => <T key={v} x={px(v)} y={86} c={ink.muted}>{v}</T>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: the judging sheet */

const sheetRows = [['NIGHT', 'MARKET', 'NIGHT', 'MARKTE', 'yes', 'no', 'left'], ['WAY', 'IN', 'WAY', 'IN', 'yes', 'yes', 'tie'], ['TWO', 'SOUPS', null, null, 'yes', 'refused', 'left']];
export function SheetFigure() {
  return <Figure id="sheet">
    <Canvas label="Three rows of a judging sheet. Each row shows the two pictures of one prompt, left and right, without names. Row 1: the words are right on the left and wrong on the right; left is better. Row 2: both right; a tie. Row 3: the right-hand system refused, which counts as wrong; left is better. Below, a closed envelope holds the key: which system stood on which side." max={300} height={362}>
      {E => { const x1 = 26, x2 = 88, x3 = 152;
        return <g>
          {sheetRows.map(([a, b, c, d, l, r, better], i) => { const y = 10 + i * 88; return <g key={i}>
            <T x={6} y={y + 34} a="start" c={ink.muted}>{i + 1}</T>
            <Poster x={x1} y={y} lines={[a, b]} />
            {c ? <Poster x={x2} y={y} lines={[c, d]} /> : <><R x={x2} y={y} w={50} h={62} c={ink.bad} dash="4 4" /><T x={x2 + 25} y={y + 28} c={ink.bad}>no</T><T x={x2 + 25} y={y + 41} c={ink.bad}>picture</T></>}
            <T x={x1 + 25} y={y + 75} c={ink.muted}>left</T><T x={x2 + 25} y={y + 75} c={ink.muted}>right</T>
            <T x={x3} y={y + 10} a="start" c={ink.neutral}>words right</T>
            <T x={x3} y={y + 24} a="start" c={l === 'yes' ? ink.text : ink.bad}>{l}, {r}</T>
            <T x={x3} y={y + 46} a="start" c={ink.neutral}>better</T><T x={x3} y={y + 60} a="start" c={ink.text}>{better}</T></g>; })}
          <L plain c={ink.axis} sw={1} dash="6 5" p={[[4, 278], [E - 4, 278]]} />
          <R x={x1} y={294} w={78} h={50} c={ink.computed} fill={ink.fill} /><L plain c={ink.computed} sw={1.4} p={[[x1, 294], [x1 + 39, 322], [x1 + 78, 294]]} />
          <T x={x1 + 92} y={308} a="start" c={ink.computed}>the key</T><T x={x1 + 92} y={322} a="start" c={ink.neutral}>opened when</T><T x={x1 + 92} y={336} a="start" c={ink.neutral}>all rows are full</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

const splits = [[15, 22], [30, 44], [60, 88]];
export function IntervalFigure() {
  return <Figure id="interval">
    <Canvas label={`The same share, 68.2 percent for A, from three test sizes. ${splits.map(([k, n]) => { const [lo, hi] = wilson(k, n); return `${k} of ${n}: ${(100 * lo).toFixed(1)} to ${(100 * hi).toFixed(1)} percent`; }).join('; ')}. The dashed line at 50 percent means no preference.`} max={320} height={136}>
      {E => { const px = v => 14 + v * (E - 28);
        return <g>{splits.map(([k, n], i) => { const y = 26 + i * 34, [lo, hi] = wilson(k, n); return <g key={n}>
          <T x={px(0)} y={y - 10} a="start" c={ink.text}>{k} of {n}</T>
          <L plain c={ink.exact} dash="4 3" sw={1.6} p={[[px(0.5), y - 9], [px(0.5), y + 9]]} />
          <L plain c={ink.score} sw={3} p={[[px(lo), y], [px(hi), y]]} /><Mark x={px(k / n)} y={y} c={ink.score} size={4} /></g>; })}
          <L plain c={ink.axis} sw={1} p={[[px(0), 112], [px(1), 112]]} />
          {[[0, 'start'], [0.5, 'middle'], [1, 'end']].map(([v, a]) => <T key={v} x={px(v)} y={127} a={a} c={v === 0.5 ? ink.exact : ink.muted}>{100 * v}%</T>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: marks */

export function MarksFigure() {
  const rows = [['generated, metadata mark', 'screenshot'], ['generated, watermark', 'heavy changes'], ['a drawing on paper, scanned', 'never had one']];
  return <Figure id="marks">
    <Canvas label="Three pictures that end with the same answer, nothing found. The first was generated and carried a metadata mark, lost in a screenshot. The second was generated and carried a watermark, lost through heavy changes. The third is a scanned drawing that never had a mark." max={320} height={222}>
      {E => { const right = E - 34;
        return <g>{rows.map(([name, how], i) => { const y = 6 + i * 72; return <g key={name}>
          <T x={6} y={y + 6} a="start" c={i === 2 ? ink.input : ink.fake}>{name}</T>
          <Pixels x={6} y={y + 14} values={i === 2 ? [...code].reverse() : code} cell={5} c={i === 2 ? ink.input : ink.fake} />
          {i === 0 && <g><R x={49} y={y + 14} w={14} h={14} c={ink.fake} fill={ink.fill} r={0} /><L plain c={ink.fake} sw={1.4} p={[[52, y + 19], [60, y + 19]]} /><L plain c={ink.fake} sw={1.4} p={[[52, y + 23], [60, y + 23]]} /></g>}
          {i === 1 && [0, 1, 2, 3].map(j => <L key={j} plain c={ink.fake} sw={1} p={[[6 + j * 10, y + 54], [16 + j * 10, y + 14]]} />)}
          <L p={[[70, y + 38], [right - 28, y + 38]]} dash={i === 2 ? '4 4' : undefined} /><T x={(70 + right - 28) / 2} y={y + 31} c={ink.neutral}>{how}</T>
          <R x={right - 22} y={y + 16} w={52} h={40} c={ink.muted} fill={ink.fill} /><T x={right + 4} y={y + 33} c={ink.text}>nothing</T><T x={right + 4} y={y + 47} c={ink.text}>found</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

export { Table };
