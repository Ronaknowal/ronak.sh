import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './BrlShared.jsx';
import { PAST, belief, weekValue } from '../../../data/belief-rl-model.js';

/* Drawings of the lesson Meta-RL: PEARL, VariBAD & Context-Based Adaptation. */

const Door = ({ x, y, w = 22, h = 32, name, c = ink.neutral, open = false }) => <g>
  <R x={x - w / 2} y={y} w={w} h={h} c={c} fill={open ? c : ink.fill} o={open ? 0.3 : 1} r={1} sw={1.8} />
  <C x={x + w / 2 - 5} y={y + h / 2 + 4} r={1.5} c={c} fill={c} sw={1} /><T x={x - 3} y={y + 14} c={ink.text} b>{name}</T></g>;

export function CorridorFigure() {
  return <Figure id="brl-corridor">
    <Canvas label="The school. From the classroom it is 2 minutes to any of four closed doors, and 2 minutes from one door to another. The hall with the wall map is 1 minute from the classroom, and from the hall it is 2 minutes to any door. Past shares: door 1 in 4 of 10 schools, door 2 in 3, door 3 in 2, door 4 in 1." height={176} max={320}>
      {E => { const m = E / 2, at = i => E * (0.125 + 0.25 * i); return <g>
        {[0, 1, 2, 3].map(i => <g key={i}><Door x={at(i)} y={8} name={String(i + 1)} /><T x={at(i)} y={54} c={ink.belief}>{`${4 - i} of 10`}</T></g>)}
        {[0, 1, 2].map(i => <L key={i} plain dash="3 3" c={ink.muted} p={[[at(i) + 14, 26], [at(i + 1) - 14, 26]]} />)}
        <R x={m - 40} y={136} w={80} h={26} c={ink.text} /><T x={m} y={153} c={ink.text}>classroom</T>
        <L c={ink.guess} sw={2} p={[[m, 134], [m, 62]]} /><T x={m + 6} y={92} a="start" c={ink.guess}>2 min to any door</T>
        <R x={2} y={90} w={58} h={26} c={ink.map} fill={ink.map} o={0.16} /><T x={31} y={107} c={ink.text}>hall</T>
        <L c={ink.map} sw={2} p={[[m - 42, 149], [31, 149], [31, 119]]} /><T x={36} y={134} a="start" c={ink.map}>1 min</T>
        <L c={ink.map} sw={2} dash="6 4" p={[[31, 88], [31, 62]]} /><T x={36} y={78} a="start" c={ink.map}>2 min</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'straight to a door', line: true, c: ink.guess }, { name: 'past the wall map in the hall', line: true, c: ink.map }, { name: 'from door to door: 2 minutes', line: true, dash: '3 3', c: ink.muted }]} />
    <p className="brl-caption-note">Under each door: in how many of ten past schools the staff room was there.</p>
  </Figure>;
}

const Bars = ({ x, y, w, h, p, crossed = [], c = ink.belief, digits = 2 }) => p.map((v, i) => { const s = w / p.length, cx = x + s * (i + 0.5); return <g key={i}>
  {crossed.includes(i) ? <Mark x={cx} y={y - 9} shape="cross" size={4} c={ink.muted} /> : <><R x={cx - s * 0.32} y={y - h * v} w={s * 0.64} h={h * v} c={c} fill={c} o={0.55} r={0} sw={1} /><T x={cx} y={y - h * v - 4} c={ink.text}>{fixed(v, digits)}</T></>}
  <T x={cx} y={y + 12}>{i + 1}</T></g>; });

export function BeliefFigure() {
  const parts = [['before', PAST, []], ['door 1 empty', PAST, [0]], ['divided by 0.6', belief(PAST, [0]), [0]]];
  return <Figure id="brl-belief">
    <Canvas label="The belief before: 0.4, 0.3, 0.2, 0.1. Door 1 is empty: it is crossed out, and 0.3, 0.2, 0.1 are left, together 0.6. Divided by 0.6 they are 0.5, 0.33 and 0.17." height={E => (E > 330 ? 104 : 332)} max={420}>
      {E => { const wide = E > 330, w = wide ? E / 3 - 8 : Math.min(E, 190); return parts.map(([name, p, crossed], j) => { const x = wide ? j * (E / 3) + 4 : (E - w) / 2, y = wide ? 86 : 86 + 114 * j; return <g key={name}>
        <T x={x + w / 2} y={y - 74} c={ink.text}>{name}</T><L plain c={ink.axis} p={[[x, y], [x + w, y]]} /><Bars x={x} y={y} w={w} h={110} p={p} crossed={crossed} /></g>; }); }}
    </Canvas>
    <p className="brl-caption-note">Below the line: the doors. The shares among doors 2, 3 and 4 stay as they were: 3 to 2 to 1.</p>
  </Figure>;
}

