import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { RrLayers, RrPool, RrCountWork, RrTwoChoices, RrBoundedWalk, RrDrainTimeline } from '../../components/lesson-labs/RequestRoutingDrawings.jsx';
import { RrChoicesLab, RrRingLab, RrAffinityLab } from '../../components/lesson-labs/RequestRoutingLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/request-routing.css';

const CODE = '/learn-code/request-routing/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file.split('/').at(-1)} filename={file.split('/').at(-1)} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="rr-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

function RequestRoutingLesson() {
  return <div className="lesson-flow rr-flow">
    <section>
      <Prose>{"A chat service runs four copies of the same model. A request arrives carrying a 3,000-token system prompt that one of those copies processed a few seconds ago. Should the request go back to that copy, which can skip most of the prompt's work but already has a queue, or to an idle copy that must start from scratch? Answering that question, many times a second and with incomplete information, is request routing."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" place routing decisions in a serving stack; explain why counting requests misjudges load when work varies; analyse random, two-choice and shortest-queue assignment; build a consistent-hash ring with virtual nodes and bounded loads; compare affinity and balance in a simulated pool with prefix caches; configure the same policies in ordinary proxies; and keep a router's view of health current during failures and deployments."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('queueing-theory-for-llm-serving')}>{"Queueing Theory for LLM Serving"}</a>{" (utilisation, waiting versus service, the M/G/1 wait and its section on routing by remaining work); "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching & Prompt Caching"}</a>{" (what a cached prefix saves and why a warm worker can still lose to a cold one); "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching & PagedAttention"}</a>{" (what one engine does with the requests it receives). "}<a href={lesson('inference-system-architecture-end-to-end')}>{"Inference System Architecture"}</a>{" shows where the router sits among the other serving components."}</Prose>

      <Prose opening="route">{"Read sections 1–8 in order; each builds the next. Section 5's theory paragraph and section 9's product survey can be skimmed on a first pass. The three labs run small simulations in your browser; the same models are in the Python programmes, which print the numbers quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-why-it-exists" />
      <Alias id="2-core-intuition" />
      <H2>{"1. Four decisions between a client and a GPU"}</H2>

      <Prose>{"Before choosing a policy, locate the decision. A request usually passes several routers, and each can only use what it can see. Follow the white path in the drawing."}</Prose>

      <RrLayers />

      <Prose>{"The first box is a "}<strong>{"layer 4"}</strong>{" (L4) balancer. It works on TCP connections and sees source and destination addresses and ports, not the HTTP request inside. It is cheap and protocol-agnostic. Its only notion of stickiness is "}<strong>{"IP hashing"}</strong>{": hash the client's address and always send that address to the same backend. That breaks behind network address translation (NAT): an office, a cloud NAT gateway or a mobile carrier can put thousands of users behind one source address, and IP hashing then sends all of them to one backend. Use L4 to spread connections, not to express which user or prompt belongs where."}</Prose>

      <Prose>{"The "}<strong>{"layer 7"}</strong>{" (L7) gateway parses HTTP. It can read the path, headers, an API key and the JSON body, including the "}<code>{"model"}</code>{" field. Parsing costs a little CPU per request, which is negligible beside seconds of generation. Its first job here is to pick the "}<strong>{"model pool"}</strong>{": the set of instances that serve the requested model, adapter or hardware tier."}</Prose>

      <Prose>{"Inside the pool, an "}<strong>{"instance picker"}</strong>{" chooses one server. This is the decision the rest of the lesson studies. It can use the prompt (to find a server that already holds its prefix) and live load signals (how much work each server has queued). In small deployments the gateway and the picker are one process; in larger ones the picker is a separate service the gateway asks for each request."}</Prose>
    </section>

    <section>
      <H2>{"2. Why model instances are not interchangeable"}</H2>

      <Prose>{"For identical stateless web servers, any free server is as good as any other. Two facts break that for language models. Here is a pool at one instant, drawn as the picker would like to see it."}</Prose>

      <RrPool />

      <Prose>{"Read one row at a time. Instance A has one request queued, 2.2 s of work; B has three short ones, 2.1 s in total; C has two long ones; D has two short ones. Next to each queue, the drawing shows the three system prompts whose key/value state that instance holds. The arriving request uses prompt P1, which is resident on C and D."}</Prose>

      <Prose>{"The first fact is "}<strong>{"state"}</strong>{". An instance that holds P1's keys and values can skip recomputing those 3,000 prompt tokens; in this pool that cuts the request's service from 2.2 s to 0.7 s. "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching"}</a>{" explains what is stored and when it is valid. To the router, it means the cost of a request depends on where it goes."}</Prose>

      <Prose>{"The second fact is "}<strong>{"variable work"}</strong>{". Requests differ by orders of magnitude in prompt length and output length, and the output length is unknown until generation ends. A count of requests says little about how long a new arrival will wait."}</Prose>

      <Prose>{"Now read the arrows. "}<strong>{"Round robin"}</strong>{" ignores both facts and sends the request to the next instance in rotation, B, where it finishes at 4.3 s. "}<strong>{"Fewest requests"}</strong>{" counts queues and picks A (one request), finishing at 4.4 s. "}<strong>{"Prefix hash owner"}</strong>{" always sends P1 to the instance a hash assigns it, C, which holds the prompt but has 4.4 s of work queued, so the request finishes at 5.1 s. "}<strong>{"Least finish time"}</strong>{" adds each instance's queued work to the request's service there and picks D: 1.4 s of queue plus 0.7 s of service, finishing at 2.1 s."}</Prose>

      <Prose>{"Two forces appear in that comparison and recur through the lesson. "}<strong>{"Affinity"}</strong>{" pulls requests that share a prefix towards the instances that hold it. "}<strong>{"Balance"}</strong>{" pushes work away from instances that are already busy. Pure affinity creates hot spots when one prompt is popular; pure balance throws away cached work. Each policy below chooses a point between them, and the rest of the lesson measures where."}</Prose>
    </section>

    <section>
      <Alias id="3-mathematical-foundation" />
      <H2>{"3. Variable work makes every queue wait longer"}</H2>

      <Prose>{"Start with a single instance to see how much variability itself costs. Suppose 30% of requests take 10 s and 70% take 0.5 s. The mean service time is"}</Prose>

      <MathBlock label="Mean service time of the mix">{"\\mathbb{E}[S]=0.3\\times 10+0.7\\times 0.5=3.35\\ \\text{s}."}</MathBlock>

      <Prose>{"The spread is measured by the "}<strong>{"coefficient of variation"}</strong>{" "}<InlineMath>{"C_s"}</InlineMath>{", the standard deviation divided by the mean. Here "}<InlineMath>{"\\mathbb{E}[S^2]=0.3\\times 100+0.7\\times 0.25=30.175"}</InlineMath>{", the variance is "}<InlineMath>{"30.175-3.35^2=18.95"}</InlineMath>{", and "}<InlineMath>{"C_s=\\sqrt{18.95}/3.35\\approx 1.300"}</InlineMath>{"."}</Prose>

      <Prose>{"For one first-come-first-served server with Poisson arrivals at utilisation "}<InlineMath>{"\\rho"}</InlineMath>{", the Pollaczek–Khinchine formula from the "}<a href={lesson('queueing-theory-for-llm-serving')}>{"queueing lesson"}</a>{" gives the mean wait before service:"}</Prose>

      <MathBlock label="Pollaczek–Khinchine mean wait">{"W_q=\\frac{\\rho}{1-\\rho}\\cdot\\frac{1+C_s^2}{2}\\cdot\\mathbb{E}[S]."}</MathBlock>

      <Prose>{"The middle factor is "}<InlineMath>{"(1+1.300^2)/2\\approx 1.344"}</InlineMath>{". At "}<InlineMath>{"\\rho=0.8"}</InlineMath>{" the wait is about 18.0 s, against 13.4 s for exponential service with the same mean. When arrivals are not Poisson, Kingman's approximation replaces the 1 with the arrivals' own squared coefficient of variation. Both formulas describe one server; for a pool of "}<InlineMath>{"c"}</InlineMath>{" servers sharing one queue, the Allen–Cunneen approximation applies the same variability factor to the M/M/c wait. A router does not remove this variability, but a poor one adds to it by putting long and short requests behind each other unevenly."}</Prose>

      <Prose>{"These figures come from the first part of a short programme. Its other two parts are used in sections 4 and 10."}</Prose>

      <Program file="routing_basics.py" />
      <Output file="routing_basics.py.stdout.txt" />
    </section>

    <section>
      <H2>{"4. Counting requests is not measuring work"}</H2>

      <Prose>{"The most common load signal is a count: open connections in NGINX's "}<code>{"least_conn"}</code>{", active requests in Envoy's least-request balancer. With variable work, a count can point the wrong way. Two instances on one time axis show how."}</Prose>

      <RrCountWork />

      <Prose>{"A holds two requests and B four, so a counting router picks A. But A's two requests are long: 11.0 s of work against B's 2.6 s. The new request waits behind A's backlog and finishes at 12.2 s instead of 3.8 s. The third line of the programme output above reproduces this choice."}</Prose>

      <Prose>{"Routing by work needs an estimate of each queued request's remaining work, and the estimate is the hard part. Prompt length is known at arrival; output length is not. A router can use the requested maximum tokens, a per-client average, or a learned predictor, and every choice will sometimes be wrong. The "}<a href={lesson('queueing-theory-for-llm-serving')}>{"queueing lesson's section 13"}</a>{" works through an exact-work oracle and shows how an estimation error can reverse its decision. In LLM engines a further correction applies: continuous batching runs many requests at once, so an instance's backlog is better measured in tokens of prefill and decode still to do than in a strict first-come-first-served sum. The simulation in section 8 keeps the simpler one-at-a-time model so the arithmetic stays visible."}</Prose>
    </section>

    <section>
      <H2>{"5. Sampling two instances instead of all of them"}</H2>

      <Prose>{"Finding the least-loaded instance means asking every instance for its load on every request. With hundreds of instances and several routers, that is both expensive and stale by the time the answer arrives. A cheaper rule samples a few."}</Prose>

      <RrTwoChoices />

      <Prose>{"The rule is "}<strong>{"power of two choices"}</strong>{": draw two instances uniformly at random and send the request to the one with the shorter queue. It reads two load values per request instead of "}<InlineMath>{"n"}</InlineMath>{". Envoy's least-request balancer does this by default; NGINX offers it as "}<code>{"random two least_conn"}</code>{" and HAProxy as "}<code>{"balance random(2)"}</code>{"."}</Prose>

      <Prose>{"Why should one extra sample help so much? Mitzenmacher's 2001 analysis of the "}<strong>{"supermarket model"}</strong>{" makes it precise. There are "}<InlineMath>{"n"}</InlineMath>{" servers; jobs arrive as a Poisson stream at total rate "}<InlineMath>{"\\lambda n"}</InlineMath>{" with "}<InlineMath>{"\\lambda<1"}</InlineMath>{"; each server takes exponential time with mean 1 per job; each job samples "}<InlineMath>{"d"}</InlineMath>{" servers and joins the shortest. Let "}<InlineMath>{"s_i"}</InlineMath>{" be the share of servers holding at least "}<InlineMath>{"i"}</InlineMath>{" jobs. As "}<InlineMath>{"n"}</InlineMath>{" grows, the equilibrium is"}</Prose>

      <MathBlock label="Supermarket-model tail fractions">{"s_i=\\lambda^{i}\\ \\ (d=1),\\qquad s_i=\\lambda^{(d^{i}-1)/(d-1)}\\ \\ (d\\ge 2)."}</MathBlock>

      <Prose>{"With random assignment each server is an independent M/M/1 queue and the tail shrinks geometrically: each extra job multiplies the share by "}<InlineMath>{"\\lambda"}</InlineMath>{". With two choices the exponent doubles at each step ("}<InlineMath>{"1,3,7,15,\\dots"}</InlineMath>{"), so the tail falls doubly exponentially. Intuitively, a job lands on a server with "}<InlineMath>{"i"}</InlineMath>{" or more jobs only if both samples have at least "}<InlineMath>{"i-1"}</InlineMath>{", which squares an already small probability. The same paper shows a third choice gains only a constant factor more. A static version of the effect is older: placing "}<InlineMath>{"n"}</InlineMath>{" balls into "}<InlineMath>{"n"}</InlineMath>{" bins one random choice at a time gives a maximum load near "}<InlineMath>{"\\ln n/\\ln\\ln n"}</InlineMath>{", while taking the emptier of "}<InlineMath>{"d\\ge 2"}</InlineMath>{" choices gives "}<InlineMath>{"\\ln\\ln n/\\ln d+\\Theta(1)"}</InlineMath>{" (Azar, Broder, Karlin and Upfal). Keep the two results apart: one is about the heaviest bin when nothing leaves, the other about queue-length shares in a system where jobs arrive and depart."}</Prose>

      <Prose>{"Scanning all "}<InlineMath>{"n"}</InlineMath>{" servers is "}<strong>{"join the shortest queue"}</strong>{" (JSQ). For identical exponential servers with every queue length known, Winston (1977) showed that joining the shortest line is optimal in a strong sense, but JSQ is not described by the formula above, which is for fixed "}<InlineMath>{"d"}</InlineMath>{". The lab runs all three on the same seeded event sequence. Does two choices get most of the way from random to JSQ, and how does the answer change with the number of servers and the load?"}</Prose>

      <RrChoicesLab />

      <Prose>{"At the default 100 servers and load 0.9, random assignment leaves almost half the servers with six or more jobs, while two choices puts fewer than one in 300 there; the solid two-choices line follows its dashed large-"}<InlineMath>{"n"}</InlineMath>{" formula except in the rarest tail. JSQ is better again but needs the full scan. Move to 20 servers: two choices drifts above its formula, because the formula describes the limit of many servers. Lower the load to 0.5 and the gaps shrink, since most servers are idle anyway: mean times of about 1.96, 1.26 and 1.00. The simulations count jobs, not work; section 4's caution applies to each sampled comparison."}</Prose>

      <Prose>{"The simulations share one small helper file, "}<code>{"routing_common.py"}</code>{": a seeded random generator, the 32-bit hash used for ring points and a percentile function. The labs on this page use the same recipes, which is why its numbers match the programmes. Keep it in the same folder as the programmes that import it."}</Prose>

      <Program file="routing_common.py" />
      <Program file="choices_sim.py" />
      <Output file="choices_sim.py.stdout.txt" />
    </section>

    <section>
      <H2>{"6. Sending a prompt back to where it is cached"}</H2>

      <Prose>{"Load-based policies ignore which instance holds which prompt. The simplest affinity rule hashes a key derived from the prompt, for example a digest of the system prompt or a conversation ID, and takes it modulo the number of instances:"}</Prose>

      <MathBlock label="Modulo assignment">{"\\text{instance}(k)=h(k)\\bmod N."}</MathBlock>

      <Prose>{"Requests with the same key always meet the same instance, as long as "}<InlineMath>{"N"}</InlineMath>{" does not change. When an instance is added, almost every key changes instance: a key stays put only if "}<InlineMath>{"h\\bmod N=h\\bmod(N+1)"}</InlineMath>{", which for a uniform hash happens for about "}<InlineMath>{"1/(N+1)"}</InlineMath>{" of keys. Going from 4 to 5 instances therefore moves about 80% of keys, and every moved key arrives at an instance whose cache does not hold its prefix."}</Prose>

      <Prose>{"A "}<strong>{"consistent-hash ring"}</strong>{" (Karger and colleagues, 1997) avoids this. Hash both instances and keys onto the same circle of "}<InlineMath>{"2^{32}"}</InlineMath>{" positions; a key belongs to the first instance point met walking clockwise from it. In the lab below, the outer arcs show which range each instance owns, the dots are keys coloured by their owner, and the white arc traces one key's clockwise walk. Here hue marks the instance."}</Prose>

      <RrRingLab />

      <Prose>{"Start with 4 points per instance and add E. Only the keys inside E's new arcs move, each to E; every other key keeps its owner and its cache. The share that moves is E's share of the ring, about one fifth in expectation. Now set one point per instance: E's single arc is short, so it takes only 7.5% of keys, and before E joins the busiest instance holds more than twice the mean. That is the problem "}<strong>{"virtual nodes"}</strong>{" solve: give each instance many points so its total share is a sum of many small arcs. With 64 points the busiest instance holds 1.17 times the mean in this sample, and with 256 points 1.05 times. Karger and colleagues show that a logarithmic number of points per instance suffices for balance with high probability; production defaults are larger (NGINX's consistent hash uses 160 points per unit of weight)."}</Prose>

      <Prose>{"The programme reproduces the readout for every point count, and a bridge builds a ring the way ketama-style libraries do, using only "}<code>{"hashlib"}</code>{" and "}<code>{"bisect"}</code>{" from Python's standard library. Lookup is a binary search over the sorted points: with 4 instances × 160 points that is 640 points and about 10 comparisons."}</Prose>

      <Program file="hash_ring.py" />
      <Output file="hash_ring.py.stdout.txt" />
      <Program file="ketama_bridge.py" />
      <Output file="ketama_bridge.py.stdout.txt" />
    </section>

    <section>
      <H2>{"7. Bounding the load that affinity can create"}</H2>

      <Prose>{"A ring spreads "}<em>{"keys"}</em>{" evenly, not "}<em>{"traffic"}</em>{". If one system prompt carries half the requests, its single owner receives half the requests however many virtual nodes there are. "}<strong>{"Consistent hashing with bounded loads"}</strong>{" (Mirrokni, Thorup and Zadimoghaddam) caps every instance at "}<InlineMath>{"\\lceil c\\cdot m/n\\rceil"}</InlineMath>{" items, where "}<InlineMath>{"m"}</InlineMath>{" is the number of items (here, requests in flight including the new one), "}<InlineMath>{"n"}</InlineMath>{" the number of instances and "}<InlineMath>{"c>1"}</InlineMath>{" a balance factor. A key walks clockwise as before but skips any instance already at its cap."}</Prose>

      <RrBoundedWalk />

      <Prose>{"The cap makes the walk a trade. While the popular prompt's owner has room, every request goes there and hits the cache. When it fills, the overflow goes to the next instance on the ring, the same one each time, which soon caches the prompt too. A smaller "}<InlineMath>{"c"}</InlineMath>{" balances more tightly and moves more keys when instances change; the authors show the extra movement per change grows like "}<InlineMath>{"O(1/\\varepsilon^2)"}</InlineMath>{" for "}<InlineMath>{"c=1+\\varepsilon"}</InlineMath>{" with "}<InlineMath>{"\\varepsilon\\le 1"}</InlineMath>{". HAProxy implements this as "}<code>{"hash-balance-factor"}</code>{": 125 means no server may hold more than 1.25 times the average number of concurrent requests."}</Prose>

      <Prose>{"The last line of "}<code>{"hash_ring.py"}</code>{"'s output applies the cap statically to the 10,000 keys with "}<InlineMath>{"c=1.25"}</InlineMath>{" and 16 points per instance. Before E joins, the busiest instance is already within the cap, so nothing changes; after, the cap binds at exactly 1.25 times the mean, at the price of moving 20.7% of keys rather than 16.7%."}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <Alias id="6-visual-walkthrough" />
      <H2>{"8. Affinity against balance in one pool"}</H2>

      <Prose>{"Now put the pieces into one simulation. Four instances each serve one request at a time and keep three of twelve system prompts resident, evicting the least recently used. A request whose prompt is resident when it starts needs 0.1 s of prefill instead of 1.6 s; decoding averages 0.6 s. All five policies see the same seeded arrival trace. The one cost-aware policy scores each instance as"}</Prose>

      <MathBlock label="Least estimated finish time">{"i^*=\\arg\\min_i\\left(\\widehat{q}_i+\\widehat{s}_i(r)\\right),"}</MathBlock>

      <Prose>{"where "}<InlineMath>{"\\widehat{q}_i"}</InlineMath>{" is the router's estimate of the work already queued at instance "}<InlineMath>{"i"}</InlineMath>{" and "}<InlineMath>{"\\widehat{s}_i(r)"}</InlineMath>{" is the request's estimated service "}<em>{"on that instance"}</em>{": short if the prompt is resident there or already queued to arrive there, long otherwise. The subscript matters: if the service estimate were the same for every instance, it would add a constant to every score and the rule would reduce to routing by queued work alone. Estimates use the mean output length, so they are wrong for every individual request."}</Prose>

      <Prose>{"The lab asks one question: as one prompt becomes popular and the pool gets busier, which policies keep both the hit rate and the tail latency under control? The upper drawing shows, for the chosen policy, how much of the run each instance was busy and which prompts it held at the end, with amber P0 as the popular prompt. Hue marks the system prompt here, as in section 2. The lower drawing compares all five policies at the current settings; its P99 scale is logarithmic because overloaded runs reach hundreds of seconds."}</Prose>

      <RrAffinityLab />

      <Prose>{"At the default 3 requests per second with half the traffic on P0, the prefix-hash policy has the best hit rate, about 91%, and by far the worst tail: P0's owner receives 63% of all requests and is busy for the whole run, so its queue never empties. Round robin and fewest requests balance the counts but keep only about half the prompts resident, so every instance does too much prefill; three or four instances run at about 100% busy and their queues grow all run. Bounded hashing keeps most of the affinity and spills P0 mainly to one neighbour. The cost-aware rule gets a high hit rate and the shortest tail because it reads both signals at once."}</Prose>

      <Prose>{"Now vary one thing at a time. Lower the rate to 2: the count-based policies recover and prefix hashing still overloads. Set the popular share to 0: there is no hot prompt, yet prefix hashing still overloads one instance, because twelve keys on a four-instance ring do not split evenly (section 6 measured the same effect with few points). With bounded hashing selected, move "}<InlineMath>{"c"}</InlineMath>{" to 1.00 and then to 2.00: at 1.00 the hit rate drops to about 59% and every instance does more prefill; at 2.00 it rises to about 84% while one instance takes 40% of the requests. The tail is shortest between the two. The constants are chosen to make the trade-off visible, so read the shape of the comparison, not the seconds."}</Prose>

      <Program file="routing_sim.py" />
      <Output file="routing_sim.py.stdout.txt" />

      <Prose>{"The programme's second block shows a case to remember. With only 10% of traffic on P0, round robin's hit rate falls to 25% and the pool collapses, while bounded hashing and least finish time keep the 99th percentile under 20 s at the same rate; plain prefix hashing does not (173.7 s). Even modest prefix reuse changes the capacity of the pool, which is why cache-aware picking matters more as prompts grow."}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementation" />
      <Alias id="7-decision-matrix" />
      <H2>{"9. The same policies in ordinary proxies and LLM routers"}</H2>

      <Prose>{"General-purpose proxies implement the hashing and sampling rules above. The three configurations below are written against each product's documentation as read on 8 December 2026. They were not run here, because NGINX, HAProxy and Envoy are not installed on the machine that produced this lesson; check them with "}<code>{"nginx -t"}</code>{", "}<code>{"haproxy -c -f"}</code>{" or "}<code>{"envoy --mode validate"}</code>{" before use. Each assumes the client or gateway sets an "}<code>{"X-Prefix-Key"}</code>{" header, for example a digest of the system prompt."}</Prose>

      <Program file="configs/nginx-prefix-hash.conf" language="nginx" />

      <Prose>{"In open-source NGINX, "}<code>{"hash $http_x_prefix_key consistent;"}</code>{" selects the ketama ring. Without "}<code>{"consistent"}</code>{", the same directive is modulo hashing and remaps most keys when a server is added or removed. Active health checks are a commercial NGINX feature; the open-source server marks a server failed passively, after "}<code>{"max_fails"}</code>{" errors within "}<code>{"fail_timeout"}</code>{"."}</Prose>

      <Program file="configs/haproxy-bounded-hash.cfg" language="text" />

      <Prose>{"HAProxy combines a header hash, the consistent ring and the bounded-load factor from section 7, and probes each server's health endpoint every 2 s. If the header is absent, "}<code>{"balance hdr"}</code>{" falls back to round robin."}</Prose>

      <Program file="configs/envoy-ring-hash.yaml" language="yaml" />

      <Prose>{"In Envoy, choosing "}<code>{"RING_HASH"}</code>{" on the cluster is not enough: the route must supply a "}<code>{"hash_policy"}</code>{" naming what to hash. Envoy's Maglev balancer is a faster table-based alternative that, by Envoy's documentation, moves roughly twice as many keys as the ring when hosts are removed."}</Prose>

      <Prose>{"LLM-specific routers add the signals a generic proxy cannot see. Their documented behaviour, as of 8 December 2026:"}</Prose>

      <ul>
        <li>{"The "}<strong>{"vLLM Router"}</strong>{" (released December 2025, written in Rust and forked from SGLang's gateway) offers consistent hashing on a session or user key, power of two, round robin and random. Its announcement reports, for Llama 3.1 8B with 8 prefill and 8 decode pods, about 25% more requests per second than llm-d and about twice the throughput of the Kubernetes round-robin balancer."}</li>
        <li>{"The "}<strong>{"SGLang Model Gateway"}</strong>{"'s "}<code>{"cache_aware"}</code>{" policy keeps a radix tree of each worker's cached prefixes from the KV-cache events workers publish, sends a request to the worker with the longest cached match, and falls back to power of two when no worker matches or the preferred one is at its admission limit; a balanced mode moves away from a much more loaded preferred worker."}</li>
        <li>{"NVIDIA "}<strong>{"Dynamo"}</strong>{"'s KV router scores each worker as "}<code>{"overlap_score_weight × prefill_blocks + decode_blocks"}</code>{" and picks the lowest: blocks still to prefill there (fewer if the prefix is cached) plus the decode load it already carries. This is the least-finish-time rule of section 8 with a tunable weight."}</li>
        <li>{"The Kubernetes "}<strong>{"Gateway API Inference Extension"}</strong>{" defines an "}<code>{"InferencePool"}</code>{" of model servers and an endpoint picker that chooses a pod per request from server metrics such as prefix-cache status and loaded LoRA adapters."}</li>
      </ul>

      <Prose>{"These systems differ in where the cache map comes from (events pushed by engines, or an approximate tree built by the router from prompts it has sent) and how they weigh it against load, but each is a version of the score in section 8."}</Prose>
    </section>

    <section>
      <Alias id="8-what-scales-and-what-doesnt" />
      <Alias id="9-failure-modes-and-gotchas" />
      <H2>{"10. Keeping the router's view current"}</H2>

      <Prose>{"Every policy above acts on a picture of the pool: which instances exist, which are healthy, how loaded they are, what they cache. Most production incidents involve that picture being wrong. Follow one instance through a planned removal."}</Prose>

      <RrDrainTimeline />

      <Prose>{"Three mechanisms are visible. A "}<strong>{"readiness check"}</strong>{" tells the balancer whether to send new work; it should fail as soon as draining starts. vLLM's documentation separates "}<code>{"/health"}</code>{", which checks that the server and engine processes are alive, from "}<code>{"/health_generate"}</code>{", which returns 200 only when the server can serve generation and is the one it recommends for readiness. A check that only proves the HTTP port is open will keep a hung engine in rotation. The "}<strong>{"stale window"}</strong>{" is the time between the instance becoming unready and the balancer acting on it: at most the probe interval times the failure threshold, plus any delay in propagating the change. In Kubernetes, a failing readiness probe removes the pod from the Service's endpoints, and a terminating pod gets a grace period, 30 s by default, before it is killed. "}<strong>{"Draining"}</strong>{" means finishing in-flight streams inside that period; a generation longer than the grace period is cut off."}</Prose>

      <Prose>{"Failures also feed back into load through "}<strong>{"retries"}</strong>{". If each attempt fails independently with probability "}<InlineMath>{"p"}</InlineMath>{" and a client retries up to "}<InlineMath>{"r"}</InlineMath>{" times, each request makes"}</Prose>

      <MathBlock label="Expected attempts with retries">{"1+p+p^2+\\dots+p^{r}=\\frac{1-p^{r+1}}{1-p}"}</MathBlock>

      <Prose>{"attempts on average. The last lines of "}<code>{"routing_basics.py"}</code>{"'s output evaluate it: with three retries, a 10% failure rate adds 11% more attempts, but at 50% the pool receives 1.875 times its normal traffic and at 90% about 3.4 times, exactly when it is least able to absorb it. Retry budgets (a cap on retries as a fraction of traffic), exponential backoff with jitter, and routing retries away from the instance that failed keep this loop from closing."}</Prose>

      <Prose>{"The remaining failure modes are the earlier sections seen from the incident side:"}</Prose>

      <ul>
        <li><strong>{"Pinning to a dead instance."}</strong>{" Affinity must remove an unhealthy owner from the ring so its keys walk on to the next instance. The cost is one cold prefill per moved prompt; the alternative is errors."}</li>
        <li><strong>{"One hot key."}</strong>{" A popular prompt overloads its owner however good the hash is. Bound the load (section 7) or score finish time (section 8)."}</li>
        <li><strong>{"IP hashing behind NAT."}</strong>{" Many clients behind one address all land on one backend (section 1). Hash an application key at L7 instead."}</li>
        <li><strong>{"Counting connections for streams."}</strong>{" One HTTP/2 connection can carry many long streams, and one long generation can hold KV memory for minutes. Use requests in flight or, better, outstanding tokens."}</li>
        <li><strong>{"Unbounded queues."}</strong>{" Behind 500 queued requests of about 2 s each, the last waits over 16 minutes; its client has timed out and retried long before. Reject early with HTTP 429 and a "}<code>{"Retry-After"}</code>{" header when the estimated wait exceeds the target; "}<a href={lesson('rate-limiting-quota-management-fairness')}>{"Rate Limiting & Fairness"}</a>{" develops admission control."}</li>
        <li><strong>{"Stale load and cache views."}</strong>{" Load and cache reports age between updates. Several routers reading the same stale report can all pick the same \"idle\" instance at once; sampling two choices, or adding the router's own recent assignments to the reported load, reduces that herding."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{"11. Practice"}</H2>

      <Prose>{"Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution."}</Prose>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"1. Price the variability of a different mix"}</H3>
        <Prose>{"A single instance receives Poisson arrivals: 20% of requests need 8 s of service and 80% need 0.4 s. At utilisation 0.7, find the mean service time, "}<InlineMath>{"C_s"}</InlineMath>{", the variability factor and the mean wait. Compare with exponential service of the same mean."}</Prose>
        <details><summary>Hint</summary><Prose>{"Compute "}<InlineMath>{"\\mathbb{E}[S]"}</InlineMath>{" and "}<InlineMath>{"\\mathbb{E}[S^2]"}</InlineMath>{" from the two-point mix, subtract to get the variance, then use the Pollaczek–Khinchine formula from section 3."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"The mean is "}<InlineMath>{"0.2\\times 8+0.8\\times 0.4=1.92"}</InlineMath>{" s. The second moment is "}<InlineMath>{"0.2\\times 64+0.8\\times 0.16=12.928"}</InlineMath>{", so the variance is "}<InlineMath>{"12.928-1.92^2=9.2416"}</InlineMath>{" and "}<InlineMath>{"C_s=3.04/1.92\\approx 1.583"}</InlineMath>{". The factor is "}<InlineMath>{"(1+1.583^2)/2\\approx 1.753"}</InlineMath>{". The wait is "}<InlineMath>{"\\tfrac{0.7}{0.3}\\times 1.753\\times 1.92\\approx 7.86"}</InlineMath>{" s, against "}<InlineMath>{"\\tfrac{0.7}{0.3}\\times 1.92=4.48"}</InlineMath>{" s for exponential service. The rarer long requests make this mix more variable than section 3's, even though its mean is smaller. You can check the numbers by calling "}<code>{"mix_variability(0.2, 8.0, 0.4)"}</code>{" and "}<code>{"mg1_wait"}</code>{" from "}<code>{"routing_basics.py"}</code>{"."}</Prose></details>
      </section>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"2. When does round robin beat counting?"}</H3>
        <Prose>{"Instance A has one request with 9.0 s of work left. Instance B has three requests with 0.4 s each. Three new requests of 1.0 s arrive at time 0, one after another, and each router updates its view after every assignment. Find the latest finish time among the three new requests under (a) fewest requests, ties to A; (b) round robin starting at B; (c) least queued work. Explain the ranking."}</Prose>
        <details><summary>Hint</summary><Prose>{"Track the request counts and the queued work after each of the three assignments. A new request's finish time is the work queued ahead of it plus its own 1.0 s."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) Counts start at 1 against 3. The first new request goes to A (now 2 against 3), the second to A (3 against 3), the third ties and goes to A again. They finish at 10.0, 11.0 and 12.0 s; the latest is 12.0 s. (b) Round robin sends the first to B (finishing at 1.2 + 1.0 = 2.2 s), the second to A (10.0 s) and the third to B (3.2 s); the latest is 10.0 s. (c) Queued work is 9.0 against 1.2, so all three go to B and finish at 2.2, 3.2 and 4.2 s. Counting is worst here because A's single request hides 9 s of work behind a count of 1, and the counter keeps choosing A as its count rises only slowly. Round robin is not clever; it simply avoids sending everything to the instance that looks short. In production, look for a weak or negative correlation between the count an instance had when a request was routed there and that request's measured wait."}</Prose></details>
      </section>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"3. Read the supermarket formula at a new load"}</H3>
        <Prose>{"In the large-"}<InlineMath>{"n"}</InlineMath>{" supermarket model at "}<InlineMath>{"\\lambda=0.72"}</InlineMath>{", find the share of servers with at least 3 and at least 4 jobs under random assignment and under two choices. The paper's expected time in the system for "}<InlineMath>{"d\\ge 2"}</InlineMath>{" is "}<InlineMath>{"\\sum_{i\\ge 1}\\lambda^{(d^i-d)/(d-1)}"}</InlineMath>{"; evaluate it for "}<InlineMath>{"d=2"}</InlineMath>{" and compare with random assignment. Then say why it would be wrong to quote an "}<InlineMath>{"O(\\log\\log n)"}</InlineMath>{" maximum-load result for JSQ."}</Prose>
        <details><summary>Hint</summary><Prose>{"For two choices the exponents of "}<InlineMath>{"\\lambda"}</InlineMath>{" in "}<InlineMath>{"s_i"}</InlineMath>{" are "}<InlineMath>{"2^i-1"}</InlineMath>{" and in the time sum "}<InlineMath>{"2^i-2"}</InlineMath>{". Random assignment makes each server an M/M/1 queue with mean time "}<InlineMath>{"1/(1-\\lambda)"}</InlineMath>{"."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Random: "}<InlineMath>{"s_3=0.72^3\\approx 0.373"}</InlineMath>{" and "}<InlineMath>{"s_4=0.72^4\\approx 0.269"}</InlineMath>{". Two choices: "}<InlineMath>{"s_3=0.72^7\\approx 0.100"}</InlineMath>{" and "}<InlineMath>{"s_4=0.72^{15}\\approx 0.0072"}</InlineMath>{". The time sum is "}<InlineMath>{"1+0.72^2+0.72^6+0.72^{14}+\\dots\\approx 1+0.518+0.139+0.010\\approx 1.67"}</InlineMath>{", against "}<InlineMath>{"1/0.28\\approx 3.57"}</InlineMath>{" for random assignment. The "}<InlineMath>{"\\ln\\ln n"}</InlineMath>{" maximum-load result belongs to the static balls-into-bins process with "}<InlineMath>{"d\\ge 2"}</InlineMath>{" sampled bins, and the doubly exponential tail to the dynamic supermarket model with fixed "}<InlineMath>{"d"}</InlineMath>{". JSQ samples all "}<InlineMath>{"n"}</InlineMath>{" servers, so neither result describes it; it has its own optimality result for identical exponential servers."}</Prose></details>
      </section>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"4. Choose virtual nodes for a larger pool"}</H3>
        <Prose>{"A pool has 30 instances and you may give each 8, 128 or 2,048 ring points. For each choice, what fraction of keys do you expect to move when a 31st instance joins? How does the spread of keys across instances change? How many points does the ring hold, roughly how much memory is that at 8 bytes per point, and how many comparisons does a lookup take? A colleague says Redis Cluster proves 150–200 virtual nodes is the standard; what is wrong with that argument?"}</Prose>
        <details><summary>Hint</summary><Prose>{"The new instance takes over its own arcs and nothing else. Lookup is a binary search over sorted points."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"In expectation the new instance takes "}<InlineMath>{"1/31\\approx 3.2\\%"}</InlineMath>{" of keys whatever the point count, and only those keys move; more points make the realised share closer to 3.2% rather than changing its expectation. The spread narrows as points grow: with 8 points the busiest instance can hold well over the mean (section 6's lab shows 1.5 times with 4 points), with 2,048 it is close to even. Memory: 240 points (about 2 KB), 3,840 points (about 30 KB) and 61,440 points (about 480 KB); lookups take about 8, 12 and 16 comparisons. All are cheap, so choose by balance, and remember that balance of keys is not balance of traffic. Redis Cluster does not use a virtual-node ring at all: it maps keys to 16,384 fixed hash slots and assigns slots to nodes, so it says nothing about ring point counts."}</Prose></details>
      </section>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"5. Diagnose a dashboard"}</H3>
        <Prose>{"A fleet reports 58% average GPU busy time, median latency 1.8 s, 99th-percentile latency 120 s against a 25 s target, requests in flight per instance ranging from 0 to 52, and an 81% prefix-cache hit rate. The router hashes a tenant ID onto a consistent ring. Name the failure, the evidence for it, and two fixes with their costs."}</Prose>
        <details><summary>Hint</summary><Prose>{"Which signals say the pool has spare capacity, and which say some instances do not?"}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"This is a hot spot created by affinity. Average busy time and the median are fine, so the pool has capacity; the tail and the 0-to-52 spread say a few instances are overloaded while others idle. The high hit rate is consistent with requests reliably reaching their tenant's owner, which is exactly what concentrates a large tenant's traffic. Fix 1: bounded loads, for example HAProxy's hash-balance-factor at 125–150, so overflow walks to the next instance; cost: a lower hit rate while the neighbour warms up, and more key movement when instances change. Fix 2: score each candidate by estimated finish time, combining cache match and queued work; cost: the router needs fresh load and cache signals and an output-length estimate. A finer key (system-prompt digest rather than tenant) can also spread a tenant that uses several prompts. Check the result on the tail and the per-instance spread, not on the hit rate alone."}</Prose></details>
      </section>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"6. Design routing for mixed traffic"}</H3>
        <Prose>{"A service receives 70% interactive chat (short turns, per-tenant system prompts of about 1,500 tokens, many concurrent conversations) and 30% offline document jobs (20,000–60,000-token prompts, no shared prefixes, no latency target beyond finishing within an hour). Design the routing so chat keeps a low 99th percentile and the document jobs still finish. Give criteria a reviewer can check."}</Prose>
        <details><summary>Hint</summary><Prose>{"Decide first where the two classes are separated (which layer from section 1), then pick an instance policy for each class from what helps it: shared prefixes or not, latency target or not."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Example design: separate the classes at the L7 gateway by path or a client header. Chat goes to a pool with a cache-aware picker: bounded consistent hashing on a system-prompt digest, or a least-finish-time score, so shared prompts stay resident without one tenant overloading its owner. Document jobs have no reusable prefix, so affinity gains nothing; route them by estimated queued work (prompt tokens are known) to a separate pool, or to the shared pool at lower scheduler priority with a cap on how many may run at once, so a 60,000-token prefill cannot sit in front of chat turns. Put a queue with admission control in front of the document pool so bursts wait there rather than in front of chat. Criteria: the chat 99th percentile meets its target with document load at its peak; document jobs complete within the hour; a chat instance's prompt hit rate stays high without any instance staying fully busy; removing one instance moves only that instance's keys. Other designs, such as one pool with strict priorities, are valid if they meet the same criteria."}</Prose></details>
      </section>

      <section className="rr-practice" data-lesson-exercise>
        <H3>{"7. Implement bounded loads on a different pool"}</H3>
        <Prose>{"Copy "}<code>{"hash_ring.py"}</code>{" and its "}<code>{"routing_common.py"}</code>{". Use 12,000 keys named "}<code>{"doc-00000"}</code>{" to "}<code>{"doc-11999"}</code>{", instances A–F, 32 points per instance, and add instance G. Report the busiest instance's load divided by the mean before and after G joins, and the share of keys that move, first for the plain ring and then with a load bound "}<InlineMath>{"c=1.10"}</InlineMath>{". Success criteria: the bounded busiest-to-mean ratio never exceeds the cap divided by the mean, every key is placed, and all your numbers come from your run."}</Prose>
        <details><summary>Hint</summary><Prose>{"The functions "}<code>{"Ring"}</code>{", "}<code>{"bounded_assign"}</code>{", "}<code>{"moved"}</code>{" and "}<code>{"peak_to_mean"}</code>{" already exist; only the keys, instance names, point count and "}<InlineMath>{"c"}</InlineMath>{" change. Compute the cap with integers, as the programme does, so "}<InlineMath>{"1.10\\times 12000/6"}</InlineMath>{" is exactly 2,200 and not rounded up to 2,201."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"A Python 3.12 run gives these values. Plain ring: busiest-to-mean 1.2785 with six instances (2,557 keys against a mean of 2,000; the programme's three-decimal format prints 1.278) and 1.361 with seven; 12.9% of keys move, all to G. Bounded with "}<InlineMath>{"c=1.10"}</InlineMath>{": the caps are 2,200 and 1,886 keys; the ratios are 1.100 and 1.100 (1,886 against a mean of 1,714.3); 16.0% of keys move. The bound removes the 36% excess at the cost of about three more percentage points of movement, because overflowing keys now depend on which instances are full. If your cap came out as 2,201 and your ratio as 1.1005, you computed "}<InlineMath>{"\\lceil 1.1\\times 12000/6\\rceil"}</InlineMath>{" in floating point: the product is 2,200.0000000000005."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://research.google/blog/consistent-hashing-with-bounded-loads/">{"Google Research blog: Consistent Hashing with Bounded Loads"}</a>{" (Mirrokni and Zadimoghaddam, April 2017). A short, illustrated explanation of the bounded walk in section 7 and its deployment in Cloud Pub/Sub and, via Vimeo, in HAProxy. Read after section 7."}</li>
        <li><a href="https://www.eecs.harvard.edu/~michaelm/postscripts/tpds2001.pdf">{"Mitzenmacher, The Power of Two Choices in Randomized Load Balancing"}</a>{" (IEEE TPDS, 2001). Sections 1–2 derive the supermarket-model equations and fixed point used in section 5; the simulations in its later sections compare finite systems with the limit, as the lab does. Needs comfort with differential equations."}</li>
        <li><a href="https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers">{"Envoy: supported load balancers"}</a>{". A concise practitioner's tour of weighted least request (power of two), ring hash and Maglev, with the trade-offs between the last two. Useful alongside section 9."}</li>
        <li><a href="https://docs.nvidia.com/dynamo/v1.0.2/components/router/routing-concepts">{"NVIDIA Dynamo: routing concepts"}</a>{". How a production KV-aware router turns cached blocks and active decode load into one cost, and how its weight shifts the balance between time to first token and inter-token latency. Read after section 8's lab."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"All pages were read on 8 December 2026 unless a version is named."}</Prose>
      <ul>
        <li>{"Karger, Lehman, Leighton, Panigrahy, Levine and Lewin, “Consistent Hashing and Random Trees”, STOC 1997, "}<a href="https://doi.org/10.1145/258533.258660">{"doi:10.1145/258533.258660"}</a>{": the ring, virtual copies and minimal movement on membership change (section 6)."}</li>
        <li>{"Mirrokni, Thorup and Zadimoghaddam, "}<a href="https://arxiv.org/abs/1608.01350">{"Consistent Hashing with Bounded Loads"}</a>{" (arXiv 1608.01350, v3 2017): the cap "}<InlineMath>{"\\lceil cm/n\\rceil"}</InlineMath>{" and the "}<InlineMath>{"O(1/\\varepsilon^2)"}</InlineMath>{" movement factor for "}<InlineMath>{"\\varepsilon\\le 1"}</InlineMath>{" (section 7)."}</li>
        <li>{"Mitzenmacher, “The Power of Two Choices in Randomized Load Balancing”, IEEE TPDS 12(10), 2001: supermarket model, Lemma 2 fixed point "}<InlineMath>{"s_i=\\lambda^{(d^i-1)/(d-1)}"}</InlineMath>{" and Theorem 1's expected time (section 5)."}</li>
        <li>{"Winston, “Optimality of the Shortest Line Discipline”, Journal of Applied Probability 14(1), 1977, "}<a href="https://doi.org/10.1017/s0021900200104772">{"doi:10.1017/s0021900200104772"}</a>{": joining the shortest queue for identical exponential servers (section 5); read at the abstract level."}</li>
        <li>{"Azar, Broder, Karlin and Upfal, “Balanced Allocations”, STOC 1994 and SIAM J. Computing 1999: maximum load "}<InlineMath>{"\\ln\\ln n/\\ln d+\\Theta(1)"}</InlineMath>{" with "}<InlineMath>{"d\\ge 2"}</InlineMath>{" choices; the statement as summarised in "}<a href="https://en.wikipedia.org/wiki/Balls_into_bins_problem">{"the balls-into-bins article"}</a>{"."}</li>
        <li><a href="https://nginx.org/en/docs/http/ngx_http_upstream_module.html">{"NGINX upstream module"}</a>{": "}<code>{"hash … consistent"}</code>{" (ketama), "}<code>{"least_conn"}</code>{", "}<code>{"random two"}</code>{", "}<code>{"max_fails"}</code>{"/"}<wbr />{"fail_timeout; and the "}<a href="https://github.com/nginx/nginx/blob/master/src/http/modules/ngx_http_upstream_hash_module.c">{"hash module source"}</a>{" for 160 CRC32 points per unit of weight."}</li>
        <li><a href="https://docs.haproxy.org/3.0/configuration.html">{"HAProxy 3.0 configuration manual"}</a>{": "}<code>{"balance hdr()"}</code>{", "}<code>{"random(<draws>)"}</code>{", "}<code>{"hash-type consistent"}</code>{" and "}<code>{"hash-balance-factor"}</code>{"."}</li>
        <li><a href="https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers">{"Envoy load balancers"}</a>{": least request with two choices by default, ring hash needing a route hash policy, Maglev's 65,537-entry table and its larger disruption."}</li>
        <li><a href="https://vllm.ai/blog/2025-12-13-vllm-router-release">{"vLLM Router release"}</a>{" (13 December 2025): policies and the benchmark settings quoted in section 9."}</li>
        <li><a href="https://docs.sglang.io/advanced_features/sgl_model_gateway.html">{"SGLang Model Gateway"}</a>{": "}<code>{"cache_aware"}</code>{", "}<code>{"power_of_two"}</code>{", "}<code>{"round_robin"}</code>{" and "}<code>{"random"}</code>{" policies."}</li>
        <li><a href="https://docs.nvidia.com/dynamo/v1.0.2/components/router/routing-concepts">{"NVIDIA Dynamo 1.0.2 routing concepts"}</a>{": the KV router cost function."}</li>
        <li><a href="https://gateway-api-inference-extension.sigs.k8s.io/">{"Gateway API Inference Extension"}</a>{": InferencePool and the endpoint picker."}</li>
        <li><a href="https://docs.vllm.ai/en/latest/serving/online_serving/">{"vLLM online serving"}</a>{": "}<code>{"/health"}</code>{" for liveness and "}<code>{"/health_generate"}</code>{" for readiness."}</li>
        <li><a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/">{"Kubernetes pod lifecycle"}</a>{": readiness-probe removal from EndpointSlices and the 30 s default grace period."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes the synthetic inputs. The programmes are "}<code>{"routing_common.py"}</code>{", "}<code>{"routing_basics.py"}</code>{", "}<code>{"choices_sim.py"}</code>{", "}<code>{"hash_ring.py"}</code>{", "}<code>{"ketama_bridge.py"}</code>{" and "}<code>{"routing_sim.py"}</code>{"; each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8 and only the standard library."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: routing happens at several layers, and the instance picker is where LLM-specific knowledge pays. Counts misjudge variable work; sampling two instances captures most of the benefit of scanning all of them; a consistent-hash ring keeps prompts where their caches are when the pool changes; a load bound or a finish-time score stops affinity from creating hot spots; and none of it works if health and load signals are stale."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: trace which instance a request reaches under four policies given queues and cache contents; explain why two choices beats one by far more than three beats two; predict how many keys move when an instance joins a ring or a modulo table; reproduce a bounded-load placement in code; and read a latency dashboard for signs of affinity hot spots or stale health views."}</Prose>
      <Prose>{"Next, "}<a href={lesson('autoscaling-gpu-resource-management')}>{"Autoscaling & GPU Resource Management"}</a>{" changes the number of instances over time: every scale-up and scale-down is a ring membership change, and the drain timeline of section 10 becomes routine."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Request Routing & Load Balancing',
  slug: 'request-routing-load-balancing',
  readTime: '~55 min read + 60 min practice',
  content: RequestRoutingLesson,
};
