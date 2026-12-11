# Streaming & Server-Sent Events (SSE): delivery record

Revision 1 (first ledger row), full rewrite, 9 December 2026. Mode: full (content and
implementation in production source). Independent review that motivated the rewrite:
[review.md](review.md).

## Scope and ownership

This lesson owns the delivery of generated tokens from an inference server to a client:
the SSE wire format and parsing, LLM API stream framing, flushing and buffering hops,
idle timeouts and keep-alive, back-pressure from slow readers, cancellation, reconnection
and resumption, transport choice, and client-side measurement of TTFT and token gaps.

| Idea | Owner | Treatment here |
| --- | --- | --- |
| TTFT, TPOT, the request path, stream relay and bounded per-client buffers | inference-system-architecture-end-to-end (sections 2 and 9) | restated and linked; measured at the client here |
| Batch slots freed on cancel | continuous-batching-pagedattention (section 3) | linked |
| Byte-level tokens splitting characters | byte-level-tokenization-token-free-models | linked |
| Checking a streamed answer | guardrails-input-output-filtering-safety-layers | linked (lesson link only; that lesson is being rewritten) |
| Routing a reconnect by generation id | request-routing-load-balancing | linked |
| General realtime APIs and flow control | planned system-design topics `websockets-server-sent-events-webhooks-realtime-apis`, `backpressure-bounded-queues-stream-flow-control` | not published, so not linked; this lesson owns the wire format and LLM-stream back-pressure |

Implementation owners: SSE parser (Python and JavaScript), streaming server with log-backed
resumption, buffering/idle proxy and client-side measurement are taught here from scratch;
the library route is Starlette `StreamingResponse` + uvicorn + httpx. nginx is not installed
locally, so its configuration is shown, not run, and labelled as such.

## Canonical treatment and coverage decisions

Canonical reference: WHATWG HTML Living Standard section 9.2 (server-sent events), with the
provider streaming documentation for framing. Coverage decisions: all four fields, comments,
the three line endings, empty-data dispatch, Last-Event-ID persistence, retry, 204 and
non-200 failure, EOF discard, the 15-second comment note (core, sections 2, 3, 8, 11).
BOM stripping is implemented in the parser but not discussed. HTTP/3/QUIC named only.

## Claim ledger (sources read 9 December 2026)

| Claim | Source | Status |
| --- | --- | --- |
| Parsing rules, four fields, one space removed, comment ignored, empty data no dispatch, id NULL rule, retry digits, EOF discard, Last-Event-ID only if non-empty, 204, non-200/content type fails, legacy proxies and a comment every 15 s, section 9.2 | html.spec.whatwg.org/multipage/server-sent-events.html | verified |
| EventSource has only URL and withCredentials | same | verified (no method/header options) |
| Six connections per browser and domain without HTTP/2; "won't fix" in Chrome and Firefox | developer.mozilla.org/en-US/docs/Web/API/EventSource (last modified 13 Mar 2025) | verified; old "RFC 7230 defines 6" removed |
| RFC 9112 sets no connection number; earlier revisions did; chunked coding format | rfc-editor.org/rfc/rfc9112 sections 9.4, 7.1 | verified |
| SETTINGS_MAX_CONCURRENT_STREAMS initially unlimited, recommend at least 100; TCP head-of-line blocking not addressed | rfc-editor.org/rfc/rfc9113 | verified; old "10–100× fewer connections" removed |
| Chat chunk object, delta, finish_reason values incl. content_filter, include_usage chunk with empty choices, may not arrive if interrupted, data: [DONE] | developers.openai.com/api/reference/resources/chat | verified |
| Responses streaming typed events; streaming makes moderation harder | developers.openai.com/api/docs/guides/streaming-responses | verified |
| Background mode resume with starting_after = sequence_number | developers.openai.com/api/docs/guides/background | verified |
| Anthropic event flow, text/input_json/thinking/signature deltas, ping, error (overloaded_error), unknown event types, cumulative usage, recovery by continuation request; tool use and thinking not partially recoverable | platform.claude.com/docs/en/build-with-claude/streaming | verified; citations_delta not listed on that page, so not claimed |
| nginx proxy_buffering on by default, buffers 4k/8k, passes synchronously when off, X-Accel-Buffering, proxy_read_timeout 60 s between two reads | nginx.org/en/docs/http/ngx_http_proxy_module.html | verified |
| ALB idle timeout 60 s default, range 1–4000 s, send 1 byte before timeout | docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-load-balancer-attributes.html | verified |
| Lambda response streams not interrupted when the client disconnects; billed full duration | docs.aws.amazon.com/lambda/latest/dg/configuration-response-streaming.html | verified; old "29 s Lambda" claim removed |
| Access-Control-Max-Age default 5 s, Chromium cap 7200 s, Firefox 86400 s | MDN Access-Control-Max-Age | verified; old "86400 = 24 h works everywhere" corrected |
| Response-time limits 0.1/1/10 s (Nielsen 1993 citing Miller 1968, Card et al. 1991) | nngroup.com/articles/response-times-3-important-limits/ | verified; old weighted "perceived latency" formula and invented plot removed |
| vLLM OpenAI-compatible endpoints incl. /v1/chat/completions, /v1/responses | docs.vllm.ai/en/latest/serving/online_serving/ | verified; old "same process" claim removed |
| TGI in maintenance mode | huggingface.co/docs/text-generation-inference/index (search result quoting the notice) | stated as the project's own notice |
| Starlette 1.6.0 GZipMiddleware excludes text/event-stream; StreamingResponse disconnect handling by ASGI spec version | installed source, run in starlette_stream.py | verified locally |

## Numbers

Measured numbers come from the programs in `public/learn-code/streaming-sse/` (outputs saved
beside them); lab numbers from `src/learn/data/streaming-sse-models.js`, mirrored by
`delivery_model.py`; `model-parity.mjs` in the review folder compared them on 24 flush and
360 idle states (1,584 values, 0 mismatches). Practice answers were computed in scratch and
are printed by no shipped program; `leak-check.py` searches them.

## Next action

Independent review of revision 1 against review.md and the closure bar.
