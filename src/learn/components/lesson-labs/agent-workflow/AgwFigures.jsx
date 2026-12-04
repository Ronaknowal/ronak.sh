import { Box, Canvas, Label, Markers, boxHeight, boxWidth, ink, textWidth } from './AgwShared.jsx';

/* Static drawings for the Agent & Workflow Frameworks lesson. Colour roles are listed
 * in AgwShared.jsx: cyan workflow state and checkpoints, amber the path a run takes,
 * violet the effect store, dashed rose failures and crashes, grey what does not run. */

const arrow = (x1, y1, x2, y2, colour, marker, dash) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth="2" strokeDasharray={dash} markerEnd={`url(#${marker})`} />;

/* ============================================================ §3 · the atomic receipt transaction */

const TX = {
  begin: ['BEGIN', 'IMMEDIATE'],
  look: ['look up key'],
  add: ['add amount', 'to counter'],
  insert: ['insert receipt'],
  commit: ['COMMIT'],
  same: ['same payload:', 'return saved', 'receipt'],
  changed: ['new payload:', 'raise error,', 'write nothing'],
  save: ['save stage: complete', 'checkpoint store,', 'own transaction'],
};

function txLayout(width, fs) {
  const P = 0.8 * fs;
  const MW = Math.max(...[TX.begin, TX.look, TX.add, TX.insert, TX.commit].map(lines => boxWidth(lines, fs)));
  const BW = Math.max(boxWidth(TX.same, fs), boxWidth(TX.changed, fs));
  const GAP = textWidth('found', fs) + 1.0 * fs;
  const x0 = 1;
  const mx = x0 + P;
  const bx = mx + MW + GAP;
  const frameW = P + MW + GAP + BW + P;
  const need = Math.max(x0 + frameW + 1, x0 + boxWidth(TX.save, fs) + 2 * P + 1);
  const y = {};
  y.title = 1.1 * fs;
  y.frame = 1.6 * fs;
  y.begin = y.frame + P;
  const step = 1.6 * fs;
  y.look = y.begin + boxHeight(2, fs) + step;
  y.add = y.look + boxHeight(1, fs) + 2.2 * fs;
  y.insert = y.add + boxHeight(2, fs) + step;
  y.commit = y.insert + boxHeight(1, fs) + step;
  const lookMid = y.look + boxHeight(1, fs) / 2;
  y.same = lookMid - boxHeight(3, fs) / 2;
  y.changed = y.same + boxHeight(3, fs) + 0.8 * fs;
  y.frameEnd = Math.max(y.commit + boxHeight(1, fs), y.changed + boxHeight(3, fs)) + P;
  y.crash = y.frameEnd + 1.6 * fs;
  y.save = y.frameEnd + 2.6 * fs;
  return { P, MW, BW, GAP, x0, mx, bx, frameW, need, y, lookMid, height: y.save + boxHeight(3, fs) + 0.4 * fs };
}

