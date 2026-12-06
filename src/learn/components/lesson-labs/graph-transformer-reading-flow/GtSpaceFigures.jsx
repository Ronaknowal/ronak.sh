import { Arrow, C, Canvas, Cells, Figure, L, Op, R, T, ink } from './GtShared.jsx';

/* Static drawings about points, directions and forces: sections 5 to 9. */

/** A bent molecule: one large atom and two small ones. `angle` is in degrees. */
function Molecule({ x, y, angle = 0, arrow = false, atoms = true }) {
  const t = angle * Math.PI / 180, at = (u, v) => [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)];
  const big = at(0, 0), a = at(-20, 17), b = at(20, 17);
  return <g>
    {atoms && <><L plain sw={2} p={[big, a]} /><L plain sw={2} p={[big, b]} /><C x={a[0]} y={a[1]} r={5} c={ink.input} /><C x={b[0]} y={b[1]} r={5} c={ink.input} /><C x={big[0]} y={big[1]} r={8} c={ink.input} /></>}
    {arrow && <Arrow c={ink.computed} sw={3} head={9} p={[at(0, 2), at(0, 36)]} />}
  </g>;
}
export function SymmetryFigure() {
  return <Figure id="gt-symmetry">
    <Canvas label="A square of four pictures. From the molecule, rotate and then predict, or predict and then rotate: both ways reach the same rotated arrow. Beside it, the energy prediction is the same for both molecules" max={500} height={E => (E >= 480 ? 224 : 440)}>
      {E => { const wide = E >= 480, x = wide ? 0 : (E - 236) / 2, x2 = wide ? E - 236 : x, y2 = wide ? 0 : 226; return <g>
        {[[x, 0, true], [x2, y2, false]].map(([dx, dy, vector]) => <g key={String(vector)}>
          <T x={dx + 118} y={dy + 12} c={ink.text}>{vector ? 'a direction: it turns along' : 'an energy: it stays the same'}</T>
          <Molecule x={dx + 34} y={dy + 46} /><Molecule x={dx + 210} y={dy + 56} angle={90} />
          <L p={[[dx + 72, dy + 56], [dx + 168, dy + 56]]} /><T x={dx + 118} y={dy + 49} c={ink.text}>rotate</T>
          {vector ? <>
            <L c={ink.param} p={[[dx + 34, dy + 92], [dx + 34, dy + 148]]} /><T x={dx + 42} y={dy + 123} a="start" c={ink.param}>predict</T>
            <L c={ink.param} p={[[dx + 202, dy + 92], [dx + 202, dy + 148]]} /><T x={dx + 194} y={dy + 123} a="end" c={ink.param}>predict</T>
            <Molecule x={dx + 34} y={dy + 158} arrow atoms={false} /><Molecule x={dx + 220} y={dy + 176} angle={90} arrow atoms={false} />
            <L p={[[dx + 62, dy + 176], [dx + 174, dy + 176]]} /><T x={dx + 118} y={dy + 169} c={ink.text}>rotate</T></> : <>
            <L c={ink.param} p={[[dx + 34, dy + 92], [dx + 84, dy + 154]]} /><T x={dx + 52} y={dy + 140} a="end" c={ink.param}>predict</T>
            <L c={ink.param} p={[[dx + 202, dy + 92], [dx + 152, dy + 154]]} /><T x={dx + 184} y={dy + 140} a="start" c={ink.param}>predict</T>
            <R x={dx + 88} y={dy + 160} w={60} h={24} c={ink.computed} /><R x={dx + 88} y={dy + 160} w={38} h={24} c={ink.computed} fill={ink.computed} o={0.5} /><T x={dx + 118} y={dy + 202} c={ink.computed}>one energy</T></>}
        </g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

export function PixelFigure() {
  return <Figure id="gt-pixels">
    <Canvas label="A four by four pixel grid turned by 90 degrees lands on itself. Turned by 17 degrees, its pixels fall between the old ones" height={132}>
      {E => <g>{[[E / 4, 0, 90], [E * 3 / 4, 17, 17]].map(([x, shown, angle]) => { const t = shown * Math.PI / 180, at = (u, v) => [x + u * Math.cos(t) - v * Math.sin(t), 66 + u * Math.sin(t) + v * Math.cos(t)]; return <g key={angle}>
        <T x={x} y={12} c={ink.text}>turned by {angle}°</T>
        {[0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map(j => <R key={`${i}${j}`} x={x - 34 + j * 17} y={32 + i * 17} w={17} h={17} r={0} c={ink.axis} sw={1} />))}
        {[0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map(j => { const u = -34 + j * 17, v = -34 + i * 17; return <L key={`${i}${j}`} plain close c={ink.computed} sw={1.6} p={[at(u, v), at(u + 17, v), at(u + 17, v + 17), at(u, v + 17)]} />; }))}
        <T x={x} y={128} c={ink.computed}>{shown ? 'between pixels' : 'lands exactly'}</T></g>; })}</g>}
    </Canvas>
  </Figure>;
}

/** One message of the program's untrained layer: node 0 sends to node 1. */
export function MessageFigure() {
  return <Figure id="gt-message">
    <Canvas label="Six numbers that ignore rotation enter a small network: two features of each node, the squared distance and the edge feature. The network returns one number, which scales the arrow between the nodes" height={272}>
      {E => { const x = (E - 236) / 2; return <g>
        {[[39, 'receiver'], [117, 'sender'], [176, 'dist.²'], [216, 'edge']].map(([dx, t]) => <T key={t} x={x + dx} y={12} c={ink.input}>{t}</T>)}
        <Cells x={x} y={18} w={39} rows={[['−0.4', '0.7', '1', '0.2', '1', '0.2']]} c={ink.input} />
        {[19, 58, 97, 136, 176, 215].map(dx => <L key={dx} p={[[x + dx, 38], [x + 88 + (dx - 19) * 0.3, 62]]} />)}
        <L plain close c={ink.param} fill={ink.param} o={0.16} p={[[x + 70, 64], [x + 166, 64], [x + 148, 96], [x + 88, 96]]} /><T x={x + 118} y={84} c={ink.text}>network</T>
        <L p={[[x + 118, 98], [x + 118, 112]]} /><Cells x={x + 96} y={115} w={44} rows={[['0.447']]} /><T x={x + 148} y={127.6} a="start" c={ink.computed}>one number</T>
        <L p={[[x + 118, 135], [x + 118, 158]]} /><Op x={x + 118} y={168}>×</Op>
        <T x={x + 48} y={156} c={ink.text}>arrow</T><L c={ink.text} sw={3} head={9} p={[[x + 6, 168], [x + 106, 168]]} /><T x={x + 48} y={186} c={ink.muted}>sender to</T><T x={x + 48} y={199} c={ink.muted}>receiver</T>
        <L p={[[x + 118, 177], [x + 118, 222]]} /><L c={ink.computed} sw={3} head={9} p={[[x + 96, 234], [x + 141, 234]]} /><T x={x + 118} y={256} c={ink.computed}>push on the receiver</T>
      </g>; }}
    </Canvas>
  </Figure>;
}
