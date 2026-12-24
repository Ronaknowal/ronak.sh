import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Pick, R, T, fixed, ink, num } from './WeShared.jsx';
import { Plane, planeKey } from './WeFigures.jsx';
import { bucket, cosine, countPairs, dot, indexOf, pairLoss, pieces, sentences, sigmoid, start, step, vocabulary } from '../../../data/word-embeddings-model.js';
import { analogyLab, biasResults, hiddenWords } from '../../../data/word-embeddings-results.js';

/* Labs of the word embeddings lesson. The first three and the letter pieces compute in the page;
 * the others read results saved by the lesson's programs. */

const sorted = [...vocabulary].sort();
const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`);

/* ------------------------------------------------------------ section 2 */

export function NeighbourLab() {
  const [first, setFirst] = useState('tea'), [second, setSecond] = useState('coffee'), [m, setM] = useState(2);
  const X = countPairs(m), a = X[indexOf(first)], b = X[indexOf(second)], value = cosine(a, b), used = vocabulary.map((w, j) => [w, a[j], b[j]]).filter(([, p, q]) => p || q);
  const shared = used.filter(([, p, q]) => p && q).length, same = first === second;
  const others = vocabulary.filter(w => w !== first).map(w => [w, cosine(a, X[indexOf(w)])]).sort((p, q) => q[1] - p[1]), top = others.filter(([, v]) => Math.abs(v - others[0][1]) < 1e-9);
  return <FlowLab id="wemb-neighbour-lab" label="What makes two words similar if they never meet?">
    <Canvas label={`Neighbour counts of ${first} and ${second} with a window of ${m}: ${used.map(([w, p, q]) => `${w} ${p} and ${q}`).join(', ')}.`} height={26 + Math.max(9, used.length) * 16} max={320}>
      {E => { const mid = E / 2, k = Math.min(20, (E / 2 - 40) / 4);
        return <g>
          <T x={mid - 40} y={11} a="end" c={ink.tea} b>{first}</T><T x={mid + 40} y={11} a="start" c={ink.real} b>{second}</T>
          {used.map(([w, p, q], i) => { const y = 20 + i * 16, both = p && q; return <g key={w}>
            <T x={mid} y={y + 11} c={both ? ink.text : ink.muted} b={Boolean(both)}>{w}</T>
            {p > 0 && <R x={mid - 36 - p * k} y={y + 2} w={p * k} h={11} r={0} c={ink.tea} fill={ink.tea} o={both ? 0.55 : 0.12} />}
            {q > 0 && <R x={mid + 36} y={y + 2} w={q * k} h={11} r={0} c={ink.real} fill={ink.real} o={both ? 0.55 : 0.12} />}
          </g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="First word" value={first} options={sorted.map(w => [w, w])} onChange={setFirst} />
      <Pick label="Second word" value={second} options={sorted.map(w => [w, w])} onChange={setSecond} />
      <FlowSlider name="Window, words on each side" value={m} min={1} max={3} step={1} onChange={setM} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>{same ? <>Both sides show <strong>{first}</strong>, so the cosine is 1.</> : <><strong>{first}</strong> and <strong>{second}</strong> stand within {num(m)} of each other {a[indexOf(second)] ? times(a[indexOf(second)]) : 'not once'}. They share {num(shared)} of {num(used.length)} neighbours (filled bars), and the cosine of their counts is <strong>{num(value, 3)}</strong>.</>} The most similar to {first} {top.length > 1 ? 'are' : 'is'} {top.map(([w]) => w).join(', ')}, with {num(others[0][1], 3)}.</FlowReadout>
  </FlowLab>;
}
export const sentenceList = sentences.map(line => line.join(' '));

/* ------------------------------------------------------------ section 4 */

export function PullLab() {
  const [rate, setRate] = useState(0.5), [path, setPath] = useState([start]);
  const now = path[path.length - 1], before = path.length > 1 ? path[path.length - 2] : null, x = dot(now.v, now.real), y = dot(now.v, now.noise);
  const reach = Math.max(1, Math.ceil(Math.max(...path.slice(-2).flatMap(p => [...p.v, ...p.real, ...p.noise]).map(Math.abs)) * 1.02));
  return <FlowLab id="wemb-pull-lab" label="What does one step do to the three vectors?">
    <Plane before={before} after={now} reach={reach} label={`After ${path.length - 1} steps. Tea ${now.v.map(v => num(v, 2)).join(', ')}; hot ${now.real.map(v => num(v, 2)).join(', ')}; van ${now.noise.map(v => num(v, 2)).join(', ')}. The square runs from minus ${reach} to ${reach}.`} />
    <Key items={planeKey} />
    <FlowControls>
      <button type="button" disabled={path.length > 60} onClick={() => setPath([...path, step(now, rate)])}>One step</button>
      <button type="button" disabled={path.length > 51} onClick={() => { const more = [...path]; for (let i = 0; i < 10; i++) more.push(step(more[more.length - 1], rate)); setPath(more); }}>Ten steps</button>
      <button type="button" onClick={() => setPath([start])}>Start again</button>
      <FlowSlider name="Learning rate" value={rate} min={0.1} max={10} step={0.1} onChange={setRate} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>After {num(path.length - 1)} {path.length === 2 ? 'step' : 'steps'}: tea with hot scores <strong>{num(x, 2)}</strong> (sigmoid {fixed(sigmoid(x), 2)}, wanted 1), tea with van <strong>{num(y, 2)}</strong> (sigmoid {fixed(sigmoid(y), 2)}, wanted 0). Loss {before && <>{fixed(pairLoss(before), 3)} → </>}<strong>{fixed(pairLoss(now), 3)}</strong>. The square reaches from −{reach} to {reach}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function BalanceLab() {
  const [real, setReal] = useState(40), [k, setK] = useState(5);
  const noise = 2 * k, f = x => real * Math.log1p(Math.exp(-x)) + noise * Math.log1p(Math.exp(x)), best = real ? Math.log(real / noise) : null;
  const xs = Array.from({ length: 121 }, (_, i) => -6 + i / 10), base = real ? f(best) : 0, rows = xs.map(x => [x, f(x) - base]), top = Math.max(...rows.map(r => r[1]));
  return <FlowLab id="wemb-balance-lab" label="Which score balances real sightings and noise draws of one pair?">
    <Canvas label={real ? `Loss of one pair against its score, from minus 6 to 6. It is seen ${real} times as a real pair and drawn ${noise} times as noise. The curve is lowest at ${num(best, 2)}.` : `The pair is never seen as a real pair, so the loss keeps falling as the score goes down, and there is no lowest point.`} height={164} max={330}>
      {E => { const px = x => 10 + (x + 6) / 12 * (E - 20), py = v => 118 - v / top * 94;
        return <g><T x={0} y={11} a="start" c={ink.muted}>loss of this pair</T>
          <L plain c={ink.axis} p={[[10, 122], [E - 10, 122]]} />{[-6, -3, 0, 3, 6].map(v => <g key={v}><L plain c={ink.axis} p={[[px(v), 122], [px(v), 126]]} /><T x={px(v)} y={138} c={ink.muted}>{num(v)}</T></g>)}
          <T x={E / 2} y={155} c={ink.muted}>score of the pair</T>
          <L plain c={ink.tea} sw={2.4} p={rows.map(([x, v]) => [px(x), py(v)])} />
          {real > 0 && <g><L plain c={ink.text} dash="4 3" p={[[px(best), 20], [px(best), 122]]} /><Mark x={px(best)} y={py(0)} c={ink.text} size={3.6} /></g>}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Seen together" value={real} min={0} max={200} step={5} onChange={setReal} format={v => `${num(v)} times`} />
      <FlowSlider name="Noise words per real pair, k" value={k} min={1} max={15} step={1} onChange={setK} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>{real ? <>{num(real)} real sightings against 2 × {num(k)} = {num(noise)} noise draws. The loss is lowest at ln({num(real)}/{num(noise)}) = <strong>{num(best, 2)}</strong>, where the sigmoid is {num(real)}/{num(real + noise)} = <strong>{num(real / (real + noise), 3)}</strong>.</> : <>Never seen together, and drawn {num(noise)} times as noise. Nothing holds the score up: the loss falls for ever as the score goes down.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

export function PiecesLab() {
  const [text, setText] = useState(''), [pick, setPick] = useState(hiddenWords[0].word);
  const typed = text.toLowerCase().replace(/[^a-z]/g, '').slice(0, 16), word = typed || pick, list = pieces(word), saved = typed ? null : hiddenWords.find(h => h.word === pick);
  const known = hiddenWords.find(h => h.word === typed), row = saved ?? known;
  return <FlowLab id="wemb-pieces-lab" label="Where does the vector of an unseen word come from?">
    <div className="wemb-pieces" aria-label={`Letter pieces of ${word}`}>{[3, 4, 5, 6].map(n => { const some = list.filter(p => p.length === n); return some.length > 0 && <p key={n}><span className="wemb-pieces__name">{n} signs</span>{some.map((p, i) => <code key={`${p}${i}`}>{p}</code>)}</p>; })}</div>
    <FlowControls>
      <Pick label="A word kept out of the training texts" value={pick} options={hiddenWords.map(h => [h.word, h.word])} onChange={v => { setPick(v); setText(''); }} />
      <label className="wemb-type"><span>Or type a word, letters a to z</span><input type="text" value={text} maxLength={16} onChange={event => setText(event.target.value)} /></label>
    </FlowControls>
    <FlowReadout><strong>{word}</strong> has {num(list.length)} {list.length === 1 ? 'piece' : 'pieces'}{list.length ? <>; the first goes to row {bucket(list[0]).toLocaleString('en')} of 100,000</> : ', because it is too short'}. {row ? <>The average of their vectors lies nearest to <strong>{row.nearest.map(([w]) => w).join(', ')}</strong> (first cosine {fixed(row.nearest[0][1], 2)}). A real neighbour of {word} outscores a random word {num(100 * row.auc)} times in 100; guessing would give 50.</> : <>For words outside the list the page shows the pieces only; <code>fasttext_​pieces.py</code> computes their vectors.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

function answersTo(i, j) {
  const { words, pairs, offset, near } = analogyLab, [best, inputs] = offset[i][j], used = [...pairs[i], pairs[j][0]];
  const named = best.map(([w, v]) => [words[w], v]), allowed = [...named, ...used.map((w, n) => [w, inputs[n]])].sort((p, q) => q[1] - p[1]).slice(0, 5);
  return { offset: named, allowed, neighbour: near[j].map(([w, v]) => [words[w], v]).filter(([w]) => !used.includes(w)).slice(0, 5) };
}

export function AnalogyLab() {
  const { pairs } = analogyLab;
  const [i, setI] = useState(pairs.findIndex(p => p[0] === 'france')), [j, setJ] = useState(pairs.findIndex(p => p[0] === 'japan')), [rule, setRule] = useState('offset');
  const names = pairs.map((p, n) => [String(n), p[0]]), [a, a2] = pairs[i], [b, b2] = pairs[j], same = i === j;
  const lists = same ? null : answersTo(i, j), list = lists?.[rule], right = which => lists[which][0][0] === b2;
  return <FlowLab id="wemb-analogy-lab" label="Does the relation do any work, or only the neighbour?">
    <Canvas label={same ? 'Choose two different countries.' : `Five best answers to ${a} is to ${a2} as ${b} is to what, with their cosines: ${list.map(([w, v]) => `${w} ${num(v, 2)}`).join(', ')}.`} height={124} max={330}>
      {E => { const x0 = 126, k = E - x0 - 36;
        return same ? <T x={E / 2} y={60} c={ink.muted}>choose two different countries</T> : <g><T x={0} y={11} a="start" c={ink.muted}>{rule === 'neighbour' ? `cosine with ${b}` : 'cosine with the query'}</T>
          {list.map(([word, v], n) => { const good = word === b2, input = [a, a2, b].includes(word), c = good ? ink.tea : input ? ink.noise : ink.line;
            return <g key={word}><T x={x0 - 6} y={33 + n * 20} a="end" c={good ? ink.tea : ink.text} b={good}>{word}</T><R x={x0} y={23 + n * 20} w={Math.max(1, v * k)} h={14} r={0} c={c} fill={c} o={good ? 0.45 : 0.15} dash={input ? '4 3' : undefined} /><T x={x0 + Math.max(1, v * k) + 5} y={33.6 + n * 20} a="start" c={ink.text}>{fixed(v, 2)}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the right capital', shape: 'square', c: ink.tea }, { name: 'a word used in the question', shape: 'square', hollow: true, c: ink.noise }]} />
    <FlowControls>
      <Pick label="Example country" value={String(i)} options={names} onChange={v => setI(Number(v))} />
      <Pick label="Country asked about" value={String(j)} options={names} onChange={v => setJ(Number(v))} />
      <FlowChoice label="Rule" options={[['offset', 'offset'], ['allowed', 'offset, inputs allowed'], ['neighbour', 'neighbour only']]} value={rule} onChange={setRule} />
    </FlowControls>
    <FlowReadout>{same ? <>The example and the question must be different countries.</> : <>{a} is to {a2} as {b} is to <strong>{list[0][0]}</strong>{list[0][0] === b2 ? ', which is right' : <>; the capital is {b2}</>}. For this question the offset is {right('offset') ? 'right' : 'wrong'}, the offset with inputs allowed {right('allowed') ? 'right' : 'wrong'}, the neighbour alone {right('neighbour') ? 'right' : 'wrong'}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 11 */

export function BackgroundLab() {
  const [model, setModel] = useState('skip-gram'), [names, setNames] = useState('test names');
  const row = biasResults.rows.find(r => r.model === model && r.names === names), most = Math.max(...biasResults.rows.flatMap(r => r.background ?? [0]));
  return <FlowLab id="wemb-background-lab" label="Would ordinary words of the same frequency score as high?">
    <Canvas label={`Effect sizes of 2,000 sets of random words with the same frequencies as the names, as a histogram from minus 2 to 2, with average ${num(row.dMean, 2)}. The names themselves score ${num(row.d, 2)}.`} height={150} max={330}>
      {E => { const px = v => 8 + (v + 2) / 4 * (E - 16), w = (E - 16) / 40;
        return <g><T x={0} y={11} a="start" c={ink.muted}>2,000 sets of random words</T>
          {row.background.map((n, i) => n > 0 && <R key={i} x={8 + i * w} y={108 - n / most * 84} w={w} h={n / most * 84} r={0} sw={0.8} c={ink.real} fill={ink.real} o={0.35} />)}
          <L plain c={ink.axis} p={[[8, 108], [E - 8, 108]]} />{[-2, -1, 0, 1, 2].map(v => <T key={v} x={px(v)} y={123} c={ink.muted}>{num(v)}</T>)}
          <L plain c={ink.tea} sw={3} p={[[px(row.d), 18], [px(row.d), 108]]} /><T x={E / 2} y={141} c={ink.muted}>effect size</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'random words, same frequencies', shape: 'square', c: ink.real }, { name: `the names: ${fixed(row.d, 2)}`, line: true, c: ink.tea }]} />
    <FlowControls>
      <FlowChoice label="Vectors" options={[['skip-gram', 'skip-gram'], ['counts + SVD', 'counts + SVD'], ['GloVe', 'GloVe']]} value={model} onChange={setModel} />
      <FlowChoice label="Names" options={[['test names', 'published test names'], ['matched names', 'names of equal frequency']]} value={names} onChange={setNames} />
    </FlowControls>
    <FlowReadout>The names score <strong>{fixed(row.d, 2)}</strong>, a raw gap of {fixed(row.raw, 3)}. Random words with the same frequencies average <strong>{fixed(row.dMean, 2)}</strong>, a raw gap of {fixed(row.rawMean, 3)}. {row.dHits === 0 ? 'None' : num(row.dHits)} of the 2,000 random sets {row.dHits === 1 ? 'reaches' : 'reach'} the names’ effect size, and {row.rawHits === 0 ? 'none' : num(row.rawHits)} {row.rawHits === 1 ? 'reaches' : 'reach'} their raw gap.</FlowReadout>
  </FlowLab>;
}
