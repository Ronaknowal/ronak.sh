import { words, wordColors, classColors } from '../../data/naive-bayes-reading-flow-models.js';
import { Svg, Text, Lines, Arrow, Mark, Port, RecordStack, recordStackGeometry, f } from './NaiveBayesReadingFlowElements.jsx';

export function ClassRoutes() {
  const fractions = [['1/7', '1/7', '1/7', '2/7', '2/7'], ['4/11', '3/11', '2/11', '1/11', '1/11']];
  return <>
    <Svg width={400} height={350} label="Illustrative count plane with a zero-score boundary">
      <line x1={60} y1={280} x2={310} y2={280} stroke="#bbb" />
      <line x1={60} y1={280} x2={60} y2={45} stroke="#bbb" />
      <Text x={85} y={340}>free count →</Text>
      <Text x={60} y={30}>meeting count ↑</Text>
      <line x1={75} y1={255} x2={260} y2={80} stroke="white" />
      {[[1, 3, 0], [2, 2, 0], [3, 0, 1], [4, 1, 1]].map(([x, y, c], index) =>
        <Mark key={index} x={60 + x * 48} y={280 - y * 48} c={c} />)}
      <Text x={100} y={65}>score = 0</Text>
      {[0, 1, 2, 3, 4].map(tick => <g key={tick}>
        <Text x={60 + tick * 48} y={302} anchor="middle">{tick}</Text>
        <Text x={50} y={285 - tick * 48} anchor="end">{tick}</Text>
      </g>)}
    </Svg>
    <Svg height={320} label="Two class columns of fitted word-composition entries, with each class prior">
      {[0, 1].map(c => <g key={c}>
        <Mark x={166 + c * 140} y={22} c={c} />
        <Text x={182 + c * 140} y={28} color={classColors[c]}>class {c}</Text>
        <Arrow x1={210 + c * 140} y1={36} x2={210 + c * 140} y2={50} color={classColors[c]} />
        {words.map((word, row) => <g key={word}>
          <rect x={150 + c * 140} y={54 + row * 40} width={120} height={36} fill="none" stroke={row === 0 ? 'white' : classColors[c]} />
          <Text x={210 + c * 140} y={78 + row * 40} anchor="middle" color={wordColors[row]}>{fractions[c][row]}</Text>
        </g>)}
        <rect x={150 + c * 140} y={268} width={120} height={36} fill="none" stroke={classColors[c]} strokeDasharray="5 4" />
        <Text x={210 + c * 140} y={292} anchor="middle" color={classColors[c]}>prior {c ? '2/3' : '1/3'}</Text>
      </g>)}
      {words.map((word, row) => <Text key={word} x={12} y={78 + row * 40} color={wordColors[row]}>{row}: {word}</Text>)}
      <Text x={12} y={292}>class mass</Text>
    </Svg>
    <Svg height={400} label="One query selects each class's free likelihood, multiplies the class prior and divides by the shared evidence">
      <Port x={12} y={12} width={416} lines={['query Q = free', 'counts [1,0,0,0,0]; label ?']} color="white" />
      {[0, 1].map(c => {
        const x = 12 + c * 220;
        return <g key={c}>
          <Arrow x1={x + 98} y1={78} x2={x + 98} y2={106} color="white" />
          <Port x={x} y={108} width={196} lines={[`lookup θ${c ? '₁' : '₀'}(free)`, c ? '= 4/11' : '= 1/7']} color={wordColors[0]} />
          <Arrow x1={x + 98} y1={174} x2={x + 98} y2={202} color={classColors[c]} />
          <Port x={x} y={204} width={196} lines={[`× class ${c} prior ${c ? '2/3' : '1/3'}`, c ? '= 8/33' : '= 1/21']} color={classColors[c]} />
          <Arrow x1={x + 98} y1={270} x2={x + 98} y2={298} color={classColors[c]} />
        </g>;
      })}
      <Port x={12} y={300} width={416} lines={['shared evidence 1/21 + 8/33 = 67/231', 'divide both joint weights by it:', 'P(0 | Q) = 11/67    P(1 | Q) = 56/67']} />
    </Svg>
  </>;
}

