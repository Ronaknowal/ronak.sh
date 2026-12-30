import { Canvas, C, Figure, ink, Key, L, R, T, Units } from './NeurostatesShared.jsx';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { HumanFigure } from '../anatomy/Primates.jsx';
import { line, tone } from '../anatomy/palette.js';
import { Camera, Monitor, Objective, Wheel } from './RigParts.jsx';
import { results } from '../../../data/neurostates-results.js';

/* Drawings of the lesson Internally Generated States & Neural Correlates of Behavior.
 * One meaning per colour on every drawing of the page:
 *   amber, dashed     - arousal, a hidden state
 *   warm grey, dashed - movement, a hidden state
 *   grey, dashed      - the inner state that no camera sees
 *   white, solid      - a measured reading (pupil, running, face motion, lick)
 *   blue              - the recorded cells and their counts
 *   red               - an estimate made wrongly (a regression that hides or invents an effect)
 * Hidden things are always dashed; measured things are always solid. */

export const hue = { arousal: ink.shared, move: ink.walk, inner: ink.muted, reading: ink.text, cell: ink.adapted, wrong: ink.warn };
export const f3 = v => (Math.abs(v) < 0.0005 ? '0' : v.toFixed(3).replace(/^0\./, '.').replace(/^-0\./, '−.').replace('-', '−'));
/* The grating's total effect on each F3 cell. Only the lick-only cell has a path through the lick; its total is
 * estimated from 1,000,000 simulated trials. In the other three cells the lick is not a cause of the cell, so the
 * total equals the direct effect, exactly 1. */
export const trueTotal = c => (c.cell === 'lick-only' ? c.truth.total : c.truth.direct);
export const totalNote = c => (c.cell === 'lick-only' ? ' (estimated from 1,000,000 simulated trials)' : ' (exact: no path through the lick)');
export const f2 = v => (Math.abs(v) < 0.005 ? '0' : v.toFixed(2).replace(/^0\./, '.').replace(/^-0\./, '−.').replace('-', '−'));

function State({ x, y, r = 10, c, label, below = false }) {
  return <g>

    <L plain close c={c} sw={1.6} dash="4 3" p={Array.from({ length: 28 }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / 28), y + r * Math.sin(2 * Math.PI * i / 28)])} />
    <T x={x} y={below ? y + r + 12 : y - r - 4} c={c}>{label}</T>
  </g>;
}
function Box({ x, y, w, h = 14, c = hue.reading, label, dash }) {
  return <g><R x={x} y={y} w={w} h={h} c={c} dash={dash} sw={1.5} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={c}>{label}</T></g>;
}
function Trace({ values, x0, x1, y0, h, c, dash, step = true }) {
  const lo = Math.min(...values), hi = Math.max(...values), span = hi - lo || 1, n = values.length;
  const X = i => x0 + (x1 - x0) * i / n, Y = v => y0 + h - h * (v - lo) / span;
  const p = step ? values.flatMap((v, i) => [[X(i), Y(v)], [X(i + 1), Y(v)]]) : values.map((v, i) => [X(i), Y(v)]);
  return <L plain c={c} sw={1.5} dash={dash} p={p} />;
}

/* ------------------------------------------------------------ D1. the experiment layout */