export function AtomicReceiptFigure() {
  return <Canvas label="One transaction in the effect store: BEGIN IMMEDIATE, then look up the operation key. If the key is found with the same payload, return the saved receipt; if it is found with a new payload, raise an error and write nothing. If it is not found, add the amount to the counter, insert the receipt and COMMIT. The checkpoint save happens afterwards, outside that transaction, in the checkpoint store; a crash between COMMIT and that save is the crash window."
    layout={txLayout}>{({ fs, L }) => {
      const { MW, BW, x0, mx, bx, frameW, y, lookMid } = L;
      const ax = mx + 1.5 * fs;
      const id = 'agw-tx';
      const h1 = boxHeight(1, fs), h2 = boxHeight(2, fs), h3 = boxHeight(3, fs);
      return <>
        <Markers id={id} />
        <Label x={x0} y={y.title} fill={ink.effect} weight={600}>one transaction in the effect store</Label>
        <rect x={x0} y={y.frame} width={frameW} height={y.frameEnd - y.frame} fill="none" stroke={ink.effect} strokeWidth="1.6" strokeDasharray="8 5" />
        <Box x={mx} y={y.begin} w={MW} lines={TX.begin} fs={fs} tone="effect" />
        {arrow(ax, y.begin + h2, ax, y.look - 1, ink.axis, `${id}-axis`)}
        <Box x={mx} y={y.look} w={MW} lines={TX.look} fs={fs} tone="effect" />
        {arrow(ax, y.look + h1, ax, y.add - 1, ink.axis, `${id}-axis`)}
        <Label x={ax + 0.5 * fs} y={(y.look + h1 + y.add) / 2 + 0.36 * fs} fill={ink.muted}>not found</Label>
        <Box x={mx} y={y.add} w={MW} lines={TX.add} fs={fs} tone="effect" />
        {arrow(ax, y.add + h2, ax, y.insert - 1, ink.axis, `${id}-axis`)}
        <Box x={mx} y={y.insert} w={MW} lines={TX.insert} fs={fs} tone="effect" />
        {arrow(ax, y.insert + h1, ax, y.commit - 1, ink.axis, `${id}-axis`)}
        <Box x={mx} y={y.commit} w={MW} lines={TX.commit} fs={fs} tone="effect" />
        {arrow(mx + MW, lookMid, bx - 1, lookMid, ink.axis, `${id}-axis`)}
        <Label x={mx + MW + 0.5 * fs} y={lookMid - 0.45 * fs} fill={ink.muted}>found</Label>
        {arrow(mx + MW, y.look + 0.85 * h1, bx - 1, y.changed + 0.5 * h3, ink.axis, `${id}-axis`)}
        <Box x={bx} y={y.same} w={BW} lines={TX.same} fs={fs} tone="effect" />
        <Box x={bx} y={y.changed} w={BW} lines={TX.changed} fs={fs} tone="fail" />
        {arrow(ax, y.commit + h1, ax, y.save - 1, ink.axis, `${id}-axis`)}
        <line x1={x0} x2={x0 + frameW} y1={y.crash} y2={y.crash} stroke={ink.fail} strokeWidth="2" strokeDasharray="7 5" />
        <Label x={ax + 0.6 * fs} y={y.crash - 0.4 * fs} fill={ink.fail}>crash window</Label>
        <Box x={mx} y={y.save} w={boxWidth(TX.save, fs)} lines={TX.save} fs={fs} tone="state" />
      </>;
    }}</Canvas>;
}

/* ============================================================ §4 · interrupt and resume across reopened checkpointers */

const NODES = ['plan', 'approve', 'apply', 'END'];
const SESSIONS = [
  { title: '1 · invoke(input)', cells: [['ran', 'path'], ['paused', 'path', true], ['—', 'idle'], ['—', 'idle']], notes: ['checkpoint: paused at approve', 'counter 0'] },
  { title: '2 · Command(resume=True)', cells: [['—', 'idle'], ['reruns', 'path'], ['raised', 'fail'], ['—', 'idle']], notes: ['checkpoint: apply pending', 'counter 1, receipt stored'] },
  { title: '3 · invoke(None)', cells: [['—', 'idle'], ['—', 'idle'], ['reruns', 'path'], ['done', 'path']], notes: ['checkpoint: run finished', 'counter 1, receipt reused'] },
];

function resumeLayout(width, fs) {
  const CW = Math.max(boxWidth(['approve'], fs), boxWidth(['paused'], fs, 0), boxWidth(['reruns'], fs), boxWidth(['raised'], fs));
  const CG = 0.6 * fs;
  const longest = Math.max(...SESSIONS.flatMap(s => [s.title, ...s.notes]).map(t => textWidth(t, fs)), textWidth('close, reopen SqliteSaver', fs));
  const need = Math.max(4 * CW + 3 * CG, longest) + 2;
  const rows = [];
  let at = 1.3 * fs;
  const head = at;
  at += 0.6 * fs;
  SESSIONS.forEach((session, index) => {
    if (index) { rows.push({ kind: 'reopen', y: at + 1.0 * fs }); at += 1.9 * fs; }
    rows.push({ kind: 'title', y: at + 1.1 * fs, session });
    at += 1.6 * fs;
    rows.push({ kind: 'cells', y: at, session });
    at += boxHeight(1, fs) + 0.3 * fs;
    rows.push({ kind: 'notes', y: at, session });
    at += 2 * 1.35 * fs + 0.4 * fs;
  });
  return { CW, CG, need, rows, head, height: at + 0.2 * fs };
}

