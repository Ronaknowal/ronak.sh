# Rate Limiting, Quota Management & Fairness — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 2879d233, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/rate-limiting.jsx` (single hand-written file, sha256 `cb7cfd80…`), using only the old shared primitives (`StepTrace`, `TokenStream`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`, `Callout`). It still contains a dead `{false && <div fn={…}>}` block of the original simulated bucket chart (lines 661–746). No manuscript, lab components, topic CSS, programme bundle, saved results or claim ledger.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`; inventory: content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`. The rewrite must produce a first `ledger-row-proposal.json` here at **revision 1, with no `previousRevisions`**, and the delivery record it names.
- April 2026 template; judged against the full current standard.
- Ownership to settle in the design: the system-design track has `rate-limiting-quotas-admission-control` (token bucket, leaky bucket, fixed/sliding windows, hierarchical quotas, GCRA). This lesson should own the LLM-specific parts (token-denominated limits, reserve-and-refund for unknown output length, concurrency/KV pressure, cache-aware input counting, tenant fairness in the inference scheduler) and link that lesson and the queueing-theory lesson for the generic algorithms.

### Why a full rewrite, not targeted fixes

1. **Labs: none.** Two text step traces, one hand-typed line plot and one decorative heatmap. Bucket capacity, refill, request sizes and tenant weights are never something the learner can change.
2. **The fairness and window demos show the opposite of the prose** (finding 1), and the bucket plot is not a token bucket (finding 2).
3. **Foundational drawings missing:** the bucket as a container with refill and requests, the window seam on a time axis, DRR queues with deficit counters, the limiter's place in the serving path (Diagram gaps).
4. **Practice:** five exercises, all prompts only — **no hints, no solutions, no disclosures**, and they are plain paragraphs, not the shared `lesson-exercise` wrapper the other three topics use. Exercise 3 asks the learner to reuse the 4c scheduler, which is broken.
5. **Programmes:** 6 unnamed blocks, two contradicting their own prose; one needs a Redis server and has no test; no learner bundle.
6. **Research basis:** none recorded; provider facts are out of date or wrong (finding 4).
7. **Missing sections:** recap, further learning, technical references in the shared ending (sources are prose paragraphs), readiness/next step; 0 links to earlier lessons.

Retain after correction: the three timescales (rate, quota, fairness), cost heterogeneity of LLM requests, reserve-`max_tokens`-then-refund, concurrency as a separate limit, the Lua atomicity argument, per-instance limits multiplying with fleet size, hierarchical limits and priority inversion, retry jitter, oversize-request starvation (distinct error), refund on failure paths, grace-period abuse, and the five exercise prompts (with solutions added).

## Material findings

1. [A/D] **The §4 demos do not do what the page says.** Ran the displayed blocks (Python 3.12.8):
   - 4b window seam: page "fixed second burst: True — double-spend!"; actual **`False`**. The fixed window starts when the object is constructed and the test sleeps only 0.05 s inside a 1 s window, so the fixed window has not reset. The prose ("10,000 tokens at t = 0.95 s and another 10,000 at t = 1.05 s") describes a different experiment from the code.
   - 4c DRR: page shares 10.0/20.3/69.5 % "converging to 1/8, 2/8, 5/8"; actual **22.1/22.0/55.8 %** — the arrival mix. `schedule_next` adds a quantum to the first non-empty queue on every call and returns after one request, always scanning from `low`, so it is not deficit round-robin; and the test drains all 120 requests in 120 calls, so service shares equal arrival shares for any scheduler. Weighted fairness needs all queues backlogged; the §3 claim "over any sufficiently long interval, queue i receives w_i/Σw_j" drops that necessary condition.
   - 4e quota ledger: comments show "req 1: actual = 31247, remaining = 981247", but 1,000,000 − 31,247 = 968,753; every printed line is unseeded and arithmetically impossible. Actual run (unseeded) e.g. 45,222 → 954,778.
   - 4a: correct (True/True/False; 20,010 after 30 s), but it sleeps 30 s in a teaching block.
   - 4d (Redis + Lua) was not run: it needs a Redis server. It takes `now` from the client (`time.time()` in `ARGV[4]`), while §9 says "The Redis Lua solution uses `redis.call('TIME')` inside the script … eliminates inter-instance skew". The code and the claim disagree.
   - Fix: deterministic simulated clock in every demo, a real DRR (per-round quantum, deficit reset when a queue empties) tested with all queues backlogged, saved output, and the Lua script tested against a Redis instance or `redis-server` in CI with its result saved.
