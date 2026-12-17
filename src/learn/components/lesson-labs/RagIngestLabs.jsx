import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, INK, MUTED, NEW, OLD, RULE, WRONG } from './RagIngestShared.jsx';
import { RAG_INGEST } from '../../data/rag-ingestion-data.js';
import { auditEntries, citationStatus, citationTruth, rankChunks, runPipeline, simulateClocks } from '../../data/rag-ingestion-models.js';

const SNAP = RAG_INGEST.lineage.snapshots;
const FIRST = new Map(SNAP[0].documents.map(d => [d.doc, d.version]));
const DOCS = SNAP[0].documents.map(d => d.doc);
const USERS = RAG_INGEST.users;
const QUESTION = Object.fromEntries(RAG_INGEST.questions.map(q => [q.id, q.text]));
const breakable = t => String(t).split(/(?<=[/-])/).flatMap((part, i) => (i ? [<wbr key={i} />, part] : [part]));
const ANSWER_NAME = { q1: 'cached meal-allowance answer', q2: 'cached Paris-hotel answer', q8: 'cached QA-merge answer' };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* Lab 1: three syncs through three pipelines; which entries and cached citations go wrong. */
export function LineageSyncLab() {
  const [step, setStep] = useState(1);
  const [pipeline, setPipeline] = useState('reconcile');
  const run = useMemo(() => runPipeline(SNAP, pipeline, step), [pipeline, step]);
  const rows = useMemo(() => auditEntries(SNAP[step], run), [run, step]);
  const listed = new Set(SNAP[step].documents.map(d => d.doc));
  const bad = rows.filter(r => r.problem);
  const count = p => bad.filter(r => r.problem === p).length;
  const embedded = run.embeddedBy.reduce((a, b) => a + b, 0);
  return <FlowLab id="lineage-sync-lab" label="Index entries and cached citations after each sync">
    <div className="rgi-index" data-mechanism="lineage-sync">
      {DOCS.map(doc => {
        const cells = rows.filter(r => r.doc === doc);
        const src = SNAP[step].documents.find(d => d.doc === doc);
        return <div className="rgi-docrow" key={doc}>
          <div className="rgi-docname">{breakable(doc)}<small>{src ? `read by ${src.acl.join(', ')}` : 'deleted from the store'}</small></div>
          <div className="rgi-cells">
            {cells.length === 0 && <span className="rgi-cell rgi-bad" style={{ borderStyle: 'dotted', background: 'none' }}><b>no entries</b></span>}
            {cells.map(c => {
              const v = FIRST.get(doc) === c.version ? 'v1' : 'v2';
              const cls = ['rgi-cell', v === 'v1' ? 'rgi-old' : 'rgi-new', c.problem ? 'rgi-bad' : '', step > 0 && c.bornAt === step ? 'rgi-fresh' : ''].join(' ');
              return <span key={c.key} className={cls}><b>{c.heading}</b><span>{c.problem ? `${v} · ${c.problem}` : (step > 0 && c.bornAt === step ? `${v} · embedded now` : v)}</span></span>;
            })}
          </div>
        </div>;
      })}
    </div>
    <p className="rgi-key">
      <span><i style={{ background: `${OLD}55`, border: `1.5px solid ${OLD}` }} />v1: version of 1 September</span>
      <span><i style={{ background: `${NEW}55`, border: `1.5px solid ${NEW}` }} />v2: a later version</span>
      <span><i style={{ border: '2px solid #fff' }} />embedded in this sync</span>
      <span><i style={{ border: `1.5px dashed ${WRONG}` }} />searchable but wrong</span>
    </p>
    <FlowControls>
      <label className="rgi-select rgi-select-half"><span>Document store after</span>
        <select value={step} onChange={e => setStep(Number(e.target.value))} data-rgi-control="step">
          <option value={0}>S0, 1 September</option><option value={1}>S1, 15 October</option><option value={2}>S2, 20 October</option>
        </select>
      </label>
      <label className="rgi-select rgi-select-half"><span>Pipeline</span>
        <select value={pipeline} onChange={e => setPipeline(e.target.value)} data-rgi-control="pipeline">
          <option value="reconcile">reconcile by id</option><option value="append">append only</option><option value="nodelete">upsert, no deletes</option>
        </select>
      </label>
    </FlowControls>
    <ul className="rgi-answers" aria-label="Answers cached on 1 September, checked now">
      {RAG_INGEST.lineage.answers.map(a => {
        const groups = USERS[a.user].groups;
        const own = citationStatus(run, a, groups).split(':')[0], truth = citationTruth(SNAP[step], a, groups).split(':')[0];
        return <li key={a.question} className={truth === 'current' || truth === 'supported' ? '' : 'rgi-answer-bad'}>
          {`${a.user}, ${ANSWER_NAME[a.question]}: `}
          <span className="rgi-status">{own === truth ? own : `index says ${own}, store says ${truth}`}</span>
        </li>;
      })}
    </ul>
    <FlowReadout data-rgi-readout="lineage">
      <strong>{plural(listed.size, 'document')}</strong>{' listed, '}<strong>{plural(run.entries.size, 'entry', 'entries')}</strong>{` in the index, ${embedded} embedded so far (${run.embeddedBy[step]} in this sync). Searchable but wrong: `}
      <strong>{bad.length}</strong>
      {bad.length ? ` (${[['stale', 'stale'], ['withdrawn', 'withdrawn'], ['old permissions', 'old permissions']].filter(([p]) => count(p)).map(([p, w]) => `${count(p)} ${w}`).join(', ')})` : ''}{'.'}
    </FlowReadout>
  </FlowLab>;
}

