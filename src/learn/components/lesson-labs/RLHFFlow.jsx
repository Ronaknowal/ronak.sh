import React, { useId, useLayoutEffect, useRef, useState } from "react";
import * as model from "../../data/rlhf-models.js";
import { observations } from "../../data/rlhf-observations.js";
import {
  TrainingLoopDrawing,
  RewardHeadDrawing,
  SigmoidDrawing,
  TokenTreeDrawing,
  MaskGridDrawing,
  TrajectoryDrawing,
  GaeDrawing,
  ClipDrawing,
  SharedRatioDrawing,
  MeasuredPanels,
  OperationChainDrawing,
  ValueGridDrawing,
  ink,
} from "./RLHFDrawings.jsx";
import "./rlhf-flow.css";

const superscript = (text) =>
  text.replace(
    /[-+0-9]/g,
    (c) => ({ "-": "⁻", "+": "" })[c] ?? "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)],
  );
/** Printed numbers: a dash for an absent value, ∞ for an infinite one, significant
 * digits for tiny nonzero values, 0 below 10⁻¹², and a typographic minus. */
const fmt = (value, digits = 5) => {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "−∞";
  if (Math.abs(value) < 1e-12) return "0";
  if (Math.abs(value) < 10 ** -digits) {
    const [mantissa, exponent] = value.toExponential(2).split("e");
    return `${mantissa.replace("-", "−")}×10${superscript(exponent)}`;
  }
  const text = Number(value.toFixed(digits)).toString();
  return text === "-0" ? "0" : text.replace("-", "−");
};
const vector = (values) => `[${values.map((value) => fmt(value)).join(", ")}]`;
const hues = ["amber", "blue", "violet"];

