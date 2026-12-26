import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './RcmShared.jsx';
import { FISH_CATS, lookAhead } from '../../../data/recurrent-meta-model.js';
import results from '../../../data/recurrent-meta-results.js';

/* Drawings of the lesson Recurrent Meta-Learners. */

/** One offered bowl: colour says which food, a filled box says eaten. */
export function Meal({ x, y, bowl, eaten, w = 16 }) {
  const c = bowl ? ink.fish : ink.dry;
  return <g><R x={x} y={y} w={w} h={w} c={c} fill={eaten ? c : 'none'} sw={2} />{!eaten && <L plain c={c} sw={1.8} p={[[x + 3.5, y + 3.5], [x + w - 3.5, y + w - 3.5]]} />}</g>;
}
export const mealKey = [{ name: 'eaten (filled)', shape: 'square', c: ink.neutral }, { name: 'refused (empty, struck out)', shape: 'square', c: ink.neutral, hollow: true }];

export function TestFigure() {
  return <Figure id="rcm-test">
    <Canvas label="Offer fish once. With chance .35 it is eaten: the next fish is eaten with chance .864, so stay with fish. With chance .65 it is refused: the next fish is eaten with chance .073, so go to dry food, which is eaten with chance .6." height={150} max={330}>
      {E => { const l = E * 0.27, r = E * 0.74, m = E / 2; return <g>
        <R x={m - 50} y={2} w={100} h={22} c={ink.fish} /><T x={m} y={16.5} c={ink.text}>offer fish once</T>
        <L c={ink.neutral} p={[[m - 20, 25], [l, 58]]} /><L c={ink.neutral} p={[[m + 20, 25], [r, 58]]} />
        <T x={l - 4} y={44} a="end">.35</T><T x={r + 6} y={44} a="start">.65</T>
        <Meal x={l - 8} y={61} bowl={1} eaten={1} /><T x={l} y={92} c={ink.text}>eaten</T><Meal x={r - 8} y={61} bowl={1} eaten={0} /><T x={r} y={92} c={ink.text}>refused</T>
        <T x={l} y={110}>fish next: .864</T><T x={r} y={110}>fish next: .073</T>
        <T x={l} y={134} c={ink.fish} b>stay with fish</T><T x={r} y={134} c={ink.dry} b>back to dry, .6</T></g>; }}
    </Canvas>
  </Figure>;
}

