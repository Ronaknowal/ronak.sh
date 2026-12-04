import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Table } from '../../components/lesson-labs/exact-resume/ErShared.jsx';
import { CheckpointBundleFigure, LoopBoundaryFigure, SeedTapeFigure } from '../../components/lesson-labs/exact-resume/ErFigures.jsx';
import { PrefetchResumeLab, ResumeStateLab } from '../../components/lesson-labs/ExactResumeLabs.jsx';

const exactResumeOutput = `{
  "torch": "2.6.0+cu124",
  "device": "cpu",
  "dtype": "float64",
  "interrupt_after_update": 5,
  "compared_next_updates": 7,
  "complete_resume_max_parameter_error": 0.0,
  "next_ids": [
    0,
    2
  ],
  "next_loss": 0.10143319831458573,
  "omissions": {
    "optimizer": {
      "first_different_update": 6,
      "final_max_parameter_error": 0.06926160998836778
    },
    "scheduler": {
      "first_different_update": 7,
      "final_max_parameter_error": 0.014550294638617844
    },
    "loader": {
      "first_different_update": 6,
      "final_max_parameter_error": 0.018572100307176362
    },
    "rng": {
      "first_different_update": 6,
      "final_max_parameter_error": 0.02888659439739999
    }
  },
  "scalar_model": {
    "checkpoint": {
      "w": 1.5148435588798672,
      "v": -25.46026929210828,
      "cursor": 3,
      "rng": 2630631676,
      "clock": 3
    },
    "baseline": [
      {
        "row": 1,
        "loss": 0.35359917414168895,
        "w": 1.736062871259191,
        "v": -22.121931237932383,
        "lr": 0.01,
        "noise": 0.085396291827783
      },
      {
        "row": 2,
        "loss": 0.4496229762791493,
        "w": 1.9406321883434394,
        "v": -20.456931708424847,
        "lr": 0.01,
        "noise": -0.09013176495209337
      },
      {
        "row": 0,
        "loss": 0.0030985131005567576,
        "w": 2.103444414670537,
        "v": -16.281222632709788,
        "lr": 0.01,
        "noise": 0.07115671136416495
      },
      {
        "row": 3,
        "loss": 0.0631175027626451,
        "w": 2.161512783385755,
        "v": -11.613673743043575,
        "lr": 0.005,
        "noise": -0.02780296877026558
      },
      {
        "row": 1,
        "loss": 0.008428212483016383,
        "w": 2.2067271766320724,
        "v": -9.042878649263454,
        "lr": 0.005,
        "noise": -0.0893787317443639
      },
      {
        "row": 2,
        "loss": 0.09239253196726875,
        "w": 2.2366360614645053,
        "v": -5.981776966486562,
        "lr": 0.005,
        "noise": -0.08624319275841118
      }
    ],
    "resumed": [
      {
        "row": 1,
        "loss": 0.35359917414168895,
        "w": 1.736062871259191,
        "v": -22.121931237932383,
        "lr": 0.01,
        "noise": 0.085396291827783
      },
      {
        "row": 2,
        "loss": 0.4496229762791493,
        "w": 1.9406321883434394,
        "v": -20.456931708424847,
        "lr": 0.01,
        "noise": -0.09013176495209337
      },
      {
        "row": 0,
        "loss": 0.0030985131005567576,
        "w": 2.103444414670537,
        "v": -16.281222632709788,
        "lr": 0.01,
        "noise": 0.07115671136416495
      },
      {
        "row": 3,
        "loss": 0.0631175027626451,
        "w": 2.161512783385755,
        "v": -11.613673743043575,
        "lr": 0.005,
        "noise": -0.02780296877026558
      },
      {
        "row": 1,
        "loss": 0.008428212483016383,
        "w": 2.2067271766320724,
        "v": -9.042878649263454,
        "lr": 0.005,
        "noise": -0.0893787317443639
      },
      {
        "row": 2,
        "loss": 0.09239253196726875,
        "w": 2.2366360614645053,
        "v": -5.981776966486562,
        "lr": 0.005,
        "noise": -0.08624319275841118
      }
    ]
  }
}`;

