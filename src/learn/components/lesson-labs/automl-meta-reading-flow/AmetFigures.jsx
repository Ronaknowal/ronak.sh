import { Canvas, Figure, Key, L, Level, Mark, R, T, fixed, ink } from './AmetShared.jsx';
import data from '../../../data/automl-meta-results.js';

/* Drawings of the lesson AutoML as Meta-Learning. Every one fits the narrowest column (236 units). */

export const scale = (from, to, a, b) => v => a + (v - from) / (to - from) * (b - a);
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
/** Regret in points to a shade: 0 is bright, 12 or more is dark. */
export const shade = regret => mix([236, 226, 205], [30, 28, 25], Math.sqrt(Math.min(1, Math.max(0, regret) / 12)));
export const cellOf = j => [j % 8, Math.floor(j / 8)];

/** 8 columns (gamma) by 9 rows (C, growing upward). */
export function HeatMap({ x, y, w, h, regret }) {
  return regret.map((v, j) => { const [g, c] = cellOf(j); return <R key={j} x={x + g * w} y={y + (8 - c) * h} w={w - 0.6} h={h - 0.6} r={0.6} c="none" sw={0} fill={shade(v)} />; });
}
export const centre = (j, x, y, w, h) => { const [g, c] = cellOf(j); return [x + (g + 0.47) * w, y + (8 - c + 0.47) * h]; };
/** A mark that stays visible on bright and dark cells. */
function OnMap({ at, shape, c, size = 3.6 }) {
  return <g><Mark x={at[0]} y={at[1]} shape={shape === 'cross' ? 'square' : shape} size={size + 1.6} c={ink.ground} /><Mark x={at[0]} y={at[1]} shape={shape} size={size} c={c} hollow={shape !== 'cross'} /></g>;
}

export function LogbookFigure() {
  const maps = [...data.maps, { average: true, regret: data.averageMap }];
  return <Figure id="logbook"><Canvas label={`Five past datasets and the average of all ${data.pastCount}, each as a small map of 72 settings, gamma to the right and C upward. Bright cells have low error. The bright region lies elsewhere in each map, mostly along a band from top left to bottom right.`} height={E => (E < 330 ? 400 : 272)} max={350}>
    {E => {
      const across = E < 330 ? 2 : 3, w = 11.4, h = 10, wide = 8 * w, step = (E - 18 - wide) / (across - 1);
      return <g>{maps.map((map, i) => {
        const x = 18 + (i % across) * step, y = 16 + Math.floor(i / across) * 128, best = map.regret.indexOf(Math.min(...map.regret));
        return <g key={i}>
          <T x={x} y={y - 5} a="start" c={map.average ? ink.text : ink.neutral} b={map.average}>{map.average ? 'average of all' : `${map.rows} × ${map.columns}`}</T>
          <HeatMap x={x} y={y} w={w} h={h} regret={map.regret} />
          {map.average ? <g><OnMap at={centre(data.library, x, y, w, h)} shape="square" c={ink.library} /><OnMap at={centre(data.single, x, y, w, h)} shape="cross" c={ink.single} /></g>
            : <OnMap at={centre(best, x, y, w, h)} shape="circle" c={ink.search} />}
          {i % across === 0 && <T x={x - 4} y={y + 48} a="end">C</T>}
          <T x={x + wide / 2} y={y + 101}>gamma</T>
        </g>;
      })}</g>;
    }}
  </Canvas><Key items={[{ name: 'lowest error on this dataset', shape: 'circle', c: ink.search, hollow: true }, { name: 'library default', shape: 'square', c: ink.library, hollow: true }, { name: 'best single default', shape: 'cross', c: ink.single }]} />
  <p className="amet-caption-note">Above each map: rows × columns of the dataset. Bright: at most a point or two above the best setting of that dataset. Dark: 12 points above, or more. C grows upward from 0.1 to 1000, gamma to the right from 0.003 to 10 times the library’s own scale.</p></Figure>;
}

