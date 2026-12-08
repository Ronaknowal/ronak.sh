import { useEffect, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber } from './LessonFlow.jsx';
import { CLM_TOKENS, DEFAULT_LOGITS, distribution, attentionTrace, targetLoss, packedMask, objectiveMask, categorical, scoringWindow } from '../../data/causal-language-modeling-models.js';
import './causal-language-modeling-flow.css';

const tokenColor = { the: '#e2b55a', cat: '#60a5fa', sat: '#c084fc', EOS: '#f472b6', A: '#e2b55a', B: '#60a5fa' };
const style = color => ({ '--clm-color': color });
function Token({ text, selected = false }) {
  return <span className={`clm-token${selected ? ' clm-selected' : ''}`} style={style(tokenColor[text] || '#bbb')}>{text}</span>;
}
function Figure({ name, label, children, caption }) {
  return <figure className="clm-figure" data-clm-figure={name} aria-label={label}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
function Scroll({ label, children }) {
  return <div className="clm-scroll" tabIndex={0} role="region" aria-label={label}>{children}</div>;
}
function ProbabilityBars({ probabilities, target = null }) {
  return <div className="clm-bars">{CLM_TOKENS.map((token, index) => <div className="clm-bar-row" key={token.text} style={style(token.color)}>
    <span className={`clm-bar-name${target === index ? ' clm-observed' : ''}`}>{token.text}</span>
    <div className="clm-bar-track"><div className="clm-bar-fill" style={{ width: `${100 * probabilities[index]}%` }} /></div>
    <span>{flowNumber(probabilities[index], 3)}</span>
  </div>)}</div>;
}
function CompactPredictions() {
  const inputs = ['BOS', 'the', 'cat', 'sat'];
  const targets = ['the', 'cat', 'sat', 'EOS'];
  return <div className="clm-compact-predictions"><p>position · input → next target</p>{inputs.map((text, index) => <div className="clm-step" key={text}><span>i = {index}</span><Token text={text} /><span>→</span><Token text={targets[index]} /></div>)}</div>;
}
function Matrix({ mask, row = null, labels, caption }) {
  return <><p className="clm-matrix-title" aria-hidden="true">{caption}</p><Scroll label={caption}><table className="clm-matrix" aria-label={caption}><thead><tr><th scope="col">query ↓ / key →</th>{mask.map((_, index) => <th scope="col" key={index}>{labels?.[index] || index}</th>)}</tr></thead>
    <tbody>{mask.map((entries, index) => <tr key={index} data-selected={row === index}><th scope="row">{labels?.[index] || index}</th>{entries.map((allowed, col) => <td key={col} data-allowed={allowed} aria-label={`row ${index}, column ${col}: ${allowed ? 'allowed' : 'blocked'}`}>{allowed ? '1' : '—'}</td>)}</tr>)}</tbody>
  </table></Scroll></>;
}

export function DistributionFigure() {
  return <Figure name="distribution" label="Next-token probability distribution" caption="Prefix: the cat. Bar length is probability on a common 0–1 scale; underline marks the observed next token.">
    <p><Token text="the" /> <Token text="cat" /> <span aria-hidden="true">→</span> next token</p>
    <ProbabilityBars probabilities={[.5, .25, .125, .125]} target={0} />
    <p className="clm-muted">0 ← probability → 1 · total = 1</p>
  </Figure>;
}

export function ShiftFigure() {
  return <Figure name="shift" label="The input and target are one token apart" caption="Each input–target pair is one prediction. The same labelled token keeps its colour as it moves from target to the next input. EOS is scored, then the sequence ends.">
    <div className="clm-wide-predictions"><Scroll label="Four aligned next-token predictions"><div className="clm-alignment">
      <strong>position i</strong>{[0, 1, 2, 3].map(index => <span key={index}>{index}</span>)}
      <strong>input xᵢ</strong>{['BOS', 'the', 'cat', 'sat'].map(text => <Token key={text} text={text} />)}
      <span />{[0, 1, 2, 3].map(index => <span className="clm-arrow" key={index}>↓ predicts</span>)}
      <strong>target xᵢ₊₁</strong>{['the', 'cat', 'sat', 'EOS'].map(text => <Token key={text} text={text} />)}
    </div></Scroll></div><CompactPredictions />
  </Figure>;
}

export function CausalMaskLab() {
  const [row, setRow] = useState(1);
  const [futureValue, setFutureValue] = useState(4);
  const [causal, setCausal] = useState(true);
  const trace = attentionTrace(row, futureValue, causal);
  const mask = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => !causal || j <= i));
  return <FlowLab label="Change a future value and inspect causal invariance">
    <Figure name="causal-mask" label="Visibility matrix and the selected attention row" caption="1 means visible; a dash means blocked. White lines select the query row. Equal allowed scores produce equal weights; this isolates the effect of the mask.">
      <Matrix mask={mask} row={row} caption="Which input columns can each query read?" />
      <div className="clm-contributions">{trace.values.map((value, index) => <div className="clm-contribution" key={index} style={style(CLM_TOKENS[index].color)}>
        <span>key {index}: v = {value}</span><span>weight {flowNumber(trace.weights[index], 3)}</span><span>↓</span><strong>{flowNumber(value * trace.weights[index], 3)}</strong>
      </div>)}</div>
      <p>Weighted sum at row {row}: <strong>{flowNumber(trace.result, 4)}</strong></p>
    </Figure>
    <FlowControls>
      <FlowSlider name="Query row" value={row} onChange={setRow} min={0} max={3} step={1} />
      <FlowSlider name="Value at key 3" value={futureValue} onChange={setFutureValue} min={-4} max={8} step={1} />
      <FlowChoice label="Visibility" value={causal} onChange={setCausal} options={[[true, 'Causal'], [false, 'Unmasked']]} />
      <button type="button" onClick={() => { setRow(1); setFutureValue(4); setCausal(true); }}>Reset mask</button>
    </FlowControls>
    <FlowReadout>{causal && row < 3 ? 'Key 3 is in the future: its value has zero contribution.' : row === 3 ? 'At the last row there is no future column. Causal and unmasked visibility agree.' : 'The unmasked row reads key 3, so changing its value changes this earlier output.'}</FlowReadout>
  </FlowLab>;
}

