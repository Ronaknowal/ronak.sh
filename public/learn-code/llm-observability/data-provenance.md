# Where the data come from

No external dataset, model or service is used. Every number the programmes print comes from a seeded simulation or a scripted example, chosen so that the effects the lesson teaches are easy to see. None of it is a measurement of a real model, provider or product.

## The traced request (`trace_request.py`)

The span times are a fixed script: a 180 ms queue wait, 130 ms prefill and 41 output tokens at 14.5 ms each for the first model call; a 235 ms tool call; a 15 ms wait, 80 ms prefill and 191 tokens at 6.0 ms for the second call; a 55 ms output filter; an evaluation 640 ms after the answer. Trace and span IDs are drawn from `random.Random(2026)`. The model name `assistant-small` and the tool `search_orders` are invented.

## Ten minutes of traffic (`serving_metrics.py`)

Requests arrive at random at 4 per second (`random.Random(5)`). About 1.2% are rejected with status 429 and 0.4% fail with status 500. Prompt lengths are log-normal around 700 tokens plus a 1,200-token system prompt that is read from the provider's cache 85% of the time and written to it otherwise. TTFT is a queue wait (35% of requests wait, 0.35 s on average) plus a prefill time proportional to uncached prompt tokens. TPOT is about 28 ms, 30 ms more for requests that waited long. Answer lengths are log-normal around 220 tokens, cut at 1,024. Finish reasons and the refusal flag are drawn at fixed rates. Prices are Claude Sonnet 4.6's from Anthropic's pricing page as read on 9 December 2026: $3 input, $3.75 five-minute cache write, $0.30 cache read and $15 output per million tokens.

## TTFT samples (`latency_histogram.py`)

2,000 TTFTs (`random.Random(11)`): prefill of 0.04 s plus 0.11 ms per prompt token, with prompts log-normal around 900 tokens, plus for 30% of requests an exponential queue wait averaging 0.25 s. The busy replica (`random.Random(22)`) makes 70% of requests wait 0.9 s on average. The client-default bucket bounds are those of the `prometheus_client` library; the OpenTelemetry bounds are the ones its GenAI conventions recommend for `gen_ai.server.time_to_first_token`.

## Traces for sampling (`sampling.py`)

200,000 traces (`random.Random(3)`): 0.6% are errors; end-to-end times are log-normal (median about 2.7 s), three times longer for 3% of traces; traces over 8 s count as slow. Storage assumes 6 spans of 500 bytes per trace.

## Log records (`safe_logging.py`)

Three invented requests. The card number 4111 1111 1111 1111 is a widely published test number, the email address uses the reserved `example.com` domain and the phone number is in a range reserved for fiction.

## Graded answers (`eval_uncertainty.py`)

Each answer passes with probability 0.82 (model A) or 0.78 (model B), drawn with `random.Random(8)`. The judge price of $0.003 per judgement is a round number for the arithmetic, not a quoted price.

## Answer lengths (`drift.py`)

Lengths are log-normal with median 180 tokens. The baseline week is 1,000 answers (`random.Random(31)`), today 500 answers (`random.Random(32)`), the 300 days used to set the threshold use seeds 1000 to 1299, and the fourteen days seeds 501 to 514, with lengths multiplied by 1.3 from day 11.

## Incidents (`burn_rate.py`)

Traffic is a steady 1,000 requests a minute with 0.2% bad; each incident raises the bad share to a fixed value from minute 600 for a fixed time. There is no randomness.
