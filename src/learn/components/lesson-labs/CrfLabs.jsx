import { useState } from 'react';
import { chainDistribution, normalizationBranches } from '../../data/crf-models.js';
import { Investigation } from './LessonInvestigation.jsx';
import { TrellisBody, PathBars, trellisLayout } from './CrfFigures.jsx';
import { Canvas, Key, Label, NumberSlider, Table, ink, round, signed, textWidth, trim } from './CrfShared.jsx';

/* ============================================================ §3 · can a pair preference reverse a local choice? */

const trellisStart = { second: 1, pair: 4 };
const close = (a, b) => Math.abs(a - b) <= 1e-12 * Math.max(Math.abs(a), Math.abs(b));
/** Labels an independent decoder picks at one position (ties keep both). */
const localWinners = (a, b) => (close(a, b) ? [0, 1] : a > b ? [0] : [1]);

export function CrfTrellisLab() {
  const [second, setSecond] = useState(trellisStart.second);
  const [pair, setPair] = useState(trellisStart.pair);
  const model = chainDistribution([3, 1, second, 2, 1, pair, 1, 1]);
  const first = localWinners(3, 1), later = localWinners(second, 2);
  const rings = [...first.map(label => [0, label]), ...later.map(label => [1, label])];
  const independentPaths = first.flatMap(i => later.map(j => 'AB'[i] + 'AB'[j]));
  const agree = independentPaths.join(',') === model.winners.join(',');
  const side = ['×16', '×0.25'];
  const best = model.winners;
  const onBest = (position, label) => best.some(name => name[position] === 'AB'[label]);
  const describe = `Two-position trellis. Input factors: t = 1 A ×3, B ×1; t = 2 A ×${round(second, 3)}, B ×2. Pair factors A→A ×1, A→B ×${round(pair, 3)}, B→A ×1, B→B ×1. Highest-mass path${best.length > 1 ? 's' : ''}: ${best.join(', ')} (amber). Independent per-position choice${independentPaths.length > 1 ? 's' : ''}: ${independentPaths.join(', ')} (blue rings).`;
  return <Investigation id="crf-trellis" kicker="Investigation" title="Can a pair preference reverse a local choice?">
    <Key items={[
      { name: 'highest-mass path', colour: ink.focus, line: true, width: 3.6 },
      { name: 'independent choice', colour: ink.blue, mark: 'ring' },
      { name: 'input factor', colour: ink.peach, mark: 'block' },
      { name: 'pair factor', colour: ink.violet, mark: 'block' },
    ]} />
    <Canvas label={describe} height={(W, fs) => { const L = trellisLayout(W, fs, side); return L.yB + L.r + 1.6 * fs + 4; }}>
      {({ width: W, fs }) => {
        const L = trellisLayout(W, fs, side);
        const inputs = [[3, 1], [second, 2]];
        return <>
          <TrellisBody L={L} fs={fs} model={model} pairLabels rings={rings}
            edgeStyle={name => (best.includes(name) ? { stroke: ink.focus, width: 3.6 } : { stroke: ink.edge, width: 1.6 })}
            nodeStroke={(position, label) => (onBest(position, label) ? ink.focus : ink.neutral)} />
          {[0, 1].map(position => [0, 1].map(label => <Label key={`${position}${label}`}
            x={position ? L.x2 + L.sideGap : L.x1 - L.sideGap} y={(label ? L.yB : L.yA) + 0.35 * fs}
            anchor={position ? 'start' : 'end'} fill={ink.peach}>×{round(inputs[position][label], 3)}</Label>))}
        </>;
      }}
    </Canvas>
    <PathBars model={model} highlight={best} />
    <div className="crf-controls">
      <NumberSlider label="t = 2 input factor for A" value={second} onChange={setSecond} min={0.25} max={16} step={0.25} decimals={3} />
      <NumberSlider label="A → B pair factor" value={pair} onChange={setPair} min={0.25} max={16} step={0.25} decimals={3} />
      <button type="button" className="crf-reset" onClick={() => { setSecond(trellisStart.second); setPair(trellisStart.pair); }}>Reset</button>
    </div>
    <p className="crf-readout" aria-live="polite">
      Position by position, the larger input factor picks {independentPaths.join(' or ')}. With the pair factors included, the
      largest complete mass is {round(model.paths.find(path => path.name === best[0]).mass, 4)} for {best.join(' and ')}, probability {round(model.paths.find(path => path.name === best[0]).probability, 4)} of
      Z = {round(model.partition, 4)}. {agree
        ? 'The pair factors leave the per-position choice in place.'
        : `The pair factors change the answer: the chain prefers ${best.join(' and ')}, not ${independentPaths.join(' or ')}.`}
    </p>
    <Table caption="Paths ending at each label at t = 2: summing keeps every prefix, maximizing keeps one"
      headings={['Label at t = 2', 'Forward sum α₂', 'Largest incoming mass', 'Best predecessor']}
      rows={[0, 1].map(label => ['AB'[label], round(model.forward[label], 4), round(model.maximum[label], 4), model.parents[label]])} />
  </Investigation>;
}

