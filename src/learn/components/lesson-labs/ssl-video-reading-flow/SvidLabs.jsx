import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, T, Tc, fixed, ink } from './SvidShared.jsx';
import { FRAMES, PLACES, RUN_NAMES, TOTAL, WAYS, columns, draw, exactAnyTime, exactJustBefore, ladder, visibleCopy } from '../../../data/ssl-video-model.js';
import { results } from '../../../data/ssl-video-results.js';

/* Labs of the lesson on self-supervised learning from film. Each shows a result at
 * once, with no question asked of the reader first. */

const percent = v => `${Math.round(100 * v)}%`;
const SHARES = [0.25, 0.5, 0.75, 0.9, 0.95];
const ARM_INK = { 'place by place': ink.place, tube: ink.tube, 'blocks through time': ink.blocks };
const SHORT = { 'place by place': 'place by place', tube: 'tube', 'blocks through time': 'blocks' };

/* ------------------------------------------------ 1. place the holes */

export function HolesLab() {
  const [way, setWay] = useState('place by place');
  const [share, setShare] = useState(75);
  const [seed, setSeed] = useState(9);
  const r = share / 100;
  const mask = useMemo(() => draw(way, r, seed), [way, r, seed]);
  const count = useMemo(() => visibleCopy(mask), [mask]);
  const tube = way === 'tube' || way === 'blocks through time';
  const real = count.hidden / (FRAMES * PLACES), pictures = mask.filter(row => row.every(Boolean)).length;
  const rounded = Math.round(100 * real) !== share;
  const unit = way === 'whole pictures' ? 'whole pictures' : tube ? 'whole places, the same in every picture' : 'whole places';
  return <FlowLab id="svid-holes-lab" label="Where can the answer still be copied from?">
    <Key items={[{ name: 'hidden', shape: 'square', c: ink.rule }, { name: 'hidden, and its own place is visible in another picture', shape: 'cross', c: ink.text }, { name: 'shown', shape: 'square', hollow: true, c: ink.line }]} />
    <Canvas label={`A film of ${FRAMES} pictures and ${PLACES} places, hidden ${way}, ${percent(r)} of the places. ${count.hidden} places are hidden and ${count.anyTime} of them have the same place visible at some other time.`} height={164} fit={0.4} max={300}>
      {E => {
        const cell = Math.min(16, (E - 20) / PLACES - 3), gap = 3;
        const wide = PLACES * (cell + gap), x0 = Math.max(8, (E - wide) / 2);
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>{`${PLACES} places across, ${FRAMES} down`}</Tc>
          {mask.map((row, t) => row.map((hidden, p) => {
            const x = x0 + p * (cell + gap), y = 18 + t * (cell + 2), m = [x + cell / 2, y + cell / 2], d = cell / 4;
            const copy = hidden && mask.some((other, q) => q !== t && !other[p]);
            return <g key={`${t}-${p}`}>
              <R x={x} y={y} w={cell} h={cell} r={1} sw={1} c={hidden ? ink.rule : ink.line} fill={hidden ? ink.rule : 'none'} o={hidden ? 0.65 : undefined} />
              {copy && <><L plain sw={1.6} c={ink.text} p={[[m[0] - d, m[1] - d], [m[0] + d, m[1] + d]]} /><L plain sw={1.6} c={ink.text} p={[[m[0] - d, m[1] + d], [m[0] + d, m[1] - d]]} /></>}</g>;
          }))}
          <Tc x={6} y={18 + FRAMES * (cell + 2) + 18} a="start" hi={E - 3} c={ink.text}>{`${count.hidden} of ${FRAMES * PLACES} hidden`}</Tc>
          <Tc x={6} y={18 + FRAMES * (cell + 2) + 34} a="start" hi={E - 3} c={ink.text} b>{`${count.anyTime} with a copy elsewhere`}</Tc></g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Hidden" value={way} onChange={setWay} options={WAYS.map(w => [w, w])} />
      <FlowSlider name="Share hidden" value={share} min={25} max={95} step={5} onChange={setShare} format={v => `${v}%`} />
      <div className="flow-choice"><button type="button" onClick={() => setSeed(seed + 1)}>Draw again</button></div>
    </FlowControls>
    <FlowReadout>{rounded && <>Only {unit} can be hidden, so {share}% becomes <strong>{count.hidden} of {FRAMES * PLACES}</strong> places, which is {percent(real)}. </>}{tube
      ? <>A tube hides a place in every picture at once, so <strong>none</strong> of the {count.hidden} hidden places has its own place visible anywhere else in time — at any share at all.</>
      : way === 'whole pictures'
        ? <><strong>{pictures} of the {FRAMES} pictures</strong> are hidden whole, and never more than {FRAMES - 1}. Every one of their {count.hidden} places is visible in each of the other {FRAMES - pictures} picture{FRAMES - pictures > 1 ? 's' : ''}, so <strong>all {count.hidden}</strong> have their own place visible at some other time: the chance is 1, whatever the share. The rule for independent coins does not apply to this way of hiding.</>
        : <><strong>{count.anyTime} of {count.hidden}</strong> hidden places have their own place visible at some other time. For holes drawn with independent coins the chance is one minus the share to the power {FRAMES - 1}, which is <strong>{fixed(exactAnyTime(r), 3)}</strong> here; our sampler hides an exact count, so the counted share differs a little. One picture earlier it is only {fixed(exactJustBefore(r), 3)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 2. what the picture before gives */

export function CopyLab() {
  const [way, setWay] = useState('place by place');
  const [share, setShare] = useState(75);
  const r = share / 100;
  const row = results.leak.find(q => q.way === way && q.share === r) || null;
  const rules = row && [['the picture before, same place', row.fillJust, ink.place],
    ['the nearest visible picture earlier', row.fillNearest, ink.tube],
    ['the visible places beside it', row.fillSideways, ink.blocks],
    ['nothing can do better', row.ceiling, ink.muted]];
  return <FlowLab id="svid-copy-lab" label="How much of a hidden place do the other pictures already give?">
    <Canvas label={row ? `Hidden ${way}, ${percent(r)}. Share filled: the picture before ${row.fillJust === null ? 'nothing to copy' : fixed(row.fillJust, 3)}; the nearest visible picture earlier ${row.fillNearest === null ? 'nothing to copy' : fixed(row.fillNearest, 3)}; the places beside it ${fixed(row.fillSideways, 3)}; the best any rule could do ${fixed(row.ceiling, 3)}.` : 'no measurement at this setting'} height={160} fit={0.42} max={320}>
      {E => {
        const unit = (E - 57) / 1.6, zero = 6 + 0.6 * unit, x = v => zero + Math.max(-0.6, Math.min(1, v)) * unit;
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>share of the hole filled</Tc>
          
          {rules && rules.map(([name, value, c], i) => {
            const y = 34 + i * 30;
            return <g key={name}><Tc x={6} y={y - 3} a="start" hi={E - 3} c={c}>{name}</Tc><L plain c={ink.axis} p={[[zero, y + 2], [zero, y + 16]]} />
              {value === null
                ? <Tc x={zero + 4} y={y + 13} a="start" hi={E - 3} c={ink.rule} b>nothing to copy</Tc>
                : <><R x={Math.min(zero, x(value))} y={y + 4} w={Math.abs(x(value) - zero)} h={10} r={1} sw={0} c="none" fill={c} o={0.8} />
                  <Tc x={E - 6} y={y + 13} a="end" hi={E - 3} c={ink.text}>{fixed(value, 3)}</Tc></>}</g>;
          })}</g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Hidden" value={way} onChange={setWay} options={WAYS.map(w => [w, w])} />
      <FlowChoice label="Share hidden" value={share} onChange={setShare} options={SHARES.map(v => [Math.round(100 * v), `${Math.round(100 * v)}%`])} />
    </FlowControls>
    <FlowReadout>{row ? <>{Math.round(100 * row.hidden) !== share && <>Only whole {way === 'whole pictures' ? 'pictures' : 'places'} can be hidden, so {share}% is really <strong>{percent(row.hidden)}</strong> of the places here. </>}{row.fillJust === null
      ? <>Hidden {way}, there is nothing to copy at all: the same place is hidden in every picture, so the copying rules fall back to one grey tone and fill <strong>0</strong>. The rule that averages the visible places beside it fills {fixed(row.fillSideways, 3)} — <strong>worse than a single grey tone</strong>, because the dust cannot be guessed sideways.</>
      : way === 'whole pictures'
        ? <>Where the picture before is visible, copying it fills <strong>{fixed(row.fillJust, 3)}</strong> of the hole. The rule that averages the places beside a hole has <strong>nothing to average</strong>: a hidden picture has no visible place in it at all. So that rule paints one grey tone and fills exactly 0 — equal to the grey tone, not worse.</>
        : <>Where the same place is visible one picture earlier, copying it fills <strong>{fixed(row.fillJust, 3)}</strong> of the hole, and that hardly changes with the share — what it copies does not move. The rule that averages the places beside it fills {fixed(row.fillSideways, 3)}, worse than a single grey tone: its bar points left of zero.</>}</> : 'No measurement was saved at this setting.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 3. the timetable ladder */

export function LadderLab() {
  const [seen, setSeen] = useState(1);
  const { mixed, best } = ladder(seen);
  return <FlowLab id="svid-ladder-lab" label="How many pictures does it take to tell the timetables apart?">
    <Key items={RUN_NAMES.map((name, i) => ({ name, line: true, dash: [undefined, '5 3', '2 3', '7 2 2 2'][i], c: [ink.place, ink.tube, ink.blocks, ink.rule][i] }))} />
    <Canvas label={`Seeing the first ${seen} picture${seen > 1 ? 's' : ''}, the timetables fall into ${mixed.length} group${mixed.length > 1 ? 's' : ''}: ${mixed.map(g => g.join(' and ')).join('; ')}. Best possible share right ${fixed(best, 2)}.`} height={168} fit={0.42} max={320}>
      {E => {
        const px = i => 40 + i / (FRAMES - 1) * (E - 54), py = v => 126 - v / TOTAL * 100;
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>where the engine stands</Tc>
          <R x={40} y={18} w={px(seen - 1) - 40} h={112} r={2} sw={0} c="none" fill={ink.text} o={0.09} />
          <L plain c={ink.axis} p={[[40, py(0)], [E - 8, py(0)]]} />
          {RUN_NAMES.map((name, i) => <L key={name} plain sw={2} dash={[undefined, '5 3', '2 3', '7 2 2 2'][i]} c={[ink.place, ink.tube, ink.blocks, ink.rule][i]} p={columns(name).map((v, t) => [px(t), py(v)])} />)}
          {columns('steady').map((_, t) => <Tc key={t} x={px(t)} y={py(0) + 15} hi={E - 3} c={t < seen ? ink.text : ink.muted}>{t + 1}</Tc>)}
          <Tc x={6} y={158} a="start" hi={E - 3} c={ink.text} b>{`best possible: ${fixed(best, 2)}`}</Tc></g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pictures the reader may see" value={seen} min={1} max={FRAMES} step={1} onChange={setSeen} />
    </FlowControls>
    <FlowReadout>{mixed.length === RUN_NAMES.length
      ? <>With {seen} pictures every timetable looks different, so the best possible share right is <strong>{fixed(best, 2)}</strong>.</>
      : <>With {seen} picture{seen > 1 ? 's' : ''} these still look the same: <strong>{mixed.filter(g => g.length > 1).map(g => g.join(' and ')).join('; ')}</strong>. The best possible share right is <strong>{fixed(best, 2)}</strong>, against a chance of {fixed(results.chance, 2)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 4. arm by arm */

export function ArmLab() {
  const [arm, setArm] = useState('place by place');
  const fill = results.fill[arm], swap = results.swapArms[arm];
  const exams = results.exams[arm], untrained = results.exams.untrained;
  return <FlowLab id="svid-arm-lab" label="What did each filler end up able to do?">
    <Key items={[{ name: 'this filler', shape: 'square', c: ARM_INK[arm] }, { name: 'the untrained encoder', line: true, dash: '2 3', c: ink.muted }, { name: 'the plain copying rule', line: true, dash: '5 3', c: ink.rule }]} />
    <Canvas label={`Trained ${arm}. Filling: ${results.arms.map(w => `${w} ${fixed(fill[w].mean, 3)}`).join(', ')}. Exams, with the film's average removed: engine ${fixed(exams.engine.mean, 4)}, timetable ${fixed(exams.timetable.mean, 4)}, against an untrained ${fixed(untrained.engine.mean, 4)} and ${fixed(untrained.timetable.mean, 4)}. The swap: ${fixed(swap.ownFilm, 3)} on its own film, ${fixed(swap.anotherDisplay, 3)} when the other pictures come from another display.`} height={210} fit={0.44} max={330}>
      {E => {
        const x = v => 108 + Math.min(v, 1.3) / 1.3 * (E - 152);
        return <g><Tc x={6} y={11} a="start" hi={E - 3} c={ink.neutral}>filling — lower is better</Tc>
          {results.arms.map((w, i) => { const y = 18 + i * 17, v = fill[w].mean; return <g key={w}>
            <Tc x={6} y={y + 9} a="start" hi={104} c={ink.muted}>{SHORT[w]}</Tc>
            <R x={108} y={y} w={Math.max(0, x(v) - 108)} h={10} r={1} sw={0} c="none" fill={ARM_INK[arm]} o={0.8} />
            <L plain sw={1.4} dash="5 3" c={ink.rule} p={[[x(results.copyRule[w].miss), y - 2], [x(results.copyRule[w].miss), y + 12]]} />
            <Tc x={E - 6} y={y + 9} a="end" hi={E - 3} c={ink.text}>{fixed(v, 3)}</Tc></g>; })}
          <Tc x={6} y={88} a="start" hi={E - 3} c={ink.neutral}>the swap — the others come from</Tc>
          {[['its own film', swap.ownFilm], ['the same display', swap.sameDisplay], ['another display', swap.anotherDisplay]].map(([name, v], i) => { const y = 95 + i * 17; return <g key={name}>
            <Tc x={6} y={y + 9} a="start" hi={104} c={ink.muted}>{name}</Tc>
            <R x={108} y={y} w={Math.max(0, x(v) - 108)} h={10} r={1} sw={0} c="none" fill={ARM_INK[arm]} o={0.8} />
            <Tc x={E - 6} y={y + 9} a="end" hi={E - 3} c={ink.text}>{fixed(v, 3)}</Tc></g>; })}
          <Tc x={6} y={160} a="start" hi={E - 3} c={ink.neutral}>two exams, average removed</Tc>
          {[['which engine', 'engine'], ['which timetable', 'timetable']].map(([name, key], i) => { const y = 167 + i * 17, v = exams[key].mean; return <g key={key}>
            <Tc x={6} y={y + 9} a="start" hi={104} c={ink.muted}>{name}</Tc>
            <R x={108} y={y} w={Math.max(0, x(v) - 108)} h={10} r={1} sw={0} c="none" fill={ARM_INK[arm]} o={0.8} />
            <L plain sw={1.4} dash="2 3" c={ink.muted} p={[[x(untrained[key].mean), y - 2], [x(untrained[key].mean), y + 12]]} />
            {exams[key].seeds.map((s, q) => <C key={q} x={x(s)} y={y + 5} r={1.5} c={ink.ground} fill={ink.text} sw={0.6} />)}
            <Tc x={E - 6} y={y + 9} a="end" hi={E - 3} c={ink.text}>{fixed(v, 4)}</Tc></g>; })}</g>;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Trained with holes" value={arm} onChange={setArm} options={results.arms.map(a => [a, a])} />
    </FlowControls>
    <FlowReadout>{arm === 'place by place'
      ? <>It fills its own kind of hole to <strong>{fixed(1 - fill[arm].mean, 3)}</strong>, better than the plain copying rule’s {fixed(results.copyRule[arm].fills, 3)} — and when the other five pictures come from another display its miss rises from {fixed(swap.ownFilm, 3)} to <strong>{fixed(swap.anotherDisplay, 3)}</strong>, in {swap.above} of {results.seeds.length} seeds. It copies. It is also the only arm above its own untrained start on both exams, in both readings.</>
      : <>It was never allowed to copy, and a swapped neighbour hardly touches it ({fixed(swap.ownFilm, 3)} to {fixed(swap.anotherDisplay, 3)}, above 0.3 in {swap.above} of {results.seeds.length} seeds). It fills a tube better than the arm that could copy. On the <strong>timetable</strong> it does not beat its own untrained start ({fixed(exams.timetable.mean, 4)} against {fixed(untrained.timetable.mean, 4)}). On the <strong>engine</strong> it {arm === 'tube' ? <>rose a little, {fixed(exams.engine.mean, 4)} against {fixed(untrained.engine.mean, 4)}, and by more in the plain reading</> : <>is not settled against it in this reading, {fixed(exams.engine.mean, 4)} against {fixed(untrained.engine.mean, 4)}, and a little above it in the plain one</>}, and stays well below the best rule’s {fixed(results.bestRule.engine.score, 3)}.</>}</FlowReadout>
  </FlowLab>;
}
