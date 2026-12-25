import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink, signed } from './RmoShared.jsx';
import { Axes, NOTCHES, clipped, leashName } from './RmoFigures.jsx';
import { LIKED, REF, bestOf, covariance, kl, likeliest, mean, score, smallTree, text, tilt, tiltAt } from '../../../data/reward-models-model.js';
import { weights } from '../../../data/reward-models-results.js';

/* Labs of the lesson on learned rewards. Everything is computed in the page, over all 9,331 answers. */

const GROUPS = [0, 1, 2, 3, 4].map(g => [g, 'ABCDE'[g]]);
const sweep = points => NOTCHES.map(t => { const p = tilt(points, t); return { promised: mean(p, points), received: mean(p, LIKED), far: kl(p) }; });
const ticksOf = xs => [[0, '5'], [NOTCHES.indexOf(0.5), '0.5'], [NOTCHES.indexOf(0.05), '.05'], [NOTCHES.length - 1, 'none']].map(([k, name]) => [k, name, xs]);

export function LeashLab() {
  const [group, setGroup] = useState(0), [notch, setNotch] = useState(NOTCHES.indexOf(0.5));
  const points = group === 'taste' ? LIKED : score('words', weights.words['1000'][group]);
  const line = useMemo(() => sweep(points), [points]), leash = NOTCHES[notch], p = useMemo(() => tilt(points, leash), [points, leash]), now = line[notch];
  const slope = covariance(p, LIKED, points);
  return <FlowLab id="rmo-leash-lab" label="When do more points stop pleasing the callers?">
    <Canvas label={`Leash ${leashName(leash)}: promised ${fixed(now.promised, 2)}, received ${fixed(now.received, 2)}.`} height={186} max={300}>
      {E => { const x0 = 26, x1 = E - 12, y0 = 26, y1 = 142, xs = k => x0 + k / (NOTCHES.length - 1) * (x1 - x0), ys = v => y1 - (v + 7.2) / 12.6 * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={ticksOf()} yTicks={[[-6, '−6'], [-3, '−3'], [0, '0'], [3, '3']]} xName="leash, ever looser" yName="gain over the clerks" />
        <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
        <L plain c={ink.hope} sw={2.4} dash="7 3" p={line.map((d, k) => [xs(k), ys(d.promised)])} /><L plain c={ink.got} sw={2.4} p={line.map((d, k) => [xs(k), ys(d.received)])} />
        <C x={xs(notch)} y={ys(now.promised)} r={4.4} c={ink.hope} fill={ink.hope} /><C x={xs(notch)} y={ys(now.received)} r={4.4} c={ink.got} fill={ink.got} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Leash" value={notch} onChange={setNotch} min={0} max={NOTCHES.length - 1} step={1} format={k => leashName(NOTCHES[k])} />
      <FlowChoice label="Points from" value={group} onChange={setGroup} options={[...GROUPS.map(([g, name]) => [g, `callers ${name}`]), ['taste', 'their own taste']]} />
    </FlowControls>
    <FlowReadout>Promised <strong>{signed(now.promised, 2)}</strong>, received <strong>{signed(now.received, 2)}</strong>, KL {fixed(now.far, 2)}. {leash === 0 ? 'The leash is off: only the favourite is left.' : slope > 0.0005 ? 'A little more slack would raise what callers receive.' : slope < -0.0005 ? 'A little more slack would lower what callers receive.' : 'A little more slack would hardly change what callers receive.'}</FlowReadout>
    <p className="rmo-group">The likeliest answers now:</p>
    <ul className="rmo-answers">{likeliest(p, 3).filter(i => p[i] > 0.0005).map(i => <li key={i}><strong>{text(i)}</strong><span>chance {fixed(p[i], 2)}, scorer {signed(points[i], 2)}, callers {signed(LIKED[i], 2)}</span></li>)}</ul>
    <Key items={[{ name: 'promised: average points of the scorer', line: true, dash: '7 3', c: ink.hope }, { name: 'received: average of what callers like', line: true, c: ink.got }]} />
  </FlowLab>;
}

const KINDS = [['words', 'words'], ['words+repeats', 'words and repeats'], ['hears more', 'hears more']];
export function ScorerLab() {
  const [kind, setKind] = useState('words'), [asked, setAsked] = useState('1000'), [group, setGroup] = useState(0);
  const points = score(kind, weights[kind][asked][group]);
  const line = useMemo(() => sweep(points), [points]);
  const best = line.reduce((b, d, k) => (d.received > line[b].received + 1e-9 ? k : b), 0), last = line[line.length - 1].received, falls = line[best].received - last;
  const favourite = likeliest(tilt(points, 0), 1)[0];
  return <FlowLab id="rmo-scorer-lab" label="What does the scorer hear, and how much was it told?">
    <Canvas label={`Received against the leash. Highest ${fixed(line[best].received, 2)} at leash ${leashName(NOTCHES[best])}; without a leash ${fixed(last, 2)}.`} height={174} max={300}>
      {E => { const x0 = 26, x1 = E - 12, y0 = 26, y1 = 130, xs = k => x0 + k / (NOTCHES.length - 1) * (x1 - x0), ys = v => y1 - (v + 3) / 5.2 * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={ticksOf()} yTicks={[[-3, '−3'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']]} xName="leash, ever looser" yName="received (cut below −3)" />
        <L plain c={ink.text} sw={1} dash="4 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
        {clipped(line.map((d, k) => [xs(k), d.received]), -3, 2.2).map((q, j) => <L key={j} plain c={ink.got} sw={2.6} p={q.map(([x, v]) => [x, ys(v)])} />)}
        <Mark x={xs(best)} y={ys(line[best].received)} shape="diamond" c={ink.text} size={4.4} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="The scorer hears" value={kind} onChange={setKind} options={KINDS} />
      <FlowChoice label="Comparisons" value={asked} onChange={setAsked} options={[['100', '100'], ['1000', '1,000'], ['10000', '10,000']]} />
      <FlowChoice label="Callers" value={group} onChange={setGroup} options={GROUPS} />
    </FlowControls>
    <FlowReadout>Best notch: leash <strong>{leashName(NOTCHES[best])}</strong>, received <strong>{signed(line[best].received, 2)}</strong>. Without a leash: <strong>{signed(last, 2)}</strong>{falls > 0.2 ? ', a fall.' : falls > 0.05 ? ', a little less.' : falls > 0.005 ? ', hardly less.' : ', no less.'} The scorer’s favourite: “{text(favourite)}”.</FlowReadout>
    <Key items={[{ name: 'received: average of what callers like', line: true, c: ink.got }, { name: 'the best notch', shape: 'diamond', c: ink.text }]} />
  </FlowLab>;
}

export function TreeLab() {
  const [leash, setLeash] = useState(1), [points, setPoints] = useState(2);
  const { V, start, first, second } = smallTree(leash, points);
  return <FlowLab id="rmo-tree-lab" label="How does a value travel back from the last word?">
    <Canvas label={`Start: value ${fixed(start, 2)}. Yes: value ${fixed(V.yes, 2)}, chance 0.5 before, ${fixed(first.yes, 2)} now. Until: value ${fixed(V.until, 2)}, chance 0.5 before, ${fixed(first.until, 2)} now.`} height={194} max={300}>
      {E => { const xb = 84, xe = E - 68; return <g>
        <T x={2} y={12} a="start" c={ink.muted}>start</T><T x={xb} y={12} a="start" c={ink.muted}>one word</T><T x={E - 2} y={12} a="end" c={ink.muted}>points</T>
        <R x={2} y={86} w={38} h={26} c={ink.hope} /><T x={21} y={103} c={ink.hope} b>{fixed(start, 2)}</T>
        {['yes', 'until'].map((w, i) => { const y = 52 + 94 * i; return <g key={w}>
          <L plain c={ink.got} sw={1 + 6 * first[w]} p={[[41, 99], [xb - 1, y]]} />
          <T x={xb + 19} y={y - 18} c={ink.text}>{w}</T><R x={xb} y={y - 13} w={38} h={26} c={ink.hope} /><T x={xb + 19} y={y + 4} c={ink.hope} b>{fixed(V[w], 2)}</T><T x={xb + 19} y={y + 26} c={ink.got}>0.5›{fixed(first[w], 2)}</T>
          {second[w].map(([name, p, v, q], j) => { const ye = y - 21 + 40 * j; return <g key={name}><L plain c={ink.got} sw={1 + 6 * q} p={[[xb + 39, y], [xe, ye]]} />
            <T x={xe + 5} y={ye + 2} a="start" c={ink.text}>{name}</T><T x={E - 2} y={ye + 2} a="end" c={ink.text} b>{fixed(v, 1)}</T><T x={xe + 5} y={ye + 15} a="start" c={ink.got}>{fixed(p, 1)}›{fixed(q, 2)}</T></g>; })}
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Leash" value={leash} onChange={setLeash} min={0.2} max={4} step={0.1} format={v => fixed(v, 1)} />
      <FlowSlider name="Points of “until eight”" value={points} onChange={setPoints} min={-1} max={3} step={0.5} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>“until” is worth <strong>{fixed(V.until, 2)}</strong>, “yes” {fixed(V.yes, 2)}. The chance of beginning with “until” goes from 0.50 to <strong>{fixed(first.until, 2)}</strong>.</FlowReadout>
    <Key items={[{ name: 'boxes: the soft value V of the words so far', shape: 'square', c: ink.hope, hollow: true }, { name: 'lines: the new chance; “0.5›0.88” is before and after', line: true, c: ink.got }]} />
  </FlowLab>;
}

export function BestLab() {
  const [n, setN] = useState(4), [group, setGroup] = useState(0);
  const points = score('words', weights.words['1000'][group]);
  const { b, t } = useMemo(() => { const b = bestOf(points, n); return { b, t: n > 1 ? tiltAt(points, kl(b)) : REF }; }, [points, n]);
  const rows = [['best of n', b, ink.got], ['tilt', t, ink.hope]].map(([name, p, c]) => ({ name, c, promised: mean(p, points), received: mean(p, LIKED), most: p.reduce((m, v, i) => Math.max(m, v / REF[i]), 0) }));
  const bound = Math.log(n) - (n - 1) / n;
  return <FlowLab id="rmo-best-lab" label="What does asking n times buy?">
    <Canvas label={rows.map(r => `${r.name}: promised ${fixed(r.promised, 2)}, received ${fixed(r.received, 2)}`).join('. ')} height={118} max={300}>
      {E => { const zero = 128, len = v => v * (E - zero - 40) / 1.7; return <g>
        {rows.map((r, i) => [['promised', r.promised], ['received', r.received]].map(([what, v], j) => { const y = 6 + 56 * i + 24 * j, w = Math.max(1, Math.abs(len(v))); return <g key={r.name + what}>
          {j === 0 && <T x={2} y={y + 24} a="start" c={r.c} b>{r.name}</T>}<T x={zero - 6 - (v < 0 ? w : 0)} y={y + 12} a="end" c={ink.neutral}>{what}</T>
          <R x={v < 0 ? zero - w : zero} y={y + 1} w={w} h={15} r={0} c={r.c} fill={r.c} o={j ? 0.6 : 0.12} /><T x={zero + 5 + (v < 0 ? 0 : w)} y={y + 12} a="start" c={ink.text}>{fixed(v, 2)}</T>
        </g>; }))}
        <L plain c={ink.axis} p={[[zero, 2], [zero, 114]]} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Answers drawn, n" value={n} onChange={setN} options={[1, 2, 4, 8, 16, 32, 64].map(v => [v, String(v)])} />
      <FlowChoice label="Callers" value={group} onChange={setGroup} options={GROUPS} />
    </FlowControls>
    <FlowReadout>{n === 1 ? <>One answer, nothing to choose: both are the clerks, gain 0.</> : <>Both have KL <strong>{fixed(kl(b), 2)}</strong> (the bound for n = {n} is {fixed(bound, 2)}). Best of {n} makes no answer more than {rows[0].most > n - 0.005 ? n : fixed(rows[0].most, 2)} times as likely, the tilt up to <strong>{Math.round(rows[1].most).toLocaleString('en-US')}</strong> times.</>}</FlowReadout>
  </FlowLab>;
}
