import { CLASS_FILL, CLASS_TEXT, C, Canvas, Cells, Clip, Figure, Img, Key, L, Mark, R, T, ink, num, tone } from './SegShared.jsx';
import { COLS, LETTERS, ROWS, answerA, answerB, area, classScores, moveOutline, pushes, truth } from '../../../data/segmentation-model.js';
import coffee from '../../../data/segmentation-coffee.json';

/* Static drawings of the segmentation lesson, in reading order. Numbers drawn here are computed
 * from the model file or were printed by the lesson's programs. */

const files = '/learn-code/segmentation/', S128 = [128, 128];
const classKey = (names = ['table', 'cloth', 'cup', 'plate', 'spoon']) => names.map(name => ({ name, shape: 'square', c: tone[name] }));

/** Pictures of equal size with a title above each: in one row if there is room, otherwise two per row. */
function Row({ E, items, wide = 400, foot = false }) {
  const n = E >= wide ? items.length : 2, gap = 10, w = (E - (n - 1) * gap) / n, step = w + (foot ? 40 : 26);
  return <g>{items.map(({ title, c = ink.text, file, view, note, size = S128, href, marks = [] }, i) => { const x = (i % n) * (w + gap), y = Math.floor(i / n) * step;
    return <g key={title}><T x={x + w / 2} y={y + 10} c={c}>{title}</T><Img x={x} y={y + 16} w={w} h={w} href={href ?? files + file} size={size} view={view} sharp />
      {marks.map(([u, v, dark], j) => <T key={j} x={x + u * w / 128} y={y + 16 + v * w / 128 + 3.6} c={dark ? '#0a0a0a' : '#ffffff'} b>{j + 1}</T>)}
      {note && <T x={x + w / 2} y={y + w + 29} c={ink.muted}>{note}</T>}</g>; })}</g>;
}
const rowHeight = (count, wide = 400, foot = false) => E => { const n = E >= wide ? count : 2, w = (E - (n - 1) * 10) / n; return Math.ceil(count / n) * (w + (foot ? 40 : 26)) - 8; };

/** Where the numbers of the true objects and of the connected pieces stand, in picture pixels; the third entry asks for dark type. */
const OBJECTS = [[40, 28], [23, 45, true], [66, 45], [106, 32], [40, 93, true]], PIECES = [[40, 93, true], [23, 45, true], [106, 32], [66, 45]];
const Note = ({ children }) => <p className="seg-caption-note">{children}</p>;

/* ------------------------------------------------------------ section 1 */

export function ThreeAnswersFigure() {
  return <Figure id="seg-three">
    <Canvas label="One drawn table four times. The picture: a cup, two plates that touch, a spoon lying across the larger plate and onto the cloth, and a second spoon. The class map: every pixel has a colour for table, cloth, cup, plate or spoon, and the two plates are one blue shape. The object masks: five separate shapes, each with its own colour and number, and nothing for table and cloth. Both together: the class map with every object outlined, so the two plates are apart." height={rowHeight(4)} max={520}>
      {E => <Row E={E} items={[{ title: 'picture', file: 'scene.png' }, { title: 'class map', file: 'classes.png' }, { title: 'object masks', file: 'objects.png', marks: OBJECTS }, { title: 'both together', file: 'both.png' }]} />}
    </Canvas>
    <Key items={classKey()} />
    <Note>These colours name the classes in the class map and in “both together”. In the object masks, colour and number only tell one object from the next.</Note>
  </Figure>;
}

/** The 8 x 12 table. `ids` prints object numbers on things; `wrong` marks cells that differ from the truth. */
export function Grid({ x, y, k, data, ids, wrong = false }) {
  return <g>{data.map((row, r) => row.map((v, c) => { const n = ids?.[r][c], bad = wrong && v !== truth.y[r][c];
    return <g key={`${r}:${c}`}><R x={x + c * k} y={y + r * k} w={k} h={k} r={0} sw={0.8} c="#0a0a0a" fill={CLASS_FILL[v]} />
      {k >= 13 && <T x={x + (c + 0.5) * k} y={y + (r + 0.5) * k + 3.6} c={CLASS_TEXT[v]}>{n ? LETTERS[v] + n : LETTERS[v]}</T>}
      {bad && <R x={x + c * k + 1} y={y + r * k + 1} w={k - 2} h={k - 2} r={0} sw={2.4} c={ink.bad} />}</g>; }))}</g>;
}

