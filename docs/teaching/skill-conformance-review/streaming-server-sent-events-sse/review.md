# Streaming & Server-Sent Events (SSE) — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 20ac7a90, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/streaming-sse.jsx` (one hand-written file, 1,145 lines) using only the old shared primitives. No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory: content/implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. A later rewrite must produce a first `ledger-row-proposal.json` in this folder at **revision 1 with no `previousRevisions`**, and the delivery record it names.
- Overlaps the site's `websockets-server-sent-events-webhooks-realtime-apis` and `backpressure-bounded-queues-stream-flow-control` lessons; the rewrite should decide which owns the wire format and backpressure and link rather than repeat.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** The lesson's central claims (flush policy, proxy buffering, keep-alive versus idle timeout, resume) are about timing, yet nothing lets a learner change a buffer, a proxy or a timeout and watch tokens arrive.
2. **The basic object is never drawn.** There is no picture of the bytes on the wire (fields, blank-line boundaries, `id`, comments) or of the path from engine to browser through proxy, load balancer and compression. The only figures are a stepper of word chips, an invented plot and a 0–1 "transport score" heatmap.
3. **Every non-trivial programme has a correctness bug** that defeats its stated purpose (finding 1): the "UTF-8-safe" decoder corrupts split characters, the client parser crashes on the keep-alives the lesson recommends, the timeout never fires where claimed, and "resume" replays and then regenerates the whole answer.
4. **Practice:** five open build tasks without hints or solutions.
5. **Programmes:** six unnamed blocks, none runnable alone (missing imports, undefined `raw_llm_bytes`, `app`), no bundle, no tests; the library route (Vercel AI SDK) shows an API the lesson's own text says is superseded.
6. **Research basis:** none recorded; several protocol and platform statements are wrong (finding 2).
7. **Missing sections:** further learning, references in the shared ending, readiness / next step, recap; 0 links (TTFT, prefill, KV cache, prefix caching and cancellation are all taught in earlier lessons).

Keep after correction: the TTFT-versus-total-latency argument, cancellation as resource release, the proxy-buffering and compression diagnoses, the per-event timestamp diagnostic, the provider schema comparison, and the five exercise scenarios.

## Material findings

1. [A/D] **The shown code fails at its own purpose (run offline, Python 3.12.8 / Node 22.18; FastAPI stubbed because the installed FastAPI 0.109 does not start with Starlette 1.6).**
   - 4b `safe_token_stream`: the buffer is cleared only when something decodes, so bytes the incremental decoder already holds are fed to it again. Input `你好` split as `[e4] [bd a0 e5] [a5 bd]` yields `'�你' '好'`; split as `[e4 bd] [a0 e5 a5 bd]` yields `'�你好'`. ASCII input passes. Fix: feed each chunk to the decoder once and drop the byte buffer.
   - 4c `parseSSEStream` versus the WHATWG algorithm: `data:  there` gives `there` (spec removes one space: `" there"`); two `data:` lines join as `line1line2` (spec: `line1\nline2`); CRLF-terminated events are **never dispatched** (0 events); a `: keep-alive` comment produces an event with empty data, and `streamToElement` then calls `JSON.parse("")` and throws — so the client crashes on the keep-alive comments §8 tells the reader to send.
   - 4d `timed_event_stream`: `async with asyncio.timeout(5.0): yield event` — the timeout cancels the consumer's task while the generator is suspended, so `except asyncio.TimeoutError` never runs. With a 0.2 s timeout and a slow consumer the run ends with `CancelledError` in the consumer after 1 event. In `event_stream_with_backpressure`, `try: yield … except Exception: break` cannot observe write failures (disconnects arrive as `GeneratorExit`/`CancelledError`).
   - 4e resume: after replaying the cached events from the resume index, the endpoint runs `llm_token_stream(prompt)` again from the start and appends it to the cache. First stream: `"Hello there. How can I help?"`; resume after `:3`: `" How can I help?Hello there. How can I help?"`, ids running to `:15`. The comment "Continue generating from where cache ends" is false; the endpoint is `POST` although the prose says the browser's `EventSource` reconnects (and §4c says `EventSource` is GET-only); `[DONE]` has no id.
   - All blocks: `json` is not imported in 4b/4d/4e; 4b calls undefined `raw_llm_bytes`; 4e needs 4a's `app`. §4 intro: "Every piece of code in this section is runnable" is false.
   - Fix: one named, tested programme set (server, client parser, proxy simulator) with a test for each failure case above, run in CI against pinned versions.
