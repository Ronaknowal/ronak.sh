import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { EpTiers, EpQuantBlocks, EpRouterTrace, EpAirGap, EpOfflineTimeline, EpRollout } from '../../components/lesson-labs/EdgeOnPremDrawings.jsx';
import { EpFitLab, EpSpeedLab, EpLatencyLab } from '../../components/lesson-labs/EdgeOnPremLabs.jsx';
import { Table } from '../../components/lesson-labs/EdgeOnPremShared.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/edge-on-premise.css';

const CODE = '/learn-code/edge-on-premise/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={CODE + file} language={language} title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={CODE + file} language="output" title={file} filename={file} />;
const MathBlock = ({ children, label }) => <div className="ep-math" tabIndex={0} role="region" aria-label={label}><SharedMathBlock>{children}</SharedMathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Alias = ({ id }) => <span id={id} aria-hidden="true" />;
// A long identifier in running text: may break only after the given parts.
const LongCode = ({ parts }) => <code className="ep-code-break">{parts.flatMap((part, i) => (i ? [<wbr key={i} />, part] : [part]))}</code>;

const RUNTIMES = [
  ['llama.cpp (GGUF files)', 'CPUs, Apple GPUs through Metal, NVIDIA through CUDA, others through Vulkan', 'One self-contained file per model; many quantized formats (Q8_0, Q4_K_M, …); llama-server speaks the OpenAI chat API'],
  ['ONNX Runtime', 'CPUs, GPUs and NPUs through execution providers, on servers, desktops and phones', 'Quantizes an ONNX graph: 8-bit weights and activations, or 4-bit weight-only blocks run by MatMulNBits'],
  ['MLC LLM', 'iOS, Android and the browser (WebLLM), plus desktop GPUs', 'Compiles each model for its target with the TVM compiler'],
  ['Core ML', 'Apple devices: CPU, GPU and Neural Engine', 'Converted with coremltools; the operating system decides which unit runs each part'],
  ['ExecuTorch', 'Android, iOS, Linux, macOS, Windows, embedded and microcontrollers', 'PyTorch export to an on-device program; backends delegate to CPU, GPU, NPU or DSP'],
  ['MLX and MLX-LM', 'Apple silicon, CPU or GPU, chosen per operation', 'Arrays live in unified memory, so CPU and GPU operations share them without copies'],
  ['TensorRT and TensorRT-LLM', 'NVIDIA GPUs, including Jetson', 'Builds an engine tied to the GPU model by default; hardware-compatible builds trade speed for portability'],
];

const DECISION = [
  ['Protected data under a contract or law that requires it to stay on your systems', 'site server or device', 'The prompt and the answer never leave the boundary; check what logs and telemetry carry as well.'],
  ['Must keep working with no network', 'device or site server', 'Buffer telemetry and queue what cannot be served locally.'],
  ['Short prompts over a slow or costly link', 'device or site server', 'The local box wins on first-token time when the round trip exceeds its extra prefill time.'],
  ['Long prompts, a good link and no protected data', 'cloud', 'A data-centre GPU prefills tens of times faster than an edge box.'],
  ['Hardest tasks needing the largest models', 'cloud, or an on-premise GPU cluster', 'A 70B model at 4 bits needs 43 GB before any KV cache; larger models need several GPUs.'],
  ['Steady, high, predictable volume', 'on-premise cluster for the base load', 'Owned hardware is cheapest when kept busy; send bursts elsewhere.'],
  ['Bursty or uncertain volume, early prototypes', 'cloud API', 'No capacity to buy in advance; models update without your work.'],
  ['Consumer app with many users and simple tasks', 'device first, cloud fallback', 'Each user brings their own memory bandwidth; the hard cases still need a route out.'],
];

