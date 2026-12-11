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

## Corrections

Full rewrite, revision 1, 9 December 2026 (author). Topic entry `src/learn/data/topics/streaming-sse.jsx` (route, manifest entry and file name kept); drawings `src/learn/components/lesson-labs/streaming-sse/StreamFigures.jsx`; labs `StreamLabs.jsx`; primitives copied for this topic into `StreamPrimitives.jsx` and `streaming-sse.css` (no shared file edited); lab models `src/learn/data/streaming-sse-models.js`; programmes, outputs, README and data-provenance under `public/learn-code/streaming-sse/`. Delivery record with scope, ownership and claim ledger: `delivery.md` in this folder (the `llm-architecture-training/` path is git-ignored, so the record lives here). Sources checked 9 December 2026 are listed there.

Scope decision: the system-design topics `websockets-server-sent-events-webhooks-realtime-apis` and `backpressure-bounded-queues-stream-flow-control` are planned, not published, so they are not linked; this lesson owns the SSE wire format and LLM-stream back-pressure. TTFT/TPOT and the relay's bounded buffers are restated from Inference System Architecture sections 2 and 9 and linked, as are continuous batching (slot reuse), byte-level tokenization, guardrails and request routing.

### Why-a-full-rewrite items

1. Labs: two labs driven by the page's model. Flush lab (tokens per event 1–8, proxy holds nothing/4 KB/8 KB; server-write, proxy-forward and reader-receive time lines with burst counts, TTFT, time held in the proxy, longest gap). Idle lab (silent stretch 5–150 s, keep-alive off/5/15/45 s, idle timeout 30/60/120 s; byte marks, time-since-last-byte line against the timeout, cut point, undelivered tokens). Both have a lead question in the prose before them and controls directly under the drawing.
2. The basic object drawn: byte-level event stream (gap 1), delivery path (gap 2), UTF-8 split across reads, provider framing, cancellation and resumption sequences with the event log (gap 4), transports (gap 5), HTTP/1.1 slots versus HTTP/2 streams (gap 6), and a waiting-versus-streaming time line in section 1. The stepper, invented plot and opinion heatmap are gone.
3. Programmes: seven named, runnable files with saved stdout from real local runs (Windows 11, Python 3.12.8, Starlette 1.6.0, uvicorn 0.52.4, httpx 0.28.1, Node 22.18.0): `sse_parser.py`, `stream_server.py`, `stream_demo.py`, `proxy_demo.py`, `starlette_stream.py`, `sse_client.mjs`, `delivery_model.py`. No installs, no downloads; nginx is not installed, so its configuration is shown as a labelled, unrun snippet.
4. Practice: nine tasks with hints and worked solutions, including the hand-parse of a byte sequence (CRLF, comment, multi-line data, empty `id`), a split emoji, a timing diagnosis from two logs, and a reconnecting client whose solution code was run (its output is shown in the solution).
5. Research basis: claim ledger in `delivery.md`; every platform statement re-sourced or removed.
6. Shared ending: further learning, technical references (with check dates), readiness and next step (Cost Optimization & TCO); recap in section 15; links to the earlier lessons above.

### Material findings

