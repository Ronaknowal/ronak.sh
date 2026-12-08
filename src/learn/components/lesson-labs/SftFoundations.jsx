import { useState } from 'react';
import data from '../../data/sft-runtime-data.json';
import { roles, conditionalUpdate, contextTrace, selectedLoss, softmax } from '../../data/sft-models.js';
import { Figure, Controls, Select, Range, Check, Canvas, textWidth, Lanes, Bars, Decoder, fmt, vec } from './SftFlowShared.jsx';

const tokenNames = ['BOS', 'user', 'q', 'assistant', 'yes', 'EOS', 'no'];
const link = slug => `/learn/path/full-curriculum/${slug}?module=large-language-models`;

export function SftUpdate() {
  const [target, setTarget] = useState(4);
  const [rate, setRate] = useState(.5);
  const trace = conditionalUpdate(target, rate);
  return <Figure id="S01" caption="The decoder drawing shows unchanged architecture. The bars compute an explicit two-row conditional-logit fixture; this direct logit update illustrates the objective, not the fitted Pythia model.">
    <div className="sft-update-grid">
      <div className="sft-update-before"><Decoder label="Before: fixed initial parameters" />
        <p>p(EOS | gold answer) = {fmt(trace.before[1][5])}; mean NLL {fmt(trace.beforeLoss)}</p>
        <Bars names={tokenNames} values={trace.before[0]} selected={target} label="Initial first-answer distribution" /></div>
      <div className="sft-update-controls">
        <p className="sft-prompt">Prompt: user asks q → demonstrated answer {tokenNames[target]} → EOS</p>
        <Controls reset={() => { setTarget(4); setRate(.5); }}>
          <Select label="Demonstrated answer" value={target} options={[[4, 'yes'], [6, 'no']]} onChange={value => setTarget(Number(value))} />
          <Range label="Illustrative SGD rate" value={rate} min={0} max={1} onChange={setRate} />
        </Controls>
      </div>
      <div className="sft-update-after"><Decoder label="After: updated parameters" changed note={false} />
        <p>p(EOS | gold answer) = {fmt(trace.after[1][5])}; mean NLL {fmt(trace.afterLoss)}</p>
        <Bars names={tokenNames} values={trace.after[0]} selected={target} label="Updated first-answer distribution" /></div>
    </div>
    <p className="sft-backward">Two target losses → dlogit = (p − one-hot target) / 2 → logit − rate × dlogit</p>
  </Figure>;
}

export function SftChoices() {
  const [adapter, setAdapter] = useState(false);
  return <Figure id="S02" caption="Each row answers a different question. Restricting the parameters does not by itself alter the target mask or create a preference objective.">
    <div className="sft-choice-map">
      <div><b style={{ color: roles.tool }}>Source</b><span>Human reads verse</span><span>→ label: positive</span></div>
      <div><b style={{ color: roles.answer }}>Objective</b><span>answer / EOS positions</span><span>→ selected log probabilities</span></div>
      <div><b style={{ color: roles.gradient }}>Parameters</b><div className="sft-weight-grid" aria-label={adapter ? 'Frozen base matrix and a small trainable adapter' : 'All entries of the base matrix are trainable'}>
        {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ background: adapter ? '#555b65' : roles.gradient }} />)}
        {adapter && <span className="sft-adapter">+ A × B<br />trainable</span>}
      </div><span>{adapter ? 'Frozen base + adapter matrices' : 'Every pretrained matrix updated'}</span></div>
      <div><b style={{ color: roles.prompt }}>Inference</b><span>Same literal verse prompt</span><span>→ model emits response</span></div>
    </div>
    <Controls><Check label="Use a separate adapter branch" checked={adapter} onChange={setAdapter} /></Controls>
    <p><a href={link('synthetic-data-generation-for-pre-training')}>Generated targets</a> change data origin. A <a href={link('dpo-direct-preference-optimization')}>preferred/rejected pair</a> supplies a different objective contract.</p>
  </Figure>;
}