export function DataRolePorts() {
  const training = recordStackGeometry(12, 40, 2);
  return <>
    <Svg height={510} label="Labelled training record cells enter count fitting, which freezes a named vocabulary and class table">
      <RecordStack x={12} y={40} label="training records (symbolic)"
        rows={[['T₀', 'x₀₀', 'x₀₁', 'y(T₀)'], ['T₁', 'x₁₀', 'x₁₁', 'y(T₁)']]} />
      <Arrow x1={training.featureCentre} y1={training.bottom} x2={training.featureCentre} y2={168} />
      <Arrow x1={training.targetCentre} y1={training.bottom} x2={training.targetCentre} y2={168} />
      <Port x={12} y={170} width={416} lines={['FIT: count words and class mass', 'from training features + targets']} />
      <Arrow x1={220} y1={236} x2={220} y2={260} />
      <Port x={12} y={262} width={416} lines={['FREEZE fitted state:', 'vocabulary, θ table and class prior']} />
      <Arrow x1={220} y1={328} x2={220} y2={352} />
      <Text x={12} y={374}>fitted vocabulary and class table</Text>
      {words.map((word, column) => <g key={word}>
        <Text x={122 + column * 68} y={402} anchor="middle" color={wordColors[column]}>{word}</Text>
        {[0, 1].map(c => <g key={c}>
          <rect x={90 + column * 68} y={412 + c * 44} width={64} height={38} fill="none" stroke={classColors[c]} />
          <Text x={122 + column * 68} y={437 + c * 44} anchor="middle" color={wordColors[column]}>θ{'₀₁'[c]},{'₀₁₂₃₄'[column]}</Text>
        </g>)}
      </g>)}
      <Text x={12} y={437} color={classColors[0]}>class 0</Text>
      <Text x={12} y={481} color={classColors[1]}>class 1</Text>
    </Svg>
    <Svg height={515} label="Held-out features enter frozen prediction; targets enter evaluation only; the query's target slot stays empty">
      {['validation record', 'test record', 'new query'].map((role, index) => {
        const y = 20 + index * 165;
        const id = ['V₀', 'E₀', 'Q'][index];
        const query = index === 2;
        return <g key={role}>
          <Text x={12} y={y + 14}>{role}</Text>
          <rect x={12} y={y + 28} width={120} height={40} fill="none" stroke="#757580" />
          <Text x={20} y={y + 54}>{id}: x₀, x₁</Text>
          <rect x={12} y={y + 84} width={120} height={40} fill="none" stroke={query ? 'white' : '#757580'} />
          <Text x={20} y={y + 110} color={query ? 'white' : 'currentColor'}>{query ? 'target ?' : `y(${id})`}</Text>
          <Arrow x1={132} y1={y + 48} x2={154} y2={y + 48} dashed />
          <Port x={156} y={y + 28} width={110} lines={['INFER', 'frozen θ, π']} dashed />
          <Arrow x1={266} y1={y + 48} x2={280} y2={y + 48} dashed />
          <Port x={282} y={y + 28} width={66} lines={[`p(${id})`]} dashed />
          {!query ? <>
            <Arrow x1={348} y1={y + 48} x2={362} y2={y + 48} dashed />
            <Port x={364} y={y + 28} width={64} lines={['EVAL']} dashed />
            <line x1={132} y1={y + 104} x2={396} y2={y + 104} stroke="#93939c" strokeWidth={1.6} strokeDasharray="5 4" />
            <Arrow x1={396} y1={y + 104} x2={396} y2={y + 72} dashed />
            <Text x={142} y={y + 132}>target → evaluation only</Text>
          </> : <Lines x={142} y={y + 112} lines={['empty slot: no target enters', 'prediction or fitting']} />}
        </g>;
      })}
    </Svg>
  </>;
}

