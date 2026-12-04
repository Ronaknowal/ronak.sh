import { Prose, H2, H3, CodeBlock } from "../../components/content";
import {
  LessonIntro,
  Sources,
} from "../../components/lesson-labs/LessonElements.jsx";
import RemoteCodeBlock from "../../components/content/RemoteCodeBlock.jsx";
import { Table } from "../../components/lesson-labs/tensor-reading-flow/TensorShared.jsx";
import {
  AffineTensorFigure,
  PullbackFigure,
  StorageGraphFigure,
  DeviceDtypeFigure,
  TensorBroadcastLab,
  TensorBoundaryLab,
} from "../../components/lesson-labs/TensorBoundaryLabs.jsx";

/* The two output blocks are the verbatim stdout of local runs with Python 3.12.8,
   NumPy 2.4.4 and PyTorch 2.6.0+cu124 on a machine with an NVIDIA CUDA GPU. */

export default {
  title: "Tensor Shapes, Autograd Graphs & Device Boundaries",
  readTime: "~45 min read + diagnostic programs and practice",
  content: () => (
    <div className="lesson-pilot tb-lesson">
      <LessonIntro
        prerequisites="NumPy broadcasting, matrix multiplication, a scalar loss and the chain rule. The PyTorch and Backpropagation lessons cover the tensor API and a complete autodiff engine."
        exampleKind="NumPy + PyTorch"
      >
        Follow a batch from named axes to a scalar loss and back to its
        parameters. Then separate three questions often confused in debugging:
        are values numerically equal, do they share storage, and can gradients
        cross the operation? Two investigations expose silent broadcasting and
        deliberate graph boundaries. Complete programs compare manual gradients
        with PyTorch and audit the memory, dtype and device contracts.
      </LessonIntro>
      <Prose>
        Your code runs, the loss is finite, and the optimizer takes steps. Yet
        each prediction is being compared with every target in the batch instead
        of its own target. The array operation is legal; the experiment is
        wrong. In another program the forward values look identical after a
        small refactor, but a parameter stops receiving gradients. These bugs
        live in contracts that numbers alone do not reveal.
      </Prose>
      <Prose>
        A tensor carries values plus a shape, element type, device and memory
        layout. During differentiation it may also connect to the operations
        that created it. We will inspect those contracts separately, then
        combine them in a small complete training loop. The aim is to explain
        why a particular loss updates particular parameters, and to keep that
        meaning intact when code is reshaped, copied or moved.
      </Prose>

      <H2>1. Name the axes before changing the shape</H2>
      <Prose>
        Suppose each row describes one sensor observation with F measured
        features, and the model returns O calibrated outputs. A batch contains B
        observations. Write X[B,F], W[F,O], b[O] and target Y[B,O]. The product
        XW sums over features, giving one vector of O outputs for each
        observation. Adding b reuses the same output bias for every row. The
        drawing shows these grids to scale for B = 3, F = 2 and O = 2.
      </Prose>
      <figure className="tb-figure" data-figure="tensor-affine-grids">
        <AffineTensorFigure />
        <figcaption>
          Row 2 of X meets column 1 of W across the shared F axis to make one
          cell of Ŷ: matrix multiplication contracts F and keeps B and O. The
          single row of b is reused down the batch; its dashed copies are not
          stored. Row 2 of Ŷ is then compared with row 2 of Y, the same
          observation, and the residual grid R is reduced to one number by
          summing R² and dividing by 2 × B × O.
        </figcaption>
      </figure>
      <Prose>
        A shape is a count of positions on each axis; an axis meaning is your
        modeling decision. Two arrays of shape [32,32] can represent
        observation × feature or query × key. Their shapes match while their
        meanings differ. Keep names next to equations and assert the intended
        shape at boundaries such as a model output and its target. Library
        dimension compatibility is a useful check, but it cannot infer your
        experimental pairing.
      </Prose>
      <Table
        caption="Choose the operation by its semantic effect"
        headings={["Operation", "What changes", "Question to ask"]}
        rows={[
          [
            "unsqueeze / squeeze(dim)",
            "Insert or remove a length-one axis",
            "Am I expressing an output axis, or accidentally removing the batch axis when B = 1?",
          ],
          [
            "transpose / permute",
            "Reorder existing axes",
            "Where did the feature, sequence and batch axes go?",
          ],
          [
            "reshape",
            "Regroup elements into a compatible shape, with a view or copy as needed",
            "Does regrouping keep together the values that belong together?",
          ],
          [
            "stack",
            "Create an extra axis from equal-shaped tensors",
            "What does the stacked index identify?",
          ],
          [
            "concatenate",
            "Join along an existing axis",
            "Are the other axes compatible and still semantically aligned?",
          ],
        ]}
      />
      <Prose>
        A permutation and a reshape solve different problems. Converting
        [batch,time,feature] to [time,batch,feature] requires an axis
        permutation; merely requesting the latter shape reinterprets the element
        sequence and can mix observations. After a permutation, storage may be
        noncontiguous. <code>reshape</code> may make a copy, while{" "}
        <code>view</code> requires a compatible layout. The{" "}
        <a href="/learn/path/full-curriculum/pytorch?module=core-frameworks">
          PyTorch lesson
        </a>{" "}
        shows strides and transposed aliases in its storage investigation; here
        we use that distinction to protect the learning computation.
      </Prose>

      <H2>2. Broadcasting can silently change the question</H2>
      <Prose>
        Broadcasting aligns dimensions from the right. Equal lengths align; a
        length-one dimension can be reused across the other length; missing
        leading dimensions behave like length one. This is exactly what makes
        bias [O] work with predictions [B,O]. It also makes predictions [B,1]
        subtract legally from targets [B], producing a [B,B] result: every
        prediction is compared with every target.
      </Prose>
      <Prose>
        The investigation keeps the predictions at p = [1,3] with shape [2,1]
        and lets you move the two targets. It draws the paired subtraction,
        the shape alignment that turns [2,1] and [2] into [2,2], and the
        stretched cross subtraction. When you move one target, which gradients
        change?
      </Prose>
      <TensorBroadcastLab />
      <Prose>
        With predictions [1,3] and paired targets [2,4], the correct residual
        column is [−1,−1]. Half the mean squared residual is 0.5. If targets
        lose their output axis, the residual matrix becomes [[−1, −3], [1, −1]],
        giving loss 1.5. Each row now measures one prediction against both
        targets. The optimizer is solving a different objective, even though
        both losses are scalar and differentiable.
      </Prose>
      <Prose>
        The gradients reveal the consequence. For the correct pairing, the
        derivative with respect to each prediction is [−0.5,−0.5]. For the
        cross-comparison it is [−1,0]: prediction 3 is already at the mean of
        targets 2 and 4, so that incorrect objective gives it no local push.
        Changing the second target affects only the second paired gradient, but
        affects both cross-comparison gradients. That is an observable test of
        which observation depends on which target.
      </Prose>
      <Prose>
        A batch of one hides this bug because [1,1] and [1] broadcast to the
        intended one comparison. Test a batch of one to catch accidental axis
        removal, and a batch with distinct targets to catch accidental
        cross-pairing. Use <code>target[:, None]</code> when the target contract
        is a vector that needs one output axis; use a strict shape check when
        the caller should already pass [B,O]. Do not reshape blindly to silence
        a warning.
      </Prose>

      <H2>3. Reduce the loss deliberately, then reverse each operation</H2>
      <Prose>
        Let R = XW + b − Y, and use L = ½ mean(R²) over all B × O entries. The
        incoming derivative at every residual is its own value divided by B × O.
        Name that matrix G = R/(B × O). Once that scaling is explicit, the
        remaining gradients follow the operations that produced R, and each
        gradient comes back in the shape of the tensor it belongs to.
      </Prose>
      <figure className="tb-figure" data-figure="tensor-pullback-shapes">
        <PullbackFigure />
        <figcaption>
          G [B,O] travels back along three routes. Multiplying by Wᵀ gives a
          [B,F] grid, the shape of X; multiplying Xᵀ by G gives [F,O], the shape
          of W; summing G down the batch axis gives one row [O], the shape of b.
        </figcaption>
      </figure>
      <Table
        caption="The pullback keeps each parameter’s shape"
        headings={["Quantity", "Gradient", "Why that axis operation appears"]}
        rows={[
          [
            "X [B,F]",
            "G @ W.T → [B,F]",
            "Each feature contributes to each output through its weight.",
          ],
          [
            "W [F,O]",
            "X.T @ G → [F,O]",
            "The same weight contributed across all batch rows; sum their contributions.",
          ],
          [
            "b [O]",
            "G.sum(axis=0) → [O]",
            "Broadcasting reused one bias across B rows; reverse it by adding the B uses.",
          ],
        ]}
      />
      <Prose>
        Bias broadcasting is like using the same dial in several calculations.
        Turning that dial affects all of them, so its derivative is the sum of
        those effects. You do not average a second time when undoing
        broadcasting: the mean-loss factor is already inside G. The complete
        autodiff engine in{" "}
        <a href="/learn/topic/backpropagation-automatic-differentiation">
          Backpropagation &amp; Automatic Differentiation
        </a>{" "}
        implements this generally through{" "}
        <a href="/learn-assets/backpropagation/teaching-autodiff.py">
          <code>reduce_to_shape</code>
        </a>
        , which sums added axes and expanded singleton dimensions. Here the
        three pullbacks are written out by hand instead.
      </Prose>
      <Prose>
        Changing a reduction changes the objective scale. A sum loss scales with
        how many entries contributed; a mean over all outputs averages across
        B × O. A masked sequence loss might divide by the number of valid tokens
        rather than padded length or number of sequences. First declare the
        observation unit, mask and denominator; then derive its gradient. When
        weights, missing values or variable lengths enter, a convenient{" "}
        <code>mean()</code> may stop matching the scientific question.
      </Prose>
      <RemoteCodeBlock
        source="/learn-code/tensor-shapes-autograd-graphs-device-boundaries/tensor_shape_gradients.py"
        filename="tensor_shape_gradients.py"
        title="Explicit affine pullbacks, broadcasting counterexample and matched training loop"
      />
      <Prose>
        <code>affine_gradients</code> applies the local derivative formulas and
        checks the shapes; NumPy carries out the matrix and elementwise
        operations. It computes forward residuals once and uses matrix products
        plus one reduction, avoiding loops over examples or an explicit giant
        Jacobian. For B rows, F features and O outputs, the matrix work is
        O(BFO); the derivative arrays have the same shapes as X, W and b. The
        program compares every manual gradient with PyTorch on a two-output
        example with B = 3 and F = 2, the sizes drawn above.
      </Prose>
      <Prose>
        The ordinary route uses <code>nn.Linear</code> and SGD. Its weight is
        stored as [O,F], so the program transposes our W when copying the
        initial state and comparing gradients. Both routes then use identical
        initial values, learning rate and loss reduction for 30 steps. The
        reported loss is a training loss on three rows, not a held-out accuracy
        result: the example is small so that a tensor-contract failure can be
        traced to one entry. The PyTorch lesson’s Wine workflow shows the
        real-data split and evaluation pattern.
      </Prose>
      <CodeBlock language="bash" filename="run_tensor_contracts.sh">
        {[
          "python -m pip install numpy==2.4.4 torch==2.6.0",
          "python tensor_shape_gradients.py",
          "python tensor_boundary_audit.py",
        ].join("\n")}
      </CodeBlock>
      <Prose>
        Run with Python 3.12.8, NumPy 2.4.4 and the CUDA 12.4 build of PyTorch
        2.6.0, the shape program prints the JSON below. Its first two keys
        report the library versions, so your run shows your own.
      </Prose>
      <RemoteCodeBlock
        source="/learn-code/tensor-shapes-autograd-graphs-device-boundaries/tensor_shape_gradients_output.txt"
        filename="tensor_shape_gradients_output.txt"
        language="output"
        title="Output of one run (NumPy 2.4.4, PyTorch 2.6.0+cu124)"
      />
      <Prose>
        <code>broadcast_case</code> repeats the investigation’s default values:
        paired loss 0.5 and cross loss 1.5, with gradients [−0.5, −0.5] and
        [−1, 0]. <code>initial_affine_loss</code> 2.577083333333334 is the
        drawn affine layer’s ½ mean(R²) at its starting weights, and each
        gradient array has the shape of its tensor: three rows of two for X, two
        of two for W, two entries for b. After 30 matched steps the loss is
        about 0.0754; the program would have stopped with an assertion error if
        any manual gradient, loss or weight had disagreed with PyTorch.
      </Prose>

      <H2>
        4. A computation graph records dependencies, not storage ownership
      </H2>
      <Prose>
        Now isolate a scalar path: p = w × x; output = p + b; L = ½(output −
        target)². At w = 2, x = 3, b = 1, target = 0, the output is 7 and the
        loss is 24.5. The residual 7 flows backward through the addition; the
        bias receives 7, and the multiplication sends 7 × 3 = 21 to w. The
        investigation draws that graph and lets you route p through{" "}
        <code>clone()</code>, <code>detach()</code> or both before it reaches
        the addition. Which parameters can the loss still update?
      </Prose>
      <TensorBoundaryLab />
      <Prose>
        A clone keeps the dependency even though it copies the product’s
        storage: w still receives 21. <code>detach()</code> changes a different
        relation: later operations treat the routed product as a constant for
        differentiation back to where it came from. The forward value is still
        6, the output still 7 and the loss still 24.5, but there is no recorded
        route from this loss back to w. The separate bias route still receives
        7. A stopped route and an active route can coexist in the same loss.
      </Prose>
      <Prose>
        This can be intentional. In a bootstrapped value target, the target
        computed from the network’s own estimate may need to stay fixed while
        the prediction learns. In a diagnostic plot, you may want a snapshot
        without keeping every operation that created it. It can also be a
        mistake: rebuilding a tensor from a Python list of intermediate values
        loses the operations that made them; using <code>torch.stack</code> on
        tensors keeps their differentiable construction. Choose the boundary
        explicitly.
      </Prose>
      <Prose>
        The drawing below separates the two questions every routing choice
        answers. Grey arrows point from each tensor object to the storage that
        holds its numbers; orange arrows follow its <code>grad_fn</code>, the
        edge backward will take.
      </Prose>
      <figure className="tb-figure" data-figure="tensor-storage-and-graph">
        <StorageGraphFigure />
        <figcaption>
          p and p.detach() share buffer A, so writing through one changes the
          other. p.clone() and p.detach().clone() each own a buffer. Only p and
          p.clone() have a <code>grad_fn</code> edge; the two detached objects
          have none.
        </figcaption>
      </figure>
      <Table
        caption="Two independent questions: memory and derivative connectivity"
        headings={[
          "Operation on a tracked tensor",
          "Shares its storage?",
          "Gradient route back to it?",
        ]}
        rows={[
          ["Use the tensor itself", "Yes", "Yes"],
          ["clone()", "No", "Yes"],
          ["detach()", "Yes", "No through the detached result"],
          ["detach().clone()", "No", "No through the copied result"],
        ]}
      />
      <Prose>
        Detaching does not create an isolated snapshot. Mutating a detached
        alias can change the shared storage. If that value was saved for
        backward, PyTorch can detect the version change and reject the gradient
        computation. The audit program demonstrates this on a separate tiny
        case. A detached clone separates both the dependency and the storage; a
        clone alone separates only the storage.
      </Prose>
      <Prose>
        Storage and values are separate facts too: two distinct buffers can
        hold the same number, and two views can share a buffer with different
        shapes or offsets. Comparing a data pointer is sufficient for the
        same-offset examples in the audit program; for arbitrary views, consider
        shared storage and offsets rather than assuming that different starting
        pointers prove independence.
      </Prose>

      <H2>5. Explain a missing gradient before changing flags</H2>
      <Prose>
        A leaf is a tensor that begins a tracked path rather than the result of
        a tracked operation. Parameters are normally leaves; outputs and
        intermediate activations are normally non-leaves. PyTorch usually
        accumulates <code>.grad</code> on leaves that require gradients. A
        non-leaf can take part in a perfectly valid derivative computation while
        its <code>.grad</code> field stays empty unless you ask for it with{" "}
        <code>retain_grad()</code>.
      </Prose>
      <Table
        caption="Different observations demand different diagnoses"
        headings={["Observation", "Possible meaning", "Discriminating check"]}
        rows={[
          [
            "Parameter gradient is None",
            "No route used it, gradient buffers were cleared, or tracking was disabled",
            <>Use a fresh forward; inspect <code>requires_grad</code> and <code>grad_fn</code>, and request <code>autograd.grad</code> with <code>allow_unused</code> when auditing.</>,
          ],
          [
            "Gradient is numerically zero",
            "A recorded path has zero derivative or contributing paths cancel",
            "Change the input or target, inspect local derivatives, and compare a hand calculation.",
          ],
          [
            "Non-leaf .grad is None",
            "Intermediate gradients were not kept in that field",
            <>Use <code>autograd.grad</code> for the derivative, or call <code>retain_grad</code> before backward if the stored field is needed.</>,
          ],
          [
            "Gradient doubles across steps",
            "Backward accumulated into an uncleared buffer",
            "Clear deliberately or account for intentional accumulation.",
          ],
        ]}
      />
      <Prose>
        In the graph investigation, set the target to the output, 7 at the
        default weight: the connected path then has a zero gradient because the
        residual is zero. In detach mode the weight route is absent at that same
        output. The readout keeps “None” and zero distinct. Calling{" "}
        <code>requires_grad_()</code> on a detached tensor creates a fresh
        differentiation starting point; it does not rebuild the discarded
        connection to the parameter.
      </Prose>
      <Prose>
        A scalar loss can start backward with derivative 1. For a vector output,
        pass a vector of incoming weights to request a vector–Jacobian product,
        or deliberately reduce to a scalar. <code>retain_graph=True</code> lets
        you traverse saved operations again; <code>create_graph=True</code>{" "}
        records the derivative computation so it can be differentiated. Those
        are separate options. The PyTorch lesson’s{" "}
        <a href="/learn-code/pytorch/pytorch_state_and_gradients.py">
          gradient program
        </a>{" "}
        has vector–Jacobian and Hessian-vector examples. Reuse those when
        exploring higher-order derivatives instead of casually keeping graphs on
        every training iteration.
      </Prose>
      <Prose>
        <code>model.eval()</code> changes modules with training-dependent
        behavior, such as dropout. It does not turn off differentiation.{" "}
        <code>no_grad()</code> prevents recording ordinary operations inside its
        region and is appropriate for standard parameter updates or untracked
        evaluation. Inference mode is a stronger optimization with additional
        tensor-use restrictions. Decide whether the result will later enter a
        differentiated computation before choosing that stronger mode.
      </Prose>

      <H2>
        6. Moving values can keep a graph; changing type can remove it
      </H2>
      <Prose>
        A tensor’s device says where its storage is accessible, while dtype says
        how its elements are represented. Operations usually need compatible
        operands on the same device; constants created accidentally on CPU can
        break a CUDA computation. Create matching temporaries with operations
        such as <code>x.new_zeros(...)</code> or{" "}
        <code>torch.zeros_like(x)</code>, and move model state and batches
        deliberately. Registered buffers move with a module; an arbitrary Python
        attribute containing a tensor does not acquire that contract
        automatically.
      </Prose>
      <Prose>
        <code>x.to(...)</code> returns the converted tensor. When the requested
        device and dtype already match and a copy was not requested, it may
        return x itself. Assign or use its result instead of expecting a tensor
        conversion to mutate x in place. A device copy and a floating-point
        conversion are both differentiable, as the drawing shows.
      </Prose>
      <figure className="tb-figure" data-figure="tensor-device-dtype-boundaries">
        <DeviceDtypeFigure />
        <figcaption>
          A CPU leaf a = [2, −3] copied to the GPU and squared there still
          receives its gradient [4, −6], on the CPU where the leaf lives.
          Converting a to float64 keeps a <code>grad_fn</code> edge back to a;
          converting it to int64 cuts the edge.
        </figcaption>
      </figure>
      <Prose>
        Converting a tracked float32 value to float64, squaring it and taking a
        sum sends gradients back to the float32 leaf. The converted value is a
        non-leaf, while the float32 tensor remains the starting parameter.
      </Prose>
      <Prose>
        An integer conversion makes a different contract. Integers represent
        discrete indices or counts, and PyTorch does not attach ordinary
        floating-point gradients to an integer result. Rounding a differentiable
        intermediate into an index discards that differentiable path; merely
        requesting gradients later cannot restore it. This distinction matters
        in quantization, hard routing and discrete decisions, where a
        surrogate-gradient or estimation method must be chosen explicitly rather
        than assumed.
      </Prose>
      <RemoteCodeBlock
        source="/learn-code/tensor-shapes-autograd-graphs-device-boundaries/tensor_boundary_audit.py"
        filename="tensor_boundary_audit.py"
        title="Execute the graph, storage, leaf and conversion distinctions"
      />
      <Prose>
        The audit checks the four routing cases, isolated alias mutation, a
        floating conversion, an integer conversion, a detached leaf made with{" "}
        <code>requires_grad_()</code> and a saved-value mutation error. On a
        machine with CUDA it also copies a CPU leaf to the GPU and checks that
        its gradient returns to the CPU. Run with PyTorch 2.6.0+cu124 on an
        NVIDIA GPU, that branch executed: the copy lived on cuda:0 and the
        gradient arrived on the CPU. Without CUDA the last key reads{" "}
        <code>"available": false</code> and the branch is skipped.
      </Prose>
      <RemoteCodeBlock
        source="/learn-code/tensor-shapes-autograd-graphs-device-boundaries/tensor_boundary_audit_output.txt"
        filename="tensor_boundary_audit_output.txt"
        language="output"
        title="Output of one run (PyTorch 2.6.0+cu124, CUDA available)"
      />
      <Prose>
        Read <code>paths</code> against the graph investigation: all four modes
        give loss 24.5 and bias gradient 7, only the first two give weight
        gradient 21, and <code>shares_product_storage</code> is true exactly for
        the tensor itself and <code>detach()</code>. The two mutation probes
        show the alias: writing 9 through a detached alias changed the source
        to [9, 4], while the clone left it at [2, 4]. Transfer timing and
        stream synchronization belong to{" "}
        <a href="/learn/path/full-curriculum/gpu-accelerated-computing?module=core-frameworks">
          GPU-Accelerated Computing
        </a>
        .
      </Prose>
      <Prose>
        NumPy interoperability is another boundary. A suitable CPU tensor and a
        NumPy array can share storage; a conversion to a Python scalar or NumPy
        operation is not a replacement for a tracked PyTorch operation. For
        logging, <code>loss.item()</code> intentionally extracts a value; use
        the loss tensor itself for backward. For a plot, make the intended
        detached CPU snapshot. Avoid keeping whole loss tensors in a long-lived
        history when a scalar summary is all that is needed.
      </Prose>

      <H2>7. Debug a small contract before a large model</H2>
      <Prose>
        Start with a batch whose values differ enough to reveal crossed axes.
        Write the expected shapes and reduction denominator. Inspect one forward
        result by hand, then compare a manual derivative or central finite
        difference with the library derivative. Only after the tiny case agrees
        should you add a complex module, an accelerator or compilation. This
        makes the first failing boundary informative.
      </Prose>
      <Prose>
        The shape program above already follows that pattern: a strict target
        shape, a declared scalar loss, an explicit initial-state mapping,
        gradients zeroed each step and an optimizer update. To extend it, test
        B = 1 and B &gt; 1, multiple outputs, a noncontiguous input that the
        library allows, changed values and a mismatched target that must be
        rejected. Use float64 for small finite-difference checks; a step too
        small can drown in rounding, while a step too large measures curvature
        instead of a local derivative.
      </Prose>
      <Prose>
        Two particularly revealing questions are “which other values should
        change when I edit this target?” and “which parameters should this loss
        be able to update?” The broadcast investigation answers the first. The
        graph investigation answers the second. They turn a mysterious training
        curve into a specific dependency you can test.
      </Prose>

      <section
        className="lesson-ending lesson-ending--practice"
        data-lesson-ending="practice"
      >
        <H2>8. Practice: keep the meaning across a boundary</H2>
        <div className="lesson-exercise tb-practice" data-lesson-exercise="">
          <H3>1. A valid shape, the wrong pairs</H3>
          <Prose>
            A batch of three predictions [2,1,5] is shaped [3,1]; its targets
            [1,2,3] are shaped [3]. With half mean squared error, compute the
            paired loss and its gradient with respect to the predictions, then
            the accidental cross-comparison loss and gradient that{" "}
            <code>pred - target</code> produces.
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              The paired residuals are 1, −1 and 2. The cross matrix is [3,3],
              one column per target, so the mean divides by nine.
            </Prose>
          </details>
          <details>
            <summary>Solution</summary>
            <Prose>
              Paired: the squared residuals sum to 6, so the loss is 6 ÷ (2 × 3)
              = 1, and the gradient is the residuals divided by 3: [1/3, −1/3,
              2/3]. Cross: the rows are [1, 0, −1], [0, −1, −2] and [4, 3, 2].
              Their squares sum to 36, so the loss is 36 ÷ (2 × 9) = 2. Each
              prediction’s gradient is its row sum divided by 9: [0, −1/3, 1].
              The first prediction, 2, equals the mean of the three targets, so
              the wrong objective gives it no push at all, while the paired
              objective says it is 1 too high.
            </Prose>
          </details>
        </div>
        <div className="lesson-exercise tb-practice" data-lesson-exercise="">
          <H3>2. Reverse a reused bias</H3>
          <Prose>
            A bias [2] is broadcast over three rows. The incoming derivative
            after all loss scaling is [[1, 2], [3, 4], [5, 6]]. What is the bias
            derivative? What would an extra mean incorrectly produce?
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              One bias element contributed to every row of its output column.
            </Prose>
          </details>
          <details>
            <summary>Solution</summary>
            <Prose>
              Sum rows to get [9,12]. An extra mean gives [3,4], reducing the
              derivative by three even though the incoming matrix already
              contains the loss reduction’s scaling.
            </Prose>
          </details>
        </div>
        <div className="lesson-exercise tb-practice" data-lesson-exercise="">
          <H3>3. A fixed target on the GPU</H3>
          <Prose>
            A frozen teacher network and a student both live on{" "}
            <code>cuda:0</code>. The training step computes{" "}
            <code>t = teacher(x)</code> and{" "}
            <code>loss = ((student(x) - t) ** 2).mean()</code>, and the
            teacher’s parameters still have <code>requires_grad=True</code>. (a)
            Which parameters receive gradients from{" "}
            <code>loss.backward()</code>? (b) One colleague proposes{" "}
            <code>t = teacher(x).detach()</code>, another{" "}
            <code>t = teacher(x).detach().cpu()</code>. What does each do? (c)
            What does wrapping the teacher call in <code>torch.no_grad()</code>{" "}
            change compared with detaching afterwards?
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              Ask the graph question and the device question separately, then
              ask what the teacher’s forward pass records.
            </Prose>
          </details>
          <details>
            <summary>Solution</summary>
            <Prose>
              (a) Both. t is the output of tracked operations, so backward
              reaches the teacher’s weights too: they accumulate gradients, and
              an optimizer that holds them would change the teacher. (b){" "}
              <code>detach()</code> cuts the edge and leaves t on{" "}
              <code>cuda:0</code>, so only the student receives gradients. Adding{" "}
              <code>.cpu()</code> moves t to the CPU, and subtracting it from the
              student’s GPU output raises an error about tensors on two devices
              (PyTorch 2.6.0: “Expected all tensors to be on the same device”).
              (c) Under <code>no_grad()</code> the teacher’s operations are not
              recorded at all: t has no <code>grad_fn</code> and the activations
              backward would need are never saved, which also saves memory. The
              student’s gradients are the same as with <code>detach()</code>.
            </Prose>
          </details>
        </div>
        <div className="lesson-exercise tb-practice" data-lesson-exercise="">
          <H3>4. Change the output dimension</H3>
          <Prose>
            Extend the shape program to three outputs with distinct targets.
            Verify all manual and library gradients, B = 1, a wrong target
            shape, and at least one finite-difference weight derivative. Explain
            the denominator and the nn.Linear weight orientation.
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              G uses B × 3 for a mean over every output entry. Perturb exactly
              one W entry by ±h while keeping the others fixed.
            </Prose>
          </details>
          <details>
            <summary>Acceptance criteria</summary>
            <Prose>
              The output is [B,3], W is [F,3], bias is [3], and library weight
              is [3,F]. The finite difference agrees within a stated tolerance;
              invalid targets are rejected instead of broadcasting. Matched
              initial values and updates keep manual and library trajectories
              aligned.
            </Prose>
          </details>
        </div>
      </section>
      <section
        className="lesson-ending lesson-ending--next"
        data-lesson-ending="next"
      >
        <H2>9. Carry the contract across time</H2>
        <Prose>
          You can now inspect shape meaning, derive the local pullbacks,
          distinguish graph connectivity from memory aliasing, and audit dtype
          and device changes. Next,{" "}
          <a href="/learn/path/full-curriculum/dataset-loaders-checkpoints-exact-resume-contracts?module=core-frameworks">
            Dataset Loaders, Checkpoints &amp; Exact Resume Contracts
          </a>{" "}
          asks how to keep the computation intact across batches and restarts:
          which data came next, which state changed, and whether a resumed
          update is the same update.
        </Prose>
      </section>
      <Sources
        alternatives={
          <ul>
            <li>
              <a href="https://docs.pytorch.org/tutorials/beginner/introyt/tensors_deeper_tutorial.html">
                PyTorch: introduction to tensors
              </a>{" "}
              — official detailed tutorial on shape operations, copying, devices
              and interoperability; read its clone and detach examples alongside
              section 4.
            </li>
            <li>
              <a href="https://docs.pytorch.org/tutorials/beginner/understanding_leaf_vs_nonleaf_tutorial.html">
                PyTorch: leaf and non-leaf tensors
              </a>{" "}
              — worked graph examples explaining <code>requires_grad</code>,{" "}
              <code>retain_grad</code> and missing fields, after section 5.
            </li>
            <li>
              <a href="https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html">
                PyTorch: automatic differentiation
              </a>{" "}
              — a shorter second route through graph construction and gradient
              control, useful before the full boundary audit.
            </li>
          </ul>
        }
      >
        <li>
          <a href="https://docs.pytorch.org/docs/stable/notes/broadcasting.html">
            Broadcasting semantics
          </a>{" "}
          and{" "}
          <a href="https://docs.pytorch.org/docs/stable/tensor_view.html">
            Tensor views
          </a>{" "}
          — axis compatibility and when an operation aliases or copies.
        </li>
        <li>
          <a href="https://docs.pytorch.org/docs/stable/notes/autograd.html">
            Autograd mechanics
          </a>{" "}
          — recording, gradient modes, saved values and in-place correctness
          checks.
        </li>
        <li>
          <a href="https://docs.pytorch.org/docs/stable/generated/torch.Tensor.detach.html">
            detach
          </a>
          ,{" "}
          <a href="https://docs.pytorch.org/docs/stable/generated/torch.clone.html">
            clone
          </a>{" "}
          and{" "}
          <a href="https://docs.pytorch.org/docs/stable/generated/torch.Tensor.to.html">
            to
          </a>{" "}
          — the distinct memory, derivative and conversion contracts.
        </li>
        <li>
          <a href="https://docs.pytorch.org/docs/stable/generated/torch.autograd.grad.html">
            autograd.grad
          </a>{" "}
          — incoming derivative weights, unused inputs and derivative graph
          options.
        </li>
      </Sources>
    </div>
  ),
};
