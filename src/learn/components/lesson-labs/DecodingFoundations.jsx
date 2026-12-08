import React, { useState } from 'react';
import {
  base,
  peaked,
  flat,
  tied,
  tokens,
  temperature,
  entropyDerivative,
  categorical,
  sum,
} from '../../data/decoding-strategies-models.js';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Bars,
  Readout,
  AxisPlot,
  Drawing,
  Canvas,
  SeriesBars,
  T,
  Arrow,
  colours,
  fmt,
  vector,
} from './DecodingElements.jsx';
const presets = [
  ['base', 'Recurring row'],
  ['peaked', 'Peaked'],
  ['flat', 'Flat'],
  ['empty', 'All masked'],
];
function outputWide(choice) {
  const c = tokens.indexOf(choice);
  return {
    width: 720,
    height: 335,
    body: (
      <>
        <T x={20} y={28} size={17}>
          prefix IDs: Alice | reached | the
        </T>
        <path d="M130 40V95" stroke="#aaa" fill="none" strokeWidth="2" />
        <path d="M205 125H235M288 125H340M425 125H436" stroke="#aaa" fill="none" strokeWidth="2" />
        <rect x="55" y="95" width="150" height="60" fill="#222" stroke="#aaa" />
        <T x={130} y={131} anchor="middle" size={18}>
          model
        </T>
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x="240"
            y={88 + i * 20}
            width="42"
            height="16"
            fill={colours[i]}
            fillOpacity=".5"
            stroke={colours[i]}
          />
        ))}
        <T x={261} y={192} anchor="middle" size={14}>
          last hidden vector
        </T>
        <T x={261} y={211} anchor="middle" size={14}>
          (schematic)
        </T>
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 5 }, (_, k) => (
            <rect
              key={`${r}-${k}`}
              x={348 + k * 15}
              y={88 + r * 20}
              width="11"
              height="16"
              fill={colours[k]}
              fillOpacity=".4"
            />
          )),
        )}
        <T x={385} y={192} anchor="middle" size={14}>
          projection W
        </T>
        {tokens.map((name, i) => (
          <g key={name}>
            <path d={`M436 125L520 ${40 + i * 43}`} stroke={colours[i]} fill="none" />
            <rect
              x="520"
              y={24 + i * 43}
              width="180"
              height="32"
              fill="#191919"
              stroke={choice === name ? 'white' : colours[i]}
              strokeWidth={choice === name ? 3 : 1}
            />
            <T x={530} y={46 + i * 43} size={17} fill={colours[i]}>
              {name} · ID {i}
            </T>
          </g>
        ))}
        <path
          d={`M700 ${40 + c * 43}H713V262H40V125H55`}
          stroke={colours[c]}
          strokeWidth="2"
          fill="none"
        />
        <T x={355} y={292} anchor="middle" size={17}>
          append {choice} → next call:
        </T>
        <T x={355} y={318} anchor="middle" size={17}>
          Alice reached the {choice}
        </T>
      </>
    ),
  };
}
function outputNarrow(choice) {
  const c = tokens.indexOf(choice);
  return {
    width: 340,
    height: 470,
    body: (
      <>
        <T x={10} y={18} size={15}>
          prefix IDs: Alice | reached | the
        </T>
        <path d="M80 26V44" stroke="#aaa" strokeWidth="2" />
        <rect x="24" y="44" width="112" height="46" fill="#222" stroke="#aaa" />
        <T x={80} y={72} anchor="middle" size={16}>
          model
        </T>
        <path d="M136 67H160" stroke="#aaa" strokeWidth="2" />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x="160"
            y={40 + i * 15}
            width="34"
            height="12"
            fill={colours[i]}
            fillOpacity=".5"
            stroke={colours[i]}
          />
        ))}
        <T x={204} y={62} size={14}>
          last hidden vector
        </T>
        <T x={204} y={80} size={14}>
          (schematic)
        </T>
        <path d="M177 100V128" stroke="#aaa" strokeWidth="2" />
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 5 }, (_, k) => (
            <rect
              key={`${r}-${k}`}
              x={160 + k * 14}
              y={128 + r * 17}
              width="10"
              height="13"
              fill={colours[k]}
              fillOpacity=".4"
            />
          )),
        )}
        <T x={240} y={165} size={14}>
          projection W
        </T>
        {tokens.map((name, i) => (
          <g key={name}>
            <path d={`M227 196L200 ${242 + i * 40}`} stroke={colours[i]} fill="none" />
            <rect
              x="24"
              y={227 + i * 40}
              width="176"
              height="30"
              fill="#191919"
              stroke={choice === name ? 'white' : colours[i]}
              strokeWidth={choice === name ? 3 : 1}
            />
            <T x={34} y={247 + i * 40} size={15} fill={colours[i]}>
              {name} · ID {i}
            </T>
          </g>
        ))}
        <path d={`M24 ${242 + c * 40}H10V67H24`} stroke={colours[c]} strokeWidth="2" fill="none" />
        <T x={10} y={442} size={15}>
          append {choice} → next call:
        </T>
        <T x={10} y={462} size={15}>
          Alice reached the {choice}
        </T>
      </>
    ),
  };
}
export function OutputFeedback() {
  const [choice, setChoice] = useState('door');
  return (
    <Figure id="D01" label="Output head and prefix feedback">
      <Drawing
        label="Prefix to model to hidden vector to vocabulary projection, then a selected token returns to the prefix"
        wide={outputWide(choice)}
        narrow={outputNarrow(choice)}
      />
      <Controls reset={() => setChoice('door')}>
        <Select
          label="Selected output"
          value={choice}
          onChange={setChoice}
          options={['door', 'window'].map((x) => [x, x])}
        />
      </Controls>
      <Readout>
        Previous prefix: “Alice reached the”. Next prefix: “Alice reached the {choice}”. Its scores
        are computed on the next call.
      </Readout>
    </Figure>
  );
}
export function ProbabilityStrip({ p, u = null }) {
  const crowded = Math.min(...p) < 0.05;
  return (
    <>
      <Canvas
        label="Unit probability interval, left-inclusive boundaries"
        max={680}
        render={(width) => {
          const left = 14,
            span = width - 28,
            x = (m) => left + span * m;
          let offset = 0;
          const labelled = [];
          const body = p.map((value, i) => {
            const start = offset;
            offset += value;
            if (!crowded || i === 0) labelled.push(start);
            return (
              <g key={i}>
                <rect
                  x={x(start)}
                  y="30"
                  width={span * value}
                  height="40"
                  fill={colours[i]}
                  fillOpacity=".38"
                  stroke={colours[i]}
                />
                {span * value >= 16 && (
                  <T x={x(start + value / 2)} y={55} anchor="middle" size={14}>
                    {i}
                  </T>
                )}
              </g>
            );
          });
          // Boundary labels below the strip, in alternating rows so neighbours never touch.
          const rows = [];
          const marks = labelled.slice(1).map((m, k) => {
            const text = fmt(m, 4),
              w = text.length * 8;
            let row = 0;
            while ((rows[row] ?? -Infinity) > x(m) - w / 2 - 4) row += 1;
            rows[row] = x(m) + w / 2;
            return (
              <g key={k}>
                <path d={`M${x(m)} 70V${78 + row * 18}`} stroke="#777" />
                <T x={x(m)} y={92 + row * 18} anchor="middle" size={13}>
                  {text}
                </T>
              </g>
            );
          });
          const depth = 92 + Math.max(0, rows.length - 1) * 18;
          return {
            height: u === null ? depth + 8 : depth + 30,
            body: (
              <>
                <T x={left} y={15} size={13}>
                  0
                </T>
                <T x={left + span} y={15} anchor="end" size={13}>
                  1
                </T>
                {body}
                {marks}
                {u !== null && (
                  <>
                    <path d={`M${x(u)} 20V31M${x(u)} 69V80`} stroke="white" strokeWidth="3" />
                    <T
                      x={Math.min(width - 80, Math.max(80, x(u)))}
                      y={depth + 24}
                      anchor="middle"
                      size={15}
                    >
                      u = {fmt(u)} → {tokens[categorical(p, u)]}
                    </T>
                  </>
                )}
              </>
            ),
          };
        }}
      />
      {crowded && (
        <div className="decoding-token-row" aria-label="Exact probability intervals">
          {p.map((value, i) => {
            const start = sum(p.slice(0, i));
            return (
              <span key={i} style={{ color: colours[i] }}>
                {tokens[i]}: [{fmt(start)}, {fmt(start + value)})
              </span>
            );
          })}
        </div>
      )}
    </>
  );
}
export function ProbabilityMass() {
  const [preset, setPreset] = useState('base'),
    [selected, setSelected] = useState(0);
  const p = { base, peaked, flat, empty: null }[preset];
  return (
    <Figure id="D02" label="Probability mass and intervals">
      <Bars p={p} selected={selected} />
      {p && <ProbabilityStrip p={p} />}
      <Controls
        reset={() => {
          setPreset('base');
          setSelected(0);
        }}
      >
        <Select label="Distribution" value={preset} onChange={setPreset} options={presets} />
        <Select
          label="Inspect candidate"
          value={selected}
          onChange={(x) => setSelected(Number(x))}
          options={tokens.map((x, i) => [i, `${i}: ${x}`])}
          disabled={!p}
        />
      </Controls>
      <Readout>
        {p
          ? `ID ${selected}: ${tokens[selected]}, p = ${fmt(p[selected])}, log p = ${fmt(Math.log(p[selected]))}; total mass ${fmt(sum(p))}.`
          : 'Every score is excluded. There is no valid next-token distribution or selected token.'}
      </Readout>
    </Figure>
  );
}
export function CategoricalDraw() {
  const [u, setU] = useState(0.72),
    [seed, setSeed] = useState(17),
    [draws, setDraws] = useState([]);
  const selected = categorical(base, u);
  function advance() {
    const next = (1664525 * seed + 1013904223) >>> 0;
    const draw = next / 4294967296;
    setSeed(next);
    setU(draw);
    setDraws([...draws, draw]);
  }
  return (
    <Figure id="D03" label="Categorical draw">
      <ProbabilityStrip p={base} u={u} />
      <Controls
        reset={() => {
          setU(0.72);
          setSeed(17);
          setDraws([]);
        }}
      >
        <Slider label="Uniform draw" value={u} onChange={setU} max={0.999} step={0.001} />
        <button type="button" onClick={advance}>
          Advance seeded draw
        </button>
        <button type="button" onClick={() => setU(0.5)}>
          Boundary 0.5
        </button>
        <button type="button" onClick={() => setU(0.999)}>
          EOS interval
        </button>
      </Controls>
      <Bars p={base} selected={selected} />
      <Readout>
        Current draw chooses ID {selected}, {tokens[selected]}. {draws.length} generated draws have
        counts {vector(base.map((_, i) => draws.filter((d) => categorical(base, d) === i).length))};
        finite frequencies need not equal the exact proportions. This browser uses an explicit
        32-bit LCG stream.
      </Readout>
    </Figure>
  );
}
const firstStep = ['door', 'window', 'EOS'];
function branchWide(first, step, second, p) {
  return {
    width: 680,
    height: 270,
    body: (
      <>
        <T x={15} y={130} size={18}>
          prompt
        </T>
        {firstStep.map((name, i) => (
          <g key={name}>
            <path
              d={`M95 125L240 ${40 + i * 87}`}
              stroke={colours[i === 2 ? 4 : i]}
              strokeWidth={first === name ? 3 : 1}
              fill="none"
            />
            <T x={248} y={45 + i * 87} size={17} fill={colours[i === 2 ? 4 : i]}>
              {name} · {fmt(base[tokens.indexOf(name)])}
            </T>
            {first === name &&
              name !== 'EOS' &&
              tokens.map((next, j) => (
                <g key={next}>
                  <path
                    d={`M380 ${40 + i * 87}L510 ${25 + j * 48}`}
                    stroke={colours[j]}
                    strokeWidth={step === 2 && second === j ? 3 : 1}
                    fill="none"
                  />
                  <T x={518} y={30 + j * 48} size={16} fill={colours[j]}>
                    {next} · {fmt(p[j])}
                  </T>
                </g>
              ))}
          </g>
        ))}
      </>
    ),
  };
}
function branchNarrow(first, step, second, p) {
  const f = firstStep.indexOf(first);
  const fy = (i) => 50 + i * 30;
  const cy = (j) => 150 + j * 28;
  return {
    width: 340,
    height: first === 'EOS' ? 152 : 280,
    body: (
      <>
        <T x={10} y={20} size={15}>
          prompt
        </T>
        <path d={`M24 28V${fy(2) - 5}`} stroke="#999" />
        {firstStep.map((name, i) => (
          <g key={name}>
            <path
              d={`M24 ${fy(i) - 5}H40`}
              stroke={colours[i === 2 ? 4 : i]}
              strokeWidth={first === name ? 3 : 1}
            />
            <T x={46} y={fy(i)} size={15} fill={colours[i === 2 ? 4 : i]}>
              {name} · {fmt(base[tokens.indexOf(name)])}
            </T>
          </g>
        ))}
        {first !== 'EOS' && (
          <>
            <T x={46} y={128} size={14}>
              next row after {first}:
            </T>
            <path d={`M34 ${fy(f) + 4}V${cy(4) - 5}`} stroke={colours[f]} strokeWidth="2" />
            {tokens.map((next, j) => (
              <g key={next}>
                <path
                  d={`M34 ${cy(j) - 5}H62`}
                  stroke={colours[j]}
                  strokeWidth={step === 2 && second === j ? 3 : 1}
                />
                <T x={68} y={cy(j)} size={15} fill={colours[j]}>
                  {next} · {fmt(p[j])}
                </T>
              </g>
            ))}
          </>
        )}
        {first === 'EOS' && (
          <T x={46} y={142} size={14}>
            EOS ends the sequence: no next row.
          </T>
        )}
      </>
    ),
  };
}
export function PrefixBranch() {
  const [first, setFirst] = useState('door'),
    [step, setStep] = useState(2),
    [second, setSecond] = useState(1);
  const p = first === 'door' ? [0.2, 0.5, 0.2, 0.05, 0.05] : [0.1, 0.2, 0.5, 0.1, 0.1];
  return (
    <Figure id="D04" label="Conditional prefix branch">
      <Drawing
        label="A branching prefix tree"
        wide={branchWide(first, step, second, p)}
        narrow={branchNarrow(first, step, second, p)}
        minFont={16}
      />
      <Controls
        reset={() => {
          setFirst('door');
          setStep(2);
          setSecond(1);
        }}
      >
        <Select
          label="First token"
          value={first}
          onChange={setFirst}
          options={firstStep.map((x) => [x, x])}
        />
        <Select
          label="Second token"
          value={second}
          onChange={(x) => setSecond(Number(x))}
          options={tokens.map((x, i) => [i, x])}
          disabled={first === 'EOS' || step === 1}
        />
        <Slider
          label="Emitted steps"
          min={1}
          max={2}
          step={1}
          value={step}
          onChange={setStep}
          disabled={first === 'EOS'}
        />
      </Controls>
      <Readout>
        {first === 'EOS'
          ? 'Terminated after EOS: empty printed continuation; path probability 0.0625.'
          : step === 1
            ? `Active prefix: Alice reached the ${first}. Next call uses this branch's row.`
            : `Prefix: Alice reached the ${first}${second === 4 ? '' : ` ${tokens[second]}`}. Path probability ${fmt(base[tokens.indexOf(first)])} × ${fmt(p[second])} = ${fmt(base[tokens.indexOf(first)] * p[second])}. ${second === 4 ? 'EOS terminated.' : 'Active; no EOS yet.'}`}
      </Readout>
    </Figure>
  );
}
const leaves = [
  ['A X EOS', 0, 'X', 0.45, 0.27],
  ['A Y EOS', 0, 'Y', 0.4, 0.24],
  ['A EOS', 0, 'EOS', 0.15, 0.09],
  ['B X EOS', 1, 'X', 0.9, 0.315],
  ['B EOS', 1, 'EOS', 0.1, 0.035],
  ['EOS', 2, '', 1, 0.05],
];
const firsts = [
  ['A', 0.6],
  ['B', 0.35],
  ['EOS', 0.05],
];
function treeWide(mode, step) {
  return {
    width: 760,
    height: 370,
    body: (
      <>
        <T x={12} y={185} size={17}>
          root
        </T>
        {firsts.map(([name, p], i) => {
          const y = [100, 265, 345][i];
          return (
            <g key={name}>
              <path
                d={`M60 180L230 ${y}`}
                stroke={colours[i]}
                fill="none"
                strokeWidth={(mode === 'greedy' && i === 0) || (mode === 'best' && i === 1) ? 3 : 1}
              />
              <T x={235} y={y + 5} size={17} fill={colours[i]}>
                {name} {p}
              </T>
            </g>
          );
        })}
        {leaves.map((r, i) => {
          const y = 30 + i * 60;
          const parentY = [100, 265, 345][r[1]];
          const active = mode === 'greedy' ? i === 0 : i === 3;
          return (
            <g key={r[0]}>
              {i < 5 && (
                <path
                  d={`M305 ${parentY}L470 ${y}`}
                  fill="none"
                  stroke={colours[i % 5]}
                  strokeWidth={active && step >= 2 ? 3 : 1}
                />
              )}
              <T x={475} y={y + 5} size={17} fill={colours[i % 5]}>
                {i < 5 ? `${r[2]} ${r[3]} · ${r[0]} = ${fmt(r[4])}` : `${r[0]} = ${fmt(r[4])}`}
              </T>
              {active && step === 3 && (
                <rect
                  x="465"
                  y={y - 19}
                  width="285"
                  height="33"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                />
              )}
            </g>
          );
        })}
      </>
    ),
  };
}
function treeNarrow(mode, step) {
  const firstY = [52, 166, 250],
    leafY = [80, 108, 136, 194, 222, 250];
  const activeFirst = mode === 'greedy' ? 0 : 1,
    activeLeaf = mode === 'greedy' ? 0 : 3;
  return {
    width: 340,
    height: 266,
    body: (
      <>
        <T x={10} y={20} size={15}>
          root
        </T>
        <path d={`M20 28V${firstY[2] - 5}`} stroke="#999" />
        {firsts.map(([name, p], i) => (
          <g key={name}>
            <path
              d={`M20 ${firstY[i] - 5}H38`}
              stroke={colours[i]}
              strokeWidth={i === activeFirst ? 3 : 1}
            />
            {i < 2 && (
              <T x={44} y={firstY[i]} size={15} fill={colours[i]}>
                {name} {p}
              </T>
            )}
          </g>
        ))}
        {leaves.map((r, i) => {
          const active = i === activeLeaf;
          const text =
            r[1] === 2
              ? 'EOS 0.05 · path EOS = 0.05'
              : `${r[2]} ${r[3]} · path ${r[0]} = ${fmt(r[4])}`;
          return (
            <g key={r[0]}>
              {r[1] < 2 && (
                <path
                  d={`M54 ${firstY[r[1]] + 5}V${leafY[i] - 5}H70`}
                  stroke={colours[i % 5]}
                  strokeWidth={active && step >= 2 ? 3 : 1}
                  fill="none"
                />
              )}
              <T x={r[1] < 2 ? 76 : 44} y={leafY[i]} size={14} fill={colours[i % 5]}>
                {text}
              </T>
              {active && step === 3 && (
                <rect
                  x={70}
                  y={leafY[i] - 17}
                  width={266}
                  height={24}
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                />
              )}
            </g>
          );
        })}
      </>
    ),
  };
}
export function GreedyTree() {
  const [mode, setMode] = useState('greedy'),
    [step, setStep] = useState(3);
  return (
    <Figure id="D05" label="Greedy and globally best paths">
      <Drawing
        label="Complete probability tree with all six completed paths"
        wide={treeWide(mode, step)}
        narrow={treeNarrow(mode, step)}
      />
      <Controls
        reset={() => {
          setMode('greedy');
          setStep(3);
        }}
      >
        <Select
          label="Highlighted route"
          value={mode}
          onChange={setMode}
          options={[
            ['greedy', 'Local greedy'],
            ['best', 'Best path'],
          ]}
        />
        <Slider label="Trace depth" min={1} max={3} step={1} value={step} onChange={setStep} />
      </Controls>
      <Readout>
        Greedy A→X→EOS: 0.6 × 0.45 = 0.27. Best B→X→EOS: 0.35 × 0.9 = 0.315. All six terminal masses
        sum to 1; the tree is a constructed exact oracle.
      </Readout>
    </Figure>
  );
}
export function TemperatureColumns() {
  const [t, setT] = useState(1),
    [preset, setPreset] = useState('base'),
    [mode, setMode] = useState('sample');
  const p = preset === 'base' ? base : tied;
  return (
    <Figure id="D06" label="Temperature and fixed candidate identities">
      <p className="decoding-legend">
        Fixed temperatures, aligned by candidate: in each group the bars are T = 0.5, 1 and 2.
      </p>
      <SeriesBars
        label="The same five candidates at temperatures 0.5, 1 and 2"
        names={tokens}
        series={[0.5, 1, 2].map((temp, k) => ({
          tag: `T ${temp}`,
          values: temperature(p, temp),
          opacity: [0.95, 0.65, 0.4][k],
        }))}
      />
      <Controls
        reset={() => {
          setT(1);
          setPreset('base');
          setMode('sample');
        }}
      >
        <Select
          label="Maximum"
          value={preset}
          onChange={setPreset}
          options={[
            ['base', 'Unique'],
            ['tied', 'Two tied maxima'],
          ]}
        />
        <Select
          label="Decision"
          value={mode}
          onChange={setMode}
          options={[
            ['sample', 'Sample'],
            ['greedy', 'Greedy'],
          ]}
        />
        <Slider
          label="Temperature"
          min={0.1}
          max={3}
          step={0.1}
          value={t}
          onChange={setT}
          disabled={mode === 'greedy'}
        />
      </Controls>
      <Bars
        p={mode === 'sample' ? temperature(p, t) : p.map((_, i) => (i === 0 ? 1 : 0))}
        label={mode === 'sample' ? `Current T = ${t}` : 'Greedy decision q'}
      />
      <Readout>
        {mode === 'greedy'
          ? 'Positive rescaling cannot change the argmax; temperature is inactive. Smallest-ID tie rule chooses door.'
          : `Door/window odds = ${fmt(temperature(p, t)[0] / temperature(p, t)[1])}. Candidate ranking stays the same.`}
      </Readout>
    </Figure>
  );
}
export function EntropyCurve() {
  const [t, setT] = useState(1),
    [preset, setPreset] = useState('base');
  const p = preset === 'base' ? base : tied;
  const result = entropyDerivative(p, t);
  const points = Array.from({ length: 100 }, (_, i) => {
    const temp = 0.03 + i * 0.03;
    return [temp, entropyDerivative(p, temp).entropy];
  });
  return (
    <Figure id="D07" label="Entropy versus positive temperature">
      <AxisPlot
        points={points}
        xmax={3}
        ymax={Math.log(5)}
        xlabel="temperature T"
        ylabel="entropy H, nats"
        marker={[t, result.entropy]}
      />
      <Controls
        reset={() => {
          setT(1);
          setPreset('base');
        }}
      >
        <Slider label="Temperature" min={0.1} max={3} step={0.1} value={t} onChange={setT} />
        <Select
          label="Maximum"
          value={preset}
          onChange={setPreset}
          options={[
            ['base', 'Unique'],
            ['tied', 'Two tied maxima'],
          ]}
        />
      </Controls>
      <Bars p={temperature(p, t)} label="Current q" />
      <Readout>
        Marked point: T = {t}, H = {fmt(result.entropy, 4)} nats. Variance of logits:{' '}
        {fmt(result.variance)}; dH/dT = {fmt(result.derivative)} ≥ 0. As T→0, H→
        {preset === 'base' ? '0' : 'log 2 ≈ 0.693147'} nats. These logits stay fixed along the
        curve.
      </Readout>
    </Figure>
  );
}
