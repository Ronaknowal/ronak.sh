import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Box, Canvas, Choice, Label, Markers, boxHeight, boxWidth, ink, textWidth } from './agent-workflow/AgwShared.jsx';
import { workflowRoute, replayEffect } from '../../data/agent-workflow-models.js';

/* Two live drawings for the Agent & Workflow Frameworks lesson. Colour roles are listed
 * in agent-workflow/AgwShared.jsx: amber the path the run takes, cyan the checkpoint
 * store, violet the effect store, dashed rose failures and crashes, grey what does not run. */

const arrow = (x1, y1, x2, y2, colour, marker) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth="2" markerEnd={`url(#${marker})`} />;

/* ============================================================ §2 · the state graph and its route */

const NODE = {
  plan: ['plan', '→ proposal'],
  approve: ['approve', 'interrupt', '→ approved'],
  apply: ['apply', '→ receipt', 'attempts'],
  complete: ['complete', 'stage saved'],
  rejected: ['rejected', 'no tool call'],
  failed: ['failed', 'no effect'],
};
const MAX_LIMIT = 4;

function routeLayout(width, fs) {
  const chipW = 1.7 * fs, chipGap = 0.3 * fs;
  const chipsW = MAX_LIMIT * chipW + (MAX_LIMIT - 1) * chipGap;
  const NW = Math.max(boxWidth(NODE.plan, fs), boxWidth(NODE.approve, fs, 1), boxWidth(NODE.apply, fs), boxWidth(NODE.complete, fs), chipsW + 1.2 * fs);
  const BW = Math.max(boxWidth(NODE.rejected, fs), boxWidth(NODE.failed, fs));
  const G = textWidth('retry', fs) + 0.4 * fs;
  const GAP = textWidth('limit', fs) + 1.2 * fs;
  const nx = 1 + G;
  const bx = nx + NW + GAP;
  const need = bx + BW + 2;
  const A = 2.4 * fs;
  const y = {};
  y.start = 0.75 * fs;
  y.plan = y.start + 0.45 * fs + 1.7 * fs;
  y.approve = y.plan + boxHeight(2, fs) + A;
  y.apply = y.approve + boxHeight(3, fs) + A;
  const applyH = boxHeight(3, fs) + 1.9 * fs;
  y.complete = y.apply + applyH + A;
  return { chipW, chipGap, NW, BW, G, GAP, nx, bx, need, y, applyH, height: y.complete + boxHeight(2, fs) + 0.4 * fs };
}