export function LossLab() {
  const [logits, setLogits] = useState([...DEFAULT_LOGITS]);
  const [target, setTarget] = useState(0);
  const result = distribution(logits, target);
  const update = (index, value) => {
    if (Number.isFinite(value)) setLogits(values => values.map((old, i) => i === index ? Math.max(-20, Math.min(20, value)) : old));
  };
  return <FlowLab label="Trace logits through probability loss and gradient">
    <Figure name="loss" label="Logits become probabilities and loss derivatives">
      <ProbabilityBars probabilities={result.probabilities} target={target} />
      <p>Observed target: <strong style={{ color: CLM_TOKENS[target].color }}>{CLM_TOKENS[target].text}</strong>. −ln p = <strong>{flowNumber(result.loss)}</strong> nats.</p>
      <p className="clm-loss-summary">Target probability <strong>{flowNumber(result.probabilities[target])}</strong> · one-target perplexity <strong>{flowNumber(Math.exp(result.loss))}</strong> · the four derivatives sum to <strong>{flowNumber(result.gradient.reduce((sum, value) => sum + value, 0))}</strong>.</p>
      <p className="clm-muted">Gradient ∂loss/∂logit · −1 ← 0 → +1</p>
      {result.gradient.map((value, index) => <div className="clm-gradient-row" key={index} style={style(CLM_TOKENS[index].color)}>
        <span className="clm-bar-name">{CLM_TOKENS[index].text}</span><div className="clm-gradient-track"><div className="clm-gradient-mark" style={{ left: `${value < 0 ? 50 + value * 50 : 50}%`, width: `${Math.abs(value) * 50}%` }} /></div><span>{flowNumber(value, 3)}</span>
      </div>)}
      <figcaption>Gradient descent subtracts this derivative: the negative target derivative raises its logit; positive derivatives lower the alternatives.</figcaption>
    </Figure>
    <div className="clm-inputs">{CLM_TOKENS.map((token, index) => <label key={token.text} style={style(token.color)}>{token.text} logit<input type="number" min={-20} max={20} step={.1} value={Number(logits[index].toFixed(6))} onChange={event => update(index, event.target.valueAsNumber)} /></label>)}</div>
    <FlowControls><button type="button" onClick={() => setLogits([0, 0, 0, 0])}>Uniform logits</button><button type="button" onClick={() => { setLogits([...DEFAULT_LOGITS]); setTarget(0); }}>Reset loss</button></FlowControls>
    <FlowControls><FlowChoice label="Observed token" value={target} onChange={setTarget} options={CLM_TOKENS.map((token, index) => [index, token.text])} /></FlowControls>
  </FlowLab>;
}

