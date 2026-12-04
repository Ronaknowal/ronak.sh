import { useLayoutEffect, useRef, useState } from "react";
import { Drawing, Box, Row, ArrowKey } from "./api-design-drawing.jsx";

/* ---------- One source file, two ways to use it (section 2) ---------- */

const CHECK_AREAS = { side: `"src src" "chk run"`, stack: `"src" "chk" "run"` };

export function ApiCheckingPicture() {
  return <figure className="api-figure" data-visual="api-checking-paths">
    <Drawing label={'One source file defines double(value: float) -> float and calls double("ha"). A type checker reads the file and reports that "ha" is a str where a float is expected. Python runs the same file and "ha" * 2 gives "haha", with no automatic annotation check.'}
      layouts={["side", "stack"]} areas={CHECK_AREAS}
      arrows={layout => layout === "side"
        ? [{ from: "src", to: "chk", fromSide: "bottom", toSide: "top", fromAt: 0.25, kind: "mypy" }, { from: "src", to: "run", fromSide: "bottom", toSide: "top", fromAt: 0.75, kind: "bind" }]
        : [{ from: "src", to: "chk", fromSide: "bottom", toSide: "top", fromAt: 0.3, toAt: 0.3, kind: "mypy" }, { from: "src", to: "run", fromSide: "right", toSide: "right", fromAt: 0.7, toAt: 0.3, kind: "bind", loop: 1.4 }]}>
      <Box node="src" area="src" title="one source file">
        <pre className="apid-pre">{`def double(value: float) -> float:
    return value * 2

double("ha")`}</pre>
      </Box>
      <Box node="chk" area="chk" tone="b" kind="wrap" title="a type checker reads it">
        <Row k={<><code>"ha"</code> is a <code>str</code></>} />
        <Row k={<>expected <code>float</code></>} />
        <Row className="apid-row--verdict" k="reports an incompatible argument" />
      </Box>
      <Box node="run" area="run" tone="a" kind="wrap" title="Python runs it">
        <Row k={<><code>"ha" * 2</code> gives <code>"haha"</code></>} />
        <Row className="apid-row--verdict" k="no automatic annotation check" />
      </Box>
    </Drawing>
  </figure>;
}

/* ---------- Anatomy of a contract (section 3) ---------- */