/* ============================================================ §5 · where does later evidence disappear? */

const biasStart = { p: 0.5, a: 0.01, b: 1 };

function branchLayout(W, fs, sideText) {
  const r = Math.max(11, 0.85 * fs);
  const endR = Math.max(6, 0.4 * fs);
  const sideW = Math.max(...sideText.map(text => textWidth(text, fs)));
  const xS = r + 2;
  const xM = Math.max(xS + r + sideW * 0.5 + 2.2 * fs, 0.34 * W);
  const xE = W - endR - 0.6 * fs - 4;
  return { r, endR, xS, xM, xE };
}

/** One normalization panel: start → A/B → one exit each. `local` draws two private
 * denominators; otherwise one shared Z box encloses both exits. */
function BranchPanel({ local, p, a, b, model, fs, W, top }) {
  const G = branchLayout(W, fs, ['1 − p = 0.95']);
  const yTop = top + 1.4 * fs + 3.4 * fs;
  const yBot = yTop + 4.4 * fs;
  const yMid = (yTop + yBot) / 2;
  const boxLeft = G.xM + G.r + 0.4 * fs;
  const mid = (boxLeft + W - 2) / 2;
  const values = [[p, a, model.local[0], model.masses[0]], [1 - p, b, model.local[1], model.masses[1]]];
  const rows = [yTop, yBot];
  return <g>
    <Label x={2} y={top + fs} fill={ink.text} weight="600">{local ? 'Local normalization' : 'Global normalization'}</Label>
    {rows.map((y, index) => <line key={`s${index}`} {...trim(G.xS, yMid, G.xM, y, G.r, G.r, 2)} stroke={ink.neutral} strokeWidth="1.6" />)}
    {rows.map((y, index) => <line key={`e${index}`} x1={G.xM + G.r + 2} y1={y} x2={G.xE - G.endR - 2} y2={y} stroke={ink.neutral} strokeWidth="1.6" />)}
    {local
      ? rows.map((y, index) => <rect key={`box${index}`} x={boxLeft} y={index ? y - G.endR - 0.5 * fs : y - 3.2 * fs} width={W - 2 - boxLeft}
        height={3.2 * fs + G.endR + 0.5 * fs} fill="none" stroke={ink.violet} strokeWidth="1.4" strokeDasharray="5 4" />)
      : <rect x={boxLeft} y={yTop - 3.2 * fs} width={W - 2 - boxLeft} height={yBot - yTop + 6.4 * fs} fill="none" stroke={ink.violet} strokeWidth="1.4" strokeDasharray="5 4" />}
    {rows.map((y, index) => {
      const [prior, factor, localProbability, mass] = values[index];
      const above = index === 0;
      const near = above ? y - 0.6 * fs : y + 1.3 * fs;
      const far = above ? y - 2.1 * fs : y + 2.8 * fs;
      return <g key={`t${index}`}>
        <Label x={G.xM - 0.2 * G.r} y={above ? y - G.r - 0.35 * fs : y + G.r + 1.05 * fs} anchor="end" fill={ink.neutral}>{above ? `p = ${round(prior, 3)}` : `1 − p = ${round(prior, 3)}`}</Label>
        {local
          ? <>
            <Label x={mid} y={far} anchor="middle" fill={ink.violet}>{round(factor, 4)} ÷ {round(factor, 4)}</Label>
            <Label x={mid} y={near} anchor="middle" fill={ink.text}>exit 1 · path {round(localProbability, 4)}</Label>
          </>
          : <>
            <Label x={mid} y={far} anchor="middle" fill={ink.text}>path mass {round(mass, 4)}</Label>
            <Label x={mid} y={near} anchor="middle" fill={ink.peach}>× {round(factor, 4)}</Label>
          </>}
      </g>;
    })}
    {!local && <Label x={mid} y={yMid + 0.35 * fs} anchor="middle" fill={ink.violet}>÷ Z = {round(model.partition, 4)}</Label>}
    <circle cx={G.xS} cy={yMid} r={G.r} fill={ink.ground} stroke={ink.neutral} strokeWidth="1.6" />
    <Label x={G.xS} y={yMid + 0.35 * fs} anchor="middle" fill={ink.text}>s</Label>
    {rows.map((y, index) => <g key={`n${index}`}>
      <circle cx={G.xM} cy={y} r={G.r} fill={ink.ground} stroke={ink.neutral} strokeWidth="1.6" />
      <Label x={G.xM} y={y + 0.35 * fs} anchor="middle" fill={ink.text}>{'AB'[index]}</Label>
      <circle cx={G.xE} cy={y} r={G.endR} fill={ink.neutral} />
    </g>)}
  </g>;
}

