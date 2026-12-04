import { useState } from 'react';
import { BIO_LABELS, chainDistribution, initialFactors, legalBio } from '../../data/crf-models.js';
import data from '../../data/crf-data.json';
import independentData from '../../data/crf-independent-dev.json';
import { Canvas, Cross, Figure, Key, Label, Sub, Table, ink, round, signed, textWidth, trim } from './CrfShared.jsx';

/* ============================================================ §1 · HMM beside the linear-chain CRF */

const sentence = ['Maya', 'Chen', 'joined', 'Cedar', 'Labs'];
const sentenceTags = ['B-PER', 'I-PER', 'O', 'B-ORG', 'I-ORG'];

function columns(W, count, pad = 4) {
  const colW = (W - 2 * pad) / count;
  return { colW, cx: index => pad + colW * (index + 0.5) };
}

function HmmPanel() {
  return <Canvas label="Hidden Markov model over the five words Maya Chen joined Cedar Labs: label nodes y1 to y5 in a row with arrows from each label to the next, and an arrow from each label down to its shaded, observed word node x1 to x5. The model describes p(x, y), how labels and words are generated together."
    height={(W, fs) => { const r = Math.max(14, 1.05 * fs); return 1.5 * fs + 6 + 2 * r + 1.8 * fs + 2 * r + 1.4 * fs + 6; }}>
    {({ width: W, fs, arrow }) => {
      const r = Math.max(14, 1.05 * fs);
      const { cx } = columns(W, 5);
      const yY = 1.5 * fs + 6 + r;
      const yX = yY + 2 * r + 1.8 * fs;
      return <>
        <Label x={4} y={fs} fill={ink.text} weight="600">HMM · models p(x, y)</Label>
        {sentence.map((word, index) => <g key={word}>
          {index < 4 && <line {...trim(cx(index), yY, cx(index + 1), yY, r, r, 3)} stroke={ink.neutral} strokeWidth="1.6" markerEnd={arrow('n')} />}
          <line {...trim(cx(index), yY, cx(index), yX, r, r, 3)} stroke={ink.neutral} strokeWidth="1.6" markerEnd={arrow('n')} />
          <circle cx={cx(index)} cy={yY} r={r} fill={ink.ground} stroke={ink.neutral} strokeWidth="1.6" />
          <Label x={cx(index)} y={yY + 0.35 * fs} anchor="middle" fill={ink.text}><Sub fs={fs} base="y" index={index + 1} /></Label>
          <circle cx={cx(index)} cy={yX} r={r} fill="#2b2119" stroke={ink.peach} strokeWidth="1.6" />
          <Label x={cx(index)} y={yX + 0.35 * fs} anchor="middle" fill={ink.peach}><Sub fs={fs} base="x" index={index + 1} /></Label>
          <Label x={cx(index)} y={yX + r + 1.15 * fs} anchor="middle" fill={ink.neutral}>{word}</Label>
        </g>)}
      </>;
    }}
  </Canvas>;
}

function CrfPanel() {
  return <Canvas label="Linear-chain CRF over the same five words: label nodes y1 to y5 joined by undirected lines through violet pair-factor squares; under each label an input-factor square e1 to e5 connects down to one shaded band holding the whole observed sentence. One legal labeling B-PER I-PER O B-ORG I-ORG is printed above the label nodes. The model describes p(y | x) only."
    height={(W, fs) => { const r = Math.max(14, 1.05 * fs); return 1.5 * fs + 6 + 1.3 * fs + 2 * r + 1.2 * fs + 0.8 * fs + 1.2 * fs + 1.9 * fs + 1.5 * fs + 6; }}>
    {({ width: W, fs }) => {
      const r = Math.max(14, 1.05 * fs);
      const s = Math.max(9, 0.6 * fs);
      const { colW, cx } = columns(W, 5);
      const yTag = 1.5 * fs + 6 + fs;
      const yY = yTag + 0.3 * fs + r;
      const yE = yY + r + 1.2 * fs + s / 2;
      const yBand = yE + s / 2 + 1.2 * fs;
      const bandH = 1.9 * fs;
      return <>
        <Label x={4} y={fs} fill={ink.text} weight="600">CRF · models p(y | x)</Label>
        <rect x={3} y={yBand} width={W - 6} height={bandH} rx="3" fill="#2b2119" stroke={ink.peach} strokeWidth="1.4" />
        {sentence.map((word, index) => <g key={word}>
          {index < 4 && <>
            <line x1={cx(index) + r} y1={yY} x2={cx(index) + colW / 2 - s / 2} y2={yY} stroke={ink.neutral} strokeWidth="1.6" />
            <line x1={cx(index) + colW / 2 + s / 2} y1={yY} x2={cx(index + 1) - r} y2={yY} stroke={ink.neutral} strokeWidth="1.6" />
            <rect x={cx(index) + colW / 2 - s / 2} y={yY - s / 2} width={s} height={s} fill={ink.panel} stroke={ink.violet} strokeWidth="1.8" />
          </>}
          <line x1={cx(index)} y1={yY + r} x2={cx(index)} y2={yE - s / 2} stroke={ink.neutral} strokeWidth="1.6" />
          <line x1={cx(index)} y1={yE + s / 2} x2={cx(index)} y2={yBand} stroke={ink.peach} strokeWidth="1.4" />
          <rect x={cx(index) - s / 2} y={yE - s / 2} width={s} height={s} fill={ink.panel} stroke={ink.peach} strokeWidth="1.8" />
          <Label x={cx(index) + s / 2 + 0.25 * fs} y={yE + 0.35 * fs} fill={ink.peach}><Sub fs={fs} base="e" index={index + 1} /></Label>
          <Label x={cx(index)} y={yTag} anchor="middle" fill={ink.focus}>{sentenceTags[index]}</Label>
          <circle cx={cx(index)} cy={yY} r={r} fill={ink.ground} stroke={ink.neutral} strokeWidth="1.6" />
          <Label x={cx(index)} y={yY + 0.35 * fs} anchor="middle" fill={ink.text}><Sub fs={fs} base="y" index={index + 1} /></Label>
          <Label x={cx(index)} y={yBand + 1.25 * fs} anchor="middle" fill={ink.text}>{word}</Label>
        </g>)}
        <Label x={4} y={yBand + bandH + 1.2 * fs} fill={ink.peach}>x observed · not modelled</Label>
      </>;
    }}
  </Canvas>;
}

