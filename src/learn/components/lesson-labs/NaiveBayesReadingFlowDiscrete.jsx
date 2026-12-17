import { ClassRoutes, DataRolePorts } from './NaiveBayesReadingFlowAnatomy.jsx';
import { useState } from 'react';
import { tokenEvidenceState, presenceEvidenceState, normalizeNaiveBayesScores } from '../../data/naive-bayes-models.js';
import { words, wordColors, classColors, classCounts, sum, vector, alphaValue, countLaw, simplex, simplexContours, categorical } from '../../data/naive-bayes-reading-flow-models.js';
import { Figure, Svg, Text, Lines, Arrow, Mark, ClassLegend, Table, Result, Probability, Field, Choice, Controls, useDraft, num, f } from './NaiveBayesReadingFlowElements.jsx';
const column = j => 130 + j * 68;
export function Representation() {
  return <Figure title="Token positions become indexed measurements" caption="The two free positions share one column. Position, count and presence answer different questions.">
    <Svg height={270} label="Three tokens mapping to five count and presence columns">
      {['free', 'free', 'money'].map((w, i) => <g key={i}>
        <Text x={110 + i * 110} y={24} anchor="middle">position {i + 1}</Text>
        <rect x={65 + i * 110} y={36} width={90} height={42} fill="none" stroke={wordColors[words.indexOf(w)]} />
        <Text x={110 + i * 110} y={63} anchor="middle" color={wordColors[words.indexOf(w)]}>
          {w}
        </Text>
        <Arrow x1={110 + i * 110} y1={82} x2={column(words.indexOf(w))} y2={150} color={wordColors[words.indexOf(w)]} />
      </g>)}
      {words.map((w, j) => <g key={w}>
        <Text x={column(j)} y={172} anchor="middle" color={wordColors[j]}>
          {w}
        </Text>
        <Text x={column(j)} y={212} anchor="middle">
          {[2, 1, 0, 0, 0][j]}
        </Text>
        <Text x={column(j)} y={252} anchor="middle">
          {[1, 1, 0, 0, 0][j]}
        </Text>
      </g>)}
      <Text x={12} y={212}>count</Text>
      <Text x={12} y={252}>presence</Text>
    </Svg>
  </Figure>;
}
export function TwoRoutes() {
  return <Figure title="A separating score or a class generation model" caption="The plane is illustrative; section 3 builds the fitted table from token counts. Each class column sums to 1, and word labels stay attached to their rows. Joint class likelihood, conditional logistic loss and an SVM margin are different fitting objectives.">
    <ClassRoutes />
    <ClassLegend />
  </Figure>;
}
export function DataRoles() {
  return <Figure title="Only labelled training rows teach this table" caption="Records are symbolic. Validation and test inspect the frozen workflow; a new query arrives with an empty target slot. Symbols denote fitted values, and a later row looks up θ by the same feature index.">
    <DataRolePorts />
  </Figure>;
}
export function ConditionalGraph() {
  const factors = [['.2', '.8', '.2'], ['.8', '.2', '.8']];
  return <Figure title="The class is shared; features are independent given that class" caption="Edges specify a probability factorization, not a claim that the class causes a word. With equal priors the posterior is .032 : .128 = .2 : .8.">
    <Svg height={400} label="Class parent and three presence observations, drawn once for each class">
      {[0, 1].map(c => {
        const y = c * 200;
        return <g key={c}>
          <ellipse cx={220} cy={y + 34} rx={70} ry={24} fill="none" stroke={classColors[c]} />
          <Text x={220} y={y + 40} anchor="middle" color={classColors[c]}>class {c}</Text>
          {['free = 1', 'money = 0', 'win = 1'].map((w, j) => <g key={w}>
            <Arrow x1={220} y1={y + 58} x2={80 + j * 140} y2={y + 82} />
            <ellipse cx={80 + j * 140} cy={y + 110} rx={62} ry={26} fill="none" stroke={wordColors[j]} />
            <Text x={80 + j * 140} y={y + 116} anchor="middle" color={wordColors[j]}>
              {w}
            </Text>
            <Text x={80 + j * 140} y={y + 158} anchor="middle">P = {factors[c][j]}</Text>
          </g>)}
          <Text x={220} y={y + 186} anchor="middle">
            {c === 0 ? 'likelihood .2 × .8 × .2 = .032' : 'likelihood .8 × .2 × .8 = .128'}
          </Text>
        </g>;
      })}
    </Svg>
    <Probability values={[.2, .8]} />
  </Figure>;
}
export function PoolingAreas() {
  return <Figure title="Independent inside each class; dependent after pooling" caption="Each square is one conditional probability unit. Both classes have equal pooling weight.">
    <Svg height={450} label="Equal-unit conditional intersection areas compared with pooled marginal multiplication">
      {[.2, .8].map((p, c) => <g key={c}>
        <Text x={12 + c * 220} y={22} color={classColors[c]}>class {c}</Text>
        <Text x={12 + c * 220} y={44}>P(A) = P(B) = {p}</Text>
        <rect x={12 + c * 220} y={58} width={150} height={150} fill="none" stroke="#aaa" />
        <rect x={12 + c * 220} y={58} width={150 * p} height={150} fill={classColors[c]} opacity={.18} />
        <rect x={12 + c * 220} y={58} width={150} height={150 * p} fill={classColors[c]} opacity={.18} />
        <rect x={12 + c * 220} y={58} width={150 * p} height={150 * p} fill={classColors[c]} opacity={.7} />
        <Text x={12 + c * 220} y={232}>intersection {f(p * p, 2)}</Text>
      </g>)}
      <Text x={12} y={276}>pooled intersection</Text>
      <rect x={12} y={290} width={150} height={150 * .34} fill="#c4c4ca" />
      <rect x={12} y={290} width={150} height={150} fill="none" stroke="#aaa" />
      <Lines x={180} y={312} lines={['½(.04 + .64) = .34', 'P(A)P(B) = .5 × .5 = .25', '.25 ≠ .34', 'square area = 1']} gap={28} />
    </Svg>
  </Figure>;
}
export function BayesAreas() {
  const priors = [1 / 3, 2 / 3],
    weights = [1 / 21, 8 / 33],
    total = sum(weights);
  return <Figure title="Keep joint mass before dividing by its shared total" caption="Each faint prior strip uses one common unit width; the evidence keeps only the solid fraction of that strip.">
    <Svg height={280} label="Prior times conditional likelihood joint mass and normalized posterior">
      {priors.map((p, c) => <g key={c}>
        <Text x={12} y={40 + c * 80} color={classColors[c]}>class {c}</Text>
        <rect x={90} y={20 + c * 80} width={p * 330} height={28} fill={classColors[c]} opacity={.25} />
        <rect x={90} y={20 + c * 80} width={weights[c] * 330} height={28} fill={classColors[c]} />
        <Text x={90} y={72 + c * 80}>{c ? '2/3 × 4/11 = 8/33' : '1/3 × 1/7 = 1/21'}</Text>
      </g>)}
      <Text x={12} y={190}>shared evidence 1/21 + 8/33 = 67/231</Text>
      <rect x={90} y={204} width={330 * weights[0] / total} height={27} fill={classColors[0]} />
      <rect x={90 + 330 * weights[0] / total} y={204} width={330 * weights[1] / total} height={27} fill={classColors[1]} />
      <Text x={12} y={222}>divide</Text>
      <Text x={90} y={262}>posterior widths 11/67 and 56/67; sum 1</Text>
    </Svg>
    <Probability values={weights.map(x => x / total)} />
  </Figure>;
}
export function Normalization() {
  const m = useDraft({
    s: '-1001, -1000'
  }, d => {
    const input = vector(d.s, {
      minLength: 1,
      maxLength: 20,
      low: -Number.MAX_VALUE,
      high: Number.MAX_VALUE,
      infinity: true
    });
    return {
      input,
      ...normalizeNaiveBayesScores(input)
    };
  });
  const v = m.value,
    maximum = Math.max(...v.input),
    supported = maximum !== -Infinity,
    shifted = v.input.map(x => x - maximum);
  return <Figure title="Shift before exponentiating" caption="Subtract the same finite maximum from every score. When every score is −∞ there is no finite maximum and no posterior; a uniform answer would invent a different model.">
    <Svg height={24 + v.input.length * 58} label="Each score shifts, exponentiates, sums and divides">
      {v.input.map((s, c) => {
        const y = 30 + c * 58;
        return <g key={c}>
          <Text x={12} y={y}>c{c}</Text>
          <Text x={44} y={y}>score {f(s)}</Text>
          <Arrow x1={192} y1={y - 5} x2={214} y2={y - 5} />
          <Text x={220} y={y}>shift {supported ? f(shifted[c]) : '—'}</Text>
          <Text x={44} y={y + 24}>exp {supported ? f(Math.exp(shifted[c])) : '—'}</Text>
          <Arrow x1={192} y1={y + 19} x2={214} y2={y + 19} />
          <Text x={220} y={y + 24}>÷ sum = {v.probabilities ? f(v.probabilities[c]) : '—'}</Text>
        </g>;
      })}
    </Svg>
    <Controls model={m}>
      <Field label="Class score vector" value={m.draft.s} onChange={x => m.edit('s', x)} vector help="1–20 finite scores or -inf" />
    </Controls>
    <Result>
      <p>{supported ? <>Maximum {f(maximum)}; shifted exponential sum {f(sum(shifted.map(Math.exp)))}. Log normalizer {f(v.logNormalizer)}.</> : 'Every score is −∞: no finite maximum, no normalizer and no posterior.'}</p>
    </Result>
  </Figure>;
}
function logOddsTicks(limit) {
  const step = [.5, 1, 2, 5, 10, 20, 50, 100].find(s => limit / s <= 2.5) || 200;
  const ticks = [];
  for (let k = -Math.floor(limit / step); k <= Math.floor(limit / step); k++) ticks.push(k * step);
  return ticks;
}
export function OddsBars({
  staticOnly = false
}) {
  const m = useDraft({
    text: 'free meeting',
    alpha: '1',
    prior: String(2 / 3)
  }, d => tokenEvidenceState(d.text, num(d.alpha), num(d.prior)));
  const [step, setStep] = useState(null),
    v = m.value;
  const count = step === null ? v.frames.length - 1 : Math.min(step, v.frames.length - 1),
    frame = v.frames[count];
  const contributions = staticOnly ? [{
    word: 'prior',
    value: Math.log(2)
  }, {
    word: 'free',
    value: Math.log(28 / 11)
  }, {
    word: 'meeting',
    value: Math.log(7 / 22)
  }] : [{
    word: 'prior',
    value: Math.log(v.spamPrior / (1 - v.spamPrior))
  }, ...v.knownTokens.slice(0, count).map(word => ({
    word,
    value: Math.log(v.parameters.probabilities[1][words.indexOf(word)] / v.parameters.probabilities[0][words.indexOf(word)])
  }))];
  const finiteBars = contributions.filter(x => Number.isFinite(x.value)),
    limit = Math.max(1, ...finiteBars.map(x => Math.abs(x.value))),
    scale = 120 / limit,
    zero = 300,
    axisY = 30 + contributions.length * 44;
  return <Figure title={staticOnly ? 'Three contributions make one log-odds comparison' : 'Trace a message through named word evidence'} caption="Word hue identifies the factor. Bar direction and signed length carry evidence on one log-odds axis; positive values favour spam.">
    <Svg height={axisY + 58} label="Signed log odds contributions on a common log-odds axis">
      <line x1={zero} y1={10} x2={zero} y2={axisY} stroke="white" />
      {contributions.map((item, j) => {
        const y = 36 + j * 44;
        const color = wordColors[words.indexOf(item.word)] || '#ddd';
        return <g key={j}>
          <Text x={12} y={y} color={color}>
            {item.word}
          </Text>
          <Text x={92} y={y}>
            {f(item.value)}
          </Text>
          {Number.isFinite(item.value) ? <rect x={Math.min(zero, zero + scale * item.value)} y={y - 17} width={Math.abs(scale * item.value)} height={24} fill={wordColors[words.indexOf(item.word)] || '#aaa'} /> : <Arrow x1={zero} y1={y - 5} x2={item.value > 0 ? 430 : 172} y2={y - 5} color={color} dashed />}
        </g>;
      })}
      <line x1={zero - 125} y1={axisY} x2={zero + 125} y2={axisY} stroke="#bbb" />
      {logOddsTicks(limit).map(t => <g key={t}>
        <line x1={zero + t * scale} y1={axisY} x2={zero + t * scale} y2={axisY + 5} stroke="#bbb" />
        <Text x={zero + t * scale} y={axisY + 23} anchor="middle">{f(t, 2)}</Text>
      </g>)}
      <Text x={12} y={axisY + 23}>log odds</Text>
      <Text x={12} y={axisY + 50}>← favours ham · favours spam →</Text>
    </Svg>
    {!staticOnly && <Controls model={{
      ...m,
      reset: () => {
        m.reset();
        setStep(null);
      }
    }}>
      <Field label="Incoming message" value={m.draft.text} onChange={x => {
        m.edit('text', x);
        setStep(null);
      }} help="≤300 characters and 30 tokens; punctuation ignored" />
      <Field label="Alpha" value={m.draft.alpha} onChange={x => m.edit('alpha', x)} help="0 or 1e-8–10" />
      <Field label="Spam prior" value={m.draft.prior} onChange={x => m.edit('prior', x)} help=".01–.99" />
    </Controls>}
    {staticOnly && <Result>
      <p>Sum log odds {f(Math.log(2) + Math.log(28 / 11) + Math.log(7 / 22))}; posterior spam {f(v.final.probabilities[1])}.</p>
    </Result>}
    {!staticOnly && <>
      <div className="nb-step">
        <button type="button" disabled={count === 0} onClick={() => setStep(count - 1)}>Step back</button>
        <span>Known-token prefix {count}/{v.knownTokens.length}</span>
        <button type="button" disabled={count === v.frames.length - 1} onClick={() => setStep(count + 1)}>Step forward</button>
      </div>
      <Result>
        <p>Current text: {v.tokens.join(' ') || '(empty)'}. Out-of-vocabulary tokens: {v.unknownTokens.join(', ') || 'none'}.</p>
        <p>Class scores at this prefix: {frame.scores.map(x => f(x)).join(', ')}. Log odds: {f(frame.logOdds)}.</p>
      </Result>
      <Probability values={frame.probabilities} />
      <Table caption="Current class table, one row per word" headers={['word', 'class 0 (ham)', 'class 1 (spam)']} rows={words.map((w, j) => [w, f(v.parameters.probabilities[0][j]), f(v.parameters.probabilities[1][j])])} />
    </>}
  </Figure>;
}
export function ZeroSupport() {
  return <Figure title="A known impossible event differs from an unknown word" caption="With zero smoothing, free meeting is unsupported by both classes. An out-of-vocabulary token has no fitted column at all.">
    <Svg height={292} label="Known zero likelihood route and out-of-vocabulary prior route">
      <Text x={12} y={22}>known words: free meeting (α = 0)</Text>
      <Mark x={20} y={50} c={0} />
      <Text x={36} y={56}>class 0: 0 × 1/2 = 0</Text>
      <Mark x={20} y={84} c={1} />
      <Text x={36} y={90}>class 1: 1/2 × 0 = 0</Text>
      <Arrow x1={120} y1={102} x2={120} y2={126} />
      <rect x={12} y={128} width={300} height={38} fill="none" stroke="#aaa" />
      <Text x={24} y={153}>0 / (0 + 0): no posterior</Text>
      <Text x={12} y={202}>unknown word: turquoise</Text>
      <Arrow x1={120} y1={212} x2={120} y2={236} />
      <rect x={12} y={238} width={300} height={38} fill="none" stroke="#aaa" />
      <Text x={24} y={263}>no column → prior unchanged</Text>
    </Svg>
  </Figure>;
}
export function TokenPools() {
  const docs = [[2, 1, 0, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 1, 1]];
  const x = j => 110 + j * 64;
  const row = (values, y, stroke, key) => <g key={key}>
    {values.map((value, j) => <g key={j}>
      <rect x={x(j)} y={y} width={58} height={36} fill="none" stroke={stroke} />
      <Text x={x(j) + 29} y={y + 24} anchor="middle" color={wordColors[j]}>{value}</Text>
    </g>)}
  </g>;
  return <Figure title="Documents estimate priors; token pools estimate compositions" caption="Two spam documents supply six tokens; one ham document supplies two. Documents and tokens are different denominators.">
    <Svg height={340} label="Document rows added column by column into class token pools">
      {words.map((w, j) => <Text key={w} x={x(j) + 29} y={22} anchor="middle" color={wordColors[j]}>{w}</Text>)}
      {[[0, 40], [1, 82]].map(([i, y]) => <g key={i}>
        <Mark x={20} y={y + 18} c={1} />
        <Text x={34} y={y + 24}>doc {i + 1}</Text>
        {row(docs[i], y, '#757580', i)}
      </g>)}
      <line x1={110} y1={126} x2={424} y2={126} stroke={classColors[1]} strokeWidth={2} />
      <Text x={12} y={158} color={classColors[1]}>spam pool</Text>
      {row(classCounts[1], 134, classColors[1], 'spam')}
      <Text x={110} y={194}>= 6 tokens from 2 documents</Text>
      <Mark x={20} y={234} c={0} />
      <Text x={34} y={240}>doc 3</Text>
      {row(docs[2], 216, '#757580', 'ham-doc')}
      <line x1={110} y1={260} x2={424} y2={260} stroke={classColors[0]} strokeWidth={2} />
      <Text x={12} y={292} color={classColors[0]}>ham pool</Text>
      {row(classCounts[0], 268, classColors[0], 'ham')}
      <Text x={110} y={328}>= 2 tokens from 1 document</Text>
    </Svg>
  </Figure>;
}
export function CountEvent() {
  const m = useDraft({
      x: '1, 1'
    }, d => countLaw(vector(d.x, {
      minLength: 2,
      maxLength: 5,
      low: 0,
      high: 10,
      integer: true
    }))),
    v = m.value;
  const pair = v.counts.length === 2 && v.counts[0] === 1 && v.counts[1] === 1;
  return <Figure title="Many orders can describe one count event" caption="For two words, θ = (.8, .2). Changing the vocabulary size declares a new uniform table rather than silently padding this one.">
    <Svg height={pair ? 280 : 300} label="Ordered draw positions merge into a count event">
      <Text x={12} y={22}>θ = [{v.theta.map(x => f(x)).join(', ')}]</Text>
      <Text x={12} y={46}>N = {v.n}; counts [{v.counts.join(', ')}]</Text>
      {pair ? <>
        {['AB', 'BA'].map((order, j) => <g key={order}>
          {[...order].map((letter, i) => <g key={i}>
            <rect x={12 + i * 60} y={66 + j * 66} width={54} height={40} fill="none" stroke={letter === 'A' ? '#b79cff' : '#78d3ea'} />
            <Text x={39 + i * 60} y={92 + j * 66} anchor="middle" color={letter === 'A' ? '#b79cff' : '#78d3ea'}>
              {letter}
            </Text>
          </g>)}
          <Text x={144} y={92 + j * 66}>ordered mass 4/25</Text>
          <Arrow x1={330 + j * 40} y1={86 + j * 66} x2={330 + j * 40} y2={194} />
        </g>)}
        <rect x={12} y={196} width={416} height={70} fill="none" stroke="#aaa" />
        <Lines x={24} y={224} lines={['one count event [1, 1]', 'mass 4/25 + 4/25 = 8/25 = .32']} gap={26} />
      </> : <>
        <Text x={12} y={92}>one order: ∏ θⱼˣʲ = {f(v.ordered)}</Text>
        <Arrow x1={120} y1={104} x2={120} y2={130} />
        <Text x={12} y={156}>× {v.coefficient} equivalent orders</Text>
        <Arrow x1={120} y1={168} x2={120} y2={194} />
        <Text x={12} y={220}>count mass {f(v.mass)}</Text>
        <Text x={12} y={278}>N! / ∏ xⱼ! = {v.coefficient}; all orders share one product</Text>
      </>}
    </Svg>
    <Controls model={m}>
      <Field label="Count vector" value={m.draft.x} onChange={x => m.edit('x', x)} vector help="2–5 dimensions; integer total ≤10" />
    </Controls>
    <Result>
      <p>N! / ∏ xⱼ! = {v.coefficient}. If N=0, the unique empty order has mass one.</p>
    </Result>
  </Figure>;
}
export function Smoothing() {
  const m = useDraft({
      alpha: '1'
    }, d => alphaValue(num(d.alpha))),
    a = m.value;
  const maximum = 3 + a,
    scale = 180 / Math.max(1, maximum);
  return <Figure title="Separate observed token mass from pseudo-count mass" caption="Solid bars are observed counts; dashed boxes are the α pseudo-count added once to every vocabulary column. Both classes use the same bar scale before each row is normalized.">
    <Svg height={350} label="Observed counts plus alpha segments in each word column">
      {classCounts.map((row, c) => {
        const top = c * 175,
          base = top + 140;
        return <g key={c}>
          <Text x={12} y={top + 20} color={classColors[c]}>class {c}: total {sum(row)} + 5 × {f(a)} = {f(sum(row) + 5 * a)}</Text>
          {row.map((x, j) => <g key={j}>
            <rect x={column(j) - 18} y={base - x * scale / 2} width={36} height={x * scale / 2} fill={wordColors[j]} />
            <rect x={column(j) - 18} y={base - (x + a) * scale / 2} width={36} height={a * scale / 2} fill="none" stroke={wordColors[j]} strokeDasharray="4 3" />
            <Text x={column(j)} y={base - (x + a) * scale / 2 - 6} anchor="middle">{x}</Text>
            <Text x={column(j)} y={base + 22} anchor="middle" color={wordColors[j]}>
              {words[j]}
            </Text>
          </g>)}
          <Text x={12} y={base - 4}>count</Text>
        </g>;
      })}
    </Svg>
    <Controls model={m}>
      <Field label="Alpha per column" value={m.draft.alpha} onChange={x => m.edit('alpha', x)} help="0 or 1e-8–10" />
    </Controls>
    <Table caption="Divide each class column by its own token + pseudo total" headers={['word', 'class 0', 'class 1']} rows={words.map((w, j) => [w, ...classCounts.map(row => f((row[j] + a) / (sum(row) + 5 * a)))])} />
  </Figure>;
}
const simplexSegments = simplexContours();
export function Simplex() {
  const m = useDraft({
      a: '.5',
      b: '.25'
    }, d => simplex(num(d.a), num(d.b))),
    v = m.value;
  const xy = t => [40 + 320 * (t[1] + .5 * t[2]), 330 - 277 * t[2]];
  const point = xy(v.theta);
  const cells = [];
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24 - i; j++) {
    const t = [i / 24, j / 24, 1 - (i + j) / 24];
    const ll = t.some(x => x === 0) ? -Infinity : 2 * Math.log(t[0]) + Math.log(t[1]) + Math.log(t[2]);
    cells.push({
      t,
      ll
    });
  }
  const shade = ll => Math.round(45 + 150 * Math.max(0, 1 + (Number.isFinite(ll) ? ll : -20) / 12));
  return <Figure title="A likelihood lives on a constrained composition triangle" caption="Coordinates sum to one. Brighter neutral dots mark higher log likelihood on one common scale; coloured vertex labels identify words.">
    <Svg height={470} label="Equilateral probability simplex with calculated likelihood field">
      {cells.map(({
        t,
        ll
      }, i) => {
        const [x, y] = xy(t);
        return <circle key={i} cx={x} cy={y} r={3} fill={`rgb(${shade(ll)},${shade(ll)},${shade(ll)})`} />;
      })}
      {simplexSegments.map((segment, i) => {
        const a = xy(segment.points[0]),
          b = xy(segment.points[1]);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#e0e0e0" opacity={.7} />;
      })}
      <path d="M40 330L360 330L200 53Z" fill="none" stroke="#999" />
      {[[[1, 0, 0], 'A'], [[0, 1, 0], 'B'], [[0, 0, 1], 'C']].map(([t, name], j) => {
        const [x, y] = xy(t);
        return <Text key={name} x={x} y={y + (j === 2 ? -10 : 26)} color={wordColors[j]} anchor="middle">{name}: 1</Text>;
      })}
      <circle cx={point[0]} cy={point[1]} r={8} fill="none" stroke="white" strokeWidth={3} />
      <circle cx={xy([.5, .25, .25])[0]} cy={xy([.5, .25, .25])[1]} r={4} fill="#e7c37d" />
      <Lines x={12} y={386} lines={['counts [2, 1, 1]; white ring: current θ', 'gold dot: optimum (.5, .25, .25)', 'brighter: higher log likelihood, −12 to 0', 'isolines at −8, −6, −5 and −4.3']} />
    </Svg>
    <Controls model={m}>
      <Field label="Probability A" value={m.draft.a} onChange={x => m.edit('a', x)} help="0–1" />
      <Field label="Probability B" value={m.draft.b} onChange={x => m.edit('b', x)} help="0–1; A+B≤1" />
    </Controls>
    <Result>
      <p>θ = [{v.theta.map(x => f(x)).join(', ')}]. Log likelihood = {f(v.logLikelihood)}. Count/θ gradient = [{v.gradient.map(x => f(x)).join(', ')}].</p>
      <p>The constrained optimum is (.5,.25,.25); a positive-count zero coordinate gives −∞. The recorded BFGS run reached (.5000000004,<wbr />.2499999999,<wbr />.2499999997) but returned success=False, status 2 (precision loss); its small gradient is not a success flag.</p>
    </Result>
  </Figure>;
}
export function Presence() {
  const m = useDraft({
      x: '1, 0, 0, 0, 0'
    }, d => presenceEvidenceState(vector(d.x, {
      minLength: 5,
      maxLength: 5,
      low: 0,
      high: 20,
      integer: true
    }))),
    v = m.value;
  return <Figure title="Presence keeps an absent factor for every fitted word" caption="Repeat a positive count: its binary event remains one. Empty text still observes every absence.">
    <Svg height={216} label="Count to presence conversion and present or absent word factors">
      {words.map((w, j) => <g key={w}>
        <Text x={50 + j * 85} y={22} color={wordColors[j]} anchor="middle">
          {w}
        </Text>
        <Text x={50 + j * 85} y={60} anchor="middle">count {v.counts[j]}</Text>
        <Arrow x1={50 + j * 85} y1={72} x2={50 + j * 85} y2={100} />
        <Text x={50 + j * 85} y={124} anchor="middle">z = {Number(v.counts[j] > 0)}</Text>
        <Text x={50 + j * 85} y={164} anchor="middle" color={v.counts[j] > 0 ? 'white' : '#aaa'}>
          {v.counts[j] > 0 ? 'φ' : '1 − φ'}
        </Text>
      </g>)}
      <Text x={12} y={204}>every fitted word contributes one factor</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Five word counts" value={m.draft.x} onChange={x => m.edit('x', x)} vector help={<>free,<wbr />money,<wbr />win,<wbr />meeting,<wbr />agenda; integers 0–20</>} />
    </Controls>
    <Table caption="Smoothed presence rates" headers={['word', 'class 0', 'class 1']} rows={words.map((w, j) => [w, f(v.parameters[0][j]), f(v.parameters[1][j])])} />
    <Table caption="Selected log factors, including every observed absence" headers={['word', 'class 0', 'class 1']} rows={[...words.map((w, j) => [w, f(v.terms[0][j]), f(v.terms[1][j])]), ['sum + log prior = score', f(v.bernoulli.scores[0]), f(v.bernoulli.scores[1])]]} />
    <p>Bernoulli posterior</p>
    <Probability values={v.bernoulli.probabilities} />
    <p>Multinomial posterior for these same counts</p>
    <Probability values={v.multinomial.probabilities} />
  </Figure>;
}
export function Missing() {
  const m = useDraft({
      state: 'off'
    }, d => {
      const likelihood = d.state === 'missing' ? [1, 1] : d.state === 'on' ? [.4, .8] : [.6, .2];
      const weights = likelihood.map((x, c) => x * [.8, .2][c]);
      return {
        state: d.state,
        likelihood,
        weights,
        probabilities: weights.map(x => x / sum(weights))
      };
    }),
    v = m.value;
  return <Figure title="Observed off and unobserved are different branches" caption="Missing sums both branches, P(on | class) + P(off | class) = 1; that factor of one is valid only under the stated ignorable-observation assumption. An observed off selects only its own branch.">
    <Svg height={320} label="Two class roots branch into on and off events; missing sums both">
      {[0, 1].map(c => {
        const y = 20 + c * 150;
        return <g key={c}>
          <Mark x={20} y={y + 42} c={c} />
          <Text x={36} y={y + 36} color={classColors[c]}>{c ? 'fault' : 'normal'}</Text>
          <Text x={36} y={y + 60}>prior {c ? '.2' : '.8'}</Text>
          {[['on', c ? '.8' : '.4'], ['off', c ? '.2' : '.6']].map(([state, p], j) => <g key={state}>
            <Arrow x1={110} y1={y + 46} x2={164} y2={y + 14 + j * 64} color={v.state === state ? 'white' : classColors[c]} dashed={v.state === 'missing'} />
            <Text x={170} y={y + 20 + j * 64} color={v.state === state ? 'white' : 'currentColor'}>{state}: {p}</Text>
            {(v.state === state || v.state === 'missing') && <Arrow x1={232} y1={y + 14 + j * 64} x2={264} y2={y + 42} dashed={v.state === 'missing'} />}
          </g>)}
          <Text x={270} y={y + 36}>factor {f(v.likelihood[c])}</Text>
          <Text x={270} y={y + 60}>weight {f(v.weights[c])}</Text>
        </g>;
      })}
    </Svg>
    <Controls model={m}>
      <Choice label="Alarm measurement" value={m.draft.state} onChange={x => m.edit('state', x)} options={['on', 'off', 'missing'].map(x => [x, x])} />
    </Controls>
    <Probability values={v.probabilities} />
  </Figure>;
}
export function Categories() {
  const m = useDraft({
      status: '0',
      link: '1'
    }, d => categorical(num(d.status), num(d.link))),
    v = m.value;
  return <Figure title="Category lookup uses names and column support" caption="Reserved other has code 3. Code 4 lies outside this fitted schema. The two features have separate category denominators.">
    <Table caption="Status: observed count + 1, denominator 4+4" headers={['status', 'class 0', 'class 1']} rows={['idle', 'busy', 'offline', 'other'].map((name, j) => [name, ...v.tables.map((cls, c) => <span key={c} style={{
      outline: j === v.status ? '1px solid white' : undefined
    }}>
        {f(cls[0][j])}
      </span>)])} />
    <Table caption="Link: observed count + 1, denominator 4+2" headers={['link', 'class 0', 'class 1']} rows={['wired', 'radio'].map((name, j) => [name, ...v.tables.map((cls, c) => <span key={c} style={{
      outline: j === v.link ? '1px solid white' : undefined
    }}>
        {f(cls[1][j])}
      </span>)])} />
    <Svg height={170} label="Two class-aligned selected categorical factors combine with one prior">
      {v.selected.map((row, c) => <g key={c}>
        <Mark x={20} y={24 + c * 76} c={c} />
        <Text x={36} y={30 + c * 76}>.5 × {f(row[0])} × {f(row[1])}</Text>
        <Text x={36} y={56 + c * 76}>→ log score {f(v.scores[c])}</Text>
      </g>)}
    </Svg>
    <Controls model={m}>
      <Choice label="Status" value={m.draft.status} onChange={x => m.edit('status', x)} options={[[0, 'idle (0)'], [1, 'busy (1)'], [2, 'offline (2)'], [3, 'other (3)'], [4, 'outside support (4)']]} />
      <Choice label="Link" value={m.draft.link} onChange={x => m.edit('link', x)} options={[[0, 'wired (0)'], [1, 'radio (1)']]} />
    </Controls>
    <Probability values={v.probabilities} />
  </Figure>;
}
