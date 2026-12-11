import { BASE, PAIRS, TRAIN_LENGTH, WIDTH, dynamicBase, frequencies, regime, turns, wavelength } from '../../data/context-extension-models.js';
import { Arrow, Canvas, Figure, Key, Label, Lines, arcPath, ink, regimeInk, textWidth, whole, wrapText } from './ContextExtensionShared.jsx';

const theta = frequencies();
const pairInk = i => regimeInk[regime(turns(theta[i]))];

/* ------------------------------------------------------------------ RoPE pairs as dials */

const QUERY_AT = 10, KEY_AT = 4;
const SHOWN_PAIRS = [0, 8, 15];

/** One head's 32 rotary numbers grouped in 16 pairs; three pairs drawn as turning arrows. */
export function RotaryPairsFigure() {
  const layout = (width, fs) => {
    const title = wrapText('32 rotary numbers of one query head = 16 pairs', width, fs);
    const stripTop = title.length * 1.3 * fs + 0.6 * fs, cell = width / WIDTH, stripH = Math.max(1.6 * fs, 18);
    const per = width >= 36 * fs ? 3 : 1;
    const column = width / per;
    const r = Math.min(column / 2 - 2.4 * fs, 5.4 * fs);
    const dialTop = stripTop + stripH + 4.2 * fs;
    const rowH = 2 * r + 6.4 * fs;
    return { title, stripTop, cell, stripH, per, column, r, dialTop, rowH, height: dialTop + Math.ceil(SHOWN_PAIRS.length / per) * rowH };
  };
  return <Figure id="rotary-pairs" label="A query vector split into rotating pairs">
    <Canvas label={`The 32 rotary numbers of one query form 16 pairs. Pairs 0, 8 and 15 are drawn as arrows: the key at position ${KEY_AT} and the query at position ${QUERY_AT}, each turned by its position times the pair's frequency.`} layout={layout}>
      {({ title, stripTop, cell, stripH, per, column, r, dialTop, rowH, fs, width }) => <g>
        <Lines x={0} y={fs} lines={title} fs={fs} fill={ink.muted} />
        {Array.from({ length: WIDTH }, (_, j) => {
          const pair = Math.floor(j / 2), shown = SHOWN_PAIRS.includes(pair);
          return <rect key={j} x={j * cell + 0.5} y={stripTop} width={cell - 1} height={stripH}
            fill={shown ? pairInk(pair) : ink.fill} fillOpacity={shown ? 0.85 : 1} stroke={ink.axis} strokeWidth="1" />;
        })}
        {SHOWN_PAIRS.map(pair => {
          const centre = (2 * pair + 1) * cell;
          const anchor = pair === 0 ? 'start' : pair === PAIRS - 1 ? 'end' : 'middle';
          const x = pair === 0 ? 0 : pair === PAIRS - 1 ? width : centre;
          return <g key={pair}>
            <line x1={centre} x2={centre} y1={stripTop + stripH} y2={stripTop + stripH + 0.9 * fs} stroke={pairInk(pair)} strokeWidth="2" />
            <Label x={x} y={stripTop + stripH + 2.2 * fs} anchor={anchor} fill={pairInk(pair)}>{`pair ${pair}`}</Label>
          </g>;
        })}
        {SHOWN_PAIRS.map((pair, index) => {
          const cx = (index % per + 0.5) * column, top = dialTop + Math.floor(index / per) * rowH, cy = top + 1.4 * fs + r;
          const keyAngle = KEY_AT * theta[pair], queryAngle = QUERY_AT * theta[pair];
          const tip = a => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
          const [kx, ky] = tip(keyAngle), [qx, qy] = tip(queryAngle);
          const gap = (QUERY_AT - KEY_AT) * theta[pair];
          return <g key={pair}>
            <Label x={cx} y={top + 0.4 * fs} anchor="middle" fill={pairInk(pair)} weight={600}>{`pair ${pair}: θ = ${pair === 0 ? '1' : theta[pair].toPrecision(3)}`}</Label>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink.axis} />
            <line x1={cx} x2={cx + r} y1={cy} y2={cy} stroke={ink.axis} strokeDasharray="2 4" />
            {gap > 0.05 && <path d={arcPath(cx, cy, 0.42 * r, keyAngle, queryAngle)} fill="none" stroke={pairInk(pair)} strokeWidth="1.6" />}
            <Arrow x1={cx} y1={cy} x2={kx} y2={ky} colour={pairInk(pair)} dash="5 4" />
            <Arrow x1={cx} y1={cy} x2={qx} y2={qy} colour={pairInk(pair)} />
            <Label x={cx} y={cy + r + 1.5 * fs} anchor="middle">{`gap ${QUERY_AT - KEY_AT}θ = ${gap >= 0.01 ? gap.toFixed(2) : gap.toPrecision(2)} rad`}</Label>
            <Label x={cx} y={cy + r + 2.8 * fs} anchor="middle" fill={ink.muted}>dashed k, solid q</Label>
          </g>;
        })}
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------------ wavelengths against lengths */

const logScale = (value, low, high, x0, x1) => x0 + (x1 - x0) * (Math.log10(value) - Math.log10(low)) / (Math.log10(high) - Math.log10(low));

/** Wavelength of each pair on a log axis, against the trained and target lengths. */
export function WavelengthFigure() {
  const low = 4, high = 60000;
  // Each label ends at its own line; the rightmost line's label sits in the upper row so that
  // no line passes through a label.
  const marks = [
    { at: 8 * TRAIN_LENGTH, text: '32,768', colour: ink.pi, row: 1 },
    { at: TRAIN_LENGTH, text: '4096', colour: ink.text, row: 2 },
    { at: TRAIN_LENGTH / 32, text: '128', colour: ink.fast, row: 2 },
  ];
  const layout = (width, fs) => {
    const left = textWidth('pair 15', fs) + 0.6 * fs, right = width - 0.5 * fs;
    const top = 2 * 1.35 * fs + 0.6 * fs, rowH = Math.max(1.35 * fs, 18);
    return { left, right, top, rowH, height: top + PAIRS * rowH + 3.9 * fs };
  };
  return <Figure id="wavelengths" label="Wavelength of each pair">
    <Canvas label="Bars give each pair's wavelength in positions on a logarithmic axis, with dashed lines at 128 positions (32 turns in 4096), 4096 (the trained length) and 32,768 (the target length)." layout={layout}>
      {({ left, right, top, rowH, fs }) => {
        const x = value => logScale(value, low, high, left, right);
        const bottom = top + PAIRS * rowH;
        return <g>
          {marks.map(mark => {
            const y = mark.row * 1.35 * fs;
            return <g key={mark.text}>
              <line x1={x(mark.at)} x2={x(mark.at)} y1={y - 0.9 * fs} y2={bottom} stroke={mark.colour} strokeWidth="1.4" strokeDasharray="4 4" />
              <Label x={x(mark.at) - 0.35 * fs} y={y} anchor="end" fill={mark.colour}>{mark.text}</Label>
            </g>;
          })}
          {theta.map((t, i) => {
            const y = top + i * rowH;
            return <g key={i}>
              <Label x={0} y={y + 0.5 * rowH + 0.35 * fs} fill={pairInk(i)}>{`pair ${i}`}</Label>
              <rect x={left} y={y + 0.18 * rowH} width={Math.max(1, x(wavelength(t)) - left)} height={0.64 * rowH} fill={pairInk(i)} fillOpacity="0.85" />
            </g>;
          })}
          <line x1={left} x2={right} y1={bottom + 0.3 * fs} y2={bottom + 0.3 * fs} stroke={ink.axis} />
          {[10, 100, 1000, 10000].map(value => <g key={value}>
            <line x1={x(value)} x2={x(value)} y1={bottom + 0.3 * fs} y2={bottom + 0.8 * fs} stroke={ink.axis} />
            <Label x={x(value)} y={bottom + 1.9 * fs} anchor="middle" fill={ink.muted}>{whole(value)}</Label>
          </g>)}
          <Label x={right} y={bottom + 3.2 * fs} anchor="end" fill={ink.muted}>wavelength in positions (log scale)</Label>
        </g>;
      }}
    </Canvas>
    <Key items={[
      { mark: 'block', colour: ink.fast, name: 'more than 32 turns in 4096' },
      { mark: 'block', colour: ink.ramp, name: '1 to 32 turns' },
      { mark: 'block', colour: ink.slow, name: 'under one turn' },
      { mark: 'line', colour: ink.fast, dash: '4 4', name: '128: wavelength of 32 turns in 4096' },
      { mark: 'line', colour: ink.text, dash: '4 4', name: '4096: trained length' },
      { mark: 'line', colour: ink.pi, dash: '4 4', name: '32,768: target length' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------------ PI squeezes neighbours */

/** The fastest pair: keys 1, 2 and 3 positions behind the query, before and after PI with s = 8. */
export function NeighbourFigure() {
  const cases = [['trained positions', 1], ['PI, s = 8', 1 / 8]];
  const layout = (width, fs) => {
    const per = width >= 46 * fs ? 2 : 1, column = width / per;
    const r = Math.min(column / 2 - 2 * fs, 5.6 * fs);
    const rowH = 2 * r + 5.6 * fs;
    return { per, column, r, rowH, height: Math.ceil(cases.length / per) * rowH };
  };
  return <Figure id="pi-neighbours" label="Neighbouring positions on the fastest pair before and after interpolation">
    <Canvas label="On pair 0, keys one, two and three positions back sit 1, 2 and 3 radians from the query. After interpolation by 8 they sit 0.125, 0.25 and 0.375 radians away." layout={layout}>
      {({ per, column, r, rowH, fs }) => cases.map(([name, scale], index) => {
        const cx = (index % per + 0.5) * column, top = Math.floor(index / per) * rowH, cy = top + 2 * fs + r;
        return <g key={name}>
          <Label x={cx} y={top + 1.2 * fs} anchor="middle" fill={index ? ink.pi : ink.fast} weight={600}>{name}</Label>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink.axis} />
          {[0, 1, 2, 3].map(back => {
            const a = -back * scale;
            return <Arrow key={back} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy - r * Math.sin(a)}
              colour={back === 0 ? ink.text : index ? ink.pi : ink.fast} dash={back === 0 ? undefined : '5 3'} width={back === 0 ? 2.4 : 1.6} />;
          })}
          <path d={arcPath(cx, cy, 0.35 * r, -3 * scale, 0)} fill="none" stroke={index ? ink.pi : ink.fast} strokeWidth="1.6" />
          <Label x={cx} y={cy + r + 1.6 * fs} anchor="middle">{`3 neighbours span ${round3(3 * scale)} rad`}</Label>
          <Label x={cx} y={cy + r + 2.9 * fs} anchor="middle" fill={ink.muted}>solid: query</Label>
        </g>;
      })}
    </Canvas>
  </Figure>;
}
const round3 = value => Number(value.toFixed(3)).toString();

/* ------------------------------------------------------------------ dynamic scaling and the cache */

/** Keys written while the sequence grew carry the frequencies in force when they were rotated. */
export function DynamicCacheFigure() {
  const segments = [
    { from: 0, to: 4096, base: BASE, colour: ink.fast, mark: '1' },
    { from: 4096, to: 6144, low: dynamicBase(4097), base: dynamicBase(6144), colour: ink.ramp, mark: '2' },
    { from: 6144, to: 8192, low: dynamicBase(6145), base: dynamicBase(8192), colour: ink.slow, mark: '3' },
  ];
  const end = 8192;
  const layout = (width, fs) => ({ top: 3.2 * fs, barH: 2 * fs, height: 3.2 * fs + 2 * fs + 4.4 * fs });
  return <Figure id="dynamic-cache" label="Cached keys rotated with different bases">
    <Canvas label="During token-by-token generation, cached keys 0 to 4095 were rotated with base 10,000, keys 4096 to 6143 with bases rising from 10,003 to 15,411 and keys 6144 to 8191 with bases rising from 15,414 to 20,946; the query at 8191 uses base 20,946." layout={layout}>
      {({ top, barH, fs, width }) => {
        const x = value => (width - 1) * value / end;
        return <g>
          <Label x={0} y={fs} fill={ink.muted}>key cache, positions 0 to 8191</Label>
          {segments.map(segment => <g key={segment.mark}>
            <rect x={x(segment.from) + 1} y={top} width={x(segment.to) - x(segment.from) - 2} height={barH} fill={segment.colour} fillOpacity="0.8" />
            <Label x={(x(segment.from) + x(segment.to)) / 2} y={top + 0.5 * barH + 0.35 * fs} anchor="middle" fill={ink.text} weight={700}>{segment.mark}</Label>
          </g>)}
          {[0, 4096, 8192].map(value => <g key={value}>
            <line x1={x(value)} x2={x(value)} y1={top + barH} y2={top + barH + 0.6 * fs} stroke={ink.axis} />
            <Label x={Math.min(Math.max(x(value), 0), width)} y={top + barH + 1.8 * fs} anchor={value === 0 ? 'start' : value === end ? 'end' : 'middle'} fill={ink.muted}>{whole(value)}</Label>
          </g>)}
          <Arrow x1={x(end) - 0.5 * fs} y1={1.6 * fs} x2={x(end) - 0.5 * fs} y2={top - 0.15 * fs} colour={ink.text} />
          <Label x={0} y={top + barH + 3.6 * fs} fill={ink.text}>{'query at 8191 (arrow): base 20,946'}</Label>
        </g>;
      }}
    </Canvas>
    <Key items={segments.map(segment => ({ mark: 'block', colour: segment.colour, name: segment.low ? `${segment.mark}: bases ${whole(segment.low)} to ${whole(segment.base)}, one per token` : `${segment.mark}: rotated with base ${whole(segment.base)}` }))} />
  </Figure>;
}

/* ------------------------------------------------------------------ published recipes */

const recipes = [
  { name: 'Llama 3.1: base 500,000; six training stages, about 800B tokens; config rule llama3, factor 8 from 8192',
    colour: ink.llama3, stops: [8192, 131072], links: ['train'] },
  { name: 'DeepSeek-V3: YaRN s = 40 on the shared rotary key; two phases of 1000 steps',
    colour: ink.yarn, stops: [4096, 32768, 131072], links: ['train', 'train'] },
  { name: 'Qwen3: trained at 32,768; YaRN factor 4 added in the config for longer inputs',
    colour: ink.base, stops: [32768, 131072], links: ['config'] },
  { name: 'LongRoPE on LLaMA2: searched factors; fine-tune at 256K, then a second interpolation',
    colour: ink.pi, stops: [4096, 262144, 2097152], links: ['train', 'config'] },
];
const lengthName = value => (value >= 1048576 ? `${value / 1048576}M` : `${value / 1024}K`);

/** Context length reached by each recipe, on a shared log axis, with trained and config-only steps. */
export function RecipesFigure() {
  const low = 2048, high = 4194304;
  const layout = (width, fs) => {
    let y = 0;
    const rows = recipes.map(recipe => {
      const lines = wrapText(recipe.name, width, fs);
      const row = { ...recipe, lines, titleY: y + fs, trackY: y + lines.length * 1.3 * fs + 1.3 * fs };
      y = row.trackY + 3.2 * fs;
      return row;
    });
    return { rows, height: y + 2.6 * fs };
  };
  return <Figure id="recipes" label="Published extension recipes">
    <Canvas label="Four recipes drawn as steps along a logarithmic context-length axis. Solid arrows are training steps; dashed arrows are configuration changes without training at that length." layout={layout}>
      {({ rows, fs, width, height }) => {
        const pad = 1.8 * fs;
        const x = value => logScale(value, low, high, pad, width - pad);
        return <g>
          {rows.map(row => <g key={row.name}>
            <Lines x={0} y={row.titleY} lines={row.lines} fs={fs} fill={row.colour} />
            {row.stops.slice(1).map((stop, index) => <Arrow key={stop} x1={x(row.stops[index]) + 0.5 * fs} y1={row.trackY} x2={x(stop) - 0.55 * fs} y2={row.trackY}
              colour={row.colour} dash={row.links[index] === 'config' ? '6 5' : undefined} width={2.2} />)}
            {row.stops.map(stop => <g key={stop}>
              <circle cx={x(stop)} cy={row.trackY} r={0.4 * fs} fill={row.colour} />
              <Label x={x(stop)} y={row.trackY + 1.7 * fs} anchor="middle" fill={ink.neutral}>{lengthName(stop)}</Label>
            </g>)}
          </g>)}
          <line x1={pad} x2={width - pad} y1={height - 2.2 * fs} y2={height - 2.2 * fs} stroke={ink.axis} />
          <Label x={width / 2} y={height - 0.6 * fs} anchor="middle" fill={ink.muted}>context length (log scale)</Label>
        </g>;
      }}
    </Canvas>
    <Key items={[{ mark: 'line', colour: ink.neutral, name: 'trained at the new length' }, { mark: 'line', colour: ink.neutral, dash: '6 5', name: 'config change, no training at that length' }]} />
  </Figure>;
}