export function SftSerialization() {
  const [verse, setVerse] = useState('The morning brings a gentle light.');
  const [label, setLabel] = useState('positive');
  const prompt = `Classify the verse sentiment as negative, no impact, or positive.\nVerse: ${verse}\nAnswer:`;
  return <Figure id="S03" caption="This editable verse is a constructed record, demo-A. Its label and text are separate fields. The rendered text is exact; these word lanes are not Pythia token IDs.">
    <div className="sft-source-fields"><b>demo-A</b><dl><dt>verse</dt><dd>{verse || '(empty verse)'}</dd><dt>raw label</dt><dd>{({ negative: -1, 'no impact': 0, positive: 1 })[label]}</dd><dt>named label</dt><dd>{label}</dd></dl></div>
    <Controls reset={() => { setVerse('The morning brings a gentle light.'); setLabel('positive'); }}>
      <label className="sft-control sft-control-wide"><span>Constructed verse</span><textarea value={verse} rows={2} maxLength={180} onChange={event => setVerse(event.target.value)} /></label>
      <Select label="Annotation" value={label} options={['negative', 'no impact', 'positive'].map(value => [value, value])} onChange={setLabel} />
    </Controls>
    <p className="sft-arrow">Fields fill the literal template ↓</p>
    <pre className="sft-text-view">{prompt}</pre>
    <Lanes rows={[{ name: 'Response text', values: ['leading space', label, 'EOS'], colors: [roles.answer, roles.answer, roles.boundary] }]} />
  </Figure>;
}

const subscript = n => String(n).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');
const arrowHead = (x1, y1, x2, y2, size) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const a = angle + Math.PI * .85, b = angle - Math.PI * .85;
  return `M${x2 + size * Math.cos(a)} ${y2 + size * Math.sin(a)} L${x2} ${y2} L${x2 + size * Math.cos(b)} ${y2 + size * Math.sin(b)} Z`;
};

