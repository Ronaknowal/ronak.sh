import { Canvas, Figure, Key, L, Mark, T, ink } from './SpShared.jsx';
import { parserRuns } from '../../../data/syntactic-parsing-results.js';

/** Every run as a mark: all arrows, and the arrow into the last noun only. */
export function ParserResultsFigure() {
  const groups = [['all arrows (UAS)', 'uas'], ['arrow of the last noun', 'attachment']];
  const sets = [['test', 'test'], ['unseen', 'unseen pairs']];
  const shape = { rule: 'cross', graph: 'circle', transition: 'square' }, hue = { rule: ink.neutral, graph: ink.score, transition: ink.learned };
  const say = groups.map(([g, k]) => sets.map(([s, n]) => `${g}, ${n}: ${parserRuns.map(r => `${r.name} ${Math.round(r[s][k])}`).join(', ')}`).join('. ')).join('. ');
  return <Figure id="parser-results">
    <Canvas label={`Percent right for each run. ${say}.`} height={196} max={330}>
      {E => { const x0 = 10, k = (E - 24) / 100; return <g>
        {[0, 25, 50, 75, 100].map(v => <g key={v}>{[0, 88].flatMap(y => [[37, 47], [69, 79]].map(([a, b]) => <L key={`${y}${a}`} plain c={ink.axis} sw={1.4} p={[[x0 + v * k, y + a], [x0 + v * k, y + b]]} />))}<T x={x0 + v * k} y={191} c={ink.muted}>{v}</T></g>)}
        {groups.map(([g, key], i) => <g key={g}><T x={x0 + 3} y={14 + i * 88} a="start" c={ink.text} b>{g}</T>
          {sets.map(([s, n], j) => { const y = 42 + i * 88 + j * 32; return <g key={s}><T x={x0 + 3} y={y - 9} a="start">{n}</T><L plain c={ink.axis} p={[[x0, y], [x0 + 100 * k, y]]} />
            {parserRuns.map((r, m) => <Mark key={m} x={x0 + r[s][key] * k} y={y + (r.kind === 'graph' ? -3 : r.kind === 'transition' ? 3 : 0)} shape={shape[r.kind]} c={hue[r.kind]} size={3.6} hollow={r.kind !== 'rule'} />)}</g>; })}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'rule: each word’s usual distance', shape: 'cross', c: ink.neutral }, { name: 'graph parser, one mark per seed', shape: 'circle', c: ink.score, hollow: true }, { name: 'transition parser, one mark per seed', shape: 'square', c: ink.learned, hollow: true }]} />
  </Figure>;
}
