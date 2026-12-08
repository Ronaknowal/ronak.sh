import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber } from './LessonFlow.jsx';
import {
  COLORS,
  BASE,
  TOKEN_NAMES,
  sampling,
  inverseCDF,
  sequence,
  selection,
  selectedMass,
  familyExposure,
  mixBatch,
  windows,
  populationPath,
  populationEnsemble,
  expectedH,
  costLedger,
} from '../../data/synthetic-data-models.js';
import './synthetic-data-flow.css';

const n = (x, digits = 4) => (x === null || x === undefined ? '—' : flowNumber(x, digits));
const color = (i) => COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length];
const NEUTRAL = '#c3c8d0';
const asset = '/learn-code/synthetic-data/';
const cache = new Map();

// Width and font size of an element, so drawings can be laid out for the actual column.
function useBox() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 640, font: 16 });
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const width = element.clientWidth;
      const font = parseFloat(getComputedStyle(element).fontSize) || 16;
      setBox((old) => (old.width === width && old.font === font ? old : { width, font }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, box];
}
// An SVG drawn in label units: one unit is the label size, which is .8 of the reader's
// font when the layout fits and shrinks with the column otherwise.
function Svg({ box, width, height, label, children }) {
  const unit = Math.min(0.8 * box.font, box.width / width);
  return (
    <svg
      className="synthetic-svg"
      viewBox={`0 0 ${width} ${height}`}
      width={Math.floor(width * unit)}
      height={Math.floor(height * unit)}
      fontSize="1"
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  );
}
// Units of label width that fit the measured column at the largest label size.
const labelUnits = (box) => box.width / (0.8 * box.font);

