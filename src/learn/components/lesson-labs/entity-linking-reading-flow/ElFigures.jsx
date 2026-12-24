import { C, Canvas, Cells, Figure, Key, L, R, T, Tc, ink } from './ElShared.jsx';

/* Drawings of the entity linking lesson. Every one fits the narrowest column (236 units). */

const Two = ({ x, y, a = 'start', c, b, lines }) => <g>{lines.map((line, i) => <T key={line} x={x} y={y + i * 12} a={a} c={c} b={b}>{line}</T>)}</g>;

export function StoryFigure() {
  const names = [['Orla Tasker'], ['Tasker'], ['Tasker &', 'Daughters'], ['Ned Tasker']], to = [1, 1, 2, null];
  const entries = [[['Orrin Tasker'], 'engineer', ink.orrin], [['Orla Tasker'], 'ferry captain', ink.orla], [['Tasker &', 'Daughters'], 'boatyard', ink.firm], [['Tasker Green'], 'park', ink.green]];
  const top = [28, 66, 104, 154], ny = [44, 82, 122, 208];
  return <Figure id="story"><Canvas label="Four names of the text and the four entries that share the word Tasker. Orla Tasker and Tasker both point to the entry of the ferry captain Orla Tasker, Tasker & Daughters points to the boatyard, and Ned Tasker points to no entry." height={222} max={300}>
    {E => { const x = E - 98; return <g>
      <T x={2} y={12} a="start" c={ink.muted}>in the text</T><T x={x} y={12} a="start" c={ink.muted}>in the archive</T>
      {entries.map(([title, what, c], i) => <g key={what}><R x={x} y={top[i]} w={96} h={title.length === 2 ? 44 : 32} c={c} /><Two x={x + 5} y={top[i] + 13} c={c} b lines={title} /><T x={x + 5} y={top[i] + 13 + title.length * 12} a="start">{what}</T></g>)}
      {names.map((n, i) => <g key={n[0]}><Two x={2} y={ny[i]} c={ink.name} b lines={n} />
        {to[i] === null ? <g><L c={ink.warn} dash="4 3" p={[[70, ny[i] - 3], [x - 4, ny[i] - 3]]} /><T x={x} y={ny[i]} a="start" c={ink.warn}>no entry</T></g>
          : <L c={entries[to[i]][2]} p={[[Math.max(...n.map(l => l.length)) * 6.2 + 6, ny[i] + (n.length - 1) * 6 - 3], [x - 2, top[to[i]] + 16]]} />}</g>)}
    </g>; }}
  </Canvas></Figure>;
}

export function ListFigure() {
  const rows = [['Orrin Tasker', 64, ink.orrin], ['Tasker & Daughters', 17, ink.firm], ['Orla Tasker', 9, ink.orla], ['Tasker Green', 5, ink.green]];
  return <Figure id="list"><Canvas label="The name Tasker leads to four entries, ordered by their number of earlier links: Orrin Tasker 64, Tasker & Daughters 17, Orla Tasker 9, Tasker Green 5. A list of three ends before Tasker Green." height={154} max={300}>
    {E => <g><T x={2} y={12} a="start" c={ink.name} b>“Tasker”</T><T x={E - 2} y={12} a="end" c={ink.muted}>earlier links</T>
      <L p={[[26, 18], [26, 30]]} c={ink.name} />
      {rows.map(([t, n, c], i) => { const y = 32 + i * 26 + (i === 3 ? 18 : 0); return <g key={t}><R x={2} y={y} w={E - 4} h={21} c={i === 3 ? ink.warn : c} dash={i === 3 ? '4 3' : undefined} /><T x={9} y={y + 14} a="start" c={c} b>{t}</T><T x={E - 9} y={y + 14} a="end" c={ink.text}>{n}</T></g>; })}
      <T x={2} y={123} a="start" c={ink.warn}>a list of three ends here</T>
    </g>}
  </Canvas></Figure>;
}