// Each row is a source line or a label row printed under the line above it.
// part: sig = signature, doc = docstring text, ex = docstring examples, body = function body.
// Segment classes: n = parameter name, ann = annotation, bind = used when Python binds a call,
// doc = docstring text, prom = a promise only the body enforces, ex = a doctest example.
const S = (text, cls) => [text, cls];
const ZERO_WIDTH = String.fromCharCode(0x200b); // keeps empty source rows one line tall
const ANATOMY_ROWS = [
  { part: "sig", code: ["def mean_ms("] },
  { part: "sig", code: ["    ", S("values", "n"), ": ", S("Sequence[float]", "ann"), ","], node: "l-values" },
  { part: "sig", label: ["    ", S("name", "n"), "    ", S("annotation", "ann")] },
  { part: "sig", code: ["    ", S("*", "bind"), ","], node: "l-star" },
  { part: "sig", label: ["    ", S("after *: by name only", "bind")] },
  { part: "sig", code: ["    ", S("offset_ms", "n"), ": ", S("float", "ann"), " ", S("= 0.0", "bind"), ","], node: "l-offset" },
  { part: "sig", label: ["               ", S("annotation", "ann")] },
  { part: "sig", label: ["                     ", S("default", "bind")] },
  { part: "sig", code: [") ", S("-> float", "ann"), ":"], node: "l-return" },
  { part: "sig", label: ["  ", S("return annotation", "ann")] },
  { part: "doc", code: ['    """', S("Return the mean minus an offset, in ms.", "doc")], node: "l-summary" },
  { part: "doc", label: ["       ", S("summary line, shown first", "doc")] },
  { part: "doc", code: [""] },
  { part: "doc", prom: true, code: ["    ", S("values must be nonempty and every input finite.", "prom")] },
  { part: "doc", prom: true, code: ["    ", S("Neither input is mutated.", "doc")] },
  { part: "doc", prom: true, code: ["    ", S("Raises ValueError for empty or non-finite input.", "prom")] },
  { part: "doc", prom: true, code: ["    ", S("Raises TypeError unless each input is a built-in", "prom")] },
  { part: "doc", prom: true, code: ["    ", S("int or float (bool is rejected).", "prom")] },
  { part: "doc", prom: true, label: ["    ", S("promises that only the body enforces", "prom")], narrowLabel: "dashed: enforced by the body below" },
  { part: "doc", code: [""] },
  { part: "ex", code: ["    ", S(">>> mean_ms([10, 20, 30],", "ex")], node: "l-ex1" },
  { part: "ex", code: ["    ", S("...         offset_ms=2)", "ex")] },
  { part: "ex", code: ["    ", S("18.0", "ex")] },
  { part: "ex", code: ["    ", S(">>> mean_ms([5.0])", "ex")], node: "l-ex2" },
  { part: "ex", code: ["    ", S("5.0", "ex")] },
  { part: "ex", code: ['    """'] },
  { part: "body", code: ["    if len(values) == 0:"] },
  { part: "body", code: ["        raise ValueError(…)"] },
  { part: "body", code: ["    for value in [*values, offset_ms]:"] },
  { part: "body", code: ["        if type(value) not in (int, float):"], node: "l-body" },
  { part: "body", code: ["            raise TypeError(…)"] },
  { part: "body", code: ["        if not isfinite(value):"] },
  { part: "body", code: ["            raise ValueError(…)"] },
  { part: "body", code: ["    return sum(values) / len(values) - offset_ms"] },
];
// Brackets in the left gutter: column 1 is the outer bracket, column 2 the inner one (row indexes inclusive).
const ANATOMY_BRACKETS = [
  { node: "b-help", col: 1, from: 10, to: 25, kind: "doc" },
  { node: "b-body", col: 1, from: 26, to: 32, kind: "bind" },
  { node: "b-prom", col: 2, from: 13, to: 18, kind: "prom" },
  { node: "b-ex", col: 2, from: 20, to: 24, kind: "ex" },
];
const READERS = [
  { id: "mypy", tone: "b", title: "mypy, a static checker", lines: ["reads the annotations (blue)", "never runs the code"] },
  { id: "bind", tone: "a", title: "Python, binding a call", lines: ["uses * and the default (amber)"] },
  { id: "help", tone: "w", title: "help() and editors", lines: ["show the docstring (white bracket)"] },
  { id: "doct", tone: "c", title: "doctest", lines: ["runs each >>> line (lavender)", "compares the printed result"] },
  { id: "body", tone: "a", title: "Python, running the body", lines: ["enforces the dashed promises (nonempty, finite, int or float)"] },
];
const ANATOMY_AREAS = {
  side: `"code mypy" "code bind" "code help" "code doct" "code body"`,
  stack: `"code"`,
};
// Narrow columns get four stacked fragments instead of one shrunken drawing.
const NARROW_EM = 34;
const FRAGMENTS = [
  { part: "sig", tone: "n", title: "signature" },
  { part: "doc", tone: "w", title: "docstring: summary and promises" },
  { part: "ex", tone: "c", title: "docstring: examples doctest runs" },
  { part: "body", tone: "a", title: "body: the checks Python runs on every call" },
];

function anatomyArrows(layout) {
  const promise = { from: "b-prom", to: "b-body", fromSide: "left", toSide: "left", kind: "prom", loop: 1.3 };
  if (layout !== "side") return [promise];
  const to = (from, reader, kind) => ({ from, to: `r-${reader}`, fromSide: "right", toSide: "left", kind });
  return [
    to("l-values", "mypy", "mypy"), to("l-offset", "mypy", "mypy"), to("l-return", "mypy", "mypy"),
    to("l-star", "bind", "bind"), to("l-offset", "bind", "bind"),
    to("l-summary", "help", "doc"),
    to("l-ex1", "doct", "ex"), to("l-ex2", "doct", "ex"),
    to("l-body", "body", "bind"),
    promise,
  ];
}

