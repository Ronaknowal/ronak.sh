import { Canvas, Figure, Key, L, Pixels, R, T, Waiting, fixed, ink, num, useSaved } from './DaShared.jsx';

/* Drawings of the diffusion alignment lesson. The images come from figures.json, written by
 * preference_model.py. */

const grey = values => values.map(v => v / 255);

/** Three judged pairs: the person's value and the reward model's value of every image. */
export function PairsFigure() {
  const { data, error } = useSaved('figures.json');
  if (!data) return <Waiting error={error} what="judged pairs" />;
  return <Figure id="pairs">
    <Canvas label="Three pairs of generated digits. For each image: the value the simulated person gives it and the value the reward model gives it. In the first two pairs the reward model gives the rejected image the higher value." max={300} height={286}>
      {E => { const x0 = (E - 236) / 2, xs = [x0 + 72, x0 + 168];
        return <g>
          <T x={xs[0]} y={12} c={ink.text}>chosen</T><T x={xs[1]} y={12} c={ink.text}>rejected</T>
          {data.pairs.map((pair, i) => { const y = 20 + i * 90;
            return <g key={i}>
              <T x={x0 + 4} y={y + 30} a="start" c={ink.muted}>{`pair ${i + 1}`}</T>
              {[pair.winner, pair.loser].map((image, j) => <g key={j}>
                <Pixels x={xs[j] - 24} y={y} values={grey(image)} cell={6} c={ink.real} />
                <T x={xs[j]} y={y + 61} c={ink.text}>{`person ${fixed(pair.judge[j], 2)}`}</T>
                <T x={xs[j]} y={y + 74} c={ink.score}>{`model ${fixed(pair.reward[j], 2)}`}</T>
              </g>)}
            </g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/** One chain read as decisions: state, the mean the network proposes, the draw that was made. */
export function ChainFigure() {
  const { data, error } = useSaved('figures.json');
  if (!data) return <Waiting error={error} what="saved chain" />;
  const rows = data.chain.slice(0, 5);
  return <Figure id="chain">
    <Canvas label="Five of the 24 decisions of one chain, from step 1000 to step 80. Each row shows the state, the mean the network proposes, the spread of the draw, and the state that was drawn. The last, noise-free jump starts from the image at step 40 and gives a digit 3, and only then is there a reward." max={330} height={408}>
      {E => { const w = Math.min(E, 300), x0 = (E - w) / 2, a = x0 + 30, b = x0 + w * 0.5, c = x0 + w - 28;
        return <g>
          <T x={a} y={12} c={ink.text}>state</T><T x={b} y={12} c={ink.text}>mean</T><T x={c} y={12} c={ink.text}>action</T>
          {rows.map((row, i) => { const y = 20 + i * 62;
            return <g key={row.t}>
              <Pixels x={a - 20} y={y} values={grey(row.state)} cell={5} c={ink.real} />
              <Pixels x={b - 20} y={y} values={grey(row.mean)} cell={5} c={ink.fake} />
              <Pixels x={c - 20} y={y} values={grey(row.next)} cell={5} c={ink.real} />
              <L p={[[a + 23, y + 20], [b - 23, y + 20]]} c={ink.fake} />
              <L p={[[b + 23, y + 20], [c - 23, y + 20]]} c={ink.line} dash="4 3" />
              <T x={a} y={y + 53} c={ink.muted}>{`t = ${row.t}`}</T><T x={b} y={y + 53} c={ink.muted}>{`σ = ${num(row.sigma, 2)}`}</T><T x={c} y={y + 53} c={ink.muted}>{`t = ${row.s}`}</T>
            </g>; })}
          <L p={[[c, 328], [c, 352], [b + 23, 352]]} c={ink.line} />
          <Pixels x={b - 20} y={332} values={grey(data.final)} cell={5} c={ink.real} />
          <T x={b} y={385} c={ink.muted}>finished</T>
          <L p={[[b - 23, 352], [a + 30, 352]]} c={ink.score} /><T x={a} y={356} c={ink.score}>reward</T>
          <T x={b} y={403} c={ink.text}>5 of 24 decisions shown</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'the network decides the mean', c: ink.fake, line: true }, { name: 'a normal draw around it', c: ink.line, line: true, dash: '4 3' }, { name: 'the last jump, no noise', c: ink.line, line: true }]} />
  </Figure>;
}

/** What each method needs to know about the reward, and where the information enters. */
export function BackpropFigure() {
  return <Figure id="backprop">
    <Canvas label="The same four-jump chain twice. With DDPO only the number r goes back, and it multiplies the push of every decision. With backpropagation the slope of the reward travels back through the finished image and through the last K decisions; here K is 2 and the first decision gets nothing." max={360} height={232}>
      {E => { const w = Math.min(E - 12, 330), x0 = (E - w) / 2, gap = (w - 24) / 4, x = i => x0 + 12 + i * gap, names = ['x', 'x', 'x', 'x', 'r'];
        const chain = (y, title) => <g>
          <T x={x0} y={y - 24} a="start" c={ink.text}>{title}</T>
          {names.map((name, i) => <g key={i}><R x={x(i) - 11} y={y - 11} w={22} h={22} c={i === 4 ? ink.score : ink.real} fill={ink.fill} /><T x={x(i)} y={y + 3.6} c={ink.text}>{name}</T>
            {i < 4 && <L p={[[x(i) + 12, y], [x(i + 1) - 12, y]]} c={i === 3 ? ink.line : ink.fake} />}</g>)}
        </g>;
        const mid = i => (x(i) + x(i + 1)) / 2;
        return <g>
          {chain(40, 'DDPO: the number r')}
          <L plain c={ink.backward} p={[[x(4), 52], [x(4), 76], [mid(0), 76]]} />
          {[0, 1, 2].map(i => <L key={i} p={[[mid(i), 76], [mid(i), 47]]} c={ink.backward} />)}
          <T x={mid(1)} y={92} c={ink.backward}>r × push</T>
          {chain(156, 'Backprop: the slope of r, K = 2')}
          {[3, 2, 1].map(i => <L key={i} p={[[x(i + 1) - 4, 176], [x(i) + 4, 176]]} c={ink.backward} />)}
          <L plain c={ink.bad} sw={2} p={[[x(1) - 4, 170], [x(1) - 4, 184]]} />
          <T x={x(1) - 4} y={198} c={ink.bad}>cut here</T>
          <T x={x(3)} y={198} c={ink.backward}>slope</T>
          <T x={x0} y={222} a="start" c={ink.muted}>x: states, r: reward</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'a decision of the tuned model', c: ink.fake, line: true }, { name: 'the last jump, no noise', c: ink.line, line: true }, { name: 'what flows back', c: ink.backward, line: true }]} />
  </Figure>;
}

/** One Diffusion-DPO training example. */
export function SharedNoiseFigure() {
  const { data, error } = useSaved('figures.json');
  if (!data) return <Waiting error={error} what="judged pair" />;
  const pair = data.pairs[2], a = Math.sqrt(0.5), noise = data.chain[0].state.map(v => v / 255 * 2 - 1);
  const mix = image => image.map((v, i) => ((a * (v / 255 * 2 - 1) + a * noise[i]) + 1) / 2);
  return <Figure id="shared-noise">
    <Canvas label="The chosen and the rejected image of one pair receive the same noise at the same step. Both noisy images go through the tuned model and through the frozen reference, which gives four prediction errors and one margin." max={340} height={262}>
      {E => { const w = Math.min(E, 300), x0 = (E - w) / 2, xs = [x0 + 40, x0 + w - 40], m = E / 2;
        return <g>
          {[['chosen', pair.winner], ['rejected', pair.loser]].map(([name, image], j) => <g key={name}>
            <T x={xs[j]} y={12} c={ink.text}>{name}</T>
            <Pixels x={xs[j] - 20} y={18} values={grey(image)} cell={5} c={ink.real} />
            <L p={[[xs[j], 60], [xs[j], 100]]} />
            <Pixels x={xs[j] - 20} y={102} values={mix(image)} cell={5} c={ink.real} />
            <L p={[[xs[j], 144], [xs[j], 166]]} />
            <T x={xs[j]} y={180} c={ink.fake}>tuned error</T><T x={xs[j]} y={194} c={ink.real}>− ref. error</T>
            <L p={[[xs[j], 200], [xs[j], 226], [m + (j ? 32 : -32), 226]]} />
          </g>)}
          <Pixels x={m - 16} y={64} values={noise.map(v => (v + 1) / 2)} cell={4} c={ink.noise} />
          <T x={m} y={58} c={ink.noise}>one noise</T>
          <T x={m} y={110} c={ink.noise}>one step t</T>
          <L p={[[m - 18, 80], [xs[0] + 4, 80]]} c={ink.noise} /><L p={[[m + 18, 80], [xs[1] - 4, 80]]} c={ink.noise} />
          <R x={m - 30} y={214} w={60} h={24} c={ink.score} fill={ink.fill} /><T x={m} y={229.6} c={ink.text}>margin</T>
        </g>; }}
    </Canvas>
  </Figure>;
}