export function CalibrationRolePorts() {
  const rows = prefix => [[prefix + '₀', 'x₀₀', 'x₀₁', `y(${prefix}₀)`], [prefix + '₁', 'x₁₀', 'x₁₁', `y(${prefix}₁)`], ['⋮', '⋮', '⋮', '⋮']];
  const g = recordStackGeometry(12, 40, 3);
  const headers = ['ID', 'x₀', 'x₁', 'target'];
  return <>
    <Svg height={376} label="800 base records send features and targets to the base fit, then the complete base freezes">
      <RecordStack x={12} y={40} label="800 base-fit rows (symbolic slots)" rows={rows('B')} headers={headers} />
      <Arrow x1={g.featureCentre} y1={g.bottom} x2={g.featureCentre} y2={204} />
      <Arrow x1={g.targetCentre} y1={g.bottom} x2={g.targetCentre} y2={204} />
      <Port x={12} y={206} width={200} lines={['FIT base Gaussian', 'features input']} />
      <Port x={228} y={206} width={200} lines={['FIT base', 'targets y(B₀), …']} />
      <Arrow x1={112} y1={272} x2={112} y2={298} />
      <Arrow x1={328} y1={272} x2={328} y2={298} />
      <Port x={12} y={300} width={416} lines={['FREEZE the complete base:', 'representation + fitted state']} />
    </Svg>
    <Svg height={472} label="800 calibration feature rows reach the frozen base; only their separate targets fit the score mapping">
      <RecordStack x={12} y={40} label="800 calibration rows, disjoint from base" rows={rows('C')} headers={headers} />
      <Arrow x1={g.featureCentre} y1={g.bottom} x2={g.featureCentre} y2={204} dashed />
      <Port x={12} y={206} width={200} lines={['frozen base INFER', 'no base fitting']} dashed />
      <Arrow x1={112} y1={272} x2={112} y2={298} dashed />
      <Port x={12} y={300} width={200} lines={['fresh scores', 'p(C₀), p(C₁), …']} dashed />
      <Arrow x1={112} y1={366} x2={112} y2={394} />
      <Arrow x1={g.targetCentre} y1={g.bottom} x2={g.targetCentre} y2={394} />
      <Lines x={g.targetCentre + 12} y={250} lines={['calibration', 'targets fit', 'the mapping', 'only']} />
      <Port x={12} y={396} width={416} lines={['FIT mapping g', 'score input + target input']} />
    </Svg>
    <Svg height={566} label="The same 1200 test records and targets evaluate both frozen raw and mapped predictions without fitting">
      <RecordStack x={12} y={40} label="1,200 untouched test rows" rows={rows('E')} headers={headers} />
      <Arrow x1={g.featureCentre} y1={g.bottom} x2={g.featureCentre} y2={204} dashed />
      <Port x={12} y={206} width={200} lines={['frozen base INFER', 'p(E₀), p(E₁), …']} dashed />
      <Arrow x1={112} y1={272} x2={112} y2={298} dashed />
      <Port x={12} y={300} width={200} lines={['raw route', 'p(E₀), …']} dashed />
      <Arrow x1={112} y1={366} x2={112} y2={392} dashed />
      <Port x={12} y={394} width={200} lines={['frozen mapping g', 'g(p(E₀)), …']} dashed />
      <Arrow x1={112} y1={460} x2={112} y2={486} dashed />
      <line x1={212} y1={333} x2={240} y2={333} stroke="#93939c" strokeWidth={1.6} strokeDasharray="5 4" />
      <Arrow x1={240} y1={333} x2={240} y2={486} dashed />
      <Arrow x1={g.targetCentre} y1={g.bottom} x2={g.targetCentre} y2={486} dashed />
      <Lines x={g.targetCentre + 12} y={250} lines={['test', 'targets:', 'evaluation', 'only']} />
      <Port x={12} y={488} width={416} lines={['EVALUATE both routes', 'same E row IDs, same targets y(E)']} dashed />
    </Svg>
  </>;
}