export function PlanFigure() {
  const n = 7;
  return <Figure id="rcm-plan">
    <Canvas label="The best plan as a map. Across: how often this cat has refused fish, 0 to 6. Down: how often it has eaten fish, 0 to 6. Fish is best on the diagonal and below it, where fish was eaten at least as often as refused; dry is best above it." height={208} max={260}>
      {E => { const s = 22, x0 = (E - n * s) / 2 + 26, y0 = 36; return <g>
        <T x={x0 + n * s / 2} y={10}>times fish was refused</T>
        <T x={x0 - 24} y={y0 + 12} a="end">times</T><T x={x0 - 24} y={y0 + 25} a="end">eaten</T>
        {Array.from({ length: n }, (_, i) => <g key={i}><T x={x0 + s * (i + 0.5)} y={y0 - 6}>{i}</T><T x={x0 - 8} y={y0 + s * i + 15} a="end">{i}</T></g>)}
        {Array.from({ length: n * n }, (_, k) => { const e = Math.floor(k / n), r = k % n, [d, f] = lookAhead(FISH_CATS, [0, 0, e, r], 20 - e - r), fish = f > d; return <g key={k}><R x={x0 + s * r + 1} y={y0 + s * e + 1} w={s - 2} h={s - 2} c={fish ? ink.fish : ink.dry} fill={fish ? ink.fish : 'none'} o={0.85} />
          {!fish && <C x={x0 + s * (r + 0.5)} y={y0 + s * (e + 0.5)} r={2} c={ink.dry} fill={ink.dry} />}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'offer fish', shape: 'square', c: ink.fish }, { name: 'offer dry food (a dot)', shape: 'square', c: ink.dry, hollow: true }]} />
  </Figure>;
}

export function MachineFigure() {
  const level = [[0, 0, 0, 0], [5, 2, 7, 3], [8, 1, 4, 6]];
  return <Figure id="rcm-machine">
    <Canvas label="Three meals side by side. The box of weights is the same at every meal. The memory above it changes from meal to meal and is handed on. In come the last bowl and what came of it; out goes the next bowl." height={196} max={350}>
      {E => { const w = E / 3; return <g>
        {[0, 1, 2].map(i => { const x = i * w + w / 2; return <g key={i}>
          <T x={x} y={10} c={ink.text}>{`meal ${i + 1}`}</T>
          <Meal x={x - 8} y={18} bowl={1} eaten={i < 2 ? (i ? 0 : 1) : 1} />
          <L c={ink.neutral} p={[[x, 60], [x, 38]]} />
          <R x={x - 25} y={62} w={50} h={30} c={ink.net} /><g>{level[i].map((v, j) => <R key={j} x={x - 18 + 10 * j} y={89 - 2.6 * v} w={6} h={Math.max(1, 2.6 * v)} c="none" r={0} fill={ink.net} />)}</g>
          {i < 2 && <L c={ink.net} sw={2.2} p={[[x + 27, 77], [x + w - 27, 77]]} />}
          <L c={ink.neutral} p={[[x, 122], [x, 95]]} />
          <R x={x - 25} y={124} w={50} h={22} c={ink.neutral} fill="#2a2722" /><T x={x} y={138.5} c={ink.text}>weights</T>
          <L c={ink.neutral} p={[[x, 170], [x, 149]]} />
          {i ? <g><Meal x={x - 8} y={172} bowl={1} eaten={i === 1 ? 1 : 0} /></g> : <T x={x} y={183}>nothing</T>}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'memory, handed on to the next meal', line: true, c: ink.net }, { name: 'fish, eaten', shape: 'square', c: ink.fish }, { name: 'fish, refused', shape: 'square', c: ink.fish, hollow: true }]} />
    <p className="rcm-caption-note">Bottom row: what the network reads, the last bowl and its result. Top row: what happens at this meal. The three boxes of weights are one and the same.</p>
  </Figure>;
}

export function WipeFigure() {
  const kept = [['x', 'x', 'o'], ['o'], ['o']], cut = [['x', 'x', 'o'], ['x', 'o'], ['x', 'x', 'x', 'o']];
  const Line = ({ y, days, name, whole, s }) => { let at = 0; return <g><T x={2} y={y} a="start" c={ink.text}>{name}</T>{days.map((day, i) => { const x = 3 + at * s + i * 6; at += day.length; const w = day.length * s; return <g key={i}>
    {(!whole || !i) && <R x={x} y={y + 9} w={whole ? days.flat().length * s + 6 * (days.length - 1) : w} h={9} c="none" r={0} fill={ink.net} />}
    {day.map((v, j) => <Mark key={j} x={x + s * (j + 0.5)} y={y + 31} shape={v === 'o' ? 'circle' : 'cross'} c={v === 'o' ? ink.text : ink.muted} size={4.6} />)}
    <T x={x + w / 2} y={y + 52}>{w > 38 ? `day ${i + 1}` : i + 1}</T></g>; })}</g>; };
  return <Figure id="rcm-wipe">
    <Canvas label="Two sitters, three days each. The first keeps its memory: three looks on day 1, then one look on day 2 and one on day 3. The second is emptied every morning: three, two and four looks." height={138} max={330}>
      {E => { const s = Math.min(27, (E - 18) / 9); return <g><Line y={10} days={kept} name="memory kept" whole s={s} /><Line y={82} days={cut} name="memory emptied every morning" s={s} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'memory', line: true, c: ink.net }, { name: 'wrong room', shape: 'cross', c: ink.muted }, { name: 'cat found, the day ends', shape: 'circle', c: ink.text }]} />
  </Figure>;
}

const stories = [['', 'nothing yet'], ['F1', ''], ['F0', ''], ['F1 F0', ''], ['F1 F0 F0', ''], ['F1 F1 F0 F0', '']];
export function ChoicesFigure() {
  return <Figure id="rcm-choices">
    <Canvas label={`Chance of fish at the next meal for five networks after six stories. ${stories.map(([h]) => `${h || 'nothing'}: ${results.histories[h].map(v => fixed(v, 2)).join(', ')}`).join('. ')}.`} height={216} max={350}>
      {E => { const x0 = 88, x = v => x0 + v * (E - x0 - 12); return <g>
        <T x={2} y={12} a="start">so far</T><T x={(x(0) + x(1)) / 2} y={12}>chance of fish next</T>
        {[0, 0.5, 1].map(v => <g key={v}><L plain c={v === 0.5 ? ink.axis : ink.line} dash={v === 0.5 ? '3 4' : undefined} p={[[x(v), 20], [x(v), 194]]} /><T x={x(v)} y={209}>{v}</T></g>)}
        {stories.map(([h, name], i) => { const y = 34 + 29 * i, counts = [0, 0, (h.match(/F1/g) ?? []).length, (h.match(/F0/g) ?? []).length], [d, f] = lookAhead(FISH_CATS, counts, 20 - counts[2] - counts[3]); return <g key={h}>
          {name ? <T x={2} y={y + 3.5} a="start">{name}</T> : h.split(' ').map((m, j) => <Meal key={j} x={2 + 20 * j} y={y - 8} bowl={1} eaten={m === 'F1' ? 1 : 0} />)}
          <R x={f > d ? x(1) - 3 : x(0) - 3} y={y - 9} w={6} h={18} c="none" fill={f > d ? ink.fish : ink.dry} r={0} />
          {results.histories[h].map((v, j) => <C key={j} x={x(v)} y={y + (j - 2) * 3} r={3} c={ink.ground} fill={ink.net} sw={1} />)}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'one network (five of them)', shape: 'circle', c: ink.net }, { name: 'best plan says fish (at 1)', shape: 'square', c: ink.fish }, { name: 'best plan says dry (at 0)', shape: 'square', c: ink.dry }]} />
  </Figure>;
}

export function CourseFigure() {
  const lines = [['best', ink.text, undefined, 5], ['ucb', ink.muted, '6 4', 2], ['dry', ink.dry, '2 3', 2.2]], ys = [0.3, 0.8];
  return <Figure id="rcm-course">
    <Canvas label={`Share of cats that eat at each of 20 meals. Network: ${results.course.net[0].map(v => fixed(v, 2)).join(', ')}. Always dry: .6 at every meal.`} height={176} max={350}>
      {E => { const x = t => 30 + (t - 1) / 19 * (E - 40), y = v => 146 - (v - ys[0]) / (ys[1] - ys[0]) * 122; return <g>
        <T x={2} y={11} a="start">share that eats</T>{[0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(v => <T key={v} x={24} y={y(v) + 3.5} a="end">{`.${Math.round(v * 10)}`}</T>)}
        <L plain c={ink.axis} p={[[28, 20], [28, 148], [E - 6, 148]]} />
        {lines.map(([k, c, dash, sw]) => <L key={k} plain c={c} dash={dash} sw={sw} p={results.course[k].map((v, t) => [x(t + 1), y(v)])} />)}
        <L plain c={ink.net} sw={2} p={results.course.net[0].map((v, t) => [x(t + 1), y(v)])} />
        {results.course.net[0].map((v, t) => <C key={t} x={x(t + 1)} y={y(v)} r={2.4} c={ink.net} fill={ink.net} />)}
        {[1, 5, 10, 15, 20].map(t => <T key={t} x={x(t)} y={161}>{t}</T>)}<T x={E / 2} y={173}>meal of the stay</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'a trained network (run 1)', shape: 'circle', c: ink.net }, { name: 'best plan', line: true, c: ink.text }, { name: 'UCB, best width', line: true, dash: '6 4', c: ink.muted }, { name: 'always dry', line: true, dash: '2 3', c: ink.dry }]} />
  </Figure>;
}

export function HouseFigure() {
  const cats = ['A', 'C', 'B', 'D', 'C', 'A'], bowls = [1, 3, 2, 1, 3, null], eaten = [0, 1, 0, 0, 1, null];
  return <Figure id="rcm-house">
    <Canvas label="Six meals in the boarding house. Cat A came first and refused bowl 1. That result is read one meal later, together with the name of cat C. When cat A comes back at meal 6, the network must look back to that place." height={172} max={350}>
      {E => { const w = (E - 46) / 6, x = i => 46 + w * (i + 0.5); return <g>
        <T x={2} y={52} a="start">cat</T><T x={2} y={67} a="start">now</T><T x={2} y={96} a="start">last</T><T x={2} y={110} a="start">result</T>
        {cats.map((c, i) => <g key={i}><T x={x(i)} y={150}>{i + 1}</T>
          <R x={x(i) - w / 2 + 2} y={42} w={w - 4} h={80} c={ink.axis} />
          <T x={x(i)} y={63} c={c === 'A' ? ink.fish : ink.text} b>{c}</T>
          {i ? <g><T x={x(i)} y={95} c={i === 1 ? ink.fish : ink.text}>{`bowl${bowls[i - 1]}`.replace('bowl', '#')}</T><T x={x(i)} y={110} c={i === 1 ? ink.fish : ink.neutral}>{eaten[i - 1] ? 'ate' : 'no'}</T></g> : <T x={x(i)} y={102}>–</T>}</g>)}
        <L c={ink.fish} sw={2} p={[[x(0) + 5, 67], [x(1) - 8, 88]]} />
        <L c={ink.net} sw={2} p={[[x(5), 40], [x(5), 22], [x(1), 22], [x(1), 40]]} /><T x={(x(1) + x(5)) / 2} y={14} c={ink.net}>look back</T>
        <T x={(46 + E) / 2} y={166}>meal</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'convolution: joins a cat and its result, one step apart', line: true, c: ink.fish }, { name: 'attention: any earlier meal', line: true, c: ink.net }]} />
    <p className="rcm-caption-note">Each box is what the network reads at one meal. #1 means that the last bowl was bowl 1; below it stands whether it was eaten.</p>
  </Figure>;
}

const arms = { 'conv+attention raw': [ink.net, undefined], 'gru named': [ink.named, undefined], 'attention named': [ink.named, '6 4'], 'gru raw': [ink.muted, undefined], 'attention raw': [ink.muted, '6 4'] };
const armName = { 'conv+attention raw': 'convolution + attention', 'gru named': 'GRU, last cat named', 'attention named': 'attention, last cat named', 'gru raw': 'GRU', 'attention raw': 'attention' };
export function CurvesFigure() {
  const { arms: data, best } = results.house, mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  return <Figure id="rcm-curves">
    <Canvas label={`Share of meals eaten while training, means of the runs. ${Object.keys(data).map(k => `${armName[k]}: ${data[k].curve.map(r => fixed(mean(r), 2)).join(', ')} at steps 100 to ${data[k].steps}`).join('. ')}.`} height={186} max={350}>
      {E => { const x = s => 30 + s / 500 * (E - 42), y = v => 154 - (v - 0.3) / 0.5 * 128; return <g>
        <T x={2} y={11} a="start">share of meals eaten</T>{[0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(v => <T key={v} x={24} y={y(v) + 3.5} a="end">{`.${Math.round(v * 10)}`}</T>)}
        <L plain c={ink.axis} p={[[28, 20], [28, 156], [E - 6, 156]]} /><L plain c={ink.text} dash="2 3" p={[[28, y(best)], [E - 6, y(best)]]} />
        {Object.keys(data).map(k => <g key={k}>{data[k].curve[0].map((_, r) => <L key={r} plain c={arms[k][0]} sw={0.8} o={0.4} dash="1 3" p={data[k].curve.map((row, i) => [x(100 * i + 100), y(row[r])])} />)}
          <L plain c={arms[k][0]} dash={arms[k][1]} sw={2.6} p={[[x(0), y(1 / 3)], ...data[k].curve.map((row, i) => [x(100 * i + 100), y(mean(row))])]} /></g>)}
        {[0, 100, 200, 300, 400, 500].map(s => <T key={s} x={x(s)} y={169} a={s === 500 ? 'end' : 'middle'}>{s}</T>)}<T x={E / 2} y={182}>training steps</T></g>; }}
    </Canvas>
    <Key items={[...Object.keys(data).map(k => ({ name: armName[k], line: true, c: arms[k][0], dash: arms[k][1] })), { name: 'best possible', line: true, dash: '2 3', c: ink.text }]} />
    <p className="rcm-caption-note">Thick lines are means, thin dotted lines the single runs: five each, and three for the two kinds of attention alone, which were trained for 300 steps only. All start near .33, which is guessing.</p>
  </Figure>;
}