function Figure({ id, label, children, note }) {
  return (
    <figure className="synthetic-figure" data-synthetic-figure={id} aria-label={label}>
      {children}
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
function Reset({ action }) {
  return (
    <button type="button" onClick={action}>
      Reset example
    </button>
  );
}
const textOf = (value) =>
  value === null || value === undefined || typeof value === 'boolean'
    ? ''
    : Array.isArray(value)
      ? value.map(textOf).join('')
      : typeof value === 'object'
        ? textOf(value.props?.children)
        : String(value);
// A table that becomes one labelled card per row when its columns cannot fit the column width.
export function Table({ label, heads, rows }) {
  const [ref, box] = useBox();
  const tableRef = useRef(null);
  const [mode, setMode] = useState('table');
  const key = `${box.width}|${box.font}|${label}|${rows.map((row) => row.map(textOf).join('|')).join('/')}`;
  useLayoutEffect(() => {
    setMode('table');
  }, [key]);
  useLayoutEffect(() => {
    if (mode === 'table' && tableRef.current && ref.current && tableRef.current.scrollWidth > ref.current.clientWidth + 1)
      setMode('cards');
  });
  const numeric = (value) =>
    typeof value === 'number' || (typeof value === 'string' && /^[−+\d.,/% ()]+$/.test(value));
  return (
    <div className="synthetic-table-box" ref={ref}>
      {mode === 'table' ? (
        <table className="synthetic-table" ref={tableRef}>
          <caption>{label}</caption>
          <thead>
            <tr>
              {heads.map((h, j) => (
                <th key={j} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((value, j) =>
                  j ? (
                    <td key={j} className={numeric(value) ? 'synthetic-numeric' : undefined}>
                      {value}
                    </td>
                  ) : (
                    <th scope="row" key={j}>
                      {value}
                    </th>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <section className="synthetic-cards" aria-label={label}>
          <p className="synthetic-cards-caption">{label}</p>
          {rows.map((row, i) => (
            <dl className="synthetic-card" key={i}>
              {row.map((value, j) => (
                <div key={j} className={j ? undefined : 'synthetic-card-head'}>
                  {heads.length > 2 && j > 0 && <dt>{heads[j]}</dt>}
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ))}
        </section>
      )}
    </div>
  );
}
export const SyntheticTable = Table;
function Choice({ label, options, value, change }) {
  return <FlowChoice label={label} options={options} value={value} onChange={change} />;
}
function Select({ label, options, value, change }) {
  const id = useId();
  return (
    <label className="synthetic-select" htmlFor={id}>
      {label}
      <select id={id} value={value} onChange={(event) => change(event.target.value)}>
        {options.map(([key, title]) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
    </label>
  );
}
function Token({ index = 0, children, selected = false, muted = false, neutral = false }) {
  return (
    <span
      className={`synthetic-token ${selected ? 'is-selected' : ''} ${muted ? 'is-muted' : ''}`}
      style={{ '--identity': neutral ? NEUTRAL : color(index) }}
    >
      {children}
    </span>
  );
}
// Horizontal bars. Wide columns put label, bar and value on one line; narrow columns put the
// bar on its own line under the label and value. neutral draws every bar in one grey.
function Bars({ values, labels, max = 1, title, signed = false, neutral = false }) {
  const [ref, box] = useBox();
  const texts = values.map((value) => n(value, 6));
  const labelEm = Math.max(...labels.map((l) => String(l).length)) * 0.65 + 0.6;
  const valueEm = Math.max(...texts.map((t) => t.length)) * 0.68 + 0.8;
  const wide = box.width / box.font >= labelEm + valueEm + 4.5;
  return (
    <div
      className={`synthetic-bars ${wide ? 'is-wide' : 'is-narrow'}`}
      ref={ref}
      role="group"
      aria-label={title}
      style={{ '--bar-label': `${labelEm}em`, '--bar-value': `${valueEm}em` }}
    >
      {title && <p>{title}</p>}
      {values.map((value, i) => (
        <div className="synthetic-bar-row" key={labels[i]}>
          <span className="synthetic-bar-label" style={{ color: neutral ? NEUTRAL : color(i) }}>
            {labels[i]}
          </span>
          <div className={`synthetic-bar-track ${signed ? 'is-signed' : ''}`}>
            <span
              style={{
                background: neutral ? NEUTRAL : color(i),
                width: `${(Math.abs(value) / max) * (signed ? 50 : 100)}%`,
                marginLeft: signed ? `${value < 0 ? 50 - (Math.abs(value) / max) * 50 : 50}%` : 0,
              }}
            />
          </div>
          <output>{texts[i]}</output>
        </div>
      ))}
    </div>
  );
}
// Two probability vectors over the same tokens: per token a solid bar for the first vector and
// an outlined bar for the second, each with its value, so both stay beside one set of controls.
function PairBars({ first, second, labels, title }) {
  return (
    <div className="synthetic-bars synthetic-pair-bars" role="group" aria-label={title}>
      <p>{title}</p>
      {labels.map((label, i) => (
        <div className="synthetic-pair-row" key={label}>
          <span className="synthetic-bar-label" style={{ color: color(i) }}>
            {label}
          </span>
          <div className="synthetic-bar-track is-first">
            <span style={{ background: color(i), width: `${first[i] * 100}%` }} />
          </div>
          <output className="is-first">{n(first[i], 6)}</output>
          <div className="synthetic-bar-track is-second">
            {second[i] > 0 && <span style={{ borderColor: color(i), width: `${second[i] * 100}%` }} />}
          </div>
          <output className="is-second">{n(second[i], 6)}</output>
        </div>
      ))}
    </div>
  );
}
// Parameter owners in the opening drawing: the generator is an encoder–decoder like the real
// teacher; the student is a stack of causal decoder blocks like TinyLM. Schematic only.
function Network({ title, fixed = false, index = 2, kind = 'decoder' }) {
  const c = color(index);
  return (
    <div className="synthetic-network">
      <strong>{title}</strong>
      {kind === 'encdec' ? (
        <svg
          viewBox="0 0 200 92"
          role="img"
          aria-label={`${title}: an encoder reads the prompt and a decoder emits text; schematic, not actual weights`}
        >
          <rect x="6" y="20" width="80" height="52" rx="4" fill="#1b1f27" stroke={c} strokeWidth="2" />
          <text x="46" y="51" textAnchor="middle" fill={c} fontSize="15">
            encoder
          </text>
          <path d="M88 46 H110" stroke={c} strokeWidth="2" />
          <path d="M108 40 L120 46 L108 52 Z" fill={c} />
          <rect x="122" y="20" width="72" height="52" rx="4" fill="#1b1f27" stroke={c} strokeWidth="2" />
          <text x="158" y="51" textAnchor="middle" fill={c} fontSize="15">
            decoder
          </text>
        </svg>
      ) : (
        <svg
          viewBox="0 0 200 92"
          role="img"
          aria-label={`${title}: two causal decoder blocks and an output head; schematic, not actual weights`}
        >
          {['output head', 'causal block', 'causal block'].map((name, i) => (
            <g key={i}>
              <rect
                x="30"
                y={4 + i * 29}
                width="140"
                height="24"
                rx="3"
                fill="#1b1f27"
                stroke={c}
                strokeWidth="2"
              />
              <text x="100" y={21 + i * 29} textAnchor="middle" fill={c} fontSize="14">
                {name}
              </text>
            </g>
          ))}
        </svg>
      )}
      <span>{fixed ? 'θ fixed · generate text' : 'θ changes · predict targets'}</span>
    </div>
  );
}
function Data({ files, children }) {
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, retry] = useState(0);
  const key = files.join('|');
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    const load = (name) => {
      if (!cache.has(name))
        cache.set(
          name,
          fetch(asset + name)
            .then((r) => {
              if (!r.ok) throw new Error(`Could not load ${name} (${r.status})`);
              return r.json();
            })
            .catch((error) => {
              cache.delete(name);
              throw error;
            }),
        );
      return cache.get(name);
    };
    Promise.all(key.split('|').map(load))
      .then((values) => {
        if (live) setState({ status: 'ready', values });
      })
      .catch((error) => {
        if (live) setState({ status: 'failed', error: error.message });
      });
    return () => {
      live = false;
    };
  }, [key, attempt]);
  if (state.status === 'failed')
    return (
      <p role="alert">
        {state.error}.{' '}
        <button type="button" onClick={() => retry((x) => x + 1)}>
          Retry recorded data
        </button>
      </p>
    );
  if (state.status !== 'ready') return <p role="status">Loading recorded observations…</p>;
  return children(...state.values);
}

function SourceJourney() {
  const [kind, setKind] = useState('rewrite');
  const alternatives = {
    copy: 'A longer pendulum takes more time per swing.',
    rewrite: 'Lengthening a pendulum makes each swing take longer.',
    invention: 'A heavier pendulum always swings faster.',
  };
  return (
    <Figure
      id="S01"
      label="A source changes the corpus; a separate model learns"
      note="Constructed pendulum example. The network sketches show parameter owners, not measured weights."
    >
      <div className="synthetic-journey">
        <div className="synthetic-sheet" style={{ '--identity': color(0) }}>
          <strong>Source A</strong>
          <p>A longer pendulum takes more time per swing.</p>
        </div>
        <div className="synthetic-arrow">↓ source-conditioned prompt</div>
        <Network title="Generator" fixed index={1} kind="encdec" />
        <div className="synthetic-arrow">↓ emitted text</div>
        <div className="synthetic-sheet" style={{ '--identity': color(0) }}>
          <strong>A · {kind}</strong>
          <p>{alternatives[kind]}</p>
          <span>
            {kind === 'copy'
              ? 'Same sequence'
              : kind === 'invention'
                ? 'Unsupported change'
                : 'Changed wording'}
          </span>
        </div>
        <div className="synthetic-arrow">↓ selected training targets</div>
        <Network title="Student" />
        <div className="synthetic-targets">
          {alternatives[kind].split(' ').map((t, i) => (
            <Token key={i}>{t}</Token>
          ))}
          <span>→ next-token loss → update θ</span>
        </div>
      </div>
      <div className="synthetic-evaluation">
        <Token index={3}>Untouched source B</Token>
        <span>→ student evaluation loss only · no training arrow</span>
      </div>
      <FlowControls>
        <Choice
          label="Generated record"
          options={Object.keys(alternatives).map((k) => [k, k])}
          value={kind}
          change={setKind}
        />
        <Reset action={() => setKind('rewrite')} />
      </FlowControls>
    </Figure>
  );
}
function TargetMask() {
  const [answerOnly, setAnswerOnly] = useState(false);
  const [initialization, setInitialization] = useState('random');
  return (
    <Figure id="S02" label="Identical QA text with different prediction targets">
      <Table
        label="Aligned QA inputs, targets and loss selection"
        heads={['Position', 'Input at t', 'Predict t + 1', 'Target selected', 'Token NLL']}
        rows={[0, 1, 2, 3].map((i) => [
          `Position ${i + 1}`,
          <Token index={i < 3 ? 0 : 1}>{['BOS', 'Q:', 'Why?', 'A:'][i]}</Token>,
          <Token index={i < 2 ? 0 : 1}>{['Q:', 'Why?', 'A:', 'Because.'][i]}</Token>,
          answerOnly && i < 2 ? '0 · ignored' : '1 · included',
          answerOnly && i < 2 ? <s>{i + 1} nats</s> : `${i + 1} nats`,
        ])}
      />
      <FlowReadout>
        {answerOnly ? '(3 + 4) / 2 = 3.5' : '(1 + 2 + 3 + 4) / 4 = 2.5'} nats per selected target.
        Initialization: {initialization}; it does not determine this mask.
      </FlowReadout>
      <FlowControls>
        <Choice
          label="Loss targets"
          value={answerOnly}
          change={setAnswerOnly}
          options={[
            [false, 'All tokens'],
            [true, 'Answer only'],
          ]}
        />
        <Choice
          label="Initial parameters"
          value={initialization}
          change={setInitialization}
          options={['random', 'pretrained'].map((x) => [x, x])}
        />
        <Reset
          action={() => {
            setAnswerOnly(false);
            setInitialization('random');
          }}
        />
      </FlowControls>
    </Figure>
  );
}
function PromptCommitments() {
  const [period, setPeriod] = useState(2);
  return (
    <Figure id="S03" label="Trace source commitments into fixed derived claims" note="Authored text records, not a physical simulation or live teacher output. Editing a record tests consistency with its saved derivative, not whether the edited physics is true.">
      <div className="synthetic-sheet" style={{'--identity':color(0)}}><strong>Source A · {period === 2 ? 'original version' : 'edited version'}</strong>
        <p>A pendulum of <Token index={0}>length 1 m</Token> makes <Token index={1}>one small-angle oscillation</Token> in <Token index={2}>about {period} seconds</Token> <Token index={3}>near Earth’s surface</Token>.</p></div>
      <FlowControls>
        <FlowSlider name="Period in edited source, seconds" value={period} min={2} max={3} step={.5} onChange={setPeriod}/>
        <Reset action={()=>setPeriod(2)}/>
      </FlowControls>
      <FlowReadout>{period === 2 ? 'Source period and saved derivative agree.' : `Source now says ${period} seconds; saved output still says 2. The parent version must be checked before reuse.`}</FlowReadout>
      <div className="synthetic-correspondence">
        {[
          ['Length', '1 m', 'one-metre pendulum', 0],
          ['Motion', 'small-angle oscillation', 'small swing', 1],
          ['Period', `about ${period} seconds`, 'roughly 2 seconds', 2],
          ['Condition', 'near Earth’s surface', 'near Earth’s surface', 3],
        ].map(([label,source,output,index])=><div key={label}><span><b>{label}</b><Token index={index}>{source}</Token></span><span aria-hidden="true">→</span><span><Token index={index}>{output}</Token>{index === 2 && period !== 2 && <strong className="synthetic-stale">≠ stale output</strong>}</span></div>)}
      </div>
      <p>Fixed derivative A-plain · parent: A / original version. Its four claims keep their correspondence colours.</p>
      <div className="synthetic-two"><div><strong>Omitted conditions</strong><p>“Every pendulum takes exactly 2 seconds.”</p><p>✕ Length, small-angle condition, location and approximation disappeared.</p></div><div><strong>Unsupported addition</strong><p>“Heavier pendulums move faster.”</p><p>✕ No source span supplies a mass comparison.</p></div></div>
    </Figure>
  );
}
function GenerationRoutes() {
  const [route, setRoute] = useState('source');
  const [parent, setParent] = useState('A');
  const [style, setStyle] = useState('plain');
  const sources = {A:'A longer pendulum takes more time per small-angle swing near Earth’s surface.', B:'At standard atmospheric pressure, pure water boils at about 100 degrees Celsius.'};
  const identity = parent === 'A' ? 0 : 1;
  return (
    <Figure id="S04" label="Sources of synthetic records">
      <div className="synthetic-sheet" style={{'--identity':color(identity)}}><strong>Source {parent} · version 1</strong><p>{sources[parent]}</p></div>
      <FlowControls>
        <Choice label="Source identity" value={parent} change={setParent} options={[['A','A · pendulum'],['B','B · water']]}/>
        <Choice label="Requested form" value={style} change={setStyle} options={[['plain','Plain explanation'],['qa','Question and answer']]}/>
      </FlowControls>
      <div className="synthetic-arrow">{route === 'source' ? '↓ supplied evidence + requested form' : '✕ source edge absent for this route'}</div>
      <div className="synthetic-prompt"><strong>Exact constructed request</strong><p>{route === 'source' ? `${style === 'plain' ? 'Rewrite this account in plain English' : 'Write one question and its answer using this account'}. Preserve its conditions; add no facts. Source ${parent}: ${sources[parent]}` : route === 'seed' ? `Create ${style === 'plain' ? 'a plain explanation' : 'a question and answer'} about ${parent === 'A' ? 'pendulums' : 'boiling water'}. No source passage is supplied.` : `Construct (2 + 3) × 4; evaluate its exact arithmetic. Render ${style === 'plain' ? 'a plain worked explanation' : 'a question and answer'}.`}</p></div>
      <div className="synthetic-arrow">↓ {route === 'procedure' ? 'exact evaluator' : 'fixed generator'} → candidate {style === 'plain' ? 'prose' : 'question + answer'} → checking</div>
      <FlowControls>
        <Choice
          label="Inspect route"
          options={[
            ['source', 'Source'],
            ['seed', 'Seed'],
            ['procedure', 'Procedure'],
          ]}
          value={route}
          change={setRoute}
        />
      </FlowControls>
      <FlowReadout>
        {route === 'source' ? 'Parent relation: this candidate retains the source and version named in the sheet above. ' : 'No source-conditioned parent is claimed. '}
        {route === 'procedure'
          ? 'An answer follows from exact operations; coverage remains limited to this generated task family.'
          : 'The generator supplies a candidate. Its fluency does not certify a preserved fact.'}
      </FlowReadout>
      <div className="synthetic-route-grid">
        {['source', 'seed', 'procedure'].map((r, i) => (
          <div
            key={r}
            className={r === route ? 'is-selected' : ''}
            style={{ '--identity': color(i) }}
          >
            <strong>{['Source-conditioned', 'Seed-expanded', 'Procedural'][i]}</strong>
            <div className="synthetic-route-object">
              {r === 'source' ? (
                <>
                  <Token>A paragraph</Token>
                  <span>→ generator → rewrite</span>
                </>
              ) : r === 'seed' ? (
                <>
                  <Token index={1}>Example question</Token>
                  <span>→ generator → new questions</span>
                </>
              ) : (
                <>
                  <span className="synthetic-expression">(a + b) × c</span>
                  <span>→ exact evaluator → answer</span>
                </>
              )}
            </div>
            <p>
              {
                [
                  'Preserve named source commitments.',
                  'Check novelty and factual premises.',
                  'Certify only the declared grammar.',
                ][i]
              }
            </p>
          </div>
        ))}
      </div>
    </Figure>
  );
}
function Nucleus() {
  const [temperature, setTemperature] = useState(1),
    [topP, setTopP] = useState(0.8);
  const state = sampling(BASE, temperature, topP);
  let sum = 0;
  return (
    <Figure id="S05" label="Temperature changes probabilities; nucleus sampling changes support">
      <PairBars
        first={state.probabilities}
        second={state.nucleus}
        labels={TOKEN_NAMES}
        title="Solid bar: temperature-adjusted probability. Outlined bar: retained and renormalized probability."
      />
      <FlowControls>
        <FlowSlider
          name="Temperature"
          min={0.2}
          max={2}
          step={0.1}
          value={temperature}
          onChange={setTemperature}
        />
        <FlowSlider
          name="Nucleus mass p"
          min={0.1}
          max={1}
          step={0.05}
          value={topP}
          onChange={setTopP}
        />
        <Reset
          action={() => {
            setTemperature(1);
            setTopP(0.8);
          }}
        />
      </FlowControls>
      <FlowReadout>
        Keep {state.kept.length} tokens with total mass {n(state.retainedMass)}. The token that
        crosses {n(topP)} stays. Then divide each retained mass by {n(state.retainedMass)}.
      </FlowReadout>
      <Table
        label="Descending probability order and boundary crossing"
        heads={['Token', 'Mass', 'Cumulative mass', 'Retain?']}
        rows={state.order.map((i) => {
          sum += state.probabilities[i];
          return [
            <Token index={i}>{TOKEN_NAMES[i]}</Token>,
            n(state.probabilities[i]),
            n(sum),
            state.kept.includes(i) ? 'Yes' : 'No',
          ];
        })}
      />
    </Figure>
  );
}
function CDF() {
  const [u, setU] = useState(0.8),
    [second, setSecond] = useState(0.8);
  const masses = sampling().nucleus,
    token = inverseCDF(masses, u);
  const result = sequence([u, second]);
  return (
    <Figure id="S06" label="Uniform draws select half-open token intervals">
      <div className="synthetic-ruler" aria-label="Inverse CDF over original token order">
        {masses.map(
          (p, i) =>
            p > 0 && (
              <span key={i} style={{ width: `${p * 100}%`, background: color(i) }}>
                <b>{TOKEN_NAMES[i]}</b> <b>{n(p)}</b>
              </span>
            ),
        )}
        <i style={{ left: `calc(${u * 100}% - ${u * 3}px)` }} />
        <strong style={{ left: `clamp(3em, ${u * 100}%, calc(100% - 3em))`, transform: 'translateX(-50%)' }}>u = {n(u)}</strong>
      </div>
      <div className="synthetic-axis">
        <span>0</span>
        <span className="synthetic-boundary">0.6875</span>
        <span>1 · excluded endpoint</span>
      </div>
      <FlowReadout>
        The single-step .8 nucleus selects <Token index={token}>{TOKEN_NAMES[token]}</Token>.
        Zero-mass entries have no interval.
      </FlowReadout>
      <FlowControls>
        <Reset
          action={() => {
            setU(0.8);
            setSecond(0.8);
          }}
        />
        <FlowSlider
          name="First uniform draw"
          min={0}
          max={0.999}
          step={0.001}
          value={u}
          onChange={setU}
        />
        <FlowSlider
          name="Second uniform draw"
          min={0}
          max={0.999}
          step={0.001}
          value={second}
          onChange={setSecond}
        />
      </FlowControls>
      <FlowReadout>
        Two-step lookup: termination {result.termination}. The second row uses the first sampled
        token's conditional distribution.
      </FlowReadout>
      <Table
        label="Two-step lookup table, nucleus .9"
        heads={['Step', 'Previous token', 'Current masses', 'Draw', 'Append']}
        rows={result.rows.map((row, i) => [
          `Step ${i + 1}`,
          TOKEN_NAMES[row.previous],
          row.probabilities.map((p) => n(p, 3)).join(' / '),
          row.u,
          <Token index={row.token}>{TOKEN_NAMES[row.token]}</Token>,
        ])}
      />
    </Figure>
  );
}
// The expression tree is laid out in label units; on a narrow column the evaluation note moves
// under the tree instead of beside it.
function ExpressionTree() {
  const [ref, box] = useBox();
  const wide = labelUnits(box) >= 27;
  const W = wide ? 27 : 14.6,
    H = wide ? 13.4 : 19.4;
  const nodes = [
    [2, 1.8, '2', 1.25, 0],
    [8, 1.8, '3', 1.25, 0],
    [5, 6.2, '+ = 5', 2, 0],
    [12, 6.2, '4', 1.25, 1],
    [8.6, 10.9, '× = 20', 2.2, 1],
  ];
  const edge = ([x1, y1, , r1], [x2, y2, , r2]) => {
    const d = Math.hypot(x2 - x1, y2 - y1),
      ux = (x2 - x1) / d,
      uy = (y2 - y1) / d;
    return [x1 + ux * r1, y1 + uy * r1, x2 - ux * r2, y2 - uy * r2];
  };
  const note = wide ? [16, 4.8] : [0.4, 15.2];
  return (
    <div ref={ref} className="synthetic-fit">
      <Svg
        box={box}
        width={W}
        height={H}
        label="2 plus 3 equals 5; multiply 5 by 4 equals 20; compare candidate steps separately"
      >
        {[
          [0, 2],
          [1, 2],
          [2, 4],
          [3, 4],
        ].map(([a, b]) => {
          const [x1, y1, x2, y2] = edge(nodes[a], nodes[b]);
          return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9299a2" strokeWidth="0.09" />;
        })}
        {nodes.map(([x, y, text, r, k]) => (
          <g key={text}>
            <circle cx={x} cy={y} r={r} fill="#15171c" stroke={color(k)} strokeWidth="0.09" />
            <text x={x} y={y + 0.35} textAnchor="middle" fill={color(k)}>
              {text}
            </text>
          </g>
        ))}
        <text x={note[0]} y={note[1]} fill="#eee">
          Exact evaluation
        </text>
        <text x={note[0]} y={note[1] + 1.7} fill={color(2)}>
          rational arithmetic
        </text>
        <text x={note[0]} y={note[1] + 3.4} fill="#eee">
          (2 + 3) × 4 = 20
        </text>
      </Svg>
    </div>
  );
}
function Arithmetic() {
  const [step, setStep] = useState(6),
    [answer, setAnswer] = useState(20);
  return (
    <Figure id="S07" label="An exact expression tree and separately checked proposed steps">
      <ExpressionTree />
      <Table
        label="Candidate checks are different questions"
        heads={['Candidate claim', 'Check', 'Result']}
        rows={[
          [`2 + 3 = ${step}`, 'Equality of both sides', step === 5 ? 'Valid' : 'False'],
          [
            `${step} × 4 = ${answer}`,
            'Equality of both sides',
            step * 4 === answer ? 'Valid' : 'False',
          ],
          [
            `Final answer ${answer}`,
            'Matches exact task answer',
            answer === 20 ? 'Correct' : 'Incorrect',
          ],
        ]}
      />
      <FlowControls>
        <FlowSlider
          name="Claimed first result"
          min={4}
          max={7}
          step={1}
          value={step}
          onChange={setStep}
        />
        <FlowSlider
          name="Final answer"
          min={16}
          max={28}
          step={1}
          value={answer}
          onChange={setAnswer}
        />
        <Reset
          action={() => {
            setStep(6);
            setAnswer(20);
          }}
        />
      </FlowControls>
      <FlowReadout>
        {answer === 20 && step !== 5
          ? 'The final answer passes while the intermediate derivation fails.'
          : 'Even true equalities do not by themselves establish that the steps form a complete proof.'}
      </FlowReadout>
    </Figure>
  );
}
function ConfusionPopulation() {
  const [prevalence, setPrevalence] = useState(0.6),
    [tpr, setTpr] = useState(0.9),
    [fpr, setFpr] = useState(0.2);
  const s = selection(prevalence, tpr, fpr);
  return (
    <Figure id="S08" label="Population mass before and after filtering">
      <p>
        <Token>Correct class</Token> <Token index={1}>Incorrect class</Token> · outline = selected.
        Fractional cells are rounded for drawing; exact masses are in the table below.
      </p>
      <div
        className="synthetic-population"
        aria-label="100 candidate-equivalents; outlines indicate acceptance"
      >
        {Array.from({ length: 100 }, (_, i) => {
          const correct = i < prevalence * 100;
          const rank = correct ? i : i - prevalence * 100;
          const accepted = rank < Math.round((correct ? s.tp : s.fp) * 100);
          return (
            <span
              key={i}
              style={{ '--identity': color(correct ? 0 : 1) }}
              className={accepted ? 'accepted' : ''}
              title={`${correct ? 'Correct' : 'Incorrect'} class; ${accepted ? 'accepted' : 'rejected'} mass`}
            />
          );
        })}
      </div>
      <FlowControls>
        <FlowSlider
          name="Correct prevalence"
          min={0}
          max={1}
          step={0.1}
          value={prevalence}
          onChange={setPrevalence}
        />
        <FlowSlider
          name="True-positive rate"
          min={0}
          max={1}
          step={0.1}
          value={tpr}
          onChange={setTpr}
        />
        <FlowSlider
          name="False-positive rate"
          min={0}
          max={1}
          step={0.1}
          value={fpr}
          onChange={setFpr}
        />
        <Reset
          action={() => {
            setPrevalence(0.6);
            setTpr(0.9);
            setFpr(0.2);
          }}
        />
      </FlowControls>
      <FlowReadout>
        Keep {n(s.acceptance * 100)} / 100.{' '}
        {s.acceptance
          ? `Precision = ${n(s.tp * 100)} / ${n(s.acceptance * 100)} = ${n(s.precision)}.`
          : 'Precision has no value: no candidate is accepted.'}{' '}
        {s.recall === null
          ? 'Recall has no value: there are no correct candidates.'
          : `Recall = ${n(s.recall)}.`}
      </FlowReadout>
      <Table
        label="Exact expected candidates out of 100"
        heads={['Class', 'Accepted', 'Rejected']}
        rows={[
          [<Token>Correct</Token>, n(s.tp * 100), n(s.fn * 100)],
          [<Token index={1}>Incorrect</Token>, n(s.fp * 100), n(s.tn * 100)],
        ]}
      />
    </Figure>
  );
}
function SelectionSupport() {
  const [minority, setMinority] = useState(0);
  const q = [0.6, 0.3, 0.1],
    a = [1, 0.5, minority],
    s = selectedMass(q, a);
  return (
    <Figure id="S09" label="Selection reweights category support">
      <div className="synthetic-two">
        <Bars values={q} labels={['A', 'B', 'C']} title="Generator category masses q" />
        <Bars
          values={s.conditional}
          labels={['A', 'B', 'C']}
          title="Selected category masses q × a / Z"
        />
      </div>
      <FlowControls>
        <FlowSlider
          name="Accept category C"
          min={0}
          max={1}
          step={0.1}
          value={minority}
          onChange={setMinority}
        />
        <Reset action={() => setMinority(0)} />
      </FlowControls>
      <FlowReadout>
        Z = {n(s.total)}.{' '}
        {minority === 0
          ? 'Category C disappears entirely, although the generator could produce it.'
          : `Category C retains mass ${n(s.conditional[2])}.`}
      </FlowReadout>
      <Table
        label="The selection calculation"
        heads={['Category', 'q', 'Accept a', 'Joint mass q × a', 'Conditional mass']}
        rows={q.map((p, i) => [
          <Token index={i}>{'ABC'[i]}</Token>,
          p,
          a[i],
          n(s.joint[i]),
          n(s.conditional[i]),
        ])}
      />
    </Figure>
  );
}
// Source-family graph in label units. Boxes are records; grey lines are parent edges, the amber
// line is a parent edge crossing the split, the dashed cyan curve is a duplicate relation.
function FamilyGraph({ leak, bridge, together }) {
  const [ref, box] = useBox();
  const W = 23,
    H = 12.4,
    split = together ? W - 0.3 : 11.5;
  const a2 = leak ? 14.6 : 7.2;
  const boxes = [
    [3.6, 1.6, 'A', 0],
    [1.8, 6, 'A1', 0],
    [a2, 6, 'A2', 0],
    [19.4, 1.6, 'B', 1],
    [20, 6, 'B1', 1],
  ];
  const bw = 2.8,
    bh = 1.9;
  const dupMid = leak ? (a2 + 20) / 2 : 12.2;
  return (
    <div ref={ref} className="synthetic-fit">
      <Svg
        box={box}
        width={W}
        height={H}
        label={`Source A has rewrites A1 and A2, source B has B1. ${leak ? 'A2 crosses the split' : 'Family A is together'}. ${bridge ? 'A2 duplicates B1, joining both families' : 'Families are disconnected'}.`}
      >
        <line x1={3.6} y1={1.6 + bh / 2} x2={1.8} y2={6 - bh / 2} stroke="#a2a6ae" strokeWidth="0.12" />
        {!leak && <line x1={3.6} y1={1.6 + bh / 2} x2={7.2} y2={6 - bh / 2} stroke="#a2a6ae" strokeWidth="0.12" />}
        <line x1={19.4} y1={1.6 + bh / 2} x2={20} y2={6 - bh / 2} stroke="#a2a6ae" strokeWidth="0.12" />
        {leak && <line x1={3.6 + bw / 2} y1={2} x2={a2 - 0.4} y2={6 - bh / 2} stroke={color(0)} strokeWidth="0.12" />}
        <line x1={split} y1="0" x2={split} y2={H} stroke="#b9bdc5" strokeWidth="0.09" strokeDasharray="0.42 0.36" />
        {boxes.map(([x, y, name, identity]) => (
          <g key={name}>
            <rect
              x={x - bw / 2}
              y={y - bh / 2}
              width={bw}
              height={bh}
              rx="0.15"
              fill="#15171c"
              stroke={color(identity)}
              strokeWidth="0.12"
            />
            <text x={x} y={y + 0.35} textAnchor="middle" fill={color(identity)}>
              {name}
            </text>
          </g>
        ))}
        {bridge && (
          <>
            <path
              d={`M${a2} ${6 + bh / 2} Q${(a2 + 20) / 2} 9.1 20 ${6 + bh / 2}`}
              stroke={color(2)}
              strokeWidth="0.09"
              strokeDasharray="0.24 0.18"
              fill="none"
            />
            <text x={dupMid} y="10.2" textAnchor={leak ? 'middle' : 'start'} fill={color(2)}>
              duplicate edge
            </text>
          </>
        )}
        <text x="0.3" y="11.9" fill="#ddd">
          {together ? 'Whole connected component in train' : 'Train partition'}
        </text>
        {!together && (
          <text x={split + 0.5} y="11.9" fill="#ddd">
            Held-out partition
          </text>
        )}
      </Svg>
    </div>
  );
}
function Families() {
  const [leak, setLeak] = useState(true),
    [bridge, setBridge] = useState(false),
    [together, setTogether] = useState(false);
  return (
    <Figure id="S10" label="Parent and duplicate relations determine split groups">
      <FamilyGraph leak={leak} bridge={bridge} together={together} />
      <FlowControls>
        <Choice
          label="A2 placement"
          options={[
            [true, 'Across split'],
            [false, 'With its parent'],
          ]}
          value={leak}
          change={(value) => {
            setLeak(value);
            setTogether(false);
          }}
        />
        <Choice
          label="Duplicate relation"
          options={[
            [false, 'Absent'],
            [true, 'A2 equals B1'],
          ]}
          value={bridge}
          change={(value) => {
            setBridge(value);
            setTogether(false);
          }}
        />
        {bridge && (
          <button
            type="button"
            onClick={() => {
              setLeak(false);
              setTogether(true);
            }}
          >
            Group the whole component
          </button>
        )}
        <Reset
          action={() => {
            setLeak(true);
            setBridge(false);
            setTogether(false);
          }}
        />
      </FlowControls>
      <FlowReadout>
        {together
          ? 'All five records belong to train. The duplicate-connected component is intact; evaluate on another untouched component.'
          : bridge
            ? 'The duplicate edge joins A and B into one connected component. Both complete families must receive one partition.'
            : leak
              ? 'A trains the student while its rewrite A2 is held out. This family leaks across the split.'
              : 'A, A1 and A2 stay in train. B and B1 stay held out; the disconnected family split is consistent.'}
      </FlowReadout>
    </Figure>
  );
}
function FamilyCounts() {
  const [count, setCount] = useState(3);
  const state = familyExposure(count);
  return (
    <Figure id="S11" label="Distinct strings can concentrate on one source family">
      <div className="synthetic-family-rows">
        <strong>Family A</strong>
        <div>
          {Array.from({ length: count }, (_, i) => (
            <Token key={i}>A{i + 1}</Token>
          ))}
        </div>
        <strong>Family B</strong>
        <div>
          <Token index={1}>B1</Token>
        </div>
      </div>
      <FlowControls>
        <FlowSlider
          name="Rewrites from A"
          min={1}
          max={8}
          step={1}
          value={count}
          onChange={setCount}
        />
        <Reset action={() => setCount(3)} />
      </FlowControls>
      <Bars
        values={state.weights}
        labels={['A exposure', 'B exposure']}
        title="Equal-record sampling weights"
      />
      <FlowReadout>
        {count + 1} distinct constructed strings; two source families. Effective weighted family
        count = 1 / ({n(state.weights[0])}² + {n(state.weights[1])}²) = {n(state.effective)}. This
        measures concentration, not semantic originality.
      </FlowReadout>
    </Figure>
  );
}

function CorpusMix() {
  const [alpha, setAlpha] = useState(0.5);
  const batch = mixBatch(alpha);
  return (
    <Figure id="S12" label="Two window pools feed one fixed-size batch">
      <Data files={['study.json', 'audit.json']}>
        {(study, audit) => (
          <>
            <div className="synthetic-two">
              {['raw', 'generated'].map((arm, k) => (
                <div key={arm}>
                  <strong style={{ color: color(k) }}>
                    {arm === 'raw' ? 'Original' : 'Generated'} pool
                  </strong>
                  <div className="synthetic-corpus-bars">
                    {study[arm].record_bytes.map((length, i) => (
                      <div
                        key={i}
                        title={`Record ${i + 1}: ${length} bytes; ${Math.max(0, length - 32)} eligible starts`}
                        style={{ width: `${(length / 1012) * 100}%`, background: color(k) }}
                      />
                    ))}
                  </div>
                  <p>
                    {study[arm].records} records · {study[arm].utf8_bytes.toLocaleString('en-US')}{' '}
                    bytes · {audit[k ? 'generated_windows' : 'raw_windows'].toLocaleString('en-US')}{' '}
                    eligible windows
                  </p>
                </div>
              ))}
            </div>
            <div className="synthetic-arrow">↓ branch draw, then uniform rank within that pool</div>
            <FlowControls>
              <Choice
                label="Expected generated target fraction"
                options={[
                  [0, '0 · original only'],
                  [0.5, '½ mixture'],
                  [1, '1 · generated only'],
                ]}
                value={alpha}
                change={setAlpha}
              />
            </FlowControls>
            <FlowReadout>
              Branch probability: original {n(1 - alpha)}, generated {n(alpha)}. In this fixed
              browser draw, {batch.filter((row) => row.generated).length} of 16 windows are
              generated; each has 32 targets. Expected fraction {n(alpha)}. Each rank selects a
              start inside one record.
            </FlowReadout>
            <div className="synthetic-batch">
              {batch.map((row, i) => (
                <div key={i} style={{ '--identity': color(row.generated ? 1 : 0) }}>
                  <strong>
                    {row.generated ? 'G' : 'O'}
                    {i + 1}
                  </strong>
                  <span>32 targets</span>
                  <small>
                    rank{' '}
                    {Math.floor(
                      row.rank * (row.generated ? audit.generated_windows : audit.raw_windows),
                    ).toLocaleString('en-US')}
                  </small>
                </div>
              ))}
            </div>
          </>
        )}
      </Data>
      <p>
        Bar length encodes bytes on a shared scale. An equal-document mixture of lengths 100 and 20
        instead gives generated target mass 20 / 120 = 1/6.
      </p>
      <figcaption>
        Corpus sizes from the saved study; constructed browser batch using seed 17, not a replay of the Python
        training draws.
      </figcaption>
    </Figure>
  );
}

// The 32 positions wrap into blocks that fit the column; every block repeats its three row labels.
function ByteRows({ bytes, position }) {
  const [ref, box] = useBox();
  const perRow = Math.max(4, Math.min(32, Math.floor((box.width - 3.8 * box.font) / (2.45 * box.font))));
  const blocks = Array.from({ length: Math.ceil(32 / perRow) }, (_, k) => [k * perRow, Math.min(32, (k + 1) * perRow)]);
  const columns = (count) => ({ gridTemplateColumns: `3.6em repeat(${count}, 2.2em)` });
  return (
    <div ref={ref} className="synthetic-byte-grid">
      {blocks.map(([a, b]) => (
        <div className="synthetic-byte-block" key={a}>
          <div className="synthetic-byte-row" style={columns(b - a)}>
            <strong>Index</strong>
            {Array.from({ length: b - a }, (_, k) => (
              <span key={k}>{a + k}</span>
            ))}
          </div>
          <div className="synthetic-byte-row" style={columns(b - a)}>
            <strong>Input</strong>
            {bytes.slice(a, b).map((value, k) => (
              <span className={a + k <= position ? 'context-byte' : ''} key={k}>
                {value}
              </span>
            ))}
          </div>
          <div className="synthetic-byte-row" style={columns(b - a)}>
            <strong>Target</strong>
            {bytes.slice(a + 1, b + 1).map((value, k) => (
              <span className={a + k === position ? 'target-byte' : ''} key={k}>
                {value}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
function ByteWindow() {
  const [position, setPosition] = useState(8),
    [future, setFuture] = useState(false),
    [offset, setOffset] = useState(0);
  return (
    <Figure id="S13" label="One shifted byte window and its causal attention mask">
      <Data files={['source-records.json']}>
        {(sources) => {
          const record = sources.records.find((row) => row.id === 'train-00');
          const original = windows(record.text).bytes.slice(offset, offset + 33);
          const bytes = [...original];
          if (future) bytes[32] = bytes[32] === 65 ? 66 : 65;
          return (
            <>
              <p>
                <Token>{record.id}</Token> · 33 real source bytes from the chosen window start. Input byte i
                predicts target byte i, which is input byte i + 1. Amber inputs are the context
                of the selected output; the rose outline marks its target.
              </p>
              <ByteRows bytes={bytes} position={position} />
              <FlowControls>
                <FlowSlider
                  name="Source window start"
                  min={0}
                  max={40}
                  step={1}
                  value={offset}
                  onChange={setOffset}
                />
                <Choice
                  label="Last byte"
                  options={[
                    [false, 'Original'],
                    [true, 'Edit byte 32'],
                  ]}
                  value={future}
                  change={setFuture}
                />
                <Reset
                  action={() => {
                    setPosition(8);
                    setOffset(0);
                    setFuture(false);
                  }}
                />
                <FlowSlider
                  name="Output row"
                  min={0}
                  max={31}
                  step={1}
                  value={position}
                  onChange={setPosition}
                />
              </FlowControls>
              <FlowReadout>
                Window start {offset}. Output {position} may read input bytes 0–{position}; target = byte {position + 1} (
                {bytes[position + 1]}). Editing byte 32 changes{' '}
                {position === 31
                  ? 'this last target, but none of its input context'
                  : 'a later target, outside this prediction’s context'}
                .
              </FlowReadout>
              <div
                className="synthetic-mask"
                role="img"
                aria-label={`Lower triangular 32 by 32 causal visibility matrix; output row ${position} outlined`}
              >
                <p>Causal mask: row = output position, column = input position it may read.</p>
                {Array.from({ length: 32 }, (_, row) => (
                  <div key={row} className={row === position ? 'selected-mask-row' : ''}>
                    <strong>{row}</strong>
                    {Array.from({ length: 32 }, (_, col) => (
                      <i
                        key={col}
                        style={{
                          background: col <= row ? color(0) : '#252830',
                          opacity: col <= row ? (row === position ? 1 : 0.35) : 1,
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <p>
                Loss adds −log p(target) over all 32 positions, then divides by 32. A constructed
                uniform head has p = 1/256 everywhere: sum {n(32 * Math.log(256))} / 32 ={' '}
                {n(Math.log(256))} nats. The trained head is inspected below.
              </p>
            </>
          );
        }}
      </Data>
    </Figure>
  );
}

// The teacher's encoder–decoder: side by side on wide columns, encoder above decoder on narrow ones.
function TeacherDrawing() {
  const [ref, box] = useBox();
  const wide = labelUnits(box) >= 36.8;
  const W = wide ? 36.8 : 16.8,
    H = wide ? 9.4 : 20;
  const dx = wide ? 20.4 : 0.3,
    dy = wide ? 0 : 9.4;
  const encoderTokens = [0, 1, 2, 3, 4, 5].map((i) => 1.2 + i * 2.4);
  const decoderTokens = [0, 1, 2, 3].map((i) => dx + 0.9 + i * 2.4);
  return (
    <div ref={ref} className="synthetic-fit">
      <Svg
        box={box}
        width={W}
        height={H}
        label="The encoder reads all prompt tokens. The decoder reads its causal prefix and cross-attends to encoder states, then emits the next token."
      >
        <rect x="0.3" y="0.6" width="16" height="6.6" rx="0.2" fill="#201b2b" stroke={color(1)} strokeWidth="0.09" />
        <text x="0.9" y="1.9" fill={color(1)}>
          Encoder · all input tokens
        </text>
        {encoderTokens.map((x, i) => (
          <g key={i}>
            <rect x={x} y="4.3" width="1.4" height="2.3" fill={color(0)} />
            <path
              d={`M${x + 0.7} 4.15 Q${(x + encoderTokens[5 - i]) / 2 + 0.7} 2.9 ${encoderTokens[5 - i] + 0.7} 4.15`}
              stroke={color(0)}
              strokeWidth="0.06"
              fill="none"
            />
          </g>
        ))}
        {wide ? (
          <>
            <path d="M16.3 5.4 H19.6" stroke={color(1)} strokeWidth="0.18" />
            <path d="M19.4 4.9 L20.3 5.4 L19.4 5.9 Z" fill={color(1)} />
            <text x="18.35" y="2.6" textAnchor="middle" fill="#ddd">
              cross-
            </text>
            <text x="18.35" y="3.8" textAnchor="middle" fill="#ddd">
              attend
            </text>
          </>
        ) : (
          <>
            <path d="M8.3 7.2 V9.1" stroke={color(1)} strokeWidth="0.18" />
            <path d="M7.8 8.95 L8.3 9.85 L8.8 8.95 Z" fill={color(1)} />
            <text x="9.1" y="8.85" fill="#ddd">
              cross-attend
            </text>
          </>
        )}
        <rect x={dx} y={dy + 0.6} width="16" height="6.6" rx="0.2" fill="#16242a" stroke={color(2)} strokeWidth="0.09" />
        <text x={dx + 0.6} y={dy + 1.9} fill={color(2)}>
          Decoder · causal prefix
        </text>
        {decoderTokens.map((x, i) => (
          <g key={i}>
            <rect x={x} y={dy + 4.3} width="1.4" height="2.3" fill={color(1)} />
            {i < 3 && (
              <path
                d={`M${x + 0.7} ${dy + 4.15} Q${x + 1.9} ${dy + 3.1} ${x + 3.1} ${dy + 4.15}`}
                stroke={color(1)}
                strokeWidth="0.06"
                fill="none"
              />
            )}
          </g>
        ))}
        <path d={`M${dx + 10.4} ${dy + 5.45} H${dx + 11.9}`} stroke={color(2)} strokeWidth="0.12" />
        <circle cx={dx + 12.8} cy={dy + 5.45} r="0.8" fill={color(2)} />
        {wide ? (
          <text x={W / 2} y="8.9" textAnchor="middle" fill="#ddd">
            append token → repeat until EOS or cap
          </text>
        ) : (
          <>
            <text x="0.3" y={dy + 8.6} fill="#ddd">
              append token →
            </text>
            <text x="0.3" y={dy + 9.9} fill="#ddd">
              repeat until EOS or cap
            </text>
          </>
        )}
      </Svg>
    </div>
  );
}
function GeneratorRecord() {
  const [index, setIndex] = useState('0');
  return (
    <Figure id="S14" label="Inspect the actual encoder–decoder generation records">
      <Data files={['candidates.json', 'audit.json']}>
        {(candidates, audit) => {
          const row = candidates.records[Number(index)];
          const reviewed = audit.manual_audit.find((s) => s.id === row.id);
          return (
            <>
              <p>
                Teacher: {candidates.model} · {candidates.parameters.toLocaleString('en-US')}{' '}
                parameters · CPU · revision{' '}
                <span className="synthetic-hash">{candidates.revision}</span>
              </p>
              <TeacherDrawing />
              <div className="synthetic-sheet" style={{ '--identity': color(0) }}>
                <strong>{row.id} · literal generated text</strong>
                <p className="synthetic-long-text">{row.text}</p>
              </div>
              <FlowControls>
                <Select
                  label="Saved candidate"
                  value={index}
                  change={setIndex}
                  options={candidates.records.map((r, i) => [String(i), r.id])}
                />
              </FlowControls>
              <Table
                label="Saved generation, not a browser rerun"
                heads={['Field', 'Observed value']}
                rows={[
                  ['Parent source', row.source_id],
                  ['Requested form', row.style],
                  ['Full prompt', `${row.input_ids.length} subword IDs`],
                  ['Input clipped?', row.input_truncated ? 'Yes' : 'No'],
                  ['New decoder tokens', row.output_ids.length - 1],
                  ['Termination', row.termination],
                  [
                    'Selection',
                    reviewed.selection.accepted
                      ? 'Kept by minimal format filter'
                      : reviewed.selection.reasons.join('; '),
                  ],
                  ['Output hash', <span className="synthetic-hash">{reviewed.selection.sha256}</span>],
                ]}
              />
            </>
          );
        }}
      </Data>
      <figcaption>
        The source paragraph and the manual reading of each output are shown side by side in the
        next figure.
      </figcaption>
    </Figure>
  );
}

const wordSet = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
function CandidateAudit() {
  const [index, setIndex] = useState('0');
  return (
    <Figure id="S15" label="Compare each actual candidate with its source and selection decision">
      <Data files={['source-records.json', 'candidates.json', 'audit.json']}>
        {(sources, candidates, audit) => {
          const row = candidates.records[Number(index)],
            source = sources.records.find((s) => s.id === row.source_id);
          const review = audit.manual_audit.find((s) => s.id === row.id),
            vocabulary = wordSet(source.text);
          const outputWords = [...wordSet(row.text)],
            shared = outputWords.filter((w) => vocabulary.has(w)).length;
          return (
            <>
              <div className="synthetic-sheet" style={{ '--identity': color(0) }}>
                <strong>{source.id} · source</strong>
                <p className="synthetic-long-text">{source.text}</p>
              </div>
              <FlowControls>
                <Select
                  label="Inspect every candidate, including rejections"
                  options={candidates.records.map((r, i) => [String(i), r.id])}
                  value={index}
                  change={setIndex}
                />
              </FlowControls>
              <div className="synthetic-sheet" style={{ '--identity': color(1) }}>
                <strong>{row.id} · output</strong>
                <dl className="synthetic-measures" aria-label="Descriptive counts and the format decision">
                  {[
                  [
                    'UTF-8 source / output bytes',
                    `${windows(source.text).bytes.length} / ${windows(row.text).bytes.length}`,
                  ],
                  ['Unique output words found in source', `${shared} / ${outputWords.length}`],
                  [
                    'Input truncation / output cap',
                    `${row.input_truncated ? 'clipped' : 'whole prompt'} / ${row.termination}`,
                  ],
                  [
                    'Minimal usable-format selection',
                    review.selection.accepted
                      ? 'Keep'
                      : `Reject: ${review.selection.reasons.join('; ')}`,
                  ],
                  ].map(([measure, value]) => (
                    <div key={measure}>
                      <dt>{measure}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="synthetic-word-diff synthetic-long-text">
                  {row.text.split(/([\p{L}\p{N}]+)/u).map((part, i) =>
                    /^[\p{L}\p{N}]+$/u.test(part) ? (
                      <span
                        key={i}
                        className={
                          vocabulary.has(part.toLowerCase()) ? 'shared-word' : 'new-word'
                        }
                      >
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </p>
                <p>
                  <b>Manual semantic assessment:</b> {review.note}
                </p>
              </div>
              <p>
                Amber words occur in the source; underlined violet words do not. A shared word can
                be used falsely, and a new word can be a faithful paraphrase.
              </p>
              <FlowReadout>
                34 outputs remain inspectable. 32 kept, 2 too short; all 17 requested QA outputs
                omitted an answer. This audit is not a calibrated factuality score.
              </FlowReadout>
            </>
          );
        }}
      </Data>
    </Figure>
  );
}

function StudentGlyph({ index }) {
  return (
    <svg className="synthetic-student-glyph" viewBox="0 0 40 46" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect key={i} x="3" y={3 + i * 14} width="34" height="10" rx="2" fill="#1b1f27" stroke={color(index)} strokeWidth="2" />
      ))}
    </svg>
  );
}
function TrainingLanes() {
  const [seed, setSeed] = useState(17),
    [step, setStep] = useState(300);
  return (
    <Figure id="S16" label="Three separate student fits share initialization and sampling draws">
      <Data files={['study.json']}>
        {(study) => {
          const fits = study.fits.filter((f) => f.seed === seed);
          return (
            <>
              <div className="synthetic-training-root">
                <strong>One initial parameter state per seed</strong>
                <span>same branch draws + same within-pool ranks · branch 0 always draws original windows · NLL below is held-out byte NLL</span>
                <span>↓ copied into three separately updated students ↓</span>
              </div>
              <div className="synthetic-training-lanes">
                {fits.map((fit, i) => {
                  const score = fit.history.find((h) => h.step === step);
                  const identity = fit.arm === 'generated' ? 1 : 0;
                  return (
                    <div
                      key={fit.arm}
                      style={{
                        '--identity': color(identity),
                        borderTopStyle: fit.arm === 'copy' ? 'dashed' : 'solid',
                      }}
                    >
                      <div>
                        <strong>
                          <StudentGlyph index={identity} /> Student {i + 1} · {fit.arm}
                        </strong>
                        <span>branch 1 → {fit.arm === 'generated' ? 'generated' : 'original'}</span>
                        <span>{(step * 16 * 32).toLocaleString('en-US')} targets</span>
                        <output>NLL {n(score.byte_nll, 6)}</output>
                      </div>
                    </div>
                  );
                })}
              </div>
              <FlowControls>
                <Choice
                  label="Paired seed"
                  options={[17, 29, 43].map((v) => [v, String(v)])}
                  value={seed}
                  change={setSeed}
                />
                <Choice
                  label="Saved checkpoint"
                  options={[0, 100, 200, 300].map((v) => [v, String(v)])}
                  value={step}
                  change={setStep}
                />
              </FlowControls>
              <div className="synthetic-evaluation">
                <Token index={3}>4 untouched paragraphs · 1,862 targets</Token>
                <span>the same evaluation for every student</span>
              </div>
              <FlowReadout>
                Raw/copy final parameter hashes{' '}
                {fits[0].final_weight_sha256 === fits[1].final_weight_sha256
                  ? 'match exactly'
                  : 'differ'}
                . Generated targets after all 300 updates:{' '}
                {fits[2].generated_targets.toLocaleString('en-US')} /{' '}
                {fits[2].training_targets.toLocaleString('en-US')}.
              </FlowReadout>
            </>
          );
        }}
      </Data>
    </Figure>
  );
}

// Paired final losses in label units; the plot widens with the column, and every seed row
// stays inside the drawing. Condition hues: amber original only, violet generated mixture.
function PairedPlot({ pairs }) {
  const [ref, box] = useBox();
  const W = Math.max(20, Math.min(34, labelUnits(box))),
    H = 9.8;
  const x0 = 5.4,
    x1 = W - 1.3;
  const x = (v) => x0 + ((v - 2.2) / 0.16) * (x1 - x0);
  const rowY = (i) => 1.4 + i * 2.1;
  return (
    <div ref={ref} className="synthetic-fit">
      <Svg
        box={box}
        width={W}
        height={H}
        label={`Paired final negative log likelihood for seeds ${pairs.map((p) => p.seed).join(', ')}; circles original only, squares generated mixture; lower is better`}
      >
        {[2.2, 2.24, 2.28, 2.32, 2.36].map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1="0.3" y2="6.6" stroke="#393d46" strokeWidth="0.06" />
            <text x={x(v)} y="7.8" fill="#ddd" textAnchor="middle">
              {v.toFixed(2)}
            </text>
          </g>
        ))}
        {pairs.map((pair, i) => (
          <g key={pair.seed}>
            <text x="0.2" y={rowY(i) + 0.35} fill="#ddd">
              Seed {pair.seed}
            </text>
            <line
              x1={x(pair.raw_byte_nll)}
              x2={x(pair.generated_byte_nll)}
              y1={rowY(i)}
              y2={rowY(i)}
              stroke="#ccc"
              strokeWidth="0.09"
            />
            <circle cx={x(pair.raw_byte_nll)} cy={rowY(i)} r="0.38" fill={color(0)} />
            <rect
              x={x(pair.generated_byte_nll) - 0.33}
              y={rowY(i) - 0.33}
              width="0.66"
              height="0.66"
              fill={color(1)}
            />
          </g>
        ))}
        <text x={(x0 + x1) / 2} y="9.3" fill="#ddd" textAnchor="middle">
          Mean nats per held-out byte ↓
        </text>
      </Svg>
    </div>
  );
}
function PairedResults() {
  const [seed, setSeed] = useState(17);
  return (
    <Figure id="S17" label="Actual paired final losses, including all three seeds">
      <Data files={['study.json', 'audit.json']}>
        {(study, audit) => {
          const raw = study.fits.find((f) => f.seed === seed && f.arm === 'raw').history.at(-1);
          const generated = study.fits
            .find((f) => f.seed === seed && f.arm === 'generated')
            .history.at(-1);
          return (
            <>
              <PairedPlot pairs={audit.pairs} />
              <p>
                <Token>● Original only</Token> <Token index={1}>■ Generated mixture</Token>
              </p>
              <Bars
                values={audit.pairs.map((p) => p.generated_minus_raw)}
                labels={audit.pairs.map((p) => `Seed ${p.seed}`)}
                max={0.02}
                signed
                neutral
                title="Generated minus original, one grey bar per seed · zero at center · negative is lower loss"
              />
              <FlowReadout>
                Mean paired difference {n(audit.mean_paired_difference, 6)} nats/byte. Signs differ
                across seeds. These three small fits do not establish a general improvement.
              </FlowReadout>
              <FlowControls>
                <Choice
                  label="Paragraph table seed"
                  options={[17, 29, 43].map((v) => [v, String(v)])}
                  value={seed}
                  change={setSeed}
                />
              </FlowControls>
              <Table
                label={`Final paragraph measurements · seed ${seed}`}
                heads={['Paragraph', 'Targets', 'Original NLL', 'Generated NLL', 'Difference']}
                rows={raw.paragraphs.map((p, i) => [
                  p.id,
                  p.targets,
                  n(p.mean_nats, 6),
                  n(generated.paragraphs[i].mean_nats, 6),
                  n(generated.paragraphs[i].mean_nats - p.mean_nats, 6),
                ])}
              />
            </>
          );
        }}
      </Data>
    </Figure>
  );
}

const byteLabel = (b) =>
  b >= 33 && b <= 126
    ? `${b} · ${String.fromCharCode(b)}`
    : b === 32
      ? '32 · space'
      : `${b} · byte`;
function SavedHead() {
  const [arm, setArm] = useState('raw'),
    [index, setIndex] = useState('0'),
    [byte, setByte] = useState(226);
  return (
    <Figure id="S18" label="Inspect all 256 probabilities from saved student forwards">
      <Data files={['study.json']}>
        {(study) => {
          const rows = study.inspector.find((r) => r.arm === arm).rows,
            row = rows[Number(index)];
          return (
            <>
              <p>
                Seed 17 · final checkpoint · {row.source_id} · target position {row.target_position}
              </p>
              <FlowControls>
                <Choice
                  label="Saved student"
                  options={['raw', 'copy', 'generated'].map((v) => [v, v])}
                  value={arm}
                  change={setArm}
                />
                <Select
                  label="Held-out paragraph: target position"
                  options={rows.map((r, i) => [String(i), `${r.source_id}: ${r.target_position}`])}
                  value={index}
                  change={setIndex}
                />
                <Reset
                  action={() => {
                    setArm('raw');
                    setIndex('0');
                    setByte(226);
                  }}
                />
              </FlowControls>
              <div className="synthetic-context">
                {row.context.map((b, i) => (
                  <Token key={i}>{byteLabel(b)}</Token>
                ))}
                <span>→</span>
                <Token index={3} selected>
                  target {byteLabel(row.target)}
                </Token>
              </div>
              <FlowReadout>
                Selected byte {byteLabel(byte)}: p = {n(row.probabilities[byte], 9)}. Target p ={' '}
                {n(row.probabilities[row.target], 9)}; target NLL ={' '}
                {n(-Math.log(row.probabilities[row.target]), 6)} nats.
              </FlowReadout>
              <div
                className="synthetic-probability-grid"
                role="group"
                aria-label="All 256 saved probabilities in byte order, 16 bytes per row"
              >
                <span aria-hidden="true" />
                {[0, 4, 8, 12].map((k) => (
                  <span className="synthetic-grid-head" key={k} aria-hidden="true">
                    +{k}
                  </span>
                ))}
                {Array.from({ length: 16 }, (_, r) => [
                  <span className="synthetic-grid-row" key={`r${r}`} aria-hidden="true">
                    {r * 16}
                  </span>,
                  ...row.probabilities.slice(r * 16, r * 16 + 16).map((p, k) => {
                    const b = r * 16 + k;
                    return (
                      <button
                        type="button"
                        key={b}
                        onClick={() => setByte(b)}
                        className={`${b === byte ? 'is-selected' : ''} ${b === row.target ? 'is-target' : ''}`}
                        style={{ '--identity': color(b === row.target ? 3 : 2) }}
                        aria-label={`Byte ${b}, probability ${p}${b === row.target ? ', true target' : ''}`}
                        aria-pressed={b === byte}
                      >
                        <i style={{ height: `${Math.sqrt(p) * 100}%` }} />
                      </button>
                    );
                  }),
                ])}
              </div>
              <p>
                Each row holds 16 bytes: the row label is the first byte and the column adds 0 to 15.
                Cell bar height is √p so small values remain visible; the readout gives the
                probability. Rose marks the true target, the white outline marks your selection.
                These complete vectors were saved from actual student forwards.
              </p>
            </>
          );
        }}
      </Data>
    </Figure>
  );
}

function Urn({ counts, label }) {
  return (
    <div className="synthetic-urn">
      <strong>{label}</strong>
      <div>
        {counts.flatMap((count, i) =>
          Array.from({ length: count }, (_, k) => (
            <span
              key={`${i}-${k}`}
              style={{ background: color(i) }}
              title={`Category ${'ABC'[i]}`}
            />
          )),
        )}
      </div>
      <p>{counts.map((c, i) => `${'ABC'[i]}: ${c}`).join(' · ')}</p>
    </div>
  );
}
function Replacement() {
  const [seed, setSeed] = useState(17),
    [generation, setGeneration] = useState(1);
  const path = populationPath({ seed, generations: 20 }),
    before = path[Math.max(0, generation - 1)],
    after = path[generation];
  return (
    <Figure id="S19" label="Sampling ten records can remove a rare category">
      <div className="synthetic-two">
        <Urn
          counts={before.counts}
          label={`Generation ${Math.max(0, generation - 1)} · sampling pool`}
        />
        <Urn counts={after.counts} label={`Generation ${generation} · sampled replacement`} />
      </div>
      <FlowControls>
        <FlowSlider
          name="Simulation seed"
          min={1}
          max={30}
          step={1}
          value={seed}
          onChange={setSeed}
        />
        <button
          type="button"
          disabled={generation === 0}
          onClick={() => setGeneration((g) => g - 1)}
        >
          Previous generation
        </button>
        <button
          type="button"
          disabled={generation === 20}
          onClick={() => setGeneration((g) => g + 1)}
        >
          Next generation
        </button>
        <Reset
          action={() => {
            setSeed(17);
            setGeneration(1);
          }}
        />
      </FlowControls>
      <Bars
        values={after.distribution}
        labels={['A', 'B', 'C']}
        title="New categorical probabilities = sampled counts / 10"
      />
      <FlowReadout>
        Missing categories:{' '}
        {after.counts
          .map((count, i) => (count === 0 ? 'ABC'[i] : null))
          .filter(Boolean)
          .join(', ') || 'none'}
        . Pure replacement cannot sample a category whose current probability is zero.
      </FlowReadout>
      <figcaption>
        Constructed finite-population simulation; these dots are category samples, not
        language-model training measurements.
      </figcaption>
    </Figure>
  );
}

function CorpusHistory() {
  const [rule, setRule] = useState('replace'),
    [generation, setGeneration] = useState(3),
    [alpha, setAlpha] = useState(0.5);
  const path = populationPath({ rule, generations: generation, alpha }),
    row = path.at(-1);
  const kept =
    rule === 'accumulate' ? path : rule === 'anchor' && generation > 0 ? [path[0], row] : [row];
  return (
    <Figure id="S20" label="Recursive update rules preserve different corpora and weights">
      <p className="synthetic-cue">
        Each row is one stored batch of ten records, oldest first; g is the generation and dot colour
        is the category (amber A, violet B, cyan C).
      </p>
      <div className="synthetic-history-rows" role="list" aria-label="Stored records by generation">
        {kept.map((r, i) => (
          <div key={i} role="listitem" aria-label={`${r.generation === 0 ? 'Original records' : rule === 'fresh' ? 'Fresh draw' : 'Sampled records'}, generation ${r.generation}: ${r.counts.map((c, k) => `${'ABC'[k]} ${c}`).join(', ')}`}>
            <span>
              {r.generation === 0 ? 'original' : rule === 'fresh' ? 'fresh' : 'sampled'} · g{r.generation}
            </span>
            <span className="synthetic-history-dots" aria-hidden="true">
              {r.counts.flatMap((count, k) =>
                Array.from({ length: count }, (_, j) => (
                  <i key={`${k}-${j}`} style={{ background: color(k) }} title={`Category ${'ABC'[k]}`} />
                )),
              )}
            </span>
          </div>
        ))}
        {/* Invisible slots after the rows keep room for the longest history (seven batches), so the controls below never move. */}
        {Array.from({ length: 7 - kept.length }, (_, i) => (
          <div key={`slot-${i}`} className="synthetic-history-slot" aria-hidden="true">
            <span>sampled · g0</span>
            <span className="synthetic-history-dots">
              {Array.from({ length: 10 }, (_, j) => (
                <i key={j} />
              ))}
            </span>
          </div>
        ))}
      </div>
      <FlowControls>
        <Choice
          label="Corpus update"
          options={['replace', 'anchor', 'accumulate', 'fresh'].map((v) => [v, v])}
          value={rule}
          change={setRule}
        />
        <FlowSlider
          name="Generation"
          min={0}
          max={6}
          step={1}
          value={generation}
          onChange={setGeneration}
        />
        <Reset
          action={() => {
            setRule('replace');
            setGeneration(3);
            setAlpha(0.5);
          }}
        />
      </FlowControls>
      <Bars
        values={row.distribution}
        labels={['A', 'B', 'C']}
        title="Distribution sampled by the next generation"
      />
      <FlowReadout>
        {row.stored} stored record slots.{' '}
        {rule === 'anchor'
          ? `Original weight ${n(1 - alpha)}, latest generated weight ${n(alpha)}. Stored row count does not set this mixture weight.`
          : rule === 'accumulate'
            ? `Each of ${generation + 1} equal-size batches gets weight 1/${generation + 1}.`
            : rule === 'fresh'
              ? 'Each new draw uses q₀, independently of lost categories in the previous sample.'
              : 'Only the latest ten sampled records remain.'}
      </FlowReadout>
      {rule === 'anchor' && (
        <FlowControls>
          <FlowSlider
            name="Generated mixture weight α"
            min={0}
            max={1}
            step={0.1}
            value={alpha}
            onChange={setAlpha}
          />
        </FlowControls>
      )}
      <figcaption>
        Constructed categorical process, seed 17. Original colours persist through every update.
      </figcaption>
    </Figure>
  );
}

// Heterozygosity paths in label units; the plot widens with the column up to a fixed maximum.
function DiversityPlot({ state, accumulation, generation }) {
  const [ref, box] = useBox();
  const W = Math.max(18, Math.min(34, labelUnits(box))),
    H = 14;
  const x0 = 3,
    x1 = W - 0.9,
    top = 1.9,
    bottom = 10.8;
  const x = (g) => x0 + (g / 20) * (x1 - x0),
    y = (h) => bottom - h * (bottom - top);
  const points = (values) => values.map((h, g) => `${x(g)},${y(h)}`).join(' ');
  return (
    <div ref={ref} className="synthetic-fit">
      <Svg
        box={box}
        width={W}
        height={H}
        label="64 categorical replacement simulations and exact expected heterozygosity, vertical scale zero to one"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1={x0} x2={x1} y1={y(v)} y2={y(v)} stroke="#343842" strokeWidth="0.06" />
            <text x={x0 - 0.4} y={y(v) + 0.35} textAnchor="end" fill="#ddd">
              {v}
            </text>
          </g>
        ))}
        {state.paths.map((path, i) => (
          <polyline
            key={i}
            points={points(path.map((r) => r.H))}
            fill="none"
            stroke={color(1)}
            strokeWidth="0.06"
            opacity=".15"
          />
        ))}
        <polyline points={points(state.mean)} fill="none" stroke={color(2)} strokeWidth="0.18" />
        <polyline
          points={points(state.expected)}
          fill="none"
          stroke={color(0)}
          strokeWidth="0.18"
          strokeDasharray="0.42 0.24"
        />
        <polyline
          points={points(accumulation)}
          fill="none"
          stroke={color(3)}
          strokeWidth="0.18"
          strokeDasharray="0.12 0.3"
        />
        <line
          x1={x(generation)}
          x2={x(generation)}
          y1={top}
          y2={bottom}
          stroke="#eee"
          strokeWidth="0.09"
          strokeDasharray="0.12 0.24"
        />
        {[0, 5, 10, 15, 20].map((v) => (
          <text key={v} x={x(v)} y={bottom + 1.3} textAnchor="middle" fill="#ddd">
            {v}
          </text>
        ))}
        <text x={x0} y="1" fill="#ddd">
          H = 1 − Σq²
        </text>
        <text x={(x0 + x1) / 2} y={bottom + 2.7} textAnchor="middle" fill="#ddd">
          Generation
        </text>
      </Svg>
    </div>
  );
}
function DiversityPaths() {
  const [population, setPopulation] = useState(10),
    [generation, setGeneration] = useState(20);
  const state = useMemo(() => populationEnsemble(population, 20), [population]);
  const accumulation = expectedH('accumulate', population, 20);
  return (
    <Figure id="S21" label="Individual diversity paths and their exact expectation">
      <DiversityPlot state={state} accumulation={accumulation} generation={generation} />
      <FlowControls>
        <Choice
          label="Replacement sample size N"
          options={[10, 20, 50].map((v) => [v, String(v)])}
          value={population}
          change={setPopulation}
        />
        <FlowSlider
          name="Inspect generation"
          min={0}
          max={20}
          step={1}
          value={generation}
          onChange={setGeneration}
        />
        <Reset
          action={() => {
            setPopulation(10);
            setGeneration(20);
          }}
        />
      </FlowControls>
      <p>
        <Token index={1}>64 individual paths</Token> <Token index={2}>Sample mean</Token>{' '}
        <Token>Dashed replacement expectation</Token>{' '}
        <Token index={3}>Dotted accumulation expectation</Token>
      </p>
      <FlowReadout>
        At generation {generation}, exact E[H] = .54 × (1 − 1/{population})
        <sup>{generation}</sup> = {n(state.expected[generation], 6)}. Mean across 64 browser paths ={' '}
        {n(state.mean[generation], 6)}. One path: {state.paths[0][generation].counts.join(' / ')}.{' '}
        Accumulation expectation at the same generation: {n(accumulation[generation], 6)}; its
        storage grows to {(generation + 1) * population} records.
      </FlowReadout>
      <figcaption>
        Browser-seeded category simulations. The equation describes pure multinomial replacement; it
        is not an empirical scaling law for neural models.
      </figcaption>
    </Figure>
  );
}

function Costs() {
  const [generation, setGeneration] = useState(0.04),
    [verification, setVerification] = useState(0.01),
    [acceptance, setAcceptance] = useState(0.62);
  const cost = costLedger(generation, verification, acceptance);
  return (
    <Figure id="S22" label="Count rejected generation attempts in the cost of kept data">
      <div className="synthetic-cost-equation">
        <span>
          <Token>Generate {n(generation)} units</Token> +{' '}
          <Token index={1}>Check {n(verification)} units</Token>
        </span>
        <span>÷ acceptance {n(acceptance)}</span>
        <strong>
          {cost.perKeep === null
            ? 'No finite cost per keep'
            : `${n(cost.perKeep, 6)} units per keep`}
        </strong>
      </div>
      <FlowControls>
        <FlowSlider
          name="Generation cost, arbitrary units"
          min={0}
          max={0.1}
          step={0.01}
          value={generation}
          onChange={setGeneration}
        />
        <FlowSlider
          name="Verification cost, arbitrary units"
          min={0}
          max={0.1}
          step={0.01}
          value={verification}
          onChange={setVerification}
        />
        <FlowSlider
          name="Acceptance probability"
          min={0}
          max={1}
          step={0.01}
          value={acceptance}
          onChange={setAcceptance}
        />
        <Reset
          action={() => {
            setGeneration(0.04);
            setVerification(0.01);
            setAcceptance(0.62);
          }}
        />
      </FlowControls>
      <FlowReadout>
        {cost.expectedAttempts === null
          ? 'No candidate is accepted under this stationary policy.'
          : `Expected attempts per keep = ${n(cost.expectedAttempts, 6)}. Rejected attempts still incur generation and checking costs.`}
      </FlowReadout>
      <Table
        label="What must match before comparing source-paper results"
        heads={['Condition', 'Question to inspect']}
        rows={[
          [
            'Source and model',
            'Was the generator conditioned on retained real data? Which model produced it?',
          ],
          ['Selection', 'What did the checker establish, and what fraction survived?'],
          ['Student budget', 'Were selected training targets and compute held fixed?'],
          ['Recursion', 'Was the original corpus replaced, anchored, or accumulated?'],
          ['Evaluation', 'Which held-out tasks and split relations support the claim?'],
        ]}
      />
    </Figure>
  );
}

const figures = {
  S01: SourceJourney,
  S02: TargetMask,
  S03: PromptCommitments,
  S04: GenerationRoutes,
  S05: Nucleus,
  S06: CDF,
  S07: Arithmetic,
  S08: ConfusionPopulation,
  S09: SelectionSupport,
  S10: Families,
  S11: FamilyCounts,
  S12: CorpusMix,
  S13: ByteWindow,
  S14: GeneratorRecord,
  S15: CandidateAudit,
  S16: TrainingLanes,
  S17: PairedResults,
  S18: SavedHead,
  S19: Replacement,
  S20: CorpusHistory,
  S21: DiversityPaths,
  S22: Costs,
};
export default function SyntheticFigure({ id }) {
  const Component = figures[id];
  if (!Component) throw new Error(`Missing synthetic structure ${id}`);
  return <Component />;
}
