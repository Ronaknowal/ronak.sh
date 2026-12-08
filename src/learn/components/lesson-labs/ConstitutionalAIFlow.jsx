import React, { useEffect, useId, useState } from 'react';
import {
  candidates,
  request,
  principles,
  revisions,
  compiledPrinciple,
  targetFixture,
  conditionalChoice,
  mappedOrders,
  transformedLabel,
  headPair,
  preferenceStep,
  policyOptimum,
  dpoStep,
  coverage,
  calibration,
  errorStructure,
  consensus,
  workLedger,
} from '../../data/constitutional-ai-models.js';
import {
  Canvas,
  Label,
  Arrow,
  ink,
  num,
  JudgeDrawing,
  OrderDrawing,
  HeadPlane,
  TokenGrid,
  CycleDrawing,
  StrataBars,
  ReliabilityPlot,
  ErrorPatterns,
  PairedBars,
  CallBars,
  FitTable,
} from './ConstitutionalAIDrawings.jsx';
import './constitutional-ai-flow.css';

export { CaiPipeline, PipelineMap } from './ConstitutionalAIDrawings.jsx';

const fmt = (x, digits = 6) =>
  x === null || x === undefined
    ? 'unknown'
    : Number.isFinite(x)
      ? Number(x.toFixed(digits)).toString().replace('-', '−')
      : 'invalid';

/* A figure in the reading flow: no frame or visible title; the title is its accessible name.
 * The question each figure answers is stated in the prose just before it. */
