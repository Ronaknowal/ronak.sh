import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Img, Key, L, Pick, R, T, fixed, ink } from './IcShared.jsx';
import { KINDS, SIDE, crop, halves, histogram, nearest, network, run, softmax, split } from '../../../data/image-classification-model.js';
import { CROPS } from '../../../data/image-classification-results.js';

/* Labs of the image classification lesson. The pictures and trained networks of a lab are loaded
 * when the reader comes near it; every answer is computed in the page (image-classification-model.js). */

const files = '/learn-code/image-classification/page/';
const loaded = new Map();
const once = (name, make) => { if (!loaded.has(name)) loaded.set(name, make().catch(error => { loaded.delete(name); throw error; })); return loaded.get(name); };

/** The pixels of a sheet of 64 x 64 pictures: one flat [r, g, b, ...] array per picture. */
const pixels = (name, count) => once(name, async () => {
  const image = new Image(); image.src = files + name; await image.decode();
  const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
  const paint = canvas.getContext('2d', { willReadFrequently: true }); paint.drawImage(image, 0, 0);
  const across = image.naturalWidth / SIDE;
  return Array.from({ length: count }, (_, i) => {
    const { data } = paint.getImageData((i % across) * SIDE, Math.floor(i / across) * SIDE, SIDE, SIDE), out = new Uint8Array(3 * SIDE * SIDE);
    for (let j = 0; j < SIDE * SIDE; j++) for (let c = 0; c < 3; c++) out[3 * j + c] = data[4 * j + c];
    return out;
  });
});
const weights = (name, classes) => once(name, async () => {
  const reply = await fetch(files + name); if (!reply.ok) throw new Error(name);
  const text = atob((await reply.json()).float16);
  return network(halves(Uint8Array.from(text, c => c.charCodeAt(0)).buffer), classes);
});

/** Load the files of lab `id` once it is less than about two screens away. */
function useFiles(id, load) {
  const [state, setState] = useState({});
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let on = true, watch;
    const start = () => load().then(value => on && setState({ value }), () => on && setState({ failed: true }));
    const lab = document.getElementById(id);
    if (tries || !lab || !window.IntersectionObserver) start();
    else {
      watch = new IntersectionObserver(seen => { if (seen.some(entry => entry.isIntersecting)) { watch.disconnect(); start(); } }, { rootMargin: '1600px 0px' });
      watch.observe(lab);
    }
    return () => { on = false; watch?.disconnect(); };
  }, [tries]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, again: () => { setState({}); setTries(tries + 1); } };
}
const Waiting = ({ failed, again }) => (failed
  ? <FlowReadout>The pictures could not be loaded. <button type="button" onClick={again}>Try once more</button></FlowReadout>
  : <FlowReadout>Loading the pictures…</FlowReadout>);

/** A picture given by its codes, as an address an image element can show. */
function address(picture) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIDE;
  const paint = canvas.getContext('2d'), image = paint.createImageData(SIDE, SIDE);
  for (let i = 0; i < SIDE * SIDE; i++) { for (let c = 0; c < 3; c++) image.data[4 * i + c] = picture[3 * i + c]; image.data[4 * i + 3] = 255; }
  paint.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** Horizontal bars for the share of 1 that each name gets. */
export function Bars({ x, y, w, names, p, truth }) {
  const top = p.indexOf(Math.max(...p)), left = 50, right = 28;
  return <g>{names.map((name, i) => { const c = i !== top ? ink.line : truth === undefined ? ink.test : i === truth ? ink.text : ink.bad;
    return <g key={name}>
      <T x={x + left - 4} y={y + i * 16 + 9} a="end" c={i === truth ? ink.exact : ink.muted} b={i === truth}>{name}</T>
      <R x={x + left} y={y + i * 16} w={(w - left - right) * p[i]} h={11} r={0} sw={1} c={c} fill={c} o={i === top ? 0.75 : 0.35} />
      <L plain c={ink.axis} sw={1} p={[[x + left, y + i * 16 - 2], [x + left, y + i * 16 + 13]]} />
      <T x={x + w} y={y + i * 16 + 9} a="end" c={i === top ? ink.text : ink.muted}>{fixed(p[i], 2)}</T>
    </g>; })}</g>;
}

/* ------------------------------------------------------------ section 2: the split decides the score */

