// Topic reading flow: every drawing fits the column and every lab keeps its own state.
import {Prose,H2,H3,CodeBlock} from '../../components/content';
import {Math as InlineMath,MathBlock} from '../../components/content/Math.jsx';
import {MinibatchTable as NeuralTable,MinibatchDeliveryDrawing,MinibatchScalarDrawing,MinibatchMeanDrawing,MinibatchAccumulationDrawing,MinibatchUpdateDrawing} from '../../components/lesson-labs/MinibatchLoopFlowFigures.jsx';
import {MinibatchScalarInvestigation,MinibatchMassFigure,MinibatchMassInvestigation,MinibatchNormalizationInvestigation,MinibatchNormalizationWorkedDrawing,MinibatchSampleInvestigation,MinibatchMemoryInvestigation} from '../../components/lesson-labs/MinibatchLoopFlowLabs.jsx';
import {MinibatchInfluenceDrawing,MinibatchLifetimeDrawing,MinibatchLoopDrawing,MinibatchLateMassDrawing,MinibatchTargetDrawing,MinibatchLossAlignmentDrawing,MinibatchRunningDrawing,MinibatchDropoutInvestigation,MinibatchCurvatureDrawing,MinibatchClippingDrawing,MinibatchRegularizerDrawing,MinibatchAmpDrawing,MinibatchDdpDrawing} from '../../components/lesson-labs/MinibatchLoopBoundaryFigures.jsx';
import {MinibatchIrisProvider,MinibatchIrisStatus,MinibatchFlowerAnatomy,MinibatchIrisInvestigation,MinibatchMeasuredHistory,MinibatchFlowProgram,MinibatchFlowFiles} from '../../components/lesson-labs/MinibatchLoopFlowStudy.jsx';
export default {title:'Mini-batches, Training Loops and Gradient Accumulation',readTime:'Reading, live investigations and independent practice',content:()=> <div className="neural-lesson neural-lesson-neutral minibatch-flow lesson-flow"><MinibatchIrisProvider>
<Prose opening="exploration">{""}<strong>{"Explore as you read."}</strong>{" Change examples and their microbatch boundaries, then follow the loss derivatives into a shared gradient buffer and one optimizer update. Compare unequal target weights and physical normalization groups to discover when the same rows no longer define the same computation."}</Prose>

<Prose>{"Your model can process twelve examples at a time, but you want one update to use thirty-two. Can you run three forward/backward passes and obtain the same update as a batch of thirty-two? Yes, for an appropriate computation—but the last eight examples must receive the same per-example influence as the first twenty-four. Calling every microbatch's loss "}<code>{".mean()"}</code>{" and averaging those three numbers gives a different objective."}</Prose>

<Prose>{"This lesson makes a training loop inspectable. You will follow examples, predictions, losses, gradients, parameters and optimizer memory as separate objects, then build an offline flower classifier whose full-batch and accumulated updates agree. The central question is: "}<strong>{"which examples contribute to this update, with what weight, evaluated at which parameters?"}</strong>{""}</Prose>

<Prose opening="route">{""}<strong>{"First pass:"}</strong>{" read §§1–6, run the scalar trace in §4 and the Iris program in §6, and attempt practices 1–4. Use the state and denominator investigations as you encounter them. You should finish able to write a correct accumulation loop and explain its final partial group. §§7–9 are deeper branches on batch-dependent computation, numerical precision and distributed training; return to these before applying accumulation to such models. Practice 5 tests that transfer. "}</Prose>

<Prose opening="prerequisites">{"You need to read a two-dimensional array, recognize a scalar derivative, and know that a gradient tells an optimizer how a local change affects loss. Review "}<a href={"/learn/topic/numpy-arrays-broadcasting-vectorization"}>{"NumPy: Arrays, Broadcasting & Vectorization"}</a>{" for shapes and reductions, and "}<a href={"/learn/topic/backpropagation-automatic-differentiation"}>{"Backpropagation & Automatic Differentiation"}</a>{" for the chain rule. We refresh the particular derivative needed below. No GPU is required for the programs."}</Prose>

<H2>{"1. How can 32 examples share one update if only 12 fit?"}</H2>

<Prose>{"One record is an input paired with the answer used to judge it. The first drawing keeps all 32 records in one update, delivered twelve at a time. The second separates delivery from updates on a ten-record traversal."}</Prose>

<MinibatchDeliveryDrawing/>

<Prose>{"An "}<strong>{"example"}</strong>{" is one input and its target. A "}<strong>{"mini-batch"}</strong>{" groups examples for a computation. An "}<strong>{"epoch"}</strong>{" is a pass through a specified training sampling procedure, commonly one shuffled traversal of the training rows. An "}<strong>{"optimizer step"}</strong>{" applies an update to parameters and, when present, optimizer state. A "}<strong>{"microbatch"}</strong>{" is a smaller chunk whose gradient contributes to an update shared with other chunks. The examples combined for that update form its "}<strong>{"effective batch"}</strong>{"."}</Prose>

<Prose>{"For ten examples, microbatch size four, and two microbatches per update, the sequence is:"}</Prose>

<CodeBlock language={"text"} filename={"ten-example-schedule.txt"}>{"examples:       [a b c d] [e f g h] | [i j]\nmicrobatch:         1         2     |   3\neffective batch: [------- 8 ------]|[-- 2 --]\noptimizer step:                   1          2\nepoch:          [------------ one traversal ------------]"}</CodeBlock>

<Prose>{"With a finite ordinary map-style dataset of size "}<InlineMath>{"N"}</InlineMath>{", microbatch limit "}<InlineMath>{"b"}</InlineMath>{", and "}<InlineMath>{"K"}</InlineMath>{" chunks per update, keeping all rows and flushing at each epoch end gives "}<InlineMath>{"C_{\\text{chunks}}=\\lceil N/b\\rceil"}</InlineMath>{" microbatches and "}<InlineMath>{"U=\\lceil C_{\\text{chunks}}/K\\rceil"}</InlineMath>{" updates. Write down the sampling and remainder policy before using this formula. Sampling with replacement can revisit a row and omit another within an epoch; a streaming dataset may instead define an epoch by a fixed number of draws."}</Prose>

<Prose>{"The loader decides which examples arrive and how they are collated into tensors. The loop decides when to update. For example, PyTorch's "}<code>{"DataLoader(..., batch_size=4, shuffle=True, drop_last=False)"}</code>{" provides batches, but does not create accumulation boundaries for you. "}<code>{"drop_last=True"}</code>{" discards a loader's short final batch; it does not repair an incorrectly scaled accumulation group. Keep it a deliberate data policy. "}<a href={"https://docs.pytorch.org/docs/2.14/data.html#loading-batched-and-non-batched-data"}>{"PyTorch data loading reference"}</a>{"."}</Prose>

<Prose>{"Why group examples at all? Matrix operations can reuse data and amortize framework overhead across rows. Meanwhile, averaging gradients makes the update depend less on any one sampled example. Batch size therefore affects memory, computation and the statistical path taken through training. Gradient accumulation primarily changes how an effective batch fits into working memory. It still performs the microbatches' work; it is not a promise of faster training. "}<a href={"https://d2l.ai/chapter_optimization/minibatch-sgd.html"}>{"Dive into Deep Learning, §12.5"}</a>{"."}</Prose>

<Prose>{""}<strong>{"Pause:"}</strong>{" If you change microbatch size but preserve each effective group and its one optimizer step, which clock can change? The number of forward/backward calls can change while the number of examples and updates stays fixed. If instead you step after every newly sized batch, you change the update clock too."}</Prose>

<H2>{"2. What does one example ask the parameter to change?"}</H2>

<Prose>{"Delivery alone says nothing about which value should change. Zoom into one input "}<InlineMath>{"x=1"}</InlineMath>{" and target "}<InlineMath>{"y=2"}</InlineMath>{", with an adjustable weight "}<InlineMath>{"w=0"}</InlineMath>{". The first drawing is the forward circuit: solid arrows compute a prediction and a loss. The second is the reverse circuit: dashed arrows carry the effect of a small weight change backward."}</Prose>

<MinibatchScalarDrawing/>

<Prose>{"Read the forward circuit from the top: "}<InlineMath>{"x\\times w"}</InlineMath>{" gives prediction "}<InlineMath>{"p=0"}</InlineMath>{"; subtracting the target 2 gives residual "}<InlineMath>{"r=-2"}</InlineMath>{", the signed prediction error. Squaring "}<InlineMath>{"r"}</InlineMath>{" and multiplying by one-half gives a row loss of 2. The reverse circuit starts with a seed of 1 at the loss, then multiplies by the residual −2, by the subtraction's factor 1 and by the input "}<InlineMath>{"x=1"}</InlineMath>{". It delivers a credit of −2 to "}<InlineMath>{"w"}</InlineMath>{" without changing "}<InlineMath>{"w=0"}</InlineMath>{". The target is data, so it never receives an optimizer update."}</Prose>

<Prose>{"Use a single adjustable weight "}<InlineMath>{"w"}</InlineMath>{" and prediction "}<InlineMath>{"\\hat y_i=w x_i"}</InlineMath>{". These three constructed rows keep the arithmetic visible:"}</Prose>

<NeuralTable caption={"Three constructed rows at w = 0"} headers={[<>{"Row"}</>,<>{"Input "}<InlineMath>{"x_i"}</InlineMath>{""}</>,<>{"Target "}<InlineMath>{"y_i"}</InlineMath>{""}</>,<>{"Prediction at "}<InlineMath>{"w=0"}</InlineMath>{""}</>,<>{"Half-squared loss "}<InlineMath>{"\\ell_i=\\frac12(wx_i-y_i)^2"}</InlineMath>{""}</>,<>{"Derivative "}<InlineMath>{"(wx_i-y_i)x_i"}</InlineMath>{""}</>]} rows={[[<>{"a"}</>,<>{"1"}</>,<>{"2"}</>,<>{"0"}</>,<>{"2"}</>,<>{"−2"}</>],[<>{"b"}</>,<>{"2"}</>,<>{"0"}</>,<>{"0"}</>,<>{"0"}</>,<>{"0"}</>],[<>{"c"}</>,<>{"3"}</>,<>{"1"}</>,<>{"0"}</>,<>{"0.5"}</>,<>{"−3"}</>]]} />

<Prose>{"The derivative follows the chain rule: changing "}<InlineMath>{"w"}</InlineMath>{" changes the prediction by "}<InlineMath>{"x_i"}</InlineMath>{" times as much, while changing the prediction changes half-squared loss at rate "}<InlineMath>{"wx_i-y_i"}</InlineMath>{". Multiplying those local effects gives the last column. The half factor cancels the derivative of the square. PyTorch's ordinary MSE loss has no half factor; our scalar examples explicitly include it."}</Prose>

<Prose>{"The three losses and three parameter credits now enter parallel reductions. Both divide by the same actual count "}<InlineMath>{"D=3"}</InlineMath>{"."}</Prose>

<MinibatchMeanDrawing/>

<Prose>{"The objective is the "}<strong>{"mean per example"}</strong>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}L(w)=\\frac{1}{3}\\sum_{i=1}^{3}\\ell_i(w),\\\\\nL(0)=\\frac{2+0+0.5}{3}=\\frac56,\\\\\ng=\\frac{-2+0-3}{3}=-\\frac53.\\end{gathered}"}</MathBlock></div>