export function PerplexityFigure() {
  const mean = 1 / Math.sqrt(8);
  const choices = [mean, mean, 1 - 2 * mean];
  return <Figure name="perplexity" label="Perplexity as an effective number of equally likely choices" caption="Bar length is probability on a common 0–1 scale. The geometric mean of the two observed probabilities is 1/√8 ≈ 0.354; about 2.83 choices of that size fill the whole unit line, so the perplexity is √8 ≈ 2.83.">
    <div className="clm-ppl">
      {[['Observed target 1: p = 1/2', .5, '#c084fc'], ['Observed target 2: p = 1/4', .25, '#60a5fa'], ['Geometric mean: √(1/2 × 1/4) = 1/√8 ≈ 0.354', mean, '#e2b55a']].map(([text, value, color]) => <div className="clm-ppl-row" key={text} style={style(color)}><span>{text}</span><div className="clm-ppl-track"><div className="clm-ppl-fill" style={{ width: `${100 * value}%` }} /></div></div>)}
      <div className="clm-ppl-row" style={style('#e2b55a')}><span>Equal choices of size 0.354 in the unit line: 1 ÷ (1/√8) = √8 ≈ 2.83</span><div className="clm-ppl-track">{choices.map((value, index) => <div className="clm-ppl-choice" key={index} data-partial={index === 2} style={{ width: `${100 * value}%` }} />)}</div></div>
    </div>
  </Figure>;
}

export function LossMaskLab() {
  const [enabled, setEnabled] = useState([true, true, true, true]);
  const result = targetLoss(enabled);
  const rows = [['A0', 'the', .5], ['A1', 'EOS', .5], ['B0', 'cat', .25], ['B1', 'EOS', .25]];
  return <FlowLab label="Choose which targets contribute to the loss">
    <Figure name="loss-mask" label="Individual target losses and their denominator" caption="These four assigned target probabilities are a controlled example. Padding contributes neither a loss nor a count; a real EOS contributes both.">
      <div className="clm-mask-wrap"><table className="clm-loss-table clm-mask-table"><thead><tr><th scope="col">Score · position · target</th><th scope="col">p</th><th scope="col">−ln p (nats)</th></tr></thead><tbody>
        {rows.map(([position, text, probability], index) => <tr key={position}><td><label className="clm-mask-pick"><input type="checkbox" aria-label={`Score ${position} ${text}`} checked={enabled[index]} onChange={() => setEnabled(values => values.map((value, i) => i === index ? !value : value))} /><span>{position}</span><Token text={text} /></label></td><td>{probability}</td><td>{enabled[index] ? flowNumber(result.losses[index]) : 'excluded'}</td></tr>)}
        <tr><td><span className="clm-mask-pick"><input type="checkbox" disabled checked={false} aria-label="Padding is always excluded" readOnly /><span>B2</span><Token text="PAD" /></span></td><td>—</td><td>excluded</td></tr>
      </tbody></table></div>
      <p><strong>{flowNumber(result.sum)}</strong> nats ÷ <strong>{result.count}</strong> {result.count === 1 ? 'target' : 'targets'} → {result.count ? <><strong>{flowNumber(result.mean)}</strong> nats/target; perplexity = exp(mean) = <strong>{flowNumber(result.perplexity)}</strong></> : <><strong>—</strong> (no mean, no perplexity; skip the optimizer step)</>}</p>
    </Figure>
    <FlowControls><button type="button" onClick={() => setEnabled([false, false, false, false])}>Exclude all</button><button type="button" onClick={() => setEnabled([true, true, true, true])}>Restore all</button></FlowControls>
    <FlowReadout>Exclusions change both numerator and denominator. With no eligible targets there is no mean or perplexity to report, so the optimizer step is skipped.</FlowReadout>
  </FlowLab>;
}