export function MergeGeometry({ value }) {
  const { a, b, left, right, merged } = value;
  const origin = merged.n ? merged.mean : 0;
  const span = Math.max(1, ...[...a, ...b].map(x => Math.abs(x - origin)));
  const readingScale = 170 / span;
  const at = reading => 220 + (reading - origin) * readingScale;
  const offsetA = left.n ? left.mean - origin : 0;
  const offsetB = right.n ? right.mean - origin : 0;
  const shiftedA = left.n * offsetA * offsetA;
  const shiftedB = right.n * offsetB * offsetB;
  const areas = [left.M2, shiftedA, right.M2, shiftedB, merged.M2];
  const sideScale = 80 / Math.max(1, ...areas.map(area => Math.sqrt(area)));
  const labelled = readings => {
    const shown = [];
    [...readings].sort((p, q) => p - q).forEach(reading => {
      if (shown.length < 6 && (!shown.length || at(reading) - at(shown.at(-1)) >= 40)) shown.push(reading);
    });
    return shown;
  };
  const cells = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]];
  const titles = ['A within M2', 'A recentering', 'B within M2', 'B recentering', 'merged M2'];
  return <>
    <Svg height={265} label="Group readings, group means and their offsets from the merged mean on one reading axis">
      {[{ readings: a, group: left, offset: offsetA, name: 'A', color: '#b79cff' },
        { readings: b, group: right, offset: offsetB, name: 'B', color: '#78d3ea' }].map(({ readings, group, offset, name, color }, index) => {
        const y = 20 + index * 110;
        return <g key={name}>
          <Text x={12} y={y + 12} color={color}>group {name}: n={group.n}{group.n ? `, mean ${f(group.mean)}, offset ${f(offset)}` : ' (empty)'}</Text>
          <line x1={40} y1={y + 50} x2={400} y2={y + 50} stroke="#777" />
          {readings.map((reading, row) => <g key={row}>
            <line x1={at(reading)} y1={y + 42} x2={at(group.mean)} y2={y + 42} stroke={color} strokeOpacity={.5} />
            <circle cx={at(reading)} cy={y + 50} r={4} fill={color}>
              <title>{name}{row}: reading {reading}; centered deviation {reading - group.mean}</title>
            </circle>
          </g>)}
          {labelled(readings).map((reading, row) => <Text key={row} x={at(reading)} y={y + 92} anchor="middle">{f(reading)}</Text>)}
          {group.n > 0 && <>
            <circle cx={at(group.mean)} cy={y + 50} r={7} fill="none" stroke={color} strokeWidth={2} />
            {Math.abs(offset * readingScale) > 10 && <Arrow x1={at(group.mean)} y1={y + 66} x2={220} y2={y + 66} color={color} />}
          </>}
          <line x1={220} y1={y + 30} x2={220} y2={y + 72} stroke="white" strokeDasharray="4 3" />
        </g>;
      })}
      <Text x={220} y={252} anchor="middle">dashed white: merged mean {f(origin)}</Text>
    </Svg>
    <Svg height={360} label="Centered within-group squared areas and both recentering squared areas add to merged M2">
      {areas.map((area, index) => {
        const [column, row] = cells[index];
        const x = 12 + column * 142,
          top = row * 180;
        const side = Math.sqrt(area) * sideScale;
        const color = index < 2 ? '#b79cff' : index < 4 ? '#78d3ea' : '#bbb';
        return <g key={titles[index]}>
          <Text x={x} y={top + 16}>{titles[index]}</Text>
          {area ? <rect x={x} y={top + 28} width={side} height={side} data-nb-square-area={area} data-nb-area-scale={sideScale * sideScale}
            fill={color} fillOpacity={.25} stroke={color} />
            : <Text x={x} y={top + 64}>zero area</Text>}
          <Text x={x} y={top + 134}>area {f(area)}</Text>
          {(index === 1 || index === 3) && <Text x={x} y={top + 156}>{index === 1 ? left.n : right.n} × ({f(index === 1 ? offsetA : offsetB)})²</Text>}
          {index !== 4 && <Text x={x + 116} y={top + 74} size={20}>{index === 3 ? '=' : '+'}</Text>}
        </g>;
      })}
    </Svg>
    <Svg height={215} label="Both recentering squares form the between-group correction and join the two within-group M2 values">
      <Port x={12} y={12} width={416} lines={['recentering A + recentering B', `${f(shiftedA)} + ${f(shiftedB)} = ${f(merged.correction)}`]} />
      <Arrow x1={220} y1={78} x2={220} y2={102} />
      <Port x={12} y={104} width={416} lines={['M2(A) + M2(B) + correction', `${f(left.M2)} + ${f(right.M2)} + ${f(merged.correction)} = ${f(merged.M2)}`]} />
      <Text x={12} y={200}>δ = {f(merged.delta)}; δ² × n(A) × n(B) / n = {f(merged.correction)}</Text>
    </Svg>
  </>;
}

