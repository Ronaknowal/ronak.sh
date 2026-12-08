// Static projection of the accepted whole manuscript; no scientific rerun.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import {
  Math as InlineMath,
  MathBlock as SharedMathBlock,
} from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import {
  Local,
  Table,
  Code,
} from '../../components/lesson-labs/InferenceEngineElements.jsx';
import { EngineFigure } from '../../components/lesson-labs/InferenceEngineFlow.jsx';
import '../../components/lesson-labs/lesson-flow.css';
const MathBlock = ({ children }) => (
  <Local label="Mathematical relationship">
    <SharedMathBlock>{children}</SharedMathBlock>
  </Local>
);
const tableLabels = {
  '9. Run one native CPU server': 'The four native requests: sizes and client clock times',
  'Programs and further reading': 'Files in the examples archive',
};
const NeuralTable = ({ headers, rows, caption }) => (
  <Table headers={headers} rows={rows} label={tableLabels[caption] ?? caption} />
);
const Program = ({ file }) => (
  <RemoteCodeBlock
    source={'/learn/examples/inference-engines/' + file}
    filename={file}
    title={file}
    language="python"
  />
);
function EngineLesson() {
  return (
    <div className="lesson-flow engine-flow">
      <Prose>
        {
          'A model can predict the next token without knowing who requested it, how long that request has waited, or whether its client has disconnected. An inference engine provides that missing organization. It owns unfinished requests, chooses work for the model, manages state between steps and delivers outputs through an interface.'
        }
      </Prose>

      <Prose>
        {
          'We will follow one request across those boundaries, then build a small engine whose decisions are inspectable. Its runner returns declared token IDs so that admission, cancellation and cleanup can be checked exactly. We will also use a real, pinned CPU engine and a small pretrained checkpoint. The two routes answer different questions: the finite engine exposes the ownership rules; the native route exposes actual artifacts, endpoint behavior and stream records.'
        }
      </Prose>

      <Prose opening="prerequisites">
        {
          'You should be able to explain why the first output follows prompt processing, why an output token may not yet have cached keys and values, and why stream events are not necessarily tokens. The '
        }
        <a
          href={
            '/learn/path/full-curriculum/kv-cache-memory-management?module=large-language-models'
          }
        >
          {'KV-cache lesson'}
        </a>
        {', '}
        <a
          href={
            '/learn/path/full-curriculum/continuous-batching-pagedattention?module=large-language-models'
          }
        >
          {'continuous batching lesson'}
        </a>
        {' and '}
        <a
          href={
            '/learn/path/full-curriculum/queueing-theory-for-llm-serving?module=large-language-models'
          }
        >
          {'queueing lesson'}
        </a>
        {' develop the underlying mechanisms. We refresh the needed parts here.'}
      </Prose>

      <Prose>
        {
          'For a first pass, follow sections 1–10, 12 and 14–16. Sections 11 and 13 are visible deeper branches about interacting features and fair comparisons; read them before practice tasks 11 and 13 respectively. All other tasks belong to the first pass. The code needs Python 3.12 or later. No GPU is required for the finite examples or the native CPU route.'
        }
      </Prose>

      <span id="1-start-with-the-problem" aria-hidden="true" />
      <span id="1-why-it-exists" aria-hidden="true" />
      <span id="2-build-the-intuition" aria-hidden="true" />
      <span id="2-core-intuition" aria-hidden="true" />
      <H2>{'1. One completion has an owner'}</H2>

      <Prose>
        {
          'Consider a client sending the text “The capital of France is”. There are three separate objects: model files on disk, a process capable of executing the model, and a connection carrying this request. Downloading the files does not start a process. Loading a model inside a Python program does not automatically create an HTTP endpoint.'
        }
      </Prose>

      <Prose>
        {
          'In the drawing below, switch the highlighted path between a repeated request and the one-time weight load.'
        }
      </Prose>

      <EngineFigure id="D01" />

      <Prose>
        {
          'At startup, the process reads model metadata and weights into memory. For each request, an entrypoint parses input and assigns an identity. The engine can then hold that identity while the request waits, runs through several model steps, streams output and finally releases resources. The connection is one delivery path; it is not the owner of every resource by itself.'
        }
      </Prose>

      <Prose>
        {'An '}
        <strong>{'entrypoint'}</strong>
        {' is the interface that accepts a job. A '}
        <strong>{'runner'}</strong>
        {' executes the selected model work. A '}
        <strong>{'scheduler'}</strong>
        {' decides which requests contribute work to an iteration. An '}
        <strong>{'engine'}</strong>
        {
          ' coordinates these pieces and their persistent state. Some libraries expose them through one Python object; others place the HTTP frontend, engine core and workers in separate processes. A shared conceptual role does not imply identical internals.'
        }
      </Prose>

      <Prose>
        {
          'The table below shows the fields one saved native request sent and received; choose a request, then change the separate constructed cap to see that a cap only bounds output slots.'
        }
      </Prose>

      <EngineFigure id="D02" />

      <Prose>
        {'For the pinned native completion endpoint, '}
        <Code>{'prompt'}</Code>
        {' carries text or token IDs, '}
        <Code>{'n_predict'}</Code>
        {' requests a maximum number of new tokens, and '}
        <Code>{'stream'}</Code>
        {
          ' chooses incremental delivery. Output records include content and stop information. These field names belong to that endpoint. An OpenAI-compatible chat endpoint has another schema, including messages and a chat-formatting step; compatibility at that interface does not make its scheduler or cache the same implementation.'
        }
      </Prose>

      <Prose>
        {
          'Our finite request uses an immutable ID such as A, prompt IDs and a positive output cap. We will keep A cyan, B violet and C rose through all diagrams. Colour identifies the request; outlines, hatching and explicit labels identify waiting, reserved, live and terminal states. A request does not turn into a different entity when it finishes.'
        }
      </Prose>

      <H2>{'2. Text becomes a bounded job'}</H2>

      <Prose>
        {
          "The tokenizer converts text to vocabulary IDs. Chat formatting, when used, first adds the model's expected role markers and separators. Both operations affect the exact prompt sequence and its length. Counting characters or words cannot replace counting the final IDs sent to the model."
        }
      </Prose>

      <Prose>
        {
          "Compare the constructed IDs with the native tokenizer's IDs below, and insert a beginning token to see every later position shift."
        }
      </Prose>

      <EngineFigure id="D03" />

      <Prose>
        {'For our teaching request A, use prompt IDs '}
        <Code>{'[11, 12, 13]'}</Code>
        {
          " and cap 3. These numbers are constructed, not Pythia's encoding of the example sentence. The runner will emit "
        }
        <Code>{'[21, 22, 0]'}</Code>
        {
          ', with 0 declared as EOS, the end-of-sequence token. A real tokenizer may insert a beginning token, split an accented word into several pieces, or map a single ID to bytes that need neighboring bytes before they form visible text.'
        }
      </Prose>

      <Prose>
        {'The cap counts '}
        <strong>{'new outputs'}</strong>
        {
          ", not prompt positions. It is also an upper bound, not a promise: EOS may arrive earlier. Our scratch contract requires at least one prompt ID and a positive integer cap. It refuses 0, negative numbers, fractions and Boolean values before admission. That local rule does not describe every native engine's zero-cap convention."
        }
      </Prose>

      <Prose>
        {
          'Change the output cap below and watch which inputs are fed and which output stays outside the cache.'
        }
      </Prose>

      <EngineFigure id="D04" />

      <Prose>
        {
          'Processing the three prompt positions produces the score row that selects 21. Feeding 21 produces 22. Feeding 22 produces EOS. At that point there are five cached input positions, while the sixth position—the final output EOS—has not been fed. Stopping needs no extra forward for that output.'
        }
      </Prose>

      <Prose>
        {'With prompt length P ≥ 1 and exactly G ≥ 1 outputs, this convention materializes at most'}
      </Prose>

      <div className="neural-equation">
        <MathBlock>{'L_{\\max}=P+G-1.'}</MathBlock>
      </div>

      <Prose>
        {
          'For P = 3 and G = 3, the bound is 5. For G = 1, the prompt alone produces the only output, so there is no decode forward. If EOS arrives after two outputs, the actual cached length is P + 1, even when the reservation was made for a larger cap. Live state and reserved future capacity must therefore be tracked separately.'
        }
      </Prose>

      <Prose>
        {'Download the '}
        <a href={'/learn/examples/inference-engines/inference-engines-examples.zip'}>
          {'complete examples archive'}
        </a>
        {', extract it and read '}
        <Code>{'README.md'}</Code>
        {'. Create a virtual environment, install '}
        <Code>{'numpy==2.3.5'}</Code>
        {', then run '}
        <Code>{'python finite_study.py --output results/finite'}</Code>
        {
          '. Use a new output path: the program refuses to overwrite a prior observation. Individual files and the full native setup are indexed at the end.'
        }
      </Prose>

      <Program file="request_contract.py" />

      <Prose>
        {''}
        <Code>{'Request'}</Code>
        {
          ' freezes the ID and token tuple. Its validation keeps nonfinite clocks and deadlines before arrival out of the state machine. '
        }
        <Code>{'requests_by_id'}</Code>
        {
          " rejects duplicate IDs before building an ownership table: otherwise two jobs could alias one state entry. The ordinary native counterpart is the server's "
        }
        <Code>{'/tokenize'}</Code>
        {' response followed by a completion whose prompt is exactly those IDs.'}
      </Prose>

      <span id="4-from-scratch-implementation" aria-hidden="true" />
      <H2>{'3. A state machine owns unfinished work'}</H2>

      <Prose>
        {
          'A request needs more than a string buffer. It needs a current phase, emitted IDs, cache length, reserved pages and a terminal reason. These fields tell the engine which operation is legal next.'
        }
      </Prose>

      <Prose>{'Step A through the state graph below under each lifecycle case.'}</Prose>

      <EngineFigure id="D05" />

      <Prose>
        {
          'A begins queued. After admission it enters prefill, where the entire prompt is consumed. Its first output changes it to decode unless that output already ends the request. Decode steps consume the last emitted ID, commit a new output and check EOS or cap. Cancellation, expiry and execution error have explicit terminal paths too.'
        }
      </Prose>

      <Prose>
        {
          'Terminal means this local engine no longer owns active work for that request. It does not mean the user received every byte: an HTTP connection can fail after the engine has committed an output. Local resource cleanup and delivery guarantees are different obligations.'
        }
      </Prose>

      <Prose>
        {'Choose an output commit below to compare the record just before and just after it.'}
      </Prose>

      <EngineFigure id="D06" />

      <Prose>
        {
          'Immediately before the first commit, A has consumed three prompt IDs and emitted none. Immediately afterward, the cache still contains three positions but the output list contains 21. On the next forward, consuming 21 raises cache length to four; the following commit appends 22. Incrementing cache length when merely appending an output would count an uncomputed position.'
        }
      </Prose>

      <Prose>
        {"The finite engine's "}
        <Code>{'finish'}</Code>
        {
          " checks whether a state is already terminal. Only the first terminal transition returns the logical reserved pages, clears the record's page/cache counters, removes active membership and records finalization. "
        }
        <Code>{'ScriptedRunner'}</Code>
        {
          ' keeps its declared token tables; it has no physical cache or separate release operation. A late cancellation after EOS is harmless. An error from the runner follows the same logical release path, preserving the event trace rather than leaving the reservation stranded.'
        }
      </Prose>

      <Program file="engine_lifecycle.py" />

      <Prose>
        {''}
        <Code>{'ScriptedRunner'}</Code>
        {
          ' verifies the inputs it is asked to consume and returns a declared next-token table. It is deliberately not a Transformer. '
        }
        <Code>{'Engine.step'}</Code>
        {
          ' composes arrival, safe-point checks, admission, execution and commit. The deterministic outputs let us ask whether B progresses after A releases pages without confounding the answer with model quality or timing noise.'
        }
      </Prose>

      <Prose>
        {
          'Read the actual loops before assigning a complexity bound. Each tick scans the tracked states and waiting work as well as active requests; keeping terminal states means the cost can grow with total tracked requests. A useful accounting is O(total tracked requests + waiting requests + active work), plus the costs of emitted events and stored outputs. Using a deque for one queue does not make the whole engine O(active requests).'
        }
      </Prose>

      <span id="6-visual-walkthrough" aria-hidden="true" />
      <H2>{'4. Schedule rows, execute, then commit'}</H2>

      <Prose>
        {
          "The scheduler selects work; the runner computes scores for that work; token selection converts the appropriate score row into an output ID; commit updates the request. Mixing these boundaries makes it easy to sample from the wrong position or attach B's output to A."
        }
      </Prose>

      <Prose>
        {'Swap the packing order below: the offsets move, but each request keeps its own last row.'}
      </Prose>

      <EngineFigure id="D07" />

      <Prose>
        {
          "Pack A's three prompt IDs followed by B's four. The flat array has seven rows and offsets "
        }
        <Code>{'[0, 3, 7]'}</Code>
        {'. Its local positions are '}
        <Code>{'[0, 1, 2, 0, 1, 2, 3]'}</Code>
        {
          ". The final prompt rows are 2 for A and 6 for B. Those rows predict each request's first output. Row 0 is not a general “first-output row”: it conditions on only A's first prompt token."
        }
      </Prose>

      <Prose>
        {
          'The attention mask has a three-by-three causal triangle for A and a four-by-four causal triangle for B. Every cross-request cell is blocked. Concatenating tokens without that isolation would make B depend on A. Position IDs alone are not a substitute for the mask.'
        }
      </Prose>

      <Program file="packed_requests.py" />

      <Prose>
        {
          'The scratch builder exposes tokens, offsets, row owners, positions, last rows and mask. The NumPy route constructs the same objects independently. '
        }
        <Code>{'scatter_last'}</Code>
        {
          " restores the association between sampled rows and request IDs. Reordering the packed requests changes offsets but should preserve each request's result after correct scattering. An incomplete prompt chunk cannot yet provide that request's prompt-end sample."
        }
      </Prose>

      <Prose>{"Change B's arrival, its cap and the page pool below to see when B can join."}</Prose>

      <EngineFigure id="D08" />

      <Prose>
        {
          "In the finite engine's anchor trace, A arrives at logical tick 0 and B at tick 1. A emits at ticks 0, 1 and 2. With six reserved pages available, B emits at ticks 1 and 2. With five pages, it waits and emits at ticks 3 and 4. These are scheduling iterations, not milliseconds. They establish the order of work and release, not native throughput."
        }
      </Prose>

      <Prose>
        {
          "Iteration-level membership allows a newly admitted request to join continuing requests. That is the central continuous-batching idea developed in the continuous batching lesson and in Orca's iteration scheduling. A real runner may use packed tensors, kernels and worker processes very different from this finite model. Our trace makes the ownership boundary testable without claiming to reproduce those implementations."
        }
      </Prose>

      <H2>{'5. Admission is a resource test'}</H2>

      <Prose>
        {
          'A runnable request needs state that fits. Our conservative policy reserves enough pages for the largest cached length allowed by the cap before beginning execution. Other engines grow allocations incrementally or preempt work; their policies require their own progress and recovery rules.'
        }
      </Prose>

      <Prose>
        {
          'Step through the ticks below, and change the pool and page size, to see reserved, live and slack rows.'
        }
      </Prose>

      <EngineFigure id="D09" />

      <Prose>
        {
          "With page size 2, A's maximum five cached rows need three pages. B has prompt length 4 and cap 2, also requiring at most five cached rows and three pages. A pool of five cannot reserve both jobs simultaneously. A pool of six can. The unused cell in each three-page reservation is rounding slack, not an extra prompt token."
        }
      </Prose>

      <Prose>{'If pages hold b rows, the reservation R(P, G, b), in pages, is'}</Prose>

      <div className="neural-equation">
        <MathBlock>{'R=\\left\\lceil\\frac{P+G-1}{b}\\right\\rceil.'}</MathBlock>
      </div>

      <Prose>
        {
          'The inequality used for admission is total reserved pages plus new demand no greater than the pool. It uses reservations, not just rows already written. A request that needs more pages than the entire pool is rejected under this policy; waiting cannot make it feasible.'
        }
      </Prose>

      <Prose>
        {
          'Change the fixed occupants, element size and cached rows below to see when the budget becomes infeasible.'
        }
      </Prose>

      <EngineFigure id="D10" />

      <Prose>
        {
          'Logical pages acquire a byte meaning only after the model layout is specified. For ordinary dense K/V storage, bytes per cached token on one device are '
        }
        <Code>{'2 × layers × local KV heads × head dimension × bytes per element'}</Code>
        {
          ". The factor 2 counts keys and values. The heads resident on that device matter; a global model number can overcount or undercount a shard's local budget."
        }
      </Prose>

      <Prose>
        {
          'Subtract weights, workspace and an explicit reserve from device capacity before dividing by bytes per page. Use GiB = 2³⁰ bytes when that unit is printed. A negative remainder means the proposed budget is infeasible, not negative cache capacity. Even a positive arithmetic budget does not establish that a native allocation, graph workspace and allocator fragmentation will fit.'
        }
      </Prose>

      <Program file="capacity_accounting.py" />

      <Prose>
        {''}
        <Code>{'reservation'}</Code>
        {' validates its positive integer inputs before rounding. '}
        <Code>{'device_budget'}</Code>
        {
          " returns a device-local accounting result. The finite check uses 512 bytes per page and a residual budget of 4,096 bytes, giving eight pages. These small byte counts are teaching operands, not a measurement of Pythia's server memory. A setting such as memory utilization is an engine-specific budget input, not a universal percentage of free KV safety margin."
        }
      </Prose>

      <H2>{'6. A stream crosses a byte pipe'}</H2>

      <Prose>
        {
          'An output ID, its decoded text, a Server-Sent Events (SSE) message and a network read are four different units. SSE is the text framing protocol used by this streaming endpoint. A transport may split one event across many reads or return several events in one read. A multibyte character may be split too.'
        }
      </Prose>

      <Prose>{'Move the read boundary below across the two bytes of “é”.'}</Prose>

      <EngineFigure id="D11" />

      <Prose>
        {'UTF-8 encodes “é” as the bytes '}
        <Code>{'C3 A9'}</Code>
        {
          '. If a read ends after C3, the incremental decoder holds that incomplete character. It cannot emit a valid “é” until A9 arrives. Decoding every read independently can fail even when the complete byte stream is valid.'
        }
      </Prose>

      <Prose>
        {'Next comes SSE framing. Lines beginning with '}
        <Code>{'data:'}</Code>
        {
          ' contribute text to an event. A blank line dispatches the accumulated data, joining repeated data fields with a newline. Comments beginning with '
        }
        <Code>{':'}</Code>
        {
          ' do not become data. LF, CR and CRLF line endings need to work even when CR and LF arrive in separate reads.'
        }
      </Prose>

      <Prose>
        {
          'Choose a byte stream and a read size below, then step through the reads; the second part shows a whole stream at once.'
        }
      </Prose>

      <EngineFigure id="D12" />

      <Prose>
        {
          'Only after an event is assembled do we parse its JSON. Our native adapter validates the types of '
        }
        <Code>{'stop'}</Code>
        {', '}
        <Code>{'content'}</Code>
        {
          ' and token IDs when those fields are present; the stream supervisor separately requires a terminal '
        }
        <Code>{'stop:true'}</Code>
        {' event. The literal '}
        <Code>{'[DONE]'}</Code>
        {
          ' used by some compatible interfaces is not native JSON and is refused by this adapter. An event with empty content can carry metadata without being first visible text.'
        }
      </Prose>

      <Program file="sse_records.py" />

      <Prose>
        {''}
        <Code>{'SSEDataParser'}</Code>
        {
          ' uses an incremental UTF-8 decoder, handles one leading BOM, buffers line endings and dispatches data events at blank lines. It is a teaching subset: it does not implement reconnection or EventSource event-ID behavior. It deliberately refuses invalid UTF-8 rather than using the standard browser EventSource replacement-decoding policy. An unfinished final event at EOF is discarded, not silently promoted to a complete record.'
        }
      </Prose>

      <Prose>
        {
          'The finite driver checks every two-chunk split of three literal byte streams, including non-ASCII and CRLF boundaries. It also checks explicit malformed-input and partial-EOF cases. Passing those cases establishes the declared parser contract; it does not establish every browser EventSource feature.'
        }
      </Prose>

      <Program file="stream_client.py" />

      <Prose>
        {
          'The HTTP client writes each received byte and its local elapsed time before feeding the parser. It separately stores raw SSE data, JSON records, content arrivals, nonterminal token arrays, the terminal array and EOF. One-byte reads make the framing visible but add instrumentation overhead. Their timestamps are client observations, not the physical packet-arrival times or GPU token-production clocks.'
        }
      </Prose>

      <Prose>
        {
          'The client has a five-second read timeout, a 55-second elapsed check and a two-MiB response bound; the parent imposes a 60-second wall timeout. It closes its response in cleanup and preserves partial files on failure. It does not retry a completion automatically, because a repeat could generate and bill another answer after some output had already escaped.'
        }
      </Prose>

      <H2>{'7. Cancellation frees the right things'}</H2>

      <Prose>
        {
          'Closing a client connection expresses that the client no longer wants the result. The engine still needs to observe that fact and stop at a safe point. Work already submitted to a device may not disappear instantaneously.'
        }
      </Prose>

      <Prose>{'Move the safe point below and watch the residual interval change.'}</Prose>

      <EngineFigure id="D13" />

      <Prose>
        {
          'In this constructed timeline, cancellation arrives at 0.45 seconds and the next safe point occurs at 0.50. The extra 0.05 seconds is work or delay before acknowledgement. It is not a measured cancellation latency from our four native completions. Moving the safe point changes the interval; making the delay zero removes it.'
        }
      </Prose>

      <Prose>
        {
          'The finite engine checks cancellation before admission and execution at a tick. In its cancellation case, A is canceled at tick 1 and B uses the released reservation at that same tick. Another case cancels A after it has finished; no second terminal event or release occurs. These checks concern local state transitions, not cancellation behavior of every native engine.'
        }
      </Prose>

      <Prose>
        {
          'Cancel or finish the requests below, and choose what happens to page P once nothing references it.'
        }
      </Prose>

      <EngineFigure id="D14" />

      <Prose>
        {
          "Suppose A and B share a prefix page P but have private tails. Canceling A removes A's reference and frees its private tail. P remains live for B. After B finishes, P has no active request references, but a reusable-prefix cache may keep it resident until eviction. Zero active references permits reclamation under a policy; it does not imply immediate deletion."
        }
      </Prose>

      <Prose>
        {
          'This shared-page diagram extends the ownership idea. The finite engine in this lesson reserves private logical pages and does not implement shared K/V storage. The '
        }
        <a
          href={
            '/learn/path/full-curriculum/prefix-caching-prompt-caching?module=large-language-models'
          }
        >
          {'prefix-caching lesson'}
        </a>
        {
          ' owns the actual prefix matching and lifetime implementation. Do not infer physical sharing from two requests having the same text prefix.'
        }
      </Prose>

      <span id="3-make-the-idea-precise" aria-hidden="true" />
      <span id="3-mathematical-foundation" aria-hidden="true" />
      <H2>{'8. Measure the clocks you actually see'}</H2>

      <Prose>
        {
          'Use one clock domain for a subtraction. A client arrival timestamp and an unsynchronized server timestamp cannot be subtracted just because both are labelled seconds. You can compare durations measured locally, or use an explicit synchronization method when a cross-boundary calculation requires it.'
        }
      </Prose>

      <Prose>
        {
          'TTFT means time to first token. TPOT means time per output token, commonly calculated over the gaps after that first token. When only text delivery is observable, explicitly call the first interval first-content latency and the gap statistic a content-event proxy.'
        }
      </Prose>

      <Prose>
        {
          'Add a delivery delay below, reduce the observation to one output, or lose the token correspondence.'
        }
      </Prose>

      <EngineFigure id="D15" />

      <Prose>
        {
          'For a constructed request arriving at 0, starting at 0.10 and producing output tokens at 0.30, 0.50 and 0.70 seconds, queue time is 0.10, TTFT is 0.30 and average time per output-token gap is 0.20 seconds. If the terminal event arrives at 0.80, terminal completion latency is 0.80 while last-output latency is 0.70. Name the endpoint of the measurement.'
        }
      </Prose>

      <Prose>{'For N ≥ 2 observed output-token timestamps,'}</Prose>

      <div className="neural-equation">
        <MathBlock>{'\\operatorname{TPOT}=\\frac{t_N-t_1}{N-1}.'}</MathBlock>
      </div>

      <Prose>
        {
          'For one token, this gap average is undefined. For three content events whose token correspondence is unknown, the same arithmetic is an average '
        }
        <strong>{'content-event gap'}</strong>
        {
          ', not token TPOT. Empty content does not establish client TTFT; connection EOF is not necessarily the terminal event.'
        }
      </Prose>

      <Prose>{'Tighten or relax the first-content limit below, or remove every arrival.'}</Prose>

      <EngineFigure id="D16" />

      <Prose>
        {
          'A service-level objective, or SLO, states the conditions a request should meet, such as a TTFT limit and a required quality result. Now take four offered requests over a two-second arrival window. Two complete, one of those meets all required latency and quality conditions, one request is rejected and one is canceled. Goodput is 1/2 = 0.5 good requests per second. Offered success is 1/4 = 25%. Conditional success among completed requests is 1/2 = 50%. Reporting only the last fraction would hide the failed offers.'
        }
      </Prose>

      <Prose>
        {
          'An observation cutoff may leave requests unfinished. Those requests are censored at that cutoff, not successful. A quality requirement with no quality observation is unknown, not automatically passed. For an empty offered cohort the success fraction is undefined; zero observations do not prove perfect reliability.'
        }
      </Prose>

      <Program file="request_metrics.py" />

      <Prose>
        {''}
        <Code>{'RequestTrace'}</Code>
        {' validates ordered coherent timestamps and compatible outcomes. '}
        <Code>{'request_metrics'}</Code>
        {' calculates only available quantities. '}
        <Code>{'cohort_metrics'}</Code>
        {
          ' selects arrivals in a half-open window and observes outcomes through a stated cutoff. It keeps all offers in the denominator and reports missingness. Its finite example uses the same two-second denominator as the drawing: 0.25 is the success fraction, while 0.5 has units of good requests per second.'
        }
      </Prose>

      <H2>{'9. Run one native CPU server'}</H2>

      <Prose>
        {
          'A native route starts with compatible artifacts, not an engine name. We use the existing EleutherAI Pythia-14m checkpoint at revision '
        }
        <Code>{'cf967c0a'}</Code>
        {', the llama.cpp Windows CPU release '}
        <Code>{'b11429'}</Code>
        {', and its matching source commit '}
        <Code>{'d8123504'}</Code>
        {'; the README gives both full 40-character hashes. '}
        <Code>{'model-source-report.json'}</Code>
        {' lists a SHA-256 hash for each of the six checkpoint files, and '}
        <Code>{'acquire_engine.py'}</Code>
        {' checks the published digest of the CPU archive before unpacking it.'}
      </Prose>

      <Prose>{'Highlight one toy head below to follow its rows through the permutation.'}</Prose>

      <EngineFigure id="D17" />

      <Prose>
        {
          "Pythia's six GPTNeoX blocks have hidden width 128, four attention heads and MLP width 512. Each block adds parallel pre-normalized attention and MLP branches to its residual. The checkpoint stores attention projection rows grouped by head: each head contributes its Q, K and V channels. The converter reshapes weights to "
        }
        <Code>{'[4, 3, 32, 128]'}</Code>
        {
          ' and concatenates all Q rows, then all K rows, then all V rows. The corresponding bias permutation uses '
        }
        <Code>{'[4, 3, 32]'}</Code>
        {
          ". Changing the order without changing the consumer's interpretation would mix the projections."
        }
      </Prose>

      <Prose>
        {
          'The exported rotary dimension is 0.25 × (128/4) = 8. Parallel-residual and layer-normalization metadata must also survive conversion. F16 describes the main tensor storage type; small normalization tensors may remain F32. This conversion is not low-bit quantization and does not prove that a different runtime produces bit-identical logits.'
        }
      </Prose>

      <Prose>
        {
          'The actual file contains 26 F16 tensors and 50 F32 tensors, totaling 28,155,904 tensor bytes. Its '
        }
        <Code>{'general.file_type'}</Code>
        {
          ' metadata key is absent. The native properties/models endpoints consequently report the literal string '
        }
        <Code>{'(guessed) all F32'}</Code>
        {
          ": the pinned loader guesses from the most frequent tensor type by tensor count, so the fifty smaller F32 tensors win that vote. This label is not an accurate description of every tensor's storage. The read-only GGUF inventory and converter tensor log establish the mixed storage; the requested "
        }
        <Code>{'--outtype f16'}</Code>
        {' flag alone would not have proved it.'}
      </Prose>

      <Program file="acquire_engine.py" />

      <Prose>
        {
          'Acquisition downloads the exact CPU archive and matching source archive into a new directory. It verifies the published binary digest, bounds download and extraction sizes, rejects path traversal and symlinks, and preserves partial downloads if a failure occurs. It does not execute the downloaded binary. The learner bundle contains this helper and identities, not an embedded executable or another copy of model weights.'
        }
      </Prose>

      <Program file="convert_checkpoint.py" />

      <Prose>
        {
          'Conversion verifies the existing checkpoint files and acquired Python source hashes, then invokes the matching complete converter with '
        }
        <Code>{'--outtype f16'}</Code>
        {' and offline flags. The converter depends on its neighboring '}
        <Code>{'conversion'}</Code>
        {' and '}
        <Code>{'gguf-py'}</Code>
        {
          " packages; copying only the entrypoint is insufficient. Read the dependency requirements before invoking it. Use an isolated environment rather than replacing an unrelated project's packages."
        }
      </Prose>

      <Prose>
        {"The configuration library matters as much as the checkpoint. Pythia's "}
        <Code>{'config.json'}</Code>
        {' has a top-level '}
        <Code>{'rotary_pct'}</Code>
        {' field. Transformers 5.19 normalizes the config in '}
        <Code>{'AutoConfig.to_dict()'}</Code>
        {' and moves that value into '}
        <Code>{'rope_parameters'}</Code>
        {' as '}
        <Code>{'partial_rotary_factor'}</Code>
        {
          ', while this pinned converter reads the top-level field. Under Transformers 5.19 the converter therefore stops at '
        }
        <Code>{'rotary_pct'}</Code>
        {
          ' after tensor preparation, and no valid GGUF is written. An import that succeeds is weaker evidence than a conversion that completes.'
        }
      </Prose>

      <Prose>
        {
          'The converter source recommends Transformers 4.57.6. With that version, tokenizers 0.22.2 and huggingface-hub 0.36.2 in an isolated environment, the same converter and checkpoint bytes convert successfully, and the config keeps its architectural fields. The result is a 29,929,408-byte GGUF whose full SHA-256 is in '
        }
        <Code>{'observations.json'}</Code>
        {
          ". Torch 2.14 CPU and NumPy 2.3.5 differ from the converter's full recommended requirements. A completed conversion establishes compatibility for this route only; a version number or an import check alone does not."
        }
      </Prose>

      <Program file="native_cpu_route.py" />

      <Prose>
        {'The native supervisor starts only its own process on a free loopback port. '}
        <Code>{'-ngl 0'}</Code>
        {' keeps model layers on CPU; '}
        <Code>{'-c 512'}</Code>
        {' sets the context envelope; '}
        <Code>{'-np 1'}</Code>
        {' selects one slot; '}
        <Code>{'-t 2'}</Code>
        {' and '}
        <Code>{'-tb 2'}</Code>
        {' select two generation and prompt-processing threads. '}
        <Code>{'--no-warmup'}</Code>
        {
          ' avoids an extra warmup run. These flags describe this experiment, not universally optimal settings. The supervisor records startup, waits for health, inspects properties/models, and tokenizes four fixed prompts before generation.'
        }
      </Prose>

      <Prose>
        {
          'It passes those exact token ID arrays to completion, including the special-token policy used for tokenization. Each request asks for 16 new tokens, temperature 0, only the temperature sampler, seed 0, no prompt-cache reuse, raw IDs and streaming. In the pinned implementation, nonpositive temperature keeps the highest-logit candidate and suppresses the others; the sampler chain then selects from the resulting distribution. This does not promise cross-build output identity. The documented native cap can be exceeded to finish a multibyte character, so the raw result must be kept rather than cropped to make a count assertion pass.'
        }
      </Prose>

      <Prose>
        {'Choose a saved native request below and inspect any of its seventeen events.'}
      </Prose>

      <EngineFigure id="D18" />

      <Prose>
        {'All four native requests completed. The table reports client '}
        <Code>{'perf_counter'}</Code>
        {
          " elapsed times in seconds; it does not mix them with the server's internal timing fields."
        }
      </Prose>

      <NeuralTable
        caption={'9. Run one native CPU server'}
        headers={[
          <>{'Request'}</>,
          <>{'Prompt IDs'}</>,
          <>{'Output IDs'}</>,
          <>{'SSE events'}</>,
          <>{'First nonempty content (s)'}</>,
          <>{'Terminal event (s)'}</>,
          <>{'Connection EOF (s)'}</>,
        ]}
        rows={[
          [
            <>{'A, capital sentence'}</>,
            <>{'5'}</>,
            <>{'16'}</>,
            <>{'17'}</>,
            <>{'0.068716'}</>,
            <>{'0.189938'}</>,
            <>{'0.190698'}</>,
          ],
          [
            <>{'B, colour list'}</>,
            <>{'10'}</>,
            <>{'16'}</>,
            <>{'17'}</>,
            <>{'0.084245'}</>,
            <>{'0.239314'}</>,
            <>{'0.240369'}</>,
          ],
          [
            <>{'C, Python prefix'}</>,
            <>{'10'}</>,
            <>{'16'}</>,
            <>{'17'}</>,
            <>{'0.063839'}</>,
            <>{'0.228774'}</>,
            <>{'0.229663'}</>,
          ],
          [
            <>{'D, accented sentence'}</>,
            <>{'4'}</>,
            <>{'16'}</>,
            <>{'17'}</>,
            <>{'0.078131'}</>,
            <>{'0.213309'}</>,
            <>{'0.214128'}</>,
          ],
        ]}
      />

      <Prose>
        {
          'Each request had sixteen nonterminal events carrying one ID each, followed by one terminal event with empty content and an empty token array. Thus these particular records establish a one-ID-per-nonterminal-event correspondence; the parser never assumes it for arbitrary streams. There is no cumulative terminal array to count again. Every stop reason was '
        }
        <Code>{'limit'}</Code>
        {
          ', and each server timing record reported zero reused prompt-cache tokens. Cached input lengths were 20, 25, 25 and 19, respectively—prompt length plus fifteen previously emitted inputs. The requested special-token policy inserted no additional beginning token in these actual tokenizations.'
        }
      </Prose>

      <Prose>
        {
          'The complete saved output for A begins “ the United States.” B repeats “ blue,” eight times; C returns “ b.b.b.b.b.b.b.b.”; D continues with a list of restaurants. These are actual poor continuations, not a validated factual answer, a correct function or a measured quality score. The parsed events and full strings remain available in '
        }
        <a href={'/learn/examples/inference-engines/evidence/observations.json'}>
          {'observations.json'}
        </a>
        {
          '; the response bytes beside it are as received, except that the local model path the server reported was shortened to a file name. Successful transport and token accounting do not imply useful model behavior.'
        }
      </Prose>

      <Prose>
        {
          "After the fourth request, the supervisor terminated its owned Windows process and waited for exit. The server's final exit code is 1 after that termination. It establishes that the process exited, not that the engine performed an application-level graceful shutdown. Each request ran once, so the displayed outputs were not chosen from several attempts."
        }
      </Prose>

      <Prose>
        {
          'The four source strings are a sentence completion, a colour list, a small Python function prefix and a sentence containing “café”. They are hand-written probes, not representative traffic or a quality benchmark. No conclusion about concurrency, native cancellation, GPU acceleration, prefix-hit rates or p99 latency follows from them. The server is terminated and waited for in '
        }
        <Code>{'finally'}</Code>
        {'; closing a client alone would not prove process cleanup.'}
      </Prose>

      <span id="5-production-implementation-the-engine-landscape" aria-hidden="true" />
      <H2>{'10. Six engines expose different boundaries'}</H2>

      <Prose>
        {
          'An engine choice combines model support, hardware, an interface and operational requirements. Separate the roles in the architecture from the names of particular implementations. A model-family support list does not establish every combination of backend, precision, grammar and platform.'
        }
      </Prose>

      <Prose>{'Outline one engine below; all six drawings stay visible.'}</Prose>

      <EngineFigure id="D19" />

      <Prose>
        {'The pinned '}
        <strong>{'vLLM'}</strong>
        {' architecture separates the offline '}
        <Code>{'LLM'}</Code>
        {
          ' class from the serving entrypoint. Its V1 serving description distinguishes the API process, engine core and GPU workers. The API handles input/output, the core owns scheduling and KV management, and workers perform model execution. This separation explains why an HTTP symptom and a worker computation problem may require different instrumentation. '
        }
        <a
          href={
            'https://github.com/vllm-project/vllm/blob/2ddde19e8e0ba1b9d06a3f9b6201f7fc915d27ab/docs/design/arch_overview.md'
          }
        >
          {'vLLM architecture'}
        </a>
        {'.'}
      </Prose>

      <Prose>
        {''}
        <strong>{'SGLang'}</strong>
        {' exposes chat-compatible requests and a native '}
        <Code>{'/generate'}</Code>
        {
          ' route. In the pinned request tutorial, the native streaming example carries cumulative text. To recover each new suffix, the client tracks the previous length. Treating every cumulative record as a delta would repeat already delivered text. The same HTTP content type does not select the correct response adapter for you. '
        }
        <a
          href={
            'https://github.com/sgl-project/sglang/blob/d8448d2e6212920eb816390a37e7f8b40cbf0a3a/docs/docs/basic_usage/send_request.mdx'
          }
        >
          {'SGLang request tutorial'}
        </a>
        {'.'}
      </Prose>

      <Prose>
        {
          'The drawing below shows three cumulative records from such a stream and the two ways an adapter can read them.'
        }
      </Prose>

      <EngineFigure id="D33" />

      <Prose>
        {''}
        <strong>{'TensorRT-LLM'}</strong>
        {
          ' illustrates why version-specific sources matter. At the pinned revision, its migration guide removes the TensorRT engine backend and identifies PyTorch as the sole execution backend. The current quick-start serves a checkpoint directly. An older architecture page or remembered '
        }
        <Code>{'trtllm-build'}</Code>
        {
          ' command must not override that explicit migration document. This is a dated source statement, not a claim about every release bearing the name. '
        }
        <a
          href={
            'https://github.com/NVIDIA/TensorRT-LLM/blob/ce2e2f8b7023f385711c2395ac83e046fbcbea84/docs/source/legacy/tensorrt-backend-removal.md'
          }
        >
          {'Backend migration'}
        </a>
        {', '}
        <a
          href={
            'https://github.com/NVIDIA/TensorRT-LLM/blob/ce2e2f8b7023f385711c2395ac83e046fbcbea84/docs/source/quick-start-guide.md'
          }
        >
          {'quick-start'}
        </a>
        {'.'}
      </Prose>

      <Prose>
        {''}
        <strong>{'Text Generation Inference'}</strong>
        {
          ', TGI, documents an HTTP serving stack and supported hardware/model routes. The pinned README also states maintenance mode. Maintenance changes the expectation for new development; it does not prove an existing supported model cannot run. The Docker image actually executed needs its own digest: a documentation commit and a container image are different identities. '
        }
        <a
          href={
            'https://github.com/huggingface/text-generation-inference/blob/b4adbf2f6e2e721280bd0ea5f91d70f7d033f5ed/README.md'
          }
        >
          {'TGI README'}
        </a>
        {'.'}
      </Prose>

      <Prose>
        {''}
        <strong>{'llama.cpp'}</strong>
        {
          " provides an ordinary local CPU route as well as other backends. GGUF packages tensors and metadata for its runtime. The server's native "
        }
        <Code>{'/completion'}</Code>
        {
          ' interface has explicit tokenizer, sampler and streaming controls. Our observation supports only the exact checkpoint, conversion, executable and settings in its record; a broad CPU feature statement would be weaker evidence. '
        }
        <a
          href={
            'https://github.com/ggml-org/llama.cpp/blob/d81235049384534c167caea52b85a694f6103d14/tools/server/README.md'
          }
        >
          {'Pinned server documentation'}
        </a>
        {'.'}
      </Prose>

      <Prose>
        {''}
        <strong>{'DeepSpeed-MII'}</strong>
        {
          ' distinguishes a nonpersistent Python pipeline from a persistent deployment and client. The pinned README describes DeepSpeed-FastGen technology and a supported NVIDIA/CUDA environment. Ending a one-shot process and shutting down a persistent deployment are different cleanup operations. Its ordinary recipe must use its documented response fields and deployment shutdown rather than assuming chat-completion JSON. '
        }
        <a
          href={
            'https://github.com/deepspeedai/DeepSpeed-MII/blob/8abdd987421988a9d50d8b1dfa71ca6283a30f6c/README.md'
          }
        >
          {'MII README'}
        </a>
        {'.'}
      </Prose>

      <Prose>
        {
          'Choose an evidence layer and a proposition below; each status applies to that proposition only.'
        }
      </Prose>

      <EngineFigure id="D20" />

      <Prose>
        {'Read '}
        <a href={'/learn/examples/inference-engines/engine-recipes.md'}>{'engine-recipes.md'}</a>
        {
          ' for complete ordinary launch and client examples for all six. Those optional recipes follow the pinned documentation and have no local run; only the separate controlled CPU route has local execution evidence. Each recipe explains the required environment and cleanup. GPU-oriented instructions are not silently presented as Windows CPU commands.'
        }
      </Prose>

      <Program file="engine_requirements.py" />

      <Prose>
        {
          'The evidence manifest attaches a precise proposition, source, scope and status to each claim. '
        }
        <Code>{'select_candidates'}</Code>
        {
          ' requires the conjunction of your requirements. A missing claim is unknown, while explicit incompatible evidence excludes a candidate. A source that documents streaming in general does not establish that your chosen model, precision and platform stream correctly together. The local CPU run is a separate evidence layer; the source-only evidence stays available on its own.'
        }
      </Prose>

      <span id="8-what-scales-and-what-doesn-t" aria-hidden="true" />
      <H2>{'11. Features interact through shared state'}</H2>

      <Prose>
        {
          'This deeper branch connects the preceding inference lessons. Each feature changes particular work and state. They cannot be combined safely by multiplying separate advertised speedups.'
        }
      </Prose>

      <Prose>
        {'Change one earlier ID or the adapter below to see how much of the prefix stays reusable.'}
      </Prose>

      <EngineFigure id="D21" />

      <Prose>
        {
          'A reusable prefix requires compatible model weights, tokenization, adapters, position semantics and preceding token IDs. A matching string suffix is insufficient: attention state depends on the earlier prefix. If an adapter changes, identical IDs can produce different K/V. The '
        }
        <a
          href={
            '/learn/path/full-curriculum/prefix-caching-prompt-caching?module=large-language-models'
          }
        >
          {'prefix-caching implementation'}
        </a>
        {' traces these identities and page lifetimes explicitly.'}
      </Prose>

      <EngineFigure id="D22" />

      <Prose>
        {
          'Constrained decoding changes which IDs are allowed at each grammar state. Speculative decoding proposes several IDs and verifies them against the target policy, then discards a rejected suffix. Their composition must keep the grammar state, the processed distributions and the committed cache frontier aligned. Checking the target under one grammar history while keeping draft state from another is not a valid shortcut. The '
        }
        <a
          href={
            '/learn/path/full-curriculum/structured-output-constrained-decoding-outlines-xgrammar?module=large-language-models'
          }
        >
          {'constrained-decoding lesson'}
        </a>
        {' and '}
        <a href={'/learn/path/full-curriculum/speculative-decoding?module=large-language-models'}>
          {'speculative-decoding lesson'}
        </a>
        {' own those full algorithms.'}
      </Prose>

      <Prose>{'Change how much prefill and decode work each feature keeps below.'}</Prose>

      <EngineFigure id="D23" />

      <Prose>
        {
          'For a deliberately separable timing example, suppose prefill costs 20 ms and decode costs 80 ms. Halving prefill gives 90 ms total. Halving decode gives 60 ms. Applying both assumptions gives 50 ms, a 2× total speedup. Multiplying the separately measured speedups, (100/90) × (100/60), gives only about 1.852×. Both single-feature ratios used the same 100 ms baseline and affected different portions of it.'
        }
      </Prose>

      <Prose>
        {
          'Real interactions can be less separable. A larger batch changes memory traffic and kernel shape; speculation may compute rejected positions; a prefix hit changes the mix of prefill and decode; grammar work may move between CPU and GPU. Draw the operations and state affected, then measure the combined configuration. Counting saved rows is useful evidence about work, but it is not elapsed time.'
        }
      </Prose>

      <span id="9-failure-modes-and-gotchas" aria-hidden="true" />
      <H2>{'12. Diagnose at the boundary that can explain the symptom'}</H2>

      <Prose>
        {
          'A health endpoint can answer while a model is unavailable, a request is waiting, or a stream is delayed. A successful network connection establishes only that part of the path. Diagnose by pairing a symptom with a measurement that distinguishes plausible causes.'
        }
      </Prose>

      <Prose>{'Edit one interval below while the baseline stays fixed.'}</Prose>

      <EngineFigure id="D24" />

      <Prose>
        {
          'The constructed baseline has 100 ms queue delay, 200 ms compute and 50 ms transport/delivery delay, for 350 ms total. If compute stays 200 ms but client first-content latency rises, measuring compute more precisely will not by itself locate the increase. Inspect preprocessing, queue admission and delivery/proxy intervals with compatible clocks.'
        }
      </Prose>

      <Prose>
        {
          'Repeated generated text may be a cumulative-stream adapter error (section 10), not a model repetition problem. A tokenizer mismatch changes inputs even when prompts look identical. A model load failure can come from incompatible tensor metadata. A request that never progresses may be infeasible under the admission policy rather than merely unlucky in a queue. Preserve the raw request and response before changing sampling settings.'
        }
      </Prose>

      <Prose>{'Change the pool or cancel A below, and compare the two counters.'}</Prose>

      <EngineFigure id="D25" />

      <Prose>
        {
          'A cumulative output counter grows at each emitted output; its slope over an interval is an aggregate rate. Queue occupancy rises on arrival and falls on admission or removal. Neither is a per-request latency percentile. Scraped histogram buckets estimate distributions under their bucket scheme; raw individual completion times answer a different question. Label clock origin, interval and units before interpreting a curve.'
        }
      </Prose>

      <Prose>
        {''}
        <Code>{'finite_study.py'}</Code>
        {
          ' declares 146 cases covering request validation, admission and cleanup traces, packing, every selected SSE split, metrics, source-backed eligibility and matched comparisons; the saved run passes all of them. These are correctness cases, not 146 timed engine runs. The Transformers 5.19 conversion failure in section 9 shows another boundary: valid checkpoint bytes and successful tensor preparation did not establish compatible configuration metadata.'
        }
      </Prose>

      <Program file="finite_study.py" />

      <Prose>
        {
          "The driver writes each case's operands and returned result before checking its independent expected value. A failure preserves the started case and traceback and stops the sequence. Read "
        }
        <Code>{'result.json'}</Code>
        {
          " alongside the journal to distinguish “the operation ran and disagreed” from “the operation never returned”. Repeating a test into the same output directory is refused, preventing an accidental overwrite of a previous run's result."
        }
      </Prose>

      <H2>{'13. Compare matched workloads'}</H2>

      <Prose>
        {
          'This deeper branch starts with a ledger, not a bar chart. If two runs changed their prompts, output caps or cache state, a difference in elapsed time cannot be attributed solely to the engine setting named in the chart.'
        }
      </Prose>

      <Prose>
        {'Change one control of the right-hand run below to see the comparison blocked.'}
      </Prose>

      <EngineFigure id="D26" />

      <Prose>
        {
          'Hold model and tokenizer identity, prompt IDs, requested caps, sampler and stop policy, precision, cache conditions, load schedule, quality requirement and metric definition fixed when comparing a treatment. Record the runtime configuration that intentionally differs. A text hash alone cannot detect different chat templates or special-token insertion; keep the IDs too.'
        }
      </Prose>

      <Prose>
        {
          'An open-arrival workload submits requests according to a schedule independent of completion. A closed-concurrency workload sends another job after one finishes. They put different pressure on the queue. Warming the cache in only one run or dropping failed requests before analysis also changes the comparison.'
        }
      </Prose>

      <Prose>{"Move the observation cutoff below, or remove A's quality result."}</Prose>

      <EngineFigure id="D27" />

      <Prose>
        {
          'Every offered request needs an outcome row, including rejection, cancellation, error or censoring. “Completed in both” can be a useful paired subset, but it is conditional: it may omit exactly the jobs one configuration handles poorly. Keep its count and the all-offered result alongside it.'
        }
      </Prose>

      <Prose>{'Choose one of the saved comparison cases below.'}</Prose>

      <EngineFigure id="D28" />

      <Prose>
        {
          "In the finite matched example, both records use the same controls and request identities; the independently expected mean completion-latency difference is 0.10 seconds. Changing the cache mode produces a confound rather than a performance conclusion. Removing one offered request's outcome row blocks the aggregate. These declared test values check the comparator; they are not a measured two-engine benchmark."
        }
      </Prose>

      <Program file="compare_traces.py" />

      <Prose>
        {''}
        <Code>{'validate_run'}</Code>
        {' checks the manifest and every outcome row before '}
        <Code>{'compare_runs'}</Code>
        {
          ' calculates summaries. Identity hashes make changed controls visible; they cannot guarantee that an inaccurate manifest describes reality. Preserve raw outputs, exact commands and provenance so the ledger can be audited. Four sequential native requests can illustrate that audit, but cannot establish a stable tail percentile or rank six engines.'
        }
      </Prose>

      <H2>{'14. Build a bounded service policy'}</H2>

      <Prose>
        {
          'A service must decide what happens when it cannot admit more work. An unbounded queue hides overload by turning it into growing latency and memory use. A finite waiting limit, an explicit rejection and a deadline make the behavior observable.'
        }
      </Prose>

      <Prose>{"Move B's deadline and the waiting limit below."}</Prose>

      <EngineFigure id="D29" />

      <Prose>
        {
          'Our finite engine checks deadlines at a safe point. A deadline equal to the current tick has expired: the comparison is '
        }
        <Code>{'deadline <= now'}</Code>
        {
          '. A queued expired request is removed before runner submission. Cancellation and expiry produce distinct reasons, even when both free the same reservation. The native four-request route does not test these finite policy choices.'
        }
      </Prose>

      <Prose>
        {"Change A's output cap below so that its reservation fits or exceeds the pool."}
      </Prose>

      <EngineFigure id="D30" />

      <Prose>
        {
          'If the first queued job requires seven pages and the whole pool has six, no amount of waiting can satisfy it. Reject it under the declared policy and continue scanning for a feasible two-page job. This avoids a specific progress failure without inventing preemption or spilling K/V to another device. A bounded scan and queue also need a stated fairness policy; this teaching engine demonstrates progress for the declared cases, not a universal starvation theorem.'
        }
      </Prose>

      <Prose>
        {
          'Admission, scheduling and termination are connected. Reserving growth avoids one mid-request capacity failure, but can lower utilization when many requests stop early. Incremental allocation may admit more work but needs a response when expansion fails. Choose the policy with its recovery behavior, not just the most appealing occupancy number.'
        }
      </Prose>

      <span id="7-decision-matrix" aria-hidden="true" />
      <H2>{'15. Choose from explicit constraints'}</H2>

      <Prose>
        {
          'Write the required joint route first. For example: offline Windows CPU, one supported small checkpoint, a verified conversion and an inspectable streaming endpoint. That question has a different candidate set from high-concurrency GPU serving with a particular quantization and grammar backend.'
        }
      </Prose>

      <Prose>{'Choose any number of hard requirements below, then the evidence available.'}</Prose>

      <EngineFigure id="D31" />

      <Prose>
        {
          "The pinned llama.cpp CPU route is a candidate for the first question. It is not thereby fastest or cheapest. If another engine's pinned documents do not establish the exact joint route, mark it unknown rather than globally incompatible. Seek the missing compatibility evidence or conduct a bounded test in the appropriate environment."
        }
      </Prose>

      <Prose>
        {
          'Hard constraints remove infeasible candidates; soft preferences help choose which feasible candidate to investigate. Maintenance status, operations familiarity and ecosystem integration may matter alongside latency. A weighted feature score invented without measurements would conceal these judgments rather than justify them.'
        }
      </Prose>

      <Prose>
        {
          'If no candidate satisfies every hard requirement, the correct result is an empty set with reasons. You might change a requirement, obtain better evidence or choose another deployment environment. Returning an arbitrary engine just to fill the UI would teach the wrong decision procedure.'
        }
      </Prose>

      <span id="closing-the-complete-inference-optimization-arc" aria-hidden="true" />
      <H2>{'16. Explain the single-engine boundary'}</H2>

      <Prose>
        {
          'Return to A. Its bytes became IDs, its validated job entered a queue, admission reserved state, scheduler iterations selected input rows, the runner computed scores, token selection chose IDs and commits updated the record. Streaming delivered records while terminal handling released local ownership.'
        }
      </Prose>

      <Prose>{'Follow one stage below; the whole path stays visible.'}</Prose>

      <EngineFigure id="D32" />

      <Prose>
        {
          'You should now be able to point to where a duplicated output, a leaked reservation, a wrong last-row index, an invalid UTF-8 split or a misleading latency number enters that path. Repairing each requires evidence at its own boundary. Changing an engine name or sampler temperature is not a general diagnosis.'
        }
      </Prose>

      <Prose>
        {
          'The next boundary is outside this process: routing among replicas, retries after partial output, idempotency, autoscaling and cross-device transfer. If a replica dies after delivering two chunks, the local exactly-once cleanup rule does not tell a gateway whether to replay the request or what the client should display. Continue with '
        }
        <a
          href={
            '/learn/path/full-curriculum/inference-system-architecture-end-to-end?module=large-language-models'
          }
        >
          {'Inference System Architecture'}
        </a>
        {' for that larger ownership problem.'}
      </Prose>

      <Prose>
        {
          "You are ready to continue when you can trace the five cached inputs behind A's three outputs, explain why B waits with five reserved pages, reconstruct events across arbitrary read boundaries, calculate a metric with its denominator and clock domain, and state what the native observation does—and does not—establish."
        }
      </Prose>

      <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
        <span id="11-self-check-exercises" aria-hidden="true" />
        <H2>{'Practice with changed situations'}</H2>

        <Prose>
          {
            'These tasks change operands or failure conditions. Each hint and worked solution is available immediately. First-pass learners should return to section 11 before task 11 and section 13 before task 13; the other tasks use the main route.'
          }
        </Prose>

        <section className="lesson-exercise" data-lesson-exercise="1">
          <H3>{'1. A model object is not a route'}</H3>

          <Prose>
            {'Your Python model produces text offline, but '}
            <Code>{'POST /v1/chat/completions'}</Code>
            {
              ' returns HTTP 404. Name two facts the offline result establishes and two things it does not establish. What should you inspect next?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'Separate file loading and inference from HTTP process ownership and route registration.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'The offline result shows that this process loaded a usable artifact and completed that inference call. It does not show that a server is running at the requested address or that this path is registered. Inspect the actual listening process, base URL, health response and documented route. A native '
              }
              <Code>{'/completion'}</Code>
              {' endpoint is not automatically '}
              <Code>{'/v1/chat/completions'}</Code>
              {'. Changing the sampling temperature cannot repair a missing route.'}
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="2">
          <H3>{'2. Early EOS changes live state'}</H3>

          <Prose>
            {
              'A prompt has five IDs, cap 4 and EOS as its second output. Count prompt rows, decode-forward rows, actual cached rows and maximum reserved rows. Then set the cap to 0: does our scratch engine admit it?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {'The prompt produces output one. The last output is not fed again after stopping.'}
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'There are five prompt rows and one decode-forward row, for six actual cached rows and two outputs. The cap-based bound was 5 + 4 − 1 = 8 rows. Early EOS leaves two reserved rows unused before release. Cap 0 is refused by the request contract before admission. Applying the positive-cap formula to 0 and claiming four cached rows would use it outside its domain. Native zero-cap behavior must be checked separately.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="3">
          <H3>{'3. Two late signals after a cap'}</H3>

          <Prose>
            {
              'A twelve-page pool has four free pages while request C holds three. C reaches its output cap, and the trace records '
            }
            <Code>{'emit 47'}</Code>
            {', '}
            <Code>{'release C (3 pages)'}</Code>
            {', '}
            <Code>{'finish C:limit'}</Code>
            {
              ". At the next safe point the engine sees both C's passed deadline and the client's cancellation. A faulty handler runs the full terminal path once for each late signal. How many free pages does the faulty pool report, how many should it report, and how many terminal events should C's trace contain?"
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'Count the pages each terminal path returns, and compare the total with the size of the pool.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                "The correct release takes the pool from 4 to 4 + 3 = 7 free pages. The faulty handler returns C's three pages twice more, reporting 7 + 3 + 3 = 13 free pages in a twelve-page pool, which breaks page conservation. The trace should contain exactly one terminal event, "
              }
              <Code>{'finish C:limit'}</Code>
              {
                '; the late deadline and the cancellation change nothing, although a diagnostic may note that they were ignored. The fix is to check terminal status before changing ownership, so both late signals return without releasing or emitting. This idempotent local rule does not prove exactly-once network delivery.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="4">
          <H3>{'4. Scatter the right logits'}</H3>

          <Prose>
            {
              'Pack request A of length 2 and B of length 3. A developer samples row 0 for both. Give the offsets, local positions and correct last rows. What changes if B is packed first?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>{'For each request, use the end offset minus one.'}</Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {'A then B gives offsets '}
              <Code>{'[0, 2, 5]'}</Code>
              {', positions '}
              <Code>{'[0, 1, 0, 1, 2]'}</Code>
              {' and last rows 1 and 4. B then A gives offsets '}
              <Code>{'[0, 3, 5]'}</Code>
              {', positions '}
              <Code>{'[0, 1, 2, 0, 1]'}</Code>
              {
                ' and last rows 2 for B and 4 for A. Scatter by request identity after the permutation. Row 0 conditions on only the first token of whichever request is first; it is not the complete-prompt output row for either request here.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="5">
          <H3>{'5. Reserve whole pages'}</H3>

          <Prose>
            {
              'Page size is 4 and the pool contains five pages. A has P = 5, G = 4; B has P = 4, G = 3. Can both reserve? Calculate page use, free pages and maximum-row slack.'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>{'Round each request separately before summing.'}</Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'A needs eight rows and two pages. B needs six rows and two pages. Four pages are reserved, one remains free, and the reserved capacity is 16 rows for 14 maximal live rows: two rows of slack. Rounding the combined 14 rows happens to give four pages here, but is not generally a valid substitute for separate allocations. Current live rows may be below these maxima before either job finishes.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="6">
          <H3>{'6. Repair a per-read parser'}</H3>

          <Prose>
            {
              'A client decodes each network read as UTF-8 on its own, splits the result at newlines and parses each '
            }
            <Code>{'data:'}</Code>
            {' line as JSON. The first read ends after the bytes '}
            <Code>{'E2 82'}</Code>
            {' of the three-byte euro sign “€” ('}
            <Code>{'E2 82 AC'}</Code>
            {'). The second read holds '}
            <Code>{'AC'}</Code>
            {", the rest of that event's JSON, the blank line, and a whole second event whose "}
            <Code>{'data'}</Code>
            {' is split over two '}
            <Code>{'data:'}</Code>
            {
              ' lines. Which step fails first, what should each parser stage hold after the first read, and what happens at EOF if a third event never receives its blank line?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {'There are two independent boundaries before JSON: characters and events. Repeated '}
              <Code>{'data'}</Code>
              {' fields join before parsing.'}
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {'Decoding the first read on its own fails first: '}
              <Code>{'E2 82'}</Code>
              {
                ' is an incomplete character. After the first read, a correct incremental decoder holds those two bytes and outputs nothing for them, the line buffer holds the unfinished '
              }
              <Code>{'data:'}</Code>
              {
                " line, and no event has been dispatched. The second read completes “€”, finishes the first event at its blank line and dispatches it; the second event's two "
              }
              <Code>{'data'}</Code>
              {
                ' fields are joined with a newline, and only then is the joined text parsed as one JSON value. Parsing each '
              }
              <Code>{'data:'}</Code>
              {
                " line separately would fail on half a JSON object. Under this parser's contract, the third event without a blank line is discarded at EOF rather than promoted to a record. Neither “one read equals one event” nor “one line equals one record” is valid."
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="7">
          <H3>{'7. Three requests, two shared pages'}</H3>

          <Prose>
            {
              'Requests D, E and F share prefix page P1. E and F also share the next page P2, while D continues on its own page U. After P2, E owns page V and F owns page W. Give the active reference count of P1 and P2. Then E is canceled and the engine acknowledges it; later F finishes. After each step, give both counts, the private pages that are freed and what a reusable-prefix cache may keep.'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'A request references every page on its path. Count references separately from cache residency.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                "Initially P1 has three active references (D, E, F) and P2 has two (E, F). After E's cancellation, P1 has two (D, F), P2 has one (F), and V is freed. After F finishes, P1 has one (D) and stays live for D; P2 has zero, and W is freed. P2 may now be evicted, but a reusable-prefix cache may keep it resident under its policy. U stays live until D ends. A client disconnect alone is not proof that the engine has already performed these transitions."
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="8">
          <H3>{'8. Three content events are not three known tokens'}</H3>

          <Prose>
            {
              'Arrival is 0.2 seconds; nonempty content arrives at 0.5, 0.9 and 1.0; a terminal event arrives at 1.2. Calculate client first-content latency, mean content-event gap and terminal completion latency. Is token TPOT known?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'There are two gaps between three events. Use arrival for latency but first content for the gap span.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'First-content latency is 0.5 − 0.2 = 0.3 seconds. Mean content-event gap is (1.0 − 0.5)/2 = 0.25 seconds. Terminal latency is 1.2 − 0.2 = 1.0 second. Last-content latency would be 0.8 seconds and must be named separately. Token TTFT and token TPOT are unknown without the token-to-event correspondence; one event may contain several IDs or only a fragment of visible text.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="9">
          <H3>{'9. Same model, different engine build'}</H3>

          <Prose>
            {
              'Two runs use identical GGUF bytes but different executable hashes. Both request temperature 0. Which identity is established, and which output or performance claim remains unproved?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'Deterministic selection operates on logits that another build may compute differently.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'The model artifact matches. The runtime does not: kernels, numerical behavior or defaults may differ. Neither equal generated text nor equal latency follows from temperature 0. Record executable and dependency hashes, flags, effective sampler settings, prompt IDs and outputs. A bounded comparison would be a separate experiment with its own saved results, not permission to relabel an old result as a run of the other build.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="10">
          <H3>{'10. A family name is incomplete compatibility evidence'}</H3>

          <Prose>
            {
              'A source lists your model family as supported. Your desired quantization on the chosen backend is unmentioned; a second source documents that quantization on a different family. May the requirement filter mark the joint route supported?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {'Two separate supported propositions do not necessarily prove their conjunction.'}
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'No. The required proposition is this model family with this precision on this backend. Keep it unknown until a source or bounded observation establishes the combination. Explicit evidence that the combination is unsupported would exclude it; absence alone should not be converted into a global incompatibility claim. Keep both narrower sources because they explain which pieces are known.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="11">
          <H3>{'11. Combine work savings'}</H3>

          <Prose>
            {
              'Return to section 11 first. In a new separable example, prefill takes 30 ms and decode 90 ms. A prefix change removes two thirds of prefill; a decode change removes one third of decode. Compute each individual total and the combined total. Compare combined speedup with the product of individual speedups.'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>{'Apply each reduction to its own portion of the 120 ms baseline.'}</Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'Prefix alone gives 10 + 90 = 100 ms. Decode alone gives 30 + 60 = 90 ms. Together they give 10 + 60 = 70 ms. Combined speedup is 120/70 ≈ 1.7143×. Multiplying 120/100 by 120/90 gives 1.6×, a different quantity. The separability is an assumption of this exercise; actual caching, batching and speculation may interact, so their combined latency needs measurement.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="12">
          <H3>{'12. Find a delayed boundary'}</H3>

          <Prose>
            {
              'Server compute stays at 350 ms while client first-content latency rises from 420 ms to 670 ms. A dashboard divides the two latencies and labels the model “1.6 times slower”. Explain the attribution error and propose measurements that could distinguish two other causes.'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>{'The missing time can precede or follow model work.'}</Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'The 250 ms increase lies outside the 350 ms compute interval, which did not change, so it does not support a model-slowdown claim; 670/420 ≈ 1.6 describes the whole client path. Measure admission, preprocessing and queue durations to test whether work waits longer before execution. Measure server emission and client arrival times, or local transport and proxy durations, to test delayed delivery. Use synchronized clocks for cross-process differences or compare coherent local durations. More detailed kernel timing alone cannot locate time outside the kernel.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="13">
          <H3>{'13. Restore the denominator'}</H3>

          <Prose>
            {
              'Return to section 13 first. Six requests are offered over three seconds: four complete, one is rejected and one canceled. Three meet all required SLO and quality conditions. A report says “100% success” after displaying only those three. Calculate goodput, offered success and conditional completed success.'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'The three successes appear in every numerator; the denominators answer different questions.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'Goodput is 3/3 = 1 good request per second. Offered success is 3/6 = 50%. Conditional completed success is 3/4 = 75%. The one completed failure, rejected request and canceled request do not vanish because they are inconvenient. If the observation cutoff leaves additional offered work unfinished, report censoring rather than treating it as success or excluding it silently.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="14">
          <H3>{'14. Three queued jobs and a deadline'}</H3>

          <Prose>
            {
              "An eight-page pool has three pages reserved by a running request R. The queue holds J1 (needs nine pages), J2 (needs six) and J3 (needs four), in that order. The policy cannot preempt or spill state. What should one admission scan at this tick do with each job? R and J3 both release their pages before tick 7, and J2's deadline is tick 7. What happens to J2 at tick 7?"
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'Distinguish a job that can never fit the pool from one that only waits for free pages, and remember when the deadline check runs.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                'Five pages are free. J1 needs more than the whole pool, so it can never fit: reject it explicitly instead of letting it block the queue. J2 fits the pool but not the five free pages, so it waits. J3 fits, so admit it, leaving one page free. At tick 7 all eight pages are free, but the deadline check runs before admission and '
              }
              <Code>{'deadline <= now'}</Code>
              {
                ' holds (7 ≤ 7), so J2 expires before runner submission. This progresses on these cases without claiming a universal fairness guarantee.'
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="15">
          <H3>{'15. Select a candidate, not a winner'}</H3>

          <Prose>
            {
              'Your hard requirements are R1, Linux GPU serving; R2, HTTP streaming; and R3, 4-bit weights on that backend. Hypothetical engine X documents R1 and R2 and says nothing about R3. Engine Y documents R1 and R2 and states that its backend cannot load 4-bit weights. Engine Z documents R1 and R3 and has no streaming statement. Classify each engine, give the eligible set, and say what to do next. What ranking cannot follow?'
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>{'Missing evidence and explicit incompatibility lead to different sets.'}</Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                "X is unknown because R3 has no evidence. Y is excluded because an explicit statement rules out R3. Z is unknown because R2 has no evidence. The eligible set is empty, and that empty set with its reasons is the correct result. Next, look for a pinned source on X's 4-bit support and Z's streaming, or run a bounded test of each missing proposition in the intended environment; or relax a requirement. Even if X or Z later becomes eligible, eligibility says nothing about which engine is fastest, cheapest or best in quality."
              }
            </Prose>
          </details>
        </section>

        <section className="lesson-exercise" data-lesson-exercise="16">
          <H3>{'16. A replica fails before any output'}</H3>

          <Prose>
            {
              "A client sends a request with its own idempotency key K. The gateway forwards it to replica R1, which accepts it and then dies before sending a single chunk. The gateway resends the request with key K to replica R2. Is this retry safe for the client's visible text? What can key K let the gateway or R2 decide, and what does R1's local exactly-once cleanup rule tell you about R1's work?"
            }
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              {
                'Separate what the client has already seen from what R1 may have done before it died.'
              }
            </Prose>
          </details>
          <details>
            <summary>Worked solution</summary>
            <Prose>
              {
                "No text reached the client, so a resend cannot duplicate visible output. Key K lets the gateway or R2 recognize the request as a retry: if a completed result for K was stored, it can be returned instead of generating again, and two concurrent attempts with K can be merged into one. R1's local cleanup rule tells you nothing here: R1's process died, so its terminal transitions never ran, and R1 may already have spent compute or billed tokens. The gateway needs an explicit contract for key K, covering how long results are stored, whether a retry may generate a different answer, and how the client learns that it received a retry. The next architecture lesson owns this cross-replica contract."
              }
            </Prose>
          </details>
        </section>
      </section>

      <section
        className="lesson-ending lesson-ending--further-learning"
        data-lesson-ending="further-learning"
      >
        <span id="10-primary-sources" aria-hidden="true" />
        <H2>{'Programs and further reading'}</H2>

        <Prose>
          {'The '}
          <a href={'/learn/examples/inference-engines/inference-engines-examples.zip'}>
            {'examples archive'}
          </a>
          {
            ' contains the complete files below, setup instructions, pinned source inventories and saved observations. Model weights, native binaries and the full converter repository remain separate reproducible acquisitions. Program displays present complete source, and the raw links are useful for local execution and comparison.'
          }
        </Prose>

        <NeuralTable
          caption={'Programs and further reading'}
          headers={[<>{'File'}</>, <>{'Role'}</>]}
          rows={[
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/README.md'}>
                  {''}
                  <Code>{'README.md'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Environment, exact commands, limitations and file map.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/request_contract.py'}>
                  {''}
                  <Code>{'request_contract.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Validate immutable pretokenized requests.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/engine_lifecycle.py'}>
                  {''}
                  <Code>{'engine_lifecycle.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Own admission, steps, commits and terminal release.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/packed_requests.py'}>
                  {''}
                  <Code>{'packed_requests.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Pack complete prompts, isolate attention and scatter output rows.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/capacity_accounting.py'}>
                  {''}
                  <Code>{'capacity_accounting.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Count reserved rows, pages and device-local bytes.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/sse_records.py'}>
                  {''}
                  <Code>{'sse_records.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Assemble UTF-8 and native data events.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/stream_client.py'}>
                  {''}
                  <Code>{'stream_client.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Preserve raw HTTP bytes, events and clocks.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/request_metrics.py'}>
                  {''}
                  <Code>{'request_metrics.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Calculate observable request and cohort metrics.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/engine_requirements.py'}>
                  {''}
                  <Code>{'engine_requirements.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Filter scoped evidence without inventing support.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/compare_traces.py'}>
                  {''}
                  <Code>{'compare_traces.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Guard matched comparisons and keep every offered outcome.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/acquire_engine.py'}>
                  {''}
                  <Code>{'acquire_engine.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Fetch and verify the pinned binary and complete source.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/convert_checkpoint.py'}>
                  {''}
                  <Code>{'convert_checkpoint.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Verify and convert the existing checkpoint to F16 GGUF.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/native_cpu_route.py'}>
                  {''}
                  <Code>{'native_cpu_route.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Supervise a bounded CPU server and four clients.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/finite_study.py'}>
                  {''}
                  <Code>{'finite_study.py'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Execute the declared finite correctness cases.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/engine-recipes.md'}>
                  {''}
                  <Code>{'engine-recipes.md'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Complete ordinary usage routes for six engines, with execution status.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/engine-evidence.json'}>
                  {''}
                  <Code>{'engine-evidence.json'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Exact primary sources and scoped propositions.'}</>,
            ],
            [
              <>
                {''}
                <a href={'/learn/examples/inference-engines/model-source-report.json'}>
                  {''}
                  <Code>{'model-source-report.json'}</Code>
                  {''}
                </a>
                {''}
              </>,
              <>{'Six-file checkpoint identity.'}</>,
            ],
          ]}
        />

        <Prose>
          {'For the scheduling foundations, '}
          <a href={'https://www.usenix.org/conference/osdi22/presentation/yu'}>
            {'Orca, OSDI 2022'}
          </a>
          {' develops iteration-level scheduling and selective batching. '}
          <a href={'https://arxiv.org/abs/2309.06180'}>{'PagedAttention'}</a>
          {
            ' develops block-based KV management and sharing; its experiments do not provide universal modern-engine performance ratios. '
          }
          <a href={'https://arxiv.org/abs/2312.07104'}>{'SGLang'}</a>
          {
            ' connects execution to structured language-model programs and prefix reuse. The maintained, pinned implementation sources linked in section 10 establish the specific interfaces discussed here.'
          }
        </Prose>

        <Prose>
          {'The '}
          <a
            href={
              'https://html.spec.whatwg.org/multipage/server-sent-events.html#interpreting-an-event-stream'
            }
          >
            {'WHATWG event-stream interpretation'}
          </a>
          {
            " defines the framing rules behind the parser's declared subset. Return to the local source and the saved byte streams when changing an adapter: protocol correctness is easier to check with literal records than with a model-generated paragraph alone."
          }
        </Prose>

        <Prose>
          {'For an alternate route through resource arithmetic, '}
          <a
            href={
              'https://github.com/stanford-cs336/spring2025-lectures/blob/b98b08a98d9d47a69bbdcb4e96a58aa48ee4d13b/lecture_10.py'
            }
          >
            {"Stanford CS336's inference lecture"}
          </a>
          {
            ' connects workload shape, arithmetic intensity, KV state and scheduling. Its simplified bounds should not be mistaken for measured end-to-end latency. '
          }
          <a href={'https://arxiv.org/html/2407.12391v1'}>{"Li et al.'s serving survey"}</a>
          {
            ' broadens the map to memory, scheduling, parallelism and cloud operation; its 2024 literature snapshot does not certify current API support. Use the exact implementation sources for that last step.'
          }
        </Prose>
      </section>
    </div>
  );
}
export default {
  title: 'Inference Engines & Serving',
  readTime: '75 min',
  hasIntegratedGuide: true,
  content: EngineLesson,
};