1. Code correctness. Each failure case now has a run whose output is on the page. Split UTF-8: `sse_parser.py` feeds each read once to one incremental decoder; its output shows both of the review's splits of 你好 decoding correctly beside the per-chunk failure, and `sse_client.mjs` (TextDecoder with `stream: true`) reports 2 network reads ending mid-character with the text intact. Parser: one space removed (`data:  there` gives `" there"`), multi-line data joined by LF, CRLF and a CR/LF cut between reads parse, comment-only and retry-only blocks dispatch nothing, an unfinished event at EOF is dropped; the JS client follows the same rules and tests for the done event instead of parsing `[DONE]` as JSON. Timeouts: the send timeout wraps `writer.drain()` (run 4: the server closed a stalled reader after 146,080 bytes were buffered, the client resumed and received the remaining 4,134 events). Disconnects are detected by a reader task seeing EOF (run 3) and, in Starlette, by the disconnect listener (`CancelledError` 1 ms after the client left, ASGI spec 2.3). Resume: generation runs once into a log and connections are cursors (run 2: 5 + 12 events, 16 tokens generated once); EventSource is shown with GET and `close()` on the done event, and the 204 rule is stated. All imports present; no "everything is runnable" claim beyond what ran.
2. Protocol and platform statements: four fields plus comments; six connections per browser and domain is browser practice (MDN), RFC 9112 sets no number; `fetch` over HTTP/1.1 holds a connection too, the fix is HTTP/2; the Cloudflare "Cache: no-store" and plan claims removed (CDNs described as product-dependent, to be measured); Access-Control-Max-Age: default 5 s, Chromium cap 7,200 s, Firefox 86,400 s; GZipMiddleware exclusion of `text/event-stream` stated for Starlette 1.6.0 and confirmed by a run; Vercel AI SDK section removed (API changed and not runnable here; SDKs described generally in section 12); vLLM "same process" removed, vLLM cited only for its OpenAI-compatible endpoints; Anthropic deltas now include `input_json_delta` and `signature_delta`, plus `ping`, `error` and unknown event types (`citations_delta` is not listed on the page read, so not claimed); TCP keepalive versus SSE comments corrected; Lambda: streams continue after client disconnect (AWS), the 29 s figure removed.
3. Numbers: the linear-TTFT example, words-per-minute figure, the 0.7–0.9 weights, the perceived-latency plot and the "10–100×" HTTP/2 figure are removed. Response-time limits are cited from Nielsen (1993, citing Miller 1968 and Card et al. 1991). Every number in prose is from a saved run or the lab model; lab model and its Python mirror agree on 24 flush and 360 idle states (`model-parity.mjs`, 1,584 values, 0 mismatches).
4. Foundational drawings: see item 2 above.
5. Practice: see item 4 above; exercise 3's weight formula is gone; leak check below.
6. Sideways overflow: no display equation remains; document overflow 0 at 390/768/1280 with 32 px and at 390/1280 with 16 px; no sideways scrollers apart from code blocks.
7. Text below 12 px: every drawing label is at least 12 px in every swept state (minimum 12.9 px at 390/32, 12 px at 16 px).
8. Code block names: every block has a learner-facing file name (programmes by their file names; snippets `eventsource-example.js`, `nginx-stream.conf`, `practice-1-stream.txt`, `reconnect_solution.py`).
9. Terms and process language: TTFT, TPOT, prefill, KV-cache blocks and slots are defined or linked at first use; the "primary references" framing is gone; line ends are drawn, not shown as literal `\n`. Process-word scan of rendered text: 0 hits.
10. Colour: hues follow the inference vocabulary (rose engine, cyan app server and bytes, violet proxy, blue balancer, amber dispatch and settings); normal end and abort are distinct (done event versus red cross); no green.
11. Mid-word breaks: long inline identifiers sit in `code` and break only where they cannot fit; the remaining breaks reported by the word-break tool at 390/32 are hyphen breaks (`keep-alive`, `KV-cache`) and file or identifier names longer than the column (`SETTINGS_MAX_CONCURRENT_STREAMS`, `codecs.getincrementaldecoder`). Readout numbers and units are joined with no-break spaces.

### Minor findings

1. The scratch server sends `finish_reason`-style end as a separate named done event; the OpenAI description says the last chunk has an empty delta and a finish_reason.
2. `content_filter` (and `function_call`) listed.
3. Section 8 now distinguishes idle timeouts from whole-response limits ("comments do not extend that"); no GCP-specific figure was added because no GCP page was read.
4. TGI described only through its own documentation's maintenance-mode notice.
5. No subscripted names or literal underscores remain in prose.

### Checks run (author, not independent)

- Build `npx vite build --outDir dist-fix-streaming` and preview on port 7172; browser sweep `stream-check.cjs` (Edge, persistent profile with a 32 px default font) at 390, 768 and 1280 with 32 px and at 390 and 1280 with 16 px: label/stroke/arrowhead/fill/outside/overlap checks on all 11 drawings, full grid sweeps of both labs (24 and 360 states), control gaps (largest 378 px at 390/32 against an 844 px viewport), rendered-text scans for TeX, literals and process words, console errors (0). Summary: `browser-checks.json`. The 390/32 and 768/32 runs are on the final build; 390/16 on the build before the last no-break-space edit; 1280/16 and 1280/32 on the build before the last provider-frames and transports spacing fixes (those changes affect narrow layouts only).
- `textclip.cjs` at 390/768/1280 with practice disclosures open: 0 clipped words. `find-jsx-comma-text.mjs` on all changed .jsx: clean.
- `leak-check.py` (this folder) against the rendered body without practice, all drawing text, every lab state's readout and drawing text, and every shipped programme and output: 3 hits, all false positives (`" 1}"` inside code in `sse_client.mjs` and `stream_demo.py`; "6,400" inside "86,400").
- Screenshots looked at for every drawing at 1280/16, 390/32 and 768/32 and for lab states (4 KB buffer, 8 tokens per event, keep-alive 15 s, keep-alive 45 s with 30 s timeout, 150 s silence). Kept here: `wire-bytes-390-32.png`, `flush-lab-4kb-390-32.png`, `idle-lab-keepalive15-390-32.png`, `resume-sequence-390-32.png`.