export function CrfModelsFigure() {
  return <Figure label="Hidden Markov model beside a linear-chain CRF over the same five words"
    caption={<><strong>The same five words under two models.</strong> Above, an HMM generates each label from the previous one and each word from its label. Below, a linear-chain CRF takes the whole sentence as given and only scores labelings of it.</>}>
    <HmmPanel />
    <CrfPanel />
    <Key items={[
      { name: 'label y (unknown)', colour: ink.neutral, mark: 'ring' },
      { name: 'observed input x', colour: ink.peach, mark: 'block' },
      { name: 'input factor e', colour: ink.peach, mark: 'factor' },
      { name: 'pair factor', colour: ink.violet, mark: 'factor' },
      { name: 'one legal labeling', colour: ink.focus, mark: 'dot' },
    ]} />
  </Figure>;
}

/* ============================================================ two-position trellis (§2, §3, §9) */

const pathKey = (i, j) => 'AB'[i] + 'AB'[j];

/** Geometry shared by every view of the two-position trellis. */
export function trellisLayout(W, fs, sideText) {
  const r = Math.max(12, 0.9 * fs);
  const ringGap = 0.4 * fs;
  const sideW = Math.max(...sideText.map(text => textWidth(text, fs))) + 4;
  const x1 = sideW + r + ringGap + 0.3 * fs + 4;
  const x2 = W - x1;
  const D = x2 - x1;
  const H = Math.max(4.6 * fs, Math.min(7 * fs, 0.72 * D));
  const yA = Math.max(2.9 * fs, 1.8 * fs + r);
  const yB = yA + H;
  return { r, ringGap, x1, x2, D, H, yA, yB, tan: H / D, sideGap: r + ringGap + 0.3 * fs };
}

/** The four pair edges and the two A/B nodes at each position.
 * `edgeStyle(name)` returns {stroke, width, dash}; `nodeStroke(position, label)` colours rings;
 * `rings` lists [position, label] pairs that get a blue independent-choice ring. */
export function TrellisBody({ L, fs, model, edgeStyle, nodeStroke = () => ink.neutral, rings = [], pairLabels = false, header = true }) {
  const nodeX = position => (position ? L.x2 : L.x1);
  const nodeY = label => (label ? L.yB : L.yA);
  const wedgeX = L.x1 + Math.max(L.r + 0.6 * fs, 2.7 * fs / L.tan);
  return <>
    {header && <>
      <Label x={L.x1} y={fs} anchor="middle" fill={ink.neutral}>t = 1</Label>
      <Label x={L.x2} y={fs} anchor="middle" fill={ink.neutral}>t = 2</Label>
    </>}
    {model.paths.map(path => {
      const style = edgeStyle(path.name);
      return <line key={path.name} {...trim(L.x1, nodeY(path.i), L.x2, nodeY(path.j), L.r, L.r, 2)}
        stroke={style.stroke} strokeWidth={style.width} strokeDasharray={style.dash} strokeLinecap="round" />;
    })}
    {pairLabels && <>
      <Label x={(L.x1 + L.x2) / 2} y={L.yA - 0.5 * fs} anchor="middle" fill={ink.violet}>×{round(model.factors[4], 3)}</Label>
      <Label x={wedgeX} y={L.yA + 1.4 * fs} fill={ink.violet}>×{round(model.factors[5], 3)}</Label>
      <Label x={wedgeX} y={L.yB - 0.7 * fs} fill={ink.violet}>×{round(model.factors[6], 3)}</Label>
      <Label x={(L.x1 + L.x2) / 2} y={L.yB + 1.2 * fs} anchor="middle" fill={ink.violet}>×{round(model.factors[7], 3)}</Label>
    </>}
    {rings.map(([position, label]) => <circle key={`ring${position}${label}`} cx={nodeX(position)} cy={nodeY(label)} r={L.r + L.ringGap} fill="none" stroke={ink.blue} strokeWidth="2" />)}
    {[0, 1].flatMap(position => [0, 1].map(label => <g key={`${position}${label}`}>
      <circle cx={nodeX(position)} cy={nodeY(label)} r={L.r} fill={ink.ground} stroke={nodeStroke(position, label)} strokeWidth="2" />
      <Label x={nodeX(position)} y={nodeY(label) + 0.35 * fs} anchor="middle" fill={ink.text}>{'AB'[label]}</Label>
    </g>))}
  </>;
}