function EdgeOnPremiseLesson() {
  return <div className="lesson-flow ep-flow">
    <section>
      <Prose>{"A company that services offshore wind turbines gives its technicians an assistant that answers questions from the turbine manuals and the farm's maintenance records. The technicians work from a vessel that is out of mobile coverage for days at a time. The records belong to the wind-farm operator, whose contract says they stay on the operator's systems. And a technician on a ladder wants an answer in seconds. A cloud API fails all three demands at once, so the model has to run closer: on the technician's tablet, on a server aboard the vessel, or in the operator's own data centre. This lesson works out what each of those places can run, how fast, and how to operate it."}</Prose>

      <Prose opening="summary"><strong>{"You will learn to"}</strong>{" decide which constraint pushes a deployment out of the cloud; compute whether a model fits a device from its weights, KV cache and runtime; bound its decoding speed from memory bandwidth and compare the bound with real measurements; quantize weights into GGUF's Q8_0 and Q4_0 blocks yourself and with ONNX Runtime; compare first-token time on an edge box and in the cloud; route requests across device, site and cloud with circuit breakers and fallbacks; move signed model updates across an air gap; keep telemetry when offline; and roll a model out across a fleet with gates."}</Prose>

      <Prose opening="prerequisites"><strong>{"Prerequisites:"}</strong>{" "}<a href={lesson('kv-cache-memory-management')}>{"KV-Cache & Memory Management"}</a>{" (what is stored per token and how many bytes it takes); "}<a href={lesson('inference-engines-serving')}>{"Inference Engines & Serving"}</a>{" (what an engine such as vLLM or llama.cpp does with a request); "}<a href={lesson('request-routing-load-balancing')}>{"Request Routing & Load Balancing"}</a>{" (health checks and retries). "}<a href={lesson('inference-cost-economics-compute-scaling')}>{"Inference Cost Economics"}</a>{" and "}<a href={lesson('cost-optimization-tco-analysis')}>{"Cost Optimization & TCO Analysis"}</a>{" own the cost arithmetic this lesson only points to."}</Prose>

      <Prose opening="route">{"Sections 1\u20132 set out why and where. Sections 3\u20135 are the physics of a small machine: memory, bandwidth and quantized weights. Section 6 surveys the runtimes, section 7 compares latency with the cloud, and sections 8\u201310 are operations: routing, air gaps and fleets. Sections 11\u201312 size a cluster and condense the choices. The three labs read the same formulas as the programmes, which print every number quoted in the text."}</Prose>
    </section>

    <section>
      <Alias id="1-why-it-exists" />
      <H2>{"1. Four reasons to run a model outside the cloud"}</H2>

      <Prose>{"Most production language-model traffic goes to a cloud API or a cloud GPU, and that is usually the right default: no hardware to buy, the largest models, and someone else's operations team. Four kinds of constraint override that default, and they lead to different designs, so it pays to name the one you actually have."}</Prose>

      <Prose><strong>{"Where data may go."}</strong>{" Some data may only be processed on systems an organisation controls, because a contract says so (the wind-farm operator's records), because a law restricts transfers, or because the organisation decides the risk is not worth it. The law is often less absolute than people assume, so check what it actually says. HIPAA, the US health-privacy law, does not forbid cloud processing of patient records: the US Department of Health and Human Services says a covered entity may use a cloud provider to store or process them provided the two sign a business associate agreement (BAA), and the major cloud and model providers offer BAAs for some services. The EU's GDPR does not require data to stay in the EU either; its Chapter V (Articles 44\u201349) allows transfers to other countries under conditions such as an adequacy decision (the EU\u2013US Data Privacy Framework received one on 10 July 2023) or standard contractual clauses. SOC 2 is not a law at all but an auditor's report on a provider's controls. FedRAMP authorises cloud services for US federal use. Where the obligation is real, it constrains where the prompt, the answer and every log that contains them may travel."}</Prose>

      <Prose><strong>{"Physics."}</strong>{" Light in optical fibre travels at about c/1.47 \u2248 204,000 km/s, roughly 4.9 \u00b5s per kilometre, so a data centre 1,000 km away costs about 5 ms each way before any routing, queueing or congestion. Real round trips from an office to a cloud region are typically tens of milliseconds, and much more from a ship on a satellite link. Section 7 shows that this matters less than it seems for long prompts and more for short ones."}</Prose>

      <Prose><strong>{"No connection at all."}</strong>{" A vessel at sea, an aircraft, a mine, a vehicle in a tunnel or a classified network with no route to the internet cannot reach any endpoint, however fast. This is a binary constraint, not a latency one: the system must answer with what is on site, and everything it learns must wait for a link."}</Prose>

      <Prose><strong>{"Cost at steady volume."}</strong>{" An API charges per token; owned hardware costs the same whether it is busy or idle. At high, predictable volume the owned hardware can be cheaper, and on a device the user has already paid for, the operator's marginal cost of inference is close to zero. The break-even depends on utilisation, which "}<a href={lesson('cost-optimization-tco-analysis')}>{"Cost Optimization & TCO Analysis"}</a>{" works through; section 11 gives only the sizing step."}</Prose>

      <Prose>{"The wind-farm assistant has three of the four: a contract on where data may go, no connection for days, and an impatient user. It is the running example for the rest of the lesson."}</Prose>
    </section>

    <section>
      <Alias id="2-core-intuition" />
      <H2>{"2. Three tiers and a boundary"}</H2>

      <Prose>{"Leaving the cloud does not mean giving it up. Most real designs use up to three places to run a model, joined by links of very different quality, with a boundary around the ones the organisation controls. Here is the map for the wind-farm assistant."}</Prose>

      <EpTiers />

      <Prose>{"Start at the left. The "}<strong>{"device"}</strong>{" is the technician's tablet: a few gigabytes of memory shared by the operating system, the apps and any model, enough for a model of about 3 billion parameters stored at 4 bits per weight. Apple's on-device foundation model is an example of this tier: about 3 billion parameters compressed to 2 bits per weight. The "}<strong>{"site server"}</strong>{" is a machine inside the boundary: a compact edge box on the vessel, such as an NVIDIA Jetson AGX Orin with 64 GB of memory, or a rack of GPU servers in the operator's data centre (\u201con-premise\u201d). It serves several users over the local network (LAN) and can hold models from about 8 to 70 billion parameters, depending on its memory. The "}<strong>{"cloud"}</strong>{" is a provider's data centre, reached over the wide-area network (WAN); it has the largest models and the most hardware, and it is outside the boundary."}</Prose>

      <Prose>{"The dashed line is the boundary that the data rule of section 1 draws. A request with protected data (the amber path) is answered by the site server and never crosses it. A hard request with no protected data (the dashed violet path) may go out to a larger model. Deciding which path each request takes is the job of a "}<strong>{"router"}</strong>{", built in section 8. Note that \u201cregional\u201d is not the same as inside the boundary: a cloud endpoint in your country is still a provider's system, its support staff and monitoring may sit elsewhere, and whether it satisfies a contract or a law is a question about those details, not about the region's name."}</Prose>

      <Prose>{"Every box on the map runs the same kind of program: an inference engine that loads quantized weights into memory and generates tokens one at a time. What differs is how much memory and how much memory bandwidth each box has. Those two numbers decide what can run where, so they come next."}</Prose>
    </section>

    <section>
      <Alias id="3-mathematical-foundation" />
      <H2>{"3. What fits: weights, KV cache and runtime"}</H2>

      <Prose>{"A model running on a device occupies memory in three parts. The "}<strong>{"weights"}</strong>{" are fixed: N parameters at b bits each. The "}<strong>{"KV cache"}</strong>{" holds a key and a value vector for every token of every conversation in progress, for every layer; it grows with context. The "}<strong>{"runtime"}</strong>{" needs working buffers for activations and scratch space. In bytes,"}</Prose>

      <MathBlock label="Memory for the weights">{"M_{\\text{weights}}=\\frac{N\\,b}{8}"}</MathBlock>
      <MathBlock label="Memory for the KV cache">{"\\begin{aligned}M_{\\text{KV}}&=2\\,T\\,L\\\\&\\quad\\times H_{kv}\\,d_h\\,s\\end{aligned}"}</MathBlock>

      <Prose>{"Here T is the number of tokens held in the cache across all sessions, L the number of layers, "}<InlineMath>{"H_{kv}"}</InlineMath>{" the number of key\u2013value heads, "}<InlineMath>{"d_h"}</InlineMath>{" their dimension, s the bytes per stored value (2 for FP16), and the factor 2 counts keys and values. "}<a href={lesson('kv-cache-memory-management')}>{"KV-Cache & Memory Management"}</a>{" derives the second formula. For Llama 3.1 8B (32 layers, 8 KV heads of dimension 128) one token costs 2 \u00d7 32 \u00d7 8 \u00d7 128 \u00d7 2 = 131,072 bytes, so 8,192 tokens take 1.07 GB."}</Prose>

      <Prose>{"The bits per weight b is not a round number in real files. A quantized format stores small integers plus a scale for each block of weights, and the scales cost bits too: llama.cpp's Q8_0 uses 8.5 bits per weight and Q4_0 uses 4.5 (section 5 shows why). Its Q4_K_M mixes block types and keeps some tensors at higher precision; llama.cpp's own table measures it at 4.89 bits per weight for Llama 3.1 8B, and that figure is used for every model here. A device also cannot give a model all of its memory: the operating system and other programs keep some. The lab assumes 2 GB reserved on the 8 GB Jetson Orin Nano, 4 GB on the 16 GB MacBook Air and the 64 GB Jetson AGX Orin, 10% of an 80 GB H100 for the engine's own use, and 0.5 GB of runtime buffers on every device. These are planning assumptions, not measurements; measure your own device."}</Prose>

      <Prose>{"The lab asks: which of four devices can hold a given model, at a given weight format and context? The bar is the memory the model needs, split into its three parts; the vertical lines are devices' free memory, solid where the bar fits, and the scale always reaches the smallest device that can hold it. The readout lists every device that fits. Below them, choose the model and the format, and slide the number of tokens the KV cache must hold."}</Prose>

      <EpFitLab />

      <Prose>{"The lab opens on Llama 3.1 8B in Q4_K_M with 8,192 tokens of cache: 4.91 GB of weights, 1.07 GB of KV cache and 0.5 GB of runtime, 6.48 GB in all. It does not fit the Orin Nano's 6 GB but fits the other three. Switch to F16 and the weights alone are 16.06 GB, more than the MacBook Air can spare. Slide the cache to 128k tokens and the KV cache passes the weights: 17.2 GB for one long conversation, which is why long contexts are rarely offered on small devices. Choose Llama 3.1 70B: even at Q4_K_M its weights are 43.15 GB, so only the 64 GB Jetson and the H100 can hold it, and in F16 (141.2 GB) nothing here can. The next section explains the decoding speeds in the readout."}</Prose>

      <Program file="memory_budget.py" />
      <Program file="specs.json" language="json" />
      <Output file="memory_budget.py.stdout.txt" />

      <Prose>{"The first table of the output is the lab's arithmetic for all twelve combinations at 8,192 tokens. Two patterns are worth remembering. Halving the bits roughly halves the weights, so moving from F16 to a 4-bit format is what turns an 8B model from a workstation job into a laptop job. And the KV cache does not shrink with weight quantization: its size is set by the model's shape and the context. Engines can store it in 8 bits as well (Apple's on-device model does), but that is a separate setting with its own accuracy check."}</Prose>
    </section>

    <section>
      <H2>{"4. How fast it decodes: bandwidth sets the ceiling"}</H2>

      <Prose>{"Fitting is not enough; the answer must also arrive at a useful speed. Generation produces one token at a time, and each new token needs a pass through every layer. In that pass each weight matrix is multiplied by a single vector, so every weight is read from memory once and used in only two arithmetic operations. Processors can do arithmetic far faster than memory can deliver bytes, so the arithmetic waits for the memory. Write B for the memory bandwidth in bytes per second, m for the bytes read to produce one token, and r for the tokens generated per second. Then"}</Prose>

      <MathBlock label="Decode speed bound: tokens per second at most bandwidth over bytes read per token">{"r\\;\\le\\;\\frac{B}{m}"}</MathBlock>

      <Prose>{"The bytes m read per token are the weights (minus the input embedding table, from which only one row is read, unless the model reuses that table as its output layer) plus the whole KV cache so far, which attention reads for every new token. For Llama 3.1 8B in Q4_K_M at 8,192 tokens of context that is about 5.66 GB per token. The MacBook Air M4 moves 120 GB/s, so it cannot exceed 21.2 tokens per second; the Jetson AGX Orin (204.8 GB/s) 36.2; an H100 (3.35 TB/s) 592. Halving the bytes doubles the ceiling, which is the second reason to quantize: smaller weights are also faster weights."}</Prose>

      <Prose>{"Processing the prompt is different. Its tokens are all known in advance, so the engine multiplies each weight matrix by many vectors at once and uses each weight it reads hundreds of times. Then arithmetic, not memory, sets the speed, and fewer bits per weight barely help. Is the bound a good predictor in practice? llama.cpp's contributors have published "}<code>{"llama-bench"}</code>{" runs of Llama 2 7B on a range of Apple chips, with both numbers: "}<code>{"tg128"}</code>{" generates 128 tokens one at a time, and "}<code>{"pp512"}</code>{" processes a 512-token prompt. The lab asks how close those measured speeds come to the bandwidth bound. The upper panel shows generation, the bar for each format measured and the white tick its bound; the lower panel shows prompt processing. Choose a chip below."}</Prose>

      <EpSpeedLab />

      <Prose>{"On the M4 Pro, generation reaches 83% of the bound in F16, 79% in Q8_0 and 70% in Q4_0, and moving from F16 to Q4_0 multiplies it by 2.95. Prompt processing barely moves: 464 tokens per second in F16 and 440 in Q4_0, a factor of 0.95, because unpacking 4-bit codes costs a little arithmetic and arithmetic is now the limit. Step through the chips. The smaller chips stay near the bound; the M2 Ultra, with 800 GB/s, reaches only 44% in Q4_0, a sign that something other than memory (the arithmetic of unpacking, the GPU's scheduling, kernel launch overhead) starts to limit very fast memory systems. So the bound is a ceiling and a planning number, not a promise: multiply it by a measured efficiency of roughly 0.5\u20130.8 for the runtime you will use, and measure on the real device."}</Prose>

      <Prose>{"The second part of "}<LongCode parts={['memory_', 'budget.py']} />{"'s output computes the same ratios from "}<LongCode parts={['llamacpp_', 'apple_', 'measurements', '.json']} />{", which holds the published numbers. The byte counts use 4.5 bits per weight for every tensor of the Q4_0 file, a small simplification, since llama.cpp stores the output layer of a Q4_0 file at higher precision."}</Prose>
    </section>

    <section>
      <Alias id="4-from-scratch-implementation" />
      <H2>{"5. Quantized formats: what Q4_0 stores"}</H2>

      <Prose>{"Sections 3 and 4 used bits per weight as a given. Here is where those bits go, using the two simplest formats in llama.cpp's GGUF files. Both cut each row of a weight matrix into blocks of 32 consecutive weights and store one 16-bit scale d per block. "}<strong>{"Q8_0"}</strong>{" sets d to the block's largest magnitude divided by 127 and stores each weight as the nearest whole number q from \u2212127 to 127, so the weight is read back as q \u00d7 d: 32 bytes of codes plus 2 bytes of scale, 34 bytes for 32 weights, 8.5 bits each. "}<strong>{"Q4_0"}</strong>{" takes the weight of largest magnitude, keeps its sign, and sets d to it divided by \u22128, so that weight lands exactly on code 0; every weight is then stored as a 4-bit code q from 0 to 15 and read back as (q \u2212 8) \u00d7 d. Two codes share a byte, so a block is 16 bytes of codes plus 2 of scale: 18 bytes, 4.5 bits per weight. The picture shows two real blocks from GPT-2's first attention layer on that 16-level grid."}</Prose>

      <EpQuantBlocks />

      <Prose>{"Read the top row first. The white dots are 32 weights as trained, spread from \u22120.81 to 0.54. The ticks are the 16 values a code can stand for, spaced d = 0.101 apart, and each weight drops to its nearest tick: 12 of the 16 levels are in use and every weight moves by at most half a spacing. Now the lower row. One weight, 1.386, is 28 times the median magnitude of its block. The scale must stretch to reach it, so the spacing becomes 0.173, and the other 31 weights, all within \u00b10.27, fall onto the four levels nearest zero. Their individual values are mostly lost. Such outlier weights are common in language models and are the reason better formats keep more scales per block (llama.cpp's K-quants use blocks within blocks), choose scales that minimise error rather than fit the maximum, or protect the channels that matter most, as AWQ does."}</Prose>

      <Prose>{"How much does this matter for the model as a whole? The programme below quantizes every weight matrix of GPT-2 small (124 million parameters) into Q8_0 and Q4_0 with the rounding rules of llama.cpp's reference code, counts the bytes, and measures perplexity on the first chapter of "}<em>{"Alice's Adventures in Wonderland"}</em>{". Perplexity is the exponential of the average loss per predicted token; lower is better, and the FP32 model scores 23.8."}</Prose>

      <Program file="block_quant.py" />
      <Output file="block_quant.py.stdout.txt" />

      <Prose>{"Q8_0 is almost free: a quarter of the bytes and perplexity 24.05 against 23.81. Plain Q4_0 is a disaster for this small model: perplexity 728. The cause is one matrix. GPT-2 uses its token-embedding matrix twice, to look up input tokens and, transposed, to score every word of the vocabulary at the output, and 4-bit rounding of that output layer scrambles the scores. Keep just that matrix in Q8_0 and perplexity returns to 26.4, at 5.75 bits per weight on average because the embedding is 31% of this small model's weights. This is why practical formats mix precisions: llama.cpp stores the output layer of a 4-bit file at higher precision, and Q4_K_M chooses a type per tensor. For a model of 8 billion parameters the embedding is a much smaller share, so the mixed format costs little. The lesson for deployment is that a format's name does not certify quality: measure perplexity, or better, your own task's accuracy, on the quantized file you ship."}</Prose>

      <Prose>{"In practice the quantizer is a library call. ONNX Runtime, the runtime that executes ONNX graphs on CPUs, GPUs and phone NPUs, has two that match the formats above. "}<LongCode parts={['quantize_', 'dynamic']} />{" stores weights as 8-bit integers and quantizes activations on the fly. "}<LongCode parts={['MatMul4Bits', 'Quantizer']} />{" stores the weights of every matrix multiplication in 4-bit blocks with one scale each (block size 32, symmetric, so the same layout idea as Q4_0) and replaces the operation with ONNX Runtime's "}<code>{"MatMulNBits"}</code>{" kernel. The programme writes GPT-2 out with plain tensor operations, checks that it reproduces the Hugging Face model, exports it, quantizes it both ways, and times a one-token forward pass, which reads every weight once, as one decoding step does."}</Prose>

      <Program file="onnx_runtime_bridge.py" />
      <Output file="onnx_runtime_bridge.py.stdout.txt" />

      <Prose>{"First the check: the rewritten model's logits differ from the transformers model's by at most 1.8 × 10⁻⁴, so the comparisons start from the same network. The FP32 file is 652 MB because the export stores the embedding twice, once for the input lookup and once as the output layer. Now the quality column. Both 8-bit files quantize every matrix, the output layer included, with one scale per matrix (int8) or per output channel (int8-chan) and with activations quantized on the fly, and both lose badly: perplexity 262 and 203, where the scratch Q8_0, with one scale per 32 weights and activations left in floating point, scored 24.05. The 4-bit file that quantizes everything scores 860, close to the scratch Q4_0's 728; the one that keeps the output layer in FP32 scores 26.2, close to the scratch format that kept it at 8 bits (26.4). Two implementations agree on the lesson: scale granularity and the output layer decide quality more than the nominal bit width."}</Prose>

      <Prose>{"Then the time column, on this laptop's CPU. A one-token pass of the FP32 model takes 38.5 ms; the 4-bit file takes 9.3 ms, 4.2 times faster. Its matrix multiplications read about seven times fewer bytes (about 0.56 bytes per weight instead of 4); the speed-up is smaller because unpacking 4-bit codes and the fixed overhead of each operation take a share at this small size. Keeping the 154 MB FP32 output layer doubles that to 18.6 ms, because that one matrix is now most of the bytes read per token. This is section 4's bound at work on a different machine: once a model is small enough to fit, bytes per token set the speed. Timings vary from run to run and machine to machine; sizes and perplexities do not."}</Prose>
    </section>

    <section>
      <Alias id="5-production-implementation" />
      <H2>{"6. Runtimes for each tier"}</H2>

      <Prose>{"A quantized file is useless without an engine that can run it on the target's processor. The choice of runtime usually follows from the hardware and the platform, so the table is organised that way. Each was checked against its project documentation in December 2026."}</Prose>

      <div className="ep-decision">
        <Table label="On-device and edge runtimes" headers={['Runtime', 'Runs on', 'What to know']} rows={RUNTIMES} />
      </div>

      <Prose>{"Three distinctions in the table matter more than the names. First, MLX runs on Apple silicon's CPU or GPU, chosen per operation; it does not use the Neural Engine, while Core ML can. Second, some runtimes ship a portable model file (GGUF, ONNX) that any build of the runtime can load, while others build an artefact for one hardware target: a TensorRT engine, by default, runs only on the GPU model it was built for, and its hardware-compatibility levels (such as Ampere and newer) relax that at some cost in speed. Keep the portable file as the source of truth and rebuild targeted artefacts from it. Third, on a site server the engine is usually the same kind the cloud uses: vLLM or SGLang on GPU racks, llama.cpp's server on a small box; "}<a href={lesson('inference-engines-serving')}>{"Inference Engines & Serving"}</a>{" compares them."}</Prose>

      <Prose>{"For the wind-farm vessel, a Jetson or a small PC running llama.cpp is a natural site server: one file per model, no Python on the box, an OpenAI-compatible endpoint for the tablets, and a "}<code>{"--offline"}</code>{" flag that forbids it from fetching anything. The commands below are the usual sequence. They are a sketch with flags taken from llama.cpp's documentation; they were not run here."}</Prose>

      <Program file="llama_cpp_route.sh" language="bash" />

      <Prose>{"Step 3 is the one people skip. "}<code>{"llama-bench"}</code>{" prints the same "}<code>{"pp512"}</code>{" and "}<code>{"tg128"}</code>{" numbers as the lab of section 4, on your box, so you can compare them with the bound before promising a speed. In step 4, "}<code>{"-c 16384 -np 4"}</code>{" gives four parallel slots that share 16,384 tokens of context, 4,096 each; the KV cache for all of them is allocated at start-up, so section 3's arithmetic applies to the total."}</Prose>
    </section>

    <section>
      <Alias id="6-visual-walkthrough" />
      <H2>{"7. Edge or cloud: the latency budget"}</H2>

      <Prose>{"Running locally removes the network round trip, but the local machine is slower. Which effect wins? Compare the time to the first token of an answer. In the cloud it is the round trip, the wait in the server's queue and the prefill on a data-centre GPU; on the edge box it is the LAN round trip, its own queue and a slower prefill:"}</Prose>

      <MathBlock label="Time to first token in the cloud">{"\\begin{aligned}T_{\\text{cloud}}&=\\text{RTT}+Q\\\\&\\quad+\\frac{2NP}{F\\,u}\\end{aligned}"}</MathBlock>
      <MathBlock label="Time to first token on the edge box">{"\\begin{aligned}T_{\\text{edge}}&=\\text{LAN}+Q\\\\&\\quad+\\frac{P}{r_{\\text{e}}}\\end{aligned}"}</MathBlock>

      <Prose>{"P is the prompt length in tokens and 2NP the operations its prefill needs for N parameters. For the cloud, F is an H100's dense BF16 peak (989.5 \u00d7 10\u00b9\u00b2 operations per second) and u the share of it a prefill reaches, assumed 0.5. For the edge box, "}<InlineMath>{"r_{\\text{e}}"}</InlineMath>{" is its prompt rate, a measured rate rather than a model: 439.78 prompt tokens per second, llama.cpp's "}<code>{"pp512"}</code>{" for Llama 2 7B in Q4_0 on an M4 Pro from section 4, so both sides run the same 7-billion-parameter model. The LAN round trip is set to 2 ms, and the queue Q to 20 ms on both sides, an assumption that cancels in the comparison. Setting the two times equal gives the round trip above which the edge box is faster:"}</Prose>

      <MathBlock label="Crossover round trip">{"\\begin{aligned}\\text{RTT}^{*}&=\\text{LAN}\\\\&\\quad+\\frac{P}{r_{\\text{e}}}\\\\&\\quad-\\frac{2NP}{F\\,u}\\end{aligned}"}</MathBlock>

      <Prose>{"The lab asks: for a given link and prompt, which side delivers the first token sooner? Each bar is one side's time, split into network, queue and prefill; the dashed line marks the edge total. The sliders under it set the cloud round trip and the prompt length."}</Prose>

      <EpLatencyLab />

      <Prose>{"At the default, a 200-token prompt over a 40 ms round trip, the cloud answers in 65 ms and the edge box in 477 ms. The cloud's prefill takes 5.4 ms; the edge box needs 455 ms for the same prompt. The edge box wins only when the round trip exceeds 451 ms. Shorten the prompt to 50 tokens and the crossover falls to 114 ms; at 1,000 tokens it is 2,249 ms. So on first-token time an edge box beats a healthy cloud connection only for short prompts or very slow links, such as a geostationary satellite. That is not an argument against the edge: the forcing functions of section 1 were the data rule and the missing connection, and neither appears in this formula. It is an argument for keeping prompts short on small machines, and for measuring before promising that local means fast."}</Prose>

      <Prose>{"Two parts of the comparison are simplified. The cloud's queue depends on its load, and a busy service batches your prefill with others'; "}<a href={lesson('queueing-theory-for-llm-serving')}>{"Queueing Theory for LLM Serving"}</a>{" shows how waiting time grows near full utilisation. And after the first token, speed is set by section 4's bandwidth bound on each side, around 50 tokens per second for this model on the M4 Pro."}</Prose>

      <Program file="latency_budget.py" />
      <Output file="latency_budget.py.stdout.txt" />
    </section>

    <section>
      <H2>{"8. Hybrid routing and fallback"}</H2>

      <Prose>{"The wind-farm assistant uses all three tiers, so every request needs a decision. A router takes three facts about the request: the skill it needs (a classifier or simple rules label it simple, standard or hard), whether it carries protected data, and its prompt length. It knows what each tier can do: here the tablet's model handles simple requests up to 4,096 tokens, the site server's model handles standard ones up to 32,768, and the cloud handles anything. The rule is to try the smallest capable tier that is permitted: protected data never goes to the cloud. "}<a href={lesson('multi-model-serving-model-routing')}>{"Multi-Model Serving & Model Routing"}</a>{" builds the classifier side of this decision; here the question is what happens when tiers fail."}</Prose>

      <Prose>{"Links fail, and they rarely fail cleanly: an intermittent WAN lets some calls through and times out others. A router that simply tries the cloud for each hard request pays a full timeout every time the link is down. A "}<strong>{"circuit breaker"}</strong>{" stops that. It watches calls to one tier. While "}<strong>{"closed"}</strong>{", calls pass; after a set number of consecutive failures (two here) it "}<strong>{"opens"}</strong>{", and the router skips that tier without trying. After a cooldown (20 s here) it becomes "}<strong>{"half-open"}</strong>{": the next call is a probe, which closes the breaker if it succeeds and reopens it if it fails. When no capable tier is reachable, the router falls back to the best permitted tier that is up and marks the answer "}<strong>{"degraded"}</strong>{", so the user and the logs know a smaller model answered. If even that tier cannot hold the prompt, the request is "}<strong>{"queued"}</strong>{" until a capable tier returns. Here is one scripted run: the WAN is down from 12 s to 50 s and the site server restarts from 40 s to 62 s."}</Prose>

      <EpRouterTrace />

      <Prose>{"Follow the cloud lane. The hard request at 6 s is answered there. At 14 s the call fails (a cross) and the request is answered on the site server, degraded (a ring). At 22 s the second failure opens the cloud breaker (the rose bar), so the hard requests at 26 s and 36 s go straight to the site server without waiting for a timeout. At 55 s the cooldown has passed, the probe succeeds and the breaker closes. In the site lane, the restart fails the call at 44 s; that sensitive request with 9,000 tokens cannot fall back to the tablet, whose model holds only 4,096, so it is queued. The next failure at 58 s opens the site breaker, and the 12,000-token sensitive request at 66 s is queued without a call. Notice what never happens: no sensitive request reaches the cloud, whatever is down."}</Prose>

      <Program file="router.py" />
      <Output file="router.py.stdout.txt" />

      <Prose>{"The breaker's two settings trade speed of reaction against false alarms. Open after one failure and a single lost packet takes the cloud away for a whole cooldown; open after ten and users wait through ten timeouts. A probe that closes the breaker after one success can flap on a link that passes every other call, which is why production breakers often require several successes in half-open and lengthen the cooldown after each failed probe. Practice 4 builds that variant."}</Prose>
    </section>

    <section>
      <H2>{"9. Air gaps: updates in, telemetry out"}</H2>

      <Prose>{"A site with no route to the internet, by policy or by geography, still needs new models and still needs to be watched. Both directions need their own design."}</Prose>

      <H3>{"Bringing a model in"}</H3>

      <Prose>{"A model update arrives on removable media or over a one-way link, and the site must be able to trust it without asking anyone. The usual answer is a signed bundle."}</Prose>

      <EpAirGap />

      <Prose>{"On the build side, the bundle collects the model file, a small set of test prompts with expected answers (a "}<strong>{"golden set"}</strong>{"), and a manifest listing each file's SHA-256 hash and size, the model version and the exact runtime it was tested with. The manifest is signed with a private key that never leaves the build side. On the site, the public half of that key was installed in advance. The site checks the signature over the manifest, recomputes each file's hash, refuses a version that is not newer than the installed one (an old, legitimately signed bundle could otherwise roll the site back to a known-bad model), refuses a bundle tested with a different runtime, and only then installs into a new folder and switches a single pointer. Because the switch is one rename, a reader sees either the old version or the new one; the old one stays on disk for rollback. The programme runs those checks on six bundles."}</Prose>

      <Program file="air_gap_bundle.py" />
      <Output file="air_gap_bundle.py.stdout.txt" />

      <Prose>{"A single flipped bit in 4 MiB of model is caught by its hash; an edited manifest is caught by its signature; the mismatched runtime and the stale copy are refused by policy. The runtime check exists because the model, the inference engine, the GPU driver and the operating system behave as one unit: a driver update can change numerical results or break a compiled engine. Pin the whole stack, test the combination, and ship it together."}</Prose>

      <H3>{"Watching without egress"}</H3>

      <Prose>{"Observability normally means sending metrics and traces to a central service (see "}<a href={lesson('observability-llm-monitoring')}>{"Observability & LLM Monitoring"}</a>{"). On a vessel that is offline for days, telemetry must be kept locally, bounded, and sent when a link appears; on a classified network, perhaps never, in which case a local dashboard and periodic exports through the same reviewed channel as the updates are all there is. Here is the vessel's assistant over four days, with a link only in three short windows."}</Prose>

      <EpOfflineTimeline />

      <Prose>{"Each answered request writes one raw record. Through the 34 offline hours before the second window, records pile up; the buffer reaches its limit of 2,000 at hour 38 and the oldest records start to drop. The 4-hour window drains the buffer. The long gap from hour 44 to 90 drops 505 more, so 755 of 5,040 records (15%) are lost in all. What is not lost is the hourly counters: requests, errors and summed latency for each hour are kept apart from the raw records and sent first in every window, so the fleet dashboard still has every hour's totals. Separate what must be complete (counts, error rates, model version) from what may be sampled (individual records), and size the buffer and the uplink for the longest gap you expect."}</Prose>

      <Program file="offline_buffer.py" />
      <Output file="offline_buffer.py.stdout.txt" />

      <Prose>{"Keep telemetry free of the protected data itself: counters, latencies, model versions and quality flags can leave the site, prompts and answers usually cannot. The same rule applies to crash reports and debug logs, which are a common accidental path out of a boundary."}</Prose>
    </section>

    <section>
      <Alias id="8-what-scales-and-what-doesnt" />
      <H2>{"10. Fleets: rollouts, drift and heat"}</H2>

      <Prose>{"A cloud service changes its model in one place. A company with an edge box on every vessel, or an app on a million phones, has a "}<strong>{"fleet"}</strong>{": thousands of machines that update only when they check in, run slightly different hardware, and fail one at a time in ways nobody sees. Rolling out a new model across it is a staged experiment. Here are two rollouts across 8,000 edge servers, each reachable on a given day with probability 0.85: one of a slightly better model, one of a worse one."}</Prose>

      <EpRollout />

      <Prose>{"The target share rises in stages: 1% of servers for the first three days (the "}<strong>{"canary"}</strong>{"), then 10%, 50% and 100%. Before each stage a gate compares the previous day's error rate of servers on the new model with those on the old one using a two-proportion z-test, which divides the difference between the two rates by its standard error; the rollout stops if the new model is worse by more than z = 3. The better model passes every gate (z = \u22122.8, \u22127.3 and \u221214.8, negative because its error rate is lower), and the fleet's error rate falls from 0.50% toward 0.45%. Its share always lags the target, 92.7% on the first day of the last stage, because a server updates only on a day it checks in. The worse model fails the first gate with z = 14.0, three days in, while only 80 servers run it; as they check in they revert, and the fleet's error rate barely moved. A bad model reaches 1% of users for three days instead of everyone."}</Prose>

      <Program file="fleet_rollout.py" />
      <Output file="fleet_rollout.py.stdout.txt" />

      <Prose>{"The gate is only as good as what it measures. An error rate here stands for whatever signal you can collect on a disconnected box: failed golden-set prompts after each update, parse failures, user corrections, escalations. Tag every answer and every telemetry record with the model version, so mixed fleets can be compared at all; during a rollout, different users get different models by design."}</Prose>

      <Prose>{"Three further problems belong to fleets. "}<strong>{"Drift:"}</strong>{" a model validated at deployment can degrade without any change to it, because the questions users ask change; run the golden set on a schedule, not only after updates. "}<strong>{"Heterogeneity:"}</strong>{" the same file may give slightly different answers on different chips and driver versions, and a quantization error that is harmless on one kernel can matter on another; test on each hardware variant you ship to. "}<strong>{"Heat:"}</strong>{" a fanless box in a sealed cabinet runs at its rated speed for minutes, then lowers its clocks to protect itself. Benchmark under sustained load at the ambient temperature of the installation, read the device's own power and thermal counters, and design cooling into the enclosure."}</Prose>

      <Prose>{"Fleets also scale differently from clusters. When the model runs on users' phones, each new user brings their own memory bandwidth, so serving capacity grows with adoption at no cost to the operator: a million phones generating 20 tokens per second each are 20 million tokens per second. But each phone serves only its owner, the model is limited to what the smallest supported phone can hold, and an update reaches everyone only as fast as the app or the operating system is updated. An edge fleet scales by adding boxes where the users are, one per site, which is a logistics problem as much as a computing one."}</Prose>
    </section>

    <section>
      <H2>{"11. Sizing an on-premise cluster"}</H2>

      <Prose>{"When the site server is a GPU cluster in the organisation's own data centre, the first question is how many GPUs. The method is the throughput balance from "}<a href={lesson('inference-cost-economics-compute-scaling')}>{"Inference Cost Economics"}</a>{": the tokens per second the workload needs, divided by what one GPU delivers at a utilisation you are willing to run at,"}</Prose>

      <MathBlock label="GPU count from throughput">{"G=\\left\\lceil\\frac{Q\\,T}{R\\,u}\\right\\rceil"}</MathBlock>

      <Prose>{"with G the number of GPUs, Q requests per second, T tokens per request, R the aggregate tokens per second one GPU sustains for your model and request mix (a number to benchmark with your engine, not to copy), and u the utilisation target, typically 0.6\u20130.75 to leave room for bursts. For example, 10 requests per second of 4,000 tokens each, on GPUs benchmarked at 1,800 tokens per second for a 70B model, at a target of 0.7: 40,000 / 1,260 = 31.7, so 32 GPUs, four servers of eight. The target matters because waiting time grows sharply as utilisation approaches 1; "}<a href={lesson('queueing-theory-for-llm-serving')}>{"Queueing Theory for LLM Serving"}</a>{" turns a latency target into a utilisation target."}</Prose>

      <Prose>{"Two differences from the cloud follow. Owned capacity is fixed for the hardware's lifetime and takes months to extend, so size it for the steady base load and send bursts to a cloud endpoint that is permitted for that traffic. And the operations a provider performs (driver updates, failed-GPU replacement, monitoring, capacity planning) become yours; count the people as well as the hardware when comparing costs, as "}<a href={lesson('cost-optimization-tco-analysis')}>{"Cost Optimization & TCO Analysis"}</a>{" does. The 70B model's weights also decide the server's shape: 141 GB in BF16 needs two 80 GB GPUs before any KV cache, or one at 8 bits with little room left for cache, so tensor parallelism across GPUs is the normal configuration."}</Prose>
    </section>

    <section>
      <Alias id="7-decision-matrix" />
      <Alias id="9-failure-modes-and-gotchas" />
      <H2>{"12. Choosing a tier"}</H2>

      <Prose>{"The choice is made per request class, not once per product, and the strongest constraint decides."}</Prose>

      <div className="ep-decision">
        <Table label="Which tier suits which requirement" headers={['Requirement', 'Tier', 'Why']} rows={DECISION} />
      </div>

      <Prose>{"The failure modes of sections 3–10 condense into a checklist. Data rules: read what the contract or law requires, and check logs and telemetry as well as prompts; a regional endpoint is not automatically inside the boundary. Capacity: compute memory and the bandwidth bound before buying, then measure with the real runtime, under sustained load and at the real temperature. Quality: measure the quantized file on your own task, keep a golden set with every model, and run it after every update and on a schedule. Connectivity: assume links are intermittent, put a circuit breaker on every remote tier, mark degraded answers, and queue what cannot be served. Operations: pin and test the whole software stack, sign and verify every bundle, roll out in gated stages with version-tagged telemetry, and keep the previous version for rollback."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Alias id="11-self-check-exercises" />
      <H2>{"13. Practice"}</H2>

      <Prose>{"Each task changes the numbers or the setting of an example in the lesson. Attempt it before opening the hint, and the hint before the solution."}</Prose>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"1. Size a clinic's model on a mini PC"}</H3>
        <Prose>{"A clinic wants to run a 9-billion-parameter model (42 layers, 8 KV heads of dimension 128, an untied input embedding of 0.92 billion parameters) on a mini PC with 32 GB of unified memory and 273 GB/s of bandwidth. The weights are in Q5_K_M at 5.70 bits per weight; the KV cache is FP16. Reserve 6 GB for the operating system and 0.5 GB for runtime buffers. Two staff members may each have a 12,500-token conversation open. (a) Does it fit? (b) What is the decode bound for one conversation at 12,500 tokens of context, and what speed would you expect at 70% of it? (c) If both conversations generate at once and the engine batches them, how many tokens per second does each get?"}</Prose>
        <details><summary>Hint</summary><Prose>{"KV bytes per token are 2 \u00d7 layers \u00d7 KV heads \u00d7 head dimension \u00d7 2. In a batched step the weights are read once for both conversations, but each conversation's KV cache is read."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"(a) Weights: 9 \u00d7 10\u2079 \u00d7 5.70 / 8 = 6.41 GB. KV per token: 2 \u00d7 42 \u00d7 8 \u00d7 128 \u00d7 2 = 172,032 bytes; 25,000 tokens take 4.30 GB. Total with runtime: 11.21 GB, well inside the 26 GB free. (b) Bytes read per token: the weights without the input embedding, (9 \u2212 0.92) \u00d7 10\u2079 \u00d7 5.70 / 8 = 5.757 GB, plus 12,500 \u00d7 172,032 = 2.150 GB of cache, 7.907 GB in all. 273 / 7.907 = 34.5 tokens per second at most; at 70%, about 24.2. (c) One batched step reads 5.757 GB of weights plus both caches, 4.301 GB: 10.058 GB, so 273 / 10.058 = 27.1 steps per second, and each step gives each conversation one token. Each gets up to 27.1 tokens per second, and the box produces 54.3 in total: batching shares the weight reads, which is why servers batch."}</Prose></details>
      </section>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"2. Diagnose a box that slows down"}</H3>
        <Prose>{"An industrial PC whose data sheet lists 128 GB/s of memory bandwidth runs Llama 3.1 8B in Q8_0. Right after start-up, "}<code>{"llama-bench"}</code>{" reports 12.2 tokens per second for "}<code>{"tg128"}</code>{". After 20 minutes of continuous requests, installed in a closed steel enclosure beside the plant's compressors, generation is down to 7.6 tokens per second, and prompt processing has fallen by about a third as well. What share of the bandwidth bound do the two figures represent, what is the likely cause, and how would you confirm and fix it?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Use the bytes read per token for a short context (about 64 tokens). Ask what could slow both the memory-bound phase and the compute-bound phase at once."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Bytes per token: (8.03 \u2212 0.525) \u00d7 10\u2079 \u00d7 8.5 / 8 = 7.97 GB of weights plus about 8 MB of cache, 7.98 GB. Bound: 128 / 7.98 = 16.0 tokens per second. At start-up the box reaches 76% of it, a normal efficiency; later only 47%. A software or model problem would not appear after 20 minutes of load, and both generation (memory-bound) and prompt processing (compute-bound) fell together, which points to the clocks: the box is throttling to protect itself from heat, lowering processor and memory clocks. Confirm with the device's own power and thermal counters during a sustained run, and by repeating the benchmark with the enclosure open. Fix the enclosure's cooling and airflow or choose a lower fixed power mode whose speed can be sustained, and benchmark under sustained load before promising a speed."}</Prose></details>
      </section>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"3. A ship's bridge assistant on satellite"}</H3>
        <Prose>{"A cargo ship's bridge assistant answers short questions of about 130 tokens. Its edge box, a smaller module than the one in section 7, measures 180 prompt tokens per second for the 7B model. The ship's geostationary satellite link has a 560 ms round trip; a low-orbit service it may switch to has 35 ms. Use section 7's cloud model (989.5 \u00d7 10\u00b9\u00b2 peak, u = 0.5, 6.74 \u00d7 10\u2079 parameters), a 3 ms LAN and 20 ms of queue on both sides. Compute the first-token time on the box and in the cloud over each link, and the crossover round trip. Does the result mean the ship should drop the edge box?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Edge: LAN + queue + P / rate. Cloud: RTT + queue + 2NP / (F u)."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Edge: 3 + 20 + 130 / 180 \u00d7 1,000 = 745.2 ms. Cloud prefill: 2 \u00d7 6.74 \u00d7 10\u2079 \u00d7 130 / (4.9475 \u00d7 10\u00b9\u2074) = 3.5 ms, so the cloud takes 583.5 ms over the 560 ms link and 58.5 ms over the 35 ms one. The crossover is 745.2 \u2212 23.5 = 721.7 ms: even the geostationary link is faster on first-token time, because this edge box prefills slowly. That does not settle the question. The box still answers when the satellite link is down or saturated, keeps any protected data aboard and costs nothing per token. A sensible design routes to the cloud when its breaker is closed and the request carries no protected data, and to the box otherwise; it should also shorten prompts on the box, since every 100 tokens of prompt cost it 556 ms."}</Prose></details>
      </section>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"4. Make the breaker harder to fool"}</H3>
        <Prose>{"Copy "}<code>{"router.py"}</code>{" and change "}<code>{"Breaker"}</code>{" so that (a) it opens after 3 consecutive failures, (b) in half-open it needs 2 successful calls before it closes, and a request that succeeds as a probe is still answered, and (c) a failure in half-open reopens it with the cooldown doubled, up to 80 s, while closing resets the cooldown to 20 s. Then move the outages to 30\u201370 s for the site server and 10\u201345 s for the WAN and run the same 14 requests. Success criterion: your result column, in order, matches the one in the solution, and the cloud breaker shows half-open after the request at 55 s."}</Prose>
        <details><summary>Hint</summary><Prose>{"Keep a probe counter that resets when the breaker enters half-open. In "}<code>{"record"}</code>{", a success in half-open increments it and returns early until it reaches 2. Keep the cooldown on the breaker object instead of the constant."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"A Python 3.12 run of the modified file gives, from 2 s to 72 s: device served; cloud served; site degraded; site served; site degraded; site degraded; device degraded; device degraded; queued; device served; cloud served; cloud served; queued; cloud served. The cloud breaker needs three failures now, at 14, 22 and 26 s, so it opens only at 26 s and the request at 36 s skips it. From 30 s the site server is down, so the hard requests at 30 s (sensitive) and 36 s fall back to the tablet, degraded. At 55 s the first probe succeeds but the breaker stays half-open; the success at 58 s closes it. The site breaker opens after its third failure, at 66 s. Compared with the breaker in router.py, one extra timeout is paid before the cloud breaker opens, in exchange for not opening on two unlucky calls, and a single lucky probe can no longer close it."}</Prose></details>
      </section>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"5. Size telemetry for a research station"}</H3>
        <Prose>{"A polar research station's edge box writes 400 telemetry records an hour from 08:00 to 20:00 and 40 an hour otherwise. A satellite window opens every night from 01:00 to 03:00 and carries 2,500 records an hour. The buffer holds 6,000 records. Will records be dropped once the station settles into this routine, and from about when? Would a buffer of 60,000 records solve it? What would?"}</Prose>
        <details><summary>Hint</summary><Prose>{"Compare a day's records with a day's uplink before thinking about the buffer."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"A day writes 12 \u00d7 400 + 12 \u00d7 40 = 5,280 records; the window carries 2 \u00d7 2,500 = 5,000. The backlog grows by 280 records a day, so any finite buffer eventually fills and from then on 280 records are lost every day. Running offline_buffer.py with these settings for 30 days shows the first drops at hour 96, four days in, and 7,280 dropped by day 30 (4.6%). A buffer ten times larger only delays the first drop to about day 197. The fix is on the other side of the balance: a longer or faster window (at least 2,640 records an hour for two hours), fewer or smaller raw records (sample the routine ones, keep every error), or aggregation, with the hourly counters sent first so totals stay exact. A buffer absorbs variation; it cannot fix a deficit."}</Prose></details>
      </section>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"6. How long must a canary run?"}</H3>
        <Prose>{"A fleet's canary is 16 servers handling 500 requests a day each. The old model fails 0.5% of requests; suppose the new one fails 0.6%. Treating the old model's rate as known (the rest of the fleet is large), what z-score does one day of canary data give on average, and how many days does it take to reach z = 3? What does that imply for the canary's size or length?"}</Prose>
        <details><summary>Hint</summary><Prose>{"The standard error of a rate measured over n requests is \u221a(p(1 \u2212 p)/n). Over d days, n grows d times and z grows with \u221ad."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"One day gives n = 8,000 requests. The standard error is \u221a(0.005 \u00d7 0.995 / 8,000) = 0.000789, and the difference 0.001 is 1.27 standard errors. z grows with \u221ad, so z = 3 needs d = (3 / 1.27)\u00b2 = 5.60 days, six days of canary, and that is the average case: half the time noise makes it slower. To detect a 20% relative increase in a rare failure within two or three days, the canary must be larger (two to three times the requests per day) or the signal sharper (a golden set with more failures to observe). Small canaries catch large regressions quickly and small ones slowly."}</Prose></details>
      </section>

      <section className="ep-practice" data-lesson-exercise>
        <H3>{"7. Is this endpoint inside the boundary?"}</H3>
        <Prose>{"A German hospital group wants to summarise discharge letters. A vendor offers its model through an \u201cEU region\u201d endpoint hosted in Frankfurt by a US-headquartered cloud provider. The vendor's terms say prompts are kept for 30 days for abuse monitoring and may be reviewed by the vendor's trust-and-safety team, some of whom work in the United States. A US subsidiary of the group also wants to use the same service for American patients. List the questions that decide whether this is acceptable, and propose a design if the answers are unfavourable."}</Prose>
        <details><summary>Hint</summary><Prose>{"Ask where the data is processed, who can access it from where, under which legal mechanism, and what the contract allows. For the US side, ask about the specific HIPAA instrument."}</Prose></details>
        <details><summary>Worked solution</summary><Prose>{"Good answers cover: (1) Remote access from the US by the review team is a transfer under GDPR Chapter V even though the servers are in Frankfurt; it needs a mechanism such as the vendor's certification under the EU\u2013US Data Privacy Framework or standard contractual clauses, plus whatever the hospital's own rules and German health-data rules add. (2) Health data is a special category under GDPR, so a legal basis for processing it and a data processing agreement with the vendor are needed regardless of location. (3) The 30-day retention and human review are themselves processing; ask whether a zero-retention option exists. (4) For the US subsidiary, the question is whether the vendor will sign a business associate agreement covering this service; without one, the service may not be used with patient records. (5) Check where logs, backups and support tickets go, not just prompts. If the answers are unfavourable, run a model on the group's own hardware for discharge letters (a site server, as in section 2), send only de-identified or non-patient requests to the external service, and enforce that in the router rather than by user discipline. Several designs can be acceptable; what matters is that each data flow has an answer."}</Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>{"Further learning"}</H2>
      <ul>
        <li><a href="https://github.com/ggml-org/llama.cpp/discussions/4167">{"llama.cpp: Performance of llama.cpp on Apple Silicon M-series"}</a>{" (GitHub discussion, continually updated). The source of section 4's measurements; contributors post "}<code>{"llama-bench"}</code>{" results for their chips. Read after the speed lab and compare your own hardware."}</li>
        <li><a href="https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md">{"llama.cpp quantize README"}</a>{". The table of formats with bits per weight and measured speed for Llama 3.1 8B, and how importance matrices reduce quantization error. Read with section 5."}</li>
        <li><a href="https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html">{"ONNX Runtime: Quantize ONNX models"}</a>{". Dynamic and static quantization, calibration, and 4-bit weight-only quantization with GPTQ, HQQ or round-to-nearest. The library side of section 5."}</li>
        <li><a href="https://machinelearning.apple.com/research/apple-foundation-models-2025-updates">{"Apple Machine Learning Research: Updates to Apple's On-Device and Server Foundation Language Models"}</a>{" (June 2025, updated July 2025). A production on-device model of about 3 billion parameters at 2 bits per weight, trained with quantization in mind, with a server model behind it: the device-plus-cloud design of section 2 at scale."}</li>
        <li><a href="https://docs.pytorch.org/executorch/stable/index.html">{"ExecuTorch documentation"}</a>{". PyTorch's route from a trained model to a phone or microcontroller, including a section on exporting language models. For readers targeting Android or embedded boards."}</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Alias id="10-primary-sources" />
      <H2>{"Technical references"}</H2>
      <Prose>{"All pages were read on 9 December 2026 unless a version is named."}</Prose>
      <ul>
        <li>{"U.S. Department of Health and Human Services, "}<a href="https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html">{"Guidance on HIPAA & Cloud Computing"}</a>{" (Office for Civil Rights, 2016): a cloud provider handling ePHI is a business associate, and a covered entity may use it under a business associate agreement (section 1)."}</li>
        <li>{"European Commission, "}<a href="https://ec.europa.eu/commission/presscorner/detail/en/ip_23_3721">{"press release IP/23/3721"}</a>{", 10 July 2023: adequacy decision for the EU\u2013US Data Privacy Framework; and Regulation (EU) 2016/679 (GDPR), Chapter V, Articles 44\u201349, on transfers to third countries (section 1)."}</li>
        <li>{"NIST, "}<a href="https://www.nist.gov/itl/ai-risk-management-framework">{"AI Risk Management Framework"}</a>{": AI RMF 1.0 (26 January 2023) is intended for voluntary use; NIST AI 600-1, the Generative AI Profile, was released on 26 July 2024 (section 12's governance context)."}</li>
        <li><a href="https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/jetson-orin/">{"NVIDIA Jetson Orin"}</a>{": AGX Orin 64 GB with 204.8 GB/s, 15\u201360 W, up to 275 TOPS; Orin Nano 8 GB with 102.4 GB/s (sections 2\u20134)."}</li>
        <li>{"Apple, MacBook Air (13-inch, M4, 2025) technical specifications: 120 GB/s memory bandwidth, 16 GB base memory (sections 3\u20134). NVIDIA H100 product page: 80 GB, 3.35 TB/s for H100 SXM, and 1,979 BF16 teraFLOPS stated with sparsity, so 989.5 dense (sections 4 and 7)."}</li>
        <li>{"Model configurations on the Hugging Face Hub: "}<a href="https://huggingface.co/unsloth/Llama-3.2-3B/raw/main/config.json">{"Llama 3.2 3B"}</a>{" (28 layers, 8 KV heads, head dimension 128, tied embeddings), "}<a href="https://huggingface.co/Qwen/Qwen2.5-14B-Instruct/raw/main/config.json">{"Qwen2.5 14B"}</a>{" (48 layers, 8 KV heads, hidden size 5,120), Llama 3.1 8B and 70B (32 and 80 layers, 8 KV heads) (section 3)."}</li>
        <li><a href="https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md">{"llama.cpp quantize README"}</a>{": Q8_0 8.5008, Q4_K_M 4.8944 and F16 16.0005 bits per weight for Llama 3.1 8B; and "}<a href="https://github.com/ggml-org/llama.cpp/blob/master/ggml/src/ggml-quants.c">{"ggml-quants.c"}</a>{": reference Q4_0 and Q8_0 quantizers (blocks of 32, FP16 scale, Q4_0 scale = signed maximum / \u22128, codes clamped to 15, element j in the low nibble and j + 16 in the high one) (section 5)."}</li>
        <li><a href="https://github.com/ggml-org/llama.cpp/discussions/4167">{"llama.cpp discussion 4167"}</a>{": Llama 2 7B pp512 and tg128 for F16, Q8_0 and Q4_0 on Apple M-series chips with their memory bandwidth (sections 4 and 7)."}</li>
        <li><a href="https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md">{"llama.cpp server README"}</a>{": "}<code>{"-m"}</code>{", "}<code>{"-c"}</code>{", "}<code>{"-np"}</code>{", "}<code>{"--port"}</code>{", "}<code>{"--metrics"}</code>{" (Prometheus at /metrics), "}<code>{"--offline"}</code>{", and the OpenAI-compatible /v1/chat/completions (section 6)."}</li>
        <li><a href="https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html">{"ONNX Runtime quantization documentation"}</a>{": dynamic quantization computes activation scales on the fly; block-wise 4-bit weight-only quantization of MatMul into MatMulNBits. ONNX Runtime 1.20.1 was run (section 5)."}</li>
        <li><a href="https://ml-explore.github.io/mlx/build/html/usage/unified_memory.html">{"MLX: Unified Memory"}</a>{": operations run on the CPU or the GPU, chosen per operation with the stream argument (section 6). "}<a href="https://llm.mlc.ai/docs/">{"MLC LLM documentation"}</a>{": iOS, Android and WebLLM deployment, built with the TVM compiler. "}<a href="https://docs.pytorch.org/executorch/stable/index.html">{"ExecuTorch documentation"}</a>{": platforms from phones to microcontrollers, CPU, GPU, NPU and DSP acceleration."}</li>
        <li><a href="https://docs.nvidia.com/deeplearning/tensorrt/latest/inference-library/engine-compatibility.html">{"TensorRT: Engine Compatibility"}</a>{": engines are tied to the device type they were built on unless built with a hardware-compatibility level such as Ampere-plus, which may cost throughput (section 6)."}</li>
        <li>{"Apple Machine Learning Research, "}<a href="https://machinelearning.apple.com/research/apple-foundation-models-2025-updates">{"Updates to Apple's On-Device and Server Foundation Language Models"}</a>{" (9 June 2025): about 3 billion parameters, 2 bits per weight with quantization-aware training, KV cache at 8 bits (sections 2\u20133)."}</li>
        <li>{"Radford et al., "}<a href="https://huggingface.co/gpt2">{"GPT-2 small"}</a>{" (124M parameters, weights from the Hugging Face Hub) and Lewis Carroll, "}<a href="https://www.gutenberg.org/ebooks/11">{"Alice's Adventures in Wonderland"}</a>{" (Project Gutenberg, public domain in the USA): the model and text of section 5."}</li>
      </ul>
      <Prose>{"Runnable files: "}<a href={CODE + 'README.md'} download>{"README.md"}</a>{" explains how to run them and "}<a href={CODE + 'data-provenance.md'} download>{"data-provenance.md"}</a>{" describes every input. Each "}<code>{".stdout.txt"}</code>{" file is the saved output of a run with Python 3.12.8 on an Intel Core i7-10750H laptop with 16 GB of memory; the timings in "}<LongCode parts={['onnx_', 'runtime_', 'bridge.py', '.stdout.txt']} />{" belong to that machine. "}<LongCode parts={['llama_cpp_', 'route.sh']} />{" is a sketch that was not run."}</Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>{"Ready to continue"}</H2>
      <Prose>{"In brief: a deployment leaves the cloud because of where data may go, physics, missing connectivity or steady-volume cost, and the reason decides the design. What fits is weights plus KV cache plus runtime against free memory; how fast it decodes is bounded by bandwidth divided by bytes read per token, and real runtimes reach roughly half to four-fifths of that bound. Quantized formats store small integers with a scale per block; outliers and sensitive tensors decide how far you can go, so measure the file you ship. An edge box beats the cloud on first-token time only for short prompts or slow links. A router with circuit breakers, degraded answers and queues keeps a hybrid system honest when links fail. Air-gapped sites need signed, verified bundles and telemetry that survives offline gaps, and fleets need gated rollouts with version-tagged signals."}</Prose>
      <Prose>{"You are ready to move on if you can, without the page: compute whether a model fits a device and its decode bound; explain why quantization speeds decoding but not prefill; quantize a block into Q4_0 by hand; find the round trip at which an edge box beats the cloud; trace a circuit breaker through an outage; list the checks a site runs on an update bundle; and estimate how long a canary must run to catch a regression."}</Prose>
      <Prose>{"Next, "}<a href={lesson('multi-region-global-inference-infrastructure')}>{"Multi-Region & Global Inference Infrastructure"}</a>{" takes the opposite direction: instead of moving inference into one site, it spreads a cloud service over several regions, where routing, data residency and failover return at a larger scale."}</Prose>
    </section>
  </div>;
}

export default {
  title: 'Edge & On-Premise Deployment Architectures',
  slug: 'edge-on-premise-deployment-architectures',
  readTime: '~75 min read + 90 min practice',
  content: EdgeOnPremiseLesson,
};