function Segments({ parts }) {
  return parts.map((part, index) => typeof part === "string" ? part : <span key={index} className={`apid-seg apid-seg--${part[1]}`}>{part[0]}</span>);
}

// Drop the docstring's four-space indent; fragments show it as its own block.
const dedent = parts => parts.map((part, index) => index === 0 && typeof part === "string" ? part.replace(/^ {4}/, "") : part);

function NarrowRow({ row }) {
  const parts = row.part === "doc" || row.part === "ex" ? dedent(row.label || row.code) : (row.label || row.code);
  if (row.narrowLabel) return <div className="apin-label apin-label--prom">{row.narrowLabel}</div>;
  return <div className={row.label ? "apin-label" : "apin-code"}><Segments parts={parts} />{ZERO_WIDTH}</div>;
}

function NarrowAnatomy() {
  return <div className="apin" role="group" aria-label="The mean_ms source in four parts: signature, docstring summary and promises, docstring examples, and body.">
    {FRAGMENTS.map(fragment => {
      const rows = ANATOMY_ROWS.filter(row => row.part === fragment.part);
      const plain = rows.filter(row => !row.prom), promise = rows.filter(row => row.prom);
      const firstPromise = rows.findIndex(row => row.prom);
      return <div key={fragment.part} className={`apin-frag apin-frag--${fragment.part} apid-tone-${fragment.tone}`}>
        <div className="apin-frag__title">{fragment.title}</div>
        <div className="apin-frag__code">
          {promise.length ? <>
            {plain.slice(0, firstPromise).map((row, i) => <NarrowRow key={`a${i}`} row={row} />)}
            <div className="apin-promise">{promise.map((row, i) => <NarrowRow key={`p${i}`} row={row} />)}</div>
            {plain.slice(firstPromise).map((row, i) => <NarrowRow key={`b${i}`} row={row} />)}
          </> : rows.map((row, i) => <NarrowRow key={i} row={row} />)}
        </div>
      </div>;
    })}
  </div>;
}

export function ContractAnatomyFigure() {
  const figure = useRef(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = figure.current;
    const check = () => {
      const em = parseFloat(getComputedStyle(el).fontSize) || 16;
      setNarrow(el.clientWidth / em < NARROW_EM);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    document.fonts?.ready?.then(check);
    return () => observer.disconnect();
  }, []);
  const readers = <ul className="api-readers" aria-label="Who reads each part">{READERS.map(reader => <li key={reader.id} className={`apid-tone-${reader.tone}`}><strong>{reader.title}</strong> {reader.lines.join("; ")}</li>)}</ul>;
  const code = <Box node="code" area="code" kind="code" title="mean_ms in the source file">
    <div className="apid-src" style={{ gridTemplateRows: `repeat(${ANATOMY_ROWS.length}, auto)` }}>
      {ANATOMY_ROWS.map((row, index) => <div key={`t${index}`} className={row.label ? "apid-src__label" : "apid-src__code"} style={{ gridRow: index + 1 }}><Segments parts={row.label || row.code} />{ZERO_WIDTH}</div>)}
      {ANATOMY_ROWS.map((row, index) => row.node ? <span key={`a${index}`} className="apid-src__anchor" data-node={row.node} style={{ gridRow: index + 1 }} /> : null)}
      {ANATOMY_BRACKETS.map(b => <span key={b.node} data-node={b.node} className={`apid-bracket apid-bracket--${b.kind}`} style={{ gridColumn: b.col, gridRow: `${b.from + 1} / ${b.to + 2}` }} />)}
    </div>
  </Box>;
  return <figure className="api-figure" data-visual="api-contract-anatomy" ref={figure} data-narrow={narrow ? "true" : "false"}>
    {narrow ? <>{readers}<NarrowAnatomy /></> : <Drawing className="apid--anatomy" minFit={0.36}
      label="The mean_ms source with each part of its contract marked. Parameter annotations Sequence[float] and float and the return annotation -> float are read by mypy. The bare * and the default = 0.0 are used by Python when it binds a call. The docstring is shown by help() and editors. Its >>> lines are run by doctest. The docstring's promises about nonempty, finite, built-in int or float inputs are enforced only by the checks in the function body, which Python runs at call time."
      layouts={["side", "stack"]} areas={ANATOMY_AREAS} arrows={anatomyArrows} before={readers}>
      {layout => <>
        {code}
        {layout === "side" && READERS.map(reader => <Box key={reader.id} node={`r-${reader.id}`} area={reader.id} tone={reader.tone} kind="reader" title={reader.title}>
          {reader.lines.map(line => <div key={line} className="apid-reader__line">{line}</div>)}
        </Box>)}
      </>}
    </Drawing>}
  </figure>;
}

