import { useId } from 'react';
import { Canvas, C, Figure, ink, L, R, T, Units } from './NeurostatesShared.jsx';
import { hue } from './NeurostatesFigures.jsx';
import { Camera, Monitor, Objective, Wheel } from './RigParts.jsx';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { Macaque, macaquePoint } from '../anatomy/Primates.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { line, tone } from '../anatomy/palette.js';
import { ellipse, smooth, tube } from '../anatomy/geom.js';
import { results } from '../../../data/neurostates-results.js';

/* The drawings of the real objects behind the lesson Internally Generated States (full pass, Dec 2026):
 * what the microscope records, how each reading of a state is made, the attention experiment, the two
 * interventions of section 4, and the lick task of section 5.  Colours keep the
 * page's meanings (NeurostatesFigures.jsx): blue the recorded cells, white a measured reading, amber
 * arousal (hidden, dashed).  Instruments and animals come from the shared anatomy kit and RigParts. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/* ------------------------------------------------------------ what the microscope records */

// cell bodies in the imaged plane, in the field of view's own frame (0 … 1), fixed so the drawing never changes
const SOMATA = [[0.16, 0.18], [0.44, 0.12], [0.78, 0.2], [0.22, 0.5], [0.62, 0.42], [0.88, 0.5], [0.12, 0.68], [0.42, 0.66], [0.7, 0.72], [0.24, 0.9], [0.56, 0.9], [0.86, 0.86]];
const CELL_I = 4;