/** Bars for the four complete paths on one 0–Z mass scale. */
export function PathBars({ model, highlight = [], label }) {
  const describe = label || `Four complete paths on one mass scale from 0 to Z = ${round(model.partition, 4)}: ${model.paths.map(path => `${path.name} mass ${round(path.mass, 4)}, probability ${round(path.probability, 4)}`).join('; ')}.`;
  return <Canvas label={describe} height={(W, fs) => 4 * 2.7 * fs + 0.4 * fs}>
    {({ width: W, fs }) => {
      const rowH = 2.7 * fs;
      const pText = 'p = 0.0000';
      const right = W - textWidth(pText, fs) - 0.4 * fs;
      const x0 = 2;
      return model.paths.map((path, index) => {
        const top = index * rowH;
        const on = highlight.includes(path.name);
        const width = Math.max(0, (right - x0) * path.mass / model.partition);
        return <g key={path.name}>
          <Label x={x0} y={top + fs} fill={on ? ink.focus : ink.text} weight={on ? 600 : undefined}>{path.name}  {path.factors.map(value => round(value, 3)).join(' × ')} = {round(path.mass, 4)}</Label>
          <rect x={x0} y={top + 1.35 * fs} width={right - x0} height={0.75 * fs} fill="none" stroke={ink.faint} strokeWidth="1" />
          <rect x={x0} y={top + 1.35 * fs} width={width} height={0.75 * fs} fill={on ? ink.focus : ink.muted} />
          <Label x={W - 2} y={top + 1.35 * fs + 0.7 * fs} anchor="end" fill={on ? ink.focus : ink.neutral}>p = {round(path.probability, 4)}</Label>
        </g>;
      });
    }}
  </Canvas>;
}

