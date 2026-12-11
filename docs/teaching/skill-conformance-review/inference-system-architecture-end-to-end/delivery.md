# Inference System Architecture (End-to-End): delivery record

Revision 1 (first ledger row), full rewrite, 8 December 2026. Mode: full (content and
implementation in production source). Independent review that motivated the rewrite:
[review.md](../../skill-conformance-review/inference-system-architecture-end-to-end/review.md).

## Scope and ownership

This lesson is the map of the serving module. It draws the stack, traces one request,
shows how load, availability, overload, restarts and slow clients behave across tiers,
and links the lesson that owns each tier instead of re-teaching it.

| Idea | Owner | Treatment here |
| --- | --- | --- |
| Batch scheduling, paged KV | continuous-batching-pagedattention, kv-cache-memory-management | linked; worker loop implemented minimally in `serving_stack.py` |
| Little's law, M/M/c, Erlang C | queueing-theory-for-llm-serving (sections 3, 10) | restated briefly, used in the load model |
| Choice of worker, affinity | request-routing-load-balancing | named failure modes only |
| Scaling workers | autoscaling-gpu-resource-management | warm-up ramp only |
| Prefill/decode split | disaggregated-prefill-decode | interference named as a model limit |
| Caching | prefix-caching-prompt-caching, caching-strategies-semantic-exact-kv-cache-sharing | practice 8 and links |
| Model choice | multi-model-serving-model-routing | router role only |
| Quotas | rate-limiting-quota-management-fairness | token bucket in the gateway |
| Input/output checks | guardrails-input-output-filtering-safety-layers | tier role only |
| Metrics and logs | observability-llm-monitoring | cold path; sampling note |
| Streams | streaming-server-sent-events-sse | bounded buffers, SSE framing |
| Cost | inference-cost-economics-compute-scaling, cost-optimization-tco-analysis | batch-cost condition linked |
| Placement | edge-on-premise-deployment-architectures, multi-region-global-inference-infrastructure | links |

Implementation owners: the stack (gateway, router, batching worker, relay) is taught here
from scratch (`serving_stack.py`) and through an ordinary framework (`starlette_gateway.py`).
Inference engines' own HTTP servers are owned by inference-engines-serving (linked, not run).

## Canonical treatment and coverage decisions

Canonical references for the system-level topic: Google SRE book chapters "Addressing
Cascading Failures", "Handling Overload" and "Embracing Risk"; for the LLM worker tier,
Orca, vLLM/PagedAttention, Sarathi-Serve, DistServe and Mooncake.

- Positive feedback, retry amplification across layers, deadlines, load shedding, slow
  start-up and cold caches (SRE ch. 22): core, section 7–8 with a lab each.
- Retry budgets and client throttling (SRE ch. 21): retry budget in the section 7 lab; client
  adaptive throttling formula not reproduced (only an image on the page; not verified).
- Request-based vs time-based availability, error budgets (SRE ch. 3): section 6 prose.
- TTFT/TPOT and goodput under both targets (DistServe): sections 2 and 11.
- Prefill-decode interference: named as the load model's boundary, routed to the
  disaggregation lesson.
- Tail at scale (fan-out amplification of rare slow responses): not added; the lesson has no
  fan-out tier. Saved as a possible note for observability/routing owners (not written).

## Claim ledger (sources read 8 December 2026)

| Claim | Source and locator | Status |
| --- | --- | --- |
| Orca: iteration-level scheduling, selective batching; OSDI 2022; authors Yu, Jeong, Kim, Kim, Chun | usenix.org/conference/osdi22/presentation/yu (abstract page) | verified; old "USENIX ATC 2022" corrected |
| Sarathi-Serve authors Agrawal, Kedia, Panwar, Mohan, Kwatra, Gulavani, Tumanov, Ramjee; chunked prefills, stall-free scheduling; OSDI 2024 | usenix.org/conference/osdi24/presentation/agrawal | verified; old author list corrected |
| DistServe: prefill/decode on separate GPUs; TTFT and TPOT as the two metrics; rate meeting both | usenix.org/conference/osdi24/presentation/zhong-yinmin | verified |
| Mooncake: separate prefill/decode clusters, KV cache using cluster CPU/DRAM/SSD, serves Kimi; FAST 2025 | usenix.org/conference/fast25/presentation/qin | verified |
| vLLM/PagedAttention paper, SOSP 2023 | arXiv 2309.06180 (venue as published) | cited for paged KV memory only; old "section 3 describes the multi-tier stack" removed |
| Cascading failures: positive feedback; 4 attempts at 3 layers can give 64; randomized exponential back-off; retry at one level; deadlines; load shedding; slow start-up and cold caches; author Mike Ulrich | sre.google/sre-book/addressing-cascading-failures/ | verified |
| Handling overload: retry budget 10%, per-request 3 attempts; QPS is a poor capacity metric | sre.google/sre-book/handling-overload/ | verified (throttling formula not used) |
| Availability as uptime fraction or request success; error budgets; each nine costs more | sre.google/sre-book/embracing-risk/ | verified |
| Timeouts, retries, backoff with jitter: 3 retries at 5 layers = 243x; retry at a single point; jitter spreads retries; Marc Brooker, 5 Dec 2019 | builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter | verified |
| Anthropic API: 429 for rate limits, retry-after header when present; token bucket; RPM/ITPM/OTPM | platform.claude.com/docs/en/api/rate-limits | verified 8 Dec 2026; old claims ("cache-hit metadata in response headers", tiers Free/Build/Scale/Custom) removed |
| SSE: data lines, blank line dispatches, id and Last-Event-ID reconnection | html.spec.whatwg.org/multipage/server-sent-events.html | verified |
| Starlette StreamingResponse accepts async generator, media_type | starlette.dev/responses/ | verified |
| httpx.ASGITransport collects the whole body before returning | httpx 0.28.1 source, `ASGITransport.handle_async_request` appends body parts to a list | verified locally by reading the installed source |
| OpenAI/Anthropic/Azure/Together product internals (old section 5) | none found | removed; replaced by documented research systems |

## Numbers

Every number in prose, captions, labs and practice is produced by the programs under
`public/learn-code/inference-architecture/` or by `src/learn/data/inference-architecture-models.js`;
a parity script compared the JS models with the Python programs on 448 load states, 435
storm states, 13 warm-up ramps and 30 availability states (0 mismatches). Practice answers
were computed in scratch Python and are not printed by any shipped program.

## Checks run

See the review's Corrections section for the browser sweep, label checks, leak check and
control-distance results with their evidence paths.

## Next action

Independent review of revision 1 against review.md and the closure bar.