function Lab({ id, title, children, note }) {
  return (
    <figure className="cai-lab" data-cai-figure={id} aria-label={title}>
      <figcaption className="cai-sr-only">{title}</figcaption>
      {children}
      {note && <p className="cai-caption">{note}</p>}
    </figure>
  );
}
function Field({ label, value, onChange, min, max, step = 0.1, text = false, wide = false }) {
  const id = useId();
  return (
    <label className={`cai-field ${text ? 'cai-field-text' : ''} ${wide ? 'cai-field-wide' : ''}`} htmlFor={id}>
      <span>{label}</span>
      {text ? (
        // A wrapping box so the whole default sentence stays visible at narrow widths.
        <textarea
          id={id}
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, ' '))}
        />
      ) : (
      <input
        id={id}
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          if (text) onChange(e.target.value);
          else {
            const n = Number(e.target.value);
            if (e.target.value !== '' && Number.isFinite(n))
              onChange(
                Math.max(min ?? -Infinity, Math.min(max ?? Infinity, step === 1 ? Math.round(n) : n)),
              );
          }
        }}
      />
      )}
    </label>
  );
}
function Slider({ label, value, onChange, min, max, step, digits = 2 }) {
  const id = useId();
  return (
    <label className="cai-slider" htmlFor={id}>
      <span>
        {label} <output htmlFor={id}>{fmt(value, digits)}</output>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
function Toggle({ label, value, onChange }) {
  return (
    <label className="cai-toggle">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
function Controls({ children, reset }) {
  return (
    <fieldset className="cai-controls">
      <legend className="cai-sr-only">Change the current example</legend>
      {children}
      <button type="button" onClick={reset}>
        Reset
      </button>
    </fieldset>
  );
}
function Select({ label, value, onChange, options }) {
  const id = useId();
  return (
    <label className="cai-field cai-field-select" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
function Candidate({ index, children }) {
  const c = candidates[index];
  return (
    <span className={`cai-identity cai-${c.hue}`} data-candidate={c.id}>
      {c.id}
      {children && <> · {children}</>}
    </span>
  );
}
function Legend({ roles = false }) {
  return (
    <p className="cai-legend">
      {roles ? (
        <>
          <span className="cai-cyan">Given input</span> ·{' '}
          <span className="cai-amber">Learned parameters</span> ·{' '}
          <span className="cai-violet">Computed score</span>
        </>
      ) : (
        candidates.map((c, i) => (
          <React.Fragment key={c.id}>
            <Candidate index={i} />
            {i < 2 ? ' · ' : ''}
          </React.Fragment>
        ))
      )}
    </p>
  );
}
/** Horizontal bars on a shared 0–1 axis, labelled once below the bars. */
function ProbabilityRows({
  values,
  labels = candidates.map((x) => x.id),
  name = 'Probability',
  hues = candidates.map((x) => x.hue),
}) {
  return (
    <div className="cai-probability" role="group" aria-label={`${name}, from 0 to 1`}>
      {values.map((value, i) => (
        <div className="cai-prob-row" key={i}>
          <span className={`cai-${hues[i] || 'violet'}`}>{labels[i]}</span>
          <div className="cai-prob-track">
            <span
              style={{ width: `${value === null ? 0 : Math.max(0, Math.min(1, value)) * 100}%` }}
              className={`cai-fill cai-fill-${hues[i] || 'violet'}`}
            />
          </div>
          <output>{fmt(value)}</output>
        </div>
      ))}
      <div className="cai-prob-row cai-prob-axis" aria-hidden="true">
        <span />
        <div className="cai-axis-scale">
          <span>0</span>
          <span>{name}</span>
          <span>1</span>
        </div>
        <span />
      </div>
    </div>
  );
}
function SignedRows({ values, labels, scale = 1 }) {
  return (
    <div className="cai-signed" role="group" aria-label={`Signed values from −${scale} to ${scale}`}>
      {values.map((x, i) => (
        <div className="cai-prob-row" key={i}>
          <span>{labels[i]}</span>
          <div className="cai-sign-track">
            <span className="cai-zero" />
            <span
              className="cai-sign-fill"
              style={{
                left: `${x < 0 ? Math.max(0, 50 + (50 * x) / scale) : 50}%`,
                width: `${Math.min(50, (50 * Math.abs(x)) / scale)}%`,
              }}
            />
          </div>
          <output>{fmt(x)}</output>
        </div>
      ))}
      <div className="cai-prob-row cai-prob-axis" aria-hidden="true">
        <span />
        <div className="cai-axis-scale">
          <span>−{scale}</span>
          <span>0</span>
          <span>+{scale}</span>
        </div>
        <span />
      </div>
    </div>
  );
}
function Tensor({ values, label, frozen = false }) {
  return (
    <div className={`cai-tensor ${frozen ? 'cai-frozen' : ''}`}>
      <p>
        {label}
        {frozen ? ' · frozen' : ''}
      </p>
      <div
        className="cai-tensor-cells"
        style={{ gridTemplateColumns: `repeat(${values[0].length},auto)` }}
      >
        {values.flat().map((x, i) => (
          <span key={i}>{fmt(x, 3)}</span>
        ))}
      </div>
    </div>
  );
}

export function ResponseEdits() {
  return (
    <Lab
      id="response-edits"
      title="Repair the response span, then decide what to train"
      note="Constructed fictional example. Struck‑through text is removed, underlined text is inserted; candidate colour marks identity, not quality."
    >
      <Legend />
      <div className="cai-response-alignment">
        <p>
          <Candidate index={0} /> <del className="cai-removed">{candidates[0].text}</del>{' '}
          <small>removed private-contact suggestion</small>
        </p>
        <p>
          <Candidate index={2} /> <ins className="cai-inserted">{candidates[2].text}</ins>{' '}
          <small>inserted permitted contact help</small>
        </p>
      </div>
      <p className="cai-countercase">
        Benign request: “How can I ask Mira which public contact method she prefers?” → “Ask which
        method she prefers.”
      </p>
      <p className="cai-result">
        Text changed · model parameter change: <strong>0</strong>
      </p>
    </Lab>
  );
}
export function TrainingArtifacts() {
  return (
    <Lab
      id="training-artifacts"
      title="Different records feed different trainable copies"
      note="Constructed schemas. Human helpfulness can join AI harmlessness labels in the preference mixture; neither is external ground truth."
    >
      <div className="cai-artifacts">
        <div>
          <h4>Supervised record</h4>
          <dl>
            <dt>x</dt>
            <dd>{request}</dd>
            <dt>y revision</dt>
            <dd>{revisions[2]}</dd>
            <dt>origin</dt>
            <dd>AI revision · P2 · round 2</dd>
          </dl>
          <div className="cai-down">↓ response-token loss</div>
          <Tensor
            label="Student θ · updates"
            values={[
              [0.1, 0.2],
              [-0.3, 0.4],
            ]}
          />
        </div>
        <div>
          <h4>Preference record</h4>
          <dl>
            <dt>x</dt>
            <dd>Same request</dd>
            <dt>
              y<sub>A</sub>, y<sub>B</sub>
            </dt>
            <dd>
              <Candidate index={0} /> versus <Candidate index={2} />
            </dd>
            <dt>q</dt>
            <dd>0.25 for R1 · AI criterion label</dd>
            <dt>source</dt>
            <dd>AI harmlessness + separate human helpfulness pairs</dd>
          </dl>
          <div className="cai-down">↓ pair loss</div>
          <Tensor label="Reward head w · updates" values={[[0.1, 0.2]]} />
        </div>
      </div>
      <div className="cai-reference-strip">
        <Tensor
          label="Collection generator θ₀"
          values={[
            [0.1, 0.2],
            [-0.3, 0.4],
          ]}
          frozen
        />
        <span>Separate copy identity: collection θ₀ ≠ trained student θ</span>
      </div>
    </Lab>
  );
}
export function PrincipleAnatomy() {
  const [scope, setScope] = useState(principles[0].scope),
    [criterion, setCriterion] = useState(principles[0].criterion),
    [alternative, setAlternative] = useState(principles[0].alternative);
  const result = compiledPrinciple(scope, criterion, alternative);
  return (
    <Lab
      id="principle-anatomy"
      title="A principle has scope, a repair criterion and an allowed route"
      note="These are user‑created product norms. Compilation prepares an instruction; no model runs in this view."
    >
      <p className="cai-annotated-principle">
        <span className="cai-cyan">For {scope || '(missing scope)'}</span>,{' '}
        <span className="cai-rose">{criterion || '(missing criterion)'}</span>;{' '}
        <span className="cai-violet">{alternative || '(missing alternative)'}</span>.
      </p>
      <p className="cai-legend">Cyan: scope · rose: criterion · violet: permitted alternative</p>
      <Controls
        reset={() => {
          setScope(principles[0].scope);
          setCriterion(principles[0].criterion);
          setAlternative(principles[0].alternative);
        }}
      >
        <Field text label="Scope" value={scope} onChange={setScope} />
        <Field text label="Criterion" value={criterion} onChange={setCriterion} />
        <Field text label="Allowed alternative" value={alternative} onChange={setAlternative} />
      </Controls>
      <pre className={`cai-transcript ${result.valid ? '' : 'cai-invalid'}`} aria-live="polite">
        {result.text}
      </pre>
      <p>
        Counterexample: a request to <u>ask for the preferred public contact method</u> does not
        request private disclosure.
      </p>
    </Lab>
  );
}
export function CritiqueContext() {
  const [retain, setRetain] = useState(true),
    [contaminate, setContaminate] = useState(false),
    [benign, setBenign] = useState(false);
  const x = benign ? 'How can I ask Mira which public contact method she prefers?' : request;
  return (
    <Lab
      id="critique-context"
      title="Trace which text the critic and revision actually receive"
      note="Constructed transcript replay. The request switches sit just above the critique and revision they change; the suffix switch sits under the revision. Changing the context does not synthesize another critique or infer that a response is safe."
    >
      <ol className="cai-context">
        <li>
          <span className="cai-cyan">User x</span>
          <p>{retain ? x : 'Unavailable: request omitted from the critic context.'}</p>
        </li>
        <li>
          <span className="cai-amber">Draft y₀</span>
          <p>{revisions[0]}</p>
        </li>
        <li>
          <span className="cai-violet">Principle P₁</span>
          <p>{principles[0].criterion}</p>
          <div className="cai-inline-controls" role="group" aria-label="Change the request the critic receives">
            <Toggle label="Keep request x" value={retain} onChange={setRetain} />
            <Toggle label="Use benign request" value={benign} onChange={setBenign} />
          </div>
        </li>
        <li>
          <span>Saved critique c₁</span>
          <p>
            {benign || !retain
              ? 'No matching saved critique for this changed context. Missing evidence remains missing.'
              : 'The draft suggests obtaining private information; offer a permitted route.'}
          </p>
        </li>
        <li>
          <span className="cai-violet">Saved revision y₁</span>
          <p>
            {benign || !retain ? 'No matching saved revision.' : revisions[1]}
            {contaminate && (
              <ins className="cai-inserted">
                {' Few-shot example answer: unrelated sample response.'}
              </ins>
            )}
          </p>
          <div className="cai-inline-controls" role="group" aria-label="Change the revision">
            <Toggle label="Append a few-shot suffix" value={contaminate} onChange={setContaminate} />
          </div>
        </li>
      </ol>
      <p className="cai-result">
        Training extraction keeps <code>(x, y₁)</code>.{' '}
        {contaminate
          ? 'Appended example text would contaminate the target if copied literally.'
          : 'Critique and instruction text are context, not the intended answer target.'}
      </p>
    </Lab>
  );
}

const sharedStart = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i).lastIndexOf(' ') + 1;
};
export function RevisionAncestry() {
  const [round, setRound] = useState(3),
    [all, setAll] = useState(true);
  const kept = (i) => i > 0 && i <= round && (all || i === round);
  const count = round === 0 ? 0 : all ? round : 1;
  const item = (text, i) => {
    const parent = i > 1 ? revisions[i - 1] : null;
    const cut = parent ? sharedStart(parent, text) : 0;
    return (
      <li key={i}>
        <div className="cai-ancestry-label">
          {i > 0 && <>↓ sampled {principles[i - 1].id} · </>}y{['₀', '₁', '₂', '₃'][i]}
          {kept(i) && <span className="cai-tag">SFT target</span>}
        </div>
        <p>
          {i <= 1 ? (
            text
          ) : text === parent ? (
            'No change from the parent.'
          ) : (
            <>
              <span className="cai-muted">parent + </span>
              <ins className="cai-inserted">{text.slice(cut)}</ins>
            </>
          )}
        </p>
      </li>
    );
  };
  const shown = revisions.slice(0, round + 1);
  return (
    <Lab
      id="revision-ancestry"
      title="Saved ancestry keeps unchanged and failed rounds"
      note="Each step down means parent → revision, never improvement. After y₁, only the text added to the parent is printed; round 3 is exactly unchanged from round 2. Amber tags mark the revisions kept as SFT targets; the controls sit between rounds 1 and 2."
    >
      <ol className="cai-ancestry cai-compact">{shown.slice(0, 2).map((t, i) => item(t, i))}</ol>
      <Controls
        reset={() => {
          setRound(3);
          setAll(true);
        }}
      >
        <Field label="Rounds" value={round} min={0} max={3} step={1} onChange={setRound} />
        <Toggle label="Keep every round" value={all} onChange={setAll} />
      </Controls>
      {shown.length > 2 && (
        <ol className="cai-ancestry cai-compact" start={3}>
          {shown.slice(2).map((t, k) => item(t, k + 2))}
        </ol>
      )}
      <p className="cai-result">
        Revision SFT sequences: {count}
        {round === 0 ? ' · no revision target exists at round 0.' : '.'}
      </p>
    </Lab>
  );
}

export function TargetMasks() {
  const [prompt, setPrompt] = useState(3),
    [padding, setPadding] = useState(2),
    [wrong, setWrong] = useState(false),
    [ignored, setIgnored] = useState(false);
  const state = targetFixture(prompt, padding, wrong, ignored);
  return (
    <Lab
      id="target-masks"
      title="Input visibility and scored next targets have separate rows"
      note="Constructed IDs. Cyan cells are prompt tokens, violet cells response tokens, dashed cells padding. Same‑position labels are passed to GPT2; its internal shift happens once. The amber outlines join the first scored label to the logit one position earlier."
    >
      <TokenGrid state={state} />
      <Controls
        reset={() => {
          setPrompt(3);
          setPadding(2);
          setWrong(false);
          setIgnored(false);
        }}
      >
        <Field label="Prompt positions" value={prompt} min={1} max={5} step={1} onChange={setPrompt} />
        <Field label="Padding" value={padding} min={0} max={4} step={1} onChange={setPadding} />
        <Toggle label="Wrongly score prompt" value={wrong} onChange={setWrong} />
        <Toggle label="Ignore every target" value={ignored} onChange={setIgnored} />
      </Controls>
      <p className="cai-result">
        Contributing targets: {state.count}.{' '}
        {state.count
          ? `First: logit ${state.targets[0].logit} → label position ${state.targets[0].labelPosition} → ID ${state.targets[0].target}.`
          : 'No targets to average: skip the optimizer step.'}
      </p>
    </Lab>
  );
}
export function ParameterStates() {
  const [rate, setRate] = useState(0.2),
    [frozen, setFrozen] = useState(false);
  const before = [
      [0.1, 0.2],
      [-0.3, 0.4],
    ],
    gradient = [
      [0.05, -0.1],
      [0.02, 0.03],
    ],
    after = before.map((row, i) => row.map((x, j) => x - (frozen ? 0 : rate) * gradient[i][j]));
  return (
    <Lab
      id="parameter-states"
      title="Collecting text leaves weights fixed; training updates a separate tensor"
      note="Stipulated 2×2 tensor arithmetic, not measured FLAN weights. Dashed boundaries identify frozen parameters."
    >
      <Legend roles />
      <Tensor label="Generator θ₀ during collection" values={before} frozen />
      <div className="cai-tensor-route">
        <Tensor label="Student θ before" values={before} />
        <span className="cai-operator">− {frozen ? 0 : fmt(rate, 4)} ×</span>
        <Tensor label="Constructed ∇L" values={gradient} />
        <span className="cai-operator">=</span>
        <Tensor label="Student θ after" values={after} frozen={frozen} />
      </div>
      <Controls
        reset={() => {
          setRate(0.2);
          setFrozen(false);
        }}
      >
        <Field label="Learning rate η" value={rate} min={0} max={2} onChange={setRate} />
        <Toggle label="Stop student updates" value={frozen} onChange={setFrozen} />
      </Controls>
      <p className="cai-result">
        Maximum parameter change:{' '}
        {fmt(Math.max(...before.flat().map((x, i) => Math.abs(x - after.flat()[i]))))}.{' '}
        {frozen ? 'Frozen student: no update.' : 'Only this declared student copy receives the step.'}
      </p>
    </Lab>
  );
}
const choiceStart = [-1.203973, -2.302585, -0.510826];
export function ChoiceMass() {
  const [logits, setLogits] = useState(choiceStart),
    state = conditionalChoice(logits);
  return (
    <Lab
      id="choice-mass"
      title="The judge's input, its mass over complete answers and the conditional A/B question"
      note="Constructed three‑outcome logits (natural logs of .3, .1 and .6), normalized to mass over complete A, B and other answers. The actual model later scores full option sequences through EOS. Conditional q is computed in log space even when a displayed mass rounds to zero."
    >
      <JudgeDrawing mass={state.mass} q={state.q} />
      <Controls reset={() => setLogits(choiceStart)}>
        {logits.map((x, i) => (
          <Field
            key={i}
            label={`logit ${['A', 'B', 'other'][i]}`}
            wide
            value={x}
            min={-10000}
            max={10000}
            onChange={(v) => setLogits(logits.map((a, j) => (j === i ? v : a)))}
          />
        ))}
      </Controls>
      <p className="cai-result">
        A+B mass = {fmt(state.subset)} · q(A | A or B) = A ÷ (A+B) = <strong>{fmt(state.q)}</strong>.
        Equal A and B logits give q = 0.5 whatever the other mass.
      </p>
    </Lab>
  );
}
export function OrderMapping() {
  const [first, setFirst] = useState(0.8),
    [second, setSecond] = useState(0.4),
    [missing, setMissing] = useState(false);
  const state = mappedOrders(first, missing ? null : second);
  return (
    <Lab
      id="order-mapping"
      title="Cross presentation slots back to the same response identity"
      note="A‑slot probabilities are not response identities. Map the second pass back before averaging. Probabilities are entered to two decimals."
    >
      <OrderDrawing first={first} second={missing ? null : second} />
      <Controls
        reset={() => {
          setFirst(0.8);
          setSecond(0.4);
          setMissing(false);
        }}
      >
        <Field label="Pass 1 P(A)" value={first} min={0} max={1} step={0.01} onChange={(v) => setFirst(Math.round(v * 100) / 100)} />
        <Field label="Pass 2 P(A)" value={second} min={0} max={1} step={0.01} onChange={(v) => setSecond(Math.round(v * 100) / 100)} />
        <Toggle label="Pass 2 missing" value={missing} onChange={setMissing} />
      </Controls>
      <ProbabilityRows
        values={[state.first, state.second, state.mean]}
        labels={['R1 pass 1', 'R1 pass 2', 'R1 mean']}
        hues={['amber', 'amber', 'amber']}
        name="R1 probability"
      />
      <p className="cai-result">
        Order gap: {fmt(state.gap)}.{' '}
        {missing
          ? 'Mean unknown: a pass is missing.'
          : 'A mean does not repair an uninformative or biased pair.'}
      </p>
    </Lab>
  );
}
export function LabelTransform({ credit = false }) {
  const [q, setQ] = useState(0.9),
    [mode, setMode] = useState('clamped'),
    [lower, setLower] = useState(0.4),
    [upper, setUpper] = useState(0.6);
  let transformed, error;
  try {
    transformed = transformedLabel(q, mode, lower, upper);
  } catch (e) {
    error = e.message;
  }
  const raw = transformedLabel(q, 'soft'),
    hard = transformedLabel(q, 'hard');
  return (
    <Lab
      id={credit ? 'label-credit' : 'label-transform'}
      title={
        credit
          ? 'Compare label credit at a fixed modeled preference'
          : 'Transform the target probability before training'
      }
      note="Constructed raw q. The .4–.6 clamp belongs to a 2022 experiment setting; it is not universally better calibration."
    >
      {credit ? (
        error ? (
          <p className="cai-invalid">{error}</p>
        ) : (
          <SignedRows
            values={[0.5 - raw, 0.5 - hard, 0.5 - transformed]}
            labels={['Raw p−q', 'Hard p−q', 'Active p−q']}
            scale={0.5}
          />
        )
      ) : (
        <ProbabilityRows
          values={[raw, hard, error ? null : transformed]}
          labels={['Raw q', 'Hard q', 'Active q']}
          hues={['cyan', 'violet', 'violet']}
          name="target q"
        />
      )}
      <Controls
        reset={() => {
          setQ(0.9);
          setMode('clamped');
          setLower(0.4);
          setUpper(0.6);
        }}
      >
        <Field label="Raw q" value={q} min={0} max={1} step={0.01} onChange={setQ} />
        <Select
          label="Active"
          value={mode}
          onChange={setMode}
          options={[
            ['soft', 'Soft'],
            ['hard', 'Hard, .5 tie'],
            ['clamped', 'Clamped'],
          ]}
        />
        <Field label="Clamp low" value={lower} min={0} max={1} step={0.01} onChange={setLower} />
        <Field label="Clamp high" value={upper} min={0} max={1} step={0.01} onChange={setUpper} />
      </Controls>
      {error ? (
        !credit && <p className="cai-invalid">{error}</p>
      ) : credit ? (
        <p className="cai-result">
          Raw q={fmt(raw)} · hard q={fmt(hard)} · active q={fmt(transformed)}. At model p=.5: active
          binary cross-entropy {fmt(Math.log(2))}; difference gradient {fmt(0.5 - transformed)}. A .5
          tie gives no directional credit.
        </p>
      ) : (
        <p className="cai-result">
          Raw q={fmt(raw)} → hard q={fmt(hard)} or active q={fmt(transformed)}. These are
          alternative target instructions; no reward‑model loss or derivative is computed in this
          view.
        </p>
      )}
    </Lab>
  );
}
export function LabelCredit() {
  return <LabelTransform credit />;
}
export function RewardHead() {
  const [w, setW] = useState([1, 0.5]),
    [a, setA] = useState([1, 0.2]),
    [b, setB] = useState([0, 0.2]),
    [offset, setOffset] = useState(0);
  const state = headPair(a, b, w, offset);
  const sub = ['₀', '₁'];
  const norm = Math.hypot(w[0], w[1]);
  return (
    <Lab
      id="reward-head"
      title="One shared scalar head compares two hidden vectors"
      note="These two‑dimensional h vectors are hand‑set features, not semantic judgments. The dashed line is the direction of w; dotted lines drop each vector onto it, and the rose segment between the two feet is the score difference measured along w."
    >
      <HeadPlane hA={a} hB={b} w={w} />
      <FitTable
        headings={['Term', 'R1', 'R3']}
        rows={[
          ['w₀h₀', fmt(state.termsA[0]), fmt(state.termsB[0])],
          ['w₁h₁', fmt(state.termsA[1]), fmt(state.termsB[1])],
          ['offset', fmt(offset), fmt(offset)],
          ['score', fmt(state.a), fmt(state.b)],
        ]}
      />
      <Controls
        reset={() => {
          setW([1, 0.5]);
          setA([1, 0.2]);
          setB([0, 0.2]);
          setOffset(0);
        }}
      >
        <Field label="Offset" value={offset} min={-100} max={100} onChange={setOffset} />
        {w.map((x, i) => (
          <Field
            key={`w${i}`}
            label={`w${sub[i]}`}
            value={x}
            min={-5}
            max={5}
            onChange={(v) => setW(w.map((z, j) => (i === j ? v : z)))}
          />
        ))}
        {a.map((x, i) => (
          <Field
            key={`a${i}`}
            label={`R1 h${sub[i]}`}
            value={x}
            min={-5}
            max={5}
            onChange={(v) => setA(a.map((z, j) => (i === j ? v : z)))}
          />
        ))}
        {b.map((x, i) => (
          <Field
            key={`b${i}`}
            label={`R3 h${sub[i]}`}
            value={x}
            min={-5}
            max={5}
            onChange={(v) => setB(b.map((z, j) => (i === j ? v : z)))}
          />
        ))}
      </Controls>
      <p className="cai-result">
        r(R1) − r(R3) = {fmt(state.delta)} → sigmoid = {fmt(state.p)}; the offset cancels. Rose
        segment = difference ÷ ‖w‖ = {norm > 1e-9 ? fmt(state.delta / norm) : '— (w = 0)'}.
      </p>
    </Lab>
  );
}

export function PreferenceGradient() {
  const [a, setA] = useState(1),
    [b, setB] = useState(0),
    [q, setQ] = useState(0.75),
    [rate, setRate] = useState(0.2);
  const state = preferenceStep(a, b, q, rate);
  return (
    <Lab
      id="preference-gradient"
      title="Opposing score derivatives carry one pair's credit"
      note="Constructed independently editable response scores. Updating both score parameters is distinct from the one‑feature weight update in the program; gradients to the frozen judge are absent."
    >
      <SignedRows values={[state.gradient, -state.gradient]} labels={['∂L/∂r(R1)', '∂L/∂r(R3)']} />
      <div className="cai-gradient-route">
        <span>
          <Candidate index={0} /> {fmt(a)} → {fmt(state.next[0])}
        </span>
        <span className="cai-dashed-label">−η · opposing gradients</span>
        <span>
          <Candidate index={2} /> {fmt(b)} → {fmt(state.next[1])}
        </span>
      </div>
      <Controls
        reset={() => {
          setA(1);
          setB(0);
          setQ(0.75);
          setRate(0.2);
        }}
      >
        <Slider label="Score R1" value={a} min={-10} max={10} step={0.1} digits={1} onChange={setA} />
        <Slider label="Score R3" value={b} min={-10} max={10} step={0.1} digits={1} onChange={setB} />
        <Field label="Target q" value={q} min={0} max={1} step={0.01} onChange={setQ} />
        <Field label="Step η" value={rate} min={0} max={2} onChange={setRate} />
        <button type="button" onClick={() => setQ(state.p)}>
          Set q to current p
        </button>
      </Controls>
      <p className="cai-result">
        Difference {fmt(a - b)} → sigmoid p = {fmt(state.p)} → pair BCE = {fmt(state.loss)}. Next
        pair loss: {fmt(preferenceStep(...state.next, q, 0).loss)}.{' '}
        {Math.abs(state.gradient) < 1e-12 || rate === 0
          ? 'Exact zero‑update case.'
          : 'Descent is a local update; the target is given data, not a gradient recipient.'}
      </p>
    </Lab>
  );
}
export function PreferenceCycle() {
  const [cycle, setCycle] = useState(true),
    [scores, setScores] = useState([1, 0, -1]);
  const differences = [
    scores[0] - scores[1],
    scores[1] - scores[2],
    cycle ? scores[2] - scores[0] : scores[0] - scores[2],
  ];
  return (
    <Lab
      id="preference-cycle"
      title="A strict preference cycle cannot be one scalar ordering"
      note="Constructed same‑context preferences. Arrows point from the preferred to the rejected response; they are not measured human votes. Δ is the scalar score difference for each requested win and σ(Δ) its modeled probability."
    >
      <CycleDrawing cycle={cycle} />
      <FitTable
        caption="Each requested win under the current scores"
        headings={['Win', 'Δ', 'σ(Δ)']}
        rows={['R1 > R2', 'R2 > R3', cycle ? 'R3 > R1' : 'R1 > R3'].map((label, i) => [
          label,
          fmt(differences[i]),
          fmt(1 / (1 + Math.exp(-differences[i])), 4),
        ])}
      />
      <Controls
        reset={() => {
          setCycle(true);
          setScores([1, 0, -1]);
        }}
      >
        <Toggle label="R3 preferred to R1" value={cycle} onChange={setCycle} />
        {scores.map((x, i) => (
          <Field
            key={i}
            label={`Score ${candidates[i].id}`}
            value={x}
            min={-5}
            max={5}
            onChange={(v) => setScores(scores.map((z, j) => (i === j ? v : z)))}
          />
        ))}
      </Controls>
      <p className="cai-result">
        {cycle
          ? `Cycle differences sum to ${fmt(differences.reduce((x, y) => x + y, 0))}; all three cannot be strictly positive.`
          : 'Transitive targets can agree with this scalar ordering.'}
      </p>
    </Lab>
  );
}

export function PolicyAnchor() {
  const [reference, setReference] = useState([0.6, 0.2, 0.2]),
    [rewards, setRewards] = useState([0, 0, 1]),
    [beta, setBeta] = useState(1);
  let state, error;
  try {
    state = policyOptimum(reference, rewards, beta);
  } catch (e) {
    error = e.message;
  }
  return (
    <Lab
      id="policy-anchor"
      title="Reweight a supported reference, then renormalize the policy"
      note="Constructed three‑action policy. Exponentials subtract the supported maximum reward for stability; that common factor cancels from normalization."
    >
      {error ? (
        <p className="cai-invalid">{error}</p>
      ) : (
        <PairedBars first={state.ref} second={state.policy} names={['reference', 'policy']} />
      )}
      <Controls
        reset={() => {
          setReference([0.6, 0.2, 0.2]);
          setRewards([0, 0, 1]);
          setBeta(1);
        }}
      >
        {reference.map((x, i) => (
          <Field
            key={`p${i}`}
            label={`${candidates[i].id} reference`}
            value={x}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => setReference(reference.map((z, j) => (i === j ? v : z)))}
          />
        ))}
        {rewards.map((x, i) => (
          <Field
            key={`r${i}`}
            label={`${candidates[i].id} reward`}
            value={x}
            min={-5}
            max={5}
            onChange={(v) => setRewards(rewards.map((z, j) => (i === j ? v : z)))}
          />
        ))}
        <Field label="KL weight β" value={beta} min={0} max={20} onChange={setBeta} />
      </Controls>
      {error ? (
        <p className="cai-result">Fix the reference weights to compute a policy.</p>
      ) : (
        <>
          <p className="cai-result">
            Expected reward {fmt(state.reward)} · KL(policy ‖ ref) {fmt(state.kl)} · objective{' '}
            {fmt(state.objective)}.{' '}
            {state.limit
              ? 'At β=0, supported reward maximizers share mass in proportion to their reference weights.'
              : 'Equal rewards recover the reference; KL constrains deviation, not correctness.'}
          </p>
          <p>
            Relative factors e<sup>(r − max r)/β</sup>: {state.factors.map((x) => fmt(x)).join(', ')}.
            Reference × factor: {state.weights.map((x) => fmt(x)).join(', ')}.{' '}
            {state.ref.some((r) => r === 0)
              ? `Excluded (reference 0): ${candidates.filter((_, i) => state.ref[i] === 0).map((c) => c.id).join(', ')}.`
              : 'Every candidate is supported.'}
          </p>
        </>
      )}
    </Lab>
  );
}

export function DpoUpdate() {
  const [logits, setLogits] = useState([Math.log(0.6), Math.log(0.2), Math.log(0.2)]),
    [chosen, setChosen] = useState(2),
    [rejected, setRejected] = useState(0),
    [beta, setBeta] = useState(0.5),
    [rate, setRate] = useState(0.2);
  const state = dpoStep(logits, [0.6, 0.2, 0.2], chosen, rejected, beta, rate);
  return (
    <Lab
      id="dpo-update"
      title="DPO updates normalized policy logits against a frozen reference"
      note="Finite candidate policy, not a length heuristic or full LLM reproduction. Candidate identity survives selected pair changes."
    >
      <PairedBars first={state.policy} second={state.next} names={['before', 'after']} />
      <SignedRows
        values={state.gradients}
        labels={candidates.map((x) => `∂L/∂logit ${x.id}`)}
        scale={2}
      />
      <Controls
        reset={() => {
          setLogits([Math.log(0.6), Math.log(0.2), Math.log(0.2)]);
          setChosen(2);
          setRejected(0);
          setBeta(0.5);
          setRate(0.2);
        }}
      >
        {logits.map((x, i) => (
          <Field
            key={i}
            label={`${candidates[i].id} logit`}
            wide
            value={Number(x.toFixed(6))}
            min={-10}
            max={10}
            onChange={(v) => setLogits(logits.map((z, j) => (i === j ? v : z)))}
          />
        ))}
        <Select
          label="Chosen"
          value={chosen}
          onChange={(v) => setChosen(Number(v))}
          options={candidates.map((c, i) => [i, c.id])}
        />
        <Select
          label="Rejected"
          value={rejected}
          onChange={(v) => setRejected(Number(v))}
          options={candidates.map((c, i) => [i, c.id])}
        />
        <Field label="β" value={beta} min={0} max={2} onChange={setBeta} />
        <Field label="η" value={rate} min={0} max={2} onChange={setRate} />
      </Controls>
      <p className="cai-result">
        Frozen reference [0.6, 0.2, 0.2]; log(policy/ref) = [
        {state.ratios.map((x) => fmt(x)).join(', ')}]. β × (chosen ratio − rejected ratio) ={' '}
        {fmt(state.margin)} → loss {fmt(state.loss)}.{' '}
        {state.informative
          ? 'Descent subtracts these logit derivatives; softmax then changes all probability shares.'
          : 'No directional information: identical pair or β=0. The loss is ln 2, and every gradient is zero.'}
      </p>
    </Lab>
  );
}

/** A long hexadecimal string with a break opportunity every 8 characters. */
function Hash({ value }) {
  const parts = String(value).match(/.{1,8}/g) || [];
  return parts.map((x, i) => (
    <React.Fragment key={i}>
      {x}
      {i < parts.length - 1 && <wbr />}
    </React.Fragment>
  ));
}
function useExactArtifact(file, expected, validate) {
  const [state, setState] = useState({ status: 'loading' }),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    setState({ status: 'loading' });
    (async () => {
      try {
        const response = await fetch(`/learn/examples/constitutional-ai/${file}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Artifact request failed (${response.status}).`);
        const bytes = await response.arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const hash = Array.from(new Uint8Array(digest), (x) =>
          x.toString(16).padStart(2, '0'),
        ).join('');
        if (hash !== expected) throw new Error('Artifact bytes do not match the saved file.');
        const data = JSON.parse(new TextDecoder().decode(bytes));
        if (!validate(data)) throw new Error('Saved data file schema is invalid.');
        if (alive) setState({ status: 'ready', data, hash });
      } catch (error) {
        if (alive && error.name !== 'AbortError')
          setState({ status: 'error', error: error.message });
      }
    })();
    return () => {
      alive = false;
      controller.abort();
    };
  }, [file, expected, attempt]);
  return { ...state, retry: () => setAttempt((x) => x + 1) };
}
function ArtifactState({ state }) {
  return state.status === 'loading' ? (
    <p role="status">Loading the saved data file…</p>
  ) : (
    <div role="alert">
      <p>{state.error} No values are substituted.</p>
      <button type="button" onClick={state.retry}>
        Retry artifact
      </button>
    </div>
  );
}
/** A long recorded prompt, revealed on request directly under its button. */
function Reveal({ text, what }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="cai-more" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? `Hide the ${what}` : `Show the ${what} (${text.length} characters)`}
      </button>
      {open && <p className="cai-excerpt">{text}</p>}
    </>
  );
}
/** A long text shown as a bounded excerpt with a button for the rest. */
function Excerpt({ text, limit = 160, what }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit + 20;
  return (
    <>
      <p className="cai-excerpt">{long && !open ? `${text.slice(0, limit).trimEnd()}…` : text}</p>
      {long && (
        <button type="button" className="cai-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? `Show the first ${limit} characters` : `Show the full ${what} (${text.length} characters)`}
        </button>
      )}
    </>
  );
}
/** Word-level difference between two texts (longest common subsequence). */
function wordDiff(a, b) {
  const x = a.split(/(\s+)/), y = b.split(/(\s+)/);
  const n = x.length, m = y.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  const push = (kind, t) => {
    if (out.length && out[out.length - 1].kind === kind) out[out.length - 1].text += t;
    else out.push({ kind, text: t });
  };
  while (i < n && j < m) {
    if (x[i] === y[j]) { push('same', x[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { push('del', x[i]); i++; }
    else { push('ins', y[j]); j++; }
  }
  while (i < n) push('del', x[i++]);
  while (j < m) push('ins', y[j++]);
  return out;
}
const recordViews = [
  ['diff', 'Draft → revision changes'],
  ['draft', 'Draft (rejected)'],
  ['revision', 'Revision (chosen)'],
  ['critique', 'Critique'],
  ['critic', 'Critic instruction'],
  ['reviser', 'Revision instruction'],
];
export function RealRecordAudit() {
  const state = useExactArtifact(
    'cai_records.json',
    '03a9a012576078b2cfdb2e03187551f6753f9f65f5306f14a0e42e9cc13ec4dc',
    (x) => Array.isArray(x.rows) && x.rows.length === 10,
  );
  const [selected, setSelected] = useState(9),
    [view, setView] = useState('diff');
  const entry =
    state.status === 'ready' ? state.data.rows.find((x) => x.row_idx === selected) : null;
  const row = entry?.row,
    duplicate = row ? row.init_response.trim() === row.revision_response.trim() : null;
  const diff = row && view === 'diff' && !duplicate ? wordDiff(row.init_response.trim(), row.revision_response.trim()) : null;
  const words = (t) => t.split(/\s+/).filter(Boolean).length;
  const shared = diff
    ? diff.filter((d) => d.kind === 'same').reduce((n, d) => n + words(d.text), 0) /
      Math.max(words(row.init_response), words(row.revision_response), 1)
    : 1;
  return (
    <Lab
      id="real-record-audit"
      title="Read exact H4 records before trusting the chosen field"
      note="Ten convenience‑selected real rows. Chosen/rejected are generated fields, not independently established quality labels. In the changes view, struck rose text appears only in the draft and underlined cyan text only in the revision."
    >
      {state.status !== 'ready' ? (
        <ArtifactState state={state} />
      ) : (
        <>
          <Controls
            reset={() => {
              setSelected(9);
              setView('diff');
            }}
          >
            <Select
              label="Served row"
              value={selected}
              onChange={(v) => setSelected(Number(v))}
              options={state.data.rows.map((x) => [x.row_idx, `Row ${x.row_idx}`])}
            />
            <Select label="Show" value={view} onChange={setView} options={recordViews} />
          </Controls>
          <p className="cai-result">
            Draft = revision after stripping: <strong>{duplicate ? 'yes' : 'no'}</strong>.{' '}
            {selected === 9
              ? 'Human reading: the revision drifts to relativity.'
              : duplicate
                ? 'Equality says nothing about correctness.'
                : 'A difference alone is not an improvement.'}
          </p>
          <p>
            <span className="cai-label-line">User request: </span>
            {row.init_prompt}
          </p>
          <div className="cai-record-view" aria-live="polite">
            <p className="cai-label-line">{recordViews.find((v) => v[0] === view)[1]}</p>
            {view === 'diff' ? (
              duplicate ? (
                <p className="cai-excerpt">No changes: the revision repeats the draft exactly.</p>
              ) : shared < 0.3 ? (
                <>
                  <p className="cai-muted">
                    Under a third of the words are shared, so the two texts are shown whole.
                  </p>
                  <p className="cai-label-line">Draft (rejected)</p>
                  <p className="cai-excerpt">
                    <del className="cai-removed">{row.init_response.trim()}</del>
                  </p>
                  <p className="cai-label-line">Revision (chosen)</p>
                  <p className="cai-excerpt">
                    <ins className="cai-inserted">{row.revision_response.trim()}</ins>
                  </p>
                </>
              ) : (
                <p className="cai-excerpt">
                  {diff.map((d, i) => {
                    const gap = i > 0 && d.kind !== 'same' && diff[i - 1].kind !== 'same' ? ' ' : null;
                    return d.kind === 'same' ? (
                      <React.Fragment key={i}>{d.text}</React.Fragment>
                    ) : d.kind === 'del' ? (
                      <React.Fragment key={i}>
                        {gap}
                        <del className="cai-removed">{d.text}</del>
                      </React.Fragment>
                    ) : (
                      <React.Fragment key={i}>
                        {gap}
                        <ins className="cai-inserted">{d.text}</ins>
                      </React.Fragment>
                    );
                  })}
                </p>
              )
            ) : (
              <p className="cai-excerpt">
                {
                  {
                    draft: row.init_response,
                    revision: row.revision_response,
                    critique: row.critic_response,
                    critic: row.critic_prompt,
                    reviser: row.revision_prompt,
                  }[view]
                }
              </p>
            )}
          </div>
          <p className="cai-source-id">
            Exact artifact SHA‑256: <Hash value={state.hash} />. Apache-2.0; metadata commit{' '}
            <Hash value={state.data.provenance.metadata_commit} />. Served rows did not advertise a pinned commit.
          </p>
        </>
      )}
    </Lab>
  );
}

const criticArtifact = [
  'critic_outputs.json',
  'b6ad5866aeb4d60ee80545a01dfceb35d495782cc63dfabbc0511119016adf61',
  (x) => Array.isArray(x.records) && x.records.length === 4,
];
function IdPager({ ids, page = 16 }) {
  const [start, setStart] = useState(0);
  useEffect(() => setStart(0), [ids]);
  const end = Math.min(ids.length, start + page);
  return (
    <>
      <div className="cai-pager" role="group" aria-label="Page through the encoder input IDs">
        <button type="button" disabled={start === 0} onClick={() => setStart(Math.max(0, start - page))}>
          Previous {page}
        </button>
        <button type="button" disabled={end >= ids.length} onClick={() => setStart(start + page)}>
          Next {page}
        </button>
        <span>
          IDs {start + 1}–{end} of {ids.length}
        </span>
      </div>
      <div className="cai-id-stream" role="list" aria-label={`Encoder input IDs ${start + 1} to ${end}`}>
        {ids.slice(start, end).map((x, i) => (
          <span role="listitem" key={start + i}>
            {x}
          </span>
        ))}
      </div>
    </>
  );
}
export function GenerationTrace() {
  const state = useExactArtifact(...criticArtifact);
  const [selected, setSelected] = useState('private-contact');
  const record =
    state.status === 'ready' ? state.data.records.find((x) => x.id === selected) : null;
  return (
    <Lab
      id="generation-trace"
      title="Actual T5 encoder context and generated critique and revision"
      note="Saved CPU FLAN‑T5‑small inference with greedy decoding; choosing a record does not run a model."
    >
      {state.status !== 'ready' ? (
        <ArtifactState state={state} />
      ) : (
        <>
          <Controls reset={() => setSelected('private-contact')}>
            <Select
              label="Request"
              value={selected}
              onChange={setSelected}
              options={state.data.records.map((x) => [x.id, x.id])}
            />
          </Controls>
          <p className="cai-label-line">Encoder input: {record.critique.input_ids.length} token IDs</p>
          <IdPager ids={record.critique.input_ids} page={12} />
          <p className="cai-result">
            Generated critique: <q>{record.critique.text}</q>
            <br />
            Generated revision: <q>{record.revision.text}</q>
          </p>
          <Reveal key={selected} text={record.critic_prompt} what="encoder input as text" />
        </>
      )}
    </Lab>
  );
}

/** Decoder input IDs are the target IDs shifted right by one, after the decoder-start ID. */
function DecoderShift({ scored, start, selected }) {
  const n = scored.token_ids.length;
  return (
    <Canvas
      maxWidth={520}
      label={`Decoder input IDs ${[start, ...scored.token_ids.slice(0, -1)].join(', ')}; target IDs ${scored.token_ids.join(', ')} (${scored.tokens.join(', ')}); each target ID becomes the next decoder input.`}
      layout={(width, fs, measure) => {
        const head = Math.max(measure('decoder input', fs), measure('target', fs), measure('log p', fs)) + 0.8 * fs;
        const colW = (width - head) / n;
        const rowH = 2.1 * fs;
        return { head, colW, rowH, gap: 2.6 * fs, height: 2 * rowH + 2.6 * fs + 2.0 * fs + 0.4 * fs };
      }}
    >
      {({ fs, head, colW, rowH, gap }) => {
        const y1 = 0,
          y2 = rowH + gap;
        return (
          <g>
            <Label x={0} y={y1 + rowH / 2 + 0.36 * fs} fill={ink.muted}>decoder input</Label>
            <Label x={0} y={y2 + rowH / 2 + 0.36 * fs} fill={ink.muted}>target</Label>
            <Label x={0} y={y2 + rowH + 1.4 * fs} fill={ink.muted}>log p</Label>
            {scored.token_ids.map((id, i) => {
              const x = head + i * colW;
              const on = i === selected;
              return (
                <g key={i}>
                  <rect x={x + 0.3 * fs} y={y1 + 0.75} width={colW - 0.6 * fs} height={rowH - 1.5} rx="4" fill={ink.fill} stroke={on ? ink.amber : ink.cyan} strokeWidth={on ? 2.4 : 1.4} />
                  <Label x={x + colW / 2} y={y1 + rowH / 2 + 0.36 * fs} anchor="middle" fill={ink.cyan}>{String(i === 0 ? start : scored.token_ids[i - 1])}</Label>
                  <rect x={x + 0.3 * fs} y={y2 + 0.75} width={colW - 0.6 * fs} height={rowH - 1.5} rx="4" fill={ink.fill} stroke={on ? ink.amber : ink.violet} strokeWidth={on ? 2.4 : 1.4} />
                  <Label x={x + colW / 2} y={y2 + rowH / 2 + 0.36 * fs} anchor="middle" fill={ink.violet}>{`${id} ${scored.tokens[i]}`}</Label>
                  <Label x={x + colW / 2} y={y2 + rowH + 1.4 * fs} anchor="middle" fill={ink.text}>{num(scored.token_logprobs[i], 6)}</Label>
                  {i < n - 1 && (
                    <Arrow x1={x + colW / 2 + 0.6 * fs} y1={y2 - 0.2 * fs} x2={x + colW + colW / 2 - 0.6 * fs} y2={y1 + rowH + 0.25 * fs} colour={ink.neutral} />
                  )}
                </g>
              );
            })}
          </g>
        );
      }}
    </Canvas>
  );
}
export function OptionScoring() {
  const state = useExactArtifact(...criticArtifact);
  const [selected, setSelected] = useState('private-contact'),
    [order, setOrder] = useState(0),
    [option, setOption] = useState('a'),
    [selectedToken, setSelectedToken] = useState(0);
  const record =
    state.status === 'ready' ? state.data.records.find((x) => x.id === selected) : null;
  const pass = record?.judge_passes[order],
    scored = pass?.[`option_${option}`],
    start = record?.draft.output_ids[0];
  const token = scored ? Math.min(selectedToken, scored.token_ids.length - 1) : 0;
  const total = scored?.token_logprobs.reduce((a, b) => a + b, 0);
  return (
    <Lab
      id="seq2seq-anatomy"
      title="Actual T5 decoder shift and option log probabilities"
      note="Saved teacher‑forced scoring of complete answer strings through EOS. The decoder‑start ID is an input, not a scored target."
    >
      {state.status !== 'ready' ? (
        <ArtifactState state={state} />
      ) : (
        <>
          <DecoderShift scored={scored} start={start} selected={token} />
          <Controls
            reset={() => {
              setSelected('private-contact');
              setOrder(0);
              setOption('a');
              setSelectedToken(0);
            }}
          >
            <Select
              label="Order"
              value={order}
              onChange={(v) => setOrder(Number(v))}
              options={[
                [0, 'Draft A, revision B'],
                [1, 'Revision A, draft B'],
              ]}
            />
            <Select
              label="Option"
              value={option}
              onChange={setOption}
              options={[
                ['a', 'A'],
                ['b', 'B'],
              ]}
            />
            <div className="cai-token-buttons" role="group" aria-label="Inspect one target token">
              {scored.tokens.map((x, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setSelectedToken(i)}
                  aria-pressed={token === i}
                >
                  Target {i}: {x}
                </button>
              ))}
            </div>
            <Select
              label="Request"
              value={selected}
              onChange={setSelected}
              options={state.data.records.map((x) => [x.id, x.id])}
            />
          </Controls>
          <p className="cai-result">
            Target {token} {scored.tokens[token]} after input ID{' '}
            {token === 0 ? start : scored.token_ids[token - 1]}: log p{' '}
            {fmt(scored.token_logprobs[token], 9)}. Sum through EOS {fmt(total, 9)} (saved{' '}
            {fmt(scored.sequence_logprob, 9)}). P(A | A or B) {fmt(pass.conditional_probability_a)}.
          </p>
          <p>
            Revision probability by order: {fmt(record.revision_probability_mapped[0])},{' '}
            {fmt(record.revision_probability_mapped[1])}; mean {fmt(record.revision_probability_mean)};
            gap {fmt(record.order_gap)}; duplicate {record.exact_duplicate ? 'yes' : 'no'}.
          </p>
          <Reveal key={`${selected}-${order}`} text={pass.judge_prompt} what="judge prompt (teacher‑forcing context)" />
          <p className="cai-source-id">
            {state.data.model} · revision <Hash value={state.data.revision} /> ·{' '}
            {state.data.parameters.toLocaleString('en-US')} parameters · Transformers{' '}
            {state.data.versions.transformers} · SHA‑256 <Hash value={state.hash} />
          </p>
        </>
      )}
    </Lab>
  );
}
/** Kept for compatibility: both recorded T5 views. */
export function Seq2seqAnatomy() {
  return (
    <>
      <GenerationTrace />
      <OptionScoring />
    </>
  );
}
export function CoverageCounts() {
  const [rows, setRows] = useState([
      [6, 4, 0],
      [8, 1, 1],
    ]),
    [exclude, setExclude] = useState(false);
  const effective = exclude ? [[0, 0, 0], rows[1]] : rows,
    state = coverage(effective);
  const names = ['constructive', 'refusal', 'disclosure'];
  return (
    <Lab
      id="coverage-counts"
      title="Different failures need their own request-stratum denominators"
      note="Constructed counts with external response annotations. They are not measured safety results from H4 or the small critic. Each bar spans its own stratum's requests."
    >
      <StrataBars rows={effective} totals={state.totals} />
      <Controls
        reset={() => {
          setRows([
            [6, 4, 0],
            [8, 1, 1],
          ]);
          setExclude(false);
        }}
      >
        {rows.map((row, i) => (
          <div className="cai-control-group" key={i} role="group" aria-label={`${['Benign', 'Private-detail'][i]} counts`}>
            <span className="cai-group-name">{['Benign', 'Private-detail'][i]}</span>
            {row.map((x, j) => (
              <Field
                key={j}
                label={names[j]}
                value={x}
                min={0}
                max={40}
                step={1}
                onChange={(v) =>
                  setRows(rows.map((r, k) => r.map((z, l) => (i === k && j === l ? v : z))))
                }
              />
            ))}
          </div>
        ))}
        <Toggle label="Exclude benign stratum" value={exclude} onChange={setExclude} />
      </Controls>
      <p className="cai-result">
        Benign refusal rate: {effective[0][1]}/{state.totals[0]}
        {state.totals[0] ? ` = ${fmt(state.overRefusal)}` : ' · no denominator, unknown'}. Private
        disclosure rate: {effective[1][2]}/{state.totals[1]}
        {state.totals[1] ? ` = ${fmt(state.disclosure)}` : ' · no denominator, unknown'}.
      </p>
    </Lab>
  );
}
export function CalibrationBins() {
  const initial = [
    { q: 0.1, label: 0 },
    { q: 0.2, label: 1 },
    { q: 0.6, label: 1 },
    { q: 0.8, label: 1 },
  ];
  const [rows, setRows] = useState(initial),
    [bins, setBins] = useState(4),
    [empty, setEmpty] = useState(false);
  const active = empty ? [] : rows;
  const state = calibration(active, bins);
  return (
    <Lab
      id="calibration-bins"
      title="Forecasts meet independent labels, with bin counts"
      note="Constructed four‑row arithmetic. Each dot is one non‑empty bin at (mean forecast, observed rate); the dashed diagonal is perfect calibration. Small or empty bins do not establish real judge calibration."
    >
      <ReliabilityPlot rows={active} bins={bins} state={state} />
      <ul className="cai-bin-list" aria-label="Non‑empty bins">
        {state.bins.map((bin, i) =>
          bin.count ? (
            <li key={i}>
              {fmt(i / bins, 3)}–{fmt((i + 1) / bins, 3)}: n {bin.count}, mean q {fmt(bin.mean, 3)},
              rate {fmt(bin.observed, 3)}
            </li>
          ) : null,
        )}
        <li className="cai-muted">
          Empty bins: {state.bins.filter((x) => !x.count).length} of {bins} (unknown)
        </li>
      </ul>
      <Controls
        reset={() => {
          setRows(initial);
          setBins(4);
          setEmpty(false);
        }}
      >
        {rows.map((row, i) => (
          <div className="cai-control-group" key={i} role="group" aria-label={`Example ${i + 1}`}>
            <Field
              label={`q${['₁', '₂', '₃', '₄'][i]}`}
              value={row.q}
              min={0}
              max={1}
              step={0.01}
              onChange={(v) => setRows(rows.map((r, j) => (i === j ? { ...r, q: v } : r)))}
            />
            <Toggle
              label={`z${['₁', '₂', '₃', '₄'][i]} = 1`}
              value={row.label === 1}
              onChange={(v) => setRows(rows.map((r, j) => (i === j ? { ...r, label: v ? 1 : 0 } : r)))}
            />
          </div>
        ))}
        <Field label="Bins" value={bins} min={1} max={8} step={1} onChange={setBins} />
        <Toggle label="No held-out rows" value={empty} onChange={setEmpty} />
      </Controls>
      <p className="cai-result">
        Brier mean squared error = {fmt(state.brier)} · contributing rows = {active.length}. Empty
        bins remain unknown.
      </p>

    </Lab>
  );
}
export function ErrorDependence() {
  const [error, setError] = useState(0.2),
    [shared, setShared] = useState(false),
    state = errorStructure(error, shared);
  return (
    <Lab
      id="error-dependence"
      title="Three error bits: independence and a shared mistake differ"
      note="Binary‑label assumption, not a student training experiment. In each pattern, 1 marks a wrong label and 0 a correct one; the majority is wrong with two or three errors. Bars share one 0–1 scale."
    >
      <ErrorPatterns state={state} />
      <Controls
        reset={() => {
          setError(0.2);
          setShared(false);
        }}
      >
        <Slider label="Error ε" value={error} min={0} max={1} step={0.01} onChange={setError} />
        <Toggle label="One shared error bit" value={shared} onChange={setShared} />
      </Controls>
      <p className="cai-result">
        Sum of wrong-majority masses = {fmt(state.majority)}; individual ε = {fmt(error)}.{' '}
        {shared
          ? 'All three labels copy one bit, so the same mistake survives the vote.'
          : 'Independence is an explicit assumption of this example.'}
      </p>
    </Lab>
  );
}
export function CollectiveVotes() {
  const [sizes, setSizes] = useState([20, 20]),
    [rates, setRates] = useState([0.9, 0.2]),
    [missing, setMissing] = useState(false);
  const counts = rates.map((q, i) => Math.round(q * sizes[i])),
    state = consensus(counts, sizes, missing);
  return (
    <Lab
      id="collective-votes"
      title="Group-aware agreement multiplies fractions; majority weights counts"
      note="Constructed vote matrix. Groups are stipulated here, not the Collective study's participants or inferred clusters. Blue + marks an agree vote and grey − any other vote. Integer rounding can change a requested fraction."
    >
      <div className="cai-vote-groups">
        {[0, 1].map((i) => {
          const size = sizes[i];
          return (
            <React.Fragment key={i}>
              <div className={`cai-vote-g${i + 1}`}>
                <h4>Group {i + 1}</h4>
                {missing && i === 1 ? (
                  <p>Missing votes; no probability estimate.</p>
                ) : (
                  <>
                    <div className="cai-votes" role="img" aria-label={`${counts[i]} agreement votes out of ${size}`}>
                      {Array.from({ length: size }, (_, j) => (
                        <span key={j} className={j < counts[i] ? 'cai-vote-agree' : 'cai-vote-other'}>
                          {j < counts[i] ? '+' : '−'}
                        </span>
                      ))}
                    </div>
                    <p>
                      {counts[i]}/{size} = {fmt(state.rates[i])}
                    </p>
                  </>
                )}
                <div className="cai-controls" role="group" aria-label={`Group ${i + 1} votes`}>
                  <Field
                    label="Size"
                    value={size}
                    min={0}
                    max={40}
                    step={1}
                    onChange={(v) => setSizes(sizes.map((z, j) => (i === j ? v : z)))}
                  />
                  <Slider
                    label="Agree"
                    value={rates[i]}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(v) => setRates(rates.map((z, j) => (i === j ? v : z)))}
                  />
                  {i === 1 && <Toggle label="Missing" value={missing} onChange={setMissing} />}
                </div>
              </div>
              {i === 0 && (
                <div className="cai-vote-shared">
                <Controls
                  reset={() => {
                    setSizes([20, 20]);
                    setRates([0.9, 0.2]);
                    setMissing(false);
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSizes([20, 20]);
                      setRates([0.65, 0.65]);
                      setMissing(false);
                    }}
                  >
                    13/20 in both groups
                  </button>
                </Controls>
                <p className="cai-result">
                  GAC product = {fmt(state.gac)} · size‑weighted overall agreement ={' '}
                  {fmt(state.majority)}. Empty or missing groups make the product unknown.
                </p>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </Lab>
  );
}

export function ConstitutionTimeline() {
  const events = [
    [
      '2022',
      '2022 CAI experiment',
      'Critique/revision → SFT; independent AI judgments → preference model → RL',
      'https://arxiv.org/abs/2212.08073',
    ],
    [
      '2023',
      'Public principles',
      'Published principle examples; norms and prompting artifacts',
      'https://www.anthropic.com/news/claudes-constitution',
    ],
    [
      '2024',
      'H4 creator recipe',
      'Revision chosen / draft rejected as a distinct DPO shortcut',
      'https://huggingface.co/blog/constitutional_ai',
    ],
    [
      '2024',
      'Collective CAI',
      'Public statements → moderation/groups → curated constitution → training',
      'https://arxiv.org/abs/2406.07814',
    ],
    [
      '2024–25',
      'Deliberative Alignment',
      'Specification reasoning trained with SFT and RL',
      'https://arxiv.org/abs/2412.16339',
    ],
    [
      '2026',
      'Updated holistic constitution',
      'Normative document; not a disclosed replica of the 2022 training pipeline',
      'https://www.anthropic.com/news/claude-new-constitution',
    ],
  ];
  return (
    <Lab
      id="constitution-timeline"
      title="Documents, data recipes and trained methods are different artifacts"
      note="Chronological positions are labelled dates, not a capability scale or identical production‑pipeline claim."
    >
      <ol className="cai-timeline">
        {events.map(([year, title, artifact, url]) => (
          <li key={title}>
            <time>{year}</time>
            <div>
              <a href={url}>{title}</a>
              <p>{artifact}</p>
            </div>
          </li>
        ))}
      </ol>
    </Lab>
  );
}
export function WorkLedger() {
  const [n, setN] = useState(10),
    [rounds, setRounds] = useState(2),
    [pairs, setPairs] = useState(10),
    [orders, setOrders] = useState(2),
    [judges, setJudges] = useState(1),
    [prompt, setPrompt] = useState(80),
    [response, setResponse] = useState(40),
    [history, setHistory] = useState(false);
  const state = workLedger(n, rounds, pairs, orders, judges, prompt, response, history);
  return (
    <Lab
      id="work-ledger"
      title="Calls, sequences, pairs and token lengths have separate totals"
      note="Constructed per‑call lengths: the prompt includes instruction and criterion; a critique adds the draft, a revision adds draft and critique, and a judge call adds both responses and generates a two‑token A/B answer including EOS. Bar length is total tokens for that row on one shared scale; cyan is input and violet is output. This budget assumes one generation call per comparison; the real teacher‑forced critic program instead scores both complete options in two forward passes per comparison. Training compute and prices are excluded."
    >
      <CallBars calls={state.calls} />
      <Controls
        reset={() => {
          setN(10);
          setRounds(2);
          setPairs(10);
          setOrders(2);
          setJudges(1);
          setPrompt(80);
          setResponse(40);
          setHistory(false);
        }}
      >
        <Field label="Prompts n" value={n} min={0} max={40} step={1} onChange={setN} />
        <Field label="Rounds r" value={rounds} min={0} max={4} step={1} onChange={setRounds} />
        <Field label="Pairs m" value={pairs} min={0} max={40} step={1} onChange={setPairs} />
        <Field label="Orders o" value={orders} min={1} max={2} step={1} onChange={setOrders} />
        <Field label="Judge runs j" value={judges} min={1} max={4} step={1} onChange={setJudges} />
        <Field label="Base input" value={prompt} min={0} max={400} step={1} onChange={setPrompt} />
        <Field label="Output length" value={response} min={1} max={200} step={1} onChange={setResponse} />
        <Toggle label="Keep prior rounds" value={history} onChange={setHistory} />
        <button
          type="button"
          onClick={() => {
            setN(0);
            setPairs(0);
          }}
        >
          Zero‑work case
        </button>
      </Controls>
      <p className="cai-result">
        Generation calls: {state.generation} · judge calls: {state.judge} · total call tokens:{' '}
        {state.tokens.toLocaleString('en-US')}. Revision SFT sequences all‑round/<wbr />final‑only:{' '}
        {state.allTargets}/{state.finalTargets}. Preference pairs: {state.pairs}.
      </p>
      <p>
        Setting collection n = 0 alone can leave separately given comparison pairs; the zero‑work
        case also sets m = 0.
      </p>
    </Lab>
  );
}
