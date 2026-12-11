// Models behind the two streaming labs. public/learn-code/streaming-sse/delivery_model.py
// implements the same rules in Python; the two agree on every lab state.

// Lab 1: when does each token reach the reader, given a flush policy and a buffering proxy?
export const FLUSH = {
  tokens: 40,          // tokens in the answer
  firstMs: 400,        // the engine produces token 1 at 400 ms (queueing and prefill)
  tpotMs: 30,          // then one token every 30 ms
  netMs: 40,           // proxy to reader, one way
  eventBytes: 150,     // bytes of one event apart from its text (field names, JSON keys, ids)
  tokenBytes: 5,       // bytes of text per token
};

export function delivery(flushEvery, proxyBytes, f = FLUSH) {
  const events = [];
  for (let start = 0; start < f.tokens; start += flushEvery) {
    const count = Math.min(flushEvery, f.tokens - start);
    events.push({
      first: start + 1,
      count,
      writeMs: f.firstMs + (start + count - 1) * f.tpotMs,
      bytes: f.eventBytes + count * f.tokenBytes,
    });
  }
  // A buffering proxy forwards what it holds once it holds proxyBytes, and the rest at the end.
  let held = 0;
  let waiting = [];
  for (const event of events) {
    waiting.push(event);
    held += event.bytes;
    if (!proxyBytes || held >= proxyBytes) {
      for (const e of waiting) e.forwardMs = event.writeMs;
      waiting = [];
      held = 0;
    }
  }
  const endMs = events[events.length - 1].writeMs;
  for (const e of waiting) e.forwardMs = endMs;
  for (const e of events) e.arriveMs = e.forwardMs + f.netMs;
  const arrivals = [...new Set(events.map(e => e.arriveMs))];
  let largestGapMs = 0;
  for (let i = 1; i < arrivals.length; i += 1) largestGapMs = Math.max(largestGapMs, arrivals[i] - arrivals[i - 1]);
  return {
    events,
    ttftMs: events[0].arriveMs,
    lastMs: events[events.length - 1].arriveMs,
    largestGapMs,
    releases: arrivals.length,
    totalBytes: events.reduce((s, e) => s + e.bytes, 0),
    heldMs: events[0].forwardMs - events[0].writeMs,
  };
}

// Lab 2: does the connection survive a silent stretch, given keep-alive comments and an idle timeout?
export const IDLE = {
  firstS: 0.5,         // token 1
  before: 10,          // tokens before the silence, 0.05 s apart
  after: 20,           // tokens after it, 0.05 s apart
  spacingS: 0.05,
};

const round = x => Math.round(x * 1000) / 1000;

export function idle(silenceS, keepaliveS, timeoutS, f = IDLE) {
  const writes = [];
  for (let i = 0; i < f.before; i += 1) writes.push({ t: round(f.firstS + i * f.spacingS), kind: 'token' });
  const quietFrom = writes[writes.length - 1].t;
  const resumeAt = round(quietFrom + silenceS);
  if (keepaliveS) {
    for (let t = round(quietFrom + keepaliveS); t < resumeAt; t = round(t + keepaliveS)) writes.push({ t, kind: 'comment' });
  }
  for (let i = 0; i < f.after; i += 1) writes.push({ t: round(resumeAt + i * f.spacingS), kind: 'token' });
  writes.sort((a, b) => a.t - b.t);
  let closedAt = null;
  let longestGapS = 0;
  for (let i = 1; i < writes.length; i += 1) {
    const gap = round(writes[i].t - writes[i - 1].t);
    longestGapS = Math.max(longestGapS, gap);
    if (closedAt === null && gap >= timeoutS) closedAt = round(writes[i - 1].t + timeoutS);
  }
  const delivered = writes.filter(w => w.kind === 'token' && (closedAt === null || w.t < closedAt)).length;
  return {
    writes, quietFrom, resumeAt, closedAt, longestGapS, delivered,
    tokens: f.before + f.after,
    comments: writes.filter(w => w.kind === 'comment' && (closedAt === null || w.t < closedAt)).length,
    endS: writes[writes.length - 1].t,
  };
}
