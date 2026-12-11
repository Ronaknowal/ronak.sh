import { Fragment } from 'react';
import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Table } from '../../components/lesson-labs/ObservabilityShared.jsx';
import { ObsEvalIntervals, ObsSignalMap, ObsTraceGantt } from '../../components/lesson-labs/ObservabilityDrawings.jsx';
import { ObsBurnLab, ObsDriftLab, ObsHistogramLab, ObsSamplingLab } from '../../components/lesson-labs/ObservabilityLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/observability.css';

const CODE = '/learn-code/llm-observability/';
const name = file => file.split('/').at(-1);
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={name(file)} filename={name(file)} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="obs-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, module = 'large-language-models') => `/learn/path/full-curriculum/${id}?module=${module}`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;
const Id = ({ children }) => <code className="obs-id">{String(children).split(/(?<=[._:/(,-])/).map((part, i) => <Fragment key={i}>{i ? <wbr /> : null}{part}</Fragment>)}</code>;

const METRIC_ROWS = [
  ['TTFT', 'histogram', 'arrival to first output token: queue wait plus prefill', 'p50, p95, p99 per model'],
  ['TPOT (ITL)', 'histogram', 'gap between output tokens after the first', 'p50, p95 per model'],
  ['end-to-end latency', 'histogram', 'arrival to last token', 'p95, p99'],
  ['queue depth', 'gauge', 'requests admitted but not yet running', 'current value, max over a minute'],
  ['KV-cache use', 'gauge', 'share of KV blocks in use on a replica', 'per replica'],
  ['token throughput', 'counters', 'input and output tokens processed', 'tokens per second'],
  ['goodput', 'derived', 'requests per second that met every latency target', 'per model'],
  ['errors, finish reasons', 'counters', 'status codes; stop, length, tool calls, content filter', 'share of requests'],
  ['refusals', 'eval signal', 'answers flagged as declining the task', 'share, per slice'],
  ['cost per request', 'derived', 'tokens of each kind times their price', 'mean, p95, total per day'],
];

const OTEL_ROWS = [
  [<Id key="a">gen_ai.operation.name</Id>, 'required', 'chat, embeddings, execute_tool, …'],
  [<Id key="b">gen_ai.provider.name</Id>, 'required', 'replaced the older gen_ai.system'],
  [<Id key="c">gen_ai.request.model</Id>, 'if available', 'the model asked for'],
  [<Id key="d">gen_ai.response.model</Id>, 'recommended', 'the model that answered'],
  [<Id key="e">gen_ai.usage.input_tokens</Id>, 'recommended', 'includes cached input tokens'],
  [<Id key="f">gen_ai.usage.cache_read.input_tokens</Id>, 'recommended', 'subset of input tokens read from a cache'],
  [<Id key="g">gen_ai.usage.output_tokens</Id>, 'recommended', 'tokens generated'],
  [<Id key="h">gen_ai.response.finish_reasons</Id>, 'recommended', 'an array of strings, one per choice'],
  [<Id key="i">gen_ai.input.messages</Id>, 'opt-in', 'prompt content; sensitive'],
];

function ObservabilityLesson() {
  return <div className="lesson-flow obs-flow">
    <section>
      <Prose>{"A support assistant answers about four requests a second. On Tuesday afternoon three customers write in to say its answers have become slow and rambling. The serving dashboard shows a success rate of 99.7% and an average latency that has hardly moved. Something changed, and the numbers on the screen cannot say what. Observability is the set of measurements that would: which tier slowed down, for which requests, since when, at what cost, and whether the answers themselves got worse."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" read one request's trace and locate queue wait, prefill, decode, tools and evaluation on it; say where metrics, logs, spans and evaluation scores are emitted and why none of them may slow the request; choose the serving metrics that matter (TTFT, TPOT, queue depth, KV-cache use, throughput, goodput, errors, refusals, cost) and compute them; estimate percentiles from histogram buckets, and see why averaging percentiles is wrong and how bucket boundaries decide accuracy; propagate trace context across processes and queues using the OpenTelemetry GenAI conventions; sample traces and log prompts without storing everything or leaking personal data; measure answer quality with stated uncertainty and detect drift with a threshold calibrated on your own data; and alert on how fast a latency objective's error budget is burning."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('inference-system-architecture-end-to-end')}>{"Inference System Architecture"}</a>{" (the gateway, engine and the definitions of TTFT and TPOT); "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching & PagedAttention"}</a>{" (why requests wait and what KV blocks are); "}<a href={lesson('hypothesis-testing-confidence-intervals', 'math-foundations')}>{"Hypothesis Testing & Confidence Intervals"}</a>{" and "}<a href={lesson('entropy-cross-entropy-kl-divergence', 'math-foundations')}>{"Entropy, Cross-Entropy & KL Divergence"}</a>{" for sections 8 and 9."}</Prose>

      <Prose opening="route">{"Read sections 1 to 4 in order: they build the request picture and the metrics everything else uses. Sections 5 to 7 (tracing, sampling, logging) and 8 to 10 (quality, drift, alerting) can be read as two separate blocks. The four labs run in your browser on the same data the Python programmes print."}</Prose>
    </section>

    <section>
      <Alias id="1-start-with-the-problem" />
      <H2>{"1. One request, seen from inside"}</H2>

      <Prose>{"Start with a single request, before any averages. Suppose the gateway, the inference engine and an evaluation worker each record when every piece of their work starts and ends. Drawn on one time axis, one chat request that called a tool looks like this."}</Prose>

      <ObsTraceGantt />

      <Prose>{"Each bar is a "}<strong>{"span"}</strong>{": a named piece of work with a start and an end. The top bar is the gateway's span for the whole HTTP request, 2,446 ms. Every other span was started inside some earlier span, its "}<strong>{"parent"}</strong>{", and the tree lines show those links. The set of spans that share one request's identity is a "}<strong>{"trace"}</strong>{". Every span carries three identifiers: the trace ID, 16 random bytes written as 32 hexadecimal characters and shared by every span of the request; its own span ID, 8 bytes written as 16 characters; and its parent's span ID. Those lengths come from the W3C Trace Context standard, which section 5 uses to carry the identity between processes."}</Prose>

      <Prose>{"Read the bars from top to bottom. The router took 5 ms to pick a model. The gateway then called the model; that call is the first "}<em>{"chat assistant-small"}</em>{" span, and inside it the engine wrote its own spans. The request waited 180 ms in the engine's queue for a place in the running batch (hollow bar: nothing is computed while waiting), then spent 130 ms in "}<strong>{"prefill"}</strong>{", the forward pass over all 1,850 prompt tokens that ends by producing the first output token. "}<strong>{"Decode"}</strong>{" then produced the remaining tokens one step at a time. This first answer was a tool call, so the gateway ran "}<em>{"search_orders"}</em>{" (235 ms) and called the model again with the tool's result. The second call waited only 15 ms, prefilled for 80 ms and decoded 191 tokens; its tokens are what the user sees. An output filter checked the finished answer, and 640 ms after the response, an evaluation worker scored it."}</Prose>

      <Prose>{"Two latencies from "}<a href={lesson('inference-system-architecture-end-to-end') + '#2-time-one-request-ttft-and-tpot'}>{"Inference System Architecture"}</a>{" can now be read off the bars. The "}<strong>{"time to first token"}</strong>{" (TTFT) of a model call runs from the call's start to the end of its prefill. The "}<strong>{"time per output token"}</strong>{" (TPOT), also called inter-token latency (ITL), is the average gap between the tokens that follow the first. With "}<InlineMath>{"D"}</InlineMath>{" the call's duration, "}<InlineMath>{"N"}</InlineMath>{" its output tokens and "}<InlineMath>{"T_1"}</InlineMath>{" its TTFT, the OpenTelemetry GenAI metrics define it as"}</Prose>

      <MathBlock label="Time per output token">{"\\mathrm{TPOT}=\\frac{D-T_1}{N-1}."}</MathBlock>

      <Prose>{"For the first call, TTFT = 311 ms (180 ms queue + 130 ms prefill + 1 ms to reach the engine) and TPOT = (892 − 311)/40 = 14.5 ms. For the second, TTFT = 96 ms and TPOT = 6.0 ms. Neither is what the user felt. The user's first visible token arrived 1,242 ms after the request, because the whole first call and the tool ran before the answer began. An engine dashboard would report TTFTs of 311 and 96 ms for this request and look healthy; only the trace shows where the 1,242 ms went. This is the first rule of the lesson: say which clock a latency was measured on."}</Prose>

      <Prose>{"The programme below builds this trace with a tracer written from scratch: about forty lines that create IDs, link each span to its parent and pass the identity to the engine and to the evaluation queue. It prints every span, the two headers that crossed process boundaries, both calls' TTFT and TPOT, and one log line."}</Prose>

      <Program file="trace_request.py" />
      <Output file="trace_request.py.stdout.txt" />

      <Prose>{"Look at the parent column. Each child names its parent's "}<em>{"span"}</em>{" ID, never the trace ID; the trace ID is the same on every row. The log line at the bottom carries both the trace ID and the span ID of the call that wrote it, which is how a log store and a trace store are joined: given an alarming log line, its trace ID retrieves the whole request, and its span ID says which bar wrote it."}</Prose>
    </section>

    <section>
      <Alias id="2-core-intuition-four-pillars" />
      <H2>{"2. Where each signal comes from"}</H2>

      <Prose>{"The trace is one of four kinds of telemetry an LLM service emits. A "}<strong>{"metric"}</strong>{" is a number aggregated over time, such as a count of finished requests or a histogram of TTFTs, cheap enough to keep for every request. A "}<strong>{"log"}</strong>{" is one structured record per event. A "}<strong>{"span"}</strong>{" is one timed operation, and spans form traces. An "}<strong>{"evaluation score"}</strong>{" says how good an answer was, and it is the only one of the four that looks at quality. The drawing shows where each leaves the serving path."}</Prose>

      <ObsSignalMap />

      <Prose>{"Follow the solid path first: the client's request reaches the gateway, which authenticates it and chooses a model, then the engine, which queues, prefills and decodes; tokens stream back along the same path. Now the dashed lines. Every process writes its telemetry to memory and returns at once. Prometheus, the most common metrics system, "}<em>{"pulls"}</em>{": each process exposes a "}<Id>{"/metrics"}</Id>{" page of current counter and histogram values, and Prometheus reads it every few seconds. Logs go to a local buffer that a shipper drains. Spans are batched in memory and exported to a collector, which forwards them to a trace backend. A sample of finished requests is put on a queue for evaluation, scored by separate workers minutes later and joined to its trace by the trace ID."}</Prose>

      <Prose>{"Two rules follow from the picture. First, telemetry must never sit on the request path. If a request waited for a log write or a span export, an outage of the logging backend would become an outage of the assistant. Second, the four signals answer different questions and are joined by identity: a metric says "}<em>{"that"}</em>{" the p95 TTFT rose (the value 95% of requests stay under; section 4 shows how it is computed); the traces of slow requests say "}<em>{"where"}</em>{" the time went; the logs of those traces say "}<em>{"what"}</em>{" each tier decided; the evaluation scores say whether the answers got worse."}</Prose>

      <Prose>{"Metrics carry labels, such as the model name or the finish reason, and each distinct combination of label values is stored as its own time series. A label with few values (model, status code, finish reason) costs little. A label with a value per user, conversation or request would create millions of series, and query time and memory grow with them. Per-user and per-request detail belongs in logs and traces, which are stored per event and sampled; metrics stay low-cardinality."}</Prose>
    </section>

    <section>
      <Alias id="3-make-the-idea-precise" />
      <H2>{"3. The serving metrics that matter"}</H2>

      <Prose>{"With the request picture in place, the dashboard of an LLM service needs these quantities. Each one points at a different part of the trace."}</Prose>

      <Table label="Serving metrics for an LLM service" headers={['metric', 'kind', 'what it measures', 'how it is read']} rows={METRIC_ROWS} />

      <Prose>{"Most rows come straight from the trace. Two need more care."}</Prose>

      <Prose><strong>{"Goodput"}</strong>{" counts only the requests that met every latency target. DistServe (Zhong and colleagues, OSDI 2024) made it the measure of a serving system: the highest request rate that can be served while each request meets both a TTFT and a TPOT target. Throughput can rise while goodput falls, when a fuller batch serves more requests but makes each one too slow; goodput is the number to protect."}</Prose>

      <Prose><strong>{"Cost per request"}</strong>{" is a sum over the kinds of token a provider bills. With prompt caching there are four: uncached input "}<InlineMath>{"n_{\\text{in}}"}</InlineMath>{", input written to the cache "}<InlineMath>{"n_{\\text{w}}"}</InlineMath>{", input read from the cache "}<InlineMath>{"n_{\\text{r}}"}</InlineMath>{" and output "}<InlineMath>{"n_{\\text{out}}"}</InlineMath>{", each with its price per million tokens. A request costs "}<InlineMath>{"c"}</InlineMath>{" dollars, where"}</Prose>

      <MathBlock label="Cost of one request">{"\\begin{aligned}10^6\\,c={}&n_{\\text{in}}\\,p_{\\text{in}}\\\\&+n_{\\text{w}}\\,p_{\\text{w}}\\\\&+n_{\\text{r}}\\,p_{\\text{r}}\\\\&+n_{\\text{out}}\\,p_{\\text{out}}.\\end{aligned}"}</MathBlock>

      <Prose>{"Anthropic's pricing page (read 9 December 2026) lists Claude Sonnet 4.6 at $3 per million input tokens and $15 per million output tokens; a five-minute cache write costs 1.25 times the input price ($3.75) and a cache read 0.1 times ($0.30). A write therefore costs "}<em>{"more"}</em>{" than uncached input, which a formula with only a cached-input discount misses. Other providers price caching differently, so take the prices from your provider's current page. Check, too, how token counts are reported: the OpenTelemetry attribute "}<Id>{"gen_ai.usage.input_tokens"}</Id>{" includes cached tokens, with cache reads reported as a subset, while some provider APIs report cached tokens in separate fields beside an uncached count. Adding the fields the wrong way bills cached tokens twice."}</Prose>

      <Prose>{"The programme below simulates ten minutes of traffic at about four requests a second and computes every row of the table from per-request records, the way a dashboard would."}</Prose>

      <Program file="serving_metrics.py" />
      <Output file="serving_metrics.py.stdout.txt" />

      <Prose>{"Read the output in the order of the table. TTFT is computed over successful requests only: the 26 requests rejected with status 429 by the rate limiter returned instantly and have no first token, and averaging them in would make the service look faster exactly when it is overloaded. The 8 server errors give an error rate of 0.0034. The p95 TTFT, 0.904 s, is close to a 1 s target, and the p95 TPOT, 52.1 ms, is just over a 50 ms one; goodput counts the 2,146 requests that met both, 0.932 of the successful ones. Among finish reasons, 1.7% of answers stopped at the length limit and 0.9% were cut by the content filter. A rising "}<Id>{"length"}</Id>{" share usually means answers are getting longer, which is what the opening's customers described. The first request wrote the 1,200-token system prompt to the cache: 154 × $3 + 1,200 × $3.75 + 209 × $15, divided by a million, is $0.00810. Over the window, caching cut the bill from $25.76 to $19.82."}</Prose>

      <H3>{"Which part of the trace a regression points at"}</H3>
      <Prose>{"TTFT and TPOT separate the two phases, and the split usually names the cause. A TTFT rise with flat TPOT after a traffic increase is queue wait: requests are waiting for batch slots, so the queue-depth gauge rises with it, and the remedy is capacity or admission control ("}<a href={lesson('autoscaling-gpu-resource-management')}>{"Autoscaling"}</a>{", "}<a href={lesson('rate-limiting-quota-management-fairness')}>{"Rate Limiting"}</a>{"). A TTFT rise with flat queue depth after a prompt-template change is prefill: every request now carries more prompt tokens, which the input-token counter shows. A TPOT rise is decode, and its usual causes are a fuller batch or longer contexts, since every decode step reads every running request's KV cache; check batch size and context lengths before suspecting the hardware, and only then GPU clocks and temperatures."}</Prose>

      <Prose>{"KV-cache use belongs beside queue depth. vLLM exports it as "}<Id>{"vllm:kv_cache_usage_perc"}</Id>{", the fraction of KV blocks in use, beside "}<Id>{"vllm:num_requests_waiting"}</Id>{" and histograms such as "}<Id>{"vllm:time_to_first_token_seconds"}</Id>{" and "}<Id>{"vllm:inter_token_latency_seconds"}</Id>{". When the blocks run out, vLLM does not degrade answers or drop context: it "}<strong>{"preempts"}</strong>{" a running request, frees its blocks and later restarts its prefill. The answer is the same, but the preempted request pays its prefill twice, so a KV cache near full shows up as TTFT and end-to-end latency, not as worse quality. "}<a href={lesson('kv-cache-memory-management')}>{"KV Cache & Memory Management"}</a>{" covers the block accounting."}</Prose>
    </section>

    <section>
      <H2>{"4. Percentiles from histograms"}</H2>

      <Prose>{"Latency is reported as percentiles because its distribution has a long tail. In the window above, the mean TTFT of a short chat question and a 20,000-token document are averaged into a number that describes neither request; the p95, the value 95% of requests stay under, says what the slow twentieth experienced. But a service handling millions of requests cannot keep every latency to sort. A "}<strong>{"histogram"}</strong>{" keeps only counts: for each upper bound "}<InlineMath>{"u"}</InlineMath>{", the number "}<InlineMath>{"C(u)"}</InlineMath>{" of observations at or below it. Prometheus calls the bound "}<Id>{"le"}</Id>{" (less than or equal), so the counts are cumulative, and the last bucket's bound is "}<Id>{"+Inf"}</Id>{"."}</Prose>

      <Prose>{"To estimate the "}<InlineMath>{"q"}</InlineMath>{"-quantile of "}<InlineMath>{"N"}</InlineMath>{" observations, find the first bound whose count reaches the rank "}<InlineMath>{"qN"}</InlineMath>{". That bound "}<InlineMath>{"u"}</InlineMath>{" and the previous one "}<InlineMath>{"\\ell"}</InlineMath>{" enclose the answer, and Prometheus's "}<Id>{"histogram_quantile"}</Id>{" assumes the observations inside the bucket are spread evenly, so it interpolates on a straight line. The share of the way through the bucket at which the rank falls is"}</Prose>

      <MathBlock label="Position of the rank inside its bucket">{"f=\\frac{qN-C(\\ell)}{C(u)-C(\\ell)},"}</MathBlock>

      <Prose>{"and the estimate lies the same share of the way from "}<InlineMath>{"\\ell"}</InlineMath>{" to "}<InlineMath>{"u"}</InlineMath>{":"}</Prose>

      <MathBlock label="Quantile estimated from a histogram bucket">{"\\hat{x}_q=\\ell+(u-\\ell)\\,f."}</MathBlock>

      <Prose>{"The first bucket's lower edge is taken as 0, and if the rank falls in the +Inf bucket the function returns the highest finite bound, since there is no upper edge to interpolate towards. The lab asks how far this estimate is from the true percentile, and what decides the gap. Its 2,000 TTFTs come from "}<Id>{"latency_histogram.py"}</Id>{". The cyan line counts every sample, the exact cumulative distribution; the amber line joins the bucket counts with straight segments, which is exactly the interpolation above. Where the white rank line crosses each, read off the exact and estimated percentile."}</Prose>

      <ObsHistogramLab />

      <Prose>{"With the OpenTelemetry GenAI layout, the p95 estimate is 0.855 s against an exact 0.726 s, 18% too high. The rank falls in the bucket from 0.5 to 1 s, where the real latencies crowd towards the bottom, and the straight line spreads them evenly. Switch to the client default: it has bounds at 0.75 and 1 s, and the error drops to about 1%. Switch to p99: both general-purpose layouts put the rank in a bucket from 1 to 2.5 s and estimate 1.841 s against an exact 1.241 s. The layout fitted to this service, with bounds every 0.1 s up to 1 s and then 1.25 and 1.5 s, gets the p99 right to the millisecond and the p95 within 9 ms. Now reduce the samples: with 50 requests the exact percentile itself jumps from sample to sample, and no bucket layout can make a percentile of a handful of requests stable."}</Prose>

      <Prose>{"So bucket boundaries decide accuracy, and they must be chosen before the data arrive: Prometheus's histogram documentation gives the same example, a true p95 near 220 ms estimated as 295 ms from a 200–300 ms bucket. Put bounds densely where the service's latencies live and one exactly at every latency target. The readout's last sentence needs no interpolation at all: the share of requests within 1 s is the "}<Id>{"le=\"1.0\""}</Id>{" count divided by the total, exact whenever a bound sits at 1 s, and section 10 alerts on precisely that ratio. Defaults are a starting point: the OpenTelemetry GenAI conventions recommend TTFT boundaries from 1 ms to 10 s (0.001, 0.0025, 0.005, … 2.5, 5, 10), spaced for every service at once and therefore coarse for any one of them."}</Prose>

      <H3>{"Never average percentiles"}</H3>
      <Prose>{"A dashboard that shows one p95 per replica invites a fleet figure made by averaging them. The programme's last block tries it with two replicas behind one load balancer."}</Prose>

      <Table label="p95 TTFT of two replicas and of the fleet" headers={['', 'requests', 'p95 TTFT']} rows={[
        ['quiet replica', '1,500', '0.708 s'],
        ['busy replica', '500', '2.394 s'],
        ['average of the two p95s', '', '1.551 s'],
        ['p95 of all 2,000 requests', '2,000', '1.270 s'],
        ['from the summed bucket counts', '2,000', '1.304 s'],
      ]} />

      <Prose>{"The average, 1.551 s, is not the 95th percentile of anything: only 3.4% of all requests were slower than it, not 5%. It ignores that the busy replica served a quarter of the traffic, and a percentile is not linear in its inputs, so no weighting of the two numbers recovers the fleet's. Here the average is too high; with other traffic splits it is too low. The correct route is to add the replicas' bucket counts, bound by bound, and estimate once from the sum, which gives 1.304 s against a true 1.270 s. In PromQL that is "}<Id>{"histogram_quantile(0.95, sum by (le) (rate(…_bucket[5m])))"}</Id>{": sum first, then estimate. This is why Prometheus's "}<em>{"summary"}</em>{" type, which computes quantiles inside each process, cannot be aggregated across replicas, and histograms can."}</Prose>

      <Prose>{"Fixed buckets are not the only answer. Streaming sketches such as HDR histograms and t-digests choose their resolution automatically (HDR histograms bound the relative error, t-digests bound the error in rank) and can also be merged; Prometheus's native histograms use exponentially spaced buckets for the same reason. All of them are estimates with a known error, not exact percentiles."}</Prose>

      <Program file="latency_histogram.py" />
      <Output file="latency_histogram.py.stdout.txt" />

      <Prose>{"In a service, the ordinary library does the bucketing. The bridge below records the same 2,000 TTFTs with the "}<Id>{"prometheus_client"}</Id>{" library, using the fitted layout as explicit buckets, plus a counter of output tokens, a counter of finished requests labelled by finish reason and a queue-depth gauge. "}<Id>{"Histogram.observe"}</Id>{" adds one to the bucket the value falls in; when the page is scraped, the library adds the buckets up into the cumulative "}<Id>{"le"}</Id>{" counts that "}<Id>{"bucket_counts"}</Id>{" computes. The file was written from the library's documentation and not run here; install "}<Id>{"prometheus_client"}</Id>{" and run it to compare. Its output is the exposition page at "}<Id>{"localhost:8000/metrics"}</Id>{", whose "}<Id>{"_bucket"}</Id>{" lines should match the counts printed above."}</Prose>

      <Program file="prometheus_bridge.py" />
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{"5. Carrying a trace across processes"}</H2>

      <Prose>{"The trace in section 1 crossed three process boundaries: gateway to engine, twice, and gateway to evaluation worker through a queue. A span ID is meaningless in another process unless it travels with the work. The W3C Trace Context standard (a W3C Recommendation, current revision of 23 November 2021) defines a "}<Id>{"traceparent"}</Id>{" header of four dash-separated fields: a version ("}<Id>{"00"}</Id>{"), the 32-character trace ID, the 16-character ID of the span that made the call, and two hexadecimal flag characters whose lowest bit says whether the caller sampled the trace. The header sent to the engine for the second call was"}</Prose>

      <p className="obs-id obs-hex">{"00-f38b2ffc80a4df5a51c9bc701e7ea419-c6cd75e9bb049a79-01"}</p>

      <Prose>{"The engine reads it, starts its spans with trace ID "}<Id>{"f38b2ffc…"}</Id>{" and parent "}<Id>{"c6cd75e9…"}</Id>{", the gateway's call span, and the trace stays whole. Over HTTP, instrumentation libraries inject and extract this header automatically. Across a message queue, a webhook or a background job nothing does it for you: the producer must put the "}<Id>{"traceparent"}</Id>{" in the message, as "}<Id>{"trace_request.py"}</Id>{" does for the evaluation queue, and the consumer must start its span from it. Forget either step and the consumer's spans begin a new trace, which is why an evaluation score so often cannot be found from the request it judged."}</Prose>

      <H3>{"The OpenTelemetry GenAI conventions"}</H3>
      <Prose>{"OpenTelemetry is the vendor-neutral standard for producing traces, metrics and logs, and its GenAI semantic conventions name the attributes of model calls so that any backend can read them. Their status matters before you depend on them. As read on 9 December 2026, the conventions have moved from the main semantic-conventions specification to a separate repository, "}<Id>{"open-telemetry/semantic-conventions-genai"}</Id>{", and every GenAI document there is marked "}<strong>{"Development"}</strong>{": names can still change between releases, and instrumentation libraries may emit older names. An inference span is named "}<Id>{"{gen_ai.operation.name} {gen_ai.request.model}"}</Id>{", such as "}<Id>{"chat assistant-small"}</Id>{" in section 1, and is a client span. Its main attributes are these."}</Prose>

      <Table label="OpenTelemetry GenAI client inference span attributes" headers={['attribute', 'requirement', 'note']} rows={OTEL_ROWS} />

      <Prose>{"Message content ("}<Id>{"gen_ai.input.messages"}</Id>{", "}<Id>{"gen_ai.output.messages"}</Id>{", "}<Id>{"gen_ai.system_instructions"}</Id>{") is opt-in: the conventions call it sensitive and often large, and say instrumentations should not capture it by default. Streaming calls may also record "}<Id>{"gen_ai.response.time_to_first_chunk"}</Id>{", measured from the start of the whole operation, retries included. On the engine side the conventions define histograms "}<Id>{"gen_ai.server.time_to_first_token"}</Id>{" (it "}<em>{"includes queue time and the prefill phase"}</em>{") and "}<Id>{"gen_ai.server.time_per_output_token"}</Id>{", computed with the TPOT formula of section 1."}</Prose>

      <Prose>{"The bridge below builds the same trace with the OpenTelemetry Python SDK. The SDK creates the IDs; "}<Id>{"propagate.inject"}</Id>{" writes the "}<Id>{"traceparent"}</Id>{" into a dictionary of headers and "}<Id>{"propagate.extract"}</Id>{" reads it back, for the HTTP call and for the queue message alike. It was written from the SDK's documentation and not run here; install "}<Id>{"opentelemetry-sdk"}</Id>{" and run it to compare: the console exporter prints each span with a 32-character trace ID shared by all of them and each child's "}<Id>{"parent_id"}</Id>{" equal to its parent's span ID, as in "}<Id>{"trace_request.py"}</Id>{"'s table."}</Prose>

      <Program file="otel_bridge.py" />

      <Prose>{"LLM-specific tracing products store these spans together with prompts, evaluation scores and datasets. Several accept OpenTelemetry data directly; LangSmith, for example, documents tracing through OpenTelemetry. Instrumenting to the open conventions keeps the choice of backend a configuration decision."}</Prose>
    </section>

    <section>
      <Alias id="8-scaling-considerations" />
      <H2>{"6. Keeping traces affordable: sampling"}</H2>

      <Prose>{"Traces are the most expensive signal. At 1,000 requests a second a service starts 86.4 million traces a day; at six spans per trace that is 518.4 million spans, and at 500 bytes per span about 259 GB a day. Most of those traces show a healthy request nobody will look at. "}<strong>{"Sampling"}</strong>{" keeps a share of them, and when the decision is made decides what you can still investigate."}</Prose>

      <Prose><strong>{"Head sampling"}</strong>{" decides when the trace starts, before anything is known about the request: keep it if its trace ID falls below the sampling rate. Because the rule depends only on the ID, every service that sees the ID reaches the same decision, and the sampled flag in "}<Id>{"traceparent"}</Id>{" passes it along. "}<strong>{"Tail sampling"}</strong>{" waits until the trace has ended and then applies rules: keep every trace with an error, every trace slower than a threshold, and a share of the rest. The lab asks what each keeps of the traces you will actually need. Its 400 dots are the first 400 traces of a simulated stream; filled dots are kept."}</Prose>

      <ObsSamplingLab />

      <Prose>{"At 5% head sampling, about one dot in twenty is kept whatever its colour: most errors and slow requests are thrown away with the healthy ones, which is exactly backwards for debugging. Switch to tail sampling: every rose and amber dot is kept, and the 5% applies only to the rest. On the full stream the tail policy with 1% of the rest keeps 5.6% of traces, all 1,175 errors and all 8,033 slow ones, for 14.4 GB a day at 1,000 requests a second; head sampling at 10% stores more, 25.9 GB, yet keeps only 129 of the errors. Move the rate to 0: head sampling keeps nothing, tail sampling still keeps the traces that matter."}</Prose>

      <Program file="sampling.py" />
      <Output file="sampling.py.stdout.txt" />

      <Prose>{"Tail sampling has a price. Every span of a trace must reach the same place before the decision, so the spans are buffered. In the OpenTelemetry Collector's tail-sampling processor (status Beta) the buffer lasts "}<Id>{"decision_wait"}</Id>{", 30 seconds by default, and all spans of one trace must arrive at the same collector instance; with several collectors, a first layer routes spans by trace ID using the load-balancing exporter. The configuration below keeps errors, traces slower than 8 s and 1% of the rest. It was written from the processor's documentation and not run here."}</Prose>

      <Program file="configs/collector-tail-sampling.yaml" language="yaml" />

      <Prose>{"Metrics are not sampled: counters and histograms are cheap enough to update for every request, which is why the dashboard's rates and percentiles come from metrics and the traces explain individual requests."}</Prose>
    </section>

    <section>
      <H2>{"7. Logging prompts and answers safely"}</H2>

      <Prose>{"Logs need two levels. The metadata record (model, token counts, TTFT, finish reason, trace and span IDs) is small, contains no user text, and can be written for every request. The prompt and the answer are what an engineer most wants when an answer goes wrong, and they are also the most sensitive and the largest data the service handles: they contain names, email addresses, card numbers, health details and pasted credentials. Four rules keep content logging useful and safe."}</Prose>

      <ul>
        <li><strong>{"Sample the content, not the metadata."}</strong>{" Store text for a small share of requests, chosen from the trace ID by the same rule as trace sampling, so that a request with stored text also has a stored trace."}</li>
        <li><strong>{"Redact before writing."}</strong>{" Remove personal data in the process that writes the log, before it reaches disk or a shipper. Redacting later, in the log store, means the raw text existed in every buffer, replica and backup on the way."}</li>
        <li><strong>{"Cap the size."}</strong>{" Truncate each text field (here at 2,048 characters) and say so in the record, so that one pasted document cannot fill the store."}</li>
        <li><strong>{"Limit retention and access."}</strong>{" Keep content logs for days, not months, readable by a named group, with every read audited."}</li>
      </ul>

      <Prose>{"The programme applies these rules to three requests. Its redactor uses regular expressions for email addresses, phone numbers, API-key-like strings and card numbers, accepting a card number only if it passes the Luhn checksum that real card numbers satisfy."}</Prose>

      <Program file="safe_logging.py" />
      <Output file="safe_logging.py.stdout.txt" />

      <Prose>{"The first request was sampled, and its card number and email address were replaced before the record was written. The second was not sampled, so only its metadata was logged. The third shows the limits of patterns. Its key and phone number were caught, but the order number "}<em>{"1234 5678 9012 3456"}</em>{" fails the Luhn check, so it is not treated as a card, and the phone pattern then removed it anyway: the log has lost a harmless order number. Patterns both miss real personal data (a name, an address, a diagnosis) and remove useful text. Production redaction combines patterns with trained entity detectors and is tested on labelled examples, as "}<a href={lesson('guardrails-input-output-filtering-safety-layers')}>{"Guardrails"}</a>{" teaches; the redactor here is a placeholder that shows where redaction sits, not how to build a complete one."}</Prose>

      <Prose>{"Volume is easy to estimate and easy to get wrong by a factor of ten. At 200 requests a second, 2% sampled, 2,000 bytes per record and 86,400 seconds a day, content logs are 0.69 GB a day. At 500 requests a second, 20% sampled and 8,000 bytes per record they are 69 GB a day, a hundred times more, from three settings that each looked reasonable."}</Prose>
    </section>

    <section>
      <Alias id="6-visual-quality-scores-and-drift-over-time" />
      <H2>{"8. Measuring answer quality"}</H2>

      <Prose>{"Everything so far would show a healthy service while the assistant confidently gave wrong refund rules. A language model fails without an error: the request succeeds, the tokens stream, and the answer is fluent and wrong. Quality has to be measured by scoring answers, and there are three kinds of scorer."}</Prose>

      <ul>
        <li><strong>{"Rule checks"}</strong>{": the answer parses as JSON, cites a document that exists, stays under a length, avoids forbidden phrases. They are cheap, exact and narrow, and can run on every request."}</li>
        <li><strong>{"A judge model"}</strong>{": a second model grades the answer against a written rubric. It reads meaning, needs no labels and scales, but it is itself a model, with biases (towards longer answers, towards its own style) and a version that can change."}</li>
        <li><strong>{"Human labels"}</strong>{": the reference for everything else, too slow and expensive for live traffic, used to calibrate the other two."}</li>
      </ul>

      <Prose>{"Online evaluation scores a sample of live traffic asynchronously, from the evaluation queue of section 2; offline evaluation replays a fixed set of requests against each new model or prompt before release. Both produce a pass rate from a finite sample, so both need an error bar. If "}<InlineMath>{"k"}</InlineMath>{" of "}<InlineMath>{"n"}</InlineMath>{" graded answers pass, the pass rate "}<InlineMath>{"\\hat{p}=k/n"}</InlineMath>{" has a standard error of about "}<InlineMath>{"\\sqrt{\\hat{p}(1-\\hat{p})/n}"}</InlineMath>{"; the Wilson interval used below is the version that behaves well for small "}<InlineMath>{"n"}</InlineMath>{" and rates near 0 or 1. The drawing grades two models whose true pass rates are 0.82 and 0.78."}</Prose>

      <ObsEvalIntervals />

      <Prose>{"With ten answers each, the two models scored the same, 8 of 10, and the interval for each runs from 0.49 to 0.94. A team that compared these two numbers would conclude nothing, correctly, or would conclude something from a lucky draw, wrongly. With 1,000 answers each, the intervals are about five points wide and the four-point gap begins to show. The programme also computes how many graded answers a comparison needs: 1,566 per model to detect 0.82 against 0.78 with a standard test at 5% significance and 80% power, and 6,036 for a two-point gap. Sample sizes of this order are why online evaluation is sampled per slice of traffic (task type, language, customer tier) rather than uniformly: a slice that is 3% of traffic gets 3% of a uniform sample, too few to see it fail."}</Prose>

      <Program file="eval_uncertainty.py" />
      <Output file="eval_uncertainty.py.stdout.txt" />

      <Prose>{"Judges cost money and time. At 200 requests a second, judging 5% of answers at $0.003 per judgement is $0.03 a second, $108 an hour; judging half of them is $1,080 an hour. Run the judge off the request path, sample by slice, and spend more judgements where the error bars are widest."}</Prose>

      <Prose>{"The scorers drift too. When the judge model is upgraded, or the rubric is edited, scores can move although the answers did not. Keep a fixed reference set of answers with human labels, rescore it with the current judge whenever the judge changes and on a schedule, and treat a change in agreement with the human labels as a change of instrument, not of quality. Version the judge and rubric with every score, as you would the model being judged."}</Prose>
    </section>

    <section>
      <H2>{"9. Detecting drift"}</H2>

      <Prose>{"Graded scores are slow and sampled. Cheaper signals can say sooner that something changed: the distribution of answer lengths, of refusal flags, of finish reasons, of prompt topics or of prompt embeddings. "}<strong>{"Drift detection"}</strong>{" compares today's distribution of such a signal with a baseline period and raises an alarm when they differ by more than chance would explain. The opening's complaint, rambling answers, is a change in answer length."}</Prose>

      <Prose>{"Bin both samples on the same edges, here 50-token bins up to 1,000 tokens and one bin for longer answers, and let "}<InlineMath>{"p_i"}</InlineMath>{" and "}<InlineMath>{"q_i"}</InlineMath>{" be the baseline's and today's share in bin "}<InlineMath>{"i"}</InlineMath>{". The Kullback–Leibler (KL) divergence of today from the baseline is"}</Prose>

      <MathBlock label="KL divergence of today from the baseline">{"\\begin{aligned}&D(q\\,\\|\\,p)\\\\&\\quad=\\sum_i q_i\\ln\\frac{q_i}{p_i}.\\end{aligned}"}</MathBlock>

      <Prose>{"It is zero when the two agree and grows as they separate. But it has a trap: if today has answers in a bin where the baseline has none, "}<InlineMath>{"p_i=0"}</InlineMath>{" and the term is infinite. Long-tailed signals such as answer length always have empty bins in the baseline's tail. Adding a tiny "}<InlineMath>{"\\varepsilon"}</InlineMath>{" to the empty bins without renormalising does not fix it; the result then depends on the arbitrary "}<InlineMath>{"\\varepsilon"}</InlineMath>{". The sound fix is "}<strong>{"smoothing"}</strong>{": add a pseudo-count "}<InlineMath>{"\\alpha"}</InlineMath>{" to every bin of both histograms and renormalise, so every share is positive and each still sums to 1. The measure used below is the "}<strong>{"population stability index"}</strong>{", the symmetric version. Give each bin the term"}</Prose>

      <MathBlock label="One bin's term of the population stability index">{"t_i=(q_i-p_i)\\ln\\frac{q_i}{p_i},"}</MathBlock>

      <Prose>{"and add the terms:"}</Prose>

      <MathBlock label="Population stability index">{"\\mathrm{PSI}=\\sum_i t_i."}</MathBlock>

      <Prose>{"Writing the logarithm as "}<InlineMath>{"\\ln q_i-\\ln p_i"}</InlineMath>{" and expanding shows that PSI is the divergence in both directions added together:"}</Prose>

      <MathBlock label="PSI as two KL divergences">{"\\begin{aligned}\\mathrm{PSI}={}&D(q\\,\\|\\,p)\\\\&+D(p\\,\\|\\,q).\\end{aligned}"}</MathBlock>

      <Prose>{"Every term is non-negative, because "}<InlineMath>{"q_i-p_i"}</InlineMath>{" and "}<InlineMath>{"\\ln(q_i/p_i)"}</InlineMath>{" always have the same sign, so each bin's contribution can be drawn as a bar. The lab asks how large a change must be before PSI separates it from chance, and what smoothing changes. Its baseline is one week of 1,000 answer lengths; today's 500 answers come from the same distribution, and the slider stretches every one of them by a factor."}</Prose>

      <ObsDriftLab />

      <Prose>{"At the starting factor of 1.20, today's amber bars sit to the right of the blue outlines, the largest contribution bars are in the 50–150-token bins that the shortest answers moved out of, and PSI with "}<InlineMath>{"\\alpha=0.5"}</InlineMath>{" is 0.1733, well above its threshold. Set the factor to 1.00: PSI falls to 0.0452, below the threshold although it is not zero, because two finite samples of the same distribution never match exactly. That chance level is why the threshold cannot be taken from a rule of thumb. It was set on this service's own data: "}<Id>{"drift.py"}</Id>{" drew 300 more days of 500 answers from the baseline's distribution, computed PSI for each, and took the 99th percentile, 0.0939 for "}<InlineMath>{"\\alpha=0.5"}</InlineMath>{". A day without drift therefore alarms about once in a hundred days. Change "}<InlineMath>{"\\alpha"}</InlineMath>{" and both PSI and its threshold move, because smoothing changes the measure; a threshold is valid only for the estimator it was calibrated with."}</Prose>

      <Prose>{"The rose zeros mark the baseline's empty bins. Push the factor to 1.2 or more and today's longest answers land in them; the readout's unsmoothed KL then gives 0.1290 or 0.2119 at a factor of 1.20 depending only on whether "}<InlineMath>{"\\varepsilon"}</InlineMath>{" is "}<InlineMath>{"10^{-6}"}</InlineMath>{" or "}<InlineMath>{"10^{-12}"}</InlineMath>{", a difference that has nothing to do with the data."}</Prose>

      <Program file="drift.py" />
      <Output file="drift.py.stdout.txt" />

      <Prose>{"The fourteen-day run at the end shows the detector at work. On days 1 to 10 PSI stays between 0.027 and 0.073. On day 11 a prompt change makes answers 30% longer and PSI jumps to 0.2816, and the alarm holds every day after. A drift alarm says that something changed, not whether it is bad: longer answers might be better ones. It is a prompt to look at the traces and graded samples of the changed days, joined by trace ID."}</Prose>
    </section>

    <section>
      <H2>{"10. Alerting on burn rates"}</H2>

      <Prose>{"Dashboards are read when someone looks; alerts decide when someone must look. An alert on a raw threshold, such as \"p95 TTFT above 1 s for five minutes\", pages on harmless blips and misses slow leaks. The established alternative states a target and alerts on how fast it is being missed. This lesson needs only three definitions from site reliability engineering."}</Prose>

      <ul>
        <li><strong>{"SLI"}</strong>{" (service level indicator): the share of good requests. Here a request is good if it succeeded and its TTFT was at most 1 s, read exactly from the "}<Id>{"le=\"1.0\""}</Id>{" bucket of section 4."}</li>
        <li><strong>{"SLO"}</strong>{" (objective): the target for the SLI over a period, here 99% of requests over 30 days."}</li>
        <li><strong>{"Error budget"}</strong>{": the 1% of requests allowed to be bad. At 1,000 requests a minute, 30 days hold 43.2 million requests, so the budget is 432,000 bad requests."}</li>
      </ul>

      <Prose>{"Let "}<InlineMath>{"s_w"}</InlineMath>{" be the bad share over a window of length "}<InlineMath>{"w"}</InlineMath>{". The "}<strong>{"burn rate"}</strong>{" over that window divides it by the budget share:"}</Prose>

      <MathBlock label="Burn rate">{"b_w=\\frac{s_w}{1-\\mathrm{SLO}}."}</MathBlock>

      <Prose>{"Burning at "}<InlineMath>{"b_w"}</InlineMath>{" for the whole window uses a share of the 30-day budget"}</Prose>

      <MathBlock label="Budget used in one window">{"u_w=b_w\\,\\frac{w}{30\\ \\mathrm{days}}."}</MathBlock>

      <Prose>{"At burn rate 1 the budget lasts exactly 30 days. The Google SRE Workbook's chapter on alerting on SLOs recommends three rules for a 30-day objective. Page when the one-hour burn rate exceeds 14.4, which is 2% of the budget in an hour (0.02 × 720 hours / 1 hour = 14.4); page when the six-hour rate exceeds 6, 5% of the budget in six hours; open a ticket when the three-day rate exceeds 1, 10% in three days. Each rule also requires a short window, one twelfth of the long one (5 minutes, 30 minutes, 6 hours), to be above the same rate, so that an alert stops soon after the problem does instead of firing for the rest of the hour. The lab asks which rule catches which incident, and how quickly. Traffic is a steady 1,000 requests a minute with 0.2% bad (burn rate 0.2), and one incident starts 10 hours in."}</Prose>

      <ObsBurnLab />

      <Prose>{"The starting incident, 10% bad for six hours (burn rate 10), never trips the fast page, because 10 is below 14.4; the six-hour rate climbs past 6 and pages 213 minutes in, and the ticket rule fires too. By then the incident has used 8.33% of the month's budget. Now make the incident severe and short: 100% bad for 10 minutes pages after 8 minutes and clears 4 minutes after it ends, having used 2.31% of the budget; no other rule fires, and none should. Make it mild and long, 2% bad for two days: no page fires, and the ticket arrives after about 32 hours, when 8.9% of the budget has gone; the whole incident uses 13.3%. Each rule covers a different speed of failure, which is why there are three."}</Prose>

      <Program file="burn_rate.py" />
      <Output file="burn_rate.py.stdout.txt" />

      <Prose>{"In Prometheus the rules are a few lines each. The bad share over a window is one minus the "}<Id>{"le=\"1.0\""}</Id>{" bucket's rate divided by the rate of all finished requests (failed requests never reach the histogram, so they count as bad); each alert compares a long and a short window with the same burn rate. The file uses the metric names of "}<Id>{"prometheus_bridge.py"}</Id>{" and was written from the Prometheus documentation and the SRE Workbook, not run here."}</Prose>

      <Program file="configs/ttft-slo-rules.yaml" language="yaml" />

      <Prose>{"Two cautions. Burn rates are noisy at low traffic: with ten requests an hour, one slow request is a 10% bad share and a burn rate of 10, and the Workbook suggests synthetic traffic, combining services or a looser objective in that case. And alert on symptoms users feel, such as this SLI, an error-rate SLI and a quality SLI from graded samples; queue depth, KV-cache use and drift alarms are causes to look at once paged, kept on dashboards rather than paging on their own."}</Prose>
    </section>

    <section>
      <Alias id="9-failure-modes" />
      <H2>{"11. How monitoring fails"}</H2>

      <Prose>{"Each failure below has appeared in a section above; here they are seen from the incident side."}</Prose>
      <ul>
        <li><strong>{"Silent quality drift."}</strong>{" Answers get worse after a model, prompt or traffic change while every latency and error metric stays green, and users notice first. Score a sample of live traffic continuously (section 8), gate releases on an offline evaluation set, and watch cheap drift signals in between (section 9)."}</li>
        <li><strong>{"Sampling bias in evaluation."}</strong>{" A uniform sample is dominated by the commonest requests; a slice that is 3% of traffic is barely measured. Sample per slice and report each slice with its interval."}</li>
        <li><strong>{"Personal data in logs."}</strong>{" Content logged before redaction, or kept for months, is a breach waiting for a misconfigured export. Redact in the writing process, cap, retain briefly and audit access (section 7)."}</li>
        <li><strong>{"Broken traces at asynchronous boundaries."}</strong>{" A queue, webhook or background job that does not carry the "}<Id>{"traceparent"}</Id>{" starts a new trace, and the evaluation of a request can no longer be found from it (section 5)."}</li>
        <li><strong>{"Telemetry cost blow-up."}</strong>{" Content logging at 20% of 500 requests a second with 8 KB records is 69 GB a day; keeping every trace at 1,000 requests a second is 259 GB. Budget volume from the arithmetic before turning a setting up (sections 6 and 7)."}</li>
        <li><strong>{"Cardinality explosion."}</strong>{" A user or request ID as a metric label creates a time series per user. Keep metric labels low-cardinality and put identities in logs and traces (section 2)."}</li>
        <li><strong>{"Monitoring on the critical path."}</strong>{" A synchronous log write or span export turns a telemetry outage into a service outage. Every signal leaves through an in-memory buffer (section 2)."}</li>
        <li><strong>{"Stale dashboards and wrong aggregates."}</strong>{" A dashboard built for one model reads wrongly after the next: different latency buckets, new finish reasons, a percentile averaged across replicas. Review dashboards and bucket layouts with every model, prompt or routing change, and aggregate histograms, never percentiles (section 4)."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-exercises" />
      <H2>{"12. Practice"}</H2>

      <Prose>{"Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution."}</Prose>

      <section className="obs-practice" data-lesson-exercise>
        <H3>{"1. Percentiles from a scrape"}</H3>
        <Prose>{"An embedding service's request-duration histogram reports these cumulative counts after one hour: "}<Id>{"le=\"0.25\""}</Id>{" 310, "}<Id>{"le=\"0.5\""}</Id>{" 702, "}<Id>{"le=\"1.0\""}</Id>{" 935, "}<Id>{"le=\"2.5\""}</Id>{" 994, "}<Id>{"le=\"+Inf\""}</Id>{" 1,000. Estimate p50, p95 and p99 as Prometheus would. What share of requests finished within 1 s, and how exact is that share? Which of your three estimates do you trust least, and what would you change?"}</Prose>
        <details><summary>Hint</summary><Prose>{"For each quantile, find the first bound whose count reaches qN, then interpolate between that bound and the previous one using the counts at both."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"p50: rank 500 lies between 310 (0.25 s) and 702 (0.5 s), so "}<InlineMath>{"0.25+0.25\\times(500-310)/392=0.371"}</InlineMath>{" s. p95: rank 950 lies between 935 (1.0 s) and 994 (2.5 s), so "}<InlineMath>{"1.0+1.5\\times 15/59=1.381"}</InlineMath>{" s. p99: rank 990, "}<InlineMath>{"1.0+1.5\\times 55/59=2.398"}</InlineMath>{" s. The share within 1 s is 935/1,000 = 0.935, exact, because a bound sits at 1.0 and no interpolation is needed. The p99 is least trustworthy: it lies in a bucket 1.5 s wide that holds only 59 requests, and the estimate assumes they are spread evenly across it, while latencies usually crowd towards the bottom of such a bucket. Add bounds between 1 and 2.5 s (for example 1.25, 1.5 and 2.0) if the p99 matters, and keep the bound at every latency target."}</Prose></details>
      </section>

      <section className="obs-practice" data-lesson-exercise>
        <H3>{"2. Two replicas, one fleet"}</H3>
        <Prose>{"Two replicas of a reranking model report histograms with bounds 0.5, 1 and 2 s. Replica 1 has cumulative counts 800, 950, 990, 1,000; replica 2 has 100, 300, 380, 400. Estimate each replica's p95, their average, and the fleet's p95 from summed counts. Which number belongs on the fleet dashboard, and why is the average not it?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Summing histograms means adding the counts at each bound. The fleet's rank for p95 is 0.95 × 1,400."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Replica 1: rank 950 reaches the 1 s bucket exactly, "}<InlineMath>{"0.5+0.5\\times 150/150=1.0"}</InlineMath>{" s. Replica 2: rank 380 is reached at 2 s, "}<InlineMath>{"1+1\\times 80/80=2.0"}</InlineMath>{" s. Average: 1.5 s. Summed counts: 900, 1,250, 1,370, 1,400; rank 1,330 lies between 1,250 (1 s) and 1,370 (2 s), so "}<InlineMath>{"1+80/120=1.667"}</InlineMath>{" s. The fleet dashboard should show 1.667 s. The average gives the two replicas equal weight although replica 1 served 1,000 requests and replica 2 only 400, and a percentile of a mixture is not any average of the parts' percentiles. Here averaging understates the fleet's p95; with the traffic the other way round it could overstate it."}</Prose></details>
      </section>

      <section className="obs-practice" data-lesson-exercise>
        <H3>{"3. Is it time to page?"}</H3>
        <Prose>{"A transcription API has an SLO of 99.5% of requests within its latency target over 30 days and serves 2,000 requests a minute. At 15:00 the bad share is 3.1% over the last hour, 4.0% over the last 5 minutes, 3.4% over the last 6 hours and 3.2% over the last 30 minutes. Compute the four burn rates. Which of the Workbook's paging rules fires? How much of the month's budget did the last six hours use, and how long would the whole budget last at this rate?"}</Prose>
        <details><summary>Hint</summary><Prose>{"The budget share is 1 − 0.995 = 0.005. Divide each bad share by it, and check each rule's long and short window together."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Burn rates: 1 h 0.031/0.005 = 6.2; 5 min 8.0; 6 h 6.8; 30 min 6.4. The fast page needs both of the first two above 14.4: neither is, so it does not fire. The six-hour page needs both 6.8 and 6.4 above 6: it fires. The six hours used "}<InlineMath>{"6.8\\times 6/720=5.7\\%"}</InlineMath>{" of the month's budget, and at burn rate 6.8 the whole budget lasts 30/6.8 = 4.4 days. This is the slow, sustained failure the six-hour rule exists for: no single hour looks dramatic, but the month's budget would be gone in under five days."}</Prose></details>
      </section>

      <section className="obs-practice" data-lesson-exercise>
        <H3>{"4. Fit tracing into a storage budget"}</H3>
        <Prose>{"An agent service handles 300 requests a second; each trace has 9 spans of about 700 bytes. 0.4% of requests fail and 2.5% are slower than the slow threshold (treat the two groups as disjoint). The trace backend may store 20 GB a day. What would keeping everything cost? Design a tail-sampling policy that keeps every failed and slow trace within the budget: what share of the remaining traces can it keep? What head-sampling rate would fill the same budget, and how many failed traces a day would it keep?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Volume per day is requests per second × 86,400 × spans × bytes. The tail policy spends part of the budget on the 2.9% it must keep, and the rest on a share of the other 97.1%."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Everything: 300 × 86,400 × 9 × 700 bytes = 163.3 GB a day. Failed and slow traces are 2.9% of that, 4.74 GB. The remaining 15.26 GB can hold "}<InlineMath>{"15.26/(0.971\\times 163.3)=9.6\\%"}</InlineMath>{" of the other traces, so the policy is: keep errors, keep slow traces, keep 9.6% of the rest (or a round 9% for headroom). Head sampling at 20/163.3 = 12.2% fills the same budget but keeps only 12.2% of failures: of the 103,680 failed requests a day (0.4% of 25.9 million), about 12,700, against all of them under tail sampling. Remember the tail policy's costs: a collector layer that buffers spans for the decision window and routes each trace to one instance."}</Prose></details>
      </section>

      <section className="obs-practice" data-lesson-exercise>
        <H3>{"5. Did quality drop, or did the judge change?"}</H3>
        <Prose>{"A legal-drafting assistant's weekly judge-scored pass rate was 344 of 400 last week and 100 of 120 this week. The product manager asks whether quality fell. You also learn that the judge model was upgraded on Monday. Compute both pass rates with 95% Wilson intervals, say what the numbers support, and describe how you would separate a quality change from a judge change."}</Prose>
        <details><summary>Hint</summary><Prose>{"Use the Wilson formula from eval_uncertainty.py with k and n for each week. Then ask what a fixed set of answers with human labels would show when scored by the old and the new judge."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Last week 344/400 = 0.860, interval 0.823 to 0.891. This week 100/120 = 0.833, interval 0.757 to 0.889. The intervals overlap almost entirely, so the data do not show a drop; detecting a three-point difference would take about 2,300 graded answers per week. And even a real difference in scores would not mean a difference in quality, because the instrument changed. Rescore a fixed reference set with human labels using both the old and the new judge: if the new judge's pass rate on the same answers is lower, or its agreement with the humans changed, the score moved because of the judge. Then compare this week's answers with last week's using the same judge, larger and stratified samples, and report the pass rate with its interval and the judge version."}</Prose></details>
      </section>

      <section className="obs-practice" data-lesson-exercise>
        <H3>{"6. How bad must an incident be to page within 15 minutes?"}</H3>
        <Prose>{"Using "}<Id>{"burn_rate.py"}</Id>{"'s "}<Id>{"alerts"}</Id>{" function, consider one-hour incidents starting at minute 600. Find the smallest bad share, in steps of 0.01 from 0.01 to 1.00, for which the 1 h/5 min page fires no later than 15 minutes after the incident starts. Then derive the same answer by hand from the one-hour window. Success criteria: your programme's answer and your derivation agree."}</Prose>
        <details><summary>Hint</summary><Prose>{"alerts(600, 60, e) returns, for each rule, the minute it starts firing and the minute it clears, or None. Fifteen minutes after the start is minute 615. By hand: after t minutes of the incident, the one-hour window holds t minutes at share e and 60 − t minutes at 0.002."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Loop over e = k/100 and stop at the first e with alerts(600, 60, e)[\"page 1h/5m\"] not None and its first minute − 600 at most 15. The answer is e = 0.54, which fires exactly 15 minutes after the start (minute 615). By hand: the page fires once the one-hour bad share exceeds 14.4 × 0.01 = 0.144. At the minute 615 check, the window holds 16 incident minutes (600 to 615) and 44 baseline minutes, so we need "}<InlineMath>{"(16e+44\\times 0.002)/60>0.144"}</InlineMath>{", that is "}<InlineMath>{"e>(8.64-0.088)/16=0.5345"}</InlineMath>{", and the first step above it is 0.54. The five-minute window is entirely inside the incident by then, so it does not bind. Faster detection needs a lower threshold on a shorter window, which pages on more short blips; that is the trade the Workbook's table makes."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://sre.google/workbook/alerting-on-slos/">{"Google SRE Workbook, \"Alerting on SLOs\""}</a>{". Builds the burn-rate alert in six steps, from a raw threshold to the multiwindow, multi-burn-rate rules of section 10, with each step's precision, recall and detection time. Read after section 10's lab."}</li>
        <li><a href="https://prometheus.io/docs/practices/histograms/">{"Prometheus: Histograms and summaries"}</a>{". The official account of bucket choice, quantile error and why summaries cannot be aggregated, with the 220 ms against 295 ms example. Read after section 4."}</li>
        <li><a href="https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md">{"OpenTelemetry GenAI conventions: client inference"}</a>{". The current attribute list for model-call spans, including the content-capture and cache-token rules. A specification, best read with section 5 open; expect names to change while the status is Development."}</li>
        <li>{"On this site: "}<a href={lesson('queueing-theory-for-llm-serving')}>{"Queueing Theory for LLM Serving"}</a>{" explains why queue wait dominates TTFT as load rises, and "}<a href={lesson('disaggregated-prefill-decode')}>{"Disaggregated Prefill & Decode"}</a>{" uses TTFT, TPOT and goodput to decide how to split a fleet."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"All pages were read on 9 December 2026."}</Prose>
      <ul>
        <li>{"W3C, "}<a href="https://www.w3.org/TR/trace-context/">{"Trace Context"}</a>{" (Recommendation, 23 November 2021): traceparent fields, 16-byte trace ID and 8-byte parent ID in lowercase hexadecimal, the sampled flag, invalid all-zero IDs (sections 1 and 5)."}</li>
        <li>{"OpenTelemetry, "}<a href="https://github.com/open-telemetry/semantic-conventions-genai">{"GenAI semantic conventions repository"}</a>{": "}<a href="https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md">{"client inference spans"}</a>{" (status Development; span name, attributes and requirement levels, input tokens including cached tokens, opt-in content, time to first chunk) and "}<a href="https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-metrics.md">{"metrics"}</a>{" (server TTFT and TPOT histograms, their definitions and recommended bucket boundaries). The former page on opentelemetry.io now points to this repository (section 5)."}</li>
        <li>{"Prometheus, "}<a href="https://prometheus.io/docs/prometheus/latest/querying/functions/">{"query functions"}</a>{" (histogram_quantile: linear interpolation, lowest bucket from 0, +Inf bucket rule, sum by (le)) and "}<a href="https://prometheus.io/docs/practices/histograms/">{"histograms and summaries"}</a>{" (cumulative le buckets, boundary at the SLO, quantile error example, summaries not aggregatable) (sections 4 and 10)."}</li>
        <li>{"Google SRE Workbook, "}<a href="https://sre.google/workbook/alerting-on-slos/">{"Alerting on SLOs"}</a>{": burn rate, the 14.4 / 6 / 1 rules with 1 h, 6 h and 3 d windows, short windows of one twelfth, low-traffic caveats (section 10)."}</li>
        <li>{"OpenTelemetry Collector contrib, "}<a href="https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md">{"tail sampling processor"}</a>{": Beta status, decision_wait default 30 s, policy types, all spans of a trace on one instance, load-balancing exporter (section 6)."}</li>
        <li>{"vLLM, "}<a href="https://docs.vllm.ai/en/latest/design/metrics.html">{"metrics design"}</a>{": kv_cache_usage_perc, num_requests_waiting, TTFT and inter-token latency histograms, request_success_total by finished_reason, preempted requests restarting their prefill (section 3)."}</li>
        <li>{"Zhong and colleagues, "}<a href="https://arxiv.org/abs/2401.09670">{"DistServe"}</a>{" (OSDI 2024): goodput as the rate served within both TTFT and TPOT constraints (section 3)."}</li>
        <li>{"Anthropic, "}<a href="https://platform.claude.com/docs/en/about-claude/pricing">{"pricing"}</a>{": Claude Sonnet 4.6 prices, prompt-cache write and read multipliers (section 3)."}</li>
        <li>{"LangChain, "}<a href="https://docs.langchain.com/langsmith/trace-with-opentelemetry">{"LangSmith: trace with OpenTelemetry"}</a>{" (section 5)."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes the simulated data. Each "}<Id>{".stdout.txt"}</Id>{" file is the saved output of a run with Python 3.12.8 using only the standard library. "}<Id>{"prometheus_bridge.py"}</Id>{", "}<Id>{"otel_bridge.py"}</Id>{" and the two files in "}<Id>{"configs/"}</Id>{" were written from documentation and not run."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: a trace is a tree of spans sharing one trace ID, and it shows where one request's time went; metrics aggregate every request cheaply, logs record events, and evaluation scores measure quality, all emitted off the request path and joined by trace ID. TTFT and TPOT separate queue and prefill from decode, goodput counts requests that met every target, and cost needs every billed token type. Percentiles come from summed histogram buckets, never from averaged percentiles, and bucket boundaries decide their accuracy. Trace context crosses processes in a traceparent header that queues must carry by hand. Tail sampling keeps the traces you need; content logs are sampled, redacted before writing and capped. Quality scores need intervals and stable judges, drift thresholds need calibration on your own data, and alerts fire on how fast the error budget burns."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: read a trace and say which tier a slow request spent its time in; estimate a percentile from bucket counts and explain why averaging replicas' percentiles is wrong; place a bound for an SLO; explain how trace context survives a queue; choose between head and tail sampling for a storage budget; give a pass rate with its interval; explain why KL needs smoothing and where a drift threshold comes from; and compute a burn rate and say which alert it trips."}</Prose>
      <Prose>{"Back to the support assistant from the opening: its 99.7% success rate and flat average hid a p95 TTFT near its target and a shift towards longer answers. Traces of the slow requests, a length-drift alarm on the day of the prompt change, graded samples with error bars and a burn-rate page on the TTFT objective would each have told the team sooner, and told them where to look."}</Prose>
      <Prose>{"Next, "}<a href={lesson('streaming-server-sent-events-sse')}>{"Streaming & Server-Sent Events"}</a>{" follows the tokens from the engine to the user, the part of the path where the first visible token is finally delivered."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Observability & LLM Monitoring',
  slug: 'observability-llm-monitoring',
  readTime: '~70 min read + 75 min practice',
  content: ObservabilityLesson,
};