export const weighed = [['Orrin Tasker', -0.4, 1.2, ink.orrin], ['Tasker & Daughters', 0.1, 0, ink.firm], ['Orla Tasker', 1.6, -0.6, ink.orla]];
export function WeightFigure() {
  return <Figure id="weight"><Canvas label="Total scores for three candidates at three weights. Weight 0: Orrin −0.4, the boatyard 0.1, Orla 1.6. Weight 0.5: 0.2, 0.1, 1.3. Weight 2: 2.0, 0.1, 0.4. Orla leads at the first two weights, Orrin at the last." height={214} max={300}>
    {E => { const x0 = 48, k = (E - 84) / 2; return <g>
      <L plain c={ink.axis} p={[[x0, 4], [x0, 204]]} />
      {[0, 0.5, 2].map((w, g) => { const y = 14 + g * 68, all = weighed.map(r => r[1] + w * r[2]), top = Math.max(...all); return <g key={w}>
        <T x={x0 + 4} y={y} a="start" c={ink.text} b>weight {w}</T>
        {weighed.map(([t, , , c], i) => { const v = all[i], yy = y + 5 + i * 15; return <g key={t}><R x={Math.min(x0, x0 + v * k)} y={yy} w={Math.max(1.5, Math.abs(v) * k)} h={11} r={0} c={v === top ? ink.text : c} sw={v === top ? 2.4 : 1.2} fill={c} o={0.35} />
          <T x={v < 0 ? x0 + 4 : x0 + v * k + 4} y={yy + 9.5} a="start" c={c}>{v.toFixed(1).replace('-', '−')}</T></g>; })}</g>; })}
    </g>; }}
  </Canvas><Key items={[...weighed.map(([name, , , c]) => ({ name, shape: 'square', c })), { name: 'white frame: the leader at this weight', shape: 'square', c: ink.text, hollow: true }]} /></Figure>;
}

function Panel({ y, title, names, out, c, E, group }) {
  const x = E - 92;
  return <g><T x={2} y={y} a="start" c={ink.text} b>{title}</T>
    {group && <R x={1} y={y + 6} w={82} h={names.length * 20 + 2} c={c} dash="5 3" />}
    {names.map((n, i) => <g key={n}><T x={6} y={y + 21 + i * 20} a="start" c={ink.name}>{n}</T>{!group && <L c={out[i][1]} p={[[n.length * 6.2 + 12, y + 18 + i * 20], [x - 3, y + 18 + i * 20]]} />}{!group && <T x={x} y={y + 21 + i * 20} a="start" c={out[i][1]} b>{out[i][0]}</T>}</g>)}
    {group && <g><L c={c} p={[[85, y + 7 + names.length * 10], [x - 3, y + 7 + names.length * 10]]} /><T x={x} y={y + 11 + names.length * 10} a="start" c={c} b>{out}</T></g>}</g>;
}
export function GroupFigure() {
  return <Figure id="group"><Canvas label="Name by name and by commonness, Orla Tasker goes to Orla Tasker but the later Tasker goes to the commonest entry, Orrin. Grouped first, both names get one answer, Orla." height={138} max={300}>
    {E => <g><Panel E={E} y={12} title="each alone, by commonness" names={['Orla Tasker', 'Tasker']} out={[['Orla Tasker', ink.orla], ['Orrin Tasker', ink.orrin]]} />
      <Panel E={E} y={82} title="grouped first" group names={['Orla Tasker', 'Tasker']} out="Orla Tasker" c={ink.orla} /></g>}
  </Canvas></Figure>;
}
export function WrongGroupFigure() {
  return <Figure id="wrong-group"><Canvas label="In the changed text, Orla Tasker stands alone and goes to her entry. Ned Tasker, Tasker and She form one group, which goes to no entry. The last two should belong to Orla." height={132} max={300}>
    {E => <g><Panel E={E} y={12} title="first group" group names={['Orla Tasker']} out="Orla Tasker" c={ink.orla} /><Panel E={E} y={58} title="second group" group names={['Ned Tasker', 'Tasker', 'She']} out="no entry" c={ink.warn} /></g>}
  </Canvas></Figure>;
}

export function WindowFigure() {
  return <Figure id="windows"><Canvas label="Two windows over a long text overlap in the middle. The mentions Orla Tasker, she and Tasker lie in the first window; Tasker, the captain and she in the second. The mention Tasker lies in the overlap and joins the two groups. Ned Tasker in the first window and Ned in the second share no mention, so they stay apart." height={146} max={300}>
    {E => { const f = v => v * E; return <g>
      <R x={1} y={18} w={f(0.6)} h={104} c={ink.muted} /><R x={f(0.4)} y={26} w={f(0.6) - 1} h={104} c={ink.text} dash="6 4" />
      <T x={2} y={12} a="start" c={ink.muted}>window 1</T><T x={E - 2} y={143} a="end" c={ink.text}>window 2</T>
      <L plain c={ink.orla} p={[[f(0.1), 54], [f(0.9), 54]]} />
      {[0.1, 0.28, 0.5, 0.72, 0.9].map(v => <C key={v} x={f(v)} y={54} r={5} c={ink.orla} fill={ink.orla} />)}
      <T x={f(0.19)} y={43} c={ink.orla}>Orla</T><T x={f(0.5)} y={43} c={ink.orla}>Tasker</T><T x={f(0.81)} y={43} c={ink.orla}>captain</T>
      <T x={f(0.5)} y={74} c={ink.orla}>shared</T>
      {[0.2, 0.8].map(v => <g key={v}><C x={f(v)} y={100} r={5} c={ink.firm} fill={ink.firm} /><T x={f(v)} y={90} c={ink.firm}>Ned</T></g>)}
      <L plain c={ink.warn} dash="3 4" p={[[f(0.2) + 8, 100], [f(0.8) - 8, 100]]} /><T x={f(0.2)} y={116} c={ink.warn}>not joined</T>
    </g>; }}
  </Canvas></Figure>;
}

