import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Table } from '../../components/lesson-labs/PyTorchShared.jsx';
import { StorageLab, AutogradLab, StepSizeLab, ModeGridLab } from '../../components/lesson-labs/PyTorchLabs.jsx';
import { ForwardPassFigure, ModuleTreeFigure, DirectionalProductFigure } from '../../components/lesson-labs/PyTorchFigures.jsx';

/* Program outputs below are the verbatim stdout of local runs: Python 3.12.8,
   NumPy 2.4.4 and PyTorch 2.6.0+cu124 on the CPU. */
const workflowOutput = `{
  "versions": {
    "numpy": "2.4.4",
    "torch": "2.6.0+cu124"
  },
  "split_rows": {
    "train": 105,
    "validation": 36,
    "test": 37
  },
  "first_batch_loss_error": 0.0,
  "first_batch_max_gradient_error": 1.1102230246251565e-16,
  "first_batch_max_update_error": 6.938893903907228e-18,
  "selected_epoch": 118,
  "test": {
    "cross_entropy": 0.47977347089299743,
    "accuracy": 0.8918918918918919
  },
  "reload_max_logit_error": 0.0
}`;
const stateOutput = `{
  "layout": {
    "base": [
      [
        1.0,
        9.0,
        3.0
      ],
      [
        4.0,
        5.0,
        6.0
      ]
    ],
    "view": [
      [
        1.0,
        4.0
      ],
      [
        9.0,
        5.0
      ],
      [
        3.0,
        6.0
      ]
    ],
    "copy": [
      [
        1.0,
        4.0
      ],
      [
        -3.0,
        5.0
      ],
      [
        3.0,
        6.0
      ]
    ],
    "base_stride": [
      3,
      1
    ],
    "view_stride": [
      1,
      3
    ],
    "copy_stride": [
      2,
      1
    ]
  },
  "accumulated_gradients": [
    -2.5,
    -5.0
  ],
  "weight_after_accumulation": 1.5,
  "eval_tracks_gradient": true,
  "training_no_grad_tracks_gradient": false,
  "custom_gradcheck": true,
  "vjp": [
    1.2,
    1.4
  ],
  "quartic_gradient": [
    0.108,
    -1.3719999999999997
  ],
  "hessian_times_ones": [
    1.08,
    5.879999999999999
  ]
}`;
const gradientUpdateOutput = `1.25 -2.5
1.25`;
const inspectOutput = `hidden.weight (12, 13) True
hidden.bias (12,) True
output.weight (3, 12) True
output.bias (3,) True
['center', 'scale']
['center', 'scale', 'hidden.weight', 'hidden.bias', 'output.weight', 'output.bias']
207`;

