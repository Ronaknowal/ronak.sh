/* Static drawings for Randomized Algorithms, Sampling & Error Guarantees.
   Vocabulary (docs/teaching/algorithms-data-structures/visual-vocabulary.md):
   - A cell is a charcoal box with a sand outline. Fixed or impossible cells are dashed and dimmed;
     emitted output (a finished permutation, an accepted draw) has a light neutral fill.
   - Amber marks the event or step being examined; amber dashed lines are moves and checkpoints.
   - Records A, B, C and D carry identity hues blue, rose, violet and cream wherever they appear.
   - Probabilities sit on the branch or lane they belong to.
   No green or olive. SVG viewBoxes are at most 340 units wide and scale with the column; text is
   13 viewBox units or larger, set by explicit classes. */
import './randomized-algorithm-labs.css';

export const W = 340;
/** An SVG grows with the reader's text size until the column limits it. */
export const fit = width => ({ maxWidth: `${(width / 15).toFixed(2)}em` });
export const hues = ['blue', 'rose', 'violet', 'cream'];

/** A row of square cells. states: '' | 'current' | 'fixed' | 'out' | 'bad'. */
export function CellRow({ x, y, values, width = 30, height = 28, step = width + 4, states = [], textClass = 'ra-t16', index = false }) {
  return <g>
    {values.map((value, position) => {
      const state = states[position] || '';
      const left = x + position * step;
      return <g key={position}>
        <rect x={left} y={y} width={width} height={height} rx="2" className={`ra-cell ${state ? `is-${state}` : ''}`} />
        {index && <text x={left + 5} y={y + 13} className="ra-t13 ra-faint">{position}</text>}
        <text x={left + width / 2} y={y + height / 2 + (index ? 8 : 5.5)} className={`${textClass} ra-mid ra-mono ${state === 'fixed' ? 'is-fixed-text' : state === 'out' ? 'is-out-text' : 'ra-strong'}`}>{value}</text>
      </g>;
    })}
  </g>;
}

function BitTree({ copied }) {
  const title = copied ? 'One fair bit, copied' : 'Two independent fair bits';
  const middles = [[90, '0'], [250, '1']];
  const leaves = [[45, 0, '00'], [135, 0, '01'], [205, 1, '10'], [295, 1, '11']];
  const possible = bits => !copied || bits[0] === bits[1];
  const leafProbability = bits => copied ? (possible(bits) ? '1/2' : '0') : '1/4';
  const branchLabel = bits => copied ? (possible(bits) ? '1' : '0') : '1/2';
  return <svg className="ra-svg" viewBox={`0 0 ${W} 192`} style={fit(W)} role="img" aria-label={copied ? 'Tree for one fair bit used twice: only 00 and 11 are possible, each with probability one half.' : 'Tree for two independent fair bits: four leaves 00, 01, 10 and 11, each with probability one quarter; 01, 10 and 11 form the event at least one 1.'}>
    <text x="0" y="15" className="ra-t14 ra-strong">{title}</text>
    {middles.map(([x], side) => <g key={x}>
      <line x1="170" y1="40" x2={x} y2="78" className="ra-edge" />
      <text x={side ? 226 : 114} y="62" className={`ra-t13 ${side ? '' : 'ra-end'}`}>1/2</text>
    </g>)}
    {leaves.map(([x, parent, bits]) => {
      const middle = middles[parent][0];
      const left = x < middle;
      return <g key={bits}>
        <line x1={middle} y1="106" x2={x} y2="137" className={`ra-edge ${possible(bits) ? '' : 'is-impossible'}`} />
        <text x={left ? middle - 31 : middle + 31} y="124" className={`ra-t13 ${left ? 'ra-end' : ''} ${possible(bits) ? '' : 'ra-faint'}`}>{branchLabel(bits)}</text>
        <rect x={x - 22} y="137" width="44" height="26" rx="3" className={`ra-leaf ${!possible(bits) ? 'is-impossible' : bits.includes('1') ? 'is-event' : ''}`} />
        <text x={x} y="155" className={`ra-t14 ra-mid ra-mono ${possible(bits) ? 'ra-strong' : 'ra-faint'}`}>{bits}</text>
        <text x={x} y="183" className={`ra-t13 ra-mid ${possible(bits) ? 'ra-dim' : 'ra-faint'}`}>{leafProbability(bits)}</text>
      </g>;
    })}
    <circle cx="170" cy="36" r="5" className="ra-dot" />
    {middles.map(([x, bit]) => <g key={bit}>
      <circle cx={x} cy="92" r="14" className="ra-node" />
      <text x={x} y="97" className="ra-t14 ra-mid ra-mono ra-strong">{bit}</text>
    </g>)}
  </svg>;
}

