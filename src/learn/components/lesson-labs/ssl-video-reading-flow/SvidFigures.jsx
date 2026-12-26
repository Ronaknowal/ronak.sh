import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink, useScale } from './SvidShared.jsx';
import { FRAMES, PLACES, RUNS, RUN_NAMES, TOTAL, columns, draw, ladder, pictureAddress, visibleCopy } from '../../../data/ssl-video-model.js';
import { results } from '../../../data/ssl-video-results.js';
import { photos } from '../../../data/ssl-video-photos.js';

/* Drawings of the lesson on self-supervised learning from film.
 * Every drawing names its parts where they appear; nothing is told by hue alone. */

export const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const percent = v => `${Math.round(100 * v)}%`;
const WIDE = photos.about.wide, HIGH = photos.about.high;
const PICTURES = photos.film.map(values => pictureAddress(values, WIDE, HIGH));
const CHANGES = photos.difference.map(values => pictureAddress(values, WIDE, HIGH));
const ARM_INK = { 'place by place': ink.place, tube: ink.tube, 'blocks through time': ink.blocks };
const ARM_SHORT = { 'place by place': 'place by place', tube: 'tube', 'blocks through time': 'blocks' };

/** A grey picture with its own frame. */
function Pic({ x, y, w, src }) {
  const k = useScale(), h = (w * HIGH) / WIDE;
  return <g><image href={src} x={k(x)} y={k(y)} width={k(w)} height={k(h)} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
    <rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} fill="none" stroke={ink.axis} strokeWidth={1} /></g>;
}

/* ---------------------------------------------- 1. the window, and what changes */

export function WindowFigure() {
  const changed = photos.about.changed;
  return <Figure id="window">
    <Canvas max={320} height={E => 30 + 2 * ((E - 12) / FRAMES - 3) * HIGH / WIDE + 40} label={`Six pictures of one film of the toyshop window, and below them the difference between each pair of neighbours, drawn ${photos.about.differenceTimes} times stronger. Only ${percent(changed)} of the pixels really change: the engine's move. Everything else — the painted backdrop and the dust on the glass — is the same in every picture.`}>
      {E => {
        const w = (E - 12) / FRAMES - 3, h = w * HIGH / WIDE, left = i => 6 + i * (w + 3);
        return <g>
          <Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>the film</Tc>
          {PICTURES.map((src, i) => <g key={i}><Pic x={left(i)} y={16} w={w} src={src} />
            <T x={left(i) + w / 2} y={16 + h + 11} c={ink.muted}>{i + 1}</T></g>)}
          <Tc x={6} y={16 + h + 28} a="start" hi={E - 3} c={ink.place}>what changed</Tc>
          {CHANGES.map((src, i) => <Pic key={i} x={left(i + 1)} y={16 + h + 33} w={w} src={src} />)}
          <Tc x={E - 6} y={16 + 2 * h + 46} a="end" hi={E - 3} c={ink.text} b>{`${percent(changed)} of the pixels`}</Tc>
        </g>;
      }}
    </Canvas>
    <p className="svid-caption-note">The differences are drawn {photos.about.differenceTimes} times stronger than they are, or they would be invisible. The first picture has no difference beside it.</p>
  </Figure>;
}

/* ---------------------------------------------- 2. four ways of hiding */

const WAY_LIST = ['place by place', 'tube', 'whole pictures', 'blocks through time'];

