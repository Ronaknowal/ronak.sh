import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, L, Mark, Pick, T, fixed, ink, num } from './CeShared.jsx';
import { crowdRows, senseLab } from '../../../data/contextual-embeddings-results.js';

/* Two uses of one word, compared at any entry. All cosines were computed by the lesson's programs. */

const LO = -0.05, HI = 1;
const index = (a, b) => { const [i, j] = a < b ? [a, b] : [b, a]; return i * (31 - i) / 2 + j - i - 1; };

/** The text with the word marked. */
function Marked({ text, word }) {
  const at = text.search(new RegExp(`\\b${word}\\b`, 'i'));
  return <>{text.slice(0, at)}<strong>{text.slice(at, at + word.length)}</strong>{text.slice(at + word.length)}</>;
}

/** The mark of the drawing, repeated in the text that names it. */
const Sign = ({ c = ink.text, children }) => <span style={{ color: c }}>{children}</span>;

export function SenseLab() {
  const [word, setWord] = useState('bank'), [a, setA] = useState(0), [b, setB] = useState(8), [entry, setEntry] = useState('table'), [kind, setKind] = useState('raw');
  const { names, texts, cosines } = senseLab.words[word], table = entry === 'table', second = a === b ? (a + 1) % 16 : b;
  const values = table ? null : cosines[entry][kind], sense = i => (i < 8 ? 0 : 1);
  const all = []; for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) all.push([sense(i) === sense(j), table ? 1 : values[index(i, j)] / 1000]);
  const now = table ? 1 : values[index(a, second)] / 1000, same = sense(a) === sense(second);
  const back = table ? null : crowdRows.bert[entry][kind === 'raw' ? 'raw' : 'standardised'];
  const groups = [[true, 'same sense', ink.first], [false, 'other sense', ink.second]].map(([k, name, c]) => ({ name, c, rows: all.filter(p => p[0] === k).map(p => p[1]) }));
  const below = rows => rows.filter(v => v < now - 1e-9).length;
  const options = names.map((name, i) => [String(i), name]);
  return <FlowLab id="ctxe-sense-lab" label="Does a cosine of this size mean the same sense?">
    <div className="ctxe-inline"><FlowControls>
      <Pick label="Word" value={word} options={Object.keys(senseLab.words).map(w => [w, w])} onChange={setWord} />
      <Pick label="First" name="First sentence" value={String(a)} options={options} onChange={v => setA(Number(v))} />
      <Pick label="Second" name="Second sentence" value={String(second)} options={options.filter(([k]) => k !== String(a))} onChange={v => setB(Number(v))} />
    </FlowControls></div>
    <ul className="ctxe-pair">{[a, second].map((i, k) => <li key={k} style={{ '--ctxe-mark': sense(i) ? ink.second : ink.first }}><Marked text={texts[i]} word={word} /></li>)}</ul>
    <Canvas max={320} height={124} label={`Cosines of ${word} at ${table ? 'the input table' : `entry ${entry}, ${kind}`}. ${groups.map(g => `${g.rows.length} pairs with the ${g.name} from ${fixed(Math.min(...g.rows), 2)} to ${fixed(Math.max(...g.rows), 2)}`).join('; ')}. The chosen pair has ${fixed(now, 3)}${back === null ? '' : `; random places have ${fixed(back, 3)} on average`}.`}>
      {E => { const px = v => 8 + (v - LO) / (HI - LO) * (E - 20);
        return <g>
          {groups.map((g, i) => <g key={g.name}><T x={0} y={12 + i * 40} a="start" c={g.c}>{`${g.rows.length} pairs, ${g.name}`}</T>{g.rows.map((v, k) => <L key={k} plain c={g.c} sw={1.1} p={[[px(v), 18 + i * 40], [px(v), 33 + i * 40]]} />)}</g>)}
          <L plain c={ink.axis} p={[[px(LO), 84], [px(HI), 84]]} />
          {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), 84], [px(v), 88]]} /><T x={v === 1 ? px(v) - 3 : px(v)} y={101} c={ink.muted}>{num(v)}</T></g>)}
          <T x={E / 2} y={119} c={ink.muted}>cosine</T>
          {back !== null && <Mark x={px(back)} y={84} c={ink.control} shape="triangle" size={4.5} />}
          <Mark x={px(now)} y={same ? 25.5 : 65.5} c={ink.text} shape="diamond" size={5} />
        </g>; }}
    </Canvas>
    <FlowReadout>{table ? <>The table has one row for “{word}”, so every pair, the chosen one <Sign>◆</Sign> included, scores <strong>exactly 1</strong>, whatever the sense.</>
      : <>The two uses have <strong>{same ? 'the same sense' : 'different senses'}</strong> and a cosine of <strong>{fixed(now, 3)}</strong> <Sign>◆</Sign>. Random places score {fixed(back, 3)} <Sign c={ink.control}>▲</Sign> on average. {below(groups[0].rows)} of the {groups[0].rows.length} same-sense pairs and {below(groups[1].rows)} of the {groups[1].rows.length} other-sense pairs of “{word}” score lower.</>}</FlowReadout>
    <FlowControls>
      <Pick label="Read from" value={String(entry)} options={[['table', 'input table'], ...senseLab.entries.map(k => [String(k), `entry ${k}`])]} onChange={v => setEntry(v === 'table' ? v : Number(v))} />
      <FlowChoice label="Cosine" value={kind} options={[['raw', 'raw'], ['z', 'standardised']]} onChange={setKind} />
    </FlowControls>
  </FlowLab>;
}
