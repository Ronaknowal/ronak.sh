import { Canvas, Figure, Key, L, Mark, Pixels, R, T, Table, Waiting, ink, num, useSaved } from './GmShared.jsx';

/* Drawings of the generative metrics lesson. */

/* ------------------------------------------------------------ section 1: the image sets */

const shown = [
  ['real digits', 'held out from training', ink.real],
  ['copier', 'returns training images', ink.fake],
  ['drops 8 and 9', 'copies without 8, 9', ink.fake],
  ['blurs', 'the copies, smoothed', ink.fake],
  ['ten images', 'one per digit, repeated', ink.fake],
  ['noise in 10%', 'one in ten is noise', ink.fake],
  ['latent diffusion', 'trained model', ink.fake],
  ['VAE', 'trained model', ink.fake],
];

export function GeneratorsFigure() {
  const { data, error } = useSaved('report.json');
  return <Figure id="generators">{!data ? <Waiting error={error} what="image sets" /> :
    <Canvas label={`Images from the reference set and from seven generators: ${shown.map(([name, note]) => `${name}, ${note}`).join('; ')}.`} max={340} height={shown.length * 44 + 2}>
      {E => { const many = E >= 300 ? 8 : 6, step = (E - 4) / many, cell = Math.min(3.6, (step - 4) / 8);
        return <g>{shown.map(([name, note, c], i) => <g key={name}>
          <T x={2} y={i * 44 + 10} a="start" c={c} b>{name}</T>
          {name.length + note.length < E / 6.4 - 3 && <T x={E - 2} y={i * 44 + 10} a="end" c={ink.muted}>{note}</T>}
          {data.gallery[name].slice(0, many).map((image, j) => <Pixels key={j} x={2 + j * step} y={i * 44 + 14} values={image} cell={Math.min(cell, 3.2)} c={c} />)}
        </g>)}</g>; }}
    </Canvas>}</Figure>;
}

