import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, L, R, T, ink, num } from './TpShared.jsx';
import { RETOLD, Units } from './TpFigures.jsx';
import { KEYS, byteLength, codePoints, cut, graphemes, jaccard } from '../../../data/text-preprocessing-models.js';
import { matchedTestRows, periodShare } from '../../../data/text-preprocessing-results.js';

/* ------------------------------------------------------------ section 1: where can the text be cut? */

const TEXTS = [['tea', 'tea', 'tea'], ['zoe', 'Zoë, e + dots', 'Zoe\u0308'], ['cook', 'cook emoji', 'a 👩🏽‍🍳'], ['hindi', 'हिन्दी', 'हिन्दी']];
const COUNT = { bytes: byteLength, 'code points': text => codePoints(text).length, graphemes: text => graphemes(text).length };
export function CutLab() {
  const [name, setName] = useState('zoe'), [unit, setUnit] = useState('code points'), [wanted, setWanted] = useState(3);
  const text = TEXTS.find(([key]) => key === name)[2], length = COUNT[unit](text), count = Math.min(wanted, length), result = cut(text, unit, count);
  const said = { none: <>Every grapheme is whole.</>, grapheme: <>The cut runs through one grapheme, so a reader sees a different sign.</>, bytes: <>The last {result.looseBytes === 1 ? 'byte is' : `${result.looseBytes} bytes are`} only the start of a code point. UTF-8 cannot decode that, so the program raises an error or shows �.</> }[result.damage];
  return <FlowLab id="tp-cut-lab" label="Where can a text be cut without damaging a character?">
    <Units text={text} keptPoints={result.keptPoints} looseBytes={result.looseBytes} damage={result.damage} />
    <FlowControls>
      <FlowSlider name={`Keep the first ${unit}:`} value={count} min={0} max={length} step={1} onChange={setWanted} format={v => `${v} of ${length}`} />
    </FlowControls>
    <FlowReadout>Kept: <strong>{result.kept ? `“${result.kept}”` : 'nothing'}</strong>. {said}</FlowReadout>
    <FlowControls>
      <FlowChoice label="Count in" options={['bytes', 'code points', 'graphemes'].map(key => [key, key])} value={unit} onChange={key => { setUnit(key); setWanted(COUNT[key](text)); }} />
      <FlowChoice label="Text" options={TEXTS.map(([key, label]) => [key, label])} value={name} onChange={key => { setName(key); setWanted(COUNT[unit](TEXTS.find(([k]) => k === key)[2])); }} />
    </FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: which pairs does a key join? */

const PAIRS = [
  ['Zoë', 'Zoe\u0308', true, 'typed two ways'],
  ['Café', 'CAFÉ', true, 'capitals'],
  ['Straße', 'STRASSE', true, 'capitals in German'],
  ['Ａ１', 'A1', true, 'wide letters from a Japanese keyboard'],
  ['US', 'us', false, 'a country and a pronoun'],
  ['10²', '102', false, 'a hundred and a hundred and two'],
  ['resume', 'résumé', false, 'two words'],
  ['paypal', 'p\u0430ypal', false, 'Latin a and Cyrillic а'],
];
const KEY_NAMES = [['exact', 'exact text'], ['nfc', 'NFC'], ['match', 'match key'], ['loose', 'NFKC style']];
export function KeyLab() {
  const [name, setName] = useState('exact');
  const rows = PAIRS.map(([a, b, wanted, why]) => ({ a, b, wanted, why, joined: KEYS[name](a) === KEYS[name](b) }));
  const missed = rows.filter(row => row.wanted && !row.joined).length, wrong = rows.filter(row => !row.wanted && row.joined).length;
  return <FlowLab id="tp-key-lab" label="Which pairs does a comparison key join, and should it?">
    <FlowControls><FlowChoice label="Compare by" options={KEY_NAMES} value={name} onChange={setName} /></FlowControls>
    <FlowReadout><strong>{rows.length - missed - wrong} of 8</strong> decisions suit a search box. Missed matches: {missed}. Wrong matches: {wrong}.</FlowReadout>
    <ul className="tp-decisions tp-pairs">{rows.map(row => <li key={row.why} className={row.joined === row.wanted ? '' : 'is-wrong'} style={{ '--mark': row.joined ? ink.model : ink.line }}>
      <b>{row.a}</b> {row.joined ? '=' : '≠'} <b>{row.b}</b><span className="tp-say">{row.why}: {row.joined ? 'joined' : 'kept apart'}{row.joined === row.wanted ? '' : row.wanted ? ', but a searcher wants them joined' : ', but they mean different things'}</span></li>)}</ul>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: how strict should the list be? */

const SITES = [
  ['She was born in St', ' Louis.', 'st', false],
  ['It opens on Sept', ' 24 at noon.', 'sept', false],
  ['The plan is our No', ' 1 priority.', 'no', false],
  ['“Not yet,” she said', ' Then it rained.', 'said', true],
  ['They left on Monday', ' Nobody saw them.', 'monday', true],
  ['He works at Acme Inc', ' Every day he cycles in.', 'inc', true],
];
const AXIS_WORDS = [['said', 0], ['monday', 1], ['no', 0], ['sept', 0], ['st', 1], ['corp', 2], ['inc', 3], ['calif', 4]];
export function AbbreviationLab() {
  const [limit, setLimit] = useState(0.8);
  const rows = SITES.map(([before, after, word, ends]) => ({ before, after, word, ends, listed: periodShare[word] >= limit }));
  const right = rows.filter(row => row.ends === !row.listed).length;
  return <FlowLab id="tp-abbreviation-lab" label="How often must a word carry a period before the rule calls it an abbreviation?">
    <Canvas max={400} height={158} label={`Eight words placed by the share of their uses that carry a period: ${AXIS_WORDS.map(([word]) => `${word} ${num(periodShare[word], 2)}`).join(', ')}. The limit is ${num(limit, 2)}; words at or above it are treated as abbreviations.`}>
      {E => { const X = v => 12 + v * (E - 24), base = 128;
        return <g>
          <R x={X(limit)} y={4} w={X(1) - X(limit) + 6} h={base - 4} c="none" fill={ink.value} o={0.13} r={0} />
          <L plain c={ink.value} sw={3} p={[[X(limit), base - 13], [X(limit), base + 4]]} />
          <L plain c={ink.axis} p={[[X(0), base], [X(1), base]]} />
          {[0, 0.5, 1].map(v => <T key={v} x={X(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
          <T x={X(0.5)} y={base + 26} c={ink.muted}>share of uses with a period</T>
          {AXIS_WORDS.map(([word, level]) => { const x = X(periodShare[word]), y = base - 18 - level * 21, on = periodShare[word] >= limit;
            return <g key={word}><L plain c={ink.line} sw={1} p={[[x, y + 3], [x, base - 4]]} /><C x={x} y={base} r={3.6} c={on ? ink.value : ink.model} fill={on ? ink.value : ink.model} /><T x={word === 'said' ? x + 4 : Math.min(x + 3, E - 9)} y={y} a={word === 'said' || periodShare[word] > 0.8 ? 'end' : 'middle'} c={on ? ink.value : ink.text}>{word}</T></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="An abbreviation carries a period at least this often:" value={limit} min={0.05} max={1} step={0.05} onChange={setLimit} format={v => `${Math.round(100 * v)}%`} /></FlowControls>
    <FlowReadout><strong>{right} of 6</strong> periods are decided correctly.</FlowReadout>
    <ul className="tp-decisions">{rows.map(row => <li key={row.word} className={row.ends === !row.listed ? '' : 'is-wrong'} style={{ '--mark': row.listed ? ink.value : ink.model }}>
      {row.before}<b>.</b>{row.after}<span className="tp-say">{row.listed ? 'abbreviation, no sentence end' : 'sentence end'}{row.ends === !row.listed ? '' : ': wrong'}</span></li>)}</ul>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: what does a threshold let through? */

const NOTICE = 'This notice is sent to subscribers and may not be reproduced without written permission.';
const TEXT_PAIRS = [
  ['same sentence, new headline word', RETOLD[0], 'BREAKING: The harbour bridge will close on Friday night, so that crews can replace two worn cables!', true],
  ['same match, corrected score', 'Final score: Northfield 2, Eastvale 1. Goals by Osei and Lund. Attendance 4,210.', 'Final score: Northfield 3, Eastvale 1. Goals by Osei and Lund. Attendance 4,210.', true],
  ['two stories, one printed notice', `Cable makers rose in early trading. ${NOTICE}`, `A late goal won the cup. ${NOTICE}`, false],
  ['same story, rewritten', RETOLD[0], RETOLD[1], true],
  ['same story, no shared phrase', RETOLD[0], 'Drivers face a detour this weekend while engineers renew part of the old crossing.', true],
].map(([name, a, b, same]) => ({ name, a, b, same, ...jaccard(a, b) }));
export function ThresholdLab() {
  const [limit, setLimit] = useState(0.5);
  const hits = matchedTestRows.find(([t]) => Math.abs(t - limit) < 0.01)[1];
  const rows = TEXT_PAIRS.map(pair => ({ ...pair, joined: pair.value >= limit - 1e-9 }));
  const missed = rows.filter(row => row.same && !row.joined).length, wrong = rows.filter(row => !row.same && row.joined).length;
  return <FlowLab id="tp-threshold-lab" label="What does a similarity threshold join, and what does it miss?">
    <Canvas max={420} height={rows.length * 33 + 24} label={`Jaccard similarity of five pairs of texts, with the threshold at ${num(limit, 1)}. ${rows.map(row => `${row.name}: ${num(row.value, 2)}, ${row.joined ? 'joined' : 'kept apart'}`).join('. ')}.`}>
      {E => { const X = v => 8 + v * (E - 16);
        return <g>
                    {rows.map((row, i) => { const y = i * 33, ok = row.joined === row.same, c = ok ? ink.model : ink.bad;
            return <g key={row.name}><T x={X(0)} y={y + 14} a="start" c={ink.text}>{row.name}</T><T x={X(1)} y={y + 14} a="end" c={c}>{num(row.value, 2)}</T>
              <R x={X(0)} y={y + 19} w={X(1) - X(0)} h={8} r={0} c={ink.axis} sw={1} />{row.value > 0 && <R x={X(0)} y={y + 19} w={X(row.value) - X(0)} h={8} r={0} c={c} fill={c} o={row.joined ? 0.9 : 0.15} dash={ok ? undefined : '4 3'} />}<L plain c={ink.value} sw={2.6} p={[[X(limit), y + 16.5], [X(limit), y + 29.5]]} /></g>; })}
          <T x={Math.max(X(0) + 30, Math.min(X(limit), E - 34))} y={rows.length * 33 + 19} c={ink.value}>limit {num(limit, 1)}</T>
        </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Join two texts when their similarity is at least" value={limit} min={0.3} max={1} step={0.1} onChange={v => setLimit(Math.round(v * 10) / 10)} format={v => num(v, 1)} /></FlowControls>
    <FlowReadout>Among these five pairs, repeats missed: <strong>{missed}</strong>; different stories joined: <strong>{wrong}</strong>. In AG News, <strong>{hits.toLocaleString('en')}</strong> of the 7,600 test rows ({num(100 * hits / 7600, 1)}%) have a training row at least this similar.</FlowReadout>
  </FlowLab>;
}
