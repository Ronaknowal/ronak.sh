import { useId, useState } from "react";
import "./python-foundations.css";

// Shared drawing vocabulary for the Python basics lesson.
// Names are small boxes, objects are framed boxes, an arrow means "refers to".
// Neutral charcoal for structure, amber for what changed or the path taken, grey dashes for
// objects or frames that are finished or no longer reachable.

export const CELL = 34;
export const listWidth = (count, cell = CELL) => count * cell + 12;
export const curve = (x1, y1, x2, y2) => {
  const mx = (x1 + x2) / 2;
  return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
};

export function useMarkers() {
  const id = useId().replace(/:/g, "");
  return { n: `pyf-mn-${id}`, a: `pyf-ma-${id}`, d: `pyf-md-${id}` };
}

export function Markers({ ids }) {
  return <defs>{[["n", ""], ["a", " pyf-head--amber"], ["d", " pyf-head--dim"]].map(([key, tone]) =>
    <marker key={key} id={ids[key]} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className={`pyf-head${tone}`} /></marker>)}</defs>;
}

export function Arrow({ ids, d, tone = "n", dashed = false }) {
  return <path d={d} className={`pyf-ln pyf-ln--${tone}${dashed ? " pyf-dash" : ""}`} markerEnd={`url(#${ids[tone]})`} />;
}

export function NameBox({ x, y, name, w = 84, tone = "n" }) {
  return <g className={`pyf-name pyf-name--${tone}`}><rect x={x} y={y} width={w} height="30" rx="4" /><text x={x + w / 2} y={y + 20} textAnchor="middle">{name}</text></g>;
}

export function ListBox({ x, y, id, values, highlight = [], tone = "n", cell = CELL, caption }) {
  return <g className={`pyf-obj pyf-obj--${tone}`}>
    <text className="pyf-t-s" x={x} y={y - 6}>{caption || `list ${id}`}</text>
    <rect x={x} y={y} width={listWidth(values.length, cell)} height="40" rx="5" />
    {values.map((value, i) => <g key={i} className={highlight.includes(i) ? "pyf-cell is-new" : "pyf-cell"}><rect x={x + 6 + i * cell} y={y + 6} width={cell} height="28" /><text x={x + 6 + i * cell + cell / 2} y={y + 25} textAnchor="middle">{value}</text></g>)}
  </g>;
}