export function GridFigure() {
  return <Figure id="seg-grid">
    <Canvas label="The small table: 8 rows and 12 columns. Columns 8 to 11 are cloth, the rest is table. Plate 1 covers rows 1 to 4 and columns 1 to 4; plate 2 covers rows 1 to 4 and columns 5 to 8, so the two plates touch. Spoon 3 lies in row 6, columns 2 to 9, one pixel thick." height={E => ROWS * E / COLS + 2} max={270}>
      {E => <Grid x={0} y={1} k={E / COLS} data={truth.y} ids={truth.ids} />}
    </Canvas>
    <Key items={[{ name: 't: table', shape: 'square', c: tone.table }, { name: 'c: cloth', shape: 'square', c: tone.cloth }, { name: 'p1, p2: plates 1 and 2', shape: 'square', c: tone.plate }, { name: 's3: spoon, object 3', shape: 'square', c: tone.spoon }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function TwoAnswersFigure() {
  return <Figure id="seg-answers">
    <Canvas label="Two predicted class maps for the small table, with wrong pixels framed. Answer A: 13 wrong pixels; plate 1 lost its last column, plate 2 grew one column to the right, and only the first three pixels of the spoon are there. Answer B: 8 wrong pixels, the whole spoon; everything else is right." height={E => (E >= 420 ? 8 * (E - 20) / 24 + 18 : 2 * (8 * E / 12 + 20))} max={500}>
      {E => { const side = E >= 420, w = side ? (E - 20) / 2 : E, k = w / COLS, h = ROWS * k + 20;
        return <g>{[['answer A', answerA], ['answer B', answerB]].map(([name, a], i) => <g key={name}>
          <T x={side ? i * (w + 20) : 0} y={(side ? 0 : i * h) + 10} a="start" c={ink.text}>{name}</T>
          <Grid x={side ? i * (w + 20) : 0} y={(side ? 0 : i * h) + 16} k={k} data={a.y} wrong /></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'wrong pixel', shape: 'square', hollow: true, c: ink.bad }]} />
  </Figure>;
}

export function OverlapFigure() {
  const s = classScores(truth.y, answerA.y)[2];
  return <Figure id="seg-overlap">
    <Canvas label={`The plates of the small table and the plates of answer A laid over each other. ${s.shared} pixels are plate in both, ${s.true - s.shared} only in the truth and ${s.predicted - s.shared} only in the prediction. The union has ${s.either} pixels.`} height={150} max={330}>
      {E => { const k = Math.min(23, E / 11), x0 = (E - 11 * k) / 2, y0 = 22;
        return <g>
          {Array.from({ length: 4 }, (_, r) => Array.from({ length: 10 }, (_, j) => { const c = j + 1, t = truth.y[r + 1][c] === 2, p = answerA.y[r + 1][c] === 2; if (!t && !p) return null;
            const both = t && p; return <g key={`${r}:${c}`}><R x={x0 + j * k + 0.5 * k} y={y0 + r * k} w={k} h={k} r={0} sw={1} c="#0a0a0a" fill={both ? tone.plate : t ? '#d9d4ca' : ink.bad} />
              <T x={x0 + (j + 1) * k} y={y0 + (r + 0.5) * k + 3.6} c="#0a0a0a" b>{both ? '=' : t ? '−' : '+'}</T></g>; }))}
          <T x={x0 + 0.5 * k} y={12} a="start" c={ink.text}>plate pixels, truth against A</T>
          <T x={x0 + 0.5 * k} y={y0 + 4 * k + 18} a="start" c={ink.neutral}>{`${s.shared} shared of ${s.either} in either`}</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: `= in both: ${s.shared}`, shape: 'square', c: tone.plate }, { name: `− only in the truth: ${s.true - s.shared}`, shape: 'square', c: '#d9d4ca' }, { name: `+ only predicted: ${s.predicted - s.shared}`, shape: 'square', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function SheetsFigure() {
  const names = ['table', 'cloth', 'cup', 'plate', 'spoon'], z = ['0.2', '1.1', '2.0', '3.4', '−0.7'], p = ['0.03', '0.07', '0.18', '0.71', '0.01'];
  return <Figure id="seg-sheets">
    <Canvas label="The picture goes into the network, and five sheets of the same height and width come out, one per class. At one pixel the sheets hold the scores 0.2 for table, 1.1 for cloth, 2.0 for cup, 3.4 for plate and −0.7 for spoon. Softmax over these five gives 0.03, 0.07, 0.18, 0.71 and 0.01, so this pixel is called plate." height={208} max={330}>
      {E => { const w = 78, x0 = 0, xs = 104, dy = 25;
        return <g>
          <T x={x0} y={10} a="start" c={ink.text}>picture</T><Img x={x0} y={16} w={w} h={w} href={`${files}scene.png`} size={S128} sharp />
          <C x={x0 + 0.17 * w} y={16 + 0.45 * w} r={3} c="#0a0a0a" fill="#fff" />
          <L p={[[x0 + w + 4, 16 + w / 2], [xs - 5, 16 + w / 2]]} c={ink.line} />
          <T x={xs} y={10} a="start" c={ink.text}>one sheet per class</T>
          {names.map((n, i) => <g key={n}><L close p={[[xs + 14, 22 + i * dy], [xs + 66, 22 + i * dy], [xs + 52, 40 + i * dy], [xs, 40 + i * dy]]} plain c={ink.line} sw={1.2} fill={tone[n]} />
            <C x={xs + 21} y={30 + i * dy} r={2.6} c="#0a0a0a" fill="#fff" />
            <T x={xs + 74} y={34 + i * dy} a="start" c={ink.neutral}>{n}</T></g>)}
          <T x={0} y={166} a="start" c={ink.neutral}>{E >= 300 ? 'scores at the dot, then softmax' : 'at the dot'}</T>
          <Cells x={0} y={172} w={E / 5} h={17} rows={[z, p]} c={ink.axis} />
        </g>; }}
    </Canvas>
  </Figure>;
}

export function WindowFigure() {
  const at = [['cup, 7 × 7 pixels', [36, 88, 7, 7]], ['plate, 7 × 7 pixels', [24, 40, 7, 7]]];
  return <Figure id="seg-window">
    <Canvas label="Two windows of 7 by 7 pixels, enlarged: one from the middle of the cup, one from the middle of the larger plate. Both are plain greyish patches, and nothing in them says which is the cup. Beside them the whole picture with the two windows marked." height={rowHeight(3, 330)} max={420}>
      {E => { const items = [...at.map(([title, view]) => ({ title, file: 'scene.png', view })), { title: 'where they are', file: 'scene.png' }], n = E >= 330 ? 3 : 2, w = (E - (n - 1) * 10) / n;
        const x = n === 3 ? 2 * (w + 10) : 0, y = (n === 3 ? 0 : w + 26) + 16, k = w / 128;
        return <g><Row E={E} items={items} wide={330} />{at.map(([t, [a, b, c, d]]) => <R key={t} x={x + a * k - 1} y={y + b * k - 1} w={c * k + 2} h={d * k + 2} r={0} c="#ffffff" sw={2} />)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const LEVELS = [[128, 16], [64, 32], [32, 48], [16, 64], [8, 96]];

export function EncoderDecoderFigure() {
  return <Figure id="seg-u">
    <Canvas label="The encoder-decoder. Down the encoder the map shrinks from 128 by 128 pixels with 16 channels to 64 with 32, 32 with 48, 16 with 64 and 8 with 96. Up the decoder it grows back to 16 with 64 channels, 32 with 48, 64 with 32 and 128 with 16, and a last step gives five scores per pixel. Four dashed arrows, the skip connections, copy each encoder map across to the decoder map of the same size." height={258} max={330}>
      {E => { const y = i => 34 + i * 44, w = i => 58 - i * 9, h = i => 27 - i * 3.6, xl = 40, xr = E - 40;
        return <g>
          <T x={xl} y={11} c={ink.source}>encoder</T><T x={xr} y={11} c={ink.output}>decoder</T><T x={E / 2} y={26} c={ink.neutral}>skips</T>
          {LEVELS.map(([side, ch], i) => <g key={side}>
            {i < 4 && <><R x={xl - w(i) / 2} y={y(i)} w={w(i)} h={h(i)} c={ink.source} fill="#2a2213" r={1} /><R x={xr - w(i) / 2} y={y(i)} w={w(i)} h={h(i)} c={ink.output} fill="#14272c" r={1} />
              <T x={xl} y={y(i) + h(i) / 2 + 3.6} c={ink.text}>{side}</T><T x={xr} y={y(i) + h(i) / 2 + 3.6} c={ink.text}>{side}</T>
              <L p={[[xl + w(i) / 2 + 3, y(i) + h(i) / 2 + (i ? 0 : 3)], [xr - w(i) / 2 - 3, y(i) + h(i) / 2 + (i ? 0 : 3)]]} dash="4 4" c={ink.neutral} />
              <T x={E / 2} y={y(i) + h(i) / 2 + (i ? 14 : 17)} c={ink.muted}>{`${ch} channels`}</T></>}
            {i === 4 && <><R x={E / 2 - 24} y={y(4) + 6} w={48} h={18} c={ink.line} fill={ink.fill} r={1} /><T x={E / 2} y={y(4) + 18.6} c={ink.text}>8</T><T x={E / 2} y={y(4) + 38} c={ink.muted}>96 channels</T></>}
            {i < 3 && <><L p={[[xl, y(i) + h(i) + 1], [xl, y(i + 1) - 2]]} c={ink.source} /><L p={[[xr, y(i + 1) - 1], [xr, y(i) + h(i) + 2]]} c={ink.output} /></>}
          </g>)}
          <L p={[[xl, y(3) + h(3) + 1], [xl, y(4) + 15], [E / 2 - 27, y(4) + 15]]} c={ink.source} /><L p={[[E / 2 + 25, y(4) + 15], [xr, y(4) + 15], [xr, y(3) + h(3) + 2]]} c={ink.output} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'number: pixels along one side of the map', shape: 'square', hollow: true, c: ink.line }, { name: 'skip connection: a copied map', line: true, dash: '4 4', c: ink.neutral }]} />
  </Figure>;
}

export function HalvingFigure() {
  const show = (row, bright) => row.map(v => String(v));
  return <Figure id="seg-halving">
    <Canvas label="Two rows of eight brightness values, 2 everywhere except one 8. In the first the 8 is at place 5, in the second at place 4. Keeping the larger of every two values gives 2 2 8 2 for both, and doing it again gives 2 8 for both." height={2 * 88} max={330}>
      {E => [[2, 2, 2, 2, 2, 8, 2, 2], [2, 2, 2, 2, 8, 2, 2, 2]].map((row, i) => { const y = i * 90, w = E / 8;
        return <g key={i}><T x={0} y={y + 10} a="start" c={ink.neutral}>{`bright pixel at place ${i ? 4 : 5}`}</T>
          <Cells x={0} y={y + 15} w={w} h={17} rows={[show(row)]} c={ink.source} /><Cells x={0} y={y + 36} w={2 * w} h={17} rows={[['2', '2', '8', '2']]} c={ink.line} /><Cells x={0} y={y + 57} w={4 * w} h={17} rows={[['2', '8']]} c={ink.line} />
          <R x={row.indexOf(8) * w} y={y + 15} w={w} h={17} r={0} c="#ffffff" sw={2.4} /></g>; })}
    </Canvas>
  </Figure>;
}

export function ShrunkFigure() {
  return <Figure id="seg-shrunk">
    <Canvas label="The true class map of the scene, then the same map after every block of 8 by 8 pixels took its commonest class, then with blocks of 16 by 16. At 8 the plates and the cup are blocky and only two fragments of the spoons are left. At 16 there is no spoon at all." height={rowHeight(3, 330)} max={440}>
      {E => <Row E={E} wide={330} items={[{ title: 'true map', file: 'classes.png' }, { title: 'blocks of 8', file: 'shrunk-8.png' }, { title: 'blocks of 16', file: 'shrunk-16.png' }]} />}
    </Canvas>
    <Key items={classKey()} />
  </Figure>;
}

export function GrowFigure() {
  const rows = [['numbers blended', ['0', '0', '0', '0', '0', '1', '3', '4', '4', '4', '4', '4']], ['scores blended', ['0', '0', '0', '0', '0', '0', '4', '4', '4', '4', '4', '4']]], full = [tone.table, tone.cloth, tone.cup, tone.plate, tone.spoon], letter = ['t', 'c', 'k', 'p', 's'];
  return <Figure id="seg-grow">
    <Canvas label="A row of six pixels, three table with class number 0 and three spoon with class number 4, is grown to twelve. Blending the class numbers gives 1 and 3 at the join: cloth and plate, which are not there. Blending one row of scores per class and then taking the best class gives six table and six spoon pixels." height={142} max={330}>
      {E => { const w = E / 12;
        const line = (y, values, size) => <g>{values.map((v, i) => <g key={i}><R x={i * size} y={y} w={size} h={18} r={0} sw={1} c="#0a0a0a" fill={full[v]} /><T x={(i + 0.5) * size} y={y + 12.6} c={v < 2 ? '#ffffff' : '#0a0a0a'}>{v}</T></g>)}</g>;
        return <g><T x={0} y={10} a="start" c={ink.text}>six pixels: 0 table, 4 spoon</T>{line(15, [0, 0, 0, 4, 4, 4], 2 * w)}
          {rows.map(([name, values], i) => <g key={name}><T x={0} y={58 + i * 56} a="start" c={i ? ink.output : ink.bad}>{`grown: ${name}`}</T>{line(63 + i * 56, values.map(Number), w)}
            {!i && <><R x={5 * w} y={63} w={2 * w} h={18} r={0} c={ink.bad} sw={2.6} /><T x={6 * w} y={95} c={ink.bad}>cloth, plate</T></>}</g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

export function NetworksFigure() {
  return <Figure id="seg-networks">
    <Canvas label="The scene and three class maps: the truth, the map from the network with skips, and the map from the network that got zeros in place of the skips. With skips the cup has its handle and the corners of the cloth are nearly sharp; the spoon at the edge is found and the one across the plates is broken into pieces. With zeros the corners are rounded, the cup has lost its handle and both spoons are missing." height={rowHeight(4)} max={520}>
      {E => <Row E={E} items={[{ title: 'picture', file: 'scene.png' }, { title: 'truth', file: 'classes.png' }, { title: 'with skips', file: 'with-skips.png' }, { title: 'zeros instead', file: 'with-zeros.png' }]} />}
    </Canvas>
    <Key items={classKey()} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const LOSSES = [['ce', 'cross-entropy'], ['dice', 'Dice loss, sum of p']];

export function PushFigure() {
  const levels = [0.5, 0.1, 0.01, 0.005];
  return <Figure id="seg-push">
    <Canvas label={LOSSES.map(([key, name]) => `${name}: background's share of the whole push is ${levels.map(p => { const q = pushes(key, 0.005, p); return `${num(100 * q.down / (q.down + q.up), 1)} percent at p = ${p}`; }).join(', ')}`).join('. ')} height={2 * 106} max={350}>
      {E => LOSSES.map(([key, name], i) => { const y = i * 108, x0 = 62, w = E - x0;
        return <g key={key}><T x={0} y={y + 10} a="start" c={ink.text}>{name}</T>
          {levels.map((p, j) => { const q = pushes(key, 0.005, p), share = q.down / (q.down + q.up), top = y + 17 + j * 21;
            return <g key={p}><T x={0} y={top + 12} a="start" c={ink.muted}>{`p = ${num(p, 3)}`}</T><R x={x0} y={top} w={w * share} h={17} r={0} sw={0} c="none" fill={tone.table} /><R x={x0 + w * share} y={top} w={w * (1 - share)} h={17} r={0} sw={0} c="none" fill={tone.spoon} />
              <L plain c="#ffffff" sw={1} dash="3 3" p={[[x0 + w / 2, top], [x0 + w / 2, top + 17]]} /></g>; })}</g>; })}
    </Canvas>
    <Key items={[{ name: '9,950 table pixels push p down', shape: 'square', c: tone.table }, { name: '50 spoon pixels push p up', shape: 'square', c: tone.spoon }, { name: 'half', line: true, dash: '3 3', c: '#ffffff' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function DiscsFigure() {
  const rows = [[4, 0.615, 0.538], [8, 0.75, 0.405], [16, 0.882, 0.45], [32, 0.937, 0.427]];
  return <Figure id="seg-discs">
    <Canvas label={`Four discs, each with one pixel shaved off all round. ${rows.map(([r, a, b]) => `Radius ${r}: mask IoU ${a}, boundary IoU ${b}`).join('. ')}.`} height={134} max={330}>
      {E => { const k = Math.min(0.92, E / 270), at = i => (i + 0.5) * E / 4;
        return <g>{rows.map(([r], i) => <g key={r}><C x={at(i)} y={64 - r * k} r={r * k} c="none" sw={0} fill={ink.bad} /><C x={at(i)} y={64 - r * k} r={(r - 1) * k} c="none" sw={0} fill={tone.plate} /></g>)}
          {rows.map(([r, a, b], i) => <g key={r}><T x={(i + 0.5) * E / 4} y={84} c={ink.muted}>{`r = ${r}`}</T><T x={(i + 0.5) * E / 4} y={102} c={ink.text}>{a.toFixed(3)}</T><T x={(i + 0.5) * E / 4} y={120} c={ink.output}>{b.toFixed(3)}</T></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'shaved off: one pixel', shape: 'circle', c: ink.bad }, { name: 'upper row of numbers: mask IoU', shape: 'square', c: ink.text }, { name: 'lower row: boundary IoU, band of 2 pixels', shape: 'square', c: ink.output }]} />
  </Figure>;
}

export function BandFigure() {
  return <Figure id="seg-band">
    <Canvas label="A true disc of radius 32 pixels beside a prediction that holds only the outer 2 pixels of it, a thin ring. Their bands are identical, so boundary IoU is 1. Mask IoU is 0.154." height={116} max={300}>
      {E => <g>{[['truth', true], ['prediction', false]].map(([name, full], i) => { const x = (i + 0.5) * E / 2, r = 40; return <g key={name}><T x={x} y={10} c={ink.text}>{name}</T>
        <C x={x} y={62} r={r} c="none" sw={0} fill={tone.plate} /><C x={x} y={62} r={r * 30 / 32} c={full ? '#0a0a0a' : 'none'} sw={full ? 1 : 0} fill={full ? '#3f77ab' : ink.ground} /></g>; })}
      </g>}
    </Canvas>
    <Key items={[{ name: 'band inside the outline, 2 pixels wide', shape: 'circle', c: tone.plate }]} />
  </Figure>;
}

const between = name => area(moveOutline(coffee[name], -1)) / area(moveOutline(coffee[name], 1));
export const coffeeAgreement = { saucer: between('saucer'), cup: between('cup'), spoon: between('spoon') };

export function CoffeeFigure() {
  const view = [330, 55, 120, 120];
  return <Figure id="seg-coffee">
    <Canvas label={`A photograph of a coffee cup on a saucer with a spoon, and an enlarged part of the spoon's handle. Two outlines of the spoon, one pixel outside and one pixel inside the labelled one, run side by side. The masks inside them have a mask IoU of ${num(coffeeAgreement.spoon, 2)}.`} height={E => (E >= 330 ? (E - 10) / 2.5 + 20 : E / 1.5 + E + 30)} max={440}>
      {E => { const side = E >= 330, h = side ? (E - 10) / 2.5 : E / 1.5, w = 1.5 * h, z = side ? h : E, x = side ? w + 10 : 0, y = side ? 16 : h + 32, k = z / view[2], a = h / 400;
        return <g><T x={0} y={10} a="start" c={ink.text}>photograph</T><Img x={0} y={16} w={w} h={h} href="/learn-code/digital-images/coffee.png" size={[600, 400]} /><R x={view[0] * a} y={16 + view[1] * a} w={view[2] * a} h={view[3] * a} r={0} c="#ffffff" sw={2} />
          <T x={x} y={y - 6} a="start" c={ink.text}>enlarged</T><Img x={x} y={y} w={z} h={z} href="/learn-code/digital-images/coffee.png" size={[600, 400]} view={view} />
          {[[1, ink.output], [-1, '#ffffff']].map(([d, c]) => <Clipped key={d} x={x} y={y} s={z}><L plain close c="#0a0a0a" sw={2.6} p={moveOutline(coffee.spoon, d).map(([u, v]) => [x + (u - view[0]) * k, y + (v - view[1]) * k])} /><L plain close c={c} sw={1.4} p={moveOutline(coffee.spoon, d).map(([u, v]) => [x + (u - view[0]) * k, y + (v - view[1]) * k])} /></Clipped>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one pixel outside', line: true, c: ink.output }, { name: 'one pixel inside', line: true, c: '#ffffff' }]} />
    <Note>Photograph: Rachel Michetti, CC0, from scikit-image. The outline was drawn by hand for the Digital Images lesson and is good to a pixel or two.</Note>
  </Figure>;
}
const Clipped = ({ x, y, s, children }) => <Clip x={x} y={y} w={s} h={s}>{children}</Clip>;

/* ------------------------------------------------------------ section 7 */

export function PiecesFigure() {
  return <Figure id="seg-pieces">
    <Canvas label="The true class map, the connected pieces found in it, and the true objects. The pieces are four: the two touching plates came out as one. The true objects are five." height={rowHeight(3, 330)} max={440}>
      {E => <Row E={E} wide={330} items={[{ title: 'class map', file: 'classes.png' }, { title: '4 pieces', c: ink.bad, file: 'pieces.png', marks: PIECES }, { title: '5 objects', file: 'objects.png', marks: OBJECTS }]} />}
    </Canvas>
    <Note>Among the pieces and the objects, colour and number only tell one from the next. They do not name a class.</Note>
  </Figure>;
}

export function BoxMaskFigure() {
  const view = [14, 32, 35, 34];
  return <Figure id="seg-box-mask">
    <Canvas label="From a box to a mask. First the scene with a box around the larger plate. Then the part inside the box, which also holds a piece of the other plate and of the spoon. Then a mask of 28 by 28 numbers for that box. Last the mask grown to the size of the box and cut at one half, back in the picture: a disc with the spoon's bowl missing." height={rowHeight(4)} max={520}>
      {E => { const n = E >= 400 ? 4 : 2, w = (E - (n - 1) * 10) / n, k = w / 128;
        return <g><Row E={E} items={[{ title: 'box', file: 'scene.png' }, { title: 'inside it', file: 'scene.png', view }, { title: '28 × 28 mask', file: 'mask-28.png', size: [28, 28] }, { title: 'back in place', file: 'mask-back.png' }]} />
          <R x={14 * k} y={16 + 32 * k} w={35 * k} h={34 * k} r={0} c="#ffffff" sw={2.4} /></g>; }}
    </Canvas>
  </Figure>;
}

export function RoundingFigure() {
  return <Figure id="seg-rounding">
    <Canvas label="A box from x = 47 to 159 over a row of feature cells that are 16 pixels wide. Its two halves have their centres at 75 and 131. Rounded to whole cells the box becomes cells 3 to 10, which reach from 48 to 176, and the centres of its halves move to 80 and 144." height={150} max={350}>
      {E => { const x0 = 2, k = (E - 4) / 192, px = v => x0 + v * k, half = (y, a, b, c, name, dash) => <g><R x={px(a)} y={y} w={(b - a) * k} h={16} r={0} c={c} sw={2.2} dash={dash} /><L plain c={c} sw={1.2} p={[[px((a + b) / 2), y], [px((a + b) / 2), y + 16]]} />
          {[0.25, 0.75].map(f => <Mark key={f} x={px(a + f * (b - a))} y={y + 8} c={c} size={3} />)}{[0.25, 0.75].map(f => <T key={f} x={px(a + f * (b - a))} y={y + 29} c={c}>{num(a + f * (b - a), 0)}</T>)}<T x={0} y={y - 5} a="start" c={c}>{name}</T></g>;
        return <g>
          {half(17, 47, 159, '#ffffff', 'box, 47 to 159')}
          {Array.from({ length: 12 }, (_, i) => <g key={i}><R x={px(16 * i)} y={58} w={16 * k} h={20} r={0} sw={1} c={ink.axis} fill={i >= 3 && i <= 10 ? '#4a2f2a' : ink.fill} /><T x={px(16 * i + 8)} y={71.6} c={ink.neutral}>{i}</T></g>)}
          {half(100, 48, 176, ink.bad, 'whole cells, 3 to 10')}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'centre of a half', shape: 'circle', c: '#ffffff' }, { name: 'cells the rounded box takes', shape: 'square', c: '#7c4a42' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

const MASKS = [[0.9, 0.9, 0.8, 0.4, 0.1, 0.1, 0, 0], [0.1, 0.1, 0.3, 0.7, 0.9, 0.9, 0.2, 0.1], [0.1, 0, 0, 0.1, 0.1, 0.2, 0.8, 0.9]];
const queryInk = [ink.source, ink.output, ink.computed];
const mixTone = (hex, t) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), b = [20, 19, 17]; return `rgb(${v.map((c, i) => Math.round(b[i] + (c - b[i]) * t)).join(',')})`; };

export function QueriesFigure() {
  const said = ['plate 0.90, table 0.02', 'plate 0.80, table 0.05', 'plate 0.05, table 0.90'];
  return <Figure id="seg-queries">
    <Canvas label={`Three queries on a strip of eight pixels. ${MASKS.map((m, i) => `Query ${i + 1}: ${said[i]}; mask ${m.join(', ')}`).join('. ')}. Read as a class map, pixels 0 to 5 are plate and 6 and 7 are table. Read with one owner per pixel, pixels 0 to 2 belong to query 1, 3 to 5 to query 2, 6 and 7 to query 3.`} height={216} max={330}>
      {E => { const w = E / 8;
        return <g>{MASKS.map((m, i) => { const y = i * 44; return <g key={i}><T x={0} y={y + 10} a="start" c={queryInk[i]}>{`query ${i + 1}: ${said[i]}`}</T>
          {m.map((v, j) => <g key={j}><R x={j * w} y={y + 15} w={w} h={19} r={0} sw={1} c={ink.axis} fill={mixTone(queryInk[i], v * 0.8)} /><T x={(j + 0.5) * w} y={y + 28} c={v > 0.6 ? '#0a0a0a' : ink.text}>{num(v, 1)}</T></g>)}</g>; })}
          <T x={0} y={145} a="start" c={ink.text}>class of each pixel</T>
          {[0, 1, 2, 3, 4, 5, 6, 7].map(j => <g key={j}><R x={j * w} y={150} w={w} h={19} r={0} sw={1} c="#0a0a0a" fill={j < 6 ? tone.plate : tone.table} /><T x={(j + 0.5) * w} y={163} c={j < 6 ? '#0a0a0a' : '#ffffff'}>{j < 6 ? 'p' : 't'}</T></g>)}
          <T x={0} y={185} a="start" c={ink.text}>owner of each pixel</T>
          {[0, 0, 0, 1, 1, 1, 2, 2].map((q, j) => <g key={j}><R x={j * w} y={190} w={w} h={19} r={0} sw={1} c="#0a0a0a" fill={queryInk[q]} /><T x={(j + 0.5) * w} y={203} c="#0a0a0a">{q + 1}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function TilesFigure() {
  return <Figure id="seg-tiles">
    <Canvas label="A large picture divided into nine tiles. For the middle tile the network reads a larger square, the tile plus a margin on every side, and only the answers inside the tile are kept." height={166} max={260}>
      {E => { const s = 144, x = (E - s) / 2, t = s / 3, m = 15;
        return <g><R x={x + t - m} y={10 + t - m} w={t + 2 * m} h={t + 2 * m} r={0} sw={2} dash="5 4" c={ink.source} fill="#2a2213" />
          {[0, 1, 2, 3].map(i => <g key={i}><L plain c={ink.line} p={[[x + i * t, 10], [x + i * t, 10 + s]]} /><L plain c={ink.line} p={[[x, 10 + i * t], [x + s, 10 + i * t]]} /></g>)}
          <R x={x + t} y={10 + t} w={t} h={t} r={0} sw={2.6} c={ink.output} fill="#173138" /><T x={x + s / 2} y={10 + s / 2 + 3.6} c={ink.text}>kept</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'read by the network: tile and margin', line: true, dash: '5 4', c: ink.source }, { name: 'answers that are kept', line: true, c: ink.output }]} />
  </Figure>;
}
