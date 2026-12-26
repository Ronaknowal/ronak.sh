import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink } from './TrdShared.jsx';
import { Melon, melonKey } from './TrdFigures.jsx';
import { FIELDS, chance, dice, drawCart, exactShare, expectedScore, nearShare, openReader, readTable, tinyShare } from '../../../data/table-reader-model.js';

/* Labs of the lesson Transformer-Based Meta-Learners. */

/* ---------------------------------------------- carts that look like yours */

const MADE = (() => { const next = dice(11); return Array.from({ length: 400 }, () => { const u = next(), field = u < 0.5 ? 0 : u < 0.75 ? 1 : 2; return { field, luck: Array.from({ length: 10 }, next) }; }); })();
const gridStep = E => Math.min(8.2, (E - 4) / 40);
const sweetAt = (cart, i, ringing) => (cart.luck[i] < FIELDS[cart.field][ringing ? 2 : 3] ? 1 : 0);
const names = { '1,1': 'ringing, sweet', '1,0': 'ringing, not', '0,1': 'dull, sweet', '0,0': 'dull, not' };

export function CountLab() {
  const [cut, setCut] = useState([[1, 1]]), full = cut.length >= 6;
  const alike = MADE.map(cart => cut.every(([ringing, sweet], i) => sweetAt(cart, i, ringing) === sweet)), left = alike.filter(Boolean).length;
  const next = MADE.map(cart => sweetAt(cart, cut.length, 1)), sweet = next.filter((v, i) => v && alike[i]).length, { weights, share } = tinyShare(cut);
  return <FlowLab id="trd-count-lab" label="How many made-up carts look like yours, and what does the next ringing melon do in them?">
    <Canvas label={`400 made-up carts. ${left} look like yours; in ${sweet} of them the next ringing melon is sweet.`} height={E => 82 + 10 * gridStep(E)} max={330}>
      {E => { const s = gridStep(E), x0 = (E - 40 * s) / 2, low = 32 + 10 * s; return <g>
        <T x={2} y={10} a="start">your cart:</T>{cut.map(([ringing, ok], i) => <g key={i}><T x={78 + 27 * i} y={10} c={ink.text}>{ringing ? 'R' : 'D'}</T><Melon x={89 + 27 * i} y={6.5} sweet={ok} size={3.6} /></g>)}
        {MADE.map((_, i) => { const x = x0 + s * (i % 40), y = 20 + s * Math.floor(i / 40); return <R key={i} x={x + 0.6} y={y + 0.6} w={s - 1.4} h={s - 1.4} r={0} c="none" fill={alike[i] ? (next[i] ? ink.sweet : ink.not) : '#24221f'} />; })}
        {FIELDS.map(([name], i) => <g key={name}><T x={2} y={low + 16 * i + 9} a="start">{name}</T><R x={150} y={low + 16 * i} w={E - 190} h={10} c={ink.axis} r={0} /><R x={150} y={low + 16 * i} w={(E - 190) * weights[i]} h={10} c="none" r={0} fill={ink.exact} /><T x={E - 2} y={low + 16 * i + 9} a="end" c={ink.text}>{fixed(weights[i], 2)}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'looks like yours, next ringing one sweet', shape: 'square', c: ink.sweet }, { name: 'looks like yours, next ringing one not sweet', shape: 'square', c: ink.not }, { name: 'weight of each kind of field', shape: 'square', c: ink.exact }]} />
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Cut a melon"><span className="flow-choice-label">Cut one: it is</span>{[[1, 1], [1, 0], [0, 1], [0, 0]].map(v => <button key={names[v]} type="button" disabled={full} onClick={() => setCut([...cut, v])}>{names[v]}</button>)}</div>
      <div className="flow-choice" role="group" aria-label="Go back"><button type="button" disabled={!cut.length} onClick={() => setCut(cut.slice(0, -1))}>one back</button></div>
    </FlowControls>
    <FlowReadout>{left ? <><strong>{left}</strong> of 400 made-up carts look like yours. In {sweet} of them the next ringing melon is sweet: a share of <strong>{fixed(sweet / left, 2)}</strong>.</> : <>None of the 400 made-up carts looks like yours. Counting has nothing to say.</>} By formula: <strong>{fixed(share, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------- one question to a set of rows */

const third = { none: 'nobody else', blank: 'a blank row', own: 'its own row' };
export function LookLab() {
  const [swapped, setSwapped] = useState(false), [places, setPlaces] = useState(false), [copies, setCopies] = useState(1), [extra, setExtra] = useState('none');
  const pair = [{ name: 'melon A', fit: 3, says: 1 }, { name: 'melon B', fit: 1, says: -1 }], order = swapped ? [pair[1], pair[0]] : pair;
  const known = copies === 1 ? order : Array.from({ length: copies }, () => pair[0]);
  const rows = [...known.map((r, i) => ({ ...r, fit: r.fit * (places ? i + 1 : 1) })), ...(extra === 'none' ? [] : [{ name: extra === 'blank' ? 'blank row' : 'itself', fit: 1, says: 0 }])];
  const total = rows.reduce((sum, r) => sum + r.fit, 0), answer = rows.reduce((sum, r) => sum + r.fit / total * r.says, 0), low = 17 + 16 * rows.length + 8;
  return <FlowLab id="trd-look-lab" label="What changes the answer, and what does not?">
    <Canvas label={`${rows.map(r => `${r.name}: share ${fixed(r.fit / total, 3)}`).join('; ')}. Answer ${fixed(answer, 3)}.`} height={low + 14} fit max={330}>
      {E => <g><T x={2} y={10} a="start">row</T><T x={86} y={10}>says</T><T x={E - 2} y={10} a="end">share of attention</T>
        {rows.map((r, i) => { const y = 17 + 16 * i; return <g key={i}><T x={2} y={y + 9.5} a="start" c={ink.text}>{r.name}</T><T x={86} y={y + 9.5} c={r.says > 0 ? ink.sweet : r.says ? ink.not : ink.neutral}>{r.says > 0 ? '+1' : r.says ? '−1' : '0'}</T>
          <R x={108} y={y} w={E - 152} h={11} c={ink.axis} r={0} /><R x={108} y={y} w={(E - 152) * r.fit / total} h={11} c="none" r={0} fill={ink.net} /><T x={E - 2} y={y + 9.5} a="end">{fixed(r.fit / total, 2)}</T></g>; })}
        <T x={2} y={low + 10} a="start" c={ink.text} b>answer</T><L plain c={ink.axis} p={[[108, low + 6], [E - 44, low + 6]]} /><L plain c={ink.line} p={[[108 + (E - 152) / 2, low + 1], [108 + (E - 152) / 2, low + 11]]} /><R x={108 + (E - 152) * (answer + 1) / 2 - 2.5} y={low} w={5} h={12} c="none" fill={ink.text} /><T x={E - 2} y={low + 10} a="end" c={ink.text} b>{fixed(answer, 2)}</T></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Known rows" options={[[1, 'A and B'], [2, 'A twice'], [6, 'A six times']]} value={copies} onChange={setCopies} />
      <FlowChoice label="Order" options={[[false, 'A first'], [true, 'B first']]} value={swapped} onChange={setSwapped} />
      <FlowChoice label="Place numbers" options={[[false, 'none'], [true, 'added']]} value={places} onChange={setPlaces} />
      <FlowChoice label="The closed melon also looks at" options={Object.entries(third)} value={extra} onChange={setExtra} />
    </FlowControls>
    <FlowReadout>The answer is <strong>{fixed(answer, 3)}</strong> (+1 is “sweet”, −1 “not sweet”). {copies > 1 ? (extra === 'none' ? 'One, two or six equal rows: always the same answer. The count is lost.' : 'With one extra row in view, more equal rows push the answer closer to +1. The count is back.') : places ? 'With place numbers it matters which melon is written first.' : 'Without place numbers it does not matter which melon is written first.'}</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------- read this cart */

const SIDE = 18, GRID = Array.from({ length: SIDE * SIDE }, (_, i) => [-1 + 2 * ((i % SIDE) + 0.5) / SIDE, 1 - 2 * (Math.floor(i / SIDE) + 0.5) / SIDE]);
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
const shade = p => { const level = Math.round(Math.abs(2 * p - 1) * 8) / 8; return mix([27, 26, 24], p > 0.5 ? [205, 160, 66] : [104, 142, 205], level); };

function Chances({ x, y, size, values, melons, name }) {
  const s = size / SIDE, bands = [];
  if (values) for (let r = 0; r < SIDE; r++) for (let c = 0, from = 0; c < SIDE; c++) { const now = shade(values[r * SIDE + c]); if (c === SIDE - 1 || shade(values[r * SIDE + c + 1]) !== now) { bands.push([from, r, c - from + 1, now]); from = c + 1; } }
  return <g><T x={x + 1} y={y - 4} a="start" c={ink.text}>{name}</T>
    {bands.map(([c, r, n, fill]) => <R key={`${c}-${r}`} x={x + s * c} y={y + s * r} w={s * n + 0.3} h={s + 0.3} r={0} c="none" fill={fill} />)}
    {melons.map(([[a, b], sweet], i) => <Melon key={i} x={x + (a + 1) / 2 * size} y={y + (1 - b) / 2 * size} sweet={sweet} size={2.4} />)}
    <R x={x} y={y} w={size} h={size} c={ink.axis} r={0} /><T x={x + 1} y={y + size + 11} a="start">knock →, patch ↑</T></g>;
}
const mapSide = E => (E > 380 ? (E - 18) / 4 : Math.min(104, (E - 8) / 2));
const fields = { ring: 'a ring', step: 'a step', slope: 'a slope' }, programs = { both: 'steps and slopes', slopes: 'slopes only', all: 'rings too' };

export function ReadLab() {
  const [kind, setKind] = useState('ring'), [program, setProgram] = useState('both'), [cut, setCut] = useState(40), [seed, setSeed] = useState(1), [reader, setReader] = useState(null), [failed, setFailed] = useState(false);
  useEffect(() => { let here = true; import('../../../data/table-reader-network.js').then(m => here && setReader(openReader(m.default))).catch(() => here && setFailed(true)); return () => { here = false; }; }, []);
  const { rule, melons } = useMemo(() => drawCart(kind, seed, 40), [kind, seed]), known = useMemo(() => melons.slice(0, cut), [melons, cut]);
  const truth = useMemo(() => GRID.map(x => chance(rule, x)), [rule]), list = useMemo(() => exactShare(program, known, GRID), [program, known]);
  const net = useMemo(() => reader && readTable(reader, known, GRID), [reader, known]), near = useMemo(() => nearShare(known, GRID), [known]);
  const score = said => fixed(expectedScore(truth, said), 2);
  const maps = [['the real field', truth], ['near neighbours', near], ['list of rules', list], ['network', net]];
  return <FlowLab id="trd-read-lab" label="What do a list of rules, the network and near neighbours make of the same cut melons?">
    <Canvas label={`Four maps of the chance of sweet for ${fields[kind]} field with ${cut} melons cut, knock from high to deep across and patch from small to large upwards: the real field, near neighbours, the list of rules made for ${programs[program]}, and the network.`} height={E => (E > 380 ? 29 + mapSide(E) : 2 * mapSide(E) + 60)} fit={false} max={560}>
      {E => { const wide = E > 380, size = mapSide(E), x0 = wide ? 0 : (E - 2 * size - 6) / 2; return <g>{maps.map(([name, values], i) => <Chances key={name} name={name} values={values} melons={i ? known : []} size={size} x={x0 + (wide ? i : i % 2) * (size + 6)} y={wide ? 14 : 14 + Math.floor(i / 2) * (size + 30)} />)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'probably sweet', shape: 'square', c: ink.sweet }, { name: 'probably not', shape: 'square', c: ink.not }, ...melonKey]} />
    <FlowControls>
      <FlowChoice label="The real field is" options={Object.entries(fields)} value={kind} onChange={setKind} />
      <FlowChoice label="Melons cut" options={[[6, '6'], [12, '12'], [40, '40']]} value={cut} onChange={setCut} />
      <FlowChoice label="Carts made up for the list" options={Object.entries(programs)} value={program} onChange={setProgram} />
      <div className="flow-choice" role="group" aria-label="Another field"><button type="button" onClick={() => setSeed(seed % 40 + 1)}>another field</button></div>
    </FlowControls>
    <FlowReadout>Average log score here, higher is better: list <strong>{score(list)}</strong>, network <strong>{net ? score(net) : failed ? 'could not be loaded' : 'loading'}</strong>, near neighbours <strong>{score(near)}</strong>. The best possible is {score(truth)}.</FlowReadout>
  </FlowLab>;
}