/* ---------- Structural typing (section 6) ---------- */

const PROTOCOL_AREAS = { side: `"sio rdr file" ". fn ."`, stack: `"rdr" "sio" "file" "fn"` };

export function ProtocolFigure() {
  return <figure className="api-figure" data-visual="api-protocol-match">
    <Drawing className="apid--protocol"
      label="Reader is a Protocol that describes one method, read(self) -> str. io.StringIO and the text file object returned by open each have a matching read method, but neither inherits from Reader: both have _TextIOBase as their base. read_count(source: Reader) accepts both."
      layouts={["side", "stack"]} areas={PROTOCOL_AREAS}
      arrows={layout => layout === "side" ? [
        { from: "s-read", to: "r-read", fromSide: "right", toSide: "left", kind: "match" },
        { from: "f-read", to: "r-read", fromSide: "left", toSide: "right", kind: "match" },
        { from: "sio", to: "fn", fromSide: "bottom", toSide: "left", kind: "ref" },
        { from: "file", to: "fn", fromSide: "bottom", toSide: "right", kind: "ref" },
      ] : [
        { from: "s-read", to: "r-read", fromSide: "right", toSide: "right", kind: "match", loop: 1 },
        { from: "f-read", to: "r-read", fromSide: "right", toSide: "right", kind: "match", loop: 2.2 },
        { from: "sio", to: "fn", fromSide: "left", toSide: "left", fromAt: 0.5, toAt: 0.3, kind: "ref", loop: 1 },
        { from: "file", to: "fn", fromSide: "left", toSide: "left", fromAt: 0.5, toAt: 0.7, kind: "ref", loop: 0.6 },
      ]}
      after={<ArrowKey items={[["match", "has a matching read() method"], ["ref", "accepted as source: Reader"]]} />}>
      <Box node="rdr" area="rdr" tone="c" kind="proto" title="class Reader(Protocol)">
        <Row node="r-read" k="read(self) -> str" />
      </Box>
      <Box node="sio" area="sio" tone="a" title="io.StringIO">
        <Row k="bases" v="_TextIOBase" />
        <Row node="s-read" k="read() -> str" />
      </Box>
      <Box node="file" area="file" tone="b" title="open(path) gives TextIOWrapper">
        <Row k="bases" v="_TextIOBase" />
        <Row node="f-read" k="read() -> str" />
      </Box>
      <Box node="fn" area="fn" tone="n" title="read_count(source: Reader)">
        <Row k="calls source.read()" />
      </Box>
    </Drawing>
  </figure>;
}

/* ---------- The loader boundary (section 7) ---------- */