function RouteGraph({ approved, failures, limit, result }) {
  const label = approved
    ? `Workflow graph: start, plan writes the proposal, approve pauses at interrupt and writes approved. The reviewer approves, so the run goes to apply. Apply allows ${limit} attempt${limit === 1 ? '' : 's'}; ${result.attempts} ${result.attempts === 1 ? 'was' : 'were'} made, ${Math.min(failures, result.attempts)} failed before any effect. ${result.status === 'complete' ? 'The last one committed the effect and the run reached complete with the stage saved.' : 'The limit was reached, so the run ended at failed with no effect.'}`
    : 'Workflow graph: start, plan writes the proposal, approve pauses at interrupt and writes approved. The reviewer rejects, so the run goes straight to rejected: apply never starts and no tool is called.';
  return <Canvas label={label} layout={routeLayout}>{({ fs, L }) => {
    const { chipW, chipGap, NW, BW, nx, bx, y, applyH } = L;
    const id = 'agw-route';
    const ax = nx + 1.5 * fs;
    const h2 = boxHeight(2, fs), h3 = boxHeight(3, fs);
    const reached = { plan: true, approve: true, apply: approved, complete: result.status === 'complete', rejected: !approved, failed: result.status === 'exhausted' };
    const edge = on => (on ? [ink.path, `${id}-path`] : [ink.idle, `${id}-idle`]);
    const failEdge = on => (on ? [ink.fail, `${id}-fail`] : [ink.idle, `${id}-idle`]);
    const approveMid = y.approve + h3 / 2;
    const applyMid = y.apply + applyH / 2;
    const rejH = boxHeight(2, fs);
    const loopX = nx - 1.5 * fs, r = 0.6 * fs;
    const l1 = y.apply + 0.3 * applyH, l2 = y.apply + 0.7 * applyH;
    const retried = approved && result.attempts > 1;
    const [loopColour, loopMarker] = failEdge(retried);
    const chipsY = y.apply + h3 - 0.1 * fs;
    return <>
      <Markers id={id} />
      <circle cx={ax} cy={y.start} r={0.45 * fs} fill={ink.path} stroke="#111" />
      <Label x={ax + 0.9 * fs} y={y.start + 0.36 * fs} fill={ink.muted}>START</Label>
      {arrow(ax, y.start + 0.45 * fs, ax, y.plan - 1, ...edge(true))}
      <Box x={nx} y={y.plan} w={NW} lines={NODE.plan} fs={fs} tone="path" />
      {arrow(ax, y.plan + h2, ax, y.approve - 1, ...edge(true))}
      <Box x={nx} y={y.approve} w={NW} lines={NODE.approve} fs={fs} tone="path" icon={{ line: 1 }} />
      {arrow(ax, y.approve + h3, ax, y.apply - 1, ...edge(approved))}
      <Label x={ax + 0.6 * fs} y={(y.approve + h3 + y.apply) / 2 + 0.36 * fs} fill={approved ? ink.path : ink.muted}>yes</Label>
      {arrow(nx + NW, approveMid, bx - 1, approveMid, ...failEdge(!approved))}
      <Label x={nx + NW + 0.5 * fs} y={approveMid - 0.45 * fs} fill={!approved ? ink.fail : ink.muted}>no</Label>
      <Box x={bx} y={approveMid - rejH / 2} w={BW} lines={NODE.rejected} fs={fs} tone={reached.rejected ? 'fail' : 'idle'} end />
      <Box x={nx} y={y.apply} w={NW} h={applyH} lines={NODE.apply} fs={fs} tone={reached.apply ? 'path' : 'idle'} />
      {Array.from({ length: MAX_LIMIT }, (_, k) => {
        const n = k + 1;
        const x = nx + 0.6 * fs + k * (chipW + chipGap);
        if (!approved || n > limit) return <rect key={k} x={x} y={chipsY} width={chipW} height={1.4 * fs} fill="none" stroke={ink.idle} strokeWidth="1" strokeDasharray="2 3" />;
        const tone = n > result.attempts ? 'idle' : n <= failures ? 'fail' : 'path';
        const st = { idle: [ink.idle, ink.idleFill, ink.muted, '2 3'], fail: [ink.fail, ink.failFill, '#f4c3cc', '5 3'], path: [ink.path, ink.pathFill, '#f6e3bd', undefined] }[tone];
        return <g key={k}>
          <rect x={x} y={chipsY} width={chipW} height={1.4 * fs} fill={st[1]} stroke={st[0]} strokeWidth="1.4" strokeDasharray={st[3]} />
          <Label x={x + chipW / 2} y={chipsY + 1.05 * fs} anchor="middle" fill={st[2]}>{n}</Label>
        </g>;
      })}
      <path d={`M${nx},${l1} H${loopX + r} Q${loopX},${l1} ${loopX},${l1 + r} V${l2 - r} Q${loopX},${l2} ${loopX + r},${l2} H${nx - 1}`} fill="none" stroke={loopColour} strokeWidth="2" strokeDasharray={retried ? '6 4' : '4 4'} markerEnd={`url(#${loopMarker})`} />
      <Label x={1} y={y.apply - 0.45 * fs} fill={retried ? ink.fail : ink.muted}>retry</Label>
      {arrow(nx + NW, applyMid, bx - 1, applyMid, ...failEdge(reached.failed))}
      <Label x={nx + NW + 0.5 * fs} y={applyMid - 0.45 * fs} fill={reached.failed ? ink.fail : ink.muted}>limit</Label>
      <Box x={bx} y={applyMid - rejH / 2} w={BW} lines={NODE.failed} fs={fs} tone={reached.failed ? 'fail' : 'idle'} end />
      {arrow(ax, y.apply + applyH, ax, y.complete - 1, ...edge(reached.complete))}
      <Label x={ax + 0.6 * fs} y={(y.apply + applyH + y.complete) / 2 + 0.36 * fs} fill={reached.complete ? ink.path : ink.muted}>success</Label>
      <Box x={nx} y={y.complete} w={NW} lines={NODE.complete} fs={fs} tone={reached.complete ? 'path' : 'idle'} end />
    </>;
  }}</Canvas>;
}

function routeSentence(approved, failures, limit, result) {
  if (!approved) return 'Rejected at approve: apply never starts, so there are no attempts and no committed effect.';
  const failed = Math.min(failures, result.attempts);
  const failText = failed === 0 ? 'No attempt failed' : `${failed === 1 ? 'Attempt 1' : `Attempts 1–${failed}`} failed before any effect`;
  if (result.status === 'complete') {
    return `${failText}; attempt ${result.attempts} committed the increment and returned receipt ticket-1:apply:v1. Complete after ${result.attempts} of ${limit} allowed attempt${limit === 1 ? '' : 's'}, with 1 committed effect.`;
  }
  return `${failText}, and the limit of ${limit} attempt${limit === 1 ? '' : 's'} was reached before a successful try (${failures} transient failure${failures === 1 ? '' : 's'} would need ${failures + 1}). The run ends at failed with no committed effect.`;
}