export function ResumeSessionsFigure() {
  return <Canvas label="The LangGraph programme in three checkpointer sessions. Session 1, invoke with the input: plan runs, approve pauses at interrupt; the checkpoint is paused at approve and the counter is 0. The SqliteSaver is closed and reopened. Session 2, Command resume True: plan does not run again, approve reruns from its first line and receives True, apply commits the increment and raises; the checkpoint has apply pending, and the counter is 1 with its receipt stored. Closed and reopened again. Session 3, invoke None: only apply reruns, finds the receipt and returns it, and the run reaches END; the counter stays 1."
    layout={resumeLayout}>{({ fs, L }) => {
      const { CW, CG, rows, head } = L;
      const cx = k => 1 + k * (CW + CG);
      return <>
        {NODES.map((name, k) => <Label key={name} x={cx(k) + CW / 2} y={head} anchor="middle" fill={ink.muted}>{name}</Label>)}
        {rows.map((row, index) => {
          if (row.kind === 'reopen') return <g key={index}>
            <line x1={1} x2={1 + 4 * CW + 3 * CG} y1={row.y - 1.15 * fs} y2={row.y - 1.15 * fs} stroke={ink.idle} strokeWidth="1" strokeDasharray="3 4" />
            <Label x={1} y={row.y + 0.2 * fs} fill={ink.muted}>close, reopen SqliteSaver</Label>
          </g>;
          if (row.kind === 'title') return <Label key={index} x={1} y={row.y} fill={ink.path} weight={600}>{row.session.title}</Label>;
          if (row.kind === 'cells') return <g key={index}>{row.session.cells.map(([word, tone, pause], k) =>
            <Box key={k} x={cx(k)} y={row.y} w={CW} lines={[word]} fs={fs} tone={tone} align={pause ? 'start' : 'middle'} icon={pause ? { line: 0 } : undefined} />)}</g>;
          return <g key={index}>
            <Label x={1} y={row.y + 1.0 * fs} fill={ink.state}>{row.session.notes[0]}</Label>
            <Label x={1} y={row.y + 2.35 * fs} fill={ink.effect}>{row.session.notes[1]}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>;
}

/* ============================================================ §4 · two reducers for the same updates */

const UPDATES = [['e1', 'docs', 'state'], ['e2', 'tickets', 'state'], ['e2', 'again', 'fail']];

function reducerLayout(width, fs) {
  const CW = Math.max(...UPDATES.map(([a, b]) => boxWidth([a, b], fs)));
  const CG = 0.8 * fs;
  const need = Math.max(3 * CW + 2 * CG, textWidth('updates, in arrival order', fs), textWidth('merge by event ID', fs)) + 2;
  let at = 0;
  const y = {};
  y.t1 = at + 1.1 * fs; at += 1.5 * fs;
  y.updates = at; at += boxHeight(2, fs) + 0.9 * fs;
  y.t2 = at + 1.1 * fs; at += 1.5 * fs;
  y.append = at; at += boxHeight(1, fs) + 0.9 * fs;
  y.t3 = at + 1.1 * fs; at += 1.5 * fs;
  y.merge = at; at += boxHeight(1, fs) + 0.3 * fs;
  return { CW, CG, need, y, height: at };
}

export function ReducerFigure() {
  return <Canvas label="Three updates arrive in this order: e1 from the docs branch, e2 from the tickets branch, and e2 again when the tickets update is delivered a second time. The append reducer keeps all three, so e2 appears twice. Merging by event ID keeps e1 and e2 once each; the repeated e2 replaces the stored e2 instead of adding a third entry."
    layout={reducerLayout}>{({ fs, L }) => {
      const { CW, CG, y } = L;
      const cx = k => 1 + k * (CW + CG);
      return <>
        <Label x={1} y={y.t1} fill={ink.muted}>updates, in arrival order</Label>
        {UPDATES.map(([a, b, tone], k) => <Box key={k} x={cx(k)} y={y.updates} w={CW} lines={[a, b]} fs={fs} tone={tone} align="middle" />)}
        <Label x={1} y={y.t2} fill={ink.muted}>append reducer</Label>
        {['e1', 'e2', 'e2'].map((t, k) => <Box key={k} x={cx(k)} y={y.append} w={CW} lines={[t]} fs={fs} tone={k === 2 ? 'fail' : 'state'} align="middle" />)}
        <Label x={1} y={y.t3} fill={ink.muted}>merge by event ID</Label>
        {['e1', 'e2', '—'].map((t, k) => <Box key={k} x={cx(k)} y={y.merge} w={CW} lines={[t]} fs={fs} tone={k === 2 ? 'idle' : 'state'} align="middle" />)}
      </>;
    }}</Canvas>;
}
