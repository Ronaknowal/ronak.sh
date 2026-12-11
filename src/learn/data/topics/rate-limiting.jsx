import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { RlqStack, RlqCost, RlqBucketAnatomy, RlqLeaky, RlqConcurrency, RlqRace, RlqFloor, RlqQuotaMonth } from '../../components/lesson-labs/RateLimitDrawings.jsx';
import { RlqBucketLab, RlqWindowLab, RlqReserveLab, RlqDrrLab, RlqVtcLab } from '../../components/lesson-labs/RateLimitLabs.jsx';
import { Table } from '../../components/lesson-labs/RateLimitShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/rate-limiting.css';

const CODE = '/learn-code/rate-limiting/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="rlq-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = (id, anchor = '') => `/learn/path/full-curriculum/${id}?module=large-language-models${anchor ? '#' + anchor : ''}`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

function RateLimitingLesson() {
  return <div className="lesson-flow rlq-flow">
    <section>
      <Prose>{"One model server answers requests from three customers. A chat app sends short messages all day. A document tool sends a few long reports. A batch job, started on Friday evening, sends 30,000-token prompts as fast as its loop can run. Within minutes the chat app's users wait a minute for a reply, although the chat app sends no more than it did yesterday. Nothing is broken; one customer is simply using the capacity everyone shares. This lesson is about the parts of a serving system that prevent that: limits on how fast each customer may send, budgets on how much it may use, and schedulers that share the machine when demand exceeds it."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" place rate limits, quotas, admission control and fair scheduling on the path of a request; explain why language-model limits count tokens rather than requests; build and analyse a token bucket, a leaky bucket, GCRA and three window counters; handle output tokens that are unknown when a request is admitted; bound concurrency; share a server among tenants with deficit round robin and the virtual token counter; enforce one limit across many gateways without races; and run quotas whose resets and failure paths are exact."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('inference-system-architecture-end-to-end')}>{"Inference System Architecture"}</a>{" (the gateway, the request path and its 429 answer, retry storms); "}<a href={lesson('queueing-theory-for-llm-serving')}>{"Queueing Theory for LLM Serving"}</a>{" (utilisation, Little's law, bounded admission); "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching & PagedAttention"}</a>{" (many requests decode together, and each holds KV memory while it runs); "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching & Prompt Caching"}</a>{" (cached input tokens cost less to process)."}</Prose>

      <Prose opening="route">{"Sections 1–7 build the limits a single tenant meets; sections 8–9 share a server among tenants; sections 10–12 cover running the limits on many machines and over months. Every lab runs a small simulation in your browser; the same models are in Python programmes on this page, which print the numbers quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-why-it-exists" />
      <Alias id="2-core-intuition" />
      <H2>{"1. Five places a request can be told to slow down"}</H2>

      <Prose>{"Before choosing an algorithm, locate the decision. Several different limits act on one request, at different points and over different stretches of time. Follow the arrows down."}</Prose>

      <RlqStack />

      <Prose>{"At the gateway, a "}<strong>{"rate limit"}</strong>{" bounds how fast a tenant may send, over seconds to minutes. It protects the capacity available right now. When a tenant sends too fast, the gateway answers "}<strong>{"HTTP 429 Too Many Requests"}</strong>{", usually with a "}<code>{"Retry-After"}</code>{" header saying how many seconds to wait. The same gateway keeps a "}<strong>{"quota"}</strong>{": a budget over days or months, in tokens or money. A tenant can stay under its rate limit every minute and still use far more than it paid for over a month; the quota stops that, and it stays exhausted until the period resets, so waiting a few seconds does not help."}</Prose>

      <Prose>{"Inside the serving engine, "}<strong>{"admission control"}</strong>{" decides whether a request may start now. A GPU can decode only so many sequences at once, because each holds key/value (KV) memory for as long as it runs; when that memory or the number of slots runs out, the next request waits in a queue or is refused early with 429 or 503 Service Unavailable. When several tenants are waiting, a "}<strong>{"fair scheduler"}</strong>{" picks whose request starts next. It matters only under contention, over milliseconds to seconds, and it protects tenants from each other rather than the machine from overload. The "}<a href={lesson('inference-system-architecture-end-to-end')}>{"architecture lesson"}</a>{" introduced the gateway's token bucket and the 429 answer as one box on its map; this lesson opens each of these boxes."}</Prose>
    </section>

    <section>
      <H2>{"2. Count tokens, not only requests"}</H2>

      <Prose>{"A web API that returns small JSON objects can limit requests per minute, because one request costs roughly what another does. A language-model request does not. Its cost grows with the prompt, which must be processed in prefill, and with the output, which is generated one decode step at a time while the request holds KV memory. Here is one minute of traffic from two tenants."}</Prose>

      <RlqCost />

      <Prose>{"Tenant A sends 300 requests of 200 tokens each; tenant C sends five requests of 64,000 tokens each. A request limit of 100 per minute would throttle A, which uses 60,000 tokens, and wave C through with 320,000. A limit in "}<strong>{"tokens per minute"}</strong>{" (TPM) charges each tenant for what it actually asks the GPUs to do. Input and output tokens also cost different things: input tokens are processed in parallel during prefill, while each output token needs its own decode step. Providers therefore often limit "}<strong>{"input tokens per minute"}</strong>{" (ITPM) and "}<strong>{"output tokens per minute"}</strong>{" (OTPM) separately, alongside "}<strong>{"requests per minute"}</strong>{" (RPM)."}</Prose>

      <Prose>{"A request limit still has a job beside the token limits. Every request costs some fixed work (authentication, logging, a scheduler entry, a connection), and a flood of tiny requests can exhaust those without using many tokens. Production limits therefore combine dimensions, and a request is refused by whichever limit it hits first."}</Prose>

      <Prose>{"Two public examples show the same mechanism with different counting rules. These are documented behaviour as read on 9 December 2026, not numbers to memorise; providers change them."}</Prose>

      <Table label="How two providers and one general API gateway count against their limits" headers={['service', 'limits', 'what is counted', 'notes']} rows={[
        ['Claude API (Anthropic)', 'RPM, ITPM and OTPM per model class; a monthly spend cap per tier', 'ITPM counts uncached input and tokens written to the cache, not tokens read from the cache; OTPM counts output tokens as they are generated, and max_tokens does not count', 'token bucket; limits per organisation; e.g. Start tier, Claude Sonnet 4.6: 1,000 RPM, 2,000,000 ITPM, 400,000 OTPM'],
        ['OpenAI API', 'RPM, RPD, TPM, TPD and IPM (images)', 'a request counts as the larger of max_tokens and an estimate from its length', 'limits per organisation and project, per model; refused requests also count'],
        ['Amazon API Gateway', 'requests per second, with a burst', 'requests only, not tokens', 'token bucket: the rate refills it and the burst is its size; limits are targets, applied on a best-effort basis'],
      ]} />

      <Prose>{"The counting rules matter for everything below. Anthropic's ITPM rule means a cached prompt costs its tenant almost nothing against the input limit, so a tenant that reuses a long system prompt can send several times more total input (the page's example: 2,000,000 ITPM with an 80% cache hit rate admits about 10,000,000 input tokens a minute). OpenAI's rule means that a tenant who sets a large "}<code>{"max_tokens"}</code>{" is charged for it whether or not the model writes that much. Section 6 compares the two approaches on one simulated workload."}</Prose>
    </section>

    <section>
      <Alias id="3-mathematical-foundation" />
      <H2>{"3. The token bucket"}</H2>

      <Prose>{"Almost every limit above is implemented with the same object. Picture it before the formula."}</Prose>

      <RlqBucketAnatomy />

      <Prose>{"The bucket holds "}<strong>{"credit"}</strong>{", measured in the same tokens the requests are charged in. Its "}<strong>{"capacity"}</strong>{" "}<InlineMath>{"C"}</InlineMath>{" is the most credit it can hold: 20,000 here. A tap adds credit at the "}<strong>{"refill rate"}</strong>{" "}<InlineMath>{"R"}</InlineMath>{", 500 tokens per second, which is 30,000 per minute; when the bucket is full, the extra credit is lost. A request of "}<InlineMath>{"n"}</InlineMath>{" tokens is admitted when the "}<strong>{"level"}</strong>{" is at least "}<InlineMath>{"n"}</InlineMath>{", and then "}<InlineMath>{"n"}</InlineMath>{" tokens are taken out. Otherwise nothing changes and the request is refused."}</Prose>

      <Prose>{"The three requests show the three outcomes. With 8,000 tokens of credit, the 4,000-token request is admitted and leaves 4,000. The 15,000-token request does not fit now, but it would after 7,000 more tokens of refill, 14 seconds at 500 per second: the honest answer is 429 with "}<code>{"Retry-After: 14"}</code>{". The 25,000-token request is larger than the bucket can ever hold. Waiting cannot help, so it should get a different answer, such as 400 or 413 with a message that names the size limit; a 429 would send the client into a retry loop that can never succeed."}</Prose>

      <Prose>{"No timer is needed to run the tap. The bucket remembers its level and the time "}<InlineMath>{"t_0"}</InlineMath>{" it last updated it, and when a request arrives at time "}<InlineMath>{"t"}</InlineMath>{" it adds the refill for the elapsed time, capped at the capacity:"}</Prose>

      <MathBlock label="Refill on arrival">{"\\begin{aligned}&\\ell(t)=\\min\\bigl(C,\\\\&\\quad\\ell(t_0)+R\\,(t-t_0)\\bigr)\\end{aligned}"}</MathBlock>

      <Prose>{"Then it decides. If "}<InlineMath>{"\\ell(t)\\ge n"}</InlineMath>{", it admits the request and sets "}<InlineMath>{"\\ell\\leftarrow \\ell(t)-n"}</InlineMath>{". If "}<InlineMath>{"C\\ge n>\\ell(t)"}</InlineMath>{", it refuses and can say exactly when the request would fit:"}</Prose>

      <MathBlock label="Time until a refused request fits">{"w=\\frac{n-\\ell(t)}{R},"}</MathBlock>
      <MathBlock label="Retry-After in whole seconds">{"\\text{Retry-After}=\\lceil w\\rceil\\ \\text{s}"}</MathBlock>

      <Prose>{"Two properties follow, and they are why the bucket is so widely used. First, the bucket can never be emptied by more than it held plus what flowed in, so over any interval of length "}<InlineMath>{"T"}</InlineMath>{" the admitted tokens are at most"}</Prose>

      <MathBlock label="Most tokens admitted in any interval">{"C+R\\,T."}</MathBlock>

      <Prose>{"Over a long interval that is close to "}<InlineMath>{"R\\,T"}</InlineMath>{": the refill rate is the sustained limit. Over a short one it is about "}<InlineMath>{"C"}</InlineMath>{": the capacity is the "}<strong>{"burst"}</strong>{" allowed after a quiet period. Second, the state is two numbers per tenant, and each decision is constant work."}</Prose>

      <Prose>{"How do capacity and refill change what one tenant's minute looks like? In the lab, ten requests arrive at fixed times; the amber line is the bucket's level and the squares along the top are the requests, solid when admitted, dashed when refused, and a cross when too large."}</Prose>

      <RlqBucketLab />

      <Prose>{"At the default 20,000 and 500 per second, the first two requests spend most of the bucket within two seconds, which is the burst. The request at 6 s is 1,000 tokens short and refused; the one at 20 s arrives to a bucket that has been refilling for 12 s but is still 7,000 short. From 36 s the tenant is sending roughly at the refill rate, and each request fits. Raise the capacity to 25,000 and the 25,000-token request is no longer too large: it gets a 429 instead, because the bucket is short at that moment, and waiting would now help. Lower the capacity to 8,000 and the first request alone empties the bucket. Lower the refill to 200 and the level stays low after the first burst, so four of the later requests are refused: a small refill with a large capacity tolerates one burst and then throttles hard."}</Prose>

      <Prose>{"The programme below is the same bucket on a simulated clock, so every run prints the same decisions and nothing sleeps. A clock you pass in also makes the bucket testable: "}<code>{"refill"}</code>{" raises an error if time goes backwards, which is how a wall clock that is stepped back would show up. The same file contains the leaky bucket and GCRA of the next section."}</Prose>

      <Program file="token_bucket.py" />
      <Output file="token_bucket.py.stdout.txt" />
    </section>

    <section>
      <H2>{"4. The leaky bucket and GCRA"}</H2>

      <Prose>{"The name "}<strong>{"leaky bucket"}</strong>{" is used for two different things, and keeping them apart avoids most confusion. As a "}<strong>{"meter"}</strong>{", a leaky bucket fills by each request's cost and drains at rate "}<InlineMath>{"R"}</InlineMath>{"; a request is refused if it would overflow a bucket of size "}<InlineMath>{"C"}</InlineMath>{". That is the token bucket upside down: the empty space in one is the credit in the other, so the decisions are identical. As a "}<strong>{"queue"}</strong>{", a leaky bucket holds the requests themselves and releases them downstream at exactly rate "}<InlineMath>{"R"}</InlineMath>{". That changes what the server sees, as the same ten requests show."}</Prose>

      <RlqLeaky />

      <Prose>{"The token bucket admits the first two requests within two seconds, 17,000 tokens at once, so a downstream server sees the burst. The leaky queue accepts the same first two, but sends their tokens on at 500 per second: the second request is still being released until 36 s. It drops three requests that would overflow its 20,000-token queue, and it delays everything it accepts. A queue is the right tool when the thing being protected cannot take bursts, such as a downstream service with a fixed request rate. For a language-model API, the burst is usually harmless and the delay is not, so meters are the common choice."}</Prose>

      <Prose>{"The "}<strong>{"generic cell rate algorithm"}</strong>{" (GCRA), from ATM networking, is the meter kept as a single number: the "}<strong>{"theoretical arrival time"}</strong>{" (TAT), the time at which the tenant's credit would be fully repaid if it sent nothing more. Each token is worth "}<InlineMath>{"1/R"}</InlineMath>{" seconds. A request of "}<InlineMath>{"n"}</InlineMath>{" tokens arriving at "}<InlineMath>{"t"}</InlineMath>{" would move it to"}</Prose>

      <MathBlock label="GCRA update">{"\\begin{aligned}&\\text{TAT}'=\\\\&\\max(\\text{TAT},\\,t)+\\frac{n}{R},\\end{aligned}"}</MathBlock>

      <Prose>{"and it is admitted if "}<InlineMath>{"\\text{TAT}'-t\\le C/R"}</InlineMath>{", that is, if the debt it would create is no more than a full bucket's worth of seconds. The bucket's level is "}<InlineMath>{"C-R\\,\\max(0,\\ \\text{TAT}-t)"}</InlineMath>{" (full once the TAT has passed), so the two make the same decisions; the programme's line \u201cGCRA makes the same decisions with one stored number: True\u201d checks this on the ten requests. Storing one timestamp instead of a level and a time makes GCRA convenient in a shared store, where every field is a round trip."}</Prose>
    </section>

    <section>
      <H2>{"5. Fixed windows, sliding logs and sliding counters"}</H2>

      <Prose>{"Many limits are written as \u201cat most "}<InlineMath>{"L"}</InlineMath>{" tokens per minute\u201d and implemented with counters rather than buckets. A "}<strong>{"fixed window"}</strong>{" counter keeps one number per tenant per clock minute, adds each admitted request to it and resets it at every boundary. It is simple and cheap, and it has a seam. Here the limit is 10,000 tokens per 60 s, and a tenant has just spent the whole minute's allowance at 59 s. What does a second request get, a little later, under three rules?"}</Prose>

      <RlqWindowLab />

      <Prose>{"At the default 75 s, the fixed window has reset at 60 s, so it counts nothing and admits the second request: 15,000 tokens within 16 seconds. Move the request to 61 s and set it to 10,000 tokens, and the fixed window admits 20,000 tokens within two seconds, twice the limit. The "}<strong>{"sliding log"}</strong>{" stores every admitted request with its time and counts exactly what fell in the last 60 s (the bracket in its row). It refuses anything until the first request is 60 s old, at 119 s. It is exact, but it stores one entry per request in the window: up to 56 numbers per client in the programme's busiest test, and a production system with millions of tenants pays that in memory."}</Prose>

      <Prose>{"The "}<strong>{"sliding counter"}</strong>{" keeps just the previous and current window counts and assumes the previous window's traffic was spread evenly through it, drawn as the flat band in its row. At time "}<InlineMath>{"t"}</InlineMath>{", with "}<InlineMath>{"e"}</InlineMath>{" seconds elapsed in the current window of length "}<InlineMath>{"W"}</InlineMath>{", it estimates the usage of the last "}<InlineMath>{"W"}</InlineMath>{" seconds as"}</Prose>

      <MathBlock label="Sliding-counter estimate">{"\\begin{aligned}\\hat u(t)=\\ &c_{\\text{prev}}\\cdot\\frac{W-e}{W}\\\\ &+c_{\\text{curr}}\\end{aligned}"}</MathBlock>

      <Prose>{"and admits a request of "}<InlineMath>{"n"}</InlineMath>{" tokens if "}<InlineMath>{"\\hat u(t)+n\\le L"}</InlineMath>{". At 75 s that is "}<InlineMath>{"10{,}000\\times 45/60=7{,}500"}</InlineMath>{", so a 5,000-token request is refused. Move it to 90 s: the estimate falls to 5,000 and a 5,000-token request is admitted, although the true count for the last 60 s, including the burst at 59 s, becomes 15,000. Because this tenant's previous traffic came at the very end of its window, the even-spread assumption undercounts it. Had it come at the start, the counter would overcount and refuse requests the log would admit. The estimate is wrong in both directions; it is exact only when the assumption holds."}</Prose>

      <Prose>{"How often does that matter? Cloudflare, describing this counter in a 2017 post, reported that over 400 million requests from 270,000 sources, 0.003% were wrongly allowed or limited. The share depends on how close the traffic runs to its limit, as the programme shows."}</Prose>

      <Program file="windows.py" />
      <Output file="windows.py.stdout.txt" />

      <Prose>{"The first three blocks are deliberate patterns. The seam pair gives the fixed window 20,000 tokens within 5 s. A full window at 59 s followed by a steady trickle is the counter's worst case: it admits 19,500 tokens in one 60 s span, almost twice the limit, but over most of a minute rather than in an instant, and at most 10,500 in any 5 s. The last block applies all three to random traffic and checks every one of the counter's decisions against the exact rule applied to the same history. With traffic offered at 149% of the limit, every request arrives while the tenant is pressing against it, and about a fifth are decided differently; at 76% the share is 2.1%; at 51% it is zero, because the decision is never close. A tenant far below its limit never notices which counter is used."}</Prose>
    </section>

    <section>
      <H2>{"6. Output tokens are unknown when a request is admitted"}</H2>

      <Prose>{"An input token limit is easy to apply: the gateway can count the prompt before admitting the request. The output is different. The model decides how many tokens to write, up to the caller's "}<code>{"max_tokens"}</code>{", and the answer is known only when generation stops. There are two common ways to charge an output-token bucket."}</Prose>

      <Prose>{"The first is "}<strong>{"reserve-and-refund"}</strong>{": take "}<code>{"max_tokens"}</code>{" from the bucket at admission, and when the response ends, give back what was not generated. The bucket never goes below zero, so the limit is never exceeded, and no response has to be cut off part-way. The cost is that admission is pessimistic: a request is refused unless the bucket could pay for its longest possible answer. The second is to "}<strong>{"charge generated tokens"}</strong>{": admit while the level is positive and take each token as it is produced. Admission is generous, but the level can fall below zero, because requests admitted together may all write long answers; later requests then wait until the debt is repaid. Anthropic's documentation describes its output limit this way, counting only generated tokens, while OpenAI's counts the larger of "}<code>{"max_tokens"}</code>{" and an estimate, which behaves like a reservation without the refund."}</Prose>

      <Prose>{"Which is better depends on the workload. The lab runs 30 minutes of requests against an output bucket of 6,000 tokens that refills 100 per second. Each request would like a random number of tokens, mean about 310 and never more than 1,219, and is cut short if that exceeds "}<code>{"max_tokens"}</code>{". Responses are generated at 40 tokens per second each. The drawing shows the first five minutes; the sentence under the controls counts the whole half hour. When does reserving refuse work that the bucket could have served, and what does charging generated tokens cost instead?"}</Prose>

      <RlqReserveLab />

      <Prose>{"At the default, reserving 2,048 tokens per request refuses 48 of 432 requests although the traffic needs only 75% of the refill: every admission takes 2,048 out of a 6,000-token bucket, and the refund arrives only when the response ends, several seconds later. The shaded band above the level is credit held by reservations but not yet generated; at its largest it is 6,992 tokens, more than the whole bucket. Raise "}<code>{"max_tokens"}</code>{" to 4,096 and 266 requests are refused, and less than half as many tokens are generated as the GPUs could have produced. Lower it to 512 and nothing is refused, but 88 responses are cut short. Switch to charging generated tokens and every request is admitted at any "}<code>{"max_tokens"}</code>{" from 1,024 up."}</Prose>

      <Prose>{"Now set the traffic to about twice the refill. Both policies must now refuse roughly half the requests, since no limit can create capacity. Charging generated tokens takes the level below zero, to about −1,340 tokens: that is the overshoot, bounded by how many requests were admitted together and how long they ran. Reserving never goes below zero. A provider that cannot tolerate any overshoot reserves; one that wants high admission for well-behaved clients charges as it goes and accepts a bounded debt. A middle course reserves an estimate (for example, the tenant's recent average output) and corrects it at the end."}</Prose>

      <Program file="reserve_refund.py" />
      <Output file="reserve_refund.py.stdout.txt" />

      <Prose>{"Whatever the policy, the refund must run on every exit path. If a worker crashes or the client disconnects after admission, a refund that runs only on success leaves the reservation held forever: the tenant is charged for tokens nobody generated. Section 11 shows this on a quota ledger."}</Prose>
    </section>

    <section>
      <H2>{"7. Concurrency and admission control"}</H2>

      <Prose>{"Token limits bound how much a tenant uses per minute; they do not bound how many requests it has running at once. That number is what fills the GPU's KV memory. A tenant with one 100,000-token context holds as much KV memory as fifty tenants with 2,000-token contexts, for as long as its response takes. A "}<strong>{"concurrency limit"}</strong>{" caps the number of requests in flight per tenant, or for the whole server."}</Prose>

      <RlqConcurrency />

      <Prose>{"Little's law, from the "}<a href={lesson('queueing-theory-for-llm-serving')}>{"queueing lesson"}</a>{", links the two kinds of limit. In a steady state, the average number in flight equals the arrival rate times the average time each request spends in the system:"}</Prose>

      <MathBlock label="Little's law">{"N=\\lambda\\,T"}</MathBlock>

      <Prose>{"A tenant sending 50 requests per second whose responses take 6 s on average has about 300 in flight. If responses slow down to 12 s, because the server is busy or because the tenant asked for longer answers, the same request rate needs 600 slots. A concurrency limit of 300 then halves the tenant's throughput, which is exactly the protection it is for: it stops one tenant's long requests from occupying every slot."}</Prose>

      <Prose>{"At the server, admission control applies the same idea to resources instead of tenants. The engine admits a request only if it has a free batch slot and enough KV memory for its prompt and the growth of its output ("}<a href={lesson('continuous-batching-pagedattention', '4-count-three-different-budgets')}>{"Continuous Batching"}</a>{" counts these budgets). A request that cannot start waits in a queue, and the queue itself needs a bound. Behind 400 queued requests of 3 s each on one slot, the last waits 20 minutes, long after its client has given up. A bounded queue, or a check that refuses a request whose estimated wait exceeds the client's deadline, answers 429 or 503 at once instead. The "}<a href={lesson('queueing-theory-for-llm-serving', '11-bound-admission-and-keep-the-denominator')}>{"queueing lesson's section 11"}</a>{" shows how to report the refused requests honestly rather than dropping them from the latency statistics."}</Prose>
    </section>

    <section>
      <H2>{"8. Sharing a server among tenants: deficit round robin"}</H2>

      <Prose>{"Every limit so far is per tenant. None of them says what happens when every tenant is within its limits and the server is still full. With one first-come-first-served queue, whoever sends most gets most: a tenant that queues 500 requests delays everyone who arrives after them. "}<strong>{"Fair queueing"}</strong>{" gives each tenant its own queue and serves the queues in turn, so a tenant's backlog delays mainly itself."}</Prose>

      <Prose>{"Taking turns by request is not enough when requests differ in size, because a tenant with large requests would get more service per turn. The ideal is to share service in proportion to weights, as if the server could serve all backlogged tenants simultaneously at rates proportional to their weights. "}<strong>{"Weighted fair queueing"}</strong>{" (Demers, Keshav and Shenker, 1989) approximates that by computing, for every request, the time it would finish under the ideal sharing and serving requests in that order; it needs a sorted structure, so each decision costs "}<InlineMath>{"O(\\log n)"}</InlineMath>{" for "}<InlineMath>{"n"}</InlineMath>{" tenants. "}<strong>{"Deficit round robin"}</strong>{" (DRR; Shreedhar and Varghese, 1995) gets close to the same shares with constant work per request. In the lab, each tenant's queue holds requests drawn to scale by token cost, and each tenant has a "}<strong>{"deficit counter"}</strong>{": credit it may spend on its next turn. How does the counter let a tenant with large requests take its turn later without losing its share?"}</Prose>

      <RlqDrrLab />

      <Prose>{"Step through the visits. Each round visits the non-empty queues in order. A visit adds the queue's "}<strong>{"quantum"}</strong>{" to its counter, here 1,000 tokens times its weight, then serves requests from the head of the queue while the next one costs no more than the counter, subtracting each one's cost. In round 1, A spends 800 of its 1,000 and keeps 200. B's first request is 1,500, larger than its counter, so B serves nothing and keeps all 1,000. C, with weight 2, gets 2,000 and serves 1,200. In round 2, B's counter is 2,000 and it serves the 1,500 and the 400 together: its turn came late, but its credit waited for it. When a queue empties, its counter is set to zero, so a tenant cannot save credit while it has nothing to send and spend it later in a burst."}</Prose>

      <Prose>{"The counter stays below one quantum plus the largest request, so over any stretch in which two tenants both have requests waiting, the service each receives, divided by its weight, differs by at most a constant amount. That gives the long-run shares in the readout: 25%, 25% and 50% for weights 1, 1 and 2. The condition \u201cboth have requests waiting\u201d is necessary. A tenant that asks for less than its share gets everything it asks for, and the others split the rest by weight; this is "}<strong>{"max-min fairness"}</strong>{". In the programme's second part, tenant A asks for only 10% of the server and gets 9.6%; B and C split the remainder 1:2, 30.1% and 60.3%. And when every tenant is served as soon as it asks, no scheduler changes anything: shares then simply equal demand."}</Prose>

      <Program file="fair_queue.py" />
      <Output file="fair_queue.py.stdout.txt" />

      <Prose>{"The third part of that output belongs to the next section. One caution before it: DRR shares the server between queues, not within one. If two customers share the tenant C queue, the one sending more crowds out the other; the remedy is the same scheduler applied again inside the class, or a per-customer cap within it."}</Prose>
    </section>

    <section>
      <H2>{"9. Fairness inside a batching LLM server"}</H2>

      <Prose>{"DRR was designed for a link that sends one packet at a time, with each packet's size known when it is queued. A language-model server breaks both assumptions. With continuous batching it runs many requests at once, and a request's cost is not known when it is chosen, because its output length is not. Sheng and colleagues (\u201cFairness in Serving Large Language Models\u201d, OSDI 2024) adapt fair queueing to this setting with the "}<strong>{"virtual token counter"}</strong>{" (VTC)."}</Prose>

      <Prose>{"VTC keeps one counter "}<InlineMath>{"c_i"}</InlineMath>{" per tenant: the service it has received, weighted by token type. When a request with "}<InlineMath>{"p"}</InlineMath>{" input tokens is admitted, its tenant's counter rises by "}<InlineMath>{"w_p\\,p"}</InlineMath>{"; each generated token adds "}<InlineMath>{"w_q"}</InlineMath>{" as it is produced, so the unknown output is charged as it becomes known. Whenever a batch slot frees, the scheduler admits the oldest request of the tenant with the smallest counter among those with requests waiting. A tenant that returns after a quiet period has its counter raised to the smallest counter among waiting tenants, so idle time does not become saved credit: the same rule as DRR's reset. The paper proves that for two tenants that both have requests waiting throughout, their received service differs by at most"}</Prose>

      <MathBlock label="VTC fairness bound">{"\\begin{aligned}2\\max\\bigl(&w_p L_{\\text{input}},\\\\ &w_q M\\bigr),\\end{aligned}"}</MathBlock>

      <Prose>{"where "}<InlineMath>{"L_{\\text{input}}"}</InlineMath>{" is the longest input of any request and "}<InlineMath>{"M"}</InlineMath>{" the most tokens a running batch can hold, and that any work-conserving scheduler that cannot preempt must allow a difference of at least "}<InlineMath>{"w_q M"}</InlineMath>{", which is half the bound whenever "}<InlineMath>{"w_q M\\ge w_p L_{\\text{input}}"}</InlineMath>{", as with the paper's weights. Weighted VTC divides each tenant's increments by its weight. The paper's experiments use "}<InlineMath>{"w_p=1"}</InlineMath>{" and "}<InlineMath>{"w_q=2"}</InlineMath>{", following one provider's price ratio between input and output tokens, as the simulation here does."}</Prose>

      <Prose>{"The lab is a small server with 16 batch slots, each generating one token per step. Three tenants send requests: A, a chat app with short prompts and answers; B, a document tool with mid-sized ones; C, a batch job with 1,000–3,000-token prompts and 200–600-token answers, whose rate you set. Prefill is treated as instant, so a request holds a slot for as many steps as it has output tokens. What happens to the chat app's waiting time as the batch job floods the server, under three admission orders?"}</Prose>

      <RlqVtcLab />

      <Prose>{"At the default flood, first come, first served lets the batch job's backlog decide everything: C receives 84.5% of the weighted service, and the chat requests that do get in waited 2,057 steps at the median, with 215 still waiting at the end. Round robin over tenants looks fair but counts requests, not tokens. Each turn admits one request, and C's requests hold their slots about six times as long as A's, so C still receives 63.3% and chat waits 1,528 steps. VTC admits the chat requests almost as soon as they arrive (median 19 steps, 99th percentile 67), because the chat tenant's counter is always the lowest. The document tool, whose requests are larger, waits a few hundred steps, and C gets what remains while its own backlog grows. Slow the batch job down to one request every 1 to 160 steps and the server is no longer full: all three orders give almost the same shares, because there is nothing to arbitrate."}</Prose>

      <Prose>{"Production engines expose simpler controls. vLLM's scheduler offers first-come-first-served or a priority order in which each request carries a number; fair sharing among tenants is usually done in front of the engine, in a gateway that orders or holds requests per tenant, or in a custom scheduler. The VTC authors published their implementation with the paper."}</Prose>
    </section>

    <section>
      <Alias id="8-scaling" />
      <H2>{"10. One limit, many gateways"}</H2>

      <Prose>{"So far one process held each bucket. A real gateway runs on many machines behind a load balancer. If each keeps its own bucket for a tenant, the tenant's real limit is the per-machine limit times the number of machines it reaches: with ten gateways, ten times what it pays for. Per-machine buckets are still useful as a coarse first line, sized as a fraction of the global limit, but an exact limit needs one bucket that every gateway uses, in a shared store such as Redis."}</Prose>

      <Prose>{"Sharing the state creates a failure of its own. The obvious code reads the level, decides at the gateway and writes the result back: two commands, with a network round trip between them."}</Prose>

      <RlqRace />

      <Prose>{"Both gateways read 6,000, both admit a 4,000-token request, and both write 2,000. The tenant spent 8,000 from a 6,000-token bucket, and the second write erased the first, so the store does not even record the overspend. In general, if "}<InlineMath>{"k"}</InlineMath>{" gateways read the level before any of them writes, all "}<InlineMath>{"k"}</InlineMath>{" can admit: the overspend is bounded by the number of overlapping read-and-write pairs, not by the number of machines, and it grows with the round-trip time and the request rate. The programme simulates gateways sending within 5 ms of each other with a 0.5 ms trip to the store."}</Prose>

      <Program file="race.py" />
      <Output file="race.py.stdout.txt" />

      <Prose>{"With only two gateways, 36.4% of trials admit both requests; with sixteen, 97.2% overspend, and one trial admitted eleven. The level left in the store is 2,000 in the most common outcome whatever happened, which is why this bug hides from dashboards. The atomic column admits exactly one every time. The fix is to make check-and-charge one operation on the store. Redis runs a Lua script atomically: \u201call server activities are blocked during its entire runtime\u201d, in its documentation's words. The script below is the token bucket of section 3 moved into the store."}</Prose>

      <Program file="token_bucket.lua" language="lua" />

      <Prose>{"The script takes the time from the store with "}<code>{"redis.call('TIME')"}</code>{" rather than trusting each gateway's clock, so gateways whose clocks disagree still refill one bucket consistently. Older Redis versions refused writes after a non-deterministic command such as "}<code>{"TIME"}</code>{", because scripts were replicated by re-running them; since Redis 5 the default replicates the script's effects instead, and since Redis 7 that is the only mode. All keys the script touches are passed in "}<code>{"KEYS"}</code>{", which Redis requires for scripts to work in a cluster. The bucket deletes itself once it would have refilled anyway, so idle tenants cost no memory. The Python side registers the script and calls it:"}</Prose>

      <Program file="redis_bucket.py" />

      <Prose>{"These two files need a running Redis server. They were not run for this page, so no output is shown; start "}<code>{"redis-server"}</code>{" locally and run "}<code>{"python redis_bucket.py"}</code>{" to try them. Their logic is the one "}<code>{"token_bucket.py"}</code>{" runs."}</Prose>

      <Prose>{"A round trip to the store on every request adds latency and load. Common mitigations keep the store authoritative while doing less work. The reference "}<code>{"envoyproxy/ratelimit"}</code>{" service, which Envoy proxies consult over gRPC, keeps a local cache of keys already known to be over their limit, so a tenant being refused does not cost a Redis call per request. Gateways can also take credit from the shared bucket in small batches and spend it locally, accepting a bounded error. Hot tenants can be spread over store shards by hashing their keys. Finally, decide in advance what happens when the store is unreachable. Stripe's description of its limiters (2017) has them fail open, so that a limiter bug does not take the API down; a provider protecting scarce GPUs may prefer to fall back to conservative per-machine buckets."}</Prose>
    </section>

    <section>
      <H2>{"11. Quotas, hierarchies and billing periods"}</H2>

      <Prose>{"A quota is a budget for a period: a ledger of tokens or money spent, checked before each request and charged after it. It is a slow rate limit with no refill until the period resets, and the same reserve-and-refund question arises, with larger sums at stake. The programme first runs four requests, each reserving 4,000 tokens of a 20,000-token budget, two of which fail part-way."}</Prose>

      <Program file="quota_ledger.py" />
      <Output file="quota_ledger.py.stdout.txt" />

      <Prose>{"When the ledger is settled only on success, the two failed requests keep their 8,000 reserved tokens forever, and the tenant has 6,900 left instead of 12,400. Putting the settlement in a "}<code>{"finally"}</code>{" block runs it on every exit path; the request that crashed after 2,500 tokens is charged for those 2,500, which is a billing policy decision that should be written down. In a distributed system the same rule appears as an idempotent settlement keyed by request ID, run by a cleanup job for requests whose worker vanished."}</Prose>

      <Prose>{"When a quota runs out, it stays out until the reset, so the error must say so. A 429 with a "}<code>{"Retry-After"}</code>{" of a few seconds would invite pointless retries for days. Anthropic's spend-cap response is a useful model: it is a 429 with its own error code, a message giving the date access resumes, and no "}<code>{"retry-after"}</code>{" header."}</Prose>

      <RlqQuotaMonth />

      <Prose>{"Where the reset falls has to be defined exactly. For a subscription that starts on 31 January, a reset on the first of each calendar month gives a first period of one day, so the first month needs to be prorated. Resetting every 30 days drifts against the calendar (2 March, 1 April, 1 May). Resetting on the same day each month must clamp to the month's end (28 February, 31 March, 30 April), so periods are 28 to 31 days long. All three are defensible; what matters is that the rule is stored with the subscription and the reset times are kept as explicit UTC timestamps, not recomputed from local dates when a reset is due. A daily reset at local midnight fires an hour early or late on daylight-saving days."}</Prose>

      <Prose>{"Time itself needs care in every limiter. Elapsed time within one process should come from a monotonic clock ("}<code>{"time.monotonic()"}</code>{" in Python), which never goes backwards. Wall-clock time can: NTP corrections step it, and a leap second inserted as a step repeats a second. Some operators smear a leap second instead, slowing their clocks slightly over a day, which keeps wall time moving forwards but makes it disagree with unsmeared clocks by up to half a second. Across machines, the store's clock, as in the Lua script, is the simplest single source."}</Prose>

      <Prose>{"Limits are usually nested: an API key inside a project inside an organisation, each with its own bucket, and a request must pass every level. The programme's last lines show what nesting does to a high-priority key."}</Prose>

      <RlqFloor />

      <Prose>{"Without a floor, the organisation's batch key spends 95,000 of the 100,000 tokens and the interactive key's 15,000-token request is refused, although it used nothing: "}<strong>{"priority inversion"}</strong>{" through a shared limit. Keeping 20,000 tokens that only the interactive key may use fixes it, at the price of capacity the batch key cannot touch. Network quality-of-service schemes do the same: a reserved minimum for the important class, with the rest shared."}</Prose>

      <Prose>{"Quotas also attract abuse. A generous allowance for freshly opened accounts invites people to open accounts repeatedly. Tie such allowances to something costly to repeat (a verified payment method or organisation) rather than to account creation, and watch for accounts that spend the whole allowance at once."}</Prose>
    </section>

    <section>
      <Alias id="5-production-reality" />
      <Alias id="7-decision-matrix" />
      <Alias id="9-failure-modes" />
      <H2>{"12. Clients, errors and choosing a design"}</H2>

      <Prose>{"A limit is only as good as the clients' reaction to it. The answers should tell a client which situation it is in:"}</Prose>

      <ul>
        <li><strong>{"429 with Retry-After"}</strong>{": too fast for now. Wait at least that long. OpenAI's guide notes that refused requests also count against its per-minute limits, so immediate resending makes things worse."}</li>
        <li><strong>{"A size error (400 or 413)"}</strong>{": the request can never fit the bucket. Make it smaller or move to a tier with a larger capacity."}</li>
        <li><strong>{"A quota error"}</strong>{": the period's budget is spent. Retrying before the stated date cannot succeed."}</li>
        <li><strong>{"503, or 529 on the Claude API"}</strong>{": the server, not the tenant, is overloaded. Retry with back-off."}</li>
      </ul>

      <Prose>{"Clients that all retry after the same delay come back together. Exponential back-off with random jitter spreads them out, and a retry budget caps retries as a share of traffic; the "}<a href={lesson('inference-system-architecture-end-to-end', '7-overload-feeds-itself')}>{"architecture lesson's retry-storm lab"}</a>{" measures both. Two other client habits interact with limits. A client that sends a hedged duplicate after a delay, to cut its tail latency (Dean and Barroso, \u201cThe Tail at Scale\u201d, 2013), uses capacity twice, so hedges must be charged and capped like any other request. And streaming clients that disconnect should cancel generation, or the server keeps generating, and charging, tokens nobody reads."}</Prose>

      <Prose>{"Bringing the sections together:"}</Prose>

      <Table label="Which mechanism answers which question" headers={['question', 'mechanism', 'what it costs']} rows={[
        ['How fast may this tenant send, with bursts?', 'token bucket or GCRA, in tokens and requests', 'two numbers (or one) per tenant; a burst of up to C'],
        ['Must the downstream see a smooth rate?', 'leaky bucket as a queue', 'added delay; drops when the queue is full'],
        ['Exactly L per window, for audit?', 'sliding log', 'memory per request in the window'],
        ['Approximately L per window, cheaply?', 'sliding counter', 'errors near the limit, in both directions'],
        ['Output length unknown at admission?', 'reserve-and-refund, or charge as generated', 'refused work, or bounded overshoot'],
        ['Too many long requests at once?', 'concurrency limit, KV-aware admission', 'a queue that needs its own bound'],
        ['Who goes next when the server is full?', 'DRR across queues; VTC inside a batching engine', 'a counter per tenant; fairness only among waiting tenants'],
        ['One limit across many gateways?', 'atomic script in a shared store', 'a round trip per decision, unless cached'],
        ['How much this month?', 'quota ledger, settled on every exit path', 'exact reset rules and error messages'],
      ]} />

      <Prose>{"Production systems stack these: a coarse per-gateway bucket, an exact shared bucket per tenant and dimension, a quota ledger for billing, admission control at each engine and a fair scheduler where tenants meet. Each closes a gap the others leave open."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-exercises" />
      <H2>{"Practice"}</H2>

      <Prose>{"Each task changes the numbers or the setting of an example in the lesson. Try it before opening the hint, and the hint before the solution."}</Prose>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"1. Burst against sustained rate"}</H3>
        <Prose>{"A tenant's bucket has capacity 90,000 tokens and refills 1,500 per second. (a) Can it send one 85,000-token request every 60 seconds forever without a refusal? (b) Starting from a full bucket, it sends 50,000-token requests 15 s apart. Which of the first three are admitted, and what does the first refusal's Retry-After say? (c) What should a 120,000-token request get? (d) For requests of "}<InlineMath>{"n\\le C"}</InlineMath>{" tokens, what is the shortest steady spacing, and how many can be sent at once from a full bucket?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Track the level: subtract each admitted request, add 1,500 per second of gap, and cap at 90,000. A refused request leaves the level unchanged."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) Yes. After each request the level is at least 90,000 − 85,000 = 5,000, and 60 s add 90,000, so the bucket is full again (refilling the 85,000 takes about 56.7 s). (b) The first leaves 40,000. Fifteen seconds add 22,500, so the second finds 62,500 and is admitted, leaving 12,500. The third finds 35,000, 15,000 short: refused with Retry-After "}<InlineMath>{"\\lceil 15{,}000/1{,}500\\rceil=10"}</InlineMath>{" s. (c) A size error, not 429: it exceeds the capacity, so no wait helps. (d) The steady spacing is "}<InlineMath>{"n/R"}</InlineMath>{", because each request must be repaid by refill; for 50,000 tokens that is about 33.3 s. From a full bucket, "}<InlineMath>{"\\lfloor C/n\\rfloor"}</InlineMath>{" can go at once: one 50,000-token request here, since two would need 100,000."}</Prose></details>
      </section>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"2. A seam measured in requests"}</H3>
        <Prose>{"A limit allows 600 requests per 10 minutes, with windows starting on the hour and every 10 minutes after. A client sends 600 requests at 09:59:50 and another 600 at 10:02:00. How many of the second burst does each rule admit: fixed window, sliding log, sliding counter? How many requests does the sliding counter let into the 10 minutes ending at 10:02:00? Then describe a first burst for which the counter admits fewer than the log would."}</Prose>
        <details><summary>Hint</summary><Prose>{"At 10:02:00, two minutes of the current window have passed. The counter weights the previous window's count by the share of it still inside the last 10 minutes."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Fixed window: the count reset at 10:00, so all 600 are admitted: 1,200 requests in 2 minutes 10 seconds. Sliding log: the 600 sent at 09:59:50 are within the last 10 minutes until 10:09:50, so none of the second burst is admitted. Sliding counter: the previous window's 600 are weighted by "}<InlineMath>{"(600-120)/600=0.8"}</InlineMath>{", an estimate of 480, so 120 more are admitted. The true count for 09:52:00–10:02:00 is then 720, 20% over the limit, because the previous window's traffic came at its very end. If instead the first 600 had been sent at 09:50:10, they are outside the 10 minutes ending at 10:02:00, so the log would admit all 600; the counter still estimates 480 and admits only 120."}</Prose></details>
      </section>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"3. Trace deficit round robin with other weights"}</H3>
        <Prose>{"Three queues have weights A 3, B 2, C 1 and a quantum of 500 tokens per unit of weight. A holds requests of 700, 900 and 400 tokens; B holds 1,100 and 300; C holds 600 and 200. Trace the visits until all queues are empty and give the order of service. What long-run token shares would the weights give if every queue always had work? Why does C serve nothing in round 1? What would go wrong if counters were not reset when a queue empties?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Credits per visit are 1,500, 1,000 and 500. A request is served only if it costs no more than the current credit."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Round 1: A gets 1,500, serves 700 and keeps 800 (900 does not fit). B gets 1,000; its 1,100 does not fit, so it keeps 1,000. C gets 500; its 600 does not fit, so it keeps 500. Round 2: A has 2,300 and serves 900 and 400, then empties and resets to 0. B has 2,000 and serves 1,100 and 300, then resets. C has 1,000 and serves 600 and 200, then resets. Order: A700, A900, A400, B1,100, B300, C600, C200. Long-run shares with every queue busy: 3/6, 2/6 and 1/6, that is 50%, 33.3% and 16.7%. C serves nothing in round 1 because its first request is larger than its quantum; it saves credit for one round instead. Without the reset, a tenant that falls idle could keep a large counter and later spend it in one burst, delaying everyone else by far more than one turn. You can check the trace by calling "}<code>{"drr_trace"}</code>{" from "}<code>{"fair_queue.py"}</code>{" with these queues, weights and "}<code>{"quantum=500"}</code>{"."}</Prose></details>
      </section>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"4. Measure the race on a different bucket"}</H3>
        <Prose>{"A shared bucket holds 9,000 tokens and requests cost 2,500. (a) Five gateways all read the level before any writes. How many requests are admitted, how many tokens are spent, and what level does the store show afterwards? (b) Copy "}<code>{"race.py"}</code>{" and "}<code>{"rl_common.py"}</code>{", set "}<code>{"LEVEL = 9_000"}</code>{", "}<code>{"COST = 2_500"}</code>{" and "}<code>{"SPREAD = 10.0"}</code>{", and run gateway counts 2, 4 and 6 (in that order, with the programme's seed). Report the mean admitted and the share of trials over budget for each, and what the atomic version admits."}</Prose>
        <details><summary>Hint</summary><Prose>{"In (a), every gateway decides from the same reading. The last write wins, and every write is the reading minus one request's cost. In (b), change only the three constants and the tuple of gateway counts."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) All five see 9,000 ≥ 2,500 and admit: 12,500 tokens spent from 9,000, while at most 3 requests (7,500 tokens) should have been admitted. Every gateway writes 9,000 − 2,500 = 6,500, so the store shows 6,500 left, as if only one request had been served. (b) A Python 3.12 run prints: 2 gateways, mean 2.00 admitted, 0.0% over budget (two requests fit anyway); 4 gateways, mean 3.76, 76.2% over; 6 gateways, mean 4.71, 88.2% over. The atomic version admits 2 with two gateways and 3 with four or six, every time. Spreading the arrivals over 10 ms instead of 5 ms gives reads more chance to see earlier writes, but the overspend remains common."}</Prose></details>
      </section>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"5. What a refund is worth"}</H3>
        <Prose>{"Clients set max_tokens = 2,048, and the model stops at a length that is uniform over the integers 50 to 2,048. (a) What fraction of the reserved tokens is generated on average? (b) A tenant has a monthly quota of 50,000,000 output tokens. How many requests does it get if the provider charges reservations, and how many if it charges generated tokens? (c) By what factor would quotas need to rise to give the same number of requests under reservation charging? (d) For which output-length distribution do the two coincide?"}</Prose>
        <details><summary>Hint</summary><Prose>{"The mean of a uniform distribution over the integers a to b is (a + b)/2."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) The mean length is (50 + 2,048)/2 = 1,049, so 1,049/2,048 ≈ 51.2% of each reservation is used. (b) Charging reservations: 50,000,000/2,048 ≈ 24,414 requests. Charging generated tokens: about 50,000,000/1,049 ≈ 47,664. (c) 2,048/1,049 ≈ 1.95. (d) Only when every response uses its full max_tokens. The admission side is separate: even with a refund, a reservation must be available at admission, which is what refused requests in section 6's lab."}</Prose></details>
      </section>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"6. Diagnose a tenant's 429s"}</H3>
        <Prose>{"A tenant on an API with a 1,000,000 tokens-per-minute limit reports 429s although its dashboard shows about 90,000 tokens used per minute. It sends 40 requests a minute, each with about 1,500 input tokens, and responses average 700 tokens; its code sets max_tokens to 24,000. The provider documents that a request counts as the larger of max_tokens and an estimate from the request's length. Explain the 429s and propose a fix and a check."}</Prose>
        <details><summary>Hint</summary><Prose>{"Compute what the limiter counts per request, not what the tenant uses."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Each request counts at least 24,000 tokens at admission, so 40 requests a minute count about 960,000, close to the limit; any burst crosses it. What the tenant actually uses is about 40 × 2,200 = 88,000. The limiter is charging the reservation, not the use. Fix: set max_tokens near the longest answer the application needs, for example 2,000, which brings the counted amount to roughly what is used. Check: read the remaining-tokens response headers before and after the change, and confirm that 429s stop at the same traffic. If the application genuinely needs occasional long answers, send those with a larger max_tokens and keep the default small."}</Prose></details>
      </section>

      <section className="rlq-practice" data-lesson-exercise>
        <H3>{"7. Design limits for a reseller"}</H3>
        <Prose>{"You run an API that resells one model's capacity to three customer organisations: a support chatbot that needs replies within 2 s, a research team that sends long-context analysis jobs, and a start-up on a small monthly plan. Each organisation has several API keys. Design the limits (dimensions, nesting, quotas), the admission rule and the scheduler, and give criteria a reviewer can check."}</Prose>
        <details><summary>Hint</summary><Prose>{"Decide what each mechanism in section 12's table protects, then which customer needs which protection. Remember the floor in section 11 and the tenant shapes in section 9's lab."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"One reasonable design: per key and per organisation token buckets for input and output tokens plus a request bucket, held in a shared store with an atomic script; per-organisation monthly quotas with settlement in a cleanup path and errors that state the reset date; a concurrency limit per organisation sized from Little's law (the research team's long requests need more slots per request per second); a floor inside each organisation for keys marked interactive; at the engine, KV-aware admission with a bounded queue and weighted VTC across organisations, with weights from the plans and a higher weight or a reserved share for the chatbot. Criteria: the chatbot's 99th-percentile time to first token stays under 2 s while the research team submits its largest jobs; no organisation's token use in any minute exceeds C + 60R for its bucket; quotas never drift (sum of settled charges equals the billing records); a crashed worker leaves no reservation held for more than the cleanup interval; and two gateways under test cannot admit more than the bucket allows. Other designs, such as a separate pool for long-context jobs, are valid if they meet the same criteria."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://stripe.com/blog/rate-limiters">{"Stripe: Scaling your API with rate limiters"}</a>{" (Paul Tarjan, March 2017). A practitioner's account of four limiters in production: request rate, concurrent requests and two load shedders, with Redis-backed token buckets. Read after section 10."}</li>
        <li><a href="https://blog.cloudflare.com/counting-things-a-lot-of-different-things/">{"Cloudflare: How we built rate limiting capable of scaling to millions of domains"}</a>{" (June 2017). The sliding counter of section 5, why it was chosen, and its measured error on their traffic."}</li>
        <li><a href="https://brandur.org/rate-limiting">{"Brandur Leach: Rate limiting, cells, and GCRA"}</a>{" (September 2015). A short derivation of GCRA from the leaky bucket, with the one-timestamp state of section 4."}</li>
        <li><a href="https://www.usenix.org/conference/osdi24/presentation/sheng">{"Sheng et al.: Fairness in Serving Large Language Models"}</a>{" (OSDI 2024; also arXiv 2401.00588). Section 4 defines VTC and proves the bounds quoted in section 9; the experiments compare it with first-come-first-served and per-client request limits. Needs the fair-queueing idea of section 8."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"Pages were read on 9 December 2026 unless a date is given."}</Prose>
      <ul>
        <li><a href="https://platform.claude.com/docs/en/api/rate-limits">{"Anthropic, Rate limits"}</a>{": token bucket; RPM, ITPM and OTPM per model class; cache reads excluded from ITPM; OTPM counts generated tokens and not max_tokens; spend caps and their 429 without retry-after; ramp limits; organisation-level limits."}</li>
        <li><a href="https://developers.openai.com/api/docs/guides/rate-limits">{"OpenAI, Rate limits"}</a>{": RPM, RPD, TPM, TPD and IPM; the larger of max_tokens and an estimate; organisation and project scope; refused requests count; Retry-After as a minimum."}</li>
        <li><a href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html">{"Amazon API Gateway, Throttle requests"}</a>{": token bucket with rate and burst (bucket size); throttles and quotas applied as best-effort targets."}</li>
        <li>{"Demers, Keshav and Shenker, “Analysis and Simulation of a Fair Queueing Algorithm”, SIGCOMM 1989, "}<a href="https://doi.org/10.1145/75246.75248">{"doi:10.1145/75246.75248"}</a>{": weighted fair queueing (section 8)."}</li>
        <li>{"Shreedhar and Varghese, “Efficient Fair Queuing Using Deficit Round-Robin”, SIGCOMM 1995, "}<a href="https://doi.org/10.1145/217391.217453">{"doi:10.1145/217391.217453"}</a>{": deficit counters, quanta and constant work per packet (section 8); the algorithm as summarised in "}<a href="https://en.wikipedia.org/wiki/Deficit_round_robin">{"the deficit round robin article"}</a>{"."}</li>
        <li>{"Sheng, Cao, Li, Zhu, Li, Zhuo, Gonzalez and Stoica, "}<a href="https://arxiv.org/abs/2401.00588">{"Fairness in Serving Large Language Models"}</a>{", OSDI 2024: VTC, the counter lift, Lemma 4.3 and Theorems 4.4 and 4.8 (section 9)."}</li>
        <li><a href="https://redis.io/docs/latest/develop/programmability/eval-intro/">{"Redis, Scripting with Lua"}</a>{": atomic execution, keys passed in KEYS, effects replication by default since Redis 5 and the only mode since Redis 7 (section 10)."}</li>
        <li><a href="https://github.com/envoyproxy/ratelimit">{"envoyproxy/ratelimit"}</a>{": descriptors, Redis backend and the local cache of over-limit keys (section 10)."}</li>
        <li><a href="https://developers.google.com/time/smear">{"Google, Leap smear"}</a>{": a 24-hour linear smear compared with inserting a repeated second (section 11)."}</li>
        <li><a href="https://docs.vllm.ai/en/v0.11.0/api/vllm/config/scheduler.html">{"vLLM scheduler configuration"}</a>{" (v0.11.0): the fcfs and priority policies (section 9)."}</li>
        <li>{"Dean and Barroso, “The Tail at Scale”, Communications of the ACM 56(2), 2013: hedged requests (section 12)."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them, and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes the synthetic inputs. The shared helper "}<a href={CODE + 'rl_common.py'} download>{"rl_common.py"}</a>{" must sit in the same folder as the programmes that import it. Each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8 and only the standard library."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: limits act at several points and timescales, and for language models they count tokens as well as requests. A token bucket admits bursts up to its capacity and a sustained rate equal to its refill; GCRA is the same meter in one number, and a leaky queue smooths output at the cost of delay. Window counters trade memory for accuracy near the limit. Unknown output lengths force a choice between reserving and charging as generated. Concurrency limits protect memory, fair schedulers share the server only among tenants that are waiting, and a limit shared by many gateways must be checked and charged in one atomic step. Quotas need exact resets and settlement on every exit path."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: trace a token bucket's decisions and Retry-After values for a schedule; say when a fixed window, a sliding log or a sliding counter admits a request near a boundary; choose between reserve-and-refund and charging generated tokens for a workload; trace deficit round robin and explain why VTC protects a light tenant; show how two gateways overspend a shared bucket and how a script prevents it; and define a quota's reset and failure handling precisely."}</Prose>
      <Prose>{"Next, "}<a href={lesson('guardrails-input-output-filtering-safety-layers')}>{"Guardrails, Input/Output Filtering & Safety Layers"}</a>{" covers the other checks the gateway makes before a request reaches a model, and on the tokens that come back."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Rate Limiting, Quota Management & Fairness',
  slug: 'rate-limiting-quota-management-fairness',
  readTime: '~65 min read + 75 min practice',
  content: RateLimitingLesson,
};