<Prose>{"The completed credit reaches a separate update junction. Set the optimizer memory to zero for this first step."}</Prose>

<MinibatchUpdateDrawing/>

<Prose>{"A gradient is not a parameter change. Plain stochastic gradient descent (SGD) makes the separate decision "}<InlineMath>{"w_{\\text{new}}=w-\\eta g"}</InlineMath>{". With learning rate "}<InlineMath>{"\\eta=0.1"}</InlineMath>{", the new weight is "}<InlineMath>{"1/6"}</InlineMath>{". Its predictions are now "}<InlineMath>{"[1/6,1/3,1/2]"}</InlineMath>{". On the same three rows the mean loss is "}<InlineMath>{"67/108\\approx0.620370"}</InlineMath>{", down from "}<InlineMath>{"5/6\\approx0.833333"}</InlineMath>{". The update reduced the combined loss even though row b became less accurate. A mean objective negotiates among examples."}</Prose>

<H2>{"3. How can separate backward calls build the same update?"}</H2>

<Prose>{"The forward circuit is the same as before. Split the three records into [a, b] and [c], and keep the old "}<InlineMath>{"w"}</InlineMath>{" in both circuits."}</Prose>

<MinibatchAccumulationDrawing/>

<Prose>{"Return to rows a, b, c and split them into microbatches "}<code>{"[a,b]"}</code>{" and "}<code>{"[c]"}</code>{". Hold "}<InlineMath>{"w=0"}</InlineMath>{" throughout both forward/backward passes. The first chunk contributes the derivative of "}<InlineMath>{"(\\ell_a+\\ell_b)/3"}</InlineMath>{", which is "}<InlineMath>{"-2/3"}</InlineMath>{". The second contributes the derivative of "}<InlineMath>{"\\ell_c/3"}</InlineMath>{", which is "}<InlineMath>{"-1"}</InlineMath>{". Adding them gives "}<InlineMath>{"-5/3"}</InlineMath>{", exactly the derivative of the full objective from §2."}</Prose>

<Prose>{"Let "}<InlineMath>{"\\theta"}</InlineMath>{" collect all adjustable model parameters; in the scalar case it contains only "}<InlineMath>{"w"}</InlineMath>{". The mathematical reason is linearity of differentiation. If "}<InlineMath>{"S_j(\\theta)"}</InlineMath>{" is the sum of losses in chunk "}<InlineMath>{"j"}</InlineMath>{" and "}<InlineMath>{"D"}</InlineMath>{" is the total number of contributing examples, then"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}\\nabla_\\theta \\left(\\frac{\\sum_j S_j(\\theta)}{D}\\right)\\\\\n=\\sum_j\\nabla_\\theta\\left(\\frac{S_j(\\theta)}{D}\\right).\\end{gathered}"}</MathBlock></div>

<Prose>{"The denominator is fixed by the data in this group, not learned. Each call to "}<code>{".backward()"}</code>{" adds another derivative to the existing gradient slots. Fresh forwards produce fresh computation graphs, so ordinary accumulation does not require "}<code>{"retain_graph=True"}</code>{". After each backward pass, that chunk's saved activations can be released; the gradient tensors survive."}</Prose>

<H3>{"Parameters, gradients and optimizer memory have different lifetimes"}</H3>

<Prose>{"The parameter persists across training. A gradient slot holds contributions for the next update. Optimizer state can retain information from earlier updates. For example, a simple momentum convention is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}v_t=\\mu v_{t-1}+g_t,\\\\ w_{t+1}=w_t-\\eta v_t.\\end{gathered}"}</MathBlock></div>

<Prose>{"The second update keeps the preceding group's gradient in optimizer memory. Here the next group's gradient "}<InlineMath>{"g=+1"}</InlineMath>{" arrives, while the previous "}<InlineMath>{"v=-5/3"}</InlineMath>{" still enters the multiplication."}</Prose>

<MinibatchUpdateDrawing weight={1/6} gradient={1} rate={.1} momentum={.9} previousBuffer={-5/3} showMemory/>

<Prose>{"The coefficient "}<InlineMath>{"\\mu"}</InlineMath>{" controls memory. Starting with "}<InlineMath>{"v_0=0"}</InlineMath>{", the first update agrees with plain SGD. Suppose the next effective group has gradient "}<InlineMath>{"+1"}</InlineMath>{", with "}<InlineMath>{"\\mu=0.9"}</InlineMath>{". Then "}<InlineMath>{"v=0.9(-5/3)+1=-0.5"}</InlineMath>{" and the weight moves from "}<InlineMath>{"1/6"}</InlineMath>{" to "}<InlineMath>{"13/60\\approx0.216667"}</InlineMath>{". It still moves upward because stored momentum outweighs the current gradient. PyTorch SGD agrees with this convention for our zero dampening, no Nesterov, no weight decay setup. Its broader parameter choices have additional semantics. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.SGD.html"}>{"SGD reference"}</a>{"."}</Prose>

<Prose>{""}<code>{"optimizer.zero_grad(set_to_none=True)"}</code>{" resets gradient slots, not weights or momentum. "}<code>{"None"}</code>{" means no gradient has been computed; it is distinct from a tensor of zeros. PyTorch optimizers skip parameters with "}<code>{"grad=None"}</code>{", whereas a zero gradient can still allow an update through existing optimizer state or weight decay. This distinction is useful when a branch uses only some parameters. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.Optimizer.zero_grad.html"}>{"zero_grad reference"}</a>{"."}</Prose>

<Prose>{"The normal lifecycle is: "}<strong>{"clear → forward → loss → backward → optional gradient processing → step"}</strong>{". Clearing immediately after the preceding step also works if the first group's gradients start clear. "}<code>{"model.train()"}</code>{" selects training behavior; it does not start this lifecycle or change weights by itself. "}<a href={"https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html"}>{"PyTorch optimization tutorial"}</a>{"."}</Prose>

<Prose>{"Each chunk owns fresh prediction and residual values; its reverse path has already added the parameter credit into an independent surviving slot."}</Prose>

<MinibatchLifetimeDrawing/>

<Prose>{"The equality concerns a particular objective evaluated at the same parameters with the same per-example computation. Use it when examples do not interact across chunks, randomness is absent or aligned, and optimizer state advances once after the complete sum. Batch-dependent layers and cross-example losses are examined in §7. Floating-point summation order can cause small differences even when the mathematical update is identical."}</Prose>

<H3>{"Why averaging microbatch means can change the question"}</H3>

<Prose>{"Before differentiating, compare how much objective mass reaches each row."}</Prose>

<MinibatchInfluenceDrawing/>

<Prose>{"Our first chunk's mean loss has gradient "}<InlineMath>{"(-2+0)/2=-1"}</InlineMath>{". The second chunk's mean has gradient "}<InlineMath>{"-3"}</InlineMath>{". Averaging those means gives "}<InlineMath>{"(-1-3)/2=-2"}</InlineMath>{", leading to weight "}<InlineMath>{"0.2"}</InlineMath>{" instead of "}<InlineMath>{"1/6"}</InlineMath>{"."}</Prose>

<Prose>{"The error is visible before calculus. Under an equal average of chunk means, rows a and b each get coefficient "}<InlineMath>{"1/4"}</InlineMath>{", while c gets "}<InlineMath>{"1/2"}</InlineMath>{". Under the intended example mean, all three coefficients are "}<InlineMath>{"1/3"}</InlineMath>{"."}</Prose>

<Prose>{"If chunk "}<InlineMath>{"j"}</InlineMath>{" contains "}<InlineMath>{"n_j"}</InlineMath>{" examples and its mean loss is "}<InlineMath>{"\\bar L_j"}</InlineMath>{", the correct combination is"}</Prose>

<div className="neural-equation"><MathBlock>{"L=\\sum_j\\frac{n_j}{\\sum_k n_k}\\bar L_j."}</MathBlock></div>

<Prose>{"Dividing each mean by the number of chunks is the special case where all their denominators are equal. Count what the loss averages; do not assume every tensor called a batch contains the same amount of supervision."}</Prose>

<H3>{"Change the rows, the boundaries and the update policy"}</H3>

<Prose>{"The labs below start from a different constructed case: rows "}<InlineMath>{"a=(1,1)"}</InlineMath>{", "}<InlineMath>{"b=(2,2)"}</InlineMath>{", "}<InlineMath>{"c=(4,1)"}</InlineMath>{" as (input, target) pairs, starting weight "}<InlineMath>{"w=0"}</InlineMath>{" and chunks [a, b] then [c]. Its correct derivative is −3 and the plain-SGD update gives "}<InlineMath>{"w=0.3"}</InlineMath>{". Each lab keeps its own copy of this case, so an edit in one lab leaves the others at this starting point. Typed fields accept any number in range; an invalid entry leaves the drawing at the last valid value."}</Prose>

<Prose>{"First, what does one row contribute? Pick a row and change its input or target; the drawing traces the prediction and residual, and the readout gives that row's raw credit and the group mean."}</Prose>

<MinibatchScalarInvestigation question="row"/>

<Prose>{"The row's credit is its residual times its input. How does group membership enter? Add or remove rows: both the numerator and the actual count change, and the remaining rows keep their names."}</Prose>

<MinibatchScalarInvestigation question="records"/>

<Prose>{"Does the chunk boundary matter? Move it: the separate chunk sums change, but the completed derivative at the old "}<InlineMath>{"w"}</InlineMath>{" stays fixed."}</Prose>

<MinibatchScalarInvestigation question="boundary"/>

<Prose>{"What turns the completed credit into a step? Change the rate "}<InlineMath>{"\\eta"}</InlineMath>{": it scales the parameter change. In this first update the memory starts empty, so "}<InlineMath>{"\\mu=0.9"}</InlineMath>{" gives the same weight as "}<InlineMath>{"\\mu=0"}</InlineMath>{"; the momentum drawing above showed how memory changes a second update. A zero rate leaves the parameter in place even though backward and memory operations still occur."}</Prose>

<MinibatchScalarInvestigation question="rate"/>

<Prose>{"What goes wrong with a misplaced clear or step? Clearing before each chunk keeps only the last chunk's credit; in this case it changes the final weight from 0.3 to "}<InlineMath>{"2/15"}</InlineMath>{". Stepping after each chunk instead sends the changed weight into the next forward. It yields "}<InlineMath>{"19/90"}</InlineMath>{" with plain SGD and "}<InlineMath>{"13/36"}</InlineMath>{" with "}<InlineMath>{"\\mu=0.9"}</InlineMath>{". Choose a policy and step through its operations: the drawing follows the weight, credit and memory stores, and its lower arrays hold the residuals and credits of the most recent forward, which belong to the weight used at that forward. The table compares the policy's final state with the correct loop."}</Prose>

<MinibatchScalarInvestigation question="trace"/>

<H2>{"4. How does this become an actual training loop?"}</H2>

<Prose>{"The surviving gradient slot now defines the loop boundary. Clear it once, process each physical chunk, step once, and repeat with the actual tail count."}</Prose>

<MinibatchLoopDrawing/>