export function PackingLab() {
  const [independent, setIndependent] = useState(false);
  const labels = ['BOS·A', 'A', 'EOS·A', 'BOS·B', 'B', 'EOS·B'];
  return <FlowLab label="Compare continuous and independent document packing">
    <Figure name="packing" label="Packed documents with attention and boundary targets" caption="Document membership is shown by the doc A/doc B rows and the matrix labels. EOS remains an end-token identity in both documents; it is not an attention reset operation.">
      <div className="clm-documents">{['A', 'B'].map(doc => <div className="clm-document" key={doc}><span>doc {doc}:</span><Token text="BOS" /><Token text={doc} /><Token text="EOS" /></div>)}</div>
      <Matrix mask={packedMask(independent)} labels={labels} caption="Packed visibility: query rows × key columns" />
      <p>Across the boundary: EOS·A → BOS·B is <strong>{independent ? 'excluded from loss' : 'a scored next-token transition'}</strong>.</p>
      <p>Other scored pairs: BOS·A → A → EOS·A; BOS·B → B → EOS·B.</p>
    </Figure>
    <FlowControls><FlowChoice label="Training objective" value={independent} onChange={setIndependent} options={[[false, 'Continuous stream'], [true, 'Independent documents']]} /></FlowControls>
    <FlowReadout>{independent ? 'The second triangle cannot read the first document. Excluding the boundary target and blocking cross-document attention enforce the independent-document objective.' : 'The second document can read the first. EOS tells the model a boundary occurred, but the lower-left attention entries remain allowed.'}</FlowReadout>
  </FlowLab>;
}

function Tensor({ cols = 4, rows = 4, color = '#60a5fa' }) {
  return <div className="clm-tensor" style={{ '--clm-cols': cols }} aria-hidden="true">{Array.from({ length: cols * rows }, (_, index) => <i key={index} style={style(color)} />)}</div>;
}
export function DecoderFigure() {
  return <Figure name="decoder" label="A pre-norm decoder with residual connections and tensor dimensions" caption="Cells depict tensor shape, not measured activations. Blue follows the residual hidden stream; amber follows attention projections, violet the MLP expansion, and rose the vocabulary output. Every operation preserves the token-row axis T.">
    <div className="clm-architecture">
      <div className="clm-tensor-row"><Token text="IDs" /><span>lookup + position →</span><Tensor /><span>T × d</span></div>
      <span>↓</span>
      <div className="clm-residual"><span className="clm-sublayer">Attention sublayer</span><span>LayerNorm → Q, K, V projections</span><div className="clm-branches">{['Q', 'K', 'V'].map(name => <div key={name}><span>{name}: T × d</span><Tensor color="#e2b55a" /></div>)}</div>
        <span>QKᵀ / √dₕ → causal mask → softmax</span><Matrix mask={objectiveMask('causal')} caption="Per-head attention T × T (T = 4 sketch)" />
        <span>weights × V → join heads → projection</span><div className="clm-tensor-row"><Tensor /><span>⊕ add original hidden stream</span></div>
      </div>
      <span>↓ T × d</span>
      <div className="clm-residual"><span className="clm-sublayer">MLP sublayer</span><span>LayerNorm → token-local MLP</span><div className="clm-tensor-row clm-mlp-row"><Tensor rows={1} cols={2} /><span>→</span><Tensor rows={1} cols={8} color="#c084fc" /><span>→</span><Tensor rows={1} cols={2} /></div><span>d → 4d + GELU → d · each row separately</span><span>⊕ add original hidden stream</span></div>
      <span>↓ repeat blocks → final LayerNorm</span>
      <div className="clm-tensor-row"><Tensor /><span>× Wᵤ →</span><Tensor cols={6} color="#f472b6" /><span>T × V logits</span></div>
    </div>
  </Figure>;
}

