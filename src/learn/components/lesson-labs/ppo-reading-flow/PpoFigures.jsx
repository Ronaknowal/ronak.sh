import { Canvas, Figure, Key, L, Mark, R, T, Waiting, hue, ink, num, useSaved } from './PpoShared.jsx';
import { MEAN, SONGS, STYLES, TRUE_CALLS, climb, coast } from '../../../data/ppo-model.js';

/* Drawings of the PPO lesson. */

export const signed = (v, digits = 2) => (Math.abs(v) < 0.5 * 10 ** -digits ? '0' : `${v > 0 ? '+' : ''}${num(v, digits)}`);
const SHAPES = ['circle', 'square', 'triangle'];

/* ------------------------------------------------------------ opening: one evening */

export function EveningFigure() {
  return <Figure id="ppo-evening">
    <Canvas label={`Ten songs in the order they were played, with the number of calls: ${SONGS.map(([s, c]) => `${STYLES[s]} ${c}`).join(', ')}. The average is 5.9.`} max={360} height={150}>
      {E => { const X = i => 24 + (i + 0.5) / 10 * (E - 30), Y = v => 12 + (9.5 - v) / 6 * 106;
        return <g>
          {[4, 6, 8].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[22, Y(v)], [E - 4, Y(v)]]} /><T x={16} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.neutral} sw={1.4} dash="5 4" p={[[22, Y(MEAN)], [E - 4, Y(MEAN)]]} />
          {SONGS.map(([s, c], i) => <g key={i}><L plain c={hue[s]} sw={1.6} p={[[X(i), Y(MEAN)], [X(i), Y(c)]]} /><Mark x={X(i)} y={Y(c)} size={4.6} shape={SHAPES[s]} c={hue[s]} /></g>)}
          <T x={X(4.5)} y={136} c={ink.muted}>songs in order, first to last</T>
        </g>; }}
    </Canvas>
    <Key items={[...STYLES.map((name, s) => ({ name: `calls for a ${name} song`, shape: SHAPES[s], c: hue[s] })), { name: 'average, 5.9 calls', line: true, c: ink.neutral, dash: '5 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 1: the mix over many looks */

const BAND_LOOKS = 60;
function Bands({ path, title }) {
  const last = path.at(-1);
  return <div><p className="ppo-name">{title}</p>
    <Canvas label={`${title}. Shares of jazz, pop and folk from look 0 to look ${path.length - 1}. At the end: ${last.map((v, i) => `${STYLES[i]} ${num(v, 2)}`).join(', ')}.`} max={300} height={158}>
      {E => { const left = 4, right = E - 40, X = i => left + i / (path.length - 1) * (right - left), Y = v => 8 + (1 - v) * 116;
        const edge = k => path.map((p, i) => [X(i), Y(p.slice(0, k).reduce((a, b) => a + b, 0))]);
        return <g>
          {[0, 1, 2].map(k => <L key={k} plain close c={hue[k]} sw={1} fill={hue[k]} o={0.3} p={[...edge(k), ...edge(k + 1).reverse()]} />)}
          {last.map((v, k) => <T key={k} x={right + 5} y={Y(last.slice(0, k).reduce((a, b) => a + b, 0) + v / 2) + 3.5 + (v < 0.07 ? (k ? -13 : -1) : 0)} a="start" c={hue[k]}>{v.toFixed(2)}</T>)}
          <T x={left} y={138} a="start" c={ink.muted}>0</T><T x={right} y={138} c={ink.muted}>{path.length - 1}</T><T x={(left + right) / 2} y={152} c={ink.muted}>looks at the notes</T>
        </g>; }}
    </Canvas></div>;
}
export function MixFigure() {
  return <Figure id="ppo-mix"><div className="ppo-pair">
    <Bands path={climb(BAND_LOOKS, 'none', 0)} title="No brake: the share of each style" />
    <Bands path={climb(BAND_LOOKS, 'clip', 0.2)} title="With the brake of section 3" /></div>
    <Key items={STYLES.map((name, s) => ({ name: `${name}, truly ${TRUE_CALLS[s]} calls`, shape: 'square', c: hue[s] }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3: who still pulls */

const CASES = [
  [1, 0.7, 'too rare so far', true], [1, 1, 'near its old chance', true], [1, 1.3, 'already likelier', false],
  [-1, 0.7, 'already rarer', false], [-1, 1, 'near its old chance', true], [-1, 1.3, 'too likely so far', true],
];
export function CasesFigure() {
  const Lane = ({ sign, rows, E }) => { const X = v => 12 + (v - 0.5) / 1 * (E - 24), up = sign > 0;
    return <g>
      <R x={X(0.8)} y={14} w={X(1.2) - X(0.8)} h={52} r={0} c="none" fill={ink.neutral} o={0.1} />
      {[0.8, 1.2].map(v => <L key={v} plain c={ink.neutral} sw={1.2} dash="4 3" p={[[X(v), 14], [X(v), 70]]} />)}
      <L plain c={ink.axis} p={[[X(0.5), 40], [X(1.5), 40]]} />
      {rows.map(([, ratio, , pulls]) => { const at = X(ratio === 1 ? 1 : ratio), go = up ? 1 : -1;
        return <g key={ratio}>{pulls && <L c={up ? ink.jazz : ink.pop} sw={2.6} p={[[at, 40], [at + go * 0.14 * (E - 24), 40]]} />}
          <Mark x={at} y={40} size={4.6} hollow={!pulls} c={pulls ? (up ? ink.jazz : ink.pop) : ink.neutral} />
          <T x={at} y={27} c={pulls ? ink.text : ink.muted} b={pulls}>{pulls ? 'pulls' : 'silent'}</T></g>; })}
      {[0.8, 1, 1.2].map(v => <T key={v} x={X(v)} y={82} c={ink.muted}>{v}</T>)}
    </g>; };
  return <Figure id="ppo-cases">
    {[[1, 'The song did better than average: it wants its choice to become likelier'], [-1, 'The song did worse than average: it wants its choice to become rarer']].map(([sign, title]) => <div key={sign}><p className="ppo-name">{title}</p>
      <Canvas label={`${title}. ${CASES.filter(c => c[0] === sign).map(([, r, what, pulls]) => `Ratio ${r}, ${what}: ${pulls ? 'pulls' : 'silent'}`).join('. ')}.`} max={400} height={88}>
        {E => <Lane sign={sign} rows={CASES.filter(c => c[0] === sign)} E={E} />}
      </Canvas></div>)}
    <p className="ppo-name">Line: ratio of new to old chance. Band: 1 − clip to 1 + clip, with clip 0.2. Arrow: where the song pulls.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: ways out */

export function RoomFigure() {
  const before = [0.2, 0.8], after = [0.36, 0.64];
  return <Figure id="ppo-room">
    <Canvas label="One good action with old chance 0.2, all others together 0.8. At rest the others have lost a fifth of their chance and hold 0.64. The good action has received the 0.16 that they gave up and holds 0.36, which is 1.8 times its old chance. Its own edge, 1.2 times, was at 0.24." max={400} height={120}>
      {E => { const X = v => 4 + v * (E - 8);
        return <g>{[[before, 24, 'before'], [after, 76, 'at rest']].map(([p, y, name]) => <g key={name}><T x={4} y={y - 6} a="start">{name}</T>
          <R x={X(0)} y={y} w={X(p[0]) - X(0)} h={18} r={0} c={ink.folk} fill={ink.folk} o={0.35} /><R x={X(p[0])} y={y} w={X(1) - X(p[0])} h={18} r={0} c={ink.neutral} fill={ink.neutral} o={0.12} />
          <T x={X(p[0] / 2)} y={y + 12.5} c={ink.text} b>{p[0]}</T><T x={X((1 + p[0]) / 2)} y={y + 12.5} c={ink.text}>others {p[1]}</T></g>)}
          <L plain c={ink.bad} sw={2} dash="4 3" p={[[X(0.24), 18], [X(0.24), 100]]} /><T x={4} y={114} a="start" c={ink.bad}>dashed: edge of the good one, 0.24</T></g>; }}
    </Canvas>
  </Figure>;
}
export function CoastFigure() {
  const runs = [['plain steps of 0.5', coast('plain', 0.5, 31), ink.pop, 'square'], ['Adam, steps of 0.05', coast('adam', 0.05, 31), ink.jazz, 'circle']];
  return <Figure id="ppo-coast">
    <p className="ppo-name">Upwards: ratio of the good action, new chance over old.</p>
    <Canvas label={`Ratio of the good action over 30 steps. ${runs.map(([n, p]) => `${n}: highest ${num(Math.max(...p.map(r => r.ratio)), 2)}`).join('; ')}. After the edge at 1.2 no sample pulls.`} max={400} height={166}>
      {E => { const left = 28, right = E - 8, X = i => left + i / 30 * (right - left), Y = v => 10 + (1.5 - v) / 0.5 * 118;
        return <g>{[1, 1.2, 1.4].map(v => <g key={v}><L plain c={v === 1.2 ? ink.neutral : ink.grid} dash={v === 1.2 ? '5 4' : undefined} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          {runs.map(([name, path, c, shape]) => <g key={name}><L plain c={c} sw={1.8} p={path.map((r, i) => [X(i), Y(r.ratio)])} />{path.map((r, i) => <Mark key={i} x={X(i)} y={Y(r.ratio)} size={2.6} shape={shape} c={c} hollow={!r.pulls} />)}</g>)}
          {[0, 10, 20, 30].map(v => <T key={v} x={X(v)} y={143} c={ink.muted}>{v}</T>)}<T x={(left + right) / 2} y={159} c={ink.muted}>steps on the same batch</T></g>; }}
    </Canvas>
    <Key items={[...runs.map(([name, , c, shape]) => ({ name, shape, c })), { name: 'hollow: no sample pulls', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'edge, 1.2', line: true, c: ink.neutral, dash: '5 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the loop */

export function LoopFigure() {
  const Box = ({ x, y, w, h, title, lines, dash }) => <g><R x={x} y={y} w={w} h={h} c={ink.line} fill={ink.fill} dash={dash} /><T x={x + w / 2} y={y + 14} c={ink.text} b>{title}</T>{lines.map((line, i) => <T key={line} x={x + w / 2} y={y + 28 + i * 13}>{line}</T>)}</g>;
  return <Figure id="ppo-loop">
    <Canvas label="One update. The current policy collects 2,048 steps. Log-chances, advantages and value targets are computed once and frozen. Then ten passes: shuffle, cut into eight minibatches, one Adam step on each. Then the batch is thrown away and the new policy collects the next one." max={236} height={286}>
      {E => { const x = 12, w = E - 40, mid = x + w / 2;
        return <g>
          <Box x={x} y={4} w={w} h={48} title="collect" lines={['8 copies × 256 steps', 'with the current policy']} />
          <L c={ink.neutral} p={[[mid, 58], [mid, 72]]} />
          <Box x={x} y={73} w={w} h={61} title="compute once, freeze" lines={['old log-chances', 'advantages (GAE)', 'value targets']} dash="5 3" />
          <L c={ink.neutral} p={[[mid, 137], [mid, 151]]} />
          <Box x={x} y={152} w={w} h={84} title="10 passes" lines={['shuffle the 2,048 steps', '8 minibatches of 256', 'one Adam step on each']} />
          {Array.from({ length: 8 }, (_, i) => <R key={i} x={mid - 60 + i * 15} y={217} w={12} h={11} r={1} c={ink.pop} fill={ink.pop} o={0.3} />)}
          <L c={ink.neutral} p={[[mid, 239], [mid, 253]]} />
          <T x={mid} y={268} c={ink.text}>throw the batch away</T>
          <L c={ink.neutral} p={[[mid + 62, 264], [E - 10, 264], [E - 10, 26], [x + w + 2, 26]]} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: value clipping */

export function ValueClipFigure() {
  const old = -40, target = -60, loss = v => (v - target) ** 2, clipped = v => Math.max(loss(v), loss(old + Math.max(-0.2, Math.min(0.2, v - old))));
  const at = Array.from({ length: 121 }, (_, i) => -40.6 + i * 0.0075);
  return <Figure id="ppo-value-clip">
    <p className="ppo-name">Upwards: error of the critic for one sample.</p>
    <Canvas label="Squared error of the critic close to its old value of −40, with the target far away at −60. The plain error keeps falling towards the target. The clipped error is flat from −40.2 on." max={400} height={160}>
      {E => { const left = 34, right = E - 10, X = v => left + (v + 40.6) / 0.9 * (right - left), Y = v => 10 + (414 - v) / 42 * 108;
        return <g>{[380, 390, 400, 410].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.jazz} sw={1.8} dash="6 4" p={at.map(v => [X(v), Y(loss(v))])} /><L plain c={ink.pop} sw={2.6} p={at.map(v => [X(v), Y(clipped(v))])} />
          <Mark x={X(old)} y={Y(400)} size={4.4} c={ink.text} />
          {[-40.4, -40.2, -40].map(v => <T key={v} x={X(v)} y={134} c={ink.muted}>{num(v, 1)}</T>)}<T x={(left + right) / 2} y={151} c={ink.muted}>← −60 is far away · new value</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'squared error', line: true, c: ink.jazz, dash: '6 4' }, { name: 'with value clipping: the larger of the two', line: true, c: ink.pop }, { name: 'old value', shape: 'circle', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 1: 20,000 evenings */

export function EveningsFigure() {
  const { data, error } = useSaved('evenings.json');
  if (!data) return <Waiting error={error} what="20,000 evenings" />;
  return <Figure id="ppo-evenings">
    <p className="ppo-name">Upwards: number of evenings, out of 20,000.</p>
    <div className="ppo-pair">{[['none 0', 'No brake, 300 looks', ink.none], ['clip 0.2', 'With the brake of section 3', ink.clip]].map(([key, title, c]) => {
      const counts = data[key], bad = counts.slice(0, 13).reduce((a, b) => a + b, 0);
      return <div key={key}><p className="ppo-name">{title}</p>
        <Canvas label={`${title}. How many of 20,000 evenings changed the true average by how much. Below zero: ${(bad / 200).toFixed(0)} percent. Lowest bar with evenings: ${num(-1.3 + 0.1 * counts.findIndex(v => v > 0), 1)}.`} max={300} height={150}>
          {E => { const left = 36, right = E - 6, X = v => left + (v + 1.3) / 2 * (right - left), top = 13000, Y = v => 10 + (1 - v / top) * 104;
            return <g>{[0, 5000, 10000].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 4} y={Y(v) + 3.5} a="end" c={ink.muted}>{v ? `${v / 1000}k` : 0}</T></g>)}
              {counts.map((v, i) => <R key={i} x={X(-1.3 + i * 0.1) + 0.5} y={Y(v)} w={(right - left) / 20 - 1} h={Y(0) - Y(v)} r={0} sw={1} c={i < 13 ? ink.none : ink.neutral} fill={i < 13 ? ink.none : ink.neutral} o={i < 13 ? 0.6 : 0.3} />)}
              <L plain c={ink.text} sw={1.4} dash="4 3" p={[[X(0), 8], [X(0), Y(0) + 3]]} />
              {[-1, -0.5, 0, 0.5].map(v => <T key={v} x={X(v)} y={129} c={ink.muted}>{num(v, 1)}</T>)}<T x={(left + right) / 2} y={145} c={ink.muted}>change in calls a song</T></g>; }}
        </Canvas></div>; })}</div>
    <Key items={[{ name: 'evenings that made the mix worse', shape: 'square', c: ink.none }, { name: 'evenings that made it better', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: brake and passes */

const ARM_NAMES = { 'clip-1': 'Clip 0.2, 1 pass', 'none-1': 'No clipping, 1 pass', 'clip-10': 'Clip 0.2, 10 passes', 'none-10': 'No clipping, 10 passes' };
const middle = values => { const x = [...values].sort((a, b) => a - b), n = x.length; return x.reduce((sum, v, i) => sum + v * Math.max(0, Math.min(1, Math.min(i + 1, 0.75 * n) - Math.max(i, 0.25 * n))), 0) / (0.5 * n); };
export function BrakeFigure() {
  const { data, error } = useSaved('runs-summary.json');
  if (!data) return <Waiting error={error} what="saved runs" />;
  return <Figure id="ppo-brake">
    <p className="ppo-name">Upwards: evaluation return, with exploration off and in the original rewards. Higher is better.</p>
    <div className="ppo-pair">{Object.entries(ARM_NAMES).map(([key, name]) => { const arm = data.brake.find(a => a.arm === key), title = `${name}, step ${arm.step}`, c = key.startsWith('clip') ? ink.clip : ink.none;
      const mean = arm.curves[0].map((_, i) => middle(arm.curves.map(run => run[i])));
      return <div key={key}><p className="ppo-name">{title}</p>
        <Canvas label={`${title}, ${arm.curves.length} runs. Middle-half mean of the evaluation return after 10,240 to 61,440 steps: ${mean.map(v => num(v, 0)).join(', ')}.`} max={300} height={150}>
          {E => { const left = 40, right = E - 30, X = i => left + (i + 1) / 6 * (right - left), Y = v => 8 - v / 1700 * 110;
            return <g>{[0, -500, -1000, -1500].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 4} y={Y(v) + 3.5} a="end" c={ink.muted}>{num(v, 0)}</T></g>)}
              <L plain c={ink.neutral} sw={1.2} dash="4 3" p={[[left, Y(-700)], [right, Y(-700)]]} />
              {arm.curves.map((run, i) => <L key={i} plain c={c} sw={0.8} o={0} p={run.map((v, j) => [X(j), Y(v)])} />)}
              <L plain c={ink.pop} sw={3.2} p={mean.map((v, j) => [X(j), Y(v)])} />
              {arm.curves.map((run, i) => <Mark key={i} x={right + 7 + (i % 4) * 6} y={Y(run[5])} size={1.8} c={c} />)}
              {[0, 20, 40, 60].map(v => <T key={v} x={left + v * 1000 / 61440 * (right - left)} y={131} c={ink.muted}>{v}</T>)}<T x={(left + right) / 2} y={146} c={ink.muted}>thousand steps</T></g>; }}
        </Canvas></div>; })}</div>
    <Key items={[{ name: 'one run with clipping', line: true, c: ink.clip }, { name: 'one run without clipping', line: true, c: ink.none }, { name: 'dots: final score of each of the 16 runs, set apart to be seen', shape: 'circle', c: ink.clip }, { name: 'mean of the middle half of the runs', line: true, c: ink.pop }, { name: '−700: a run that ends below it did not learn', line: true, c: ink.neutral, dash: '4 3' }]} />
  </Figure>;
}
