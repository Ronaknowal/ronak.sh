import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { CsStack, CsKey, CsEvictionPlot, CsCone, CsPrefixBlocks, CsFleet, CsTenants, CsStampede } from '../../components/lesson-labs/CachingStrategiesDrawings.jsx';
import { CsThresholdLab, CsFetchLab } from '../../components/lesson-labs/CachingStrategiesLabs.jsx';
import { Table } from '../../components/lesson-labs/CachingStrategiesShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/caching-strategies.css';

const CODE = '/learn-code/caching-strategies/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="cs-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

const DECISION = [
  ['Classification or extraction at temperature 0', 'yes', 'rarely needed', 'yes, for the shared instructions'],
  ['Support bot with a closed set of answers', 'yes', 'only after measuring precision on labelled pairs', 'yes'],
  ['Agent loops with long tool definitions', 'yes, if tool results are in the key', 'no: outputs depend on tool state', 'yes, often most of the prompt'],
  ['Multi-turn chat', 'seldom hits: history differs', 'no', 'yes: each turn re-sends the history'],
  ['Open-ended or sampled generation', 'only with a seed in the key', 'no', 'yes'],
  ['Many tenants on shared infrastructure', 'tenant in the key', 'tenant in the namespace', 'per-tenant or per-trust-group prefixes'],
];