export function WorkflowRouteLab() {
  const [approval, setApproval] = useState('allow');
  const [failures, setFailures] = useState(1);
  const [limit, setLimit] = useState(3);
  const approved = approval === 'allow';
  const result = workflowRoute(approved, failures, limit);
  return <Investigation id="workflow-route" kicker="Investigation" title="Follow a bounded action through approval and retries">
    <RouteGraph approved={approved} failures={failures} limit={limit} result={result} />
    <div className="agw-controls">
      <Choice label="Reviewer" value={approval} onChange={setApproval} options={[['allow', 'approve'], ['reject', 'reject']]} />
      <Choice label="Transient failures before success" value={failures} onChange={setFailures} options={[0, 1, 2, 3].map(n => [n, String(n)])} />
      <Choice label="Attempt limit" value={limit} onChange={setLimit} options={[1, 2, 3, 4].map(n => [n, String(n)])} />
    </div>
    <p className="agw-readout" aria-live="polite">{routeSentence(approved, failures, limit, result)}</p>
  </Investigation>;
}

/* ============================================================ §3 · the crash window on two stores */

const LANE_TEXT = ['checkpoint store', 'stage of the run', 'effect store', 'counter, receipts', 'read: complete', 'skip the effect', 'counter stays 1', 'receipt stored', 'no key check', 'save: complete', 'receipt found'];

function timelineRows(result, deduplicate) {
  const rows = [];
  for (const e of result.events) {
    rows.push({ kind: 'header', text: `delivery ${e.delivery}` });
    if (e.start === 'complete') { rows.push({ lane: 0, lines: ['read: complete', 'skip the effect'], tone: 'state' }); continue; }
    rows.push({ lane: 0, lines: ['read: ready'], tone: 'state' });
    if (e.outcome === 'Crash before effect') { rows.push({ kind: 'crash' }); continue; }
    if (e.effect === 'Apply increment') {
      rows.push({ lane: 1, lines: [`counter ${e.counter - 1} → ${e.counter}`, deduplicate ? 'receipt stored' : 'no key check'], tone: e.counter > 1 ? 'fail' : 'effect' });
    } else {
      rows.push({ lane: 1, lines: ['receipt found', `counter stays ${e.counter}`], tone: 'effect' });
    }
    if (e.outcome === 'Crash before checkpoint') { rows.push({ kind: 'crash' }); continue; }
    rows.push({ lane: 0, lines: ['save: complete'], tone: 'state' });
    if (e.outcome === 'Crash after saved checkpoint') rows.push({ kind: 'crash' });
  }
  return rows;
}

function timelineLayout(rows) {
  return (width, fs) => {
    const LW = Math.max(...LANE_TEXT.map(t => boxWidth([t], fs)));
    const LG = 1.4 * fs;
    const need = 2 * LW + LG + 2;
    const placed = [];
    let at = 0.2 * fs;
    const head = at;
    at += 3.4 * fs;
    for (const row of rows) {
      if (row.kind === 'header') { placed.push({ ...row, y: at }); at += 1.7 * fs; continue; }
      if (row.kind === 'crash') { placed.push({ ...row, y: at }); at += 2.0 * fs; continue; }
      const h = boxHeight(row.lines.length, fs);
      placed.push({ ...row, y: at, h });
      at += h + 1.0 * fs;
    }
    const end = at + 0.2 * fs;
    return { LW, LG, need, placed, head, end, height: end + 1.5 * fs + boxHeight(2, fs) + 0.4 * fs };
  };
}