export function ProbabilityTreeFigure() {
  return <figure className="random-figure" data-figure="probability-tree">
    <div className="ra-panels"><BitTree copied={false} /><BitTree copied /></div>
    <figcaption>Each path multiplies the probabilities on its branches. In the independent tree every leaf has 1/2 × 1/2 = 1/4, and the amber leaves form the event “at least one 1”: 3/4. In the copied-bit tree the second branch is certain once the first bit is known, so 01 and 10 are impossible, and “at least one 1” has probability 1/2. Each bit alone is still fair in both trees.</figcaption>
  </figure>;
}

export function RetryChainFigure() {
  const tails = [1, 4, 16, 64, 256];
  return <figure className="random-figure" data-figure="retry-chain">
    <svg className="ra-svg" viewBox={`0 0 ${W} 250`} style={fit(W)} role="img" aria-label="Rejection sampling as a chain of attempts: each attempt accepts with probability 6/8 and retries with probability 2/8; below, the chance of needing more than r attempts is 1, 1/4, 1/16, 1/64 and 1/256 for r from 0 to 4.">
      {[42, 150, 258].map((x, attempt) => <g key={x}>
        <rect x={x - 38} y="22" width="76" height="30" rx="3" className="ra-cell" />
        <text x={x} y="42" className="ra-t13 ra-mid">attempt {attempt + 1}</text>
        <line x1={x} y1="52" x2={x} y2="86" className="ra-edge" markerEnd="url(#ra-retry-arrow)" />
        <text x={x + 6} y="74" className="ra-t13">6/8</text>
        <line x1={x + 40} y1="37" x2={x + 66} y2="37" className="ra-edge" markerEnd="url(#ra-retry-arrow)" />
        <text x={x + 54} y="16" className="ra-t13 ra-mid ra-dim">2/8</text>
      </g>)}
      <text x="334" y="42" className="ra-t14 ra-mid">…</text>
      <rect x="4" y="90" width="292" height="28" rx="3" className="ra-accept" />
      <text x="150" y="109" className="ra-t13 ra-mid ra-dark ra-strong">accepted: output 0, 1 or 2, each 1/3</text>
      <text x="0" y="148" className="ra-t13 ra-strong">P(more than r attempts)</text>
      {tails.map((denominator, r) => {
        const y = 158 + r * 18;
        const width = Math.max(1, 200 / denominator);
        return <g key={r}>
          <text x="0" y={y + 12} className="ra-t13 ra-dim">r = {r}</text>
          <rect x="52" y={y + 2} width={width} height="12" className="ra-bar" />
          <text x={52 + width + 6} y={y + 12} className="ra-t13">{denominator === 1 ? '1' : `1/${denominator}`}</text>
        </g>;
      })}
      <defs><marker id="ra-retry-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8a7d63" /></marker></defs>
    </svg>
    <figcaption>For three outputs from eight raw values, raw 6 and 7 are rejected. Each attempt accepts with probability 6/8 and otherwise starts a fresh attempt that is the same experiment, so the chance of still waiting after r attempts is (2/8)<sup>r</sup>. It shrinks fast but never reaches zero.</figcaption>
  </figure>;
}

