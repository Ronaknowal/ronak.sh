import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import {
  DynArrow, DynFigure, DynKey, DynNumberEditor, DynPlot, DynPoint, DynScene, DynText,
  createFamily, dynColours as c, dynNumber, dynSamples, numberValidator, useFamily,
} from './DynamicalSystemsReadingPrimitives.jsx';
import { conjugacyCoordinate as psi, fraction, invariantCdf as H, invariantDensity, tentWord } from '../../data/dynamical-systems-reading-models.js';

const T = y => (y <= 0.5 ? 2 * y : 2 * (1 - y));
const branchColour = letter => (letter === 'L' ? c.first : c.second);

// A horizontal [0,1] ruler with optional highlighted intervals; returns SVG content.
function Ruler({ y, left = 40, right = 400, intervals = [], label, ticks = [0, 0.5, 1] }) {
  const x = v => left + v * (right - left);
  return <g>
    <line x1={x(0)} x2={x(1)} y1={y} y2={y} stroke={c.guide} />
    {ticks.map(t => <g key={t}><line x1={x(t)} x2={x(t)} y1={y - 4} y2={y + 4} stroke={c.guide} />
      <DynText x={x(t)} y={y + 27} anchor="middle" colour="#c8c5bf">{dynNumber(t, 4)}</DynText></g>)}
    {intervals.map((interval, i) => <g key={i}>
      <rect x={x(interval.from)} y={y - 8} width={Math.max(2, x(interval.to) - x(interval.from))} height={16}
        fill={interval.colour} fillOpacity={0.45} stroke={interval.colour} />
      {interval.reversed !== undefined && <DynArrow x1={x(interval.reversed ? interval.to : interval.from)} y1={y - 14}
        x2={x(interval.reversed ? interval.from : interval.to)} y2={y - 14} colour={interval.colour} width={1.6} head={6} />}
    </g>)}
    {label && <DynText x={left} y={y - 24} colour={c.text}>{label}</DynText>}
  </g>;
}

// D36 — each branch stretches its half onto the whole interval; the right branch also folds.
export function StretchAndFold() {
  return <DynFigure id="D36" label="Tent map with its left branch L and right branch R"
    caption="Left: T(y) = 2y on [0, 0.5] (L, amber) and T(y) = 2(1 − y) on [0.5, 1] (R, blue). Right: each half is stretched by 2 onto the whole interval [0, 1]; the R image runs in reversed orientation, which folds it back inside. The midpoint 0.5 belongs to both branches.">
    <div className="dyn-pair">
      <DynPlot label="Tent graph: two straight segments meeting at (0.5, 1)" xDomain={[0, 1]} yDomain={[0, 1]} equal width={320} height={320}
        xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="y" yLabel="T(y)"
        series={[{ points: [[0, 0], [0.5, 1]], colour: c.first, width: 3 }, { points: [[0.5, 1], [1, 0]], colour: c.second, width: 3, dashed: true }]}>
        {({ x, y }) => <g><DynText x={x(0.18)} y={y(0.55)} colour={c.first}>L</DynText><DynText x={x(0.82)} y={y(0.55)} anchor="end" colour={c.second}>R</DynText></g>}
      </DynPlot>
      <DynScene label="Interval rows: L sends [0, 0.5] onto [0, 1] in order; R sends [0.5, 1] onto [0, 1] reversed" width={420} height={290}>
        <Ruler y={50} intervals={[{ from: 0, to: 0.5, colour: c.first, reversed: false }]} label="L input [0, 0.5]" />
        <Ruler y={135} intervals={[{ from: 0, to: 1, colour: c.first, reversed: false }]} label="L image [0, 1], same orientation" />
        <Ruler y={220} intervals={[{ from: 0, to: 1, colour: c.second, reversed: true }]} label="R image of [0.5, 1]: [0, 1], reversed" />
      </DynScene>
    </div>
  </DynFigure>;
}

// ---------- L8 shared family: word, coordinate and mass preset ----------
const tent = createFamily({ word: 'LR', y: 0.2, preset: 'middle' });
const PRESETS = { low: [0, 0.25], middle: [0.25, 0.75], whole: [0, 1] };