const COVER = [[8, 18, 17, 10], [30, 6, 13, 26], [22, 17, 23, 22], [7, 27, 7, 24]];
export function CoverFigure() {
  const steps = [['R', [2]], ['R, Q', [2, 1]], ['R, Q, P', [2, 1, 0]]];
  return <Figure id="cover"><Canvas label="The list grows from R to R and Q to R, Q and P. For each of four datasets the lowest error in the list falls: means 15, 11.75 and 9.5." height={252} max={300}>
    {E => {
      const x = scale(0, 30, 74, E - 12);
      return <g>{steps.map(([name, chosen], s) => {
        const top = 6 + s * 74, low = COVER.map(row => Math.min(...chosen.map(j => row[j]))), mean = low.reduce((a, b) => a + b) / 4;
        return <g key={name}>
          <T x={2} y={top + 24} a="start" c={ink.text} b>{name}</T><T x={2} y={top + 40} a="start" c={ink.list}>{`mean ${mean}`}</T>
          <L plain c={ink.list} dash="3 3" p={[[x(mean), top], [x(mean), top + 58]]} />
          {low.map((v, i) => <g key={i}><L plain c={ink.axis} sw={1} p={[[x(0), top + 6 + i * 15], [x(30), top + 6 + i * 15]]} />
            {chosen.map(j => COVER[i][j] !== v && <Mark key={j} x={x(COVER[i][j])} y={top + 6 + i * 15} c={ink.random} size={3} hollow />)}
            <Mark x={x(v)} y={top + 6 + i * 15} c={ink.list} size={3.8} /></g>)}
        </g>;
      })}
      {[0, 10, 20, 30].map(v => <T key={v} x={x(v)} y={234}>{v}</T>)}<T x={x(15)} y={248}>error in percent</T></g>;
    }}
  </Canvas><Key items={[{ name: 'lowest error in the list, one line per dataset', shape: 'circle', c: ink.list }, { name: 'other settings of the list', shape: 'circle', c: ink.random, hollow: true }]} /></Figure>;
}

const LINES = [['random', 'random choice', ink.random, '2 3'], ['search from scratch', 'search from scratch', ink.search, '7 3'], ['portfolio', 'covering list', ink.list], ['past table', 'past table', ink.table, '9 2 2 2']];
export function Lines({ kind, top, ticks, extra = null, height = 190 }) {
  const means = data[kind].means;
  return <Canvas label={`Regret in points after 1 to 16 tries. ${LINES.map(([key, name]) => `${name}: ${[1, 2, 4, 8, 16].map(t => fixed(means[key][t - 1], 1)).join(', ')}`).join('. ')}, after 1, 2, 4, 8 and 16 tries. Library default ${fixed(means['library default'][0], 1)}, best single default ${fixed(means['best single'][0], 1)}.`} height={height} max={330}>
    {E => {
      const x = v => 24 + Math.log2(v) / 4 * (E - 34), y = scale(0, top, height - 38, 8), all = Array.from({ length: 16 }, (_, i) => i + 1);
      const inside = v => y(Math.min(v, top));
      return <g>
        <Level y={y(means['library default'][0])} from={x(1)} to={x(16)} at={[x(1.5), x(6), x(12)]} shape="square" c={ink.library} hollow />
        <Level y={y(means['best single'][0])} from={x(1)} to={x(16)} at={[x(1.5), x(6), x(12)]} shape="cross" c={ink.single} />
        {LINES.map(([key, , c, dash]) => { const p = all.filter(t => means[key][t - 1] <= top).map(t => [x(t), inside(means[key][t - 1])]); return <L key={key} plain c={c} dash={dash} sw={2.4} p={p} />; })}
        {extra}
        <L plain c={ink.axis} p={[[24, 6], [24, y(0)], [E - 8, y(0)]]} />
        {ticks.map(v => <T key={v} x={21} y={y(v) + 3.5} a="end">{v}</T>)}
        {[1, 2, 4, 8, 16].map(v => <T key={v} x={x(v) - (v === 16 ? 3 : 0)} y={y(0) + 13}>{v}</T>)}
        <T x={(24 + E) / 2} y={y(0) + 28}>tries</T>
      </g>;
    }}
  </Canvas>;
}
const lineKey = [...LINES.map(([, name, c, dash]) => ({ name, c, line: true, dash })), { name: 'library default', c: ink.library, line: true, shape: 'square', hollow: true }, { name: 'best single default', c: ink.single, line: true, shape: 'cross' }];
export function LikeFigure() { return <Figure id="like"><p className="amet-caption-note">Points above the best setting, datasets like the past. One random try, at 10.3 points, lies above the drawing.</p><Lines kind="like" top={6} ticks={[0, 2, 4, 6]} /><Key items={lineKey} /></Figure>; }
export function UnlikeFigure() { return <Figure id="unlike"><p className="amet-caption-note">Points above the best setting, datasets that we made wavier on purpose.</p><Lines kind="wavy" top={14} ticks={[0, 4, 8, 12]} /><Key items={lineKey} /></Figure>; }