export function SftFamilies() {
  const [leak, setLeak] = useState(true);
  const [repair, setRepair] = useState(false);
  const columns = [repair ? 1 : 0, repair ? 1 : 0, repair || leak ? 1 : 0, 2, 2];
  const names = ['A original', 'A rewrite', 'A translation', 'B original', 'B rewrite'];
  const splits = ['Train', 'Development', 'Test'];
  const layout = (width, fs) => {
    const r = Math.max(6, fs * .38);
    const rowGap = fs * 2.1;
    const columnWidth = width / 3;
    const wide = textWidth('A translation', fs) + 2 * r + fs * 1.6 <= columnWidth;
    if (wide) {
      const top = fs * 2.6;
      const nodes = names.map((name, i) => ({ name, x: columns[i] * columnWidth + fs * 1.3, y: top + i * rowGap, gutter: columns[i] * columnWidth + fs * .4 }));
      return { wide, r, nodes, columnWidth, height: top + 4 * rowGap + fs * 1.2, headers: splits.map((name, i) => ({ name, x: (i + .5) * columnWidth, y: fs * 1.1 })) };
    }
    const order = names.map((_, i) => i).sort((a, b) => columns[a] - columns[b] || a - b);
    let y = fs * .4;
    const headers = [], nodes = Array(5);
    splits.forEach((name, split) => {
      y += fs * 1.3;
      headers.push({ name, x: fs * 1.3, y, split });
      y += fs * .5;
      const members = order.filter(i => columns[i] === split);
      if (!members.length) { y += fs * 1.6; headers[headers.length - 1].empty = true; }
      members.forEach(i => { y += fs * 1.7; nodes[i] = { name: names[i], x: fs * 1.3, y, gutter: fs * .4 }; });
      y += fs * .6;
    });
    return { wide, r, nodes, headers, height: y + fs * .2 };
  };
  const link = (from, to) => `M${from.x - 1} ${from.y} H${from.gutter} V${to.y} H${to.x - 1}`;
  return <Figure id="S04" caption="Colored circles encode source family; the heading over each group names its split. A derived record crossing a split keeps its family relation. The poem TSV has no poem-level parent IDs, so this stronger check cannot be inferred from its row IDs.">
    <Canvas divisor={14} label={repair ? 'All A records in development; B records in test' : leak ? 'Family A crosses training and development' : 'Family A stays in training'} layout={layout}>
      {({ wide, r, nodes, headers, columnWidth, height }, fs) => <>
        {headers.map(header => <g key={header.name}>
          <text x={header.x} y={header.y} textAnchor={wide ? 'middle' : 'start'} fontWeight="600">{header.name}{header.empty ? ': no records' : ''}</text>
          {!wide && <path d={`M${fs * .4} ${header.y + fs * .45} H${fs * 12}`} stroke="#50535d" />}
        </g>)}
        {wide && [1, 2].map(i => <path key={i} d={`M${i * columnWidth} ${fs * 1.7} V${height}`} stroke="#50535d" strokeDasharray="4 5" />)}
        {[1, 2].map(i => <path key={i} d={link(nodes[0], nodes[i])} stroke={roles.prompt} strokeWidth="2" fill="none" />)}
        <path d={link(nodes[3], nodes[4])} stroke={roles.tool} strokeWidth="2" fill="none" />
        {nodes.map((node, i) => <g key={node.name}>
          <circle cx={node.x} cy={node.y} r={r} fill={i < 3 ? roles.prompt : roles.tool} />
          <text x={node.x + r + fs * .45} y={node.y + fs * .35}>{node.name}</text>
        </g>)}
      </>}
    </Canvas>
    <p>{repair ? 'Whole family A assigned to development; independent training data must now replace it.' : leak ? 'A translation leaks family A across train/development.' : 'Family A is wholly within training.'}</p>
    <Controls reset={() => { setLeak(true); setRepair(false); }}>
      <Check label="Move A translation to development" checked={leak} onChange={value => { setLeak(value); setRepair(false); }} />
      <button type="button" onClick={() => { setRepair(true); setLeak(true); }}>Repair by assigning all A to development</button>
    </Controls>
  </Figure>;
}

export function SftShift() {
  const [long, setLong] = useState(false);
  const tokens = ['BOS', 'user', 'q', 'assistant', 'yes', ...(long ? ['indeed'] : []), 'EOS'];
  const colors = tokens.map((token, j) => token === 'EOS' || token === 'BOS' ? roles.boundary : j >= 4 ? roles.answer : roles.prompt);
  const layout = (width, fs) => {
    const n = tokens.length;
    const step = width / n;
    if (step >= textWidth('assistant', fs) + fs * .6) {
      return { horizontal: true, height: fs * 6.2, logit: j => ({ x: (j + .5) * step, y: fs * 1.2 }), token: j => ({ x: (j + .5) * step, y: fs * 5.6 }) };
    }
    const rowGap = fs * 1.8;
    const top = fs * 2.6;
    const left = textWidth('logit row', fs) + 4;
    const right = Math.max(left + fs * 3, width * .5);
    return { horizontal: false, height: top + (n - 1) * rowGap + fs * .8, top, left, right,
      logit: j => ({ x: left, y: top + j * rowGap }), token: j => ({ x: right, y: top + j * rowGap }) };
  };
  return <Figure id="S05" caption="Columns align by storage position. Every selected target at j uses the logit at j−1. The last input has a logit but no following token in this example.">
    <Lanes rows={[
      { name: 'Position j', values: tokens.map((_, j) => j) },
      { name: 'Input xⱼ', values: tokens, colors },
      { name: 'Aligned label', values: tokens.map((token, j) => j < 4 ? '−100' : token), colors },
      { name: 'Prediction from', values: tokens.map((_, j) => j < 4 ? 'ignored' : `logit ${j - 1}`), colors },
    ]} />
    <Canvas divisor={14} label="Each selected logit row points to the next token position" layout={layout}>
      {({ horizontal, logit, token, top, left, right }, fs) => <>
        {!horizontal && <>
          <text x={left} y={top - fs * 1.4} textAnchor="end" fill="#aeb4c2">logit row</text>
          <text x={right} y={top - fs * 1.4} fill="#aeb4c2">next token</text>
        </>}
        {tokens.map((name, j) => {
          const from = logit(j), to = token(j);
          return <g key={j}>
            <text x={from.x} y={from.y} textAnchor={horizontal ? 'middle' : 'end'}>z{subscript(j)}</text>
            <text x={to.x} y={to.y} textAnchor={horizontal ? 'middle' : 'start'} fill={colors[j]}>{name}</text>
          </g>;
        })}
        {tokens.map((_, j) => {
          if (j < 3 || j >= tokens.length - 1) return null;
          const from = logit(j), to = token(j + 1);
          const x1 = horizontal ? from.x : from.x + fs * .35, y1 = horizontal ? from.y + fs * .5 : from.y - fs * .3;
          const x2 = horizontal ? to.x : to.x - fs * .35, y2 = horizontal ? to.y - fs * 1.2 : to.y - fs * .3;
          return <g key={`a${j}`} stroke={roles.answer} strokeWidth="2">
            <path d={`M${x1} ${y1} L${x2} ${y2}`} fill="none" />
            <path d={arrowHead(x1, y1, x2, y2, fs * .45)} fill={roles.answer} />
          </g>;
        })}
      </>}
    </Canvas>
    <Controls><Check label="Use the longer answer: yes indeed" checked={long} onChange={setLong} /></Controls>
  </Figure>;
}