function WordControls({ s }) {
  return <FlowControls>
    <button type="button" onClick={() => tent.set({ word: s.word + 'L' })} disabled={s.word.length >= 10}>Append L</button>
    <button type="button" onClick={() => tent.set({ word: s.word + 'R' })} disabled={s.word.length >= 10}>Append R</button>
    <button type="button" onClick={() => tent.set({ word: s.word.slice(0, -1) })} disabled={s.word.length <= 1}>Remove last letter</button>
    <button type="button" onClick={() => tent.set({ word: 'LR' })}>Reset word LR</button>
  </FlowControls>;
}

const widthText = n => `2${'⁻' + String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
const wordWithColour = word => Array.from(word).map((letter, i) => <span key={i} style={{ color: branchColour(letter), fontWeight: 700 }}>{letter}</span>);

export function InverseComposition() {
  const s = useFamily(tent);
  // Apply inverse branches from the last letter back to the first.
  const steps = [{ interval: [0, 1], text: 'target [0, 1]' }];
  let affine = { slope: 1, intercept: 0 };
  for (let i = s.word.length - 1; i >= 0; i -= 1) {
    const letter = s.word[i];
    affine = letter === 'L' ? { slope: affine.slope / 2, intercept: affine.intercept / 2 } : { slope: -affine.slope / 2, intercept: 1 - affine.intercept / 2 };
    const ends = [affine.intercept, affine.intercept + affine.slope].sort((a, b) => a - b);
    steps.push({ interval: ends, letter, reversed: affine.slope < 0, text: `apply ${letter}⁻¹: [${ends.map(v => fraction(Math.round(v * 2 ** 10), 2 ** 10)).join(', ')}]` });
  }
  const height = 30 + steps.length * 76;
  return <FlowLab id="D37" label="Inverse branches applied in itinerary order">
    <DynFigure id="D37" label={`Backward construction of the itinerary interval for ${s.word}`}>
      <DynScene label={`Rows from the target [0,1] back to the starting interval for the word ${s.word}`} width={440} height={height}>
        {steps.map((step, i) => <Ruler key={i} y={44 + i * 76} label={step.text}
          intervals={[{ from: step.interval[0], to: step.interval[1], colour: step.letter ? branchColour(step.letter) : c.exact, reversed: step.letter ? step.reversed : undefined }]} />)}
      </DynScene>
    </DynFigure>
    <WordControls s={s} />
    <FlowReadout>Word <strong>{wordWithColour(s.word)}</strong>: the last letter's inverse acts first. Starting interval <strong>[{tentWord(s.word).exactInterval.join(', ')}]</strong>, width {widthText(s.word.length)}.</FlowReadout>
  </FlowLab>;
}

export function NestedCylinder() {
  const s = useFamily(tent);
  const result = tentWord(s.word);
  const prefixes = Array.from(s.word, (_, i) => tentWord(s.word.slice(0, i + 1)));
  const [a, b] = result.interval;
  const pad = Math.max(result.width * 1.5, 0.002);
  const zoom = [Math.max(0, a - pad), Math.min(1, b + pad)];
  const magnification = 1 / (zoom[1] - zoom[0]);
  return <FlowLab id="D38" label="Nested itinerary intervals and the repeating point">
    <DynFigure id="D38" label={`Nested intervals for the prefixes of ${s.word} and the point that repeats it`}>
      <DynScene label="Full ruler with one interval per prefix, nested inside each other" width={440} height={92 + prefixes.length * 22}>
        <Ruler y={40} />
        {prefixes.map((prefix, i) => {
          const x = v => 40 + v * 360;
          return <g key={i}>
            <rect x={x(prefix.interval[0])} y={80 + i * 22} width={Math.max(2, x(prefix.interval[1]) - x(prefix.interval[0]))} height={14} fill={branchColour(s.word[i])} fillOpacity={0.5} />
            <DynText x={prefix.interval[1] > 0.6 ? x(prefix.interval[0]) - 6 : x(prefix.interval[1]) + 6} y={92 + i * 22}
              anchor={prefix.interval[1] > 0.6 ? 'end' : 'start'} colour={branchColour(s.word[i])} size={14}>{s.word.slice(0, i + 1)}</DynText>
          </g>;
        })}
      </DynScene>
      <DynPlot label={`Magnified window [${dynNumber(zoom[0], 6)}, ${dynNumber(zoom[1], 6)}] (×${dynNumber(magnification, 1)}) with the final interval and its repeating point`}
        xDomain={zoom} yDomain={[0, 1]} height={140} yTicks={[]} xTicks={[zoom[0], zoom[1]]} xLabel={`magnified ×${dynNumber(magnification, 1)}`}>
        {({ x, y }) => <g>
          <rect x={x(a)} y={y(0.7)} width={x(b) - x(a)} height={y(0.3) - y(0.7)} fill={branchColour(s.word[s.word.length - 1])} fillOpacity={0.35} stroke={c.text} />
          <DynPoint x={x(result.fixed)} y={y(0.5)} colour={c.derived} r={6} />
          <DynText x={x(result.fixed)} y={y(0.85)} anchor="middle" colour={c.derived}>repeating point {result.exactFixed}</DynText>
        </g>}
      </DynPlot>
    </DynFigure>
    <WordControls s={s} />
    <FlowReadout>Interval [{result.exactInterval.join(', ')}] of width {widthText(s.word.length)} = {dynNumber(result.width, 8)}. Its repeating point <strong>{result.exactFixed}</strong> visits {result.orbit.map(v => dynNumber(v, 6)).join(' → ')} and returns after {s.word.length} {s.word.length === 1 ? 'update' : 'updates'}{s.word.length > 1 ? ` (its smallest period may divide ${s.word.length})` : ''}.</FlowReadout>
  </FlowLab>;
}

// D39 — the whole itinerary interval covers the target after n steps.
export function CylinderCovers() {
  return <DynFigure id="D39" label="The interval [0.25, 0.5] covers [0, 1] after two tent steps"
    caption="Forward check for LR: the whole interval [1/4, 1/2] goes to [1/2, 1] and then onto all of [0, 1]. In general an n-letter interval has width 2⁻ⁿ and Tⁿ maps it onto [0, 1], so any open interval of starts contains a small interval whose image eventually covers the whole space. This is a proof mechanism, not a finite simulation.">
    <DynScene label="Three rows: [0.25, 0.5], then [0.5, 1], then [0, 1]" width={440} height={240}>
      <Ruler y={44} label="start [1/4, 1/2]" ticks={[0, 0.25, 0.5, 1]} intervals={[{ from: 0.25, to: 0.5, colour: c.derived, reversed: false }]} />
      <Ruler y={124} label="after one step (L): [1/2, 1]" intervals={[{ from: 0.5, to: 1, colour: c.first, reversed: false }]} />
      <Ruler y={204} label="after two steps (R): [0, 1], reversed" intervals={[{ from: 0, to: 1, colour: c.second, reversed: true }]} />
    </DynScene>
  </DynFigure>;
}


export function ConjugateSquare() {
  const s = useFamily(tent);
  const viaTent = psi(T(s.y));
  const viaLogistic = 4 * psi(s.y) * (1 - psi(s.y));
  return <FlowLab id="D40" label="Two paths around the conjugacy square">
    <DynFigure id="D40" label="Commuting square: tent then coordinate change, or coordinate change then logistic map">
      <DynScene label={`From y = ${dynNumber(s.y, 4)}: T gives ${dynNumber(T(s.y), 6)}, then ψ gives ${dynNumber(viaTent, 6)}; ψ gives ${dynNumber(psi(s.y), 6)}, then the logistic map gives ${dynNumber(viaLogistic, 6)}`} width={440} height={264}>
        {m => {
          // The four values sit in the corners; each horizontal arrow runs between its two values with a gap,
          // whatever the number of digits and the label size.
          const width = text => [...text].length * 0.62 * 16 * m;
          const topLeft = `y = ${dynNumber(s.y, 4)}`, topRight = `T(y) = ${dynNumber(T(s.y), 6)}`;
          const bottomLeft = `ψ(y) = ${dynNumber(psi(s.y), 6)}`, bottomRight = `x = ${dynNumber(viaTent, 6)}`;
          const top = [40 + width(topLeft) + 10, 430 - width(topRight) - 10], bottom = [40 + width(bottomLeft) + 10, 430 - width(bottomRight) - 10];
          return <>
            <DynText x={40} y={40} colour={c.first}>{topLeft}</DynText>
            <DynText x={430} y={40} anchor="end" colour={c.first}>{topRight}</DynText>
            <DynText x={40} y={210} colour={c.second}>{bottomLeft}</DynText>
            <DynText x={430} y={210} anchor="end" colour={c.derived}>{bottomRight}</DynText>
            <DynArrow x1={top[0]} y1={35} x2={top[1]} y2={35} colour={c.first} /><DynText x={(top[0] + top[1]) / 2} y={22} anchor="middle" colour={c.first}>tent T</DynText>
            <DynArrow x1={70} y1={52} x2={70} y2={190} colour={c.second} /><DynText x={86} y={126} colour={c.second}>ψ</DynText>
            <DynArrow x1={370} y1={52} x2={370} y2={190} colour={c.first} /><DynText x={386} y={126} colour={c.first}>ψ</DynText>
            <DynArrow x1={bottom[0]} y1={205} x2={bottom[1]} y2={205} colour={c.second} /><DynText x={(bottom[0] + bottom[1]) / 2} y={248} anchor="middle" colour={c.second}>x ↦ 4x(1 − x)</DynText>
          </>;
        }}
      </DynScene>
    </DynFigure>
    <FlowControls>
      <FlowSlider name="tent coordinate y" value={s.y} min={0} max={1} step={0.01} onChange={y => tent.set({ y })} />
      <button type="button" onClick={() => tent.set({ y: 0.2 })}>Reset y = 0.2</button>
    </FlowControls>
    <FlowReadout>Tent path: <strong>{dynNumber(viaTent, 10)}</strong>; logistic path: <strong>{dynNumber(viaLogistic, 10)}</strong>; difference {dynNumber(Math.abs(viaTent - viaLogistic), 3)} (rounding only).</FlowReadout>
  </FlowLab>;
}

// D41 — probability flows into [0.2, 0.6] through two separate inverse intervals.
export function TwoPreimages() {
  return <DynFigure id="D41" label="Inverse images [0.1, 0.3] and [0.7, 0.9] of the target [0.2, 0.6]"
    caption="Under uniform input, the target [0.2, 0.6] (width 0.4) receives probability from two separate intervals: [0.1, 0.3] through L and [0.7, 0.9] through R, each of width 0.2. Their probabilities add to 0.4; the intervals stay apart.">
    <DynScene label="Two input intervals on the upper ruler with arrows feeding one target interval on the lower ruler" width={440} height={230}>
      <Ruler y={50} label="inputs under uniform probability" ticks={[0, 0.1, 0.3, 0.7, 0.9, 1]} intervals={[{ from: 0.1, to: 0.3, colour: c.first }, { from: 0.7, to: 0.9, colour: c.second }]} />
      <Ruler y={170} ticks={[0, 0.2, 0.6, 1]} intervals={[{ from: 0.2, to: 0.6, colour: c.derived }]} />
      <DynArrow x1={40 + 0.2 * 360} y1={86} x2={40 + 0.36 * 360} y2={156} colour={c.first} />
      <DynArrow x1={40 + 0.8 * 360} y1={86} x2={40 + 0.44 * 360} y2={156} colour={c.second} />
      <DynText x={40} y={124} colour={c.first}>0.2 via L</DynText>
      <DynText x={400} y={124} anchor="end" colour={c.second}>0.2 via R</DynText>
      <DynText x={40} y={222} colour={c.derived}>target after one tent step: total 0.4</DynText>
    </DynScene>
  </DynFigure>;
}

export function PushForward() {
  const s = useFamily(tent);
  const [lo, hi] = PRESETS[s.preset];
  const yLo = H(lo), yHi = H(hi);
  const probability = yHi - yLo;
  return <FlowLab id="D42" label="Uniform tent probability carried into logistic coordinates">
    <DynFigure id="D42" label="Interval carried from y to x = ψ(y), with the CDF and the density"
      caption="The amber bar beside the CDF is the selected probability H(hi) − H(lo); the shaded area under the density is the same probability. The density rises without bound at 0 and at 1 but stays integrable, so its curve leaves the drawing at both ends.">
      <DynScene label={`Uniform y interval [${dynNumber(yLo, 6)}, ${dynNumber(yHi, 6)}] mapped to x interval [${lo}, ${hi}]`} width={440} height={162}>
        <Ruler y={44} label="tent coordinate y (uniform)" ticks={[0, 0.5, 1]} intervals={[{ from: yLo, to: yHi, colour: c.first }]} />
        <Ruler y={120} label="logistic coordinate x = ψ(y)" ticks={[0, 0.25, 0.5, 0.75, 1]} intervals={[{ from: lo, to: hi, colour: c.second }]} />
      </DynScene>
      <div className="dyn-pair">
        <DynPlot label="Invariant CDF H(x) = (2/π) arcsin √x with the selected endpoints" xDomain={[0, 1]} yDomain={[0, 1]} width={330} height={260}
          xTicks={[0, 0.25, 0.75, 1]} yTicks={[0, 1 / 3, 2 / 3, 1]} xLabel="x" yLabel="H(x)" series={[{ points: dynSamples(0, 1, H, 200), colour: c.derived }]}>
          {({ x, y }) => <g>{[lo, hi].map(v => <DynPoint key={v} x={x(v)} y={y(H(v))} colour={c.second} r={5} />)}
            <line x1={x(hi) + 8} x2={x(hi) + 8} y1={y(H(lo))} y2={y(H(hi))} stroke={c.first} strokeWidth={3} />
            <DynText x={hi > 0.5 ? x(hi) : x(hi) + 14} y={hi > 0.5 ? y(H(hi)) - 12 : (y(H(lo)) + y(H(hi))) / 2 + 5} anchor={hi > 0.5 ? 'end' : 'start'} colour={c.first}>probability</DynText></g>}
        </DynPlot>
        <DynPlot label="Density 1/(π√(x(1 − x))) with the selected area shaded; it diverges at both ends" xDomain={[0, 1]} yDomain={[0, 3]} width={330} height={260}
          xTicks={[0, 0.25, 0.75, 1]} yTicks={[0, 1, 3]} xLabel="x" yLabel="density p(x)" series={[{ points: dynSamples(0.004, 0.996, invariantDensity, 200), colour: c.derived }]}>
          {({ x, y }) => {
            const from = Math.max(lo, 0.004), to = Math.min(hi, 0.996);
            const pts = dynSamples(from, to, invariantDensity, 100).map(([u, v]) => [u, Math.min(v, 3)]);
            return <polygon points={[[from, 0], ...pts, [to, 0]].map(([u, v]) => `${x(u)},${y(v)}`).join(' ')} fill={c.second} fillOpacity={0.3} />;
          }}
        </DynPlot>
      </div>
    </DynFigure>
    <FlowControls>
      <FlowChoice label="x interval" options={[['low', '[0, 0.25]'], ['middle', '[0.25, 0.75]'], ['whole', '[0, 1]']]} value={s.preset} onChange={preset => tent.set({ preset })} />
      <button type="button" onClick={() => tent.set({ preset: 'middle' })}>Reset [0.25, 0.75]</button>
    </FlowControls>
    <FlowReadout>P({lo} ≤ x ≤ {hi}) = H({hi}) − H({lo}) = <strong>{dynNumber(probability, 6)}</strong>, the same as the uniform width of y in [{dynNumber(yLo, 6)}, {dynNumber(yHi, 6)}].</FlowReadout>
  </FlowLab>;
}

// D43 — a finite binary grid: the exact rational orbit of 51/256 reaches 0.
export function FiniteGrid() {
  const path = [[51, 256], [51, 128], [51, 64], [13, 32], [13, 16], [3, 8], [3, 4], [1, 2], [1, 1], [0, 1]];
  return <DynFigure id="D43" label="Exact tent orbit of 51/256 reaching 0 after nine updates"
    caption="Each row is one exact rational state with its eight binary fraction digits; amber cells are 1s. Every tent step doubles (and reflects when above 1/2), shifting the binary expansion left, so a value with a finite expansion reaches 0 and stays there. This finite-grid orbit does not contradict the continuum chaos theorem.">
    <DynScene label="Ten rows of fraction and binary digits from 51/256 down to 0" width={440} height={28 + path.length * 30}>
      {path.map(([n, d], i) => {
        const value = n / d;
        const bits = Array.from({ length: 8 }, (_, k) => Math.floor(value * 2 ** (k + 1)) % 2);
        return <g key={i}>
          <DynText x={20} y={34 + i * 30} colour={c.text}>{`n=${i}`}</DynText>
          <DynText x={80} y={34 + i * 30} colour={c.first}>{d === 1 ? (n === 1 ? '1 (whole)' : String(n)) : `${n}/${d}`}</DynText>
          {bits.map((bit, k) => <rect key={k} x={180 + k * 26} y={18 + i * 30} width={22} height={20} fill={bit ? c.first : 'none'} fillOpacity={bit ? 0.75 : 0} stroke={c.guide} />)}
        </g>;
      })}
    </DynScene>
    <DynKey items={[[{ colour: c.first, shape: 'square' }, 'binary digit 1 (first eight fraction digits)']]} />
  </DynFigure>;
}