export function StudyFigure() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ data: null, error: false });
  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: false });
    fetch('/learn-code/causal-language-modeling/study.json', { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Study unavailable');
      return response.json();
    }).then(data => {
      if (!Array.isArray(data.history) || !data.bigram) throw new Error('Invalid study');
      setState({ data, error: false });
    }).catch(error => { if (error.name !== 'AbortError') setState({ data: null, error: true }); });
    return () => controller.abort();
  }, [attempt]);
  if (state.error) return <div role="alert">The saved study could not load. <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry study</button></div>;
  if (!state.data) return <p role="status">Loading the saved CPU study…</p>;
  const data = state.data;
  const x = step => 50 + step / 300 * 350;
  const y = loss => 240 - (loss - 2) / 2.5 * 190;
  const points = split => data.history.map(point => `${x(point.step)},${y(point[split].mean_nats)}`).join(' ');
  const legend = [['train', '#60a5fa', null, 4.25], ['heldout', '#f472b6', null, 3.75], ['heldout bigram', '#bbb', '6 5', 3.25]];
  return <Figure name="study" label="Measured train and heldout loss versus updates" caption="Saved run: seed 17, 300 CPU updates. Blue = train, rose = heldout; dashed grey = heldout bigram baseline. All losses are natural-log nats per scored character.">
    <div className="clm-study-data"><span>Train: {data.train_characters.toLocaleString('en-US')} characters</span><span>Heldout: {data.heldout_characters.toLocaleString('en-US')} characters</span><span>{data.heldout_unknown} heldout unknown · {data.vocabulary} IDs</span></div>
    <svg className="clm-chart" viewBox="0 0 420 300" role="img" aria-label="Train and heldout loss decline; heldout ends at 2.521 above bigram 2.497">
      {[2, 2.5, 3, 3.5, 4, 4.5].map(loss => <g key={loss}><line x1={50} x2={400} y1={y(loss)} y2={y(loss)} stroke="#444" /><text x={42} y={y(loss) + 5} textAnchor="end">{loss}</text></g>)}
      {[0, 100, 200, 300].map(step => <text key={step} x={x(step)} y={262} textAnchor="middle">{step}</text>)}
      <text x={225} y={290} textAnchor="middle">training updates</text><text x={50} y={24}>nats / character ↓ better</text>
      <line x1={50} x2={400} y1={y(data.bigram.mean_nats)} y2={y(data.bigram.mean_nats)} stroke="#bbb" strokeDasharray="6 5" />
      <polyline points={points('train')} className="clm-train" strokeWidth={3} /><polyline points={points('heldout')} className="clm-heldout" strokeWidth={3} />
      {data.history.map(point => <g key={point.step}><circle cx={x(point.step)} cy={y(point.train.mean_nats)} r={4} fill="#60a5fa" /><circle cx={x(point.step)} cy={y(point.heldout.mean_nats)} r={4} fill="#f472b6" /></g>)}
      {legend.map(([name, color, dash, level]) => <g key={name}><line x1={236} x2={264} y1={y(level) - 5} y2={y(level) - 5} stroke={color} strokeWidth={3} strokeDasharray={dash || undefined} /><text x={272} y={y(level)}>{name}</text></g>)}
    </svg>
    <Scroll label="Exact measured loss table"><table className="clm-loss-table clm-cards"><thead><tr><th>Update</th><th>Train nats/char</th><th>Heldout nats/char</th><th>Heldout targets</th></tr></thead><tbody>{data.history.map(point => <tr key={point.step}><td data-label="Update">{point.step}</td><td data-label="Train nats/char">{point.train.mean_nats.toFixed(6)}</td><td data-label="Heldout nats/char">{point.heldout.mean_nats.toFixed(6)}</td><td data-label="Heldout targets">{point.heldout.targets}</td></tr>)}</tbody></table></Scroll>
    <p>Heldout bigram: <strong>{flowNumber(data.bigram.mean_nats)}</strong> nats/character. Its lower loss wins this comparison.</p>
    <p>Greedy sample, unedited:</p><div className="clm-sample">{data.greedy}</div>
    <p>Sampling at temperature 1, unedited:</p><div className="clm-sample">{data.sample_temperature_1}</div>
  </Figure>;
}

