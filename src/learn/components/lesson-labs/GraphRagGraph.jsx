import { GRAPH } from '../../data/graphrag-models.js';
import { Graph } from './GraphRagShared.jsx';

// One drawing of the lesson's entity graph, reused by every figure that shows it.
// Grid positions (column, row) are shared by the wide and narrow compositions.
const GRID = {
  'Alice Moreno': [0, 0], 'Carol Hughes': [1, 0], 'Ivan Petrov': [2, 0],
  'Acme Corp': [0, 1], Globex: [1, 1], 'Helios Labs': [2, 1],
  Finco: [0, 2], Northbank: [1, 2], 'Tarn Grid': [2, 2],
  Waystone: [0, 3], 'Kestrel Bank': [1, 3], 'Ruth Adeyemi': [2, 3],
  'Dave Okafor': [0, 4], 'Bob Ellis': [1, 4], Ledgerline: [2, 4],
  'Finco Labs': [0, 5], 'Mara Lind': [2, 5],
};
const WIDE = { width: 720, height: 520, cols: [110, 360, 610], row: r => 36 + r * 88, w: 150, h: 34 };
const NARROW = { width: 380, height: 556, cols: [56, 190, 324], row: r => 30 + r * 98, w: 92, h: 46 };
const SHORT = { ceo_of: 'CEO of', acquired: 'acquired', founded: 'founded', led: 'led',
  lends_to: 'lends to', partners_with: 'partners', supplies: 'supplies' };
// Wide-layout label placement per relationship number. Vertical and horizontal edges
// use a fixed offset and anchor; diagonal edges ("side") put the label's centre on the
// chosen side of the line, far enough that its box cannot touch the line.
const LABELS = {
  1: { t: 0.5, dx: 8, dy: 5, anchor: 'start' }, 2: { t: 0.5, dx: 8, dy: 5, anchor: 'start' },
  3: { t: 0.5, side: 1 }, 4: { t: 0.5, dx: -8, dy: 5, anchor: 'end' },
  5: { t: 0.5, dx: 8, dy: 5, anchor: 'start' }, 6: { t: 0.5, dx: 0, dy: -8, anchor: 'middle' },
  7: { t: 0.5, dx: 8, dy: 5, anchor: 'start' }, 8: { t: 0.5, dx: 0, dy: -8, anchor: 'middle' },
  9: { t: 0.5, dx: 0, dy: -9, anchor: 'middle' }, 10: { t: 0.5, dx: 8, dy: 5, anchor: 'start' },
  11: { t: 0.5, dx: 0, dy: 20, anchor: 'middle' }, 12: { t: 0.5, dx: 8, dy: 5, anchor: 'start' },
  13: { t: 0.5, dx: -8, dy: 5, anchor: 'end' }, 14: { t: 0.5, dx: 8, dy: 5, anchor: 'start' },
  15: { t: 0.5, side: -1 }, 16: { t: 0.5, side: 1 },
  17: { t: 0.5, dx: 0, dy: -8, anchor: 'middle' },
};
// Narrow badges that need another place: badge 3 sits on its own line in the gap
// between the Kestrel Bank and Bob Ellis rows, clear of every node box.
const NARROW_BADGE = { 3: { t: 0.2, on: true } };
const textWidth = t => t.length * 7.4;
function placeLabel(e, text) {
  const p = LABELS[e.n];
  const mx = e.x1 + p.t * (e.x2 - e.x1), my = e.y1 + p.t * (e.y2 - e.y1);
  if (!p.side) return { x: mx + p.dx, y: my + p.dy, anchor: p.anchor };
  const len = Math.hypot(e.x2 - e.x1, e.y2 - e.y1), ux = (e.x2 - e.x1) / len, uy = (e.y2 - e.y1) / len;
  const nx = -uy, ny = ux, w = textWidth(text), h = 14;
  const d = (w / 2) * Math.abs(nx) + (h / 2) * Math.abs(ny) + 5;
  return { x: mx + p.side * nx * d, y: my + p.side * ny * d + 5, anchor: 'middle' };
}

const twoLines = name => (name.includes(' ') ? name.split(' ') : [name]);

export const RELATIONS = GRAPH.relationships.map((r, i) => ({ ...r, n: i + 1 }));

function geometry(L) {
  const centre = Object.fromEntries(Object.entries(GRID).map(([n, [c, r]]) => [n, [L.cols[c], L.row(r)]]));
  const pairs = {};
  for (const r of RELATIONS) { const k = [r.source, r.target].sort().join('|'); (pairs[k] ||= []).push(r.n); }
  const edges = RELATIONS.map(r => {
    const [ax, ay] = centre[r.source], [bx, by] = centre[r.target];
    const k = [r.source, r.target].sort().join('|');
    const sibling = pairs[k].length > 1 ? (pairs[k].indexOf(r.n) === 0 ? -1 : 1) : 0;
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    const off = sibling * 8;  // parallel relationships between one pair are drawn apart
    const ox = Math.abs(uy) > 0.5 ? off : 0, oy = Math.abs(uy) > 0.5 ? 0 : off;
    const exit = (cx, cy, dir) => {
      const tx = Math.abs(ux) > 1e-9 ? (L.w / 2 + 3) / Math.abs(ux) : Infinity;
      const ty = Math.abs(uy) > 1e-9 ? (L.h / 2 + 3) / Math.abs(uy) : Infinity;
      const t = Math.min(tx, ty);
      return [cx + dir * ux * t, cy + dir * uy * t];
    };
    const [x1, y1] = exit(ax + ox, ay + oy, 1), [x2, y2] = exit(bx + ox, by + oy, -1);
    return { ...r, x1, y1, x2, y2 };
  });
  return { centre, edges };
}