export function ImagingFigure() {
  const counts = results.F1.lab.counts.slice(0, 8), clip = `nst-slab-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return <Figure id="imaging">
    <Canvas label={`Two zoom levels of what the microscope records. Left, a cut through the head under the objective: the objective above a glass window set into a hole in the skull, and below it visual cortex in its layers, with pyramidal cells whose cell bodies lie in layer II/III; the laser light converges to a focal plane in that layer, and the cell in focus is drawn blue. Right, the focal plane seen from above, as the microscope images it: about a dozen cell bodies, each a bright ring round a dark nucleus; the recorded cells are outlined blue and one, cell i, is filled. Below it, cell i's spike count in the 1 s after the grating on the first 8 trials: ${counts.join(', ')}.`} max={320} height={206}>
      {E => {
        const pia = 64, depth = 96, wm = 10, sw = 112, ox = 66, tip = 50;
        const plane = pia + depth * 0.235;
        const cells = [[24, false], [ox, true], [100, false]];
        const fx = Math.max(126, E - 104), fs = Math.min(100, E - fx - 2), fy = 40;
        return <g>
          <T x={2} y={18} a="start" c={hue.reading}>objective</T>
          <T x={2} y={36} a="start" c={hue.reading}>glass</T>
          <T x={2} y={49} a="start" c={hue.reading}>window</T>
          <L plain c={ink.axis} sw={1} p={[[42, 46], [ox - 10, pia - 5]]} />
          <T x={sw - 2} y={46} a="end" c={hue.reading}>skull</T>
          <L plain c={ink.axis} sw={1} p={[[sw - 18, 49], [sw - 22, pia - 7]]} />
          <Units>
            <CortexSlab at={{ x: 0, y: pia }} width={sw} depth={depth} white={wm} texture={0.55} vessels={false} seed={11} />
            <clipPath id={clip}><path d={`M0 ${pia}H${sw}V${pia + depth + wm}H0Z`} /></clipPath>
            <g clipPath={`url(#${clip})`}>{cells.map(([x, on]) => <Pyramidal key={x} at={{ x, y: plane, scale: 0.26 }} apical={50} length={40} highlight={on ? hue.cell : undefined} somaFill={on ? hue.cell : undefined} stroke={on ? hue.cell : tone.outline} />)}</g>
            <path d={`M0 ${pia - 9}H${ox - 16}V${pia - 1}H0Z M${ox + 16} ${pia - 9}H${sw}V${pia - 1}H${ox + 16}Z`} fill={tone.bone} stroke={tone.boneLine} {...line(0.8)} />
            <path d={`M${ox - 16} ${pia - 5.6}H${ox + 16}v1.6H${ox - 16}Z`} fill={tone.pale} fillOpacity={0.35} stroke={tone.pale} {...line(0.7)} />
            <Objective x={ox} tip={tip} />
            <path d={`M${ox - 3} ${tip}L${ox} ${plane}L${ox + 3} ${tip}`} fill="none" stroke={hue.cell} strokeWidth={1} strokeDasharray="2 1.6" vectorEffect="non-scaling-stroke" />
          </Units>
          <L plain c={hue.cell} sw={1.3} dash="5 3" p={[[0, plane], [sw, plane]]} />
          <T x={sw / 2} y={pia + depth + wm + 14} c={ink.muted}>visual cortex</T>
          {/* zoom: the plane seen from above */}
          <L c={hue.cell} sw={1.2} dash="3 2" p={[[sw + 2, plane], [fx - 3, fy + fs * 0.5]]} />
          <T x={fx + fs / 2} y={fy - 20} c={hue.cell}>focal plane,</T>
          <T x={fx + fs / 2} y={fy - 7} c={hue.cell}>from above</T>
          <L plain close c={ink.line} fill={tone.fluid} o={1} sw={1.2} p={[[fx, fy], [fx + fs, fy], [fx + fs, fy + fs], [fx, fy + fs]]} />
          {SOMATA.map(([u, v], i) => {
            const x = fx + 6 + (fs - 12) * u, y = fy + 6 + (fs - 12) * v, mine = i % 3 !== 2;
            return <g key={i}>
              <C x={x} y={y} r={4.6} c={mine ? hue.cell : ink.axis} fill={i === CELL_I ? hue.cell : tone.white} sw={mine ? 1.6 : 1} />
              <C x={x} y={y} r={1.9} c="none" fill={i === CELL_I ? tone.white : tone.fluid} sw={0} />
            </g>;
          })}
          <T x={fx + 6 + (fs - 12) * SOMATA[CELL_I][0] - 7} y={fy + 6 + (fs - 12) * SOMATA[CELL_I][1] - 7} a="end" c={hue.cell} b>cell i</T>
          <T x={fx} y={fy + fs + 14} a="start" c={hue.cell}>counts of cell i</T>
          {counts.map((k, i) => <T key={i} x={fx + 6 + (fs - 12) * i / 7} y={fy + fs + 30} c={hue.cell}>{String(k)}</T>)}
          <T x={fx} y={fy + fs + 44} a="start" c={ink.muted}>trials 1 to 8</T>
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Schematic, not to scale: cells are drawn far fewer and larger than they are, and the window and objective far smaller. Blue outlines: the recorded cells; the grey ones were not picked out. A two-photon microscope measures each cell’s calcium-dependent fluorescence, and spike counts are estimated from it; our simulation hands out counts directly [choice].</p>
  </Figure>;
}

/* ------------------------------------------------------------ how each reading is made */

function EyeFrame({ x, y, w = 54, h = 36, pupil, fit = true }) {
  const cx = x + w / 2, cy = y + h / 2;
  const lid = [[cx - 21, cy], [cx - 10, cy - 10.5], [cx + 8, cy - 11], [cx + 21, cy - 1], [cx + 9, cy + 9.5], [cx - 10, cy + 9]];
  const clip = useId().replace(/:/g, '');
  return <Units>
    <path d={`M${x} ${y}h${w}v${h}h${-w}Z`} fill={tone.skin} stroke={tone.outline} {...line(0.9)} />
    <clipPath id={clip}><path d={smooth(lid, true)} /></clipPath>
    <path d={smooth(lid, true)} fill={tone.white} stroke={tone.outline} {...line(1)} />
    <g clipPath={`url(#${clip})`}>
      <path d={ring(cx, cy, 10)} fill={tone.grey} stroke={tone.faint} {...line(0.7)} />
      <path d={ring(cx, cy, pupil)} fill={tone.fluid} stroke="none" />
      <path d={ring(cx - pupil * 0.45, cy - pupil * 0.45, 0.9)} fill={tone.pale} stroke="none" />
    </g>
    {fit && <path d={smooth(ellipse(cx, cy, pupil + 0.6, pupil + 0.4, 0, 360, 24), true)} fill="none" stroke={hue.reading} strokeDasharray="1.6 1.2" {...line(0.9)} />}
    {fit && <path d={`M${cx - pupil} ${cy + h / 2 - 3.4}H${cx + pupil}M${cx - pupil} ${cy + h / 2 - 5}v3.2M${cx + pupil} ${cy + h / 2 - 5}v3.2`} fill="none" stroke={hue.reading} {...line(1)} />}
  </Units>;
}

export function ReadingsFigure() {
  // whiskers in a second video frame: the same fan turned a little, drawn faint
  const clip = useId().replace(/:/g, '');
  const head = { x: 8, y: 232, scale: 1.75 };
  return <Figure id="readings">
    <Canvas label="How each reading of a state is made, in three rows. Pupil camera: two infrared frames of a mouse's eye, calm with a small pupil and aroused with a large one; a dashed ellipse is fitted to the pupil in each frame and its width is the pupil diameter. Wheel: the running wheel with a rotary encoder on its axle, which counts how far the wheel turns; turns per second times the circumference give running speed in cm/s. Face camera: the side of the head with the whisker pad boxed; the whiskers drawn in two positions, one frame after the other; the change between frames, pixel by pixel, makes a motion image, and principal components reduce it to 8 numbers per frame." max={320} height={266}>
      {E => {
        const rx = Math.max(128, E * 0.5);
        return <g>
          <T x={2} y={11} a="start" c={hue.reading} b>pupil camera</T>
          <EyeFrame x={2} y={17} pupil={3.2} />
          <EyeFrame x={64} y={17} pupil={7} />
          <T x={29} y={66} c={ink.muted}>calm</T>
          <T x={91} y={66} c={hue.arousal}>aroused</T>
          <T x={rx} y={34} a="start" c={hue.reading}>diameter of the</T>
          <T x={rx} y={47} a="start" c={hue.reading}>fitted ellipse</T>
          <T x={2} y={88} a="start" c={hue.reading} b>wheel</T>
          <Units>
            <Wheel x={34} y={119} r={24} floor={146} />
            <path d={ring(34, 119, 6.4)} fill={tone.skinNear} stroke={hue.reading} {...line(1.1)} />
            {Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; return <path key={i} d={`M${34 + 3.6 * Math.cos(a)} ${119 + 3.6 * Math.sin(a)}L${34 + 5.8 * Math.cos(a)} ${119 + 5.8 * Math.sin(a)}`} fill="none" stroke={hue.reading} {...line(0.8)} />; })}
          </Units>
          <L plain c={ink.axis} sw={1} p={[[40, 116], [rx - 4, 112]]} />
          <T x={rx} y={115} a="start" c={hue.reading}>rotary encoder</T>
          <T x={rx} y={128} a="start" c={hue.reading}>speed, cm/s</T>
          <T x={2} y={160} a="start" c={hue.reading} b>face camera</T>
          <L plain c={hue.reading} sw={1} dash="2 2" p={[[8, 164], [8, 193]]} />
          <Units>
            <clipPath id={clip}><path d="M0 194H64V232H0Z" /></clipPath>
            <g clipPath={`url(#${clip})`}>
              <Rodent at={head} />
              {[150, 160, 170, 180, 190].map((a, i) => {
                const p0 = rodentPoint('whiskerPad', head), L = 34, t = (a + 14) * Math.PI / 180;
                return <path key={i} d={smooth([p0, [p0[0] + 0.5 * L * Math.cos(t - 0.05), p0[1] + 0.5 * L * Math.sin(t - 0.05)], [p0[0] + L * Math.cos(t), p0[1] + L * Math.sin(t)]])} fill="none" stroke={hue.reading} strokeOpacity={0.85} {...line(0.8)} />;
              })}
            </g>
          </Units>
          <R x={0} y={194} w={64} h={38} r={0} c={hue.reading} dash="3 2" sw={1.2} />
          <T x={32} y={252} c={ink.muted}>two frames</T>
          <L c={hue.reading} sw={1.2} p={[[70, 216], [86, 216]]} />
          {Array.from({ length: 24 }, (_, i) => {
            const c = i % 6, r = Math.floor(i / 6), lit = [1, 2, 7, 8, 9, 13, 14, 20].includes(i);
            return <R key={i} x={90 + 5 * c} y={206 + 5 * r} w={5} h={5} r={0} c={ink.axis} fill={lit ? hue.reading : tone.fluid} o={lit ? 0.75 : 1} sw={0.5} />;
          })}
          <T x={105} y={252} c={ink.muted}>change</T>
          <L c={hue.reading} sw={1.2} p={[[124, 216], [138, 216]]} />
          {[0.9, 0.55, 0.4, 0.3, 0.22, 0.16, 0.12, 0.08].map((v, i) => <R key={i} x={142 + 7 * i} y={228 - 26 * v} w={5} h={26 * v} r={0} c={hue.reading} fill={hue.reading} o={0.5} sw={1} />)}
          <L plain c={ink.axis} sw={1} p={[[140, 228], [199, 228]]} />
          <T x={170} y={252} c={ink.muted}>8 numbers</T>
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Schematic. A pupil camera films the eye in infrared light, so the dark pupil stands out whatever the screen shows; a wheel’s encoder counts slots as the axle turns; a face camera’s frames are compared one with the next and the motion is compressed into a few components. Each reading has its own unit, noise and lag. In our simulation they are generated, not filmed [choice].</p>
  </Figure>;
}

/* ------------------------------------------------------------ the attention experiment (Buffalo et al. 2009) */

function GratingPatch({ x, y, r, stripes = 6, colour = tone.pale }) {
  const clip = useId().replace(/:/g, '');
  const bars = Array.from({ length: stripes }, (_, i) => {
    const u = -r + (2 * r) * (i + 0.25) / stripes, w = r / stripes;
    return `M${x + u - r} ${y + r}L${x + u + r} ${y - r}L${x + u + r + w} ${y - r}L${x + u - r + w} ${y + r}Z`;
  }).join('');
  return <Units>
    <clipPath id={clip}><path d={ring(x, y, r)} /></clipPath>
    <path d={ring(x, y, r)} fill={tone.fluid} stroke={tone.faint} {...line(0.8)} />
    <path d={bars} clipPath={`url(#${clip})`} fill={colour} fillOpacity={0.5} stroke="none" />
  </Units>;
}

export function AttentionFigure() {
  return <Figure id="attention">
    <Canvas label="The attention experiment of Buffalo and colleagues, 2009. Left: the screen as the monkey sees it, a fixation point in the middle and a drifting grating on each side; the attended grating is ringed with a dashed line; the monkey reports a colour change in that grating. Right: a rhesus monkey seated, facing the screen, gazing at the fixation point, with a recording electrode entering the back of its head over visual cortex (areas V1, V2 and V4 were recorded). Which grating to attend was set by two instruction trials at the start of each block, so the screen is the same in both conditions." max={320} height={174}>
      {E => {
        const sx = 2, sy = 24, sw = 124, sh = 74;
        const mon = { x: Math.min(E - 86, 170), y: 142, scale: 1.65 };
        const eye = macaquePoint('eye', mon), brain = macaquePoint('brain', mon);
        const wireTip = [brain[0] + 6, brain[1] + 3];
        return <g>
          <T x={sx} y={12} a="start" c={hue.reading} b>the screen</T>
          <R x={sx} y={sy} w={sw} h={sh} r={1} c={ink.line} fill={tone.fluid} o={1} sw={1.4} />
          <GratingPatch x={sx + 30} y={sy + 44} r={17} />
          <GratingPatch x={sx + sw - 30} y={sy + 44} r={17} />
          <C x={sx + sw / 2} y={sy + 44} r={1.8} c={hue.reading} fill={hue.reading} sw={1} />
          <T x={sx + sw / 2} y={sy + 16} c={ink.muted}>fixation</T>
          <L plain close c={hue.reading} sw={1.6} dash="3 2.4" p={Array.from({ length: 30 }, (_, i) => [sx + 30 + 21 * Math.cos(2 * Math.PI * i / 30), sy + 44 + 21 * Math.sin(2 * Math.PI * i / 30)])} />
          <T x={sx + 30} y={sy + sh + 14} c={hue.reading}>attended</T>
          <T x={sx + sw - 30} y={sy + sh + 14} c={ink.muted}>ignored</T>
          <L plain c={ink.muted} sw={1} dash="2 3" p={[[sx + sw + 2, sy + 44], [eye[0] - 2, eye[1]]]} />
          <Units>
            <Macaque at={mon} reach={false} />
            <Microwire at={{ x: wireTip[0], y: wireTip[1], scale: 0.32, rotate: 48 }} length={70} />
          </Units>
          <T x={E - 2} y={12} a="end" c={hue.cell}>electrode:</T>
          <T x={E - 2} y={25} a="end" c={hue.cell}>V1, V2, V4</T>
          <L plain c={ink.axis} sw={1} p={[[E - 30, 29], [wireTip[0] + 14, wireTip[1] - 14]]} />
          <T x={mon.x + 26} y={mon.y + 26} c={ink.muted}>rhesus monkey</T>
        </g>;
      }}
    </Canvas>
    <p className="nst-caption-note">Schematic, after the task described by Buffalo et al. (2009); the monkey and the screen are not to scale. Two instruction trials at the start of each block told the monkey which grating to watch, so the screen is the same in both conditions and only the state differs.</p>
  </Figure>;
}

/* ------------------------------------------------------------ two interventions: set the face, silence the cells */

export function InterveneFigure() {
  const head = { x: 66, y: 118, scale: 3 };
  const pad = rodentPoint('whiskerPad', head), win = rodentPoint('window', head);
  const tip = [pad[0] - 3, pad[1] + 13], u = [(pad[0] - tip[0]) / Math.hypot(pad[0] - tip[0], pad[1] - tip[1]), (pad[1] - tip[1]) / Math.hypot(pad[0] - tip[0], pad[1] - tip[1])];
  const arc = d => { const c = [tip[0] + d * u[0], tip[1] + d * u[1]], n = [-u[1], u[0]], w = 1.6 + d * 0.28; return smooth([[c[0] + w * n[0] - 1.2 * u[0], c[1] + w * n[1] - 1.2 * u[1]], c, [c[0] - w * n[0] - 1.2 * u[0], c[1] - w * n[1] - 1.2 * u[1]]]); };
  const puffs = [0.06, 0.19, 0.27, 0.48, 0.55, 0.81, 0.93];
  return <Figure id="intervene">
    <Canvas label="Two interventions on a head-fixed mouse, drawn larger than in the rig. An air-puff nozzle points up at the whisker pad: a puff, at times chosen at random by the experimenter, moves the whiskers and face, so the face is set rather than watched. An optical fibre comes down to the window in the skull, between the head plate's two arms; light from it can silence the cells below. Underneath, a time line with puffs marked at irregular times." max={320} height={196}>
      {E => <g>
        <Units>
          <Rodent at={head} headplate />
          <path d={tube([[tip[0] + 30, tip[1] + 40], [tip[0] + 10, tip[1] + 18], tip], [1.8, 1.8, 1.3], [1.8, 1.8, 1.3], { capEnd: false })} fill={tone.pale} stroke={tone.outline} {...line(0.8)} />
          {[3.5, 6.5, 9.5].map(d => <path key={d} d={arc(d)} fill="none" stroke={hue.reading} {...line(1.1)} />)}
          <path d={tube([[win[0] + 14, 0], [win[0] + 3, win[1] - 26], [win[0], win[1] - 8]], [1.2, 1.2, 1.2], [1.2, 1.2, 1.2], { capEnd: false })} fill={tone.pale} stroke={tone.outline} {...line(0.8)} />
          <path d={`M${win[0] - 2.8} ${win[1] - 10}h5.6v3.2h-5.6Z`} fill={tone.pale} stroke={tone.outline} {...line(0.7)} />
          <path d={`M${win[0] - 1.6} ${win[1] - 6.8}L${win[0] - 5.5} ${win[1] + 3}L${win[0] + 5.5} ${win[1] + 3}L${win[0] + 1.6} ${win[1] - 6.8}Z`} fill={hue.reading} fillOpacity={0.45} stroke="none" />
        </Units>
        <T x={2} y={14} a="start" c={hue.reading}>optical fibre:</T>
        <T x={2} y={27} a="start" c={hue.reading}>light silences</T>
        <T x={2} y={40} a="start" c={hue.reading}>the cells (C)</T>
        <L plain c={ink.axis} sw={1} p={[[90, 24], [win[0] + 4, 22]]} />
        <T x={2} y={128} a="start" c={hue.reading}>air puff:</T>
        <T x={2} y={141} a="start" c={hue.reading}>sets the face</T>
        <L plain c={ink.axis} sw={1} p={[[84, 131], [tip[0] + 18, tip[1] + 28]]} />
        <T x={2} y={168} a="start" c={hue.reading}>puffs</T>
        <L plain c={ink.axis} sw={1.2} p={[[46, 170], [E - 4, 170]]} />
        {puffs.map(v => <L key={v} plain c={hue.reading} sw={1.8} p={[[46 + (E - 50) * v, 170], [46 + (E - 50) * v, 160]]} />)}
        <T x={E - 4} y={186} a="end" c={ink.muted}>times chosen by a coin</T>
        <T x={46} y={186} a="start" c={ink.muted}>time</T>
      </g>}
    </Canvas>
    <p className="nst-caption-note">Schematic, not to scale; the fibre and nozzle are drawn larger than they are. The puff is the intervention the page simulates (the face set at random times); the fibre stands for any way of silencing cells, such as light-gated channels expressed in them. Our wiring lab sets the face and silences the cell by changing the simulation’s rules; nothing here is a real experiment.</p>
  </Figure>;
}

/* ------------------------------------------------------------ the lick task of section 5 */

/** The top of a large running wheel seen side on, its lower part cut off by the frame at y = `cut`
 *  (drawn only where it shows, so no hidden outline lies under the labels below it). */
function WheelTop({ x, y, r, cut }) {
  const arc = rr => { const dy = cut - y, dx = Math.sqrt(Math.max(0, rr * rr - dy * dy)); return [[x - dx, cut], [x + dx, cut], dx]; };
  const [a, b] = arc(r), [c, d] = arc(r - 3);
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const t = (i * 45 + 10) * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);
    let len = r - 3.4;
    if (uy > 0) len = Math.min(len, (cut - y) / uy);
    return `M${x + 3.2 * ux} ${y + 3.2 * uy}L${x + len * ux} ${y + len * uy}`;
  }).join('');
  return <g>
    <path d={`M${a[0]} ${a[1]}A${r} ${r} 0 1 1 ${b[0]} ${b[1]}Z`} fill={tone.bone} stroke={tone.outline} {...line(1.1)} />
    <path d={`M${c[0]} ${c[1]}A${r - 3} ${r - 3} 0 1 1 ${d[0]} ${d[1]}`} fill={tone.tissue} stroke={tone.faint} {...line(0.7)} />
    <path d={spokes} fill="none" stroke={tone.faint} {...line(0.9)} />
    <path d={ring(x, y, 3.2)} fill={tone.white} stroke={tone.outline} {...line(0.8)} />
    <path d={ring(x, y, 1)} fill={tone.outline} stroke="none" />
  </g>;
}