### Removed on purpose

The "trust signalling" paragraph and abandonment claims (unsourced), the perceived-latency formula and plot, the 0–1 transport heatmap, the Vercel AI SDK code, the Cloud Run and Vercel Edge timeout statements, the prefix-caching-as-TTFT-lever paragraph (owned by the prefix-caching lesson), and the old practice scenarios that asked for Redis or user studies (their aims survive as practice 5, 6 and 7 and the further-learning DevTools/curl audit).

### Open

- No screen-reader pass. No independent review yet.
- `inference-system-architecture-end-to-end`'s `delivery.md` sits under the git-ignored `docs/teaching/llm-architecture-training/*` path; the coordinator may want to allowlist those records.


## Closure (round 1), 9 December 2026

Independent closure reviewer. Server http://localhost:4795, dist `dist-review237` (build started 07:08:37; every topic source, programme and output is older: latest is `data-provenance.md` at 07:02:57). Judged against the review findings above and the current lesson-authoring skill (review items 15–16, closure bar).

**Verdict: not yet accepted: 2 blocking defects (both small), 8 minors.**

### Blocking

1. **Practice 1 asks for a rule the body never teaches.** Its last question ("the last event ID a reconnect would send") needs two facts: an `id` line with an empty value resets the last event ID, and a reconnect sends `Last-Event-ID` only when that ID is not empty. Neither is in the body (searched the rendered body, drawings and lab text: no "not empty"/"empty" statement about ids; the hint covers only the no-colon rule). Fix: one sentence in section 2's dispatch paragraph (`streaming-sse.jsx` around line 124), e.g. "An `id` field with an empty value resets the last event ID, and a reconnect sends `Last-Event-ID` only when it is not empty."
2. **Idle-lab readout rounding disagrees with the prose and misrounds.** At the default state the prose says the balancer closes at 60.95 s; the readout prints **61.0 s** (`fmtS` uses one decimal at 10 s and above). With a 30 s timeout the same instant 30.95 s prints **30.9 s** (floating-point `toFixed`), so the two cases round the same .95 differently. Fix in `StreamLabs.jsx` `IdleLab`: print `closedAt` with two decimals (it is always quietFrom + timeout = x.95), so the readout says 60.95 s / 30.95 s / 120.95 s.

### Minor

1. `StreamPrimitives.jsx` line 107: `arss-label={label}` is a typo for `aria-label`; the five choice groups have no accessible name.
2. Flush-lab readout "(every event written at once: 440 ms)" reads as if events were batched; it means one token per event with no proxy. Reword, e.g. "(one token per event, no proxy: 440 ms)".
3. README and `data-provenance.md` say "event counts and ids do not" change between runs; run 3's "cancelled g3 after 13 of 16 tokens" is timing-dependent (my rerun: 10 of 16). Say that this count varies, as the section 10 prose already explains why.
4. Run 4 of `stream_demo.py` sets `tpot=0.002` while the prose says the answer streams "with no delay between tokens". That is true on Windows only because asyncio treats sleeps under the 15.6 ms clock resolution as ready; on Linux tokens would be 2 ms apart and the run would differ. Use `tpot=0` or say so. Also "the operating system took in … 146,080 bytes before the server's write had to wait" includes about 4.1 KB held in asyncio's own transport buffer (probe: `drain` waited first at event 3,867 with 4,106 bytes buffered in user space); "the sockets and asyncio's buffer took in" would be exact.
5. Library table at 390/32: `StreamingResponse(media_type="text/event-stream")` is plain text and breaks inside the token (`medi|a_type`). Set it in `code` with a break opportunity after `(`.
6. Provider-frames drawing: the `ping` row has an empty detail line, leaving an unexplained gap before the first delta (all widths).
7. `streaming-sse.css` header comment names Inference System Architecture / `ArchitecturePrimitives.jsx` (copy leftover; not learner-facing).
8. Optional: the cancel sequence shows the engine sending only tokens 1–3; the run it traces generated 13 before cancellation. A faint "tokens 4–13 during the grace period" arrow would match the prose that follows.