const GREEDY_BRANCHES = [
  { name: 'A', title: 'A · greedy first', color: '#e2b55a', first: '0.6', leaves: [['A₁', '0.5', '0.6 × 0.5', '= 0.30'], ['A₂', '0.5', '0.6 × 0.5', '= 0.30']] },
  { name: 'B', title: 'B', color: '#60a5fa', first: '0.4', leaves: [['B₁ · best path', '0.9', '0.4 × 0.9', '= 0.36'], ['B₂', '0.1', '0.4 × 0.1', '= 0.04']] },
];
function GreedyBranch({ name, title, color, first, leaves }) {
  const [left, right] = leaves;
  const description = `From the same prefix, ${name} has probability ${first}. Its continuations ${left[0]} and ${right[0]} have probabilities ${left[1]} and ${right[1]}, giving path probabilities ${left[3].slice(2)} and ${right[3].slice(2)}.`;
  return <svg className="clm-tree" viewBox="0 0 300 256" role="img" aria-label={description}>
    <g fill="none" strokeWidth="2" stroke={color}><path d="M150 30 L150 78 M150 108 L75 170 M150 108 L225 170" /></g>
    <g textAnchor="middle"><text className="clm-tree-root" x="150" y="20">same prefix</text>
      <g fill={color}><text x="160" y="60" textAnchor="start">{first}</text><text x="150" y="98">{title}</text>
        <text x="100" y="135" textAnchor="end">{left[1]}</text><text x="200" y="135" textAnchor="start">{right[1]}</text>
        {[left, right].map((leaf, index) => <g key={leaf[0]}><text x={75 + 150 * index} y="190">{leaf[0]}</text><text x={75 + 150 * index} y="215">{leaf[2]}</text><text x={75 + 150 * index} y="240">{leaf[3]}</text></g>)}
      </g></g>
  </svg>;
}

