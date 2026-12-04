import { Arrow, Drawing, Markers, useMarkers } from "./TestingFigures.jsx";

// Section 3: one chain of components, and the part of it each kind of test exercises.
const parts = [
  ["readings.txt", "a real file on disk"],
  ['open(…, encoding="utf-8")', "path, open, decode, read lines"],
  ["float(line)", "skip blanks, convert each line"],
  ["sum / len → 21.0", "the calculation"],
  ["print(...)", "the report a user sees"],
];
const top = i => 20 + i * 62;

function Bracket({ x, from, to, label, tone = "n", dashed = false }) {
  const y1 = top(from), y2 = top(to) + 44;
  return <g>
    <path className={`tdd-ln tdd-ln--${tone}${dashed ? " tdd-dash" : ""}`} d={`M${x + 8},${y1} L${x},${y1} L${x},${y2} L${x + 8},${y2}`} />
    <text className={`tdd-t-s${tone === "a" ? " tdd-t-amber" : ""}`} transform={`translate(${x - 5} ${(y1 + y2) / 2}) rotate(-90)`} textAnchor="middle">{label}</text>
  </g>;
}

export function TestingBoundaryFigure() {
  const ids = useMarkers();
  return <figure className="tdd-fig" data-tdd-figure="test-boundary">
    <Drawing W={340} H={330} label="One chain of components from top to bottom: the file readings.txt on disk, opening and decoding it as UTF-8, converting each line with float, the mean calculation giving 21.0, and the printed report. The unit test with a Mock covers only the conversion and the calculation; the Mock stands in for the file and the reader. The integration test covers the real file, the reader and the conversion. An end-to-end test covers the whole chain.">
      <Markers ids={ids} />
      {parts.map(([code, note], i) => <g key={code}>
        <g className="tdd-box"><rect x="100" y={top(i)} width="240" height="44" rx="5" /></g>
        <text x="110" y={top(i) + 19}>{code}</text>
        <text className="tdd-t-s" x="110" y={top(i) + 36}>{note}</text>
        {i < parts.length - 1 && <Arrow ids={ids} d={`M220,${top(i) + 44} L220,${top(i + 1) - 1}`} />}
      </g>)}
      <Bracket x={86} from={0} to={1} label="Mock here" tone="a" dashed />
      <Bracket x={86} from={2} to={3} label="unit test" tone="a" />
      <Bracket x={56} from={0} to={2} label="integration test" />
      <Bracket x={26} from={0} to={4} label="end-to-end test" />
    </Drawing>
  </figure>;
}