/**
 * The entity graph. `nodeTone(name)` returns {stroke, fill, width, dashed, dim}; `edgeTone(rel)`
 * returns {tone, width, dim}. Wide drawings label each edge with its predicate; narrow
 * drawings show the relationship number, listed beside the drawing.
 */
export function EntityGraph({ label, nodeTone, edgeTone = () => ({}), nodeNote }) {
  return <Graph label={label} width={WIDE.width} height={WIDE.height} narrow={{ width: NARROW.width, height: NARROW.height }}>
    {narrow => {
      const L = narrow ? NARROW : WIDE;
      const { centre, edges } = geometry(L);
      return <g>
        {edges.map(e => {
          const s = edgeTone(e);
          const tone = s.tone ?? '#9da2b3';
          const head = 8, a = Math.atan2(e.y2 - e.y1, e.x2 - e.x1);
          const bx = e.x2 - head * Math.cos(a), by = e.y2 - head * Math.sin(a);
          return <g key={e.n} opacity={s.dim ? 0.28 : 1} data-gr-edge={e.n}>
            {narrow && NARROW_BADGE[e.n]?.on ? (() => {
              // leave a gap in the line where its number badge sits
              const t = NARROW_BADGE[e.n].t, mx = e.x1 + t * (e.x2 - e.x1), my = e.y1 + t * (e.y2 - e.y1);
              const ca = Math.cos(a), sa = Math.sin(a), g = 14;
              return <>
                <line x1={e.x1} y1={e.y1} x2={mx - g * ca} y2={my - g * sa} stroke={tone} strokeWidth={s.width ?? 2} />
                <line x1={mx + g * ca} y1={my + g * sa} x2={bx} y2={by} stroke={tone} strokeWidth={s.width ?? 2} />
              </>;
            })() : <line x1={e.x1} y1={e.y1} x2={bx} y2={by} stroke={tone} strokeWidth={s.width ?? 2} />}
            <path d={`M${bx + 4.5 * Math.sin(a)} ${by - 4.5 * Math.cos(a)} L${e.x2} ${e.y2} L${bx - 4.5 * Math.sin(a)} ${by + 4.5 * Math.cos(a)} Z`} fill={tone} />
          </g>;
        })}
        {edges.map(e => {
          const s = edgeTone(e);
          if (narrow) {
            // the number sits beside its line: right of vertical lines, above or below
            // horizontal ones, and on the label side of diagonal ones
            const p = { ...LABELS[e.n], ...(NARROW_BADGE[e.n] || {}) };
            const mx = e.x1 + p.t * (e.x2 - e.x1), my = e.y1 + p.t * (e.y2 - e.y1);
            const len = Math.hypot(e.x2 - e.x1, e.y2 - e.y1), ux = (e.x2 - e.x1) / len, uy = (e.y2 - e.y1) / len;
            let ox, oy;
            if (p.on) [ox, oy] = [0, 0];
            else if (Math.abs(uy) > 0.9) [ox, oy] = [17, 0];
            else if (Math.abs(ux) > 0.9) [ox, oy] = [0, e.n === 11 ? 17 : -17];
            else [ox, oy] = [-uy * 17 * (p.side ?? 1), ux * 17 * (p.side ?? 1)];
            const x = mx + ox, y = my + oy;
            return <g key={e.n} opacity={s.dim ? 0.35 : 1}>
              <circle cx={x} cy={y} r="11" fill="#121318" stroke={s.tone ?? '#9da2b3'} strokeWidth="1.5" />
              <text x={x} y={y + 5} textAnchor="middle">{e.n}</text>
            </g>;
          }
          const text = SHORT[e.predicate] + (e.weight > 1 ? ` ×${e.weight}` : '');
          const { x, y, anchor } = placeLabel(e, text);
          return <text key={e.n} x={x} y={y} textAnchor={anchor} opacity={s.dim ? 0.35 : 1} fill={s.tone ?? '#c9ccd6'}>{text}</text>;
        })}
        {Object.entries(centre).map(([name, [cx, cy]]) => {
          const s = nodeTone(name);
          const person = GRAPH.entities.find(e => e.title === name)?.type === 'person';
          const lines = narrow ? twoLines(name) : [name];
          return <g key={name} opacity={s.dim ? 0.35 : 1} data-gr-node={name}>
            <rect x={cx - L.w / 2} y={cy - L.h / 2} width={L.w} height={L.h} rx={person ? L.h / 2 : 3}
              fill={s.fill ?? '#1b1d24'} stroke={s.stroke ?? '#9da2b3'} strokeWidth={s.width ?? 1.5} strokeDasharray={s.dashed ? '5 4' : undefined} />
            {lines.map((t, i) => <text key={i} x={cx} y={cy + 5 + (i - (lines.length - 1) / 2) * 17} textAnchor="middle" fill={s.text ?? '#e4e7ef'}>{t}</text>)}
            {nodeNote && nodeNote(name) && !narrow && <text x={cx} y={cy + L.h / 2 + 18} textAnchor="middle" fill="#bfc2cf">{nodeNote(name)}</text>}
          </g>;
        })}
      </g>;
    }}
  </Graph>;
}