export function GenerationLab() {
  const [temperature, setTemperature] = useState(1);
  const [uniform, setUniform] = useState(.6);
  const [greedy, setGreedy] = useState(false);
  const probabilities = distribution(DEFAULT_LOGITS, 0, temperature).probabilities;
  const sample = categorical(probabilities, uniform);
  const selected = greedy ? probabilities.indexOf(Math.max(...probabilities)) : sample.selected;
  return <FlowLab label="Inspect temperature and a categorical draw">
    <Figure name="generation" label="Probability intervals select the next token" caption="Interval length is probability. The white marker is the fixed uniform draw u; intervals include their left boundary and exclude their right. Temperature changes the intervals, not the random marker.">
      <ProbabilityBars probabilities={probabilities} target={selected} />
      <div className="clm-intervals" aria-label="Cumulative probability intervals">{sample.intervals.map((interval, index) => <div key={index} className="clm-interval" style={{ ...style(CLM_TOKENS[index].color), width: `${100 * probabilities[index]}%` }} />)}{!greedy && <div className="clm-cursor" data-anchor={uniform < .2 ? 'start' : uniform > .8 ? 'end' : 'middle'} style={{ left: `${100 * uniform}%` }}><span>u = {flowNumber(uniform, 2)}</span></div>}</div>
      <p>{sample.intervals.map((interval, index) => <span key={index} style={{ color: CLM_TOKENS[index].color }}>{CLM_TOKENS[index].text} [{flowNumber(interval.start, 3)}, {flowNumber(interval.end, 3)}){index < 3 ? ' · ' : ''}</span>)}</p>
      <p>Chosen token → <strong style={{ color: CLM_TOKENS[selected].color }}>{CLM_TOKENS[selected].text}</strong> → append to prefix → recompute next distribution.</p>
    </Figure>
    <FlowControls><FlowSlider name="Temperature" value={temperature} onChange={setTemperature} min={.25} max={2} step={.25} /><FlowSlider name="Uniform draw u" value={uniform} onChange={setUniform} min={0} max={.99} step={.01} /><FlowChoice label="Selection" value={greedy} onChange={setGreedy} options={[[false, 'Sample'], [true, 'Greedy']]} /><button type="button" onClick={() => { setTemperature(1); setUniform(.6); setGreedy(false); }}>Reset generation</button></FlowControls>
    <FlowReadout>{greedy ? 'Greedy takes the highest-probability token and ignores u. Positive temperature preserves this argmax here.' : `The draw falls inside ${CLM_TOKENS[selected].text}'s interval; changing temperature can move a boundary across the same draw.`}</FlowReadout>
    <Figure name="greedy-tree" label="A two-step counterexample to greedy sequence optimality" caption="A separate constructed two-step tree, drawn as one panel per first choice from the same prefix. Path probability multiplies edge probabilities. Greedy selects A first, even though B followed by its best continuation has the larger product.">
      <div className="clm-tree-pair"><GreedyBranch {...GREEDY_BRANCHES[0]} /><GreedyBranch {...GREEDY_BRANCHES[1]} /></div>
    </Figure>
  </FlowLab>;
}

export function TrainingGenerationFigure() {
  return <Figure name="training-generation" label="Observed training prefixes versus generated prefixes" caption="Training predictions can run together because their inputs already exist. Generation must append each chosen output before the next forward pass.">
    <p>Training: observed text supplies every prefix</p><div className="clm-wide-predictions"><Scroll label="Parallel observed training columns"><div className="clm-alignment"><strong>input</strong>{['BOS', 'the', 'cat', 'sat'].map(text => <Token key={text} text={text} />)}<strong>target</strong>{['the', 'cat', 'sat', 'EOS'].map(text => <Token key={text} text={text} />)}</div></Scroll></div><CompactPredictions />
    <p>Generation: selected tokens become later inputs</p><div className="clm-step-lanes">{[['the'], ['the', 'cat'], ['the', 'cat', 'sat']].map((prefix, index) => <div className="clm-step" key={index}><span>step {index + 1}</span>{prefix.map(text => <Token key={text} text={text} />)}<span>→ predict →</span><Token text={['cat', 'sat', 'EOS'][index]} selected /><span>{index === 2 ? 'stop' : '↳ append for next step'}</span></div>)}</div>
  </Figure>;
}