<Prose>{"This complete program implements the scalar calculation. Save it as "}<code>{"trace_update.py"}</code>{", or download it below. Run "}<code>{"python -B trace_update.py"}</code>{" with PyTorch installed. The output shown below came from Python 3.12.14 and PyTorch 2.14.0 on CPU in float64."}</Prose>

<MinibatchFlowProgram file="trace_update.py"/>

<Prose>{"Executed output, rounded to six decimals:"}</Prose>

<CodeBlock language={"text"} filename={"trace_update-output.txt"}>{"start w=0.000000 grad=None\nbackward [0, 1] grad=-0.666667 w=0.000000\nbackward [2] grad=-1.666667 w=0.000000\nstep w=0.166667 momentum=-1.666667\nclear grad=None w=0.166667"}</CodeBlock>

<Prose>{"The two lines labeled "}<code>{"backward"}</code>{" recover the separate contributions in §3. The final clear keeps both the learned weight and momentum. Logging uses scalar values; accumulating graph-connected losses into a list and calling backward only at the end would keep the chunks' graphs alive and undermine the activation-memory purpose."}</Prose>

<H3>{"The final partial group is an actual update"}</H3>

<Prose>{"For the ten-row example in §1, the effective groups have sizes eight and two. Divide the first group's summed losses by eight and the last group's summed losses by two. If you keep dividing each microbatch mean by the nominal "}<InlineMath>{"K=2"}</InlineMath>{", the last group contains only one mean and receives half the intended gradient. If you step only when a microbatch index is divisible by two, the final two examples never produce an update."}</Prose>

<Prose>{"If the mass arrives late, keep the raw numerator and the mass separately until the boundary."}</Prose>

<MinibatchLateMassDrawing/>

<Prose>{"A clear implementation first defines an effective group, counts its actual denominator, then iterates through that group's microbatches. You can buffer its indices or input tensors without keeping their forward graphs. The Iris program uses precisely this layout. Another approach accumulates derivatives of unnormalized loss sums and divides each populated gradient by the final denominator before clipping and stepping. That approach is useful when the denominator becomes known while streaming; it needs extra care with mixed precision as described in §9."}</Prose>

<Prose>{"Keeping a small final group is an explicit optimization choice: each completed group produces one update of its own mean loss, so individual examples in a smaller final group receive a larger coefficient in that update. Matching a large-batch reference means matching this same sequence of groups. You can instead drop or carry the tail into the next epoch, but then you have chosen a different data/update schedule and should count it accordingly."}</Prose>

<H3>{"Implement the buffer directly"}</H3>

<Prose>{"The scalar chain rule already gave each row's credit. For a feature vector "}<InlineMath>{"X_i"}</InlineMath>{", the prediction is the dot product "}<InlineMath>{"X_i\\cdot w"}</InlineMath>{" and its half-square derivative is "}<InlineMath>{"(X_i\\cdot w-y_i)X_i"}</InlineMath>{". A constant feature column acts as a bias. Each coordinate gets its own persistent slot. With fixed nonnegative mass "}<InlineMath>{"q_i"}</InlineMath>{", multiply that derivative by "}<InlineMath>{"q_i"}</InlineMath>{", add across chunks, then divide by the positive total "}<InlineMath>{"D"}</InlineMath>{". Zero-mass rows contribute nothing."}</Prose>

<Prose>{"For one row "}<InlineMath>{"X=[2,-1,1]"}</InlineMath>{", "}<InlineMath>{"w=[0.2,-0.1,0.3]"}</InlineMath>{", "}<InlineMath>{"y=1"}</InlineMath>{", the prediction is 0.8 and the residual −0.2; its credit vector is "}<InlineMath>{"[-0.4,0.2,-0.2]"}</InlineMath>{". This is the scalar circuit repeated over feature coordinates, with the sum replacing one multiplication."}</Prose>

<Prose>{""}<code>{"manual-gradient-accumulation.py"}</code>{" implements those products and the external buffer in NumPy. "}<code>{"group_inputs"}</code>{" validates complete, unique partition coverage before computation. "}<code>{"accumulate"}</code>{" allocates one parameter-sized G outside the chunk loop; known-mass mode adds raw_credit/D, while late-mass mode divides the completed raw G only once. Workspace for active features and residuals is bounded by one chunk; parameters and the persistent buffer cost O(feature count). Partition coverage validation stores O(row count) indices; the returned teaching trace keeps O(chunk count × feature count) buffer copies and all given indices. Finite validation scans bounded blocks. Float64 input arrays are read without writes; coercing lists or another dtype can allocate input storage. Returned parameter and memory arrays are independent, and rejected arithmetic cannot mutate the inputs."}</Prose>

<MinibatchFlowProgram file="manual-gradient-accumulation.py"/>

<Prose>{"The library route uses the same float64 vectors, row masses, old parameters and exact previous momentum buffer. A sum reduction plus actual D feeds each PyTorch backward; one optimizer step follows the complete sum. The program compares every derivative and returned parameter/memory coordinate, including an uneven vector case with one zero-mass chunk. It also distinguishes an absent gradient from a zero vector and rejects dropped, duplicated, out-of-range, noninteger, zero-total-mass and overflowing cases. Run "}<code>{"python -B manual-gradient-accumulation.py"}</code>{"; the worked scalar credit is −5/3, the off-quarter scalar credit is 1/75, and weights [0.3, 0.1, 0.7] in that changed case give −1/110. No training or file writing occurs."}</Prose>

<Prose>{"The "}<a href={"/learn-assets/backpropagation/teaching-autodiff.py"}>{"scratch reverse-mode engine"}</a>{" from the Backpropagation lesson clears all reachable gradients on every backward call. To compose it with this loop, allocate external parameter-sized buffers, run a fresh chunk's backward, copy/add each parameter's fresh gradient into those buffers, and release that chunk's graph. After the final chunk, pass the external buffers into the optimizer. PyTorch leaves already populated leaf gradients in place and adds; the scratch engine requires the explicit external add. Their shared chain rule does not imply identical gradient-lifetime defaults."}</Prose>

<Prose>{"Keep the downloaded "}<code>{"teaching-autodiff.py"}</code>{" beside the following script. Importing it defines the engine without running its example training functions. The external slot survives its two fresh backwards:"}</Prose>

<CodeBlock language={"python"} filename={"external_buffer.py"}>{"import importlib.util\nimport numpy as np\n\nspec = importlib.util.spec_from_file_location(\"teaching\", \"teaching-autodiff.py\")\nengine = importlib.util.module_from_spec(spec)\nspec.loader.exec_module(engine)\nTensor = engine.Tensor\nx, y = np.array([1., 2., 3.]), np.array([2., 0., 1.])\nw = Tensor(0., requires_grad=True)\nG = np.zeros_like(w.data)\nfor rows in ([0, 1], [2]):\n    error = w * Tensor(x[rows]) - Tensor(y[rows])\n    loss = (error * error).sum() * (.5 / len(x))\n    loss.backward()                   # clears reachable engine grads first\n    G += w.grad.copy()                # external addition preserves old credit\nw_new = Tensor(w.data - .1 * G, requires_grad=True)\nprint(\"group gradient\", float(G), \"new weight\", float(w_new.data))"}</CodeBlock>

<Prose>{"It prints gradient −5/3 and new weight 1/6 up to float64 rounding. Each engine backward computes only its current chunk's derivative; the explicitly copied G is what matches PyTorch's leaf accumulation. This is a composition of the reused differentiation engine and plain SGD, while the complete manual program handles weighted vector data and momentum."}</Prose>

<Prose>{"The "}<a href={"/learn-assets/gradient-variants/optimizer_library_bridge.py"}>{"full optimizer bridge"}</a>{" returns new state and uses its own fixed hyperparameters. Our local recurrence is "}<InlineMath>{"v_{\\text{new}}=\\mu v_{\\text{old}}+g"}</InlineMath>{", "}<InlineMath>{"w_{\\text{new}}=w-\\eta v_{\\text{new}}"}</InlineMath>{", with no dampening, Nesterov or decay. Goodfellow's book often stores velocity in parameter-change units instead: "}<InlineMath>{"u_{\\text{new}}=\\mu u_{\\text{old}}-\\eta g"}</InlineMath>{" and "}<InlineMath>{"w_{\\text{new}}=w+u_{\\text{new}}"}</InlineMath>{". With a fixed rate, "}<InlineMath>{"u=-\\eta v"}</InlineMath>{" connects the two conventions; changing the rate requires care with that correspondence."}</Prose>

<H2>{"5. What is one unit of influence?"}</H2>

<Prose>{"So far every row owned one equal share. Now give each row an importance weight and an inclusion decision. Their product "}<InlineMath>{"q"}</InlineMath>{" is that row's objective mass. As (input, target, weight) the rows are "}<InlineMath>{"a=(1,1,1)"}</InlineMath>{", "}<InlineMath>{"b=(2,1,1)"}</InlineMath>{", "}<InlineMath>{"c=(3,2,3)"}</InlineMath>{" and "}<InlineMath>{"d=(1,4,0)"}</InlineMath>{", with d ignored; the drawing numbers them 1 to 4. At "}<InlineMath>{"w=0"}</InlineMath>{", chunk [a, b] has numerator −3 and mass 2; [c, d] has numerator −18 and mass 3."}</Prose>

<MinibatchMassFigure/>

<Prose>{"For a scalar prediction per example, example count was the denominator. Other losses can average over pixels, tokens, output coordinates or target weights. Write the group objective as"}</Prose>

<div className="neural-equation"><MathBlock>{"L=\\frac{\\sum_i a_i m_i\\ell_i}{\\sum_i a_i m_i},"}</MathBlock></div>

<Prose>{"where "}<InlineMath>{"a_i\\ge0"}</InlineMath>{" is a fixed importance weight and "}<InlineMath>{"m_i\\in\\{0,1\\}"}</InlineMath>{" indicates whether item "}<InlineMath>{"i"}</InlineMath>{" contributes. Its numerator and denominator add across chunks. This weighted-mean convention is a declared objective; some library losses implement other normalizations."}</Prose>

<Prose>{"Which edits move the result? Change a row's importance or inclusion and both rails change; move a row to another physical group, or add and remove rows, and see which totals respond. Regrouping a fixed set of rows leaves the global numerator and mass alone. In this lab the inputs and targets stay fixed; §3's labs edit them."}</Prose>

<MinibatchMassInvestigation question="edit"/>

<Prose>{"With total mass 5, the derivative is "}<InlineMath>{"-21/5=-4.2"}</InlineMath>{". Equal positive-mass chunk means give −3.75; division by the three included rows gives −7, and division by all four slots gives −5.25. These coefficients define different objectives. Ignore empty-mass chunks when averaging positive-mass chunk means. The next lab compares each rule with the weighted mean on its own copy of the rows; its buttons also build the null cases discussed below: equal group masses, identical credits and an all-ignored group."}</Prose>

<MinibatchMassInvestigation question="compare"/>

<Prose>{"Switch now to two variable-length sequences, rather than the weighted scalar rows. Padding makes the tensor rectangular but adds no eligible target."}</Prose>

<MinibatchTargetDrawing/>

<Prose>{"For a concrete unequal case, suppose chunk A has two contributing targets with loss sum 2 and chunk B has six with loss sum 18. Their means are 1 and 3. The target-level mean is "}<InlineMath>{"(2+18)/(2+6)=2.5"}</InlineMath>{", whereas the equal mean of chunk means is 2. The same arithmetic applies to derivatives because both routes differentiate these differently weighted objectives."}</Prose>

