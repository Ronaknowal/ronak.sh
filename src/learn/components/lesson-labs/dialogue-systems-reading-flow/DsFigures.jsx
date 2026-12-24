import { C, Canvas, Figure, Key, L, Mark, R, T, Table, ink, num } from './DsShared.jsx';
import { SLOTS, settle } from '../../../data/dialogue-systems-models.js';

/* Static drawings of the dialogue systems lesson, and the state grid that the first lab shares. */

/* ------------------------------------------------------------ section 1: what hangs on what */

export function Talk({ turns }) {
  return <ol className="ds-talk">{turns.map(([who, text], i) => <li key={i} className={who === 'user' ? '' : 'is-system'} style={{ '--who': who === 'user' ? ink.user : ink.system }}>
    <small>{who}</small>{text}</li>)}</ol>;
}

export function ThreadsFigure() {
  return <Figure id="ds-threads">
    <Canvas max={300} height={274} label="Short phrases from the conversation, from top to bottom. Arrows point from each phrase to the earlier one it depends on. Five of us changes table for four. Half seven answers what time. Is it step-free points to the Copper Lantern, which was offered because of by the river. Go ahead answers shall I book it. The dog also points back to the Copper Lantern.">
      {E => { const a = 36, b = E / 2 - 8, c = E - 58, row = i => 16 + i * 35, side = E - 5;
        const say = (x, i, who, text) => <T x={x} y={row(i)} c={who === 'user' ? ink.user : ink.system}>{text}</T>;
        const up = (x, from, to) => <L c={ink.state} p={[[x, row(from) - 13], [x, row(to) + 6]]} />;
        return <g>
          {say(a, 0, 'user', 'for four')}{say(c, 0, 'user', 'by the river')}
          {say(b, 1, 'system', 'what time?')}{say(b, 2, 'user', 'half seven')}{say(c, 3, 'system', 'the Lantern')}
          {say(a, 4, 'user', 'five of us')}{say(c, 4, 'user', 'is it…?')}
          {say(b, 5, 'system', 'book it?')}{say(b, 6, 'user', 'go ahead')}{say(c, 7, 'user', 'the dog?')}
          {up(a, 4, 0)}{up(b, 2, 1)}{up(c, 3, 0)}{up(c, 4, 3)}{up(b, 6, 5)}
          <L c={ink.state} p={[[c + 28, row(7) - 3.5], [side, row(7) - 3.5], [side, row(3) - 3.5], [c + 37, row(3) - 3.5]]} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'user', c: ink.user, shape: 'square' }, { name: 'system', c: ink.system, shape: 'square' }, { name: 'needs the earlier phrase', c: ink.state, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2: turn 3 through the loop */

export function LoopFigure() {
  return <Figure id="ds-loop">
    <Canvas max={300} height={270} label="Turn 3 passes through the loop. Understanding finds two things: a change, people is 5, and a question about the entrance. The change goes into the state, where people turns from 4 to 5. The question, with the restaurant on offer taken from the state, goes to the stored facts, which say: a ramp, no steps. The policy uses both and decides to answer and then to offer the table again. The response says: Yes, a ramp and no steps. It can seat five. Book it?">
      {E => { const l = E * 0.25 + 2, r = E * 0.76, m = E / 2;
        const cells = [['5', 17], ['Fri', 24], ['19:30', 36], ['river', 36]], left = l - 56;
        let x = left;
        return <g>
          <T x={l} y={14} c={ink.user}>five of us now</T><T x={r} y={14} c={ink.user}>is it step-free?</T>
          <T x={m} y={36} c={ink.muted}>understanding</T>
          <L c={ink.user} p={[[l - 48, 20], [l - 48, 48]]} /><L c={ink.user} p={[[r + 44, 20], [r + 44, 48]]} />
          <T x={l} y={60} c={ink.text}>set people = 5</T><T x={r} y={60} c={ink.text}>ask: entrance</T>
          <L c={ink.user} p={[[left + 8, 66], [left + 8, 91]]} /><L c={ink.user} p={[[r, 66], [r, 91]]} />
          <T x={l + 6} y={84} c={ink.muted}>state</T><T x={r + 30} y={84} c={ink.muted}>facts</T>
          {cells.map(([value, w], i) => { const at = x; x += w; return <g key={value}><R x={at} y={94} w={w} h={20} r={0} c={ink.state} sw={i ? 1.2 : 2.4} fill={ink.fill} /><T x={at + w / 2} y={108} c={ink.text} b={!i}>{value}</T></g>; })}
          <T x={l} y={130} c={ink.state}>offer: Lantern</T>
          <T x={r} y={108} c={ink.text}>a ramp,</T><T x={r} y={122} c={ink.text}>no steps</T>
          <L c={ink.state} p={[[l + 46, 126.5], [r - 34, 126.5], [r - 34, 116]]} />
          <L c={ink.state} p={[[l, 138], [l, 156], [m - 22, 172]]} /><L c={ink.line} p={[[r, 130], [r, 156], [m + 22, 172]]} />
          <T x={m} y={162} c={ink.muted}>policy</T>
          <T x={m} y={186} c={ink.text} b>answer, then offer again</T>
          <L c={ink.system} p={[[m, 193], [m, 219]]} /><T x={m + 8} y={210} a="start" c={ink.muted}>response</T>
          <T x={m} y={233} c={ink.system}>Yes: a ramp and no steps.</T><T x={m} y={249} c={ink.system}>It can seat five. Book it?</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: the state, turn by turn */

/** rows: [{ turn, cells: { slot: { value, error?: 'new' | 'carried' } } }] */
export function StateGrid({ rows, label }) {
  const top = 22, h = 23;
  return <><Canvas max={300} height={top + rows.length * h + 4} label={label}>
    {E => { const first = 16, last = 24, w = (E - first - last) / SLOTS.length;
      return <g>
        {SLOTS.map((slot, i) => <T key={slot} x={first + (i + 0.5) * w} y={13} c={ink.muted}>{slot}</T>)}
        {rows.map(({ turn, cells }, r) => { const y = top + r * h, wrong = Object.values(cells).some(cell => cell.error), cx = E - 10, cy = y + 9.5;
          return <g key={turn}><T x={5} y={y + 13.5} c={ink.muted}>{turn}</T>
            {SLOTS.map((slot, i) => { const cell = cells[slot], x = first + i * w;
              return <g key={slot}><R x={x + 1.5} y={y} w={w - 3} h={19} r={1} c={cell ? cell.error ? ink.bad : ink.state : '#4a4640'} sw={cell && cell.error ? 2.4 : 1.1} dash={cell && cell.error === 'carried' ? '4 3' : undefined} fill={cell && cell.error === 'new' ? '#4a211b' : ink.fill} />
                {cell && <T x={x + w / 2} y={y + 13.5} c={cell.error ? ink.bad : ink.text} b={Boolean(cell.error)}>{cell.value}</T>}</g>; })}
            {wrong ? <Mark x={cx} y={cy} shape="cross" c={ink.bad} size={4} /> : <L plain c={ink.state} sw={2.4} p={[[cx - 5, cy], [cx - 1.5, cy + 4], [cx + 5, cy - 5]]} />}
          </g>; })}
      </g>; }}
  </Canvas>
  <Key items={[{ name: 'stored value', c: ink.state, shape: 'square', hollow: true }, { name: 'new error (solid)', c: ink.bad, line: true }, { name: 'carried error (dashed)', c: ink.bad, line: true, dash: '5 3' }]} /></>;
}

export function BookingGridFigure() {
  const at = (people, time, error) => ({ people: { value: people, error }, day: { value: 'Fri' }, ...(time ? { time: { value: '19:30' } } : {}), area: { value: 'river' } });
  return <Figure id="ds-booking-grid"><StateGrid label="What the tracker stored after each of the five turns. Rows 1 and 2 are right. In row 3 people is still 4, a new error. In rows 4 and 5 the same 4 is carried along. So one row holds a new error, two rows hold a carried one, and three rows are marked wrong."
    rows={[{ turn: 1, cells: at('4') }, { turn: 2, cells: at('4', true) }, { turn: 3, cells: at('4', true, 'new') }, { turn: 4, cells: at('4', true, 'carried') }, { turn: 5, cells: at('4', true, 'carried') }]} /></Figure>;
}

export const JOINT = { rules: [[18, 24], [14, 24], [10, 24], [7, 22], [1, 11]], trained: [[14, 24], [11, 24], [9, 24], [4, 22], [0, 11]] };
export function JointFigure() {
  const h = 128, y = v => 10 + (1 - v) * h;
  return <Figure id="ds-joint">
    <Canvas max={330} height={184} label={`Share of dialogues whose whole state is right, by turn. Rules: ${JOINT.rules.map(([a, b]) => `${a} of ${b}`).join(', ')}. Trained tracker, first seed: ${JOINT.trained.map(([a, b]) => `${a} of ${b}`).join(', ')}.`}>
      {E => { const x = t => 48 + (t - 1) * (E - 74) / 4;
        const line = (rows, c, shape) => <g><L plain c={c} sw={2} p={rows.map(([a, b], i) => [x(i + 1), y(a / b)])} />{rows.map(([a, b], i) => <Mark key={i} x={x(i + 1)} y={y(a / b)} shape={shape} c={c} size={4.5} />)}</g>;
        return <g>
          {[0, 0.5, 1].map(v => <g key={v}><L plain c="#3a3631" sw={1} p={[[34, y(v)], [E - 8, y(v)]]} /><T x={28} y={y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          {line(JOINT.rules, ink.state, 'square')}{line(JOINT.trained, ink.user, 'circle')}
          <T x={6} y={157} a="start" c={ink.muted}>turn</T><T x={6} y={175} a="start" c={ink.muted}>of</T>
          {JOINT.rules.map(([, b], i) => <g key={i}><T x={x(i + 1)} y={157}>{i + 1}</T><T x={x(i + 1)} y={175} c={ink.muted}>{b}</T></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'rules', c: ink.state, shape: 'square' }, { name: 'trained tracker, first of three seeds', c: ink.user, shape: 'circle' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: two unclear hearings */

export function HearingsFigure() {
  const rows = [['first', 0.6], ['second', 0.7], ['both', 0.42 / 0.54]];
  return <Figure id="ds-hearings">
    <Canvas max={310} height={98} label="Three bars split between five and nine. The first hearing gives five 0.60 and nine 0.40. The second gives 0.70 and 0.30. Both together give 0.78 and 0.22.">
      {E => { const x = 48, w = E - x - 4;
        return <g>{rows.map(([name, p], i) => { const y = 6 + i * 31; return <g key={name}><T x={0} y={y + 15} a="start" c={i === 2 ? ink.text : ink.muted}>{name}</T>
          <R x={x} y={y} w={w * p} h={22} r={0} c={ink.user} fill="#16323a" /><R x={x + w * p} y={y} w={w * (1 - p)} h={22} r={0} c={ink.line} fill="#1d1b18" />
          <T x={x + w * p / 2} y={y + 15} c={ink.text}>five {p.toFixed(2)}</T><T x={x + w * (1 + p) / 2} y={y + 15}>{(1 - p) * w > 58 ? 'nine ' : ''}{(1 - p).toFixed(2)}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: a cost that contains itself */

export function RoundsFigure() {
  const { history, C: settled } = settle(0.7), shown = history.slice(0, 6), y = v => 14 + (1 - v) * 110;
  return <Figure id="ds-rounds">
    <Canvas max={320} height={152} label={`The expected cost C after each round of repeating the line: ${shown.map(v => num(v)).join(', ')}. It settles at ${num(settled)}.`}>
      {E => { const x = i => 34 + i * (E - 62) / 5;
        return <g><L plain c="#5a554c" sw={1} p={[[20, y(0)], [E - 4, y(0)]]} />
          <L plain c={ink.best} dash="5 4" p={[[20, y(settled)], [E - 4, y(settled)]]} />
          <L plain c={ink.state} sw={2} p={shown.map((v, i) => [x(i), y(v)])} />
          {shown.map((v, i) => <g key={i}><C x={x(i)} y={y(v)} r={4} c={ink.state} fill={ink.state} />
            <T x={x(i) + (i === 1 ? 14 : 0)} y={i ? y(v) + 19 : y(v) - 9} c={ink.text}>{i ? v.toFixed(3) : '0'}</T><T x={x(i)} y={y(0) + 17} c={ink.muted}>{i}</T></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'C after each round', c: ink.state, shape: 'circle' }, { name: `settled value ${num(settled)}`, c: ink.best, line: true, dash: '5 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: which words are searched */

const WORDINGS = ['Is it step-free?', 'Could my gran get in with her wheelchair?', 'What happens if we’re running late?', 'Can I bring the dog?', 'One of us is coeliac. Will that be a problem?', 'Where do we leave the car?', 'And if we have to call it off?', 'How long will they keep it for us?'];
export const FOUND = { last: [1, 0, 1, 1, 1, 1, 1, 1], history: [0, 0, 3, 3, 0, 0, 1, 4], name: [4, 3, 3, 4, 3, 4, 3, 3], only: [3, 3, 1, 4, 2, 4, 4, 4] };
export function SearchFigure() {
  const pips = n => <span aria-label={`${n} of 4`} style={{ whiteSpace: 'nowrap', color: n === 4 ? ink.state : ink.neutral }}>{'●'.repeat(n) + '○'.repeat(4 - n)}</span>;
  return <Figure id="ds-search"><Table caption="One filled dot for each of the four restaurants where the first result was the right fact. The restaurant’s name comes from a correct state."
    headings={['User’s last turn', 'last turn only', 'whole history', 'name + last turn', 'last turn, only that restaurant’s facts']}
    rows={WORDINGS.map((text, i) => [text, pips(FOUND.last[i]), pips(FOUND.history[i]), pips(FOUND.name[i]), pips(FOUND.only[i])])} /></Figure>;
}

/* ------------------------------------------------------------ section 8: dull and fitting replies */

export const REPLIES = [['I don’t know.', -6, -5], ['Was it locked?', -9, -15], ['Two eggs.', -16, -14]];
export function RepliesFigure() {
  const panels = [['log p(reply | said)', row => row[1]], ['minus half of log p(reply)', row => row[1] - 0.5 * row[2]]];
  return <Figure id="ds-replies">
    <Canvas max={320} height={210} label="Two rankings of three replies to my bike was stolen, with made-up scores. By probability given what was said: I don’t know minus 6, Was it locked minus 9, Two eggs minus 16. After taking away half of the reply’s own log probability: I don’t know minus 3.5, Was it locked minus 1.5, Two eggs minus 9. The fitting reply is now first.">
      {E => { const zero = E - 34, left = 98, scale = (zero - left) / 16;
        return <g>{panels.map(([title, score], j) => { const y0 = j * 106, best = Math.max(...REPLIES.map(score));
          return <g key={title}><T x={0} y={y0 + 13} a="start" c={ink.muted}>{title}</T>
            <L plain c={ink.axis} sw={1} p={[[zero, y0 + 20], [zero, y0 + 90]]} />
            {REPLIES.map((row, i) => { const v = score(row), y = y0 + 22 + i * 23, top = v === best;
              return <g key={row[0]}><T x={0} y={y + 13} a="start" c={top ? ink.text : ink.neutral} b={top}>{row[0]}</T>
                <R x={zero + v * scale} y={y + 2} w={-v * scale} h={15} r={0} c={top ? ink.state : ink.line} sw={top ? 2.4 : 1.2} fill={top ? '#3a2f16' : '#1d1b18'} />
                <T x={zero + 5} y={y + 13} a="start" c={top ? ink.text : ink.muted}>{num(v, 1)}</T></g>; })}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: a proposal meets the check */

export function GateFigure() {
  return <Figure id="ds-gate">
    <Canvas max={300} height={176} label="The model proposes two changes: people is 5, quoting five of us, and time is 17:00, quoting five. Both reach the check in code. People passes and goes into the state. Time is stopped, because the word five already belongs to the other change, so the stored time stays 19:30.">
      {E => { const l = E * 0.26, r = E * 0.74, gate = 88;
        return <g>
          <T x={E / 2} y={13} c={ink.muted}>proposed by the model</T>
          <T x={l} y={35} c={ink.text}>people = 5</T><T x={l} y={50} c={ink.user}>“five of us”</T>
          <T x={r} y={35} c={ink.text}>time = 17:00</T><T x={r} y={50} c={ink.user}>“five”</T>
          <L plain c={ink.neutral} sw={4} p={[[4, gate], [l - 9, gate]]} /><L plain c={ink.neutral} sw={4} p={[[l + 9, gate], [E - 4, gate]]} />
          <T x={E / 2} y={gate - 9} c={ink.muted}>check in code</T>
          <L c={ink.state} sw={2} p={[[l, 57], [l, 131]]} />
          <L plain c={ink.bad} sw={2} dash="5 3" p={[[r, 57], [r, gate - 8]]} /><Mark x={r} y={gate} shape="cross" c={ink.bad} size={6} />
          <T x={r} y={gate + 19} c={ink.bad}>refused</T>
          <R x={l - 40} y={134} w={80} h={22} r={0} c={ink.state} sw={2.4} fill={ink.fill} /><T x={l} y={149} c={ink.text} b>people 5</T>
          <R x={r - 40} y={134} w={80} h={22} r={0} c={ink.state} sw={1.2} fill={ink.fill} /><T x={r} y={149} c={ink.text}>time 19:30</T>
          <T x={E / 2} y={172} c={ink.muted}>stored state</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: people and simulated users */

export function PeopleFigure() {
  const rows = [['turns of 1–3 words', 29, 1], ['polite turns', 15.3, 49], ['tasks solved*', 63.6, 77.8]];
  return <Figure id="ds-people">
    <Canvas max={330} height={152} label="Percentages for people and for simulated users. Turns of one to three words: people 29.0, GPT-4o 1.0. Polite turns: people 15.3, GPT-4o 49.0. Tasks solved by the same agent: people 63.6, the most favourable simulated user 77.8.">
      {E => { const x = v => 14 + v * (E - 40) / 100;
        return <g>{rows.map(([name, person, simulated], i) => { const y = 34 + i * 42, low = Math.min(person, simulated), high = Math.max(person, simulated);
          return <g key={name}><T x={0} y={y - 14} a="start" c={ink.neutral}>{name}</T>
            <L plain c="#3a3631" sw={1} p={[[x(0), y], [x(100), y]]} /><L plain c={ink.line} sw={3} p={[[x(low), y], [x(high), y]]} />
            <Mark x={x(person)} y={y} shape="circle" c={ink.user} size={5} /><Mark x={x(simulated)} y={y} shape="diamond" c={ink.best} size={4.5} />
            <T x={E} y={y - 14} a="end" c={ink.muted}>{low.toFixed(1)} – {high.toFixed(1)}%</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'real people', c: ink.user, shape: 'circle' }, { name: 'simulated user (GPT‑4o; * the simulator with the highest value)', c: ink.best, shape: 'diamond' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 11: what the next person receives */

export function HandoverFigure() {
  const rows = [['Wants', 'A table at the Copper Lantern for five, Friday, 19:30. Booked as B-204.'], ['Confirmed by the caller', 'People, day, time and restaurant (turn 4).'],
    ['Answered', 'Step-free: yes, a ramp at the door and no steps inside.'], ['Open', 'May the dog sit with them inside? The stored fact says: garden room only.'], ['Tried', 'Gave the fact. The caller says the dog is an assistance dog. No stored fact covers that at this restaurant.'],
    ['Caller’s words', '“She’s my guide dog, she has to stay with me.”'], ['Told the caller', 'That a person will answer, and about how long it takes.']];
  return <Figure id="ds-handover"><div className="ds-note"><dl>{rows.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl></div></Figure>;
}
