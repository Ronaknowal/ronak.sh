// A browser-style SSE client: fetch, a ReadableStream reader, a streaming TextDecoder
// and the WHATWG parsing rules. Node 18+ has the same fetch and streams as a browser,
// so this file starts a tiny local SSE server and reads it. Run: node sse_client.mjs
import http from 'node:http';

// --- the parser: lines end in CRLF, LF or CR; a blank line dispatches -------------
export function createParser(onEvent) {
  let pending = '', skipLF = false, data = '', type = '', idBuffer = '';
  const state = { lastEventId: '', retry: null };
  function line(text) {
    if (text === '') {                                   // dispatch
      state.lastEventId = idBuffer;
      if (data === '') { type = ''; return; }            // e.g. after a comment-only block
      onEvent({ type: type || 'message', data: data.slice(0, -1), lastEventId: idBuffer });
      data = ''; type = '';
      return;
    }
    if (text.startsWith(':')) return;                    // comment
    const colon = text.indexOf(':');
    const name = colon === -1 ? text : text.slice(0, colon);
    let value = colon === -1 ? '' : text.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);   // exactly one space
    if (name === 'data') data += value + '\n';
    else if (name === 'event') type = value;
    else if (name === 'id' && !value.includes('\0')) idBuffer = value;
    else if (name === 'retry' && /^[0-9]+$/.test(value)) state.retry = Number(value);
  }
  state.push = text => {
    if (skipLF && text.startsWith('\n')) text = text.slice(1);
    if (text === '') return;
    const buf = pending + text;
    skipLF = buf.endsWith('\r');
    let start = 0;
    for (const m of buf.matchAll(/\r\n|\r|\n/g)) { line(buf.slice(start, m.index)); start = m.index + m[0].length; }
    pending = buf.slice(start);
  };
  return state;
}

// --- a local server: 16 tokens, 40 ms apart, after a 300 ms "prefill" ---------------
const TOKENS = ['Stream', 'ing', ' shows', ' the', ' first', ' words', ' while', ' the',
  ' rest', ' is', ' still', ' being', ' written', ' — ', '你好', '.'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer(async (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' });
  let closed = false, sent = 0;
  res.on('close', () => { closed = true; });
  await sleep(300);
  for (const [i, token] of TOKENS.entries()) {
    if (closed) { console.log(`  server: client gone, stopped after ${sent} tokens`); return; }
    const bytes = Buffer.from(`id: ${i + 1}\ndata: ${JSON.stringify({ delta: token })}\n\n`);
    // Split every event in two at byte 25: for tokens 14 and 15 the cut falls inside
    // a character (— and 你 each take three bytes in UTF-8).
    res.write(bytes.subarray(0, 25)); await sleep(1); res.write(bytes.subarray(25));
    sent += 1;
    await sleep(40);
  }
  res.end('event: done\ndata: {"finish_reason":"stop"}\n\n');
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/stream`;

// --- the client ------------------------------------------------------------------
async function read(stopAfter = Infinity) {
  const controller = new AbortController();
  const t0 = performance.now();
  const response = await fetch(url, { headers: { Accept: 'text/event-stream' }, signal: controller.signal });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();                     // one decoder for the whole stream
  const times = [], text = [];
  let cutReads = 0;                                      // reads that ended inside a character
  const parser = createParser(event => {
    if (event.type !== 'message') return;
    times.push(performance.now() - t0);
    text.push(JSON.parse(event.data).delta);
  });
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.at(-1) >= 0x80) cutReads += 1;           // here, only a split character ends this way
      parser.push(decoder.decode(value, { stream: true })); // stream: true keeps split characters
      if (times.length >= stopAfter) { controller.abort(); break; }
    }
  } catch (err) {
    if (err.name !== 'AbortError') throw err;
  }
  return { times, text: text.join(''), lastEventId: parser.lastEventId, cutReads };
}

const full = await read();
const gaps = full.times.slice(1).map((t, i) => t - full.times[i]).sort((a, b) => a - b);
console.log(`text: ${full.text}`);
console.log(`${full.cutReads} network reads ended in the middle of a character`);
console.log(`TTFT ${full.times[0].toFixed(0)} ms; ${gaps.length} gaps: median ${gaps[Math.floor(gaps.length / 2)].toFixed(1)} ms, ` +
  `largest ${gaps.at(-1).toFixed(1)} ms; last id ${full.lastEventId}`);

const naive = new TextDecoder();
const cut = Buffer.from('data: 你好');
console.log(`decode without stream: true: ${JSON.stringify(naive.decode(cut.subarray(0, 8)) + naive.decode(cut.subarray(8)))}`);

console.log('abort after 3 events:');
const part = await read(3);
console.log(`  client: kept "${part.text}", last id ${part.lastEventId}`);
await sleep(200);
server.close();
