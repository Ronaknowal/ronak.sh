import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink } from './SslvShared.jsx';
import { PHOTOS, PROPERTIES, averageShare, bestFamily, buttonColour, ceiling, piles, random, readLabels, share, sharedColour } from '../../../data/ssl-views-model.js';

/* Labs of the lesson on views and representation evaluation. */

const HOLES = { two: [[-1, 0], [1, 0]], four: [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]] };
/** A button seen from above. */
export function Button({ x, y, r, hue, holes, turn = 0, grey }) {
  const c = buttonColour(hue, grey), a = turn * Math.PI / 180;
  return <g><C x={x} y={y} r={r} c={ink.ground} fill={c} sw={1} />
    {HOLES[holes].map(([u, v]) => { const s = 0.36 * r; return <C key={`${u}${v}`} x={x + s * (u * Math.cos(a) - v * Math.sin(a))} y={y + s * (u * Math.sin(a) + v * Math.cos(a))} r={holes === 'two' ? 0.17 * r : 0.12 * r} c="#1d1b18" fill="#1d1b18" sw={0.5} />; })}</g>;
}
const Toggles = ({ label, options, on, flip }) => <div className="flow-choice" role="group" aria-label={label}><span className="flow-choice-label">{label}</span>
  {options.map(([key, text]) => <button key={key} type="button" aria-pressed={on.includes(key)} onClick={() => flip(key)}>{text}</button>)}</div>;

