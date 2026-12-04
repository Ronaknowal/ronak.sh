import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import useLessonViewport from './useLessonViewport.js';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber as f } from './LessonFlow.jsx';
import { ReceptiveJumpFigure } from './DepthwiseFlowFigures.jsx';
import './neural-lesson-elements.css';
import { Svg, Label, NumberCells, Sym, ArrowDefs, Arrow, signed } from './DepthwiseDrawings.jsx';
import { channelFixture, channelForward, channelGradient, rankProbe, initialSignal, sampleStencil, samplingSupport, finiteTaps, parallelContext, savedDigitLogits, reconstructedKernel } from '../../data/depthwise-convolution-models.js';

export const depthwiseAsset = '/learn-code/depthwise-separable-dilated-convolutions/';
const vector = values => `[${values.map(value => f(value, 4)).join(', ')}]`;
/** Kernel cell text: two decimals without the leading zero; ≈0 for a nonzero value under 0.005 in size. */
const kernelText = value => {
  const size = Math.abs(value);
  if (size < .00005) return '0';
  if (size < .005) return '≈0';
  return (value < 0 ? '−' : '') + size.toFixed(2).replace(/^0(?=\.)/, '');
};
const replace = (values, index, value) => values.map((previous, position) => position === index ? value : previous);
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: a normal table while it fits; otherwise every row becomes a labelled card. */
export function DwTable({ caption, headers, rows }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, rows]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, rows]);
  return <div ref={ref} className="dd-table-wrap">
    {mode === 'table'
      ? <table className="dd-table"><caption>{caption}</caption>
        <thead><tr>{headers.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => (column === 0
          ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
          : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}</tr>)}</tbody></table>
      : <div className="dd-cards"><p className="dd-table-caption">{caption}</p>
        <ul>{rows.map((row, index) => <li key={index}><dl>{row.map((cell, column) =>
          <div key={column}><dt>{headers[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}</dl></li>)}</ul></div>}
  </div>;
}

/* §1 Depthwise lanes followed by pointwise mixing: the two lanes run side by side, top to bottom. */
export function DepthwiseChannelLab() {
  const [firstB, setFirstB] = useState(2);
  const [mixingB, setMixingB] = useState(-1);
  const inputs = [channelFixture.inputs[0], [firstB, 0, 1]];
  const mixing = [2, mixingB];
  const result = channelForward(inputs, channelFixture.filters, mixing);
  const id = 'dw-lanes';
  const lanes = ['A', 'B'].map((name, channel) => ({ name, channel, cx: channel ? 252 : 84, side: channel ? 1 : -1 }));
  const product = channel => `${f(inputs[channel][0])} × ${signed(channelFixture.filters[channel][0])} + ${f(inputs[channel][1])} × ${signed(channelFixture.filters[channel][1])} = ${f(result.filtered[channel][0])}`;
  return <FlowLab id="depthwise-channels" label="Depthwise lanes followed by pointwise mixing">
    <Svg w={336} h={296} label={`Two depthwise lanes side by side, drawn top to bottom. Channel A = ${inputs[0].join(', ')} is filtered by D A = 1, −1 into z A = ${result.filtered[0].join(', ')}. Channel B = ${inputs[1].join(', ')} is filtered by D B = 0.5, 1 into z B = ${result.filtered[1].join(', ')}. Pointwise weights P A = 2 and P B = ${mixingB} feed a sum, giving the output strip ${result.output.join(', ')}.`}>
      <ArrowDefs id={id} />
      {lanes.map(({ name, channel, cx, side }) => <g key={name}>
        <Label x={cx} y={16} anchor="middle" className="dd-input-text">channel {name}</Label>
        <NumberCells x={cx - 60} y={24} values={inputs[channel]} cell={40} role="input" traced={[0, 1]} under={channelFixture.filters[channel]} />
        <Label x={cx} y={102} anchor="middle" className="dd-param-text"><Sym s="D" i={name} /> = {vector(channelFixture.filters[channel])}</Label>
        <Arrow id={id} d={`M ${cx} 108 V 124`} />
        <NumberCells x={cx - 48} y={127} values={result.filtered[channel]} cell={48} role="computed" traced={[0]} />
        <Label x={cx + side * 54} y={156} anchor={side < 0 ? 'end' : 'start'} className="dd-computed-text"><Sym s="z" i={name} /></Label>
        <line x1={cx} y1={175} x2={168 - side * 12} y2={216} className="dd-weight-wire" />
        <Label x={side < 0 ? 4 : 332} y={206} anchor={side < 0 ? 'start' : 'end'} className="dd-param-text"><Sym s="P" i={name} /> = {f(mixing[channel])}</Label>
      </g>)}
      <circle cx={168} cy={226} r={14} className="dd-op" /><text x={168} y={231} textAnchor="middle" className="dd-op-text">Σ</text>
      <Arrow id={id} d="M 168 240 V 252" />
      <NumberCells x={120} y={255} values={result.output} cell={48} role="computed" traced={[0]} />
      <Label x={222} y={284} className="dd-computed-text">output</Label>
    </Svg>
    <FlowControls><FlowSlider name="First value of channel B" value={firstB} onChange={setFirstB} min={-4} max={8} step={1} />
      <FlowSlider name="Pointwise weight for B" value={mixingB} onChange={setMixingB} min={-3} max={3} step={0.5} /></FlowControls>
    <FlowReadout>Position 0: lane A gives {product(0)}; lane B gives {product(1)}. Mixing: 2 × {signed(result.filtered[0][0])} + {signed(mixingB)} × {signed(result.filtered[1][0])} = <strong>{f(result.output[0])}</strong>. Position 1 is {f(result.output[1])}; B's first value is outside position 1's patch.</FlowReadout>
  </FlowLab>;
}

/* §1 One simultaneous gradient update: every weight before, its derivative, and after. */
export function DepthwiseGradientLab() {
  const [target, setTarget] = useState(1);
  const [rate, setRate] = useState(.01);
  const result = channelGradient(channelFixture.inputs, channelFixture.filters, channelFixture.mixing, target, rate);
  const id = 'dw-update';
  const rows = [
    [<Sym key="pa" s="P" i="A" />, channelFixture.mixing[0], result.mixingGradient[0], result.nextMixing[0]],
    [<Sym key="pb" s="P" i="B" />, channelFixture.mixing[1], result.mixingGradient[1], result.nextMixing[1]],
    ...[0, 1].flatMap(channel => [0, 1].map(tap => [<tspan key={`d${channel}${tap}`}><Sym s="D" i={channel ? 'B' : 'A'} /> tap {tap}</tspan>,
      channelFixture.filters[channel][tap], result.filterGradient[channel][tap], result.nextFilters[channel][tap]])),
  ];
  return <FlowLab id="depthwise-gradient" label="One simultaneous gradient update">
    <Svg w={336} h={226} label={`Six learned weights, each shown before the step, with its derivative and its value after one simultaneous step of size ${rate} towards target ${target}.`}>
      <ArrowDefs id={id} />
      <Label x={4} y={16} className="dd-note">weight</Label>
      <Label x={104} y={16} anchor="middle" className="dd-note">before</Label>
      <Label x={182} y={16} anchor="middle" className="dd-grad-text">derivative</Label>
      <Label x={286} y={16} anchor="middle" className="dd-note">after</Label>
      {rows.map(([name, before, gradient, after], index) => {
        const y = 26 + index * 33;
        return <g key={index}>
          <Label x={4} y={y + 18} className="dd-param-text">{name}</Label>
          <rect x={74} y={y} width={60} height={26} className="dd-cell dd-param" />
          <text x={104} y={y + 18} textAnchor="middle" className="dd-cell-text">{f(before, 4)}</text>
          <Label x={182} y={y + 18} anchor="middle" className="dd-grad-text">{f(gradient, 4)}</Label>
          <Arrow id={id} d={`M 222 ${y + 13} H 240`} />
          <rect x={244} y={y} width={84} height={26} className="dd-cell dd-param" />
          <text x={286} y={y + 18} textAnchor="middle" className="dd-cell-text">{f(after, 4)}</text>
        </g>;
      })}
    </Svg>
    <FlowControls><FlowSlider name="Desired output (target)" value={target} onChange={setTarget} min={-3} max={3} />
      <FlowSlider name="Simultaneous step size" value={rate} onChange={setRate} min={0} max={.1} step={.001} /></FlowControls>
    <FlowReadout>Output −3 becomes <strong>{f(result.after)}</strong>; half squared loss {f(result.loss)} becomes <strong>{f(result.nextLoss)}</strong>. {rate === 0 ? 'A zero step changes no weights.' : result.nextLoss > result.loss ? 'The step overshoots: reduce its size.' : 'All new weights use derivatives from the same starting state.'}</FlowReadout>
  </FlowLab>;
}

/* §2 Two allocated patterns, the effective kernel they make, and two independent probes. */
export function DepthwiseRankLab() {
  const [secondTap, setSecondTap] = useState(0);
  const [secondRoute, setSecondRoute] = useState(0);
  const result = rankProbe([[1, secondTap], [0, 1]], [[1, 0], [0, secondRoute]]);
  const id = 'dw-rank';
  const kernel = result.kernel;
  const errors = result.residuals.map(row => Math.max(...row.map(Math.abs)));
  return <FlowLab id="depthwise-rank" label="Independent spatial patterns and rank">
    <Svg w={336} h={286} label={`Patterns D1 = 1, ${secondTap} and D2 = 0, 1. Effective kernel rows: output 1 = ${kernel[0].join(', ')}, output 2 = ${kernel[1].join(', ')}. Probe 2, 0 gives ${result.outputs[0].join(', ')}; probe 0, 3 gives ${result.outputs[1].join(', ')}.`}>
      <ArrowDefs id={id} />
      <Label x={4} y={46} className="dd-param-text">D₁</Label>
      <NumberCells x={30} y={22} values={[1, secondTap]} cell={40} role="param" />
      <Label x={176} y={46} className="dd-param-text">D₂</Label>
      <NumberCells x={202} y={22} values={[0, 1]} cell={40} role="param" />
      <Label x={168} y={88} anchor="middle" className="dd-note">effective kernel (rows: outputs)</Label>
      <Label x={122} y={124} anchor="end" className="dd-note">out 1</Label>
      <Label x={122} y={164} anchor="end" className="dd-note">out 2</Label>
      <NumberCells x={128} y={98} values={kernel[0]} cell={40} role="param" />
      <NumberCells x={128} y={138} values={kernel[1]} cell={40} role="param" />
      {result.probes.map((probe, index) => {
        const y = 196 + index * 46;
        return <g key={index}>
          <Label x={4} y={y + 24} className="dd-input-text">probe {index + 1}</Label>
          <NumberCells x={66} y={y} values={probe} cell={40} role="input" />
          <Arrow id={id} d={`M 152 ${y + 19} H 176`} />
          <NumberCells x={180} y={y} values={result.outputs[index]} cell={40} role="computed" />
          <Label x={332} y={y + 24} anchor="end" className={errors[index] ? 'dd-grad-text' : 'dd-computed-text'}>{errors[index] ? `off ${f(errors[index])}` : 'exact'}</Label>
        </g>;
      })}
    </Svg>
    <FlowControls><FlowSlider name="First pattern's second tap (t)" value={secondTap} onChange={setSecondTap} min={-2} max={2} step={0.5} />
      <FlowSlider name="Second pattern's output weight (s)" value={secondRoute} onChange={setSecondRoute} min={-2} max={2} step={0.5} /></FlowControls>
    <FlowReadout>Each probe should come out unchanged. The current kernel has rank <strong>{secondRoute === 0 ? 1 : 2}</strong>, with largest probe error <strong>{f(result.error)}</strong>. Two filters are always allocated (multiplier 2); a zero second-route weight reduces the current rank, but does not reclaim that allocation.</FlowReadout>
  </FlowLab>;
}

/* §3 Dilated filter addresses: the strip, the three taps it reads, and any padding taps. */
export function DepthwiseStencilLab() {
  const [dilation, setDilation] = useState(2);
  const [center, setCenter] = useState(4);
  const [sixthValue, setSixthValue] = useState(7);
  const signal = replace(initialSignal, 6, sixthValue);
  const result = sampleStencil(signal, center, dilation);
  const read = new Set(result.terms.filter(term => !term.padded).map(term => term.index));
  const left = result.terms.find(term => term.index < 0), right = result.terms.find(term => term.index > 8);
  const x = index => 42 + index * 28;
  const pad = (term, cx) => <g key={`p${term.index}`}>
    <text x={cx} y={14} textAnchor="middle" className="dd-label dd-note">{f(term.index)}</text>
    <rect x={cx - 13} y={22} width={26} height={28} className="dd-pad-cell" />
    <text x={cx} y={41} textAnchor="middle" className="dd-cell-text">0</text>
    <rect x={cx - 13} y={22} width={26} height={28} className="dd-traced" />
    <text x={cx} y={68} textAnchor="middle" className="dd-label dd-param-text">×1</text>
  </g>;
  return <FlowLab id="depthwise-stencil" label="Dilated filter addresses and contributions">
    <Svg w={336} h={98} label={`Strip 0 to 8 with values ${signal.join(', ')}. Three unit taps centred at index ${center} with dilation ${dilation} read indices ${result.terms.map(term => term.index).join(', ')}${left || right ? '; taps outside the strip read zero padding' : ''}.`}>
      {signal.map((value, index) => <g key={index}>
        <text x={x(index) + 14} y={14} textAnchor="middle" className="dd-label dd-note">{index}</text>
        <rect x={x(index)} y={22} width={28} height={28} className="dd-cell dd-input" />
        <text x={x(index) + 14} y={41} textAnchor="middle" className="dd-cell-text">{f(value)}</text>
        {read.has(index) && <><rect x={x(index)} y={22} width={28} height={28} className="dd-traced" />
          <text x={x(index) + 14} y={68} textAnchor="middle" className="dd-label dd-param-text">×1</text></>}
      </g>)}
      {left && pad(left, 18)}{right && pad(right, 318)}
      <Label x={center < 0 ? 18 : x(center) + 14} y={90} anchor="middle" className="dd-computed-text">centre</Label>
    </Svg>
    <FlowControls><FlowSlider name="Dilation (tap spacing)" value={dilation} onChange={setDilation} min={1} max={8} step={1} />
      <FlowSlider name="Output centre index" value={center} onChange={setCenter} min={0} max={8} step={1} />
      <FlowSlider name="Signal value at index 6" value={sixthValue} onChange={setSixthValue} min={-5} max={20} step={1} /></FlowControls>
    <FlowReadout>Indices {result.terms.map(term => f(term.index)).join(', ')} contribute {result.terms.map(term => (term.padded ? '0 (padding)' : f(term.product))).join(' + ')} = <strong>{f(result.sum)}</strong>; three learned taps span <strong>{2 * dilation + 1}</strong> positions. {result.terms.some(term => term.index === 6) ? 'Index 6 is read, so its edit changes this sum.' : 'Index 6 is not read, so its edit leaves this sum unchanged.'}</FlowReadout>
  </FlowLab>;
}

/* §3 Serial dilation reachability: one row of offsets per layer. */
export function DepthwiseCoverageLab() {
  const [rates, setRates] = useState([1, 2, 4]);
  const result = samplingSupport(rates);
  const cell = 8, x0 = 20, span = 18;
  const x = offset => x0 + (offset + span) * cell;
  let bound = 0;
  const rows = result.layers.map((sites, index) => {
    if (index) bound += rates[index - 1];
    return { sites: new Set(sites), bound, title: index === 0 ? 'start: offset 0' : `after layer ${index} (rate ${rates[index - 1]})` };
  });
  return <FlowLab id="depthwise-coverage" label="Serial dilation reachability">
    <Svg w={336} h={196} label={`Reachable offsets after each of three serial layers with rates ${rates.join(', ')}. Final bound −${result.bound} to ${result.bound}: ${result.sites.length} of ${result.width} offsets reached${result.holes.length ? `; holes at ${result.holes.join(', ')}` : ', no holes'}.`}>
      {rows.map((row, index) => {
        const y = index * 40;
        return <g key={index}>
          <Label x={4} y={y + 14} className="dd-note">{row.title}</Label>
          {Array.from({ length: 2 * row.bound + 1 }, (_, k) => k - row.bound).map(offset => <rect key={offset} x={x(offset) + 0.5} y={y + 20} width={cell - 1} height={12}
            className={row.sites.has(offset) ? 'dd-reached' : 'dd-hole'} />)}
          <rect x={x(0) - 0.5} y={y + 19} width={cell + 1} height={14} className="dd-traced" />
        </g>;
      })}
      <line x1={x(-span)} y1={164} x2={x(span) + cell} y2={164} className="dd-axis" />
      {[-18, -12, -6, 0, 6, 12, 18].map(offset => <g key={offset}>
        <line x1={x(offset) + cell / 2} y1={161} x2={x(offset) + cell / 2} y2={167} className="dd-axis" />
        <text x={x(offset) + cell / 2} y={184} textAnchor="middle" className="dd-label dd-note">{f(offset)}</text>
      </g>)}
    </Svg>
    <p className="dd-caption">Violet: offsets that reach the output. Dark outlined: holes inside the row's bound. The white outline marks offset 0.</p>
    <FlowControls>{rates.map((rate, index) => <FlowSlider key={index} name={`Layer ${index + 1} dilation`} value={rate} onChange={value => setRates(previous => replace(previous, index, value))} min={1} max={6} step={1} />)}</FlowControls>
    <FlowReadout>The bound has width <strong>{result.width}</strong>, but only <strong>{result.sites.length}</strong> 1D sites are reachable: {result.holes.length ? `${result.holes.length} holes remain, at ${result.holes.map(hole => f(hole)).join(', ')}` : 'no holes remain'}. Full 3×3 stencils in 2D reach {result.sites.length ** 2} of {result.width ** 2} bounding sites.</FlowReadout>
  </FlowLab>;
}

/* §3 A finite 8 × 8 map: which taps read data and which read padding. */
export function DepthwiseBoundaryLab() {
  const [dilation, setDilation] = useState(2);
  const [row, setRow] = useState(4);
  const [column, setColumn] = useState(4);
  const taps = finiteTaps(row, column, dilation);
  return <FlowLab id="depthwise-boundary" label="Finite map and zero-padding taps">
    <Svg w={336} h={336} label={`8 by 8 input map. Output centre at row ${row}, column ${column}, dilation ${dilation}: ${taps.length} of nine taps read data.`}>
      {Array.from({ length: 64 }, (_, index) => {
        const r = Math.floor(index / 8), c = index % 8, x = 8 + c * 40, y = 8 + r * 40;
        const isRead = taps.some(([tr, tc]) => tr === r && tc === c), isCentre = row === r && column === c;
        return <g key={index}>
          <rect x={x + 1} y={y + 1} width={38} height={38} className={isCentre ? 'dd-centre-cell' : 'dd-cell dd-input'} />
          {isRead && <rect x={x + 2.5} y={y + 2.5} width={35} height={35} className="dd-traced" />}
          <text x={x + 20} y={y + 25} textAnchor="middle" className={`dd-label ${isRead ? 'dd-input-text' : 'dd-note'}`}>{r},{c}</text>
        </g>;
      })}
    </Svg>
    <p className="dd-caption">8×8 input map: white outlines mark the sites read; the filled cell is the output centre.</p>
    <FlowControls><FlowSlider name="Finite-map dilation" value={dilation} onChange={setDilation} min={1} max={8} step={1} />
      <FlowSlider name="Output row" value={row} onChange={setRow} min={0} max={7} step={1} />
      <FlowSlider name="Output column" value={column} onChange={setColumn} min={0} max={7} step={1} /></FlowControls>
    <FlowReadout>At ({row}, {column}), <strong>{taps.length}</strong> of nine taps read data; <strong>{9 - taps.length}</strong> multiply zero padding. Dilation 8 leaves only the centre at every position.</FlowReadout>
  </FlowLab>;
}

/* §5 Five routes read the same strip; a 1×1 projection mixes their values. */
export function DepthwiseContextLab() {
  const [farValue, setFarValue] = useState(9);
  const [farWeight, setFarWeight] = useState(.3);
  const signal = replace(initialSignal, 8, farValue);
  const mixing = [0, .1, .2, farWeight, 1];
  const result = parallelContext(signal, mixing);
  const names = ['centre only', 'dilation 1', 'dilation 2', 'dilation 4', 'strip mean'];
  const reads = [[4], [3, 4, 5], [2, 4, 6], [0, 4, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]];
  const x = index => 88 + index * 22;
  return <FlowLab id="depthwise-context" label="Same-input parallel context and projection">
    <Svg w={336} h={254} label={`Strip ${signal.join(', ')}. Five routes read it at centre 4: centre only, unit sums at dilations 1, 2 and 4, and the whole-strip mean, with projection weights ${mixing.join(', ')}. ${names.map((name, route) => `${name}: value ${f(result.branches[route], 3)}, adds ${f(result.contributions[route], 3)}`).join('; ')}.`}>
      {signal.map((value, index) => <g key={index}>
        <text x={x(index) + 11} y={14} textAnchor="middle" className="dd-label dd-note">{index}</text>
        <rect x={x(index)} y={20} width={22} height={24} className="dd-cell dd-input" />
        <text x={x(index) + 11} y={37} textAnchor="middle" className="dd-cell-text">{f(value)}</text>
      </g>)}
      <rect x={x(4)} y={20} width={22} height={24} className="dd-traced" />
      <Label x={318} y={14} anchor="middle" className="dd-param-text">w</Label>
      {names.map((name, route) => {
        const y = 62 + route * 40;
        return <g key={name}>
          <Label x={4} y={y + 5} className="dd-note">{name}</Label>
          <line x1={x(0) + 11} y1={y} x2={x(8) + 11} y2={y} className="dd-fine-guide" />
          {reads[route].map(index => <circle key={index} cx={x(index) + 11} cy={y} r={route === 4 ? 3 : 4.5} className="dd-dot-param" />)}
          <Label x={318} y={y + 5} anchor="middle" className="dd-param-text">{f(mixing[route])}</Label>
          <Label x={x(0)} y={y + 23} className="dd-computed-text">value {f(result.branches[route], 3)}, adds {f(result.contributions[route], 3)}</Label>
        </g>;
      })}
    </Svg>
    <FlowControls><FlowSlider name="Far signal value at index 8" value={farValue} onChange={setFarValue} min={-5} max={20} step={1} />
      <FlowSlider name="Dilation-4 projection weight" value={farWeight} onChange={setFarWeight} min={-2} max={2} step={.1} /></FlowControls>
    <FlowReadout>Projection gives <strong>{f(result.output)}</strong>, the sum of the five contributions. Index 8 changes only the dilation-4 and mean routes; its total influence is {f(farWeight + 1 / 9, 4)} per unit change.</FlowReadout>
  </FlowLab>;
}

export function DepthwiseSupportingFigure({ kind }) {
  if (kind === 'field') return <ReceptiveJumpFigure />;
  return <figure data-figure="separable-weight-budget">
    <p className="dw-parameter">Dense: 73,728 learned weights</p><div className="dw-budget"><span style={{ width: '100%' }} /></div>
    <p className="dw-parameter">Separable: 576 spatial + 8,192 pointwise = 8,768 learned weights</p>
    <div className="dw-budget"><span style={{ width: `${576 / 73728 * 100}%` }} /><span className="dw-mixing" style={{ width: `${8192 / 73728 * 100}%` }} /></div>
    <p>Both bars start at zero and use the same scale. Amber fill marks spatial weights; amber outline marks pointwise weights.</p>
  </figure>;
}

export function DepthwiseProgram({ file, title }) {
  return <RemoteCodeBlock source={depthwiseAsset + file} language="python" filename={file} title={title} />;
}

function useDigitResource(enabled) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch(depthwiseAsset + 'digit-inference.json', { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('The model weights could not be loaded.'); return response.json(); })
      .then(data => { if (!controller.signal.aborted) setState({ data, error: null }); })
      .catch(error => { if (!controller.signal.aborted) setState({ data: null, error: error.message }); });
    return () => controller.abort();
  }, [enabled, attempt]);
  return { ...state, retry: () => setAttempt(value => value + 1) };
}

