import { useId } from "react";
import "./testing-drawing.css";

// Drawing vocabulary for the testing lesson. Boxes are program parts (files, frames, interpreters),
// an arrow means "calls", "uses" or "installs into". Neutral charcoal for structure, amber for the
// active frame, the mocked test or what a command changes, grey dashes for what is skipped or replaced.

export function useMarkers() {
  const id = useId().replace(/:/g, "");
  return { n: `tdd-mn-${id}`, a: `tdd-ma-${id}`, d: `tdd-md-${id}` };
}

export function Markers({ ids }) {
  return <defs>{[["n", ""], ["a", " tdd-head--a"], ["d", " tdd-head--d"]].map(([key, tone]) =>
    <marker key={key} id={ids[key]} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className={`tdd-head${tone}`} /></marker>)}</defs>;
}

export function Arrow({ ids, d, tone = "n", dashed = false }) {
  return <path d={d} className={`tdd-ln tdd-ln--${tone}${dashed ? " tdd-dash" : ""}`} markerEnd={`url(#${ids[tone]})`} />;
}

export function Drawing({ W, H, label, children }) {
  return <svg className="tdd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ "--tdd-w": `${(W / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

// Section 2: what a test run does with the two files.
export function TestRunFigure() {
  const ids = useMarkers();
  const rows = [["test_ordinary", "pass", "is-active"], ["test_single_and_zero", "pass", ""], ["test_empty", "pass", ""], ["test_nonfinite", "pass", ""], ["check_mean", "not collected: no test_ prefix", "is-skipped"]];
  const steps = [["Arrange", "[18, 24], expected 21.0"], ["Act", "mean([18, 24]) → 21.0"], ["Assert", "assertAlmostEqual(…, 21.0)"]];
  return <figure className="tdd-fig" data-tdd-figure="test-run">
    <Drawing W={340} H={530} label="A project folder holds metrics.py and test_metrics.py. The runner imports test_metrics.py, finds the class MeanTests, which inherits from TestCase, and collects its four methods whose names start with test_. A method named check_mean would not be collected. Inside test_ordinary: arrange the readings 18 and 24 with expected mean 21.0, act by calling mean, assert the result is almost equal to 21.0. The results are collected into tests 4, failures 0, errors 0, and the process exits with status 0.">
      <Markers ids={ids} />
      <text className="tdd-t-s" x="0" y="14">project folder</text>
      <g className="tdd-shelf"><rect x="0" y="22" width="340" height="44" rx="5" /></g>
      <g className="tdd-chip"><rect x="10" y="30" width="140" height="28" rx="4" /><text x="80" y="49" textAnchor="middle">metrics.py</text></g>
      <g className="tdd-chip"><rect x="170" y="30" width="160" height="28" rx="4" /><text x="250" y="49" textAnchor="middle">test_metrics.py</text></g>
      <Arrow ids={ids} d="M250,58 L250,96" />
      <text className="tdd-t-s" x="240" y="86" textAnchor="end">runner imports test_*.py</text>
      <g className="tdd-box"><rect x="0" y="98" width="340" height="186" rx="6" /></g>
      <text className="tdd-t-b" x="10" y="120">class MeanTests(TestCase)</text>
      {rows.map(([name, mark, tone], i) => {
        const y = 130 + i * 30;
        return <g key={name} className={`tdd-box ${tone}`}><rect x="10" y={y} width="320" height="24" rx="3" /><text x="20" y={y + 17}>{name}</text><text className={`tdd-t-s${tone === "is-active" ? " tdd-t-amber" : ""}`} x="322" y={y + 16} textAnchor="end">{mark}</text></g>;
      })}
      <text className="tdd-t-s tdd-t-amber" x="0" y="310">inside test_ordinary</text>
      {steps.map(([label, code], i) => {
        const y = 318 + i * 46;
        return <g key={label}><g className="tdd-box"><rect x="0" y={y} width="340" height="30" rx="4" /></g><text className="tdd-t-s" x="10" y={y + 20}>{label}</text><text x="78" y={y + 20}>{code}</text>
          {i < 2 && <Arrow ids={ids} d={`M40,${y + 30} L40,${y + 44}`} />}</g>;
      })}
      <Arrow ids={ids} d="M40,440 L40,470" /><text className="tdd-t-s" x="50" y="460">each result is collected</text>
      <g className="tdd-box"><rect x="0" y="472" width="340" height="52" rx="6" /></g>
      <text x="10" y="494">tests: 4 · failures: 0 · errors: 0</text>
      <text className="tdd-t-s" x="10" y="514">exit status 0; any failure or error gives 1</text>
    </Drawing>
  </figure>;
}

// Section 4: the traceback of report.py, drawn as the stack of calls that were active.
export const reportCode = `from math import fsum

def mean(values):
    if not values:
        raise ValueError("no readings")
    return fsum(values) / len(values)

def report(readings):
    kept = [r for r in readings if r <= 100]
    return f"mean {mean(kept):.1f}"

print(report([140, 150]))`;

export const reportTraceback = `Traceback (most recent call last):
  File ".../report.py", line 12, in <module>
    print(report([140, 150]))
          ^^^^^^^^^^^^^^^^^^
  File ".../report.py", line 10, in report
    return f"mean {mean(kept):.1f}"
                   ^^^^^^^^^^
  File ".../report.py", line 5, in mean
    raise ValueError("no readings")
ValueError: no readings`;

export function TracebackStackFigure() {
  const ids = useMarkers();
  const frames = [
    ["<module>", "report.py, line 12", "print(report([140, 150]))", "outermost call: listed first", ""],
    ["report(readings)", "report.py, line 10", 'return f"mean {mean(kept):.1f}"', "readings = [140, 150] · kept = []", ""],
    ["mean(values)", "report.py, line 5", 'raise ValueError("no readings")', "values = [] · w marks this frame with >", "is-active"],
  ];
  return <figure className="tdd-fig" data-tdd-figure="traceback-stack">
    <Drawing W={340} H={380} label="Three frames stacked from the top: the module level at line 12 calls report, report at line 10 calls mean with kept equal to an empty list, and mean raises ValueError at line 5. In pdb, w marks the mean frame as current, u moves up to the caller and d moves back down. The last line of the traceback, ValueError: no readings, is the one to read first.">
      <Markers ids={ids} />
      {frames.map(([name, where, code, note, tone], i) => {
        const y = 8 + i * 104;
        return <g key={name}><g className={`tdd-box ${tone}`}><rect x="0" y={y} width="280" height="74" rx="6" /></g>
          <text className="tdd-t-b" x="10" y={y + 22}>{name}</text><text className="tdd-t-s" x="272" y={y + 21} textAnchor="end">{where}</text>
          <text x="10" y={y + 44}>{code}</text>
          <text className={`tdd-t-s${tone ? " tdd-t-amber" : ""}`} x="10" y={y + 64}>{note}</text>
          {i < 2 && <><Arrow ids={ids} d={`M30,${y + 74} L30,${y + 102}`} /><text className="tdd-t-s" x="40" y={y + 92}>{i === 0 ? "calls" : "calls · s steps in, n steps over"}</text></>}</g>;
      })}
      <Arrow ids={ids} tone="a" d="M300,252 L300,152" />
      <text className="tdd-t-s tdd-t-amber" transform="translate(296 202) rotate(-90)" textAnchor="middle">u: to caller</text>
      <Arrow ids={ids} tone="a" d="M318,152 L318,252" />
      <text className="tdd-t-s tdd-t-amber" transform="translate(322 202) rotate(90)" textAnchor="middle">d: to callee</text>
      <Arrow ids={ids} tone="a" d="M30,290 L30,318" /><text className="tdd-t-s tdd-t-amber" x="40" y="308">raises</text>
      <g className="tdd-box is-active"><rect x="0" y="320" width="340" height="52" rx="6" /></g>
      <text className="tdd-t-b" x="10" y="342">ValueError: no readings</text>
      <text className="tdd-t-s tdd-t-amber" x="10" y="362">last line of the traceback: read it first</text>
    </Drawing>
    <pre className="tdd-console" aria-label="The traceback Python prints for report.py; folder paths shortened">{reportTraceback}</pre>
  </figure>;
}

// Section 6: two interpreters, each with its own site-packages folder.
export function EnvironmentFigure() {
  const ids = useMarkers();
  return <figure className="tdd-fig" data-tdd-figure="environments">
    <Drawing W={340} H={452} label="Two separate interpreters. The system Python 3.12 has its own site-packages folder without NumPy. A notebook kernel that uses the system Python fails with ModuleNotFoundError when it imports numpy. A bare pip install goes into the system folder if PATH finds the system Python's pip. The .venv Python 3.12 has its own site-packages folder; the command .venv\Scripts\python.exe -m pip install numpy==2.3.5 installs NumPy 2.3.5 there, and import numpy works with that interpreter. Each interpreter reports its own absolute path as sys.executable.">
      <Markers ids={ids} />
      <g className="tdd-chip"><rect x="0" y="0" width="150" height="28" rx="4" /><text x="75" y="19" textAnchor="middle">notebook kernel</text></g>
      <g className="tdd-chip"><rect x="160" y="0" width="180" height="28" rx="4" /><text x="250" y="19" textAnchor="middle">pip install numpy</text></g>
      <Arrow ids={ids} d="M40,28 L40,70" /><text className="tdd-t-s" x="48" y="46">uses this Python</text>
      <Arrow ids={ids} dashed d="M318,28 L318,104" /><text className="tdd-t-s" x="310" y="44" textAnchor="end">goes here if PATH finds</text><text className="tdd-t-s" x="310" y="60" textAnchor="end">the system Python's pip</text>
      <g className="tdd-box"><rect x="0" y="72" width="340" height="144" rx="6" /></g>
      <text className="tdd-t-b" x="10" y="94">system Python 3.12</text>
      <g className="tdd-shelf"><rect x="10" y="106" width="320" height="46" rx="4" /></g>
      <text className="tdd-t-s" x="20" y="122">site-packages</text>
      <text className="tdd-t-dim" x="20" y="143">(no numpy)</text>
      <text className="tdd-t-s" x="10" y="170">sys.executable</text><text x="10" y="188">C:\…\Python312\python.exe</text>
      <text className="tdd-t-s tdd-t-amber" x="10" y="208">import numpy here: ModuleNotFoundError</text>
      <g className="tdd-chip is-active"><rect x="0" y="236" width="340" height="46" rx="4" /><text x="10" y="255">.venv\Scripts\python.exe -m pip</text><text x="26" y="274">install numpy==2.3.5</text></g>
      <Arrow ids={ids} tone="a" d="M250,282 L250,334" /><text className="tdd-t-s tdd-t-amber" x="258" y="297">installs here</text>
      <g className="tdd-box"><rect x="0" y="302" width="340" height="144" rx="6" /></g>
      <text className="tdd-t-b" x="10" y="324">.venv Python 3.12</text>
      <g className="tdd-shelf"><rect x="10" y="336" width="320" height="46" rx="4" /></g>
      <text className="tdd-t-s" x="20" y="352">site-packages</text>
      <text className="tdd-t-amber" x="20" y="373">numpy 2.3.5</text>
      <text className="tdd-t-s" x="10" y="400">sys.executable</text><text x="10" y="418">C:\…\project\.venv\Scripts\python.exe</text>
      <text className="tdd-t-s" x="10" y="438">import numpy here: 2.3.5</text>
    </Drawing>
  </figure>;
}