### What was checked

- **Findings 1–11, gaps 1–6, minors 1–5 of the original review:** all closed in the rewrite as described in Corrections. Labs, wire drawing, delivery path, UTF-8 split, provider framing, cancel/resume sequences, transports and connection slots are present and correct. Old stepper, invented plot, heatmap, weights, Vercel code and false platform claims are gone. No green, normal end and abort are distinct, and no display equation remains.
- **Parser against WHATWG 9.2 (fetched today):** BOM (stripped once at the start, after incremental decoding, like the spec's UTF-8 decode), CR/LF/CRLF including CR at the end of a read, one leading space removed, comments ignored, no-colon line = name with empty value, `retry` ASCII digits only (`isascii() and isdigit()`; JS `/^[0-9]+$/`), `id` with NULL ignored, dispatch sets the last event ID, then returns on empty data (also clearing the type), strips one trailing LF and defaults the type to `message`; EOF discards pending data. Python and JS parsers agree. Practice 1 re-parsed with `sse_parser.py`: matches the worked solution.
- **UTF-8:** both splits of 你好 and the emoji of practice 2 checked with Python (`'data: \ufffd'`, `'\ufffd\ufffd ok\n\n'` alone; `'data: '`, `'🙂 ok\n\n'` incremental). The drawing's three reads match the programme output (1, 3 and 2 replacement characters).
- **Provider docs (fetched today):** OpenAI chunk object, role-first chunk, `finish_reason` values incl. `content_filter`/`function_call`, `include_usage` chunk with empty choices and the interruption warning, `data: [DONE]`. Anthropic event flow, `text_delta`/`input_json_delta`/`thinking_delta`/`signature_delta`, ping, `overloaded_error`, "handle unknown event types gracefully", cumulative usage, continuation recovery and "Tool use and thinking blocks cannot be partially recovered". All as stated.
- **Claim ledger:** nginx (`proxy_buffering` on, 4k|8k one memory page, synchronous when off, `X-Accel-Buffering`, `proxy_read_timeout` 60 s between two successive reads), ALB (60 s default, 1–4000 s, send 1 byte), Lambda (streams not interrupted on disconnect, billed full duration), MDN EventSource (6 per browser + domain, won't fix, HTTP/2 default 100 streams) all verified against the pages. Starlette 1.6.0 `DEFAULT_EXCLUDED_CONTENT_TYPES` contains `text/event-stream`, and `StreamingResponse` uses a disconnect listener below ASGI 2.4 and `OSError` on send from 2.4, both read in installed source.
- **Programmes rerun** (Python 3.12.8, Starlette 1.6.0, uvicorn 0.52.4, httpx 0.28.1, Node 22.18.0; offline; `-B`, no files written into the bundle). `sse_parser` and `delivery_model` are byte-identical. `stream_demo`, `proxy_demo`, `starlette_stream` and `sse_client` match in every count, id, byte figure, chunk length (0x21 = 33, 0x1e = 30) and structure; only timings differ, and run 3's cancel count (see minor 3). The practice 6 solution, extracted from the page and run 3 times, printed the shown two lines each time.
- **Labs:** the JS model and Python mirror agree (`model-parity.mjs`: 24 + 360 states, 1,584 values, 0 mismatches). I also wrote a separate simulation (`indep.py`) that reproduces the 9 flush states quoted, the section 7 prose (6,200 bytes, 27th event, 1,220 ms, 780 ms held, 1,610 ms, 1,700 bytes) and the idle prose (60.95 s close). Initial states match the prose (1 token/nothing; 90 s/off/60 s).
- **Practice:** all 9 recomputed (3: 680 ms, 4 bursts, 425 ms; 1,455 ms, 2 bursts, 300 ms; 5: 4,048; 7: 455 ms, median 39, 30.6 ms; 8: 32,000/6,400). Leak check (`leak-check.py` on my sweep plus 20 extra phrases) found only the author's 3 known false positives. Practice 3/4 inputs are not reachable lab states (no 2,048 B buffer, no 50 s timeout or 20/60 s keep-alive).
- **Browser** (Edge, real 32 px default-font profile, plus 16 px), `stream-check.cjs` pointed at 4795 on this build at 390/32, 768/32, 1280/32, 1280/16 and 390/16. This replaces the author's partial final-build coverage. Results: document overflow 0 everywhere and no sideways scrollers except code blocks. All 11 drawings have labels ≥ 12 px (12.9 at 32 px). No label overlaps, strokes through labels, fills under labels, arrowheads on labels or text outside drawings. Both labs fully swept (24 and 360 states at every width) with 0 issues. Largest control gap 378/844 (390), 225/1024 (768), 225/900 (1280). 0 console errors, 0 process words, 0 TeX, 0 literals. At 390/32 table headers sit off-screen as part of the stacked-card table layout (no overflow). I looked at screenshots of every drawing at 390/32 and 768/32, lab extremes (4 KB, 8 tokens, 3 tokens + 8 KB, 150 s/5 s/120 s, 150 s/45 s/30 s, 5 s/45 s/30 s, 60 s/off/60 s) at 390/32 and 1280/16, and the tables at 390/32 and 1280/16 (styled). CSS braces balanced (28/28). `find-jsx-comma-text.mjs` is clean. The ledger proposal's 21 SHA-256 hashes all match the raw bytes.

Evidence: `scratchpad/closure/sse/` (`runs/`, `check-*.json`, `checks.log`, `shot-*.png`, `look/`, `indep.py`, `probe4.py`, `prac.py`, `reconnect_solution.py`).

Not covered: no screen-reader pass; the 768 px / 200 % root-text variant was covered by the 32 px profile only.

## Corrections (round 2), 9 December 2026

Author response to Closure round 1.

Blocking:
1. Section 2's dispatch paragraph now teaches both rules practice 1 needs: an `id` field with an empty value (a bare `id` line or `id:`) resets the last event ID to empty, and a reconnect sends `Last-Event-ID` only when that ID is not empty.
2. The idle-lab readout prints `closedAt` with two decimals (`toFixed(2)`). The swept close times at 390/32 are exactly 30.95, 60.95 and 120.95 s, which match the prose.

Minor:
1. `aria-label` typo fixed in `StreamPrimitives.jsx`. It came from my `ia-` to `ss-` prefix rename, which also rewrote the `ia` inside `aria`; no other occurrence.
2. Flush readout now reads "(one token per event and no proxy buffer: 440 ms)".
3. README and data-provenance now say that the run 3 cancel count depends on timing. The section 10 prose adds "the exact count varies from run to run with timing".
4. Run 4 of `stream_demo.py` now uses `tpot=0.0`. I reran it three times and saved the third run, whose run 1 was least disturbed by machine load. Counts are unchanged (3,867 events, 146,080 bytes, 4,134 more). Prose numbers were updated to that saved run: TTFT 315 ms, median 50.4 ms, largest 71.8 ms, replay at 700 ms, cancelled after 12 of 16 tokens at 960 ms, stalled connection closed at 1,425 ms, noticed at 3,064 ms. Section 9 and data-provenance now say that the 146,080 bytes were held by the sockets and asyncio's write buffer together, with asyncio holding up to the 4,096-byte limit the server sets.
5. The library table cell is now `code` with a `<wbr>` after `StreamingResponse(`.
6. Provider frames: a row with no detail (`ping`, `message_stop`) no longer reserves a detail line, and the content-block bracket follows the actual row heights.
7. The `streaming-sse.css` header comment now names this lesson and `StreamPrimitives.jsx`.
8. The cancel sequence now has a dashed engine-to-server arrow, "tokens 4–12 during the grace period", matching the saved run.

Re-verified on the final build (dist-fix-streaming, port 7178), with `stream-check.cjs` at 390/32, 768/32, 1280/32, 1280/16 and 390/16. Results:
- Document overflow 0 everywhere.
- All drawings have labels of at least 12 px. No label, stroke, fill or arrowhead issues on any of the 11 drawings.
- Both labs swept fully (24 and 360 states) with 0 issues.
- Largest control gap 378/844 at 390/32.
- 0 console errors, 0 process words.

Other checks:
- `textclip.cjs` at 390, 768 and 1280 with solutions open: 0 clipped words. One earlier 768 run that reported 9 hits overlapped a sweep still running; a rerun gave 0.
- `find-jsx-comma-text.mjs`: clean.
- `leak-check.py`: 5 hits, all false positives. Three are from round 1. Two are new: "425 ms" inside "1425 ms", and "455 ms" appearing as a log timestamp in run 3, not as a TTFT.
- `browser-checks.json` regenerated. Screenshots refreshed: `wire-bytes-390-32.png`, `resume-sequence-390-32.png`, and the new `cancel-sequence-390-32.png`.
- Server stopped, port 7178 free, dist deleted. `ledger-row-proposal.json` re-hashed.


## Closure recheck (round 2, 2026-12-09)

Same independent reviewer. Checked on http://localhost:4796, dist `dist-review241` (build started 03:47:39 on 10 December). Every topic source, programme and output was last changed at or before 07:36 on 9 December, so all are older than the build.

**Verdict: ACCEPT.**

### Round 1 items

**Blocking 1: closed.** Section 2 now teaches both rules that practice 1 needs:
- a bare `id` line or `id:` resets the last event ID to empty;
- `Last-Event-ID` is sent only when that ID is not empty.

Practice 1 can now be answered from the body. The new sentence does not give away the practice's own answer.

**Blocking 2: closed.** The idle-lab readout now prints the close time with two decimals. Across all 360 swept states at 390/32 the close times are exactly 30.95, 60.95 and 120.95 s, which match the prose.

**Minors 1–8: all closed.**
1. The choice groups now use `aria-label`.
2. The flush readout now reads "(one token per event and no proxy buffer: 440 ms)". It appears in 17 states, and the old wording appears in none.
3. The README, data-provenance and section 10 now say that the run 3 cancel count varies with timing.
4. Run 4 of `stream_demo.py` now uses `tpot=0.0`. I reran `stream_demo.py` twice (`-B`, offline). Every event count, id, byte figure and line matches the saved output once timestamps are masked: 3,867 events, 146,080 bytes and 4,134 more; replay of 6–9 together.
   - The cancel count was 12 in the saved run, and it varies with timing, as the lesson now says.
   - Every timing quoted in the prose matches the saved `stream_demo-output.txt`: TTFT 315 ms, median 50.4 ms, largest 71.8 ms, replay at 700 ms, 12 of 16 cancelled at 960 ms, close at 1,425 ms, noticed at 3,064 ms.
   - Section 9 and data-provenance now say the bytes were held by the sockets and asyncio's write buffer together.
5. The library cell is now `code`, and at 390/32 it breaks after `StreamingResponse(` rather than inside a word.
6. Provider frames: `ping` and `message_stop` no longer leave empty lines, and the bracket fits its rows.
7. The CSS header comment now names this lesson.
8. The cancel sequence has a dashed "tokens 4–12 during the grace period" arrow from the engine to the server. It is clear of every label at 390/32 and 1280/16 (screenshots looked at).

### Regressions

None found.
- `stream-check.cjs` was rerun on this build at 390/32, 768/32 and 1280/16.
  - Document overflow 0, and no sideways scrollers apart from code blocks.
  - All 11 drawings have labels of at least 12 px. No overlaps, strokes or fills over labels, arrowheads on labels, or text outside a drawing.
  - Both labs swept in full (24 and 360 states) with 0 issues.
  - The largest control gap is 378 px against an 844 px viewport.
  - 0 console errors, process words, TeX or literals.
- I looked at screenshots of all drawings and of the lab extremes at 390/32 and 1280/16.
- `leak-check.py` gives 7 hits, all false positives. "680 ms", "425 ms" and "455 ms" appear only as substrings or timestamps in run logs, not as practice answers. The other hits are the round 1 false positives.
- CSS braces balance at 28/28. `find-jsx-comma-text.mjs` is clean, and the process-word grep of the bundle and sources finds nothing.
- The ledger proposal lists 21 files, and all 21 SHA-256 hashes match the raw bytes.

### Optional wording

Not blocking: "asyncio holds up to the 4,096-byte limit" is slightly loose. `drain` waits once the buffer exceeds that limit, and in my round 1 probe it held 4,106 bytes at that point.

Evidence: `scratchpad/closure/sse/r2/` (`demo1.txt`, `demo2.txt`, `check-*.json`, `checks.log`, `shot-*.png`, `look/`).