2. [A] **False or outdated protocol and platform statements.**
   - "three field types": the spec defines four fields (`event`, `data`, `id`, `retry`) plus comment lines.
   - "per-domain connection limit of 6 … defined in RFC 7230": RFC 7230 sets no number (it removed RFC 2616's limit of 2); six is browser practice.
   - Failure 7: a `fetch`-based client "does not count against the EventSource limit": the limit is per host for HTTP/1.1 connections of any kind; `fetch` streams count too. The fix is HTTP/2, not `fetch`.
   - Cloudflare "`Cache: no-store` header": no such header; and the plan-tier claim is unsourced.
   - `Access-Control-Max-Age: 86400 … 24 hours`: Chromium caps it at 7,200 s.
   - Failure 8: Starlette's `GZipMiddleware` has no path exclusion; recent Starlette (installed 1.6.0) already excludes `text/event-stream` by default (`DEFAULT_EXCLUDED_CONTENT_TYPES`). State the version.
   - Vercel AI SDK "now at v5/v6" while the code uses `toDataStreamResponse()`, `useChat` from `ai/react`, `input`/`handleInputChange` and `m.content` — the v3/v4 API. v5 uses `toUIMessageStreamResponse()`, `@ai-sdk/react`, message `parts`, and no input management in `useChat`.
   - "vLLM's async engine runs inside the same process as the HTTP server": the V1 engine core runs in a separate process; cancellation still propagates, but through a different path.
   - Anthropic deltas listed as `text_delta` or `thinking_delta`: tool-use input streams as `input_json_delta` (also `signature_delta`, `citations_delta`, and `ping` events), which the multi-block claim depends on.
   - Failure 5: TCP keepalive does not govern a socket the server is writing to; unacknowledged writes are governed by retransmission timeouts. Keep-alive comments help idle detection only.
   - Serverless: Lambda response streaming (function URLs) allows up to 15 minutes; the 29 s figure is the API Gateway REST integration default. Date and source each limit.
3. [A] **Numbers that do not agree with themselves or are invented.**
   - §3: "TTFT scales roughly linearly with input token count. A 100-token prompt might prefill in 50 ms; a 10,000-token prompt in 500 ms" — 100× tokens for 10× time is not linear.
   - "200–250 words per minute, or about 3–4 tokens per second": at ~0.75 words per token that is 4.4–5.6 tokens/s.
   - "typical values in user-study literature weight TTFT at 0.7–0.9": no source; the weighted-sum model is not a known result. The plot "TTFT vs perceived latency" is hand-entered points with no formula or study behind them. Evidence: `invented-perceived-latency-plot-1280.png`.
   - "HTTP/2 reduces open TCP connections by 10–100×" — unsourced.
   - Fix: cite Nielsen/Miller response-time thresholds for the 0.1 s / 1 s limits; drop the weights and the plot or replace them with a measured simulation that the page labels as simulated.
4. [C] **Foundational drawings missing** — see gaps 1–4. The lifecycle `StepTrace` is chips of header text; the heatmap is a table of opinions coloured as magnitudes.
5. [D/B] **Practice.** Five build tasks without hints, solutions or disclosures; exercise 3 asks the learner to "describe both variants to a test user" and compare with the invented weight formula. Fix: hints and solution disclosures, a hand-parsing exercise on a byte sequence (CRLF, comment, multi-line data, split UTF-8), and a timing diagnosis from a given event log.
6. [E] **Page-level sideways overflow.** The §3 `perceived_latency` display equation pushes the page sideways by **520 px at 390** and **160 px at 768** with a 32 px font, and **75 px at 390** with the 16 px font.
7. [E] **Text below 12 px**: `StepTrace` title 10 px, counter and Prev/Next 11 px; heatmap title and all cells 10 px; plot ticks 11.9 px at 390; "Pause & reflect" label 9 px (16 px font).
8. [E] **Unnamed code blocks.** All six render as `streaming-server-sent-events-sse-example-NN.py/.js`; the Next.js block is two files (route and component) in one block.
9. [B] **Terms before teaching / process language.** TTFT, TPOT, prefill, KV cache slot and prefix caching appear without definition or link; "This topic draws on the following primary references" and the "Primary sources" heading are author framing; the callout shows `\n\n` as literal text inside code.
10. [C] **Colour.** Green (`#4ade80`) on "200 OK", `finish_reason` and "KV cache released"; red for both `[DONE]` and the abort path, so normal end and abort look alike.
11. [E] **Mid-word breaks at 390/32**: `ChatCompletionChunk`, `client.chat.completions.create`.

## Diagram and illustration gaps

1. **The event stream on the wire (core object).** Currently prose. Proposed: a byte-level drawing of three events — field names, colons, the single optional space, line ends (LF and CRLF), the blank line that dispatches, an `id`, a `retry` and a `:` comment — with the parsed `{event, data, id}` object under each. Place before §2's comparison with WebSockets.
2. **The delivery path.** Currently prose across §§4, 8, 9. Proposed: engine → app server → compression → Nginx → load balancer → CDN → browser, each box annotated with what can buffer, its timeout and the header or setting that controls it; one event's bytes drawn passing through.
3. **Lab: flush, buffering and timeouts.** Controls: proxy buffering on/off, flush every N tokens, keep-alive interval, load-balancer idle timeout. Drawing: server-emit times versus client-receive times on two aligned time lines (bursts visible), TTFT and largest gap readouts, connection killed when idle exceeds the timeout.
4. **Cancellation and resume.** Currently a chip stepper. Proposed: a sequence diagram of client, server and engine for (a) abort → disconnect detected → generation cancelled → KV blocks freed, and (b) drop → reconnect with `Last-Event-ID` → replay from cache → continue, with the cached event list drawn.
5. **Transport comparison.** Currently a 0–1 heatmap. Proposed: an HTML table with reasons, or three small connection diagrams (SSE one-way stream, WebSocket upgrade and two-way frames, HTTP/2 streams on one connection).
6. **HTTP/1.1 versus HTTP/2 connections.** Proposed: six connection slots per host versus many streams on one connection, showing why the seventh stream blocks.

## Minor findings

1. 4a comment "finish_reason on last content chunk" while the code sends it on a separate empty-delta chunk (which matches OpenAI).
2. OpenAI `finish_reason` values also include `content_filter`.
3. GCP's backend-service timeout limits whole responses for HTTP load balancers, so keep-alive comments do not extend it; say which load balancers use idle timeouts.
4. The TGI section does not mention that TGI is in maintenance mode; check its current status before relying on it.
5. Raw subscript notation in prose code spans (`w_TTFT`, `w_TPOT`); the display equation shows `perceived_latency` with a literal underscore.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean. Process-word grep: no hits.
- No raw TeX or literal `undefined`/`NaN`/`Infinity` in rendered text at 1280/390/768 (32 px); the two `null` hits are the JSON value `null` in prose and code.
- No console or page errors; the seven-step stepper reaches both ends with nothing outside its card.
- 4a frames events correctly (10 events, `text/event-stream`); the 8-tokens-at-30-tok/s = 267 ms and 8× syscall figures recompute.
- Heatmap table and plot fit at 390 and 1280; sideways scrollers are `pre` blocks only; no SVG label overlaps or is crossed by a line (32 px, three widths).
- The served chunk `dist-review217/assets/streaming-sse-zr16LJ0t.js` contains no local paths; no other served files.
- No topic CSS file, so no brace balance to check; at 1280 with the 16 px font the stepper, heatmap and plot are styled.

Evidence in this folder: `invented-perceived-latency-plot-1280.png`.

Scratch: `scratchpad/review/inf4/sse/` (`code/test_parser.mjs`, `code/stubfastapi.py` and the inline runs, `pass/`, `pass16/`).