export function FisherYatesTreeFigure() {
  const root = ['A', 'B', 'C'];
  const middle = [[58, ['C', 'B', 'A'], 'j = 0'], [170, ['A', 'C', 'B'], 'j = 1'], [282, ['A', 'B', 'C'], 'j = 2']];
  const leaves = [[30, 0, ['B', 'C', 'A'], '0'], [86, 0, ['C', 'B', 'A'], '1'], [142, 1, ['C', 'A', 'B'], '0'], [198, 1, ['A', 'C', 'B'], '1'], [254, 2, ['B', 'A', 'C'], '0'], [310, 2, ['A', 'B', 'C'], '1']];
  return <figure className="random-figure" data-figure="fisher-yates-tree">
    <svg className="ra-svg" viewBox={`0 0 ${W} 196`} style={fit(W)} role="img" aria-label="Fisher–Yates choice tree for ABC: three choices for position 2, then two for position 1, giving six leaves BCA, CBA, CAB, ACB, BAC and ABC, each with probability one sixth.">
      {middle.map(([x, , label], index) => <g key={x}>
        <line x1="170" y1="32" x2={x} y2="76" className="ra-edge" />
        <text x={index === 0 ? 104 : index === 1 ? 176 : 236} y={index === 1 ? 58 : 50} className={`ra-t13 ${index === 0 ? 'ra-end' : ''}`}>{label}</text>
      </g>)}
      {leaves.map(([x, parent, , label]) => {
        const from = middle[parent][0];
        const left = x < from;
        return <g key={x}>
          <line x1={from} y1="100" x2={x} y2="146" className="ra-edge" />
          <text x={left ? from - 22 : from + 22} y="126" className={`ra-t13 ${left ? 'ra-end' : ''}`}>{label}</text>
        </g>;
      })}
      <CellRow x={143} y={8} values={root} width={18} height={24} step={18} textClass="ra-t14" />
      {middle.map(([x, values]) => <CellRow key={x} x={x - 27} y={76} values={values} width={18} height={24} step={18} textClass="ra-t14" states={['', '', 'fixed']} />)}
      {leaves.map(([x, , values]) => <g key={x}>
        <CellRow x={x - 24} y={146} values={values} width={16} height={24} step={16} textClass="ra-t14" states={['out', 'out', 'out']} />
        <text x={x} y="186" className="ra-t13 ra-mid ra-dim">1/6</text>
      </g>)}
    </svg>
    <figcaption>Fisher–Yates on ABC. The first draw j chooses which item moves into position 2 (three branches); the second chooses position 1’s item from the two that remain (two branches, labelled 0 and 1). Dashed cells are fixed and never drawn from again. The 3 × 2 = 6 paths end at six different permutations, each with probability 1/3 × 1/2 = 1/6.</figcaption>
  </figure>;
}

export function ReservoirLanesFigure() {
  const columns = [60, 145, 230, 315];
  const running = ['1', '1/2', '1/3', '1/4'];
  const factors = ['×1/2', '×2/3', '×3/4'];
  return <figure className="random-figure" data-figure="reservoir-lanes">
    <svg className="ra-svg" viewBox={`0 0 ${W} 212`} style={fit(W)} role="img" aria-label="One-slot reservoir over four arrivals. Record A starts at probability 1 and is multiplied by 1/2, 2/3 and 3/4; B enters at 1/2; C enters at 1/3; D enters at 1/4. Every record ends at 1/4.">
      {columns.map((x, t) => <g key={x}>
        <text x={x} y="16" className="ra-t13 ra-mid ra-dim">t = {t + 1}</text>
      </g>)}
      {'ABCD'.split('').map((record, lane) => {
        const y = 52 + lane * 44;
        const hue = hues[lane];
        return <g key={record}>
          <text x="10" y={y + 5} className={`ra-t16 ra-mid ra-strong ra-hue-text-${hue}`}>{record}</text>
          {lane < 3 && <line x1={columns[lane]} y1={y} x2={columns[3]} y2={y} className={`ra-lane ra-hue-${hue}`} />}
          {columns.slice(lane).map((x, offset) => {
            const t = lane + offset;
            return <g key={x}>
              {offset === 0 ? <circle cx={x} cy={y} r="6" className={`ra-ring ra-hue-${hue}`} style={{ fill: '#12110e' }} /> : <circle cx={x} cy={y} r="5" className={`ra-hue-${hue}`} />}
              <text x={x} y={y + 20} className="ra-t13 ra-mid">{running[t]}</text>
              {offset > 0 && <text x={(x + columns[t - 1]) / 2} y={y - 7} className="ra-t13 ra-mid ra-dim">{factors[t - 1]}</text>}
            </g>;
          })}
        </g>;
      })}
    </svg>
    <figcaption>One slot, four records. A ring marks each record’s arrival, where it enters with probability 1/t; each later step multiplies by the survival factor (t−1)/t. At every time t all records seen so far share probability 1/t, so every lane ends at 1/4: later arrivals start lower but face fewer replacements.</figcaption>
  </figure>;
}