export function SftLoss() {
  const [answer, setAnswer] = useState(.5);
  const [eos, setEos] = useState(.25);
  const [owned, setOwned] = useState('both');
  const trace = selectedLoss([answer, eos], [owned === 'both' || owned === 'answer', owned === 'both']);
  return <Figure id="S06" caption="Each selected term is −log of the target probability. A zero denominator is an invalid objective, not a zero-loss success.">
    <div className="sft-loss-tree">
      <div className="sft-two-terms">{trace.terms.map((term, i) => <div key={i} className="sft-loss-term" data-muted={!term.selected || undefined}>
        <span>{i ? 'EOS' : 'answer'}: p = {fmt(term.p)}</span><span>↓ −log</span><strong>{fmt(term.nll, 6)}</strong><span>{term.selected ? 'selected' : 'ignored'}</span>
      </div>)}</div>
      <div className="sft-converge" aria-hidden="true" /><p>Selected sum = <b>{fmt(trace.numerator, 6)}</b></p>
      <p>÷ selected count <b>{trace.count}</b></p><output className="sft-result">{trace.count ? `Mean NLL = ${fmt(trace.mean, 6)}` : 'Invalid: no selected targets'}</output>
    </div>
    <Controls reset={() => { setAnswer(.5); setEos(.25); setOwned('both'); }}>
      <Range label="Answer probability" value={answer} min={.05} max={1} onChange={setAnswer} />
      <Range label="EOS probability" value={eos} min={.05} max={1} onChange={setEos} />
      <Select label="Target ownership" value={owned} options={[["both", 'Answer and EOS'], ['answer', 'Answer only'], ['none', 'None: invalid batch']]} onChange={setOwned} />
    </Controls>
  </Figure>;
}