function CachingStrategiesLesson() {
  return <div className="lesson-flow cs-flow">
    <section>
      <Prose>{"A shop's support assistant answers \u201cWhat is your return policy?\u201d forty times a week. Every request begins with the same 1,210-token system prompt. Some customers ask the question word for word, some rephrase it, and some ask something that looks similar but needs a different answer. Each of those three patterns can save model work, and each can go wrong in its own way. This lesson builds the three caches that catch them and measures what each one saves and risks."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" place exact, semantic and engine-level caches on a request's path; build a response cache key that covers every field the answer depends on; estimate how much traffic can repeat from a Zipf model and compare LRU with LFU on it; run a semantic cache on real sentence embeddings and choose its threshold from measured right and wrong hits; decide when to share a prefix's KV cache across instances by fetching rather than recomputing it; and keep caches isolated between tenants, fresh after a model change and calm when a hot entry expires."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('kv-cache-memory-management')}>{"KV-Cache & Memory Management"}</a>{" (what is stored per token and how many bytes it takes); "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching & Prompt Caching"}</a>{" (how one engine reuses a prefix's KV blocks, and how provider prompt caches are billed); "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing & Load Balancing"}</a>{" (prefix affinity and its hot spots). "}<a href={lesson('inference-system-architecture-end-to-end')}>{"Inference System Architecture"}</a>{" shows where caches sit among the other serving tiers."}</Prose>

      <Prose opening="route">{"Read sections 1\u20136 in order: they build the response caches and the stack. Section 7 moves inside the engine and across a fleet; sections 8 and 9 are the failure modes every cache shares. The two labs read saved results of the programmes, which print the measured numbers quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-why-it-exists" />
      <Alias id="2-core-intuition" />
      <H2>{"1. Three kinds of repeated work"}</H2>

      <Prose>{"A forward pass of a 70-billion-parameter model costs about 2 \u00d7 70 \u00d7 10\u2079 \u2248 1.4 \u00d7 10\u00b9\u00b9 floating-point operations per token: one multiply and one add per weight. A 500-token answer to a 1,000-token prompt repeats that 1,500 times. When the same work was already done for an earlier request, some of it can be skipped. Repetition shows up at three levels, and each needs its own cache. Follow one request through all three."}</Prose>

      <CsStack />

      <Prose>{"The "}<strong>{"exact cache"}</strong>{" stores finished answers under a key computed from the whole request. A request that matches a stored key byte for byte gets the stored answer and the model never runs. The lookup is a hash and one read from memory or a key-value server."}</Prose>

      <Prose>{"The "}<strong>{"semantic cache"}</strong>{" stores answers next to an embedding of the question that produced them. A new question is embedded too; if the most similar stored question is close enough, its answer is returned. This catches rephrasings the exact cache cannot, and it can also return an answer that was right for a different question."}</Prose>

      <Prose>{"The "}<strong>{"engine's prefix cache"}</strong>{" keeps the keys and values computed for a prompt's opening tokens. A request that starts with a resident prefix skips that part of prefill, but the model still computes the rest of the prompt and every output token. It never changes the answer."}</Prose>

      <Prose>{"The order follows cost and risk. The exact cache is cheapest to consult and, with a complete key, never wrong, so it goes first. The semantic cache costs an embedding and a vector search and can be wrong, so it only sees what the exact cache missed. The prefix cache lives inside inference, so it applies to everything that reaches the model. The rest of the lesson builds each layer, then puts them together in section 6."}</Prose>
    </section>

    <section>
      <Alias id="3-mathematical-foundation" />
      <H2>{"2. What an answer depends on: the cache key"}</H2>

      <Prose>{"An exact cache is only as correct as its key. The key must change whenever anything that can change the answer changes. For a chat model that is more than the user's message: the model snapshot, the system prompt, the tools offered, the whole message history, the sampling settings and, on shared infrastructure, the tenant. Here are two requests that differ in one field."}</Prose>

      <CsKey />

      <Prose>{"Read the top panel first. Each request is written as "}<strong>{"sorted-key JSON"}</strong>{": keys sorted, no optional whitespace, so the same request always produces the same bytes. SHA-256 turns those bytes into a 64-hex-digit digest, and the key is a namespace such as "}<code>{"llm:v1"}</code>{" followed by the digest. Requests A and B differ only in "}<code>{"system_version"}</code>{", so their keys share nothing. A collision between two different requests in this form would need a SHA-256 collision, which no one has found; the practical risks are elsewhere: a truncated digest, a field left out, or two code paths that normalise text differently before hashing."}</Prose>

      <Prose>{"The bottom panel shows the field-left-out risk. A key function that forgets the tool list gives C and D the same key, so D receives an answer generated for a request that could call tools. Nothing fails loudly: the answer is well formed, just wrong for D. Bumping the namespace (to "}<code>{"llm:v2"}</code>{") is how a deployment that changes the key function, the model or the system prompt makes every old key unreachable at once; the old entries then age out of the store."}</Prose>

      <Prose>{"Sampling settings decide whether an answer should be cached at all. At temperature above zero the caller asked for a sample, and replaying one stored sample changes the distribution of answers they receive. The programme below caches only requests at temperature 0 or with an explicit seed. Even at temperature 0, two runs of the same request are not always identical: Thinking Machines Lab reported 80 distinct completions in 1,000 temperature-0 runs of one prompt on a large open model, because serving kernels give slightly different numbers at different batch sizes. A cached answer is one of those possible outputs, which is usually acceptable and is in fact more repeatable than rerunning. So the correctness claim for an exact hit has a condition: every input that can change the answer is in the key, and the caller's contract allows a stored answer to stand in for a fresh one."}</Prose>

      <Prose>{"The store bounds both memory and age. Each entry carries an expiry time (its "}<strong>{"time to live"}</strong>{", TTL), and when the store is full the least recently used entry is evicted. An "}<code>{"OrderedDict"}</code>{" keeps entries in recency order, so lookup, insert and eviction are each O(1). Time is passed in explicitly so the run is repeatable."}</Prose>

      <Program file="cache_common.py" />
      <Program file="exact_cache.py" />
      <Output file="exact_cache.py.stdout.txt" />

      <Prose>{"The trace shows each rule once. The repeat at 5 s hits and returns the same "}<code>{"answer#1"}</code>{". The new system prompt version and the other tenant miss with different keys. The temperature-0.7 request bypasses the cache. At 4,000 s the first entry has passed its 3,600 s TTL, so the same request misses and is recomputed. The last block reproduces the bottom panel of the drawing: without the tools field, C and D share a key and D gets C's answer."}</Prose>

      <Prose>{"In ordinary Python code the store is a library. "}<code>{"cachetools.TTLCache"}</code>{" is an LRU cache with a per-item TTL; it takes the same key function as it is. Passing a timer we control makes its expiry repeatable, and the run below matches the scratch store on the same five requests. Its second part uses a feature section 9 relies on: with a lock and a condition, "}<code>{"cachetools.cached"}</code>{" lets only one caller compute a missing key while the others wait for that result."}</Prose>

      <Program file="cachetools_bridge.py" />
      <Output file="cachetools_bridge.py.stdout.txt" />
    </section>

    <section>
      <H2>{"3. How much traffic can repeat"}</H2>

      <Prose>{"A cache can only return what was asked before, so its ceiling is set by the traffic. A useful model is "}<strong>{"Zipf popularity"}</strong>{": rank the N distinct questions by popularity, and let the question at rank i receive a share of requests proportional to i to the power \u2212s. Breslau and colleagues found web request streams to be Zipf-like, with exponents that vary from trace to trace; LLM traffic varies even more, so treat s as something to measure. With a finite catalogue the shares are"}</Prose>

      <MathBlock label="Zipf shares over a finite catalogue">{"p_i=\\frac{i^{-s}}{H_{N,s}},\\qquad H_{N,s}=\\sum_{i=1}^{N} i^{-s}."}</MathBlock>

      <Prose>{"A cache holding the K most popular questions catches the share "}<InlineMath>{"h(K)=H_{K,s}/H_{N,s}"}</InlineMath>{". The catalogue size N must be finite: at s = 1 the infinite sum diverges, so a formula that divides by it gives nothing. For s = 1, "}<InlineMath>{"H_{N,1}\\approx\\ln N+0.577"}</InlineMath>{", so the top K's share grows roughly like "}<InlineMath>{"\\ln K/\\ln N"}</InlineMath>{". With 1,000 questions the top 1% carry 39.1% of requests and the top 10% carry 69.3%; with 100,000 questions, 61.9% and 81.0%. At s = 2 the top 10 of 10,000 questions carry 94.2%. These numbers are the first part of the programme below."}</Prose>

      <Prose>{"The share also bounds how much a cache can save on real traffic. A request for a question never seen before is a "}<strong>{"compulsory miss"}</strong>{" that no cache avoids. Exact caches do well on templated, deterministic traffic (batch jobs, classification, retries) and poorly on chat, where every turn carries a different history and almost every request is new."}</Prose>

      <Prose>{"When the store is smaller than the set of repeating questions, the eviction policy decides which answers survive. "}<strong>{"LRU"}</strong>{" (least recently used) evicts the entry untouched for longest; "}<strong>{"LFU"}</strong>{" (least frequently used) evicts the entry with the fewest hits since it entered. Both run on the same seeded trace of 20,000 requests over 1,000 questions at s = 1."}</Prose>

      <CsEvictionPlot />

      <Prose>{"Start at the left. With room for 10 answers, LFU catches 35.7% of requests and LRU 21.4%. Under Zipf traffic the popular questions keep their high counts, so LFU holds on to them, while LRU lets a burst of rare questions push a popular one out. The gap closes as the cache grows: at 400 entries the two differ by 1.6 points, because both now hold nearly every question that repeats. The dotted line is a cache filled in advance with the true top K. It needs no warm-up and knows the popularity ranking, so it is a reference to compare against, not a policy a live service can run. LFU's weakness is the reverse of LRU's: a question that was popular yesterday keeps its high count after traffic moves on, which is why Redis's LFU decays its counters over time."}</Prose>

      <Program file="zipf_eviction.py" />
      <Output file="zipf_eviction.py.stdout.txt" />

      <Prose>{"The LFU class keeps one recency-ordered bucket per hit count and remembers the smallest count, so every access and eviction is O(1); a scan for the minimum count would be O(K) per eviction. Redis approximates both policies instead of keeping exact order: it samples a few keys (the "}<code>{"maxmemory-samples"}</code>{" setting) and evicts the best candidate among them, and for LFU it keeps a logarithmic counter of a few bits per key that decays every "}<code>{"lfu-decay-time"}</code>{" minutes. The configuration below sets those options; it is a sketch, not run here, with each directive taken from Redis's eviction guide."}</Prose>

      <Program file="redis-cache.conf" language="text" />
    </section>

    <section>
      <H2>{"4. Similar is not the same: semantic lookup"}</H2>

      <Prose>{"Most repeated questions are not repeated word for word. A semantic cache maps each question to an "}<strong>{"embedding"}</strong>{", a vector from a sentence encoder trained so that questions with similar meaning get nearby vectors. This lesson uses all-MiniLM-L6-v2, a six-layer encoder that returns 384-dimensional vectors; with "}<code>{"normalize_embeddings=True"}</code>{" every vector has length 1, so the dot product of two vectors is their "}<strong>{"cosine similarity"}</strong>{", the cosine of the angle between them. A cache hit means the nearest stored question has similarity at least a threshold "}<InlineMath>{"\\tau"}</InlineMath>{". Here is that rule as geometry, for one stored question and four later queries."}</Prose>

      <CsCone />

      <Prose>{"A threshold "}<InlineMath>{"\\tau"}</InlineMath>{" is a cone: every query within the angle "}<InlineMath>{"\\arccos\\tau"}</InlineMath>{" of the stored question receives its answer. At 0.80 the cone's half-angle is 36.9\u00b0, wide enough for the true paraphrase \u201cAre you open on Sundays?\u201d at 0.843. But \u201cIs the store closed on Sunday?\u201d scores 0.945 and \u201cIs the store open on Saturday?\u201d 0.931: both are "}<em>{"closer"}</em>{" to the stored question than the paraphrase, and the stored answer, \u201cYes, from 10:00 to 16:00\u201d, is wrong for both. Tightening to 0.95 (half-angle 18.2\u00b0) removes the two wrong hits and the right one with them. No threshold on this question separates them, because the encoder rates shared words and sentence shape highly and a single changed word, \u201cclosed\u201d or \u201cSaturday\u201d, lightly."}</Prose>

      <Prose>{"The data behind this picture is a small labelled set: 12 stored questions with answers, as a shop's assistant might hold them, and 26 later queries. For each query a person decided which stored answer, if any, is correct for it; 14 queries have one. The first programme embeds all 38 questions once and saves the vectors, so the others need only NumPy."}</Prose>

      <Program file="embed_queries.py" />
      <Output file="embed_queries.py.stdout.txt" />
    </section>

    <section>
      <H2>{"5. Choosing a threshold from right and wrong hits"}</H2>

      <Prose>{"With labels, every threshold can be scored. Call a "}<strong>{"hit"}</strong>{" any query whose nearest stored question clears "}<InlineMath>{"\\tau"}</InlineMath>{"; a hit is "}<strong>{"right"}</strong>{" when the served answer is the labelled one and "}<strong>{"wrong"}</strong>{" otherwise. The "}<strong>{"hit rate"}</strong>{" "}<InlineMath>{"h"}</InlineMath>{" is hits divided by requests, and the "}<strong>{"precision"}</strong>{" "}<InlineMath>{"p"}</InlineMath>{" is right hits divided by hits. If running the model costs "}<InlineMath>{"c"}</InlineMath>{" per request and a wrong answer costs "}<InlineMath>{"w"}</InlineMath>{" (a refund, an escalation, a lost customer), the expected cost per request with the semantic layer is"}</Prose>

      <MathBlock label="Expected cost with a semantic cache">{"\\mathbb{E}[\\text{cost}]=(1-h)\\,c+h\\,(1-p)\\,w ."}</MathBlock>

      <Prose>{"Compared with no semantic layer (cost "}<InlineMath>{"c"}</InlineMath>{"), each hit saves "}<InlineMath>{"c"}</InlineMath>{" and adds an expected "}<InlineMath>{"(1-p)\\,w"}</InlineMath>{", so the layer pays only when "}<InlineMath>{"p>1-c/w"}</InlineMath>{". When a wrong answer costs a hundred times an inference, precision must exceed 0.99. The lab asks: on this labelled set, is there a threshold that serves many queries and few wrong answers? The upper drawing ranks the four stored questions nearest to the chosen query on a similarity line, which is the cone of section 4 unrolled. The lower drawing counts hits, right hits and wrong hits over all 26 queries as the threshold moves, with the current threshold marked. The threshold slider and the query menu sit under both drawings."}</Prose>

      <CsThresholdLab />

      <Prose>{"The lab opens on \u201cWhat is the capital of French Polynesia?\u201d. Its nearest stored question is \u201cWhat is the capital of France?\u201d at 0.728, so at 0.80 it misses, but lower the threshold to 0.72 and it is served \u201cParis.\u201d: the wrong answer for a question about Papeete. Now choose \u201crefund policy\u201d: \u201cWhat\u2019s your refund policy?\u201d reaches the right stored answer at 0.775, so a threshold of 0.80 loses it. \u201cHow do I return a product?\u201d is a true paraphrase at only 0.479, below any threshold you would dare to use. On the lower drawing, right hits never rise above 11 of 14, and every threshold that serves more than one query also serves wrong ones: 13 hits with 4 wrong at 0.80, 9 hits with 2 wrong at 0.85. Below 0.95, precision stays between 0.52 and 0.80; from 0.95 to 0.98 a single query is served, and at 0.99 none."}</Prose>

      <Prose>{"Two lessons follow. First, a semantic cache's threshold is a measurement on your own labelled pairs, not a number to copy; this general-purpose encoder on these questions has no safe operating point. Second, more stored entries make it worse, not better: each new entry is one more chance for some unrelated question to land inside a query's cone, so the most similar wrong neighbour tends to get closer as the cache grows. The mitigations change what is compared rather than tuning one number. Keep the semantic layer to closed sets of answers that can be audited. Look up only within a namespace of identical context (tenant, model, system prompt version), so that only the question varies. Add a second check on a hit, such as a stricter model that compares the two questions, or a per-entry threshold learned from feedback; vCache (Schroeder and colleagues, ICLR 2026) learns one threshold per cached prompt to meet a user-chosen error rate. And sample served hits for human review, because a wrong hit raises no error."}</Prose>

      <Program file="semantic_cache.py" />
      <Output file="semantic_cache.py.stdout.txt" />

      <Prose>{"The scratch cache keeps one matrix of stored vectors per namespace and answers a lookup with a matrix\u2013vector product and an argmax: O(nd) for n entries of dimension d. That is fine for thousands of entries. For millions, the ordinary tool is a vector index. FAISS's "}<code>{"IndexFlatIP"}</code>{" does the same exact inner-product search and returns the same nearest entry for all 26 queries, with scores equal to within 2.4 \u00d7 10\u207b\u2077. "}<code>{"IndexHNSWFlat"}</code>{" builds a hierarchical navigable small-world graph whose search time grows roughly logarithmically with n in practice (an empirical scaling, not a guarantee) at the cost of memory for the graph. Measured on 20,000 random 384-dimensional vectors, the serialised index takes 1,680 bytes per entry at M = 16 links per node: 1,536 for the vector and 144 for the graph. A million entries would need about 1.68 GB before storing any answers, which is why an unbounded semantic cache needs the same eviction a key-value store has."}</Prose>

      <Program file="faiss_bridge.py" />
      <Output file="faiss_bridge.py.stdout.txt" />

      <Prose>{"GPTCache (Fu Bang, NLP-OSS 2023) packages these parts as a library: an adapter in front of the model API, an embedding function, a vector store, a similarity evaluator and a store for answers. Its paper reports answers 2 to 10 times faster when the cache hits. The threshold question above applies to it in the same way."}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{"6. The three layers in order"}</H2>

      <Prose>{"Now compose the layers in the order of section 1, with a write path: an answer computed by the model is stored in both response caches, but only if the request was cacheable. The engine layer is a block-level model of a prefix cache. Blocks hold 16 tokens; once a tenant's system prompt has been prefilled, its complete blocks stay resident and later requests skip them. The semantic threshold is 0.80, and every question is counted as 20 tokens so the arithmetic stays visible."}</Prose>

      <Program file="layered_cache.py" />
      <Output file="layered_cache.py.stdout.txt" />

      <Prose>{"Read the trace row by row. The first request runs the model cold and prefills all 1,230 tokens. Its repeat is an exact hit. \u201cIs the store open on Sunday?\u201d misses both response caches but finds acme's prompt resident, so it prefills only 30 tokens and reuses 1,200. \u201cAre you open on Sundays?\u201d is a right semantic hit at 0.843. \u201cIs the store closed on Sunday?\u201d is the wrong semantic hit from section 4, served without any warning. The paraphrase \u201cHow do I return a product?\u201d is too far for the semantic cache but still benefits from the prefix cache, as does the sampled request, which bypasses both response caches. Globex's request misses everything: different key, different namespace, different system prompt. In all, 5 of 8 requests reached the model, and 3,600 of the 5,840 prompt tokens they carried came from resident blocks."}</Prose>

      <Prose>{"The write path is where caches are poisoned or polluted, so it needs rules of its own. Store an answer only if the request was cacheable (section 2), the answer passed whatever checks guard the product (safety filters, format validation), it contains nothing personal to the user who asked, and it did not depend on a tool call whose result can change. Everything else should bypass the write even when the lookup was allowed."}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementation" />
      <H2>{"7. KV reuse inside one engine and across a fleet"}</H2>

      <Prose>{"The third layer reuses work below the level of answers. "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching"}</a>{" builds the engine mechanics in full; here is the one picture this lesson needs, using the 1,210-token prompt from section 6."}</Prose>

      <CsPrefixBlocks />

      <Prose>{"Each request has a "}<strong>{"block table"}</strong>{" that maps its logical blocks to physical blocks in GPU memory, as in PagedAttention. Both requests' first 75 entries point at the same physical blocks, which hold keys and values for 1,200 tokens computed once. The leftover 10 prompt tokens do not fill a block, so they are computed again with each question. Reuse is valid only for an identical token prefix under the same model weights: one changed token early in the prompt changes every later key and value."}</Prose>

      <Prose>{"A fleet raises a question one engine does not have: where should a hot prefix's blocks live when four instances serve its requests?"}</Prose>

      <CsFleet />

      <Prose>{"With random routing, every worker eventually holds its own copy of P. For a single hot prefix the hit rate still approaches 1 once every worker is warm, so the cost is not lost hits but duplicated memory and one cold prefill per worker. With many prefixes competing for limited memory, duplication becomes lost hits. Take 200 prefixes with Zipf popularity at s = 1 and four workers that can each hold 20. Under random routing every worker keeps the same top 20, so the pool's hit rate is that of 20 entries, 61.2%. Under prefix affinity each prefix lives on one worker, the pool holds 80 distinct prefixes, and the hit rate is 84.5%. Affinity concentrates load, which "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing"}</a>{" bounds with load caps and finish-time scores."}</Prose>

      <Prose>{"A "}<strong>{"shared KV tier"}</strong>{" is the third option: KV blocks are copied out of GPU memory into CPU memory, local disk or a remote store, where other instances can fetch them. LMCache provides such a layer for vLLM and other engines, with CPU, disk, Redis and Mooncake back ends, so a prefix computed on one instance can be reused by another and survives an engine restart. Mooncake, the serving platform of Moonshot AI's Kimi, builds a cluster-wide KV cache from the CPU memory, SSDs and network cards of its GPU servers. A fetch is worth it only if moving the bytes is faster than recomputing them. For a prefix of P tokens, recomputing costs about "}<InlineMath>{"2NP"}</InlineMath>{" operations for N parameters, and fetching moves "}<InlineMath>{"bP"}</InlineMath>{" bytes, with b the KV bytes per token:"}</Prose>

      <MathBlock label="Recompute time against fetch time">{"t_{\\text{recompute}}=\\frac{2NP}{F\\,u},\\qquad t_{\\text{fetch}}=t_0+\\frac{bP}{B},\\qquad b=2\\,L\\,H_{kv}\\,d_h\\,\\text{bytes}."}</MathBlock>

      <Prose>{"Here F is the GPU's peak rate (989.5 \u00d7 10\u00b9\u00b2 operations per second for dense BF16 on an H100 SXM, half the 1,979 figure NVIDIA quotes with sparsity), u is the share of peak a long prefill reaches (assumed 0.5), "}<InlineMath>{"t_0"}</InlineMath>{" a fixed fetch overhead (assumed 1 ms), B the link bandwidth, and b counts keys and values over L layers, "}<InlineMath>{"H_{kv}"}</InlineMath>{" KV heads of dimension "}<InlineMath>{"d_h"}</InlineMath>{". Both times grow linearly in P, so apart from "}<InlineMath>{"t_0"}</InlineMath>{" the prefix length cancels: fetching wins whenever "}<InlineMath>{"B>bFu/2N"}</InlineMath>{". The lab asks which side wins for two real model shapes and the bandwidths of common links."}</Prose>

      <CsFetchLab />

      <Prose>{"At the default (8B model, 8,000 tokens, 50 Gb/s) fetching 1.05 GB takes 0.17 s against 0.26 s to recompute. Drop the link to 25 Gb/s and the order flips; the readout says the 8B model breaks even at 32.3 Gb/s. Switch to the 70B model: its break-even falls to 9.2 Gb/s, because grouped-query attention keeps only 8 KV heads, so KV bytes grow 2.5 times from 8B to 70B while compute per token grows 8.8 times. Large models with few KV heads are the best candidates for sharing KV across instances. The model ignores attention's own cost, which grows with prefix length and makes recomputation slower than shown; it also treats one GPU. A 70B model is usually split over several GPUs by tensor parallelism, and then each GPU computes and fetches its own share of the heads, so the comparison per GPU stays the same if each has its own link."}</Prose>

      <Program file="kv_sharing.py" />
      <Output file="kv_sharing.py.stdout.txt" />

      <Prose>{"The same transfer appears when prefill and decode run on different GPUs; "}<a href={lesson('disaggregated-prefill-decode')}>{"Disaggregated Prefill & Decode"}</a>{" treats that case, where the KV cache must move for every request, not only for shared prefixes."}</Prose>
    </section>

    <section>
      <Alias id="8-what-scales-and-what-doesnt" />
      <Alias id="9-failure-modes-and-gotchas" />
      <H2>{"8. Isolation, timing leaks and poisoning"}</H2>

      <Prose>{"A cache shared between users is a channel between them. Two tenants of one service send the same question."}</Prose>

      <CsTenants />

      <Prose>{"Without the tenant in the key, globex receives the answer computed for acme, and that answer may quote acme's documents. With the tenant in the key, each tenant has its own entries; the semantic cache needs the same separation as a namespace, because a vector search across tenants leaks in the same way. Namespacing closes the content leak but not the timing one. A hit returns without model work and a miss does not, so whoever can time responses within a namespace learns whether someone sharing that namespace asked the question recently. Gu and colleagues (ICML 2025) used exactly this signal on provider prompt caches: by timing API responses they detected caches shared across users at seven providers, including OpenAI. Choose the namespace by who may learn what about whom: per tenant for most business data, per user when the questions themselves are sensitive, as in medical or legal products."}</Prose>

      <Prose>{"The write path can be attacked as well. If any user's request can create an entry that other users are later served, an attacker can ask a crafted question, obtain a misleading answer, and wait for similar questions from others to retrieve it; a semantic cache widens the target, because the victims' questions need only be close. The defences are the write rules of section 6 plus scope: never let one user's writes serve another trust group, validate answers before storing them, and keep a way to purge entries by namespace or by source."}</Prose>
    </section>

    <section>
      <H2>{"9. Freshness and stampedes"}</H2>

      <Prose>{"Every stored answer was right for the model, prompt and data that produced it. When those change, old answers must stop being served. Versioned keys (section 2) handle changes the service controls: a new model snapshot, system prompt or tool set changes the key, and the old entries are never read again. A TTL bounds staleness for changes it does not control, such as a price in a retrieved document. A TTL that is too long serves stale answers for that long; one that is too short expires entries between repeats, so a question asked three times an hour gains nothing from a five-minute TTL. Choose it from the measured time between repeats of your hot questions and from how stale an answer may be."}</Prose>

      <Prose>{"Expiry has its own failure. When a hot entry expires, every request that arrives during the recomputation misses at once. Here is that moment for five requests."}</Prose>

      <CsStampede />

      <Prose>{"Without protection, each miss starts its own model call: a "}<strong>{"stampede"}</strong>{" (also called a thundering herd), whose size is about the arrival rate times the recomputation time. "}<strong>{"Request coalescing"}</strong>{" lets one caller per key recompute while the others wait for its result; Go's "}<code>{"singleflight"}</code>{" package and the "}<code>{"condition"}</code>{" option of "}<code>{"cachetools.cached"}</code>{" (section 2's output: 8 concurrent misses, 1 model call) implement it in one process, and a lock key with a short expiry implements it across processes. "}<strong>{"Early probabilistic refresh"}</strong>{" avoids the wait as well: XFetch (Vattani, Chierichetti and Lowenstein, VLDB 2015) stores the last recomputation time "}<InlineMath>{"\\Delta"}</InlineMath>{" with each entry and has a reader recompute early when"}</Prose>

      <MathBlock label="XFetch early recomputation rule">{"t_{\\text{now}}-\\Delta\\,\\beta\\,\\ln(\\text{rand}())\\ \\ge\\ t_{\\text{expiry}},"}</MathBlock>

      <Prose>{"with rand() uniform between 0 and 1. Since "}<InlineMath>{"-\\ln(\\text{rand}())"}</InlineMath>{" is exponentially distributed, a reader "}<InlineMath>{"y"}</InlineMath>{" seconds before expiry refreshes with probability "}<InlineMath>{"e^{-y/(\\Delta\\beta)}"}</InlineMath>{": rarely when expiry is far, almost surely in its last moments. The paper proves that this exponential choice keeps the expected stampede small without knowing the request rate, with "}<InlineMath>{"\\beta=1"}</InlineMath>{" a good default. A different stampede happens when many entries were written together, for example by a warm-up job: they all expire together. Adding a random jitter to each TTL spreads those expiries out."}</Prose>

      <Program file="stampede.py" />
      <Output file="stampede.py.stdout.txt" />

      <Prose>{"Over one hour at 20 requests per second, with 3 s recomputations and a 300 s TTL, the unprotected cache makes 704 model calls, about 64 per expiry, roughly the 60 that arrive during each 3 s recomputation. Coalescing makes 11, one per expiry, but 668 requests wait for a recomputation. XFetch makes 42, about four per expiry because readers do not coordinate, and only the 42 requests that triggered a refresh wait; the refreshes start 9.8 s before expiry on average. With a shared store, the same patterns look like the sketch below: a lock key set with "}<code>{"NX"}</code>{" and an expiry so a crashed holder cannot block others forever. It is a configuration sketch for redis-py, not run here."}</Prose>

      <Program file="redis_cache_sketch.py" />
    </section>

    <section>
      <Alias id="7-decision-matrix" />
      <H2>{"10. Choosing what to cache"}</H2>

      <Prose>{"The three layers answer different questions, so the choice is made per layer and per workload."}</Prose>

      <div className="cs-decision">
        <Table label="Which caches suit which workloads" headers={['Workload', 'Exact cache', 'Semantic cache', 'Engine prefix cache']} rows={DECISION} />
      </div>

      <Prose>{"Three rules condense it. Run an exact cache wherever requests repeat and answers may be replayed, with every output-affecting field and the tenant in the key. Run prefix caching wherever requests share long prefixes, and route or share so that the prefix's blocks are found. Add a semantic cache only where answers form a closed, auditable set and you have measured its precision on labelled pairs from your own traffic, and keep measuring it after launch."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{"11. Practice"}</H2>

      <Prose>{"Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution."}</Prose>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"1. Price a layered cache for an IT help desk"}</H3>
        <Prose>{"An internal IT help desk receives 80,000 requests a day. 30,000 of them ask one of 150 known questions, and 6,000 of those are byte-for-byte repeats of an earlier request. The other 50,000 are new. A model call costs $0.004; prefix caching cuts the cost of every request that reaches the model by 35%. The semantic cache serves 70% of the known questions that are not exact repeats, with precision 0.95. Find (a) the daily cost with no caching, (b) the daily cost with all three layers, (c) the number of wrong answers a day. (d) If a wrong answer costs $2.50 in staff time, is the semantic layer worth running? What precision would it need?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Exact hits and semantic hits skip the model. Everything else reaches the model at 65% of $0.004. For (d), compare the inference the semantic layer saves with the cost of its wrong answers; the break-even rule is in section 5, with c the cost a hit actually avoids."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) 80,000 \u00d7 $0.004 = $320 a day. (b) Exact hits: 6,000. The other 24,000 known questions give 16,800 semantic hits and 7,200 misses. Model calls: 7,200 + 50,000 = 57,200 at $0.0026 each = $148.72 a day, a 53.5% saving. (c) 16,800 \u00d7 0.05 = 840 wrong answers a day. (d) Without the semantic layer, 74,000 calls cost $192.40, so the layer saves $43.68 a day of inference, while its wrong answers cost 840 \u00d7 $2.50 = $2,100. It loses money. Each hit avoids c = $0.0026, so it pays only if p > 1 \u2212 0.0026/2.50 = 0.99896, about one wrong answer in 960 hits. Keep the exact and prefix layers; the semantic layer needs a narrower answer set or a verification step, not a different threshold."}</Prose></details>
      </section>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"2. Pick a threshold from a calibration table"}</H3>
        <Prose>{"A travel-insurance assistant was calibrated on labelled pairs from its own logs. Per 1,000 requests, threshold 0.97 gives 40 hits with precision 0.99; 0.94 gives 110 hits at 0.96; 0.91 gives 190 hits at 0.90; 0.88 gives 260 hits at 0.82. A model call costs $0.03 and a wrong answer $0.50. Which threshold saves most per 1,000 requests, and what precision does a threshold need before it saves anything? What would make you distrust the 0.96?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Saving per 1,000 requests = hits \u00d7 c \u2212 hits \u00d7 (1 \u2212 p) \u00d7 w."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"0.97: 40 \u00d7 0.03 \u2212 40 \u00d7 0.01 \u00d7 0.5 = 1.20 \u2212 0.20 = $1.00. 0.94: 3.30 \u2212 110 \u00d7 0.04 \u00d7 0.5 = 3.30 \u2212 2.20 = $1.10. 0.91: 5.70 \u2212 9.50 = \u2212$3.80. 0.88: 7.80 \u2212 23.40 = \u2212$15.60. The best is 0.94, by $0.10 over 0.97; the break-even precision is 1 \u2212 0.03/0.50 = 0.94, so 0.91 and 0.88 lose money. The 0.96 is an estimate from a sample: if it came from 50 labelled hits, it means 2 wrong, and one more wrong pair would put it at 0.94, the break-even. Before trusting a margin this thin, label more pairs near the threshold, check that the labelled pairs resemble live traffic, and keep sampling live hits after launch."}</Prose></details>
      </section>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"3. Diagnose spikes every half hour"}</H3>
        <Prose>{"A dashboard shows GPU utilisation jumping from 35% to 90% for about 20 s every 1,800 s, with the exact-cache hit rate near zero during each spike and 82% otherwise. One question carries 12 requests per second and takes 4 s to answer; its entry has a TTL of 1,800 s. Explain the spikes. Estimate how many model calls one expiry causes without protection and with coalescing. With XFetch at \u03b2 = 1, what is the chance that a single request 8 s before expiry triggers a refresh? Many other entries were written by a warm-up job at start-up; what else would you change?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Count the requests that arrive while the first recomputation runs. For XFetch, the refresh probability at y seconds before expiry is "}<InlineMath>{"e^{-y/(\\Delta\\beta)}"}</InlineMath>{"."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"The spike is a stampede: when the hot entry expires, every request in the next 4 s misses and starts its own recomputation, and the other entries written at start-up expire in the same moment. Without protection, about 1 + 12 \u00d7 4 = 49 model calls answer one question. With coalescing, 1 call, and about 48 requests wait up to 4 s. At 8 s before expiry with \u0394 = 4 s and \u03b2 = 1, the chance is "}<InlineMath>{"e^{-8/4}=e^{-2}\\approx 0.135"}</InlineMath>{" per request, and with 12 requests a second a refresh almost surely starts in the last several seconds, before expiry, so no one waits. Use XFetch or coalescing for hot entries, and add random jitter to every TTL (for example \u00b110%) so entries written together do not expire together. The XFetch rule is "}<InlineMath>{"t_{\\text{now}}-\\Delta\\beta\\ln(\\text{rand}())\\ge t_{\\text{expiry}}"}</InlineMath>{"; a form such as "}<InlineMath>{"p=e^{-\\beta\\cdot\\text{remaining TTL}}"}</InlineMath>{" drops "}<InlineMath>{"\\Delta"}</InlineMath>{", so it refreshes equally early for a 50 ms answer and a 50 s one."}</Prose></details>
      </section>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"4. Budget memory for a three-layer stack"}</H3>
        <Prose>{"One 80 GB GPU serves Llama 3.1 8B in BF16 (8.03 \u00d7 10\u2079 parameters; 32 layers, 8 KV heads of dimension 128). A 6,400-token system prompt is shared by most requests; up to 24 sessions run at once with 2,600 tokens of context each. The semantic cache holds 200,000 entries with 768-dimensional float32 embeddings in an HNSW index with M = 16. Estimate the GPU memory for weights, the shared prefix and the sessions, and the memory of the vector index. Where does the index live, and what would you cut first if the GPU were tight?"}</Prose>
        <details><summary>Hint</summary><Prose>{"KV bytes per token are 2 \u00d7 layers \u00d7 KV heads \u00d7 head dimension \u00d7 2 bytes. For the index, use the graph bytes per entry measured in section 5 at M = 16; the links do not depend on the vector's dimension."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Weights: 8.03 \u00d7 10\u2079 \u00d7 2 = 16.06 GB. KV per token: 2 \u00d7 32 \u00d7 8 \u00d7 128 \u00d7 2 = 131,072 bytes. Shared prefix: 6,400 \u00d7 131,072 = 0.839 GB. Sessions: 24 \u00d7 2,600 \u00d7 131,072 = 8.179 GB. GPU total \u2248 25.08 GB plus activations and the engine's workspace, well inside 80 GB. The index: 200,000 \u00d7 (768 \u00d7 4 + 144) = 200,000 \u00d7 3,216 bytes \u2248 0.64 GB. It normally lives in CPU memory on the gateway or a vector store, not on the GPU, so it does not compete with KV blocks at all. If the GPU were tight, the session KV is the large term: cap context length or concurrent sessions, or store KV in FP8 to halve both KV terms. The shared prefix is small and its reuse is worth keeping."}</Prose></details>
      </section>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"5. Find the key bug"}</H3>
        <Prose>{"A shop's assistant keys its exact cache with "}<code>{"sha256(model_name + user_message)"}</code>{". After system prompt v9 shortened the return window from 30 to 14 days, customers kept being told \u201c30 days\u201d for most of a day. Later, a second shop was moved onto the same service and one of its customers saw the first shop's opening hours. Name every missing field, write the corrected key, and say what to do with the entries already stored."}</Prose>
        <details><summary>Hint</summary><Prose>{"Go through the fields of section 2's drawing one by one and ask whether each can change the answer."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Missing: the system prompt version (the 30-day answers), the tenant (the second shop's customer), the tool list, the earlier messages of the conversation and the sampling settings. Also check that model_name is a pinned snapshot, not an alias that can move to a new model. A corrected key is a namespace followed by SHA-256 of sorted-key JSON over model snapshot, system prompt version, tools, the full message list, sampling settings and tenant, as in cache_common.py. Bump the namespace when deploying the fix so no old entry can be read; the old entries then expire or are evicted. Purge the second shop's leaked entries at once rather than waiting, and record the incident: it disclosed one tenant's answers to another."}</Prose></details>
      </section>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"6. Fetch or recompute for a different model"}</H3>
        <Prose>{"A 32-billion-parameter model has 64 layers and 8 KV heads of dimension 128, and its KV cache is stored in FP8 (1 byte per value). Using section 7's assumptions (989.5 \u00d7 10\u00b9\u00b2 peak, utilisation 0.5, 1 ms fetch overhead), find its KV bytes per token, the time to recompute and to fetch a 12,300-token prefix over a 30 Gb/s link, and its break-even bandwidth. How does the break-even change if the KV cache is kept in BF16?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Use the three formulas of section 7 with 1 byte per value; 30 Gb/s is 3.75 \u00d7 10\u2079 bytes per second."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"KV per token: 2 \u00d7 64 \u00d7 8 \u00d7 128 \u00d7 1 = 131,072 bytes, the same as the 8B model in BF16. The prefix is 12,300 \u00d7 131,072 \u2248 1.61 GB. Recompute: 2 \u00d7 32 \u00d7 10\u2079 \u00d7 12,300 / (989.5 \u00d7 10\u00b9\u00b2 \u00d7 0.5) \u2248 1.591 s. Fetch: 0.001 + 1.612 \u00d7 10\u2079 / 3.75 \u00d7 10\u2079 \u2248 0.431 s, about 3.7 times faster. Break-even: 131,072 \u00d7 4.9475 \u00d7 10\u00b9\u2074 / (6.4 \u00d7 10\u00b9\u2070) \u2248 1.01 \u00d7 10\u2079 bytes per second \u2248 8.1 Gb/s. In BF16 the bytes double, so the break-even doubles to about 16.2 Gb/s. Smaller KV per unit of compute (fewer KV heads, lower precision) makes sharing pay on slower links."}</Prose></details>
      </section>

      <section className="cs-practice" data-lesson-exercise>
        <H3>{"7. Implement early refresh in the store"}</H3>
        <Prose>{"Copy "}<code>{"cache_common.py"}</code>{" and extend "}<code>{"TTLLRUStore"}</code>{" so each entry also records how long its value took to compute, and "}<code>{"get(key, now, u)"}</code>{" returns the value together with a flag that says the caller should refresh it now under the XFetch rule with \u03b2 = 1 (u is the caller's uniform random number). Then drive your store with the arrivals and random draws of "}<code>{"stampede.py"}</code>{" after changing its constants to 8 requests per second, 5 s recomputation, a 120 s TTL and seed 4, counting a recomputation whenever your store asks for one. Success criteria: your count of recomputations and the mean seconds before expiry at which they start equal what "}<code>{"stampede.py"}</code>{"'s xfetch policy prints with the same constants, and an expired or missing key still returns no value."}</Prose>
        <details><summary>Hint</summary><Prose>{"Store (value, expires_at, delta). The refresh test is "}<code>{"now - delta * beta * math.log(u) >= expires_at"}</code>{". A recomputation that starts at t finishes at t + 5, and its put sets a new expiry 120 s after it finishes; until then, readers keep getting the old value."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"A Python 3.12 run gives 28,678 requests over the hour; the xfetch policy makes 94 recomputations, starting 16.9 s before expiry on average. For comparison with the same constants: no protection makes 1,121 recomputations and coalescing 28 (one per expiry) while 1,194 requests wait. Early refresh triggers about three times per expiry here because 8 \u00d7 5 = 40 readers arrive in each recomputation window and do not coordinate; raising \u03b2 starts refreshes earlier and lowering it risks letting the entry expire. If your count is higher, check that a refresh in flight does not stop other readers from being served the old value, and that the new expiry is measured from the end of the recomputation."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://huyenchip.com/2024/07/25/genai-platform.html">{"Chip Huyen, Building A Generative AI Platform"}</a>{" (blog, July 2024). Step 4 compares prompt, exact and semantic caches in a full application stack and is frank about the semantic cache's failure points. A short read after section 6."}</li>
        <li><a href="https://arxiv.org/abs/2502.03771">{"Schroeder et al., vCache: Verified Semantic Prompt Caching"}</a>{" (ICLR 2026). Why one static threshold gives unpredictable error rates and how per-entry thresholds learned online can meet a chosen error bound. Read after section 5's lab; needs comfort with basic probability."}</li>
        <li><a href="https://arxiv.org/abs/2502.07776">{"Gu et al., Auditing Prompt Caching in Language Model APIs"}</a>{" (ICML 2025). A careful statistical audit that turns response times into evidence of cache sharing between users. Read with section 8."}</li>
        <li><a href="https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/">{"Horace He and Thinking Machines Lab, Defeating Nondeterminism in LLM Inference"}</a>{" (September 2025). Why temperature-0 serving still varies between runs, and what batch-invariant kernels change. Background for section 2's determinism condition."}</li>
        <li><a href="https://docs.lmcache.ai/">{"LMCache documentation"}</a>{". How a KV layer offloads blocks to CPU, disk and remote stores and shares them across engine instances. Read after section 7's lab."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"All pages were read on 8 December 2026 unless a version is named."}</Prose>
      <ul>
        <li>{"Breslau, Cao, Fan, Phillips and Shenker, \u201cWeb Caching and Zipf-like Distributions: Evidence and Implications\u201d, IEEE INFOCOM 1999, "}<a href="https://doi.org/10.1109/INFCOM.1999.749260">{"doi:10.1109/INFCOM.1999.749260"}</a>{": Zipf-like request popularity with exponents that differ between traces (section 3)."}</li>
        <li><a href="https://redis.io/docs/latest/develop/reference/eviction/">{"Redis: key eviction"}</a>{": "}<code>{"maxmemory-policy"}</code>{" values, sampled LRU with "}<code>{"maxmemory-samples"}</code>{", LFU's Morris counter with "}<code>{"lfu-log-factor"}</code>{" 10 and "}<code>{"lfu-decay-time"}</code>{" 1 by default (sections 3 and 9)."}</li>
        <li>{"cachetools 6.2.0 source and docstrings: "}<code>{"TTLCache(maxsize, ttl, timer)"}</code>{" as an LRU cache with per-item TTL, and "}<code>{"cached(cache, key, lock, condition)"}</code>{", which holds other callers on a pending key until it is computed (sections 2 and 9). Checked by running the installed package."}</li>
        <li><a href="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2">{"sentence-transformers/all-MiniLM-L6-v2 model card"}</a>{" (revision 1110a243): 384-dimensional sentence embeddings with mean pooling and normalisation (sections 4\u20135)."}</li>
        <li>{"Malkov and Yashunin, "}<a href="https://arxiv.org/abs/1603.09320">{"Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs"}</a>{" (arXiv 1603.09320): logarithmic complexity scaling observed for HNSW search (section 5). FAISS 1.15.0 was run for the index measurements."}</li>
        <li>{"Fu Bang, "}<a href="https://aclanthology.org/2023.nlposs-1.24/">{"GPTCache: An Open-Source Semantic Cache for LLM Applications Enabling Faster Answers and Cost Savings"}</a>{", NLP-OSS 2023, pp. 212\u2013218: 2 to 10 times faster responses on cache hits (section 5)."}</li>
        <li>{"Kwon et al., \u201cEfficient Memory Management for Large Language Model Serving with PagedAttention\u201d, SOSP 2023, "}<a href="https://arxiv.org/abs/2309.06180">{"arXiv 2309.06180"}</a>{": block tables and shared physical KV blocks (section 7)."}</li>
        <li>{"Zheng et al., "}<a href="https://arxiv.org/abs/2312.07104">{"SGLang: Efficient Execution of Structured Language Model Programs"}</a>{" (arXiv 2312.07104 v2): RadixAttention for KV reuse and up to 6.4\u00d7 higher throughput than the systems compared."}</li>
        <li>{"Qin et al., "}<a href="https://www.usenix.org/conference/fast25/presentation/qin">{"Mooncake: Trading More Storage for Less Computation"}</a>{", FAST 2025: a disaggregated, cluster-wide KV cache built from CPU memory, SSDs and NICs (section 7)."}</li>
        <li><a href="https://docs.lmcache.ai/">{"LMCache documentation"}</a>{": tiered KV storage (CPU, local disk, Redis/Valkey, Mooncake and others) and reuse across engine instances (section 7)."}</li>
        <li>{"Llama 3.1 8B and 70B configuration files ("}<a href="https://huggingface.co/unsloth/Meta-Llama-3.1-8B/raw/main/config.json">{"8B"}</a>{", "}<a href="https://huggingface.co/unsloth/Llama-3.1-70B/raw/main/config.json">{"70B"}</a>{", as mirrored on the Hugging Face Hub): 32 and 80 layers, 8 KV heads, head dimension 128 (section 7)."}</li>
        <li><a href="https://www.nvidia.com/en-us/data-center/h100/">{"NVIDIA H100 product page"}</a>{": 1,979 BF16 teraFLOPS for H100 SXM, stated with sparsity (section 7)."}</li>
        <li>{"Gu, Li, Kuditipudi, Liang and Hashimoto, "}<a href="https://arxiv.org/abs/2502.07776">{"Auditing Prompt Caching in Language Model APIs"}</a>{", ICML 2025: global cache sharing detected at seven providers through timing (section 8)."}</li>
        <li>{"Vattani, Chierichetti and Lowenstein, "}<a href="https://www.vldb.org/pvldb/vol8/p886-vattani.pdf">{"Optimal Probabilistic Cache Stampede Prevention"}</a>{", PVLDB 8(8), 2015: the XFetch rule (Figure 3) and its analysis (section 9)."}</li>
        <li><a href="https://pkg.go.dev/golang.org/x/sync/singleflight">{"Go singleflight package"}</a>{": one execution in flight per key, duplicate callers receive the same result (section 9)."}</li>
        <li><a href="https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/">{"Defeating Nondeterminism in LLM Inference"}</a>{" (10 September 2025): 80 unique completions in 1,000 temperature-0 runs, and batch invariance as the cause (section 2)."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes the questions, labels and synthetic traces. The questions are in "}<code>{"faq_pairs.json"}</code>{" and their embeddings in "}<code>{"embeddings.json"}</code>{". Each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8. "}<code>{"redis_cache_sketch.py"}</code>{" and "}<code>{"redis-cache.conf"}</code>{" are sketches that were not run."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: repeated work appears as identical requests, similar questions and shared prefixes, and each has its own cache. An exact cache is safe only when its key covers every field that can change the answer. Zipf popularity sets how much can repeat, and LFU beats LRU most when the cache is small. A semantic cache trades hits for wrong answers in a way only labelled data can measure. Prefix KV blocks can be shared inside an engine, kept by routing, or fetched across a fleet when the link is fast enough. Every cache needs namespaces, versioned keys, sensible TTLs and protection against stampedes."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: list the fields of a correct response-cache key and explain what happens when one is missing; estimate a cache's ceiling from a Zipf exponent and catalogue size; score a semantic threshold from labelled hits and decide whether the layer pays; compute the bandwidth at which fetching a KV prefix beats recomputing it; and explain how a cache leaks between tenants and how to stop a stampede."}</Prose>
      <Prose>{"Next, "}<a href={lesson('multi-model-serving-model-routing')}>{"Multi-Model Serving & Model Routing"}</a>{" puts several models behind one gateway; each model is a separate namespace for every cache in this lesson, and routing between them adds another field to the key."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Caching Strategies (Semantic, Exact, KV-Cache Sharing)',
  slug: 'caching-strategies-semantic-exact-kv-cache-sharing',
  readTime: '~65 min read + 75 min practice',
  content: CachingStrategiesLesson,
};