const LAB_QUESTIONS = [['q3', 'incident at night'], ['q4', 'senior salary'], ['q7', 'on-call pay'], ['q8', 'QA team merge'], ['q6', 'lost laptop']];

/* Lab 2: where the permission filter sits, for one user, one question and k slots. */
export function PermissionFilterLab() {
  const [user, setUser] = useState('dana');
  const [mode, setMode] = useState('filter after top-k');
  const [qid, setQid] = useState('q3');
  const [k, setK] = useState(3);
  const S = RAG_INGEST.scores;
  const groups = USERS[user].groups;
  const q = S.questions.find(x => x.id === qid);
  const { order, top, allowed } = rankChunks(S.chunks, q.scores, groups, k, mode);
  const lastReturned = Math.max(-1, ...top.map(key => order.findIndex(c => c.key === key)));
  const shown = order.slice(0, Math.max(k + 2, lastReturned + 1, 6));
  const max = order[0].score;
  const forbidden = top.filter(key => !allowed(order.find(c => c.key === key))).length;
  const cutAfter = mode === 'filter first' ? lastReturned : k - 1;
  return <FlowLab id="permission-filter-lab" label="Permission filter placement against the ranked chunks">
    <div data-mechanism="permission-ranking">
    <p className="rgi-question">{`${user} asks: “${QUESTION[qid]}”`}</p>
    <ol className="rgi-ranking" aria-label={`Chunks ranked by cosine for “${q.text}”`}>
      {shown.map((c, i) => {
        const ok = allowed(c), got = top.includes(c.key);
        const skipped = mode === 'filter first' && !ok;
        return [<li key={c.key} className={`rgi-rank ${ok ? 'rgi-allowed' : 'rgi-forbidden'} ${got ? 'rgi-returned' : ''}`} style={skipped ? { opacity: 0.55 } : undefined}>
          <span className="rgi-rank-n">{i + 1}</span>
          <span className="rgi-rank-body">
            <span className="rgi-rank-label">
              <span>{breakable(c.doc)}{` › ${c.heading}`}</span>
              <span className={`rgi-tag ${ok ? '' : 'rgi-tag-bad'}`}>{`${c.score.toFixed(3)} · ${ok ? 'readable' : `not readable by ${user}`}${got ? (ok ? ' · returned' : ' · returned, leaked') : skipped ? ' · skipped by the filter' : ''}`}</span>
            </span>
            <span className="rgi-bar" style={{ display: 'block', width: `${Math.max(4, 100 * c.score / max)}%` }} />
          </span>
        </li>, i === cutAfter ? <li key="cut" className="rgi-cutoff">{mode === 'filter first' ? `the first ${k} readable chunks` : `cut-off: top ${k}`}</li> : null];
      })}
    </ol>
    </div>
    <FlowControls>
      <label className="rgi-select"><span>Question</span>
        <select value={qid} onChange={e => setQid(e.target.value)}>
          {LAB_QUESTIONS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <FlowChoice label="User" value={user} onChange={setUser}
        options={Object.keys(USERS).map(name => [name, name])} />
      <FlowChoice label="Filter" value={mode} onChange={setMode}
        options={[['filter first', 'A: filter first'], ['filter after top-k', 'B: after top-k'], ['no filter', 'no filter']]} />
      <FlowSlider name="k, chunks for the prompt" value={k} onChange={setK} min={1} max={5} step={1} format={v => String(v)} />
    </FlowControls>
    <FlowReadout data-rgi-readout="permission">
      {`${user} (${groups.join(', ')}) gets `}<strong>{`${top.length - forbidden} readable`}</strong>{` of ${k} slots`}
      {forbidden > 0 && <>{', plus '}<strong>{`${forbidden} forbidden`}</strong>{' that would reach the prompt'}</>}
      {top.length < k && <>{'; '}<strong>{`${k - top.length} empty`}</strong></>}
      {'.'}
    </FlowReadout>
  </FlowLab>;
}

/* Lab 3: document, index and cache clocks for one question asked every hour. */
export function FreshnessClocksLab() {
  const [syncEvery, setSync] = useState(6);
  const [ttl, setTtl] = useState(24);
  const [invalidate, setInvalidate] = useState(false);
  const H = 96, DECIDED = 4, EDITED = 10;
  const sim = useMemo(() => simulateClocks({ syncEvery, ttl, invalidate, edited: EDITED, hours: H }), [syncEvery, ttl, invalidate]);
  const stale = sim.served.map((v, h) => (v === 'v1' && h >= EDITED ? h : -1)).filter(h => h >= 0);
  const wrong = sim.served.filter((v, h) => v === 'v1' && h >= DECIDED).length;
  const runs = [];
  sim.served.forEach((v, h) => {
    const bad = v === 'v1' && h >= EDITED;
    const last = runs[runs.length - 1];
    if (last && last.v === v && last.bad === bad) last.to = h + 1; else runs.push({ v, bad, from: h, to: h + 1 });
  });
  return <FlowLab id="freshness-clocks-lab" label="Document, index and cache freshness on one timeline">
    <Drawing mechanism="freshness-clocks" label={`Timeline of 96 hours: index holds the new version from hour ${sim.indexFrom}; ${stale.length} hourly answers after the edit are stale`} width={720} height={230} narrow={{ width: 360, height: 300 }}>
      {small => {
        const L = small ? 10 : 150, R = small ? 350 : 710;
        const X = h => L + (h / H) * (R - L);
        const lane = small ? [62, 128, 194] : [40, 96, 152];
        const lh = 24;
        const names = ['document', 'index', 'answers served'];
        const bar = (y, from, to, v, bad = false, key = `${y}-${from}`) => <rect key={key} x={X(from)} y={y} width={Math.max(1, X(to) - X(from))} height={lh}
          fill={bad ? `${WRONG}66` : v === 'v1' ? `${OLD}66` : `${NEW}66`} stroke={bad ? WRONG : v === 'v1' ? OLD : NEW} strokeWidth="1" strokeDasharray={bad ? '4 3' : undefined} />;
        const axisY = lane[2] + lh + 8;
        return <g>
          {names.map((n, i) => <text key={n} x={small ? R : 10} y={small ? lane[i] - 12 : lane[i] + 17} textAnchor={small ? 'end' : 'start'} fill={INK}>{n}</text>)}
          {bar(lane[0], 0, EDITED, 'v1')}{bar(lane[0], EDITED, H, 'v2')}
          {bar(lane[1], 0, sim.indexFrom, 'v1')}{bar(lane[1], sim.indexFrom, H, 'v2')}
          {runs.map(r => bar(lane[2], r.from, r.to, r.v, r.bad, `a${r.from}`))}
          {sim.builds.filter(b => b > 0).map(b => <line key={b} x1={X(b)} x2={X(b)} y1={lane[2] - 8} y2={lane[2] - 1} stroke={INK} strokeWidth="2" />)}
          <line x1={X(DECIDED)} x2={X(DECIDED)} y1={small ? 20 : 14} y2={axisY} stroke={MUTED} strokeDasharray="3 3" />
          <text x={X(DECIDED) + 4} y={small ? 30 : 24} fill={MUTED}>{small ? 'decided, hour 4' : 'new allowance agreed, hour 4'}</text>
          <line x1={L} x2={R} y1={axisY} y2={axisY} stroke={RULE} />
          {[0, 24, 48, 72, 96].map(h => <g key={h}>
            <line x1={X(h)} x2={X(h)} y1={axisY} y2={axisY + 5} stroke={RULE} />
            <text x={X(h)} y={axisY + 20} textAnchor={h === 0 ? 'start' : h === 96 ? 'end' : 'middle'} fill={MUTED}>{h === 96 ? '96 h' : h}</text>
          </g>)}
        </g>;
      }}
    </Drawing>
    <p className="rgi-key">
      <span><i style={{ background: `${OLD}66`, border: `1px solid ${OLD}` }} />45-euro version (v1)</span>
      <span><i style={{ background: `${NEW}66`, border: `1px solid ${NEW}` }} />60-euro version (v2)</span>
      <span><i style={{ background: `${WRONG}66`, border: `1px dashed ${WRONG}` }} />stale answer served</span>
      <span><i style={{ borderLeft: '1px solid #e4e7ef', borderRadius: 0, width: '0.2em' }} />answer rebuilt</span>
    </p>
    <FlowControls>
      <FlowSlider name="index sync every (hours)" value={syncEvery} onChange={setSync} min={1} max={24} step={1} format={v => String(v)} />
      <FlowSlider name="cache time to live (hours)" value={ttl} onChange={setTtl} min={0} max={48} step={1} format={v => String(v)} />
      <FlowChoice label="Cache" value={invalidate} onChange={setInvalidate}
        options={[[false, 'expires by time only'], [true, 'or when a cited version changes']]} />
    </FlowControls>
    <FlowReadout data-rgi-readout="freshness">
      {'The page changes at hour 10 and the index holds it from hour '}<strong>{sim.indexFrom}</strong>{` (index lag ${sim.indexFrom - EDITED} h). `}
      {stale.length
        ? <>{'Stale answers are served for '}<strong>{`${stale.length} h`}</strong>{` after the edit, until hour ${stale[stale.length - 1] + 1}`}</>
        : <>{'No stale answer is served after the edit'}</>}
      {'; counting from the decision at hour 4, readers get the old allowance for '}<strong>{`${wrong} h`}</strong>{'.'}
    </FlowReadout>
  </FlowLab>;
}