export function Drawing({ W, H, label, children, className = "" }) {
  return <svg className={`pyf-svg ${className}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ "--pyf-w": `${(W / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

// Section 1: each name refers to a typed value object.
export function NamesObjectsFigure() {
  const ids = useMarkers();
  const rows = [["first", "int", "18"], ["second", "int", "24"], ["total", "int", "42"], ["mean", "float", "21.0"]];
  return <figure className="pyf-fig" data-pyf-figure="names-objects">
    <Drawing W={300} H={212} label="After the script runs: first refers to the int 18, second to the int 24, total to the int 42 and mean to the float 21.0.">
      <Markers ids={ids} />
      <text className="pyf-t-s" x="0" y="14">names</text><text className="pyf-t-s" x="150" y="14">objects: type and value</text>
      {rows.map(([name, type, value], i) => {
        const y = 26 + i * 46;
        return <g key={name}><NameBox x={0} y={y} name={name} />
          <Arrow ids={ids} d={`M86,${y + 15} L148,${y + 15}`} />
          <g className="pyf-obj"><rect x="150" y={y} width="148" height="30" rx="5" /><text className="pyf-t-s" x="160" y={y + 19}>{type}</text><text x="288" y={y + 20} textAnchor="end">{value}</text></g></g>;
      })}
    </Drawing>
  </figure>;
}

// Section 3: positions name cells; slice positions name the boundaries between cells.
export function SliceFigure() {
  const x0 = 62, w = 60, values = [18, 21, 24, 27];
  return <figure className="pyf-fig" data-pyf-figure="slice">
    <Drawing W={310} H={148} label="readings = [18, 21, 24, 27]. Index 0 to 3 under the cells, negative index -4 to -1 below that. Boundaries 0 to 4 sit between cells; readings[1:3] spans boundary 1 to boundary 3 and contains 21 and 24.">
      <text className="pyf-t-s pyf-t-amber" x={x0 + 2 * w} y="13" textAnchor="middle">readings[1:3] is [21, 24]</text>
      <path className="pyf-ln pyf-ln--a" d={`M${x0 + w},27 L${x0 + w},20 L${x0 + 3 * w},20 L${x0 + 3 * w},27`} />
      <text className="pyf-t-s" x="0" y="42">boundary</text>
      {[0, 1, 2, 3, 4].map(b => <text key={b} className="pyf-t-s" x={x0 + b * w} y="42" textAnchor="middle">{b}</text>)}
      {values.map((v, i) => <g key={i} className={i === 1 || i === 2 ? "pyf-cell is-new" : "pyf-cell"}><rect x={x0 + i * w} y="52" width={w} height="40" /><text x={x0 + i * w + w / 2} y="77" textAnchor="middle">{v}</text></g>)}
      {[0, 1, 2, 3, 4].map(b => <path key={b} className={b === 1 || b === 3 ? "pyf-tick pyf-tick--a" : "pyf-tick"} d={`M${x0 + b * w},48 L${x0 + b * w},97`} />)}
      <text className="pyf-t-s" x="0" y="118">index</text><text className="pyf-t-s" x="0" y="140">from end</text>
      {values.map((v, i) => <g key={i}><text x={x0 + i * w + w / 2} y="118" textAnchor="middle">{i}</text><text x={x0 + i * w + w / 2} y="140" textAnchor="middle">{`−${4 - i}`}</text></g>)}
    </Drawing>
  </figure>;
}

// Section 3 deeper: a shallow copy shares the inner lists.
export function NestedCopyFigure() {
  const ids = useMarkers();
  const outer = (x, y, id) => <g className="pyf-obj"><text className="pyf-t-s" x={x} y={y - 6}>{`list ${id}`}</text><rect x={x} y={y} width="56" height="64" rx="5" />{[0, 1].map(s => <g key={s} className="pyf-cell"><rect x={x + 6} y={y + 6 + s * 26} width="44" height="26" /><text className="pyf-t-s" x={x + 12} y={y + 23 + s * 26}>{s}</text><circle cx={x + 36} cy={y + 19 + s * 26} r="3.5" className="pyf-dot" /></g>)}</g>;
  const states = [
    { heading: "after backup[0].append(30)", moved: false },
    { heading: "after backup[1] = [0]", moved: true },
  ];
  return <figure className="pyf-fig" data-pyf-figure="nested-copy"><div className="pyf-panels">
    {states.map(({ heading, moved }) => <div key={heading} className="pyf-panel"><p className="pyf-state"><code>{heading}</code></p>
      <Drawing W={340} H={moved ? 270 : 210} label={moved ? "After backup[1] = [0]: slot 1 of backup's outer list B now refers to new list E, [0]. Slot 1 of original's list A still refers to list D, [24, 27]. Both slot 0s still refer to list C, [18, 21, 30]." : "After backup[0].append(30): original refers to outer list A and backup to outer list B. Slot 0 of both refers to the one inner list C, now [18, 21, 30]; slot 1 of both refers to inner list D, [24, 27]."}>
        <Markers ids={ids} />
        <NameBox x={0} y={35} name="original" />
        <NameBox x={0} y={140} name="backup" />
        <Arrow ids={ids} d={curve(86, 50, 106, 52)} />
        <Arrow ids={ids} d={curve(86, 155, 106, 157)} />
        {outer(108, 20, "A")}{outer(108, 125, "B")}
        <ListBox x={220} y={30} id="C" values={[18, 21, 30]} highlight={moved ? [] : [2]} />
        <ListBox x={220} y={130} id="D" values={[24, 27]} />
        {moved && <ListBox x={220} y={220} id="E" values={[0]} highlight={[0]} />}
        <Arrow ids={ids} d={curve(144, 39, 218, 46)} />
        <Arrow ids={ids} d={curve(144, 65, 218, 144)} />
        <Arrow ids={ids} d={curve(144, 144, 218, 56)} />
        <Arrow ids={ids} tone={moved ? "a" : "n"} d={moved ? curve(144, 170, 218, 240) : curve(144, 170, 218, 156)} />
      </Drawing></div>)}
  </div></figure>;
}

// Section 5 deeper: the parameter is another name for the caller's list.
export function AliasCallFigure() {
  const ids = useMarkers();
  const frame = (y, h, title, finished) => <g className={finished ? "pyf-frame is-finished" : "pyf-frame"}><rect x="0" y={y} width="160" height={h} rx="6" /><text className="pyf-t-s" x="10" y={y + 17}>{title}</text></g>;
  return <figure className="pyf-fig" data-pyf-figure="alias-call"><div className="pyf-panels">
    <div className="pyf-panel"><p className="pyf-state"><code>inside add_marker, after values.append(99)</code></p>
      <Drawing W={340} H={226} label="Inside add_marker after values.append(99): readings in the module frame and values in the add_marker frame both refer to one list, [18, 21, 99]. result is not assigned yet.">
        <Markers ids={ids} />
        {frame(4, 110, "module frame")}
        <NameBox x={12} y={32} name="readings" />
        <NameBox x={12} y={72} name="result" w={70} tone="d" /><text className="pyf-t-s pyf-t-dim" x="90" y="91">not yet</text>
        {frame(144, 76, "add_marker frame")}
        <NameBox x={12} y={176} name="values" w={70} />
        <ListBox x={206} y={40} id="A" values={[18, 21, 99]} highlight={[2]} />
        <Arrow ids={ids} d={curve(98, 47, 204, 58)} />
        <Arrow ids={ids} d={curve(84, 191, 204, 66)} />
      </Drawing></div>
    <div className="pyf-panel"><p className="pyf-state"><code>back in the caller, after result = add_marker(readings)</code></p>
      <Drawing W={340} H={226} label="Back in the caller: readings still refers to list A, [18, 21, 99]. result refers to the new list B, [0], which values was rebound to before the call returned. The add_marker frame is finished.">
        <Markers ids={ids} />
        {frame(4, 110, "module frame")}
        <NameBox x={12} y={32} name="readings" />
        <NameBox x={12} y={72} name="result" w={70} />
        {frame(144, 76, "add_marker frame: finished", true)}
        <NameBox x={12} y={176} name="values" w={70} tone="d" />
        <ListBox x={206} y={40} id="A" values={[18, 21, 99]} />
        <ListBox x={206} y={160} id="B" values={[0]} highlight={[0]} />
        <Arrow ids={ids} d={curve(98, 47, 204, 58)} />
        <Arrow ids={ids} tone="a" d={curve(84, 87, 204, 178)} />
        <Arrow ids={ids} tone="d" d={curve(84, 191, 204, 184)} />
      </Drawing></div>
  </div></figure>;
}

// Section 6: the two normal exits of a try statement, and the one that leaves the function.
export function TryFlowFigure() {
  const ids = useMarkers();
  const box = (x, y, w, h, small, code, active) => <g className={active ? "pyf-node is-active" : "pyf-node"}><rect x={x} y={y} width={w} height={h} rx="6" /><text className="pyf-t-s" x={x + 10} y={y + 18}>{small}</text><text x={x + 10} y={y + 38}>{code}</text></g>;
  return <figure className="pyf-fig" data-pyf-figure="try-flow">
    <Drawing W={340} H={262} label="try runs value = float(raw). If it raises ValueError, control goes to the except block, then to the next statement. If it completes, control goes to the else block, then to the next statement. Any other exception leaves the try statement and goes to the caller. For raw = 'twenty' the path is try, except, next statement.">
      <Markers ids={ids} />
      {box(40, 30, 200, 48, "try:", "value = float(raw)", true)}
      <Arrow ids={ids} tone="d" dashed d="M242,54 L336,54" />
      <text className="pyf-t-s" x="248" y="46">other errors</text><text className="pyf-t-s" x="248" y="72">to the caller</text>
      <Arrow ids={ids} tone="a" d="M80,78 L80,118" /><text className="pyf-t-s pyf-t-amber" x="86" y="104">raises ValueError</text>
      <Arrow ids={ids} d="M220,78 L220,118" /><text className="pyf-t-s" x="226" y="104">completes</text>
      {box(0, 120, 164, 48, "except ValueError:", "print(\"Invalid…\")", true)}
      {box(180, 120, 160, 48, "else:", "print(\"Parsed:\"…)", false)}
      <Arrow ids={ids} tone="a" d="M80,168 L80,208" />
      <Arrow ids={ids} d="M260,168 L260,208" />
      {box(40, 210, 260, 48, "next statement, either way", "print(\"Finished…\")", true)}
    </Drawing>
  </figure>;
}

// Section 7: a traceback lists the active calls, outermost first, with the error last.
export const tracebackText = `Traceback (most recent call last):
  File ".../report.py", line 15, in <module>
    main()
  File ".../report.py", line 5, in main
    result = summarize(raw)
             ^^^^^^^^^^^^^^
  File ".../readings.py", line 21, in summarize
    values = parse_readings(raw_values)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^
  File ".../readings.py", line 13, in parse_readings
    raise ValueError(f"invalid reading: {text!r}") from None
ValueError: invalid reading: 'bad'`;

export function TracebackStackFigure() {
  const ids = useMarkers();
  const frames = [["<module>", "report.py · line 15 · main()"], ["main()", "report.py · line 5 · summarize(raw)"], ["summarize(raw_values)", "readings.py · line 21"], ["parse_readings(raw_values)", "readings.py · line 13 · raise"]];
  return <figure className="pyf-fig" data-pyf-figure="traceback-stack">
    <Drawing W={340} H={356} label="A stack of four calls: the module calls main, main calls summarize, summarize calls parse_readings, which raises ValueError. The exception travels back up through every frame. The traceback lists the frames outermost first and ends with ValueError: invalid reading: 'bad', the line to read first.">
      <Markers ids={ids} />
      {frames.map(([fn, where], i) => {
        const y = 8 + i * 68;
        return <g key={fn}><g className={i === 3 ? "pyf-node is-active" : "pyf-node"}><rect x="0" y={y} width="290" height="46" rx="6" /><text x="10" y={y + 20}>{fn}</text><text className="pyf-t-s" x="10" y={y + 38}>{where}</text></g>
          {i < 3 && <><Arrow ids={ids} d={`M40,${y + 46} L40,${y + 66}`} /><text className="pyf-t-s" x="48" y={y + 61}>calls</text></>}</g>;
      })}
      <Arrow ids={ids} tone="a" d="M40,258 L40,290" /><text className="pyf-t-s pyf-t-amber" x="48" y="280">raises</text>
      <g className="pyf-node is-error"><rect x="0" y="292" width="340" height="56" rx="6" /><text x="10" y="314">ValueError: invalid reading: 'bad'</text><text className="pyf-t-s pyf-t-amber" x="10" y="338">last line of the traceback: read this first</text></g>
      <path className="pyf-ln pyf-ln--a" d="M290,235 L314,235 L314,31" />
      <Arrow ids={ids} tone="a" d="M314,31 L292,31" />
      <text className="pyf-t-s pyf-t-amber" transform="translate(334 222) rotate(-90)">exception travels back up</text>
    </Drawing>
    <pre className="pyf-console" aria-label="The traceback Python prints; folder paths shortened">{tracebackText}</pre>
  </figure>;
}

// Section 7: import binds a name in one module's namespace to an object made by another.
export function ModuleNamespaceFigure() {
  const ids = useMarkers();
  const [imported, setImported] = useState(false);
  const row = (y, name, value, tone) => <g><NameBox x={12} y={y} name={name} w={130} />{value && <text className={tone === "a" ? "pyf-t-amber" : tone ? "" : "pyf-t-s"} x="152" y={y + (tone ? 20 : 19)}>{value}</text>}</g>;
  return <figure className="pyf-fig" data-pyf-figure="module-namespaces">
    <Drawing W={340} H={372} label={`${imported ? "check_import.py imports report" : "report.py runs directly"}. The report module's __name__ is ${imported ? "'report'" : "'__main__'"}. Its name summarize and the readings module's name summarize both refer to one function object defined in readings.`}>
      <Markers ids={ids} />
      <g className="pyf-frame"><rect x="0" y="16" width="340" height="156" rx="6" /><text className="pyf-t-s" x="10" y="34">{imported ? "module report (imported by check_import.py)" : "module report (run directly)"}</text></g>
      {row(44, "__name__", imported ? "\"report\"" : "\"__main__\"", "a")}
      {row(84, "summarize")}
      {row(124, "main", "function")}
      <text className="pyf-t-s" x="12" y="196">from readings import summarize</text>
      <g className="pyf-frame"><rect x="0" y="214" width="340" height="150" rx="6" /><text className="pyf-t-s" x="10" y="232">module readings</text></g>
      {row(242, "__name__", "\"readings\"", "n")}
      {row(282, "parse_readings", "function")}
      {row(322, "summarize")}
      <g className="pyf-obj"><rect x="228" y="306" width="104" height="48" rx="8" /><text className="pyf-t-s" x="240" y="324">function</text><text x="240" y="344">summarize</text></g>
      <Arrow ids={ids} d={curve(144, 337, 226, 330)} />
      <Arrow ids={ids} tone="a" d="M144,99 C286,99 286,200 286,304" />
    </Drawing>
    <div className="pyf-row" role="group" aria-label="How the report module is loaded">
      <button type="button" aria-pressed={!imported} onClick={() => setImported(false)}>python report.py</button>
      <button type="button" aria-pressed={imported} onClick={() => setImported(true)}>python check_import.py</button>
    </div>
    <p className="pyf-live" role="status"><code>{"if __name__ == \"__main__\":"}</code> is {imported ? <><strong>False</strong>, so <code>main()</code> is not called and no report is printed.</> : <><strong>True</strong>, so <code>main()</code> runs and prints the report.</>}</p>
  </figure>;
}