const at = (E, i) => 14 + (i - 0.5) * (E - 28) / 8;
export function MucFigure() {
  return <Figure id="muc"><Canvas label="Mentions 1 to 8 in a row. The links 1 to 2, 2 to 3, 5 to 6 and 6 to 7 are in both groupings. The link 3 to 4 is needed but missing. The link 4 to 5 was made but is not needed. Mention 8 has no link." height={62} max={300}>
    {E => <g>{[[1, 2], [2, 3], [5, 6], [6, 7]].map(([a, b]) => <L key={a} plain sw={3} c={ink.text} p={[[at(E, a) + 9.5, 38], [at(E, b) - 9.5, 38]]} />)}
      <L plain sw={3} dash="3 4" c={ink.warn} p={[[at(E, 3) + 9.5, 38], [at(E, 4) - 9.5, 38]]} /><L plain sw={3} dash="8 3" c={ink.score} p={[[at(E, 4) + 9.5, 38], [at(E, 5) - 9.5, 38]]} />
      <T x={(at(E, 3) + at(E, 4)) / 2 - 4} y={14} c={ink.warn} a="end">missing</T><T x={(at(E, 4) + at(E, 5)) / 2} y={14} c={ink.score} a="start">invented</T>
      <L plain c={ink.warn} p={[[(at(E, 3) + at(E, 4)) / 2 - 14, 18], [(at(E, 3) + at(E, 4)) / 2, 33]]} /><L plain c={ink.score} p={[[(at(E, 4) + at(E, 5)) / 2 + 14, 18], [(at(E, 4) + at(E, 5)) / 2, 33]]} />
      {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <g key={i}><C x={at(E, i)} y={38} r={9} c={i <= 4 ? ink.A : i < 8 ? ink.B : ink.C} /><T x={at(E, i)} y={41.5} c={ink.text}>{i}</T></g>)}</g>}
  </Canvas><Key items={[{ name: 'in both', line: true, c: ink.text }, { name: 'needed, but missing', line: true, dash: '3 4', c: ink.warn }, { name: 'made, but not needed', line: true, dash: '8 3', c: ink.score }]} /></Figure>;
}
export function BcubedFigure() {
  const row = (E, y, me, key, response, words) => <g>
    <T x={2} y={y} a="start" c={ink.text} b>{words}</T>
    <R x={at(E, key[0]) - 11} y={y + 8} w={at(E, key[1]) - at(E, key[0]) + 22} h={26} c={ink.neutral} /><R x={at(E, response[0]) - 13} y={y + 5} w={at(E, response[1]) - at(E, response[0]) + 26} h={32} c={ink.score} dash="5 3" />
    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <T key={i} x={at(E, i)} y={y + 25} c={i === me ? ink.text : ink.muted} b={i === me}>{i}</T>)}</g>;
  return <Figure id="bcubed"><Canvas label="Seen from mention 1, the right cluster is 1 to 4 and the given cluster 1 to 3; they share three. Seen from mention 4, the right cluster is 1 to 4 and the given cluster 4 to 7; they share only mention 4." height={116} max={300}>
    {E => <g>{row(E, 12, 1, [1, 4], [1, 3], 'seen from 1, Orla Tasker')}{row(E, 72, 4, [1, 4], [4, 7], 'seen from 4, The captain')}</g>}
  </Canvas><Key items={[{ name: 'its right cluster', line: true, c: ink.neutral }, { name: 'the cluster it was given', line: true, dash: '5 3', c: ink.score }]} /></Figure>;
}
export function CeafFigure() {
  return <Figure id="ceaf"><Canvas label="Shared mentions of each right cluster and each given cluster. 1 to 4: 3 with 1 to 3, 1 with 4 to 7. 5 to 7: 3 with 4 to 7. 8: 1 with 8. The pairs with 3, 3 and 1 are chosen, together 7." height={104} max={270}>
    {E => { const x = 74, w = (E - x - 4) / 3; return <g><T x={x + w * 1.5} y={11} c={ink.score}>given</T><T x={2} y={26} a="start" c={ink.neutral}>right</T>
      {['1–3', '4–7', '8'].map((t, i) => <T key={t} x={x + w * (i + 0.5)} y={26} c={ink.score}>{t}</T>)}{['1–4', '5–7', '8'].map((t, i) => <T key={t} x={62} y={47 + i * 22} a="end">{t}</T>)}
      <Cells x={x} y={32} w={w} h={22} rows={[[3, 1, 0], [0, 3, 0], [0, 0, 1]]} />
      {[0, 1, 2].map(i => <R key={i} x={x + i * w + 2} y={34 + i * 22} w={w - 4} h={18} c={ink.learned} sw={2.6} />)}</g>; }}
  </Canvas><Key items={[{ name: 'chosen pair', line: true, c: ink.learned }]} /></Figure>;
}