export function HolesFigure({ share = 0.75, seed = 9 }) {
  const masks = WAY_LIST.map(way => ({ way, mask: draw(way, share, seed) }));
  return <Figure id="holes">
    <Key items={[{ name: 'hidden', shape: 'square', c: ink.rule }, { name: 'shown', shape: 'square', c: ink.line, hollow: true }]} />
    <Canvas max={320} height={26 + WAY_LIST.length * 70} label={`Four ways of hiding three quarters of a film, each on a grid of ${PLACES} places across and six pictures down. ${masks.map(({ way, mask }) => { const c = visibleCopy(mask); return `${way}: ${c.hidden} places hidden, ${c.anyTime} of them with the same place visible at some other time`; }).join('; ')}.`}>
      {E => {
        const cell = Math.min(7, (E - 150) / PLACES), gap = 2;
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>{`${PLACES} places across, ${FRAMES} down`}</Tc>
          {masks.map(({ way, mask }, k) => {
            const y0 = 22 + k * 70, c = visibleCopy(mask);
            return <g key={way}><T x={6} y={y0 + 10} a="start" c={ARM_INK[way] || ink.neutral} b>{way}</T>
              {mask.map((row, t) => row.map((hidden, p) => <R key={`${t}-${p}`} x={6 + p * (cell + gap)} y={y0 + 16 + t * (cell + 1)} w={cell} h={cell} r={0.5} sw={0.9} c={hidden ? ink.rule : ink.line} fill={hidden ? ink.rule : 'none'} o={hidden ? 0.75 : undefined} />))}
              <Tc x={E - 6} y={y0 + 24} a="end" hi={E - 3} c={ink.text}>{`${c.hidden} hidden`}</Tc>
              <Tc x={E - 6} y={y0 + 40} a="end" hi={E - 3} c={ink.text}>{`${c.anyTime} with a copy`}</Tc></g>;
          })}</g>;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------- 3. the visible copy, and the tube */

export function CopyFigure() {
  const row = results.leak.find(r => r.way === 'place by place' && r.share === 0.75);
  return <Figure id="copy">
    <Canvas max={300} height={128} label={`Left: a hidden place whose own place is still visible one picture earlier, so the picture before can simply be copied into it; that fills ${fixed(row.fillJust, 3)} of the hole. Right: a tube hides the same place in every picture, so there is nothing to copy, at any share.`}>
      {E => {
        const w = E / 2 - 10, cell = 11;
        const grid = (x0, hide) => <g>{Array.from({ length: 4 }, (_, t) => Array.from({ length: 4 }, (_, p) => {
          const hidden = hide(t, p);
          return <R key={`${t}-${p}`} x={x0 + p * (cell + 2)} y={30 + t * (cell + 2)} w={cell} h={cell} r={1} sw={1} c={hidden ? ink.rule : ink.line} fill={hidden ? ink.rule : 'none'} o={hidden ? 0.7 : undefined} />;
        }))}</g>;
        return <g>
          <Tc x={6} y={12} a="start" hi={E / 2 + 4} c={ink.place} b>place by place</Tc>
          <Tc x={E / 2 + 10} y={12} a="start" hi={E - 3} c={ink.tube} b>a tube</Tc>
          {grid(6, (t, p) => t === 2 && p === 1)}
          {grid(E / 2 + 10, (t, p) => p === 1)}
          <L c={ink.text} sw={1.8} head={4.5} p={[[6 + 1 * (cell + 2) + cell / 2, 30 + 1 * (cell + 2) + 3], [6 + 1 * (cell + 2) + cell / 2, 30 + 2 * (cell + 2) + cell - 2]]} />
          <Tc x={6} y={30 + 4 * (cell + 2) + 16} a="start" hi={E / 2 + 4} c={ink.text} b>{`copied: ${fixed(row.fillJust, 3)}`}</Tc>
          <Tc x={6} y={30 + 4 * (cell + 2) + 32} a="start" hi={E / 2 + 4} c={ink.muted}>{`${percent(row.justBefore)} of holes`}</Tc>
          <L plain sw={2.4} c={ink.text} p={[[E / 2 + 10 + 1 * (cell + 2) - 2, 30 + 1 * (cell + 2) + 2], [E / 2 + 10 + 1 * (cell + 2) + cell + 2, 30 + 2 * (cell + 2) + cell - 2]]} />
          <L plain sw={2.4} c={ink.text} p={[[E / 2 + 10 + 1 * (cell + 2) - 2, 30 + 2 * (cell + 2) + cell - 2], [E / 2 + 10 + 1 * (cell + 2) + cell + 2, 30 + 1 * (cell + 2) + 2]]} />
          <Tc x={E / 2 + 10} y={30 + 4 * (cell + 2) + 16} a="start" hi={E - 3} c={ink.text} b>none to copy</Tc>
          <Tc x={E / 2 + 10} y={30 + 4 * (cell + 2) + 32} a="start" hi={E - 3} c={ink.muted}>0% at any share</Tc>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------- 4. why hiding more is a weak cure */

const STEPS = [6, 8, 16];
const DASH = { 6: undefined, 8: '5 3', 16: '2 3' };

export function ShareFigure() {
  const shares = Array.from({ length: 49 }, (_, i) => 0.5 + i * 0.01);
  return <Figure id="share">
    <Key items={STEPS.map(f => ({ name: `${f} pictures`, line: true, dash: DASH[f], c: f === 6 ? ink.place : f === 8 ? ink.tube : ink.blocks }))} />
    <Canvas max={320} height={156} label={`The chance that a hidden place is still visible at some other time, against the share hidden, for films of 6, 8 and 16 time steps. At nine tenths hidden it is ${fixed(1 - 0.9 ** 5, 2)} with six pictures and ${fixed(1 - 0.9 ** 15, 2)} with sixteen. Under a tube it is 0 at every share.`}>
      {E => {
        const x = s => 34 + (s - 0.5) / 0.48 * (E - 44), y = v => 112 - v * 92;
        return <g>
          <Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>chance of a copy elsewhere in time</Tc>
          <L plain c={ink.axis} p={[[34, 112], [E - 6, 112]]} /><L plain c={ink.axis} p={[[34, 20], [34, 112]]} />
          {[0, 0.5, 1].map(v => <g key={v}><T x={30} y={y(v) + 4} a="end" c={ink.muted}>{fixed(v, 1)}</T><L plain c={ink.axis} sw={0.8} p={[[32, y(v)], [34, y(v)]]} /></g>)}
          {[0.5, 0.75, 0.9, 0.95].map(s => <g key={s}><L plain c={ink.axis} sw={0.8} p={[[x(s), 112], [x(s), 115]]} /><Tc x={x(s)} y={131} hi={E - 3} c={ink.muted}>{percent(s)}</Tc></g>)}
          {STEPS.map(f => <L key={f} plain sw={2} dash={DASH[f]} c={f === 6 ? ink.place : f === 8 ? ink.tube : ink.blocks} p={shares.map(s => [x(s), y(1 - s ** (f - 1))])} />)}
          <L plain sw={2} c={ink.rule} p={[[34, y(0)], [E - 6, y(0)]]} />
          <Tc x={E - 6} y={y(0) - 6} a="end" hi={E - 3} c={ink.rule} b>a tube: 0 at every share</Tc>
          <Tc x={6} y={147} a="start" hi={E - 3} c={ink.muted}>share of places hidden</Tc>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------- 5. the two exams */

export function ExamsFigure() {
  const firstApart = RUN_NAMES.reduce((a, name) => ({ ...a, [name]: 1 + RUNS[name].findIndex((v, i) => RUN_NAMES.some(other => other !== name && RUNS[other][i] !== v)) }), {});
  return <Figure id="exams">
    <Key items={RUN_NAMES.map((name, i) => ({ name, line: true, dash: [undefined, '5 3', '2 3', '7 2 2 2'][i], c: [ink.place, ink.tube, ink.blocks, ink.rule][i] }))} />
    <Canvas max={320} height={176} label={`Left: the four engines, each four lit parts in a different arrangement. Right: where the engine stands in each picture, for the four timetables. All four start and end in the same place, so the two end pictures alone say nothing. The timetables part company at picture ${Math.min(...Object.values(firstApart)) + 1} at the earliest.`}>
      {E => {
        const left = 6, cell = 8, w = 4 * cell;
        const px = i => 112 + i / (FRAMES - 1) * (E - 124), py = v => 150 - v / TOTAL * 118;
        return <g>
          <Tc x={left} y={11} a="start" hi={104} c={ink.neutral}>four engines</Tc>
          {photos.engines.map((sprite, k) => <g key={k}>
            {sprite.map((lit, i) => <R key={i} x={left + (i % 4) * cell} y={20 + k * 34 + Math.floor(i / 4) * cell} w={cell} h={cell} r={0} sw={0.8} c={ink.line} fill={lit ? ink.engine : ink.fill} o={lit ? 0.95 : 1} />)}
            <T x={left + w + 6} y={20 + k * 34 + cell + 4} a="start" c={ink.muted}>{k + 1}</T></g>)}
          <Tc x={112} y={11} a="start" hi={E - 3} c={ink.neutral}>where it stands</Tc>
          <L plain c={ink.axis} p={[[112, py(0)], [E - 6, py(0)]]} /><L plain c={ink.axis} p={[[112, py(TOTAL)], [112, py(0)]]} />
          {RUN_NAMES.map((name, i) => <L key={name} plain sw={2} dash={[undefined, '5 3', '2 3', '7 2 2 2'][i]} c={[ink.place, ink.tube, ink.blocks, ink.rule][i]} p={columns(name).map((v, t) => [px(t), py(v)])} />)}
          {columns('steady').map((_, t) => <Tc key={t} x={px(t)} y={py(0) + 14} hi={E - 3} c={ink.muted}>{t + 1}</Tc>)}
          <Mark x={px(0)} y={py(0)} shape="circle" c={ink.text} size={3.4} hollow />
          <Mark x={px(FRAMES - 1)} y={py(TOTAL)} shape="circle" c={ink.text} size={3.4} hollow />
          <Tc x={E - 6} y={py(TOTAL) - 8} a="end" hi={E - 3} c={ink.text}>same place in picture 6</Tc>
          
        </g>;
      }}
    </Canvas>
    <p className="svid-caption-note">Ends marked with a ring: every timetable moves the engine {TOTAL} pixels in all. That is built into the test, so a rule that sees only the first and the last picture scores chance, {fixed(results.ceilings.ends, 2)}, whatever it does. A rule that sees only the first one, two, three or four pictures can reach at best {results.ceilings.ladder.slice(0, 4).map(v => fixed(v, 2)).join(', ')}.</p>
  </Figure>;
}

/* ---------------------------------------------- 6. what each filler can fill */

export function FillFigure() {
  const arms = results.arms, ways = results.arms;
  return <Figure id="fill">
    <Key items={[...arms.map(a => ({ name: `trained ${ARM_SHORT[a]}`, shape: 'square', c: ARM_INK[a] })), { name: 'the plain copying rule', line: true, dash: '5 3', c: ink.rule }, { name: 'nothing can do better', line: true, dash: '2 3', c: ink.muted }]} />
    <Canvas max={330} height={44 + ways.length * 62} label={ways.map(w => `On ${w} holes: ${arms.map(a => `${ARM_SHORT[a]} ${fixed(results.fill[a][w].mean, 3)}`).join(', ')}; the copying rule ${fixed(results.copyRule[w].miss, 3)}.`).join(' ')}>
      {E => {
        const x = v => 96 + Math.min(v, 1.05) / 1.05 * (E - 140);
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>what is left of a grey tone’s miss</Tc>
          {ways.map((w, k) => {
            const y0 = 22 + k * 62, floor = w === 'place by place' ? 1 - results.ceilings.placeCeiling : 1 - results.ceilings.tubeCeiling;
            return <g key={w}><Tc x={6} y={y0 + 12} a="start" hi={E - 3} c={ink.text}>{`on ${w}`}</Tc>
              {arms.map((a, i) => { const v = results.fill[a][w].mean; return <g key={a}>
                <R x={96} y={y0 + 16 + i * 13} w={x(v) - 96} h={9} r={1} sw={0} c="none" fill={ARM_INK[a]} o={0.8} />
                {results.fill[a][w].seeds.map((s, q) => <C key={q} x={x(s)} y={y0 + 20.5 + i * 13} r={1.6} c={ink.ground} fill={ink.text} sw={0.6} />)}
                <Tc x={E - 6} y={y0 + 24 + i * 13} a="end" hi={E - 3} c={ink.text}>{fixed(v, 3)}</Tc></g>; })}
              <L plain sw={1.6} dash="5 3" c={ink.rule} p={[[x(results.copyRule[w].miss), y0 + 14], [x(results.copyRule[w].miss), y0 + 56]]} />
              <L plain sw={1.6} dash="2 3" c={ink.muted} p={[[x(floor), y0 + 14], [x(floor), y0 + 56]]} /></g>;
          })}</g>;
      }}
    </Canvas>
    <p className="svid-caption-note">Six dots on each bar: the six seeds. The dashed line of the copying rule is at {fixed(results.copyRule['place by place'].miss, 3)} on place-by-place holes and at 1 on both kinds of tube, where it has nothing to copy. The dotted line is what no rule that sees one film can pass: {fixed(1 - results.ceilings.placeCeiling, 3)} on place-by-place holes and {fixed(1 - results.ceilings.tubeCeiling, 3)} on a tube, whose dust appears in no picture.</p>
  </Figure>;
}

/* ---------------------------------------------- 7. the two exams, measured */

export function ScoreFigure() {
  const rows = [...results.arms, 'untrained'];
  const exams = [['engine', 'which engine'], ['timetable', 'which timetable']];
  return <Figure id="score">
    <Key items={[{ name: 'trained filler', shape: 'square', c: ink.place }, { name: 'untrained encoder', shape: 'square', c: ink.muted }, { name: 'best rule without training', line: true, dash: '5 3', c: ink.rule }, { name: 'chance', line: true, dash: '2 3', c: ink.axis }]} />
    <Canvas max={330} height={32 + exams.length * 92} label={exams.map(([key, title]) => `${title}: ${rows.map(r => `${ARM_SHORT[r] || r} ${fixed(results.exams[r][key].mean, 4)}`).join(', ')}; best rule without training ${fixed(results.bestRule[key].score, 3)}; chance ${results.chance}.`).join(' ')}>
      {E => {
        const x = v => 96 + v * (E - 146);
        return <g>{exams.map(([key, title], k) => {
          const y0 = 14 + k * 92;
          return <g key={key}><Tc x={6} y={y0 + 10} a="start" hi={E - 3} c={ink.text} b>{title}</Tc>
            {rows.map((r, i) => { const v = results.exams[r][key].mean; return <g key={r}>
              <T x={6} y={y0 + 28 + i * 15} a="start" c={ink.muted}>{ARM_SHORT[r] || r}</T>
              <R x={96} y={y0 + 20 + i * 15} w={Math.max(0, x(v) - 96)} h={10} r={1} sw={0} c="none" fill={r === 'untrained' ? ink.muted : ARM_INK[r]} o={0.8} />
              {results.exams[r][key].seeds.map((s, q) => <C key={q} x={x(s)} y={y0 + 25 + i * 15} r={1.6} c={ink.ground} fill={ink.text} sw={0.6} />)}
              <Tc x={E - 6} y={y0 + 29 + i * 15} a="end" hi={E - 3} c={ink.text}>{fixed(v, 4)}</Tc></g>; })}
            <L plain sw={1.6} dash="5 3" c={ink.rule} p={[[x(results.bestRule[key].score), y0 + 16], [x(results.bestRule[key].score), y0 + 20 + rows.length * 15]]} />
            <L plain sw={1.6} dash="2 3" c={ink.axis} p={[[x(results.chance), y0 + 16], [x(results.chance), y0 + 20 + rows.length * 15]]} /></g>;
        })}</g>;
      }}
    </Canvas>
    <p className="svid-caption-note">Share of 2,000 test films named rightly, six seeds each, with the film’s own average over its pictures taken off for every arm alike; the plain reading is in the table below. The dashed line is the best rule that needs no training: {results.bestRule.engine.name} at {fixed(results.bestRule.engine.score, 3)} for the engine, {results.bestRule.timetable.name} at {fixed(results.bestRule.timetable.score, 3)} for the timetable.</p>
  </Figure>;
}

/* ---------------------------------------------- 8. four levers of the judge */

const JUDGE = [
  ['V-JEPA, K400', 'straight reader', 56.7, 'attention reader', 73.7, 'same one clip (their table 3)'],
  ['V-JEPA, SSv2', 'straight reader', 50.1, 'attention reader', 66.2, 'same one clip (their table 3)'],
  ['V-JEPA, K400', 'one clip', 73.7, 'eight clips', 80.9, 'attention reader (their table 14)'],
  ['VideoMAE, K400', 'one clip', 69.4, 'eight clips', 77.8, 'attention reader (their table 14)'],
];

export function JudgeFigure() {
  return <Figure id="judge">
    <Canvas max={330} height={36 + JUDGE.length * 62} label={JUDGE.map(([who, a, va, b, vb]) => `${who}: ${a} ${va}, ${b} ${vb}.`).join(' ')}>
      {E => {
        const x = v => 118 + (v - 45) / 45 * (E - 130);
        const axis = 28 + JUDGE.length * 62;
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>two frozen models, top-1 per cent</Tc>
          <L plain c={ink.axis} p={[[x(45), axis - 14], [x(90), axis - 14]]} />
          {[50, 60, 70, 80, 90].map(v => <g key={v}><L plain c={ink.axis} sw={0.8} p={[[x(v), axis - 14], [x(v), axis - 11]]} /><Tc x={x(v)} y={axis} hi={E - 3} c={ink.muted}>{v}</Tc></g>)}
          {JUDGE.map(([who, a, va, b, vb, note], k) => {
            const y0 = 20 + k * 62;
            return <g key={`${who}-${a}-${k}`}><Tc x={6} y={y0 + 10} a="start" hi={E - 3} c={ink.neutral}>{note}</Tc>
              <Tc x={6} y={y0 + 24} a="start" hi={E - 3} c={ink.text}>{who}</Tc>
              <L plain sw={2.4} c={ink.place} p={[[x(va), y0 + 20], [x(vb), y0 + 20]]} />
              <Mark x={x(va)} y={y0 + 20} shape="circle" c={ink.muted} size={3.6} />
              <Mark x={x(vb)} y={y0 + 20} shape="diamond" c={ink.tube} size={3.6} />
              <Tc x={x(va)} y={y0 + 38} hi={E - 3} c={ink.muted}>{`${a} ${fixed(va, 1)}`}</Tc>
              <Tc x={x(vb)} y={y0 + 52} hi={E - 3} c={ink.tube}>{`${b} ${fixed(vb, 1)}`}</Tc></g>;
          })}</g>;
      }}
    </Canvas>
    <p className="svid-caption-note">Top-1 per cent on frozen encoders, from the papers named. The reader and the number of clips are two different levers and are never added together: the first two rows hold the number of clips fixed, the last two hold the reader fixed.</p>
  </Figure>;
}
