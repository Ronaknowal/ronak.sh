import { Canvas, Figure, Key, L, Mark, Pixels, R, T, Waiting, ink, num, useSaved } from './RaShared.jsx';

/* Static drawings of the RAE lesson. Colour roles are declared in RaShared.jsx. The three latents keep one
 * colour and one mark everywhere: narrow (cyan square), wide (amber diamond), features (violet circle). */

export const latents = {
  narrow: { name: 'narrow, 16 numbers', c: ink.input, shape: 'square' },
  wide: { name: 'wide, 256 numbers', c: ink.param, shape: 'diamond' },
  features: { name: 'features, 256 numbers', c: ink.computed, shape: 'circle' },
};
const grey = values => values.map(v => v / 16);

/* ------------------------------------------------------------ the opening: two first stages */

export function StagesFigure() {
  const { data, error } = useSaved('encoders.json');
  if (!data) return <Waiting error={error} what="saved digits" />;
  const p = data.pictures;
  return <Figure id="stages">
    <Canvas label="Two first stages for the same digit, side by side. Left, a reconstruction latent: a trained encoder turns the image into 4 tokens of 4 numbers, and a trained decoder rebuilds the image. Right, a representation autoencoder: a frozen encoder, trained beforehand without rebuilding anything, turns the image into 4 tokens of 64 numbers, and only the decoder is trained. In both, the diffusion model works on the tokens between encoder and decoder."
      height={262} max={330}>
      {E => { const half = E / 2;
        const column = (m, title, how, frozen, n, back) => <g>
          <T x={m} y={10} c={ink.text} b>{title}</T>
          <Pixels x={m - 20} y={17} values={grey(p.opening.image)} cell={5} c={ink.input} />
          <L p={[[m, 59], [m, 70]]} />
          <R x={m - 48} y={72} w={96} h={30} r={3} c={frozen ? ink.neutral : ink.param} fill={ink.fill} dash={frozen ? '4 3' : undefined} />
          <T x={m} y={83.7}>encoder</T><T x={m} y={97.3} c={frozen ? ink.neutral : ink.param}>{how}</T>
          <L p={[[m, 103], [m, 113]]} />
          {[0, 1, 2, 3].map(i => <g key={i}>{Array.from({ length: n }, (_, j) => <R key={j} x={m - n * (n === 4 ? 8 : 1.6) / 2 + j * (n === 4 ? 8 : 1.6)} y={116 + i * 9} w={n === 4 ? 7 : 1} h={7} r={0} sw={0} c="none" fill={ink.computed} />)}</g>)}
          <T x={m} y={164} c={ink.computed}>{`4 tokens × ${n}`}</T>
          <L p={[[m, 169], [m, 178]]} />
          <R x={m - 48} y={180} w={96} h={30} r={3} c={ink.param} fill={ink.fill} />
          <T x={m} y={191.7}>decoder</T><T x={m} y={205.3} c={ink.param}>trained</T>
          <L p={[[m, 211], [m, 219]]} />
          <Pixels x={m - 20} y={221} values={grey(p.opening[back])} cell={5} c={ink.input} />
        </g>;
        return <g>
          {column(half / 2, 'reconstruction', 'trained', false, 4, 'narrow')}
          {column(half * 1.5, 'representation', 'frozen', true, 64, 'features')}
        </g>; }}
    </Canvas>
    <p className="ra-caption-note">Every violet cell is one number of the latent. The diffusion model of stage two learns to produce the violet cells, never pixels. Both rebuilt digits come from the lesson’s trained networks.</p>
  </Figure>;
}

/* ------------------------------------------------------------ reading digits through noise */

