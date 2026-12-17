import { StudyFeatureUnits, StudyGroups, SavedQueryPorts } from './NaiveBayesReadingFlowAnatomy.jsx';
import { tokenEvidenceState } from '../../data/naive-bayes-models.js';
import { classColors, complementCounts, complement, finite, vector, sum, sparseRows, savedInference, textFoldRoles, scores, featureCountMasses } from '../../data/naive-bayes-reading-flow-models.js';
import observations from '../../data/naive-bayes-reading-flow-observations.js';
import { Figure, Svg, Text, Lines, Arrow, Mark, ClassLegend, Table, Result, Probability, Field, Choice, Controls, Port, useDraft, num, f } from './NaiveBayesReadingFlowElements.jsx';
export function ComplementPooling() {
  const m = useDraft({
      target: '0'
    }, d => {
      const c = num(d.target);
      if (![0, 1, 2].includes(c)) throw Error('Select an existing class.');
      return c;
    }),
    c = m.value;
  const pooled = [0, 1, 2].map(j => sum(complementCounts.filter((_, k) => k !== c).map(row => row[j])));
  const included = [0, 1, 2].filter(k => k !== c);
  return <Figure title="For target c, pool every other class" caption="Identity follows the class, not its row position. The excluded class sends no edge to its own complement, so no target-row token enters it.">
    <Svg height={300} label="Three raw count rows and the selected other-class pool">
      {complementCounts.map((row, k) => <g key={k}>
        <Mark x={20} y={28 + k * 56} c={k} selected={k === c} />
        <Text x={36} y={34 + k * 56} color={k === c ? '#8d8d99' : classColors[k]}>class {k}: [{row.join(', ')}]{k === c ? ' excluded' : ''}</Text>
        {k !== c && <Arrow x1={258} y1={28 + k * 56} x2={300 + included.indexOf(k) * 70} y2={196} color={classColors[k]} />}
      </g>)}
      <rect x={230} y={198} width={198} height={88} fill="none" stroke="white" />
      <Lines x={240} y={224} lines={[`complement of class ${c}`, `[${pooled.join(', ')}] tokens`, '+ α = 1 per column']} />
    </Svg>
    <Controls model={m}>
      <Choice label="Target class" value={m.draft.target} onChange={x => m.edit('target', x)} options={[[0, 'class 0'], [1, 'class 1'], [2, 'class 2']]} />
    </Controls>
    <Table caption="Each named complement column: exclude target, then add alpha once" headers={['column', 'other-class addition', 'observed pool', '+ alpha', 'normalized']} rows={[0, 1, 2].map(j => ['ABC'[j], complementCounts.filter((_, k) => k !== c).map(row => row[j]).join(' + '), pooled[j], pooled[j] + 1, f((pooled[j] + 1) / (sum(pooled) + 3))])} />
    <ClassLegend three />
  </Figure>;
}
export function ComplementScores() {
  const m = useDraft({
      query: '2, 0, 1',
      norm: 'false'
    }, d => complement(1, d.norm === 'true', vector(d.query, {
      minLength: 3,
      maxLength: 3,
      low: 0,
      high: 20,
      integer: true
    }))),
    v = m.value;
  const maximum = Math.max(1, ...v.values.filter(Number.isFinite)),
    scale = 240 / maximum;
  return <Figure title="Negative log complement evidence selects the largest score" caption="With norm=True each complete weight row is divided by its sum. The softmax of these scores is a score normalization, not the literal posterior of a generative complement law. Smoothing is fixed at α = 1.">
    <Svg height={262} label="Class negative log complement score bars on a common scale">
      {v.values.map((s, c) => {
        const y = 40 + c * 60;
        return <g key={c}>
          <Mark x={20} y={y - 6} c={c} />
          <Text x={36} y={y}>class {c}</Text>
          {Number.isFinite(s) ? <rect x={110} y={y - 18} width={s * scale} height={24} fill={classColors[c]} stroke={v.decision === c ? 'white' : undefined} strokeWidth={3} /> : <Text x={110} y={y}>unsupported</Text>}
          <Text x={360} y={y}>
            {f(s)}
          </Text>
        </g>;
      })}
      <line x1={110} y1={212} x2={350} y2={212} stroke="#bbb" />
      {[0, .5, 1].map(t => <g key={t}>
        <line x1={110 + 240 * t} y1={212} x2={110 + 240 * t} y2={217} stroke="#bbb" />
        <Text x={110 + 240 * t} y={234} anchor="middle">{f(maximum * t, 2)}</Text>
      </g>)}
      <Text x={12} y={256}>score = − Σ query count × log complement θ</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Query counts A, B, C" value={m.draft.query} onChange={x => m.edit('query', x)} vector help="three integers 0–20" />
      <Choice label="Normalize weight row" value={m.draft.norm} onChange={x => m.edit('norm', x)} options={[['false', 'norm=False'], ['true', 'norm=True']]} />
    </Controls>
    <Table caption="Full row weights, prior to multiplying query counts" headers={['class', 'A', 'B', 'C', 'row weight sum']} rows={v.weights.map((row, c) => [c, ...row.map(x => f(x)), f(sum(row))])} />
    <Table caption="Actual current query products before class comparison" headers={['class', 'A product', 'B product', 'C product', 'score sum']} rows={v.weights.map((row, c) => [c, ...row.map((x, j) => f(x * v.query[j])), f(v.values[c])])} />
    <Probability values={v.probabilities} />
    <Result>
      <p>Maximum-score decision: {v.decision === null ? 'none (no finite score)' : `class ${v.decision}`}.</p>
    </Result>
  </Figure>;
}
function Bars({ rows, height }) {
  return <Svg height={height} label="Labelled probability bars on a common 0 to 1 scale">
    {rows.map(([p, name, c], j) => {
      const y = 30 + j * 50;
      return <g key={name}>
        <Text x={12} y={y}>{name}</Text>
        <rect x={170} y={y - 16} width={190} height={22} fill="#36363c" />
        <rect x={170} y={y - 16} width={190 * p} height={22} fill={classColors[c]} />
        <Text x={368} y={y}>{f(p)}</Text>
      </g>;
    })}
  </Svg>;
}
function RarityPrior() {
  const m = useDraft({ prior: '.02' }, d => {
      const prior = finite(num(d.prior), .001, .999, 'Prior'),
        odds = prior / (1 - prior) * 9;
      return { prior, p: odds / (1 + odds) };
    }),
    v = m.value;
  return <>
    <p className="nb-lead">Prevalence: change only the deployment prior; the likelihood ratio stays 9.</p>
    <Bars height={224} rows={[[v.prior, 'deploy prior', 1], [.5, 'balanced prior', 1], [v.p, 'deploy posterior', 1], [.9, 'balanced posterior', 1]]} />
    <Controls model={m}>
      <Field label="Deployment fault prior" value={m.draft.prior} onChange={x => m.edit('prior', x)} help=".001–.999" />
    </Controls>
    <Result><p>Prior {f(v.prior)} with LR 9 gives posterior {f(v.p)}; a balanced prior .5 with the same LR gives .9.</p></Result>
  </>;
}
function RarityEvidence() {
  const m = useDraft({ independent: '4', copies: '49' }, d => {
      const independent = finite(num(d.independent), 1, 196, 'Independent fault records'),
        copies = finite(num(d.copies), 1, 100, 'Copies per record');
      if (!Number.isInteger(independent) || !Number.isInteger(copies)) throw Error('Evidence counts must be integers.');
      return { independent, copies };
    }),
    v = m.value;
  return <>
    <p className="nb-lead">Evidence volume: copying a record adds rows, not independent observations.</p>
    <Svg height={252} label="Distinct fault records keep their identity through copies">
      {Array.from({ length: Math.min(8, v.independent) }, (_, j) => <g key={j}>
        <Mark x={36 + j * 50} y={52} c={1} />
        <Text x={36 + j * 50} y={86} anchor="middle">#{j + 1}</Text>
        <Arrow x1={36 + j * 50} y1={96} x2={36 + j * 50} y2={124} />
        <Text x={36 + j * 50} y={150} anchor="middle">×{v.copies}</Text>
      </g>)}
      <Lines x={12} y={192} lines={[`copied rows ${v.independent * v.copies}`, `independent records ${v.independent}${v.independent > 8 ? ' (first eight drawn)' : ''}`]} gap={26} />
    </Svg>
    <Controls model={m}>
      <Field label="Independent fault records" value={m.draft.independent} onChange={x => m.edit('independent', x)} help="integer 1–196" />
      <Field label="Copies per record" value={m.draft.copies} onChange={x => m.edit('copies', x)} help="integer 1–100" />
    </Controls>
  </>;
}
function RarityLikelihood() {
  const m = useDraft({ lr: '9' }, d => finite(num(d.lr), .1, 10, 'Likelihood ratio')),
    lr = m.value;
  return <>
    <p className="nb-lead">Likelihood: a different representation changes the evidence ratio itself.</p>
    <Svg height={170} label="Class-conditional event rates for one likelihood ratio">
      {[1 / (1 + lr), lr / (1 + lr)].map((p, c) => <g key={c}>
        <Mark x={20} y={30 + c * 52 - 6} c={c} />
        <Text x={36} y={30 + c * 52}>P(E | class {c})</Text>
        <rect x={170} y={30 + c * 52 - 16} width={190 * p} height={22} fill={classColors[c]} />
        <Text x={368} y={30 + c * 52}>{f(p)}</Text>
      </g>)}
      <Lines x={12} y={136} lines={[`rates 1/(1+LR) and LR/(1+LR); LR = ${f(lr)}`]} />
    </Svg>
    <Controls model={m}>
      <Field label="Likelihood ratio" value={m.draft.lr} onChange={x => m.edit('lr', x)} help=".1–10" />
    </Controls>
  </>;
}
function RarityCost() {
  const m = useDraft({ cost: '20' }, d => finite(num(d.cost), 1, 20, 'Missed-fault cost')),
    cost = m.value,
    threshold = 1 / (1 + cost),
    px = p => 40 + 260 * p,
    py = c => 220 - 180 * c / cost;
  return <>
    <p className="nb-lead">Action: costs move the threshold without changing any probability.</p>
    <Svg height={324} label="Expected flag and allow cost lines and their crossing">
      <line x1={40} y1={220} x2={300} y2={220} stroke="#aaa" />
      <line x1={40} y1={220} x2={40} y2={40} stroke="#aaa" />
      <line x1={px(0)} y1={py(1)} x2={px(1)} y2={py(0)} stroke="#b79cff" strokeWidth={3} />
      <line x1={px(0)} y1={py(0)} x2={px(1)} y2={py(cost)} stroke="#78d3ea" strokeWidth={3} />
      <circle cx={px(threshold)} cy={py(1 - threshold)} r={6} fill="white" />
      <Text x={32} y={225} anchor="end">0</Text>
      <Text x={32} y={45} anchor="end">{f(cost)}</Text>
      <Text x={40} y={242}>p = 0</Text>
      <Text x={300} y={242} anchor="end">p = 1</Text>
      <Text x={46} y={30}>expected cost per case</Text>
      <Text x={12} y={270} color="#b79cff">violet: flag costs 1 × (1 − p)</Text>
      <Text x={12} y={294} color="#78d3ea">cyan: allow costs {f(cost)} × p</Text>
      <Text x={12} y={318}>white dot: crossing p = {f(threshold)}</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Missed-fault cost; false alarm = 1" value={m.draft.cost} onChange={x => m.edit('cost', x)} help="1–20" />
    </Controls>
  </>;
}
export function Rarity() {
  return <Figure title="Choose which rare-class problem the intervention addresses" caption="Prevalence, independent evidence volume, the likelihood representation and action costs enter different places; each small drawing changes one of them and holds the others fixed.">
    <RarityPrior />
    <RarityEvidence />
    <RarityLikelihood />
    <RarityCost />
  </Figure>;
}
export function Sparse() {
  const arrays = observations.nb_discrete_library.sparse_arrays;
  const m = useDraft({
      row: '0'
    }, d => {
      const row = num(d.row);
      if (!Number.isInteger(row) || row < 0 || row > 6) throw Error('Use row 0–5 or the separate empty query.');
      return row;
    }),
    row = m.value,
    start = arrays.indptr[row],
    stop = row === 6 ? start : arrays.indptr[row + 1];
  const products = observations.nb_discrete_library.theta.map(theta => arrays.data.slice(start, stop).map((x, j) => x * Math.log(theta[arrays.indices[start + j]]))),
    scoreValues = products.map(row => Math.log(.5) + sum(row)),
    normalized = scores(scoreValues);
  const cell = j => 12 + j * 47;
  return <Figure title="CSR stores only values and their named column indices" caption="indptr selects a row span. Each selected data value follows its matching index to that column's class parameters.">
    <Svg height={344} label="CSR indptr span, data and indices arrays with matching named parameters">
      <Text x={12} y={18}>indptr</Text>
      {arrays.indptr.map((v, j) => <g key={j}>
        <rect x={cell(j)} y={26} width={42} height={34} fill="none" stroke={row < 6 && (j === row || j === row + 1) ? 'white' : '#777'} strokeWidth={row < 6 && (j === row || j === row + 1) ? 2 : 1} />
        <Text x={cell(j) + 21} y={49} anchor="middle">
          {v}
        </Text>
      </g>)}
      <Text x={12} y={88}>data</Text>
      <Text x={12} y={156}>indices</Text>
      {arrays.data.map((v, j) => {
        const active = j >= start && j < stop;
        return <g key={j}>
          <rect x={cell(j)} y={96} width={42} height={34} fill="none" stroke={active ? 'white' : '#777'} strokeWidth={active ? 2 : 1} />
          <Text x={cell(j) + 21} y={119} anchor="middle">
            {v}
          </Text>
          <rect x={cell(j)} y={164} width={42} height={34} fill="none" stroke={active ? 'white' : '#777'} strokeWidth={active ? 2 : 1} />
          <Text x={cell(j) + 21} y={187} anchor="middle">
            {arrays.indices[j]}
          </Text>
          {active && <Arrow x1={cell(j) + 21} y1={200} x2={78 + arrays.indices[j] * 142} y2={258} />}
        </g>;
      })}
      {['A', 'B', 'C'].map((word, j) => <g key={word}>
        <rect x={12 + j * 142} y={260} width={132} height={40} fill="none" stroke="#aaa" />
        <Text x={78 + j * 142} y={286} anchor="middle">column {j}: {word}</Text>
      </g>)}
      <Text x={12} y={332}>{row === 6 ? 'empty query' : `row ${row}`}: span [{start}, {stop}); dense [{(sparseRows[row] || [0, 0, 0]).join(', ')}]</Text>
    </Svg>
    <Controls model={m}>
      <Choice label="CSR row" value={m.draft.row} onChange={x => m.edit('row', x)} options={[...sparseRows.map((_, j) => [j, `row ${j}`]), [6, 'separate empty query']]} />
    </Controls>
    <Table caption="Selected stored products and one prior" headers={['class', 'each stored x × log θ', 'likelihood log sum', '+ log .5 = score']} rows={products.map((terms, c) => [c, terms.map((term, j) => `${arrays.data[start + j]} × log(${f(observations.nb_discrete_library.theta[c][arrays.indices[start + j]])}) = ${f(term)}`).join('; ') || 'no stored terms', f(sum(terms)), f(scoreValues[c])])} />
    <Probability values={normalized.probabilities} />
    <Result>
      <p>The separate empty query is an inference example, not an added row in the six-row training fixture.</p>
      <p>For class c, only stored products x<sub>j</sub> log θ<sub>cj</sub> enter the count score. Empty rows have start = stop and no token terms. Duplicate sparse column indices must be combined consistently.</p>
    </Result>
  </Figure>;
}
export function FoldPorts() {
  return <Figure title="Each fold learns its own vocabulary and class table" caption="The twenty-message experiment uses fourteen development rows and six final test rows. Internal folds choose α = .5 before the final fourteen-row fit; θ denotes each fold's fitted class/word entries.">
    <Svg height={650} label="Three separate vocabulary and class parameter tables inside training fold lanes">
      {[0, 1, 2].map(j => {
        const y = 10 + j * 180;
        return <g key={j}>
          <rect x={6} y={y} width={428} height={170} fill="none" stroke="#555" />
          <Port x={16} y={y + 12} width={104} lines={[`fold ${j + 1}`, 'fit rows']} />
          <Arrow x1={120} y1={y + 45} x2={134} y2={y + 45} />
          <Port x={136} y={y + 12} width={138} lines={[`vocabulary ${j + 1}`, 'word → column']} color="#b79cff" textColor="currentColor" />
          <Arrow x1={274} y1={y + 45} x2={286} y2={y + 45} />
          <Port x={288} y={y + 12} width={140} lines={[`NB table ${j + 1}`, 'θ and prior']} />
          <Port x={16} y={y + 92} width={104} lines={[`fold ${j + 1}`, 'held-out']} dashed />
          <Text x={134} y={y + 117}>transform + score</Text>
          <Arrow x1={120} y1={y + 125} x2={286} y2={y + 125} dashed />
          <Port x={288} y={y + 92} width={140} lines={[`fold ${j + 1} loss`, 'frozen tables']} dashed />
        </g>;
      })}
      <Lines x={12} y={570} lines={['validation losses → choose α = .5', '→ fit the complete pipeline on 14 rows', 'six test rows → frozen final tables', '→ report (no fit arrow)']} />
    </Svg>
    <Table caption="Exact row IDs; each held-out set is disjoint from its fold fit" headers={['role', 'fit IDs', 'held-out IDs']} rows={[...textFoldRoles.folds.map((fold, j) => ['fold ' + (j + 1), fold.fit.join(', '), fold.validation.join(', ')]), ['final', textFoldRoles.train.join(', '), textFoldRoles.test.join(', ')]]} />
    <Result>
      <p>Fitted preprocessing belongs inside every fold. The final training-only vocabulary has 32 words.</p>
    </Result>
  </Figure>;
}
export function Selection() {
  const data = observations['nb-feature-selection'];
  const m = useDraft({
      feature: '0',
      method: 'MI'
    }, d => {
      const j = num(d.feature);
      if (!Number.isInteger(j) || j < 0 || j > 6) throw Error('Select a fitted feature.');
      return {
        j,
        method: d.method
      };
    }),
    v = m.value,
    table = data.presence_definition.tables_class_by_absent_present[v.j];
  const rows = table.map(sum),
    cols = [sum(table.map(x => x[0])), sum(table.map(x => x[1]))],
    expected = table.map((r, c) => r.map((_, j) => rows[c] * cols[j] / 8));
  return <Figure title="Presence contingency and count chi-square use different operands" caption="The train-only selection keeps alarm, routine and urgent. Method names do not make their numerical statistics interchangeable.">
    {v.method === 'count chi2' ? <Svg height={262} label="Observed and expected token mass by class for count chi2">
      {featureCountMasses[v.j].map((mass, c) => {
        const expectedMass = sum(featureCountMasses[v.j]) / 2,
          scale = 170 / Math.max(1, ...featureCountMasses[v.j]),
          y = 40 + c * 96;
        return <g key={c}>
          <Mark x={20} y={y - 6} c={c} />
          <Text x={36} y={y}>class {c}</Text>
          <rect x={110} y={y - 16} width={mass * scale} height={20} fill={classColors[c]} />
          <rect x={110} y={y + 10} width={expectedMass * scale} height={20} fill="none" stroke={classColors[c]} strokeDasharray="5 4" />
          <Text x={290} y={y}>observed {mass}</Text>
          <Text x={290} y={y + 26}>expected {f(expectedMass)}</Text>
        </g>;
      })}
      <Lines x={12} y={226} lines={['each class has 4 of 8 documents:', 'expected token mass = total × 4/8']} />
    </Svg> : <Svg height={286} label="Actual and independence-expected presence contingency cells">
      {table.map((row, c) => row.map((count, j) => <g key={`${c}${j}`}>
        <rect x={90 + j * 165} y={46 + c * 78} width={155} height={64} fill={classColors[c]} opacity={.13} />
        <Text x={102 + j * 165} y={72 + c * 78}>observed {count}</Text>
        <Text x={102 + j * 165} y={98 + c * 78}>expected {f(expected[c][j])}</Text>
      </g>))}
      <Text x={102} y={34}>absent</Text>
      <Text x={267} y={34}>present</Text>
      <Text x={12} y={84} color={classColors[0]}>class 0</Text>
      <Text x={12} y={162} color={classColors[1]}>class 1</Text>
      <Lines x={12} y={226} lines={[`row totals ${rows.join(', ')}; column totals ${cols.join(', ')}`, 'row unit: one of 8 training records']} />
    </Svg>}
    <Controls model={m}>
      <Choice label="Feature identity" value={m.draft.feature} onChange={x => m.edit('feature', x)} options={data.feature_names.map((name, j) => [j, name])} />
      <Choice label="Statistic focus" value={m.draft.method} onChange={x => m.edit('method', x)} options={['MI', 'Pearson', 'count chi2'].map(x => [x, x])} />
    </Controls>
    <Result>
      <p>Selected {data.feature_names[v.j]} / {v.method}: {f(v.method === 'MI' ? data.presence_definition.MI_nats[v.j] : v.method === 'Pearson' ? data.presence_definition.Pearson_chi2[v.j] : data.sklearn_count_chi2[v.j])}.</p>
      <p>
        {v.method === 'MI' ? 'Presence MI sums observed/8 × log(observed / expected), with zero observed terms omitted.' : v.method === 'Pearson' ? <>Presence Pearson sums (observed−<wbr />expected)²/<wbr />expected across the displayed 2×2 cells.</> : `Count chi2 uses token mass [${featureCountMasses[v.j].join(', ')}], expected ${sum(featureCountMasses[v.j]) / 2} in each class. It does not use an absent column. For alarm, the count statistic is 3 versus presence Pearson 8/3.`}
      </p>
    </Result>
    <Table caption="Recorded seven-feature statistics" headers={['feature', 'MI nats', 'presence Pearson', 'count chi2', 'kept']} rows={data.feature_names.map((name, j) => [name, f(data.presence_definition.MI_nats[j]), f(data.presence_definition.Pearson_chi2[j]), f(data.sklearn_count_chi2[j]), data.stored_transform.MI_selected_indices.includes(j) ? 'yes' : 'no'])} />
  </Figure>;
}
const streamWords = ['free', 'money', 'win', 'prize', 'meeting', 'agenda', 'report', 'quarter'];
const firstRows = [[3, 2, 1, 1, 0, 0, 0, 0], [2, 3, 2, 0, 0, 0, 0, 0], [1, 1, 3, 2, 0, 0, 0, 0], [4, 2, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 2, 3, 1, 1], [0, 0, 0, 0, 1, 1, 3, 2], [0, 1, 0, 0, 3, 2, 1, 0], [0, 0, 0, 0, 2, 1, 2, 3]];
export function Packets() {
  const rows = [...firstRows, ...firstRows.slice(0, 6)],
    labels = [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0];
  const m = useDraft({
      size: '4'
    }, d => {
      const n = num(d.size);
      if (!Number.isInteger(n) || n < 1 || n > 14) throw Error('Use an integer chunk size 1–14.');
      return n;
    }),
    size = m.value,
    packets = Array.from({
      length: Math.ceil(14 / size)
    }, (_, j) => rows.slice(j * size, (j + 1) * size).map((_, i) => j * size + i));
  const counters = [0, 1].map(c => streamWords.map((_, j) => sum(rows.filter((_, i) => labels[i] === c).map(row => row[j]))));
  const bottom = 20 + packets.length * 58;
  return <Figure title="The remainder is real data, not padding" caption="Changing packet boundaries keeps all fourteen row identities and the same raw counters. Row IDs are coloured by class: blue ham, amber spam. Alpha enters only the separate table derivation.">
    <Svg height={bottom + 66} label="The same fourteen row IDs grouped into alternative chunks">
      {packets.map((ids, j) => <g key={j}>
        <Text x={12} y={20 + j * 58}>packet {j + 1}: {ids.length} {ids.length === 1 ? 'row' : 'rows'}</Text>
        {ids.map((id, i) => <g key={id}>
          <rect x={12 + i * 29} y={30 + j * 58} width={26} height={26} fill="none" stroke={classColors[labels[id]]} />
          <Text x={25 + i * 29} y={49 + j * 58} anchor="middle" color={classColors[labels[id]]}>
            {id}
          </Text>
        </g>)}
      </g>)}
      <Lines x={12} y={bottom + 12} lines={['14 rows → raw class/feature counts', '→ add α once → probabilities', `a floor loop at size ${size} keeps ${Math.floor(14 / size) * size} of 14 rows`]} />
    </Svg>
    <Controls model={m}>
      <Field label="Chunk size" value={m.draft.size} onChange={x => m.edit('size', x)} help="integer 1–14" />
    </Controls>
    <Table caption="Final raw state, independent of these packet boundaries" headers={['count', 'class 0', 'class 1']} rows={[['documents', ...[0, 1].map(c => labels.filter(y => y === c).length)], ...streamWords.map((w, j) => [w, counters[0][j], counters[1][j]])]} />
  </Figure>;
}
export function PriorShift() {
  const m = useDraft({
      prior: String(2 / 3)
    }, d => tokenEvidenceState('free meeting', 1, num(d.prior))),
    v = m.value;
  const bias = Math.log(v.spamPrior / (1 - v.spamPrior)),
    evidence = v.final.logOdds - bias,
    at = t => 230 + t * 45;
  return <Figure title="Move the prior bias while holding both word tables fixed" caption="The conditional likelihood of free meeting does not move with this control; only the starting point of the evidence arrow does.">
    <Svg height={212} label="Common log odds axis with prior translation and unchanged word evidence">
      <line x1={at(0)} y1={24} x2={at(0)} y2={150} stroke="white" />
      <Text x={12} y={40} color="#e7c37d">prior log odds</Text>
      {Math.abs(bias * 45) > 6 && <Arrow x1={at(0)} y1={58} x2={at(bias)} y2={58} color="#e7c37d" />}
      <Text x={12} y={100} color="#b79cff">fixed word evidence</Text>
      {Math.abs(evidence * 45) > 6 && <Arrow x1={at(bias)} y1={118} x2={at(bias + evidence)} y2={118} color="#b79cff" />}
      <line x1={at(-4)} y1={150} x2={at(4)} y2={150} stroke="#aaa" />
      {[-4, -2, 0, 2, 4].map(t => <g key={t}>
        <line x1={at(t)} y1={150} x2={at(t)} y2={155} stroke="#aaa" />
        <Text x={at(t)} y={172} anchor="middle">{t}</Text>
      </g>)}
      <Text x={230} y={198} anchor="middle">log odds, spam versus ham</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Deployment spam prior" value={m.draft.prior} onChange={x => m.edit('prior', x)} help=".01–.99" />
    </Controls>
    <Probability values={v.final.probabilities} />
    <Result>
      <p>Prior log odds {f(bias)} + fixed evidence {f(evidence)} = {f(v.final.logOdds)}.</p>
      <p>Conditional shift example: changing P(free|spam) from 4/11 to 2/11 subtracts log 2 from this evidence. A prior-only adjustment does not make that changed table equal to the original.</p>
    </Result>
  </Figure>;
}
export function Study() {
  const state = observations.state,
    study = observations.study;
  const initial = Array(57).fill(0);
  initial[0] = 1;
  initial.splice(54, 3, 2, 4, 8);
  const m = useDraft({
      raw: initial.join(', '),
      family: 'logistic'
    }, d => {
      const raw = vector(d.raw, {
        minLength: 57,
        maxLength: 57,
        low: 0,
        high: 1e9
      });
      return {
        raw,
        family: d.family,
        ...savedInference(raw, d.family, state)
      };
    }),
    v = m.value;
  const outcomes = study.all_validation_outcomes,
    candidate = id => 'candidate ' + String(id).replace('candidate_', ''),
    reports = Object.entries(study.test_reports);
  const position = loss => 60 + (Math.log10(loss) + 1) * 340 / 2.2,
    axisY = 40 + reports.length * 56;
  return <Figure title="Read the locked study; inspect one unlabelled saved-state query" caption="One row is an email's 57 published statistics. Percentage fields are 0–100; capital-run fields have different units. No control fits a model or changes a measured outcome.">
    <StudyFeatureUnits />
    <p>The cells above illustrate units only; they are not a reconstructed Spambase email. The official schema has 48 word percentages, 6 character percentages and three capital-run fields (average, longest, total), which are not percentages.</p>
    <StudyGroups />
    <p>Groups are assigned to roles by group ID, without using labels: all 4,601 rows fall into 4,207 exact-feature-vector groups, three of which carry conflicting labels and are kept whole. The glyph IDs are symbolic; the counts and role ownership are the recorded split.</p>
    <Table scroll caption="Every validation outcome; winner locked before test" headers={['ID', 'family / representation', 'setting', 'validation log loss', 'eligibility']} rows={outcomes.map(row => {
      const c = row.configuration;
      return [candidate(c.id), c.family + ' / ' + c.representation, String(c.var_smoothing ?? c.alpha ?? c.C), row.validation ? f(row.validation.log_loss, 6) : '— (non-finite log output)', row.eligible ? 'eligible' : 'ineligible: ' + (row.failure?.message || 'non-finite output')];
    })} />
    <Result>
      <p>Overall winner: {candidate(study.overall_winner)}. Family winners: {Object.entries(study.family_winners).map(([k, x]) => `${k} ${candidate(x)}`).join('; ')}. All models keep their training-only state.</p>
      <p>Candidate 12's non-finite log-probability output keeps it ineligible. For the selected logistic model, test log probabilities come from its decision score, because <code>predict_log_proba</code> logs a probability that can round to zero.</p>
    </Result>
    <Table scroll caption="Untouched test: distinct accuracy, proper losses and action performance" headers={['route', 'accuracy', 'balanced acc.', 'log loss', 'Brier', 'confusion ham/spam', 'actions .8', '4:1 cost']} rows={reports.map(([name, r]) => [name, f(r.accuracy, 6), f(r.balanced_accuracy, 6), f(r.log_loss, 6), f(r.Brier, 6), r.confusion_ham_spam.map(row => row.join('/')).join(' · '), r.positive_actions_at_08, f(r.cost_4_to_1_at_08, 6)])} />
    <Svg height={axisY + 52} label="Recorded test log loss on a labelled logarithmic scale">
      {reports.map(([name, r], j) => {
        const y = 30 + j * 56;
        return <g key={name}>
          <Text x={12} y={y}>{name}: {f(r.log_loss)}</Text>
          <line x1={60} y1={y + 16} x2={position(r.log_loss)} y2={y + 16} stroke="#ccc" strokeWidth={3} />
          <circle cx={position(r.log_loss)} cy={y + 16} r={5} fill="#b79cff" />
        </g>;
      })}
      <line x1={60} y1={axisY} x2={400} y2={axisY} stroke="#aaa" />
      {[.1, 1, 10].map(t => <g key={t}>
        <line x1={position(t)} y1={axisY} x2={position(t)} y2={axisY + 5} stroke="#aaa" />
        <Text x={position(t)} y={axisY + 23} anchor="middle">{t}</Text>
      </g>)}
      <Text x={12} y={axisY + 46}>test log loss; each tick is ×10</Text>
    </Svg>
    <p>The query below is separate from the study: an edited statistics vector, not an observed test email. Changing it never changes the locked validation choice, the test reports or the model arrays.</p>
    <SavedQueryPorts value={v} />
    <Controls model={m}>
      <Field label="All 57 raw fields, in saved schema order" value={m.draft.raw} onChange={x => m.edit('raw', x)} vector help="54 percentages then capital average,longest,total; all zero or 1≤avg≤long≤total" />
      <Choice label="Frozen family" value={m.draft.family} onChange={x => m.edit('family', x)} options={['Gaussian', 'Bernoulli', 'logistic'].map(x => [x, x])} />
    </Controls>
    <Table caption="Complete current unlabelled raw vector and its active representation" headers={['index / field', 'raw', 'model input']} rows={state.models.candidate_11.raw_schema.map((name, j) => [<>{j}: <code>{name.split('_').flatMap((part, k) => k ? ['_', <wbr key={k} />, part] : [part])}</code></>, f(v.raw[j]), j < v.transformed.length ? f(v.transformed[j]) : 'not used'])} />
    <Probability values={v.probabilities} />
    <Result>
      <p>{v.family} log probabilities: [{v.logs.map(x => f(x)).join(', ')}]. This is query inference, not a new test outcome. Collection limits include personalised ham features, unavailable time and near-duplicate campaign identity.</p>
    </Result>
  </Figure>;
}