const panelHeight = fs => 1.4 * fs + 3.4 * fs + 4.4 * fs + 3.3 * fs + 0.4 * fs;

export function CrfLabelBiasLab() {
  const [p, setP] = useState(biasStart.p);
  const [a, setA] = useState(biasStart.a);
  const [b, setB] = useState(biasStart.b);
  const model = normalizationBranches(p, a, b);
  const change = model.global[0] - model.local[0];
  const describe = `Two copies of the same branching graph. From start s, branch A has first-step probability ${round(p, 3)} and branch B ${round(1 - p, 3)}; each has one exit with later compatibility ${round(a, 4)} for A and ${round(b, 4)} for B. Local normalization divides each exit by its own total, so both exits become 1 and the paths keep probabilities ${round(model.local[0], 4)} and ${round(model.local[1], 4)}. Global normalization multiplies to path masses ${round(model.masses[0], 4)} and ${round(model.masses[1], 4)} and divides both by one Z = ${round(model.partition, 4)}, giving ${round(model.global[0], 4)} and ${round(model.global[1], 4)}.`;
  return <Investigation id="crf-label-bias" kicker="Investigation" title="Where does the later evidence disappear?">
    <Key items={[
      { name: 'denominator (dashed box)', colour: ink.violet, line: true, dash: '5 4', width: 1.4 },
      { name: 'later compatibility', colour: ink.peach, mark: 'block' },
    ]} />
    <Canvas label={describe} height={(W, fs) => 2 * panelHeight(fs) + 0.8 * fs}>
      {({ width: W, fs }) => <>
        <BranchPanel local p={p} a={a} b={b} model={model} fs={fs} W={W} top={0} />
        <BranchPanel p={p} a={a} b={b} model={model} fs={fs} W={W} top={panelHeight(fs) + 0.8 * fs} />
      </>}
    </Canvas>
    <div className="crf-controls">
      <NumberSlider label="First-step probability p of A" value={p} onChange={setP} min={0.05} max={0.95} step={0.05} decimals={3} />
      <NumberSlider label="Later compatibility for A" value={a} onChange={setA} min={0.001} max={10} log decimals={4} />
      <NumberSlider label="Later compatibility for B" value={b} onChange={setB} min={0.001} max={10} log decimals={4} />
      <button type="button" className="crf-reset" onClick={() => { setP(biasStart.p); setA(biasStart.a); setB(biasStart.b); }}>Reset</button>
    </div>
    <p className="crf-readout" aria-live="polite">
      Local normalization keeps route A at {round(model.local[0], 4)} whatever the later evidence says. With one shared denominator
      route A becomes {round(model.global[0], 6)}, a change of {signed(change, 6)}.{' '}
      {model.direction === 'unchanged'
        ? 'The two compatibilities are equal, so global normalization also keeps the first-step probabilities.'
        : model.direction === 'decrease'
          ? 'The later evidence favours B, and only the shared denominator lets it pull probability away from A.'
          : 'The later evidence favours A, and only the shared denominator lets it pull probability toward A.'}
    </p>
    <Table caption="The two routes under each normalization"
      headings={['Route', 'Local probability', 'Global path mass', 'Global probability']}
      rows={[0, 1].map(index => ['AB'[index], round(model.local[index], 6), round(model.masses[index], 6), round(model.global[index], 6)])} />
  </Investigation>;
}