export function WindowLab() {
  const [target, setTarget] = useState(1);
  const context = scoringWindow(target);
  return <FlowLab label="Inspect each target's finite context">
    <Figure name="window" label="A moving four-input context with exactly one scored target" caption="Indices are positions in the full sequence, not token IDs. Blue underlines mark input-only context. White outline marks the single target scored on this step.">
      <Scroll label="Seven original positions and current context"><div className="clm-window">{Array.from({ length: 7 }, (_, index) => <div className="clm-window-item" key={index} data-context={context.includes(index)} data-target={target === index}><span>pos {index}</span><Token text={`x${index}`} /><span>{target === index ? 'score' : context.includes(index) ? 'input' : '—'}</span></div>)}</div></Scroll>
      <p>Read positions [{context.join(', ')}] → predict position {target}. Local positional indices restart at 0.</p>
      <p>Already counted: {target === 1 ? 'none' : `positions 1–${target - 1}`} · count after this step: <strong>{target}</strong></p>
    </Figure>
    <FlowControls><FlowSlider name="Scored target position" value={target} onChange={setTarget} min={1} max={6} step={1} /><button type="button" onClick={() => setTarget(1)}>Reset window</button></FlowControls>
    <FlowReadout>{target === 6 ? 'Final step: six eligible targets have appeared once each. Position 0 supplied context and was never scored.' : `The next target is position ${target + 1}; context may repeat, but its loss is not counted again.`}</FlowReadout>
  </FlowLab>;
}

export function ObjectiveFigure() {
  const [kind, setKind] = useState('causal');
  const labels = kind === 'masked' ? ['the', '[MASK]', 'sat', 'EOS'] : ['BOS', 'the', 'cat', 'sat'];
  return <FlowLab label="Separate visibility from scored targets in different objectives">
    <Figure name="objectives" label="Objective-specific visibility matrix and target positions" caption="Visibility alone does not define an objective. Read the corresponding inputs and scored targets together; the masked target's true token is absent from its input.">
      <Matrix mask={objectiveMask(kind)} labels={labels} caption={kind === 'prefix' ? 'First two positions form a fully visible prefix' : kind === 'masked' ? 'Corrupted input is visible in both directions' : 'Every row sees only its own prefix'} />
      <p>Input: {labels.map((label, index) => <span key={index}><Token text={label} />{' '}</span>)}</p>
      <p>Scored outputs: <strong>{kind === 'causal' ? 'the, cat, sat, EOS — one shifted target per row' : kind === 'prefix' ? 'cat after the prefix, then sat, then EOS; no loss inside the prefix' : 'cat at the [MASK] position; other positions supply context'}</strong>.</p>
    </Figure>
    <FlowControls><FlowChoice label="Objective" value={kind} onChange={setKind} options={[[ 'causal', 'Causal' ], [ 'prefix', 'Prefix' ], [ 'masked', 'Masked' ]]} /></FlowControls>
    <FlowReadout>{kind === 'masked' ? 'Bidirectional context is legitimate because the true target token was corrupted in the input. This leads into the next lesson.' : kind === 'prefix' ? 'The prefix can read itself in both directions; suffix predictions remain causal. Targets begin immediately after the given prefix.' : 'Each true next token remains outside its predicting row’s visible inputs.'}</FlowReadout>
    <Figure name="encoder-decoder" label="Separate encoder states supply keys and values to a causal decoder" caption="The decoder's cross-attention reads encoder states as keys and values. Its own target-side self-attention stays causal; these are two different connections.">
      <div className="clm-branches">
        <div><span>source inputs</span><Tensor rows={3} cols={3} color="#e2b55a" /><span>↓ bidirectional encoder</span><Tensor rows={3} cols={3} color="#e2b55a" /><span>encoder states: K, V</span></div>
        <div><span>shifted target inputs</span><Tensor rows={3} cols={3} /><span>↓ causal self-attention</span><Tensor rows={3} cols={3} /><span>decoder states: Q</span></div>
      </div>
      <p style={{ textAlign: 'center' }}>encoder K,V ↘ cross-attention ↙ decoder Q</p>
      <div className="clm-architecture"><Tensor rows={3} cols={3} color="#c084fc" /><span>↓ decoder MLP + output projection</span><Tensor rows={3} cols={5} color="#f472b6" /><span>target vocabulary logits</span></div>
    </Figure>
    <p className="clm-muted">T5 uses separate encoder and decoder stacks. The single-stack prefix matrix above is a different construction.</p>
  </FlowLab>;
}