export function CrfPathBars() {
  const model = chainDistribution(initialFactors);
  return <Figure label="Four complete path masses on one scale"
    caption={<><strong>Four labelings share one total, Z = 30.</strong> Each bar is a path's mass on the same 0–30 scale; its probability is that mass divided by 30.</>}>
    <PathBars model={model} highlight={['AB']} />
    <p className="crf-figure-note">Group the bars by their first label: AA and AB together hold 3 + 24 = 27 of the 30, so the first label is A with probability 0.9; BA and BB hold 1 + 2 = 3, probability 0.1.</p>
  </Figure>;
}

/* ============================================================ §3 · forward and backward messages */

export function CrfMessagesFigure() {
  const model = chainDistribution(initialFactors);
  const alpha = [[3, 1], [4, 26]];
  const beta = [[9, 3], [1, 1]];
  const side = ['α 26', 'β 9'];
  return <Figure label="Forward and backward messages meet at a cut"
    caption={<><strong>Cut the trellis at t = 1 and multiply what arrives from each side.</strong> Next to every node, α is the total mass of the prefixes ending there and β the total mass of the suffixes leaving it.</>}>
    <Canvas label="The two-position trellis. At t = 1, node A has alpha 3 and beta 9, node B has alpha 1 and beta 3; a dashed amber line marks the cut through t = 1. At t = 2, node A has alpha 4 and beta 1, node B has alpha 26 and beta 1. Under each column the products: at t = 1, A 3·9 = 27 and B 1·3 = 3, summing to Z = 30; at t = 2, A 4·1 = 4 and B 26·1 = 26, also 30."
      height={(W, fs) => { const L = trellisLayout(W, fs, side); return L.yB + L.r + 1.4 * fs + 3 * 1.45 * fs + 6; }}>
      {({ width: W, fs }) => {
        const L = trellisLayout(W, fs, side);
        const products = [
          ['A: 3·9 = 27', 'B: 1·3 = 3', 'sum 30 = Z'],
          ['A: 4·1 = 4', 'B: 26·1 = 26', 'sum 30 = Z'],
        ];
        const top = L.yB + L.r + 1.4 * fs;
        const centre = (x, text) => Math.min(W - textWidth(text, fs) / 2 - 1, Math.max(textWidth(text, fs) / 2 + 1, x));
        return <>
          {[[1.4 * fs, L.yA - L.r - 2], [L.yA + L.r + 2, L.yB - L.r - 2], [L.yB + L.r + 2, L.yB + L.r + 0.3 * fs]].map(([y1, y2]) => <line key={y1} x1={L.x1} y1={y1} x2={L.x1} y2={y2} stroke={ink.focus} strokeWidth="1.8" strokeDasharray="5 4" />)}
          <TrellisBody L={L} fs={fs} model={model} edgeStyle={() => ({ stroke: ink.edge, width: 1.6 })} />
          {[0, 1].map(position => [0, 1].map(label => {
            const x = position ? L.x2 + L.sideGap : L.x1 - L.sideGap;
            const anchor = position ? 'start' : 'end';
            const y = label ? L.yB : L.yA;
            return <g key={`${position}${label}`}>
              <Label x={x} y={y - 0.4 * fs} anchor={anchor} fill={ink.cyan}>α {alpha[position][label]}</Label>
              <Label x={x} y={y + 1.05 * fs} anchor={anchor} fill={ink.violet}>β {beta[position][label]}</Label>
            </g>;
          }))}
          {products.map((lines, position) => lines.map((text, row) => <Label key={`${position}${row}`}
            x={centre(position ? L.x2 : L.x1, text)} y={top + row * 1.45 * fs} anchor="middle" fill={row === 2 ? ink.focus : ink.text}>{text}</Label>))}
        </>;
      }}
    </Canvas>
    <Key items={[
      { name: 'α: prefix mass', colour: ink.cyan, mark: 'block' },
      { name: 'β: suffix mass', colour: ink.violet, mark: 'block' },
      { name: 'the cut at t = 1', colour: ink.focus, line: true, dash: '5 4', width: 1.8 },
    ]} />
  </Figure>;
}

/* ============================================================ §4 · observed minus expected count */

export function CrfCountFigure() {
  const [gold, setGold] = useState('AB');
  const observed = gold === 'AB' ? 1 : 0;
  const expected = 0.8;
  const gradient = observed - expected;
  return <Figure label="Observed and expected A to B counts" caption={<><strong>Observed count minus expected count.</strong> The model is fixed at the worked factors, so it expects 0.8 A → B edges. The gold path decides the observed count.</>}>
    <Canvas label={`Two bars on a 0 to 1 scale: the observed A to B count in gold path ${gold} is ${observed}; the model's expected count is 0.8. A bracket between the bar ends shows the gradient ${signed(gradient, 3)}.`}
      height={(W, fs) => 7.8 * fs}>
      {({ width: W, fs }) => {
        const gutter = textWidth('expected', fs) + 0.6 * fs;
        const right = W - textWidth('1', fs) / 2 - 4;
        const x = value => gutter + (right - gutter) * value;
        const yObs = 0.4 * fs, yExp = 1.9 * fs, barH = 0.9 * fs;
        const yAxis = yExp + barH + 0.5 * fs;
        const yBracket = yAxis + 2.3 * fs;
        const lo = Math.min(observed, expected), hi = Math.max(observed, expected);
        const mid = (x(lo) + x(hi)) / 2;
        const bracketText = `observed − expected = ${signed(gradient, 3)}`;
        const labelX = Math.min(W - textWidth(bracketText, fs) / 2 - 2, Math.max(textWidth(bracketText, fs) / 2 + 2, mid));
        return <>
          <Label x={2} y={yObs + 0.75 * fs} fill={ink.text}>observed</Label>
          <rect x={gutter} y={yObs} width={Math.max(0, x(observed) - gutter)} height={barH} fill={ink.gold} />
          <Label x={2} y={yExp + 0.75 * fs} fill={ink.blue}>expected</Label>
          <rect x={gutter} y={yExp} width={x(expected) - gutter} height={barH} fill={ink.blue} />
          <line x1={gutter} x2={right} y1={yAxis} y2={yAxis} stroke={ink.edge} strokeWidth="1.2" />
          {[0, 0.5, 1].map(value => <g key={value}>
            <line x1={x(value)} x2={x(value)} y1={yAxis} y2={yAxis + 5} stroke={ink.edge} strokeWidth="1.2" />
            <Label x={x(value)} y={yAxis + 5 + fs} anchor="middle">{round(value)}</Label>
          </g>)}
          <line x1={x(lo)} x2={x(hi)} y1={yBracket} y2={yBracket} stroke={ink.focus} strokeWidth="2" />
          <line x1={x(lo)} x2={x(lo)} y1={yBracket - 5} y2={yBracket + 5} stroke={ink.focus} strokeWidth="2" />
          <line x1={x(hi)} x2={x(hi)} y1={yBracket - 5} y2={yBracket + 5} stroke={ink.focus} strokeWidth="2" />
          <Label x={labelX} y={yBracket + 5 + 1.05 * fs} anchor="middle" fill={ink.focus}>{bracketText}</Label>
        </>;
      }}
    </Canvas>
    <div className="crf-controls">
      <label className="crf-select">Gold path<select value={gold} onChange={event => setGold(event.target.value)}>{['AA', 'AB', 'BA', 'BB'].map(path => <option key={path}>{path}</option>)}</select></label>
    </div>
    <p className="crf-readout" aria-live="polite">Gold path {gold} contains {observed} A → B edge{observed === 1 ? '' : 's'}. The log-likelihood gradient for the A → B log weight is {observed} − 0.8 = <strong>{signed(gradient, 3)}</strong>, so a small ascent step {gradient > 0 ? 'raises' : 'lowers'} that weight.</p>
  </Figure>;
}

/* ============================================================ §6 · BIO legality */

const bioWords = ['Maya', 'Chen', 'joined'];
const legalPath = ['B-PER', 'I-PER', 'O'];
const illegalPath = ['O', 'I-ORG', 'O'];

export function CrfBioFigure() {
  return <Figure label="BIO transitions unrolled over three words"
    caption={<><strong>Every allowed transition over three words, with one legal and one illegal labeling traced.</strong> Rows are labels and columns are positions; a thin line is a transition the mask allows. A forbidden transition has no line at all.</>}>
    <Canvas label="A trellis with rows O, B-PER, I-PER, B-ORG and I-ORG, a start node and three positions for the words Maya, Chen and joined. Thin grey lines join every allowed pair of labels. From the start node only O, B-PER and B-ORG are reachable; the start edges to I-PER and I-ORG are drawn rose and dotted with a cross because the mask removes them. The legal path B-PER, I-PER, O is drawn thick amber. The path O, I-ORG, O is drawn rose and dashed, with a cross on its forbidden O to I-ORG step."
      height={(W, fs) => 2.1 * fs + 4 * 1.75 * fs + 0.6 * fs + 6}>
      {({ width: W, fs }) => {
        const r0 = Math.max(5, 0.4 * fs);
        const gutter = textWidth('B-PER', fs) + 0.5 * fs;
        const startX = gutter + Math.max(textWidth('start', fs) / 2, r0) + 2;
        const step = (W - 2 - Math.max(r0, textWidth(bioWords[2], fs) / 2) - startX) / 3;
        const colX = column => startX + column * step;
        const rowY = row => 2.1 * fs + row * 1.75 * fs;
        const startY = rowY(2);
        const at = (column, label) => [colX(column), column ? rowY(BIO_LABELS.indexOf(label)) : startY];
        const segment = (fromColumn, fromLabel, toLabel) => {
          const [ax, ay] = at(fromColumn, fromLabel), [bx, by] = at(fromColumn + 1, toLabel);
          return trim(ax, ay, bx, by, r0, r0, 1);
        };
        const allowed = [];
        for (const label of BIO_LABELS) if (legalBio('START', label)) allowed.push([0, 'START', label]);
        for (let column = 1; column < 3; column++) for (const a of BIO_LABELS) for (const b of BIO_LABELS) if (legalBio(a, b)) allowed.push([column, a, b]);
        const masked = BIO_LABELS.filter(label => !legalBio('START', label));
        const trace = path => path.map((label, index) => [index, index ? path[index - 1] : 'START', label]);
        const forbidden = segment(1, 'O', 'I-ORG');
        const crossSize = 0.32 * fs;
        return <>
          <Label x={startX} y={fs} anchor="middle" fill={ink.neutral}>start</Label>
          {bioWords.map((word, index) => <Label key={word} x={colX(index + 1)} y={fs} anchor="middle" fill={ink.text}>{word}</Label>)}
          {BIO_LABELS.map((label, row) => <Label key={label} x={2} y={rowY(row) + 0.35 * fs} fill={ink.neutral}>{label}</Label>)}
          {allowed.map(([column, a, b]) => <line key={`${column}${a}${b}`} {...segment(column, a, b)} stroke={ink.edge} strokeWidth="1" />)}
          {masked.map(label => {
            const s = segment(0, 'START', label);
            return <g key={label}>
              <line {...s} stroke={ink.rose} strokeWidth="1.4" strokeDasharray="2 4" />
              <Cross x={(s.x1 + s.x2) / 2} y={(s.y1 + s.y2) / 2} size={0.25 * fs} />
            </g>;
          })}
          {trace(illegalPath).map(([column, a, b]) => <line key={`i${column}`} {...segment(column, a, b)} stroke={ink.rose} strokeWidth="2.4" strokeDasharray="7 5" />)}
          <Cross x={(forbidden.x1 + forbidden.x2) / 2} y={(forbidden.y1 + forbidden.y2) / 2} size={crossSize} width={2.4} />
          {trace(legalPath).map(([column, a, b]) => <line key={`l${column}`} {...segment(column, a, b)} stroke={ink.focus} strokeWidth="3.4" strokeLinecap="round" />)}
          <circle cx={startX} cy={startY} r={r0} fill={ink.ground} stroke={ink.neutral} strokeWidth="1.6" />
          {[1, 2, 3].flatMap(column => BIO_LABELS.map((label, row) => {
            const onLegal = legalPath[column - 1] === label, onIllegal = illegalPath[column - 1] === label;
            return <circle key={`${column}${label}`} cx={colX(column)} cy={rowY(row)} r={r0} fill={ink.ground}
              stroke={onLegal ? ink.focus : onIllegal ? ink.rose : ink.muted} strokeWidth={onLegal || onIllegal ? 2.2 : 1.2} />;
          }))}
        </>;
      }}
    </Canvas>
    <Key items={[
      { name: 'allowed transition', colour: ink.edge, line: true, width: 1.2 },
      { name: 'legal: B-PER → I-PER → O', colour: ink.focus, line: true, width: 3 },
      { name: 'illegal: O → I-ORG → O', colour: ink.rose, line: true, dash: '7 5' },
      { name: 'masked start edge', colour: ink.rose, mark: 'cross' },
    ]} />
    <Table caption="One-token scores: a preference versus a hard start rule" headings={['Label', 'Raw log score', 'Allowed at start', 'Masked mass']}
      rows={[['O', '0', 'yes', '1'], ['B-PER', '0', 'yes', '1'], ['I-PER', '10', 'no', '0']]} />
    <p className="crf-figure-note">Without the mask, I-PER wins with mass e<sup>10</sup>. With the start mask, Z = 2, so O and B-PER each have probability 1/2 and I-PER has probability 0. If every path were forbidden, there would be nothing left to normalize.</p>
  </Figure>;
}

/* ============================================================ §7 · the real tagger's decisions */

const tagNames = ['NOUN', 'VERB', 'OTHER'];
const optionLabel = (tokens, index) => {
  let text = '';
  for (const token of tokens) {
    const next = text ? `${text} ${token}` : token;
    if (next.length > 9 && text) return `${index + 1}. ${text} …`;
    text = next;
  }
  return `${index + 1}. ${text}`;
};
const breakable = id => id.split(/(?<=[_.-])/).flatMap((part, index) => (index ? [<wbr key={index} />, part] : [part]));

function RealTrellis({ row, independent }) {
  const n = row.tokens.length;
  const describe = `Development sentence "${row.tokens.join(' ')}" drawn top to bottom, one row per token, with columns NOUN, VERB and OTHER. The chain model's decoded path is an amber line through ${row.prediction.map(label => tagNames[label]).join(', ')}. The independent model's choices are blue rings at ${independent.map(label => tagNames[label]).join(', ')}. Gold labels are light squares at ${row.gold.map(label => tagNames[label]).join(', ')}. Grey bars in each cell show the chain model's marginal probability of that label.`;
  return <Canvas label={describe} height={(W, fs) => 1.7 * fs + n * 2 * fs + 0.4 * fs}>
    {({ width: W, fs }) => {
      const gutter = Math.max(...row.tokens.map(token => textWidth(token, fs))) + 0.6 * fs;
      const errorW = 1.4 * fs;
      const colW = (W - gutter - errorW) / 3;
      const cx = label => gutter + colW * (label + 0.5);
      const rowH = 2 * fs;
      const top = 1.7 * fs;
      const cy = index => top + rowH * (index + 0.5);
      const square = 0.62 * fs;
      const ring = 0.48 * fs;
      const dot = 0.22 * fs;
      const path = row.prediction.map((label, index) => `${cx(label).toFixed(1)},${cy(index).toFixed(1)}`).join(' ');
      return <>
        {tagNames.map((name, label) => <Label key={name} x={cx(label)} y={fs} anchor="middle" fill={ink.text}>{name}</Label>)}
        {row.tokens.map((token, index) => {
          const changed = row.prediction[index] !== independent[index];
          return <g key={index}>
            {[0, 1, 2].map(label => <rect key={label} x={cx(label) - colW / 2 + 3} y={cy(index) + 0.72 * fs} height={0.2 * fs}
              width={Math.max(0, (colW - 6) * row.marginals[index][label])} fill={ink.edge} />)}
            <Label x={2} y={cy(index) + 0.35 * fs} fill={changed ? ink.focus : ink.text} weight={changed ? 600 : undefined}>{token}</Label>
            <rect x={cx(row.gold[index]) - square} y={cy(index) - square} width={2 * square} height={2 * square} fill="none" stroke={ink.gold} strokeWidth="1.4" />
            <circle cx={cx(independent[index])} cy={cy(index)} r={ring} fill="none" stroke={ink.blue} strokeWidth="2" />
            {row.prediction[index] !== row.gold[index] && <Cross x={W - errorW / 2} y={cy(index)} size={0.3 * fs} />}
          </g>;
        })}
        <polyline points={path} fill="none" stroke={ink.focus} strokeWidth="2.6" strokeLinejoin="round" />
        {row.prediction.map((label, index) => <circle key={index} cx={cx(label)} cy={cy(index)} r={dot} fill={ink.focus} />)}
      </>;
    }}
  </Canvas>;
}

export function CrfRealFigure() {
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const row = data.development[sentenceIndex];
  const independent = independentData.development[sentenceIndex].independent;
  const n = row.tokens.length;
  const chainRight = row.prediction.filter((label, index) => label === row.gold[index]).length;
  const independentRight = independent.filter((label, index) => label === row.gold[index]).length;
  const changed = row.tokens.map((token, index) => [token, index]).filter(([, index]) => row.prediction[index] !== independent[index]);
  return <Figure label="The two fitted taggers on one development sentence"
    caption={<><strong>One development sentence, read top to bottom.</strong> The amber line is the chain model's decoded path; blue rings are the independent model's choices; light squares are the gold labels.</>}>
    <RealTrellis row={row} independent={independent} />
    <Key items={[
      { name: 'chain decoding', colour: ink.focus, line: true, width: 2.6 },
      { name: 'independent choice', colour: ink.blue, mark: 'ring' },
      { name: 'gold label', colour: ink.gold, mark: 'square' },
      { name: 'chain error', colour: ink.rose, mark: 'cross' },
      { name: 'chain marginal (bar length)', colour: ink.edge, mark: 'block' },
    ]} />
    <div className="crf-controls">
      <label className="crf-select">Development sentence<select value={sentenceIndex} onChange={event => setSentenceIndex(Number(event.target.value))}>
        {data.development.map((sentenceRow, index) => <option value={index} key={sentenceRow.id}>{optionLabel(sentenceRow.tokens, index)}</option>)}
      </select></label>
    </div>
    <p className="crf-readout" aria-live="polite">“{row.tokens.join(' ')}” — the chain model labels {chainRight} of {n} tokens correctly, the independent model {independentRight} of {n}. {changed.length
      ? <>The chain changes {changed.length === 1 ? 'one token' : `${changed.length} tokens`} (bold amber): {changed.map(([token, index]) => `${token} ${tagNames[independent[index]]} → ${tagNames[row.prediction[index]]}`).join('; ')}.</>
      : 'Both models give the same labels here.'}</p>
    <p className="crf-provenance">EWT sentence <span className="crf-id">{breakable(row.id)}</span>; its treebank UPOS tags are {row.upos.join(', ')}. <a href="/learn-assets/crf/data-provenance.md">Attribution and extraction</a> · <a href="/learn-assets/crf/ewt-sequences.json" download>Download the data</a>.</p>
  </Figure>;
}

/* ============================================================ §8 · neural encoder feeding the CRF */

function neuralLayout(W, fs) {
  const cell = Math.max(18, 1.5 * fs);
  const lane = 1.3 * fs;
  const left = lane + 2;
  const right = W - 3;
  const rowLabelW = textWidth('OTHER', fs) + 0.4 * fs;
  const scoreLeft = left + rowLabelW;
  const scoreRight = left + (right - left) * 0.56;
  const titleTokens = fs;
  const boxTop = titleTokens + 0.4 * fs, boxH = 1.7 * fs;
  const encTop = boxTop + boxH + 1.6 * fs, encH = 1.9 * fs;
  const gridTitle = encTop + encH + 1.6 * fs + 0.9 * fs;
  const gridTop = gridTitle + 0.5 * fs;
  const gridBottom = gridTop + 3 * cell;
  const crfTop = gridBottom + 1.9 * fs, crfH = 1.9 * fs;
  const branchTop = crfTop + crfH + 1.6 * fs, branchH = 3.3 * fs;
  const aCell = Math.min(cell, (right - scoreRight - 1.2 * fs) / 3);
  const aX = right - 3 * aCell;
  return { cell, lane, left, right, scoreLeft, scoreRight, titleTokens, boxTop, boxH, encTop, encH, gridTitle, gridTop, gridBottom, crfTop, crfH, branchTop, branchH, aCell, aX,
    height: branchTop + branchH + 6 };
}

export function CrfNeuralFigure() {
  return <Figure label="A neural encoder feeding CRF scores"
    caption={<><strong>One loss trains both score sources.</strong> B: batch, T: positions, H: encoder width, K: labels. Dashed amber arrows carry gradients back during training only.</>}>
    <Canvas label="Top to bottom: three observed tokens Maya, Chen, joined enter an encoder that produces vectors of shape B by T by H. A linear layer turns each token's vector into a column of three input scores, one per label NOUN, VERB, OTHER, giving shape B by T by K. Beside them, the pair-score matrix A has shape K by K. Both feed the CRF layer, which splits into a training branch, loss equals log Z minus the gold score, and a prediction branch, Viterbi to the best labels. Dashed amber gradient paths run from the training branch back up to A and to the encoder."
      height={(W, fs) => neuralLayout(W, fs).height}>
      {({ width: W, fs, arrow }) => {
        const N = neuralLayout(W, fs);
        const { cell, left, right, scoreLeft, scoreRight, aCell, aX } = N;
        const words = ['Maya', 'Chen', 'joined'];
        const tokenX = index => scoreLeft + (scoreRight - scoreLeft) * (index + 0.5) / 3;
        const boxX = index => left + (right - left) * (index + 0.5) / 3;
        const half = (left + right) / 2;
        const gradX = N.lane / 2 + 1;
        const down = (x, y1, y2) => <line x1={x} y1={y1} x2={x} y2={y2} stroke={ink.neutral} strokeWidth="1.4" markerEnd={arrow('n')} />;
        const backY = N.gridBottom + 0.95 * fs;
        const backX = aX + 1.5 * aCell + 0.6 * fs;
        return <>
          <Label x={left} y={N.titleTokens} fill={ink.neutral}>observed tokens</Label>
          {words.map((word, index) => {
            const w = textWidth(word, fs) + 0.7 * fs;
            return <g key={word}>
              <rect x={boxX(index) - w / 2} y={N.boxTop} width={w} height={N.boxH} rx="3" fill="#2b2119" stroke={ink.peach} strokeWidth="1.4" />
              <Label x={boxX(index)} y={N.boxTop + 1.15 * fs} anchor="middle" fill={ink.text}>{word}</Label>
              {down(boxX(index), N.boxTop + N.boxH + 2, N.encTop - 3)}
              {down(tokenX(index), N.encTop + N.encH + 2, N.gridTitle - 1.05 * fs)}
            </g>;
          })}
          <rect x={left} y={N.encTop} width={right - left} height={N.encH} rx="3" fill={ink.panel} stroke={ink.neutral} strokeWidth="1.4" />
          <Label x={(left + right) / 2} y={N.encTop + 1.25 * fs} anchor="middle" fill={ink.text}>encoder → (B, T, H)</Label>
          <Label x={left} y={N.gridTitle} fill={ink.peach}>scores e (B, T, K)</Label>
          <Label x={right} y={N.gridTitle} anchor="end" fill={ink.violet}>A (K, K)</Label>
          {tagNames.map((name, label) => <Label key={name} x={left} y={N.gridTop + cell * (label + 0.5) + 0.35 * fs} fill={ink.neutral}>{name}</Label>)}
          {words.map((word, index) => [0, 1, 2].map(label => <rect key={`${word}${label}`} x={tokenX(index) - cell / 2} y={N.gridTop + label * cell} width={cell} height={cell}
            fill={ink.panel} stroke={ink.peach} strokeWidth="1.2" />))}
          {[0, 1, 2].map(i => [0, 1, 2].map(j => <rect key={`a${i}${j}`} x={aX + j * aCell} y={N.gridTop + i * aCell} width={aCell} height={aCell}
            fill={ink.panel} stroke={ink.violet} strokeWidth="1.2" />))}
          {down(tokenX(1), N.gridBottom + 3, N.crfTop - 3)}
          {down(aX + 1.5 * aCell, N.gridTop + 3 * aCell + 3, N.crfTop - 3)}
          <rect x={left} y={N.crfTop} width={right - left} height={N.crfH} rx="3" fill={ink.panel} stroke={ink.focus} strokeWidth="1.6" />
          <Label x={(left + right) / 2} y={N.crfTop + 1.25 * fs} anchor="middle" fill={ink.text}>CRF: s(x, y), log Z</Label>
          {down((left + half) / 2, N.crfTop + N.crfH + 2, N.branchTop - 3)}
          {down((half + right) / 2, N.crfTop + N.crfH + 2, N.branchTop - 3)}
          <rect x={left} y={N.branchTop} width={half - left - 0.3 * fs} height={N.branchH} rx="3" fill={ink.panel} stroke={ink.neutral} strokeWidth="1.4" />
          <Label x={left + 0.4 * fs} y={N.branchTop + 1.25 * fs} fill={ink.text} weight="600">training</Label>
          <Label x={left + 0.4 * fs} y={N.branchTop + 2.55 * fs} fill={ink.text}>log Z − s(gold)</Label>
          <rect x={half + 0.3 * fs} y={N.branchTop} width={right - half - 0.3 * fs} height={N.branchH} rx="3" fill={ink.panel} stroke={ink.neutral} strokeWidth="1.4" />
          <Label x={half + 0.7 * fs} y={N.branchTop + 1.25 * fs} fill={ink.text} weight="600">prediction</Label>
          <Label x={half + 0.7 * fs} y={N.branchTop + 2.55 * fs} fill={ink.text}>Viterbi → labels</Label>
          <polyline points={`${left - 2},${N.branchTop + N.branchH / 2} ${gradX},${N.branchTop + N.branchH / 2} ${gradX},${N.encTop + N.encH / 2} ${left - 3},${N.encTop + N.encH / 2}`}
            fill="none" stroke={ink.focus} strokeWidth="1.8" strokeDasharray="6 4" markerEnd={arrow('a')} />
          <polyline points={`${gradX},${backY} ${backX},${backY} ${backX},${N.gridTop + 3 * aCell + 3}`}
            fill="none" stroke={ink.focus} strokeWidth="1.8" strokeDasharray="6 4" markerEnd={arrow('a')} />
        </>;
      }}
    </Canvas>
    <p className="crf-figure-note">Mask padded positions in both the loss and the decoder; a bidirectional encoder needs its own padding handling upstream. Rows of A are previous labels and columns are current labels.</p>
  </Figure>;
}