const multiplierOptions = [1, 2, 4, 9].map(value => [value, String(value)]);

function DigitExperiment({ run }) {
  const example = run.examples.find(item => item.source_id === 299) || run.examples[0];
  const [multiplier, setMultiplier] = useState(1);
  const [pixel, setPixel] = useState(0);
  const [image, setImage] = useState(example.input);
  const dense = useMemo(() => savedDigitLogits(run, image), [run, image]);
  const compressed = useMemo(() => savedDigitLogits(run, image, multiplier), [run, image, multiplier]);
  const largest = Math.max(...dense.map(Math.abs), ...compressed.map(Math.abs), 1);
  const argmax = values => values.indexOf(Math.max(...values));
  const row = Math.floor(pixel / 8), column = pixel % 8;
  return <FlowLab id="depthwise-digits" label="Live fixed-weight digit compression comparison">
    <p className="dw-digit-key"><span className="dw-input">Source {example.source_id}, labelled digit {example.actual}.</span> The image (black = 0, white = 1) sits beside its class scores; select a pixel and it gains a white outline. An edited image need not still show its labelled digit. Each score row is one class: grey bar = dense model, violet bar = compressed, zero at the centre line.</p>
    <div className="dw-digit-panels">
      <div className="dw-digit-grid">{image.flatMap((values, r) => values.map((value, c) => <button key={`${r}-${c}`} type="button"
        style={{ backgroundColor: `rgb(${value * 255}, ${value * 255}, ${value * 255})` }}
        aria-pressed={pixel === r * 8 + c} aria-label={`Pixel ${r}, ${c}; intensity ${f(value)}`} onClick={() => setPixel(r * 8 + c)} />))}</div>
      <div className="dw-score-list">{dense.map((value, index) => <div className="dw-score-row" key={index} role="img" aria-label={`Class ${index}: dense ${f(value, 4)}, compressed ${f(compressed[index], 4)}`}><span aria-hidden="true">{index}</span><div className="dw-score-track">{[value, compressed[index]].map((score, kind) =>
          <span key={kind} className={kind ? 'dw-score-compressed' : 'dw-score-dense'} style={{ left: `${50 + Math.min(0, score) / largest * 50}%`, width: `${Math.abs(score) / largest * 50}%` }} />)}</div></div>)}</div></div>
    <FlowControls><FlowChoice label="Patterns kept per input (m)" options={multiplierOptions} value={multiplier} onChange={setMultiplier} />
      <FlowSlider name={`Pixel (${row}, ${column}) intensity`} value={image[row][column]} min={0} max={1} step={.0625}
        onChange={value => setImage(previous => previous.map((values, r) => r === row ? replace(values, column, value) : values))} /></FlowControls>
    <FlowReadout>The seed-1, dilation-1 weights give dense class <strong>{argmax(dense)}</strong> and compressed class <strong>{argmax(compressed)}</strong>; labelled-class logits are {f(dense[example.actual], 4)} and {f(compressed[example.actual], 4)}. The bars share the scale ±{f(largest, 2)}. Changes run inference only.</FlowReadout>
  </FlowLab>;
}