function PairPanel({ x0, flip }) {
  const at = { A: [x0 + 35, 52], B: [x0 + 130, 52], C: [x0 + 130, 142], D: [x0 + 35, 142] };
  const pairs = ['AB', 'AC', 'AD', 'BC', 'BD', 'CD'];
  const heavy = pair => pair === 'AB' || pair === 'CD';
  return <g>
    <text x={x0 + 82} y="16" className="ra-t13 ra-mid ra-strong">{flip ? 'pair-flip scheme' : 'Algorithm R, k = 2'}</text>
    {pairs.map(pair => {
      const [a, b] = [at[pair[0]], at[pair[1]]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ux, uy] = [(b[0] - a[0]) / length * 15, (b[1] - a[1]) / length * 15];
      return <line key={pair} x1={a[0] + ux} y1={a[1] + uy} x2={b[0] - ux} y2={b[1] - uy} className={`ra-edge ${flip ? (heavy(pair) ? 'is-heavy' : 'is-impossible') : 'is-even'}`} />;
    })}
    {flip && <><text x={x0 + 82} y="44" className="ra-t13 ra-mid ra-amber">1/2</text><text x={x0 + 82} y="160" className="ra-t13 ra-mid ra-amber">1/2</text></>}
    {'ABCD'.split('').map((record, index) => <g key={record}>
      <circle cx={at[record][0]} cy={at[record][1]} r="13" className={`ra-vertex ra-hue-${hues[index]}`} style={{ fill: '#1c1a16' }} />
      <text x={at[record][0]} y={at[record][1] + 5} className={`ra-t14 ra-mid ra-strong ra-hue-text-${hues[index]}`}>{record}</text>
    </g>)}
    <text x={x0 + 82} y="186" className="ra-t13 ra-mid">{flip ? 'other four pairs: 0' : 'each pair: 1/6'}</text>
    <text x={x0 + 82} y="204" className="ra-t13 ra-mid ra-dim">each letter: 1/2</text>
  </g>;
}

export function SubsetCounterexampleFigure() {
  return <figure className="random-figure" data-figure="subset-counterexample">
    <svg className="ra-svg" viewBox={`0 0 ${W} 210`} style={fit(W)} role="img" aria-label="Six possible pairs of A, B, C and D drawn as the edges between four records. The pair-flip scheme puts probability 1/2 on AB and on CD and 0 on the other four pairs. Algorithm R gives every pair 1/6. In both, every record appears with probability 1/2.">
      <PairPanel x0={0} flip />
      <PairPanel x0={175} flip={false} />
    </svg>
    <figcaption>Each line is one of the six possible pairs from A, B, C and D. The pair-flip scheme keeps AB or CD with probability 1/2 each, so every record still appears with probability 1/2, yet AC, AD, BC and BD never appear. A uniform two-item sample must give all six pairs 1/6, as Algorithm R does.</figcaption>
  </figure>;
}