export function SplitLab() {
  const [by, setBy] = useState('picture'), [photos, setPhotos] = useState(5), [chosen, setChosen] = useState(0);
  const { value: histograms, failed, again } = useFiles('imgc-split', () => pixels('split.webp', 200).then(all => all.map(histogram)));
  const answers = useMemo(() => histograms && split(by, photos).flatMap(part => nearest(histograms, part)), [histograms, by, photos]);
  if (!answers) return <FlowLab id="imgc-split" label="How does the way of splitting change the score?"><Waiting failed={failed} again={again} /></FlowLab>;
  const i = Math.min(chosen, answers.length - 1), now = answers[i], right = answers.filter(a => a.right).length, same = answers.filter(a => a.same).length;
  const view = k => ({ href: `${files}split.webp`, size: [20 * SIDE, 10 * SIDE], view: [(k % 20) * SIDE, Math.floor(k / 20) * SIDE, SIDE, SIDE] });
  const many = photos > 1 ? `${photos} pictures each` : 'one picture each';
  return <FlowLab id="imgc-split" label="How does the way of splitting change the score?">
    <Canvas label={`Held-out picture ${i + 1} of ${answers.length}, a ${KINDS[now.test.kind]}, beside the training picture with the most similar colours, a ${KINDS[now.match.kind]}, which shows ${now.same ? 'the same object' : 'another object'}. Of ${answers.length} held-out pictures, ${right} are named correctly.`} height={E => { const w = Math.min(104, (E - 30) / 2), n = Math.floor(E / 9); return w + 56 + 9 * Math.ceil(answers.length / n); }} max={300}>
      {E => { const w = Math.min(104, (E - 30) / 2), x1 = (E - 2 * w - 30) / 2, x2 = x1 + w + 30, n = Math.floor(E / 9), y = w + 46;
        return <g>
          <T x={x1 + w / 2} y={11} c={ink.test}>held out</T><T x={x2 + w / 2} y={11} c={ink.train}>closest match</T>
          <Img x={x1} y={17} w={w} h={w} {...view(now.test.picture)} c={ink.test} /><Img x={x2} y={17} w={w} h={w} {...view(now.match.picture)} c={ink.train} />
          <L c={ink.neutral} p={[[x2 - 4, 17 + w / 2], [x1 + w + 4, 17 + w / 2]]} />
          <T x={x1 + w / 2} y={w + 31} c={ink.exact}>{KINDS[now.test.kind]}</T><T x={x2 + w / 2} y={w + 31} c={now.right ? ink.text : ink.bad}>{KINDS[now.match.kind]}</T>
          {answers.map((a, k) => <R key={k} x={(k % n) * 9 + 1} y={y + Math.floor(k / n) * 9} w={7} h={7} r={0} c={k === i ? ink.test : a.right ? ink.text : ink.bad} fill={a.right ? ink.text : ink.ground} sw={k === i ? 2.6 : 1.4} />)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: `named correctly: ${right}`, shape: 'square', c: ink.text }, { name: `named wrongly: ${answers.length - right}`, shape: 'square', c: ink.bad, hollow: true }]} />
    <FlowControls>
      <FlowSlider name="Held-out picture" value={i + 1} min={1} max={answers.length} step={1} onChange={v => setChosen(v - 1)} />
      <FlowChoice label="Hold out quarters of the" options={[['picture', 'pictures'], ['object', 'objects']]} value={by} onChange={setBy} />
      <FlowSlider name="Pictures of each object" value={photos} min={1} max={5} step={1} onChange={setPhotos} />
    </FlowControls>
    <FlowReadout>40 objects, {many}. Each quarter was held out once. The closest training picture has the right name for <strong>{right} of {answers.length}</strong> pictures, {fixed(right / answers.length, 3)}, and shows the very same object for <strong>{same}</strong>. The pair above shows {now.same ? 'the same object twice' : 'two different objects'}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: when a crop takes the label away */

export function CropLab() {
  const [which, setWhich] = useState('0'), [side, setSide] = useState(44), [shift, setShift] = useState(50);
  const { value, failed, again } = useFiles('imgc-crop', () => Promise.all([pixels('crop.webp', CROPS.length), weights('network-five.json', 5)]));
  const k = Number(which), item = CROPS[k], x0 = (SIDE - side) * shift / 100, y0 = Math.max(0, Math.min(SIDE - side, item.middle - side / 2));
  const result = useMemo(() => {
    if (!value) return null;
    const cut = crop(value[0][k], x0, y0, side);
    return { p: softmax(run(value[1], cut)), href: address(cut) };
  }, [value, k, x0, y0, side]);
  const label = 'When does a crop take the label away?';
  if (!result) return <FlowLab id="imgc-crop" label={label}><Waiting failed={failed} again={again} /></FlowLab>;
  const left = item.handle.length ? item.handle.filter(q => { const x = q % SIDE + 0.5, y = Math.floor(q / SIDE) + 0.5; return x >= x0 && x < x0 + side && y >= y0 && y < y0 + side; }).length / item.handle.length : null;
  const top = result.p.indexOf(Math.max(...result.p)), area = (side / SIDE) ** 2, says = KINDS[top];
  return <FlowLab id="imgc-crop" label={label}>
    <Canvas label={`A ${KINDS[item.kind]} with a crop of ${side} by ${side} pixels, the crop enlarged to the full size, and the shares the network gives the five names: ${KINDS.map((n, i) => `${n} ${fixed(result.p[i], 2)}`).join(', ')}.${left === null ? '' : ` ${Math.round(100 * left)}% of the handle is inside the crop.`}`} height={E => { const w = Math.min(110, (E - 14) / 2); return E >= 380 ? 134 : w + 112; }} max={420}>
      {E => { const wide = E >= 380, w = Math.min(110, (E - 14) / 2), x1 = wide ? 0 : (E - 2 * w - 14) / 2, x2 = x1 + w + 14, q = w / SIDE;
        return <g>
          <T x={x1 + w / 2} y={11} c={ink.neutral}>picture</T><T x={x2 + w / 2} y={11} c={ink.train}>crop</T>
          <Img x={x1} y={17} w={w} h={w} href={`${files}crop.webp`} size={[CROPS.length * SIDE, SIDE]} view={[k * SIDE, 0, SIDE, SIDE]} />
          <R x={x1 + x0 * q} y={17 + y0 * q} w={side * q} h={side * q} r={0} c="#0a0a0a" sw={4.4} /><R x={x1 + x0 * q} y={17 + y0 * q} w={side * q} h={side * q} r={0} c={ink.train} sw={2.2} />
          <Img x={x2} y={17} w={w} h={w} href={result.href} size={[SIDE, SIDE]} c={ink.train} />
          <Bars x={wide ? x2 + w + 12 : 0} y={wide ? 28 : w + 32} w={wide ? E - x2 - w - 12 : E} names={KINDS} p={result.p} truth={item.kind} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Picture" value={which} options={CROPS.map((c, i) => [String(i), c.name])} onChange={setWhich} />
      <FlowSlider name="Side of the crop, pixels" value={side} min={20} max={64} step={2} onChange={setSide} />
      <FlowSlider name="Place of the crop, left to right" value={shift} min={0} max={100} step={5} onChange={setShift} format={v => `${v}%`} />
    </FlowControls>
    <FlowReadout>The crop keeps <strong>{Math.round(100 * area)}%</strong> of the picture{left === null ? '' : <> and <strong>{Math.round(100 * left)}%</strong> of the handle</>}. The label it would be trained with is <strong>{KINDS[item.kind]}</strong>. The network says <strong>{says}</strong>, with {fixed(result.p[top], 2)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: move the surface, keep the object */

const THINGS = [['mug', 'mug'], ['tumbler', 'tumbler'], ['nothing', 'nothing']], HOME = ['brick', 'gravel'];

export function SwapLab() {
  const [thing, setThing] = useState('mug'), [surface, setSurface] = useState('brick'), [example, setExample] = useState(1);
  const { value, failed, again } = useFiles('imgc-swap', () => Promise.all([pixels('swap.webp', 36), weights('network-tied.json', 2), weights('network-mixed.json', 2)]));
  const row = ['mug', 'tumbler', 'nothing'].indexOf(thing) + (surface === 'brick' ? 0 : 3), at = row * 6 + example - 1;
  const p = useMemo(() => value && [softmax(run(value[1], value[0][at])), softmax(run(value[2], value[0][at]))], [value, at]);
  const label = 'What does each network look at?';
  if (!p) return <FlowLab id="imgc-swap" label={label}><Waiting failed={failed} again={again} /></FlowLab>;
  const names = ['mug', 'tumbler'], truth = thing === 'nothing' ? undefined : names.indexOf(thing), says = p.map(q => names[q[0] >= q[1] ? 0 : 1]);
  const usual = HOME[names.indexOf(thing)] === surface;
  return <FlowLab id="imgc-swap" label={label}>
    <Canvas label={`${thing === 'nothing' ? 'An empty surface' : `A ${thing}`}, on ${surface}. The network trained with tied surfaces gives mug ${fixed(p[0][0], 2)} and tumbler ${fixed(p[0][1], 2)}. The network trained with mixed surfaces gives mug ${fixed(p[1][0], 2)} and tumbler ${fixed(p[1][1], 2)}.`} height={E => (E >= 340 ? 128 : 228)} max={400}>
      {E => { const wide = E >= 340, w = 110, x = wide ? 0 : (E - w) / 2, bx = wide ? w + 16 : 0, by = wide ? 14 : w + 26;
        return <g>
          <Img x={x} y={8} w={w} h={w} href={`${files}swap.webp`} size={[6 * SIDE, 6 * SIDE]} view={[((example - 1) % 6) * SIDE, row * SIDE, SIDE, SIDE]} />
          {['trained with tied surfaces', 'trained with mixed surfaces'].map((title, i) => <g key={title}>
            <T x={bx} y={by + i * 52 + 4} a="start" c={ink.neutral}>{title}</T><Bars x={bx} y={by + i * 52 + 11} w={E - bx} names={names} p={p[i]} truth={truth} /></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="On the surface" options={THINGS} value={thing} onChange={setThing} />
      <FlowChoice label="Surface" options={[['brick', 'brick'], ['gravel', 'gravel']]} value={surface} onChange={setSurface} />
      <FlowSlider name="Example" value={example} min={1} max={6} step={1} onChange={setExample} />
    </FlowControls>
    <FlowReadout>{thing === 'nothing' ? 'There is no object, so neither name is true.' : `The object is a ${thing}, on ${usual ? 'the surface it usually had' : 'the surface the other kind usually had'} in tied training.`} Tied training: <strong>{says[0]}</strong>, with {fixed(Math.max(...p[0]), 2)}. Mixed training: <strong>{says[1]}</strong>, with {fixed(Math.max(...p[1]), 2)}.</FlowReadout>
  </FlowLab>;
}
