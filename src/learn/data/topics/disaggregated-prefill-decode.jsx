import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { DgArchitecture, DgInterference, DgLease, DgOneRequest, DgRoofline } from '../../components/lesson-labs/DisaggDrawings.jsx';
import { DgPipelineLab, DgServingLab } from '../../components/lesson-labs/DisaggLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/disaggregation.css';

const CODE = '/learn-code/disaggregation/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file.split('/').at(-1)} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="dg-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;

function DisaggregationLesson() {
  return <div className="lesson-flow dg-flow">
    <section>
      <Prose>{"A document-chat service answers questions over long retrieved passages: prompts of a few thousand tokens, answers of a few hundred. Users report that a streaming answer sometimes freezes for a tenth of a second and then jumps ahead. Nothing is broken. Another user's long prompt has just reached the same GPUs, and while those GPUs read it, every answer they are streaming waits. One remedy is to give the two kinds of work different GPUs: some only read prompts, others only generate, and each prompt's working memory is shipped from the first group to the second. This lesson asks when that is worth its cost."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" count the arithmetic and memory traffic of prefill and decode and place both on a roofline; explain why a long prefill stalls the decodes that share its GPU, and what chunked prefill changes; draw the two-pool architecture and follow one request's KV cache across it; compute the cache's size, its transfer time and how much of that hides behind the prefill; compare co-located, chunked and disaggregated serving on the same GPUs in a simulation; send only the cache blocks a decode replica lacks; launch vLLM's prefill and decode instances; and keep cache blocks from leaking when a transfer fails."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('kv-cache-memory-management')}>{"KV Cache & Memory Management"}</a>{" (what keys and values are stored per token and layer); "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching & PagedAttention"}</a>{" (iterations, block tables, and its section 11 on chunked prefill); "}<a href={lesson('inference-cost-economics-compute-scaling')}>{"Inference Cost Economics"}</a>{" (counting FLOPs and bytes, and the roofline bound); "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing & Load Balancing"}</a>{" (choosing a replica per request). "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching"}</a>{" helps with section 7."}</Prose>

      <Prose opening="route">{"Read sections 1–6 in order; they build one cost model and then use it. Sections 7–10 apply it to placement, a real engine, failures and the decision, and can be read in any order after section 6. The two labs run the lesson's cost model and serving simulation in your browser; the Python programmes print the numbers quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-start-with-the-problem" />
      <Alias id="2-build-the-intuition" />
      <H2>{"1. One request, two kinds of work"}</H2>

      <Prose>{"Follow one request through a model replica before comparing arrangements. The drawing shows a request with a 4,000-token prompt, alone on its replica."}</Prose>

      <DgOneRequest />

      <Prose>{"The amber bar is the "}<strong>{"prefill"}</strong>{". The model reads the whole prompt in one forward pass: all 4,000 tokens go through every layer together, as one large matrix product per weight matrix. On its way through, each layer stores the keys and values of every prompt token, the "}<strong>{"KV cache"}</strong>{" taught in "}<a href={lesson('kv-cache-memory-management')}>{"KV Cache & Memory Management"}</a>{". The pass ends by producing the first output token. The time from arrival to that token is the "}<strong>{"time to first token"}</strong>{" (TTFT)."}</Prose>

      <Prose>{"The blue ticks are "}<strong>{"decode"}</strong>{" steps. Each step feeds the one latest token through every layer, attends to the cached keys and values, appends one more key and value per layer, and produces one token. The spacing between ticks is the "}<strong>{"inter-token latency"}</strong>{", also called time per output token (TPOT); this lesson calls it the token gap. Users feel TTFT as the wait before an answer starts and the token gap as the speed and smoothness of the stream."}</Prose>

      <Prose>{"The two phases use the same weights and the same GPUs, yet one prefill step takes fourteen times as long as one decode step while doing thousands of times more arithmetic. To see why, the next section counts both."}</Prose>
    </section>

    <section>
      <Alias id="3-make-the-idea-precise" />
      <H2>{"2. Count the arithmetic and the bytes"}</H2>

      <Prose>{"Take a concrete model: Llama 3 70B, with 80 layers, model width "}<InlineMath>{"d=8192"}</InlineMath>{", feed-forward width 28,672, 64 query heads and 8 key/value heads of width 128, stored in BF16 at 2 bytes per value. It has about 70.55 billion parameters, 141.1 GB of weights. That does not fit on one 80 GB H100, so a "}<strong>{"replica"}</strong>{" here is four H100 SXM GPUs holding one copy of the model with tensor parallelism. Each GPU is counted at its listed peaks: 989.5 dense BF16 TFLOP/s and 3.35 TB/s of memory bandwidth, so a replica has "}<InlineMath>{"F=3958"}</InlineMath>{" TFLOP/s and "}<InlineMath>{"B=13.4"}</InlineMath>{" TB/s."}</Prose>

      <Prose>{"Let "}<InlineMath>{"W"}</InlineMath>{" be the number of weights that multiply activations: every layer's matrices plus the output projection, about 69.5 billion (the input embedding table is looked up, not multiplied). A matrix product costs 2 FLOPs per weight per token, one multiply and one add. With causal attention, token "}<InlineMath>{"i"}</InlineMath>{" compares its query with "}<InlineMath>{"i"}</InlineMath>{" keys and mixes "}<InlineMath>{"i"}</InlineMath>{" values, about "}<InlineMath>{"4d"}</InlineMath>{" FLOPs per key per layer, so a prompt of "}<InlineMath>{"n"}</InlineMath>{" tokens over "}<InlineMath>{"L"}</InlineMath>{" layers costs"}</Prose>

      <MathBlock label="Prefill FLOPs">{"C_{\\mathrm{pre}}(n)\\approx 2Wn+2Ld\\,n^{2}."}</MathBlock>

      <Prose>{"The first term grows linearly and the second quadratically, but their constants differ enormously. At 4,000 tokens the matrix products are 5.56 × 10¹⁴ FLOPs and attention only 3.6% of the total. The two terms are equal where "}<InlineMath>{"n=W/(Ld)"}</InlineMath>{", about 106,000 tokens for this model. Below that, doubling the prompt roughly doubles the prefill, not quadruples it; the quadratic term matters for prompts of tens of thousands of tokens and dominates beyond a hundred thousand. Prefill reads each weight once for all "}<InlineMath>{"n"}</InlineMath>{" tokens, so its traffic is about "}<InlineMath>{"2W"}</InlineMath>{" bytes and its time is bounded below by "}<InlineMath>{"C_{\\mathrm{pre}}/F"}</InlineMath>{": 145.8 ms for 4,000 tokens."}</Prose>

      <Prose>{"A decode step for a batch of "}<InlineMath>{"b"}</InlineMath>{" requests does only "}<InlineMath>{"2Wb"}</InlineMath>{" FLOPs of matrix products, plus attention over each request's context. But it must still read every weight from memory, "}<InlineMath>{"2W\\approx 139"}</InlineMath>{" GB, and each request's cached keys and values. Taking whichever limit is slower,"}</Prose>

      <MathBlock label="Decode step time">{"T_{\\mathrm{dec}}\\approx\\max\\!\\left(\\frac{2Wb+4Ld\\sum_j c_j}{F},\\ \\frac{2W+k\\sum_j c_j}{B}\\right),"}</MathBlock>

      <Prose>{"where "}<InlineMath>{"c_j"}</InlineMath>{" is request "}<InlineMath>{"j"}</InlineMath>{"'s context length and "}<InlineMath>{"k"}</InlineMath>{" the KV bytes per token: "}<InlineMath>{"2\\times 80\\times 8\\times 128\\times 2=327{,}680"}</InlineMath>{" bytes, keys and values for every layer. At batch 1 the weight read alone takes 139 GB ÷ 13.4 TB/s ≈ 10.4 ms, while the arithmetic would take 0.04 ms. That weight read is the same whether the batch holds 1 request or 64, which is why engines batch decodes: the read is shared. These are lower bounds; a real engine reaches a fraction of each peak and also spends time on communication between the four GPUs, which this model leaves out."}</Prose>

      <Prose>{"A "}<strong>{"roofline"}</strong>{" puts both results in one picture. Divide a step's FLOPs by its bytes of memory traffic to get its "}<strong>{"arithmetic intensity"}</strong>{"; the hardware's ratio "}<InlineMath>{"F/B"}</InlineMath>{" is the "}<strong>{"ridge point"}</strong>{", here 295 FLOPs per byte."}</Prose>

      <DgRoofline />

      <Prose>{"Read the dots from left to right. A decode step at batch 1 does about one FLOP per byte, 295 times too few to keep the arithmetic units busy: it is "}<strong>{"memory-bound"}</strong>{". Batching 64 requests raises the intensity to 51, still on the slope; the KV reads grow with the batch, so decode at context 2,000 reaches only about 120 at batch 256. Prefills of 512 and 4,000 tokens do one weight read for every token in the prompt and sit far right of the ridge, on the flat "}<strong>{"compute-bound"}</strong>{" roof. The two phases want different things from the same chips: prefill wants arithmetic, decode wants memory bandwidth and enough memory to hold many requests' caches."}</Prose>

      <Prose>{"The cost model lives in one short file, and a programme prints every number used so far. Its last part prices the transfer that section 5 will need."}</Prose>

      <Program file="dg_common.py" />
      <Program file="phase_costs.py" />
      <Output file="phase_costs.py.stdout.txt" />

      <Prose>{"Part 4 shows the cost of batching decode: from batch 1 to batch 64 the step grows from 10.42 to 13.50 ms while tokens per second grow 49-fold. That asymmetry matters below: adding a long prefill to a decode batch adds a large amount of time to everyone's step, while adding one more decode adds almost none."}</Prose>
    </section>

    <section>
      <H2>{"3. What happens when the phases share a replica"}</H2>

      <Prose>{"Most engines run both phases on every replica, the arrangement this lesson calls "}<strong>{"co-located"}</strong>{". Continuous batching rebuilds the batch at every iteration, so a prompt that arrives can join at the next iteration boundary. The question is what that iteration costs the requests already decoding. Here is one replica decoding requests A, B and C when D arrives with a 4,000-token prompt."}</Prose>

      <DgInterference />

      <Prose>{"In the upper schedule the engine gives D's prefill an iteration of its own. That is good for D, whose first token comes as early as the hardware allows. It is bad for A, B and C: they emit nothing for about 156 ms, fifteen times their usual gap. On a busy replica this happens every time any prompt arrives, so the token gap's tail is set by the longest prompts other users send. DistServe's authors measured the same effect on real hardware: adding one prefill to a batch of decodes slowed both the prefill and the decodes, more so for longer prompts. This is "}<strong>{"prefill–decode interference"}</strong>{"."}</Prose>

      <Prose>{"The lower schedule is "}<strong>{"chunked prefill"}</strong>{", as in Sarathi-Serve, taught in "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching, section 11"}</a>{". The prompt is cut into chunks of 512 tokens, and each iteration carries one chunk together with one decode token for every running request. A, B and C now emit a token every 18–19 ms instead of waiting 156 ms. The prefill finishes only slightly later, because each chunk is still compute-bound and the decode tokens ride along almost free. The price is visible too: every decode step now lasts as long as a chunk, so the token gap rises from 10.5 ms to about 19 ms for as long as prompts keep arriving. A smaller chunk lowers that floor but makes each prefill take more iterations, each of which reads all the weights again."}</Prose>

      <Prose>{"Both schedules trade TTFT against the token gap inside one replica. The remaining option is to stop sharing: if decodes run on replicas that never prefill, no prompt can stall them, and prefills run on replicas with no decodes to protect."}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementation" />
      <H2>{"4. Split the phases into two pools"}</H2>

      <Prose>{"In "}<strong>{"disaggregated"}</strong>{" serving, the replicas form two pools. Follow request D through the drawing."}</Prose>

      <DgArchitecture />

      <Prose>{"Start at the router. It sends D to a "}<strong>{"prefill replica"}</strong>{", P0, and at the same time chooses the "}<strong>{"decode replica"}</strong>{" that will finish D, here D1, which reserves room in its KV memory. P0 runs D's prefill exactly as in section 1. The difference is what happens to the cache. P0 does not keep D; it sends D's keys and values, 80 layer slabs of 1.31 GB in total, across a link to D1. D1 writes them into free blocks of its paged KV memory (the block tables of "}<a href={lesson('continuous-batching-pagedattention')}>{"Continuous Batching"}</a>{"), adds D to the batch it is decoding, and streams D's tokens. D1 never runs a prefill, so no arriving prompt can stall A, C or D; P0 never decodes, so it has no stream to protect."}</Prose>

      <Prose>{"Three research systems established the design. "}<strong>{"Splitwise"}</strong>{" (Patel and colleagues, ISCA 2024) characterised the two phases on A100 and H100 machines with Llama 2 70B and BLOOM-176B: the prompt phase is compute-intensive, token generation is memory-intensive, its power draw stays flat as batches grow, and it tolerates a 50% power cap with almost no slowdown. Its clusters send each layer's cache over InfiniBand as soon as the layer is computed, and use cheaper or power-capped machines for token generation, reaching 1.4 times the throughput at 20% lower cost, or 2.35 times the throughput at the same cost and power. "}<strong>{"DistServe"}</strong>{" (Zhong and colleagues, OSDI 2024) chooses the parallelism of each pool separately and places them according to the network: with only 25 Gb/s between its nodes, it keeps each prefill and decode pair inside one NVLink-connected node. On OPT-13B, 66B and 175B against vLLM and DeepSpeed-MII, it reports serving 7.4 times as many requests, or meeting 12.6 times tighter latency targets, while keeping 90% of requests within both a TTFT and a TPOT target. "}<strong>{"Mooncake"}</strong>{", the serving system of Moonshot AI's Kimi, separates prefill and decode clusters and builds a KV cache store from the CPU memory and SSDs of the GPU machines; its paper reports up to 525% more throughput in simulated scenarios and 75% more requests handled under real workloads."}</Prose>

      <Prose>{"The split buys three things: decode is never interrupted by prefill; each pool can use its own parallelism, batch size and even hardware; and each pool can be resized against its own signal, prefill against TTFT and queued prompt tokens, decode against KV memory and the token gap. It costs three things: every prompt's cache must cross a link before its first token; the operator must choose how many replicas each pool gets; and a request's state now lives on two machines, which can fail separately. The next three sections price each cost in turn."}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{"5. Price the move: cache size and the link"}</H2>

      <Prose>{"The cache to move is "}<InlineMath>{"k"}</InlineMath>{" bytes per prompt token:"}</Prose>

      <MathBlock label="KV cache bytes for a prompt">{"S_{\\mathrm{KV}}=n\\cdot k=n\\cdot 2\\,L\\,H_{\\mathrm{kv}}\\,d_{h}\\,b,"}</MathBlock>

      <Prose>{"with "}<InlineMath>{"H_{\\mathrm{kv}}=8"}</InlineMath>{" key/value heads, head width "}<InlineMath>{"d_h=128"}</InlineMath>{" and "}<InlineMath>{"b"}</InlineMath>{" bytes per value. For 4,000 tokens in BF16 that is 1.31 GB; for 32,000 tokens 10.49 GB. Grouped-query attention is what keeps this manageable: with 64 key/value heads instead of 8 the cache would be eight times larger. Storing the cache in FP8 (1 byte per value) halves it; INT8 is also 1 byte, so it saves the same bytes as FP8, not more."}</Prose>

      <Prose>{"A link's speed is usually quoted in gigabits per second: 400 Gb/s InfiniBand moves 50 GB/s, so 1.31 GB takes 26.2 ms; 25 Gb/s Ethernet takes 419.4 ms. Sent after the prefill ends, that whole time would add to TTFT. It need not. Layer "}<InlineMath>{"\\ell"}</InlineMath>{"'s keys and values are final as soon as layer "}<InlineMath>{"\\ell"}</InlineMath>{" has been computed, so they can leave while layer "}<InlineMath>{"\\ell+1"}</InlineMath>{" runs. Splitwise does exactly this. In the lab below, the upper lane is the prefill, one block per layer; the lower lane is each layer's cache crossing the link. Does the transfer hide behind the prefill, and when does it stop hiding?"}</Prose>

      <DgPipelineLab />

      <Prose>{"At the default 4,000 tokens over 25 Gb/s, each layer's cache takes 5.2 ms to cross but each layer computes in only 1.8 ms. The transfers fall behind from the first layer, and 275 ms of transfer are still in flight when the prefill ends, adding 189% to TTFT. Switch to 100 Gb/s: a layer now crosses in 1.3 ms, faster than the next layer computes, so only the last layer's 1.3 ms remains. With per-layer transfer time "}<InlineMath>{"t_x"}</InlineMath>{" and per-layer compute time "}<InlineMath>{"t_c"}</InlineMath>{", the exposed time is"}</Prose>

      <MathBlock label="Time still in flight when the prefill ends">{"T_{\\mathrm{exposed}}=\\max\\!\\big(t_x,\\ L\\,t_x-(L-1)\\,t_c\\big)."}</MathBlock>

      <Prose>{"If "}<InlineMath>{"t_x\\le t_c"}</InlineMath>{", the link keeps up and only the last layer is exposed. If "}<InlineMath>{"t_x>t_c"}</InlineMath>{", transfers queue behind each other and the exposed time grows by "}<InlineMath>{"t_x-t_c"}</InlineMath>{" per layer. Now drag the prompt length. Both "}<InlineMath>{"t_x"}</InlineMath>{" and "}<InlineMath>{"t_c"}</InlineMath>{" grow roughly in proportion to "}<InlineMath>{"n"}</InlineMath>{", so whether the link keeps up depends mostly on its bandwidth, not on the prompt, until attention's quadratic term makes long prefills slower per token and the link catches up. Try FP8 at 25 Gb/s: halving the bytes cuts the exposed time from 275 ms to 66 ms, but it is still exposed. That ratio of link speed to compute speed is why DistServe, with 25 Gb/s between nodes, kept the transfer on NVLink inside a node, and why its authors could then report a transfer under 0.1% of total latency even for OPT-175B."}</Prose>
    </section>

    <section>
      <Alias id="6-visual-walkthrough" />
      <H2>{"6. Do the split pools pay? A simulation on the same GPUs"}</H2>

      <Prose>{"A fair comparison gives every arrangement the same GPUs and the same requests. The programme below simulates eight replicas, 32 H100s, three ways: co-located with whole-prompt prefill iterations; co-located with 512-token chunks; and disaggregated, with some replicas only prefilling and the rest only decoding, joined by a link per prefill replica. Every iteration's duration comes from section 2's cost model; every transfer uses section 5's layer-by-layer rule and waits for its link if a previous transfer still occupies it. Requests arrive as a seeded Poisson stream, prompts vary between half and one and a half times their mean, outputs average 200 tokens, and each replica admits a request only when its KV memory can hold the whole request."}</Prose>

      <Program file="disagg_sim.py" />
      <Output file="disagg_sim.py.stdout.txt" />

      <Prose>{"Read part 1 first. All three arrangements give similar TTFTs, within about 20 ms of each other at the median. The token gap separates them: co-located serving's 99th-percentile gap is 121 ms, chunked prefill's 19 ms and disaggregation's 11 ms, essentially a decode step with nothing in the way. Part 2 shows the price of the split. With one prefill replica, prefill is busy 94% of the time and its queue makes TTFT tens of seconds; with two, 74% busy and an 814 ms tail; from three upwards, TTFT is fine. Moving replicas from decode to prefill costs almost nothing here, because a decode replica's step is dominated by the weight read: five replicas decoding batches of about 6 requests give nearly the same token gap as two replicas with batches of about 16. Part 3 shows the link: at 25 Gb/s, each prefill replica receives a third of 14 prompts per second, about 1 GB of cache each, so it produces about 4.6 GB/s of cache, but its link moves only 3.1 GB/s, so transfers pile up and TTFT reaches 95 s at the 99th percentile; at 100 Gb/s the link keeps up and only 1 ms is exposed. The model idealises one thing here: a prefill replica keeps prefilling however long its link queue grows, as if it had unlimited memory for caches waiting to leave. A real prefill replica would fill its KV memory and stop admitting prompts, so the queue would form in front of the prefill instead, with the same collapse in TTFT. Part 4 is the counterexample: with 500-token prompts, a co-located replica's prefills are short, its gap tail is only 33 ms, and disaggregation's single prefill replica gives a worse TTFT."}</Prose>

      <Prose>{"The lab runs the same simulation. The upper drawing shows 0.4 s of work on one replica of each kind; the lower compares the three arrangements' 99th percentiles. Which settings make the split worth its prefill replicas, and which make it fail?"}</Prose>

      <DgServingLab />

      <Prose>{"At the defaults the upper drawing shows the mechanism directly: the co-located replica's decode steps are interrupted by wide amber prefills, the chunked replica's steps widen whenever they carry a chunk, and the decode replica's steps are uniform. Now move one control at a time. Slide the prefill replicas to 1: the prefill pool is overloaded and TTFT runs away while the token gap stays at 11 ms, the "}<strong>{"pool imbalance"}</strong>{" failure. Set the link to 25 Gb/s: the cyan transfers fill the link lane and TTFT collapses even with enough prefill replicas. Lower the prompt to 500 tokens: co-located prefills shrink, the token-gap advantage narrows, and the disaggregated TTFT is now the slowest of the three, at the median and at the 99th percentile. Raise arrivals to 24 per second at 3,000 tokens: the co-located gap tail grows to 167 ms, while five prefill replicas keep the disaggregated 99th-percentile TTFT below the co-located one (223 against 280 ms), although the medians are within a few milliseconds. Each run is one seeded trace of 1,500 requests, so a 99th percentile rests on about 14 requests for TTFT; read differences of a few percent as noise."}</Prose>

      <Prose>{"Two lessons follow. Disaggregation does not add capacity by itself; vLLM's documentation says plainly that it does not improve throughput. What it buys is control: TTFT and the token gap are set by separate pools that can be tuned separately, which DistServe measures as "}<strong>{"goodput"}</strong>{", the highest request rate at which a target share of requests meet both a TTFT and a token-gap target. And it moves the hard decisions to capacity planning: how many replicas prefill, and whether the network can carry every prompt's cache."}</Prose>
    </section>

    <section>
      <H2>{"7. Send only the blocks the decode replica lacks"}</H2>

      <Prose>{"Many prompts share a long beginning: a system prompt, a tool description, a document several users ask about. "}<a href={lesson('prefix-caching-prompt-caching')}>{"Prefix Caching"}</a>{" names each 16-token block of a prompt by a digest of its parent's digest and its own token IDs, so equal names mean equal prefixes. A decode replica that keeps the blocks of finished requests already holds the cache for those shared beginnings, and the prefill replica need only send the remaining blocks. Choosing the decode replica then becomes a routing decision of the kind taught in "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing"}</a>{": prefer the replica with the longest cached prefix, but not one far busier than the rest."}</Prose>

      <Program file="prefix_placement.py" />
      <Output file="prefix_placement.py.stdout.txt" />

      <Prose>{"The workload has five decode replicas, twelve system prompts of 1,024 tokens used by 60% of requests, and room for 1,000 blocks per replica. Choosing by load alone finds a cached prefix for 26% of requests and saves 18.6% of the bytes, because each replica's small cache holds only a few of the twelve prompts. Choosing the longest cached prefix among replicas within three requests of the least used finds one for 57.8% and saves 41.3%, with the requests still spread evenly. The digests use the token IDs' bytes, four per ID; hashing "}<code>{"bytes(tokens)"}</code>{" directly would fail, because Python's "}<code>{"bytes"}</code>{" accepts only values below 256 and token IDs run to 128,000. The block also lets the prefill replica skip computing the shared part, which the Prefix Caching lesson covers; here only the transfer saving is counted."}</Prose>
    </section>

    <section>
      <H2>{"8. Run prefill and decode as separate vLLM instances"}</H2>

      <Prose>{"vLLM implements the split with "}<strong>{"KV connectors"}</strong>{", plug-ins that move a request's blocks between instances. Its documentation, read on 8 December 2026, marks the feature experimental and lists connectors including NIXL (the transfer library NVIDIA Dynamo also uses), Mooncake and LMCache. The script below follows the NIXL connector page: one instance with the role "}<code>{"kv_producer"}</code>{" prefills, one with "}<code>{"kv_consumer"}</code>{" decodes, and a small proxy from the vLLM repository routes requests between them. It was not run here, because this machine has no GPUs and vLLM is not installed."}</Prose>

      <Program file="vllm_nixl_launch.sh" language="bash" />

      <Prose>{"Map it onto section 4. The two "}<code>{"vllm serve"}</code>{" lines are P0 and D1 with one GPU each instead of four. "}<code>{"UCX_NET_DEVICES"}</code>{" chooses the network devices that carry the cache, the link of section 5; the side-channel ports carry the handshake that tells the decode instance where the blocks are. The documentation says the decode instance reads the blocks from the prefill instance over RDMA, a pull rather than a push. "}<code>{"kv_load_failure_policy"}</code>{" decides what happens when that read fails: "}<code>{"fail"}</code>{" returns an error, and "}<code>{"recompute"}</code>{" runs the prefill on the decode instance, which the documentation warns can stall its other decodes, the very interference the split was meant to remove."}</Prose>

      <Prose>{"NVIDIA Dynamo (documentation version 1.7.1) wraps the same pattern for several engines: its prefill workers compute the cache, NIXL copies it from the prefill GPU's memory to the decode GPU's memory without blocking either, and a router chooses prefill workers by cache overlap and load. Its documentation names when disaggregation helps (long prompts, sustained contention between the phases, different parallelism per phase) and when it does not: at low concurrency, where one worker doing both avoids the transfer, and when decode KV memory is the bottleneck, so that GPUs moved to prefill reduce total capacity."}</Prose>
    </section>

    <section>
      <Alias id="9-failure-modes-and-gotchas" />
      <Alias id="8-what-scales-and-what-doesn-t" />
      <H2>{"9. Who owns the blocks while they move"}</H2>

      <Prose>{"Between the end of a prefill and the end of the read, a request's cache sits on the prefill replica waiting for a decode replica that may crash, stall or never come. If the prefill replica keeps the blocks until told otherwise, every lost decode replica leaks them, and the prefill pool slowly runs out of KV memory. vLLM's NIXL connector bounds the wait with a "}<strong>{"lease"}</strong>{": the blocks are freed when the decode side reports a completed read, or when "}<code>{"kv_lease_duration"}</code>{" (30 s by default) passes without a heartbeat or read notification. Its documentation says the heartbeats extend the lease while the request is queued on the decoder; the programme below sends them from the moment a decode replica takes the request until its read ends."}</Prose>

      <DgLease />

      <Prose>{"Trace the solid path first: the prefill ends and the lease starts; a decode replica takes the request into its queue, and each heartbeat it sends, while the request waits and then while the blocks are read, renews the lease; the read completes, the decode replica owns its copy, and the prefill replica frees its own. The dashed arrows are the safety net: from either waiting state, an expired lease frees the blocks. The programme runs four cases with a 30 s lease and heartbeats every 5 s (an interval chosen for the example)."}</Prose>

      <Program file="kv_lease.py" />
      <Output file="kv_lease.py.stdout.txt" />

      <Prose>{"Case 2 shows why heartbeats matter: a busy decode replica reaches the request only at 40 s, after the first lease would have expired, but each heartbeat from its queue pushes the expiry 30 s ahead. Case 3 is the crash: the last heartbeat at 10.5 s leaves the lease running until 40.5 s, so the blocks are held 28.5 s after the crash, then freed. Case 4 is the opposite risk: no decode replica took the request, so the blocks are freed at 30 s and may already hold another request's data when a late reader asks for them at 40 s; a late read must be refused, never served. The lease length trades these against each other: a short lease returns memory quickly after a crash but can expire between two heartbeats of a healthy decode replica; it must be comfortably longer than the heartbeat interval plus network delay."}</Prose>

      <Prose>{"The other failures of a split deployment follow from sections 2–8:"}</Prose>

      <ul>
        <li><strong>{"The link becomes the bottleneck."}</strong>{" TTFT grows while both pools look healthy, because transfers queue (section 6, part 3). Total cache traffic is the prompt-token rate times "}<InlineMath>{"k"}</InlineMath>{"; compare it with the fabric's bandwidth, not only with one link's. Measure transfer time as its own metric, store the cache in FP8, or keep pairs on NVLink."}</li>
        <li><strong>{"Pool imbalance."}</strong>{" Too few prefill replicas and TTFT explodes; too few decode replicas and requests wait for KV memory or decode batches grow until the token gap suffers. The right split moves with the prompt and output lengths of the traffic, so it needs its own monitoring and resizing ("}<a href={lesson('autoscaling-gpu-resource-management')}>{"Autoscaling"}</a>{")."}</li>
        <li><strong>{"Retrying a failed transfer."}</strong>{" Re-running the prefill on another replica reproduces the same keys and values, because a prefill is a deterministic function of the prompt and the weights; sampling happens afterwards. The cost of a retry is the repeated compute and the TTFT it adds, not a different cache. Recomputing on the decode replica avoids a second hop but stalls that replica's decodes."}</li>
        <li><strong>{"Quantising for transport."}</strong>{" An FP8 cache halves the bytes but must carry its scale factors, and both sides must agree on them; a scale per layer lets one outlier ruin the precision of the rest, so finer scales (per head or per token) are safer. The decode replica must dequantise exactly as its attention kernel expects."}</li>
        <li><strong>{"Preemption and readmission loops."}</strong>{" A decode pool short of KV memory may evict requests and readmit them as soon as memory frees, each readmission costing a fresh prefill and transfer. Admit only below a low-water mark and evict only above a high-water mark, so the pool does not oscillate at one threshold."}</li>
        <li><strong>{"Trusting the transfer channel."}</strong>{" A decode replica writes whatever arrives into its KV memory. In a shared cluster, the channel between pools needs authentication, and the handle that names a request's blocks must not let one tenant's request read another's cache."}</li>
        <li><strong>{"One TTFT number."}</strong>{" In a split deployment TTFT is queueing for a prefill replica, the prefill, the exposed transfer, and the wait for the decode replica's next iteration. Record all four, or a regression in one is invisible."}</li>
      </ul>
    </section>

    <section>
      <Alias id="7-decision-matrix" />
      <H2>{"10. Deciding whether to split"}</H2>

      <Prose>{"Gather the evidence of sections 2–9 into the questions an operator asks. Is the token gap's tail the problem, or is it TTFT or cost? Disaggregation mainly helps the first. Are prompts long enough, and arrivals frequent enough, that prefills often interrupt decoding (section 3)? If prompts are short, co-located serving is simpler and its prefills barely disturb anyone. Would chunked prefill be enough? It bounds the gap on every replica without a second pool or a network hop, at the price of a higher floor (sections 3 and 6). Can the network carry every prompt's cache with the transfer hidden behind the prefill (section 5)? If only a slow network joins the machines, keep pairs inside an NVLink domain, as DistServe did. Is there enough traffic to keep two pools busy and someone to size them? At low concurrency a single pool avoids the transfer and the split's idle capacity. Finally, do the phases want different hardware? Splitwise's cost results come from giving token generation cheaper or power-capped machines, which only a split allows."}</Prose>

      <Prose>{"When the answers point to a split, size the prefill pool from the prompt-token rate and the target TTFT, the decode pool from the number of concurrent requests and their KV memory, and the network from the cache bytes per second, then watch all three as the traffic changes."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{"11. Practice"}</H2>

      <Prose>{"Each task changes the model, the hardware or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution."}</Prose>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"1. Size and ship a smaller model's cache"}</H3>
        <Prose>{"A model has 64 layers, 8 key/value heads of width 128, and stores its KV cache in FP8 (1 byte per value). A 12,000-token prompt takes 900 ms to prefill on one replica, and the layers take equal time. Find the cache size, the whole-transfer time and the time still in flight after the prefill over (a) a 200 Gb/s link and (b) a 10 Gb/s link."}</Prose>
        <details><summary>Hint</summary><Prose>{"Bytes per token are "}<InlineMath>{"2LH_{\\mathrm{kv}}d_h b"}</InlineMath>{". Convert gigabits to gigabytes by dividing by 8. Compare one layer's transfer time with one layer's compute time before using section 5's formula."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Bytes per token: "}<InlineMath>{"2\\times 64\\times 8\\times 128\\times 1=131{,}072"}</InlineMath>{", so the cache is "}<InlineMath>{"12{,}000\\times 131{,}072\\approx 1.573"}</InlineMath>{" GB. One layer computes in "}<InlineMath>{"900/64\\approx 14.06"}</InlineMath>{" ms. (a) 200 Gb/s is 25 GB/s: the whole cache takes 62.9 ms and one layer 0.98 ms. Since 0.98 < 14.06 the link keeps up and only the last layer, 0.98 ms, is exposed. (b) 10 Gb/s is 1.25 GB/s: the whole cache takes 1,258 ms and one layer 19.66 ms, more than a layer's compute. The exposed time is "}<InlineMath>{"64\\times 19.66-63\\times 14.06\\approx 372"}</InlineMath>{" ms, 41% added to the 900 ms prefill. A smaller cache per token did not save the slow link; the ratio of bandwidth to compute speed decides."}</Prose></details>
      </section>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"2. Can batching make decode compute-bound?"}</H3>
        <Prose>{"An 8-billion-weight model (all weights multiply activations, BF16) runs on an accelerator with peaks of 400 TFLOP/s and 1.6 TB/s. Its KV cache needs 163,840 bytes per token. Ignoring attention FLOPs, find the decode batch at which a step becomes compute-bound if the cache is ignored. Then include the cache reads for requests of context 1,000 and say whether any batch reaches the ridge."}</Prose>
        <details><summary>Hint</summary><Prose>{"Write the intensity of a decode step as FLOPs over bytes and let the batch grow without limit. What does the fraction approach?"}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"The ridge is 400 / 1.6 = 250 FLOPs per byte. Without the cache, intensity is "}<InlineMath>{"2Wb/(2W)=b"}</InlineMath>{", so batch 250 reaches it. With the cache, intensity is "}<InlineMath>{"\\frac{2Wb}{2W+b\\,c\\,k}"}</InlineMath>{", which rises with "}<InlineMath>{"b"}</InlineMath>{" but never exceeds "}<InlineMath>{"2W/(ck)=16\\times 10^{9}/(1000\\times 163{,}840)\\approx 97.7"}</InlineMath>{". It stays below 250 for every batch: each extra request brings its own cache to read, so decode at this context remains memory-bound however large the batch. Longer contexts lower the ceiling further. This is why decode pools are sized by KV memory and bandwidth rather than by FLOPs."}</Prose></details>
      </section>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"3. Which schedule meets both targets?"}</H3>
        <Prose>{"A replica decodes 40 requests with a 12 ms step. A 6,000-token prompt arrives. A whole-prompt prefill iteration would take 220 ms; with 1,024-token chunks each mixed iteration takes 45 ms (the last, shorter chunk also takes 45 ms). The targets are a TTFT of 250 ms for the arriving request and a token gap of at most 100 ms for the others. Which schedule meets which target? What exposed transfer time would let a disaggregated deployment meet both, if a decode replica takes one 12 ms step to emit the first token?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Count the chunks. For the token gap, find the longest time between two tokens of a running request under each schedule."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Whole prefill: the arriving request's first token comes at 220 ms (meets 250), but the running requests' gap spans the prefill and the next step, 232 ms (misses 100). Chunked: 6,000 tokens need 6 chunks, so the first token comes at "}<InlineMath>{"6\\times 45=270"}</InlineMath>{" ms (misses 250), while the gap is 45 ms (meets 100). Disaggregated: the prefill replica takes 220 ms, then the exposed transfer "}<InlineMath>{"x"}</InlineMath>{", then a 12 ms decode step: "}<InlineMath>{"232+x\\le 250"}</InlineMath>{" requires "}<InlineMath>{"x\\le 18"}</InlineMath>{" ms, and the running requests keep their 12 ms gap. Queueing for a prefill replica would eat into the same 18 ms, so the prefill pool must have spare capacity."}</Prose></details>
      </section>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"4. Size the two pools"}</H3>
        <Prose>{"Traffic is 9 requests per second with 5,000-token prompts and 400-token outputs. On your hardware, one replica prefills a 5,000-token prompt in 0.19 s, and one decode replica can hold 60 requests at once at a 14 ms step. What is the fewest replicas that can carry the load, and how would you split ten replicas if all of them serve this traffic? Explain each number."}</Prose>
        <details><summary>Hint</summary><Prose>{"Prefill demand is arrivals times prefill time. For decode, use Little's law from "}<a href={lesson('queueing-theory-for-llm-serving')}>{"Queueing Theory for LLM Serving"}</a>{": requests in decode equal the arrival rate times the time each spends decoding."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Prefill needs "}<InlineMath>{"9\\times 0.19=1.71"}</InlineMath>{" replicas of work, so at least 2, at 86% busy. Each request decodes for "}<InlineMath>{"400\\times 14"}</InlineMath>{" ms = 5.6 s, so about "}<InlineMath>{"9\\times 5.6=50.4"}</InlineMath>{" requests decode at once: one decode replica at 84% of its 60 slots. The minimum is 2 + 1 = 3 replicas, but both pools would run near saturation, and the TTFT tail grows quickly as a queue's utilisation approaches 1. With all ten serving this traffic, compare the work: prefill needs 1.71 replicas' worth and decode 0.84, about two to one. TTFT suffers most from queueing for a prefill replica, while extra decode replicas only spread small batches thinner, since each step is dominated by reading the weights. So give prefill the larger share: 6 prefill and 4 decode leaves prefill 29% busy and decode at 21% of its slots; 7 + 3 (24% and 28%) is also reasonable. A split like 3 + 7 leaves prefill at 57% busy, with a longer TTFT tail, while seven decode replicas each hold only about seven requests."}</Prose></details>
      </section>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"5. Trace a lease with different timings"}</H3>
        <Prose>{"The lease is 12 s, and a decode replica sends heartbeats every 3 s from the moment it takes a request into its queue until its read ends. A prefill ends at 0 s. The decode replica takes the request at 1 s and starts reading at 4 s; the read would take 15 s, but the decode replica crashes at 11 s. When are the blocks freed, and for how long are they held after the crash? Then a colleague proposes a 2 s lease to free memory sooner, keeping the 3 s heartbeats. What goes wrong?"}</Prose>
        <details><summary>Hint</summary><Prose>{"List the heartbeat times before the crash; the last one sets the final expiry."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Heartbeats at 1, 4, 7 and 10 s; the one due at 13 s never comes. The last renewal at 10 s sets the expiry to 22 s, so the blocks are freed at 22 s, 11 s after the crash. With a 2 s lease and 3 s heartbeats, the lease granted at 0 s runs until 2 s; the heartbeat at 1 s renews it to 3 s, but the next one is due at 4 s, so the lease expires at 3 s while the request is still queued. The blocks are freed and may be reused before the read even starts, and the read at 4 s must be refused. Any gap between heartbeats longer than the lease loses healthy requests this way, so every request still queued or being read more than 2 s after its last heartbeat would fail and be recomputed. A lease must exceed the heartbeat interval plus the worst network delay, with margin. To shorten the hold after a crash, send heartbeats more often, not a shorter lease alone."}</Prose></details>
      </section>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"6. Implement a shared fabric link"}</H3>
        <Prose>{"In "}<code>{"disagg_sim.py"}</code>{", each prefill replica has its own link ("}<code>{"rep.link_free"}</code>{"). Change it so that all prefill replicas share one link: one variable holding when that link is next free. Run "}<code>{"run(\"disaggregated\", 14, 3000, 3, g)"}</code>{" for "}<code>{"g"}</code>{" = 100 and 400 and report the 99th-percentile TTFT and the mean time in flight after a prefill. Explain the 100 Gb/s result with one division. Success criteria: the 400 Gb/s numbers are close to, but not identical with, the per-replica-link run, and you can name which requests wait for the link."}</Prose>
        <details><summary>Hint</summary><Prose>{"A one-element dictionary or a small object created inside "}<code>{"run"}</code>{" can hold the shared time, so "}<code>{"finish_prefill"}</code>{" can read and update it. For the explanation, compare the cache bytes produced per second with the link's bytes per second."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"With Python 3.12 the run gives, for 400 Gb/s: TTFT p99 274.4 ms and 2.97 ms in flight on average (per-replica links: 270.6 ms and 0.24 ms). The shared link adds a little because transfers from different prefill replicas now sometimes overlap and one waits. For 100 Gb/s: TTFT p99 19,197 ms and 11,586 ms in flight on average; the pool is overloaded. The division: prompts average 3,000 tokens, so 14 per second produce "}<InlineMath>{"14\\times 3000\\times 327{,}680\\approx 13.8"}</InlineMath>{" GB of cache per second, while 100 Gb/s carries 12.5 GB/s. The link's utilisation is about 1.1, so its queue grows for as long as the run lasts. With a link per replica, each carries a third of that, 4.6 GB/s, and keeps up. Fabric capacity must be checked in total, not per link."}</Prose></details>
      </section>

      <section className="dg-practice" data-lesson-exercise>
        <H3>{"7. Read the headline numbers correctly"}</H3>
        <Prose>{"A colleague writes: \"DistServe serves 7.4 times more requests than vLLM, so vLLM was running at 13.5% of its capacity; and Splitwise improves the 99th-percentile TTFT 2–3 times.\" vLLM's own documentation says disaggregated prefill does not improve throughput. Correct the claims and reconcile the two sources."}</Prose>
        <details><summary>Hint</summary><Prose>{"What exactly does DistServe count: all requests served, or requests that meet latency targets? What does Splitwise's abstract measure?"}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"DistServe's 7.4 is a ratio of goodput: the highest request rate per GPU at which at least 90% of requests meet both a TTFT and a TPOT target. A co-located system can serve far more requests than its goodput when the targets are ignored; it fails the targets first because of interference. So the figure says nothing about \"13.5% of capacity\". The alternative figure, 12.6 times tighter targets, measures the same advantage the other way: at a fixed rate, how strict the targets can be. Splitwise reports throughput and cost, not TTFT: 1.4 times the throughput at 20% lower cost, or 2.35 times the throughput at the same cost and power, from running token generation on cheaper or power-capped machines. vLLM's statement concerns raw throughput on the same hardware, which a split does not raise; the gains in both papers come from meeting latency targets at higher load and from matching hardware to each phase. All three statements can be true at once."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://haoailab.com/blogs/distserve/">{"Hao AI Lab: Throughput is Not All You Need"}</a>{" (Chen, Zhong and colleagues, March 2024). The DistServe authors' illustrated explanation of goodput and of why prefill and decode interfere, with a worked example comparing one co-located GPU (about 1.6 requests per second of goodput) with two prefill GPUs and one decode GPU (about 3.3 per GPU). Read after section 6."}</li>
        <li><a href="https://arxiv.org/abs/2311.18677">{"Splitwise paper"}</a>{" (Patel and colleagues, ISCA 2024). Its characterisation section measures the two phases' compute, memory and power on real A100 and H100 machines; a good companion to section 2's model, which uses only peak numbers."}</li>
        <li><a href="https://arxiv.org/abs/2403.02310">{"Sarathi-Serve paper"}</a>{" (Agrawal and colleagues, 2024). The chunked-prefill alternative of section 3 in full, including how to choose a token budget per iteration. Read before deciding between chunking and splitting."}</li>
        <li><a href="https://docs.nvidia.com/dynamo/knowledge-base/concepts/system-architecture/disaggregated-serving">{"NVIDIA Dynamo: disaggregated serving"}</a>{" (documentation 1.7.1). A short production-oriented account of the flow in section 4 and of when not to split. Useful alongside section 10."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"All pages were read on 8 December 2026 unless a version is named."}</Prose>
      <ul>
        <li>{"Zhong, Liu, Chen and colleagues, "}<a href="https://arxiv.org/abs/2401.09670">{"DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving"}</a>{" (arXiv 2401.09670 v3, OSDI 2024): 7.4× requests or 12.6× tighter SLO; OPT-13B/66B/175B; vLLM and DeepSpeed-MII baselines; 25 Gb/s between nodes; transfer under 0.1% of latency (sections 3, 4, 5)."}</li>
        <li>{"Patel, Choukse, Zhang and colleagues, "}<a href="https://arxiv.org/abs/2311.18677">{"Splitwise: Efficient Generative LLM Inference Using Phase Splitting"}</a>{" (arXiv 2311.18677 v2, ISCA 2024): phase characterisation, layer-wise transfer over InfiniBand, 1.4× throughput at 20% lower cost or 2.35× at equal cost and power (sections 4, 5)."}</li>
        <li>{"Qin and colleagues, "}<a href="https://arxiv.org/abs/2407.00079">{"Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving"}</a>{" (arXiv 2407.00079): separated prefill and decode clusters, a KV cache store in CPU memory and SSD, up to 525% in simulation and 75% more requests under real workloads (section 4)."}</li>
        <li>{"Agrawal and colleagues, "}<a href="https://arxiv.org/abs/2403.02310">{"Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve"}</a>{" (arXiv 2403.02310 v3): chunked prefills and stall-free schedules (section 3)."}</li>
        <li>{"Llama Team, "}<a href="https://arxiv.org/abs/2407.21783">{"The Llama 3 Herd of Models"}</a>{", Table 3: 70B shape (80 layers, width 8,192, feed-forward 28,672, 64 heads, 8 key/value heads, vocabulary 128,000) (section 2)."}</li>
        <li><a href="https://www.nvidia.com/en-us/data-center/h100/">{"NVIDIA H100 specifications"}</a>{": H100 SXM 1,979 BF16 TFLOP/s with sparsity (989.5 dense), 80 GB, 3.35 TB/s, NVLink 900 GB/s (section 2)."}</li>
        <li><a href="https://docs.vllm.ai/en/latest/features/disagg_prefill.html">{"vLLM: Disaggregated Prefilling (experimental)"}</a>{": purposes, the statement that it does not improve throughput, the list of connectors (sections 6, 8)."}</li>
        <li><a href="https://docs.vllm.ai/en/latest/features/nixl_connector_usage.html">{"vLLM: NixlConnector usage"}</a>{": producer and consumer commands, the proxy, pull over RDMA, "}<code>{"kv_load_failure_policy"}</code>{" and "}<code>{"kv_lease_duration"}</code>{" (sections 8, 9)."}</li>
        <li><a href="https://docs.nvidia.com/dynamo/knowledge-base/concepts/system-architecture/disaggregated-serving">{"NVIDIA Dynamo 1.7.1: disaggregated serving"}</a>{": NIXL copies between GPU memories, when disaggregation helps and when it does not (sections 8, 10)."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes the inputs and constants. The programmes are "}<code>{"dg_common.py"}</code>{", "}<code>{"phase_costs.py"}</code>{", "}<code>{"disagg_sim.py"}</code>{", "}<code>{"prefix_placement.py"}</code>{" and "}<code>{"kv_lease.py"}</code>{"; each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8 and only the standard library. "}<code>{"vllm_nixl_launch.sh"}</code>{" needs GPUs and vLLM and was not run."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: prefill is a compute-bound pass over the whole prompt, decode a memory-bound step that rereads every weight for one token per request. On a shared replica a long prefill stalls every decode; chunking bounds the stall at the cost of a slower step, and disaggregation removes it by giving the phases separate replicas. The split costs a cache transfer, which hides behind the prefill only when each layer crosses faster than the next one computes; a choice of how many replicas prefill; and a lease so that blocks in transit cannot leak. It improves control over TTFT and the token gap, not raw throughput."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: estimate a prefill and a decode step from a model's size and a GPU's peaks; place both on a roofline; compute a cache's size and the part of its transfer that stays exposed; predict from a workload whether the token-gap tail comes from prefill interference; size two pools from arrival rate, prompt and output lengths; and explain what a lease protects against."}</Prose>
      <Prose>{"Next, "}<a href={lesson('caching-strategies-semantic-exact-kv-cache-sharing')}>{"Caching Strategies"}</a>{" looks at what else can be kept and shared between requests, including KV caches across replicas, the store Mooncake builds."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Disaggregated Prefill & Decode',
  slug: 'disaggregated-prefill-decode',
  readTime: '~60 min read + 75 min practice',
  content: DisaggregationLesson,
};