function KernelExperiment({ run }) {
  const [input, setInput] = useState(0);
  const [output, setOutput] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const dense = run.dense_state['spatial.weight'][output][input];
  const reconstructed = reconstructedKernel(run, multiplier, input, output);
  const grids = [dense, reconstructed, dense.map((values, r) => values.map((value, c) => reconstructed[r][c] - value))];
  const titles = ['dense', 'rebuilt P·D', 'difference'];
  const tone = value => Math.abs(value) < .00005 ? 'zero' : value < 0 ? 'neg' : 'pos';
  return <FlowLab id="depthwise-kernel" label="Independent fixed-model spatial kernel inspection">
    <p>Three 3×3 kernels side by side: the dense kernel, the kernel rebuilt from the kept patterns, and rebuilt minus dense. Amber cells are positive, blue negative, grey zero; each cell shows a learned weight to two decimals, not an activation, and ≈0 marks a nonzero value under 0.005 in size.</p>
    <Svg w={336} h={128} className="dw-kernel-svg" label={`Kernel ${input} to ${output} with m = ${multiplier}. ${grids.map((grid, index) => `${titles[index]}: ${grid.map(values => values.map(value => f(value, 4)).join(', ')).join('; ')}`).join('. ')}.`}>
      {grids.map((grid, index) => {
        const left = 4 + index * 115;
        return <g key={index}>
          <Label x={left + 49.5} y={14} anchor="middle" className="dd-note">{titles[index]}</Label>
          {grid.flat().map((value, cell) => {
            const x = left + (cell % 3) * 33, y = 24 + Math.floor(cell / 3) * 33;
            return <g key={cell}>
              <rect x={x + 1} y={y + 1} width={31} height={31} className={`dw-k-${tone(value)}`} />
              <text x={x + 16.5} y={y + 21.5} textAnchor="middle" className={`dw-k-text dw-k-text-${tone(value)}`}>{kernelText(value)}</text>
            </g>;
          })}
        </g>;
      })}
    </Svg>
    <FlowControls><FlowSlider name="Kernel input channel" value={input} onChange={setInput} min={0} max={7} step={1} />
      <FlowSlider name="Kernel output channel" value={output} onChange={setOutput} min={0} max={11} step={1} />
      <FlowChoice label="Patterns kept here (m)" options={multiplierOptions} value={multiplier} onChange={setMultiplier} /></FlowControls>
    <FlowReadout>Kernel {input} → {output} has largest entry error <strong>{f(Math.max(...grids[2].flat().map(Math.abs)))}</strong>. This is the same seed-1, dilation-1 model, with its own controls: this m does not change the digit comparison above.</FlowReadout>
  </FlowLab>;
}

export function DepthwiseDigitLab({ kind = 'digit' }) {
  const [anchor, ready] = useLessonViewport();
  const resource = useDigitResource(ready);
  const run = resource.data?.runs.find(item => item.dilation === 1);
  return <div ref={anchor}>{resource.error ? <p role="alert">{resource.error} <button className="dw-retry" type="button" onClick={resource.retry}>Load the weights again</button></p>
    : run ? kind === 'kernel' ? <KernelExperiment run={run} /> : <DigitExperiment run={run} />
      : <p role="status">The model weights load as this investigation approaches the screen…</p>}</div>;
}
