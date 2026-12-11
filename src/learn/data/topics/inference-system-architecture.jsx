import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { useCodeDownload } from '../../components/content/LessonCodeDownloads.jsx';
import { LessonIntro, LessonTable } from '../../components/lesson-labs/LessonElements.jsx';
import { StackMap, TracedRequest, CascadeLoop, RelayBuffers } from '../../components/lesson-labs/inference-architecture/StackFigures.jsx';
import { LoadLab, AvailabilityLab, StormLab, WarmupLab } from '../../components/lesson-labs/inference-architecture/ArchitectureLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/inference-architecture/inference-architecture.css';

const CODE = '/learn-code/inference-architecture/';
const lesson = (id, text, anchor = '') => <a href={`/learn/path/full-curriculum/${id}?module=large-language-models${anchor ? '#' + anchor : ''}`}>{text}</a>;
const MathBlock = ({ children }) => <div className="ia-math" role="region" tabIndex={0} aria-label="Mathematical expression"><SharedMathBlock>{children}</SharedMathBlock></div>;
const Program = ({ file }) => <RemoteCodeBlock source={CODE + file} language="python" filename={file} title={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="text" filename={file} title={file} />;

function SupportingFile({ file, title }) {
  useCodeDownload({ filename: file, kind: 'asset', downloadUrl: CODE + file, title });
  return null;
}

const BREAKER_SOLUTION = `"""Retries with full jitter plus a circuit breaker, on a virtual clock."""
import heapq
from retry_storm import mulberry32        # the seeded generator from the lesson

BASE, CAP, ATTEMPTS = 0.1, 1.0, 4         # seconds, seconds, attempts per request
TRIP, OPEN_FOR = 3, 1.0                   # consecutive failures, seconds open


class Breaker:
    def __init__(self):
        self.failures, self.open_until = 0, None

    def allow(self, now):
        return self.open_until is None or now >= self.open_until

    def record(self, ok, now):
        if ok:
            self.failures, self.open_until = 0, None
            return
        self.failures += 1
        trial_failed = self.open_until is not None   # a call after an open period
        if self.failures >= TRIP or trial_failed:
            self.open_until = now + OPEN_FOR


def run():
    draw, breaker, calls = mulberry32(11), Breaker(), 0
    events = [(t, rid, 1) for rid, t in (("r1", 0.0), ("r2", 0.5), ("r3", 1.0), ("r4", 3.0))]
    heapq.heapify(events)
    while events:
        now, rid, attempt = heapq.heappop(events)
        if not breaker.allow(now):
            ok, result = False, "fail fast (breaker open)"
        else:
            calls += 1
            ok = not (2 <= calls <= 6)
            result = f"backend call {calls} " + ("ok" if ok else "failed")
            breaker.record(ok, now)
        line = f"t={now:.3f} {rid} attempt {attempt}: {result}"
        if not ok and attempt < ATTEMPTS:
            wait = draw() * min(CAP, BASE * 2 ** (attempt - 1))
            heapq.heappush(events, (round(now + wait, 9), rid, attempt + 1))
            line += f"; retry in {wait:.3f} s"
        elif not ok:
            line += "; give up"
        print(line)


run()`;

const BREAKER_TRACE = `t=0.000 r1 attempt 1: backend call 1 ok
t=0.500 r2 attempt 1: backend call 2 failed; retry in 0.051 s
t=0.551 r2 attempt 2: backend call 3 failed; retry in 0.106 s
t=0.657 r2 attempt 3: backend call 4 failed; retry in 0.243 s
t=0.900 r2 attempt 4: fail fast (breaker open); give up
t=1.000 r3 attempt 1: fail fast (breaker open); retry in 0.059 s
t=1.059 r3 attempt 2: fail fast (breaker open); retry in 0.170 s
t=1.229 r3 attempt 3: fail fast (breaker open); retry in 0.215 s
t=1.444 r3 attempt 4: fail fast (breaker open); give up
t=3.000 r4 attempt 1: backend call 5 failed; retry in 0.008 s
t=3.008 r4 attempt 2: fail fast (breaker open); retry in 0.106 s
t=3.114 r4 attempt 3: fail fast (breaker open); retry in 0.243 s
t=3.357 r4 attempt 4: fail fast (breaker open); give up`;

const NO_BREAKER_TRACE = `t=0.000 r1 attempt 1: backend call 1 ok
t=0.500 r2 attempt 1: backend call 2 failed; retry in 0.051 s
t=0.551 r2 attempt 2: backend call 3 failed; retry in 0.106 s
t=0.657 r2 attempt 3: backend call 4 failed; retry in 0.243 s
t=0.900 r2 attempt 4: backend call 5 failed; give up
t=1.000 r3 attempt 1: backend call 6 failed; retry in 0.059 s
t=1.059 r3 attempt 2: backend call 7 ok
t=3.000 r4 attempt 1: backend call 8 ok`;

function InferenceArchitectureLesson() {
  return <div className="lesson-flow ia-lesson">
    <SupportingFile file="README.md" title="Setup and file guide" />
    <SupportingFile file="data-provenance.md" title="Where every number comes from" />

    <LessonIntro exampleKind="Python standard library, Starlette and httpx">{'A support assistant answers in a quarter of a second while one engineer tests it. On launch morning, with ten people asking at once every second, the first word takes over half a second for some of them, and a few get errors. The model and the GPU are the same. What changed is everything that happens around them: waiting for a free slot, retries, a restarted worker, a slow phone on a weak network.'}</LessonIntro>

    <Prose opening="summary">{'This lesson draws the whole serving stack and follows one request through it. We will time that request, load the stack until waiting dominates, then break parts of it and watch how failures spread. Each tier is introduced here only far enough to see its job and its interface; a later lesson in this module owns its full treatment, and every section links to it.'}</Prose>

    <Prose opening="route">{'For a first pass, read sections 1–3 and 6–9, then the summary. Sections 4 and 5 build the stack in Python and then behind an ordinary web framework; read them when you want to implement it. The lesson leans on '}{lesson('kv-cache-memory-management', 'KV-Cache & Memory Management')}{', '}{lesson('continuous-batching-pagedattention', 'Continuous Batching & PagedAttention')}{' and '}{lesson('queueing-theory-for-llm-serving', 'Queueing Theory for LLM Serving')}{'; each idea it borrows from them is restated briefly where it is used.'}</Prose>

    <H2>{'1. Follow one request through the stack'}</H2>

    <Prose>{'Where does a chat request actually go between pressing send and seeing the first word? The drawing is the usual reference picture of a serving stack: hot-path tiers in the middle, numbered in the order a request and then its tokens cross them, and cold-path services on the left.'}</Prose>

    <StackMap />

    <Prose>{'Follow the white arrows down. At hop 1 the client sends an HTTPS request with a prompt and an API key. The '}<strong>{'edge'}</strong>{' (blue) ends the encrypted connection close to the user and forwards the request to a serving region. At hop 2 the '}<strong>{'gateway'}</strong>{' (amber) answers four questions before any GPU work is committed: who is asking (authentication), is the request well formed (validation), does this tenant have quota left, and does the prompt pass the input check. A request that fails any of them is rejected here, cheaply. '}{lesson('rate-limiting-quota-management-fairness', 'Rate Limiting, Quota Management & Fairness')}{' owns quotas and '}{lesson('guardrails-input-output-filtering-safety-layers', 'Guardrails, Input/Output Filtering & Safety Layers')}{' owns the input and output checks.'}</Prose>

    <Prose>{'At hop 3 the '}<strong>{'router and pool balancer'}</strong>{' (violet) choose which model pool should serve the request and which worker inside that pool. A pool is a set of workers serving the same model. When every batch slot in the pool is busy, the request waits here. '}{lesson('multi-model-serving-model-routing', 'Multi-Model Serving & Model Routing')}{' owns the choice between models, and '}{lesson('request-routing-load-balancing', 'Request Routing & Load Balancing')}{' owns the choice between workers, including sending a request to the worker that already holds its prefix.'}</Prose>

    <Prose>{'At hop 4 a '}<strong>{'worker'}</strong>{' (rose) takes the request. Each worker in the drawing shows three parts. The scheduler decides, before every forward pass, which sequences run in that pass; this is the continuous batching taught in '}{lesson('continuous-batching-pagedattention', 'Continuous Batching & PagedAttention', '2-change-membership-at-a-forward-boundary')}{'. The KV pool holds the keys and values of every running sequence, and its size sets how many sequences fit at once ('}{lesson('kv-cache-memory-management', 'KV-Cache & Memory Management', '8-count-occupied-records-and-reserved-space-separately')}{'). The GPU runs the model. The worker first processes the whole prompt in a '}<strong>{'prefill'}</strong>{' pass, which produces the first output token, then runs one '}<strong>{'decode'}</strong>{' step per further token.'}</Prose>

    <Prose>{'Now follow the cyan arrows. At hop 5 each token passes the '}<strong>{'output path'}</strong>{': an output check and a stream relay that sends tokens to the client as they are produced. At hops 6 and 7 the stream travels back through the edge to the client. '}{lesson('streaming-server-sent-events-sse', 'Streaming & Server-Sent Events (SSE)')}{' owns the stream format and reconnection.'}</Prose>

    <Prose>{'The dashed boxes on the left are the '}<strong>{'cold path'}</strong>{': services the hot path consults or feeds but never waits on for long. The gateway charges a quota ledger, the router reads a registry of pools and their health, an autoscaler adds and removes workers ('}{lesson('autoscaling-gpu-resource-management', 'Autoscaling & GPU Resource Management')}{'), and every tier emits metrics, logs, traces and billing records ('}{lesson('observability-llm-monitoring', 'Observability & LLM Monitoring')}{'). A hot-path tier should keep working for a while when a cold-path service is slow: the router keeps its last known health view, and the gateway can charge a local copy of the quota and reconcile later.'}</Prose>

    <Prose>{'Each tier has one job. That separation is what lets them scale and fail independently: gateways are cheap to add, workers are expensive and slow to add, and the router sits between them. Real deployments differ in how they package the tiers. A small service may run gateway, router and worker in one process; a large provider may split prefill and decode onto different machines ('}{lesson('disaggregated-prefill-decode', 'Disaggregated Prefill & Decode')}{') or keep prefix caches in a shared store ('}{lesson('caching-strategies-semantic-exact-kv-cache-sharing', 'Caching Strategies')}{'). The jobs stay the same; only their placement changes. Where a deployment sits, from one office machine to several continents, is the subject of '}{lesson('edge-on-premise-deployment-architectures', 'Edge & On-Premise Deployment Architectures')}{' and '}{lesson('multi-region-global-inference-infrastructure', 'Multi-Region & Global Inference Infrastructure')}{'.'}</Prose>

    <H2>{'2. Time one request: TTFT and TPOT'}</H2>

    <Prose>{'How long does each hop take, and which ones does a person feel? Take one request with a 1,200-token prompt and 150 output tokens, with nothing else running. The upper panel times every stage up to the first token; the lower panel shows the whole response on a longer time axis.'}</Prose>

    <TracedRequest />

    <Prose>{'Read the upper panel row by row. The request crosses the network to the serving region in 30 ms, spends 10 ms in the gateway and 2 ms in the router. The queue row is empty because no other request is running. Prefill takes 150 ms: 1,200 tokens at a declared rate of 8,000 prompt tokens per second. The first token then spends 1 ms in the relay and 30 ms crossing the network back. These are declared planning numbers, chosen to be plausible, not measurements of a particular service; '}<a href={CODE + 'data-provenance.md'}>{'the provenance note'}</a>{' lists every one.'}</Prose>

    <Prose>{'The '}<strong>{'time to first token'}</strong>{' (TTFT) is the time from sending the request to receiving the first token, measured at the client. It is what a person experiences as the system thinking. Measured at the client, it includes the network in both directions: the request travelling in and the first token travelling out. With the stage times as symbols,'}</Prose>

    <MathBlock>{'\\mathrm{TTFT}=2L_{\\mathrm{net}}+L_{\\mathrm{gw}}+L_{\\mathrm{route}}+W+L_{\\mathrm{prefill}}+L_{\\mathrm{relay}}'}</MathBlock>

    <Prose>{'where '}<InlineMath>{'W'}</InlineMath>{' is the time spent waiting for a batch slot. Here it is 60 + 10 + 2 + 0 + 150 + 1 = 223 ms. A server-side TTFT that starts when the gateway receives the request omits both network crossings; always say which clock a reported TTFT uses.'}</Prose>

    <Prose>{'In the lower panel, the grey block is that first 223 ms; the rose ticks mark every tenth token after it. The gap between consecutive tokens is the '}<strong>{'time per output token'}</strong>{' (TPOT), which a reader experiences as reading speed. Every later token also crosses the relay and the network, but each one is delayed by the same amount, so the gaps at the client equal the gaps at the worker. The last of '}<InlineMath>{'N'}</InlineMath>{' tokens therefore arrives at'}</Prose>

    <MathBlock>{'L_{\\mathrm{e2e}}=\\mathrm{TTFT}+(N-1)\\,\\mathrm{TPOT}'}</MathBlock>

    <Prose>{'which is 223 + 149 × 20.5 = 3,277.5 ms. The first token is a small part of the total; the 149 decode steps are most of it.'}</Prose>

    <Prose>{'Two of these terms depend on conditions that are easy to drop. Prefill time grows in proportion to prompt length only while the weight matrix products dominate its work. Attention compares every prompt position with every earlier one, so its share grows with the square of the prompt length and dominates at long context. The 8,000 tokens per second rate is a short-prompt rate in that sense.'}</Prose>

    <Prose>{'TPOT is not a constant either. One decode step reads the model weights once and uses them for every sequence in the batch, then reads each sequence\'s own keys and values. In this lesson a step takes'}</Prose>

    <MathBlock>{'\\tau(b)=\\tau_0+k\\,b,\\qquad \\tau_0=20\\ \\mathrm{ms},\\ k=0.5\\ \\mathrm{ms}'}</MathBlock>

    <Prose>{'for '}<InlineMath>{'b'}</InlineMath>{' sequences sharing the step. The fixed part '}<InlineMath>{'\\tau_0'}</InlineMath>{' stands for reading the weights; the per-sequence part '}<InlineMath>{'k'}</InlineMath>{' stands for each sequence\'s own reads and arithmetic. Alone, a sequence gets 20.5 ms per token. With 30 sequences in the batch, each step takes 35 ms, so every sequence slows down, while the worker produces 30 tokens per step instead of one. While '}<InlineMath>{'\\tau_0'}</InlineMath>{' dominates, doubling the batch nearly halves the GPU time per generated token; once the per-sequence term dominates, for example with long contexts whose KV reads are large, the saving shrinks. '}{lesson('inference-cost-economics-compute-scaling', 'Inference Cost Economics & Compute Scaling', '5-the-fastest-possible-time-is-a-bound')}{' derives where that boundary lies.'}</Prose>

    <H2>{'3. Load turns waiting into the largest term'}</H2>

    <Prose>{'The traced request had the whole stack to itself. What changes when ten such requests arrive every second? Two things: batches fill, so TPOT rises, and when every slot is busy, a request waits in the router\'s queue, so TTFT gains a waiting term.'}</Prose>

    <Prose>{'Start with occupancy. Suppose requests arrive at rate '}<InlineMath>{'\\lambda'}</InlineMath>{' per second and spread evenly over '}<InlineMath>{'c'}</InlineMath>{' workers. Little\'s law ('}{lesson('queueing-theory-for-llm-serving', 'Queueing Theory for LLM Serving', '3-count-area-before-invoking-little-s-law')}{') says the average number in service equals the arrival rate times the average time in service: '}<InlineMath>{'b=(\\lambda/c)\\,S'}</InlineMath>{'. A request occupies its slot for its prefill and its '}<InlineMath>{'N-1'}</InlineMath>{' decode steps, '}<InlineMath>{'S=L_{\\mathrm{prefill}}+(N-1)\\tau(b)'}</InlineMath>{'. The occupancy appears on both sides, and solving for it gives'}</Prose>

    <MathBlock>{'b=\\frac{\\lambda\\,[L_{\\mathrm{prefill}}+(N-1)\\tau_0]}{c-\\lambda (N-1) k}'}</MathBlock>

    <Prose>{'Each worker has '}<InlineMath>{'B=32'}</InlineMath>{' batch slots, the number of sequences its KV pool can hold in this example. If the formula gives '}<InlineMath>{'b\\ge B'}</InlineMath>{' (or a zero or negative denominator), arrivals exceed what the slots can finish and the queue grows without limit.'}</Prose>

    <Prose>{'For the waiting time, treat the pool\'s '}<InlineMath>{'cB'}</InlineMath>{' slots as parallel servers that each take '}<InlineMath>{'S'}</InlineMath>{' on average, and use the M/M/c model and its Erlang C formula from '}{lesson('queueing-theory-for-llm-serving', 'Queueing Theory for LLM Serving', '10-pool-servers-rather-than-just-their-specifications')}{'. Erlang C gives the probability '}<InlineMath>{'C'}</InlineMath>{' that an arrival finds every slot busy. In that model the wait beyond zero is exponential, so'}</Prose>

    <MathBlock>{'P(W>t)=C\\,e^{-(cB/S-\\lambda)t},\\qquad W_{99}=\\frac{\\ln(C/0.01)}{cB/S-\\lambda}\\ \\text{ when } C>0.01'}</MathBlock>

    <Prose>{'and '}<InlineMath>{'W_{99}=0'}</InlineMath>{' otherwise. The P99 TTFT is the fixed path plus prefill plus '}<InlineMath>{'W_{99}'}</InlineMath>{', because waiting is the only random part of this model.'}</Prose>

    <Prose>{'How do arrival rate, worker count and prompt length move the time to first token, and why does the P99 jump so suddenly? The lab runs exactly these formulas. Its upper drawing shows the pool: one box per worker with its 32 slots, filled to the mean occupancy, and the requests waiting in front of it. Below it, the time to first token is split into the fixed path (blue: the network both ways, gateway, router and relay), waiting for a slot (hatched violet) and prefill (rose), for the request alone, the mean request at this load and the 99th percentile. The bottom rows compare token spacing alone and at this load.'}</Prose>

    <LoadLab />

    <Prose>{'At the starting 10 requests per second on two workers, each worker holds about 24.9 sequences, TPOT has risen from 20.5 to 32.5 ms, and an arrival waits with probability 0.036. The mean TTFT is 236 ms but the P99 is 675 ms: a few requests wait a long time. Move to 11 requests per second and the P99 becomes 3.6 s; at 11.5 it is 23.8 s, and at 12 the model has no steady state. The average barely moved while the tail exploded, which is why serving targets are written as percentiles. Add a third worker at 11.5 requests per second and the waiting disappears. Lengthen the prompt and both prefill and occupancy grow, so the same arrival rate tips over sooner.'}</Prose>

    <Prose>{'Keep the model\'s limits beside its results. Real service times are not exponential, and a burst of arrivals behaves worse than the steady random arrivals assumed here. A prefill that shares a step with decodes also slows those decodes; this model ignores that interference, which is the problem '}{lesson('disaggregated-prefill-decode', 'Disaggregated Prefill & Decode')}{' addresses by moving prefill to separate machines. And the occupancy is an average: at any instant a worker holds more or fewer sequences. The model shows the shape of the knee and which knobs move it, not the knee of a real deployment; that needs a measured load test.'}</Prose>

    <Prose>{'The same arithmetic explains why services separate short and long outputs. A slot is busy for roughly '}<InlineMath>{'(N-1)\\tau'}</InlineMath>{', so a pool serving 40-token answers turns its slots over several times faster than one serving 2,000-token answers. Mixing them lets long jobs hold the slots that short ones need; separate pools, or a scheduler that budgets by remaining work, keep short requests fast. The program below prints the same model for a range of arrival rates.'}</Prose>

    <Program file="latency_budget.py" />
    <Output file="latency_budget-output.txt" />

    <H2>{'4. Build the stack in Python'}</H2>

    <Prose>{'The drawing and the model are easier to trust once the interfaces exist in code. '}<code>{'serving_stack.py'}</code>{' implements every hot-path tier with the standard library: a gateway with authentication, validation and a token-bucket quota; a router that picks a pool by context length and the least-loaded worker inside it; workers that admit sequences into batch slots, prefill in chunks and decode one token per step; and a relay with a bounded buffer per client. The worker does not run a model; it appends a placeholder token per step, which is all the surrounding stack observes. Time is a virtual clock that advances one 25 ms decode step at a time, so the trace is the same on every run.'}</Prose>

    <Program file="serving_stack.py" />

    <Prose>{'Read the program in the order of the drawing. '}<code>{'Gateway.submit'}</code>{' checks the key, then the request shape, then the quota, and only then asks the router for a worker; each rejection returns an HTTP status the client can act on. '}<code>{'TokenBucket.charge'}</code>{' refills lazily: it adds rate × elapsed time when a request arrives instead of running a timer. That is safe here only because one event loop runs every coroutine and '}<code>{'charge'}</code>{' never awaits between reading and writing the level. Several gateway processes sharing one quota need an atomic update in a shared store instead. A request larger than the bucket can ever hold is rejected outright, since no wait would let it fit.'}</Prose>

    <Prose>{''}<code>{'Router.place'}</code>{' takes the first pool whose context fits prompt plus output, then the worker with the fewest requests in flight. '}<code>{'Worker.step'}</code>{' is one forward pass: it admits waiting requests into free slots, gives each prefilling request one 2,048-token chunk (a long prompt takes several steps before its first token, as in chunked prefill), and appends one token to every decoding request. Each token goes into that client\'s bounded queue; if the queue is full, the relay closes that stream and frees its slot instead of pausing the loop. All of these are constant-time operations per request except the router\'s scan over workers, which is linear in the pool size.'}</Prose>

    <Output file="serving_stack-output.txt" />

    <Prose>{'Trace the output. r1, r2, r4, r6, r8 and r9 pass every check. r3 has an unknown key (401), r7 asks for zero tokens (400), and r10 asks for 20,012 tokens, more than team-b\'s 8,000-token burst, so it can never fit (400). r5 is well formed, but team-a has already spent 412 + 912 tokens of its 8,000; 7,012 more exceed the remaining 6,676, so the gateway answers 429. The bucket needs 336 / 2,000 = 0.168 s to refill the shortfall; the Retry-After value is rounded up to whole seconds, so it says 1 s.'}</Prose>

    <Prose>{'r4 has a 6,000-token prompt, too long for the small pool\'s 4,096-token context, so it goes to the large pool; its prompt needs three prefill chunks, so its first token arrives at step 3 instead of step 1. r6\'s client reads one chunk every fourth step while the worker produces one per step. It read at steps 4 and 8, so after step 10 its eight-chunk buffer held eight unread chunks, and at step 11 the relay closed the stream. That freed the slot r9 had been waiting for, so r9, which arrived with the others, received its first token only at step 12, 300 ms after it arrived. Alone it would have had its first token at step 1, as r1 did, so 11 steps, 275 ms, were spent waiting for a slot, with no change in r9 itself.'}</Prose>

    <H2>{'5. Put the gateway behind an ordinary web framework'}</H2>

    <Prose>{'In practice the gateway is an HTTP service built on a web framework, not a function call. '}<code>{'starlette_gateway.py'}</code>{' moves the same checks into a Starlette application: Starlette parses the request, routes it to a handler and sends the response, including a streamed one. The quota rule is the '}<code>{'TokenBucket'}</code>{' from section 4, imported as it is, so the only added code is the HTTP mapping. An httpx client calls the application in the same process.'}</Prose>

    <Program file="starlette_gateway.py" />

    <LessonTable caption="Mapping the Python stack to the framework" headers={['Python stack (section 4)', 'Starlette gateway', 'What the framework adds']} rows={[
      ['Gateway.submit returns a status code', 'completions(request) returns a Response', 'HTTP parsing, routing, headers'],
      ['req.key string', 'Authorization: Bearer header', 'the standard place for a credential'],
      ['reject(req, 429, "retry-after 1 s")', 'a JSONResponse with status 429 and a Retry-After header', 'a header clients and SDKs already read'],
      ['bounded asyncio.Queue per client', 'a StreamingResponse of type text/event-stream', 'streaming to the socket as the generator yields'],
      ['metrics Counter', 'GET /metrics plain text', 'an endpoint a monitoring system can scrape'],
    ]} />

    <Output file="starlette_gateway-output.txt" />

    <Prose>{'The accepted request comes back as '}<code>{'text/event-stream'}</code>{': one '}<code>{'data:'}</code>{' line per token, each followed by a blank line that marks the end of an event, then a final '}<code>{'[DONE]'}</code>{' event. That framing is Server-Sent Events, defined in the HTML standard. The 429 carries '}<code>{'Retry-After: 1'}</code>{', which a client should respect before retrying; hosted APIs document the same convention, for example Anthropic\'s rate-limit documentation (checked 8 December 2026) returns 429 with a '}<code>{'retry-after'}</code>{' header for rate limits. The quota and validation logic did not change when it moved behind the framework.'}</Prose>

    <Prose>{'One boundary matters for testing. '}<code>{'httpx.ASGITransport'}</code>{' (httpx 0.28.1) collects the whole response body before returning it; its source appends each body chunk to a list and returns when the application finishes. So this run checks status codes, headers and event framing, not timing. To watch events arrive one at a time, run the application under an ASGI server such as uvicorn and read it with '}<code>{'curl -N'}</code>{'. The worker side of a real deployment is an inference engine with its own HTTP server, for example vLLM\'s OpenAI-compatible server or llama.cpp\'s server; '}{lesson('inference-engines-serving', 'Inference Engines & Serving', '9-run-one-native-cpu-server')}{' runs llama.cpp\'s CPU server and explains what engines schedule internally. The programs ran on Python 3.12.8 with Starlette 1.6.0 and httpx 0.28.1.'}</Prose>

    <H2>{'6. Availability multiplies along the path'}</H2>

    <Prose>{'A request succeeds only if every tier on its path is up. If tier '}<InlineMath>{'i'}</InlineMath>{' is available a fraction '}<InlineMath>{'A_i'}</InlineMath>{' of the time and the tiers fail independently, the path is available'}</Prose>

    <MathBlock>{'A_{\\mathrm{path}}=\\prod_i A_i,\\qquad A_{\\mathrm{pool}}=1-(1-a)^n'}</MathBlock>

    <Prose>{'where the second formula is a tier built from '}<InlineMath>{'n'}</InlineMath>{' replicas that each have availability '}<InlineMath>{'a'}</InlineMath>{': the tier is down only when all replicas are down at once. Both formulas need their assumptions. Replicas that share a power feed, a network switch or a bad deployment fail together, and a failover that takes seconds loses requests during the switch; either makes the real figure worse than the formula.'}</Prose>

    <Prose>{'How much does redundancy at one tier buy when the others stay as they are? In the lab, the edge and the output path are each up 99.99% of the time, the gateway and the router 99.95%, and the worker pool is built from replicas you choose.'}</Prose>

    <AvailabilityLab />

    <Prose>{'With one worker at 0.995 the path is up 99.38% of the time, about 54.3 hours down per year, almost all from the worker. A second replica raises the pool to 0.999975 and cuts the downtime to 10.7 hours. A third replica changes almost nothing: 10.5 hours, because the gateway and router now dominate. Redundancy helps the tier that limits the product, and only that tier. The multiplication also punishes long paths: eight tiers at 0.999 each give 0.99203, about 69.8 hours down per year.'}</Prose>

    <Prose>{'Two refinements matter in practice. Many services measure availability as the fraction of requests that succeed rather than the fraction of time a tier is up; a tier that rejects 1% of requests while "up" counts against the request measure. And the Google SRE book\'s chapter on embracing risk turns a target into an '}<strong>{'error budget'}</strong>{', the failures the target allows in a period, and notes that each additional nine can cost far more than the previous one. Co-locating two tiers in one process removes a network hop, but it also puts both in one failure domain: the formula improves only if the combined process is at least as reliable as each tier was.'}</Prose>

    <Program file="availability.py" />
    <Output file="availability-output.txt" />

    <H2>{'7. Overload feeds itself'}</H2>

    <Prose>{'The queue in section 3 grew because arrivals approached capacity. What happens when capacity suddenly drops, and clients react to the slowdown? The drawing shows the loop that turns a partial failure into an outage.'}</Prose>

    <CascadeLoop />

    <Prose>{'Read it from the top. A group of workers is lost or slows down, so requests wait longer in the pool queue. Clients reach their timeouts and send retries. Each retry is an extra arrival on top of the new demand, so arrivals rise and requests wait longer still: the red arrow feeds the result back into the queue. The Google SRE book\'s chapter on cascading failures describes this as positive feedback and notes that retries at several layers multiply: in its example, four attempts at each of three layers can turn one user action into 64 attempts at the bottom. The AWS Builders\' Library article on timeouts and retries (Marc Brooker, 2019) gives three retries at each of five layers, a 243-fold load on the database.'}</Prose>

    <Prose>{'The amber marks show where the loop can be cut. At the queue, a '}<strong>{'deadline'}</strong>{' carried with the request lets every tier drop work whose client has already given up, and '}<strong>{'load shedding'}</strong>{' rejects early and cheaply, with a 429 or 503, instead of queueing indefinitely. At the retries, clients can wait an exponentially growing, randomised time ('}<strong>{'back-off with jitter'}</strong>{'), and the system can cap retries to a fraction of normal traffic (a '}<strong>{'retry budget'}</strong>{'). Both sources recommend retrying at one layer only. '}{lesson('queueing-theory-for-llm-serving', 'Queueing Theory for LLM Serving', '14-make-retries-and-startup-delays-visible')}{' shows how to count every attempt against the logical request it belongs to.'}</Prose>

    <Prose>{'Do back-off and a budget actually stop the loop, and what do they cost? The lab simulates one second at a time. Clients send 80 new requests per second; the pool completes 100 per second, except during an outage starting at 10 s when it completes only 40. A request not served in its second is rejected, and its client retries until it has used its attempts. The upper panel always shows clients that retry at once; choose the policy for the lower panel. Both use the same seeded random numbers as '}<code>{'retry_storm.py'}</code>{'.'}</Prose>

    <StormLab />

    <Prose>{'With a 10 s outage and 4 attempts, retrying at once lifts the offered load to 320 per second, four times new demand: every rejected request comes back three more times. 160 requests give up, and offered load returns within capacity only at 31 s, 11 s after the workers came back, because the backlog of retries still has to drain. Back-off with jitter spreads those retries out: only 53 requests give up, but the peak is still 306 per second and the backlog clears later, at 37 s, because delayed retries keep arriving after recovery. Jitter prevents synchronised waves and saves requests; it does not remove the amplification.'}</Prose>

    <Prose>{'Choose the retry budget. Clients now send at most 8 retries per second, 10% of new demand, and drop the rest. Offered load never exceeds 88 per second and is back within capacity the moment the outage ends, at 20 s. The cost is honest and visible: 392 requests fail during the outage, because the missing capacity was real. The budget protects the pool and everyone who arrives after the outage, rather than hiding the shortfall inside a growing queue. Now try a 2 s outage with 2 attempts: retrying at once and back-off lose nothing, while the budget drops 72 requests. A budget costs most when outages are short and protects most when they are long.'}</Prose>

    <Prose>{'A '}<strong>{'circuit breaker'}</strong>{' applies the same idea at the caller: after several consecutive failures it stops sending to a backend for a while and fails immediately, then lets one trial call through, a state often called half-open: a success closes the breaker, a failure opens it again. Practice task 5 builds one. A related trap sits in the gateway\'s quota: if ten gateway instances each keep a local copy of a tenant\'s full burst allowance, the tenant can spend ten times the allowance before the copies reconcile. Giving each instance '}<InlineMath>{'1/N'}</InlineMath>{' of the allowance under-admits instead, which is the safer error.'}</Prose>

    <Program file="retry_storm.py" />
    <Output file="retry_storm-output.txt" />

    <H2>{'8. A restarted worker starts cold'}</H2>

    <Prose>{'Workers restart: after a crash, a deployment or a scale-up. A restarted worker has an empty prefix cache and kernels that are still warming up, so its first requests are slow. Yet to a balancer that counts requests in flight, it looks like the least busy worker in the pool. The Google SRE book\'s cascading-failures chapter describes the same effect for cold caches: a service sized assuming a warm cache cannot carry its expected load while the cache is empty.'}</Prose>

    <Prose>{'How much load lands on a cold worker, and what does an admission ramp change? In the lab, four workers with 32 slots each share 20 new requests per second; a warm worker finishes a request in 4 s and holds about 20. At 0 s worker 4 restarts empty, and for its first 30 s every request it starts takes 12 s. Each cell is one worker at one moment: the bar and number show requests in flight, and hatching marks the cold worker. The upper grid has no ramp; the lower one caps worker 4\'s slots at a share that grows linearly over the ramp length.'}</Prose>

    <WarmupLab />

    <Prose>{'Without a ramp, all 20 arrivals of the first second go to worker 4, because it holds none: a burst of full, cold prefills at the moment it is least able to serve them. Over its cold period it starts 72 requests, each three times slower than usual. With a 30 s ramp, only 46 start cold and they arrive gradually; the other workers carry the difference and peak at 31 of their 32 slots, against 27 without a ramp. That is the trade: a ramp needs spare capacity elsewhere, and a ramp longer than that capacity allows simply moves the overload to the warm workers.'}</Prose>

    <Prose>{'Two routing failures belong to the same family. A router that still lists a pool after it was removed keeps sending requests to it; marking a pool as '}<strong>{'draining'}</strong>{' (no new requests, let in-flight ones finish) before removing it avoids both lost requests and blind retries. A session pinned to a worker for its cached prefix becomes stale when that worker restarts: the next request fails, then lands on a worker with no cache and pays a full prefill, which shows up as an unexplained tail-latency spike. Expiring an affinity entry as soon as its worker misses a health check limits the damage; '}{lesson('request-routing-load-balancing', 'Request Routing & Load Balancing')}{' and '}{lesson('prefix-caching-prompt-caching', 'Prefix Caching & Prompt Caching')}{' develop both.'}</Prose>

    <Program file="warmup.py" />
    <Output file="warmup-output.txt" />

    <H2>{'9. Streams need bounded buffers'}</H2>

    <Prose>{'A worker produces tokens at the pace of its decode loop, but each client reads at the pace of its own network. What should the relay do when a client falls behind? The drawing shows one decode loop writing one chunk per stream every 25 ms, 40 chunks per second, into an eight-chunk buffer per client.'}</Prose>

    <RelayBuffers />

    <Prose>{'Clients A and B read 40 chunks per second, as fast as chunks arrive, so their buffers hold one or two chunks. Client C reads 10 per second, perhaps a phone on a congested network. Its buffer grows by 40 − 10 = 30 chunks per second and fills its eight chunks in 8 / 30 ≈ 0.27 s. The relay now has two choices. It can wait for C to read, which blocks the shared decode loop and slows A, B and every other sequence in the batch to C\'s pace. Or it can close C\'s stream and free its slot. Section 4\'s r6 took the second path.'}</Prose>

    <Prose>{'Closing is not the only option: a relay can buffer more chunks in cheaper memory, or tell the scheduler to pause only that sequence. What it must never do is let one slow reader stall a loop shared by many. A closed SSE stream can be resumed: the standard lets the server label events with an '}<code>{'id'}</code>{', and a reconnecting client sends the last one it saw in a '}<code>{'Last-Event-ID'}</code>{' header. '}{lesson('streaming-server-sent-events-sse', 'Streaming & Server-Sent Events (SSE)')}{' builds resumable streams and measures relay buffers.'}</Prose>

    <H2>{'10. What each tier needs to scale, and who owns it'}</H2>

    <Prose>{'Each tier scales and fails differently, so a deployment decision starts by asking which tier is limiting. The table gathers what sections 2 to 9 showed and points to the lesson that treats each tier in depth.'}</Prose>

    <LessonTable caption="Tiers, their limits and their owners" headers={['Tier', 'What limits it', 'Failure to watch', 'Owned by']} rows={[
      ['Edge and network', 'distance to the user; how fast clients move to another region', 'clients keep a cached DNS answer for a failed region until it expires', lesson('multi-region-global-inference-infrastructure', 'Multi-Region & Global Inference')],
      ['Gateway', 'CPU for parsing, input checks and logging; the shared quota store', 'a slow quota store or synchronous logging adds latency to every request', lesson('rate-limiting-quota-management-fairness', 'Rate Limiting & Quotas')],
      ['Input and output checks', 'classifier calls on the request and on streamed chunks', 'checking only the complete response delays every token', lesson('guardrails-input-output-filtering-safety-layers', 'Guardrails')],
      ['Router and pool balancer', 'freshness of health and load data', 'stale pools, stale affinity, cold-worker bursts', lesson('request-routing-load-balancing', 'Request Routing & Load Balancing')],
      ['Model choice', 'quality and cost differences between models', 'sending hard requests to a model that cannot handle them', lesson('multi-model-serving-model-routing', 'Multi-Model Serving')],
      ['Workers', 'KV memory per worker, GPUs available, start-up time', 'queueing knee, prefill slowing decodes', lesson('autoscaling-gpu-resource-management', 'Autoscaling & GPU Resources')],
      ['Caches', 'hit rate and memory for reusable prefixes or answers', 'a cache that is sized as capacity but runs empty after a restart', lesson('caching-strategies-semantic-exact-kv-cache-sharing', 'Caching Strategies')],
      ['Output path', 'per-client buffers and connections', 'slow clients stalling a shared loop', lesson('streaming-server-sent-events-sse', 'Streaming & SSE')],
      ['Observability', 'volume of logs for long prompts and responses', 'a worker that passes health checks but produces degraded output', lesson('observability-llm-monitoring', 'Observability & Monitoring')],
      ['Whole stack cost', 'GPU hours per useful response', 'paying for capacity sized to a peak', lesson('cost-optimization-tco-analysis', 'Cost Optimization & TCO')],
    ]} />

    <Prose>{'Two rows deserve a sentence more. Logging the full prompt and response of every long request can cost more than serving it, so systems usually sample long requests, keep every error, rejection and safety flag, and record token counts for billing through separate lightweight counters rather than the log stream. And a worker can be up by every health check while producing degraded output, for example after a hardware fault corrupts its numbers; only a check on the outputs themselves, such as scoring a sample of responses, notices that.'}</Prose>

    <Prose>{'The same questions settle the usual architectural choices. Run the gateway, router and worker in one process when traffic is small and one model serves it: fewer hops and fewer things to operate. Split them when they must scale or fail independently, or when several models share one entrance. Keep routing stateless when requests share little; make it prefix-aware when long shared prompts make cache hits valuable. Reserve dedicated capacity for traffic that is steady and latency-critical, and share pools for traffic that is bursty and cost-sensitive. Each choice is a statement about which tier is the limit, and the owning lesson gives the measurements that decide it.'}</Prose>

    <H2>{'11. Documented systems that split the stack differently'}</H2>

    <Prose>{'Research systems with published designs show how the worker tier keeps changing while the tiers around it stay recognisable. Orca (Yu and colleagues, OSDI 2022) introduced iteration-level scheduling: the scheduler decides batch membership before every forward pass instead of per request, which is the worker loop of section 4. vLLM (Kwon and colleagues, SOSP 2023) made the KV pool paged, so more sequences fit in the same memory. Sarathi-Serve (Agrawal, Kedia, Panwar, Mohan, Kwatra, Gulavani, Tumanov and Ramjee, OSDI 2024) splits prefills into chunks so new requests join a batch without stalling running decodes.'}</Prose>

    <Prose>{'DistServe (Zhong and colleagues, OSDI 2024) goes further: it runs prefill and decode on different GPUs to remove the interference that section 3\'s model ignored, and it measures a system by the highest request rate at which requests meet both a TTFT target and a TPOT target. Mooncake (Qin and colleagues, FAST 2025), the serving platform of the Kimi chatbot, combines separate prefill and decode clusters with a KV cache spread across the cluster\'s CPU memory and SSDs. In every one of these, the gateway, router, output path and cold path of section 1 still exist; what moves is where prefill, decode and the KV pool live.'}</Prose>

    <H2>{'12. Summary'}</H2>

    <Prose>{'A serving stack is a chain of tiers with one job each: the edge brings the request close, the gateway decides whether it may use the GPUs at all, the router chooses a pool and a worker, the worker schedules sequences into batch slots and generates tokens, and the output path checks and streams them back. Cold-path services keep quotas, health, capacity and records without sitting in the request\'s way.'}</Prose>

    <Prose>{'A person feels two times: TTFT, which includes both network crossings, any waiting, and prefill; and TPOT, which grows as batches fill. Under load the waiting term takes over, and its 99th percentile explodes long before the average moves. Availability multiplies along the path, so redundancy pays only at the limiting tier. Retries multiply load, back-off spreads it, and only budgets, deadlines and early shedding remove it. Restarted workers need a ramp, and streams need bounded buffers. The assistant from the opening was slow on launch morning because its slots filled and requests queued; the fix is in the router\'s queue and the pool size, not in the model.'}</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
    <H2>{'13. Independent practice'}</H2>

    <Prose>{'Each task changes the numbers and the setting from the lesson. Open a hint only after trying; the worked solutions explain the reasoning as well as the result.'}</Prose>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'1. Time a document request'}</H3>
      <Prose>{'A request travels 55 ms each way between a user and a region. The gateway takes 7 ms, the router 3 ms, and it waits 400 ms for a slot. Its 3,000-token prompt is prefilled at 6,000 tokens per second, the relay adds 2 ms, and it produces 300 tokens at a TPOT of 25 ms. Compute TTFT at the client and the arrival time of the last token. Which term would you attack first for TTFT, and which for the whole response? What does a dashboard that counts the network once report?'}</Prose>
      <details><summary>Hint</summary><Prose>{'Prefill is 3,000 / 6,000 s. There are 299 gaps after the first token.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'TTFT = 2 × 55 + 7 + 3 + 400 + 500 + 2 = 1,022 ms. The last token arrives at 1,022 + 299 × 25 = 8,497 ms. For TTFT, prefill (500 ms) and waiting (400 ms) dominate: more slots or workers remove the wait, and prefix caching or a shorter prompt shrink prefill. For the whole response, the 7,475 ms of decode dominates; only a faster step or fewer output tokens help. Counting the network once gives 967 ms, which understates what the user sees by 55 ms; a server-side clock that starts at the gateway would report 912 ms.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'2. Find a worker\'s occupancy'}</H3>
      <Prose>{'One worker has 48 slots and a decode step of τ(b) = 15 + 0.4b ms. Requests arrive at 4 per second, each with a 0.2 s prefill and 101 output tokens. Find the mean occupancy, the TPOT and the service time, and check them against Little\'s law. At what arrival rate does the occupancy reach 48?'}</Prose>
      <details><summary>Hint</summary><Prose>{'Use b = λ[L + (N − 1)τ₀] / (c − λ(N − 1)k) with N − 1 = 100, τ₀ = 0.015 s and k = 0.0004 s.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'b = 4(0.2 + 100 × 0.015) / (1 − 4 × 100 × 0.0004) = 6.8 / 0.84 ≈ 8.10 sequences. TPOT = 15 + 0.4 × 8.10 ≈ 18.24 ms. Service time S = 0.2 + 100 × 0.01824 ≈ 2.024 s, and λS = 4 × 2.024 ≈ 8.10, matching b. Setting b = 48: 48(1 − 0.04λ) = 1.7λ, so λ = 48 / 3.62 ≈ 13.3 requests per second. Long before that, the Erlang C wait makes the P99 grow sharply, so a target would be set well below 13.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'3. Decide where redundancy helps'}</H3>
      <Prose>{'A path has an edge at 0.9998, a gateway at 0.999, a router at 0.9995 and an output path at 0.9998, plus a worker pool whose replicas are each up 0.98 of the time. Compute the path availability and yearly downtime for 1, 2 and 3 replicas. The product team wants 99.9%. Can more worker replicas reach it?'}</Prose>
      <details><summary>Hint</summary><Prose>{'First compute the four series tiers alone; no pool can make the path better than that.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'The four series tiers give 0.998101. With one replica the path is 0.978139, about 191.5 hours down per year; two replicas give a pool of 0.9996 and a path of 0.997702 (20.1 hours); three give 0.999992 and 0.998093 (16.7 hours). Even an always-up pool leaves 0.998101, 16.6 hours, so 99.9% (8.76 hours) is unreachable by adding workers. The gateway at 0.999 is the largest remaining loss; it needs redundancy or more reliable dependencies. These figures assume independent failures and instant failover.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'4. Count layered retries'}</H3>
      <Prose>{'A mobile SDK, an API gateway, a router and the router\'s worker client each make up to 2 attempts. During a total worker outage, how many attempts can one user tap send to the workers? Propose a change and say what it costs.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Each layer multiplies the attempts of the layer above.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'2 × 2 × 2 × 2 = 16 attempts per tap. Retry at one layer only, usually the client SDK with back-off and jitter, and let inner layers fail fast with a clear status; that gives at most 2. A retry budget at the gateway, for example retries limited to 10% of requests, keeps the total near 1.1 times demand even when many clients retry. The cost is that some requests fail during an outage instead of being retried, which is visible but bounded.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'5. Implement back-off with jitter and a circuit breaker'}</H3>
      <Prose>{'Write a client for a flaky backend on a virtual clock. Requests r1–r4 arrive at 0, 0.5, 1.0 and 3.0 s; calls take no time. The backend fails its calls numbered 2 to 6 (counting only calls that reach it) and succeeds otherwise. Each request makes up to 4 attempts; after its '}<InlineMath>{'k'}</InlineMath>{'-th failure it waits '}<InlineMath>{'u\\times\\min(1.0,\\ 0.1\\times 2^{k-1})'}</InlineMath>{' seconds, where '}<InlineMath>{'u'}</InlineMath>{' comes from '}<code>{'mulberry32(11)'}</code>{' in '}<code>{'retry_storm.py'}</code>{', drawn in the order failures happen. A breaker opens for 1.0 s after 3 consecutive failures; while open, calls fail immediately without reaching the backend. After the open period the next call reaches the backend: success closes the breaker and resets the count, failure opens it again. Process events in time order. Print one line per attempt, then compare with the same run without a breaker.'}</Prose>
      <details><summary>Hint</summary><Prose>{'A heap of (time, request, attempt) keeps events ordered. Fail-fast attempts still schedule retries and still draw from the generator.'}</Prose></details>
      <details><summary>Worked solution</summary>
        <Prose>{'A heap orders the attempts, the breaker keeps a failure count and an open-until time, and every failure that leaves attempts draws one jittered wait.'}</Prose>
        <CodeBlock language="python" filename="breaker_solution.py">{BREAKER_SOLUTION}</CodeBlock>
        <Prose>{'Run beside '}<code>{'retry_storm.py'}</code>{', it prints:'}</Prose>
        <CodeBlock language="text" filename="breaker_solution-output.txt">{BREAKER_TRACE}</CodeBlock>
        <Prose>{'Only 5 calls reach the backend and only r1 succeeds. Without the breaker (set TRIP very large), the trace is:'}</Prose>
        <CodeBlock language="text" filename="no_breaker-output.txt">{NO_BREAKER_TRACE}</CodeBlock>
        <Prose>{'Now 8 calls reach the backend and r1, r3 and r4 succeed, because this backend fails a fixed set of calls and recovers on its own. A breaker trades successes for protection: it pays off when failures come from overload, which more calls would worsen, and costs successes when the failures are independent of load. The trial call at 3.0 s, the first call after the open period, was backend call 5, which the backend still fails, so the breaker opened again and r4 failed too.'}</Prose>
      </details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'6. Diagnose a slow summary service'}</H3>
      <Prose>{'A contract-summary service works like this: the gateway authenticates, forwards the request to a worker and waits for the complete response; it then runs an output check on the whole text and returns it as one JSON body. A load balancer in front closes connections after 30 s. Users see a blank screen for up to 45 seconds and frequent timeouts. List the architectural problems and a fix for each.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Ask what the user sees before the last token, what holds a connection, and which timeout is shorter than the work.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'A complete answer names at least these. (1) No streaming: the user sees nothing until the last token, so TTFT equals the end-to-end time; stream tokens as they are produced. (2) The output check runs after generation and adds its own latency at the end; check streamed chunks as they pass, and stop the stream if a chunk fails. (3) The 30 s connection limit is shorter than long generations, so healthy requests are killed and then retried, adding load; set the limit from the longest allowed generation, and send events so the connection is visibly alive. (4) If the gateway holds a thread per waiting request, its concurrency is capped by threads rather than by work; an asynchronous gateway holds a cheap coroutine instead. Equivalent fixes are fine if they address the same four causes.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'7. Choose an architecture under constraints'}</H3>
      <Prose>{'A hospital network wants discharge-note summaries for clinics in two countries. Patient text must stay in its own country. Notes are 3,000–15,000 tokens, outputs 300–700 tokens, traffic is heavy in clinic hours and near zero at night, and a clinician waits at the screen. Which tiers and choices does each constraint force, and which remain free choices? State how you would decide one free choice.'}</Prose>
      <details><summary>Hint</summary><Prose>{'Separate constraints that remove options (residency, context length) from ones that set a trade-off (cost against waiting).'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'Forced: a separate stack per country, with the edge and router sending each clinic only to its own region and no cross-region failover for patient text; workers whose context fits 15,700 tokens; streaming, because a clinician waits and outputs are long; input and output checks for patient-data handling. Strongly suggested: long prompts make prefill a large share of TTFT, so prefix caching for shared instructions and a scheduler that chunks prefills. Free: shared or dedicated capacity, how aggressively to scale down at night (a cold start in the morning against idle GPU hours), and whether to keep gateway and router in one process at this size. Decide the scale-down policy from a load test: measure how long a worker takes to become warm and set the morning ramp so P99 TTFT stays within target while the first clinics log in.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'8. Price a shared system prompt'}</H3>
      <Prose>{'A booking assistant receives 40,000 requests per day. Each starts with the same 2,500-token system prompt followed by about 150 tokens of user text. Declared rates per million input tokens: ordinary input 3, cache write 3.75, cache read 0.30. Requests arrive steadily enough that the cached prefix never expires. Estimate the daily input cost with and without caching, and name two conditions under which the saving would shrink.'}</Prose>
      <details><summary>Hint</summary><Prose>{'One request writes the prefix; the others read it. The 150 user tokens are ordinary input every time.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'Without caching: 40,000 × 2,650 × 3 / 10⁶ = $318.00. With caching: one write, 2,500 × 3.75 / 10⁶ ≈ $0.009; 39,999 reads, 39,999 × 2,500 × 0.30 / 10⁶ ≈ $30.00; user text, 40,000 × 150 × 3 / 10⁶ = $18.00; about $48.01 in all, which saves $269.99 a day. The saving shrinks if gaps longer than the cache lifetime force repeated writes at the higher write rate, or if anything before the cache breakpoint varies between requests (a timestamp, a user name), so prefixes never match. '}{lesson('prefix-caching-prompt-caching', 'Prefix Caching & Prompt Caching')}{' covers matching and lifetimes; check a provider\'s current rates before using real numbers.'}</Prose></details>
    </div>

    <div className="lesson-exercise" data-lesson-exercise=""><H3>{'9. Size a relay buffer'}</H3>
      <Prose>{'A worker produces one chunk per stream every 20 ms. A client on a train reads 20 chunks per second, and the relay buffers 80 chunks per stream. How long until the buffer fills? If the relay instead waited for this client, what would every other stream in its batch experience?'}</Prose>
      <details><summary>Hint</summary><Prose>{'The buffer grows at the difference between the two rates.'}</Prose></details>
      <details><summary>Worked solution</summary><Prose>{'Production is 50 chunks per second, so the buffer grows at 30 per second and fills in 80 / 30 ≈ 2.67 seconds. If the relay blocked the shared loop, every stream in the batch would advance at the slow client\'s 20 chunks per second: a TPOT of 50 ms instead of 20 ms for everyone. Closing the slow stream, or moving its backlog to a larger, cheaper buffer, keeps the others at 20 ms.'}</Prose></details>
    </div>
    </section>

    <H2>{'14. Further learning, references and readiness'}</H2>

    <section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list=""><H3>{'Further learning'}</H3>
      <ul>
        <li><a href="https://sre.google/sre-book/addressing-cascading-failures/">{'Mike Ulrich, “Addressing Cascading Failures”, Site Reliability Engineering (Google, O\'Reilly 2016)'}</a>{': free online chapter. The clearest account of positive feedback, retry amplification, deadlines, load shedding and slow start-up; read it after section 7. Its examples are general services, not LLMs, which makes the transfer to section 1\'s stack a good exercise.'}</li>
        <li><a href="https://sre.google/sre-book/handling-overload/">{'“Handling Overload”, Site Reliability Engineering'}</a>{': per-customer limits, client-side throttling, request criticality and retry budgets, with the reasoning behind a 10% retry budget. Pairs with the retry budget in the section 7 lab.'}</li>
        <li><a href="https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter">{'Marc Brooker, “Timeouts, retries, and backoff with jitter”, Amazon Builders\' Library (2019)'}</a>{': short article on choosing timeouts, layered retry amplification and jitter. Read before practice task 5.'}</li>
        <li><a href="https://sre.google/sre-book/embracing-risk/">{'“Embracing Risk”, Site Reliability Engineering'}</a>{': time-based against request-based availability and error budgets; extends section 6.'}</li>
        <li>{lesson('queueing-theory-for-llm-serving', 'Queueing Theory for LLM Serving')}{': the full derivations behind section 3\'s Little\'s law and Erlang C, with simulations and a measured trace.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list=""><H3>{'Technical references'}</H3>
      <ul>
        <li><a href="https://www.usenix.org/conference/osdi22/presentation/yu">{'Yu, Jeong, Kim, Kim and Chun, “Orca: A Distributed Serving System for Transformer-Based Generative Models”, OSDI 2022'}</a>{': iteration-level scheduling and selective batching.'}</li>
        <li><a href="https://arxiv.org/abs/2309.06180">{'Kwon et al., “Efficient Memory Management for Large Language Model Serving with PagedAttention”, SOSP 2023'}</a>{': paged KV memory in the vLLM worker.'}</li>
        <li><a href="https://www.usenix.org/conference/osdi24/presentation/agrawal">{'Agrawal, Kedia, Panwar, Mohan, Kwatra, Gulavani, Tumanov and Ramjee, “Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve”, OSDI 2024'}</a>{': chunked prefills and stall-free scheduling.'}</li>
        <li><a href="https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin">{'Zhong et al., “DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving”, OSDI 2024'}</a>{': prefill-decode interference, TTFT and TPOT targets.'}</li>
        <li><a href="https://www.usenix.org/conference/fast25/presentation/qin">{'Qin et al., “Mooncake: Trading More Storage for Less Computation”, FAST 2025'}</a>{': the KV-cache-centred, disaggregated serving platform behind Kimi.'}</li>
        <li><a href="https://html.spec.whatwg.org/multipage/server-sent-events.html">{'WHATWG HTML Living Standard, Server-sent events'}</a>{': the text/event-stream format, event ids and Last-Event-ID reconnection.'}</li>
        <li><a href="https://platform.claude.com/docs/en/api/rate-limits">{'Anthropic API documentation, Rate limits'}</a>{' (checked 8 December 2026): token-bucket limits on requests, input and output tokens, 429 responses and the retry-after header.'}</li>
        <li><a href="https://www.starlette.dev/responses/">{'Starlette documentation, Responses'}</a>{' and '}<a href="https://www.python-httpx.org/advanced/transports/">{'HTTPX documentation, Transports'}</a>{': StreamingResponse and the in-process ASGI transport used in section 5.'}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H3>{'Readiness'}</H3>
      <Prose>{'You are ready to move on when you can draw the stack from memory and say each tier\'s one job; compute TTFT and end-to-end time for a request and say which clock you used; explain why the P99 explodes before the mean moves and which knob moves the knee; compute a path\'s availability and find the tier that limits it; and explain what back-off, retry budgets, admission ramps and bounded buffers each protect, and what each costs.'}</Prose>
      <Prose>{'Take one setting you know, a chat product, a batch summariser or an internal tool, and sketch its stack; mark which tier you expect to limit it first and what measurement would confirm that. The next lesson, '}{lesson('request-routing-load-balancing', 'Request Routing & Load Balancing')}{', opens the router: how a balancer chooses a worker when requests differ in length and some workers already hold the prefix a request needs.'}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Inference System Architecture (End-to-End)',
  readTime: '70 min',
  content: () => <InferenceArchitectureLesson />,
};
