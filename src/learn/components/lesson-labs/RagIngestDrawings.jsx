import { Arrow, Box, CITE, Drawing, Figure, GROUP, INK, MUTED, NEW, OLD, RULE, WRONG } from './RagIngestShared.jsx';
import { RAG_INGEST } from '../../data/rag-ingestion-data.js';

const SNAP = RAG_INGEST.lineage.snapshots;
const docAt = (s, id) => SNAP[s].documents.find(d => d.doc === id);
const TRAVEL_1 = docAt(0, 'policies/travel'), TRAVEL_2 = docAt(1, 'policies/travel');
const ANSWER = RAG_INGEST.lineage.answers.find(a => a.question === 'q1');
const short = key => `${key.slice(0, 6)}…`;

/* 1. What three readers of the handbook assistant saw on 20 October. */
export function IngestOpeningFigure() {
  return <Figure id="opening" caption="Each answer quotes real text from the handbook and names its source, and each is wrong in a different way. The first quotes a version that was replaced five days earlier, the second quotes a draft deleted that morning, and the third shows an engineering-only page to a contractor. Sections 5 to 7 reproduce all three with the lesson's programmes.">
    <div className="rgi-exhibits" data-mechanism="opening-failures">
      <div className="rgi-exhibit">
        <h4>Sam, an engineer</h4>
        <p className="rgi-says">{'“What is the daily meal allowance on a business trip?”'}</p>
        <p>{'Answer: '}<span className="rgi-says">{ANSWER.answer}</span>{' '}<span className="rgi-cite">[Travel policy › Meals]</span></p>
        <p className="rgi-truth">The page has said 60 euros since 15 October.</p>
      </div>
      <div className="rgi-exhibit">
        <h4>Priya, the HR lead</h4>
        <p className="rgi-says">{'“Is the QA team going to be merged into another team?”'}</p>
        <p>{'Answer: '}<span className="rgi-says">The QA team would merge into platform engineering in January.</span>{' '}<span className="rgi-cite">[Team restructure (draft) › Proposal]</span></p>
        <p className="rgi-truth">The draft was deleted from the document store that morning.</p>
      </div>
      <div className="rgi-exhibit">
        <h4>Dana, a contractor</h4>
        <p className="rgi-says">{'“Who do I call about a security incident at night?”'}</p>
        <p>{'Answer: '}<span className="rgi-says">Outside office hours, call the on-call security lead on extension 4410.</span>{' '}<span className="rgi-cite">[Security incident runbook › Who to call]</span></p>
        <p className="rgi-truth">The runbook is readable by the engineering group only.</p>
      </div>
    </div>
  </Figure>;
}

