import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Table } from '../../components/lesson-labs/gpu-computing/GpuShared.jsx';
import { CoalescingFigure, FusionFigure, HostDeviceFigure, TimingFigure } from '../../components/lesson-labs/gpu-computing/GpuFigures.jsx';
import { GpuIndexLab, GpuTrafficLab } from '../../components/lesson-labs/GpuComputingLabs.jsx';

export default {
  title: 'GPU-Accelerated Computing',
  readTime: '~45 min read + kernel workflow and practice',
  content: () => <div className="lesson-pilot gpu-lesson">
    <LessonIntro prerequisites="NumPy arrays, indexing, bytes and the PyTorch/JAX distinction between host code and array operations. No CUDA experience is assumed." exampleKind="Python + CUDA C++">
      Begin with where work and data live, then assign array elements to threads. Build a complete elementwise kernel, compare it with an ordinary array expression, and separate data movement from measured time. The programme&rsquo;s CPU path runs anywhere and checks the indexing and the values; its CUDA path needs an NVIDIA GPU and checks compilation, native parity and timing.
    </LessonIntro>
    <Prose>A sensor records millions of values. For each value x, calibrate it with a × x + b, then replace a negative result by zero. Each output depends on only one input, so many outputs can be computed at the same time. This is a promising GPU workload. But copying a tiny array to the GPU, launching work, and copying it back can take more effort than calculating it on the CPU. &ldquo;Runs on a GPU&rdquo; describes a location, not a speed result.</Prose>
    <Prose>We will carry one precise operation through the lesson: z[i] = max(0, a × x[i] + b), for a contiguous vector of finite float32 values. Think of it as calibrated, nonnegative sensor intensity or the elementwise part of a neural activation. The numerical contract stays fixed while we change who computes each element, where arrays remain, how many intermediate arrays are written, and what our timer includes.</Prose>

    <H2>1. Start with the journey of one array</H2>
    <Prose>The CPU runs the host program, and its arrays live in host RAM. A device array occupies the GPU&rsquo;s own memory. A kernel is a function launched to run as many GPU threads; launching it schedules work rather than returning every result to Python immediately. Separate three events: move input to the device, compute there, and make a result available to the host. The same Python-looking arithmetic can hide very different journeys.</Prose>
    <Prose>The drawing follows one array through five stages of elementwise work by two routes. Host RAM is the upper band, device memory the lower band with the five stages inside it, and the link between them sits in the middle. Every amber arrow is one full copy of the array across that link.</Prose>
    <figure className="gpu-figure">
      <HostDeviceFigure />
      <figcaption>The bandwidths are the model values used later in this lesson, not measurements of a particular machine: 16 GB/s for the link and 400 GB/s for device memory.</figcaption>
    </figure>
    <Prose>In the upper route every stage begins with a copy down and ends with a copy back up, so five stages cost 10 crossings of the link. In the lower route the array crosses once on the way in; stage 1 hands its result to stage 2 inside device memory, and so on, and only stage 5&rsquo;s result crosses back: 2 crossings. The stages compute the same values in both routes. Only where the intermediate arrays live has changed, and the link is far slower than device memory.</Prose>
    <Prose>So when several transformations can run on the device, transfer the input once, keep intermediate arrays there, and bring back only the result you need. Keeping an array on the GPU is not free, though: device capacity is limited, and a live reference or memory pool can keep an allocation reserved. Inspect live tensors and reserved pool memory separately before concluding that a cache is a leak.</Prose>
    <Prose>The ordinary CuPy route is intentionally familiar: <code>device = cp.asarray(host)</code>, then <code>result = cp.maximum(a * device + b, 0)</code>, then <code>host_result = cp.asnumpy(result)</code>. The middle expression is array computation; the two conversions are the two crossings of the lower route. NumPy remains a useful CPU reference. For a PyTorch model, keep parameters, buffers and compatible inputs on the same device and use its tensor operations so the autograd graph stays intact. A raw CUDA function is not automatically a differentiable PyTorch operation.</Prose>

    <H2>2. Give every output exactly one writer</H2>
    <Prose>A serial loop owns indices 0 through N−1 in order. To distribute it, give each GPU thread a starting index. Threads are arranged in blocks; blocks form the launch grid. For a one-dimensional launch, <code>first = block_index × threads_per_block + thread_index</code>. Two blocks of four threads give starting indices 0–7. These are logical identities, not a promise that hardware executes block 0 before block 1.</Prose>
    <Prose>There may be more elements than launched threads. Let each thread return for another index separated by the total thread count: <code>i = first, first + stride, first + 2×stride, …</code>, with <code>stride = blocks × threads_per_block</code>, and stop as soon as <code>i</code> reaches N. For N = 19 and eight threads, thread 2 visits 2, 10 and 18. Thread 7 visits 7 and 15, then stops because 23 is outside the array.</Prose>
    <Prose>The drawing puts the launch grid on top: the blocks, and inside them the global thread numbers. Below it the array&rsquo;s indices are folded into rows as wide as the whole grid, one row per pass of the loop, so every index sits directly under the thread that writes it. Which thread writes each index, and what stops the threads at the end?</Prose>
    <GpuIndexLab />
    <Prose>At the starting setting, 19 = 2 × 8 + 3. Threads 0–2 make three passes and threads 3–7 make two; the dashed cells 19–23 are where the next index would have been, and the condition <code>i &lt; N</code> stops each thread there. Set N to 6: threads 6 and 7 start past the end and write nothing, so the bound check is what keeps them from writing outside the array. Set 3 blocks of 4 threads and N = 24: every thread writes exactly two elements.</Prose>
    <Prose>Why is this safe? Every nonnegative index has one quotient and one remainder when divided by the stride. In the drawing the remainder is the column, which names exactly one starting thread, and the quotient is the row, that thread&rsquo;s pass. No element is omitted, and no two threads write the same output. That proof depends on each output using only its own input. Replacing <code>out[i] = …</code> by <code>out[0] += …</code> creates competing updates and needs a reduction or synchronization strategy.</Prose>
    <H3>How the logical threads meet the hardware</H3>
    <Prose>On NVIDIA GPUs, threads are scheduled in groups of 32 called warps, and the hardware fetches global memory in 32-byte sectors, each holding eight float32 values. The drawing follows the first eight threads of one warp reading a strip of 32 float32 values, first contiguously and then with a stride of 4.</Prose>
    <figure className="gpu-figure">
      <CoalescingFigure />
      <figcaption>Drawn for threads 0–7. For the whole warp of 32 threads, contiguous reads touch 4 sectors, 128 bytes, all of them used; reads with a stride of 4 touch 16 sectors, fetching 512 bytes to use 128.</figcaption>
    </figure>
    <Prose>In the upper panel the eight neighbouring threads read eight neighbouring values, which share one sector, so one fetch serves all of them. In the lower panel each thread&rsquo;s value lands in a different place, the eight reads touch four sectors, and three quarters of the fetched bytes are never used. The arithmetic is identical; the memory traffic is four times larger. The grid-stride loop has the good pattern: within one pass, consecutive threads read consecutive indices, a row of the lab&rsquo;s drawing. The lab&rsquo;s blocks are tiny so that every index fits in the drawing; the programme in section 3 launches blocks of 256 threads, a multiple of the warp size.</Prose>
    <Prose>A block can coordinate using shared memory and block barriers. A normal block barrier does not synchronize every block in the grid. Our elementwise kernel needs neither shared memory nor a barrier because there are no cross-thread dependencies. More threads, a larger block or a higher occupancy number is not automatically faster: register use, shared memory, latency, memory traffic and available parallel work interact. Profile the actual workload before tuning launch geometry.</Prose>

    <H2>3. Implement the kernel without hiding its contract</H2>
    <Prose>The complete program below includes the CUDA C++ source, a CPU traversal of exactly the same index rule, the ordinary NumPy/CuPy expression, tail-size checks and two different timing boundaries. The CPU path is runnable without CuPy. It verifies index coverage and numerical reference behavior; it cannot verify CUDA compilation, device races, driver compatibility or GPU timing.</Prose>
    <RemoteCodeBlock source="/learn-code/gpu-accelerated-computing/gpu_affine_relu.py" filename="gpu_affine_relu.py" title="Complete grid-stride kernel, reference comparison and explicit timing boundaries" />
    <Prose><code>__global__</code> marks the device entry point. Each thread computes a starting index and a grid stride, then writes its assigned elements. The cast to an unsigned 64-bit index happens before multiplying the launch dimensions. Input and output pointers refer to distinct contiguous float32 buffers, and a and b are passed as float32 scalars. <code>np.uint64(x.size)</code> matches the kernel&rsquo;s size argument. A mismatched scalar type or an arbitrary strided view is not repaired by a raw pointer API.</Prose>
    <Prose>The CUDA source keeps the intermediate multiplication/addition in the thread rather than writing temporary vectors to device memory. Its total element work is O(N), with one input read and one output write per element and constant per-thread state. Output storage is O(N). This is an efficient scoped kernel, not a replacement for tuned matrix multiplication, a general activation implementation or a proof of optimal performance on every GPU.</Prose>
    <Prose>The CPU traversal checks sizes including zero, one, partial blocks and repeated grid-stride visits. The CUDA branch tests positive sizes; it checks six sizes including 65,537, which requires grid-stride reuse with the selected grid cap. CuPy <code>RawKernel</code> compiles on the first invocation and caches compiled work. GPU floating-point contraction can fuse multiply-add and change rounding, so parity uses a stated tolerance rather than demanding bitwise equality with a two-operation NumPy expression. The example excludes nonfinite input semantics.</Prose>
    <CodeBlock language="bash" filename="run_gpu_affine_relu.sh">{[
      'python -m pip install numpy',
      'python gpu_affine_relu.py',
      '# After configuring a compatible CUDA driver and CuPy installation:',
      'python gpu_affine_relu.py --cuda --size 1000000 --repeats 20',
    ].join('\n')}</CodeBlock>
    <Prose>Run with Python 3.12.8 and NumPy 2.4.4 on a CPU, the CPU path passes all 36 index and NumPy cases and reports <code>&quot;cuda_executed&quot;: false</code>. The <code>--cuda</code> path is for a machine with an NVIDIA GPU, a compatible driver and CuPy; this page shows no GPU timing, because those numbers belong to your device. Use CuPy&rsquo;s current installation guide to choose a package matching your CUDA environment, and avoid installing several competing CuPy distributions into the same environment. Record the emitted device, runtime, CuPy version, dtype, size, repetitions and timing boundary when you run it.</Prose>

    <H2>4. Distinguish residency from fusion</H2>
    <Prose>Keeping arrays on the device removes repeated host transfers. Fusion removes intermediate device traffic and launches. They solve different problems. The drawing shows one stage of the operation inside device memory, computed by three kernels and by one fused kernel.</Prose>
    <figure className="gpu-figure">
      <FusionFigure />
      <figcaption>Each violet arrow reads or writes one full vector in device memory; t₁ and t₂ are the intermediate vectors.</figcaption>
    </figure>
    <Prose>In the upper panel the multiply kernel reads x and writes t₁, the add kernel reads t₁ and writes t₂, and the maximum kernel reads t₂ and writes z: three reads and three writes of a full vector. In the lower panel one fused kernel reads x once, keeps a × x + b inside the thread and writes z once. Both compute the same mathematical output, with a third of the device traffic and a third of the launches.</Prose>
    <Prose>The lab adds both levers up for one million float32 values with fixed model values: a 16 GB/s link, 400 GB/s device memory and 10 μs per launch. The upper bar is always the worst case, copying around every stage with three kernels each; the lower bar is your setting, on the same scale. Which change removes which cost?</Prose>
    <GpuTrafficLab />
    <Prose>For one million float32 elements, one vector occupies four million bytes. At the starting setting of five stages, keeping the stages resident moves 8 MB across the link, where copying around every stage moves 40 MB. One fused kernel per stage accounts for 40 MB of device reads and writes, where three kernels per stage account for 120 MB. So the resident fused case costs 500 + 100 + 50 = 650 μs and the baseline 2,500 + 300 + 150 = 2,950 μs. Switch to copying each stage and only the amber segment grows; switch to three kernels and only the violet and grey segments grow. Set one stage, and the residency choice stops mattering, because even the resident route copies in once and out once.</Prose>
    <Prose>These are logical traffic counts under the stated model, not measured bus transactions or a promise that every high-level expression has exactly this execution plan. The bandwidths and launch cost are invented modelling parameters. They help locate a possible bottleneck; they are not a hardware benchmark, a strict performance bound, or a measured speedup. The programme below reproduces the accounting.</Prose>
    <RemoteCodeBlock source="/learn-code/gpu-accelerated-computing/gpu_workload_accounting.py" filename="gpu_workload_accounting.py" title="Reproducible byte and launch accounting for the live model" />
    <Prose>Why can the model fail as a timer? Real execution includes compute, caches, context initialization, allocator behavior, contention, clocks and sometimes overlap. A compiler may fuse the high-level expression already. The repeated stages may admit further fusion or an algebraic reformulation. Conversely, one very large fused kernel can consume more registers or reduce parallelism. Count first, measure next, then inspect why the measurement differs.</Prose>
    <H3>Arithmetic intensity explains a different limit</H3>
    <Prose>Arithmetic intensity is useful work per byte moved at a chosen memory boundary. This elementwise operation does little arithmetic for each input/output pair, so memory movement can matter strongly. A tiled matrix product reuses values for many multiply-adds and can become compute-limited instead. A simplified roofline compares compute capacity with bandwidth × arithmetic intensity; the smaller ceiling constrains attainable throughput under that model. Specify which operations and memory level you count. The later GPU profiling lesson develops this analysis; the traffic lab does not model compute at all.</Prose>

    <H2>5. Measure completion, not just submission</H2>
    <Prose>If a host clock stops immediately after a kernel call, it may mostly measure how quickly Python submitted work. The drawing puts the host and the GPU on two timelines: the launch call only places the kernel in the GPU&rsquo;s stream and returns, and the kernel runs later.</Prose>
    <figure className="gpu-figure">
      <TimingFigure />
      <figcaption>White ticks are CUDA events recorded in the stream before and after the kernel. The dashed host bar is time spent waiting in synchronize.</figcaption>
    </figure>
    <Prose>A host timer stopped right after the launch covers only the short submission bar, however long the kernel takes. A CUDA event recorded before and after work in the same stream measures the device timeline between them, once the end event has completed. A synchronized wall clock around transfers and computation answers a different question: how long until the host has the usable result?</Prose>
    <Table caption="Name the boundary before comparing numbers" headings={['Measurement', 'Included here', 'Separate concern']} rows={[
      ['Resident raw-kernel events', 'Work enqueued between CUDA events; preallocated input/output', 'Host copies, first compilation and cold context are excluded.'],
      ['Resident CuPy expression events', 'The expression on device arrays, including its actual enqueued operations', 'Different allocation/launch behavior may affect this path.'],
      ['Synchronized end-to-end wall interval', 'Host-to-device copy, output allocation, kernel, device-to-host copy and host work inside interval', 'Warm context and allocator are used; this is not cold-start latency.'],
    ]} />
    <Prose>The program warms both paths, records repeated samples and reports median, minimum and maximum instead of one flattering result. Warm-up deliberately excludes compilation and initialization from steady-state timing; measure them separately when startup matters. Compare outputs before speed. Match input size, layout, dtype, stream and output requirements. For a deployment decision, also compare a competent CPU implementation with the same end-to-end contract rather than a slow Python scalar loop.</Prose>
    <Prose>Streams are ordered queues of device work. Independent queues can permit overlap, but correct overlap requires dependencies and buffer lifetimes to be explicit. Pinned host memory and asynchronous transfers can help in suitable pipelines; adding a nonblocking flag alone does not guarantee overlap. Reusing a host buffer before an asynchronous copy has consumed it, or reading a result before completion, can corrupt the interpretation. Start with the synchronized correct path, then use profiling and events to justify a more concurrent one.</Prose>

    <H2>6. Choose the right level of the ecosystem</H2>
    <Prose>Most research code should not begin by writing a raw kernel. Begin with a correct array or framework expression; inspect whether copying, layout, input loading or a small repeated operation is actually expensive. Use specialized libraries for established heavy operations. Write a custom kernel when the operation&rsquo;s contract is clear and the measured gap is worth the maintenance, portability and testing cost.</Prose>
    <Table caption="Choose a tool by the work it owns" headings={['Level', 'Useful starting point', 'Control you still need']} rows={[
      ['Array computations', 'CuPy, or existing PyTorch/JAX tensor operations', 'Residency, dtype, layout, asynchronous timing and semantic parity.'],
      ['Standard dense/structured primitives', 'CUDA libraries such as cuBLAS, cuDNN and cuFFT', 'Shapes, algorithm/workspace choices and numerical modes through the calling API.'],
      ['Tabular pipelines', 'GPU dataframe/analytics tools where operations and data fit', 'Conversion cost, supported operations, memory capacity and CPU fallback boundaries.'],
      ['Custom elementwise operation', 'CuPy ElementwiseKernel/fusion, a compiler, or a scoped RawKernel', 'Indexing, tails, strides, output ownership and a verified fallback.'],
      ['Custom cooperative algorithm', 'CUDA C++ or a suitable kernel DSL such as Triton', 'Synchronization, memory hierarchy, resource use and hardware-specific review.'],
    ]} />
    <Prose>Two useful applications illustrate why this judgment matters. A camera pipeline can keep calibration, filtering and later inference on device, avoiding an intermediate image round trip. A scientific parameter sweep can batch many independent evaluations, exposing parallel work that a sequence of tiny Python calls hides. In both cases the application structure may matter more than changing one arithmetic instruction.</Prose>
    <Prose>Lower precision is another change of contract, not a free speed switch. Float16, bfloat16, float32 and tensor-core modes differ in representable range, precision and available operations. Reductions can also change with accumulation order. Check tolerances against the scientific quantity you care about, not just whether the program runs. Multiple GPUs add communication and synchronization; they do not automatically make a small single-device workload efficient.</Prose>

    <H2>7. Diagnose before optimizing</H2>
    <Table caption="A symptom should lead to a discriminating check" headings={['Symptom', 'First check', 'Possible response']} rows={[
      ['GPU path loses on small arrays', 'Synchronized end-to-end timing versus resident timing', 'Batch useful work or keep the CPU route.'],
      ['Unexpected copies or stalls', 'Conversions, scalar reads, logging and profiler timeline', 'Keep work resident and move only needed summaries.'],
      ['Wrong tail values', 'Sizes just below/above a block multiple; writer coverage', 'Repair bounds or grid-stride indexing before tuning.'],
      ['Wrong values on transposed inputs', 'Actual strides and raw-kernel assumptions', 'Use an explicit contiguous copy or implement stride-aware indexing.'],
      ['Memory access error', 'CUDA error checks and Compute Sanitizer on the smallest failing case', 'Find invalid addresses; do not mask the failure with a CPU fallback.'],
      ['High device memory use', 'Live arrays, intermediates and allocator pool reservation', 'Reduce lifetimes/working set; distinguish reserved from live allocations.'],
    ]} />
    <Prose>Nsight Systems helps inspect the overall CPU/copy/kernel timeline; Nsight Compute examines selected kernel behavior in more detail. Instrument a stable, representative workload and keep its inputs and correctness check fixed. Instrumentation itself has overhead, so a profiler trace and a production latency benchmark are related evidence with different purposes.</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>8. Practice: explain the work and the boundary</H2>
      <div className="lesson-exercise gpu-practice" data-lesson-exercise="">
        <H3>1. Find the writer</H3><Prose>A grid-stride launch has 3 blocks of 8 threads and processes N = 62 elements. Which block and thread write index 41, and on which pass? Which indices does global thread 20 write? How many threads write three elements?</Prose>
        <details><summary>Hint</summary><Prose>Divide an index by the stride, the total number of threads. The remainder is the global thread and the quotient counts the passes before this one. Then split the global thread into a block and a thread within it.</Prose></details>
        <details><summary>Solution</summary><Prose>The stride is 3 × 8 = 24. 41 = 1 × 24 + 17, so global thread 17 writes it on its second pass; 17 = 2 × 8 + 1, so that is block 2, thread 1. Global thread 20 writes 20 and 44; its next index, 68, fails the bound i &lt; 62. 62 = 2 × 24 + 14, so threads 0–13 write three elements each and the other 10 threads write two: 14 × 3 + 10 × 2 = 62.</Prose></details>
      </div>
      <div className="lesson-exercise gpu-practice" data-lesson-exercise="">
        <H3>2. Separate two optimizations</H3><Prose>A preprocessing chain has seven stages on 3.5 million float32 values. Each stage needs four elementwise kernels, and fusion can merge them only into two per stage, each still reading and writing one full vector. On this machine the link carries 25 GB/s, device memory 500 GB/s, and each launch costs 8 μs. Under the lesson&rsquo;s model, compare copying around every stage with four kernels against resident arrays with two kernels: host traffic, kernel count, device traffic and modelled time. Which of the two changes saves more here?</Prose>
        <details><summary>Hint</summary><Prose>Find the size of one vector first. Bytes divided by (GB/s × 1000) gives microseconds. Then change one lever at a time.</Prose></details>
        <details><summary>Solution</summary><Prose>One vector is 14 MB. Copying around every stage moves 2 × 7 × 14 = 196 MB over the link and launches 28 kernels, which read and write 2 × 28 × 14 = 784 MB of device memory: 7,840 + 1,568 + 224 = 9,632 μs. Resident arrays move 28 MB, and two kernels per stage make 14 launches and 392 MB of device traffic: 1,120 + 784 + 112 = 2,016 μs. One lever at a time: residency alone gives 2,912 μs, a saving of 6,720 μs; fusion alone gives 8,736 μs, a saving of 896 μs. Here the link dominates, so residency matters far more, but neither modelled saving is a measured speedup.</Prose></details>
      </div>
      <div className="lesson-exercise gpu-practice" data-lesson-exercise="">
        <H3>3. Repair a misleading benchmark</H3><Prose>A CPU timer surrounds a single first-ever kernel launch and reports a time without waiting. What must change before comparing it with NumPy?</Prose>
        <details><summary>Hint</summary><Prose>Separate startup, submission, completion and transfer boundaries.</Prose></details>
        <details><summary>Solution</summary><Prose>Check parity, warm or separately report context/compilation, and use CUDA events for resident work or synchronization for an end-to-end wall interval. Repeat samples; match dtype/layout/outputs. Include transfers if the application starts and ends with host data. State hardware and versions.</Prose></details>
      </div>
      <div className="lesson-exercise gpu-practice" data-lesson-exercise="">
        <H3>4. Extend the kernel responsibly</H3><Prose>Implement a finite float32 clamp z = min(upper, max(lower, a × x + b)). Add scalar validation, CPU reference checks and tail/large-size native comparisons. Keep lower and upper distinct from the input range.</Prose>
        <details><summary>Hint</summary><Prose>Require lower ≤ upper. Include values below, inside and above the bounds, and exact endpoints.</Prose></details>
        <details><summary>Acceptance criteria</summary><Prose>Every output has one writer, endpoints follow the declared rule, and CPU/native comparisons use justified tolerances. The report distinguishes CPU indexing checks from actual CUDA execution. A performance comparison uses the same clamp expression and synchronized boundary; no hardware means no claimed GPU speed result.</Prose></details>
      </div>
    </section>
    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
      <H2>9. Keep the boundaries explicit</H2>
      <Prose>You can now distribute a scalar operation, inspect its indexing proof, compare a custom kernel with an ordinary array path, and distinguish data traffic from measured time. Next, <a href="/learn/path/full-curriculum/vector-databases?module=core-frameworks">Vector Databases</a> considers how to search large collections of representations. Later in this module, <a href="/learn/path/full-curriculum/tensor-shapes-autograd-graphs-device-boundaries?module=core-frameworks">Tensor Shapes, Autograd Graphs &amp; Device Boundaries</a> makes another set of invisible contracts visible: which axis means what, which values share memory, and which operations still connect a loss to its parameters. For deeper hardware work, continue later into the GPU Engineering module&rsquo;s CUDA programming, memory coalescing, profiling and kernel DSL topics.</Prose>
    </section>
    <Sources alternatives={<ul>
      <li><a href="https://developer.nvidia.com/blog/cuda-pro-tip-write-flexible-kernels-grid-stride-loops/">Mark Harris: grid-stride loops</a> — an NVIDIA article with complete loop examples; compare its SAXPY loop with our fused activation after section 2. The indexing idea remains useful despite the article&rsquo;s older publication date.</li>
      <li><a href="https://docs.cupy.dev/en/stable/user_guide/kernel.html">CuPy user-defined kernels</a> — worked examples of elementwise, reduction and raw kernels; choose how much indexing/control your operation needs.</li>
      <li><a href="https://docs.pytorch.org/tutorials/intermediate/pinmem_nonblock.html">PyTorch pinned memory and nonblocking transfers tutorial</a> — detailed experiments on transfer behavior and correctness; useful after the synchronized baseline, not a reason to add flags blindly.</li>
    </ul>}>
      <li><a href="https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/">CUDA C++ Best Practices Guide</a> — profiling, memory transfers, coalesced access in 32-byte segments and performance tradeoffs.</li>
      <li><a href="https://docs.cupy.dev/en/stable/reference/generated/cupy.RawKernel.html">CuPy RawKernel contract</a> — launch arguments, compilation and responsibility for strides; <a href="https://docs.cupy.dev/en/stable/install.html">installation guide</a> — compatible package/runtime setup.</li>
      <li><a href="https://docs.cupy.dev/en/stable/user_guide/performance.html">CuPy performance guidance</a> — asynchronous timing, events, warm-up and caching.</li>
      <li><a href="https://docs.nvidia.com/compute-sanitizer/ComputeSanitizer/index.html">Compute Sanitizer</a> and <a href="https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html">Nsight Compute profiling guide</a> — native error diagnosis and performance evidence.</li>
    </Sources>
  </div>,
};
