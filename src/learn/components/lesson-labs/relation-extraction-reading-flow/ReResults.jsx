import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './ReShared.jsx';
import { arms, stages } from '../../../data/relation-extraction-results.js';

/* Measured results of the relation extraction lesson. */

/** F1 with its 95% interval for every arm; the floor as a dashed line. */
export function ArmsFigure() {
  const floor = arms.find(a => a.floor), row = 30;
  return <Figure id="arms">
    <Canvas label={`F1 on the test, with 95% interval. ${arms.map(a => `${a.name} ${fixed(a.f1, 2)} (${fixed(a.lo, 2)} to ${fixed(a.hi, 2)})`).join('; ')}.`} height={arms.length * row + 24} max={300}>
      {E => { const x0 = 4, k = E - 44, y1 = arms.length * row + 4; return <g>
        {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}>{arms.map((a, i) => <L key={a.name} plain c={ink.axis} sw={1} p={[[x0 + v * k, 14 + i * row], [x0 + v * k, 27 + i * row]]} />)}<T x={x0 + v * k} y={y1 + 13} a={v ? 'middle' : 'start'} c={ink.muted}>{v}</T></g>)}
        {arms.map((a, i) => <L key={a.name} plain c={ink.second} sw={1.8} dash="4 3" p={[[x0 + floor.f1 * k, 14 + i * row], [x0 + floor.f1 * k, 27 + i * row]]} />)}
        {arms.map((a, i) => { const y = 11 + i * row; return <g key={a.name}><T x={x0} y={y} a="start" c={a.floor ? ink.second : ink.text} b={a.floor}>{a.name}</T>
          <L plain c={ink.relation} sw={3} p={[[x0 + a.lo * k, y + 9], [x0 + a.hi * k, y + 9]]} /><Mark x={x0 + a.f1 * k} y={y + 9} c={a.floor ? ink.second : ink.relation} shape={a.floor ? 'square' : 'circle'} size={3.6} />
          <T x={E - 1} y={y + 12.5} a="end" c={ink.text}>{fixed(a.f1, 2)}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'F1, with the range that other test wordings might give', shape: 'circle', c: ink.relation }, { name: 'the floor: types and number of words between', line: true, c: ink.second, dash: '4 3' }]} />
  </Figure>;
}

/** Stated facts and given facts, both cut where they meet: the right ones. Means of three runs. */
export function LossFigure() {
  const { stated, type, relation, given, right } = stages, wrong = given - right, n = v => fixed(v, Number.isInteger(v) ? 0 : 1);
  const bars = [['39 facts stated in the notes', [[right, 'found'], [type, `${n(type)} type`], [relation, `${n(relation)} relation`]]], [`${n(given)} facts given by the pipeline`, [[right, 'right'], [wrong, `${n(wrong)} false`]]]];
  return <Figure id="three-gates">
    <Canvas label={`Mean of three runs. Of ${stated} stated facts ${n(right)} are found, none is lost at the spans, ${n(type)} at the type, ${n(relation)} at the relation. Of ${n(given)} given facts ${n(right)} are right and ${n(wrong)} false.`} height={118} max={300}>
      {E => { const k = (E - 4) / given; return <g>{bars.map(([name, parts], i) => { const y = i * 62; let x = 2; return <g key={name}><T x={2} y={y + 11} a="start" c={ink.text}>{name}</T>
        {parts.map(([v, text], j) => { const a = x; x += v * k; return <g key={text}><R x={a} y={y + 17} w={v * k} h={18} r={0} c={j ? ink.wrong : ink.relation} fill={j ? 'none' : ink.relation} o={0.4} dash={j ? '3 3' : undefined} />
          {j === 0 && <T x={a + 5} y={y + 30} a="start" c={ink.text} b>{`${n(v)} ${text}`}</T>}{j > 0 && i === 1 && <T x={a + v * k / 2} y={y + 30} c={ink.wrong} b>{text}</T>}</g>; })}
        {i === 0 && <T x={2} y={y + 49} a="start" c={ink.wrong} b>{`lost: ${parts[1][1]}, ${parts[2][1]}`}</T>}</g>; })}</g>; }}
    </Canvas>
    <p className="relx-note">Mean of three runs. No fact was lost because a name was not found.</p>
  </Figure>;
}