export function SftPromptCredit() {
  const [visible, setVisible] = useState(true);
  const [full, setFull] = useState(false);
  const fixture = data.context_fixture;
  const graph = fixture.ids.map((_, j) => fixture.ids.map((__, k) => k <= j && (visible || k !== 1 || j === 1)));
  const labels = full ? [-100, ...fixture.ids.slice(1)] : fixture.labels;
  const trace = contextTrace({ ...fixture, labels, visible: graph });
  const layout = (width, fs) => {
    const rowGap = fs * 2.3;
    const x = fs * 2.2;
    const y = i => fs * 1.1 + i * rowGap;
    return { x, y, r: fs * .42, height: y(4) + fs * 2 };
  };
  const nodes = [['answer loss', roles.answer], ['logit₃[yes]', roles.answer], ['mean context H₃', roles.prompt], ['E[user]', roles.prompt]];
  return <Figure id="S07" caption="Actual manual mean-context fixture: token ID 1 is the user marker. Read the drawing from the bottom up. Solid blue paths carry context forward; the pink dashed path carries credit backward through permitted context. Target ownership and context visibility are separate decisions. The drawing traces one answer-loss branch; the numeric gradient sums every selected loss term.">
    <Canvas divisor={18} label={visible ? 'Answer loss backpropagates through the user embedding despite its ignored output loss' : 'Removing the user marker from later context cuts its answer-loss path'} layout={layout}>
      {({ x, y, r }, fs) => {
        const gx = x - fs * 1.1;
        const outX = x + fs * 1.6;
        return <>
          <path d={`M${x} ${y(3) - r} V${y(2) + r}`} stroke={visible ? roles.prompt : '#6b6f79'} strokeWidth="2" strokeDasharray={visible ? undefined : '3 5'} />
          <path d={`M${x} ${y(2) - r} V${y(0) + r}`} stroke={roles.prompt} strokeWidth="2" />
          <path d={`M${x + r * .7} ${y(3) + r * .7} L${outX} ${y(4) - fs * .1}`} stroke={full ? roles.answer : '#7a7f8a'} strokeWidth="2" />
          <path d={`M${x - r} ${y(0)} H${gx} V${y(visible ? 3 : 2)} H${x - r - fs * .2}`} stroke={roles.gradient} strokeWidth="2" strokeDasharray="7 5" fill="none" />
          <path d={arrowHead(gx, y(visible ? 3 : 2), x - r - fs * .2, y(visible ? 3 : 2), fs * .4)} fill={roles.gradient} />
          {nodes.map(([name, color], i) => <g key={name}>
            <circle cx={x} cy={y(i)} r={r} fill={color} />
            <text x={x + r + fs * .5} y={y(i) + fs * .35}>{name}</text>
          </g>)}
          <circle cx={outX} cy={y(4) + fs * .15} r={r * .7} fill="none" stroke={full ? roles.answer : '#7a7f8a'} strokeWidth="2" />
          <text x={outX + r + fs * .4} y={y(4) + fs * .5}><tspan>user-position output:</tspan><tspan x={outX + r + fs * .4} dy={fs * 1.2}>{full ? 'selected' : 'ignored ×'}</tspan></text>
        </>;
      }}
    </Canvas>
    <Lanes rows={[
      { name: 'User embedding', values: fixture.embedding[1], colors: Array(3).fill(roles.prompt) },
      { name: 'dE[user]', values: trace.dembedding[1], colors: Array(3).fill(roles.gradient) },
      { name: 'User context weight at z₃', values: [trace.mixing[3][1]] },
    ]} />
    <p>{trace.count} selected targets; mean NLL {fmt(trace.loss, 6)}. The output at the user position predicts q; its direct loss is {full ? 'selected' : 'ignored'}.</p>
    <Controls reset={() => { setVisible(true); setFull(false); }}>
      <Check label="User marker remains visible in later context" checked={visible} onChange={setVisible} />
      <Check label="Select full-sequence targets too" checked={full} onChange={setFull} />
    </Controls>
  </Figure>;
}