function Figure({ id, label, children }) {
  return (
    <figure className="rlhf-figure" data-rlhf-figure={id} aria-label={label}>
      {children}
    </figure>
  );
}
function Controls({ reset, children }) {
  return (
    <fieldset className="rlhf-controls">
      <legend>Change this example</legend>
      {children}
      <button type="button" onClick={reset}>
        Reset
      </button>
    </fieldset>
  );
}
function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.1,
  disabled = false,
}) {
  const id = useId();
  return (
    <label className="rlhf-field" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (event.target.value !== "" && Number.isFinite(next))
            onChange(
              Math.max(
                min,
                Math.min(max, step === 1 ? Math.round(next) : next),
              ),
            );
        }}
      />
    </label>
  );
}
function Select({ label, value, onChange, options }) {
  const id = useId();
  return (
    <label className="rlhf-field rlhf-select-field" htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
function Toggle({ label, value, onChange }) {
  return (
    <label className="rlhf-toggle">
      <input
        type="checkbox"
        checked={value}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

/** A table that becomes one labelled card per row when its columns do not fit. */
const cellText = (cell) =>
  cell === null || cell === undefined || typeof cell === "boolean"
    ? ""
    : typeof cell === "object"
      ? ""
      : String(cell);
function Grid({ label, headers, rows, headerTints = [] }) {
  const ref = useRef(null);
  // 0: as written; 1: transposed; 2: one card per row
  const [mode, setMode] = useState(0);
  const width = useRef(0);
  const signature =
    headers.join("|") +
    "#" +
    rows.map((row) => row.map(cellText).join(",")).join(";");
  const seen = useRef(signature);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(() => {
      const next = node.clientWidth;
      if (Math.abs(next - width.current) > 1) {
        width.current = next;
        setMode(0);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (seen.current !== signature) {
      seen.current = signature;
      if (mode !== 0) {
        setMode(0);
        return;
      }
    }
    if (mode === 2) return;
    const node = ref.current;
    const table = node && node.querySelector("table");
    if (table && table.offsetWidth > node.clientWidth + 1) setMode(mode + 1);
  });
  const tint = (j) =>
    headerTints[j] ? `rlhf-tint-${headerTints[j]}` : undefined;
  const cards = mode === 2;
  const shownHeaders =
    mode === 1 ? [headers[0], ...rows.map((row) => row[0])] : headers;
  const shownRows =
    mode === 1
      ? headers
          .slice(1)
          .map((heading, j) => [heading, ...rows.map((row) => row[j + 1])])
      : rows;
  const shownTint = (j) => (mode === 1 ? undefined : tint(j));
  return (
    <div className="rlhf-grid-wrap" ref={ref}>
      <p className="rlhf-table-label">{label}</p>
      {cards ? (
        <div className="rlhf-cards" role="list" aria-label={label}>
          {rows.map((row, i) => (
            <div className="rlhf-card" role="listitem" key={i}>
              <p className="rlhf-card-title">{row[0]}</p>
              <dl>
                {row.slice(1).map((cell, j) => (
                  <div key={j}>
                    <dt className={tint(j + 1)}>{headers[j + 1]}</dt>
                    <dd>{cell}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      ) : (
        <table className="rlhf-table" aria-label={label}>
          <thead>
            <tr>
              {shownHeaders.map((heading, j) => (
                <th key={j} scope="col" className={shownTint(j)}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={j}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
function Identity({ index, children }) {
  return (
    <span className={`rlhf-identity rlhf-${hues[index]}`}>
      {model.responses[index].id}
      {children && <> · {children}</>}
    </span>
  );
}
/** Probability bars: label and value on one line, the track below. */
function ProbabilityBars({
  probabilities,
  references,
  labels = ["A", "B", "C"],
}) {
  return (
    <div className="rlhf-bars">
      {probabilities.map((value, i) => (
        <div className={`rlhf-bar-row rlhf-${hues[i]}`} key={i}>
          <span>{labels[i]}</span>
          <output>{fmt(value)}</output>
          <div className="rlhf-bar-track">
            <span
              className="rlhf-bar-fill"
              style={{ width: `${100 * Math.max(0, Math.min(1, value))}%` }}
            />
            {references && (
              <i
                className="rlhf-reference-tick"
                style={{
                  left: `calc(${100 * references[i]}% - ${3 * references[i]}px)`,
                }}
              />
            )}
          </div>
        </div>
      ))}
      {references && (
        <p className="rlhf-bar-key">
          Bar: current probability.{" "}
          <span className="rlhf-key-tick" aria-hidden="true" /> Tick: reference.
        </p>
      )}
    </div>
  );
}
/** One track split between two outcomes that share a probability. */
function SplitBar({ probability, labels, note }) {
  return (
    <div className="rlhf-split">
      <div className="rlhf-split-labels">
        <span className="rlhf-amber">
          {labels[0]} {fmt(probability)}
        </span>
        <span className="rlhf-blue">
          {labels[1]} {fmt(1 - probability)}
        </span>
        {note && <span>{note}</span>}
      </div>
      <div className="rlhf-split-track" aria-hidden="true">
        <span
          className="rlhf-amber"
          style={{ width: `${100 * probability}%` }}
        />
        <span
          className="rlhf-blue"
          style={{ width: `${100 * (1 - probability)}%` }}
        />
      </div>
    </div>
  );
}
function Arrow({ children = "↓", frozen = false }) {
  return (
    <div className={`rlhf-arrow ${frozen ? "rlhf-frozen" : ""}`}>
      {children}
    </div>
  );
}
function Matrix({ label, rows, columns, hue = "amber", frozen = false }) {
  return (
    <div
      className={`rlhf-matrix rlhf-${hue} ${frozen ? "rlhf-matrix-frozen" : ""}`}
    >
      <span>{label}</span>
      <div
        className="rlhf-matrix-cells"
        aria-hidden="true"
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          maxWidth: columns === 1 ? "3rem" : undefined,
        }}
      >
        {Array.from({ length: rows * columns }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  );
}
function Signed({ values, labels }) {
  const maximum = Math.max(1, ...values.map(Math.abs));
  return (
    <div className="rlhf-signed">
      {values.map((value, i) => (
        <div className={`rlhf-signed-row rlhf-${hues[i % 3]}`} key={i}>
          <span>{labels[i]}</span>
          <output>{fmt(value)}</output>
          <div className="rlhf-signed-track">
            <i
              style={{
                left:
                  value < 0
                    ? `${50 - (50 * Math.abs(value)) / maximum}%`
                    : "50%",
                width: `${(50 * Math.abs(value)) / maximum}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PairJudgment() {
  const [request, setRequest] = useState("word");
  const winner = request === "word" ? 0 : request === "sentence" ? 1 : -1;
  return (
    <Figure id="D01" label="A judgment depends on the request">
      <p className="rlhf-prompt">
        Name France's capital{" "}
        {request === "word"
          ? "in one word."
          : request === "sentence"
            ? "in a complete sentence."
            : "with no length preference."}
      </p>
      <Controls reset={() => setRequest("word")}>
        <Select
          label="Request criterion"
          value={request}
          onChange={setRequest}
          options={[
            ["word", "One word"],
            ["sentence", "Complete sentence"],
            ["tie", "No length preference"],
          ]}
        />
      </Controls>
      <div className="rlhf-branches">
        {model.responses.slice(0, 2).map((response, i) => (
          <div
            className={`rlhf-response rlhf-${response.colour}`}
            key={response.id}
          >
            <Identity index={i} />
            <p>{response.text}</p>
            <p className="rlhf-selection">
              {winner === i
                ? "✓ Preferred under this request"
                : winner === -1
                  ? "Equal under this request"
                  : "Other candidate"}
            </p>
          </div>
        ))}
      </div>
      <figcaption>
        The label follows the instruction; A and B keep their identities.
      </figcaption>
    </Figure>
  );
}
export function TrainingStages() {
  return (
    <Figure id="D02" label="Demonstration, comparison and policy update paths">
      <TrainingLoopDrawing />
      <figcaption>
        Solid arrows carry data. Dashed outlines and the dashed blue and violet
        arrows mark frozen copies. The dashed orange arrow is the gradient
        update: it changes the current policy's weights, while a label by itself
        never changes a generated string.
      </figcaption>
    </Figure>
  );
}
export function PairAnatomy() {
  const pair = observations.pair;
  return (
    <Figure
      id="D03"
      label="Literal released comparison with shared conversation trunk"
    >
      <div className="rlhf-conversation rlhf-record">
        <strong>Shared prompt x · source row {pair.row_id}</strong>
        <p>{pair.prompt.trim()}</p>
      </div>
      <div className="rlhf-fork" aria-hidden="true">
        ↙ shared context ↘
      </div>
      <div className="rlhf-branches rlhf-record">
        <div className="rlhf-response rlhf-amber">
          <Identity index={0}>chosen suffix, as released</Identity>
          <p>{pair.chosen}</p>
        </div>
        <div className="rlhf-response rlhf-blue">
          <Identity index={1}>rejected suffix, as released</Identity>
          <p>{pair.rejected}</p>
        </div>
      </div>
      <figcaption>
        Released text and label, exactly as published. Claims made earlier in
        the conversation are part of the data, not endorsed facts. The prompt is
        concatenated exactly once with either suffix.
      </figcaption>
    </Figure>
  );
}
export function GroupSplit() {
  const [seed, setSeed] = useState(31);
  const [leak, setLeak] = useState(false);
  const split = model.splitFamilies(seed, leak);
  return (
    <Figure id="D04" label="Whole prompt families cross the split together">
      <div className="rlhf-banks">
        {["train", "heldout"].map((name) => (
          <div key={name}>
            <p className="rlhf-bank-title">
              {name === "train" ? "Training" : "Held out"} ·{" "}
              {split[name].reduce((n, group) => n + group.rows.length, 0)} pairs
            </p>
            <div className="rlhf-family-bank">
              {split[name].map((group) => (
                <div
                  className="rlhf-family"
                  key={group.id}
                  style={{
                    "--family-colour": [
                      "#f0b86e",
                      "#8bc8f4",
                      "#c5a3f0",
                      "#ed9bac",
                    ][Number(group.id.slice(1)) % 4],
                  }}
                >
                  <strong>{group.id}</strong>
                  {group.rows.map((row) => (
                    <span key={row}>{row}</span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p role="status">
        Family overlap: {split.overlap}.{" "}
        {split.heldout.length === 0
          ? "No held-out families: there is nothing to evaluate on."
          : leak
            ? "Both splits contain the same questions."
            : "Every shown family stays within one partition."}
      </p>
      <Controls
        reset={() => {
          setSeed(31);
          setLeak(false);
        }}
      >
        <NumberField
          label="Constructed split seed"
          value={seed}
          onChange={setSeed}
          min={0}
          max={99}
          step={1}
        />
        <Toggle label="Leaking row split" value={leak} onChange={setLeak} />
      </Controls>
      <figcaption>
        Eight constructed families demonstrate grouping. The study uses 256
        training families and 128 different held-out families.
      </figcaption>
    </Figure>
  );
}
export function ScalarHead() {
  const [first, setFirst] = useState(0.4);
  const [identical, setIdentical] = useState(false);
  const state = model.head([first, -0.2], 1, 0, 1, identical);
  return (
    <Figure
      id="D05"
      label="Two feature vectors pass through the same scalar head"
    >
      <RewardHeadDrawing state={state} />
      <Controls
        reset={() => {
          setFirst(0.4);
          setIdentical(false);
        }}
      >
        <NumberField
          label="First shared weight"
          value={first}
          onChange={setFirst}
          min={-2}
          max={2}
        />
        <Toggle
          label="Identical feature vectors"
          value={identical}
          onChange={setIdentical}
        />
      </Controls>
      <p>
        Each score is w · h + b: multiply corresponding coordinates and add
        them. Score gap = {fmt(state.gap)}.{" "}
        {identical
          ? "Identical feature vectors receive identical scores from this shared head."
          : "The same weights score both responses."}
      </p>
    </Figure>
  );
}
export function GapProbability() {
  const [gap, setGap] = useState(0.6);
  const probability = model.sigmoid(gap);
  return (
    <Figure id="D06" label="A score gap becomes a comparison probability">
      <SigmoidDrawing gap={gap} probability={probability} />
      <Controls reset={() => setGap(0.6)}>
        <NumberField
          label="Score gap A minus B"
          value={gap}
          onChange={setGap}
          min={-6}
          max={6}
        />
      </Controls>
      <ProbabilityBars
        probabilities={[probability, 1 - probability]}
        labels={["A wins", "B wins"]}
      />
      <p>
        Odds A:B = {fmt(Math.exp(gap))}:1. At gap 0, neither candidate is
        favored.
      </p>
    </Figure>
  );
}
export function HeadGradient() {
  const [target, setTarget] = useState(1);
  const state = model.head([0.4, -0.2], target);
  return (
    <Figure id="D07" label="The pair derivative flows into shared weights">
      <RewardHeadDrawing state={state} showGradient />
      <Controls reset={() => setTarget(1)}>
        <NumberField
          label="Target q"
          value={target}
          onChange={setTarget}
          min={0}
          max={1}
          step={0.05}
        />
        <button type="button" onClick={() => setTarget(state.probability)}>
          Set q equal to p
        </button>
      </Controls>
      <p>
        p − q = {fmt(state.derivative)}. Subtract 0.1 × gradient: new w ={" "}
        {vector(state.nextWeights)}. Score derivatives: A{" "}
        {fmt(state.derivative)}, B {fmt(-state.derivative)}. The common bias
        derivative is 0.
      </p>
    </Figure>
  );
}
export function ScoreGauge() {
  const [offset, setOffset] = useState(0);
  const [scale, setScale] = useState(1);
  const original = model.head();
  const changed = model.head([0.4, -0.2], 1, offset, scale);
  return (
    <Figure
      id="D08"
      label="Common score shift and score scale have different effects"
    >
      <ProbabilityBars
        probabilities={[changed.probability, 1 - changed.probability]}
        labels={["A wins", "B wins"]}
      />
      <Controls
        reset={() => {
          setOffset(0);
          setScale(1);
        }}
      >
        <NumberField
          label="Common offset"
          value={offset}
          onChange={setOffset}
          min={-3}
          max={3}
        />
        <NumberField
          label="Common scale"
          value={scale}
          onChange={setScale}
          min={0}
          max={4}
        />
      </Controls>
      <Grid
        label="Shared transformation of both scores"
        headers={["Quantity", "Before", "After scale then offset"]}
        rows={[
          [
            <Identity index={0} />,
            fmt(original.scores[0]),
            fmt(changed.scores[0]),
          ],
          [
            <Identity index={1} />,
            fmt(original.scores[1]),
            fmt(changed.scores[1]),
          ],
          ["Gap", fmt(original.gap), fmt(changed.gap)],
          [
            "A probability",
            fmt(original.probability),
            fmt(changed.probability),
          ],
        ]}
      />
    </Figure>
  );
}
const snap = (value) => (Math.abs(value) < 1e-9 ? 0 : value);
export function ReferenceTerms() {
  const [a, setA] = useState(0.6);
  const [b, setB] = useState(0.3);
  const [beta, setBeta] = useState(0.5);
  const [zeroSupport, setZeroSupport] = useState(false);
  const reference = zeroSupport ? [0.5, 0.5, 0] : [0.4, 0.4, 0.2];
  const policy = [snap(a), snap(b), snap(1 - a - b)];
  const state = model.referenceTerms(policy, reference, [1, 0.4, -0.2], beta);
  const distribution = policy[2] >= 0;
  return (
    <Figure
      id="D09"
      label="Exact reference KL is a current-probability-weighted sum"
    >
      {distribution ? (
        <ProbabilityBars probabilities={policy} references={reference} />
      ) : (
        <p role="status" className="rlhf-bars-empty">
          Current masses A + B = {fmt(a + b)} exceed one, so C would be
          negative: no distribution to draw.
        </p>
      )}
      {state.valid ? (
        <p>
          Exact KL {fmt(state.kl)} nats; expected reward {fmt(state.reward)}; β
          KL {fmt(state.penalty)}; objective {fmt(state.objective)}.
        </p>
      ) : (
        <p role="status">{state.reason}</p>
      )}
      <Controls
        reset={() => {
          setA(0.6);
          setB(0.3);
          setBeta(0.5);
          setZeroSupport(false);
        }}
      >
        <NumberField
          label="Current A"
          value={a}
          onChange={setA}
          min={0}
          max={1}
          step={0.05}
        />
        <NumberField
          label="Current B"
          value={b}
          onChange={setB}
          min={0}
          max={1}
          step={0.05}
        />
        <NumberField
          label="Reference weight β"
          value={beta}
          onChange={setBeta}
          min={0}
          max={2}
        />
        <Toggle
          label="Reference C has zero mass"
          value={zeroSupport}
          onChange={setZeroSupport}
        />
        <button
          type="button"
          onClick={() => {
            setA(reference[0]);
            setB(reference[1]);
          }}
        >
          Copy reference
        </button>
      </Controls>
      {state.valid && (
        <Grid
          label="KL term = current × log(current / reference)"
          headers={["Response", "log ratio", "KL term", "reward term"]}
          rows={state.policy.map((_, i) => [
            <Identity index={i} />,
            state.ratios[i] === null ? "— (zero mass)" : fmt(state.ratios[i]),
            fmt(state.contributions[i]),
            fmt(state.rewardParts[i]),
          ])}
        />
      )}
    </Figure>
  );
}
export function TiltedPolicy() {
  const [reward, setReward] = useState(1);
  const [beta, setBeta] = useState(0.5);
  const [mode, setMode] = useState("usual");
  const reference = mode === "unsupported" ? [0.5, 0.5, 0] : [0.4, 0.4, 0.2];
  const rewards =
    mode === "equal" ? [reward, reward, reward] : [reward, 0.4, -0.2];
  const state = model.tilted(reference, rewards, beta);
  return (
    <Figure id="D10" label="Reward tilts reference mass before normalization">
      <ProbabilityBars probabilities={state.policy} references={reference} />
      <p>
        Normalizer {fmt(state.normalizer)}; the shared reward shift{" "}
        {fmt(state.shift)} cancels during normalization.
      </p>
      <Controls
        reset={() => {
          setReward(1);
          setBeta(0.5);
          setMode("usual");
        }}
      >
        <NumberField
          label="Reward A"
          value={reward}
          onChange={setReward}
          min={-2}
          max={2}
        />
        <NumberField
          label="Positive β"
          value={beta}
          onChange={setBeta}
          min={0.05}
          max={3}
          step={0.05}
        />
        <Select
          label="Reward/support case"
          value={mode}
          onChange={setMode}
          options={[
            ["usual", "Different rewards"],
            ["equal", "All rewards equal"],
            ["unsupported", "C absent from reference"],
          ]}
        />
      </Controls>
      <Grid
        label="Per response: tilt = exp((r − max r) / β), mass = reference × tilt, then normalize."
        headers={["Response", "reference", "tilt", "mass", "normalized"]}
        rows={reference.map((value, i) => [
          <Identity index={i} />,
          fmt(value),
          fmt(state.factors[i]),
          fmt(state.masses[i]),
          fmt(state.policy[i]),
        ])}
      />
    </Figure>
  );
}
export function ScoreFunction() {
  const [p, setP] = useState(0.25);
  const [action, setAction] = useState("0");
  const state = model.estimator(p);
  return (
    <Figure
      id="D11"
      label="One sampled score vector versus its exact expectation"
    >
      <ProbabilityBars
        probabilities={state.probabilities}
        labels={["Draw A", "Draw B"]}
      />
      <Signed
        values={[state.estimates[Number(action)][0], state.mean[0]]}
        labels={["This draw, coordinate 1", "Exact mean, coordinate 1"]}
      />
      <p>
        Selected vector {vector(state.estimates[Number(action)])}; exact
        expected vector {vector(state.mean)}.
      </p>
      <Controls
        reset={() => {
          setP(0.25);
          setAction("0");
        }}
      >
        <NumberField
          label="Probability of A"
          value={p}
          onChange={setP}
          min={0.05}
          max={0.95}
          step={0.05}
        />
        <Select
          label="Sampled action"
          value={action}
          onChange={setAction}
          options={[
            ["0", "A"],
            ["1", "B"],
          ]}
        />
      </Controls>
      <Grid
        label="Every possible draw in two-logit coordinates"
        headers={["Draw", "Score vector", "Reward", "Reward × score"]}
        rows={state.probabilities.map((_, i) => [
          <Identity index={i} />,
          vector(state.scores[i]),
          state.rewards[i],
          vector(state.estimates[i]),
        ])}
      />
    </Figure>
  );
}
export function BaselineVariance() {
  const [baseline, setBaseline] = useState(0);
  const [dependent, setDependent] = useState(false);
  const state = model.estimator(0.25, baseline, dependent);
  return (
    <Figure
      id="D12"
      label="A baseline changes the two-point estimator distribution"
    >
      <Signed
        values={state.estimates.map((row) => row[0])}
        labels={["A draw, probability .25", "B draw, probability .75"]}
      />
      <p>
        Coordinate 1: mean {fmt(state.mean[0])}; exact reward gradient{" "}
        {fmt(state.exact[0])}; variance {fmt(state.variance[0])}. Coordinate 2
        has opposite mean and the same variance.
      </p>
      <Controls
        reset={() => {
          setBaseline(0);
          setDependent(false);
        }}
      >
        <NumberField
          label="Action-independent baseline"
          value={baseline}
          onChange={setBaseline}
          min={-2}
          max={4}
        />
        <Toggle
          label="b = reward of the drawn action"
          value={dependent}
          onChange={setDependent}
        />
        <button
          type="button"
          onClick={() => {
            setBaseline(1.5);
            setDependent(false);
          }}
        >
          Use zero-variance baseline
        </button>
      </Controls>
      <figcaption>
        {dependent
          ? "Setting each action baseline to its own reward erases the gradient and biases this example."
          : "These are exact weighted moments of both possible draws, not noisy training-loss measurements."}
      </figcaption>
    </Figure>
  );
}
export function TokenPath() {
  const [temperature, setTemperature] = useState(1);
  const state = model.path(temperature);
  return (
    <Figure
      id="D13"
      label="A selected autoregressive path through conditional branches"
    >
      <TokenTreeDrawing first={state.first} afterParis={state.afterParis} />
      <Controls reset={() => setTemperature(1)}>
        <NumberField
          label="Temperature"
          value={temperature}
          onChange={setTemperature}
          min={0.2}
          max={3}
        />
      </Controls>
      <p>
        Paris then EOS: {fmt(state.first[0])} × {fmt(state.afterParis[0])} ={" "}
        {fmt(state.probability)}. Sum of selected log probabilities ={" "}
        {fmt(state.logProbability)}.
      </p>
      <p className="rlhf-note">
        Branch labels round to two decimal places. The path calculation uses
        unrounded probabilities.
      </p>
    </Figure>
  );
}
export function TokenMasks() {
  const [prompt, setPrompt] = useState(2);
  const [actions, setActions] = useState(2);
  const [samePad, setSamePad] = useState(false);
  const state = model.tokenMask(prompt, actions, samePad);
  return (
    <Figure
      id="D14"
      label="Causal predicting positions and response targets remain distinct"
    >
      <MaskGridDrawing state={state} />
      <Controls
        reset={() => {
          setPrompt(2);
          setActions(2);
          setSamePad(false);
        }}
      >
        <NumberField
          label="Prompt positions"
          value={prompt}
          onChange={setPrompt}
          min={1}
          max={4}
          step={1}
        />
        <NumberField
          label="Response actions including EOS"
          value={actions}
          onChange={setActions}
          min={0}
          max={4}
          step={1}
        />
        <Toggle
          label="Padding shares EOS token ID"
          value={samePad}
          onChange={setSamePad}
        />
      </Controls>
      <p>
        {actions
          ? `${actions} generated actions count, including genuine EOS. The first response target uses logit ${prompt - 1}.`
          : "No generated actions: no valid token mean and no optimizer update."}
      </p>
      <figcaption>
        Grey cells are prompt, amber cells are generated actions and hatched
        cells are padding. Padding is excluded by its stored position, not by
        its token.
      </figcaption>
    </Figure>
  );
}

export function ModelRoles() {
  return (
    <Figure
      id="D15"
      label="Shared actor and critic, separate frozen reference and reward"
    >
      <div className="rlhf-model-roles">
        <div className="rlhf-actor-branch">
          <p>Current prefix IDs · B × L</p>
          <Arrow>↓ causal decoder</Arrow>
          <Matrix
            label="Shared hidden stream · B × L × D"
            rows={4}
            columns={6}
          />
          <div className="rlhf-fork">↙ same hidden state ↘</div>
          <div className="rlhf-branches">
            <div>
              <Matrix
                label="Vocabulary projection · D × V"
                rows={3}
                columns={6}
              />
              <Arrow>↓</Arrow>
              <Matrix label="Actor logits · B × L × V" rows={4} columns={6} />
            </div>
            <div>
              <Matrix
                label="Value projection · D × 1"
                rows={3}
                columns={1}
                hue="cyan"
              />
              <Arrow>↓</Arrow>
              <Matrix
                label="Pre-action values · B × L"
                rows={2}
                columns={4}
                hue="cyan"
              />
            </div>
          </div>
        </div>
        <div className="rlhf-frozen-branch">
          <p>Same selected tokens</p>
          <Matrix
            label="Fixed SFT reference"
            rows={3}
            columns={5}
            hue="reference"
            frozen
          />
          <Arrow frozen>⇣ no gradients</Arrow>
          <p>Reference token log probabilities</p>
          <hr />
          <p>Completed prompt + response</p>
          <Matrix
            label="Separate frozen reward decoder"
            rows={3}
            columns={5}
            hue="violet"
            frozen
          />
          <Arrow frozen>⇣ last valid hidden vector</Arrow>
          <p>Reward score · B scalars</p>
        </div>
      </div>
      <figcaption>
        Amber: the actor. Cyan: the value head. Blue: the fixed reference.
        Violet: the reward model. Dashed outlines are frozen. Old-policy
        probabilities are stored arrays from collection, not another changing
        model. Actor and critic share parameters in this implementation.
      </figcaption>
    </Figure>
  );
}
export function TokenRewards() {
  const [beta, setBeta] = useState(0.1);
  const [equal, setEqual] = useState(false);
  const state = model.shaped(beta, equal);
  return (
    <Figure
      id="D16"
      label="Selected-token reference terms plus a terminal score"
    >
      <TrajectoryDrawing state={state} />
      <p>
        Total shaped reward {fmt(model.sum(state.rewards))} = terminal score 1.3
        − β × sampled sequence log ratio {fmt(model.sum(state.logRatio))}.
      </p>
      <Controls
        reset={() => {
          setBeta(0.1);
          setEqual(false);
        }}
      >
        <NumberField
          label="Reference coefficient β"
          value={beta}
          onChange={setBeta}
          min={0}
          max={1}
          step={0.05}
        />
        <Toggle
          label="Old = reference log p"
          value={equal}
          onChange={setEqual}
        />
      </Controls>
      <Grid
        label="One aligned column per generated action"
        headers={[
          "Quantity",
          ...state.actions.map((token) =>
            token === "." ? "period “.”" : token,
          ),
        ]}
        rows={[
          ["old log p", ...state.old.map((value) => fmt(value))],
          ["reference log p", ...state.reference.map((value) => fmt(value))],
          ["old − reference", ...state.logRatio.map((value) => fmt(value))],
          ["−β × log ratio", ...state.penalties.map((value) => fmt(value))],
          [
            "shaped reward",
            ...state.rewards.map((value) => <strong>{fmt(value)}</strong>),
          ],
        ]}
      />
      <figcaption>
        Blue bars: −β × (old − reference log probability) for each action.
        Violet bar: the reward model's completed-response score, added to the
        final action.
      </figcaption>
    </Figure>
  );
}
function CreditTable({ state }) {
  return (
    <p>
      Advantages {vector(state.advantages)}; value targets A + V ={" "}
      {vector(state.targets)}. Start at A<sub>2</sub> and follow the arrows
      toward A<sub>0</sub>.
    </p>
  );
}
export function AdvantageTrace() {
  const [lambda, setLambda] = useState(0.8);
  const state = model.gae(undefined, undefined, lambda);
  return (
    <Figure id="D17" label="Temporal residuals propagate backward through GAE">
      <GaeDrawing state={state} />
      <Controls reset={() => setLambda(0.8)}>
        <NumberField
          label="Trace parameter λ"
          value={lambda}
          onChange={setLambda}
          min={0}
          max={1}
          step={0.05}
        />
      </Controls>
      <CreditTable state={state} />
    </Figure>
  );
}
export function TerminalCutoff() {
  const [terminal, setTerminal] = useState(true);
  const [value, setValue] = useState(0.8);
  const state = model.gae(undefined, undefined, 0.8, 1, terminal ? 0 : value);
  return (
    <Figure
      id="D18"
      label="True terminal and continuing-task cutoff use different bootstraps"
    >
      <GaeDrawing state={state} terminal={terminal} />
      <Controls
        reset={() => {
          setTerminal(true);
          setValue(0.8);
        }}
      >
        <Toggle label="True terminal" value={terminal} onChange={setTerminal} />
        <NumberField
          label="Next-state value for continuing cutoff"
          value={value}
          onChange={setValue}
          min={-1}
          max={2}
          disabled={terminal}
        />
      </Controls>
      <p>
        Bootstrap {fmt(state.bootstrap)}.{" "}
        {terminal
          ? "Turn off “True terminal” to supply a next-state value."
          : "The next value enters only the last residual; the trace still stops."}
      </p>
      <CreditTable state={state} />
      <figcaption>
        The study's finite-horizon task ends at EOS or eight actions. This
        continuing cutoff is a separately constructed task.
      </figcaption>
    </Figure>
  );
}
export function ValidNormalization() {
  const [filler, setFiller] = useState(100);
  const [constant, setConstant] = useState(false);
  const [empty, setEmpty] = useState(false);
  const state = model.normalization(filler, constant, empty);
  return (
    <Figure id="D19" label="Advantage statistics use only valid response cells">
      <div className="rlhf-normalization-map">
        <div>
          <p>Padded advantage matrix</p>
          <div className="rlhf-numeric-matrix">
            {state.values.flatMap((row, i) =>
              row.map((value, j) => (
                <span
                  key={`${i}-${j}`}
                  className={state.mask[i][j] ? "rlhf-valid" : "rlhf-padding"}
                >
                  {fmt(value)}
                  <small>{state.mask[i][j] ? "valid" : "PAD"}</small>
                </span>
              )),
            )}
          </div>
        </div>
      </div>
      <Controls
        reset={() => {
          setFiller(100);
          setConstant(false);
          setEmpty(false);
        }}
      >
        <NumberField
          label="Excluded PAD filler"
          value={filler}
          onChange={setFiller}
          min={-1000}
          max={1000}
          step={10}
        />
        <Toggle
          label="Constant values"
          value={constant}
          onChange={setConstant}
        />
        <Toggle label="No valid actions" value={empty} onChange={setEmpty} />
      </Controls>
      <p>
        {empty
          ? "No actions: skip the optimizer; a token mean does not exist (shown as —)."
          : constant
            ? "Constant valid values center to zero. Epsilon keeps division defined."
            : "Padding fillers never enter the mean or population variance."}
      </p>
      <div className="rlhf-normalization-map rlhf-normalization-rest">
        <div>
          <p>Select valid cells: population statistics</p>
          <p>
            n = {state.selected.length}; mean = {fmt(state.mean)}; variance ={" "}
            {fmt(state.variance)}
          </p>
        </div>
        <Arrow>→</Arrow>
        <div>
          <p>Normalize and write to valid positions</p>
          <div className="rlhf-numeric-matrix">
            {state.normalized.flatMap((row, i) =>
              row.map((value, j) => (
                <span
                  key={`${i}-${j}`}
                  className={state.mask[i][j] ? "rlhf-valid" : "rlhf-padding"}
                >
                  {fmt(value, 3)}
                </span>
              )),
            )}
          </div>
        </div>
      </div>
    </Figure>
  );
}
export function ClippedSurrogate() {
  const [ratio, setRatio] = useState(1.5);
  const [epsilon, setEpsilon] = useState(0.2);
  const [zero, setZero] = useState(false);
  const positive = model.clip(ratio, zero ? 0 : 2, epsilon);
  const negative = model.clip(ratio, zero ? 0 : -2, epsilon);
  const slope = (current) =>
    current.atKink ? "a kink (one-sided slopes differ)" : fmt(current.slope);
  return (
    <Figure id="D20" label="Both signs of the clipped PPO surrogate">
      <div className="rlhf-two-plots">
        <ClipDrawing
          advantage={zero ? 0 : 2}
          ratio={ratio}
          epsilon={epsilon}
          clip={model.clip}
        />
        <ClipDrawing
          advantage={zero ? 0 : -2}
          ratio={ratio}
          epsilon={epsilon}
          clip={model.clip}
        />
      </div>
      <Controls
        reset={() => {
          setRatio(1.5);
          setEpsilon(0.2);
          setZero(false);
        }}
      >
        <NumberField
          label="Current / old ratio"
          value={ratio}
          onChange={setRatio}
          min={0}
          max={2}
          step={0.05}
        />
        <NumberField
          label="Clip width ε"
          value={epsilon}
          onChange={setEpsilon}
          min={0.05}
          max={0.5}
          step={0.05}
        />
        <Toggle label="Zero advantages" value={zero} onChange={setZero} />
      </Controls>
      <p>
        Clip bounds {fmt(1 - epsilon)} and {fmt(1 + epsilon)}; the actual ratio
        remains {fmt(ratio)}. Positive advantage: surrogate{" "}
        {fmt(positive.surrogate)}, slope {slope(positive)}. Negative advantage:
        surrogate {fmt(negative.surrogate)}, slope {slope(negative)}.
      </p>
    </Figure>
  );
}
export function SharedParameter() {
  const [rate, setRate] = useState(0.2);
  const state = model.sharedParameter(rate);
  return (
    <Figure
      id="D21"
      label="A shared parameter moves an observation beyond its plateau"
    >
      <SharedRatioDrawing state={state} />
      <Controls reset={() => setRate(0.2)}>
        <NumberField
          label="Ascent learning rate"
          value={rate}
          onChange={setRate}
          min={0}
          max={0.5}
          step={0.05}
        />
      </Controls>
      <p>
        θ = {fmt(state.theta)} → {fmt(state.next)}. State 1 (σ(θ), A = +1):
        local gradient 0 on its plateau, ratio {fmt(state.ratios[0])} →{" "}
        <strong>{fmt(state.afterRatios[0])}</strong>. State 2 (σ(−0.1θ − log 4),
        A = −1): active gradient {fmt(state.gradient)}, ratio{" "}
        {fmt(state.ratios[1])} → {fmt(state.afterRatios[1])}.
      </p>
      <figcaption>
        Hollow circles and the dotted line: before the step. Filled dots and the
        dashed line: after it. Ascent step = rate × combined gradient; state 1
        is already above 1.2, yet the other state's update pushes it farther.
      </figcaption>
    </Figure>
  );
}
export function RolloutTimeline() {
  const [step, setStep] = useState(0);
  const state = model.timeline(step);
  const { round, inner } = state;
  return (
    <Figure
      id="D22"
      label="Outer collection and inner updates have different clocks"
    >
      <div className="rlhf-timeline">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={`rlhf-time-cell rlhf-${i < 5 ? "amber" : "blue"} ${i === step ? "rlhf-time-current" : i < step ? "rlhf-time-passed" : ""}`}
          >
            <span>
              {i % 5 === 0
                ? `Collect ${Math.floor(i / 5) + 1}`
                : `Epoch ${i % 5}`}
            </span>
            {i === step && <small>now</small>}
          </div>
        ))}
      </div>
      <p>
        p = σ(θ): θ {fmt(state.theta, 2)} (collected at {fmt(state.oldTheta, 2)}
        ); log p now {fmt(state.currentLogp, 3)}, old {fmt(state.oldLogp, 3)},
        reference {fmt(state.referenceLogp, 3)}; ratio {fmt(state.ratio, 3)}.
      </p>
      <Controls reset={() => setStep(0)}>
        <NumberField
          label="Timeline step"
          value={step}
          onChange={setStep}
          min={0}
          max={9}
          step={1}
        />
      </Controls>
      <Grid
        label="Which state changes now?"
        headers={["Owner", "Current state"]}
        rows={[
          ["Actor", `θ after ${round * 4 + inner} updates`],
          [
            "Rollout",
            `batch ${round + 1}: tokens, old scores, advantages, targets`,
          ],
          ["Old log p", `captured after ${round * 4} updates`],
          ["Reference", "SFT checkpoint, never changes"],
        ]}
      />
      <figcaption>
        Dimmed cells are finished steps. Constructed clock: θ advances by 0.1
        for each displayed update. The study itself uses four minibatches per
        epoch. This illustration isolates snapshot timing; it is not a replay of
        neural updates. Reset restores both clocks.
      </figcaption>
    </Figure>
  );
}
export function TrainingTrace() {
  const [index, setIndex] = useState("0");
  const row = Number(index);
  const trace = observations.firstRollout;
  const count = trace.action_lengths[row];
  const promptCount = trace.prompt_lengths[row];
  const ids = trace.ids[row].slice(0, trace.lengths[row]);
  return (
    <Figure
      id="D23"
      label="First-rollout tensors from the study through the complete loop"
    >
      <OperationChainDrawing />
      <p className="rlhf-note">
        The dashed orange arrow returns to <code>collect</code>: the next round
        samples from the changed actor.
      </p>
      <p>
        First rollout, sequence {row + 1}. Prompt:{" "}
        {ids
          .slice(0, promptCount)
          .map((id) => observations.tokens[id])
          .join(" ")}
      </p>
      <div className="rlhf-token-stream">
        {ids.slice(promptCount).map((id, i) => (
          <span className="rlhf-token rlhf-amber" key={i}>
            {observations.tokens[id]}
          </span>
        ))}
      </div>
      <Controls reset={() => setIndex("0")}>
        <Select
          label="Saved trajectory"
          value={index}
          onChange={setIndex}
          options={trace.ids.map((_, i) => [String(i), `Sequence ${i + 1}`])}
        />
      </Controls>
      <ValueGridDrawing
        label={`Detached collection tensors for sequence ${row + 1}, one column per action`}
        tokens={Array.from(
          { length: count },
          (_, i) => observations.tokens[ids[promptCount + i]],
        )}
        rows={[
          ["old logp", "old_logp", ink.actor],
          ["reference logp", "reference_logp", ink.reference],
          ["value", "old_values", ink.value],
          ["reward", "rewards", ink.reward],
          ["advantage", "advantages", ink.text],
          ["target", "targets", ink.value],
        ].map(([name, key, colour]) => ({
          label: name,
          colour,
          values: trace[key][row].slice(0, count),
        }))}
      />
      <p>
        The first minibatch has {observations.firstUpdate.valid_tokens} valid
        tokens, policy loss {fmt(observations.firstUpdate.policy_loss)} and
        value MSE {fmt(observations.firstUpdate.value_mse)}. That minibatch
        combines trajectories; it is not this single row's loss.
      </p>
    </Figure>
  );
}
export function FrameworkParity() {
  const result = observations.framework;
  return (
    <Figure
      id="D24"
      label="The same GPT2 forward state reaches the same masked objective"
    >
      <Matrix
        label="Same input IDs · 3 × 10"
        rows={3}
        columns={10}
        hue="neutral"
      />
      <Arrow>↓ one current GPT2 state</Arrow>
      <div className="rlhf-branches">
        <div>
          <Matrix label="Logits · 3 × 10 × 13" rows={3} columns={10} />
          <p>Gather next targets → valid response mean</p>
          <strong>{fmt(result.gathered_nll, 9)} nats</strong>
        </div>
        <div>
          <Matrix
            label="Same-position masked labels · 3 × 10"
            rows={3}
            columns={10}
            hue="neutral"
          />
          <p>Native causal loss → internal shift once</p>
          <strong>{fmt(result.native_shifted_nll, 9)} nats</strong>
        </div>
      </div>
      <p>
        {result.valid_targets} targets; maximum parameter-gradient difference{" "}
        {fmt(result.max_gradient_discrepancy)}. Values have shape{" "}
        {result.value_shape.join(" × ")}. CPU float32, dropout 0.
      </p>
      <figcaption>
        Measured objective/interface parity on one identical GPT2 state. TinyLM
        and GPT2 architectures are different.
      </figcaption>
    </Figure>
  );
}
export function HeldoutPairs() {
  const [index, setIndex] = useState("0");
  const row = observations.heldoutExamples[Number(index)];
  const prediction = observations.heldoutPredictions.find(
    (item) => item.row_id === row.row_id,
  );
  const bins = model.calibration(observations.heldoutPredictions);
  return (
    <Figure
      id="D25"
      label="Observed held-out probabilities and released human-comparison records"
    >
      <Grid
        label="All 163 held-out pairs in both orientations"
        headers={[
          "Probability bin",
          "Oriented count",
          "Mean probability",
          "Observed A-win fraction",
        ]}
        rows={bins.map((bin) => [
          `${fmt(bin.low)}–${fmt(bin.high)}`,
          bin.count,
          bin.confidence === null ? "empty" : fmt(bin.confidence),
          bin.frequency === null ? "empty" : fmt(bin.frequency),
        ])}
      />
      <div className="rlhf-conversation rlhf-record">
        <strong>Source row {row.row_id} · held-out prompt</strong>
        <p>{row.prompt.trim()}</p>
      </div>
      <Controls reset={() => setIndex("0")}>
        <Select
          label="Literal pair, first twelve held-out source rows"
          value={index}
          onChange={setIndex}
          options={observations.heldoutExamples.map((item, i) => [
            String(i),
            `Source row ${item.row_id}`,
          ])}
        />
      </Controls>
      <SplitBar
        probability={prediction.probability}
        labels={["model favors chosen", "rejected"]}
        note={`BCE ${fmt(-Math.log(prediction.probability), 4)}; Brier ${fmt((1 - prediction.probability) ** 2, 4)}`}
      />
      <div className="rlhf-branches rlhf-record">
        <div className="rlhf-response rlhf-amber">
          <Identity index={0}>
            chosen · score {fmt(prediction.chosen_score, 3)}
          </Identity>
          <p>{row.chosen}</p>
        </div>
        <div className="rlhf-response rlhf-blue">
          <Identity index={1}>
            rejected · score {fmt(prediction.rejected_score, 3)}
          </Identity>
          <p>{row.rejected}</p>
        </div>
      </div>
      <figcaption>
        The bin table counts each pair twice, once in each orientation; the two
        orientations reuse one human judgment.
      </figcaption>
    </Figure>
  );
}
export function MeasuredTraining() {
  const [checkpoint, setCheckpoint] = useState("0");
  const [sample, setSample] = useState("0");
  const index = Number(checkpoint);
  const point = observations.evaluations[index];
  const output = point.outputs[Number(sample)];
  const panels = [
    ["mean proxy reward", "proxy_mean", ink.reward],
    [
      "mean sampled log ratio, nats",
      "sampled_sequence_log_ratio_mean",
      ink.reference,
    ],
    ["mean response length, tokens", "mean_length", ink.neutral],
    ["exact criterion fraction", "criterion_fraction", ink.text],
  ].map(([label, key, colour]) => ({
    label,
    colour,
    points: observations.evaluations.map((item) => [item.round, item[key]]),
  }));
  panels.push({
    label: "value MSE, mean per training round",
    colour: ink.value,
    points: observations.rounds.map((item) => [item.round, item.valueMse]),
  });
  return (
    <Figure
      id="D26"
      label="Measured policy values and literal generated outputs"
    >
      <MeasuredPanels panels={panels} selected={point.round} />
      <Controls
        reset={() => {
          setCheckpoint("0");
          setSample("0");
        }}
      >
        <Select
          label="Saved checkpoint"
          value={checkpoint}
          onChange={setCheckpoint}
          options={observations.evaluations.map((item, i) => [
            String(i),
            item.round === 0 ? "SFT baseline" : `Round ${item.round}`,
          ])}
        />
        <Select
          label="Saved generated sample"
          value={sample}
          onChange={setSample}
          options={point.outputs.map((_, i) => [String(i), `Sample ${i + 1}`])}
        />
      </Controls>
      <p>
        {point.round === 0 ? "SFT baseline" : `Round ${point.round}`}: proxy
        reward {fmt(point.proxy_mean, 3)}, sampled log ratio{" "}
        {fmt(point.sampled_sequence_log_ratio_mean, 3)}, length{" "}
        {fmt(point.mean_length, 3)}, criterion fraction{" "}
        {fmt(point.criterion_fraction, 3)}.
      </p>
      <div className="rlhf-conversation">
        <strong>
          Round {point.round} · saved sample {Number(sample) + 1} / 32
        </strong>
        <p>Prompt: {output.prompt}</p>
        <p className="rlhf-output">{output.response}</p>
      </div>
      <p>
        Proxy {fmt(output.proxy)}; exact criterion {output.criterion};{" "}
        {output.length} actions;{" "}
        {output.eos ? "EOS ending" : "finite horizon ending"};{" "}
        {output.malformed
          ? "contains a sampled PAD/BOS token"
          : "no PAD/BOS draw"}
        .
      </p>
      <figcaption>
        Lines connect only measured checkpoints; the dashed line marks the
        chosen checkpoint. Criterion and generation use the same four training
        prompts and fixed seed; no held-out policy generalization is claimed.
      </figcaption>
    </Figure>
  );
}
export function ProxyConflict() {
  const [bias, setBias] = useState(1);
  const [beta, setBeta] = useState(0.5);
  const [flat, setFlat] = useState(false);
  const rewards = flat ? [1, 1, 1] : [1, bias, 2 * bias];
  const state = model.tilted([1 / 3, 1 / 3, 1 / 3], rewards, beta);
  return (
    <Figure id="D27" label="A constructed proxy can favor the wrong response">
      <ProbabilityBars
        probabilities={state.policy}
        references={[1 / 3, 1 / 3, 1 / 3]}
      />
      <p>
        Expected exact criterion = {fmt(state.policy[0])}; expected proxy ={" "}
        {fmt(model.sum(state.policy.map((value, i) => value * rewards[i])))}.
      </p>
      <Controls
        reset={() => {
          setBias(1);
          setBeta(0.5);
          setFlat(false);
        }}
      >
        <NumberField
          label="Wrong verbosity bias b"
          value={bias}
          onChange={setBias}
          min={0}
          max={2}
        />
        <NumberField
          label="Positive β"
          value={beta}
          onChange={setBeta}
          min={0.05}
          max={2}
          step={0.05}
        />
        <Toggle
          label="Equal proxy scores, no signal"
          value={flat}
          onChange={setFlat}
        />
      </Controls>
      <Grid
        label="Fixed one-word criterion versus changed proxy"
        headers={["Response", "criterion", "proxy", "probability"]}
        rows={model.responses.map((response, i) => [
          <Identity index={i}>{response.text}</Identity>,
          i === 0 ? 1 : 0,
          fmt(rewards[i]),
          fmt(state.policy[i]),
        ])}
      />
      <figcaption>
        Calculated finite-response example with stated scores. The criterion
        stays fixed while the proxy bias changes.
      </figcaption>
    </Figure>
  );
}
export function WorkLedger() {
  const [batch, setBatch] = useState(16);
  const [epochs, setEpochs] = useState(4);
  const state = model.work(batch, 6, epochs);
  const maximum = Math.max(state.collection, state.actorValueUpdate, 1);
  return (
    <Figure
      id="D28"
      label="Collection and repeated training have distinct work counts"
    >
      <div className="rlhf-work-bars">
        {[
          ["Generated actions", state.collection, "amber"],
          ["Actor/value update positions", state.actorValueUpdate, "cyan"],
          ["Reference selected-token scores", state.reference, "reference"],
        ].map(([label, count, hue]) => (
          <div className={`rlhf-${hue}`} key={label}>
            <p>
              {label}: {count}
            </p>
            <div className="rlhf-bar-track">
              <span
                className="rlhf-bar-fill"
                style={{ width: `${(count / maximum) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <Controls
        reset={() => {
          setBatch(16);
          setEpochs(4);
        }}
      >
        <NumberField
          label="Responses per collection"
          value={batch}
          onChange={setBatch}
          min={1}
          max={64}
          step={1}
        />
        <NumberField
          label="Inner epochs"
          value={epochs}
          onChange={setEpochs}
          min={0}
          max={8}
          step={1}
        />
      </Controls>
      <p>
        {batch} responses × 6 average actions = {state.collection} sampled
        actions. {epochs} epochs × {state.collection} valid positions ={" "}
        {state.actorValueUpdate} update positions. The reward model scores{" "}
        {state.rewardSequences} completed sequences.
      </p>
      <figcaption>
        These count different operations; bars are not equal-cost hardware work.
        Prefix attention, memory and communication are omitted. With zero epochs
        only the collection work remains.
      </figcaption>
    </Figure>
  );
}