export function TaskFigure() {
  const mouse = { x: 54, y: 86, scale: 1.1 };
  const mouth = rodentPoint('mouth', mouse), eye = rodentPoint('eye', mouse), plateEnd = rodentPoint('headplateEnd', mouse);
  const clamp = [plateEnd[0] + 6.5, plateEnd[1] - 3.6], clampLocal = [(clamp[0] - mouse.x) / mouse.scale, (clamp[1] - mouse.y) / mouse.scale];
  const spout = [mouth[0] - 1.4, mouth[1] + 1.6], pcam = [96, 42];
  return <Figure id="task">
    <Canvas label="The task of section 5 drawn as a rig. A head-fixed mouse on a wheel faces a screen that shows, on each trial, either a grating or a blank grey screen, chosen by a coin. A pupil camera films the eye before the stimulus. A metal lick spout sits in front of the mouth; a sensor on the spout counts licks, and the task asks the mouse to lick after a grating. An aroused mouse licks more, also after a blank." max={320} height={186}>
      {E => <g>
        <T x={2} y={12} a="start" c={hue.reading}>grating or blank:</T>
        <T x={2} y={25} a="start" c={hue.reading}>a coin decides</T>
        <Units>
          <WheelTop x={116} y={147} r={60} cut={170} />
          <Monitor x={8} top={42} w={16} h={56} skew={5} foot={160} />
          <Rodent at={mouse} tail="hanging" headplate clampTo={clampLocal} />
          <Camera x={pcam[0]} y={pcam[1]} angle={Math.atan2(eye[1] - pcam[1], eye[0] - pcam[0]) * 180 / Math.PI} />
          <path d={tube([[spout[0] - 4, spout[1] + 44], [spout[0] - 3, spout[1] + 14], spout], [1.1, 1.1, 0.8], [1.1, 1.1, 0.8], { capEnd: false })} fill={tone.pale} stroke={tone.outline} {...line(0.7)} />
          <path d={`M${spout[0] - 8} ${spout[1] + 44}h8v9h-8Z`} fill={tone.white} stroke={tone.outline} {...line(0.7)} />
          <path d={ring(spout[0] - 0.4, spout[1] + 1.8, 0.9)} fill={tone.pale} stroke="none" />
        </Units>
        <L plain c={ink.axis} sw={1} p={[[pcam[0] + 3, pcam[1] - 4], [E - 100, 16]]} />
        <T x={E - 96} y={19} a="start" c={hue.reading}>pupil camera</T>
        <L plain c={ink.axis} sw={1} p={[[spout[0] - 8, spout[1] + 52], [40, 166]]} />
        <T x={2} y={180} a="start" c={hue.reading}>lick spout and sensor</T>
      </g>}
    </Canvas>
    <p className="nst-caption-note">Schematic, not to scale. Section 1’s clock applies: the pupil is read in the second before the stimulus, the lick comes after it. Our task is simulated; the rig shows where each number would come from.</p>
  </Figure>;
}