/** Gains of four stages, each repaired first (nothing else is right) and last (all others are right). */
export function RepairFigure({ id, first, last, max, digits = 3 }) {
  const names = ['names', 'groups', 'list', 'choice'], show = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(digits);
  return <Figure id={id}><Canvas label={names.map((n, i) => `${n}: repaired first ${show(first[i])}, repaired last ${show(last[i])}`).join('; ')} height={148} max={300}>
    {E => { const x0 = 52, k = (E - x0 - 44) / max; return <g><L plain c={ink.axis} p={[[x0, 2], [x0, 146]]} />{names.map((n, i) => { const y = 6 + i * 36; return <g key={n}><T x={46} y={y + 18} a="end" c={ink.text} b>{n}</T>
      {[[first[i], ink.learned, undefined], [last[i], ink.name, '4 2']].map(([v, c, dash], j) => <g key={c}><R x={x0} y={y + j * 14} w={Math.max(1, Math.max(0, v) * k)} h={11} r={0} c={c} dash={dash} fill={c} o={j ? 0.12 : 0.5} /><T x={x0 + Math.max(0, v) * k + 4} y={y + j * 14 + 9.5} a="start" c={c}>{show(v)}</T></g>)}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'repaired first, the others as they are', line: true, c: ink.learned }, { name: 'repaired last, the others already right', line: true, c: ink.name, dash: '4 2' }]} /></Figure>;
}

/** Best scores of single dev names, by what the right answer is. */
export function CutFigure({ rows, cut }) {
  const groups = [['has an entry', ink.name], ['no entry, but a namesake', ink.warn], ['nobody similar', ink.learned]];
  const all = rows.map(r => r.best).filter(v => v !== null), lo = Math.floor(Math.min(...all)), hi = Math.ceil(Math.max(...all));
  return <Figure id="cut"><Canvas label={`Best score of each name. Cut-off ${cut.toFixed(2)}. ${groups.map(([n], g) => { const own = rows.filter(r => r.group === g); return `${n}: ${own.length} names, ${own.filter(r => r.best !== null && r.best > cut).length} above, ${own.filter(r => r.best === null).length} with an empty list`; }).join('; ')}.`} height={142} max={300}>
    {E => { const x = v => 8 + (v - lo) / (hi - lo) * (E - 16); return <g>
      {groups.map(([n, c], g) => { const y = 12 + g * 38, own = rows.filter(r => r.group === g), empty = own.filter(r => r.best === null).length; return <g key={n}><T x={2} y={y} a="start" c={c} b>{n}{empty ? `: ${empty} empty lists` : ''}</T><L plain c={ink.axis} p={[[8, y + 15], [E - 8, y + 15]]} />
        {own.filter(r => r.best !== null).map((r, i) => <L key={i} plain sw={2} c={c} p={[[x(r.best), y + 9], [x(r.best), y + 21]]} />)}</g>; })}
      {[0, 1, 2].map(g => <L key={g} plain sw={2.4} c={ink.text} p={[[x(cut), 17 + g * 38], [x(cut), 37 + g * 38]]} />)}<L plain sw={2} c={ink.text} p={[[x(cut), 113], [x(cut), 124]]} /><Tc x={x(cut)} y={136} hi={E - 2} c={ink.text}>cut-off</Tc></g>; }}
  </Canvas></Figure>;
}