<Prose>{"In language modeling, a batch can contain two sequences of different lengths. If one has two eligible next-token targets and the other six, a token mean gives the longer sequence three times the total mass. A sequence mean first averages each sequence's tokens, then weights the two sequences equally. Both can be intentional objectives; they answer different questions. Padding that carries no target must not increase either one's target count. Target shifting and causal attention are developed in "}<a href={"/learn/topic/language-model-batches-attention-masks-loss-alignment"}>{"Language-Model Batches, Attention Masks & Loss Alignment"}</a>{", a later curriculum entry."}</Prose>

<Prose>{"The library numerator and denominator must match the declared target kind. Here integer targets [0, 1, 1, ignore] with class weights [1, 3] contribute mass 7; a separate causal example shifts the target one position ahead."}</Prose>

<MinibatchLossAlignmentDrawing/>

<Prose>{"Common PyTorch conventions need separate attention:"}</Prose>

<NeuralTable caption={"What each common loss setup sums and divides by"} headers={[<>{"Loss setup"}</>,<>{"What to sum"}</>,<>{"Denominator for the stated mean"}</>]} rows={[[<>{"Unweighted class-index cross-entropy"}</>,<>{"Loss for each eligible target"}</>,<>{"Number of nonignored targets"}</>],[<>{"Class-index cross-entropy with class weights, no label smoothing here"}</>,<>{"Class-weighted target losses"}</>,<>{"Sum of the eligible targets' class weights"}</>],[<>{"Cross-entropy with probability targets and class weights"}</>,<>{"Class-weighted cross-entropy per target distribution"}</>,<>{"Number of target positions; it does not use the preceding class-weight denominator"}</>],[<>{"MSE over a tensor with multiple output coordinates"}</>,<>{"All squared coordinate errors"}</>,<>{"Number of error elements, unless you explicitly construct another reduction"}</>],[<>{"Our half-squared scalar regression"}</>,<>{"Half-squared error per row"}</>,<>{"Number of rows, or declared weight sum"}</>]]} />

