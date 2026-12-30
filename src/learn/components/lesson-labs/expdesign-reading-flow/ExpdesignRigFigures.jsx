import { Canvas, Figure, ink, L, T, Units } from './ExpdesignShared.jsx';
import { line, tone } from '../anatomy/palette.js';

/* Drawings of real things for the lesson Neuroscience Experimental Design, Pseudoreplication and
 * Statistical Power, added in the full drawing pass: the darts and the board of the opening story,
 * and the recorded trace with its threshold behind the counting trap.
 * Colour = arm, as on every drawing of the page: blue for the treated arm (new flights, coated
 * probe), amber for the other (old flights, bare probe); greys for everything else. */

const arm = { coated: ink.adapted, bare: ink.shared };
const f = v => (Math.round(v * 100) / 100).toString();
/** A small deterministic generator in [0, 1). */
const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const gauss = r => { const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

/* ------------------------------------------------------------ the dart and the board */

/** A steel-tip dart seen from the side, point to the left at (x, y), `len` units long. */
function Dart({ x, y, len, flight }) {
  const k = len / 150, X = v => x + v * k, Y = v => y + v * k;
  const knurl = Array.from({ length: 9 }, (_, i) => `M${f(X(34 + i * 4))} ${f(Y(-4.2))}L${f(X(36.5 + i * 4))} ${f(Y(4.2))}`).join('');
  return <Units><g>
    {/* the steel point */}
    <path d={`M${f(X(0))} ${f(Y(0))}L${f(X(30))} ${f(Y(-1.6))}L${f(X(30))} ${f(Y(1.6))}Z`} fill={tone.pale} stroke={tone.outline} {...line(0.7)} />
    {/* the barrel, tungsten, with its grip rings (knurling) */}
    <path d={`M${f(X(30))} ${f(Y(-3))}Q${f(X(32))} ${f(Y(-4.8))} ${f(X(38))} ${f(Y(-4.8))}L${f(X(70))} ${f(Y(-4.8))}Q${f(X(75))} ${f(Y(-4.8))} ${f(X(76))} ${f(Y(-2.4))}L${f(X(76))} ${f(Y(2.4))}Q${f(X(75))} ${f(Y(4.8))} ${f(X(70))} ${f(Y(4.8))}L${f(X(38))} ${f(Y(4.8))}Q${f(X(32))} ${f(Y(4.8))} ${f(X(30))} ${f(Y(3))}Z`} fill={tone.tract} stroke={tone.outline} {...line(0.8)} />
    <path d={knurl} fill="none" stroke={tone.faint} {...line(0.5)} />
    {/* the shaft, a thin stem */}
    <path d={`M${f(X(76))} ${f(Y(-1.8))}L${f(X(118))} ${f(Y(-1.4))}L${f(X(118))} ${f(Y(1.4))}L${f(X(76))} ${f(Y(1.8))}Z`} fill={tone.bone} stroke={tone.outline} {...line(0.7)} />
    {/* the flights: two of the four vanes stand above and below the shaft in a side view */}
    <path d={`M${f(X(104))} ${f(Y(-1.4))}L${f(X(118))} ${f(Y(-13))}L${f(X(150))} ${f(Y(-14))}L${f(X(146))} ${f(Y(-1.4))}Z`} fill={flight} fillOpacity={0.35} stroke={flight} {...line(1)} />
    <path d={`M${f(X(104))} ${f(Y(1.4))}L${f(X(118))} ${f(Y(13))}L${f(X(150))} ${f(Y(14))}L${f(X(146))} ${f(Y(1.4))}Z`} fill={flight} fillOpacity={0.35} stroke={flight} {...line(1)} />
  </g></Units>;
}
export const dartPoint = (name, x, y, len) => { const k = len / 150; return { point: [x + 8 * k, y], barrel: [x + 54 * k, y - 4.8 * k], shaft: [x + 92 * k, y - 1.6 * k], flights: [x + 134 * k, y - 13.6 * k] }[name]; };

/* Board radii in millimetres (a standard steel-tip board): bull, outer bull, treble ring, double ring. */
const BOARD = { bull: 6.35, outerBull: 15.9, trebleIn: 99, trebleOut: 107, doubleIn: 162, doubleOut: 170 };
/* Four players' aim points (mm from the bull, x right, y down) and their darts, 10 each [choice]. */
const PLAYERS = [
  { name: 'player 1', arm: 'coated', c: [-22, -18] },
  { name: 'player 2', arm: 'coated', c: [44, 46] },
  { name: 'player 3', arm: 'bare', c: [-52, 34] },
  { name: 'player 4', arm: 'bare', c: [18, -56] },
];
const THROWS = PLAYERS.map((p, i) => { const r = rng(31 + i); return Array.from({ length: 10 }, () => [p.c[0] + 17 * gauss(r), p.c[1] + 17 * gauss(r)]); });

export function DartsFigure() {
  return <Figure id="darts">
    <Canvas label="Two steel-tip darts seen from the side, each with its point, its barrel with grip rings, its shaft and its flights; the upper dart has the new flights (blue), the lower the old ones (amber). Below, the face of a dartboard with its bull, treble ring and double ring, and the darts of four players: players 1 and 2 throw with the new flights, players 3 and 4 with the old. Each player's darts land in a cloud around that player's own aim, marked with a cross, and one dart's distance from the bull is drawn as the measured outcome." max={300} height={E => 64 + 2 * 73 + 32}>
      {E => {
        const out = [], len = Math.min(150, E - 70), dx = 4, top = 28;
        // the darts and their parts
        out.push(<Dart key="d1" x={dx} y={top} len={len} flight={arm.coated} />);
        out.push(<Dart key="d2" x={dx} y={top + 22} len={len} flight={arm.bare} />);
        const names = [['point', 'point'], ['barrel', 'barrel'], ['shaft', 'shaft'], ['flights', 'flights']];
        const lx = { point: dx + 6, barrel: dx + 0.36 * len, shaft: dx + 0.6 * len, flights: dx + len + 6 };
        names.forEach(([key, word]) => {
          const [px, py] = dartPoint(key, dx, top, len);
          if (key === 'flights') { out.push(<L key={`k${key}`} plain c={ink.axis} sw={0.9} p={[[px + 4, py + 2], [lx.flights - 2, top - 2]]} />); out.push(<T key={key} x={lx.flights} y={top + 1} a="start" c={ink.muted}>{word}</T>); return; }
          out.push(<L key={`k${key}`} plain c={ink.axis} sw={0.9} p={[[px, py - 1], [px, 15]]} />);
          out.push(<T key={key} x={key === 'point' ? 2 : px} y={12} a={key === 'point' ? 'start' : 'middle'} c={ink.muted}>{word}</T>);
        });
        out.push(<T key="new" x={dx + len + 6} y={top + 13} a="start" c={arm.coated}>new</T>);
        out.push(<T key="old" x={dx + len + 6} y={top + 27} a="start" c={arm.bare}>old</T>);
        // the board
        const R = 70, k = R / BOARD.doubleOut, cx = 4 + R * 176 / 170, cy = 64 + R * 176 / 170, P = ([x, y]) => [cx + x * k, cy + y * k];
        const ring = r => Array.from({ length: 73 }, (_, i) => [cx + r * k * Math.cos(i * Math.PI / 36), cy + r * k * Math.sin(i * Math.PI / 36)]);
        const sector = (r0, r1, a0, a1) => { const pts = []; for (let i = 0; i <= 6; i += 1) { const a = a0 + (a1 - a0) * i / 6; pts.push([cx + r1 * k * Math.cos(a), cy + r1 * k * Math.sin(a)]); } for (let i = 6; i >= 0; i -= 1) { const a = a0 + (a1 - a0) * i / 6; pts.push([cx + r0 * k * Math.cos(a), cy + r0 * k * Math.sin(a)]); } return pts; };
        out.push(<L key="face" plain close c={tone.outline} fill={tone.tissue} o={1} sw={1} p={ring(BOARD.doubleOut + 6)} />);
        // twenty segments, alternately darker and lighter, as on a real board (here in greys)
        for (let s = 0; s < 20; s += 1) {
          const a0 = (s - 0.5) * Math.PI / 10 - Math.PI / 2, a1 = a0 + Math.PI / 10;
          out.push(<L key={`s${s}`} plain close c="none" fill={s % 2 ? tone.fluid : tone.white} o={1} sw={0} p={sector(BOARD.outerBull, BOARD.doubleOut, a0, a1)} />);
          out.push(<L key={`t${s}`} plain close c="none" fill={s % 2 ? tone.faint : tone.tract} o={1} sw={0} p={sector(BOARD.trebleIn, BOARD.trebleOut, a0, a1)} />);
          out.push(<L key={`u${s}`} plain close c="none" fill={s % 2 ? tone.faint : tone.tract} o={1} sw={0} p={sector(BOARD.doubleIn, BOARD.doubleOut, a0, a1)} />);
        }
        [BOARD.trebleIn, BOARD.trebleOut, BOARD.doubleIn, BOARD.doubleOut].forEach(r => out.push(<L key={`r${r}`} plain c={tone.faint} sw={0.7} p={ring(r)} />));
        out.push(<L key="ob" plain close c={tone.faint} fill={tone.white} o={1} sw={0.7} p={ring(BOARD.outerBull)} />);
        out.push(<L key="b" plain close c={tone.outline} fill={tone.pale} o={0.9} sw={0.7} p={ring(BOARD.bull)} />);
        // the darts of the four players and each player's own aim
        THROWS.forEach((pts, i) => pts.forEach(([x, y], j) => { const [px, py] = P([x, y]); out.push(<L key={`h${i}${j}`} plain close c={arm[PLAYERS[i].arm]} fill={arm[PLAYERS[i].arm]} o={1} sw={0.6} p={[[px - 1.8, py], [px, py - 1.8], [px + 1.8, py], [px, py + 1.8]]} />); }));
        // one dart's distance from the bull: the measured outcome
        const one = P(THROWS[1][0]);
        out.push(<L key="dist" plain c={ink.text} sw={1} dash="2 2" p={[[cx, cy], one]} />);
        const tx = cx + R * 176 / 170 + 8;
        PLAYERS.forEach((p, i) => {
          const [px, py] = P(p.c), d = Math.hypot(p.c[0], p.c[1]), ux = p.c[0] / d, uy = p.c[1] / d, rl = (BOARD.doubleOut + 24) * k;
          out.push(<L key={`x${i}`} plain c={ink.text} sw={1.4} p={[[px - 3, py - 3], [px + 3, py + 3]]} />);
          out.push(<L key={`y${i}`} plain c={ink.text} sw={1.4} p={[[px - 3, py + 3], [px + 3, py - 3]]} />);
          out.push(<L key={`l${i}`} plain c={ink.axis} sw={0.8} dash="1.5 2" p={[[px + ux * 4, py + uy * 4], [cx + ux * (rl - 6), cy + uy * (rl - 6)]]} />);
          out.push(<T key={`n${i}`} x={cx + ux * rl} y={cy + uy * rl + 3.5} c={arm[p.arm]} b>{String(i + 1)}</T>);
        });
        [['players 1, 2', 'new flights', arm.coated], ['players 3, 4', 'old flights', arm.bare]].forEach(([a, b2, c], i) => {
          out.push(<T key={`g${i}`} x={tx} y={90 + i * 30} a="start" c={c} b>{a}</T>);
          out.push(<T key={`h${i}`} x={tx} y={102 + i * 30} a="start" c={ink.muted}>{b2}</T>);
        });
        out.push(<T key="dl" x={4} y={cy + R * 176 / 170 + 13} a="start" c={ink.text}>- - distance from the bull, mm</T>);
        out.push(<T key="xl" x={4} y={cy + R * 176 / 170 + 26} a="start" c={ink.muted}>× a player’s own aim</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice that the darts come in four clouds, one per player, not in two: each player’s darts gather round that player’s own aim (the cross), and the new flights went to two of those clouds, not to forty darts. The board is drawn in the proportions of a standard steel-tip board, in greys instead of its usual colours; the players’ aims and their scatter are invented [choice], ten darts each of the 300.</p>
  </Figure>;
}

/* ------------------------------------------------------------ the trace and the threshold */

/* The same six cells fire once each, at the same times, near both probes [choice]: trough amplitudes in µV. */
const SPIKES = [{ t: 4, a: 124 }, { t: 10.5, a: 64 }, { t: 17, a: 92 }, { t: 23.5, a: 58 }, { t: 30, a: 148 }, { t: 36.5, a: 66 }];
const WINDOW = 41;
/** A filtered extracellular spike: a sharp negative trough and a slower, smaller positive return (t in ms from its start). */
const spikeShape = (t, a) => (t < 0 || t > 1.6 ? 0 : t < 0.35 ? -a * Math.sin(Math.PI * t / 0.7) : t < 0.6 ? -a * Math.cos(Math.PI * (t - 0.35) / 0.5) : 0.28 * a * Math.sin(Math.PI * (t - 0.6) / 1.0));
export const traceCounted = floor => SPIKES.filter(s => s.a > 6 * floor);

export function TraceFigure() {
  const rows = [{ name: 'bare probe', floor: 12, c: arm.bare, seed: 7 }, { name: 'coated probe', floor: 9, c: arm.coated, seed: 7 }];
  return <Figure id="trace">
    <Canvas label={`Two recorded traces of the same 41 milliseconds, after filtering, from the same six cells firing at the same moments. Upper, the bare probe: noise floor 12 microvolts, so the threshold, six times the floor, is at minus 72 microvolts; the spikes of 124, 92 and 148 microvolts cross it and are counted. Lower, the coated probe: the same spikes over a quieter noise floor of 9 microvolts, threshold minus 54 microvolts; now the spikes of 64, 58 and 66 microvolts cross too, and six are counted. No spike changed size.`} max={300} height={228}>
      {E => {
        const out = [], x0 = 4, x1 = E - 4, X = t => x0 + (x1 - x0) * t / WINDOW, hTrace = 52, scale = hTrace / 300;
        rows.forEach((r, i) => {
          const top = 4 + i * 106, mid = top + 30 + hTrace * 0.45, Y = v => mid - v * scale, rand = rng(r.seed + i * 13);
          out.push(<T key={`h${i}`} x={x0} y={top + 9} a="start" c={r.c} b>{`${r.name}, noise floor ${r.floor} µV`}</T>);
          out.push(<T key={`f${i}`} x={x0} y={top + 21} a="start" c={ink.warn}>{`threshold −${6 * r.floor} µV (6 × floor)`}</T>);
          // the trace: noise with SD = the floor, plus the six spikes
          const pts = [];
          let prev = 0;
          for (let n = 0; n <= WINDOW * 10; n += 1) {
            const t = n / 10;
            prev = 0.55 * prev + 0.835 * r.floor * gauss(rand);
            const v = prev + SPIKES.reduce((s, sp) => s + spikeShape(t - sp.t, sp.a), 0);
            pts.push([X(t), Y(v)]);
          }
          out.push(<L key={`tr${i}`} plain c={r.c} sw={0.9} p={pts} />);
          out.push(<L key={`th${i}`} plain c={ink.warn} sw={1.1} dash="4 3" p={[[x0, Y(-6 * r.floor)], [x1, Y(-6 * r.floor)]]} />);
          // a tick under each spike that crosses the line
          const yMark = Y(-185);
          SPIKES.forEach((sp, j) => {
            const counted = sp.a > 6 * r.floor, x = X(sp.t + 0.35);
            if (counted) out.push(<L key={`m${i}${j}`} plain close c={r.c} fill={r.c} o={1} sw={0.8} p={[[x, yMark - 4], [x - 3, yMark + 1.5], [x + 3, yMark + 1.5]]} />);
            out.push(<T key={`a${i}${j}`} x={x} y={yMark + 12} c={counted ? ink.text : ink.axis}>{String(sp.a)}</T>);
          });
        });
        out.push(<T key="k" x={x0} y={222} a="start" c={ink.muted}>▲ counted; numbers: spike size, µV</T>);
        return out;
      }}
    </Canvas>
    <p className="xdes-caption-note">Notice that the spikes are the same in both traces, at the same moments; only the noise under them is quieter on the coated probe, and the dashed line, six times the noise floor, moves up with it. Spike sizes, timing and noise are invented for the drawing [choice]; the rule of six times the floor is the one of the lesson linked in the text.</p>
  </Figure>;
}
