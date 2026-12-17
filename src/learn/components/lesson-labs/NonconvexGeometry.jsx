import { useId, useLayoutEffect, useRef, useState } from 'react';
import { C, Plot, Equation, Table, number } from './NonconvexDrawingPrimitives.jsx';
import { linspace, stationaryValue, networkState } from '../../data/nonconvex-reading-models.js';
export function useCanvas() {
  const ref = useRef(null),
    probe = useRef(null),
    [size, setSize] = useState({
      width: 500,
      font: 16
    });
  useLayoutEffect(() => {
    const update = () => {
      const width = ref.current.getBoundingClientRect().width,
        font = Math.min(parseFloat(getComputedStyle(document.documentElement).fontSize), Math.max(13, width / 22)) /* a narrow column with a large default font keeps about 22 label widths across; labels stay at 12 CSS px or more */;
      setSize(old => Math.abs(old.width - width) < .1 && old.font === font ? old : {
        width,
        font
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(ref.current);
    ro.observe(probe.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  return {
    ref,
    probe,
    ...size
  };
}
export function Canvas({
  label,
  height = 18,
  children
}) {
  const {
      ref,
      probe,
      width,
      font
    } = useCanvas(),
    id = useId().replaceAll(':', ''),
    h = height * font;
  return <div className="nc-structure" ref={ref}><span ref={probe} style={{
      position: 'absolute',
      width: '1rem',
      height: 0,
      visibility: 'hidden'
    }} aria-hidden="true" /><svg width="100%" height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{
      fontSize: font
    }}><defs><marker id={'nc-tip' + id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="context-stroke" /></marker></defs>{children({
        w: width,
        h,
        f: font,
        tip: 'url(#nc-tip' + id + ')'
      })}</svg></div>;
}
export function Surface({
  fn,
  extent = .8,
  range = [-1.28, 1.28],
  label = 'Objective height',
  selected = []
}) {
  const n = 16,
    grid = linspace(-extent, extent, n + 1),
    faces = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const points = [[grid[i], grid[j]], [grid[i + 1], grid[j]], [grid[i + 1], grid[j + 1]], [grid[i], grid[j + 1]]].map(([x, y]) => [x, y, fn(x, y)]);
    faces.push({
      points,
      depth: grid[i] + grid[j],
      height: points.reduce((a, p) => a + p[2], 0) / 4
    });
  }
  faces.sort((a, b) => b.depth - a.depth);
  return <><Canvas label={label + '; actual sampled surface with x and y parameter axes and objective height'} height={22}>{({
        w,
        h,
        f,
        tip
      }) => {
        const xy = Math.max(35, Math.min((w - 5 * f) / 4, 5 * f)),
          z = (h - 6 * f - 1.4 * xy) / (range[1] - range[0]),
          cx = w / 2,
          cy = h / 2;
        const project = ([x, y, height]) => [cx + (x - y) / extent * xy, cy + (x + y) / extent * .35 * xy - (height - (range[0] + range[1]) / 2) * z];
        const poly = p => p.map(point => project(point).join(',')).join(' '),
          line = (a, b, stroke, props = {}) => {
            const aa = project(a),
              bb = project(b);
            return <line x1={aa[0]} y1={aa[1]} x2={bb[0]} y2={bb[1]} stroke={stroke} {...props} />;
          };
        const axes = [{
          p: [extent, 0, 0],
          name: 'x',
          colour: C.x
        }, {
          p: [0, extent, 0],
          name: 'y',
          colour: C.y
        }, {
          p: [0, 0, range[1]],
          name: 'F',
          colour: C.reference
        }];
        return <><polygon points={poly([[-extent, -extent, 0], [extent, -extent, 0], [extent, extent, 0], [-extent, extent, 0]])} fill="#555" fillOpacity=".08" stroke="#777" strokeDasharray="4 4" />{faces.map((face, i) => <polygon key={i} points={poly(face.points)} fill={`rgb(${Math.round(50 + 70 * (face.height - range[0]) / (range[1] - range[0]))},${Math.round(48 + 62 * (face.height - range[0]) / (range[1] - range[0]))},${Math.round(43 + 48 * (face.height - range[0]) / (range[1] - range[0]))})`} fillOpacity=".85" stroke="#aaa" strokeOpacity=".35" strokeWidth=".6" />)}{(() => {
          // Each label steps outward from its anchor until its box clears every projected face,
          // the base plane, the axes and earlier labels; a thin leader joins it to its anchor.
          const polys = [[[-extent, -extent, 0], [extent, -extent, 0], [extent, extent, 0], [-extent, extent, 0]].map(project), ...faces.map(face => face.points.map(project))];
          const origin = project([0, 0, 0]);
          const segments = [...axes.map(a => [origin, project(a.p)]), ...selected.map(({ point }) => [project([...point, 0]), project([...point, fn(...point)])])];
          const boxes = [];
          const inside = ([px, py], poly) => { let hit = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [xa, ya] = poly[a], [xb, yb] = poly[b]; if ((ya > py) !== (yb > py) && px < (xb - xa) * (py - ya) / (yb - ya) + xa) hit = !hit; } return hit; };
          const clear = box => {
            const pad = .15 * f, [l, t, r, b] = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
            const probes = [];
            for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) probes.push([l + (r - l) * i / 4, t + (b - t) * j / 2]);
            if (polys.some(poly => probes.some(q => inside(q, poly)) || poly.some(([px, py]) => px > l && px < r && py > t && py < b))) return false;
            if (segments.some(([p, q]) => Array.from({ length: 41 }, (_, k) => [p[0] + (q[0] - p[0]) * k / 40, p[1] + (q[1] - p[1]) * k / 40]).some(([px, py]) => px > l && px < r && py > t && py < b))) return false;
            return !boxes.some(o => o[0] < r && o[2] > l && o[1] < b && o[3] > t);
          };
          const place = (text, anchor, directions) => {
            const tw = String(text).length * .62 * f + .3 * f, th = 1.15 * f;
            for (const d of directions) {
              const len = Math.hypot(d[0], d[1]) || 1, dir = [d[0] / len, d[1] / len];
              for (let step = .8; step <= 12; step += .25) {
                const cx = anchor[0] + dir[0] * step * f, cy = anchor[1] + dir[1] * step * f, box = [cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2];
                if (box[0] < 2 || box[2] > w - 2 || box[1] < 2 || box[3] > h - 2) break;
                if (clear(box)) {
                  const reach = Math.min(Math.abs(dir[0]) > .01 ? (tw / 2 + .2 * f) / Math.abs(dir[0]) : Infinity, Math.abs(dir[1]) > .01 ? (th / 2 + .2 * f) / Math.abs(dir[1]) : Infinity);
                  const leader = step * f > reach + .5 * f ? [anchor[0] + dir[0] * .35 * f, anchor[1] + dir[1] * .35 * f, cx - dir[0] * reach, cy - dir[1] * reach] : null;
                  // A leader may not pass through a label that is already placed.
                  if (leader && boxes.some(o => Array.from({ length: 41 }, (_, k) => [leader[0] + (leader[2] - leader[0]) * k / 40, leader[1] + (leader[3] - leader[1]) * k / 40]).some(([px, py]) => px > o[0] - .15 * f && px < o[2] + .15 * f && py > o[1] - .15 * f && py < o[3] + .15 * f))) continue;
                  boxes.push(box);
                  return { x: cx, y: cy + .35 * f, leader };
                }
              }
            }
            return { x: Math.max(f, Math.min(w - f, anchor[0])), y: Math.max(f, anchor[1] - .4 * f), leader: null };
          };
          const up = [0, -1], fan = [up, [-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, 1]];
          const named = axes.map(a => { const tipPoint = project(a.p), along = [tipPoint[0] - origin[0], tipPoint[1] - origin[1]]; return { ...a, spot: place(a.name, tipPoint, a.name === 'F' ? fan : [along, ...fan]) }; });
          const tags = selected.map((item, i) => { const p = [...item.point, fn(...item.point)], at = project(p); return { ...item, role: item.role || 'a', at, p, spot: place(item.label, at, i % 2 ? [[-1, -1], ...fan] : fan) }; });
          const label = (spot, colour, text) => <>{spot.leader && <line x1={spot.leader[0]} y1={spot.leader[1]} x2={spot.leader[2]} y2={spot.leader[3]} stroke={colour} strokeWidth="1" />}<text x={spot.x} y={spot.y} textAnchor="middle" fill={colour} stroke="#050505" strokeWidth="4" paintOrder="stroke">{text}</text></>;
          return <>{named.map(a => <g key={a.name}>{line([0, 0, 0], a.p, a.colour, { strokeWidth: 2, markerEnd: tip })}{label(a.spot, a.colour, a.name)}</g>)}{tags.map((t, i) => <g key={i}>{line([...t.point, 0], t.p, C[t.role], { strokeDasharray: '3 3' })}<circle cx={t.at[0]} cy={t.at[1]} r={.25 * f} fill={C[t.role]} stroke="white" />{label(t.spot, C[t.role], t.label)}</g>)}</>;
        })()}</>;
      }}</Canvas><p className="nc-surface-caption">The dashed plane marks objective height 0. {label}. Parameters x,y ∈ [−{extent},{extent}]; objective height scale [{range.map(n => number(n)).join(', ')}]. Neutral face brightness follows height; mesh values come from the formula.</p></>;
}
export function contourSegments(fn, extent, levels, n = 36) {
  const grid = linspace(-extent, extent, n + 1),
    segments = [];
  for (const level of levels) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const corners = [[grid[i], grid[j]], [grid[i + 1], grid[j]], [grid[i + 1], grid[j + 1]], [grid[i], grid[j + 1]]],
      crossings = [];
    for (let edge = 0; edge < 4; edge++) {
      const a = corners[edge],
        b = corners[(edge + 1) % 4],
        va = fn(...a) - level,
        vb = fn(...b) - level;
      if (va < 0 && vb >= 0 || va >= 0 && vb < 0) {
        const t = va / (va - vb);
        crossings.push(a.map((v, k) => v + t * (b[k] - v)));
      }
    }
    for (let k = 0; k + 1 < crossings.length; k += 2) segments.push({
      a: crossings[k],
      b: crossings[k + 1],
      level
    });
  }
  return segments;
}
export function Contours({
  fn,
  extent = .8,
  levels = [-1, -.5, 0, .5, 1],
  children
}) {
  const segments = contourSegments(fn, extent, levels);
  return <Plot domain={[-extent, extent]} range={[-extent, extent]} xLabel="parameter x" yLabel="parameter y" equal description={'Equal-objective contours at levels ' + levels.join(', ')}>{plot => <>{segments.map((s, i) => plot.line(s.a, s.b, s.level === 0 ? C.reference : '#777', {
        key: i,
        strokeWidth: s.level === 0 ? 2 : 1,
        strokeDasharray: s.level < 0 ? '4 3' : undefined
      }))}{children?.(plot)}</>}</Plot>;
}
export function GeometryFamily({
  kind,
  extent = .8,
  range = [-1.28, 1.28]
}) {
  const fn = (x, y) => stationaryValue(kind, x, y),
    levels = kind === 'flatMinimum' ? [.002, .02, .1, .2] : kind === 'flatSaddle' ? [-.1, -.02, 0, .02, .1] : [-1, -.5, 0, .5, 1];
  return <><Surface fn={fn} extent={extent} range={range} label={kind} /><Contours fn={fn} extent={extent} levels={levels} /><Plot domain={[-extent, extent]} range={range} xLabel="distance t along a unit axis" yLabel="objective change">{p => <>{p.curve(t => fn(t, 0), C.x)}{p.curve(t => fn(0, t), C.y, -extent, extent, {
          strokeDasharray: '6 4'
        })}{p.mark([.2, fn(.2, 0)], 'x')}{p.mark([.2, fn(0, .2)], 'y')}</>}</Plot><Equation>Cyan square: x restriction; amber triangle/dashed: y restriction. Contours show levels {levels.join(', ')} where present; negative levels are dashed.</Equation></>;
}
export function Matrix({
  rows,
  columns,
  label
}) {
  return <div className="nc-scroll-matrix" role="region" tabIndex={0} aria-label={label + '; scroll horizontally if needed'}><p>{label}</p><div className="nc-matrix" style={{
      gridTemplateColumns: `repeat(${rows[0].length},auto)`
    }}>{rows.flatMap((row, i) => row.map((value, j) => <span key={i + '-' + j} style={{
        color: columns?.[j]
      }}>{value}</span>))}</div></div>;
}
// A vertical multiplication graph fits the complete causal path at phone widths.
export function OperationGraph({
  stages,
  label
}) {
  return <Canvas label={label} height={stages.length * 5.2}>{({
      w,
      f,
      tip
    }) => {
      // A side label that would reach the central node wraps: its last word moves below the arrow.
      const sideLabel = (label, x, y, anchor, colour) => {
        const words = label.split(' '),
          wrap = words.length > 1 && .6 * label.length * f > w / 2 - 1.6 * f;
        const lines = wrap ? [words.slice(0, -1).join(' '), words.at(-1)] : [label];
        return lines.map((line, k) => <text key={k} x={x} y={y + (k ? 1.25 : -.6) * f} textAnchor={anchor} fill={colour || C.reference}>{line}</text>);
      };
      const radius = s => String(s.symbol).length > 1 ? 1.05 : .8;
      return <>{stages.map((s, i) => {
        const y = (i * 5.2 + 2) * f, r = radius(s);
        return <g key={i}>{i > 0 && <line x1={w / 2} y1={y - (5.2 - radius(stages[i - 1]) - 1.55) * f} x2={w / 2} y2={y - (r + .05) * f} stroke={s.colour || C.reference} strokeWidth="2" markerEnd={tip} />}{s.shape === 'square' ? <rect x={w / 2 - .75 * f} y={y - .75 * f} width={1.5 * f} height={1.5 * f} fill={s.active ? s.colour : '#151515'} stroke={s.colour || C.reference} strokeWidth="2" /> : <circle cx={w / 2} cy={y} r={r * f} fill={s.active ? s.colour : '#151515'} stroke={s.colour || C.reference} strokeWidth="2" />}<text x={w / 2} y={y + .3 * f} textAnchor="middle" fill={s.active ? '#151515' : s.colour || C.reference}>{s.symbol}</text><text x={w / 2} y={y + (r + 1.05) * f} textAnchor="middle" fill={s.colour || C.reference}>{s.value}</text>{s.bias && <><line x1={w - f} y1={y} x2={w / 2 + .9 * f} y2={y} stroke={s.colour || C.reference} markerEnd={tip} />{sideLabel(s.bias, w - f, y, 'end', s.colour)}</>}{s.parameter && <><line x1={f} y1={y} x2={w / 2 - .9 * f} y2={y} stroke={s.colour || C.reference} markerEnd={tip} />{sideLabel(s.parameter, f, y, 'start', s.colour)}</>}</g>;
      })}</>;
    }}</Canvas>;
}
export function UnitNetwork({
  state = networkState(),
  name = 'Current network',
  children = null
}) {
  // Compact signed values for drawn labels; the table below keeps every digit.
  const short = v => number(v, 3).replace('-', '−');
  return <div className="nc-network" aria-label={name}><p>{name}. Input u={number(state.input)}; filled unit nodes mean active, open nodes mean inactive or the explicitly labelled kink.</p><Canvas label={name + ': shared input splits through two complete hidden-unit branches, then contributions join the output sum'} height={31}>{({
        w,
        f,
        tip
      }) => {
        const text = (x, y, value, colour = C.reference) => <text x={x} y={y * f} textAnchor="middle" fill={colour}>{value}</text>;
        const edge = (x1, y1, x2, y2, c = C.reference) => <line x1={x1} y1={y1 * f} x2={x2} y2={y2 * f} stroke={c} strokeWidth="2" markerEnd={tip} />;
        return <>{text(w / 2, 4, 'u = ' + short(state.input))}<circle cx={w / 2} cy={5 * f} r={.35 * f} fill={C.reference} />{state.units.map((u, i) => {
            const x = w * (i === 0 ? .25 : .75),
              c = u.id === 1 ? C.a : C.c,
              side = i === 0 ? -1 : 1,
              outside = side < 0 ? Math.max(.6 * f, x - 2.2 * f) : Math.min(w - .6 * f, x + 2.2 * f);
            const node = (y, symbol) => {
              const props = {
                fill: u.state === 'active' ? c : '#111',
                stroke: c,
                strokeWidth: 2
              };
              return <g>{u.id === 1 ? <circle cx={x} cy={y * f} r={.78 * f} {...props} /> : <rect x={x - .74 * f} y={(y - .74) * f} width={1.48 * f} height={1.48 * f} {...props} />}<text x={x} y={(y + .32) * f} textAnchor="middle" fill={u.state === 'active' ? '#111' : c}>{symbol}</text></g>;
            };
            return <g key={u.id}>{text(x, 1, 'unit ' + u.id, c)}{text(x, 2.4, 'w=' + short(u.w), c)}{edge(w / 2, 5.4, x, 8.25, c)}{node(9, '+')}{edge(outside, 9, x + side * .85 * f, 9, c)}{text(outside, 8.4, 'b', c)}{text(x, 10.8, 'b=' + short(u.b), c)}{text(x, 12.1, 'z=' + short(u.z), c)}{edge(x, 12.7, x, 14.25, c)}{node(15, 'R')}{text(x, 16.8, 'h=' + short(u.h), c)}{text(x, 18.1, u.state, c)}{edge(x, 18.6, x, 20.25, c)}{node(21, '×')}{edge(outside, 21, x + side * .85 * f, 21, c)}{text(outside, 20.4, 'v', c)}{text(x, 22.8, 'v=' + short(u.v), c)}{text(x, 24.1, 'v·h=' + short(u.contribution), c)}{edge(x, 24.7, w / 2, 27.25, c)}</g>;
          })}<circle cx={w / 2} cy={28 * f} r={.78 * f} fill="#111" stroke={C.reference} />{text(w / 2, 28.32, 'Σ')}{text(w / 2, 30, 'output ' + short(state.output))}</>;
      }}</Canvas>{children}<Table caption="Complete unit bundles; identity travels when positions swap" headers={['unit', 'incoming w', 'bias b', 'outgoing v', 'z', 'ReLU(z)', 'contribution']} rows={state.units.map(u => [u.id, ...[u.w, u.b, u.v, u.z, u.h, u.contribution].map(v => number(v))])} /></div>;
}