export function RigFigure() {
  const lab = results.F1.lab, n = 30;
  const rows = [
    ['arousal', lab.arousal.slice(0, n), hue.arousal, '4 3', 'hidden'],
    ['running', lab.running.slice(0, n), hue.reading, null, ''],
    ['pupil', lab.pupil.slice(0, n), hue.reading, null, ''],
    ['face', lab.face.slice(0, n), hue.reading, null, ''],
    ['cell', lab.counts.slice(0, n), hue.cell, null, ''],
  ];
  const mouse = { x: 42, y: 74, scale: 0.66 };
  const eye = rodentPoint('eye', mouse), win = rodentPoint('window', mouse), nose = rodentPoint('whiskerPad', mouse);
  const plateEnd = rodentPoint('headplateEnd', mouse), clamp = [plateEnd[0] + 6.5, plateEnd[1] - 3.6];
  const clampLocal = [(clamp[0] - mouse.x) / mouse.scale, (clamp[1] - mouse.y) / mouse.scale];
  const tip = win[1] - 10, focus = [win[0], win[1] + 4.2];
  const pupilCam = [50, 47], faceCam = [38, 88];
  const pupilAngle = Math.atan2(eye[1] - pupilCam[1], eye[0] - pupilCam[0]), pupilBack = [pupilCam[0] - 13 * Math.cos(pupilAngle), pupilCam[1] - 13 * Math.sin(pupilAngle)];
  return <Figure id="rig">
    <Canvas label="Schematic side view of the experiment. A mouse, its head held still by a metal head plate cemented to its skull and clamped to a fixed holder, stands with its paws on a running wheel that it can turn. In front of it a monitor, turned towards it, shows a grating of oblique bars, and its light reaches the eye (dashed arrow). One camera, above and in front of the head, films the eye (the pupil camera); another, below the snout, films the snout and whiskers (the face camera). Above the head a two-photon microscope objective looks through a glass window in the skull and images cells in visual cortex (blue dots). Below, five streams on one clock over 30 trials: hidden arousal (dashed), running, pupil, face motion and one cell's spike count." max={320} height={272}>
      {E => {
        const lx = 126;
        return <g>
          <T x={2} y={14} a="start" c={hue.reading}>pupil</T>
          <T x={2} y={27} a="start" c={hue.reading}>camera</T>
          <L plain c={ink.axis} sw={1} p={[[41.5, 22.5], [pupilBack[0], pupilBack[1]]]} />
          <T x={2} y={45} a="start" c={hue.reading}>screen</T>
          <T x={2} y={57.5} a="start" c={hue.reading}>grating</T>
          <Units>
            <Wheel x={79} y={96} r={28} floor={132} />
            <Monitor x={3} top={64} w={14} h={50} skew={5} foot={128} />
            <Rodent at={mouse} tail="hanging" headplate clampTo={clampLocal} />
            <Objective x={win[0]} tip={tip} />
            <path d={`M${win[0] - 2.2} ${tip}L${focus[0]} ${focus[1]}L${win[0] + 2.2} ${tip}`} fill="none" stroke={hue.cell} strokeWidth={1} strokeDasharray="2 1.6" vectorEffect="non-scaling-stroke" />
            <Camera x={pupilCam[0]} y={pupilCam[1]} angle={Math.atan2(eye[1] - pupilCam[1], eye[0] - pupilCam[0]) * 180 / Math.PI} />
            <Camera x={faceCam[0]} y={faceCam[1]} angle={Math.atan2(nose[1] - faceCam[1], nose[0] - faceCam[0]) * 180 / Math.PI} />
          </Units>
          <L c={ink.muted} sw={1.2} dash="3 3" p={[[18, 88], [eye[0] - 2.4, eye[1] + 1]]} />
          {[[-2.6, 0.6], [0, 1.4], [2.6, 0.6]].map(([dx, dy], i) => <C key={i} x={focus[0] + dx} y={focus[1] + dy} r={1.3} c={hue.cell} fill={hue.cell} sw={1} />)}
          <L plain c={ink.axis} sw={1} p={[[win[0] + 8, 16], [lx - 4, 16]]} />
          <T x={lx} y={19.5} a="start" c={hue.cell}>microscope: cells</T>
          <L c={ink.muted} sw={1.1} dash="2 2" p={[[pupilCam[0] + 0.6, pupilCam[1] + 1.4], [eye[0] - 0.4, eye[1] - 2.2]]} />
          <L plain c={ink.axis} sw={1} p={[[109, 58], [lx - 4, 58]]} />
          <T x={lx} y={61.5} a="start" c={hue.reading}>mouse, head fixed</T>
          <L plain c={ink.axis} sw={1} p={[[108, 96], [lx - 4, 96]]} />
          <T x={lx} y={99.5} a="start" c={hue.reading}>wheel: running</T>
          <L c={ink.muted} sw={1.1} dash="2 2" p={[[faceCam[0] + 0.6, faceCam[1] - 1.6], [nose[0] - 0.6, nose[1] + 2.4]]} />
          <L plain c={ink.axis} sw={1} p={[[28, 136], [faceCam[0] - 6.5, faceCam[1] + 15]]} />
          <T x={2} y={146} a="start" c={hue.reading}>face camera</T>
          <T x={E - 4} y={146} a="end" c={ink.muted}>schematic, not to scale</T>
          {/* streams on one clock */}
          <T x={2} y={160} a="start" c={ink.muted}>one clock, 30 trials (4 s each)</T>
          {rows.map(([name, v, c, dash], k) => <g key={name}>
            <T x={2} y={182 + 16 * k} a="start" c={c}>{name}</T>
            <Trace values={v} x0={58} x1={E - 4} y0={171 + 16 * k} h={12} c={c} dash={dash} />
          </g>)}
          <L plain c={ink.axis} sw={1} p={[[58, 254], [E - 4, 254]]} />
          <T x={58} y={264} a="start" c={ink.muted}>0 s</T>
          <T x={E - 4} y={264} a="end" c={ink.muted}>120 s</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D2. one trial on the clock */

export function ClockFigure() {
  return <Figure id="clock">
    <Canvas label="One trial on a time axis from minus 2 to plus 3 seconds. Pupil and face are read in the second before the grating. The grating is on from 0 to 1 s, and spikes are counted in the same second. In the task, the lick comes from 1 to 2 s, after the grating." max={320} height={104}>
      {E => {
        const x0 = 74, x1 = E - 6, X = t => x0 + (x1 - x0) * (t + 2) / 5;
        const bar = (a, b, y, c, dash) => <R x={X(a)} y={y} w={X(b) - X(a)} h={10} c={c} fill={c} o={dash ? 0 : 0.35} dash={dash} sw={1.5} />;
        return <g>
          <R x={X(-1)} y={6} w={X(0) - X(-1)} h={70} c={hue.arousal} fill={hue.arousal} o={0.12} sw={1} dash="3 3" />
          <T x={2} y={17} a="start" c={hue.arousal}>before</T>
          {bar(-1, 0, 8, hue.reading)}
          <T x={2} y={35} a="start" c={hue.reading}>grating</T>
          {bar(0, 1, 26, hue.reading)}
          <T x={2} y={53} a="start" c={hue.cell}>spikes</T>
          {bar(0, 1, 44, hue.cell)}
          <T x={2} y={71} a="start" c={hue.reading}>lick</T>
          {bar(1, 2, 62, hue.reading, '3 2')}
          <L plain c={ink.axis} sw={1.2} p={[[x0, 82], [x1, 82]]} />
          {[-2, -1, 0, 1, 2, 3].map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[X(t), 82], [X(t), 85]]} /><T x={X(t)} y={96} c={ink.muted}>{t < 0 ? `−${-t}` : t}</T></g>)}
          <T x={2} y={96} a="start" c={ink.muted}>time, s</T>
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Shaded: the second before the grating, where the pupil and the face are read; nothing that happens there can be caused by the grating, because a coin chose the grating afterwards. The dashed bar is the lick the task asks for: it comes after the grating, and the grating can cause it.</p>
  </Figure>;
}

/* ------------------------------------------------------------ D3. a shared state drives readings and cells */

export function SharedFigure() {
  return <Figure id="shared">
    <Canvas label="Three hidden states drawn as dashed circles: arousal, movement and an inner state. Arousal feeds the pupil, running, the face and the cells; movement feeds the face and the cells; the inner state feeds only the cells. The grating enters the cells from below. A dotted line between face and cells, with no arrowhead, marks the correlation that a recording sees." max={320} height={150}>
      {E => {
        const xa = E * 0.2, xm = E * 0.52, xi = E * 0.84, ys = 26;
        const by = 74, boxes = [['pupil', 4], ['running', 4 + (E - 8) * 0.22], ['face', 4 + (E - 8) * 0.46]];
        const bw = Math.min(48, (E - 8) * 0.2), cx = E - 30;
        const top = x => [x + bw / 2, by];
        return <g>
          <State x={xa} y={ys} c={hue.arousal} label="arousal" />
          <State x={xm} y={ys} c={hue.move} label="movement" />
          <State x={xi} y={ys} c={hue.inner} label="inner" />
          {boxes.map(([name, x]) => <Box key={name} x={x} y={by} w={bw} label={name} />)}
          <T x={cx + 4} y={by + 26} c={hue.cell}>cells</T>
          {[-12, -4, 4, 12].map(d => <C key={d} x={cx + d} y={by + 7} r={3} c={hue.cell} fill={hue.cell} sw={1} />)}
          {boxes.map(([name, x]) => <L key={name} c={hue.arousal} sw={1.3} p={[[xa, ys + 10], top(x)]} />)}
          <L c={hue.arousal} sw={1.3} p={[[xa + 9, ys + 5], [cx - 16, by + 1]]} />
          <L c={hue.move} sw={1.3} p={[[xm, ys + 10], top(boxes[2][1])]} />
          <L c={hue.move} sw={1.3} p={[[xm + 6, ys + 8], [cx - 8, by - 1]]} />
          <L c={hue.inner} sw={1.3} dash="4 3" p={[[xi, ys + 10], [cx + 4, by - 1]]} />
          <L plain c={ink.muted} sw={1.4} dash="1 3" p={[[boxes[2][1] + bw / 2, by + 16], [boxes[2][1] + bw / 2, by + 34], [cx - 20, by + 34], [cx - 20, by + 7]]} />
          <T x={boxes[2][1] + bw / 2 - 4} y={by + 46} a="end" c={ink.muted}>correlation seen</T>
          <T x={cx} y={by + 70} c={hue.reading}>grating</T>
          <L c={hue.reading} sw={1.4} p={[[cx, by + 60], [cx, by + 46]]} />
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'hidden state (dashed)', line: true, c: hue.arousal, dash: '4 3' }, { name: 'measured reading', line: true, c: hue.reading }, { name: 'recorded cells', shape: 'circle', c: hue.cell }]} />
  </Figure>;
}

/* ------------------------------------------------------------ D3b. a state as a gain */

export function GainFigure() {
  // illustrative rates [choice]: grating A 4 Hz, B 2 Hz when calm; a gain of 1.8 when aroused
  const calm = [4, 2], gain = 1.8;
  return <Figure id="gain">
    <Canvas label="Two trials of one cell. Calm: 4 Hz to grating A and 2 Hz to grating B. Aroused: both multiplied by 1.8, 7.2 and 3.6 Hz. The ratio A to B stays 2." max={300} height={124}>
      {E => {
        const y0 = 102, H = 10, mid = E / 2;
        const bar = (x, v, c) => <g><R x={x} y={y0 - H * v} w={22} h={H * v} c={c} fill={c} o={0.45} sw={1.4} /><T x={x + 11} y={y0 - H * v - 4} c={c}>{String(v)}</T></g>;
        return <g>
          {[[0, 'calm', 1], [1, 'aroused', gain]].map(([k, name, g]) => {
            const x = k === 0 ? 20 : mid + 10;
            return <g key={name}>
              {bar(x, calm[0] * g, hue.cell)}{bar(x + 32, Math.round(calm[1] * g * 10) / 10, hue.cell)}
              <T x={x + 11} y={y0 + 12} c={ink.muted}>A</T><T x={x + 43} y={y0 + 12} c={ink.muted}>B</T>
              <T x={x + 27} y={12} c={k ? hue.arousal : ink.muted}>{name}</T>
            </g>;
          })}
          <L plain c={ink.axis} sw={1.2} p={[[10, y0], [E - 6, y0]]} />
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Rates in Hz, chosen to illustrate. Arousal multiplies the whole response: the cell still prefers A by the same ratio, it is only louder.</p>
  </Figure>;
}

/* ------------------------------------------------------------ P1. where a cell's variation goes */

export function SharesFigure() {
  const cells = [5, 10, 20, 40, 80, 320];
  const row = (n, q) => results.F1.rows.find(r => r.cells === n && r.q_inner === q && r.rel === 0.5 && r.trials === 600).median;
  const parts = m => {
    const cam = m['camera readings'], peer = m['peer reading'], best = Math.max(cam, peer, m['camera + peers']);
    return [['camera readings', cam, hue.reading], ['added by the other cells', Math.max(0, best - cam), hue.cell], ['rest of the limit', Math.max(0, m.limit - best), ink.line], ['the spiking dice', 1 - m.limit, ink.fill]];
  };
  return <Figure id="shares">
    <Canvas label="Stacked bars, one pair per number of recorded cells (5 to 320): the left bar of each pair has an unseen inner state, the right bar has none. Each bar splits the variation of a count into what the camera readings predict, what the other cells add, the rest of what any reading could predict, and the spiking dice." max={320} height={160}>
      {E => {
        const x0 = 30, x1 = E - 4, y0 = 124, y1 = 10, w = (x1 - x0) / cells.length;
        const Y = v => y0 - (y0 - y1) * v;
        return <g>
          <L plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />
          {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0 - 3, Y(v)], [x0, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v === 0.5 ? '.5' : String(v)}</T></g>)}
          {cells.map((n, i) => <g key={n}>
            {[0.25, 0].map((q, k) => {
              let acc = 0;
              const bx = x0 + w * i + w * (k ? 0.52 : 0.14), bw = w * 0.34;
              return <g key={q}>{parts(row(n, q)).map(([name, v, c]) => {
                const y = Y(acc + v), h = Y(acc) - Y(acc + v); acc += v;
                return c === ink.line ? <R key={name} x={bx + 0.8} y={y + 0.8} w={bw - 1.6} h={Math.max(0, h - 1.6)} r={0} c={ink.neutral} fill={ink.fill} o={1} sw={1.4} dash="4 3" />
                  : <R key={name} x={bx} y={y} w={bw} h={h} r={0} c={c === ink.fill ? ink.axis : c} fill={c === ink.fill ? ink.axis : c} o={c === ink.fill ? 0.9 : 0.55} sw={1} />;
              })}</g>;
            })}
            <T x={x0 + w * (i + 0.5)} y={y0 + 13} c={ink.muted}>{n}</T>
          </g>)}
          <T x={(x0 + x1) / 2} y={y0 + 25} c={ink.muted}>cells recorded</T>
        </g>;
      }}
    </Canvas>
    <Key items={[{ name: 'camera readings', shape: 'square', c: hue.reading }, { name: 'added by the other cells', shape: 'square', c: hue.cell }, { name: 'rest of the limit (dashed outline)', shape: 'square', c: ink.neutral, hollow: true }, { name: 'the spiking dice (solid grey)', shape: 'square', c: ink.axis }]} />
    <p className="nst-caption-note">Medians over 20 simulated worlds. In each pair the left bar has the unseen inner state (coupling .25), the right bar has none (coupling 0). Up: share of the single-trial variation of a count.</p>
  </Figure>;
}

/* ------------------------------------------------------------ D5. three wirings */

export function WiringsFigure() {
  const rows = [
    ['A', 'common cause', 'no change'],
    ['B', 'face drives cell', 'cell follows'],
    ['C', 'cell drives face', 'no change'],
  ];
  return <Figure id="wirings">
    <Canvas label="Three wirings, one per row. A: arousal drives both the face and the cell. B: the face drives the cell. C: the cell drives the face. Beside each, what happens when the experimenter sets the face." max={320} height={162}>
      {E => <g>
        {rows.map(([k, name, result], i) => {
          const y = 22 + 50 * i, xa = 12, xf = 52, xc = 88;
          return <g key={k}>
            <State x={xa} y={y + 6} r={9} c={hue.arousal} label="" />
            <Box x={xf - 18} y={y - 9} w={36} label="face" />
            <Box x={xc - 18} y={y + 9} w={36} c={hue.cell} label="cell" />
            {k === 'A' && <><L c={hue.arousal} sw={1.3} p={[[xa + 9, y + 3], [xf - 19, y - 2]]} /><L c={hue.arousal} sw={1.3} p={[[xa + 9, y + 9], [xc - 19, y + 16]]} /></>}
            {k === 'B' && <><L c={hue.arousal} sw={1.3} p={[[xa + 9, y + 3], [xf - 19, y - 2]]} /><L c={hue.reading} sw={1.5} p={[[xf + 19, y - 1], [xc - 4, y + 8]]} /></>}
            {k === 'C' && <><L c={hue.arousal} sw={1.3} p={[[xa + 9, y + 9], [xc - 19, y + 16]]} /><L c={hue.cell} sw={1.5} p={[[xc - 4, y + 8], [xf + 19, y - 1]]} /></>}
            <T x={112} y={y - 4} a="start" c={hue.reading} b>{`${k}: ${name}`}</T>
            <T x={112} y={y + 9} a="start" c={ink.muted}>set the face:</T>
            <T x={112} y={y + 21} a="start" c={ink.muted}>{result}</T>
          </g>;
        })}
      </g>}
    </Canvas>
    <p className="nst-caption-note">The dashed circle is arousal. In all three the face and the cell correlate by .50 in our simulation; only the arrows differ.</p>
  </Figure>;
}

/* ------------------------------------------------------------ D6. a noisy reading of the cause */

export function NoisyFigure() {
  return <Figure id="noisy">
    <Canvas label="Arousal, a hidden cause, drives the pupil, running and the cell. The pupil is a noisy reading of arousal. Running has no arrow into the cell; the question mark marks the arrow being tested." max={300} height={104}>
      {E => {
        const xa = 30, ya = 52, xr = E * 0.5, xc = E - 30;
        return <g>
          <State x={xa} y={ya} r={12} c={hue.arousal} label="arousal" />
          <Box x={xa - 20} y={86} w={40} label="pupil" />
          <L c={hue.arousal} sw={2.2} p={[[xa, ya + 12], [xa, 85]]} />
          <Box x={xr - 24} y={14} w={48} label="running" />
          <L c={hue.arousal} sw={1.4} p={[[xa + 10, ya - 6], [xr - 25, 24]]} />
          <Box x={xc - 20} y={56} w={40} c={hue.cell} label="cell" />
          <L c={hue.arousal} sw={1.4} p={[[xa + 12, ya + 3], [xc - 21, 63]]} />
          <L c={ink.muted} sw={1.2} dash="3 3" p={[[xr + 24, 26], [xc - 4, 55]]} />
          <T x={(xr + xc) / 2 + 12} y={34} c={ink.muted}>?</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D7. the lick as a collider */

export function ColliderFigure() {
  const grid = results.figures.collider;
  const at = (g, l) => grid.find(c => c.grating === g && c.lick === l);
  const shade = a => Math.max(0.05, Math.min(0.85, 0.35 + 0.35 * a));   // brighter = more aroused
  return <Figure id="collider">
    <Canvas label="Top: the grating and arousal both cause the lick; arousal also drives the cell, and for the lick-only cell the lick drives the cell. Bottom: a two by two grid of trials, grating or blank by lick or none, each shaded by mean arousal. Blank trials with a lick are the most aroused. The lick column is outlined: it is what regressing out the lick compares." max={320} height={196}>
      {E => {
        const gx = 6, gy = 8, ax = 6, ay = 52;
        const lx = E * 0.5 - 18, ly = 30, cx = E - 46, cy = 30;
        const x0 = 56, cw = (E - x0 - 4) / 2, y0 = 104, ch = 38;
        return <g>
          <Box x={gx} y={gy} w={50} label="grating" />
          <State x={ax + 22} y={ay + 6} r={9} c={hue.arousal} label="arousal" below />
          <Box x={lx} y={ly} w={36} label="lick" />
          <Box x={cx} y={cy} w={36} c={hue.cell} label="cell" />
          <L c={hue.reading} sw={1.4} p={[[gx + 50, gy + 8], [lx - 1, ly + 5]]} />
          <L c={hue.arousal} sw={1.4} p={[[ax + 31, ay + 3], [lx - 1, ly + 11]]} />
          <L c={hue.reading} sw={1.4} p={[[lx + 37, ly + 7], [cx - 1, cy + 7]]} />
          <L c={hue.arousal} sw={1.2} dash="4 3" p={[[ax + 31, ay + 8], [cx + 18, ay + 8], [cx + 18, cy + 15]]} />
          <T x={x0 + cw / 2} y={y0 - 6} c={hue.reading}>lick</T>
          <T x={x0 + cw * 1.5} y={y0 - 6} c={ink.muted}>no lick</T>
          {[[1, 'grating'], [0, 'blank']].map(([g, name], r) => <g key={name}>
            <T x={2} y={y0 + ch * r + ch / 2 + 3.5} a="start" c={hue.reading}>{name}</T>
            {[1, 0].map((l, k) => {
              const c = at(g, l);
              return <g key={l}>
                <R x={x0 + cw * k} y={y0 + ch * r} w={cw} h={ch} r={0} c={ink.axis} fill={hue.arousal} o={shade(c.arousal)} sw={1} />
                <T x={x0 + cw * k + cw / 2} y={y0 + ch * r + 15} c={hue.reading}>{`${Math.round(100 * c.share)}%`}</T>
                <T x={x0 + cw * k + cw / 2} y={y0 + ch * r + 29} c={hue.reading}>{`arousal ${c.arousal >= 0 ? '+' : '−'}${f2(Math.abs(c.arousal))}`}</T>
              </g>;
            })}
          </g>)}
          <R x={x0 - 1.5} y={y0 - 1.5} w={cw + 3} h={2 * ch + 3} r={0} c={hue.arousal} sw={2.4} />
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Grid: 100,000 simulated trials of the task. Each corner gives its share of all trials and the mean arousal of its trials, in units of arousal’s SD; brighter amber means more aroused. Inside the outlined lick column, the blank trials are the aroused ones.</p>
  </Figure>;
}

/* ------------------------------------------------------------ D8. what regressing out does */

const PTS = [[-1.6, -1.1], [-1.2, -0.3], [-0.9, -1.0], [-0.5, 0.2], [-0.2, -0.4], [0.1, 0.6], [0.4, -0.1], [0.7, 0.9], [1.0, 0.3], [1.3, 1.4], [1.6, 0.7]];

export function ResidualFigure() {
  const n = PTS.length, mx = PTS.reduce((a, p) => a + p[0], 0) / n, my = PTS.reduce((a, p) => a + p[1], 0) / n;
  const b = PTS.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / PTS.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  const fit = x => my + b * (x - mx);
  return <Figure id="residual">
    <Canvas label="A scatter of a cell's count against a reading, with the fitted straight line. A short vertical line joins each point to the line: that gap, the residual, is what regressing out keeps." max={300} height={124}>
      {E => {
        const x0 = 30, x1 = E - 8, y0 = 104, y1 = 8;
        const X = v => x0 + (x1 - x0) * (v + 2) / 4, Y = v => y0 - (y0 - y1) * (v + 2) / 4;
        return <g>
          <L plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />
          <L plain c={hue.reading} sw={1.6} p={[[X(-2), Y(fit(-2))], [X(2), Y(fit(2))]]} />
          {PTS.map(([x, y], i) => <g key={i}>
            <L plain c={hue.cell} sw={1.2} p={[[X(x), Y(y)], [X(x), Y(fit(x))]]} />
            <C x={X(x)} y={Y(y)} r={2.6} c={hue.cell} fill={hue.cell} sw={1} />
          </g>)}
          <T x={(x0 + x1) / 2} y={y0 + 14} c={ink.muted}>reading</T>
          <T x={x0 + 4} y={y1 + 4} a="start" c={ink.muted}>count</T>
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Points drawn to illustrate, not from a run. The line is fitted on training trials; the blue gaps are the residuals that the next step compares between grating and blank.</p>
  </Figure>;
}

/* ------------------------------------------------------------ D9. slow drifts and the two tests */

export function DriftFigure() {
  const ex = results.figures.examples.tau20[0], grid = results.figures.sessions.tau20.R;
  return <Figure id="drift">
    <Canvas label="Top: two unrelated slow series of 1,000 one-second bins. Middle: the shift test, the size of their correlation when one series is slid by each offset, with the unshifted value marked. Bottom: session permutation, a 6 by 6 grid of correlations between the neural series of each session and the behaviour of each session, the matched sessions on the diagonal." max={320} height={250}>
      {E => {
        const x0 = 58, x1 = E - 4, cv = ex.curve, n = cv.length, hi = Math.max(...cv);
        const gx0 = 58, cell = (E - gx0 - 4) / 6, gy0 = 150, gh = 15;
        return <g>
          <T x={2} y={14} a="start" c={hue.cell}>cell</T>
          <Trace values={ex.x} x0={x0} x1={x1} y0={4} h={18} c={hue.cell} step={false} />
          <T x={2} y={40} a="start" c={hue.reading}>pupil</T>
          <Trace values={ex.y} x0={x0} x1={x1} y0={30} h={18} c={hue.reading} step={false} />
          <T x={2} y={70} a="start" c={ink.muted}>shift</T>
          <T x={2} y={82} a="start" c={ink.muted}>test</T>
          <L plain c={ink.axis} sw={1} p={[[x0, 112], [x1, 112]]} />
          <L plain c={ink.line} sw={1.3} p={cv.map((v, i) => [x0 + (x1 - x0) * i / (n - 1), 112 - 46 * v / hi])} />
          <L plain c={hue.arousal} sw={2} p={[[(x0 + x1) / 2, 112], [(x0 + x1) / 2, 112 - 46 * cv[(n - 1) / 2] / hi]]} />
          <T x={x0} y={124} a="start" c={ink.muted}>−250</T>
          <T x={(x0 + x1) / 2} y={124} c={hue.arousal}>0</T>
          <T x={x1} y={124} a="end" c={ink.muted}>+250 bins</T>
          <T x={2} y={gy0 + 12} a="start" c={ink.muted}>sessions</T>
          {grid.map((row, i) => row.map((v, j) => <g key={`${i}-${j}`}>
            <R x={gx0 + cell * j} y={gy0 + gh * i} w={cell} h={gh} r={0} c={i === j ? hue.arousal : ink.axis} sw={i === j ? 2 : 0.8} />
            <T x={gx0 + cell * j + cell / 2} y={gy0 + gh * i + 11} c={i === j ? hue.arousal : ink.muted}>{f2(v)}</T>
          </g>))}
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">One simulated pair with a time constant of 20 bins (unrelated by construction), correlation {f3(ex.r)}. Middle: size of the correlation, |r|, at every offset; the shift test asks how many offsets reach the unshifted value (amber). Bottom: rows are cell sessions, columns behaviour sessions; the diagonal (amber) pairs each session with itself.</p>
  </Figure>;
}

/* ------------------------------------------------------------ the club (the opening's world) */

export function ClubFigure() {
  return <Figure id="club">
    <Canvas label="Schematic of the club: a stage with the comedian standing at a microphone, six round tables seen from above of audience, and the bar with its till. A dashed cloud over the tables is the room's mood, which nobody measures. An arrow from the mood goes down to the tables and one across to the till. An arrow marks the joke going from the stage to the tables." max={320} height={144}>
      {E => {
        const tables = [0, 1, 2, 3, 4, 5].map(i => [60 + (E - 120) * (i % 3) / 2, i < 3 ? 70 : 100]);
        return <g>
          <R x={4} y={56} w={34} h={56} c={hue.reading} sw={1.5} />
          <T x={21} y={50} c={hue.reading}>stage</T>
          <Units>
            <path d="M28 110V84.6M25 110h6" fill="none" stroke={tone.outline} {...line(1)} />
            <path d="M29.4 83.8a1.4 1.4 0 1 0-2.8 0a1.4 1.4 0 1 0 2.8 0" fill={tone.pale} stroke="none" />
            <HumanFigure at={{ x: 18, y: 110, scale: 0.42 }} />
          </Units>
          <L c={hue.reading} sw={1.3} p={[[40, 78], [50, 78]]} />
          <T x={21} y={124} c={ink.muted}>joke</T>
          {tables.map(([x, y], i) => <g key={i}>
            <C x={x} y={y} r={8} c={hue.cell} fill={ink.fill} sw={1.5} />
            <T x={x} y={y + 3.5} c={hue.cell}>{i + 1}</T>
          </g>)}
          <T x={(60 + E - 60) / 2} y={138} c={hue.cell}>tables: seconds of laughter</T>
          <L plain close c={hue.arousal} sw={1.6} dash="4 3" p={Array.from({ length: 30 }, (_, i) => [E / 2 - 10 + 60 * Math.cos(2 * Math.PI * i / 30), 26 + 13 * Math.sin(2 * Math.PI * i / 30)])} />
          <T x={E / 2 - 10} y={30} c={hue.arousal}>the room’s mood</T>
          <L c={hue.arousal} sw={1.2} p={[[E / 2 - 10, 39], [E / 2 - 10, 58]]} />
          <R x={E - 40} y={4} w={36} h={44} c={hue.reading} sw={1.5} />
          <T x={E - 22} y={20} c={hue.reading}>bar</T>
          <T x={E - 22} y={36} c={hue.reading}>till</T>
          <L c={hue.arousal} sw={1.2} p={[[E / 2 + 50, 26], [E - 41, 26]]} />
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ the held-out split: contiguous blocks against random trials */

export function SplitFigure() {
  // 60 cells stand for the 600 trials (10 trials each); the slow state is the simulated arousal of run 1
  const a = results.F1.lab.arousal, n = 60;
  const state = Array.from({ length: n }, (_, i) => a.slice(10 * i, 10 * i + 10).reduce((s, v) => s + v, 0) / 10);
  const testBlock = i => i >= 24 && i < 36;                       // block 3 of 5
  // test cells drawn at random (seeded), about one in five
  const picks = (() => { let x = 20111; return Array.from({ length: n }, () => { x = (x * 16807) % 2147483647; return x / 2147483647 < 0.2; }); })();
  const testRandom = i => i >= 0 && i < n && picks[i];
  return <Figure id="split">
    <Canvas label="Two ways to hold out test trials from 600 trials drawn as 60 cells of 10. Above, a slow state wanders across the session. Top strip: five contiguous blocks, the middle block is the test block and the rest train. Bottom strip: test trials picked at random; nearly every test cell has training cells right beside it, at nearly the same level of the slow state." max={320} height={154}>
      {E => {
        const x0 = 4, x1 = E - 4, w = (x1 - x0) / n;
        const lo = Math.min(...state), hi = Math.max(...state), Y = v => 40 - 26 * (v - lo) / (hi - lo || 1);
        const strip = (y, isTest, marks) => Array.from({ length: n }, (_, i) => {
          const t = isTest(i), nb = marks && !t && (isTest(i - 1) || isTest(i + 1));
          return <R key={i} x={x0 + w * i + 0.3} y={y} w={w - 0.6} h={14} r={0} c={t ? hue.arousal : nb ? hue.wrong : ink.axis} fill={t ? hue.arousal : ink.fill} o={t ? 0.8 : 1} sw={nb ? 1.6 : 0.6} />;
        });
        return <g>
          <T x={x0} y={10} a="start" c={hue.arousal}>slow state (hidden)</T>
          <L plain c={hue.arousal} sw={1.5} dash="4 3" p={state.map((v, i) => [x0 + w * (i + 0.5), Y(v)])} />
          <T x={x0} y={58} a="start" c={hue.reading}>contiguous blocks</T>
          {strip(62, testBlock, false)}
          {[1, 2, 3, 4].map(k => <L key={k} plain c={hue.reading} sw={1.6} p={[[x0 + w * 12 * k, 60], [x0 + w * 12 * k, 78]]} />)}
          <T x={x0} y={100} a="start" c={hue.reading}>random trials</T>
          {strip(104, testRandom, true)}
          <T x={x0} y={134} a="start" c={hue.arousal}>■ test</T>
          <T x={x0 + 52} y={134} a="start" c={ink.muted}>□ train</T>
          <T x={x0} y={147} a="start" c={hue.wrong}>□ train next to a test cell</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ total, unique and shared shares */

export function UniqueFigure() {
  const g = results.F3.cells.find(c => c.cell === 'grating').shares;
  const parts = [['unique to the grating', g.unique_grating_refit, hue.reading], ['shared', g.shared_refit, ink.neutral], ['unique to the lick', g.unique_lick_refit, hue.cell]];
  return <Figure id="unique">
    <Canvas label={`Held-out shares of the grating cell, as bars on one scale. Grating alone ${f3(g.grating_alone)}; lick alone ${f3(g.lick_alone)}; both together ${f3(g.full)}, split into ${f3(g.unique_grating_refit)} unique to the grating, ${f3(g.shared_refit)} shared and ${f3(g.unique_lick_refit)} unique to the lick.`} max={320} height={142}>
      {E => {
        const x0 = 4, x1 = E - 6, X = v => x0 + (x1 - x0) * v / 0.25;
        const uG = g.unique_grating_refit, sh = g.shared_refit, uL = g.unique_lick_refit;
        return <g>
          <T x={x0} y={10} a="start" c={hue.reading}>{`grating alone ${f3(g.grating_alone)}`}</T>
          <R x={X(0)} y={14} w={X(g.grating_alone) - X(0)} h={12} r={0} c={hue.reading} fill={hue.reading} o={0.35} sw={1.2} />
          <T x={x0} y={42} a="start" c={hue.cell}>{`lick alone ${f3(g.lick_alone)}`}</T>
          <R x={X(uG)} y={46} w={X(uG + g.lick_alone) - X(uG)} h={12} r={0} c={hue.cell} fill={hue.cell} o={0.35} sw={1.2} />
          <T x={x0} y={74} a="start" c={ink.text}>{`both together ${f3(g.full)}`}</T>
          {(() => { let acc = 0; return parts.map(([name, v, c]) => { const x = X(acc); acc += v; return <R key={name} x={x} y={78} w={X(acc) - x} h={12} r={0} c={c} fill={c} o={0.55} sw={1.2} />; }); })()}
          {[uG, uG + sh].map(v => [[12, 28], [44, 60], [76, 92]].map(([y0, y1]) => <L key={`${v}-${y0}`} plain c={ink.text} sw={1.2} dash="2 2" p={[[X(v), y0], [X(v), y1]]} />))}
          <T x={x0} y={108} a="start" c={hue.reading}>{`unique to grating ${f3(uG)}`}</T>
          <T x={x0} y={121} a="start" c={ink.neutral}>{`shared ${f3(sh)}`}</T>
          <T x={x0} y={134} a="start" c={hue.cell}>{`unique to lick ${f3(uL)}`}</T>
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Grating cell, medians of 20 runs (2,000 trials each), held-out shares; scale 0 to .25. The parts are medians taken one by one, so they add to {f3(g.unique_grating_refit + g.shared_refit + g.unique_lick_refit)}, not exactly {f3(g.full)}. The dotted lines mark where the grating’s bar and the lick’s bar overlap: that overlap is the shared part.</p>
  </Figure>;
}
