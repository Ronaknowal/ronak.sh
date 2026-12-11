import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, EVIDENCE, GRID, INK, METHOD_HUE, MUTED, RULE, VALUE, WRONG } from './RagShared.jsx';
import { RAG_DATA } from '../../data/rag-data.js';
import { contains, fixedWords, gridEntry, methodScores, wordAt, wordSpans } from '../../data/rag-models.js';

const SIZES = [...new Set(RAG_DATA.grid.map(g => g.size))];
const OVERLAPS = [0, 10, 20, 30];
const SHORT = { q01: 'US return window', q12: 'free shipping minimum', q18: 'backpack warranty', q46: 'boot resoling price', q49: 'size M chest', q53: 'RL-204 waterproof rating' };

/* Lab 1: window size and overlap decide whether the evidence sentence lands whole in one chunk. */
export function RagChunkLab() {
  const [sizeIndex, setSizeIndex] = useState(SIZES.indexOf(40));
  const [overlap, setOverlap] = useState(0);
  const [fi, setFi] = useState(0);
  const size = SIZES[sizeIndex];
  const ov = Math.min(overlap, OVERLAPS.filter(o => o < size).slice(-1)[0]);
  const f = RAG_DATA.featured[fi];
  const doc = RAG_DATA.docs[f.doc];
  const words = useMemo(() => wordSpans(doc.text), [doc.text]);
  const chunks = useMemo(() => fixedWords(doc.text, size, ov), [doc.text, size, ov]);
  const [, s0, s1] = f.spans[0];
  const ea = wordAt(words, s0), eb = wordAt(words, s1 - 1);
  const holders = chunks.map((c, i) => (contains(c, [s0, s1]) ? i : -1)).filter(i => i >= 0);
  const touched = chunks.map((c, i) => (c.start < s1 && c.end > s0 ? i : -1)).filter(i => i >= 0);
  const g = gridEntry(size, ov);
  const rankHere = g.first[fi][0];
  const step = size - ov, rows = Math.ceil(size / step);
  const curve = RAG_DATA.grid.filter(x => x.overlap === ov);

  return <FlowLab id="chunk-lab" label="Chunk size and overlap against split evidence and retrieval">
    <Drawing mechanism="chunk-strip" label={`${doc.title}: ${chunks.length} windows of ${size} words overlapping by ${ov}; evidence words ${ea + 1} to ${eb + 1}`} width={720} height={78 + rows * 34 + 50} narrow={{ width: 360, height: 78 + rows * 34 + 50 }}>
      {small => {
        const left = 10, right = small ? 350 : 710, n = words.length;
        const X = w => left + w / n * (right - left);
        const top = 54;
        return <g>
          <text x={left} y={16} fill={MUTED}>{small ? `${n} words, ${chunks.length} chunks` : `${doc.title}: ${n} words, ${chunks.length} chunks`}</text>
          <rect x={X(ea)} y={top - 11} width={Math.max(3, X(eb + 1) - X(ea))} height={7} rx="2" fill={EVIDENCE} stroke="none" />
          {chunks.map((c, i) => {
            const y = top + (i % rows) * 34;
            const whole = holders.includes(i), part = !whole && touched.includes(i);
            return <g key={i}>
              <rect x={X(c.first) + 1} y={y} width={Math.max(2, X(c.last + 1) - X(c.first) - 2)} height={24} rx="3"
                fill={whole ? `${METHOD_HUE.dense}88` : `${METHOD_HUE.dense}26`} stroke={whole ? EVIDENCE : part ? WRONG : METHOD_HUE.dense}
                strokeWidth={whole ? 2.5 : part ? 2 : 1} strokeDasharray={part ? '5 3' : undefined} />
              {X(c.last + 1) - X(c.first) > 30 && <text x={X(c.first) + 8} y={y + 17} fill={INK}>{i + 1}</text>}
            </g>;
          })}
          <line x1={X(ea)} x2={X(ea)} y1={top - 12} y2={top - 2} stroke={EVIDENCE} strokeWidth="1.5" />
          <line x1={X(eb + 1)} x2={X(eb + 1)} y1={top - 12} y2={top - 2} stroke={EVIDENCE} strokeWidth="1.5" />
          <text x={Math.min(Math.max(X((ea + eb + 1) / 2), left + 60), right - 60)} y={top - 17} textAnchor="middle" fill={INK}>evidence</text>
          <line x1={left} x2={right} y1={top + rows * 34 + 10} y2={top + rows * 34 + 10} stroke={RULE} />
          {[0, 50, 100, 150, 200].filter(w => w < n - (small ? 30 : 15)).concat([n]).map(w => <text key={w} x={X(w)} y={top + rows * 34 + 30} textAnchor={w === 0 ? 'start' : w === n ? 'end' : 'middle'} fill={MUTED}>{w}</text>)}
          <text x={right} y={top + rows * 34 + 48} textAnchor="end" fill={MUTED}>word position in the page</text>
        </g>;
      }}
    </Drawing>
    <p className="rag-key">
      <span><i style={{ background: `${METHOD_HUE.dense}88`, border: `2px solid ${EVIDENCE}`, borderRadius: '2px' }} />chunk holding the whole evidence sentence</span>
      <span><i style={{ border: `2px dashed ${WRONG}`, borderRadius: '2px' }} />chunk holding only part of it</span>
    </p>
    <FlowControls>
      <FlowSlider name="window size" value={sizeIndex} min={0} max={SIZES.length - 1} step={1} onChange={setSizeIndex} format={i => `${SIZES[i]} words`} />
      <FlowSlider name="overlap" value={OVERLAPS.indexOf(ov)} min={0} max={OVERLAPS.length - 1} step={1} onChange={i => setOverlap(OVERLAPS[i])} format={i => `${OVERLAPS[i]} words`} />
      <label className="rag-select">
        <span>question</span>
        <select value={fi} onChange={event => setFi(Number(event.target.value))}>
          {RAG_DATA.featured.map((q, i) => <option key={q.id} value={i}>{SHORT[q.id]}</option>)}
        </select>
      </label>
    </FlowControls>
    <Drawing mechanism="chunk-recall" label={`Recall against window size at overlap ${ov}; marker at ${size} words`} width={720} height={250} narrow={{ width: 360, height: 270 }}>
      {small => {
        const left = 50, right = small ? 345 : 700, top = 30, bottom = small ? 200 : 186;
        const X = s => left + SIZES.indexOf(s) / (SIZES.length - 1) * (right - left);
        const Y = v => bottom - v * (bottom - top);
        const line = (key, tone, dash) => <path d={curve.map((c, i) => `${i ? 'L' : 'M'}${X(c.size)} ${Y(c[key])}`).join(' ')} fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={dash} />;
        return <g>
          <text x={10} y={16} fill={MUTED}>share of evidence found, 50 questions</text>
          {[0, 0.5, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          {SIZES.filter((s, i) => !small || i % 2 === 0 || s === size).map(s => <text key={s} x={X(s)} y={bottom + 20} textAnchor="middle" fill={s === size ? INK : MUTED}>{s}</text>)}
          <text x={right} y={bottom + 42} textAnchor="end" fill={MUTED}>{`window size in words (overlap ${ov})`}</text>
          {line('recall5', METHOD_HUE.dense)}
          {line('budget', VALUE, '7 5')}
          <line x1={X(size)} x2={X(size)} y1={top} y2={bottom} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx={X(size)} cy={Y(g.recall5)} r="5.5" fill={METHOD_HUE.dense} stroke="white" strokeWidth="2" />
          <circle cx={X(size)} cy={Y(g.budget)} r="5.5" fill={VALUE} stroke="white" strokeWidth="2" />
        </g>;
      }}
    </Drawing>
    <p className="rag-key">
      <span><i className="rag-key-bar" style={{ background: METHOD_HUE.dense }} />recall@5, dense</span>
      <span><i className="rag-key-bar" style={{ background: VALUE }} />{`recall within ${RAG_DATA.budgetWords} words (dashed)`}</span>
    </p>
    <FlowReadout>
      {`“${f.question}” The evidence is words ${ea + 1} to ${eb + 1} of this page. `}
      {holders.length
        ? <>{holders.length > 1 ? 'Chunks ' : 'Chunk '}<strong>{holders.map(i => i + 1).join(' and ')}</strong>{holders.length > 1 ? ' hold it whole; dense retrieval ranks the better of them ' : ' holds it whole; dense retrieval ranks it '}<strong>{rankHere}</strong>{` of ${g.chunks} chunks.`}</>
        : <>{'No chunk holds it whole: it is split between chunks '}<strong>{touched.map(i => i + 1).join(' and ')}</strong>{', so no retrieved chunk can carry the whole sentence.'}</>}
      {` Over the whole help centre: `}<strong>{g.chunks}</strong>{' chunks, '}<strong>{g.split}</strong>{' of 54 evidence groups split, recall@5 '}<strong>{g.recall5.toFixed(2)}</strong>{`, recall within ${RAG_DATA.budgetWords} words `}<strong>{g.budget.toFixed(2)}</strong>{'.'}
      {overlap !== ov ? ` (Overlap is capped at ${ov} words for this window size.)` : ''}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 2: where each retriever puts the evidence, and what the metrics make of it. */
const METHODS = Object.keys(METHOD_HUE);
export function RagRankLab() {
  const [method, setMethod] = useState('dense');
  const [k, setK] = useState(5);
  const first = RAG_DATA.ranks.first[method];
  const s = methodScores(method, k);
  const tone = METHOD_HUE[method];
  const bins = useMemo(() => {
    const b = Array.from({ length: 21 }, () => []);
    first.forEach((ranks, qi) => ranks.forEach((r, gi) => b[r === null || r > 20 ? 20 : r - 1].push({ qi, gi })));
    return b;
  }, [first]);
  const tallest = Math.max(...bins.map(b => b.length));
  const missed = RAG_DATA.ranks.questions.filter((q, qi) => first[qi].some(r => r === null || r > k));
  return <FlowLab id="rank-lab" label="Ranks of the evidence for four retrievers, with recall, MRR and nDCG">
    <Drawing mechanism="rank-dots" label={`${method}: rank of each of the 54 evidence groups; cut-off k = ${k}`} width={720} height={330} narrow={{ width: 360, height: 360 }}>
      {small => {
        const left = small ? 14 : 20, right = small ? 350 : 710, bottom = small ? 290 : 266, top = 30;
        const cw = (right - left) / 21;
        const per = small ? 2 : 3;
        const dot = Math.min(cw / per, (bottom - top) / Math.ceil(tallest / per)) * 0.42;
        const step = dot * 2.3;
        const cutX = left + k * cw;
        return <g>
          <text x={left} y={16} fill={MUTED}>one dot per evidence group, stacked at its rank</text>
          <rect x={left} y={top} width={k * cw} height={bottom - top} fill={`${tone}14`} />
          {bins.map((b, i) => b.map((d, j) => {
            const cx = left + i * cw + cw / 2 + ((j % per) - (per - 1) / 2) * step;
            const cy = bottom - 6 - Math.floor(j / per) * step;
            const inside = i < k;
            return <circle key={`${i}-${j}`} cx={cx} cy={cy} r={dot} fill={inside ? tone : '#121318'} stroke={tone} strokeWidth="1.5" />;
          }))}
          <line x1={cutX} x2={cutX} y1={top - 4} y2={bottom + 4} stroke={INK} strokeWidth="2" strokeDasharray="5 4" />
          <text x={cutX > right - 70 ? cutX - 6 : cutX + 6} y={top + 14} textAnchor={cutX > right - 70 ? 'end' : 'start'} fill={INK}>{`k = ${k}`}</text>
          <line x1={left} x2={right} y1={bottom + 4} y2={bottom + 4} stroke={RULE} />
          {(small ? [1, 5, 10, 15] : [1, 5, 10, 15, 20]).map(r => <text key={r} x={left + (r - 1) * cw + cw / 2} y={bottom + 24} textAnchor="middle" fill={MUTED}>{r}</text>)}
          <text x={right - cw / 2} y={bottom + 24} textAnchor="middle" fill={MUTED}>{'>20'}</text>
          <text x={right} y={bottom + (small ? 44 : 42)} textAnchor="end" fill={MUTED}>rank of the first chunk that holds it</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowChoice label="retriever" options={METHODS.map(m => [m, m])} value={method} onChange={setMethod} />
      <FlowSlider name="cut-off k" value={k} min={1} max={20} step={1} onChange={setK} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      {`${method}: `}<strong>{s.found}</strong>{` of ${s.groups} evidence groups are in the top ${k}. Recall@${k} `}<strong>{s.recall.toFixed(3)}</strong>{', MRR '}<strong>{s.mrr.toFixed(3)}</strong>{`, nDCG@${k} `}<strong>{s.ndcg.toFixed(3)}</strong>{' (averages over 50 questions). '}
      {missed.length === 0 ? `Every question has all its evidence within ${k}.`
        : missed.length <= 2 ? <>{`Incomplete within ${k}: `}{missed.map(q => `“${q.question}”`).join(' and ')}</>
          : `${missed.length} questions are missing some evidence within ${k}.`}
    </FlowReadout>
  </FlowLab>;
}