const breakRows = [['guess held', [[0, 0, 2]], null], ['list by share', [[0, 0, 2], [1, 2, 4], [2, 4, 6]], 6], ['wall map first', [['map', 0, 1], [2, 1, 3]], 3]];
export function BreakFigure() {
  return <Figure id="brl-break">
    <Canvas label="One break of eight minutes in a school where the tea is behind door 3. Guess held at door 1: at minute 2 the door is empty, six minutes are lost. List by share: doors 1, 2, 3, tea at minute 6, two minutes left. Wall map first: hall at minute 1, door 3 at minute 3, five minutes left." height={150} max={360}>
      {E => { const x = t => 6 + t * (E - 12) / 8; return <g>
        {breakRows.map(([name, walks, tea], j) => { const y = 16 + 42 * j; return <g key={name}><T x={6} y={y - 4} a="start" c={ink.text} b>{name}</T>
          {walks.map(([to, a, b]) => <g key={b}><R x={x(a)} y={y} w={x(b) - x(a) - 1.5} h={18} c={to === 'map' ? ink.map : ink.guess} fill={to === 'map' ? ink.map : ink.guess} o={0.2} r={1} /><T x={(x(a) + x(b)) / 2} y={y + 12.5} c={ink.text}>{to === 'map' ? 'map' : `door ${to + 1}`}</T></g>)}
          {tea ? <g><R x={x(tea)} y={y} w={x(8) - x(tea)} h={18} c={ink.tea} fill={ink.tea} o={0.35} r={1} /><T x={(x(tea) + x(8)) / 2} y={y + 12.5} c={ink.text}>{`tea: ${8 - tea}`}</T></g>
            : <g><R x={x(2)} y={y} w={x(8) - x(2)} h={18} c={ink.muted} dash="3 3" r={1} /><T x={(x(2) + x(8)) / 2} y={y + 12.5}>six minutes lost</T></g>}</g>; })}
        {[0, 2, 4, 6, 8].map(t => <g key={t}><L plain c={ink.axis} p={[[x(t), 122], [x(t), 127]]} /><T x={t === 0 ? 6 : t === 8 ? E - 4 : x(t)} y={138} a={t === 0 ? 'start' : t === 8 ? 'end' : 'middle'}>{t === 8 ? '8 min' : t}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'on the way to a door', shape: 'square', c: ink.guess, hollow: true }, { name: 'on the way to the wall map', shape: 'square', c: ink.map, hollow: true }, { name: 'sitting with tea', shape: 'square', c: ink.tea }]} />
  </Figure>;
}

const lengths = [4, 5, 6, 7, 8, 9, 10, 11, 12];
export function LengthFigure() {
  const rules = [['held', 'guess held', ink.guess, 'circle'], ['dropped', 'guess dropped when it fails', ink.belief, 'square'], ['list', 'list by share', ink.tea, 'triangle'], ['best', 'best plan', ink.map, 'diamond']];
  const lost = (rule, minutes) => weekValue('known', { minutes }) - weekValue(rule, { minutes });
  return <Figure id="brl-length">
    <Canvas label={`Minutes lost in a week against somebody who knows the door, for breaks of 4 to 12 minutes. ${rules.map(([r, name]) => `${name}: ${[4, 8, 12].map(m => fixed(lost(r, m), 1)).join(', ')}`).join('. ')} at 4, 8 and 12 minutes.`} height={156} max={360}>
      {E => { const x = m => 26 + (m - 4) * (E - 40) / 8, y = v => 122 - v * 7.6; return <g>
        <T x={2} y={10} a="start">minutes lost in a week</T>
        {[0, 5, 10].map(v => <g key={v}><L plain c={ink.axis} dash="2 4" p={[[24, y(v)], [E - 8, y(v)]]} /><T x={20} y={y(v) + 3.5} a="end">{v}</T></g>)}
        {rules.map(([rule, name, c, shape]) => <g key={name}><L plain c={c} sw={2} p={lengths.map(m => [x(m), y(lost(rule, m))])} />{[4, 6, 8, 10, 12].map(m => <Mark key={m} x={x(m)} y={y(lost(rule, m))} c={c} shape={shape} size={3.2} />)}</g>)}
        {[4, 6, 8, 10, 12].map(m => <T key={m} x={x(m)} y={136}>{m}</T>)}<T x={(26 + E - 14) / 2} y={151}>minutes in a break</T></g>; }}
    </Canvas>
    <Key items={rules.map(([, name, c, shape]) => ({ name, c, shape }))} />
    <p className="brl-caption-note">Five breaks. Lost: compared with somebody who was told the door on Monday.</p>
  </Figure>;
}

export function ChoiceFigure() {
  const rows = [['wall map', ink.map, ['then the door it names'], '6 − 1', '5'], ['door 1', ink.guess, ['0.4: tea', '0.6: on to door 2, …'], '0.4 · 6 + 0.6 · 2.67', '4']];
  return <Figure id="brl-choice">
    <Canvas label="The first choice of the first break. Wall map: then the door it names, 6 minus 1 is 5 minutes. Door 1: with chance 0.4 tea for 6 minutes; with chance 0.6 empty, and the list goes on, worth 2.67 minutes on average. Together 4 minutes. Every later break is worth 6 either way." height={166} max={340}>
      {E => <g><C x={16} y={76} r={12} c={ink.text} fill={ink.fill} /><T x={16} y={79.5} c={ink.text}>?</T>
        {rows.map(([name, c, then, sum, value], i) => { const y = 30 + 88 * i; return <g key={name}>
          <L c={c} sw={2} p={[[26, 76 + (i ? 9 : -9)], [48, y + (i ? -4 : 6)]]} /><T x={52} y={y - 8} a="start" c={c} b>{name}</T>
          {then.map((line, j) => <T key={line} x={52} y={y + 7 + 13 * j} a="start">{line}</T>)}<T x={52} y={y + 7 + 13 * then.length} a="start" c={ink.text}>{sum}</T>
          <R x={E - 34} y={y - 8} w={32} h={28} c={ink.tea} fill={ink.tea} o={0.2} /><T x={E - 18} y={y + 9.5} c={ink.text} b>{value}</T></g>; })}</g>}
    </Canvas>
    <p className="brl-caption-note">In the outlined boxes on the right: minutes with tea in the first break, on average. From the second break on, both ways know the door and get 6 minutes.</p>
  </Figure>;
}

export function SetFigure({ W, show }) {
  const rows = [['start', W[0]], ['door 1 empty', W[1]], ['door 3 empty', W[3]]];
  const sum = rows.reduce((s, [, r]) => s.map((v, i) => v + r[i]), [0, 0, 0, 0]);
  const cell = v => fixed(v, 1);
  return <Figure id="brl-set">
    <Canvas label={`A record is a set. The common start and one row for each empty door are added up, column by column: ${sum.map(cell).join(', ')}. The softmax turns the sums into chances: ${show.map(v => fixed(v, 2)).join(', ')}.`} height={186} max={340}>
      {E => { const x = i => 104 + (E - 108) * (i + 0.5) / 4; return <g>
        {[0, 1, 2, 3].map(i => <T key={i} x={x(i)} y={12}>{`door ${i + 1}`.replace('door ', E < 270 ? 'd' : 'door ')}</T>)}
        {rows.map(([name, r], j) => <g key={name}><T x={2} y={34 + 22 * j} a="start" c={j ? ink.muted : ink.text}>{name}</T>{r.map((v, i) => <T key={i} x={x(i)} y={34 + 22 * j}>{cell(v)}</T>)}</g>)}
        <L plain c={ink.line} p={[[2, 88], [E - 2, 88]]} /><T x={2} y={104} a="start" c={ink.text}>added up</T>{sum.map((v, i) => <T key={i} x={x(i)} y={104} c={ink.text}>{cell(v)}</T>)}
        <T x={2} y={150} a="start" c={ink.belief} b>chances</T><T x={2} y={163} a="start">(softmax)</T>
        <L plain c={ink.axis} p={[[104, 170], [E - 2, 170]]} />
        {show.map((v, i) => <g key={i}><R x={x(i) - 10} y={170 - 46 * v} w={20} h={46 * v} c={ink.belief} fill={ink.belief} o={0.55} r={0} sw={1} /><T x={x(i)} y={170 - 46 * v - 4} c={ink.text}>{fixed(v, 2)}</T></g>)}</g>; }}
    </Canvas>
    <p className="brl-caption-note">Rows from one trained run. It does not matter which door was tried first: the rows are only added.</p>
  </Figure>;
}

export function MethodsFigure() {
  const rows = [['VariBAD', ['record', 'in order'], 'memory', 'foretell what', 'is seen', 'mean and spread', ink.belief], ['PEARL', ['record', 'as a set'], 'product', 'critic’s error', '', 'one draw z', ink.guess]];
  return <Figure id="brl-methods">
    <Canvas label="Two ways to a learned summary of the task. VariBAD: the record in order goes into a memory; it is trained by foretelling what is seen; the policy reads mean and spread of the code. PEARL: the record as a set goes into a product of factors; it is trained through the critic's error; the policy reads one draw of the code." height={226} max={360}>
      {E => rows.map(([name, rec, sum, loss1, loss2, reads, c], j) => { const y = 4 + 114 * j, m = E / 2; return <g key={name}>
        <T x={2} y={y + 10} a="start" c={c} b>{name}</T>
        <R x={2} y={y + 20} w={60} h={32} c={ink.neutral} /><T x={32} y={y + 33}>{rec[0]}</T><T x={32} y={y + 46}>{rec[1]}</T>
        <L c={ink.line} p={[[64, y + 36], [m - 34, y + 36]]} />
        <R x={m - 32} y={y + 20} w={64} h={32} c={c} fill={c} o={0.18} /><T x={m} y={y + 33} c={ink.text}>{sum}</T><T x={m} y={y + 46} c={ink.text}>→ z</T>
        <L c={ink.line} p={[[m + 34, y + 36], [E - 54, y + 36]]} />
        <R x={E - 52} y={y + 20} w={50} h={32} c={ink.tea} fill={ink.tea} o={0.16} /><T x={E - 27} y={y + 40} c={ink.text}>policy</T>
        <T x={E - 2} y={y + 66} a="end">{`reads ${reads}`}</T>
        <L c={c} sw={2} dash="5 3" p={[[m - 14, y + 76], [m - 14, y + 54]]} /><T x={2} y={y + 87} a="start" c={c}>{`trained by: ${loss1}${loss2 ? ` ${loss2}` : ''}`}</T></g>; })}
    </Canvas>
  </Figure>;
}

export function BufferFigure() {
  return <Figure id="brl-buffer">
    <Canvas label="All past experience lies in one long store, old on the left, new on the right. PEARL's policy and critic learn from draws out of the whole store. The summary of the task is made from draws out of the newest part only." height={140} max={340}>
      {E => { const x0 = 4, w = E - 8, n = 12, s = w / n, y = 54; return <g>
        {Array.from({ length: n }, (_, i) => <R key={i} x={x0 + i * s + 1} y={y} w={s - 2} h={20} c={i > 9 ? ink.belief : ink.line} fill={i > 9 ? ink.belief : ink.fill} o={i > 9 ? 0.35 : 1} r={1} />)}
        <T x={x0} y={y - 6} a="start">old</T><T x={x0 + w - 2 * s - 4} y={y - 6} a="end" c={ink.belief}>recent</T>
        <L plain c={ink.guess} sw={2} p={[[x0 + 2, y + 26], [x0 + 2, y + 32], [x0 + w - 2, y + 32], [x0 + w - 2, y + 26]]} /><L c={ink.guess} sw={2} p={[[E / 2 - 20, y + 32], [E / 2 - 20, y + 52]]} />
        <T x={E / 2 - 20} y={y + 65} c={ink.guess}>policy and critic</T><T x={E / 2 - 20} y={y + 79}>from everything</T>
        <L c={ink.belief} sw={2} p={[[x0 + w - s, y - 2], [x0 + w - s, 27]]} /><T x={E - 4} y={10} a="end" c={ink.belief}>summary of the task</T><T x={E - 4} y={22} a="end">from recent records</T></g>; }}
    </Canvas>
  </Figure>;
}