export function ReaderFigure() {
  return <Figure id="reader">
    <Canvas label="An image goes into the reader. Two things come out: its class probabilities, used by the Inception Score in section 2, and its features, used by the scores in sections 3 to 5." max={320} height={142}>
      {E => { const mid = E / 2, w = 104, cols = [[E / 4, 'probabilities', 'section 2', ink.score], [3 * E / 4, 'features', 'sections 3–5', ink.fake]];
        return <g>
          <R x={mid - 104} y={4} w={72} h={26} c={ink.fake} fill={ink.fill} /><T x={mid - 68} y={21} c={ink.fake}>image</T>
          <L p={[[mid - 30, 17], [mid - 2, 17]]} />
          <R x={mid} y={4} w={84} h={26} c={ink.neutral} fill={ink.fill} r={6} /><T x={mid + 42} y={21} c={ink.text}>reader</T>
          {cols.map(([x, name, where, c]) => <g key={name}>
            <L p={[[mid + 42, 32], [x, 74]]} />
            <R x={x - w / 2} y={78} w={w} h={26} c={c} fill={ink.fill} /><T x={x} y={95} c={c}>{name}</T>
            <T x={x} y={124} c={ink.muted}>{where}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: what two moments cannot see */

const bell = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
export function TwoHumpFigure() {
  const s = Math.sqrt(1 - 0.95 ** 2), one = x => bell(x, 0, 1), two = x => 0.5 * bell(x, -0.95, s) + 0.5 * bell(x, 0.95, s);
  const xs = Array.from({ length: 241 }, (_, i) => -3 + i * 0.025);
  return <Figure id="two-humps">
    <Canvas label="Two densities with mean 0 and variance 1: a single bell at 0, and two narrow humps at minus 0.95 and 0.95. The Fréchet distance between them is 0." max={320} height={138}>
      {E => { const px = x => 12 + (x + 3) / 6 * (E - 24), py = y => 100 - y * 130;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[8, 100], [E - 8, 100]]} />
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={114} c={ink.muted}>{num(v)}</T>)}
          <T x={E / 2} y={131} c={ink.muted}>value of one feature</T>
          <L plain c={ink.real} sw={2.2} p={xs.map(x => [px(x), py(one(x))])} />
          <L plain c={ink.fake} sw={2.2} p={xs.map(x => [px(x), py(two(x))])} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'real: one hump, mean 0, variance 1', line: true, c: ink.real }, { name: 'generated: two humps, mean 0, variance 1', line: true, c: ink.fake }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: balls that can be counted */

const tinyReal = [[0, 0], [1, 0], [0, 1], [1, 1], [5, 1]], tinyFake = [[0.5, 0.5], [0.4, 0.6], [3, 1], [3, 2.5]], tinyRadius = [1, 1, 1, 1, 4];
export function TinyBallsFigure() {
  return <Figure id="tiny-balls">
    <Canvas label="Five real points: four at the corners of a unit square with balls of radius 1, and an outlier at (5, 1) with a ball of radius 4. Four generated points: two inside the square, covered by all four small balls, and two near x = 3, covered only by the outlier's ball." max={330} height={E => (E - 8) / 11 * 9 + 4}>
      {E => { const u = (E - 8) / 11, px = x => 4 + (x + 1.5) * u, py = y => 2 + (5.3 - y) * u;
        return <g>
          {tinyReal.map(([x, y], i) => <L key={`b${i}`} plain close c={ink.real} sw={i === 4 ? 1.8 : 1.2} dash={i === 4 ? '6 4' : undefined} fill={ink.real} o={0.05}
            p={Array.from({ length: 72 }, (_, j) => [px(x + tinyRadius[i] * Math.cos(j * Math.PI / 36)), py(y + tinyRadius[i] * Math.sin(j * Math.PI / 36))])} />)}
          {tinyReal.map(([x, y], i) => <Mark key={`r${i}`} x={px(x)} y={py(y)} c={ink.real} size={4} />)}
          {tinyFake.map(([x, y], i) => <Mark key={`f${i}`} x={px(x)} y={py(y)} c={ink.fake} shape="square" size={3.6} />)}
          <T x={4} y={py(-1.65)} a="start" c={ink.real}>radius 1</T>
          <T x={px(5)} y={py(1) + 16} c={ink.real}>outlier, radius 4</T>
          <T x={px(3)} y={py(2.5) - 9} c={ink.fake}>1 ball</T>
          <T x={px(3)} y={py(1) - 9} c={ink.fake}>1 ball</T>
          <T x={4} y={py(2.25)} a="start" c={ink.fake}>4 balls</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'real point and its ball', c: ink.real, shape: 'circle' }, { name: 'generated point', c: ink.fake, shape: 'square' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: one image and one caption */

export function ClipFigure() {
  return <Figure id="clip-score">
    <Canvas label="An image goes through the image encoder and a caption through the text encoder. Each encoder gives one arrow of length 1, drawn in the colour of its input. The CLIP score is the cosine of the angle between the two arrows." max={320} height={E => (E >= 300 ? 126 : 236)}>
      {E => { const wide = E >= 300, bw = 98, ox = wide ? 214 : 78, oy = wide ? 112 : 226, r = 88;
        const at = a => [ox + r * Math.cos(a), oy - r * Math.sin(a)], a1 = 0.35, a2 = 1.25;
        const rows = [['image', 'image encoder', ink.fake, 4], ['caption', 'text encoder', ink.real, 62]];
        return <g>
          {rows.map(([name, box, c, y]) => <g key={name}>
            <R x={2} y={y} w={62} h={24} c={c} fill={ink.fill} /><T x={33} y={y + 15.6} c={c}>{name}</T>
            <L p={[[66, y + 12], [80, y + 12]]} />
            <R x={82} y={y} w={bw} h={24} c={ink.neutral} fill={ink.fill} r={6} /><T x={82 + bw / 2} y={y + 15.6} c={ink.text}>{box}</T>
            <L c={c} sw={2.2} p={[[82 + bw + 2, y + 12], [82 + bw + 20, y + 12]]} />
          </g>)}
          <T x={wide ? 91 : 118} y={112} c={ink.muted}>two arrows of length 1</T>
          <L c={ink.fake} sw={2.2} p={[[ox, oy], at(a2)]} /><L c={ink.real} sw={2.2} p={[[ox, oy], at(a1)]} />
          <L plain c={ink.score} sw={2} p={Array.from({ length: 21 }, (_, i) => { const a = a1 + (a2 - a1) * i / 20; return [ox + 30 * Math.cos(a), oy - 30 * Math.sin(a)]; })} />
          <T x={ox + 42 * Math.cos(0.8)} y={oy - 42 * Math.sin(0.8) + 3} a="start" c={ink.score}>angle</T>
          <T x={at(a2)[0] + 5} y={at(a2)[1] + 6} a="start" c={ink.fake}>image</T>
          <T x={at(a1)[0]} y={at(a1)[1] + 21} a="middle" c={ink.real}>caption</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: which score sees which fault */

export const blindRows = ['copier', 'drops 8 and 9', 'blurs', 'ten images', 'noise in 10%', 'latent diffusion', 'VAE'];
export function ReportTable() {
  const { data, error } = useSaved('report.json');
  if (!data) return <Waiting error={error} what="scores" />;
  const [lo, hi] = data.rows['held-out range'], digits = [2, 2, 0, 3, 3, 3, 3, 3], format = (v, j) => num(v, digits[j]);
  const keep = [0, 1, 3, 4, 6, 7];
  return <Table caption="Six of the scores for every set. Bold: outside the lowest to highest value of 400 draws of 540 real training digits; for near-copies, above 0.1."
    headings={['set', 'IS', 'Fréchet', 'precision', 'recall', 'coverage', 'near-copies']}
    rows={[['real draws', ...keep.map(j => (j === 7 ? '0.05 (held-out)' : `${format(lo[j], j)} to ${format(hi[j], j)}`))],
      ...blindRows.map(name => [name, ...keep.map(j => { const v = data.rows[name][j], out = j === 7 ? v > 0.1 : v < lo[j] || v > hi[j]; return out ? <strong key={j}>{format(v, j)}</strong> : format(v, j); })])]} />;
}