function CrashTimeline({ result, deduplicate, label }) {
  const rows = timelineRows(result, deduplicate);
  return <Canvas label={label} layout={timelineLayout(rows)} cap={0.55}>{({ fs, L }) => {
    const { LW, LG, placed, head, end } = L;
    const id = 'agw-time';
    const lx = lane => 1 + lane * (LW + LG);
    const total = 2 * LW + LG;
    const items = [];
    let previous = null;
    placed.forEach((row, index) => {
      if (row.kind === 'header') {
        previous = null;
        items.push(<Label key={index} x={1} y={row.y + 1.0 * fs} fill={ink.muted} weight={600}>{row.text}</Label>);
        return;
      }
      if (row.kind === 'crash') {
        previous = null;
        items.push(<g key={index}>
          <Label x={1} y={row.y + 0.95 * fs} fill={ink.fail}>process crashes</Label>
          <line x1={1} x2={1 + total} y1={row.y + 1.45 * fs} y2={row.y + 1.45 * fs} stroke={ink.fail} strokeWidth="2" strokeDasharray="7 5" />
        </g>);
        return;
      }
      const x = lx(row.lane);
      if (previous) {
        const from = [lx(previous.lane) + LW / 2, previous.y + previous.h];
        const to = [x + LW / 2, row.y - 1];
        items.push(<line key={`a${index}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={ink.axis} strokeWidth="2" markerEnd={`url(#${id}-axis)`} />);
      }
      items.push(<Box key={index} x={x} y={row.y} w={LW} lines={row.lines} fs={fs} tone={row.tone} />);
      previous = row;
    });
    const doubled = result.counter > 1;
    return <>
      <Markers id={id} />
      <Label x={lx(0)} y={head + 1.0 * fs} fill={ink.state} weight={600}>checkpoint store</Label>
      <Label x={lx(0)} y={head + 2.3 * fs} fill={ink.muted}>stage of the run</Label>
      <Label x={lx(1)} y={head + 1.0 * fs} fill={ink.effect} weight={600}>effect store</Label>
      <Label x={lx(1)} y={head + 2.3 * fs} fill={ink.muted}>counter, receipts</Label>
      <line x1={1} x2={1 + total} y1={head + 2.9 * fs} y2={head + 2.9 * fs} stroke={ink.idle} strokeWidth="1" />
      {items}
      <line x1={1} x2={1 + total} y1={end} y2={end} stroke={ink.idle} strokeWidth="1" />
      <Label x={1} y={end + 1.15 * fs} fill={ink.muted}>at the end</Label>
      <Box x={lx(0)} y={end + 1.5 * fs} w={LW} lines={['stage', result.checkpoint]} fs={fs} tone="state" />
      <Box x={lx(1)} y={end + 1.5 * fs} w={LW} lines={['counter', doubled ? `${result.counter}: twice` : String(result.counter)]} fs={fs} tone={doubled ? 'fail' : 'effect'} />
    </>;
  }}</Canvas>;
}

const WINDOWS = [['before-effect', 'before effect'], ['after-effect', 'after effect'], ['after-checkpoint', 'after checkpoint']];

function replaySentence(result, deduplicate) {
  const n = result.events.length;
  const head = `After ${n} deliver${n === 1 ? 'y' : 'ies'}: stage ${result.checkpoint}, counter ${result.counter}.`;
  if (result.counter > 1) return `${head} One intended increment was committed ${result.counter} times: the checkpoint still said ready, and nothing in the effect store recognised the repeat.`;
  if (result.checkpoint === 'ready' && result.counter === 1) return `${head} The increment is committed but the checkpoint still says ready, so another delivery is needed${deduplicate ? '; the receipt will stop it from incrementing again.' : ', and without a key check it would increment again.'}`;
  if (result.checkpoint === 'ready') return `${head} Nothing was committed; the next delivery starts from ready and performs the effect once.`;
  if (result.events.some(e => e.effect === 'Reuse committed receipt')) return `${head} A later delivery found the receipt under the same key and returned it, so the counter stayed at 1.`;
  return `${head} The effect committed once and “complete” was saved; any later delivery skips the work.`;
}

export function EffectReplayLab() {
  const [window, setWindow] = useState('after-effect');
  const [deliveries, setDeliveries] = useState(2);
  const [mode, setMode] = useState('receipt');
  const deduplicate = mode === 'receipt';
  const result = replayEffect(window, deliveries, deduplicate);
  const where = { 'before-effect': 'before the effect', 'after-effect': 'after the effect, before the checkpoint', 'after-checkpoint': 'after the checkpoint' }[window];
  const label = `Two stores side by side, time running down. ${deliveries} deliver${deliveries === 1 ? 'y' : 'ies'}; delivery 1 crashes ${where}; the effect store ${deduplicate ? 'checks the operation key and keeps a receipt' : 'has no key check'}. ${replaySentence(result, deduplicate)}`;
  return <Investigation id="effect-replay" kicker="Investigation" title="Separate a saved checkpoint from a committed effect">
    <CrashTimeline result={result} deduplicate={deduplicate} label={label} />
    <div className="agw-controls">
      <Choice label="Delivery 1 crashes" value={window} onChange={setWindow} options={WINDOWS} />
      <Choice label="Deliveries" value={deliveries} onChange={setDeliveries} options={[1, 2, 3, 4].map(n => [n, String(n)])} />
      <Choice label="Effect store" value={mode} onChange={setMode} options={[['receipt', 'checks the key'], ['none', 'no key check']]} />
    </div>
    <p className="agw-readout" aria-live="polite">{replaySentence(result, deduplicate)}</p>
  </Investigation>;
}