export default {
  title: 'PyTorch',
  readTime: '~65 min read + 90 min implementation and practice',
  content: () => <div className="lesson-pilot pt-lesson">
    <LessonIntro prerequisites="Python, array broadcasting, a neural-network forward pass and the chain rule. Exact refreshers are linked below." exampleKind="Python / NumPy / PyTorch">Turn a mathematical model into an experiment whose arrays, gradients, updates and saved state you can inspect and control.</LessonIntro>
    <Prose opening="route">Work through the tensor and gradient investigations first. Then build the two-layer classifier, run its NumPy/PyTorch comparison and save a real trained model. The final sections cover device boundaries, custom derivatives and diagnosing failures. The browser drawings calculate small transparent models; they do not run Python or a GPU.</Prose>
    <Prose opening="prerequisites">Use <a href="/learn/path/full-curriculum/numpy-arrays-broadcasting-vectorization?module=programming-scientific-computing">NumPy</a> for broadcasting, <a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">Backpropagation &amp; Automatic Differentiation</a> for the chain rule and its <a href="/learn-assets/backpropagation/teaching-autodiff.py">complete teaching autodiff engine</a>, and <a href="/learn/path/full-curriculum/neural-training-diagnostics-reproducible-experiments?module=deep-learning-fundamentals">Training Diagnostics</a> for controlled experiments. You do not need the framework-specific tensor lesson that follows this one: the shape, storage and device ideas used here are introduced as they arise.</Prose>

    <H2>1. The framework keeps track of a changing calculation</H2>
    <Prose>Suppose a laboratory measures thirteen chemical properties of a wine. You want three scores, one for each cultivar, and you want examples to improve those scores. The mathematical recipe is short: standardize the measurements, multiply by weights, apply a nonlinearity, produce scores and measure error. The engineering questions multiply quickly. Which weights belong to the model? Which operations must be differentiated? Did the last gradient get cleared? Are the inputs on the same device? Will tomorrow&rsquo;s loaded model apply the same standardization?</Prose>
    <Prose>Here is that recipe for a batch of four real training wines, drawn as the blocks of numbers PyTorch holds. Each square is one number; follow the outlined row, wine 114, from its measurements to its share of the loss.</Prose>
    <figure className="pt-figure">
      <ForwardPassFigure />
      <figcaption>X holds the four rows of standardized measurements (cyan: input data). The amber blocks are learned weights: W₁ has one column per hidden unit, so a row of X meets each of its twelve columns. After adding the bias b₁ and applying ReLU, H keeps a positive number in the violet cells and a zero in the dashed ones. W₂ turns each 12-number hidden row into three scores, the logits in S. The integer label in y picks one score per row (outlined in cyan); cross-entropy turns each row into one loss, and the mean of the four is the single number backward starts from. Weights and the dashed zero pattern come from the experiment&rsquo;s seeded starting weights, before any training.</figcaption>
    </figure>
    <Prose>Rows never mix in this pass. For B rows every block keeps B rows until the final average: X is [B, 13], H is [B, 12] and S is [B, 3], so row i of S holds the three unnormalized class scores, called logits, for example i. Wine 114 belongs to cultivar 1 and its scores are −0.377, −1.877 and −0.606, so the untrained model gives the correct class its lowest score and that row&rsquo;s loss, 2.202, is the largest but one. Backward runs through the same blocks in the opposite direction and produces a gradient with the shape of each amber block. A step changes the amber numbers; the next forward pass uses them.</Prose>
    <Prose>PyTorch supplies cooperating objects for those responsibilities. A <strong>tensor</strong> holds numbers with a shape, dtype and device; every block above is one. <strong>Autograd</strong> records differentiable operations and applies reverse-mode derivatives. An <strong>nn.Module</strong> names and owns model state such as W₁ and W₂. An <strong>optimizer</strong> updates selected parameters using their gradients. A <strong>DataLoader</strong> supplies batches like this one. None of these chooses a scientifically valid split or objective for you. The goal of this lesson is to understand the contracts well enough to replace, inspect or extend each part.</Prose>

    <H2>2. A tensor has a logical shape and a physical layout</H2>
    <Prose>Think of a tensor as an address rule over stored numbers. A 2 × 3 array can use six consecutive slots. To reach row i, column j, its offset is 3i + j. Those multipliers, [3, 1], are its <strong>strides</strong> in element units. Transposing changes which axis you call a row: the address rule becomes i + 3j, with strides [1, 3]. The six numbers need not move. This explains both a useful optimization and a surprising bug: editing a view can edit its source.</Prose>
    <Prose>The drawing below shows a 2 × 3 tensor called base, its six storage slots, and its transpose t, with a wire from every cell of t to the slot it reads. If you write into t, does base change?</Prose>
    <StorageLab />
    <Prose>With the view, the wire from t[1, 0] lands on slot 1, the same slot base[0, 1] reads, so one assignment changes both. Switch to <code>contiguous()</code>: the copy gets its own six slots, and each row of t occupies two consecutive slots under its &ldquo;t row&rdquo; bracket. The wire from t[1, 0] now lands on slot 2 of the copy, and base keeps its 2. Both versions show the same logical arrangement before the edit; they differ in ownership. <code>contiguous()</code> need not copy a tensor that is already contiguous, and <code>reshape</code> may return a view or allocate, so neither is an ownership guarantee. Use <code>clone()</code> when you explicitly need a copy. A detached tensor can still share storage: detaching changes the derivative relationship, not necessarily the memory relationship.</Prose>
    <H3>Give each axis and dtype a job</H3>
    <Prose>A shape is only a tuple until you assign meanings. In the §1 drawing the inputs are [batch, feature] and labels are [batch]. <code>nn.Linear</code> stores its weight as [output unit, input feature], the transpose of the W₁ block drawn above, which follows the NumPy convention [input feature, output unit]. The parity check later transposes between the two. This convention difference does not change the model, but confusing it can silently compare different computations.</Prose>
    <Table caption="Contracts before the first forward pass" headings={['Object', 'Shape and type', 'Why it matters']} rows={[
      ['Measurements', '[B, 13], floating point', 'Every row is one example; standardization preserves this shape.'],
      ['Logits', '[B, 3], floating point', 'Cross-entropy receives raw scores, not an extra softmax.'],
      ['Class labels', '[B], torch.int64', 'Integer class indices 0, 1 or 2 select the correct score.'],
      ['Center / scale', '[13], floating point', 'Broadcast across rows, using statistics fitted on training rows only.'],
    ]} />
    <Prose>Broadcasting aligns dimensions from the right. Subtracting [B] from [B, 1] therefore makes [B, B], not B independent residuals. With B = 2, values [[1], [2]] minus targets [1, 2] give [[0, −1], [1, 0]]. A loss can still return a number, but it now compares every output against every target. Assert intended shapes at the boundary where arrays meet; a plausible loss value is weak evidence of a correct experiment.</Prose>

    <H2>3. Gradients are state; backward is an operation</H2>
    <Prose>Shrink the model until every number fits on the page. The inputs are x = [1, 2], the targets are y = [2, 4], the only parameter is w, and the outputs are wx. The loss is the mean of half the squared residuals. Autograd records each operation as it runs, so the forward pass leaves behind a small graph. What does <code>backward()</code> leave in <code>w.grad</code>, and what happens when you call it again, or when the output has been detached?</Prose>
    <AutogradLab />
    <Prose>Read the drawing from the top. The amber circle is the leaf w = 1; each box is a recorded operation and each violet circle the value it produced: outputs [1, 2], residuals [−1, −2], squares [1, 4] and the loss 1.25. The orange values run back up. Backward starts with 1 at L. Averaging two rows and halving gives each square the weight 0.25. Squaring multiplies by 2r, giving [−0.5, −1]. Subtracting a constant passes that through as it is, and multiplying by x scales each entry by its x before the two contributions are summed into w: −0.5 + (−2) = −2.5.</Prose>
    <MathBlock>{String.raw`\begin{aligned}L(w)&=\frac{1}{2B}\sum_{i=1}^{B}(wx_i-y_i)^2\\ \frac{dL}{dw}&=\frac{1}{B}\sum_i(wx_i-y_i)x_i.\end{aligned}`}</MathBlock>
    <Prose>The formula says the same thing: each row contributes its residual times its input, −1 and −4, and the mean divides by B = 2. Now set the passes to 2. Calling <code>backward()</code> adds into the parameter&rsquo;s <code>.grad</code>, so two fresh forward/backward passes at the same w give −5, not −2.5. That is useful for intentional accumulation and wrong when you meant two independent optimizer steps. Each fresh forward pass builds a fresh graph, and the default backward releases saved intermediates when it can. Calling backward a second time on the same old loss is a different issue and can raise an error. Do not add <code>retain_graph=True</code> as a general cure for training-loop bugs.</Prose>
    <Prose>Switch the output to detached. The numbers are identical, but the cut leaves no recorded path from L back to w: L has no <code>grad_fn</code>, and backward raises rather than returning a reassuring zero. A connected parameter can still have a genuinely zero derivative, as at w = 2, where both targets are matched. An absent gradient and a zero gradient are different facts.</Prose>
    <CodeBlock language="python" filename="gradient_update.py">{`import torch
x = torch.tensor([1., 2.], dtype=torch.float64)
y = torch.tensor([2., 4.], dtype=torch.float64)
w = torch.tensor(1., dtype=torch.float64, requires_grad=True)
loss = 0.5 * (w * x - y).square().mean()
loss.backward()
print(loss.item(), w.grad.item())  # 1.25, -2.5
with torch.no_grad():
    w -= 0.1 * w.grad
w.grad = None
print(w.item())                  # 1.25`}</CodeBlock>
    <CodeBlock language="output" filename="gradient_update-output.txt">{gradientUpdateOutput}</CodeBlock>
    <Prose>The parameter w is a <strong>leaf</strong>: we created it as a value to optimize. Intermediate values also sit in the graph, but PyTorch does not keep their <code>.grad</code> by default. Use <code>retain_grad()</code> deliberately for an intermediate investigation, or <code>autograd.grad</code> to request derivatives directly. Setting <code>w.grad = None</code> after the step clears the accumulator before the next backward.</Prose>
    <H3>A correct gradient can still give a bad step</H3>
    <Prose>The program&rsquo;s step uses the learning rate 0.1: w changes to 1 − 0.1(−2.5) = 1.25, the outputs become [1.25, 2.5] and the loss falls to 0.703125. A negative derivative says that increasing w reduces the loss locally; it does not promise that an arbitrarily large step will help. How long can the step be before it makes things worse?</Prose>
    <StepSizeLab />
    <Prose>The orange tangent has the slope g that backward computed, and the step moves w by −ηg. Raise η from 0.1 and the open circle travels further along the curve, crosses the minimum at w = 2 and eventually lands higher than it started, although g never changed. For this example the loss is 1.25(w − 2)², and one step multiplies the distance to 2 by the same factor whatever w you start from; find the rate at which that factor makes the loss stand still. Anything that scales the gradient changes the step the same way as a larger rate: two accumulated passes double it, and a summed loss instead of a mean doubles it here too, because B = 2.</Prose>
    <Prose>The update runs under <code>no_grad()</code> because ordinary SGD should change the parameter value without recording the update in the graph. If your research differentiates through an optimization procedure, that is a different mathematical object: use functional parameter updates and the appropriate higher-order graph, rather than modifying leaf values in place. <code>create_graph=True</code> records derivative computations for further differentiation; it is not the same as keeping an old graph alive for reuse.</Prose>

    <H2>4. A module is an ownership tree</H2>
    <Prose>A Python function can describe the forward pass. Training and deployment also need to enumerate, move and save its state, and <code>nn.Module</code> makes that state explicit. Assigning an <code>nn.Parameter</code> registers a trainable tensor; assigning a submodule registers its subtree. A buffer holds non-parameter tensor state, such as our training-set center and scale. This is the tree our classifier builds, with each leaf&rsquo;s shape and number of entries.</Prose>
    <figure className="pt-figure">
      <ModuleTreeFigure />
      <figcaption>Rounded boxes are modules; amber leaves are trainable parameters and dashed violet leaves are buffers computed from the training rows. Each bracket ticks the leaves a call collects.</figcaption>
    </figure>
    <Prose>Read the two brackets. <code>parameters()</code> collects the four amber leaves, 156 + 12 + 36 + 3 = 207 trainable numbers, and this is what you hand to the optimizer. <code>state_dict()</code> also collects the buffers, 26 more numbers that are saved and moved with the model but never updated by the optimizer. That is why the preprocessing cannot disappear at inference. A plain tensor attribute is not automatically a buffer, and a plain Python list of modules is not the registration mechanism either: use <code>ModuleList</code>, <code>ModuleDict</code> or <code>Sequential</code> for registered collections.</Prose>
    <CodeBlock language="python" filename="inspect_model_state.py" title="Run next to pytorch_workflow.py, which defines WineClassifier">{`from pytorch_workflow import WineClassifier

model = WineClassifier()
for name, parameter in model.named_parameters():
    print(name, tuple(parameter.shape), parameter.requires_grad)
print(list(dict(model.named_buffers())))
print(list(model.state_dict()))
print(sum(p.numel() for p in model.parameters()))`}</CodeBlock>
    <CodeBlock language="output" filename="inspect_model_state-output.txt">{inspectOutput}</CodeBlock>
    <Prose><code>requires_grad=False</code> can freeze a parameter; it does not choose train/eval behaviour for the model. When changing which parameters are optimized, inspect the optimizer&rsquo;s parameter groups too. Replacing a layer after constructing an optimizer can leave that optimizer holding the old parameter objects. Construct or deliberately update the optimizer once the intended model structure is in place.</Prose>

    <H2>5. Build the mechanism before trusting the abstraction</H2>
    <Prose>We now implement the network from the §1 drawing twice. The scratch path uses NumPy matrix operations, explicit reverse derivatives and a plain SGD update. The library path uses <code>nn.Linear</code>, autograd and <code>torch.optim.SGD</code>. The chain-rule reasoning is the one taught in <a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">Backpropagation &amp; Automatic Differentiation</a>; rebuilding a general differentiation engine here would hide the framework contracts we are comparing.</Prose>
    <MathBlock>{String.raw`\begin{aligned}Z&=XW_1+b_1,\\ A&=\max(Z,0),\\ S&=AW_2+b_2,\\ L&=-\frac1B\sum_i\log p_{i,y_i}.\end{aligned}`}</MathBlock>
    <Prose>A here is the block called H in the drawing. Subtract each logit row&rsquo;s maximum before exponentiation. This keeps the softmax probabilities the same while avoiding overflow. Compute the log probability as shifted score minus log(sum(exp(shifted scores))); taking a logarithm of a rounded-to-zero probability is avoidable. The score derivative is (p − one_hot(y))/B. Propagate it through the second matrix, mask it where Z is nonpositive (the dashed cells of H), and form the first matrix gradient. Bias gradients sum over rows because one bias is reused by every row.</Prose>
    <Table caption="The reverse pass and its dimensions" headings={['Quantity', 'Operation', 'Shape']} rows={[
      ['Score derivative D', '(softmax(S) − one_hot(y)) / B', '[B, 3]'],
      ['Second weight / bias gradients', 'AᵀD ; sum rows of D', '[12, 3] ; [3]'],
      ['Hidden preactivation derivative E', '(DW₂ᵀ) multiplied by (Z > 0)', '[B, 12]'],
      ['First weight / bias gradients', 'XᵀE ; sum rows of E', '[13, 12] ; [12]'],
    ]} />
    <Prose>Each gradient has the shape of the block it belongs to: [13, 12] for W₁ and [12, 3] for W₂. The program below vectorizes each batch; there is no Python loop over examples or weights, and matrix kernels do the large arithmetic. Plain SGD then subtracts learning_rate × gradient from each parameter array. This is a high-quality reference for the stated model, not a claim that a Python training loop is the fastest system on every accelerator. Momentum, weight decay and adaptive optimizers add state or change the update and must be compared with matching conventions.</Prose>
    <Prose>A fair parity check uses the same initialized numbers, rows, normalization, loss reduction and dtype before either model updates. We use CPU float64 to make mismatches easier to isolate. Transpose the library weights to compare with the scratch convention. Check the loss, every gradient array and the resulting one-step parameter arrays. Comparing final accuracy alone could miss compensating bugs.</Prose>
    <RemoteCodeBlock source="/learn-code/pytorch/pytorch_workflow.py" filename="pytorch_workflow.py" title="Complete offline experiment: manual derivatives, matched SGD, training and reload" />

    <H2>6. Train/eval and gradient recording answer different questions</H2>
    <Prose>Dropout makes the distinction visible. During training it independently drops an activation with probability p and divides the kept values by 1 − p. For activation 2 and p = 0.5, its output is either 0 or 4; the expected output is 2. Evaluation passes the activation through as it is. That changes the forward computation. Gradient recording asks a separate question: should operations be recorded so that derivatives can be requested? The grid below runs all four combinations of the two switches on the same four activations. Which cells drop units, and which record a graph?</Prose>
    <ModeGridLab />
    <Prose>Moving p changes the two train() cells together, with or without <code>no_grad()</code>, and never touches the eval() cells; the bottom line of each cell follows only the recording switch. So <code>model.eval()</code> changes mode-sensitive layers such as dropout and batch normalization but does not switch off autograd: you can differentiate evaluation-mode outputs for sensitivity analysis. Conversely, <code>no_grad()</code> does not turn a training-mode dropout layer into an evaluation layer. Ordinary validation typically needs both <code>eval()</code> and no gradient recording. The grid fixes its random uniforms so that changing p compares the same draws; it does not reproduce a PyTorch generator&rsquo;s particular mask, and a real training run draws a fresh mask every time.</Prose>
    <Prose><code>inference_mode()</code> removes additional autograd bookkeeping and is useful for an isolated inference workload. Tensors created there have restrictions when later used in autograd-recorded computation. Start with <code>no_grad()</code> when you need its more flexible boundary; optimize only after understanding how results will be reused. Never infer the mode from the word &ldquo;inference&rdquo; in a function name.</Prose>

    <H2>7. Run one complete, auditable experiment</H2>
    <Prose>The real-data example uses the <a href="/learn-assets/neural-training-diagnostics-reproducible-experiments/wine.csv" download>Wine CSV</a> from Training Diagnostics: 178 samples, thirteen measured features and three cultivar labels. This is the UCI Wine recognition dataset attributed to Stefan Aeberhard and M. Forina, distributed under CC BY 4.0. It is a small cultivar-classification exercise from a specific setting, not a wine-quality predictor or evidence of deployment performance.</Prose>
    <CodeBlock language="bash" filename="run_pytorch_workflow.sh">{`python -m pip install numpy torch
python pytorch_workflow.py --data wine.csv --checkpoint wine-model.pt
python pytorch_state_and_gradients.py`}</CodeBlock>
    <Prose>Use a PyTorch build supported by your device when installing. The install command requests packages rather than freezing a portable accelerator environment. Keep versions with your own run; identical seeds do not promise bitwise equality across versions, kernels and devices.</Prose>
    <Table caption="Follow the program by state boundary" headings={['Stage', 'State that is allowed to change', 'What to inspect']} rows={[
      ['Reserve splits', 'Index arrays only', 'Seeded within-class split gives 105 training, 36 validation and 37 test rows.'],
      ['Fit preprocessing', 'Training center and scale', 'No validation/test values fit these statistics; zero scale maps to one.'],
      ['Compare one step', 'Temporary matched weights', 'Loss, all gradients and SGD output agree; restore the common initialization afterwards.'],
      ['Train', 'Parameters and minibatch order', '120 epochs, batches of 24, SGD rate 0.04; clear before each backward.'],
      ['Select', 'Deep copy of best state', 'Lowest validation cross-entropy selects the epoch; no test-based tuning.'],
      ['Assess / save / load', 'Fresh model receives saved state', 'Evaluate held-out test once; compare the logits of the loaded and the trained model.'],
    ]} />
    <Prose>A DataLoader iteration yields a batch rather than a single row. Here <code>TensorDataset</code> pairs existing tensors, shuffling uses an explicit generator, and <code>num_workers=0</code> keeps a tiny in-memory experiment simple and portable. Multiprocessing is valuable when loading or transforming data is the bottleneck; it is not a quality badge. Streaming, collation, worker sharding and throughput diagnosis are taught in <a href="/learn/path/full-curriculum/data-processing-loading?module=core-frameworks">Data Processing &amp; Loading</a>.</Prose>
    <Prose>The epoch loss weights each batch mean by its actual row count before dividing by total rows. Otherwise a final batch of nine rows would receive the same influence in the reported metric as a full batch of twenty-four. Validation switches to eval mode; the next epoch explicitly returns to train mode. <code>copy.deepcopy(model.state_dict())</code> stores the selected weights rather than references that later updates would mutate.</Prose>
    <Prose>Running the first command above on the CPU, with Python 3.12.8, NumPy 2.4.4 and a CUDA 12.4 build of PyTorch 2.6.0, prints this JSON. Its first lines report the library versions, so your run will show your own.</Prose>
    <CodeBlock language="output" filename="pytorch_workflow-output.txt">{workflowOutput}</CodeBlock>
    <Prose>Read it key by key. <code>split_rows</code> confirms the 105/36/37 split. The three <code>first_batch</code> errors compare the scratch and library paths on the same batch: the losses agree exactly, and the largest gradient and update differences, about 1.1 × 10⁻¹⁶ and 6.9 × 10⁻¹⁸, are float64 rounding. Validation loss selected epoch 118. Test accuracy 0.8918918918918919 is 33 of 37 rows, so the held-out split contains four mistakes, and <code>reload_max_logit_error</code> 0 means the reloaded model reproduces these logits exactly. That supports a bounded claim. Thirty-seven test cases are too few to establish broad generalization; try another prespecified split for a robustness study, keeping test results out of hyperparameter selection. A much better score after fitting normalization on all rows would not be a fair improvement.</Prose>
    <H3>A saved model is not necessarily a resumable run</H3>
    <Prose>Our checkpoint contains model state and architecture sizes, including the normalization buffers, plus the selected epoch. It reconstructs inference. Continuing training exactly needs more: at least the optimizer&rsquo;s internal state and the position in the shuffled data stream. The full contract is taught in the <a href="/learn/path/full-curriculum/neural-training-diagnostics-reproducible-experiments?module=deep-learning-fundamentals">Training Diagnostics checkpoint investigation</a>. <code>weights_only=True</code> narrows deserialization behaviour; it does not turn an arbitrary untrusted download into a trusted artifact. Record provenance and expected structure.</Prose>

    <H2>8. Cross a device boundary deliberately</H2>
    <Prose>A tensor&rsquo;s device says where its storage and operations live. A CPU model cannot directly multiply an accelerator input with CPU parameters. Move the model&rsquo;s registered state and the batch to compatible devices and dtypes. Prefer moving the model before constructing its optimizer. Class labels remain integer indices even when feature arithmetic uses a floating dtype.</Prose>
    <CodeBlock language="python" filename="device_boundary.py" title="Integration excerpt: replace the CPU batch body only after validating it">{`device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device=device, dtype=torch.float32)
optimizer = torch.optim.SGD(model.parameters(), lr=0.04)
for features, targets in loader:
    features = features.to(device=device, dtype=torch.float32)
    targets = targets.to(device=device, dtype=torch.long)
    optimizer.zero_grad(set_to_none=True)
    loss = torch.nn.functional.cross_entropy(model(features), targets)
    loss.backward()
    optimizer.step()`}</CodeBlock>
    <Prose>This is an integration excerpt, not the executed CPU parity program: validation tensors must cross the same boundary, and precision changes require a different comparison tolerance. Avoid repeatedly transferring intermediate arrays to NumPy inside training. Calling <code>.item()</code> to fetch accelerator results can synchronize work. Collect only the diagnostics needed, at a useful interval.</Prose>
    <Prose>First measure whether time is spent loading data, transferring it, computing kernels or waiting for communication. Accelerator work can be asynchronous, so timing only Python dispatch can undercount elapsed compute. Use the profiler or an appropriate synchronized benchmark, warm up and distinguish compilation from steady execution. <code>torch.compile</code> can capture and optimize compatible computation; dynamic Python behaviour and graph breaks affect what it compiles. It is not a promise that every small program becomes faster.</Prose>
    <Prose>Mixed precision changes numerical behaviour and sometimes requires gradient scaling; activation checkpointing trades recomputation for stored intermediates; distributed training introduces communication and loss-normalization contracts. Those mechanisms are taught in <a href="/learn/path/full-curriculum/training-acceleration?module=core-frameworks">Training Acceleration</a>. Keep this lesson&rsquo;s CPU reference as a correctness anchor. No GPU throughput result is claimed here.</Prose>

    <H2>9. Research control: derivatives you can interrogate</H2>
    <Prose>Not every research question asks for a scalar loss gradient. If f(z) = [z₁², z₂²], a caller may care about the combination 2f₁ − f₂. Its derivative is the vector–Jacobian product with cotangent [2, −1]: the reverse pass starts from the outputs carrying those weights instead of from a single 1. The drawing traces it at z = [0.3, −0.7].</Prose>
    <figure className="pt-figure">
      <DirectionalProductFigure />
      <figcaption>Forward values in the role colours, reverse values in orange. The cotangent weights each output, and each weight is pulled back through that output&rsquo;s own derivative 2zᵢ.</figcaption>
    </figure>
    <Prose>The result is [2 × 0.6, −1 × (−1.4)] = [1.2, 1.4]. <code>autograd.grad</code> returns this derivative without accumulating it into a leaf&rsquo;s <code>.grad</code>. The cotangent tells the reverse pass which weighted combination of outputs matters.</Prose>
    <Prose>For curvature, forming an entire Hessian is often unnecessary. A Hessian-vector product asks how the gradient changes along one direction. For L(z) = z₁⁴ + z₂⁴ and direction [1, 1], it is [12z₁², 12z₂²] = [1.08, 5.88] at the same point. The program composes <code>torch.func.grad</code> with <code>torch.func.jvp</code> to obtain this product without materializing a dense Hessian. Connect this to <a href="/learn/path/full-curriculum/second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient?module=math-foundations">second-order methods</a> before treating curvature as another tuning trick.</Prose>
    <Prose>A custom <code>autograd.Function</code> lets you supply a forward operation and its reverse rule. A deliberately simple cube makes the interface inspectable: save x, then return upstream × 3x² in backward. Real custom operations need shape/dtype/device behaviour, numerical stability and supported higher derivatives considered together. Prefer ordinary differentiable PyTorch operations unless a custom rule or kernel is actually needed.</Prose>
    <RemoteCodeBlock source="/learn-code/pytorch/pytorch_state_and_gradients.py" filename="pytorch_state_and_gradients.py" title="Executable storage, mode, accumulation, custom derivative and directional-product diagnostics" />
    <Prose>Running it with the versions stated in §7 prints the JSON below. <code>layout</code> repeats the storage investigation with base [[1, 2, 3], [4, 5, 6]] and the assignments 9 through the view and −3 through the copy; <code>accumulated_gradients</code> is the graph investigation&rsquo;s −2.5 then −5; the two mode flags are the grid&rsquo;s eval-with-recording and train-inside-no_grad cells; <code>vjp</code> and <code>hessian_times_ones</code> are the products above, the last printed with float64 rounding.</Prose>
    <CodeBlock language="output" filename="pytorch_state_and_gradients-output.txt">{stateOutput}</CodeBlock>
    <Prose>The program&rsquo;s <code>gradcheck</code> compares the custom derivative against finite differences in float64 at smooth test points, and <code>custom_gradcheck</code> is true. That is evidence for those tested inputs, not a proof across the domain. Test meaningful points away from zero and non-unit upstream weights; a wrong rule can accidentally pass at zero. Avoid using a ReLU kink as though it had an ordinary unique derivative.</Prose>

    <H2>10. Diagnose the boundary that broke</H2>
    <Table caption="Symptoms, mechanisms and discriminating checks" headings={['Symptom', 'Possible mechanism', 'Useful next check']} rows={[
      ['Loss works but task is wrong', 'Broadcasting changed the pairings or labels use the wrong convention', 'Print shapes and hand-calculate a two-row case; assert [B, C] with [B] targets.'],
      ['Parameter has grad=None', 'Disconnected graph, frozen leaf or no backward', 'Inspect requires_grad, loss.grad_fn and the exact path; do not replace None by a fake zero.'],
      ['Memory grows each step', 'A history list keeps tensors that hold graphs', 'Store detached scalars/arrays for reports; inspect references rather than calling empty_cache blindly.'],
      ['Backward reports an in-place modification', 'A saved value changed before its derivative used it', 'Remove the mutation or clone at the ownership boundary; enable anomaly detection for a focused diagnosis.'],
      ['Evaluation changes unpredictably', 'Training mode or stochastic input transform remains active', 'Check eval plus grad mode separately; fix data order and preprocessing.'],
      ['Loaded model disagrees', 'Missing preprocessing, wrong architecture or mode', 'Compare state keys, buffer values and identical input logits before measuring accuracy.'],
    ]} />
    <Prose>Inspect a small deterministic case before scaling. Gradient norms and finite-value checks can locate the first bad layer; hooks can collect targeted diagnostics, but stored tensors and active hooks also have costs. Remove hook handles after the investigation. Anomaly detection is a debugging aid, not a permanent performance setting. Start from one explicit question and collect the state that can answer it.</Prose>

    <section data-lesson-ending="practice">
    <H2>11. Practice and transfer</H2>
    <Prose>Solve these on paper or in a local program; each uses inputs the investigations above do not show. Explain intermediate states as well as final numbers.</Prose>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>1. Trace an alias without executing it</H3><p>Start with [[10, 20, 30], [40, 50, 60]]. Transpose it and assign t[2, 1] = 99. Which cell of the untransposed array changes? What if t was made contiguous first?</p><details><summary>Hint</summary><p>Use the transposed strides [1, 3].</p></details><details><summary>Worked feedback</summary><p>Offset 2 + 3 = 5 is cell [1, 2] of the untransposed array, so its 60 becomes 99. With a contiguous copy, the copied cell changes and the untransposed array keeps 60. Confirm both cases in a local tensor and inspect strides rather than relying on displayed shape alone.</p></details></div>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>2. Separate a derivative from a good step</H3><p>A sensor&rsquo;s reading is modelled as y ≈ wx with one gain w. Two calibration rows give x = [1, 3] and y = [3, 9]. Start at w = 0 with the mean half-squared-error loss. Calculate the loss and its derivative, then the loss after one SGD step with rate 0.1 and with rate 0.5. For which rates does a step from any w ≠ 3 reduce the loss?</p><details><summary>Hint</summary><p>Write the loss as a multiple of (w − 3)² first. Then show that a step multiplies the distance to 3 by a factor that depends only on the rate.</p></details><details><summary>Worked feedback</summary><p>The residuals are [−3, −9], so L = (4.5 + 40.5)/2 = 22.5, and the derivative is (−3 − 27)/2 = −15. In general L(w) = ½ · (1 + 9)/2 · (w − 3)² = 2.5(w − 3)², with derivative 5(w − 3). Rate 0.1 moves w to 1.5 and the loss to 2.5 × 2.25 = 5.625. Rate 0.5 moves w to 7.5 and the loss to 2.5 × 20.25 = 50.625: the derivative was correct both times, the second step overshot. A step gives w′ − 3 = (1 − 5η)(w − 3), so the loss falls exactly when |1 − 5η| &lt; 1, that is for 0 &lt; η &lt; 0.4. At η = 0.4 the step jumps to the mirror point (from 0 to 6) with the same loss, and larger rates make it grow.</p></details></div>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>3. Diagnose a missing gradient</H3><p>You freeze a pretrained embedding table with <code>emb.weight.requires_grad_(False)</code> and train only a small linear probe on top of it. To see which words drive one prediction, you call <code>loss.backward()</code> and read <code>emb.weight.grad</code>: it is None. A colleague proposes treating None as zero and reporting that no word matters. Explain what None means here, and obtain the derivative of the loss with respect to the looked-up word vectors without unfreezing the table for training.</p><details><summary>Hint</summary><p>Which tensors in this computation require gradients? A derivative can be requested for any tensor you mark as requiring one, not only for a parameter.</p></details><details><summary>Worked feedback</summary><p>None means autograd never recorded a path to that tensor. The table does not require gradients, so the lookup result <code>e = emb(ids)</code> is a leaf that does not require them either, and backward fills only the probe&rsquo;s parameters. It says nothing about how sensitive the prediction is to the words. Make the looked-up vectors their own input: <code>e = emb(ids).detach().requires_grad_()</code>, compute the loss from <code>probe(e)</code>, then call <code>torch.autograd.grad(loss, e)</code>. It returns a tensor shaped like e, [number of ids, embedding width], and does not accumulate into any <code>.grad</code>. Asking <code>autograd.grad</code> for <code>emb.weight</code> instead raises an error, because that tensor does not require gradients.</p></details></div>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>4. Change the classifier without breaking the comparison</H3><p>Change the hidden width from 12 to 7 in both routes. Identify every shape, saved architecture field and parameter count that changes. Run the same-state loss/gradient/update comparison before training.</p><details><summary>Hint</summary><p>Write each weight and bias shape in the NumPy convention, then count weights and biases separately. Which numbers in the checkpoint describe the architecture?</p></details><details><summary>Worked feedback</summary><p>W₁ becomes [13, 7], b₁ [7], W₂ [7, 3], b₂ [3], or the transposed library weight shapes. The trainable count is 91 + 7 + 21 + 3 = 122; the 26 normalization-buffer numbers stay the same. Update the initialization, the constructor and the checkpoint&rsquo;s hidden width together. Keep the split, dtype, seed conventions and objective fixed so a mismatch has a useful interpretation.</p></details></div>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>5. Make a mode test fail for the right reason</H3><p>A validation helper wraps the forward pass in <code>torch.no_grad()</code> but never calls <code>model.eval()</code>. The model contains <code>nn.BatchNorm1d(1)</code> with fresh statistics: running mean 0, running variance 1 and the default momentum 0.1. One validation batch holds the three values 2, 4 and 6. What does the layer output, and what are its running mean and variance afterwards? Compare with the same batch after <code>model.eval()</code>, and write the helper you would use instead.</p><details><summary>Hint</summary><p>In training mode batch normalization normalizes with the batch&rsquo;s own mean and biased variance, and updates its running statistics with the unbiased variance. Running statistics are buffers, not recorded operations: does <code>no_grad()</code> stop that update?</p></details><details><summary>Worked feedback</summary><p>In training mode the batch mean is 4 and the biased variance 8/3, so the outputs are (x − 4)/√(8/3 + 10⁻⁵) ≈ [−1.2247, 0, 1.2247]. The update still happens under <code>no_grad()</code>: the running mean becomes 0.9 × 0 + 0.1 × 4 = 0.4 and the running variance 0.9 × 1 + 0.1 × 4 = 1.3, using the unbiased variance 4. Validation has silently changed statistics that later evaluation uses, and each output depends on which rows share its batch. After <code>eval()</code> the layer uses the stored statistics, outputs x/√(1 + 10⁻⁵) ≈ [2, 4, 6], and leaves the buffers alone. A correct helper calls <code>model.eval()</code>, runs under <code>no_grad()</code> or <code>inference_mode()</code>, and restores the previous mode afterwards. Test the buffers before and after, not only the outputs.</p></details></div>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>6. Test the derivative rule, not just the loss</H3><p>Temporarily replace the cube&rsquo;s backward factor 3x² by 2x². Explain why x = 0 is an inadequate test. Choose a smooth nonzero input and a non-unit upstream weight to expose the mistake.</p><details><summary>Hint</summary><p>Evaluate both rules at a point where 3x² and 2x² differ, then multiply by the upstream weight.</p></details><details><summary>Worked feedback</summary><p>Both formulas give zero at zero. At x = 2 and upstream 0.5, the correct result is 6 and the wrong result is 4. Restore the correct rule and run gradcheck plus the weighted analytic case. Remove the deliberate bug before using the function in another experiment.</p></details></div>
    <div className="lesson-exercise pt-practice" data-lesson-exercise><H3>7. Specify a resumable experiment</H3><p>A run shuffles 1,000 training rows with <code>DataLoader(dataset, batch_size=10, shuffle=True, generator=g)</code>, accumulates gradients over 4 batches before each AdamW step, and uses dropout. It is killed just after finishing batch 58 of epoch 3, counting batches from 1. What must be saved, and from which batch should a resumed run continue, so that it matches an uninterrupted run? Which of those states does this lesson&rsquo;s checkpoint lack?</p><details><summary>Hint</summary><p>Count the optimizer steps already taken in epoch 3. Where did the gradients of batches 57 and 58 live at the moment of the crash, and when was epoch 3&rsquo;s shuffle order drawn?</p></details><details><summary>Worked feedback</summary><p>Batches 1–56 formed 14 complete AdamW steps; batches 57 and 58 had only been added into <code>.grad</code>. Either checkpoint at accumulation boundaries (after batch 56) and replay 57 and 58 on resume, or save the partial <code>.grad</code> as well. Save the model state with its buffers; the AdamW state (both moment estimates and the step count for every parameter); any scheduler or gradient-scaler state; the epoch and global step counters; the generator state as it was when epoch 3&rsquo;s iterator was created, so that the same permutation is drawn again before skipping the first 56 batches; and the random states that dropout uses (PyTorch CPU and accelerator, plus NumPy or Python if transforms use them). Record the data and code versions too. This lesson&rsquo;s checkpoint holds only weights, buffers, architecture sizes and the selected epoch, so a reloaded model that agrees on logits does not establish exact resumed training.</p></details></div>

    </section>
    <section data-lesson-ending="next">
    <H2>12. What you can now control</H2>
    <Prose>You should be able to trace tensor ownership, state exactly what backward accumulated, enumerate trainable and persistent state, compare manual derivatives and SGD with a library, and reload the same inference computation. For researcher-level control, you can request a weighted output derivative, compute a directional curvature product and falsify a custom backward rule. If one of those remains opaque, return to its small example before adding scale.</Prose>
    <Prose>The next framework lesson, <a href="/learn/path/full-curriculum/jax?module=core-frameworks">JAX</a>, changes the organization: parameters, random keys and optimizer state become explicit inputs and outputs of transformable functions. Carry the same loss, shape and comparison discipline into that approach. Later tooling lessons separate tracking, acceleration, data preparation and modality-specific processing so each responsibility can be tested on its own.</Prose>
    </section>
    <Sources alternatives={<ul>
      <li><a href="https://docs.pytorch.org/tutorials/beginner/nn_tutorial.html" target="_blank" rel="noreferrer">What is torch.nn really?</a> — an official written progression from explicit arithmetic to modules, optimizers and loaders; useful when abstraction steps still feel abrupt.</li>
      <li><a href="https://docs.pytorch.org/tutorials/beginner/introyt/autogradyt_tutorial.html" target="_blank" rel="noreferrer">The Fundamentals of Autograd, video and companion tutorial</a> — a visual alternative for operation graphs and chain rules; the written tutorial covers the same material if you prefer reading.</li>
      <li><a href="https://docs.pytorch.org/tutorials/beginner/basics/intro.html" target="_blank" rel="noreferrer">Learn the Basics</a> — a second complete workflow with another dataset; use it to transfer the contracts rather than memorize this program.</li>
    </ul>}>
      <li><a href="https://docs.pytorch.org/docs/2.14/tensor_view.html" target="_blank" rel="noreferrer">Tensor Views</a> — ownership, strides, contiguity and reshape caveats.</li>
      <li><a href="https://docs.pytorch.org/docs/2.14/notes/autograd.html" target="_blank" rel="noreferrer">Autograd mechanics</a> — graph recording, leaf behaviour, grad modes and in-place restrictions.</li>
      <li><a href="https://docs.pytorch.org/docs/2.14/generated/torch.nn.Module.html" target="_blank" rel="noreferrer">nn.Module reference</a> — registration, persistent buffers and state handling.</li>
      <li><a href="https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html" target="_blank" rel="noreferrer">Saving a general checkpoint</a> — why training continuation includes more than model weights.</li>
      <li><a href="https://docs.pytorch.org/tutorials/intermediate/jacobians_hessians.html" target="_blank" rel="noreferrer">Function transforms and directional derivatives</a> — JVP/VJP/HVP composition.</li>
      <li><a href="https://docs.pytorch.org/docs/2.14/notes/gradcheck.html" target="_blank" rel="noreferrer">Gradcheck mechanics</a> — numerical derivative comparisons and their assumptions.</li>
      <li><a href="https://archive.ics.uci.edu/dataset/109/wine" target="_blank" rel="noreferrer">UCI Wine dataset</a> — dataset provenance, variables and attribution.</li>
    </Sources>
  </div>,
};
