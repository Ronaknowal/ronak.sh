import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, Pick, R, T, ink, num } from './DocShared.jsx';
import { DOCUMENTS, charges, records, route, totalsBlock } from '../../../data/document-ai-model.js';

/* ------------------------------------------------------------ section 2: move the value */

const PLACES = [['right', 'right of the label'], ['below', 'below the label'], ['above', 'above the label'], ['blank', 'not printed']];

export function MoveLab() {
  const [place, setPlace] = useState('right'), [balance, setBalance] = useState(true), [down, setDown] = useState(5), [limit, setLimit] = useState(500);
  const block = useMemo(() => totalsBlock(place, balance), [place, balance]);
  const label = block.find(b => b.label.text === 'Total').label.box, list = charges(label, block.filter(b => b.value).map(b => b.value), down), best = list[0].charge !== null && list[0].charge < limit ? list[0] : null;
  const truth = place === 'blank' ? '' : '134.75', given = best ? best.text : '', right = given === truth, tall = Math.max(...block.flatMap(b => [b.label.box[3], b.value ? b.value.box[3] : 0]));
  const verdict = right ? (truth ? 'That is right.' : 'That is right: the page gives no total.') : !truth ? 'The page gives no total, so this value is invented.' : given ? 'The page says 134.75: a wrong value.' : 'The page says 134.75, so the value is missed.';
  return <FlowLab id="docai-move" label="When does the nearest value belong to another label?">
    <Canvas label={`Totals block with values ${PLACES.find(([k]) => k === place)[1]}. The rule returns ${given || 'an empty field'} for the total. ${verdict}`} max={300} height={E => (tall + 14) * E / 575 + 100}>
      {E => { const k = E / 575, X = v => 3 + v * k, Y = v => 4 + v * k, box = (b, props) => <R x={X(b[0]) - 2} y={Y(b[1]) - 2} w={(b[2] - b[0]) * k + 4} h={(b[3] - b[1]) * k + 4} {...props} />;
        return <g>{block.map(({ label: l, value: v }) => <g key={l.text}>
          <T x={X(l.box[0])} y={Y(l.box[3]) - 0.5} a="start" c={l.text === 'Total' ? ink.helper : ink.neutral} b={l.text === 'Total'}>{l.text}</T>
          {v && <T x={X(v.box[0])} y={Y(v.box[3]) - 0.5} a="start" c={ink.text}>{v.text}</T>}</g>)}
          {box(label, { c: ink.helper })}{best && box(best.box, { c: right ? ink.path : ink.bad, dash: right ? undefined : '5 4', sw: 2 })}
          {[0, 1, 2, 3, 4].map(i => { const c = list[i], y = tall * k + 26 + 16 * i; if (!c) return null; const chosen = best === c;
            return <g key={c.text}><T x={44} y={y} a="end" c={chosen ? ink.text : ink.muted} b={chosen}>{c.text}</T><T x={52} y={y} a="start" c={chosen ? ink.computed : ink.muted}>{c.charge === null ? 'left of or above it' : `${num(c.gap[0], 0)} + ${down} × ${num(c.gap[1], 0)} = ${num(c.charge, 0)}`}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="The values stand" value={place} onChange={setPlace} options={PLACES} />
      <FlowChoice label="Previous balance and amount due" value={balance} onChange={setBalance} options={[[true, 'printed'], [false, 'left out']]} />
      <FlowSlider name="Charge for a pixel down" value={down} min={1} max={20} step={1} onChange={setDown} />
      <FlowSlider name="Limit" value={limit} min={20} max={900} step={20} onChange={setLimit} />
    </FlowControls>
    <FlowReadout>The rule returns <strong>{given || 'an empty field'}</strong>. {verdict}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: choose the record together */

const say = choice => `${choice[0] || 'empty'} + ${choice[1] || 'empty'} = ${choice[2] || 'empty'}`;

export function TogetherLab() {
  const [which, setWhich] = useState('story'), [bonus, setBonus] = useState(0);
  const { chances, printed, note } = DOCUMENTS[which], all = useMemo(() => records(chances, bonus), [chances, bonus]), shown = all.slice(0, 4), best = all[0];
  const wrong = best.choice.filter((c, i) => c !== printed[i]).length, lo = -7, hi = 8;
  return <FlowLab id="docai-together" label="When does the bonus for a sum change the record, and when does it do harm?">
    <p className="docai-caption-note">A bar shows the score of one record. All bars start at −7, so a longer one is better. The violet part is the bonus.</p>
    <Canvas label={`The four best records at bonus ${num(bonus, 1)}: ${shown.map(r => `${say(r.choice)}, score ${num(r.score, 2)}`).join('; ')}.`} max={300} height={158}>
      {E => { const X = v => (Math.max(lo, v) - lo) / (hi - lo) * (E - 44);
        return <g>{shown.map((r, i) => { const y = 2 + 39 * i, a = X(r.base), b = X(r.score);
          return <g key={r.choice.join()}><T x={0} y={y + 10} a="start" c={i ? ink.muted : ink.text} b={!i}>{say(r.choice)}</T>
            <R x={0} y={y + 16} w={Math.max(1, a)} h={12} r={0} c={ink.box} fill="#1d3a42" />{r.holds && bonus > 0 && <R x={a} y={y + 16} w={b - a} h={12} r={0} c={ink.computed} fill="#3b3048" />}
            <T x={E} y={y + 26} a="end" c={ink.neutral}>{r.score.toFixed(2).replace('-', '−')}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Document" value={which} onChange={setWhich} options={Object.entries(DOCUMENTS).map(([k, d]) => [k, d.name])} />
      <FlowSlider name="Bonus" value={bonus} min={0} max={8} step={0.1} onChange={setBonus} format={v => v.toFixed(1)} />
    </FlowControls>
    <FlowReadout>First: <strong>{say(best.choice)}</strong>, {best.holds ? 'and the sum holds' : 'and the sum does not hold'}. {wrong ? `Compared with the page, ${wrong} of 3 fields ${wrong === 1 ? 'is' : 'are'} wrong.` : 'All three fields are right.'}{note && ` The page says ${note}.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: who sees this one? */

const LIMITS = [0, 100, 150, 200, 250, 300, 350, 400, Infinity];
const GROUPS = [['validation', 'validation layouts'], ['known', 'new layouts, known pieces'], ['new', 'layouts with a new piece'], ['misprint', 'misprinted totals']];

export function SendLab({ rows }) {
  const [group, setGroup] = useState('validation'), [sums, setSums] = useState('none'), [step, setStep] = useState(8), [price, setPrice] = useState(10);
  const part = rows[group], all = useMemo(() => LIMITS.map(l => route(part, l, sums, price)), [part, sums, price]), now = all[step], top = Math.max(1, route(part, Infinity, 'none', price).passedWrong);
  const name = i => (i === 0 ? 'send every record' : i === LIMITS.length - 1 ? 'not used' : `${LIMITS[i]}`);
  return <FlowLab id="docai-send" label="How many wrong records pass, and what does it cost to stop them?">
    <Canvas label={`Records sent to a person against wrong records passed. With these settings ${now.sent} of ${now.all} are sent and ${now.passedWrong} wrong records pass.`} max={300} height={156}>
      {E => { const X = v => 34 + v / part.length * (E - 46), Y = v => 112 - v / top * 90;
        return <g><L plain p={[[34, 16], [34, 112], [E - 8, 112]]} c={ink.axis} />
          <T x={26} y={26} a="end">{top}</T><T x={26} y={116} a="end">0</T><T x={34} y={128} a="start">0</T><T x={E} y={128} a="end">{part.length}</T><T x={(34 + E) / 2} y={142}>sent to a person</T><T x={40} y={12} a="start">wrong records passed</T>
          <L plain p={all.map(c => [X(c.sent), Y(c.passedWrong)])} c={ink.box} />{all.map((c, i) => <R key={i} x={X(c.sent) - 2} y={Y(c.passedWrong) - 2} w={4} h={4} r={0} c={ink.box} fill={ink.ground} />)}
          <R x={X(now.sent) - 5} y={Y(now.passedWrong) - 5} w={10} h={10} r={5} c={ink.path} fill={ink.path} /></g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Invoices" value={group} onChange={setGroup} options={GROUPS} />
      <Pick label="Send if this sum fails" value={sums} onChange={setSums} options={[['none', 'no sum used'], ['lines', 'lines = subtotal'], ['total', 'subtotal + tax = total'], ['either', 'either of the two']]} />
      <FlowSlider name="Also send from this charge on:" value={step} min={0} max={LIMITS.length - 1} step={1} onChange={setStep} format={name} />
      <FlowSlider name="Cost of a wrong record passed" value={price} min={1} max={30} step={1} onChange={setPrice} />
    </FlowControls>
    <FlowReadout><strong>{now.sent}</strong> of {now.all} records are sent, {now.sentRight} of them right. <strong>{now.passedWrong}</strong> wrong {now.passedWrong === 1 ? 'record passes' : 'records pass'}. Cost: {now.sent} × 1 + {now.passedWrong} × {price} = <strong>{now.cost}</strong>. Sending all would cost {now.all}.</FlowReadout>
  </FlowLab>;
}
