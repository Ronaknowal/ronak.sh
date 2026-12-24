import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Clip, Img, Key, L, Mark, Outline, R, T, ink, num } from './DiShared.jsx';
import { R as Turn, S, T as Shift, address, area, around, chain, corners, decode, encode, grey, move, outlines, small, warp, weights } from '../../../data/digital-images-model.js';

/* Labs of the digital images lesson. All four compute in the page (digital-images-model.js). */

const light = v => (v > 0 && v < 0.0005 ? 'less than 0.001' : num(v, 3));
const pct = v => `${num(100 * v, 1)}%`;

/* ------------------------------------------------------------ section 2: averages of codes and of light */

const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function MixerLab() {
  const [code, setCode] = useState(255), [sixteenths, setSixteenths] = useState(8);
  const share = sixteenths / 16, coded = share * code, right = 255 * encode(share * decode(code / 255));
  const pattern = useMemo(() => address(grey(40, 40, (c, r) => (ORDER[(r % 4) * 4 + (c % 4)] < sixteenths ? code : 0))), [code, sixteenths]);
  const flat = v => `rgb(${Math.round(v)},${Math.round(v)},${Math.round(v)})`;
  return <FlowLab id="dimg-mixer" label="Which flat grey matches a fine pattern of two codes?">
    <Canvas label={`A fine pattern in which ${sixteenths} of every 16 pixels have code ${code} and the rest are black, between two flat greys. The average of the codes is ${num(coded, 1)}; the average of the light is code ${num(right, 1)}.`} height={E => Math.min(100, (E - 0) / 3) + 50} max={330}>
      {E => { const w = E / 3, h = Math.min(100, w);
        return <g>
          <T x={w / 2} y={11} c={ink.bad}>codes</T><T x={1.5 * w} y={11} c={ink.text}>pattern</T><T x={2.5 * w} y={11} c={ink.output}>light</T>
          <R x={0} y={18} w={w} h={h} r={0} sw={0} c="none" fill={flat(coded)} /><Img x={w} y={18} w={w} h={h} href={pattern} size={[40, 40]} sharp c={null} /><R x={2 * w} y={18} w={w} h={h} r={0} sw={0} c="none" fill={flat(right)} />
          <T x={w / 2} y={h + 34} c={ink.bad} b>{num(coded, 1)}</T><T x={2.5 * w} y={h + 34} c={ink.output} b>{num(right, 1)}</T>
          <T x={1.5 * w} y={h + 34} c={ink.muted}>{`${sixteenths} of 16`}</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Bright pixels out of 16" value={sixteenths} min={0} max={16} step={1} onChange={setSixteenths} format={v => num(v)} />
      <FlowSlider name="Code of the bright pixels" value={code} min={15} max={255} step={15} onChange={setCode} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>Averaging the codes gives <strong>{num(coded, 1)}</strong>, which holds {light(decode(coded / 255))} of full light. The pattern sends out {light(share * decode(code / 255))}, and the code for that is <strong>{num(right, 1)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ sections 5 and 6: one row, any length */

const ROW = [12, 20, 30, 40, 200, 190, 60, 50, 60, 240, 60, 50, 120, 130, 140, 150];

export function RowLab() {
  const [n, setN] = useState(32), [filter, setFilter] = useState('linear'), [cell, setCell] = useState(9);
  const k = Math.min(cell, n - 1), W = useMemo(() => weights(16, n, filter), [n, filter]), out = W.map(w => w.reduce((s, v, i) => s + v * ROW[i], 0));
  const q = 16 / n, centre = (k + 0.5) * q, used = W[k].map((v, i) => [i, v]).filter(([, v]) => v > 1e-9), read = new Set(W.flatMap(w => w.map((v, i) => (v > 1e-9 ? i : -1)))); read.delete(-1);
  const shade = v => `rgb(${Math.round(v)},${Math.round(v)},${Math.round(v)})`;
  return <FlowLab id="dimg-row" label="Which input pixels does an output pixel read, and with what weights?">
    <Canvas label={`Sixteen input pixels resized to ${n} with ${filter === 'widened' ? 'a widened linear' : filter} weights. Output pixel ${k} has its centre at input position ${num(centre, 2)} and reads ${used.map(([i, v]) => `pixel ${i} with weight ${num(v, 3)}`).join(', ')}; its value is ${num(out[k], 1)}.`} height={178} max={360}>
      {E => { const w = E / 16, o = E / n, top = 78, low = 132, most = Math.max(...used.map(([, v]) => v));
        return <g>
          <T x={0} y={11} a="start" c={ink.source}>weights on the 16 input pixels</T>
          {used.map(([i, v]) => <R key={i} x={i * w + 1.5} y={top - 52 * v / most} w={w - 3} h={52 * v / most} r={0} sw={1} c={ink.source} fill="#5b4a23" />)}
          {ROW.map((v, i) => <R key={i} x={i * w} y={top} w={w} h={18} r={0} sw={W[k][i] > 1e-9 ? 2.4 : 0.8} c={W[k][i] > 1e-9 ? ink.source : ink.axis} fill={shade(v)} />)}
          <L plain c={ink.output} sw={1.6} p={[[(k + 0.5) * o, low], [(k + 0.5) * o, top + 20]]} />
          <Mark x={(k + 0.5) * o} y={top + 23} c={ink.output} size={3} />
          {out.map((v, i) => <R key={i} x={i * o} y={low} w={o} h={18} r={0} sw={0.8} c={ink.axis} fill={shade(v)} />)}
          <R x={k * o} y={low} w={o} h={18} r={0} sw={2.6} c={ink.output} />
          <T x={0} y={168} a="start" c={ink.output}>{`${n} output pixels`}</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Output pixels" value={n} min={4} max={32} step={1} onChange={setN} format={v => num(v)} />
      <FlowSlider name="Ringed output pixel" value={k} min={0} max={n - 1} step={1} onChange={setCell} format={v => num(v)} />
      <FlowChoice label="Filter" options={[['nearest', 'nearest'], ['linear', 'linear'], ['widened', 'widened linear']]} value={filter} onChange={setFilter} />
    </FlowControls>
    <FlowReadout>Output pixel {k} sits at x = <strong>{num(centre, 2)}</strong> in the input. It reads {used.length === 1 ? 'one pixel' : `${used.length} pixels`}: {used.map(([i, v]) => `${num(v, 3)} of ${ROW[i]}`).join(' + ')} = <strong>{num(out[k], 1)}</strong>. All {n} output pixels together read <strong>{read.size}</strong> of the 16 input pixels.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: when a stripe becomes a false stripe */

const Q = 4, SIDE = 96;
const nearestAlias = f => f - Math.round(f * Q) / Q;
const FLAT = 'After averaging, the samples all fall where the wave crosses its middle grey, so that picture is flat.';
/** What every fourth pixel shows, in words; the readout and the text alternative both use it. */
function verdict(fx, fy, ax, ay) {
  if (Math.abs(fx - 1 / (2 * Q)) < 1e-9) return 'That is exactly the limit of 8. Every fourth pixel now lands on two points of the wave in turn, so how strong the stripes look depends only on where the samples fall.';
  const uneven = Math.max(Math.abs(ax), Math.abs(ay)) > 1 / (3 * Q) + 1e-9, seen = num(1 / Math.hypot(ax, ay), 1);
  return fx < 1 / (2 * Q)
    ? `That is above 8, so the samples of every fourth pixel still fix the right stripes${uneven ? ', although so close to the limit the enlarged squares look uneven' : ''}.`
    : `That is below 8, so every fourth pixel shows stripes with a period of ${seen} pixels that are not in the picture${uneven ? ', and with so few samples per stripe they look uneven' : ''}.`;
}

export function StripeLab() {
  const [period, setPeriod] = useState(16), [angle, setAngle] = useState(20);
  const a = angle * Math.PI / 180, fx = Math.cos(a) / period, fy = Math.sin(a) / period, ax = nearestAlias(fx), ay = nearestAlias(fy);
  // Close to the limit of 8 one decimal would print 8.03 as 8.0 or 8, so show two.
  const row = num(1 / fx, Math.abs(1 / fx - 8) < 0.05 ? 2 : 1);
  // The tilt stops at 45 degrees, so fx >= fy and the row period decides.
  const safe = fx < 1 / (2 * Q) - 1e-9, words = verdict(fx, fy, ax, ay), limit = Math.abs(fx - 1 / (2 * Q)) < 1e-9;
  const pictures = useMemo(() => {
    const at = (x, y) => 127.5 + 110 * Math.cos(2 * Math.PI * (fx * x + fy * y)), n = SIDE / Q, W = weights(SIDE + 32, n + 8, 'widened').slice(4, n + 4);
    const gain = f => W[10].reduce((s, w, i) => s + w * Math.cos(2 * Math.PI * f * (i + 0.5 - 14.5 * Q)), 0), g = gain(fx) * gain(fy);
    return {
      full: address(grey(SIDE, SIDE, (c, r) => at(c + 0.5, r + 0.5))),
      every: address(grey(n, n, (c, r) => at(Q * c + 2.5, Q * r + 2.5))),
      wide: address(grey(n, n, (c, r) => 127.5 + g * 110 * Math.cos(2 * Math.PI * (fx * Q * (c + 0.5) + fy * Q * (r + 0.5))))), left: Math.abs(g),
    };
  }, [fx, fy]);
  return <FlowLab id="dimg-stripe" label="When does a stripe turn into a false stripe?">
    <Canvas label={`Smooth stripes with a period of ${period} pixels at ${angle} degrees, 96 by 96 pixels, and two pictures of 24 by 24 made from them, enlarged to the same size. Along a row they repeat every ${row} pixels. ${words} ${limit ? FLAT : `Averaging first keeps ${pct(pictures.left)} of the height of the wave.`}`} height={E => { const w = (E - 16) / 3, v = E < 300; return v ? (E - 8) + 44 + 0 : w + 24; }} max={420}>
      {E => { const wide = E >= 300, w = wide ? (E - 16) / 3 : (E - 8) / 2, spots = wide ? [[0, 0], [w + 8, 0], [2 * (w + 8), 0]] : [[(E - w) / 2, 0], [0, w + 22], [w + 8, w + 22]];
        return <g>{[['picture', pictures.full, SIDE, ink.source], ['every 4th pixel', pictures.every, SIDE / Q, safe ? ink.output : ink.bad], ['averaged first', pictures.wide, SIDE / Q, ink.output]].map(([name, href, n, c], i) => <g key={name}>
          <T x={spots[i][0] + w / 2} y={spots[i][1] + 11} c={c}>{name}</T><Img x={spots[i][0]} y={spots[i][1] + 16} w={w} h={w} href={href} size={[n, n]} sharp c={c} /></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Period of the stripes, pixels" value={period} min={6} max={32} step={1} onChange={setPeriod} format={v => num(v)} />
      <FlowSlider name="Tilt of the pattern" value={angle} min={0} max={45} step={5} onChange={setAngle} format={v => `${num(v)}°`} />
    </FlowControls>
    <FlowReadout>Along a row the stripes repeat every <strong>{row}</strong> pixels{angle ? <> and down a column every <strong>{num(1 / fy, 1)}</strong></> : ''}. {angle ? words.replace('That is', 'The row period is') : words} {limit ? FLAT : <>Averaging first keeps {pct(pictures.left)} of the height of the wave.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ sections 7 and 8: one matrix for picture and labels */

const CUP = outlines.cup.map(([x, y]) => [x / 10, y / 10]), BOX = around(CUP), W = 60, H = 40;
const show = v => num(v, 2);

export function MoveLab() {
  const [angle, setAngle] = useState(30), [scale, setScale] = useState(1), [shift, setShift] = useState(0), [half, setHalf] = useState('kept');
  const M = chain(Shift(30 + shift, 20), S(scale, scale), Turn(angle), Shift(-30, -20));
  const picture = useMemo(() => address(warp(small, half === 'kept' ? M : chain(Shift(0.5, 0.5), M, Shift(-0.5, -0.5)), W, H)), [angle, scale, shift, half]);
  const tight = around(move(M, CUP)), loose = around(move(M, corners(BOX))), [slip] = move(chain(Shift(0.5, 0.5), M, Shift(-0.5, -0.5)), [[0, 0]]), [zero] = move(M, [[0, 0]]), off = Math.hypot(slip[0] - zero[0], slip[1] - zero[1]);
  const beyond = loose[0] < -1e-9 || loose[1] < -1e-9 || loose[2] > W + 1e-9 || loose[3] > H + 1e-9 ? ' Some sides of the boxes lie outside the frame and are not drawn.' : '';
  return <FlowLab id="dimg-move" label="Do the outline and the box still fit after the same matrix?">
    <Key items={[{ name: 'outline', line: true, c: ink.outline }, { name: 'box around the outline', line: true, c: ink.box }, { name: 'box around the turned corners', line: true, c: ink.bad }]} />
    <Canvas label={`The photograph at 60 by 40 pixels, turned ${angle} degrees, scaled ${scale} times and shifted ${shift} pixels, with the cup's outline and two boxes moved by the same matrix. The box around the four turned corners is ${num(area(loose) / area(tight), 2)} times as large as the box around the outline. The picture is ${num(half === 'kept' ? 0 : off, 2)} pixels away from its labels.${beyond}`} height={E => E / 1.5 + 2} max={360}>
      {E => { const k = E / W, all = p => p.map(([x, y]) => [x * k, 1 + y * k]);
        const seen = b => b[0] < W && b[1] < H && b[2] > 0 && b[3] > 0;
        return <g><Img x={0} y={1} w={E} h={E / 1.5} href={picture} size={[W, H]} sharp />
          <Clip x={0} y={1} w={E} h={E / 1.5}>
            <Outline p={all(move(M, CUP))} />
            {seen(loose) && <Outline p={all(corners(loose))} c={ink.bad} />}{seen(tight) && <Outline p={all(corners(tight))} c={ink.box} />}
          </Clip></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Turn, clockwise" value={angle} min={0} max={180} step={5} onChange={setAngle} format={v => `${num(v)}°`} />
      <FlowSlider name="Scale" value={scale} min={0.5} max={3} step={0.25} onChange={setScale} format={v => num(v, 2)} />
      <FlowSlider name="Shift to the right, pixels" value={shift} min={-15} max={15} step={1} onChange={setShift} format={v => num(v)} />
      <FlowChoice label="Half pixel in the picture's warp" options={[['kept', 'kept'], ['forgotten', 'forgotten']]} value={half} onChange={setHalf} />
    </FlowControls>
    <FlowReadout>x′ = {show(M[0][0])} x {M[0][1] < 0 ? '−' : '+'} {show(Math.abs(M[0][1]))} y {M[0][2] < 0 ? '−' : '+'} {show(Math.abs(M[0][2]))} and y′ = {show(M[1][0])} x {M[1][1] < 0 ? '−' : '+'} {show(Math.abs(M[1][1]))} y {M[1][2] < 0 ? '−' : '+'} {show(Math.abs(M[1][2]))}. The box around the turned corners has <strong>{num(area(loose) / area(tight), 2)}</strong> times the area of the box around the outline. The picture lies <strong>{num(half === 'kept' ? 0 : off, 2)}</strong> pixels away from its labels.{beyond}</FlowReadout>
  </FlowLab>;
}
