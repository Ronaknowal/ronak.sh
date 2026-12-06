import { useEffect, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { Key, MemoryFigure, PixelImage, Table, f, memoryColors as c } from './HopfieldPrimitives.jsx';
import { digitRead, prepareDigitBank, digitMse, occludeDigit } from '../../data/hopfield-memory-models.js';

const base = '/learn-code/modern-hopfield-networks/';
const cache = new Map();
/** Each file is fetched once for the whole page. A failed request can be tried again. */
const load = name => {
  if (!cache.has(name)) cache.set(name, fetch(base + name).then(r => { if (!r.ok) throw Error(name); return r.json(); }).catch(error => { cache.delete(name); throw error; }));
  return cache.get(name);
};

/** Loads the images and one model when the reader comes near, then hands them to `children`. */
function DigitData({ model, children }) {
  const ref = useRef(null), [near, setNear] = useState(false), [tries, setTries] = useState(0), [state, setState] = useState({});
  useEffect(() => {
    if (!globalThis.IntersectionObserver) { setNear(true); return undefined; }
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    setState(old => ({ ...old, error: false }));
    Promise.all([load('digit-bank.json'), load(`model-${model}.json`)]).then(([bank, data]) => live && setState({ bank, model: data })).catch(() => live && setState(old => ({ ...old, error: true })));
    return () => { live = false; };
  }, [near, model, tries]);
  return <div ref={ref} className={state.model ? undefined : 'hm-wait'}>
    {state.error ? <div role="alert"><p>The images could not load.</p><FlowControls><button type="button" onClick={() => setTries(n => n + 1)}>Try again</button></FlowControls></div> : !state.model && <p role="status">Loading the images…</p>}
    {state.model && children(state.bank, state.model)}
  </div>;
}

const useRead = (pixels, bank, model) => {
  const prepared = useMemo(() => prepareDigitBank(bank, model), [bank, model]);
  return useMemo(() => digitRead(pixels, bank, model, prepared), [pixels, bank, model, prepared]);
};
const scaled = pixels => pixels.map(v => v / 16);
const error = (pixels, row) => f(digitMse(pixels, scaled(row.pixels)), 4);
const guess = r => (r.winners.length === 1 ? `a ${r.winners[0]}` : 'no single digit, because all ten tie');

/** The summed weight of each digit. One bar per series, with its number at the end. */
function ClassBars({ series, label }) {
  const row = 8 + series.length * 20;
  return <MemoryFigure title={label} height={10 * row}>{series[0].values.map((_, digit) => <g key={digit}>
    <text x="4" y={digit * row + 8 + series.length * 10}>{digit}</text>
    {series.map((s, i) => <g key={s.name}><rect x="22" y={digit * row + 8 + i * 20} width={Math.max(0.5, 210 * s.values[digit])} height="11" fill={s.color} /><text x={28 + 210 * s.values[digit]} y={digit * row + 18.5 + i * 20}>{f(s.values[digit], 4)}</text></g>)}
  </g>)}</MemoryFigure>;
}

/* ------------------------------------------------- sharpness with real memories */

export function PixelSharpnessLab() {
  const [beta, setBeta] = useState(64);
  return <FlowLab id="hopfield-pixel-sharpness" label="How does β share the weight between digits?"><DigitData model="fixed">{(bank, model) => <PixelSharpness bank={bank} model={model} beta={beta} setBeta={setBeta} />}</DigitData></FlowLab>;
}
function PixelSharpness({ bank, model, beta, setBeta }) {
  const row = bank.validation[31], sharp = useMemo(() => ({ ...model, beta }), [model, beta]), r = useRead(row.pixels, bank, sharp);
  return <><ClassBars label={`Summed weight of each digit at β = ${beta}`} series={[{ name: 'weight', values: r.classes, color: c.computed }]} />
    <FlowControls><FlowSlider name="β" value={beta} min={1} max={256} step={1} onChange={setBeta} /></FlowControls>
    <FlowReadout>The largest single weight is <strong>{f(r.top[0].weight, 4)}</strong>. The class sums say <strong>{guess(r)}</strong>.</FlowReadout></>;
}

/* ------------------------------------------------- one cue under three geometries */

const share = weight => (weight < 0.0005 ? '<0.1%' : `${(100 * weight).toFixed(1)}%`);
const geometries = [['seed17', 'seed 17'], ['seed41', 'seed 41'], ['fixed', 'raw pixels']];
export function GeometryLab() {
  const [model, setModel] = useState('seed17'), [index, setIndex] = useState(31), [covered, setCovered] = useState(true);
  return <FlowLab id="hopfield-geometry" label="Do three geometries read one cue the same way?"><DigitData model={model}>{(bank, data) => <Geometry {...{ bank, data, model, setModel, index, setIndex, covered, setCovered }} />}</DigitData></FlowLab>;
}
function Geometry({ bank, data, model, setModel, index, setIndex, covered, setCovered }) {
  const row = bank.validation[index], pixels = useMemo(() => (covered ? occludeDigit(row.pixels) : row.pixels), [row, covered]), r = useRead(pixels, bank, data);
  const ranked = useMemo(() => bank.memory.map((m, i) => ({ ...m, weight: r.weights[i], score: r.scores[i] })).sort((a, b) => b.weight - a.weight), [r, bank]);
  return <><div className="hm-images"><PixelImage title="cue" pixels={scaled(pixels)} caption={`a ${row.label}`} /></div>
    <FlowControls>
      <FlowChoice label="Cue" options={[[false, 'whole'], [true, 'covered']]} value={covered} onChange={setCovered} />
      <FlowChoice label="Geometry" options={geometries} value={model} onChange={setModel} />
      <FlowSlider name="Validation image" value={index + 1} min={1} max={300} step={1} onChange={n => setIndex(n - 1)} />
    </FlowControls>
    <FlowReadout>Read as <strong>{guess(r)}</strong>. Weight on the digit {row.label}: <strong>{f(r.classes[row.label], 4)}</strong>.</FlowReadout>
    <div className="hm-images hm-three">{r.top.map((t, i) => <PixelImage key={i} title={`a ${bank.memory[t.index].label}`} pixels={scaled(bank.memory[t.index].pixels)} caption={share(t.weight)} />)}</div>
    <Table caption="All 200 stored images, largest weight first" limit={5} headers={['Row in the training file', 'Digit', 'Score', 'Weight']} rows={ranked.map(m => [m.sourceId, m.label, f(m.score, 4), f(m.weight, 6)])} /></>;
}

/* ------------------------------------------------- two images, whole and covered */

export function DigitStoriesFigure() {
  return <DigitData model="seed17">{(bank, model) => [2946, 3052].map(id => <Story key={id} bank={bank} model={model} row={bank.validation.find(r => r.sourceId === id)} />)}</DigitData>;
}
function Story({ bank, model, row }) {
  const hidden = useMemo(() => occludeDigit(row.pixels), [row]), whole = useRead(row.pixels, bank, model), covered = useRead(hidden, bank, model);
  const stored = t => bank.memory[t.index];
  return <figure className="hm-figure">
    <p>Row {row.sourceId}, a handwritten {row.label}:</p>
    <div className="hm-images">
      <PixelImage title="whole image" pixels={scaled(row.pixels)} /><PixelImage title="its read" pixels={whole.readPixels} caption={`error ${error(whole.readPixels, row)}`} />
      <PixelImage title="covered image" pixels={scaled(hidden)} caption={`error ${error(scaled(hidden), row)}`} /><PixelImage title="its read" pixels={covered.readPixels} caption={`error ${error(covered.readPixels, row)}`} />
    </div>
    <p>The stored images with the most weight for the covered image:</p>
    <div className="hm-images">{covered.top.map(t => <PixelImage key={t.index} title={`row ${stored(t).sourceId}, a ${stored(t).label}`} pixels={scaled(stored(t).pixels)} caption={`weight ${f(t.weight, 4)}`} />)}</div>
    <ClassBars label={`Summed weight of each digit for row ${row.sourceId}, whole and covered`} series={[{ name: 'whole', values: whole.classes, color: c.computed }, { name: 'covered', values: covered.classes, color: c.other }]} />
    <Key items={[{ name: 'whole image', color: c.computed }, { name: 'covered image', color: c.other }]} />
  </figure>;
}

/* ------------------------------------------------- change the strokes */

export function DrawDigitLab() {
  const [pixels, setPixels] = useState(null), [cell, setCell] = useState(28);
  return <FlowLab id="hopfield-draw" label="Which strokes decide the digit?"><DigitData model="seed17">{(bank, model) => <DrawDigit bank={bank} model={model} row={bank.validation[31]} pixels={pixels || bank.validation[31].pixels} setPixels={setPixels} cell={cell} setCell={setCell} />}</DigitData></FlowLab>;
}
function DrawDigit({ bank, model, row, pixels, setPixels, cell, setCell }) {
  const r = useRead(pixels, bank, model);
  const move = event => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(63, cell + delta));
    setCell(next);
    event.currentTarget.parentElement.children[next].focus();
  };
  return <><div className="hm-pixels" role="group" aria-label="Editable image, 8 by 8 cells">{pixels.map((v, i) => <button type="button" key={i} tabIndex={i === cell ? 0 : -1} aria-pressed={i === cell} aria-label={`Row ${Math.floor(i / 8) + 1}, column ${i % 8 + 1}, count ${v}`} onClick={() => setCell(i)} onKeyDown={move} style={{ background: `rgb(${v / 16 * 255},${v / 16 * 255},${v / 16 * 255})`, color: v >= 8 ? '#000' : '#fff' }}>{v}</button>)}</div>
    <FlowControls>
      <FlowSlider name={`Row ${Math.floor(cell / 8) + 1}, column ${cell % 8 + 1}`} value={pixels[cell]} min={0} max={16} step={1} onChange={n => setPixels(pixels.map((v, i) => (i === cell ? n : v)))} />
      <button type="button" onClick={() => setPixels(null)}>Whole</button><button type="button" onClick={() => setPixels(occludeDigit(row.pixels))}>Cover the middle</button><button type="button" onClick={() => setPixels(Array(64).fill(0))}>Empty</button>
    </FlowControls>
    <FlowReadout>The model reads <strong>{guess(r)}</strong>.</FlowReadout>
    <ClassBars label="Summed weight of each digit for the edited image" series={[{ name: 'weight', values: r.classes, color: c.computed }]} />
    <div className="hm-images"><PixelImage title="the read" pixels={r.readPixels} caption={`error ${error(r.readPixels, row)}`} /></div></>;
}

export function HopfieldProgram({ filename, title }) {
  return <RemoteCodeBlock source={base + filename} language="python" filename={filename} title={title} />;
}