export function ReadingFigure() {
  const { data, error } = useSaved('noise-and-width.json');
  if (!data) return <Waiting error={error} what="saved curves" />;
  return <Figure id="reading">
    <Canvas label={`Share of held-out digits named correctly from a noisy latent, against the noise level t. ${Object.entries(data.curves).map(([name, v]) => `${latents[name].name}: ${v[10]} at t = 0.5, ${v[16]} at t = 0.8, ${v[19]} at t = 0.95`).join('. ')}. Guessing gives 0.1.`} height={192} max={360}>
      {E => { const left = 28, right = E - 8, top = 24, bottom = 154, px = t => left + t * (right - left), py = v => bottom - v * (bottom - top);
        return <g>
          {[0, 0.5, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={2} y={11} a="start">share of digits named correctly</T>
          <L plain c={ink.muted} sw={1.2} dash="3 4" p={[[left, py(0.1)], [right, py(0.1)]]} />
          {[0, 0.25, 0.5, 0.75, 1].map(v => <T key={v} x={px(v)} y={bottom + 14} a={v === 1 ? 'end' : 'middle'} c={ink.muted}>{num(v)}</T>)}
          <T x={(left + right) / 2} y={bottom + 31}>noise level t</T>
          {Object.entries(data.curves).map(([name, v]) => <g key={name}>
            <L plain c={latents[name].c} sw={2} p={v.map((a, i) => [px(data.levels[i]), py(a)])} />
            {v.map((a, i) => (i % 3 === 1 ? <Mark key={i} x={px(data.levels[i])} y={py(a)} c={latents[name].c} shape={latents[name].shape} size={3.2} /> : null))}
          </g>)}
        </g>; }}
    </Canvas>
    <Key items={[...Object.values(latents).map(v => ({ name: v.name, shape: v.shape, c: v.c })), { name: 'guessing, 0.1', line: true, dash: '3 4', c: ink.muted }]} />
  </Figure>;
}

/* ------------------------------------------------------------ the wide head */

export function HeadFigure() {
  return <Figure id="head">
    <Canvas label="The network with a wide head, sizes of the paper's largest model. The noisy tokens, 768 numbers each, enter twice. They go into the body, 28 blocks of width 1152, which also reads the noise level and the class. And they go directly into the head, 2 blocks of width 2048. The body's output tells the head how to treat each token. The noise level also reaches the head directly, which is not drawn. The head's last linear map gives the velocity, 768 numbers per token." height={236} max={320}>
      {E => { const m = E / 2, a = m - 58, b = m + 58, c = a - 21, d = a + 27;
        return <g>
          <R x={m - 62} y={6} w={124} h={20} r={3} c={ink.noise} fill={ink.fill} /><T x={m} y={19.6} c={ink.noise}>noisy tokens, 768</T>
          <L p={[[d, 27], [d, 74]]} />
          <L p={[[b, 27], [b, 138]]} />
          <T x={c} y={41} c={ink.linear}>noise level,</T><T x={c} y={54.6} c={ink.linear}>class</T>
          <L c={ink.linear} p={[[c, 59], [c, 74]]} />
          <R x={a - 50} y={76} w={100} h={44} r={3} c={ink.param} fill={ink.fill} />
          <T x={a} y={87.6} c={ink.text} b>body</T><T x={a} y={101.2}>28 blocks</T><T x={a} y={114.8} c={ink.param}>width 1152</T>
          <L c={ink.computed} p={[[a, 121], [a, 159], [b - 57, 159]]} />
          <T x={a - 50} y={173} a="start" c={ink.computed}>one condition</T><T x={a - 50} y={186.6} a="start" c={ink.computed}>per token</T>
          <R x={b - 55} y={140} w={110} h={44} r={3} c={ink.param} fill={ink.fill} sw={2.4} />
          <T x={b} y={151.6} c={ink.text} b>head</T><T x={b} y={165.2}>2 blocks</T><T x={b} y={178.8} c={ink.param}>width 2048</T>
          <L p={[[b, 185], [b, 204]]} />
          <R x={b - 45} y={206} w={90} h={20} r={3} c={ink.noise} fill={ink.fill} /><T x={b} y={219.6} c={ink.noise}>velocity, 768</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ samples */

export const runNames = {
  'narrow-w64-s1': 'narrow', 'narrow-w32-s1': 'narrow, width 32', 'narrow-w64-s1-align': 'narrow, aligned',
  'features-w64-s4': 'features', 'features-w64-s1': 'features, no shift', 'features-w32-s4': 'features, width 32',
  'features-w32-s1': 'features, width 32, no shift', 'wide-w64-s4': 'wide', 'wide-w64-s1': 'wide, no shift',
  'features-w32-s4-head': 'features, width 32, head', 'features-w64-s4-head': 'features, width 64, head',
  'features-w32-s4-clean': 'features, width 32, clean target',
};

export function SamplesFigure() {
  const { data, error } = useSaved('stage-two.json');
  if (!data) return <Waiting error={error} what="saved samples" />;
  const rows = ['narrow-w64-s1', 'wide-w64-s4', 'features-w64-s4', 'features-w32-s4'];
  return <Figure id="samples">
    <Canvas label={`Ten samples from each of four networks, first training seed, asked for the digits ${data.asked.join(', ')}. Rows: ${rows.map(r => runNames[r]).join('; ')}.`} height={rows.length * 42 + 4} max={330}>
      {E => { const cell = Math.min(2.9, (E - 24) / 80), step = 8 * cell + 2, x0 = (E - 10 * step) / 2;
        return <g>{rows.map((r, i) => <g key={r}>
          <T x={x0} y={11 + i * 42} a="start" c={latents[r.split('-')[0]].c}>{runNames[r]}</T>
          {data.pictures[r].map((v, j) => <Pixels key={j} x={x0 + j * step} y={16 + i * 42} values={v} cell={cell} c={ink.line} />)}
        </g>)}</g>; }}
    </Canvas>
    <p className="ra-caption-note">{`Asked for: ${data.asked.join(', ')}. The first ten samples of the first training seed, not picked. Unless its row says otherwise, a network has width 64; both 256-number latents use the shift α = 4.`}</p>
  </Figure>;
}

/* ------------------------------------------------------------ REPA against RAE */

export function AlignFigure() {
  return <Figure id="align">
    <Canvas label="Two uses of the same frozen encoder. Left, REPA: the diffusion model works on the VAE latent, and during training the output of one of its early blocks is pulled towards the frozen encoder's tokens of the clean image. The encoder is not needed for sampling. Right, RAE: the frozen encoder's tokens are the latent itself, and the diffusion model learns to produce them." height={232} max={330}>
      {E => { const a = E / 4, b = E * 0.75;
        const box = (x, y, lines, c, dash) => <g><R x={x - 50} y={y} w={100} h={6.4 + lines.length * 13.6} r={3} c={c} fill={ink.fill} dash={dash} />{lines.map((s, i) => <T key={i} x={x} y={y + 12.6 + i * 13.6} c={i ? c : ink.text}>{s}</T>)}</g>;
        return <g>
          <T x={a} y={11} c={ink.text} b>REPA</T><T x={b} y={11} c={ink.text} b>RAE</T>
          {box(a, 20, ['VAE latent', 'plus noise'], ink.noise)}
          <L p={[[a, 54.6], [a, 62.6]]} />
          {box(a, 64, ['early blocks'], ink.param)}
          <L p={[[a, 85], [a, 94]]} />
          {box(a, 96, ['later blocks'], ink.param)}
          <L p={[[a, 117], [a, 126]]} />
          {box(a, 128, ['velocity'], ink.noise)}
          <L plain c={ink.computed} dash="4 3" sw={1.8} p={[[a - 51, 74], [a - 55.5, 74], [a - 55.5, 194], [a - 51, 194]]} />
          <T x={a} y={168} c={ink.computed}>made similar</T>
          {box(a, 178, ['frozen tokens', 'clean image'], ink.computed, '4 3')}
          {box(b, 20, ['frozen tokens', 'plus noise'], ink.noise)}
          <L p={[[b, 54.6], [b, 62.6]]} />
          {box(b, 64, ['all blocks', 'wide head'], ink.param)}
          <L p={[[b, 98.6], [b, 126]]} />
          {box(b, 128, ['velocity'], ink.noise)}
          <T x={b} y={183} c={ink.computed}>tokens are</T><T x={b} y={196.6} c={ink.computed}>the latent</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'extra training loss, not a part of sampling', line: true, dash: '4 3', c: ink.computed }]} />
  </Figure>;
}