2. [A/C] **The token-bucket plot is not a token bucket.** Hand-typed points include negative levels that are then filtered out and replaced by `[t + 0.1, 0]`, so every oversized request is drawn as *accepted* and draining the bucket to zero, and no rejection is shown. Simulating the request list the dead code defines (40,000 capacity, 667/s): level 25,000 at 5 s, **20,335** at 10 s (plot: 17,000), 5,671 at 18 s (plot: 335); the 5 s, 10 s, 18 s, 30–32 s, 75 s and 100 s requests are accepted and the 33 s, 34 s, 60 s and 90 s requests are **rejected**, which the plot never shows. Caption "bursts drain, quiet periods refill" is the only explanation. Evidence: `bucket-plot-1280.png`. Fix: draw from a simulation with accepted and rejected requests marked, and make it a lab (capacity, refill, request size).
3. [A] **Wrong or missing conditions in §3 and §9.**
   - "This approximation has at most 0.1 % error under uniformly distributed traffic": unsourced; the commonly cited figure (Cloudflare's 2017 post) is a share of wrongly decided requests on their traffic, not a bound. State the assumption (uniform arrivals within the previous window) and show the worst case.
   - February problem: "a client … who started on January 31 gets reset on March 1, meaning a 29-day billing period" — under calendar reset the first reset is on February 1; the example mixes the two schemes.
   - Leap seconds: "can cause `time.time()` to return a non-monotonic value on Linux systems that implement smear rather than step" — it is the *step* (repeated second) that makes wall time non-monotonic; smearing keeps it monotonic.
   - Race: "over-allowance can reach N× … where N is the number of gateway instances" — the bound is in concurrent read-modify-write pairs, not instances; state it with the bucket level.
   - Fix: each claim with its condition and a source or a small simulation.
4. [A] **Provider facts out of date or wrong.**
   - "OpenAI … documentation describes the five limit dimensions (RPM, TPM, ITPM, OTPM, concurrency)" and "Both providers apply the limits across the five dimensions (RPM, ITPM, OTPM, daily tokens, concurrency)": OpenAI's rate-limit guide (checked 2026-12-08) lists RPM, RPD, TPM, TPD and IPM; it does not list ITPM, OTPM or concurrency. Anthropic's lists RPM, ITPM and OTPM per model class.
   - Anthropic: "Tier 1 begins at a $5 deposit and grants approximately 40,000 input tokens per minute for Claude Sonnet-class models" and "four tiers keyed to account spend": the current page (checked 2026-12-08) has Start/Build/Scale (plus Custom and an Evaluation starting tier), monthly spend caps, and e.g. 2,000,000 ITPM for Sonnet 4.6 on Start. It also says cached input tokens do not count toward ITPM and `max_tokens` does not count toward OTPM — both directly relevant to this lesson's reserve-and-refund design, and both missing. The token-bucket statement and organisation-level limits are confirmed.
   - "As of early 2026, GPT-5 Tier 1 offers 500k TPM, scaling to 4M TPM at Tier 4": the current guide gives no GPT-5 figures; the number needs a dated source or removal.
   - Envoy: "Local limits run first; only if they pass does the request hit Redis. This two-tier check reduces Redis load by 80–95 %": the reference `envoyproxy/ratelimit` service caches *over-limit* keys locally; the local token-bucket filter is a separate Envoy filter. The 80–95 % has no source.
   - "every major LLM provider's public post-mortems on rate-limit outages point to Redis": unsourced.
   - Fix: a dated claim table with page links; teach provider limits as an example of the mechanism, not as numbers to memorise.
5. [B/D] **Practice without feedback.** No hints or solutions for any of the five exercises. Exercise 1's first part has a one-line answer the learner cannot check; exercise 3 depends on the broken 4c code; exercise 4 asks for "the Lua script" result without a Redis harness. Fix: hints and solution disclosures, a deterministic harness for exercises 2–4, values to reproduce, and the shared exercise wrapper.
6. [E] **Page-level sideways overflow.** With a 32 px default font: **835 px at 390** and **476 px at 768** (the §3 token-bucket refill equation `min(C, tokens(t_prev) + (t − t_prev)·R)` and the sliding-window equations in KaTeX); with 16 px: **233 px at 390**. 1280 clean. Fix: split the equations.
7. [E] **The quota heatmap scrolls sideways and its numbers collide.** 24 columns in 10 px cells; at 390 (16 px and 32 px) the table scrolls (651 px in a 350 px box), adjacent values run together ("0.100.10…"), and the row labels break ("tenant-/A"). Evidence: `quota-heatmap-390.png`. The data are invented, and the heatmap teaches nothing the prose uses (no tenant hits a quota, no reset is shown). Fix: replace with a drawing that shows a quota being exhausted and reset, or remove.
8. [E] **Text below 12 px.** Step-trace titles 10 px, counters/Prev/Next and labels 11 px; heatmap labels and cells 10 px; plot ticks 11.9 px at 390. Fixed pixel sizes (16 px and 32 px default, 1280 and 390).
9. [E] **Unnamed code blocks.** All 6 blocks render as `rate-limiting-quota-management-fairness-example-NN.*`; the decision "matrix" is a monospace text block, not a table.
10. [C] **Colour.** The DRR trace uses blue/green/gold for low/mid/high tenants, while the three-mechanism trace uses gold/purple/green for rate limit/quota/fairness, so green means "mid tenant" in one view and "fairness" in the next. The quota heatmap uses a "warm" scale with no legend.

## Diagram and illustration gaps

1. **Token bucket (canonical picture).** Currently formula, plot and code. Proposed: a container drawn with capacity C, current level, refill arrow at R, incoming requests drawn as token-sized blocks; one admitted, one rejected (oversize versus temporarily short), with the level-over-time trace underneath and rejections marked.
2. **Lab: bucket and reserve-and-refund.** Controls: capacity, refill, request size / `max_tokens`, actual output length. Drawing: the bucket and its time trace; readouts accepted, rejected, refunded tokens. Practice values unreachable.
3. **Window seam.** Currently prose. Proposed: a time axis with two fixed windows and a sliding window drawn over the same burst pair, showing the 2× allowance and the interpolated counter estimate.
4. **DRR scheduler.** Currently a text step trace. Proposed: three tenant queues drawn as request blocks sized by token cost, deficit counters as bars, the round-robin pointer, rounds stepped; then a long-run share chart computed with all queues backlogged.
5. **Where the limiter sits.** Currently prose. Proposed: client → gateway (local bucket) → shared Redis (Lua) → admission (concurrency, KV headroom) → scheduler (DRR) → engine, with the quota ledger on the billing side; mark which knob protects which resource.
6. **Distributed race.** Currently prose. Proposed: two gateway timelines reading the same level, both deducting, versus the Lua version serialised.
7. **Hierarchical limits and priority inversion.** Currently prose. Proposed: nested key → org → account budgets with a reserved floor for a high-priority key.

## Minor findings

1. "Every code block below was executed in Python 3.11 and its output verified" is a process note to learners and false (finding 1).
2. "Request-count rate limiting on an LLM API is nearly useless" contradicts the later advice to apply RPM alongside token limits.
3. `B_daily = ⌊B_monthly / 30⌋` is introduced and then never used.
4. The AWS sentence "the burst here refers to the maximum instantaneous RPS, not a token count" — AWS describes burst as the bucket size in requests; say that.
5. Dead `{false && …}` chart code should be removed from the source.
6. Rendered section titles ("1. Start with the problem" …) differ from the source titles; align during the rewrite.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: clean.
- 4a output reproduces; 30 × 667 = 20,010. Exercise 1's 60,000/1,000 bucket recomputed: the 30,000 pair 10 s apart leaves 40,000 after refill, so both pass.
- AWS default 10,000 RPS / 5,000 burst and the DRR citation (SIGCOMM 1995, 25(4), DOI 10.1145/217391.217453) and "The Tail at Scale" (CACM 56(2)) are consistent with the cited works.
- No raw TeX or literal `undefined`/`null`/`NaN`/`Infinity` in rendered text at 1280/390/768 (32 px) or 1280/390 (16 px). No console or page errors. Both steppers reach both ends; nothing drawn outside their cards.
- The served chunk `rate-limiting-2xHewbxH.js` in `dist-review217` contains no local paths; no other served files and no topic CSS (nothing to brace-check). At 1280 with the normal 16 px font the page, steppers, plot and heatmap are styled.

Evidence kept in this folder: `bucket-plot-1280.png` (every oversize request drawn as draining to zero, no rejections), `quota-heatmap-390.png` (sideways scroll, colliding values, split labels).

Scratch: `scratchpad/review/srv4/rl/` (`code/r-0*.py` runs, `pass/`, `pass16/`).
