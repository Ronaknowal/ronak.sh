import { squareVertices, squareGroup, rotationGroup, composeSquare, inverseSquare, squarePermutation, moveSquareData, leftCosets, vertexImage, orbitState, permutationCycles, squareMatrix, permutationMatrix, matrixProduct, applyMatrix, averageSquareMap, rawSquareWeights, equivarianceState, modularState } from "../../data/abstract-algebra-models.js";
import { Figure, Square, Panel, Compare, PermutationWires, Route, Table, SrTable, MatrixGrid, VectorColumn, CommutingRoutes, Products, Blocks, SegmentGeometry, MapRows, MoveGraph, MiniStates, Canvas, Text, Arrow, AddressNode, colour, letters, names, vector, num } from "./AbstractAlgebraDrawings.jsx";
import "./abstract-algebra-figures.css";
const groupNames = (members) => members.map((g) => names[g]).join(", ");
const cosets = (H) => leftCosets(H).map((row) => row.members);
const path = (start, moves) => [start, ...moves.map((_, i) => moves.slice(0, i + 1).reduce((values, g) => moveSquareData(g, values), start))];
const pairClass = (i, j) => i === j ? 0 : (j - i + 4) % 4 === 2 ? 2 : 1;
const relationTone = (i, j) => ["blue", "gold", "rose"][pairClass(i, j)];
const frac = (value) => {
  for (const d of [1, 2, 4, 8, 16]) {
    const n = value * d;
    if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? num(Math.round(n)) : `${num(Math.round(n))}/${d}`;
  }
  return num(value);
};
const Ps = () => <>P<sub>s</sub></>;
function SquareLayersFigure() {
  return <Figure job="G01" title="Locations, position addresses and attached labels" caption="The number inside each circle is a fixed address. In a square, the circle's fill and the letter beside it show the object sitting at that address. In the arrow diagram the plain circles are addresses and each arrow carries its object's colour."><Compare><Panel title="Before: A at position 0"><Square values={letters} coordinate selected={0} label="Square before the move; x and y axes through the centre" /></Panel><Panel title="The quarter-turn r"><PermutationWires g={1} label="r sends every position i to i+1" /></Panel><Panel title="After r: A at position 1"><Square map={1} selected={1} label="Square after r" /></Panel></Compare></Figure>;
}
function GeometryPreservationFigure() {
  return <Figure job="G02" title="A bijection can change a distance"><Compare><Panel title="Original diagonal 0–2"><SegmentGeometry from={squareVertices[0]} to={squareVertices[2]} label="Original diagonal 0–2" /></Panel><Panel title="After the quarter-turn: 1–3"><SegmentGeometry from={squareVertices[1]} to={squareVertices[3]} label="Rotated diagonal 1–3" /></Panel><Panel title="After swapping 0 and 1: 1–2"><SegmentGeometry from={squareVertices[1]} to={squareVertices[2]} label="Swapped pair becomes an edge" tone="rose" /></Panel></Compare></Figure>;
}
function EightSquareMapsFigure() {
  return <Figure job="G03" title="Eight complete destination rules"><div className="aa-state-grid aa-tight-grid">{squareGroup.map((g) => <Panel key={g} title={names[g]}><Square map={g} label={`${names[g]} applied to all four labels`} /></Panel>)}</div><SrTable label="All four destinations for every move" headers={["Move", "0 goes to", "1 goes to", "2 goes to", "3 goes to"]} rows={squareGroup.map((g) => [names[g], ...squarePermutation(g)])} /></Figure>;
}
function EncodedSquareRuleFigure() {
  return <Figure job="G04" title="Reflect, reduce and turn one addressed input"><Route states={path(letters, [4, 1])} moves={["s: i → −i", "r: i → i+1"]} label="Full rs route, tracking the label that starts at position 1" tracked={1} /><Table label="Integer intermediates and residues for position 1" headers={["Step", "Integer", "Residue mod 4"]} rows={[["Start", 1, 1], ["Reflect", -1, 3], ["Add one turn", 4, 0]]} /></Figure>;
}
function InverseWordFigure() {
  return <Figure job="G06" title="Undo the last move first"><Route states={path(letters, [4, 1, 3, 4])} moves={["s", "r", "r⁻\xB9", "s⁻\xB9 = s"]} label="Forward word rs followed by its reversed inverse word, tracking the label B that starts at 1" tracked={1} /><SrTable label="Tracked position" headers={["Move just applied", "Position of B"]} rows={[["Start", 1], ["s", 3], ["r", 0], ["r⁻\xB9", 3], ["s", 1]]} /></Figure>;
}
function ClosedOperationFigure() {
  return <Figure job="G07" title="Where does a product land?"><Compare><Panel title="All of D4"><Blocks blocks={[squareGroup]} label="The eight allowed moves" /><p className="aa-small">r ∘ s = rs, inside D4</p></Panel><Panel title={<>The proposed set {"{"}e, r{"}"}</>}><Blocks blocks={[[0, 1]]} label="Only e and r allowed" /><Square map={2} label="rr gives r², a half-turn" /><p className="aa-small aa-error">r ∘ r = r², outside the set</p></Panel></Compare></Figure>;
}
function AssociativityBrackets() {
  return <Canvas label="Three moves applied in the order k, h, g. A bracket above joins h and g into gh; a bracket below joins k and h into hk." height={104} maxWidth={320}>{({ width }) => {
    const xs = [0, 1, 2, 3].map((i) => 18 + i * (width - 36) / 3), y = 55, mid = (i) => (xs[i] + xs[i + 1]) / 2;
    return <>{xs.map((x, i) => <circle key={i} cx={x} cy={y} r={6} className="aa-node white" />)}
      {["k", "h", "g"].map((name, i) => <g key={name}><Arrow x1={xs[i] + 9} y1={y} x2={xs[i + 1] - 9} y2={y} tone="gold" label={`apply ${name}`} /><Text x={mid(i)} y={y - 8}>{name}</Text></g>)}
      <path d={`M${mid(1) - 20},32V26H${mid(2) + 20}V32`} className="aa-stroke blue" /><Text x={(mid(1) + mid(2)) / 2} y={18} tone="blue">gh</Text>
      <path d={`M${mid(0) - 20},70V76H${mid(1) + 20}V70`} className="aa-stroke rose" /><Text x={(mid(0) + mid(1)) / 2} y={96} tone="rose">hk</Text></>;
  }}</Canvas>;
}
function AssociativePathFigure() {
  return <Figure job="G08" title="Parentheses preserve the same three operations" caption="Blue bracket: (gh)k, where h then g count as one move. Rose bracket: g(hk), where k then h count as one move."><Route states={path(letters, [1, 4, 1])} moves={["k = r", "h = s", "g = r"]} label="The three moves k=r, h=s, g=r applied in order" /><AssociativityBrackets /></Figure>;
}
function IdentityAndInverseFigure() {
  return <Figure job="G09" title="Identity keeps all labels; an inverse returns all labels"><Compare stack><Panel title="e on either side of r"><Route states={path(letters, [0, 1, 0])} moves={["e", "r", "e"]} label="Identity leaves the r result unchanged" /></Panel><Panel title="r, then r⁻¹"><Route states={path(letters, [1, 3])} moves={["r", "r⁻\xB9"]} label="r followed by its inverse" /></Panel><Panel title="r⁻¹, then r"><Route states={path(letters, [3, 1])} moves={["r⁻\xB9", "r"]} label="Inverse followed by r" /></Panel></Compare></Figure>;
}
function CancellationFigure() {
  return <Figure job="G10" title="Undoing recovers an input; merging destroys that information"><Compare><Panel title="r, then r⁻¹ = r³"><PermutationWires g={1} values={[0, 1, 2, 3]} label="r moves the values 0 to 3" /><PermutationWires g={3} values={[3, 0, 1, 2]} label="r³ returns every value home" /></Panel><Panel title="Squaring merges −1 and 1"><MapRows inputs={[-1, 1]} outputs={[1, 1]} label="Distinct inputs merged by squaring" /></Panel></Compare></Figure>;
}
function FailedGroupContractsFigure() {
  return <Figure job="G11" title="Locate the missing guarantee in a real operation"><Compare><Panel title={<>Closure fails in {"{"}e, r{"}"}</>}><Blocks blocks={[[0, 1]]} label="Only e and r" /><Square map={2} label="r r gives r², outside the set" /></Panel><Panel title="Inverse of 2 is not an integer"><Products weights={[0.5]} values={[2]} unit="" label="2 times one half gives 1" /></Panel><Panel title="Clipping merges inputs"><MapRows inputs={[-2, -1, 0, 1]} outputs={[0, 0, 0, 1]} label="Clipping negative values to zero" /></Panel></Compare></Figure>;
}
function GeneratedRotationFigure() {
  return <Figure job="G12" title="Repeating one generator reaches four distinct moves"><Compare><Panel title="Repeated r"><MoveGraph labels={rotationGroup.map((g) => names[g])} edges={rotationGroup.map((g) => ({ from: g, to: composeSquare(1, g), move: "r", tone: "blue" }))} label="Generated rotation cycle e, r, r², r³" /></Panel><Panel title="Adding s reaches the reflections"><Blocks blocks={[rotationGroup, squareGroup.filter((g) => g >= 4)]} label="Rotations and the four reflected moves" /></Panel></Compare></Figure>;
}
function OrderAndIsomorphismFigure() {
  return <Figure job="G13" title="First return distinguishes two four-element groups"><Compare><Panel title="C4: powers of r"><MoveGraph labels={rotationGroup.map((g) => names[g])} edges={rotationGroup.map((g) => ({ from: g, to: (g + 1) % 4, move: "r" }))} label="Order-four element in C4" /></Panel><Panel title="C2×C2: add (1,0) modulo 2"><MoveGraph labels={["00", "10", "01", "11"]} edges={[{ from: 0, to: 1, move: "+10" }, { from: 1, to: 0, move: "+10" }, { from: 2, to: 3, move: "+10" }, { from: 3, to: 2, move: "+10" }]} label="Order-two translation in C2×C2" /></Panel></Compare></Figure>;
}
function SubgroupTestFigure() {
  return <Figure job="G14" title="The one product supplies identity, inverses and ordinary products"><Blocks blocks={[rotationGroup]} label="Concrete nonempty H = C4" /><Compare stack><Panel title="a = b = r: a b⁻¹ = e"><Route states={path(letters, [3, 1])} moves={["b⁻\xB9 = r⁻\xB9", "a = r"]} label="a times b inverse gives the identity" /></Panel><Panel title="a = e, b = r: e b⁻¹ = r⁻¹"><Route states={path(letters, [3, 0])} moves={["b⁻\xB9 = r⁻\xB9", "a = e"]} label="Identity as first input obtains the inverse" /></Panel><Panel title="a = r², second input r⁻¹: ab = r³"><Route states={path(letters, [1, 2])} moves={["(r⁻\xB9)⁻\xB9 = r", "a = r\xB2"]} label="Using the known inverse obtains the ordinary product" /></Panel></Compare></Figure>;
}
function LeftCosetFigure() {
  const H = [0, 4];
  return <Figure job="G15" title="Translate every subgroup member"><Blocks blocks={cosets(H)} titles={["eH", "rH", "r²H", "r³H"]} label="All four left cosets of H = {e, s}" /><Table label="Translating H by r and back" headers={["h in H", "rh", "r⁻\xB9(rh)"]} rows={H.map((h) => [names[h], names[composeSquare(1, h)], names[composeSquare(3, composeSquare(1, h))]])} /></Figure>;
}
function CosetPartitionProofFigure() {
  return <Figure job="G16" title="A shared member forces the whole cosets to agree"><Compare><Panel title="rH"><Blocks blocks={[cosets([0, 4])[1]]} label="rH" /><Table label="All rH members" headers={["h", "rh"]} rows={[0, 4].map((h) => [names[h], names[composeSquare(1, h)]])} /></Panel><Panel title="(rs)H"><Blocks blocks={[[composeSquare(5, 0), composeSquare(5, 4)]]} label="rs H" /><Table label="All (rs)H members" headers={["h", "(rs)h"]} rows={[0, 4].map((h) => [names[h], names[composeSquare(5, h)]])} /></Panel></Compare></Figure>;
}
function FiniteLagrangeFigure() {
  return <Figure job="G17" title="Count whole equal-sized blocks"><Compare><Panel title="H = {e, s}: 4 × 2 = 8"><Blocks blocks={cosets([0, 4])} label="Four cosets of e, s" /></Panel><Panel title="H = C4: 2 × 4 = 8"><Blocks blocks={cosets(rotationGroup)} label="Two cosets of the rotations" /></Panel></Compare></Figure>;
}
function GroupActionFigure() {
  const opposite = orbitState([1, 0, 1, 0]);
  return <Figure job="G18" title="Transformation nodes and configuration nodes are different sets" caption="In the two “Eight moves” graphs each node is a move, with an arrow g → rg (blue) or g → sg (rose). In “Two colourings, the same r and s” each node is a colouring; r exchanges them and s loops at each. In small squares, a hollow circle is colour 0 and a filled amber circle is colour 1."><Compare>{[1, 4].map((generator) => <Panel key={generator} title={`Eight moves, arrows for ${names[generator]}`}><MoveGraph labels={names} edges={squareGroup.map((g) => ({ from: g, to: composeSquare(generator, g), move: names[generator], tone: generator === 1 ? "blue" : "rose" }))} label={`Cayley graph for generator ${names[generator]}: g to ${names[generator]}g`} /></Panel>)}<Panel title="Two colourings, the same r and s"><MiniStates states={opposite.states.map((row) => row.colors)} captions={["x0", "x1"]} label="The two opposite-mark colourings" /><MoveGraph labels={["x0", "x1"]} edges={[{ from: 0, to: 1, move: "r", tone: "blue" }, { from: 1, to: 0, move: "r", tone: "blue" }, { from: 0, to: 0, move: "s", tone: "rose" }, { from: 1, to: 1, move: "s", tone: "rose" }]} label="Action on the two opposite patterns" /></Panel></Compare></Figure>;
}
function ActionInputsFigure() {
  const x = [1, 0, 0, 0];
  return <Figure job="G19" title="One input is a move; the other is a configuration"><Compare><Panel title="Move r ∈ G"><PermutationWires g={1} label="The move r" /></Panel><Panel title="State x ∈ X"><Square values={x} painted label="One mark at position 0" /></Panel><Panel title="State r·x ∈ X"><Square values={moveSquareData(1, x)} painted label="The mark after r" /></Panel></Compare></Figure>;
}
function ActionLawFigure() {
  const x = [1, 0, 0, 0], h = 4, g = 1;
  return <Figure job="G20" title="Two actions agree with their product action"><Compare stack><Panel title="h = s, then g = r"><Route states={path(x, [h, g])} moves={["h = s", "g = r"]} painted label="Two successive actions on a one-mark colouring" /></Panel><Panel title="The product gh = rs at once"><Route states={path(x, [composeSquare(g, h)])} moves={["gh = rs"]} painted label="One product action" /></Panel></Compare><SrTable label="Both routes give the same value at every address" headers={["Address", "g\xB7(h\xB7x)", "(gh)\xB7x"]} rows={moveSquareData(composeSquare(g, h), x).map((value, i) => [i, value, moveSquareData(g, moveSquareData(h, x))[i]])} /></Figure>;
}
function FourOrbitExamplesFigure() {
  const patterns = [[1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1]];
  return <Figure job="G21" title="Reachable states and fixing moves have different counts"><div className="aa-orbits"><div><p>Vertex 0 reaches 4 positions</p><MoveGraph labels={["0", "1", "2", "3"]} edges={[0, 1, 2, 3].map((i) => ({ from: i, to: (i + 1) % 4, move: "r" }))} label="Vertex orbit under quarter-turns" /></div>{patterns.map((x, i) => {
    const state = orbitState(x);
    return <div key={i}><p>{["One mark", "Opposite marks", "Constant"][i]}: {state.orbitSize} reached, {state.stabilizer.length} fixing</p><MiniStates states={state.states.map((row) => row.colors)} label={`Orbit of ${vector(x)}`} /><p className="aa-small">fixed by {groupNames(state.stabilizer)}</p></div>;
  })}</div></Figure>;
}
function StabilizerFigure() {
  const x = [1, 0, 1, 0], state = orbitState(x);
  return <Figure job="G22" title="Four moves fix this one state" caption="Each small square is g·x for x = (1,0,1,0). The amber frame and “=” mark the moves with g·x = x.">
    <MiniStates states={squareGroup.map((g) => moveSquareData(g, x))} captions={squareGroup.map((g) => `${names[g]} ${state.stabilizer.includes(g) ? "=" : "≠"}`)} highlight={(n) => state.stabilizer.includes(n)} label="The opposite-mark pattern after each of the eight moves" />
    <Blocks blocks={[state.stabilizer, squareGroup.filter((g) => !state.stabilizer.includes(g))]} titles={["fix x", "change x"]} label="Fixing and changing transformations" /></Figure>;
}
function CosetOrbitBijectionFigure() {
  const x = [1, 0, 1, 0], state = orbitState(x), blocks = leftCosets(state.stabilizer);
  return <Figure job="G23" title="A whole stabilizer coset has one configuration output"><Compare>{blocks.map((block, i) => <Panel key={i} title={`Coset ${i + 1} sends x to`}><div className="aa-compare tight"><Blocks blocks={[block.members]} label={`All representatives of stabilizer coset ${i + 1}`} /><Square values={moveSquareData(block.representative, x)} painted label={`Output of coset ${i + 1}`} /></div><SrTable label={`Every member of coset ${i + 1} has the same output`} headers={["g", "g\xB7x"]} rows={block.members.map((g) => [names[g], vector(moveSquareData(g, x))])} /></Panel>)}</Compare></Figure>;
}
function KernelVersusStabilizerFigure() {
  const x = [1, 0, 1, 0], basis = [1, 0, 0, 0];
  return <Figure job="G24" title="A fixing move can fail on another input"><Compare><Panel title="r² fixes (1,0,1,0)"><MiniStates states={[x, moveSquareData(2, x)]} captions={["x", "r²·x"]} label="Opposite pattern before and after r²" /></Panel><Panel title="r² moves (1,0,0,0)"><MiniStates states={[basis, moveSquareData(2, basis)]} captions={["y", "r²·y"]} label="One-mark pattern before and after r²" /></Panel></Compare><SrTable label="Which moves fix every one-mark input" headers={["Move", "Destinations of 0,1,2,3", "Fixes all four?"]} rows={squareGroup.map((g) => [names[g], vector(squarePermutation(g)), g === 0 ? "yes" : "no"])} /></Figure>;
}
const binaryStates = () => Array.from({ length: 16 }, (_, n) => [3, 2, 1, 0].map((bit) => n >> bit & 1));
function binaryClasses() {
  const unseen = new Set(binaryStates().map((x) => x.join(","))), classes = [];
  while (unseen.size) {
    const x = [...unseen][0].split(",").map(Number), states = orbitState(x).states.map((row) => row.colors);
    classes.push(states);
    states.forEach((row) => unseen.delete(row.join(",")));
  }
  return classes;
}
function BinaryColoringClassesFigure() {
  const classes = binaryClasses();
  return <Figure job="G25" title="Six orbits contain all sixteen binary states" caption="Hollow circle: colour 0. Filled amber circle: colour 1. Position 0 is the right corner and positions run counterclockwise."><div className="aa-orbits">{classes.map((states, i) => <div key={i}><p>{states.length} {states.length === 1 ? "state" : "states"}</p><MiniStates states={states} label={`Orbit ${i + 1}`} /></div>)}</div></Figure>;
}
function CycleSquare({ g }) {
  const cycles = permutationCycles(g), cycleOf = [0, 1, 2, 3].map((v) => cycles.findIndex((cycle) => cycle.includes(v)));
  return <Canvas label={`${names[g]} drawn as cycles on the square: ${cycles.map((cycle) => `(${cycle.join(" ")})`).join(" ")}`} height={150} maxWidth={170}>{({ width }) => {
    const cx = width / 2, cy = 75, R = 46, at = (i) => [cx + squareVertices[i][0] * R, cy - squareVertices[i][1] * R];
    return <><polygon className="aa-outline" points={[0, 1, 2, 3].map((i) => at(i).join(",")).join(" ")} />
      {[0, 1, 2, 3].map((i) => {
      const j = vertexImage(g, i), [x1, y1] = at(i), [x2, y2] = at(j);
      if (i === j) {
        const [dx, dy] = squareVertices[i], ox = x1 + dx * 16, oy = y1 - dy * 16;
        return <circle key={i} cx={ox} cy={oy} r={7} className={`aa-stroke ${colour(cycleOf[i])}`}><title>{`${i} stays at ${i}`}</title></circle>;
      }
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ux = mx - cx, uy = my - cy, len = Math.hypot(ux, uy);
      const nx = len > 1 ? ux / len : -(y2 - y1) / Math.hypot(x2 - x1, y2 - y1), ny = len > 1 ? uy / len : (x2 - x1) / Math.hypot(x2 - x1, y2 - y1);
      const control = [mx + nx * 16, my + ny * 16], a1 = Math.atan2(control[1] - y1, control[0] - x1), a2 = Math.atan2(y2 - control[1], x2 - control[0]);
      return <Arrow key={i} x1={x1 + 12 * Math.cos(a1)} y1={y1 + 12 * Math.sin(a1)} x2={x2 - 12 * Math.cos(a2)} y2={y2 - 12 * Math.sin(a2)} control={control} tone={colour(cycleOf[i])} label={`${i} goes to ${j}`} />;
    })}
      {[0, 1, 2, 3].map((i) => <AddressNode key={i} x={at(i)[0]} y={at(i)[1]} address={i} tone={colour(cycleOf[i])} />)}</>;
  }}</Canvas>;
}
function CycleColorConstraintsFigure() {
  return <Figure job="G26" title="Each full permutation cycle shares one color" caption="Arrows send each position to its image; a small ring marks a position that stays put. Positions with the same fill belong to the same cycle."><div className="aa-state-grid aa-tight-grid">{[0, 1, 2, 4].map((g) => {
    const cycles = permutationCycles(g);
    return <Panel key={g} title={`${names[g]}: ${cycles.length} ${cycles.length === 1 ? "cycle" : "cycles"}`}><CycleSquare g={g} /><p className="aa-small">{cycles.map((cycle) => `(${cycle.join(" ")})`).join(" ")}: q<sup>{cycles.length}</sup> fixed colourings</p></Panel>;
  })}</div></Figure>;
}
function BurnsideDoubleCountFigure() {
  const all = binaryStates(), sample = [all[0], [1, 0, 0, 0], [1, 0, 1, 0], all[15]], fix = (g, x) => moveSquareData(g, x).every((v, i) => v === x[i]), counts = squareGroup.map((g) => all.filter((x) => fix(g, x)).length);
  return <Figure job="G27" title="Count actual fixed move–state pairs by rows or columns" caption="A filled dot means the row's move fixes the column's colouring. The amber number ending each row counts fixed colourings among all sixteen."><Canvas label={`Fixed-pair incidence for four sample colourings ${sample.map(vector).join(", ")}; row counts over all sixteen colourings ${squareGroup.map((g) => `${names[g]} ${counts[g]}`).join(", ")}`} height={8 * 28 + 62} maxWidth={300}>{({ width }) => {
    const left = 40, colW = Math.max(22, Math.min(48, (width - left - 52) / 4)), x = (j) => left + (j + 0.5) * colW, y = (g) => 62 + g * 28, countX = width - 4;
    return <>{sample.map((state, j) => {
      const R = 9, at = (i) => [x(j) + squareVertices[i][0] * R, 24 - squareVertices[i][1] * R];
      return <g key={j}><polygon className="aa-outline" points={[0, 1, 2, 3].map((i) => at(i).join(",")).join(" ")} />{state.map((value, i) => <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={3.2} className={`aa-node ${colour(value)} ${value === 0 ? "hollow" : ""}`} />)}</g>;
    })}<Text x={countX} y={28} anchor="end" tone="muted small">of 16</Text>
      {squareGroup.map((g) => <g key={g}><Text x={left - 8} y={y(g) + 5} anchor="end">{names[g]}</Text>{sample.map((state, j) => <circle key={j} cx={x(j)} cy={y(g)} r={5} className={fix(g, state) ? "aa-node gold" : "aa-outline"} />)}<Text x={countX} y={y(g) + 5} anchor="end" tone="gold">{counts[g]}</Text></g>)}</>;
  }}</Canvas><SrTable label="Complete 8 by 16 fixed-pair relation" headers={["Move", ...all.map((x) => x.join("")), "Row count"]} rows={squareGroup.map((g) => [names[g], ...all.map((x) => Number(fix(g, x))), counts[g]])} /></Figure>;
}
function TernaryChiralityFigure() {
  const x = [0, 0, 1, 2], reflected = moveSquareData(4, x);
  return <Figure job="G29" title="Reflection reaches a state outside the rotation orbit" caption="Hollow circle: colour 0; amber: colour 1; rose with a dark dot: colour 2."><Compare><Panel title="The four rotations of (0,0,1,2)"><MiniStates states={rotationGroup.map((g) => moveSquareData(g, x))} captions={rotationGroup.map((g) => names[g])} label="Rotations of the ternary colouring" /></Panel><Panel title="Its reflection by s"><MiniStates states={[reflected]} captions={["s"]} highlight={() => true} label="The reflected colouring (0,2,1,0)" /></Panel></Compare></Figure>;
}
function NamedColorsFigure() {
  return <Figure job="G30" title="Moving positions never renames the colors"><Compare><Panel title="All 0 stays all 0"><PermutationWires g={1} values={[0, 0, 0, 0]} painted label="r on the all-0 colouring" /></Panel><Panel title="All 1 stays all 1"><PermutationWires g={1} values={[1, 1, 1, 1]} painted label="r on the all-1 colouring" /></Panel></Compare></Figure>;
}
const sign = (g) => g < 4 ? 1 : -1;
function HomomorphismSquareFigure() {
  return <Figure job="G31" title="Combining moves and combining signs reach the same result"><Compare><Panel title="Compose in D4: rs"><Route states={path(letters, [4, 1])} moves={["h = s", "g = r"]} label="Compose first: rs, a reflection" /><p className="aa-small">φ(rs) = −1</p></Panel><Panel title="Multiply the signs"><MapRows inputs={["+ +", "+ −", "− +", "− −"]} outputs={[1, -1, -1, 1]} label="Multiplication in the sign group" /><p className="aa-small">φ(r)φ(s) = (+1)(−1) = −1</p></Panel></Compare></Figure>;
}
function KernelImageFigure() {
  return <Figure job="G32" title="The identity fiber is the kernel; reached signs form the image"><Compare><Panel title="Each move to its sign"><MapRows inputs={names} outputs={squareGroup.map(sign)} label="Complete orientation homomorphism" inputName="Square move" outputName="Reached sign" /></Panel><Panel title="The two fibers"><Blocks blocks={[rotationGroup, squareGroup.filter((g) => g >= 4)]} titles={["to +1: kernel", "to −1"]} label="Identity fiber and the other fiber" /></Panel></Compare></Figure>;
}
function CosetCayleyGrid({ order, cosetsList, symbols, title, label, blockSize }) {
  const which = (g) => cosetsList.findIndex((members) => members.includes(g)), tones = ["blue", "rose", "pale", "on"];
  return <MatrixGrid title={title} label={label} values={order.map((g) => order.map((h) => symbols[which(composeSquare(g, h))]))} rowNames={order.map((g) => names[g])} colNames={order.map((g) => names[g])} fill={(i, j) => tones[which(composeSquare(order[i], order[j]))]} cell={24} blockSize={blockSize} />;
}
function OrientationQuotientFigure() {
  const rotations = [0, 1, 2, 3], reflections = [4, 5, 6, 7], H = [0, 4], Hcosets = cosets(H);
  return <Figure job="G33" title="Compose whole orientation classes" caption="Each cell is the product row × column (column first), shaded by the coset it lands in. White lines separate the input cosets.">
    <div className="aa-grids"><CosetCayleyGrid order={[...rotations, ...reflections]} cosetsList={[rotations, reflections]} symbols={["+", "−"]} blockSize={4} title="D4 ordered by the rotation cosets" label="Cayley table shaded by orientation: + rotation, − reflection" />
      <p className="aa-op">collapses to</p><MatrixGrid title="the sign table" label="Two-by-two quotient table" values={[["+", "−"], ["−", "+"]]} rowNames={["R", "F"]} colNames={["R", "F"]} fill={(i, j) => i === j ? "blue" : "rose"} cell={30} /></div>
    <div className="aa-grids"><CosetCayleyGrid order={[0, 4, 1, 5, 2, 6, 3, 7]} cosetsList={Hcosets} symbols={["a", "b", "c", "d"]} blockSize={2} title="D4 ordered by the cosets of H = {e, s}" label="Cayley table shaded by the cosets of e, s: a = H, b = rH, c = r²H, d = r³H" /><p className="aa-grid-note">a = H = {"{"}e, s{"}"}, b = rH, c = r²H, d = r³H. Some blocks mix two cosets.</p></div></Figure>;
}
function ConjugateSubgroupFigure() {
  const conjugate = (h) => composeSquare(1, composeSquare(h, 3));
  return <Figure job="G34" title="Undo the reference change, act, then restore it"><Route states={path(letters, [3, 4, 1])} moves={["r⁻\xB9", "s", "r"]} label="Conjugating s by r: r s r⁻¹" /><Compare><Panel title="Rotations stay rotations"><Blocks blocks={[rotationGroup, rotationGroup.map(conjugate).sort((a, b) => a - b)]} titles={["C4", "r C4 r⁻¹"]} label="Original and conjugated rotations" /></Panel><Panel title={<>{"{"}e, s{"}"} becomes {"{"}e, r²s{"}"}</>}><Blocks blocks={[[0, 4], [0, 6]]} titles={["H", "r H r⁻¹"]} label="Original e, s and conjugated e, r²s" /></Panel></Compare></Figure>;
}
function FailedCosetMultiplicationFigure() {
  return <Figure job="G35" title="Same input block, different product blocks"><Blocks blocks={[[0, 4]]} titles={["eH = sH"]} label="The unchanged first input coset" /><Compare stack><Panel title="Representative e: er = r, in rH"><div className="aa-compare tight"><Route states={path(letters, [1, 0])} moves={["r", "e"]} label="er = r route" /><Blocks blocks={[[1, 5]]} titles={["rH"]} label="Result rH = {r, rs}" /></div></Panel><Panel title="Representative s: sr = r³s, in r³H"><div className="aa-compare tight"><Route states={path(letters, [1, 4])} moves={["r", "s"]} label="sr = r³s route" /><Blocks blocks={[[3, 7]]} titles={["r³H"]} label="Result r³H = {r³, r³s}" /></div></Panel></Compare></Figure>;
}
function RepresentativeIndependenceFigure() {
  return <Figure job="G37" title="Conjugation moves the inner normal factor without commuting it"><Compare stack><Panel title="g n₁ h n₂ with g = r, n₁ = r, h = s, n₂ = r²"><Route states={path(letters, [2, 4, 1, 1])} moves={["n₂ = r\xB2", "h = s", "n₁ = r", "g = r"]} label="Original four-factor product" /></Panel><Panel title="g h (h⁻¹n₁h) n₂"><Route states={path(letters, [2, 3, 4, 1])} moves={["n₂ = r\xB2", "h⁻\xB9n₁h = r\xB3", "h = s", "g = r"]} label="Reordered product with the conjugated factor" /></Panel></Compare></Figure>;
}
function FirstIsomorphismFigure() {
  return <Figure job="G38" title="Each kernel coset names exactly one image element"><Compare><Panel title="Cosets of the kernel"><Blocks blocks={cosets(rotationGroup)} titles={["R", "F"]} label="Domain G/kerφ consists of complete cosets" /></Panel><Panel title="Coset to sign"><MapRows inputs={["R", "F"]} outputs={[1, -1]} label="Kernel coset to image bijection" inputName="Coset" outputName="Sign" /></Panel></Compare></Figure>;
}
function GeometricVectors({ vectors, label, extent = 1.4 }) {
  const tones = ["white", "gold", "blue", "rose"];
  return <Canvas label={`${label}. ${vectors.map((row) => `${row.name} = ${vector(row.values)}`).join("; ")}`} height={210} maxWidth={230}>{({ width }) => {
    const scale = Math.min((width - 60) / 2, 80) / extent, cx = width / 2, cy = 105;
    return <><line className="aa-axis" x1={cx - scale * extent - 6} x2={cx + scale * extent + 6} y1={cy} y2={cy} /><line className="aa-axis" x1={cx} x2={cx} y1={cy - scale * extent - 6} y2={cy + scale * extent + 6} />
      {vectors.map((row, i) => {
      const tx = cx + row.values[0] * scale, ty = cy - row.values[1] * scale, len = Math.hypot(row.values[0], row.values[1]) || 1, ux = row.values[0] / len, uy = -row.values[1] / len;
      const lx = tx + ux * 8 - uy * 13, ly = ty + uy * 8 + ux * 13;
      return <g key={i}><Arrow x1={cx} y1={cy} x2={tx} y2={ty} tone={tones[i]} label={`${row.name} = ${vector(row.values)}`} /><Text x={lx} y={ly + 5} tone={tones[i]}>{row.name}</Text></g>;
    })}</>;
  }}</Canvas>;
}
function TwoRepresentationsFigure() {
  const x = [1, 0.5], data = [1, 2, 4, 8];
  return <Figure job="G39" title="The same moves act on two different vector spaces"><Compare>{[1, 4].map((g) => <Panel key={g} title={`${names[g]} on a point: 2×2`}><div className="aa-compare tight"><GeometricVectors vectors={[{ name: "x", values: x }, { name: `${names[g]}x`, values: applyMatrix(squareMatrix(g), x) }]} label={`Geometric action of ${names[g]} on x = (1, 0.5)`} /><MatrixGrid values={squareMatrix(g)} rowNames={["x", "y"]} colNames={["x", "y"]} label={`Geometric 2 by 2 matrix for ${names[g]}`} title={g === 1 ? "R" : "S"} /></div></Panel>)}</Compare><Compare>{[1, 4].map((g) => <Panel key={g} title={`${names[g]} on four readings: 4×4`}><div className="aa-compare tight"><PermutationWires g={g} values={data} label={`${names[g]} moves the four readings`} /><MatrixGrid values={permutationMatrix(g)} fill={(i, j, v) => v === 1 ? "on" : ""} label={`4 by 4 permutation matrix for ${names[g]}`} title={g === 1 ? <>P<sub>r</sub></> : <Ps />} /></div></Panel>)}</Compare></Figure>;
}
function DataPullbackFigure() {
  return <Figure job="G40" title="Find the old source of each new destination" caption="In the grid, rows are new positions and columns old positions; an amber cell holds 1 and every other cell 0."><div className="aa-grids"><Square values={[1, 2, 4, 8]} label="Readings before r" /><PermutationWires g={1} values={[1, 2, 4, 8]} label="r pushes each reading to the next position" /><Square values={[8, 1, 2, 4]} label="Readings after r" /><MatrixGrid values={permutationMatrix(1)} fill={(i, j, v) => v === 1 ? "on" : ""} title={<>P<sub>r</sub>: row new, column old</>} label="Permutation matrix of r" /></div><SrTable label="Backward source lookup at every destination" headers={["j", "r⁻\xB9(j)", "Old value there", "New value at j"]} rows={[0, 1, 2, 3].map((j) => [j, vertexImage(3, j), [1, 2, 4, 8][vertexImage(3, j)], [8, 1, 2, 4][j]])} /></Figure>;
}
function sensorLabels(g = <>s</>) {
  const P = <>P<sub>{g}</sub></>;
  return { x: "x", top: P, topValue: <>{P}x</>, left: "W", right: "W", leftValue: "Wx", bottom: P, viaTop: <>W{P}x</>, viaLeft: <>{P}Wx</> };
}
function InvariantEquivariantRoutesFigure() {
  const state = equivarianceState();
  return <Figure job="G41" title="A vector transforms; a pooled scalar stays fixed"><CommutingRoutes x={state.values} top={state.transformedInput} left={state.mapped} viaTop={state.transformThenMap} viaLeft={state.mapThenTransform} labels={sensorLabels()} label="Tied W and the reflection s" /><p className="aa-small">Mean of Wx: {num(state.poolBefore)} V. Mean of WP<sub>s</sub>x: {num(state.poolAfter)} V.</p></Figure>;
}
function AllInputMatrixFigure() {
  const p = permutationMatrix(4), W = equivarianceState().matrix, left = matrixProduct(W, p), right = matrixProduct(p, W), basis = ["e₀", "e₁", "e₂", "e₃"];
  return <Figure job="G42" title="Every column tests one addressed basis input"><div className="aa-grids"><MatrixGrid values={left} colNames={basis} title={<>W<Ps /></>} label="Columns of W P_s: output on each basis input after reflecting first" /><p className="aa-op">=</p><MatrixGrid values={right} colNames={basis} title={<><Ps />W</>} label="Columns of P_s W: output on each basis input, reflected afterwards" /></div></Figure>;
}
function PointwiseNonlinearityFigure() {
  const x = [-1, 2, -3, 4], relu = (v) => v.map((value) => Math.max(0, value));
  return <Figure job="G43" title="Entrywise clipping commutes with permutations, but not every representation"><Compare stack><Panel title="Permute, then clip"><Route states={[x, moveSquareData(1, x), relu(moveSquareData(1, x))]} moves={[<>P<sub>r</sub></>, "clip"]} label="Permutation before clipping" /></Panel><Panel title="Clip, then permute"><Route states={[x, relu(x), moveSquareData(1, relu(x))]} moves={["clip", <>P<sub>r</sub></>]} label="Clipping before permutation" /></Panel></Compare><Panel title="Half-turn on the point x = (1, −1)"><GeometricVectors vectors={[{ name: "x", values: [1, -1] }, { name: "a", values: [0, 1] }, { name: "b", values: [-1, 0] }]} label="Half-turn counterexample" /><p className="aa-small">a = clip after the half-turn = (0, 1); b = half-turn after clipping = (−1, 0).</p></Panel></Figure>;
}
function RelationSquare() {
  return <Canvas label="Destination 0 receives its own reading with weight a, the readings at neighbours 1 and 3 with weight b, and the opposite reading at 2 with weight c" height={170} maxWidth={230}>{({ width }) => {
    const cx = width / 2 - 8, cy = 85, R = 56, at = (i) => [cx + squareVertices[i][0] * R, cy - squareVertices[i][1] * R], [x0, y0] = at(0);
    const neighbour = (i) => {
      const [x, y] = at(i), control = [(x + x0) / 2 * 0.62 + cx * 0.38, (y + y0) / 2 * 0.62 + cy * 0.38];
      const a1 = Math.atan2(control[1] - y, control[0] - x), a2 = Math.atan2(y0 - control[1], x0 - control[0]);
      return <Arrow x1={x + 12 * Math.cos(a1)} y1={y + 12 * Math.sin(a1)} x2={x0 - 12 * Math.cos(a2)} y2={y0 - 12 * Math.sin(a2)} control={control} tone="gold" label={`Neighbour ${i} to destination 0, weight b`} />;
    };
    return <><polygon className="aa-outline" points={[0, 1, 2, 3].map((i) => at(i).join(",")).join(" ")} />
      {neighbour(1)}{neighbour(3)}<Arrow x1={at(2)[0] + 12} y1={cy} x2={x0 - 12} y2={cy} tone="rose" label="Opposite 2 to destination 0, weight c" />
      <circle cx={x0} cy={y0} r={17} className="aa-stroke blue" />
      <Text x={x0 + 24} y={cy + 5} anchor="start" tone="blue">a</Text><Text x={cx - R * 0.45} y={cy - 9} tone="rose">c</Text>
      <Text x={(at(1)[0] + x0) / 2 + 12} y={(at(1)[1] + y0) / 2 - 8} tone="gold">b</Text><Text x={(at(3)[0] + x0) / 2 + 12} y={(at(3)[1] + y0) / 2 + 18} tone="gold">b</Text>
      {[0, 1, 2, 3].map((i) => <AddressNode key={i} x={at(i)[0]} y={at(i)[1]} address={i} />)}</>;
  }}</Canvas>;
}
function PairOrbitWeightsFigure() {
  const W = equivarianceState().matrix;
  return <Figure job="G44" title="Three relation orbits tie all sixteen ordered matrix cells" caption="Cell outlines mark the relation between destination row and source column: blue self (4 cells), gold neighbour (8), rose opposite (4). The outline colour is class membership, not the size of the weight."><div className="aa-grids"><RelationSquare /><MatrixGrid values={W} outline={relationTone} title="W with a = 2, b = 0.5, c = 0" label="All sixteen tied cells, rows destinations and columns sources" /></div><Products weights={W[0]} values={[1, 2, 4, 8]} label="Destination 0 combines all four readings" /></Figure>;
}
function RotationVersusSquareWeightsFigure() {
  const raw = [[1, 2, 3, 4], [4, 1, 2, 3], [3, 4, 1, 2], [2, 3, 4, 1]], state = equivarianceState([1, 2, 4, 8], "shift", 4);
  return <Figure job="G46" title="Reflection joins the two directed neighbor offsets" caption="In the grid “C4: four free offsets”, cell outlines show the four source offsets j − i: blue 0, gold +1, rose +2, pale +3. Under reflection the gold and pale offsets trade places."><div className="aa-grids"><MatrixGrid values={raw} outline={(i, j) => ["blue", "gold", "rose", "white"][(j - i + 4) % 4]} title="C4: four free offsets" label="Rotation-only weight pattern with four independent offsets" /><MatrixGrid values={permutationMatrix(1)} fill={(i, j, v) => v === 1 ? "on" : ""} title="the one-position shift" label="The one-position shift matrix" /></div><CommutingRoutes x={state.values} top={state.transformedInput} left={state.mapped} viaTop={state.transformThenMap} viaLeft={state.mapThenTransform} labels={sensorLabels()} label="The shift with the reflection s" /><MatrixGrid values={state.commutators[4].residual} fill={(i, j, v) => v !== 0 ? "rose" : ""} title={<>W<Ps /> − <Ps />W for the shift</>} label="Commutator of the shift with the reflection" /></Figure>;
}
function HiddenDefectBasisFigure() {
  const inputs = [[1, 1, 1, 1], [1, 2, 4, 8], [1, 0, 0, 0]];
  return <Figure job="G59" title="A constant input hides the defect that a basis input exposes" caption="For the one-position shift W and the reflection s. Gold column: transform then map. Dashed blue column: map then transform. Rose outlines mark disagreeing entries."><div className="aa-grids">{inputs.map((x, i) => {
    const state = equivarianceState(x, "shift", 4), differs = state.difference.map((value) => value !== 0);
    return <div key={i} className="aa-panel"><p className="aa-panel-title">{["constant input", "varied input", "basis input e₀"][i]}</p><div className="aa-compare tight"><VectorColumn values={x} title="x" indices /><VectorColumn values={state.transformThenMap} title={<>W<Ps />x</>} tone="gold" differs={differs} /><VectorColumn values={state.mapThenTransform} title={<><Ps />Wx</>} tone="blue" dashed differs={differs} /></div></div>;
  })}</div></Figure>;
}
function EightAlignedAveragesFigure() {
  const W = rawSquareWeights, x = [1, 2, 4, 8], after = moveSquareData(1, x), mapped = applyMatrix(W, after), back = moveSquareData(3, mapped);
  const terms = squareGroup.map((g) => matrixProduct(matrixProduct(permutationMatrix(inverseSquare(g)), W), permutationMatrix(g)));
  return <Figure job="G47" title="Transform, apply the raw map, and undo each of eight moves" caption="Small grids: lighter cells hold larger entries (2 to 16). Every outline marks a relation class: blue self, gold neighbour, rose opposite. The outlines sit in the same places in every summand.">
    <div className="aa-grids"><VectorColumn values={x} title="x" indices /><p className="aa-op">P<sub>r</sub> →</p><VectorColumn values={after} title={<>P<sub>r</sub>x</>} /><p className="aa-op">W →</p><VectorColumn values={mapped} title={<>WP<sub>r</sub>x</>} /><p className="aa-op">P<sub>r</sub><sup>−1</sup> →</p><VectorColumn values={back} title="g = r term on x" tone="gold" /></div>
    <div className="aa-grids aa-sum-row">{terms.map((term, g) => <div key={g} className="aa-sum-term">{g > 0 && <p className="aa-op">+</p>}<MatrixGrid values={term} showValues={false} cell={14} heat={[2, 16]} outline={relationTone} rowNames={false} colNames={false} title={<>g = {names[g]}</>} label={`Summand for ${names[g]}: entries ${term.flat().join(", ")}`} /></div>)}
      <div className="aa-sum-term"><p className="aa-op">÷ 8 =</p><MatrixGrid values={averageSquareMap(W)} format={frac} outline={relationTone} title="A" label="The average A: self 17/2, neighbour 35/4, opposite 33/4" /></div></div></Figure>;
}
function AveragingReindexFigure() {
  const h = 4, tied = equivarianceState().matrix;
  return <Figure job="G48" title="Right multiplication permutes the full eight-index sum"><Compare><Panel title="Each g to gs"><MapRows inputs={names} outputs={squareGroup.map((g) => names[composeSquare(g, h)])} label="Complete bijection g to gs" inputName="Old summand index g" outputName="New summand index gs" /></Panel><Panel title="A tied matrix averages to itself"><div className="aa-grids"><MatrixGrid values={tied} outline={relationTone} title="tied W" label="Tied W" /><p className="aa-op">→</p><MatrixGrid values={averageSquareMap(tied)} outline={relationTone} title="its average" label="Average of tied W" /></div></Panel></Compare></Figure>;
}
const subtract = (A, B) => A.map((row, i) => row.map((value, j) => value - B[i][j]));
const inner = (A, B) => A.reduce((sum, row, i) => sum + row.reduce((s, value, j) => s + value * B[i][j], 0), 0);
function FrobeniusProjectionFigure() {
  const A = averageSquareMap(rawSquareWeights), T = equivarianceState().matrix, R = subtract(rawSquareWeights, A), D = subtract(T, A), r = Math.sqrt(inner(R, R)), d = Math.sqrt(inner(D, D));
  return <Figure job="G49" title="Squared-entry distance decomposes into two perpendicular parts" caption="Leg lengths are drawn to scale from all sixteen entries; the corner mark at A is a right angle."><div className="aa-grids"><Canvas label="Right triangle with vertices W, A and T in matrix-entry space" height={220} maxWidth={240}>{({ width }) => {
    const scale = Math.min((width - 60) / d, 170 / r), x = 24, y = 196, ax = x + d * scale, wy = y - r * scale;
    return <><path d={`M${ax},${y}H${x}V${wy}Z`} className="aa-stroke gold" /><path d={`M${x + 10},${y}v-10h-10`} className="aa-stroke white" /><Text x={x - 10} y={y + 5} anchor="end">A</Text><Text x={ax + 8} y={y + 5} anchor="start">T</Text><Text x={x - 10} y={wy + 5} anchor="end">W</Text></>;
  }}</Canvas><Table label="Exact squared distances" headers={["Quantity", "Value"]} rows={[["‖W−A‖\xB2", inner(R, R)], ["‖T−A‖\xB2", inner(D, D)], ["⟨W−A, T−A⟩", inner(R, D)], ["‖W−T‖\xB2", inner(subtract(rawSquareWeights, T), subtract(rawSquareWeights, T))]]} /></div>
    <div className="aa-grids"><MatrixGrid values={R} format={frac} title="residual W − A" label="All sixteen residual entries" /><MatrixGrid values={D} format={frac} outline={relationTone} title="tied direction T − A" label="All sixteen tied direction entries" /></div></Figure>;
}
function CompleteSensorAuditFigure() {
  const raw = equivarianceState([1, 2, 4, 8], "raw", 4), avg = equivarianceState([1, 2, 4, 8], "averaged", 4);
  return <Figure job="G50" title="Complete before-and-after audit of the same raw operator"><div className="aa-grids"><MatrixGrid values={raw.matrix} title={`raw W, defect ${num(raw.allInputDefect)}`} label="Original sixteen weights" /><p className="aa-op">average →</p><MatrixGrid values={avg.matrix} format={frac} outline={relationTone} title={`A, defect ${num(avg.allInputDefect)}`} label="Averaged sixteen weights" /><VectorColumn values={[1, 2, 4, 8]} title="x" indices /><p className="aa-op">A →</p><VectorColumn values={avg.mapped.map((v) => v)} title="Ax (V)" tone="gold" /></div><SrTable label="Exact repaired output" headers={["Position", "Output V"]} rows={avg.mapped.map((v, i) => [i, frac(v)])} /></Figure>;
}
function TwoOperationRingFigure() {
  const I = [[1, 0], [0, 1]], Z = [[0, 0], [0, 0]];
  return <Figure job="G51" title="One set carries two different operations and identities"><Compare><Panel title="Integers: + and ×"><MapRows inputs={["2+3", "3+2", "2\xD73", "3\xD72"]} outputs={[5, 5, 6, 6]} label="Two operations on integers" /></Panel><Panel title="2×2 matrices: two identities"><div className="aa-grids"><MatrixGrid values={Z} title="0 for +" label="Additive zero" /><MatrixGrid values={I} title="I for ×" label="Multiplicative identity" /></div></Panel></Compare><Table label="Requirements under this lesson's ring convention" headers={["Operation", "Identity", "Requirement"]} rows={[["Addition", "0", "Abelian group"], ["Multiplication", "1", "Associative; inverses not required"], ["Both", "—", "Two distributive laws"], ["Field", "0≠1", "Every nonzero element has an inverse"]]} /></Figure>;
}
function DistributiveExpansionFigure() {
  const A = [[0, 1], [0, 0]], B = [[0, 0], [1, 0]], C = [[1, 0], [0, 1]], sum = (a, b) => a.map((row, i) => row.map((v, j) => v + b[i][j]));
  return <Figure job="G52" title="Distribute without exchanging the order of matrix factors"><div className="aa-grids"><MatrixGrid values={A} title="A" label="A" /><MatrixGrid values={B} title="B" label="B" /><MatrixGrid values={matrixProduct(A, B)} title="AB" label="AB" /><MatrixGrid values={matrixProduct(B, A)} title="BA" label="BA" /></div>
    <div className="aa-grids"><MatrixGrid values={matrixProduct(A, sum(B, C))} title="A(B+I)" label="A times B plus I" /><p className="aa-op">=</p><MatrixGrid values={matrixProduct(A, B)} title="AB" label="AB contribution" /><p className="aa-op">+</p><MatrixGrid values={A} title="AI" label="AI contribution" /></div></Figure>;
}
function ResidueRepresentativesFigure() {
  return <Figure job="G53" title="Replacing representatives preserves both output residues"><Compare><Panel title="Representatives modulo 6"><MapRows inputs={[-4, 2, 8, -3, 3, 9]} outputs={[2, 2, 2, 3, 3, 3]} label="Distinct integer representatives reach the same two residue classes" /></Panel><Panel title="Sums and products"><MapRows inputs={["2+3", "8+9", "2\xD73", "8\xD79"]} outputs={[5, 5, 0, 0]} label="Sum and product residues modulo 6" /></Panel></Compare><Table label="Whole integer changes before reduction" headers={["Operation", "Old", "New", "Difference", "Difference ÷ 6"]} rows={[["Addition", 5, 17, 12, 2], ["Multiplication", 6, 72, 66, 11]]} /></Figure>;
}
function UnitsAndZeroDivisorsFigure() {
  return <Figure job="G54" title="A nonunit merges inputs; a unit permutes them"><Compare>{[2, 5].map((a) => <Panel key={a} title={`Multiply by ${a} modulo 6`}><MapRows inputs={[0, 1, 2, 3, 4, 5]} outputs={modularState(6, a, 4).outputs} label={`Complete multiplication-by-${a} map modulo 6`} /></Panel>)}</Compare></Figure>;
}
function ModularDivisionFigure() {
  return <Figure job="G55" title="Read every preimage instead of deleting solutions by division"><Compare>{[5, 6, 8].map((m) => <Panel key={m} title={`2x = 4 modulo ${m}: x = ${modularState(m, 2, 4).solutions.join(" or ")}`}><MapRows inputs={Array.from({ length: m }, (_, i) => i)} outputs={modularState(m, 2, 4).outputs} label={`Every residue under multiplication by 2 modulo ${m}`} /></Panel>)}<Panel title={`3x = 4 modulo 8: x = ${modularState(8, 3, 4).solutions.join(" or ")}`}><MapRows inputs={Array.from({ length: 8 }, (_, i) => i)} outputs={modularState(8, 3, 4).outputs} label="Invertible multiplication by 3 modulo 8" /></Panel></Compare></Figure>;
}
function BezoutBackSubstitutionFigure() {
  return <Figure job="G56" title="The remainders yield an explicit inverse"><Canvas label="Common-scale segments: 8 cut into 3, 3 and 2; 3 cut into 2 and 1; 6 cut into 3 and 3" height={180} maxWidth={360}>{({ width }) => {
    const scale = (width - 30) / 8;
    return <>{[[3, 3, 2], [2, 1], [3, 3]].map((pieces, row) => {
      let used = 0;
      return <g key={row}>{pieces.map((value, i) => {
        const x = 15 + used * scale;
        used += value;
        return <g key={i}><rect x={x} y={20 + row * 54} width={value * scale} height={14} className={`aa-stroke ${["blue", "gold", "rose"][i]}`} /><Text x={x + value * scale / 2} y={54 + row * 54}>{value}</Text></g>;
      })}</g>;
    })}</>;
  }}</Canvas><Table label="Quotients, remainders and back substitution" headers={["Step", "Equation", "Meaning"]} rows={[[1, "8=2\xB73+2", "Remainder 2"], [2, "3=1\xB72+1", "Remainder 1"], [3, "1=3−2", "Substitute remainder 2"], [4, "1=3\xB73−8", "B\xE9zout coefficients 3, −1"], [5, "6=2\xB73+0", "gcd 3: no inverse of 3 modulo 6"]]} /></Figure>;
}
function PrimeFieldBoundaryFigure() {
  return <Figure job="G57" title="All nonzero residues modulo 5 have inverses"><Compare><Panel title="Each nonzero a to its inverse, modulo 5"><MapRows inputs={[1, 2, 3, 4]} outputs={[1, 3, 2, 4]} label="The complete inverse map modulo 5" /></Panel><Panel title="Multiply by 2, modulo 4"><MapRows inputs={[0, 1, 2, 3]} outputs={[0, 2, 0, 2]} label="Multiplication by 2 modulo 4" /></Panel></Compare></Figure>;
}
function SymPyConventionFigure() {
  return <Figure job="G58" title="Complete arrays make the library's product order explicit"><Table label="The generated permutation set as image arrays" headers={["Lesson move", "Images of 0,1,2,3"]} rows={squareGroup.map((g) => [names[g], vector(squarePermutation(g))])} /><Compare stack><Panel title="Lesson rs = SymPy s*r"><Route states={path(letters, [4, 1])} moves={["s", "r"]} tracked={1} label="The label at 1 follows 1, 3, 0" /></Panel><Panel title="Lesson sr = SymPy r*s"><Route states={path(letters, [1, 4])} moves={["r", "s"]} tracked={1} label="The label at 1 follows 1, 2, 2" /></Panel></Compare></Figure>;
}
function ContinuousRotationFigure() {
  const angle = Math.PI / 3, phi = Math.PI / 4, point = (t) => [Math.cos(t), Math.sin(t)], values = [point(0), point(angle), point(angle + phi)];
  return <Figure job="G60" title="Two continuous turns reach the same summed-angle endpoint" caption="Blue: start at 0°. Gold arc and arrow: θ = 60°. Rose arc and arrow: a further φ = 45°, ending at 105°."><Canvas label="Unit-circle endpoints at 0, 60 and 105 degrees" height={250} maxWidth={260}>{({ width }) => {
    const r = Math.min((width - 32) / 2, 100), cx = width / 2, cy = 125;
    return <><circle cx={cx} cy={cy} r={r} className="aa-outline" /><line x1={cx - r - 8} x2={cx + r + 8} y1={cy} y2={cy} className="aa-axis" /><line x1={cx} x2={cx} y1={cy - r - 8} y2={cy + r + 8} className="aa-axis" />{values.map((value, i) => <Arrow key={i} x1={cx} y1={cy} x2={cx + value[0] * r} y2={cy - value[1] * r} tone={["blue", "gold", "rose"][i]} label={`${[0, 60, 105][i]} degrees; endpoint ${vector(value)}`} />)}<path d={`M${cx + r * 0.7},${cy}A${r * 0.7},${r * 0.7} 0 0 0 ${cx + r * 0.7 * Math.cos(angle)},${cy - r * 0.7 * Math.sin(angle)}`} className="aa-stroke gold" /><path d={`M${cx + r * 0.85 * Math.cos(angle)},${cy - r * 0.85 * Math.sin(angle)}A${r * 0.85},${r * 0.85} 0 0 0 ${cx + r * 0.85 * Math.cos(angle + phi)},${cy - r * 0.85 * Math.sin(angle + phi)}`} className="aa-stroke rose" /></>;
  }}</Canvas></Figure>;
}
export {
  ActionInputsFigure,
  ActionLawFigure,
  AllInputMatrixFigure,
  AssociativePathFigure,
  AveragingReindexFigure,
  BezoutBackSubstitutionFigure,
  BinaryColoringClassesFigure,
  BurnsideDoubleCountFigure,
  CancellationFigure,
  ClosedOperationFigure,
  CompleteSensorAuditFigure,
  ConjugateSubgroupFigure,
  ContinuousRotationFigure,
  CosetOrbitBijectionFigure,
  CosetPartitionProofFigure,
  CycleColorConstraintsFigure,
  DataPullbackFigure,
  DistributiveExpansionFigure,
  EightAlignedAveragesFigure,
  EightSquareMapsFigure,
  EncodedSquareRuleFigure,
  FailedCosetMultiplicationFigure,
  FailedGroupContractsFigure,
  FiniteLagrangeFigure,
  FirstIsomorphismFigure,
  FourOrbitExamplesFigure,
  FrobeniusProjectionFigure,
  GeneratedRotationFigure,
  GeometryPreservationFigure,
  GroupActionFigure,
  HiddenDefectBasisFigure,
  HomomorphismSquareFigure,
  IdentityAndInverseFigure,
  InvariantEquivariantRoutesFigure,
  InverseWordFigure,
  KernelImageFigure,
  KernelVersusStabilizerFigure,
  LeftCosetFigure,
  ModularDivisionFigure,
  NamedColorsFigure,
  OrderAndIsomorphismFigure,
  OrientationQuotientFigure,
  PairOrbitWeightsFigure,
  PointwiseNonlinearityFigure,
  PrimeFieldBoundaryFigure,
  RepresentativeIndependenceFigure,
  ResidueRepresentativesFigure,
  RotationVersusSquareWeightsFigure,
  SquareLayersFigure,
  StabilizerFigure,
  SubgroupTestFigure,
  SymPyConventionFigure,
  TernaryChiralityFigure,
  TwoOperationRingFigure,
  TwoRepresentationsFigure,
  UnitsAndZeroDivisorsFigure
};