/* 2. The lineage of one answer: document, version, chunks, index entries, answer, and the citation back. */
export function LineageMapFigure() {
  const doc = TRAVEL_1;
  const total = 502;
  return <Figure id="lineage-map" caption={`Read downwards for how the answer was made, and follow the dashed violet line back up for how its citation is checked. The page policies/travel (its document id) has one version on 1 September, named by the SHA‑256 of its normalised text, ${doc.version}. The strip is that text, character 0 to ${total}; each coloured span is one section. Each section becomes a chunk whose key is a hash of its own words, each chunk becomes one index entry that carries a copy of the document id, version, span and permissions, and the answer cites the entry. The citation resolves to version ${doc.version}, characters ${ANSWER.span[0]} to ${ANSWER.span[1]}: exactly the text that was shown to the model.`}>
    <Drawing mechanism="lineage-map" label={`Lineage of one answer through document policies/travel, version ${doc.version}, four chunks and four index entries`} width={720} height={420} narrow={{ width: 360, height: 470 }}>
      {small => {
        const W = small ? 360 : 720;
        const L = 10, R = W - 10;
        const sx0 = small ? L : 200, sx1 = R;
        const top = small ? 108 : 34, sh = 28;
        const X = c => sx0 + (c / total) * (sx1 - sx0);
        const colW = small ? 80 : 160, gap = small ? (R - L - 4 * 80) / 3 : 20;
        const colX = i => L + i * (colW + gap);
        const chunkY = small ? 166 : 110, entryY = small ? 250 : 200, ansY = small ? 336 : 316;
        const meals = 2;
        const citeX = colX(meals) + colW + gap / 2;
        return <g>
          <Box x={L} y={small ? 10 : 20} w={small ? R - L : 170} h={small ? 50 : 56} label="policies/travel" sub={small ? 'staff, contractors' : 'staff, contractors'} tone={GROUP} />
          {small
            ? <Arrow x1={W / 2} y1={60} x2={W / 2} y2={top - 22} />
            : <Arrow x1={180} y1={48} x2={sx0 - 4} y2={48} />}
          <text x={sx0} y={top - 8} fill={INK}>{small ? `version ${doc.version}` : `version ${doc.version} = SHA‑256 of normalised text`}</text>
          <rect x={sx0} y={top} width={sx1 - sx0} height={sh} fill="#202229" stroke={RULE} />
          {doc.chunks.map((c, i) => <g key={c.key}>
            <rect x={X(c.span[0])} y={top} width={X(c.span[1]) - X(c.span[0])} height={sh} fill={`${OLD}55`} stroke={i === meals ? CITE : OLD} strokeWidth={i === meals ? 3 : 1.2} />
            {!small && <text x={(X(c.span[0]) + X(c.span[1])) / 2} y={top + 19} textAnchor="middle" fill={INK}>{c.heading}</text>}
          </g>)}
          {doc.chunks.map((c, i) => {
            const cx = colX(i) + colW / 2;
            return <g key={c.key}>
              <line x1={(X(c.span[0]) + X(c.span[1])) / 2} y1={top + sh} x2={cx} y2={chunkY} stroke={MUTED} strokeWidth="1.5" />
              <Box x={colX(i)} y={chunkY} w={colW} h={50} label={c.heading} sub={small ? short(c.key) : `key ${c.key}`} tone={OLD} selected={i === meals} />
              <Arrow x1={cx} y1={chunkY + 50} x2={cx} y2={entryY - 2} />
              <rect x={colX(i)} y={entryY} width={colW} height={56} rx="4" fill={`${OLD}14`} stroke={OLD} strokeWidth="1.2" />
              {Array.from({ length: 8 }, (_, b) => {
                const h = 6 + (parseInt(c.key[b], 16) % 12);
                return <rect key={b} x={colX(i) + 8 + b * (small ? 7 : 9)} y={entryY + 26 - h} width={small ? 5 : 7} height={h} fill={OLD} />;
              })}
              <text x={colX(i) + (small ? 8 : 90)} y={small ? entryY + 46 : entryY + 22} fill={MUTED} className="rgi-mono">{`${c.span[0]}–${c.span[1]}`}</text>
              {!small && <text x={colX(i) + 8} y={entryY + 46} fill={MUTED}>vector + metadata</text>}
            </g>;
          })}
          {!small && <text x={L + colW / 2 + 8} y={entryY - 10} fill={MUTED}>index entries</text>}
          {!small && <text x={L} y={chunkY - 10} fill={MUTED}>chunks</text>}
          <Arrow x1={colX(meals) + colW / 2} y1={entryY + 56} x2={colX(meals) + colW / 2} y2={ansY - 2} tone={CITE} />
          <rect x={L} y={ansY} width={R - L} height={small ? 72 : 64} rx="4" fill={`${CITE}1c`} stroke={CITE} strokeWidth="1.5" />
          {(small
            ? ['The daily meal allowance is', '45 euros for each full day', 'of travel. [1]']
            : ['Answer: “The daily meal allowance is 45 euros for each full day of travel.” [1]', `[1] policies/travel, version ${doc.version}, characters ${ANSWER.span[0]}–${ANSWER.span[1]}`]
          ).map((line, i) => <text key={i} x={L + 10} y={ansY + 22 + i * 20} fill={i === 1 && !small ? MUTED : INK}>{line}</text>)}
          <line x1={citeX} y1={ansY} x2={citeX} y2={top + sh + 4} stroke={CITE} strokeWidth="2" strokeDasharray="6 4" />
          <Arrow x1={citeX} y1={top + sh + 12} x2={citeX} y2={top + sh} tone={CITE} />
          {small && <text x={L} y={ansY + 98} fill={MUTED}>{`[1] = ${doc.version}, ${ANSWER.span[0]}–${ANSWER.span[1]}`}</text>}
          {small && <text x={L} y={ansY + 118} fill={MUTED}>dashed line: the citation, checked</text>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Two versions of one page, section by section: which chunks keep their key. */
export function VersionDiffFigure() {
  const rows = ['Booking', 'Hotels', 'Meals', 'Approval', 'Rail first'];
  const find = (doc, h) => doc.chunks.find(c => c.heading === h);
  return <Figure id="version-diff" caption={`The travel policy on 1 September (version ${TRAVEL_1.version}, blue) and 15 October (version ${TRAVEL_2.version}, amber), one row per section. A section whose words are identical keeps its chunk key, so its vector is reused: three of five, including Approval, whose characters moved from ${find(TRAVEL_1, 'Approval').span.join('–')} to ${find(TRAVEL_2, 'Approval').span.join('–')} because the Meals section above it grew. The changed Meals section gets a new key and a new vector, the old Meals entry is removed, and Rail first is embedded for the first time: 2 chunks embedded instead of 5.`}>
    <Drawing mechanism="version-diff" label="Chunk keys of two versions of the travel policy, compared section by section" width={720} height={330} narrow={{ width: 360, height: 360 }}>
      {small => {
        const W = small ? 360 : 720;
        const colW = small ? 120 : 230;
        const lx = 10, rx = W - 10 - colW;
        const y0 = small ? 46 : 44, rh = small ? 58 : 52;
        return <g>
          <text x={lx} y={20} fill={INK} className="rgi-strong">{small ? '1 Sep' : `1 September · ${TRAVEL_1.version}`}</text>
          <text x={rx} y={20} fill={INK} className="rgi-strong">{small ? '15 Oct' : `15 October · ${TRAVEL_2.version}`}</text>
          {rows.map((h, i) => {
            const a = find(TRAVEL_1, h), b = find(TRAVEL_2, h);
            const y = y0 + i * rh;
            const same = a && b && a.key === b.key;
            const note = same ? (small ? 'reused' : 'same key: vector reused') : a ? (small ? 'changed' : 'changed: new key') : (small ? 'added' : 'new section');
            return <g key={h}>
              {a
                ? <Box x={lx} y={y} w={colW} h={42} label={h} sub={small ? short(a.key) : a.key} tone={same ? OLD : WRONG} dashed={!same} />
                : <text x={lx + colW / 2} y={y + 26} textAnchor="middle" fill={MUTED}>none</text>}
              {b && <Box x={rx} y={y} w={colW} h={42} label={h} sub={small ? short(b.key) : b.key} tone={same ? OLD : NEW} />}
              {same && <line x1={lx + colW} y1={y + 30} x2={rx} y2={y + 30} stroke={MUTED} strokeWidth="1.5" />}
              <text x={W / 2} y={same ? y + 17 : y + 18} textAnchor="middle" fill={same ? MUTED : NEW}>{note}</text>
              {!same && a && <text x={W / 2} y={y + 36} textAnchor="middle" fill={WRONG}>{small ? 'removed' : 'old entry removed'}</text>}
            </g>;
          })}
          <text x={W / 2} y={y0 + 5 * rh + 14} textAnchor="middle" fill={INK}>{small ? '2 embedded · 3 reused · 1 removed' : 'this update: 2 chunks embedded · 3 reused · 1 entry removed'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. Three places a permission filter can sit, and what each placement leaves behind. */
export function FilterPlacementFigure() {
  const stages = ['question', 'rank chunks', 'top k', 'prompt', 'model', 'answer'];
  const marks = [['A', 'filter first', 0], ['B', 'filter after top-k', 2], ['C', 'filter the answer', 5]];
  return <Figure id="filter-placement" caption="The answering lane of a RAG system, with the three places a permission check is put in practice. At A the ranking only ever sees chunks the user may read, so the top k are all usable. At B forbidden chunks take part in ranking and are dropped afterwards, leaving empty slots. At C forbidden text has already been read by the model and mixed into the answer; no filter on the output can tell which words came from where.">
    <Drawing mechanism="filter-placement" label="Answering pipeline with three possible positions of the permission filter" width={720} height={170} narrow={{ width: 360, height: 470 }}>
      {small => {
        if (small) {
          const y = i => 14 + i * 76;
          return <g>
            {stages.map((s, i) => <g key={s}>
              <Box x={150} y={y(i)} w={200} h={40} label={s} tone={i === 5 ? '#b493ff' : MUTED} />
              {i < stages.length - 1 && <Arrow x1={250} y1={y(i) + 40} x2={250} y2={y(i + 1) - 2} />}
            </g>)}
            {marks.map(([m, label, at]) => {
              const yy = m === 'A' ? y(0) + 58 : m === 'B' ? y(2) + 58 : y(5) + 20;
              return <g key={m}>
                <circle cx={22} cy={yy} r={12} fill={m === 'A' ? GROUP : WRONG} />
                <text x={22} y={yy + 5} textAnchor="middle" fill="#121318" className="rgi-strong" style={{ stroke: 'none' }}>{m}</text>
                <line x1={34} y1={yy} x2={m === 'C' ? 148 : 240} y2={yy} stroke={m === 'A' ? GROUP : WRONG} strokeWidth="2" strokeDasharray="4 3" />
                <text x={40} y={yy - 18} fill={m === 'A' ? GROUP : WRONG}>{label}</text>
              </g>;
            })}
          </g>;
        }
        const bw = 100, gap = 18, x = i => 10 + i * (bw + gap);
        return <g>
          {stages.map((s, i) => <g key={s}>
            <Box x={x(i)} y={40} w={bw} h={44} label={s} tone={i === 5 ? '#b493ff' : MUTED} />
            {i < stages.length - 1 && <Arrow x1={x(i) + bw} y1={62} x2={x(i + 1) - 2} y2={62} />}
          </g>)}
          {marks.map(([m, label, at]) => {
            const cx = m === 'C' ? x(5) + bw / 2 : x(at) + bw + gap / 2;
            return <g key={m}>
              <line x1={cx} y1={m === 'C' ? 84 : 62} x2={cx} y2={118} stroke={m === 'A' ? GROUP : WRONG} strokeWidth="2" strokeDasharray="4 3" />
              <circle cx={cx} cy={130} r={12} fill={m === 'A' ? GROUP : WRONG} />
              <text x={cx} y={135} textAnchor="middle" fill="#121318" className="rgi-strong" style={{ stroke: 'none' }}>{m}</text>
              <text x={cx} y={162} textAnchor={m === 'C' ? 'end' : 'middle'} fill={m === 'A' ? GROUP : WRONG}>{label}</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}