/* ------------------------------------------------------- 1. merging */
const PEOPLE = { colour: 'dyer: colour', holes: 'operator: holes', size: 'size' };
export function MergeLab() {
  const [merged, setMerged] = useState(['colour']);
  const groups = piles(merged), each = 8 / groups.length, across = Math.min(4, each), best = Object.fromEntries(PROPERTIES.map(p => [p, ceiling(p, merged)]));
  const flip = key => setMerged(PROPERTIES.filter(p => (p === key) !== merged.includes(p)));
  const lost = PROPERTIES.filter(p => best[p] < 100);
  return <FlowLab id="sslv-merge-lab" label="Which buttons still differ, and what can each person still do?">
    <Canvas max={300} height={207} label={`Does not matter: ${merged.join(', ') || 'nothing'}. ${groups.length} piles. Best possible score: ${PROPERTIES.map(p => `${p} ${best[p]}`).join(', ')}.`}>
      {E => { const w = (E - 4) / 4, h = 56; return <g>
        {groups.map((pile, i) => { const column = (i * across) % 4, row = Math.floor(i * across / 4); return <g key={pile.name || 'all'}>
          <R x={2 + column * w + 2} y={3 + row * h} w={across * w - 4} h={Math.ceil(each / 4) * h - 5} c={ink.neutral} sw={1.6} r={4} />
          {pile.kinds.map((k, j) => { const x = 2 + (column + (j % 4) + 0.5) * w, y = 3 + (row + Math.floor(j / 4)) * h; return <g key={`${k.colour}${k.holes}${k.size}`}>
            <Button x={x} y={y + 18} r={k.size === 'small' ? 9.5 : 14.5} hue={k.colour === 'amber' ? 0 : 180} holes={k.holes} turn={20} /><T x={x} y={y + 46}>{`${k.n}`}</T></g>; })}</g>; })}
        <T x={E - 2} y={129} a="end" c={ink.muted}>best possible score, of 100</T>
        {PROPERTIES.map((p, i) => { const y = 137 + i * 23, x0 = 104, full = E - x0 - 26; return <g key={p}>
          <T x={x0 - 6} y={y + 11} a="end" c={ink.text}>{PEOPLE[p]}</T><R x={x0} y={y} w={full} h={14} c={ink.axis} r={0} /><R x={x0} y={y} w={full * best[p] / 100} h={14} c={ink.text} fill={ink.text} o={0.35} r={0} />
          <T x={E - 2} y={y + 11} a="end" c={ink.text} b>{best[p]}</T></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls><Toggles label="Does not matter:" options={PROPERTIES.map(p => [p, p])} on={merged} flip={flip} /></FlowControls>
    <FlowReadout>{merged.length === 0 ? <>Nothing is merged. All eight kinds differ, and every question can be answered for all <strong>100</strong> buttons.</>
      : <><strong>{groups.length === 1 ? 'One pile is left' : `${groups.length} piles are left`}.</strong> {lost.length ? `At best ${lost.map(p => `${best[p]} of 100 buttons get the right ${p === 'holes' ? 'number of holes' : p}`).join(', and ')}.` : ''}{groups.length === 1 ? ' Always giving the commonest answer does just as well.' : ''}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 2. the dial */
export function DialLab() {
  const [s, setS] = useState(60), [draw, setDraw] = useState(0);
  const [u, v] = useMemo(() => { const r = random(77 + draw); return [2 * r() - 1, 2 * r() - 1]; }, [draw]);
  const hues = [u * s, v * s], either = Math.max(0, 2 * (s - 90)), best = bestFamily(s);
  return <FlowLab id="sslv-dial-lab" label="How far may a view turn the colour?">
    <Canvas max={290} height={134} label={`Reach ${s} degrees. Two views of the amber button turned by ${Math.round(hues[0])} and ${Math.round(hues[1])} degrees. Shared colour ${fixed(sharedColour(s), 2)}.`}>
      {E => { const cx = 66, cy = 67, r = 41, at = (deg, q) => [cx + q * Math.cos(deg * Math.PI / 180), cy - q * Math.sin(deg * Math.PI / 180)];
        const arc = (mid, q) => Array.from({ length: 73 }, (_, i) => at(mid - s + i * s / 36, q));
        const bx = 132 + (E - 132) * 0.27, by = 132 + (E - 132) * 0.76; return <g>
        {Array.from({ length: 72 }, (_, i) => <L key={i} plain sw={13} c={buttonColour(i * 5)} p={[at(i * 5 - 2.8, r), at(i * 5 + 2.8, r)]} />)}
        <T x={cx + 33} y={cy + 3.6} a="end" c={ink.amber}>amber</T><T x={cx - 33} y={cy + 3.6} a="start" c={ink.blue}>blue</T>
        {s > 0 ? <g><L plain sw={2.6} c={ink.amber} p={arc(0, r + 11)} /><L plain sw={2.6} dash="5 3" c={ink.blue} p={arc(180, r + 17)} /></g> : <g><Mark x={cx + r + 11} y={cy} c={ink.amber} size={2.4} /><Mark x={cx - r - 17} y={cy} c={ink.blue} size={2.4} /></g>}
        {hues.map((h, i) => { const [x, y] = at(h, r); return <Mark key={i} x={x} y={y} shape={i ? 'square' : 'circle'} c={ink.ground} size={3.6} />; })}
        {[[bx, 'view 1', 'circle', 25], [by, 'view 2', 'square', 140]].map(([x, name, shape, turn], i) => <g key={name}><Button x={x} y={58} r={20} hue={hues[i]} holes="four" turn={turn} grey={0.5} /><Mark x={x} y={92} shape={shape} c={ink.neutral} size={3.4} hollow /><T x={x} y={110}>{name}</T></g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'hues that a view of an amber button can have', line: true, c: ink.amber }, { name: 'the same for a blue button', line: true, dash: '5 3', c: ink.blue }]} />
    <FlowControls><FlowSlider name="Turned by up to" value={s} min={0} max={180} step={5} onChange={setS} format={x => `${x}°`} />
      <div className="flow-choice"><button type="button" onClick={() => setDraw(draw + 1)}>Two other views</button></div></FlowControls>
    <FlowReadout>Two views of one button agree in colour by <strong>{fixed(sharedColour(s), 2)}</strong> on average. {either === 0 ? 'No hue can come from both families, so a single view still tells amber from blue.' : best === 0.5 ? 'Every hue can come from both families: a single view says nothing about the family.' : `Some hues can come from both families. From a single view, the best rule is right ${Math.round(100 * best)}% of the time.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 3. the coin */
export function CoinLab() {
  const [label, setLabel] = useState('coin'), [split, setSplit] = useState('photograph'), [toss, setToss] = useState(0);
  const rows = useMemo(() => readLabels(label, split, toss), [label, split, toss]), average = useMemo(() => averageShare('coin', split), [split]);
  const [right, all] = share(rows), same = rows.filter(r => r.asked && r.near.button === r.button).length;
  const names = label === 'coin' ? ['heads', 'tails'] : ['two holes', 'four holes'];
  return <FlowLab id="sslv-coin-lab" label="Can features predict a coin toss?">
    <Canvas max={300} height={184} label={`Label: ${label === 'coin' ? 'a coin toss for every button' : 'the number of holes'}. Split by ${split}. ${right} of ${all} asked photographs get the right answer.`}>
      {E => { const X = v => 10 + (v + 0.02) / 1.1 * (E - 20), Y = v => 8 + (v + 0.02) / 1.1 * 168; return <g>
        {Array.from({ length: 12 }, (_, b) => { const own = PHOTOS.filter(p => p.button === b), m = [own.reduce((t, p) => t + p.x, 0) / 4, own.reduce((t, p) => t + p.y, 0) / 4]; return own.map(p => <L key={`${b}${p.shot}`} plain sw={1} c={ink.axis} p={[[X(m[0]), Y(m[1])], [X(p.x), Y(p.y)]]} />); })}
        {rows.filter(r => r.asked).map(r => <L key={`n${r.button}${r.shot}`} plain sw={1.8} dash="3 2" c={ink.neutral} p={[[X(r.x), Y(r.y)], [X(r.near.x), Y(r.near.y)]]} />)}
        {rows.filter(r => !r.asked).map(r => <Mark key={`${r.button}${r.shot}`} x={X(r.x)} y={Y(r.y)} shape={r.label ? 'square' : 'circle'} c={ink.muted} size={3} />)}
        {rows.filter(r => r.asked).map(r => <g key={`a${r.button}${r.shot}`}><Mark x={X(r.x)} y={Y(r.y)} shape={r.label ? 'square' : 'circle'} c={ink.text} size={4.6} hollow />{r.said !== r.label && <Mark x={X(r.x)} y={Y(r.y)} shape="cross" c={ink.amber} size={5.5} />}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: `labelled, ${names[0]}`, shape: 'circle', c: ink.muted }, { name: `labelled, ${names[1]}`, shape: 'square', c: ink.muted }, { name: `asked: ${names[0]} in truth`, shape: 'circle', hollow: true, c: ink.text }, { name: `asked: ${names[1]} in truth`, shape: 'square', hollow: true, c: ink.text }, { name: 'answered wrongly', shape: 'cross', c: ink.amber }]} />
    <FlowControls>
      <FlowChoice label="Label" options={[['coin', 'a coin toss'], ['holes', 'number of holes']]} value={label} onChange={setLabel} />
      <FlowChoice label="Split by" options={[['photograph', 'photograph'], ['button', 'button']]} value={split} onChange={setSplit} />
      <div className="flow-choice"><button type="button" disabled={label !== 'coin'} onClick={() => setToss((toss + 1) % 200)}>Toss all coins again</button></div>
    </FlowControls>
    <FlowReadout><strong>{right} of {all}</strong> asked photographs get the right answer. For {same} of them the nearest labelled photograph shows the same button.{label === 'coin' ? ` Over 200 rounds of tosses the answers are right ${Math.round(100 * average)}% of the time.` : ''}</FlowReadout>
  </FlowLab>;
}