const STAGES = [
  { id: 1, title: "file bytes", how: "on disk at path", exit: "FileNotFoundError, PermissionError or another OSError", when: "if reading fails" },
  { id: 2, title: "UTF-8 text", how: [<code key="c">read_text()</code>, " reads the file and decodes it as UTF-8"], exit: "UnicodeDecodeError", when: "if the bytes are not UTF-8" },
  { id: 3, title: "Python object", how: [<code key="c">json.loads(text)</code>], exit: "JSONDecodeError (a ValueError)", when: "if the text is not JSON" },
  { id: 4, title: "validated scores", how: "every name nonblank, every score finite in [0, 1]", exit: "ValueError", when: "if any entry breaks the schema" },
  { id: 5, title: "filtered dict", how: "a new dict of scores ≥ minimum", exit: "{} is a valid no-matches result", when: "no exit" },
];
const STAGE_AREAS = {
  wide: `"s1 s2 s3 s4 s5" "e1 e2 e3 e4 e5"`,
  stack: `"s1 e1" "s2 e2" "s3 e3" "s4 e4" "s5 e5"`,
  narrow: `"s1 s1" ". e1" "s2 s2" ". e2" "s3 s3" ". e3" "s4 s4" ". e4" "s5 s5" ". e5"`,
};

export function LoaderStagesFigure() {
  return <figure className="api-figure" data-visual="api-loader-stages">
    <Drawing className="apid--stages"
      label="load_scores moves through five stages: file bytes, UTF-8 text, a Python object, validated scores and a filtered dict. Reading can raise FileNotFoundError, PermissionError or another OSError; decoding raises UnicodeDecodeError; parsing raises JSONDecodeError; validation raises ValueError. Filtering has no failure exit: an empty dict is a valid result."
      layouts={["wide", "stack", "narrow"]} areas={STAGE_AREAS}
      arrows={layout => STAGES.flatMap(stage => {
        if (stage.id === 5) return [];
        const next = `s${stage.id + 1}`, exit = `e${stage.id}`, here = `s${stage.id}`;
        if (layout === "wide") return [{ from: here, to: next, fromSide: "right", toSide: "left", kind: "flow" }, { from: here, to: exit, fromSide: "bottom", toSide: "top", kind: "fail" }];
        if (layout === "stack") return [{ from: here, to: next, fromSide: "bottom", toSide: "top", kind: "flow" }, { from: here, to: exit, fromSide: "right", toSide: "left", kind: "fail" }];
        return [{ from: here, to: next, fromSide: "left", toSide: "left", kind: "flow", loop: 0.5 }, { from: here, to: exit, fromSide: "bottom", toSide: "top", fromAt: 0.3, toAt: 0.12, kind: "fail" }];
      })}
      after={<ArrowKey items={[["flow", "next stage"], ["fail", "raises instead of returning"]]} />}>
      {STAGES.map(stage => <Box key={`s${stage.id}`} node={`s${stage.id}`} area={`s${stage.id}`} tone="a" kind="wrap" title={stage.title}>
        <Row className="apid-row--prose" k={stage.how} />
      </Box>)}
      {STAGES.map(stage => <Box key={`e${stage.id}`} node={`e${stage.id}`} area={`e${stage.id}`} tone={stage.id < 5 ? "r" : "n"} kind={stage.id < 5 ? "fail" : "note"} title={stage.when}>
        <Row className="apid-row--prose" k={stage.exit} />
      </Box>)}
    </Drawing>
  </figure>;
}

/* ---------- Tables that stack into labelled rows when the column is too narrow ---------- */

export function ApiTable({ caption, headers, rows }) {
  const wrap = useRef(null);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const check = () => {
      el.dataset.stacked = "false";
      el.dataset.stacked = el.scrollWidth > el.clientWidth + 1 ? "true" : "false";
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    document.fonts?.ready?.then(check);
    return () => observer.disconnect();
  }, []);
  return <div className="api-table" ref={wrap} role="region" aria-label={caption} data-stacked="false">
    <table><caption>{caption}</caption><thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => j === 0 ? <th scope="row" key={j}>{v}</th> : <td key={j} data-label={headers[j]}>{v}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}