<Prose>{"The cross-entropy distinction and "}<code>{"ignore_index"}</code>{" semantics come from the current "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.CrossEntropyLoss.html"}>{"loss reference"}</a>{"; MSE's element reduction is documented in "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.MSELoss.html"}>{"MSELoss"}</a>{". Use "}<code>{"reduction=\"sum\""}</code>{" and an explicitly computed group denominator when implementing these objectives across uneven chunks. Do not divide once in the loss and again in the gradient unless the second factor is the intended chunk weight."}</Prose>

<Prose>{"If a whole group has no eligible target mass, its mean is undefined. Skip that group's update and its update-based scheduler tick, or reject it as an input-construction error. Avoid evaluating an empty mean and then multiplying NaN by zero. A zero-loss sum from an all-ignored microbatch can contribute zero while other chunks make the group's denominator positive; batch-dependent layers may still change state during that forward."}</Prose>

<Prose>{"In the comparison lab above, equal positive group masses give the same row coefficients under chunk and global means. Identical row derivatives can also produce agreement accidentally despite unequal coefficients; inspect the row table before inferring an invariant. With every row ignored, the weighted mean has no defined value."}</Prose>

<H3>{"Target counting in a current trainer"}</H3>

<Prose>{"In Transformers 5.17.0 the custom-loss contract passes "}<code>{"num_items_in_batch"}</code>{" for prediction targets across the effective group. In a causal LM the prediction at position "}<InlineMath>{"i"}</InlineMath>{" targets label "}<InlineMath>{"i+1"}</InlineMath>{", so count eligible labels in "}<code>{"labels[...,1:]"}</code>{"; when the collator provides aligned "}<code>{"shift_labels"}</code>{", count those instead. This caller-provided denominator controls influence across chunks; it cannot undo the coupled-forward cases in §7."}</Prose>

<Prose>{"The following is an API correspondence excerpt for ordinary padded causal labels, not a complete pretrained-model trainer. The caller validates a positive group count and passes it unchanged to every call. No model download or Trainer execution is part of this CPU lesson."}</Prose>

<CodeBlock language={"python"} filename={"grouped_causal_loss.py"}>{"import torch.nn.functional as F\n\ndef grouped_causal_loss(outputs, labels, num_items_in_batch):\n    scores = outputs[\"logits\"][..., :-1, :].contiguous()\n    shifted = labels[..., 1:].contiguous()\n    numerator = F.cross_entropy(\n        scores.view(-1, scores.size(-1)), shifted.view(-1),\n        ignore_index=-100, reduction=\"sum\",\n    )\n    return numerator / num_items_in_batch"}</CodeBlock>

<Prose>{"For directly provided "}<code>{"shift_labels"}</code>{", use the collator's matching prediction alignment instead of applying this shift again. "}<a href={"https://huggingface.co/docs/transformers/v5.17.0/grad_accumulation"}>{"Versioned accumulation contract"}</a>{". Fixed "}<InlineMath>{"q"}</InlineMath>{" and "}<InlineMath>{"D"}</InlineMath>{" were assumed above: learned masses or a learned denominator require their own product/quotient derivatives, not the fixed-coefficient shortcut."}</Prose>

<Prose>{"The same accounting governs evaluation logs. Add detached loss numerators and their denominators over the evaluation dataset, then divide once. Averaging batch means during validation reproduces the small-batch weighting error even when no gradients are computed. Accuracies similarly use total correct divided by total eligible targets. A training loss accumulated while the model changes is an online summary across different parameter states; an evaluation pass at epoch end measures one fixed state. Label those differently."}</Prose>

<H2>{"6. Does the same rule work for a real neural network?"}</H2>

<Prose>{"The manual vector derivative is enough to accumulate any correctly computed parameter credit. Switch from constructed scalar rows to real flower measurements; the learned model now contains two connected neuron layers."}</Prose>

<MinibatchFlowerAnatomy/>

<Prose>{"Fisher's Iris data records sepal and petal length and width for three species. The classification question is whether these measurements help distinguish the species. We use a small neural classifier to ask a narrower training-mechanics question: "}<strong>{"can different microbatch partitions produce the same sequence of learned parameters and momentum buffers?"}</strong>{""}</Prose>

<Prose>{"All 150 observations are in "}<a href={"/learn-assets/mini-batches-training-loops-gradient-accumulation/iris.csv"}>{"iris.csv"}</a>{". Features are centimeters and class IDs 0, 1, 2 denote setosa, versicolor and virginica. The data is attributed to Fisher through "}<a href={"https://archive.ics.uci.edu/dataset/53/iris"}>{"UCI Iris"}</a>{", CC BY 4.0. This CSV is exported from scikit-learn 1.9.1's bundled, corrected variant; scikit-learn documents two corrections relative to the older UCI copy. A row ID column and a header were added, and the rows keep the dataset's order. See "}<a href={"/learn-assets/mini-batches-training-loops-gradient-accumulation/data-provenance.md"}>{"data-provenance.md"}</a>{" for the exact version and checksum."}</Prose>

<Prose>{"Before fitting, the program chooses forty rows per species for training and ten per species for validation, using split seed 17. Only training rows determine feature centering and scaling. The validation rows are evaluated at epoch ends and are never differentiated. We keep twenty epochs and the stated hyperparameters fixed, with no search or early stopping. A uniform-probability baseline has mean cross-entropy "}<InlineMath>{"\\log 3\\approx1.098612"}</InlineMath>{"; predicting one constant species is correct on ten of thirty validation rows. There is no separate final test set in this compact teaching experiment."}</Prose>

<Prose>{"The network has shapes "}<code>{"B×4 → B×8 → B×3"}</code>{": a linear layer, tanh, then a linear output layer. It has no dropout or batch normalization. Both runs clone the same initial model, use the same precomputed shuffled row orders, and use SGD with learning rate 0.05 and momentum 0.9. Their effective groups are "}<code>{"32,32,32,24"}</code>{" each epoch. One run processes each entire group; the other partitions thirty-two as "}<code>{"12+12+8"}</code>{", and twenty-four as "}<code>{"12+12"}</code>{". Both make four updates per epoch. Float64 makes the equivalence comparison easy to inspect on CPU."}</Prose>

<Prose>{"Real networks have many parameters, and their gradients have matching shapes. For a batch with "}<InlineMath>{"B"}</InlineMath>{" rows and "}<InlineMath>{"F"}</InlineMath>{" input features, a linear classifier in PyTorch computes"}</Prose>

<div className="neural-equation"><MathBlock>{"X_{B\\times F}W^\\top_{F\\times C}+b_{C}\\longrightarrow\n\\text{logits}_{B\\times C}."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"C"}</InlineMath>{" is the number of classes; logits are raw scores. One integer target per row has shape "}<InlineMath>{"(B,)"}</InlineMath>{". Cross-entropy combines each row's logits and target into a scalar loss after reduction. "}<code>{"backward()"}</code>{" computes a gradient of shape "}<InlineMath>{"(C,F)"}</InlineMath>{" for "}<code>{"nn.Linear.weight"}</code>{" and "}<InlineMath>{"(C,)"}</InlineMath>{" for its bias. Averaging the loss does not average the parameter dimensions away. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.CrossEntropyLoss.html"}>{"CrossEntropyLoss shapes and target conventions"}</a>{"."}</Prose>

<Prose>{"The four inputs are centered and scaled by training-only statistics. "}<InlineMath>{"W_1"}</InlineMath>{" multiplies those four coordinates into eight preactivations, "}<InlineMath>{"b_1"}</InlineMath>{" adds eight biases, and tanh forms "}<InlineMath>{"h"}</InlineMath>{". "}<InlineMath>{"W_2"}</InlineMath>{" then multiplies "}<InlineMath>{"h"}</InlineMath>{" into three logits "}<InlineMath>{"z"}</InlineMath>{"; "}<InlineMath>{"b_2"}</InlineMath>{" adds three output biases. Stable softmax subtracts the largest logit before exponentiating and divides by their sum; "}<InlineMath>{"-\\log p_y"}</InlineMath>{" judges the target class. The ordinary class-index mean here uses one unit of mass per flower."}</Prose>

<MinibatchIrisStatus/>

<Prose>{"How does one flower reach a hidden unit? The upper part of the drawing scales its four measurements with the saved training statistics; the lower part adds one hidden unit's four weighted inputs and its bias, then applies tanh. Pick a flower, a measurement to edit and a hidden unit. The row ID only identifies the flower; it is not a feature."}</Prose>

<MinibatchIrisInvestigation question="measurement"/>

<Prose>{"What does the target change? Change the target independently of the measurements: the same probabilities "}<InlineMath>{"p"}</InlineMath>{" now pay "}<InlineMath>{"-\\log"}</InlineMath>{" of a different class probability."}</Prose>

<MinibatchIrisInvestigation question="target"/>

<Prose>{"Reverse starts with "}<InlineMath>{"\\delta_2=p-\\operatorname{onehot}(y)"}</InlineMath>{". The outer product "}<InlineMath>{"\\delta_2\\otimes h"}</InlineMath>{" gives all 3×8 derivatives of "}<InlineMath>{"W_2"}</InlineMath>{"; "}<InlineMath>{"\\delta_2"}</InlineMath>{" itself gives the three "}<InlineMath>{"b_2"}</InlineMath>{" derivatives. Propagating through "}<InlineMath>{"W_2^\\top"}</InlineMath>{" and tanh's factor "}<InlineMath>{"1-h^2"}</InlineMath>{" gives eight hidden credits "}<InlineMath>{"\\delta_1"}</InlineMath>{". Their outer product with the scaled "}<InlineMath>{"x"}</InlineMath>{" gives the 8×4 derivatives of "}<InlineMath>{"W_1"}</InlineMath>{", and "}<InlineMath>{"\\delta_1"}</InlineMath>{" gives eight "}<InlineMath>{"b_1"}</InlineMath>{" derivatives: 24 + 3 + 32 + 8 = 67. Each row's entire set divides by the same actual group D. Pick a flower and a class/hidden coordinate; the outlined cells follow your choice, and every other cell is filled too."}</Prose>

<MinibatchIrisInvestigation question="coordinate"/>

<Prose>{"Does the chunk capacity change the group's gradient? Compare one complete group under chunk capacities 4, 7, 12 and 32, from the saved initial or epoch-20 state, and with a group of 8, 24 or 32 rows. All 67 derivatives are compared before one hypothetical update consumes the saved momentum. A group of 24 here is the first 24 rows of the first shuffled 32, not the epoch's final group."}</Prose>

<MinibatchIrisInvestigation question="group"/>

<Prose>{"The full runnable program is "}<a href={"/learn-assets/mini-batches-training-loops-gradient-accumulation/train_iris.py"}>{"train_iris.py"}</a>{". Keep it beside "}<code>{"iris.csv"}</code>{"; it needs NumPy and PyTorch and performs no downloads. Run:"}</Prose>

<MinibatchFlowProgram file="train_iris.py"/>

<CodeBlock language={"text"} filename={"run-train-iris.txt"}>{"python -B train_iris.py"}</CodeBlock>

<Prose>{"Read the following central loop with the complete file open. The full file contains the imports, split, normalization, model, fixed orders, evaluation, both training runs and printed results; this excerpt focuses on the update boundary."}</Prose>

<CodeBlock language={"python"} filename={"accumulation_loop.py"}>{"for start in range(0, len(order), 32):\n    group = order[start:start + 32]\n    optimizer.zero_grad(set_to_none=True)\n    for offset in range(0, len(group), microbatch_size):\n        rows = group[offset:offset + microbatch_size]\n        logits = model(features[rows])\n        loss_sum = F.cross_entropy(logits, targets[rows], reduction=\"sum\")\n        (loss_sum / len(group)).backward()\n    optimizer.step()"}</CodeBlock>

<Prose>{""}<code>{"len(group)"}</code>{" is 24 in the final update, not the nominal 32. No optimizer state changes while a group's chunks are being processed. Consequently, the same aggregated gradient reaches the same optimizer state, which produces the same next state. Repeating that argument explains why equivalence extends beyond the first update."}</Prose>

<Prose>{"The run records every epoch rather than only a favorable final score. Loss and accuracy use separate plots, with a line style and marker for each series."}</Prose>

<MinibatchMeasuredHistory/>

<Prose>{"CPU output of "}<code>{"train_iris.py"}</code>{", rounded as printed:"}</Prose>

<CodeBlock language={"text"} filename={"train_iris-output.txt"}>{"epoch updates train_loss train_correct validation_loss validation_correct\n0 0 1.037300 56/120 1.050925 15/30\n1 4 0.806121 79/120 0.823158 20/30\n5 20 0.340418 101/120 0.324301 27/30\n20 80 0.097719 116/120 0.069435 30/30\nfull_forward_backward_calls 80\naccumulated_forward_backward_calls 220\nmax_parameter_gap 2.914e-16\nmax_momentum_gap 8.327e-17\nuniform_probability_loss 1.098612\nconstant_class_validation_correct 10/30"}</CodeBlock>

<Prose>{"The accumulated model learns useful structure on this split, and its final parameters and momentum agree with the full-group run within roundoff. The evidence for accumulation is the paired state comparison, not the classification score. The final validation score describes thirty particular rows in one split; it is not a species-recognition guarantee. No runtime or memory benchmark was collected."}</Prose>

<H3>{"Evaluation selects behavior and suppresses gradient recording separately"}</H3>

<Prose>{"Before a training epoch, call "}<code>{"model.train()"}</code>{". For validation, call "}<code>{"model.eval()"}</code>{" and evaluate within "}<code>{"torch.no_grad()"}</code>{". The first selects behavior for mode-sensitive layers; the second disables ordinary reverse-mode graph recording for the forward computation. Neither call updates weights. "}<code>{"eval()"}</code>{" alone still permits derivatives; "}<code>{"no_grad()"}</code>{" alone leaves dropout and batch-normalization training behavior active. This model has neither layer, but spelling out both operations makes the loop's intent explicit. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.no_grad.html"}>{"no_grad reference"}</a>{", "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.BatchNorm1d.html"}>{"BatchNorm1d reference"}</a>{"."}</Prose>

<Prose>{""}<strong>{"Try a direct comparison:"}</strong>{" change only "}<code>{"train(12)"}</code>{" to "}<code>{"train(7)"}</code>{", run it and inspect the number of forward/backward calls together with the final parameter and momentum agreement. Keep effective groups, initialization, optimizer and orders fixed."}</Prose>

<H3>{"Write the accumulation rule; reuse the derivative and optimizer engines"}</H3>

<Prose>{"The mechanism here is the boundary between losses, accumulated derivatives and one update. The complete "}<a href={"/learn-assets/mini-batches-training-loops-gradient-accumulation/train_iris.py"}>{"train_iris.py"}</a>{" implements that boundary in "}<code>{"train"}</code>{": define actual effective-group rows, clear once, divide each chunk's summed loss by the same real group count, call backward per chunk, and step once. "}<code>{"trace_update.py"}</code>{" makes the gradient slot, parameter and momentum lifetimes visible. These are ordinary PyTorch loops, with the accumulation algorithm expressed explicitly rather than delegated to an opaque trainer."}</Prose>

<Prose>{"If you want to reopen the two reused engines, the "}<a href={"/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals"}>{"Backpropagation lesson"}</a>{" provides its "}<a href={"/learn-assets/backpropagation/teaching-autodiff.py"}>{"scratch differentiation engine"}</a>{" and "}<a href={"/learn-assets/backpropagation/engine-library-bridge.py"}>{"matched engine/library bridge"}</a>{". The "}<a href={"/learn/path/full-curriculum/gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars?module=math-foundations"}>{"Gradient Descent Variants lesson"}</a>{" provides "}<a href={"/learn-assets/gradient-variants/optimizer_library_bridge.py"}>{"manual_step and optimizer-state comparisons"}</a>{". The external-buffer composition in §4 explains how their different gradient lifetimes connect to this loop."}</Prose>

<Prose>{"The correspondence matters: the scratch sum of per-example derivatives becomes repeated "}<code>{".backward()"}</code>{" additions into "}<code>{".grad"}</code>{"; the scratch momentum array becomes SGD's "}<code>{"momentum_buffer"}</code>{"; the scratch update clock becomes exactly one "}<code>{"optimizer.step()"}</code>{" per effective group. Actual state comparisons in the Iris experiment check parameters "}<strong>{"and"}</strong>{" momentum, so similar accuracy cannot conceal a wrong update schedule. Microbatching reduces simultaneously stored activation graphs, while parameter, gradient and optimizer storage remain. Keeping graph-connected losses until the end would lose that intended memory benefit."}</Prose>

<Prose>{""}<strong>{"Changed-constraint exercise."}</strong>{" Keep groups of 32 and change the physical microbatch size to seven. Inspect the final group of 24 as well, keeping all input rows. State the denominator at every backward call, including the short last physical chunk."}</Prose>

<details><summary>Hint and reasoned solution</summary>

<Prose>{"A 32-row group has physical sizes 7,7,7,7,4, and each summed loss divides by 32. A 24-row group has sizes 7,7,7,3, and each divides by 24. Each group still advances momentum once. With the 120 fitting rows, one epoch has groups 32,32,32,24: nineteen physical forward/backward calls and four optimizer updates, so 380 calls in twenty epochs. The full-group and accumulated parameter/momentum paths should match to floating-point tolerance because the model has no cross-example operation or stochastic forward layer; the capacity-7 run had largest parameter gap 4.441e−16 and momentum gap 5.551e−17. An equal average of the five or four physical means changes row weights; a step after each physical chunk changes both parameters and momentum between derivatives."}</Prose>

</details>

<H2>{"7. When does the physical partition change the computation?"}</H2>

<Prose>{"The arithmetic proof in §3 assumes that partitioning leaves each loss term's computation unchanged. It can fail before gradients are added."}</Prose>

<H3>{"Batch normalization sees the physical forward batch"}</H3>

<Prose>{"The flower network was separable across rows. A shared statistic makes one row depend on the others. In this hand case, "}<InlineMath>{"x=[0,2,10,12]"}</InlineMath>{", "}<InlineMath>{"y=[0,0,1,1]"}</InlineMath>{" and the downstream scale is "}<InlineMath>{"\\theta=1"}</InlineMath>{"; a division reads both a centered coordinate and a group-wide variance."}</Prose>

<MinibatchNormalizationWorkedDrawing/>

<Prose>{"Suppose a layer receives scalar activations "}<InlineMath>{"[0,2,10,12]"}</InlineMath>{". Normalization using their full mean 6 and population variance 26 yields approximately"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}[-1.176697,\\;-0.784464,\\\\ 0.784464,\\;1.176697]\\end{gathered}"}</MathBlock></div>

<Prose>{"using "}<InlineMath>{"\\epsilon=10^{-5}"}</InlineMath>{". If instead "}<code>{"[0,2]"}</code>{" and "}<code>{"[10,12]"}</code>{" are normalized independently, each pair becomes approximately "}<code>{"[-0.999995,+0.999995]"}</code>{". The third example changes sign: its value 10 is above the full-group mean but below its own pair's mean."}</Prose>

<Prose>{"For a downstream trainable scale "}<InlineMath>{"\\theta"}</InlineMath>{", predict "}<InlineMath>{"\\theta z_i"}</InlineMath>{" and use half-squared loss against targets "}<InlineMath>{"[0,0,1,1]"}</InlineMath>{". At "}<InlineMath>{"\\theta=1"}</InlineMath>{", the full-group mean gradient is approximately 0.509709, while correctly weighted local-normalization chunks give 0.999990. The denominator is correct in both; the normalized inputs differ. Gradient accumulation has no way to retroactively replace those forward statistics."}</Prose>

<Prose>{"A running mean follows the forward clock, separately from the optimizer clock."}</Prose>

<MinibatchRunningDrawing/>

<Prose>{"Running statistics also update on forwards. With initial running mean zero and update coefficient 0.1, one full forward stores 0.6. Two local forwards store "}<InlineMath>{"0.9(0.1)+0.1(11)=1.19"}</InlineMath>{". Even when microbatches have identical means and variances, their training outputs can agree while their repeated running-statistic updates differ. PyTorch uses a population variance for the current normalization and an unbiased estimate for its running variance; the example above traces only its running mean. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.BatchNorm1d.html"}>{"BatchNorm1d semantics"}</a>{"."}</Prose>

<Prose>{"The two labs below use a different case: "}<InlineMath>{"x=[1,3,7,9]"}</InlineMath>{", targets "}<InlineMath>{"[0,1,0,2]"}</InlineMath>{", paired physical groups, "}<InlineMath>{"\\theta=1"}</InlineMath>{" and copied statistics "}<InlineMath>{"\\mu=5"}</InlineMath>{", variance 10. Each lab keeps its own copy. They differentiate only the downstream "}<InlineMath>{"\\theta"}</InlineMath>{"; full upstream normalization derivatives are taught in "}<a href={"/learn/topic/batch-layer-group-rms-normalization"}>{"Normalization"}</a>{"."}</Prose>

<Prose>{"How does group membership change a row's normalized value? Edit any activation or target, move rows between groups, or use four to eight rows. The drawing shows the selected row's input and its group's mean and divisor before "}<InlineMath>{"\\theta"}</InlineMath>{" multiplies the result. Group assignments need not be contiguous. A one-row training group violates this lab's declared support, so repair it rather than interpreting a fabricated derivative."}</Prose>

<MinibatchNormalizationInvestigation question="edit"/>

<Prose>{"Which forward is being differentiated? Training with each group's statistics, copied frozen statistics and no normalization are distinct forwards. Frozen evaluation statistics define their own fixed computation; they do not replace a training BatchNorm layer universally. Copy the current full mean and variance into the frozen operands, then change the rule or the scale "}<InlineMath>{"\\theta"}</InlineMath>{"; the copied values stay fixed until you copy again. The pair button builds "}<InlineMath>{"x=[0,2,0,2]"}</InlineMath>{", "}<InlineMath>{"y=[0,1,0,1]"}</InlineMath>{": both groups have identical statistics, so the downstream gradient agrees (0.4999925001), yet the running mean is 0.1 after one forward and 0.19 after two. Constant inputs keep "}<InlineMath>{"\\epsilon=10^{-5}"}</InlineMath>{" and give zero normalized activation."}</Prose>

<MinibatchNormalizationInvestigation question="rule"/>

<Prose>{"Layer normalization over features within each independent example does not couple the example axis in this way. A contrastive loss whose negatives come from other batch rows, a batchwise ranking loss, or any operation that explicitly compares examples can have the same partition problem as batch normalization. Choose an implementation that keeps the needed cross-example information; simply adding gradients is insufficient."}</Prose>

<H3>{"Dropout changes the realized computation"}</H3>

<Prose>{"Training dropout samples a mask and scales surviving activations. At drop probability 1/2, the survivors are multiplied by two. If the full and chunked computations use the same realized mask for each example, an otherwise separable loss still accumulates correctly. Separate calls can consume random numbers differently; setting the same seed does not by itself guarantee those masks align across different call shapes."}</Prose>

<Prose>{"Hold an explicit realized keep mask fixed before considering randomness, and compare it with the complementary mask and with dropout disabled. The prior "}<a href={"/learn/topic/dropout-droppath-stochastic-depth"}>{"Dropout lesson"}</a>{" explains why surviving activations scale by the inverse keep probability."}</Prose>

<MinibatchDropoutInvestigation/>

<Prose>{"For a constructed check, take "}<InlineMath>{"x=[1,2,3,4]"}</InlineMath>{", targets "}<InlineMath>{"[1,0,1,0]"}</InlineMath>{", prediction "}<InlineMath>{"\\theta z"}</InlineMath>{" at "}<InlineMath>{"\\theta=1"}</InlineMath>{", and the half-squared mean loss. A keep-mask "}<code>{"[1,0,1,0]"}</code>{" produces "}<InlineMath>{"z=[2,0,6,0]"}</InlineMath>{" and gradient 8. The complementary mask "}<code>{"[0,1,0,1]"}</code>{" produces gradient 20. Partitioning the first fixed masked array keeps gradient 8. Disabling dropout gives another computation with gradient 6.5. These are exact mask calculations, not sampled learning curves. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.Dropout.html"}>{"Dropout reference"}</a>{"."}</Prose>

<Prose>{"Stochastic equivalence in distribution and equality of one realized update are different claims. The Iris experiment intentionally uses a deterministic, example-separable network so its state comparison isolates the accumulation rule."}</Prose>

<H2>{"8. What changes when we draw more examples instead of merely repartitioning them?"}</H2>

<Prose>{"The fixed-mask comparison changes no sampling distribution. Return to the a, b, c gradients [−2, 0, −3] from §2, and now draw a different subset. Moving a chunk boundary inside a fixed subset is different from sampling a different subset. How does the number of rows drawn change the spread of the subset means?"}</Prose>

<MinibatchSampleInvestigation/>

<Prose>{"You can see the finite case exactly using our three row gradients [−2, 0, −3]. Uniform single-row sampling has mean −5/3 and variance 14/9. The three equally likely two-row subsets have means [−1, −2.5, −1.5], with the same expectation but variance 7/18. Taking all three rows has no sampling variability at this fixed weight. These are enumerated possibilities, not a fitted learning curve."}</Prose>

<Prose>{"At fixed parameters, suppose independently drawn examples yield one gradient component with variance "}<InlineMath>{"\\sigma^2"}</InlineMath>{". Averaging "}<InlineMath>{"B"}</InlineMath>{" such draws gives variance "}<InlineMath>{"\\sigma^2/B"}</InlineMath>{": the variance of their sum is "}<InlineMath>{"B\\sigma^2"}</InlineMath>{", and division by "}<InlineMath>{"B"}</InlineMath>{" scales variance by "}<InlineMath>{"1/B^2"}</InlineMath>{". Its standard deviation therefore shrinks as "}<InlineMath>{"1/\\sqrt B"}</InlineMath>{". Sampling without replacement from a finite dataset adds a finite-population correction; correlations between examples also change the calculation."}</Prose>

<Prose>{"Repartitioning the same effective group into microbatches leaves that group's intended gradient unchanged. Increasing the effective group itself changes how gradients are averaged and how many updates fit into an epoch. A learning-rate scaling rule is therefore a separate optimization choice; it does not follow from the accumulation identity. This is the statistical side of the batching tradeoff introduced in §1. "}<a href={"https://d2l.ai/chapter_optimization/minibatch-sgd.html#minibatches"}>{"Dive into Deep Learning, §12.5.2"}</a>{"."}</Prose>

<H3>{"Covariance, curvature and the useful size of a sample"}</H3>

<Prose>{"A network gradient is a vector, so a covariance matrix "}<InlineMath>{"\\Sigma"}</InlineMath>{" records variation in each coordinate and how pairs of coordinates vary together. Write a sampled row gradient as "}<InlineMath>{"\\mu_g+\\text{noise}"}</InlineMath>{" with mean-zero noise. Independence makes cross-row covariance terms zero, giving "}<InlineMath>{"\\operatorname{Cov}(\\text{mean})=\\Sigma/n"}</InlineMath>{" for "}<InlineMath>{"n"}</InlineMath>{" draws. In the finite population of "}<InlineMath>{"M"}</InlineMath>{" fixed rows, distinct draws without replacement have covariance "}<InlineMath>{"-\\Sigma/(M-1)"}</InlineMath>{" when "}<InlineMath>{"\\Sigma"}</InlineMath>{" uses denominator "}<InlineMath>{"M"}</InlineMath>{". Expanding the covariance of their sum then gives"}</Prose>

<div className="neural-equation"><MathBlock>{"\\operatorname{Cov}(\\bar g_n)=\\frac{\\Sigma}{n}\\frac{M-n}{M-1}."}</MathBlock></div>

<Prose>{"For the three reference rows ("}<InlineMath>{"M=3"}</InlineMath>{"), take a two-row sample ("}<InlineMath>{"n=2"}</InlineMath>{"). First divide the scalar gradient variance 14/9 by 2 to get 7/9. The finite-population factor is 1/2, so multiplying gives 7/18. At "}<InlineMath>{"n=3"}</InlineMath>{" the sample includes the entire finite population and its variance is zero."}</Prose>

<Prose>{"With correlated draws, the cross-row terms need not vanish. Sum the covariance of every pair of row gradients, including each row with itself, and divide by the square of the number of draws:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}\\operatorname{Cov}(\\bar g_n)=\\\\ \\frac{1}{n^2}\\sum_{i=1}^{n}\\sum_{j=1}^{n}\\operatorname{Cov}(g_i,g_j).\\end{gathered}"}</MathBlock></div>

<Prose>{"Nearby correlated examples can provide less independent information than their count suggests."}</Prose>

<Prose>{"Lower variance matters through the geometry of the loss. In our half-square model, the slope changes at rate "}<InlineMath>{"H=(1^2+2^2+3^2)/3=14/3"}</InlineMath>{". A curvature matrix "}<InlineMath>{"H"}</InlineMath>{" generalizes this local bending to multiple directions."}</Prose>

<MinibatchCurvatureDrawing/>

<Prose>{"For a locally quadratic loss at the old parameters, a step "}<InlineMath>{"-\\eta g"}</InlineMath>{" has expected loss"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\\mathbb E[L_{\\mathrm{new}}]\\approx{}&L-\\eta\\|\\mu_g\\|^2\\\\&+\\frac{\\eta^2}{2}\\left(\\mu_g^\\top H\\mu_g+\\frac{\\operatorname{tr}(H\\Sigma)}n\\right).\\end{aligned}"}</MathBlock></div>

<Prose>{"The linear term rewards motion along the mean gradient. The quadratic term charges for both its curvature and the sampled noise. The trace sums the noise's curvature-weighted cost over coordinates. When the parenthesized coefficient is positive, differentiating this quadratic in "}<InlineMath>{"\\eta"}</InlineMath>{" gives "}<InlineMath>{"\\eta^*=\\|\\mu_g\\|^2/(\\mu_g^\\top H\\mu_g+\\operatorname{tr}(H\\Sigma)/n)"}</InlineMath>{". A zero signal offers no positive linear improvement, indefinite curvature need not give a finite minimum, and a large step may leave the local quadratic region. This is a local approximation, not a measured best hardware batch."}</Prose>

<Prose>{"The isotropic scalar noise/signal ratio here is "}<InlineMath>{"(14/9)/(25/9)=14/25"}</InlineMath>{". For independent with-replacement sampling the exact quadratic gives "}<InlineMath>{"\\mathbb E[L_{\\mathrm{new}}]=\\tfrac56-\\tfrac{25}{9}\\eta+\\tfrac{\\eta^2}{2}\\cdot\\tfrac{14}{3}\\left(\\tfrac{25}{9}+\\tfrac{14}{9n}\\right)"}</InlineMath>{". Substituting "}<InlineMath>{"n=1"}</InlineMath>{" versus "}<InlineMath>{"n=3"}</InlineMath>{" isolates sampling variability; repartitioning all of a, b, c leaves it unchanged. "}<a href={"https://arxiv.org/pdf/1812.06162"}>{"McCandlish et al."}</a>{" develop the curvature-weighted argument and its empirical limits."}</Prose>

<H3>{"The optimizer's memory also has a clock"}</H3>

<Prose>{"More frequent updates also apply the memory factor more often. With old history 1 and "}<InlineMath>{"\\beta=0.9"}</InlineMath>{" once per ten items, two five-item transitions require "}<InlineMath>{"\\beta_{\\text{new}}=\\sqrt{0.9}\\approx0.948683298"}</InlineMath>{" to give the same final old-history factor 0.9. Here items can mean examples or, for a token objective, processed tokens. Change how many items one transition covers and its factor, and watch the half-life."}</Prose>

<MinibatchMemoryInvestigation/>

<Prose>{"After "}<InlineMath>{"t"}</InlineMath>{" updates covering "}<InlineMath>{"c"}</InlineMath>{" items apiece, old-history weight is "}<InlineMath>{"\\beta^t"}</InlineMath>{". Solving "}<InlineMath>{"\\beta^{h/c}=1/2"}</InlineMath>{" gives the item half-life "}<InlineMath>{"h=-c\\ln2/\\ln\\beta"}</InlineMath>{". Keeping it fixed gives "}<InlineMath>{"\\beta_{\\text{new}}=\\beta_{\\text{old}}^{\\,c_{\\text{new}}/c_{\\text{old}}}"}</InlineMath>{". This equates decay of old history; newly injected gradients and resulting trajectories can still differ."}</Prose>

<Prose>{""}<a href={"https://arxiv.org/pdf/1706.02677"}>{"Goyal et al."}</a>{" motivate linear learning-rate scaling by approximating nearby small steps as using nearly stationary gradients; warmup protects the early period where that approximation is weak. The step-after-each-chunk policy in §3 shows why this is an approximation rather than the exact fixed-w accumulation proof. "}<a href={"https://arxiv.org/pdf/1711.00489"}>{"Smith et al."}</a>{" study changing batch size as a schedule choice, also with a changed trajectory."}</Prose>

<Prose>{""}<a href={"https://arxiv.org/html/2507.07101v4"}>{"Marek et al., v4, 15 December 2025"}</a>{" investigate smaller language-model batches while keeping Adam's second-moment half-life fixed in processed tokens. Their experiments motivate comparing smaller effective batches and tuning memory consistently with the data clock. The 1.3B comparison used unequal tuning effort between configurations; treat it as evidence in those model/training settings, rather than a universal best-batch rule."}</Prose>

<H2>{"9. What else must wait for the group boundary?"}</H2>

<H3>{"Clipping and schedules"}</H3>

<Prose>{"The statistical branch changed which rows are sampled. Return now to a fixed completed group: an operation applied before its contributions join can change the result. Credits of 3 and −2.5 make that difference visible."}</Prose>

<MinibatchClippingDrawing/>

<Prose>{"Gradient clipping limits the norm of a vector. Because it is nonlinear, clipping each chunk and adding differs from clipping the complete gradient. For scalar contributions 3 and −2.5 and a bound of 1, clipping their sum gives 0.5; adding their separately clipped values gives "}<InlineMath>{"1+(-1)=0"}</InlineMath>{". To match a clipped full-batch update, first complete the correctly normalized gradient and then clip it once before the optimizer step."}</Prose>

<Prose>{"A learning-rate schedule needs a declared clock. An update-based schedule advances after a successful optimizer update, not after each microbatch. An epoch-based schedule advances after the epoch; a metric-driven schedule receives the prescribed validation metric. PyTorch's ordinary scheduler order places the optimizer step first. If four chunks form one update, four scheduler ticks would accelerate an update-based schedule by four. "}<a href={"https://docs.pytorch.org/docs/2.14/optim.html#how-to-adjust-learning-rate"}>{"Optimizer and scheduler reference"}</a>{"."}</Prose>

<Prose>{"For a separate constructed regularization example, stipulate a completed data credit of 0.5 at "}<InlineMath>{"w=2"}</InlineMath>{" and "}<InlineMath>{"R(w)=\\tfrac12w^2"}</InlineMath>{", with fixed coefficient "}<InlineMath>{"\\lambda=0.1"}</InlineMath>{". Its derivative "}<InlineMath>{"\\lambda w=0.2"}</InlineMath>{" joins once, giving a total of 0.7."}</Prose>

<MinibatchRegularizerDrawing/>

<Prose>{"Regularization has a boundary too. If the objective includes "}<InlineMath>{"\\lambda R(\\theta)"}</InlineMath>{" once per effective update, add its derivative once, or distribute coefficients across chunks that sum to one. Adding the entire regularizer to every chunk's already normalized data loss multiplies its influence. Decoupled optimizer weight decay happens when that optimizer steps; stepping more often changes its application frequency. Detailed optimizer choices belong to the optimization lessons."}</Prose>

<H3>{"Automatic mixed precision"}</H3>

<Prose>{"Mixed precision can compute selected operations at lower precision; loss scaling multiplies the loss and resulting gradients by a scale factor to help represent small gradients. The accumulation contract still begins with the correctly normalized objective."}</Prose>

<Prose>{"The accumulated slot has scaled units until one boundary unscale. A known-D gradient is already normalized; the late-D route adds one division before clipping."}</Prose>

<MinibatchAmpDrawing/>

<Prose>{"For an AMP update group, use this order:"}</Prose>

<ol start={1}><li>{"Clear gradients and know the group's target denominator."}</li><li>{"For each chunk, compute its loss numerator under the appropriate autocast context, divide by the group denominator, and call backward on the scaled result."}</li><li>{"Keep that scale fixed across the whole group. After the last backward, unscale the optimizer's gradients once."}</li><li>{"Clip the complete unscaled gradient if requested, then let the scaler attempt the optimizer step and update its scale."}</li><li>{"Advance an update-based schedule only if the optimizer update actually occurred; clear for the next group."}</li></ol>

<Prose>{"The scaler can skip an update when gradients contain infinities or NaNs. A skipped attempt still consumed data, so the example clock can advance while the successful-update clock does not. If you accumulate unnormalized sums because the denominator arrives late, normalize the complete unscaled gradient before clipping. The ordering is the same reasoning with normalization moved to the boundary. "}<a href={"https://docs.pytorch.org/docs/2.14/notes/amp_examples.html#gradient-accumulation"}>{"AMP accumulation and clipping examples"}</a>{"."}</Prose>

<H3>{"The same denominator problem appears across devices"}</H3>

<Prose>{"The same three scalar rows a, b, c can arrive from two replicas instead of two chunks. Their raw numerator credits still need one shared target mass before the default rank average."}</Prose>

<MinibatchDdpDrawing/>

<Prose>{"Under default distributed data parallelism, replicas synchronize gradients and average across ranks. If each of "}<InlineMath>{"W"}</InlineMath>{" ranks processes "}<InlineMath>{"b"}</InlineMath>{" examples in each of "}<InlineMath>{"K"}</InlineMath>{" chunks, the ordinary effective example count is "}<InlineMath>{"WbK"}</InlineMath>{". The equality depends on all those contributions receiving the intended weight."}</Prose>

<Prose>{"For unequal target masses, let rank "}<InlineMath>{"r"}</InlineMath>{" hold numerator "}<InlineMath>{"S_r"}</InlineMath>{" and mass "}<InlineMath>{"D_r"}</InlineMath>{", with global "}<InlineMath>{"D=\\sum_r D_r"}</InlineMath>{". The desired gradient is "}<InlineMath>{"\\nabla\\sum_r S_r/D"}</InlineMath>{". Default rank averaging of local means instead gives "}<InlineMath>{"\\frac1W\\sum_r\\nabla S_r/D_r"}</InlineMath>{". To recover the global weighted mean under this default averaging convention, each rank differentiates "}<InlineMath>{"W S_r/D"}</InlineMath>{"; averaging cancels "}<InlineMath>{"W"}</InlineMath>{"."}</Prose>

<Prose>{"For two ranks holding our scalar rows "}<code>{"[a,b]"}</code>{" and "}<code>{"[c]"}</code>{", the local means have gradients −1 and −3. Their rank average is −2. Scaling local summed gradients as "}<InlineMath>{"2(-2)/3"}</InlineMath>{" and "}<InlineMath>{"2(-3)/3"}</InlineMath>{" yields a rank average of "}<InlineMath>{"-5/3"}</InlineMath>{", recovering the same objective as §3."}</Prose>

<Prose>{"DDP's "}<code>{"no_sync()"}</code>{" can defer synchronization during early chunks, but it must surround their forwards as well as backwards. Every rank must follow compatible synchronization boundaries and establish the shared denominator; a rank with zero local mass still participates in the distributed protocol when other ranks have data. Custom communication hooks and uneven-rank termination need their own contract. Continue with "}<a href={"/learn/topic/data-parallelism-ddp"}>{"Data Parallelism (DDP)"}</a>{" for that implementation. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.parallel.DistributedDataParallel.html"}>{"PyTorch DDP reference"}</a>{"."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Can you change the group and still justify the result?"}</H2>

<Prose>{"Attempt each before opening its hint or solution. Exact arithmetic is welcome; compare executed float64 results with a small tolerance rather than requiring byte identity across libraries."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Count work without hiding the remainder"}</H3>

<Prose>{"You have 23 training examples, microbatch size five, and three microbatches per update. Keep every example and flush at epoch end. Give the microbatch sizes, effective group sizes, backward-call count and update count for one epoch. What changes if you turn on loader "}<code>{"drop_last"}</code>{"?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"List the actual chunks before grouping them. Dropping a short loader chunk is different from dropping an incomplete accumulation group."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Chunks are 5, 5, 5, 5, 3. The effective groups are 15 and 8, giving five backward calls and two updates. Their denominators are 15 and 8. With loader drop-last, the last three examples disappear: chunks become 5, 5, 5, 5 and groups 15 and 5, with four backward calls and two updates if the remaining group is flushed. A loop that steps only on multiples of three would incorrectly leave the final five processed examples unapplied."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Reconstruct a sensor-calibration update"}</H3>

<Prose>{"A one-weight calibration model predicts "}<InlineMath>{"\\hat y=wx"}</InlineMath>{" from three sensor readings. Use inputs "}<code>{"[2, 6, 1]"}</code>{", targets "}<code>{"[1, 1, 3]"}</code>{", initial "}<InlineMath>{"w=0"}</InlineMath>{", half-squared mean loss, and SGD learning rate 0.05. Partition as a one-row chunk holding the first reading and a two-row chunk holding the other two. Compute the correct gradient and the new weight, then the equal average of chunk-mean gradients and the weight it gives. Explain which reading the naive rule overweights. Next put all readings in one chunk and predict whether the disagreement remains."}</Prose>

<details><summary>Hint</summary>

<Prose>{"The per-row derivative is "}<InlineMath>{"(wx-y)x"}</InlineMath>{". First write one derivative per row, then write the coefficient assigned to each."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"At "}<InlineMath>{"w=0"}</InlineMath>{" the derivatives are −2, −6 and −3. The correct gradient is "}<InlineMath>{"-11/3\\approx-3.666667"}</InlineMath>{", so the weight becomes "}<InlineMath>{"0.05\\cdot11/3=11/60\\approx0.183333"}</InlineMath>{". The chunk means have gradients −2 and −4.5; their equal average is "}<InlineMath>{"-13/4=-3.25"}</InlineMath>{", giving weight "}<InlineMath>{"13/80=0.1625"}</InlineMath>{". The one-row chunk receives half of the objective's total mass, so the first reading gets coefficient 1/2 instead of 1/3, and the other two get 1/4 each. Because the first reading has the smallest-magnitude derivative, overweighting it shrinks the step. In one chunk, its mean is already the full mean, so both rules agree. Agreement on that null case does not validate the uneven-chunk rule."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Pick the objective for two transcribed utterances"}</H3>

<Prose>{"A speech model transcribes two utterances. Utterance A has four eligible target tokens with loss sum 10. Utterance B has one eligible target token with loss sum 6. Each is padded to length six. Compute the token mean, the utterance (sequence) mean and the incorrect padding-count mean. If A's loss numerator has derivative 8 and B's has derivative −2, give the corresponding token-mean and sequence-mean gradients. What should happen if all positions are ignored?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The twelve tensor slots are not twelve targets. For the sequence mean, average within each utterance before averaging across utterances."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The token mean is "}<InlineMath>{"(10+6)/(4+1)=16/5=3.2"}</InlineMath>{". The sequence mean is "}<InlineMath>{"(10/4+6/1)/2=17/4=4.25"}</InlineMath>{". Dividing by twelve slots gives "}<InlineMath>{"16/12\\approx1.333"}</InlineMath>{", incorrectly counting padding. The token-mean gradient is "}<InlineMath>{"(8-2)/5=1.2"}</InlineMath>{". The sequence-mean gradient is "}<InlineMath>{"(8/4-2/1)/2=0"}</InlineMath>{": with equal utterance weights the two pulls cancel exactly, while the token mean lets the longer utterance dominate. Neither legitimate objective can be selected purely by the number of rectangular tensor slots. With no eligible target mass, the mean is undefined and there should be no optimizer or update-scheduler step for that group."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Transfer the Iris loop"}</H3>

<Prose>{"First change only the accumulated microbatch size from 12 to 10, keeping the thirty-two-example effective groups and the final twenty-four-example group. Predict the twenty-epoch call count and the relationship between the two models' states. Then change the effective-group size in both runs from 32 to 28 and use microbatch limits 28 and 9. State the new group sizes, denominators, update count and call count, and the state comparison you would use. Do not predict a new classification score from the old one."}</Prose>

<details><summary>Hint</summary>

<Prose>{"A thirty-two-row group needs four chunks of at most ten; a twenty-four-row group needs three. For the second task, partition 120 into groups of at most 28 before splitting those groups into chunks."}</Prose>

</details>

<details><summary>Solution and success criteria</summary>

<Prose>{"The first change splits each 32-row group as 10, 10, 10, 2 and the 24-row group as 10, 10, 4, so an epoch makes "}<InlineMath>{"3\\times4+3=15"}</InlineMath>{" calls, or 300 in twenty epochs. There are still 80 updates, with the same effective data and optimizer schedule; float64 parameter and momentum differences should stay at rounding level, around "}<InlineMath>{"10^{-16}"}</InlineMath>{"."}</Prose>

<Prose>{"With effective limit 28, the groups are 28, 28, 28, 28, 8, so each epoch has five updates and twenty epochs have 100. Microbatch limit 9 splits each 28-row group as 9, 9, 9, 1 and the final 8-row group as a single chunk: 17 calls per epoch, 340 in twenty epochs. The denominators are 28 or 8, never the nominal number of chunks. Compare the two new runs' parameters and momentum after the same 100 updates, with identical initialization and row orders. These runs need not match the 32-example runs because gradients are evaluated at different intermediate parameter states. This experiment's classification outcome is not given here; success is a correctly explained and checked paired-state agreement, not beating the earlier score."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. An exact match breaks after adding a layer"}</H3>

<Prose>{"A deterministic classifier's full-group and accumulated updates agreed. You add training-mode batch normalization, keep the example-weighted denominator, and the gradients now differ. A colleague suggests dividing by one more factor of "}<InlineMath>{"K"}</InlineMath>{". Explain why that is the wrong repair, and propose a discriminating check. Then give a case where outputs agree yet state differs: two chunks both have activation mean 3, the running-statistics update coefficient is 0.2 and the running mean starts at 0; give the running mean after one full-batch forward and after the two chunk forwards. Finally, an AMP loop accumulates unnormalized loss sums of three chunks under one loss scale of 1024 and learns the group's target count, 40, only after the last chunk. One gradient coordinate reads 3072 after the last backward. In what order do you unscale, divide, clip at norm 1, step and tick an update-based scheduler, and what value reaches the clip if this coordinate is the whole gradient?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compare the activations used to compute each loss before changing a coefficient. Track forward-updated buffers separately from trainable weights. For AMP, ask which units the stored gradient is in."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Batch normalization changes each example's normalized activation according to the examples in the physical forward. An extra factor changes gradient size without restoring those activations. First compare full versus local means, variances and normalized outputs on the same fixed inputs; then repeat with one frozen shared set of statistics. The frozen computation should be partition-invariant in the otherwise separable model. With chunk means both equal to 3, one full forward stores "}<InlineMath>{"0.2\\times3=0.6"}</InlineMath>{", while two chunk forwards store 0.6 and then "}<InlineMath>{"0.8\\times0.6+0.2\\times3=1.08"}</InlineMath>{", even when the normalized outputs agree."}</Prose>

<Prose>{"For AMP, keep the scale of 1024 fixed across all three backwards. After the last one, unscale once: "}<InlineMath>{"3072/1024=3"}</InlineMath>{". Then divide by the late denominator: "}<InlineMath>{"3/40=0.075"}</InlineMath>{", which is the value that reaches the clip; its norm is below 1, so clipping leaves it unchanged. Then attempt the optimizer step, update the scaler, and advance the update-based scheduler only if the step was accepted. Clipping before dividing by 40 would compare the bound with a value 40 times too large; changing the scale between backwards would mix incompatible gradient units."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H3>{"Implementation files"}</H3>

<MinibatchFlowFiles/></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H3>{"References & another way to learn it"}</H3>

<Prose>{""}<strong>{"Alternate explanations and practice"}</strong>{""}</Prose>

<ul><li>{""}<a href={"https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html"}>{"PyTorch, Optimizing Model Parameters"}</a>{" — beginner article and runnable tutorial connecting loss, backward and optimizer steps. Read after §2. Its simple batch-mean reporting should be adapted using §5 when batch sizes differ; its FashionMNIST setup downloads data, while this lesson's Iris route is offline."}</li><li>{""}<a href={"https://d2l.ai/chapter_optimization/minibatch-sgd.html"}>{"Zhang, Lipton, Li and Smola, Dive into Deep Learning §12.5: Minibatch Stochastic Gradient Descent"}</a>{" — free textbook chapter linking vectorized computation, gradient variability and mini-batch optimization. Read after §4 for the systems/statistics connection. Its vectorization, variance and scratch/library routes extend the core loop; hardware timings belong to the book's environment."}</li><li>{""}<a href={"https://docs.pytorch.org/tutorials/beginner/introyt/trainingyt.html"}>{"PyTorch, Training with PyTorch — video and companion notebook"}</a>{" — a guided alternate walkthrough from datasets to a training/validation loop, suitable after the first scalar trace. Its companion article and training/validation code make an alternate route. It assumes the preceding PyTorch video-series material and uses FashionMNIST and TensorBoard. Keep this lesson's explicit accumulation boundary when adapting its one-batch-per-step loop."}</li></ul>

<Prose>{""}<strong>{"Precise API and data references"}</strong>{""}</Prose>

<ul><li>{""}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.CrossEntropyLoss.html"}>{"CrossEntropyLoss"}</a>{", "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.MSELoss.html"}>{"MSELoss"}</a>{", and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.Optimizer.zero_grad.html"}>{"zero_grad"}</a>{" — inspect the reduction, target-type and missing-gradient semantics when adapting the programs. These notes refer to the PyTorch 2.14 documentation."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.BatchNorm1d.html"}>{"BatchNorm1d"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.Dropout.html"}>{"Dropout"}</a>{" — reference contracts behind §7's physical-batch and realized-mask examples."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/2.14/notes/amp_examples.html#gradient-accumulation"}>{"AMP examples"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.parallel.DistributedDataParallel.html#torch.nn.parallel.DistributedDataParallel.no_sync"}>{"DDP"}</a>{" — intermediate execution references after §9. Their CUDA and multi-process examples need hardware that this lesson's CPU programs do not use."}</li><li>{""}<a href={"https://archive.ics.uci.edu/dataset/53/iris"}>{"Fisher, Iris, UCI Machine Learning Repository"}</a>{" and "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html"}>{"scikit-learn load_iris"}</a>{" — attribution, feature meanings and the corrected bundled variant. "}<a href={"/learn-assets/mini-batches-training-loops-gradient-accumulation/data-provenance.md"}>{"data-provenance.md"}</a>{" explains how this lesson's CSV differs from the older UCI file."}</li></ul>

<ul><li>{""}<a href={"https://www.deeplearningbook.org/contents/optimization.html"}>{"Goodfellow, Bengio and Courville, Deep Learning chapter 8"}</a>{" — second canonical treatment of sampled objectives, SGD and momentum. Reconcile its velocity units with §4 before comparing code."}</li><li>{""}<a href={"https://arxiv.org/pdf/1812.06162"}>{"McCandlish et al., An Empirical Model of Large-Batch Training"}</a>{" — the local curvature/noise-scale derivation; read after §8 and keep its assumptions in view."}</li><li>{""}<a href={"https://arxiv.org/pdf/1706.02677"}>{"Goyal et al., Accurate, Large Minibatch SGD"}</a>{" and "}<a href={"https://arxiv.org/pdf/1711.00489"}>{"Smith et al., Don’t Decay the Learning Rate, Increase the Batch Size"}</a>{" — conditional scaling and schedule studies, rather than guarantees of identical state."}</li><li>{""}<a href={"https://arxiv.org/html/2507.07101v4"}>{"Marek et al., Small Batch Size Training for Language Models, v4"}</a>{" — dated modern research connecting processed-token memory to batch choice. Compare the tuning protocol before transferring its recommendation."}</li><li>{""}<a href={"https://huggingface.co/docs/transformers/v5.17.0/grad_accumulation"}>{"Transformers 5.17.0 accumulation"}</a>{" — caller-provided target count, causal shift and custom-loss contract behind §5."}</li></ul></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H3>{"Check readiness and continue"}</H3>

<Prose>{"Without looking back, identify the examples and denominator belonging to one update, explain why backward leaves weights unchanged, distinguish gradient clearing from optimizer memory, and handle a partial final group. Then explain why a correct accumulation sum can still differ from a physical large batch with training-mode batch normalization. If these are clear, you have a useful contract against which to judge a real training run."}</Prose>

<Prose>{"The next topic in this module is "}<a href={"/learn/topic/neural-training-diagnostics-reproducible-experiments"}>{"Neural Training Diagnostics & Reproducible Experiments"}</a>{". It uses this correct-loop contract to isolate faults, design controlled comparisons and decide what training evidence supports. Later "}<a href={"/learn/topic/mixed-precision-training-fp16-bf16-tf32"}>{"Mixed Precision Training (FP16, BF16, TF32)"}</a>{" and "}<a href={"/learn/topic/data-parallelism-ddp"}>{"Data Parallelism (DDP)"}</a>{" develop the specialized execution branches introduced here."}</Prose></section>
</MinibatchIrisProvider></div>};