export function OneTryFigure() {
  const { first, panels, x: across } = data.scatter;
  return <Figure id="one-try"><Canvas label={`Each dot is a past dataset. Across: its error with the best single default. Upward: its error with a second setting. For ${panels[0].name} the dots lie on a tight slanted band, correlation ${fixed(panels[0].r, 2)}. For ${panels[1].name} they scatter, correlation ${fixed(panels[1].r, 2)}.`} height={330} max={300}>
    {E => <g>{panels.map((panel, k) => {
      const top = 14 + k * 156, x = scale(0, 57, 26, E - 8), y = scale(0, 60, top + 118, top);
      return <g key={panel.name}>
        <L plain c={ink.line} dash="3 3" p={[[x(0), y(0)], [x(55), y(55)]]} />
        {panel.y.map((v, i) => <Mark key={i} x={x(across[i])} y={y(Math.min(60, v))} size={1.5} c={ink.table} />)}
        <L plain c={ink.axis} p={[[26, top], [26, y(0)], [E - 6, y(0)]]} />
        {[0, 20, 40].map(v => <T key={v} x={23} y={y(v) + 3.5} a="end">{v}</T>)}
        {[0, 20, 40].map(v => <T key={v} x={x(v)} y={y(0) + 13}>{v}</T>)}
        <T x={30} y={top + 2} a="start" c={ink.text} b>{`error of ${panel.name}, %`}</T>
      </g>;
    })}<T x={(26 + E) / 2} y={318}>{`error of ${first}, %`}</T></g>}
  </Canvas><Key items={[{ name: 'one past dataset', shape: 'circle', c: ink.table }, { name: 'equal errors', line: true, dash: '3 3', c: ink.line }]} /></Figure>;
}

export function LeaveOutFigure() {
  const groups = [['digits', 6], ['diabetes', 4], ['macrodata', 3], ['iris', 2]];
  return <Figure id="leave-out"><Canvas label="Questions are grouped by source: six from digits, four from diabetes, three from macrodata, two from iris. To examine one diabetes question, all four diabetes questions are lifted out of the logbook." height={150} max={300}>
    {E => <g>{groups.map(([name, count], g) => {
      const y = 8 + g * 34, out = name === 'diabetes', shift = out ? E - 74 - 4 * 15 - 80 : 0;
      return <g key={name}><T x={2} y={y + 13} a="start" c={out ? ink.list : ink.neutral}>{name}</T>
        {Array.from({ length: count }, (_, i) => <R key={i} x={74 + shift + i * 15} y={y + 2} w={12} h={14} c={out ? ink.list : ink.table} fill={out ? (i === 1 ? ink.list : 'none') : ink.table} o={out ? 1 : 0.45} dash={out && i !== 1 ? '3 2' : undefined} />)}
      </g>;
    })}<T x={E - 2} y={67} a="end" c={ink.list}>lifted out</T></g>}
  </Canvas><Key items={[{ name: 'in the logbook', shape: 'square', c: ink.table }, { name: 'the exam question', shape: 'square', c: ink.list }, { name: 'its relatives, left out with it', shape: 'square', c: ink.list, hollow: true }]} /></Figure>;
}

export function RealDotsFigure() {
  const rows = [['random settings', 0], ['library default, then random', 1], ['random among the 12 best on average', 3], ['search from scratch', 2]];
  const dots = Object.entries(data.real.dots), keys = ['random', 'library, then random', 'search from scratch', 'random among the 12 best'];
  return <Figure id="real-dots"><p className="amet-caption-note">Covering list minus each rival, both after four tries. The line marks 0.</p><Canvas label={`Covering list after four tries against four rivals, one dot for each of ${dots.length} sources, with the mean and its 95% interval. ${rows.map(([name, k]) => { const v = data.real.differences[`portfolio minus ${keys[k]} at 4`]; return `${name}: ${v.map(n => fixed(n, 2)).join(', ')}`; }).join('. ')}.`} height={214} max={330}>
    {E => {
      const x = scale(-8, 7, 8, E - 8);
      return <g>{rows.map(([name, k], i) => {
          const y = 30 + i * 46, [m, lo, hi] = data.real.differences[`portfolio minus ${keys[k]} at 4`];
          return <g key={name}><L plain c={ink.axis} p={[[x(0), y - 7], [x(0), y + 16]]} /><T x={8} y={y - 13} a="start" c={ink.text}>{name}</T>
            {dots.map(([source, v]) => <Mark key={source} x={x(v[k])} y={y} size={2.2} c={ink.random} hollow />)}
            <L plain c={ink.list} sw={2.6} p={[[x(lo), y + 9], [x(hi), y + 9]]} /><Mark x={x(m)} y={y + 9} size={3.4} c={ink.list} /></g>;
        })}
        {[-6, -3, 0, 3, 6].map(v => <T key={v} x={x(v)} y={197}>{String(v).replace('-', '−')}</T>)}
        <T x={E / 2} y={211}>points, left is better</T></g>;
    }}
  </Canvas><Key items={[{ name: 'one source', shape: 'circle', c: ink.random, hollow: true }, { name: 'mean of the 17, with its 95% interval', shape: 'circle', c: ink.list }]} /></Figure>;
}