export function StudyFeatureUnits() {
  return <>
    <Svg height={490} label="Illustrative word and character numerators within known denominators form percentages">
      {['word positions', 'character positions'].map((kind, row) => {
        const y = 10 + row * 240;
        const color = row ? '#78d3ea' : wordColors[0];
        return <g key={kind}>
          <Text x={12} y={y + 16}>{kind}: 20 in total</Text>
          {Array.from({ length: 20 }, (_, index) => {
            const selected = index === 0 || index === 3;
            const x = 12 + (index % 10) * 41;
            const top = y + 28 + Math.floor(index / 10) * 40;
            return <g key={index}>
              <rect x={x} y={top} width={38} height={34} fill={selected ? color : 'none'}
                fillOpacity={selected ? .25 : 1} stroke={selected ? color : '#777'} />
              <Text x={x + 19} y={top + 23} anchor="middle" color={selected ? color : '#aaa'}>
                {selected ? row ? '$' : 'free' : index + 1}
              </Text>
            </g>;
          })}
          <Arrow x1={220} y1={y + 108} x2={220} y2={y + 130} />
          <Port x={12} y={y + 132} width={416}
            lines={[row ? 'character $: numerator 2' : 'word free: numerator 2', 'denominator 20 in these positions', '100 × 2/20 = 10%']} color={color} />
        </g>;
      })}
    </Svg>
    <Svg height={330} label="Illustrative capital-letter runs have explicit lengths, average, longest and total">
      <Text x={12} y={22}>capital-letter runs: AB / CDEF / GH</Text>
      {['AB', 'CDEF', 'GH'].map((run, index) => <g key={run}>
        <Text x={12} y={64 + index * 46}>run {index + 1}</Text>
        {Array.from(run).map((letter, position) => <g key={position}>
          <rect x={70 + position * 36} y={40 + index * 46} width={34} height={34} fill="none" stroke="#f49c91" />
          <Text x={87 + position * 36} y={63 + index * 46} anchor="middle">{letter}</Text>
        </g>)}
        <Text x={230} y={64 + index * 46}>length {run.length}</Text>
      </g>)}
      <Arrow x1={220} y1={182} x2={220} y2={204} />
      <Port x={12} y={206} width={416} lines={['3 runs; lengths [2, 4, 2]', 'average = (2+4+2)/3 = 8/3', 'longest = 4; total = 8', 'three different measurement units']} />
    </Svg>
  </>;
}

export function StudyGroups() {
  return <Svg height={460} label="Each exact-vector group has one assignment edge to one disjoint role; a conflicting group keeps both labels">
    {[
      { role: 'training', rows: 2811, ham: 1682, spam: 1129, id: 'A', labels: [0, 1], operation: 'fit scaler + estimator' },
      { role: 'validation', rows: 890, ham: 547, spam: 343, id: 'B', labels: [0, 0], operation: 'candidate selection only' },
      { role: 'test', rows: 900, ham: 559, spam: 341, id: 'C', labels: [1, 1], operation: 'locked reports only' },
    ].map(({ role, rows, ham, spam, id, labels, operation }, index) => {
      const y = 10 + index * 150;
      return <g key={role}>
        <rect x={12} y={y} width={150} height={118} fill="none" stroke={index === 0 ? 'white' : '#aaa'} />
        <Text x={22} y={y + 26}>whole group g{id}</Text>
        {labels.map((c, row) => <g key={row}>
          <Mark x={30} y={y + 58 + row * 34} c={c} />
          <Text x={46} y={y + 64 + row * 34}>features z({id})</Text>
        </g>)}
        <Arrow x1={162} y1={y + 59} x2={196} y2={y + 59} />
        <rect x={200} y={y} width={228} height={118} fill="none" stroke="#aaa" />
        <Lines x={210} y={y + 26} lines={[`${role}: ${rows.toLocaleString('en-US')} rows`, `${ham.toLocaleString('en-US')} ham / ${spam.toLocaleString('en-US')} spam`, `holds every row of g${id}`, operation]} />
      </g>;
    })}
  </Svg>;
}

export function SavedQueryPorts({ value }) {
  const { raw, family } = value;
  return <Svg height={342} label="A separate unlabelled statistical query enters only the saved representation and model state">
    {[0, 54, 55, 56].map((index, column) => <g key={index}>
      <rect x={12 + column * 104} y={12} width={98} height={76} fill="none" stroke="white" />
      <Text x={20 + column * 104} y={40}>{['0 make %', '54 avg', '55 longest', '56 total'][column]}</Text>
      <Text x={20 + column * 104} y={70}>{f(raw[index])}</Text>
    </g>)}
    <Text x={12} y={114}>target slot: ?</Text>
    <Arrow x1={220} y1={124} x2={220} y2={148} dashed />
    <Port x={12} y={150} width={416} lines={['saved ' + family + ' state', 'representation + parameters', 'INFER only; no fitting']} dashed />
    <Arrow x1={220} y1={240} x2={220} y2={264} dashed />
    <Port x={12} y={266} width={416} lines={['query posterior and stable logs', 'label still ?']} dashed />
  </Svg>;
}
