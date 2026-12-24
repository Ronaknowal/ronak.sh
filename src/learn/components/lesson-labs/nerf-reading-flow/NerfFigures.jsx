import { Axis, Canvas, Clip, Ellipse, Eye, Figure, Fog, Key, L, Mark, R, Shapes, Strip, T, Waiting, box, css, db, ink, num, onPlan, planAt, useSaved } from './NerfShared.jsx';
import { RayDrawing } from './NerfLabs.jsx';
import { DRUM, askInSteps, camera, look, oneRay, picture, places, ray, thinPost } from '../../../data/nerf-models.js';

/* Drawings of the 3D vision lesson. Every curve and picture is computed or read from a saved run. */

const degrees = a => a * 180 / Math.PI, point = (o, d, r) => [o[0] + r * d[0], o[1] + r * d[1]];

/* ------------------------------------------------------------ section 1 */

const ONE = 22.5, TWO = 67.5, NEW = 45;
export function WantedFigure() {
  const one = picture(ONE), two = picture(TWO), mixed = one.map((p, i) => p.map((v, j) => (v + two[i][j]) / 2)), truth = picture(NEW);
  const rows = [['camera 1', one, ink.one], ['camera 2', two, ink.two], ['mixed', mixed, ink.neutral], ['truth', truth, ink.point]];
  return <Figure id="nv-wanted">
    <Canvas label="A floor plan with four painted shapes and two cameras 45 degrees apart on a circle around them. Half way between them stands a camera that took no picture. Below are the rows of pixels: camera 1, camera 2, the average of the two, which shows every edge twice, and what the camera between them would really have seen." max={330} height={E => Math.min(E, 236) + 112}>
      {E => { const w = Math.min(E, 236), p = planAt((E - w) / 2, 0, w, 3.35), y = w + 6, x = 78;
        const edge = (angle, u) => { const cam = camera(angle); return onPlan(p, [cam.place, point(cam.place, ray(cam, u), 4.4)]); };
        return <g>{[[ONE, ink.one], [TWO, ink.two]].map(([a, c]) => <g key={a}><L plain close c="none" sw={0} fill={c} o={0.1} p={[edge(a, 0)[0], edge(a, 0)[1], edge(a, 63)[1]]} /><L plain c={c} sw={1} p={edge(a, 0)} /><L plain c={c} sw={1} p={edge(a, 63)} /></g>)}
          <Shapes p={p} /><Eye p={p} angle={ONE} c={ink.one} size={13} /><Eye p={p} angle={TWO} c={ink.two} size={13} /><Eye p={p} angle={NEW} c={ink.point} hollow size={13} />
          {rows.map(([name, row, c], i) => <g key={name}><T x={0} y={y + i * 27 + 12} a="start" c={c}>{name}</T><Strip x={x} y={y + i * 27} w={E - x} h={18} row={row} /></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'took a picture', shape: 'triangle', c: ink.one }, { name: 'took none', shape: 'triangle', hollow: true, c: ink.point }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function WallFogFigure() {
  const xs = Array.from({ length: 141 }, (_, i) => -0.35 + i * 0.005), fog = x => { const stops = 1 - Math.exp(-0.5 * 8 / (1 + Math.exp(-x / 0.05))); return 0.92 * (1 - stops) + 0.2 * stops; };
  return <Figure id="nv-wall-fog">
    <Canvas label="The grey level of one pixel while something dark is pushed across its ray. A hard wall leaves the pixel unchanged, then switches it at once. Fog with a soft edge changes it gradually." max={380} height={150}>
      {E => { const b = box(-0.35, 0.35, 0, 1, 34, E - 8, 8, 112);
        return <g>{[0.2, 0.92].map(v => <T key={v} x={28} y={b.Y(v) + 4} a="end" c={ink.muted}>{num(v, 2)}</T>)}
          <L plain c={ink.two} sw={2.4} p={[[b.X(-0.35), b.Y(0.92)], [b.X(0), b.Y(0.92)], [b.X(0), b.Y(0.2)], [b.X(0.35), b.Y(0.2)]]} />
          <L plain c={ink.one} sw={2.4} dash="6 3" p={xs.map(x => [b.X(x), b.Y(fog(x))])} />
          <Axis b={b} ticks={[-0.3, 0, 0.3]} label="pushed across the ray, units" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'hard wall: flat, a jump, flat', line: true, c: ink.two }, { name: 'fog: a slope to follow', line: true, dash: '6 3', c: ink.one }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export const RayFigure = () => <Figure id="nv-ray"><RayDrawing result={oneRay()} bars={false} /><Key items={[{ name: 'the light that is left, as the width of the beam', shape: 'square', c: ink.two }]} /></Figure>;

export function StepsFigure() {
  const rows = [4, 8, 16, 64], line = Array.from({ length: 301 }, (_, i) => 1 + i * 0.01);
  return <Figure id="nv-steps">
    <Canvas label={`A thin post at distance 2.6 on a ray from 1 to 4, asked at 4, 8, 16 and 64 places. The share of light it seems to stop is ${rows.map(n => `${askInSteps(n).stopped.toFixed(3)} with ${n}`).join(', ')}. The exact share is 0.678.`} max={400} height={4 * 44 + 34}>
      {E => { const b = box(1, 4, 0, 1, 34, E - 50, 0, 176);
        return <g><T x={E} y={11} a="end" c={ink.muted}>stops</T>{rows.map((n, i) => { const y = 18 + i * 42 + 30, { at, stopped } = askInSteps(n), Y = r => y - thinPost(r) / 8 * 26;
          return <g key={n}><T x={0} y={y} a="start" c={ink.neutral}>{n}</T><L plain close c={ink.world} fill={ink.world} o={0.3} sw={1.4} p={line.map(r => [b.X(r), Y(r)])} />
            {at.map(r => <Mark key={r} x={b.X(r)} y={Y(r)} c={ink.two} size={n > 16 ? 1.3 : 2.4} />)}<T x={E} y={y} a="end" c={Math.abs(stopped - 0.678) < 0.002 ? ink.neutral : ink.bad}>{stopped.toFixed(3)}</T></g>; })}
          <Axis b={b} y={180} ticks={[1, 2, 3, 4]} label="distance r" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'density of the post', line: true, c: ink.world }, { name: 'places that were asked', shape: 'circle', c: ink.two }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

/** The pixel of one ray through a saved 64 by 64 plan, reading the cell each place falls in. */
function throughPlan(plan, o, d, steps = 192) {
  let left = 1; const out = [0, 0, 0], step = 3.6 / steps;
  for (let i = 0; i < steps; i++) {
    const q = point(o, d, 1.2 + (i + 0.5) * step), [a, b] = q.map(v => Math.floor((v + 1.5) / 3 * 64));
    if (a < 0 || b < 0 || a > 63 || b > 63) continue;
    const stops = 1 - Math.exp(-plan.density[b][a] * step);
    plan.colour[b][a].forEach((v, j) => { out[j] += left * stops * v / 255; }); left *= 1 - stops;
  }
  return out.map(v => v + left * 0.92);
}
export function LoopFigure() {
  const { data, error } = useSaved('grid-scene1-views16');
  if (!data) return <Waiting error={error} what="half fitted plan" />;
  const plan = data[0].snapshots[30], angle = 135, cam = camera(angle), u = 30, d = ray(cam, u), guess = throughPlan(plan, cam.place, d), photo = look(cam.place, d).colour;
  const say = v => v.map(q => q.toFixed(2)).join(', ');
  return <Figure id="nv-loop">
    <Canvas label={`Fog after 30 steps of fitting, seen from above, and one ray of one training camera through it. The ray gives the colour ${say(guess)}; the photograph has ${say(photo)}. The difference is pushed back to the cells along the ray.`} max={340} height={E => Math.min(E, 214) + 66}>
      {E => { const w = Math.min(E, 214), p = planAt((E - w) / 2, 0, w, 3.35), y = w + 8;
        return <g><Fog p={p} plan={plan} /><Shapes p={p} bare />{places(16).map(a => a !== angle && <Eye key={a} p={p} angle={a} c={ink.axis} />)}
          <L c={ink.one} sw={1.8} p={onPlan(p, [cam.place, point(cam.place, d, 4.9)])} /><Eye p={p} angle={angle} c={ink.one} size={14} />
          {[['the ray brings back', guess], ['the photograph has', photo]].map(([name, colour], i) => <g key={name}><R x={0} y={y + i * 28} w={24} h={20} r={0} c={ink.line} fill={css(colour)} /><T x={32} y={y + i * 28 + 14} a="start">{name}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function DrumFigure() {
  const angles = [0, 45];
  return <Figure id="nv-drum">
    <Canvas label="Two training cameras look at one spot of a drum that stands around the real shapes. Along the first ray the real picture shows one colour, along the second another. The drum gets both colours at the same spot, one for each direction." max={330} height={E => Math.min(E, 250)}>
      {E => { const w = Math.min(E, 250), p = planAt((E - w) / 2, 0, w, 3.35);
        const spot = [DRUM * Math.cos(0.42), DRUM * Math.sin(0.42)];
        return <g><Shapes p={p} bare /><L plain close c={ink.bad} sw={3} p={onPlan(p, Array.from({ length: 72 }, (_, i) => [DRUM * Math.cos(i * Math.PI / 36), DRUM * Math.sin(i * Math.PI / 36)]))} />
          {angles.map((a, i) => { const cam = camera(a), v = [spot[0] - cam.place[0], spot[1] - cam.place[1]], n = Math.hypot(...v), d = v.map(q => q / n), hit = look(cam.place, d), c = i ? ink.two : ink.one, end = point(cam.place, d, Number.isFinite(hit.r) ? hit.r : 5.2);
            const side = onPlan(p, [point(spot, d, -0.62)])[0];
            return <g key={a}><L plain c={c} sw={2} p={onPlan(p, [cam.place, spot])} /><L plain c={c} sw={1.2} dash="3 3" p={onPlan(p, [spot, end])} /><Eye p={p} angle={a} c={c} size={14} /><R x={side[0] - 7} y={side[1] - 7} w={14} h={14} r={0} c={c} fill={css(hit.colour)} sw={2} /></g>; })}
          <Mark x={p.X(spot[0])} y={p.Y(spot[1])} c={ink.point} size={3.4} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the drum', line: true, c: ink.bad }, { name: 'one spot on it', shape: 'circle', c: ink.point }, { name: 'square: the colour the photograph shows along that ray', shape: 'square', hollow: true, c: ink.one }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const curve = x => 0.5 + 0.25 * Math.sin(2 * Math.PI * x) + (x > 0.5 ? 0.2 * Math.sign(Math.sin(14 * Math.PI * x)) : 0);
export function EncodeFigure() {
  const { data, error } = useSaved('encode-line');
  if (!data) return <Waiting error={error} what="fitted curves" />;
  const { x, curves } = data[0], names = [['0', 'the position alone'], ['4', '4 pairs'], ['10', '10 pairs']], samples = Array.from({ length: 64 }, (_, i) => (i + 0.5) / 64), H = 92;
  return <Figure id="nv-encode">
    <Canvas label="Three fits of one small network to 64 samples of a curve with a slow wave on the left and stripes on the right. From the position alone it draws the wave and a crude zigzag in place of the stripes. With 4 pairs of sines and cosines it draws both. With 10 pairs it passes through every sample and jumps about between them." max={420} height={3 * H + 18}>
      {E => <g>{names.map(([L0, name], i) => { const b = box(0, 1, 0, 1.05, 4, E - 4, i * H + 18, i * H + 84);
        return <g key={L0}><T x={4} y={i * H + 11} a="start">{name}</T>
          <Clip x={0} y={i * H + 14} w={E} h={74}><L plain c={ink.two} sw={1.5} p={x.map((v, j) => [b.X(v), b.Y(curves[`${L0}-0`].line[j])])} /></Clip>
          {samples.map(v => <Mark key={v} x={b.X(v)} y={b.Y(curve(v))} c={ink.point} size={1.1} />)}</g>; })}
        <T x={E - 4} y={3 * H + 14} a="end" c={ink.muted}>position on the line</T></g>}
    </Canvas>
    <Key items={[{ name: 'the 64 samples', shape: 'circle', c: ink.point }, { name: 'what the network draws', line: true, c: ink.two }]} />
  </Figure>;
}

export function NetworkFigure() {
  return <Figure id="nv-network">
    <Canvas label="The NeRF network. A place, written as sines and cosines, enters eight layers. They give the density and a list of 256 numbers. Only then the direction joins, and one more layer gives the colour. The direction therefore cannot change the density." max={330} height={262}>
      {E => { const m = E / 2, w = Math.min(E - 4, 220), x = m - w / 2, tile = (y, h, text, c, X = x, wide = w) => <g key={text}><R x={X} y={y} w={wide} h={h} c={c} fill={ink.fill} o={1} /><T x={X + wide / 2} y={y + h / 2 + 4} c={c}>{text}</T></g>;
        const half = (w - 26) / 2, right = x + half + 26;
        return <g>{tile(1, 24, 'place X, Y, Z', ink.one)}<L c={ink.line} p={[[m, 25], [m, 40]]} />{tile(41, 24, '10 pairs of waves', ink.one)}<L c={ink.line} p={[[m, 65], [m, 80]]} />{tile(81, 34, '8 layers of 256', ink.neutral)}
          <L c={ink.line} p={[[x + half / 2, 115], [x + half / 2, 140]]} />{tile(141, 24, 'density', ink.world, x, half)}
          <L c={ink.line} p={[[right + half / 2, 115], [right + half / 2, 194]]} />{tile(195, 24, 'direction', ink.two, x, half)}<L c={ink.line} p={[[x + half, 207], [right - 1, 207]]} />
          {tile(195, 24, '1 layer', ink.neutral, right, half)}<L c={ink.line} p={[[right + half / 2, 219], [right + half / 2, 236]]} />{tile(237, 24, 'colour', ink.world, right, half)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const CASES = [['long side across', [0.5, 0.1]], ['long side along', [0.1, 0.5]]];
export function ShadowFigure() {
  return <Figure id="nv-shadow">
    <Canvas label="One splat 4 units in front of a camera and half a unit to the right. With its long side across the view its bell in the picture is 8 pixels wide; with its long side along the view it is 1.89 pixels wide. Both bells are centred on pixel 39.5." max={330} height={2 * 104 + 30}>
      {E => <g>{CASES.map(([name, [a, b]], i) => { const top = i * 104, z = v => 14 + v * (E - 90) / 5, m = (E - 90) / 5, y0 = top + 60, Y = v => y0 - v * m, width = Math.hypot(16 * a, 2 * b), col = v => y0 - (v - 31.5) / 64 * 84;
        const px = E - 58;
        return <g key={name}><T x={0} y={top + 11} a="start">{name}</T>
          <L plain close c={ink.one} fill={ink.one} o={0.6} p={[[z(0), Y(0)], [z(0) + 11, Y(0) - 6], [z(0) + 11, Y(0) + 6]]} />
          {[39.5 - width, 39.5 + width].map(u => <L key={u} plain c={ink.one} sw={1.2} dash="4 3" p={[[z(0), Y(0)], [z(4.7), Y(4.7 * (u - 31.5) / 64)]]} />)}
          <L plain close c={ink.two} fill={ink.two} o={0.6} p={Array.from({ length: 41 }, (_, k) => [z(4 + b * Math.cos(k * Math.PI / 20)), Y(0.5 + a * Math.sin(k * Math.PI / 20))])} />
          <L plain c={ink.axis} sw={1} p={[[px, y0 - 41], [px, y0 + 41]]} />
          <L plain c={ink.two} sw={2} p={Array.from({ length: 129 }, (_, k) => { const u = k / 2 - 0.5; return [px + 40 * Math.exp(-0.5 * ((u - 39.5) / width) ** 2), col(u)]; })} /></g>; })}
        <T x={14} y={228} a="start" c={ink.muted}>camera</T><T x={E} y={228} a="end" c={ink.muted}>row of pixels</T></g>}
    </Canvas>
    <Key items={[{ name: 'the splat, drawn one width large, and its bell in the picture', line: true, c: ink.two }, { name: 'one bell width to each side', line: true, dash: '4 3', c: ink.one }]} />
  </Figure>;
}

/** An ellipsoid in front of a camera and its shadow on the picture, in a slanted view. */
export function EllipseFigure() {
  const centre = [0.35, 0.25, 4], a = [0.9, 0.35, 0.3], turn = 0.6, c = Math.cos(turn), s = Math.sin(turn), axes = [[c, s, 0], [-s, c, 0], [0, 0, 1]];
  const S = [0, 1, 2].map(i => [0, 1, 2].map(j => axes.reduce((q, v, k) => q + a[k] ** 2 * v[i] * v[j], 0)));
  const plane = 1.6, J = [[plane / 4, 0, -plane * centre[0] / 16], [0, plane / 4, -plane * centre[1] / 16]], P = J.map(r => J.map(q => r.reduce((n, v, i) => n + v * S[i].reduce((k, x, j) => k + x * q[j], 0), 0)));
  const l = Math.sqrt(P[0][0]), chol = [l, P[0][1] / l, Math.sqrt(P[1][1] - (P[0][1] / l) ** 2)], mid = [plane * centre[0] / 4, plane * centre[1] / 4];
  const circle = Array.from({ length: 49 }, (_, i) => [Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)]);
  const ring = (i, j) => circle.map(([u, v]) => centre.map((m, k) => m + u * a[i] * axes[i][k] + v * a[j] * axes[j][k]));
  const flat = circle.map(([u, v]) => [mid[0] + chol[0] * u, mid[1] + chol[1] * u + chol[2] * v, plane]);
  return <Figure id="nv-ellipse">
    <Canvas label="An ellipsoid stands in front of a camera. Straight lines from the camera through its edge cross the picture plane in an ellipse." max={360} height={158}>
      {E => { const m = (E - 20) / 5.1, at = ([X, Y, Z]) => [10 + Z * m + 0.35 * X * m, 82 - Y * m - 0.3 * X * m], w = 0.72, h = 0.62;
        return <g>{[8, 32].map(i => <L key={i} plain c={ink.one} sw={1} dash="4 3" p={[at([0, 0, 0]), at(flat[i].map(v => v * 2.5))]} />)}
          <L plain close c={ink.one} fill={ink.ground} o={0.75} sw={1.6} p={[[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => at([x, y, plane]))} />
          <L plain close c={ink.two} fill={ink.two} o={0.7} p={flat.map(at)} />
          {[[0, 1], [0, 2], [1, 2]].map(([i, j]) => <L key={`${i}${j}`} plain close c={ink.two} fill={ink.two} o={0.14} sw={1.4} p={ring(i, j).map(at)} />)}
          <Mark x={at([0, 0, 0])[0]} y={at([0, 0, 0])[1]} c={ink.one} size={4} />
          <T x={2} y={152} a="start" c={ink.one}>camera</T><T x={at([0, 0, plane])[0] + 6} y={152} c={ink.one}>picture</T><T x={E - 2} y={152} a="end" c={ink.two}>splat</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function ControlFigure() {
  const blob = (at, w, o = 0.6) => ({ at, widths: w, turn: 0, o });
  const rows = [['copy', [blob([-0.35, 0], [0.3, 0.3])], [blob([-0.35, 0], [0.3, 0.3]), blob([0.4, 0], [0.3, 0.3])], 0.95, 0.42],
    ['split', [blob([0, 0], [1.05, 0.6], 0.45)], [blob([-0.42, 0.12], [0.656, 0.375]), blob([0.42, -0.12], [0.656, 0.375])], 0.8, 0.36],
    ['remove', [blob([-0.5, 0], [0.4, 0.4]), blob([0.6, 0], [0.4, 0.4], 0.05)], [blob([-0.5, 0], [0.4, 0.4])], 0, 0]];
  return <Figure id="nv-control">
    <Canvas label="Copy: one small splat covers part of a shape; a copy is added and moves over the rest. Split: one splat much larger than the shape becomes two smaller ones. Remove: a splat that has become almost clear is deleted." max={360} height={3 * 78 + 18}>
      {E => { const left = 66, w = (E - left - 14) / 2;
        return <g><T x={left + w / 2} y={11} c={ink.muted}>before</T><T x={left + 14 + 1.5 * w} y={11} c={ink.muted}>after</T>
          {rows.map(([name, before, after, sx, sy], i) => { const y = 18 + i * 78;
            return <g key={name}><T x={0} y={y + 40} a="start">{name}</T>{[before, after].map((list, j) => { const p = planAt(left + j * (w + 14), y + 36 - w / 2, w, 1.25);
              return <Clip key={j} x={p.x} y={y} w={w} h={72}>{sx > 0 && <L plain close c={ink.neutral} sw={1.2} dash="3 3" p={onPlan(p, [[-sx, -sy], [sx, -sy], [sx, sy], [-sx, sy]])} />}{list.map((q, k) => <Ellipse key={k} p={p} {...q} c={ink.two} dash={q.o < 0.1 ? '2 3' : undefined} />)}</Clip>; })}
              <L c={ink.line} p={[[left + w + 1, y + 36], [left + w + 13, y + 36]]} /></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'splats, one width large', line: true, c: ink.two }, { name: 'the shape the pictures show', line: true, dash: '3 3', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function FailureFigure() {
  const { data, error } = useSaved('grid-scene1-views4', 'grid-scene1-views16-half', 'splats-scene1-control', 'splats-scene1-wrong-poses-1');
  if (!data) return <Waiting error={error} what="failed fits" />;
  const test = data[0].test_angles.map(degrees), pick = 20, angle = test[pick], truth = picture(angle);
  const sig = v => 1 / (1 + Math.exp(-v)), asSplats = rows => rows.map(q => ({ at: [q[0], q[1]], widths: [Math.exp(q[2]), Math.exp(q[3])], turn: q[4], o: sig(q[5]), colour: q.slice(6).map(sig) }));
  const cases = [['4 pictures', data[0], places(4)], ['half the circle', data[1], data[1].training_angles.map(degrees)], ['right poses, splats', data[2], places(16)], ['wrong poses, splats', data[3], places(16)]];
  const wide = E => E > 330, H = 96;
  return <Figure id="nv-failures">
    <Canvas label={`Four fitted scenes from above and the same new view at ${num(angle, 0)} degrees in each. ${cases.map(([name, d]) => `${name}: ${db(d.test_db_each[pick])}`).join('; ')}. Copying the nearest of 16 pictures: ${db(data[2].copied_db)} over all views.`} max={420} height={4 * H + 20}>
      {E => { const x = H + 4, w = E - x;
        return <g>{cases.map(([name, d, at], i) => { const y = i * H, p = planAt(0, y, H - 6, 2.15);
          return <g key={name}><Clip x={0} y={y} w={H - 6} h={H - 8}>{d.plan ? <Fog p={p} plan={d.plan} /> : asSplats(d.splats).map((q, j) => <Ellipse key={j} p={p} {...q} c={css(q.colour)} sw={0} n={1.6} o={q.o} />)}<Shapes p={p} bare />
            {at.map(a => <Eye key={a} p={p} angle={a} c={ink.one} size={6} radius={2.08} />)}<Eye p={p} angle={angle} c={ink.point} hollow size={8} radius={2.08} /></Clip>
            <T x={x} y={y + 13} a="start">{wide(E) ? name : name.replace(', splats', '')}</T><Strip x={x} y={y + 21} w={w} h={15} row={truth} /><Strip x={x} y={y + 38} w={w} h={15} row={d.test_pictures[pick]} top={255} />
            <T x={x} y={y + 68} a="start" c={i === 2 ? ink.neutral : ink.bad}>{db(d.test_db_each[pick])}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'took a training picture', shape: 'triangle', c: ink.one }, { name: 'the new view, whose rows are shown: truth above, fit below', shape: 'triangle', hollow: true, c: ink.point }]} />
  </Figure>;
}
