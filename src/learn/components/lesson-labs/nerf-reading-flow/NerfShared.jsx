import { useEffect, useMemo, useState } from 'react';
import { L, ink, useUnits } from '../camera-geometry-reading-flow/CameraShared.jsx';
import { SHAPES, camera, outline } from '../../../data/nerf-models.js';
import './nerf-reader.css';

/* Drawing and table primitives come from the camera geometry lesson: camera 1 cyan, camera 2 amber, errors coral.
 * A camera that took no training picture is white and hollow. Shapes keep their own paint. */
export { Canvas, Clip, Figure, Key, L, Mark, R, T, Table, Waiting, ink, num, useUnits } from '../camera-geometry-reading-flow/CameraShared.jsx';
export { Axis, box } from '../camera-geometry-reading-flow/CameraFigures.jsx';

const files = '/learn-code/nerf/', saved = new Map();
/** JSON files written by the lesson's programs: { data, error }, data in the order of `names`. */
export function useSaved(...names) {
  const key = names.join('|'), [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    Promise.all(key.split('|').map(name => {
      if (!saved.has(name)) saved.set(name, fetch(`${files}${name}.json`).then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); }).catch(error => { saved.delete(name); throw error; }));
      return saved.get(name);
    })).then(data => live && setState({ data, error: null }), error => live && setState({ data: null, error }));
    return () => { live = false; };
  }, [key]);
  return state;
}

/** True for a large default font in a wide window. The labs then keep their floor plan at its usual size, so that plan and controls stay on one screen. */
export function useLargeText() {
  const read = () => window.innerWidth >= 700 && parseFloat(getComputedStyle(document.documentElement).fontSize) >= 24;
  const [large, setLarge] = useState(false);
  useEffect(() => {
    const update = () => setLarge(read());
    update(); window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return large;
}

export const css = (colour, scale = 255) => `rgb(${colour.map(v => Math.round(Math.max(0, Math.min(1, v * scale / 255)) * 255)).join(' ')})`;

/** Page positions for the plan: the square from -reach to reach, drawn w units wide. */
export const planAt = (x, y, w, reach) => ({ x, y, w, reach, m: w / (2 * reach), X: v => x + (v + reach) * w / (2 * reach), Y: v => y + (reach - v) * w / (2 * reach) });
export const onPlan = (p, points) => points.map(([a, b]) => [p.X(a), p.Y(b)]);

function useImage(width, height, fill) {
  return useMemo(() => {
    if (typeof document === 'undefined') return undefined;
    const board = document.createElement('canvas'); board.width = width; board.height = height;
    const brush = board.getContext('2d'), image = brush.createImageData(width, height);
    fill(image.data); brush.putImageData(image, 0, 0);
    return board.toDataURL();
  }, [width, height, fill]);
}
function Picture({ x, y, w, h, href }) {
  const k = useUnits();
  return <image href={href} x={k(x)} y={k(y)} width={k(w)} height={k(h)} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />;
}
/** A row of pixels. Colours run from 0 to `top`. */
export function Strip({ x, y, w, h = 15, row, top = 1 }) {
  const fill = useMemo(() => data => row.forEach((p, i) => data.set([...p.map(v => Math.round(Math.max(0, Math.min(1, v / top)) * 255)), 255], 4 * i)), [row, top]);
  return <Picture x={x} y={y} w={w} h={h} href={useImage(row.length, 1, fill)} />;
}
/** Fitted fog: each cell in its colour, as strong as the share of light it stops along one cell width. Empty cells stay black. */
export function Fog({ p, plan }) {
  const n = plan.density.length;
  const fill = useMemo(() => data => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) data.set([...plan.colour[j][i], Math.round(255 * (1 - Math.exp(-plan.density[j][i] * 3 / n * 3)))], 4 * ((n - 1 - j) * n + i)); }, [plan, n]);
  return <Picture x={p.X(-1.5)} y={p.Y(1.5)} w={3 * p.m} h={3 * p.m} href={useImage(n, n, fill)} />;
}
/** The true shapes, painted in wedges, or as thin outlines only. */
export function Shapes({ p, bare = false }) {
  return SHAPES.map((shape, s) => {
    const points = outline(shape);
    if (bare) return <L key={s} plain close c={ink.neutral} sw={1} dash="3 3" p={onPlan(p, points.map(q => q.at))} />;
    const parts = []; let from = 0;
    for (let i = 1; i <= points.length; i++) if (i === points.length || css(points[i].colour, 255) !== css(points[from].colour, 255)) { parts.push([from, i]); from = i; }
    return <g key={s}>{parts.map(([a, b]) => <L key={a} plain close c={css(points[a].colour, 255)} fill={css(points[a].colour, 255)} o={1} sw={0.6} p={onPlan(p, [shape.at, ...Array.from({ length: b - a + 1 }, (_, i) => points[(a + i) % points.length].at)])} />)}</g>;
  });
}
/** A camera from above: a triangle that opens the way it looks. A smaller radius draws it nearer than it stands. */
export function Eye({ p, angle, c, size = 9, hollow = false, radius = 3 }) {
  const { place, right, ahead } = camera(angle, radius), at = (u, v) => [p.X(place[0]) + size * (u * ahead[0] + v * right[0]), p.Y(place[1]) - size * (u * ahead[1] + v * right[1])];
  return <L plain close c={c} fill={hollow ? ink.ground : c} o={hollow ? 1 : 0.6} sw={1.6} dash={hollow ? '3 2' : undefined} p={[at(0, 0), at(1, 0.55), at(1, -0.55)]} />;
}
/** An ellipse `n` widths large, on the plan. */
export function Ellipse({ p, at, widths, turn, c, o = 0.6, n = 1, sw = 1.4, dash }) {
  const s = Math.sin(turn), k = Math.cos(turn);
  return <L plain close c={c} fill={c} o={o} sw={sw} dash={dash} p={onPlan(p, Array.from({ length: 49 }, (_, i) => { const a = i * Math.PI / 24, u = n * widths[0] * Math.cos(a), v = n * widths[1] * Math.sin(a); return [at[0] + k * u - s * v, at[1] + s * u + k * v]; }))} />;
}
export const db = v => (v === Infinity || v === null ? 'exact' : `${v.toFixed(1)}\u00a0dB`);