export function SftHistories() {
  const [first, setFirst] = useState('no');
  const distributions = { yes: [.1, .15, .75], no: [.3, .5, .2] };
  return <Figure id="S08" caption="A declared lookup fixture isolates history dependence. The same conditional table is used on both paths; its numbers are illustrative, not outputs from the fitted model.">
    <div className="sft-comparison">
      <div><strong>Teacher forcing</strong><div className="sft-history"><span>q</span><b>→</b><span style={{ color: roles.answer }}>gold yes</span><b>→</b><span>predict EOS</span></div>
        <Bars names={['yes', 'no', 'EOS']} values={distributions.yes} selected={2} label="Distribution given gold yes" /></div>
      <div><strong>Inference</strong><div className="sft-history"><span>q</span><b>→</b><span style={{ color: roles.gradient }}>emitted {first}</span><b>→</b><span>new distribution</span></div>
        <Bars names={['yes', 'no', 'EOS']} values={distributions[first]} selected={2} color={roles.gradient} label="Distribution given emitted token" /></div>
    </div>
    <Controls><Select label="First emitted token in fixture" value={first} options={[['no', 'no: differs from demonstration'], ['yes', 'yes: matches demonstration']]} onChange={setFirst} /></Controls>
  </Figure>;
}

export function SftRoles() {
  const [policy, setPolicy] = useState('all');
  const native = data.reports['native-trainer-report.json'].assistant_record;
  const text = ['user', 'blue', 'EOS', 'assistant', 'negative', 'EOS', 'tool', 'red', 'EOS', 'assistant', 'positive', 'EOS'];
  const selected = text.map((_, j) => (policy === 'all' && [4, 5].includes(j)) || [10, 11].includes(j));
  const colors = text.map((token, j) => token === 'EOS' ? roles.boundary : j < 3 ? roles.prompt : j < 6 ? roles.answer : j < 9 ? roles.tool : roles.answer);
  return <Figure id="S09" caption="Actual native template fixture. Role markers and tool content remain valid context. Only assistant content and its EOS belong to this loss policy.">
    <Controls><Select label="Assistant target policy" value={policy} options={[['all', 'All assistant messages'], ['last', 'Last assistant message']]} onChange={setPolicy} /></Controls>
    <p>Selected positions {vec(selected.flatMap((value, i) => value ? [i] : []))}; count {selected.filter(Boolean).length}. Outline = loss selected; color = role or boundary.</p>
    <Lanes rows={[
      { name: 'Position', values: text.map((_, j) => j) },
      { name: 'Role / content', values: text, colors, selected },
      { name: 'Actual token ID', values: native.input_ids, colors },
      { name: 'Aligned labels', values: native.input_ids.map((id, j) => selected[j] ? id : '−100'), colors, selected },
    ]} />
  </Figure>;
}

export function SftBoundary() {
  const [joint, setJoint] = useState(true);
  const row = data.tokenized_record;
  return <Figure id="S10" caption="The small BPE merge and the pinned Pythia prefix check answer the same question: did tokenization preserve the intended boundary? Pythia IDs below are actual stored tokenizer output.">
    <div className="sft-bpe"><div><span>a</span><i>| boundary |</i><span>b</span></div>
      <span className="sft-arrow">↓ {joint ? 'joint merge rank applies' : 'separate tokenization'}</span>
      <div>{joint ? <b className="sft-bpe-merged">[ab] crosses boundary</b> : <><b>[a]</b><i>+</i><b>[b]</b></>}</div>
    </div>
    <Controls><Check label="Tokenize both fragments jointly" checked={joint} onChange={setJoint} /></Controls>
    <p>Actual test record {row.id}: joint IDs start with all {row.boundary} prompt IDs. Completion begins at position {row.boundary}.</p>
    <Lanes rows={[
      { name: 'Position', values: row.ids.map((_, j) => j) },
      { name: 'Joint IDs + EOS', values: row.ids, colors: row.ids.map((_, j) => j < row.boundary ? roles.prompt : j === row.ids.length - 1 ? roles.boundary : roles.answer) },
      { name: 'Prompt prefix', values: row.ids.map((_, j) => j < row.boundary ? row.prompt_ids[j] : '—') },
    ]} />
    <div className="sft-template-traces"><p><b>Training:</b> literal prompt + space + gold label + EOS</p><p><b>Generation:</b> identical literal prompt → model emits the label</p></div>
  </Figure>;
}