export function RepeatedProbeFigure() {
  const groups = [1, 2, 3, 4];
  const top = 40, bottom = 150;
  const y = probability => bottom - probability / 0.5 * (bottom - top);
  return <figure className="random-figure" data-figure="repeated-probes">
    <svg className="ra-svg" viewBox={`0 0 ${W} 214`} style={fit(W)} role="img" aria-label="Chance that the cancelling wrong claim passes every test: with fresh independent probes 1/2, 1/4, 1/8 and 1/16 for one to four tests; with one reused vector 1/2 every time.">
      <text x="0" y="14" className="ra-t13 ra-strong">chance a fixed wrong claim passes every test</text>
      <line x1="30" y1={bottom} x2="330" y2={bottom} className="ra-axis" />
      {groups.map((tests, index) => {
        const centre = 70 + index * 70;
        const fresh = 0.5 ** tests;
        return <g key={tests}>
          <rect x={centre - 31} y={y(fresh)} width="26" height={bottom - y(fresh)} className="ra-bar" />
          <rect x={centre + 5} y={y(0.5)} width="26" height={bottom - y(0.5)} className="ra-bar is-reused" />
          <text x={centre - 18} y={y(fresh) - 5} className="ra-t13 ra-mid">1/{2 ** tests}</text>
          <text x={centre + 18} y={y(0.5) - 5} className="ra-t13 ra-mid ra-dim">1/2</text>
          <text x={centre} y="168" className="ra-t13 ra-mid ra-dim">{tests} {tests === 1 ? 'test' : 'tests'}</text>
        </g>;
      })}
      <rect x="30" y="180" width="14" height="12" className="ra-bar" /><text x="50" y="191" className="ra-t13">fresh independent probes</text>
      <rect x="30" y="198" width="14" height="12" className="ra-bar is-reused" /><text x="50" y="209" className="ra-t13">one vector reused</text>
    </svg>
    <figcaption>The claim is the one whose first-row errors cancel for [1, 1]; one uniform binary probe misses it with probability 1/2. Fresh independent probes multiply the miss chances. Reusing one vector repeats the same evidence, so the miss chance stays 1/2.</figcaption>
  </figure>;
}

export function ReplayFigure() {
  const draws = [8, 6, 4, 5, 4, 2];
  const x0 = 18, step = 52, width = 46;
  const rows = [['order P, Q, P, Q, P, Q', 'PQPQPQ'], ['order P, P, P, Q, Q, Q', 'PPPQQQ']];
  const checkpoint = x0 + 3 * step - 3;
  return <figure className="random-figure" data-figure="replay-state">
    <svg className="ra-svg" viewBox={`0 0 ${W} 228`} style={fit(W)} role="img" aria-label="One Random(17) stream of six draws, 8, 6, 4, 5, 4, 2, shared by tasks P and Q. In alternating order P receives 8, 4, 4; when P makes its three calls first it receives 8, 6, 4. A checkpoint after the third draw resumes at 5. A new Random(17) on every call returns 8 each time.">
      <text x="0" y="14" className="ra-t13 ra-strong">one stream: Random(17).randrange(10)</text>
      <CellRow x={x0} y={22} values={draws} width={width} height={28} step={step} />
      {rows.map(([label, owners], row) => {
        const y = 72 + row * 54;
        return <g key={label}>
          <text x="0" y={y} className="ra-t13 ra-dim">{label}</text>
          <CellRow x={x0} y={y + 8} values={owners.split('')} width={width} height={24} step={step} textClass="ra-t14" states={owners.split('').map(owner => owner === 'P' ? 'out' : '')} />
        </g>;
      })}
      <line x1={checkpoint} y1="18" x2={checkpoint} y2="162" className="ra-check" />
      <text x={checkpoint + 4} y="176" className="ra-t13 ra-amber">checkpoint</text>
      <text x="0" y="190" className="ra-t13 ra-dim">new Random(17) on every call</text>
      <CellRow x={x0} y={196} values={draws.map(() => 8)} width={width} height={28} step={step} states={draws.map(() => 'fixed')} />
    </svg>
    <figcaption>Six draws from one Python 3.12 generator, shared by tasks P (light cells) and Q. The seed is the same in both orders, yet task P receives 8, 4, 4 when the tasks alternate and 8, 6, 4 when it makes its three calls first. The dashed line is a saved state: restoring it resumes at the fourth draw, 5. Building a new Random(17) for every call returns the first draw, 8, every time.</figcaption>
  </figure>;
}