export default {
  title: 'Dataset Loaders, Checkpoints & Exact Resume Contracts',
  readTime: '~45 min read + restart experiments',
  content: () => <div className="lesson-pilot er-lesson">
    <LessonIntro prerequisites="Mini-batches, Training Loops & Gradient Accumulation; Data Processing & Loading; Testing, Debugging & Dependency Management. We refresh momentum and random-stream state." exampleKind="Python · PyTorch · TorchData">Treat a checkpoint as a snapshot of a state machine. First trace a single weight, then a prefetched data queue, then a stochastic PyTorch training run. The programs compare interrupted and uninterrupted continuations rather than checking only that a checkpoint file opens. All constructed data here test state contracts, not predictive accuracy.</LessonIntro>
    <Prose>Your training process stops after update 5. You reload its saved weights and start training again. The loss looks reasonable, so the restart appears correct. Yet the next batch is different, momentum has vanished, dropout draws another mask, and the learning-rate clock restarted. You continued training a model, but you did not continue the same experiment.</Prose>
    <Prose><strong>Exact resume</strong> means a stated continuation matches a stated uninterrupted reference under a defined environment and equality criterion. It is stronger than loading a model for inference and narrower than a promise of identical behaviour on every machine. The useful question is: which mutable state determines the next observable step?</Prose>

    <H2>1. Define what has to remain the same</H2>
    <Table caption="Three different restart promises" headings={['Promise', 'Required evidence', 'What it does not establish']} rows={[
      ['Inference reload', 'Same permitted inputs give matching outputs in the intended evaluation mode', 'Optimizer memory, next training batch or random draws.'],
      ['Statistical reproducibility', 'Repeated runs under a documented procedure support comparable conclusions', 'Bitwise identity of every intermediate tensor.'],
      ['Exact continuation', 'Specified next batch IDs, losses, optimizer state and parameters match a stopped reference', 'Portability across releases, devices, worker layouts or changed datasets.'],
    ]} />
    <Prose>Choose the equality rule before measuring. Integer IDs and counters normally match exactly. Floating-point tensors may require bitwise equality in one deterministic environment or a justified tolerance for a different comparison. A tolerance is not permission to ignore a different data order. Record the runtime, device, dtype, kernels and relevant determinism settings with the experiment.</Prose>
    <Prose>The <a href="/learn/topic/mini-batches-training-loops-gradient-accumulation">mini-batch lesson</a> separated examples, gradients and optimizer updates. The <a href="/learn/topic/data-processing-loading">data-loading lesson</a> implemented sampling, padding, shuffle buffers and worker ownership. We reuse those contracts. This lesson adds the mutable state that carries them across a restart, and a test showing that restoration reproduces the next computation.</Prose>

    <H2>2. A weight is only one part of the state</H2>
    <Prose>For one weight w and one row (x, y), half-squared loss gives the gradient g = (wx − y)x. Momentum keeps a velocity v: first v ← μv + g, then w ← w − ηv. Two runs with the same w but different v take different next steps on the same data. A learning-rate scheduler adds its own clock, a random transform or dropout adds a position in a random stream, and a loader adds the next unconsumed record.</Prose>
    <Prose>The drawing collects those pieces into one checkpoint taken after update k. Each piece has an arrow to the part of update k + 1 that it decides.</Prose>
    <figure className="er-figure">
      <CheckpointBundleFigure />
      <figcaption>Colours follow the roles used throughout the lesson: the weight is amber, the optimizer's momentum violet, the loader's records cyan, and clocks and counters neutral. The dashed last box is checked, not restored.</figcaption>
    </figure>
    <Prose>Read the pieces from the top. The model's weights and persistent buffers decide the prediction for the next batch. The optimizer's momentum and step counts decide, together with the fresh gradient, how far and in which direction w moves. The scheduler's clock counts completed updates and decides η. Each random generator's position decides which noise value or dropout mask comes next. The loader's permutation, cursor and epoch decide which rows arrive. The loop counter names the next update. The dashed box is different in kind: the schema version, data hash and configuration are compared with the running program before anything loads, and a mismatch stops the restart instead of silently reusing an old cursor on changed data.</Prose>
    <Prose>A small scalar model makes every piece a single number, so you can remove one and watch the effect. It has four rows with IDs 0–3, inputs x = 1, 2, 3, 4 and targets y = 2x, visited in the fixed repeating order 2, 0, 3, 1. A small, fully inspectable generator adds noise between −0.1 and 0.1 to each input; the target stays twice the noise-free input. The learning rate starts at 0.02 and halves after every three completed updates. The checkpoint holds w, v, the cursor, the generator state and the scheduler clock, and restarting without one of them resets it to its value at the start of training. This is plain arithmetic in the browser, not a neural framework.</Prose>
    <Prose>The question for the lab: if a restart loses one piece of state, at which update does it first stop matching the run that never stopped?</Prose>
    <ResumeStateLab />
    <Prose>At the default stop after update 3 with μ = 0.8, the checkpoint holds w ≈ 1.5148 and v ≈ −25.4603. Restoring everything gives the same update 4 weight on both lines of every cell, 1.7361, and the dashed resumed line lies on the solid one. Choose Momentum v: the resumed run starts from v = 0, so its first step is the bare gradient step and update 4's weight is 1.5324 instead of 1.7361. Cursor, Generator and Clock each change update 4 as well, through the row, the noise and η respectively.</Prose>
    <Prose>Some omissions hide in special cases. With μ = 0 a lost momentum buffer has no influence, because v ← 0·v + g ignores it. Stop after update 4 and restart without the cursor: the order repeats every four rows, so a cursor reset to 0 happens to choose the same rows. Stop after update 1 or 2 and restart without the clock: η is 0.02 either way until the saved clock reaches 3, so the first difference waits until update 4. A good restart test needs cases where the missing state matters, and it compares the first mismatching value rather than a final loss.</Prose>

    <H3>A seed starts a stream; a state resumes it</H3>
    <Prose>The scalar model's generator is a stream of draws, and the lab's checkpoint stores its position as one integer. What does seeding the generator again do, compared with restoring that integer? The drawing shows the stream as a tape of draws with a read head.</Prose>
    <figure className="er-figure">
      <SeedTapeFigure />
      <figcaption>Grey cells are draws already used. The white triangle and outline mark the draw the head reads next. Blue dashed cells are draws a reseeded restart reads a second time.</figcaption>
    </figure>
    <Prose>Updates 1–3 used draws 1–3, so the head waits before draw 4. Seeding with 7 again moves the head back to the start: update 4 receives draw 1's noise, −0.052, updates 5 and 6 reuse draws 2 and 3, and every later update receives the draw the uninterrupted run used three updates before it. Restoring the saved state 2630631676 puts the head exactly where it was, so update 4 receives draw 4's noise, +0.085, as the run that never stopped did. A seed names the start of a stream; a state names a position in it.</Prose>
    <Prose>So save each generator's current state, or define stateless randomness as a function of stable identities such as (sample ID, epoch, transform seed). Keep loader and model generators separate so that iterator setup does not unexpectedly consume the model's dropout stream. Python's random module, NumPy generators, and PyTorch's CPU and CUDA generators are all distinct streams. Save every one the program actually uses, including each explicitly created generator. The tensor program in section 5 uses PyTorch's CPU generator and a separate loader generator, and nothing else; a pipeline that also uses NumPy or CUDA randomness must extend its checkpoint.</Prose>

    <H2>3. Choose a checkpoint boundary with no ambiguous work</H2>
    <Prose>A checkpoint captures the state at one instant, but one update passes through six steps and the gradient buffer fills and empties along the way. At which instant does the snapshot need nothing beyond the pieces in section 2? The drawing shows one update as a loop, with the gradient buffer <code>.grad</code> beside each step.</Prose>
    <figure className="er-figure">
      <LoopBoundaryFigure />
      <figcaption>An orange square means <code>.grad</code> holds gradients after that step; a dashed square means it is empty. The amber diamond is the safe checkpoint; the blue rings A and B are unsafe points.</figcaption>
    </figure>
    <Prose>Follow the arrows down. Fetch takes the next row IDs from the loader, the forward pass computes the loss, and backward fills <code>.grad</code>. <code>optimizer.step()</code> moves w and v, <code>scheduler.step()</code> advances the clock, and <code>zero_grad()</code> empties the buffer. The arrow from <code>zero_grad()</code> back to fetch carries the safe mark. At that instant every consumed batch has affected the parameters exactly once, no partial gradient is pending and the next update has not started. The counter means “updates already completed”; the next update is counter + 1.</Prose>
    <Prose>Point A sits on the dashed loop used by gradient accumulation, where several micro-batches run backward before one optimizer step. A snapshot there must also hold the partial gradient sums, the target count used for the loss denominator and the position in the group. Point B sits between the two step calls: w and v have moved but η has not, so a restart must know which calls already ran. The section 5 program calls <code>scheduler.step()</code> after <code>optimizer.step()</code> and snapshots only at the safe mark.</Prose>
    <Prose>Saving at a complete-update boundary avoids those extra contracts. It may lose some recent work after a crash, but recovery replays it from a consistent snapshot. A checkpoint interval is an operational cost and recovery decision, not a reason to save an internally inconsistent state.</Prose>
    <H3>Snapshots must own their tensors</H3>
    <Prose>A state dictionary can contain references to live model or optimizer storage. Holding it in memory while training continues can mutate the supposed snapshot. Serialize it at the safe boundary, or deep-copy it before storing or branching an experiment. The section 5 comparison deep-copies snapshots and restored branches so that one branch cannot change another branch's momentum tensors.</Prose>
    <Prose>For a local file, write a complete temporary file in the destination directory and replace the published checkpoint only after serialization finishes. Same-filesystem replacement avoids exposing a partially written file in the ordinary process flow. It does not by itself guarantee crash durability, remote-object-store atomicity or a consistent multi-rank snapshot. Those require the relevant storage or distributed protocol, checksums and recovery tests.</Prose>

    <H2>4. Prefetch creates two different cursors</H2>
    <Prose>A loader worker may fetch records ahead of the model. The <strong>issued cursor</strong> marks work handed out by the loader; the <strong>committed cursor</strong> marks records already incorporated into completed updates. The records between them sit in a pending queue. Saving only the issued cursor and discarding the queue silently skips data after a restart.</Prose>
    <Prose>The lab draws twelve records, IDs 0–11, arriving in batches of two, with both cursors on the one stream. Which records does each restart strategy skip, read twice or hand over intact?</Prose>
    <PrefetchResumeLab />
    <Prose>At the default, three updates have committed IDs 0–5 and two prefetched batches hold 6–9, so the issued cursor is 10. Restarting at 10 without the queue skips 6–9, drawn in blue: their effect is missing from the saved model and they never return this epoch. Restarting from the committed cursor reads 6–9 again, outlined in white. That matches the uninterrupted run only if the source and every transform give the same records on the second read, which a row offset alone does not guarantee once augmentation draws random numbers. Saving the queue is the third valid route, provided its contents and order are restored. Set the prefetched batches to 0 and the two cursors coincide, so every strategy agrees.</Prose>
    <Prose>Real loaders also have worker-local generators, sampler state, in-flight tasks, shuffle buffers and persistent process state. For an iterable source, a cursor might be a shard plus an offset rather than an integer row. External streams may need acknowledgments or transactional offsets. “Seek to the same row” is insufficient if a decoder or randomized transform consumes different state along the way.</Prose>
    <H3>Reconfiguration changes the promise</H3>
    <Prose>Changing worker count, distributed world size, sharding or batch size can alter ownership and order. Some libraries support particular elastic transitions, but that is an explicit feature to verify, not an automatic consequence of a <code>state_dict</code> method. An epoch-boundary restart may be an acceptable weaker contract; label it clearly instead of calling it exact mid-epoch continuation.</Prose>

    <H2>5. Implement a resumable iterator and a complete training snapshot</H2>
    <Prose>The program's batcher stores an O(N) permutation, a cursor, an epoch number and its generator's state. It returns the final short batch rather than dropping it. Once the cursor reaches N, the next call draws the following epoch's permutation from the restored generator. That generator state matters even when the rest of the current epoch matches: otherwise the next epoch can diverge.</Prose>
    <Prose>The complete program trains a tiny float64 CPU network with dropout, momentum SGD and a step scheduler for twelve updates. It separately recreates the first five updates, saves through a local temporary checkpoint, restores, and compares the next seven. It then restarts four more times, each time leaving out one piece of state. Constructed regression rows keep this a bounded state experiment, not a claim about generalization.</Prose>
    <CodeBlock language="bash" filename="run_exact_resume.sh">{'python -m pip install torch==2.6.0\npython exact_resume.py'}</CodeBlock>
    <RemoteCodeBlock source="/learn-code/dataset-loaders-checkpoints-exact-resume-contracts/exact_resume.py" filename="exact_resume.py" title="Iterator state, complete checkpoint and omission experiments" />
    <Prose><code>next_ids</code> returns the next unconsumed slice and advances the cursor. Because snapshots happen only after the update succeeds, that cursor agrees with committed work. If an update raises, do not publish the advanced loader state with the old model state; restart from the last consistent checkpoint. The checkpoint also carries a schema version, a data hash and the configuration, and <code>restore</code> refuses a mismatch, which is the dashed contract box of section 2.</Prose>
    <Prose>Restore in a deliberate order: construct the model, optimizer, scheduler and loader; load their state; restore random state last; then enter the saved training mode and continue. Constructors may draw random numbers, so restoring the generator before construction would consume the restored stream too early. Construct the scheduler before loading the optimizer state, then restore both; this keeps scheduler construction from overwriting a restored learning rate.</Prose>
    <Prose>With Python 3.12.8 and PyTorch 2.6.0 (its CUDA 12.4 build, with every tensor on the CPU), the program printed:</Prose>
    <CodeBlock language="output" filename="exact_resume-output.txt">{exactResumeOutput}</CodeBlock>
    <Prose>Every assertion passed, so the seven resumed updates matched the uninterrupted run exactly, in IDs, losses, learning rates and every parameter; the reported maximum parameter error of 0.0 is that exact match. The first resumed batch holds IDs [0, 2] with loss 0.10143319831458573. Leaving out the optimizer, loader or generator state first changed update 6, the first resumed update. Leaving out the scheduler first changed update 7: update 6 still used the saved current rate, which lives in the optimizer's parameter group, but the following schedule transition was wrong. The assertions compare whole traces instead of a rounded final metric.</Prose>
    <Prose>The same program on PyTorch 2.14.0 (CPU build) gave the same IDs and the same first differing updates, but next loss 0.1142057191623769. Releases may generate different random numbers for initialization and dropout, so the values differ between environments, while within each one the interrupted and uninterrupted runs match exactly. That is the scope of an exact-resume claim: one stated environment.</Prose>
    <Prose>The <code>scalar_trace</code> function at the bottom is the arithmetic of the section 2 lab, and its <code>scalar_model</code> output above is the lab's default state: checkpoint w 1.5148435588798672 and next weight 1.736062871259191. Its small linear-congruential generator is fully inspectable and supports exact state copying; it is not a recommended scientific generator. The tensor experiment separately uses PyTorch's own generators and dropout.</Prose>

    <H2>6. Use a stateful library loader for its supported contract</H2>
    <Prose>TorchData's <code>StatefulDataLoader</code> adds <code>state_dict</code> and <code>load_state_dict</code> to the ordinary data-loader workflow. It can coordinate sampler and worker state, but custom datasets and samplers need to expose their own state. Its worker aggregation is not a cross-rank checkpoint coordinator. Use the configurations it documents instead of serializing arbitrary live multiprocessing objects yourself.</Prose>
    <Prose>The program shuffles seventeen integer records in batches of three, so duplicates and skips would be visible. After two batches it saves the loader state, consumes the reference tail, recreates the same loader and restores. The Windows main guard prevents worker processes from recursively running the experiment.</Prose>
    <CodeBlock language="bash" filename="run_stateful_loader.sh">{'python -m pip install torch==2.14.0 torchdata==0.11.0\npython stateful_loader_resume.py --workers 0\npython stateful_loader_resume.py --workers 2'}</CodeBlock>
    <RemoteCodeBlock source="/learn-code/dataset-loaders-checkpoints-exact-resume-contracts/stateful_loader_resume.py" filename="stateful_loader_resume.py" title="Restore a real stateful loader's ordered tail" />
    <Prose>With TorchData 0.11.0 and PyTorch 2.14.0 on a CPU, both the zero-worker and two-worker runs restored their own ordered tails exactly. At zero workers the tail was [13, 10, 12], [1, 7, 14], [8, 9, 6], [16, 2]; at two workers it was [0, 9, 13], [6, 5, 14], [1, 4, 2], [7, 3]. Together with each run's prefix, all seventeen IDs appeared once. The two sequences differ: each comparison kept its worker count fixed, and the same seed alone did not make the two configurations interchangeable. This deterministic map-style test does not cover random-transform state, an iterable remote stream, a changed worker count on restoration or multiple distributed ranks.</Prose>
    <Prose>In a full training application, put this loader's state into the same consistent checkpoint as the model, optimizer, schedule and generators. A library method reduces implementation work; it does not decide when the snapshot is logically consistent. Check how creating an iterator affects random state, and restore any independent augmentation generators through the dataset's documented contract.</Prose>

    <H2>7. Extend the state inventory as the experiment grows</H2>
    <Table caption="Each added feature, and the continuation state it brings" headings={['Feature', 'State or boundary to account for']} rows={[
      ['Adam or momentum', 'Moments, step counts and parameter groups, not only model tensors.'],
      ['Batch normalization', 'Persistent running statistics and mode, alongside trainable parameters.'],
      ['Mixed precision', 'Gradient scaler state and the policy for skipped updates and the scheduler.'],
      ['Gradient accumulation', 'Prefer completed-group boundaries; otherwise persist partial gradients and denominators.'],
      ['Early stopping and best-model selection', 'Best metric, patience, selected checkpoint identity and evaluation schedule.'],
      ['Randomized streaming transform', 'Source position, buffer, transform generator or a stateless seed contract.'],
      ['Distributed or sharded training', 'Rank-local generator and data state, partition metadata and a coordinated snapshot protocol.'],
    ]} />
    <Prose>Exact floating-point continuation can fail across hardware, library releases or nondeterministic kernels even when the logical state is complete, as section 5 showed for two PyTorch releases. PyTorch documents these limits. Deterministic algorithms can help expose unsupported operations, with possible performance costs; they do not make every cross-platform comparison identical. Treat “same statistical conclusion” and “same tensor bits” as separate research questions.</Prose>
    <Prose>A practical application is a controlled optimizer ablation: fork one checkpoint, change only the intended setting and compare. If the branches accidentally share optimizer tensors or one branch resets its data stream, the supposed single-variable experiment is confounded. Another is preemptible training: recovery should repeat at most the documented uncheckpointed work, not skip invisible prefetched examples.</Prose>

    <section className="lesson-ending lesson-ending--practice er-practice" data-lesson-ending="practice"><H2>8. Practice: try to break the restart contract</H2>
      <div className="lesson-exercise" data-lesson-exercise=""><H3>1. Same weights, different next step</H3><Prose>Both runs have w = 1, g = 2, η = 0.1 and μ = 0.9. One has v = 0; the other has v = 3. Calculate the next weights.</Prose><details><summary>Hint</summary><Prose>Update the velocity first, then the weight.</Prose></details><details><summary>Solution</summary><Prose>The velocities become 0.9 · 0 + 2 = 2 and 0.9 · 3 + 2 = 4.7. The weights become 1 − 0.1 · 2 = 0.8 and 1 − 0.1 · 4.7 = 0.53. Saving w alone cannot distinguish the two valid training states.</Prose></details></div>
      <div className="lesson-exercise" data-lesson-exercise=""><H3>2. Restore a shuffled shard stream</H3><Prose>A streaming reader takes records from shards A, B and C in that order, 100 records each, and feeds a shuffle buffer with four slots. At each step the buffer's generator picks a slot, the record in that slot is emitted, and the next record read from the source refills the slot. At the checkpoint the reader is at shard B, offset 40 (records B0–B39 have been read), the buffer holds B37, A92, B39, B12 in slot order, and every record emitted so far has been committed. (a) A restart saves only (shard B, offset 40) and begins with an empty buffer. Which records are never trained on this epoch? (b) List every piece of state the checkpoint needs so that the next emitted record, and every later one, match the uninterrupted run.</Prose><details><summary>Hint</summary><Prose>Every record the reader has taken from a shard is in one of three places: emitted and committed, waiting in the buffer, or not yet read.</Prose></details><details><summary>Solution</summary><Prose>(a) B37, A92, B39 and B12. They were read from the source but neither emitted nor saved, and the restart reads on from B40, so these four are skipped this epoch. (b) The reader position (shard B, offset 40) and the epoch's shard order; the buffer contents in slot order, since the generator picks a slot index and a different arrangement emits a different record; the buffer generator's state; the epoch number; and any transform generator if records are augmented. With only the position and the generator state, the next emission picks a slot of a different buffer.</Prose></details></div>
      <div className="lesson-exercise" data-lesson-exercise=""><H3>3. Find the shortest test across an epoch boundary</H3><Prose>The section 5 batcher serves 5 rows in batches of 2, so each epoch ends with a single-row batch. With PyTorch 2.6.0 on the CPU, its generator seeded with 17 produced epoch 0's order [4, 2, 0, 3, 1], and its next draw produces epoch 1's order [0, 2, 1, 4, 3]. Training stops after update 2. Restart A restores the permutation, the cursor and the generator state. Restart B restores the permutation and the cursor, then calls <code>manual_seed(17)</code> on the generator. (a) Which batches do A and B give for updates 3 and 4? (b) How many resumed updates must a test compare to tell A from B? (c) After which update could training stop so that comparing a single resumed update already separates them?</Prose><details><summary>Hint</summary><Prose>Work out the cursor after update 2, then ask which batch is the first one drawn from the generator rather than from the stored permutation.</Prose></details><details><summary>Solution</summary><Prose>(a) After update 2 the cursor is 4, so update 3 takes the stored permutation's last row: [1] for both. Update 4 starts epoch 1. A's generator continues its stream and gives [0, 2, 1, 4, 3], so A's batch is [0, 2]. B's generator is back at the seed, so its first draw repeats epoch 0's order and B's batch is [4, 2]. (b) Two: a test that compares only update 3 passes both restarts. (c) After update 3, when the cursor is 5 and the epoch is exhausted: the very next update draws epoch 1's permutation, so update 4 alone separates A from B.</Prose></details></div>
      <div className="lesson-exercise" data-lesson-exercise=""><H3>4. Add a dedicated augmentation generator</H3><Prose>Give the tensor program a separate generator that adds small random noise to each batch's inputs. Extend the checkpoint and compare complete and omitted-generator restarts. Also change the dataset hash and confirm restoration rejects it.</Prose><details><summary>Acceptance criteria</summary><Prose>The complete run reproduces augmented inputs as well as IDs and updates. The omitted-generator case diverges on an example with nonzero augmentation; all comparisons use independent tensor storage. A schema or data mismatch fails before training continues. Report the tested environment and do not extrapolate to GPU or different worker counts.</Prose></details><details><summary>Hint</summary><Prose>The generator is one more piece of state with its own owner. It needs a seed in <code>initialize</code>, an entry in <code>snapshot</code>, a restore step in <code>restore</code>, and an omission case so the comparison can show it matters. Put the augmented inputs into the trace, or the comparison cannot see them.</Prose></details><details><summary>Worked outline</summary><ol className="er-steps"><li>In <code>initialize</code>, create an augmentation generator seeded with 29 as a fifth part, and unpack five parts wherever the program unpacks them.</li><li>In <code>updates</code>, add the noise below to the batch inputs, use those inputs in the loss, and put them into each trace entry.</li><li>In <code>snapshot</code>, store the generator&rsquo;s state. In <code>restore</code>, set it back unless it is the omitted piece, before the PyTorch generator is restored last.</li><li>Add that omission to the omission loop. The existing changed-hash test already checks rejection.</li></ol><CodeBlock language="python" filename="augment_lines.py">{'augment = torch.Generator().manual_seed(29)\n'
        + 'noise = torch.randn(len(ids), 2, generator=augment, dtype=torch.float64)\n'
        + 'inputs = X[ids] + .01 * noise\n'
        + 'state["augment_rng"] = augment.get_state()\n'
        + 'augment.set_state(state["augment_rng"])'}</CodeBlock><Prose>With Python 3.12.8 and PyTorch 2.6.0 this version still matched the uninterrupted run exactly, and the omitted augmentation generator first changed update 6, the first resumed update, because that batch already draws its noise from the reset generator.</Prose></details></div>
    </section>
    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>9. A module exit criterion</H2><Prose>You can now explain which state determines the next step, implement an inspectable iterator, use a supported stateful loader and demonstrate a controlled restart. Carry this contract into distributed training and long-running research projects. The framework module ends with a stronger habit: verify the experiment's behaviour, not merely that its API calls succeed.</Prose></section>
    <Sources alternatives={<ul><li><a href="https://meta-pytorch.org/data/main/stateful_dataloader_tutorial.html">TorchData stateful-loader tutorial</a> — work through a custom sampler and worker-aware dataset after the deterministic program.</li><li><a href="https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html">PyTorch saving/loading tutorial</a> — compare inference-only and general-training checkpoints; it also discusses state-dictionary copying.</li></ul>}>
      <li><a href="https://meta-pytorch.org/data/main/torchdata.stateful_dataloader.html">StatefulDataLoader reference</a> — supported state methods, worker snapshot behaviour and configuration boundaries; the section 6 results come from TorchData 0.11.0.</li>
      <li><a href="https://docs.pytorch.org/docs/2.9/notes/randomness.html">PyTorch reproducibility notes</a> — cross-release and cross-platform limits, and independent random generators.</li>
      <li><a href="https://docs.pytorch.org/docs/stable/generated/torch.optim.Optimizer.load_state_dict.html">Optimizer state restoration</a> — how saved state maps onto parameter groups, and why the scheduler is constructed before the optimizer state loads.</li>
    </Sources>
  </div>,
};
