import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CapsuleGrouping, CapsuleInitialSum, CapsuleVoteLab, CapsuleRoutingLab, CapsuleSquashLab, CapsuleEvidenceLab, CapsuleFrozenInvestigation, CapsuleGeometryFigure, CapsuleEMLab, CapsuleMarginLab, CapsuleSensitivityLab, CapsuleTemperatureLab } from '../../components/lesson-labs/CapsuleFlowLabs.jsx';
import { CapsuleTable, CapsuleAnatomy, CapsuleLifetimeDrawing, CapsulePartWholeDrawing, CapsuleVoteDrawing, CapsuleClassifierDrawing, CapsuleDecoderDrawing, CapsuleObjectiveDrawing, CapsuleGradientDrawing, CapsuleFrameDrawing, CapsuleEMProcessDrawing, CapsulePriorDrawing, CapsuleGateDrawing, CapsuleMarginDrawing, CapsuleCoordinateAdditionDrawing, CapsuleDensityDrawing } from '../../components/lesson-labs/CapsuleDrawings.jsx';
import { CapsuleProgram, capsuleAsset } from '../../components/lesson-labs/CapsuleLabs.jsx';
export default {
 title: 'Capsule Networks',
 readTime: '~70 min read + code, live investigations and practice; optional deeper mechanics',
 hasIntegratedGuide: true,
 content: () => <div className="neural-lesson capsule-lesson lesson-flow"><LessonIntro prerequisites="Vector addition, matrix multiplication, convolution shapes and the idea of learning through a loss. Capsule-specific vocabulary and axes are introduced here." sections={[["1-a-capsule-is-a-bundle-of-properties","1. A capsule is a bundle of properties"],["2-from-a-part-to-a-prediction-about-a-whole","2. From a part to a prediction about a whole"],["3-routing-is-a-short-inference-computation","3. Routing is a short inference computation"],["4-build-the-classifier-and-its-objective","4. Build the classifier and its objective"],["5-run-a-controlled-experiment-on-real-digits","5. Run a controlled experiment on real digits"],["6-geometry-reconstruction-and-a-useful-failure","6. Geometry, reconstruction and a useful failure"],["7-deeper-mechanics-gradients-and-explicit-coordinate-frames","7. Deeper mechanics: gradients and explicit coordinate frames"],["follow-routing-all-the-way-into-a-trainable-program","Follow routing all the way into a trainable program"],["8-architecture-costs-and-alternative-routing-designs","8. Architecture costs and alternative routing designs"],["9-practice-implement-explain-and-compare","9. Practice: implement, explain and compare"],["10-continue-and-learn-another-way","10. Continue and learn another way"]]}>Follow one image from grouped properties to votes, assignments and class vectors. Build the mechanism, train a controlled model, and test what its geometry actually supports.</LessonIntro>
<Prose opening="exploration">Move the controls as each idea is introduced. The arrows, fractions, scores and images change immediately. Each investigation asks one local question; the written exercises ask you to transfer what you learned.</Prose>

<Prose>{"A wheel detector firing twice is not enough to recognize a bicycle. The wheels also need a plausible arrangement relative to a frame. A "}<strong>{"capsule network"}</strong>{" tries to combine evidence about a part's presence with a vector or matrix describing its properties, then asks whether several parts support a compatible whole."}</Prose>

<Prose>{"In "}<a href={"/learn/path/full-curriculum/convnext-modern-cnn-designs?module=deep-learning-fundamentals"}>{"ConvNeXt"}</a>{", we changed how a convolutional network mixes spatial and channel information. Here the question changes: "}<strong>{"can the network decide, for this particular input, which higher-level entity should receive each part's evidence?"}</strong>{" We will build that computation, train a small classifier and test what the computation does and does not establish."}</Prose>

<Prose opening="route">{""}<strong>{"First pass:"}</strong>{" follow sections 1–6, run the small offline program or inspect its saved results, then attempt practice 1–5 and 8. You only need vector addition, matrix multiplication and the idea that a loss guides parameter updates. Sections 7–8 and practice 6–7 develop derivatives, matrix routing and engineering tradeoffs; they are a deeper branch, not a condition for understanding the core lesson."}</Prose>


<H2>{"1. A capsule is a bundle of properties"}</H2>
<Prose>What would a detector need to tell us besides “I found a wheel”? It could also carry a description of that wheel. A capsule keeps several numbers together as one description of one entity.</Prose>
<Prose>Begin with two numbers. In the picture, the cyan arrow's endpoint is the pair (0.3, 0.4); its two dashed projections show the individual coordinates.</Prose>
<CapsuleAnatomy />
<Prose>Start at zero and move 0.3 units along coordinate 1, then 0.4 along coordinate 2. The arrow joins zero to that endpoint. Its length is the straight-line distance, 0.5. Its direction distinguishes this description from another pair with the same length. We call the pair a <strong>vector</strong>, and write it as <InlineMath>{"u=(0.3,0.4)"}</InlineMath>.</Prose>
<div className="neural-equation"><MathBlock>{"\\|u\\|=\\sqrt{0.3^2+0.4^2}=0.5."}</MathBlock></div>
<Prose>In a vector-capsule design, length becomes a presence <strong>score</strong>; direction and the coordinates carry other information useful for describing the entity. The zero arrow has no direction. A bounded score is not automatically a calibrated probability, and ten class-capsule lengths need not sum to one.</Prose>
<Prose>The axes are deliberately called coordinates, not “rotation” or “width.” Learned coordinates can mix several properties. Calling them a pose representation expresses an intention; a physical interpretation needs evidence from controlled changes, which we will investigate later.</Prose>
<H3>{"Where do those coordinates come from?"}</H3>
<Prose>Recall the channel maps in <a href="/learn/path/full-curriculum/convnext-modern-cnn-designs?module=deep-learning-fundamentals">ConvNeXt</a>: every spatial location has one value in each channel. We now group a location's channel values into several vectors. In the next drawing, four shown planes stand for the sixteen channel planes; the selected cell is the same location on every plane. Four groups of four channels form four capsule types there.</Prose>
<CapsuleGrouping />
<Prose>Follow the highlighted group. At row 1, column 2, type 3, channels 12–15 become four coordinates of child 27. Selecting another row, column or type changes which group you trace; it changes no values. There are sixteen locations and four types at each location, giving 64 child capsules. Rows, columns, types and coordinates here start at zero.</Prose>
<div className="neural-equation"><MathBlock>{"\\text{channel}=4\\,\\text{type}+\\text{coordinate},\\qquad\n\\text{child}=4(4\\,\\text{row}+\\text{column})+\\text{type}."}</MathBlock></div>
<Prose>The distinction is not “CNNs contain no geometry.” Convolutions keep a spatial grid and can learn orientation-sensitive features. Capsules specify a particular grouping and a way to combine those groups. Our classifier will still begin with ordinary convolutions. A matrix-capsule variant separates a pose matrix from a presence score; we will build that variant's meaning in the deeper section.</Prose>

<H2>{"2. From a part to a prediction about a whole"}</H2>
<Prose>We have a description of each part. How can parts tell us whether they belong to a compatible whole? First see why each part needs its own relationship to that whole.</Prose>
<Prose>The rear and front wheel occupy different positions, so their arrows to a bicycle's centre point in different directions.</Prose>
<CapsulePartWholeDrawing />
<Prose>Starting from either wheel, the appropriate part-to-whole relation predicts the same centre. The wheel picture is a geometric analogy. In a learned network the descriptions need not be literal image coordinates: a learned matrix converts a child description into a <strong>vote</strong>, a prediction of a candidate parent's description.</Prose>
<Prose>Read the next drawing downward. One four-coordinate child branches through two different learned matrices; each matrix produces an eight-coordinate vote for its own candidate parent.</Prose>
<CapsuleVoteDrawing />
<Prose>The cyan cells are the child vector. The amber grids are learned relations: one for parent A, one for B. Each has eight output rows and four input columns. Its rows combine the four child coordinates to produce the eight violet vote coordinates. “Child” means the lower-level capsule and “parent” a candidate higher-level capsule; a child makes a separate vote for every candidate.</Prose>
<div className="neural-equation"><MathBlock>{"\\widehat u_{j|i}=W_{ij}u_i,\\qquad W_{ij}\\in\\mathbb R^{8\\times4}."}</MathBlock></div>
<Prose>The hat names the predicted parent vector; the index <InlineMath>{"j|i"}</InlineMath> means “for parent j, from child i.” Comparing an untransformed child with every parent would omit the learned relationship.</Prose>
<H3>{"How do several votes become one parent input?"}</H3>
<Prose>We will now use two coordinates rather than eight so that every sum can be worked by hand. Keep this constructed three-child, two-parent example throughout the routing explanation.</Prose>
<CapsuleTable caption="The running example: six abstract votes, not measured image features" headers={['Child', 'Vote for A', 'Vote for B']} rows={[[1,'(2,0)','(0,1)'],[2,'(2,0)','(0,−1)'],[3,'(0,1)','(0,2)']]} />
<Prose>Initially each child sends half of its vote to each parent. The next two planes place the resulting contributions head-to-tail; the last arrow's endpoint is their sum. Both planes share one scale, chosen so that the longest partial sum fits.</Prose>
<CapsuleInitialSum />
<Prose>For A, child 1 contributes (1,0), child 2 adds (1,0), and child 3 adds (0,0.5). The final endpoint is (2,0.5). For B, (0,0.5) and (0,−0.5) cancel, leaving child 3's (0,1). The three series colours identify children 1, 2 and 3 in these coordinate plots; the dashed neutral arrow is the total.</Prose>
<Prose>Call a child's assigned fraction <InlineMath>{"c_{ij}"}</InlineMath> and a parent's summed input <InlineMath>{"s_j"}</InlineMath>. We have just performed a <strong>weighted sum</strong>:</Prose>
<div className="neural-equation"><MathBlock>{"s_j=\\sum_i c_{ij}\\widehat u_{j|i},\\qquad\n\\sum_j c_{ij}=1\\quad\\text{for each child }i."}</MathBlock></div>
<Prose>Each child divides its own contribution across parents. A parent's incoming fractions need not sum to one: there is no division by their total. Two agreeing children can therefore provide more evidence than one. This is not an incoming weighted average.</Prose>
<H3>{"Keeping the output length below one"}</H3>
<Prose>The sum tells us both a direction and a strength, but its length can grow without bound. Can we keep the direction while mapping strength into a bounded score? The violet arrow is a shortened version of the cyan input; the curve shows how its length changes.</Prose>
<CapsuleSquashLab />
<Prose>This operation is called <strong>squash</strong>. At input (0.3,0.4), the radius is 0.5 and the output is (0.12,0.16), length 0.2. At radius 1 the output length is 0.5. Very small inputs become much shorter; large inputs approach length 1. Changing either coordinate changes the input direction as well as its radius, but the squashed vector follows the same nonzero direction.</Prose>
<div className="neural-equation"><MathBlock>{"v=\\operatorname{squash}(s)=\\frac{r}{1+r^2}s,\\quad r=\\|s\\|,\\quad\n\\|v\\|=\\frac{r^2}{1+r^2}."}</MathBlock></div>
<Prose>The scalar multiplies every coordinate equally, so it preserves direction. The rewritten form also gives zero directly when <InlineMath>{"s=0"}</InlineMath>, without dividing by a zero norm. For our summed B input, radius 1 gives <InlineMath>{"v_B=(0,0.5)"}</InlineMath>. For A, <InlineMath>{"r=\\sqrt{4.25}"}</InlineMath> gives <InlineMath>{"v_A\\approx(0.78535,0.19634)"}</InlineMath>, length 0.80952. A has the stronger initial score; that is not a calibrated 80.95% bicycle probability.</Prose>

<H2>{"3. Routing is a short inference computation"}</H2>
<Prose>Our first outputs used equal fractions. Now the question is: which parts support which parent more strongly? <strong>Routing by agreement</strong> uses the current parent descriptions to revise each child's fractions during one forward pass.</Prose>
<Prose>A dot product measures the agreement of a vote with its current parent vector: multiply matching coordinates and add. For child 2 and A this is <InlineMath>{"(2,0)\\cdot(0.78535,0.19634)\\approx1.5707"}</InlineMath>. For child 2 and B it is <InlineMath>{"(0,-1)\\cdot(0,0.5)=-0.5"}</InlineMath>. The child's A vote reinforces its parent; its B vote points against B.</Prose>
<Prose>Keep one running score, called a <strong>logit</strong>, for each child–parent pair. All start at zero. A parent-axis <strong>softmax</strong> turns each child's logits into positive fractions that add to one: the larger relative logit receives the larger share. Read one routing step downward, then use its dot agreements to form the next step's logits.</Prose>
<CapsuleRoutingLab />
<Prose>The three numbered circles are the children, each with two outgoing shares. Follow the shares into each parent's sum and squash. Then compare each child's vote with its parent's output and add the dot product to that pair's logit. The step slider inspects a computed state; the table gives the current step's input logits, not future ones.</Prose>
<div className="neural-equation"><MathBlock>{"b_{ij}=0\\text{ initially},\\qquad\nc_{ij}=\\frac{\\exp(b_{ij})}{\\sum_k\\exp(b_{ik})},\\quad\ns_j=\\sum_i c_{ij}\\widehat u_{j|i},\\quad v_j=\\operatorname{squash}(s_j),\\quad\nb_{ij}\\leftarrow b_{ij}+\\widehat u_{j|i}^{\\mathsf T}v_j\\quad\\text{if another step remains}."}</MathBlock></div>
<Prose>Subtract each row's largest logit before exponentiating to obtain the same fractions with better numerical stability. The dot product depends on magnitude as well as direction; normalizing both vectors into a cosine similarity would define a different rule.</Prose>
<Prose>In step 1, children 1, 2 and 3 have A agreements 1.5707, 1.5707 and 0.1963, and B agreements 0.5, −0.5 and 1.0. Adding them to zero logits makes child 2's next A share <InlineMath>{"\\exp(1.5707)/(\\exp(1.5707)+\\exp(-0.5))\\approx0.8880"}</InlineMath>. The other rows change by their own relative agreements.</Prose>
<CapsuleTable caption="The first three routing states of the running example" headers={['Step','Child 1 → A','Child 2 → A','Child 3 → A','A length','B length']} rows={[[1,'.5000','.5000','.5000','.8095','.5000'],[2,'.7447','.8880','.3092','.9150','.6993'],[3,'.8996','.9900','.1076','.9346','.7786']]} />
<Prose>Each B share is one minus its A share. Both parents can have substantial lengths because different children support them. The fractions describe assignments, not class probabilities.</Prose>
<H3>{"What changes when one part disagrees?"}</H3>
<Prose>The two planes below show the current step's contributions head-to-tail. The sliders edit child 2's vote for A, and every edit reruns routing from zero logits.</Prose>
<CapsuleVoteLab />
<Prose>Set child 2's A vote to (−2,0), keeping its B vote unchanged. At the first step A's horizontal contributions cancel, leaving (0,0.5); B still sums to (0,1). Subsequent agreement moves more of child 3's support toward B. At step 3 the exact rerun gives A length 0.6491 and B length 0.8585. Moving only a part's vote can change both parents through the child's normalized fractions.</Prose>
<Prose>If every vote is zero, all sums and outputs stay zero, all dot agreements are zero, and fractions stay uniform. If each child sends identical votes to A and B, the parent calculations remain symmetric: no agreement difference can break that symmetry. Two children each voting (1,0) to both parents give each sum (1,0), output length 0.5; four such children give sum (2,0), length 0.8. Those changed counts confirm the incoming operation is a sum.</Prose>
<Prose>Repeated agreement can concentrate assignments without improving classification or finding the correct grouping. The iteration count is a model setting, not a “run until certain” rule.</Prose>
<H3>{"Where does learning happen?"}</H3>
<Prose>The relations are learned across training examples; the fractions are computed afresh for one input. In the next drawing the same learned matrix serves both images, while each image gets new zero logits.</Prose>
<CapsuleLifetimeDrawing />
<Prose>Convolution weights, vote matrices and decoder weights are persistent parameters. Votes, logits, fractions and parent outputs are intermediate values. Our zero-initialized logits restart at every forward pass. The vector-capsule paper also permits learned initial coupling priors tied to type/location; zero initial logits are this model's choice, not a compulsory rule for every capsule architecture.</Prose>
<Prose>The finite chain of matrix products, softmax, sums and squash is differentiable. Backpropagation may flow through every routing step. Detaching intermediate agreements preserves forward numbers but changes the derivative used to learn weights; we will draw that distinction in section 7. In <a href="/learn/path/full-curriculum/rnns-lstms-grus?module=deep-learning-fundamentals">RNNs, LSTMs and GRUs</a>, repeated computation instead updates state as new observations arrive in time.</Prose>

<H2>{"4. Build the classifier and its objective"}</H2>

<Prose>{"Our small model receives one real "}<InlineMath>{"8\\times8"}</InlineMath>{" grayscale digit. Follow its pixels downward through the complete model. "}<InlineMath>{"B"}</InlineMath>{" means batch size: the program uses B for the module's N examples, so B=N here."}</Prose>

<CapsuleClassifierDrawing />
<Prose>Read downward: the first convolution makes 32 channel maps without changing 8×8 size; the stride-two convolution makes 16 maps at 4×4. Group each location's sixteen values into four 4-vectors, giving 64 children. Learned transforms produce ten votes per child, routing combines them into ten 8-vectors, and their lengths give ten class scores. The last row is ten vectors, not a ten-coordinate vector. The table states every batch shape.</Prose>
<CapsuleTable caption={"Every stage of the same 8×8 classifier"} headers={['Stage', 'Output shape', 'Meaning']} rows={[[<>{"Image"}</>,<>{""}<InlineMath>{"B\\times1\\times8\\times8"}</InlineMath>{""}</>,<>{"Pixel intensities divided by 16"}</>],[<>{"Conv "}<InlineMath>{"3\\times3"}</InlineMath>{", padding 1; ReLU"}</>,<>{""}<InlineMath>{"B\\times32\\times8\\times8"}</InlineMath>{""}</>,<>{"Local scalar features"}</>],[<>{"Conv "}<InlineMath>{"3\\times3"}</InlineMath>{", stride 2, padding 1"}</>,<>{""}<InlineMath>{"B\\times16\\times4\\times4"}</InlineMath>{""}</>,<>{"Four capsule types, four coordinates each"}</>],[<>{"Regroup and squash"}</>,<>{""}<InlineMath>{"B\\times64\\times4"}</InlineMath>{""}</>,<>{""}<InlineMath>{"4\\cdot4"}</InlineMath>{" locations × 4 types"}</>],[<>{"Learned votes"}</>,<>{""}<InlineMath>{"B\\times64\\times10\\times8"}</InlineMath>{""}</>,<>{"Every child predicts all ten digit classes"}</>],[<>{"Routing and squash"}</>,<>{""}<InlineMath>{"B\\times10\\times8"}</InlineMath>{""}</>,<>{"One vector per class"}</>],[<>{"Vector lengths and argmax"}</>,<>{""}<InlineMath>{"B\\times10"}</InlineMath>{", then "}<InlineMath>{"B"}</InlineMath>{""}</>,<>{"Scores, then predicted digit"}</>]]} />

<Prose>{"Regrouping must preserve the coordinate group. In capsule-learning.py, the primary channels are ordered by capsule type, then coordinate. We reshape to "}<InlineMath>{"B\\times4_{\\text{type}}\\times4_{\\text{coord}}\\times4_H\\times4_W"}</InlineMath>{", permute to location–type–coordinate order, then flatten the child index. Flattening the convolution output indiscriminately could group coordinates from different locations."}</Prose>

<Prose>{"For a true class "}<InlineMath>{"k"}</InlineMath>{", the margin objective encourages its length to reach at least .9 and other lengths to stay at most .1:"}</Prose>

<Prose>The true-class ruler has a target threshold 0.9; the wrong-class ruler has threshold 0.1. The marks show their current lengths. Move either mark to see its own squared penalty change.</Prose>
<CapsuleMarginLab />
<Prose>The true term measures only a shortage below 0.9. The wrong term measures only excess above 0.1 and has half the weight. Scores within their desired regions pay zero; a high true score does not excuse a high wrong score.</Prose>
<Prose>The target indicator Tⱼ is 1 for the actual class and 0 for every other class. The equation adds one term per class j.</Prose>
<div className="neural-equation"><MathBlock>{"L_{\\text{margin}}\n=\\sum_j\\left[T_j\\max(0,.9-\\|v_j\\|)^2\n+.5(1-T_j)\\max(0,\\|v_j\\|-.1)^2\\right],"}</MathBlock></div>

<Prose>{"Average this sum over images. If the true-class length is .7 and one wrong-class length is .3, with all other wrong lengths at most .1, the loss is "}<InlineMath>{".2^2+.5(.2^2)=.06"}</InlineMath>{"."}</Prose>

<Prose>{"The loss has a zero-penalty region, rather than continually pushing the true length to one. The factor .5 changes the cost of wrong-class activation. This is not cross-entropy, so do not feed the lengths into a cross-entropy API as though they were unconstrained logits."}</Prose>

<H3>{"Reconstruction asks the vector to keep useful detail"}</H3>

<Prose>Why add a decoder? Classification can succeed while discarding image details. A decoder asks the chosen class vector to describe enough to reconstruct pixels. In the next drawing class 4 is the example selected vector: dashed rows show the nine vectors zeroed before the 80 values are flattened. The class selector comes from the true label during training, or from the longest vector at ordinary inference.</Prose>
<CapsuleDecoderDrawing />
<Prose>The flattened vector still has 80 slots, with 72 of them zero. Learned dense layers turn those inputs into 64 sigmoid pixel intensities. Class labels do not enter the convolutional encoder: they select the training reconstruction mask and provide the classification target. That separation matters when evaluating the decoder.</Prose>
<Prose>{"Mask all class vectors except one, flatten the ten 8-vectors into 80 values, and decode through "}<InlineMath>{"80\\to64\\to128\\to64"}</InlineMath>{", using ReLU between layers and sigmoid on the final pixels. During training, select the "}<strong>{"true"}</strong>{" class vector for the auxiliary reconstruction objective:"}</Prose>

<Prose>The complete training graph has two target routes. The true class provides the margin target and selects the decoder mask; the input pixels provide the reconstruction target. Trace the dashed target branches separately from the computed vector and decoder branches.</Prose>
<CapsuleObjectiveDrawing />
<Prose>The encoder receives pixels alone. Its class-vector lengths meet the true class at margin loss. The decoder receives the masked vectors; its predicted pixels meet the input pixels at reconstruction loss. The two losses are added with the stated coefficient.</Prose>
<div className="neural-equation"><MathBlock>{"L=L_{\\text{margin}}+.0005\\sum_{p=1}^{64}(\\widehat x_p-x_p)^2."}</MathBlock></div>

<Prose>{"The squared errors are summed over pixels and averaged over images. On 64 pixels, this is equivalent to adding "}<InlineMath>{".032"}</InlineMath>{" times pixel-mean MSE. Accidentally using mean MSE with coefficient .0005 makes this term 64 times smaller."}</Prose>

<Prose>{"The decoder is encouraged to keep image detail, but a reconstruction objective does not identify which latent axis must represent which physical factor. At classification time no label is needed: predict with the longest vector. For ordinary reconstruction at inference, mask using that predicted class. A reconstruction conditioned on the known true class is a separate diagnostic with extra information; we report it separately."}</Prose>

<Prose>{"This design has one class capsule for each digit. It cannot separately represent two different instances of the same digit in those ten slots. Representing an image containing two 3s would require additional instance capacity and an appropriate objective; selecting two different class slots does not solve that case."}</Prose>

<H2>{"5. Run a controlled experiment on real digits"}</H2>

<Prose>{"The offline "}<a href={"/learn-assets/capsule-networks/digits-400.csv"}>{"400-image CSV"}</a>{" contains optical handwritten digits from the "}<a href={"https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits"}>{"UCI dataset"}</a>{", attributed to E. Alpaydin and C. Kaynak and distributed under CC BY 4.0. Each row has 64 integer intensities in 0–16 and a digit label. This is not MNIST."}</Prose>

<Prose>{"We take 40 images per class and make a fixed stratified subdivision: 280 training images and 120 development images, using seed 22. The program checks distinct source IDs and complete pixel vectors before splitting. Writer identifiers are absent, so this does not establish performance on independent writers. The development set is used for the comparisons shown here; there is no untouched final test or deployment claim."}</Prose>

<Prose>{"Our baseline is the "}<strong>{"same capsule model with one routing step"}</strong>{". Since every coupling is initially "}<InlineMath>{"1/10"}</InlineMath>{", it is a uniform-routing classifier. Compare it with a separately trained three-step model, keeping architecture, initial common weights, minibatch draws, optimizer and update count paired. This isolates an actionable routing choice more directly than comparing unrelated large CNN and capsule systems."}</Prose>

<Prose>{"Save "}<a href={"/learn-assets/capsule-networks/capsule-learning.py"}>{"capsule-learning.py"}</a>{" beside the CSV. The complete program includes model definitions, input validation, split, training, evaluation and JSON export. It does not download pretrained weights."}</Prose>

<CapsuleProgram /><Prose>Save the CSV, import helper and mechanics program beside it to run the documented commands.</Prose><p><a href={capsuleAsset + "calculated-inputs.json"}>Measured results</a> · <a href={capsuleAsset + "numpy-reconstruction-results.json"}>NumPy reconstruction check</a></p>

<CodeBlock language={"bash"} filename="install-and-run.sh">{"python -m pip install numpy==2.3.5 scikit-learn==1.9.1 torch==2.14.0\npython capsule-learning.py"}</CodeBlock>

<Prose>{"The results below come from Python 3.12.14 and PyTorch 2.14.0+cpu on one CPU thread. Choose the CPU package source appropriate to your platform if the general package command offers a different accelerator build. Numerical results can vary with platform or future dependency changes; the saved arrays give an exact reference for this run."}</Prose>

<Prose>{"There are six fits: seeds 1, 2 and 3, each with one or three routing steps. Every fit performs 600 Adam updates, learning rate .003, batch size 64 sampled with replacement. The vote matrices start from a normal distribution with standard deviation .1; other layers use PyTorch's defaults. No augmentation, early stopping or checkpoint selection is used. Both variants contain 47,184 parameters, including the decoder."}</Prose>

<Prose>{"The central routing function is short enough to inspect. B is batch size, I is the number of children, J is the number of candidate parents, and D is each parent's vote width. Votes have shape "}<InlineMath>{"B,I,J,D"}</InlineMath>{"; the parent axis is 2:"}</Prose>

<CodeBlock language={"python"} filename="routing-excerpt.py">{"def squash(vectors):\n    radius = torch.linalg.vector_norm(vectors, dim=-1, keepdim=True)\n    return vectors * radius / (1 + radius.square())\n\ndef route(votes, iterations=3):\n    logits = votes.new_zeros(votes.shape[:-1])\n    for step in range(iterations):\n        coupling = logits.softmax(dim=2)\n        sums = (coupling[..., None] * votes).sum(dim=1)\n        output = squash(sums)\n        if step < iterations - 1:\n            logits = logits + (votes * output[:, None]).sum(dim=-1)\n    return output"}</CodeBlock>

<Prose>{"The downloaded program adds optional trace capture and an explicitly selected stop-gradient demonstration; training uses the full derivative. The displayed function is the same default computation, with those teaching options removed for readability."}</Prose>

<H3>{"What actually happened?"}</H3>

<Prose>{"All six models classified all 280 training images correctly at the final update. Development performance was:"}</Prose>

<CapsuleEvidenceLab />


<Prose>{"The three-step model's margin loss is lower in every paired run, but classification ties, loses one example or gains one example. Stronger margins do not necessarily change the largest score. The reconstruction term is not a proxy for classification quality either."}</Prose>

<Prose>{"A training-mean-image baseline has development pixel MSE .07296. Both decoders improve on that crude reconstruction baseline. Their predicted-mask reconstructions differ from their true-label-conditioned reconstructions: for seed 1, the corresponding MSEs are .03126 versus .03041 for one-step routing and .03334 versus .03293 for three steps. The lower diagnostic error uses information unavailable at ordinary inference."}</Prose>



<H3>{"A different question: change routing after fitting"}</H3>

<Prose>{"Hold each trained model fixed and evaluate it with different routing counts. Does a fixed model's answer change when it routes more or fewer times than it was trained with? The grid marks every development prediction that differs from the model's training-time count."}</Prose>

<CapsuleEvidenceLab intervention />


<Prose>{"All entries are correct counts out of the same 120 development images. Equal counts need not mean identical predictions: the seed-3 one-step model changes one prediction at inference step 2, although its correct count stays 117."}</Prose>

<Prose>{"This intervention tests sensitivity of "}<strong>{"fixed weights"}</strong>{". It is different from training the model under a new routing configuration. Choosing a preferred inference count after seeing this table consumes the development comparison; it is not an unbiased final evaluation of a new setting."}</Prose>

<Prose>{"The result supports a bounded conclusion: three-step routing was not consistently better for this small experiment. It does not establish that routing never helps. A published controlled investigation similarly emphasizes testing routing against uniform alternatives, but uses different architectures, datasets and procedures. "}<a href={"https://proceedings.mlr.press/v101/paik19a.html"}>{"Paik, Kwak and Kim, ACML 2019"}</a>{""}</Prose>

<H2>{"6. Geometry, reconstruction and a useful failure"}</H2>

<Prose>{"A system can recognize an object despite movement without keeping a predictable geometric representation. Conversely, a representation can move predictably while the final classifier still makes errors."}</Prose>

<Prose>Think of moving a wheel while asking two different questions: its identity should remain “wheel,” but its estimated position should move with it. The frame drawing below shows a part at (2,3) predicting a whole at (1,3); rotate the scene 90° and the whole moves to (−3,1). The tiny axes attached to each point are its local frame. These are constructed geometric meanings, not claims about a learned capsule coordinate.</Prose>
<CapsuleFrameDrawing />
<Prose>The identity answer stays unchanged; the position answer transforms. Call the input transformation T, the chosen output function f, and the corresponding output transformation ρ(T). With those names, the two desired behaviors become:</Prose>
<ul><li>{""}<strong>{"Invariance:"}</strong>{" "}<InlineMath>{"f(Tx)=f(x)"}</InlineMath>{". The chosen output does not change under transformation "}<InlineMath>{"T"}</InlineMath>{"."}</li><li>{""}<strong>{"Equivariance:"}</strong>{" "}<InlineMath>{"f(Tx)=\\rho(T)f(x)"}</InlineMath>{". The output changes according to a specified corresponding transformation "}<InlineMath>{"\\rho(T)"}</InlineMath>{"."}</li></ul>

<Prose>{"For an image classification label, invariance may be desirable for a small translation that preserves the digit. For a position estimate, translation equivariance is usually necessary: the estimated location should move. A rotation can change the semantic label in some tasks, so desired invariances must come from the task contract."}</Prose>

<Prose>{"A learned capsule vector does not by itself define "}<InlineMath>{"\\rho(T)"}</InlineMath>{". Without that definition and a check of the equality, a higher transformed-image accuracy is evidence about robustness, not a proof of equivariance."}</Prose>

<H3>{"A shift test with no retraining"}</H3>

<Prose>{"Does the fixed model's answer survive a shift of one or two pixels? Shift the image right or down, filling the exposed boundary with zero and discarding pixels that leave the frame. Evaluate with the routing count used for training."}</Prose>

<CapsuleFrozenInvestigation kind="shift" />
<Prose>The two image grids show the fixed model's input and the shifted input, with the shift sliders under them. A shift always starts from the unshifted image, so returning both sliders to zero is an exact null. The score bars compare current lengths with ticks at the unshifted lengths; their winner can change. The all-development comparison below applies the same one-pixel operation to every image, rather than inferring robustness from one example.</Prose>
<CapsuleTable caption={"Measured one-pixel shifts, all six fixed models; correct of 120"} headers={['Seed', 'Trained steps', 'No shift', 'One pixel right', 'One pixel down']} rows={[[<>{"1"}</>,<>{"1"}</>,<>{"117"}</>,<>{"69"}</>,<>{"75"}</>],[<>{"1"}</>,<>{"3"}</>,<>{"117"}</>,<>{"61"}</>,<>{"72"}</>],[<>{"2"}</>,<>{"1"}</>,<>{"117"}</>,<>{"66"}</>,<>{"72"}</>],[<>{"2"}</>,<>{"3"}</>,<>{"116"}</>,<>{"60"}</>,<>{"77"}</>],[<>{"3"}</>,<>{"1"}</>,<>{"117"}</>,<>{"72"}</>,<>{"76"}</>],[<>{"3"}</>,<>{"3"}</>,<>{"118"}</>,<>{"65"}</>,<>{"78"}</>]]} />

<Prose>{"The model is highly sensitive to these shifts. The experiment uses small images, stride 2, location-specific vote matrices and no shift augmentation. Cropping can also remove meaningful strokes; inspect individual transformed inputs rather than assuming every transformation perfectly preserves the label. Zero shift reproduces the unchanged predictions."}</Prose>

<Prose>{"This is a useful failure. Routing's internal agreement does not manufacture the missing coverage of transformed data or constrain every preceding layer to respect a symmetry."}</Prose>



<Prose>After seeing the shift failure, inspect a smaller change: select an actual pixel and adjust its intensity while all 47,184 weights stay frozen. The source label is a reference annotation; only pixels enter the encoder and its predicted-class decoder.</Prose>
<CapsuleFrozenInvestigation kind="pixels" />
<Prose>Selecting a cell chooses the pixel slider's target; adjusting its intensity reruns the fixed model. The bar lengths and reconstruction come from those new pixels. This is an input intervention, which can alter encoder scores. We will now contrast it with a decoder-only intervention.</Prose>
<H3>{"What can a latent-coordinate experiment tell us?"}</H3>

<Prose>{"Choose one class vector, keep the decoder and mask fixed, and change one coordinate by "}<InlineMath>{"-.1"}</InlineMath>{", 0 or "}<InlineMath>{"+.1"}</InlineMath>{". Compare the unedited reconstruction with the edited one at the same intensity scale; the parallel masked-out edit tests what must remain unchanged. This probes how the "}<strong>{"learned decoder"}</strong>{" responds to that coordinate near that specimen."}</Prose>

<CapsuleFrozenInvestigation kind="latent" />
<Prose>The fixed mask is the predicted class. The bars show that class vector's eight coordinates, and the amber arrow is the edit. The controls choose the source image, the coordinate and the change. The selected-class edit changes only the chosen coordinate before decoding; the parallel masked-out edit applies the same change to the next class but keeps the mask. Those altered coordinates are zeroed, so that comparison stays exactly zero. No encoder score is recomputed from an edited decoder vector.</Prose>
<Prose>The same experiment can be read as numbers. Choose an edit below and compare the decoded intensity of each pixel before and after it.</Prose>
<CapsuleFrozenInvestigation kind="latent-values" />
<Prose>{"It may alter several image properties at once. Even if a change resembles thickness in one image, call it a local observed effect until it recurs under broader controlled tests. A coordinate edit is not guaranteed to lie on the distribution of vectors the encoder actually produces."}</Prose>

<Prose>{"There is also a precise null case: if the decoder mask selects class 4, changing only class 5's vector cannot affect the masked decoder input. Changing a caption's label without changing the actual mask cannot affect any arithmetic."}</Prose>

<H3>{"An unusual application: separate overlapping objects"}</H3>

<Prose>{"Why reconstruct one class at a time? In an image containing two different digits, two class capsules can condition two reconstructions. The auxiliary task asks each selected representation to account for a different component rather than the combined image."}</Prose>

<Prose>{"This requires appropriate paired component targets and a multi-object objective; the single-digit model above was not trained for it. A careful experiment must build training composites from training specimens and held-out composites from held-out specimens. Millions of pairings of a smaller source set do not become millions of independent specimens. The vector-capsule paper explored this direction on overlapping digits. "}<a href={"https://arxiv.org/abs/1710.09829"}>{"Dynamic Routing Between Capsules"}</a>{""}</Prose>

<Prose>{"The same part-to-whole question can arise in video: frame-level or local motion evidence may support an action occurring over a region and interval. The representation, instance capacity and evaluation unit must then include time. This is a reason to investigate capsules, not evidence that this digit model already solves action localization. The "}<a href={"https://www.crcv.ucf.edu/cvpr2019-tutorial/"}>{"UCF CVPR tutorial"}</a>{" includes a separate video-capsule session for that application."}</Prose>

<H2>{"7. Deeper mechanics: gradients and explicit coordinate frames"}</H2>

<H3>{"Squash changes radial and sideways sensitivity differently"}</H3>

<Prose>The decoder experiments showed that a direction can change several pixels. Return now to squash itself: why can a change of direction affect its output more than an equal change of length?</Prose>

<Prose>To understand the derivative, compare equal small changes along the input arrow and perpendicular to it. “Radial” changes its length; “tangential” turns it. Both start from the same vector. The next views draw the actual input and output arrows, with only the tiny perturbations enlarged by the labelled factors.</Prose>
<CapsuleSensitivityLab />
<Prose>The two equal input changes need not cause equal output changes. A <strong>Jacobian</strong> is the matrix that maps an infinitesimal input displacement to its output displacement. An <strong>eigen-direction</strong> keeps its direction under that mapping; its scalar size multiplier is the <strong>eigenvalue</strong>. Along the unit direction q, s=rq, squash has a radial multiplier; in each perpendicular direction it has a tangential multiplier.</Prose>
<div className="neural-equation"><MathBlock>{"\\lambda_{\\text{radial}}=\\frac{2r}{(1+r^2)^2},\\qquad\n\\lambda_{\\text{tangent}}=\\frac{r}{1+r^2}."}</MathBlock></div>

<Prose>{"Both approach zero at the origin and at very large radius, at different rates. Consequently, making initial votes arbitrarily tiny or letting summed inputs become huge can reduce useful gradients. The radial output-length curve "}<InlineMath>{"r^2/(1+r^2)"}</InlineMath>{" has its inflection at "}<InlineMath>{"r=1/\\sqrt3"}</InlineMath>{", not at 1."}</Prose>

<Prose>{"For "}<InlineMath>{"s=(.3,.4)"}</InlineMath>{", "}<InlineMath>{"r=.5"}</InlineMath>{", radial sensitivity is .64 and tangent sensitivity .4. For "}<InlineMath>{"s=(3,4)"}</InlineMath>{", "}<InlineMath>{"r=5"}</InlineMath>{", they are approximately .01479 and .19231. A very long vector is much harder to lengthen than to rotate locally."}</Prose>

<Prose>{"Derive the two directions separately. Along the unit arrow "}<InlineMath>{"q"}</InlineMath>{", changing input radius changes output length "}<InlineMath>{"g(r)=r^2/(1+r^2)"}</InlineMath>{", so the multiplier is "}<InlineMath>{"g'(r)=2r/(1+r^2)^2"}</InlineMath>{". A tiny perpendicular displacement has zero first-order effect on radius, so it is multiplied by the existing scale "}<InlineMath>{"r/(1+r^2)"}</InlineMath>{". These are the two eigen-directions of the Jacobian: one scalar cannot describe the layer's sensitivity. At radius 5, even though the output is nearly saturated in length, a directional correction is about 13 times as responsive as an equal radial correction."}</Prose>



<Prose>{"The "}<a href={"/learn-assets/capsule-networks/capsule-mechanics.py"}>{"mechanics program"}</a>{" computes the analytical Jacobian and checks it by central differences. At zero the exact derivative is zero; a finite difference has a small step-dependent residual. This is a numerical approximation, not a contradictory derivative."}</Prose>



<Prose>Routing also contains two derivative routes. A vote affects the output directly through its value, and indirectly through the fractions computed from earlier agreements. The orange dashed route is the feedback derivative that a stopped-gradient choice removes.</Prose>
<CapsuleGradientDrawing />
<Prose>Read the scalar analogy below with u as the input value and c(u) as a fraction computed from it. Both multiply at the output. Keeping c's forward number while stopping its backward route removes only its derivative, not the direct route through u.</Prose>
<Prose>{"The missing path under detachment is easy to locate. The final parent receives a direct vote contribution, but an earlier vote also changes agreement, which changes the next coupling, which changes the final sum. If "}<InlineMath>{"s(u)=c(u)u"}</InlineMath>{" in a scalar illustration, its derivative is "}<InlineMath>{"c(u)+u c'(u)"}</InlineMath>{". Detaching the coupling keeps the first term and removes the second. For "}<InlineMath>{"c(u)=\\operatorname{sigmoid}(u)"}</InlineMath>{" at "}<InlineMath>{"u=1"}</InlineMath>{", both forward values are .73106, but the derivatives are .92767 and .73106. This illustrates the computation-graph choice; it is not a substitute for the full routing calculation above."}</Prose>
<Prose>{"For the three-step routing example, differentiating the full computation agrees with central differences to about "}<InlineMath>{"1.2\\times10^{-10}"}</InlineMath>{". Detaching earlier routing calculations gives the same scalar loss but a gradient differing by up to .03752. Both can be coded; only the full derivative matches the stated full forward function's derivative."}</Prose>

<H3>{"Why explicit matrices can help—and what they do not guarantee"}</H3>

<Prose>We have been testing learned vectors. For the next calculation switch deliberately to a stated geometric frame, because explicit geometry lets us prove an exact identity instead of inferring it from a reconstruction.</Prose>

<Prose>Now give the geometric analogy explicit matrices. A part frame has origin (2,3), its relation shifts one unit toward the whole's origin (1,3), and G rotates the entire scene. The physical-frame picture below shows both transformation orders ending at the same point; the companion vector picture applies an unequal horizontal scale instead, which need not commute with rotation. Angle and horizontal scale act on only these stated transformations.</Prose>
<CapsuleGeometryFigure />
<Prose>The matrices encode the attached coordinate axes and translated origins, with a final homogeneous coordinate 1. Right multiplication by W applies the relation in the part's frame; left multiplication by G moves the whole scene. The pictures do not assign these semantics to our learned digit vectors.</Prose>
<div className="neural-equation"><MathBlock>{"M_i=\\begin{bmatrix}1&0&2\\\\0&1&3\\\\0&0&1\\end{bmatrix}"}</MathBlock></div>

<Prose>{"and its relation to the whole is"}</Prose>

<div className="neural-equation"><MathBlock>{"W_{ij}=\\begin{bmatrix}1&0&-1\\\\0&1&0\\\\0&0&1\\end{bmatrix}."}</MathBlock></div>

<Prose>{"Then "}<InlineMath>{"M_iW_{ij}"}</InlineMath>{" predicts a whole located at "}<InlineMath>{"(1,3)"}</InlineMath>{". Rotate the entire scene by "}<InlineMath>{"90^\\circ"}</InlineMath>{", using"}</Prose>

<div className="neural-equation"><MathBlock>{"G=\\begin{bmatrix}0&-1&0\\\\1&0&0\\\\0&0&1\\end{bmatrix}."}</MathBlock></div>

<Prose>{"Associativity gives "}<InlineMath>{"(GM_i)W_{ij}=G(M_iW_{ij})"}</InlineMath>{", so the predicted whole moves to "}<InlineMath>{"(-3,1)"}</InlineMath>{" consistently. The part–whole relation stays fixed while the viewing frame changes."}</Prose>

<Prose>{"This is an exact calculation "}<strong>{"because"}</strong>{" these matrices have an explicitly stated geometric meaning and transform by left multiplication. A learned encoder must still produce frames with the promised transformation behavior. A generic learned "}<InlineMath>{"4\\times4"}</InlineMath>{" array does not automatically become a rigid camera pose."}</Prose>



<Prose>{"For vector votes, a linear map needs"}</Prose>

<div className="neural-equation"><MathBlock>{"W\\rho_{\\text{in}}(T)=\\rho_{\\text{out}}(T)W"}</MathBlock></div>

<Prose>{"to preserve a chosen symmetry. Arbitrary "}<InlineMath>{"W"}</InlineMath>{" need not satisfy it. For "}<InlineMath>{"W=\\operatorname{diag}(2,1)"}</InlineMath>{", "}<InlineMath>{"u=(1,2)"}</InlineMath>{" and a "}<InlineMath>{"90^\\circ"}</InlineMath>{" rotation "}<InlineMath>{"R"}</InlineMath>{", "}<InlineMath>{"WRu=(-4,1)"}</InlineMath>{" while "}<InlineMath>{"RWu=(-2,2)"}</InlineMath>{"."}</Prose>

<Prose>{"Squash itself commutes with an orthogonal rotation because rotation preserves the norm. It does not commute with arbitrary scaling: "}<InlineMath>{"\\operatorname{squash}(2u)\\ne2\\operatorname{squash}(u)"}</InlineMath>{". Exact symmetry is a whole-computation constraint, not a descriptive name. "}<a href={"https://arxiv.org/abs/1602.07576"}>{"Group Equivariant Convolutional Networks"}</a>{" develops architectures that explicitly constrain transformations."}</Prose>

<H3>{"Matrix capsules and EM routing"}</H3>

<Prose>{"Matrix capsules separate an activation scalar "}<InlineMath>{"a_i"}</InlineMath>{" from pose matrix "}<InlineMath>{"M_i"}</InlineMath>{". Votes are "}<InlineMath>{"V_{ij}=M_iW_{ij}"}</InlineMath>{". Flatten the entries of a vote into coordinates "}<InlineMath>{"h"}</InlineMath>{" only for the statistics."}</Prose>

<Prose>The vector method summarizes weighted votes with a squashed arrow. The matrix method instead asks how tightly parent-specific vote points cluster. A responsibility is a child's share assigned to one parent; child activation is a separate amount of available evidence. Multiplying them once gives effective mass. Read the statistical update downward.</Prose>
<CapsuleEMProcessDrawing />
<Prose>Weighted votes give the parent's mean and spread. A coding-cost expression turns that spread and mass into parent activation; the density of each child vote under each parent, together with that activation, gives the next responsibilities. “Mean” is the weighted centre, “variance” measures weighted squared distance along a coordinate, and “diagonal” means we estimate these coordinate spreads separately rather than their cross-covariances.</Prose>
<Prose>{"Instead of repeatedly adding dot-product agreement, a diagonal-Gaussian routing procedure estimates a mean and variance for the votes supporting each parent. Let "}<InlineMath>{"R_{ij}"}</InlineMath>{" be a child's normalized responsibility and "}<InlineMath>{"q_{ij}=a_iR_{ij}"}</InlineMath>{". Then"}</Prose>

<Prose>Our three-child example uses activations 1, 1 and 0.5 and separate transformed vote points for A and B. In round 1 every responsibility is 0.5, so each parent has effective mass 1.25. The mean markers and spread ellipses below are computed from those actual weights. The vertical coordinate of every vote is zero; its drawn spread comes from the declared variance floor 0.01, not measured variation. Changing child 3's activation or A vote exposes the difference between a vote and available evidence.</Prose>
<CapsuleEMLab />
<Prose>Let R be a normalized responsibility, a the fixed child activation, and q their product. A parent's total mass n is the sum of q; divide weighted coordinates and squared deviations by that mass to obtain its mean μ and variance σ².</Prose>
<div className="neural-equation"><MathBlock>{"n_j=\\sum_iq_{ij},\\quad\n\\mu_{jh}=\\frac{\\sum_iq_{ij}V_{ijh}}{n_j},\\quad\n\\sigma^2_{jh}=\\frac{\\sum_iq_{ij}(V_{ijh}-\\mu_{jh})^2}{n_j}."}</MathBlock></div>

<Prose>{"The child activation scales its contribution. Each iteration recomputes "}<InlineMath>{"q=aR"}</InlineMath>{" from the current responsibilities and the fixed activations. A parent with zero effective mass has no identified mean. A numerical denominator guard prevents a crash but does not create evidence; report the no-evidence case. A variance floor similarly prevents singular densities while changing the fitted spread."}</Prose>

<Prose>{"Estimate a parent activation from a coding-cost expression, then revise responsibilities using a Gaussian log density plus log parent activation, normalized over parents. Here βᵤ is a learned per-coordinate coding-cost offset, βₐ is a learned activation threshold, and positive λ controls how sharply the cost comparison becomes an activation; it is an inverse temperature. Our constructed demonstration fixes the two offsets at zero, rather than fitting them. Its expressions are"}</Prose>

<div className="neural-equation"><MathBlock>{"\\mathrm{cost}_j=\\sum_h n_j(\\beta_u+\\log\\sigma_{jh}),\\quad\na_j=\\operatorname{sigmoid}\\{\\lambda(\\beta_a-\\mathrm{cost}_j)\\},"}</MathBlock></div>

<div className="neural-equation"><MathBlock>{"R_{ij}=\\operatorname{softmax}_j\\left[\n\\log a_j-\\frac12\\sum_h\\left(\\log(2\\pi\\sigma^2_{jh})\n+\\frac{(V_{ijh}-\\mu_{jh})^2}{\\sigma^2_{jh}}\\right)\\right]."}</MathBlock></div>

<Prose>{"It fixes "}<InlineMath>{"\\beta_u=\\beta_a=0"}</InlineMath>{", variance floor .01 and inverse temperatures .5, .75 and 1. These are declared illustration settings; a trained matrix-capsule model learns cost parameters and uses a chosen schedule."}</Prose>

<Prose>{"Why does tighter agreement raise activation in this expression? Consider one coordinate, effective mass 2, zero cost parameters and "}<InlineMath>{"\\lambda=1"}</InlineMath>{". With standard deviation .5 the cost is "}<InlineMath>{"2\\log(.5)=-1.3863"}</InlineMath>{", giving activation .8; with standard deviation 2 it is "}<InlineMath>{"2\\log2=1.3863"}</InlineMath>{", giving .2. A tight group is cheaper to describe under the Gaussian model. Negative log-density costs can be negative because a continuous density can exceed one; they are not negative probabilities. The same incentive can make an almost-zero spread spuriously attractive, explaining the variance floor and the interest in uncertainty-aware alternatives. This comparison fixes mass and all other terms; it is not a universal monotonic rule when assignments also change."}</Prose>

<Prose>{"For three children with activations "}<InlineMath>{"1,1,.5"}</InlineMath>{", parent-A first coordinates "}<InlineMath>{"0,.2,2"}</InlineMath>{" and parent-B first coordinates "}<InlineMath>{"0,3,3.2"}</InlineMath>{", uniform responsibilities give mass 1.25 per parent. The first means are .48 and 1.84. After three rounds they are approximately .10881 and 2.81927. The second coordinate is zero for every vote, so its variance hits the stated floor. Making the third child inactive makes edits to its votes irrelevant to the estimated means."}</Prose>

<Prose>To remove <em>all</em> evidence, multiply every child activation by a common gain. At gain 0 no mean is identified: finite denominator guards cannot create an object. This is a separate question from turning off child 3 while the other children stay active.</Prose>
<CapsuleEMLab allEvidence />
<Prose>There is one important density subtlety before comparing this with ordinary Gaussian-mixture EM. Switch briefly from vote clusters to a uniformly filled square containing probability mass 0.2. A horizontal scaling of 2 doubles the square's area but preserves its probability mass.</Prose>
<CapsuleDensityDrawing />
<Prose>Density is probability per coordinate area. In the unscaled region of area 1 it is 0.2; after stretching to area 2 it is 0.1. The same mass therefore has different density numbers in differently transformed coordinates. For an invertible change of variables this is the determinant correction: the absolute determinant of diag(2,1) is 2. Different parents' transformed vote densities are not automatically likelihoods in one common child space. Matrix Capsules Appendix A.2 discusses this issue; transforms are held fixed during routing and learned discriminatively outside it, rather than inverted anew at each routing round. Our bounded diagonal-EM illustration does not add a child-space Jacobian correction.</Prose>
<Prose>{"The resemblance to "}<a href={"/learn/path/full-curriculum/gaussian-mixture-models-gmm-em-algorithm?module=classical-ml"}>{"Gaussian-mixture EM"}</a>{" is useful, but each capsule parent sees a differently transformed version of the children, and parent activations do not sum to one. It is not ordinary maximum-likelihood fitting of one common observed dataset. The matrix-capsule paper discusses the change-of-variables issue when comparing densities in different transformed spaces. "}<a href={"https://www.cs.toronto.edu/~hinton/absps/EMcapsules.pdf"}>{"Matrix Capsules with EM Routing"}</a>{""}</Prose>

<CapsuleProgram file="capsule-mechanics.py" title="Read the complete NumPy routing, derivative, geometry and EM program" />

<H2>{"Follow routing all the way into a trainable program"}</H2>

<Prose>{"The two programs implement complementary parts of the mechanism. "}<a href={"/learn-assets/capsule-networks/capsule-mechanics.py"}>{"capsule-mechanics.py"}</a>{" owns NumPy votes, stable softmax, squash, routing iterations and the bounded diagonal-EM illustration. "}<a href={"/learn-assets/capsule-networks/capsule-learning.py"}>{"capsule-learning.py"}</a>{" owns the differentiable Torch routing, "}<code>{"TinyCapsules"}</code>{", margin loss, reconstruction and complete fit. The Torch tensor implementation is the ordinary research route: there is no universal standard capsule layer whose import can replace specifying the routing algorithm. Reusing "}<code>{"einsum"}</code>{", linear layers and autograd does not hide routing; the code explicitly updates its coupling logits and sums weighted votes."}</Prose>

<Prose>{"The paired route compares the same votes and iteration count, not two independently fitted classifiers. "}<code>{"numpy-reconstruction-check.py"}</code>{" recomputes the saved encoder, routing and reconstruction outputs through a separate NumPy path. The lesson's gradient branch explains how gradients flow through the iterative computation. Detaching intermediate agreements would change that training algorithm even if its forward result stayed identical. Softmax runs over candidate "}<strong>{"parents for each child"}</strong>{"; moving that axis changes who competes for responsibility."}</Prose>

<CapsuleProgram file="numpy-reconstruction-check.py" title="Read the separate NumPy encoder and saved-state comparison" />

<Prose>{"Dynamic routing with B examples, I child capsules, J parents, vote width D and R rounds uses O(BIJD·R) routing arithmetic and O(BIJD) vote storage, apart from the learned vote transforms. Parent-batched contractions are appropriate for this small classifier; manufacturing an extra all-pairs child tensor is not. Diagonal EM has a different Gaussian/statistical meaning and stays explicitly a small illustrative calculation, not an implementation claim for the complete Matrix Capsules paper or its convolutional pose system."}</Prose>

<Prose>One controllable modification is a positive softmax temperature τ. Divide input logits by τ before parent softmax: a smaller τ makes relative differences sharper. Keep agreement updates unchanged so that you change one defined part of the algorithm.</Prose>
<CapsuleTemperatureLab />
<Prose>{""}<strong>{"Implementation exercise:"}</strong>{" add a positive routing temperature τ by replacing "}<code>{"softmax(logits)"}</code>{" with "}<code>{"softmax(logits/τ)"}</code>{", leaving the agreement update unscaled. Compare τ = 0.5, 1 and 2 with fixed votes and R. Do not divide both the logits and every agreement update unless you mean a different algorithm. The worked two-parent logits [0, 3] give shares of about [0.0474, 0.9526] at τ = 1, [0.0025, 0.9975] at τ = 0.5 and [0.1824, 0.8176] at τ = 2. Check each child row sums to one and that a single candidate parent always receives share one. Trace actual vector outputs as well as shares; sharper assignments do not guarantee better classification. At finite nonzero votes this remains differentiable, while τ must remain strictly positive."}</Prose>

<H2>{"8. Architecture costs and alternative routing designs"}</H2>

<Prose>{"The classic vector CapsNet uses a larger shape chain than our experiment:"}</Prose>

<CapsuleClassifierDrawing classic />
<Prose>Compared with the 8×8 experiment, these two valid 9×9 convolutions change spatial size 28→20→6. The second tensor has 256 channels arranged into 32 types of 8 coordinates at 36 locations, giving 1,152 children. Ten 16-coordinate class vectors feed a masked 160-value decoder. Map spacing is drawn to a common input-size scale; plane depth is schematic.</Prose>

<div className="neural-equation"><MathBlock>{"28^2\\to256\\times20\\times20\n\\to32\\text{ types}\\times6\\times6\\times8\\text{ coordinates}\n\\to10\\times16."}</MathBlock></div>

<Prose>{"Both convolutions have "}<InlineMath>{"9\\times9"}</InlineMath>{" kernels; the second has stride 2. There are 1,152 primary capsules. With a masked 160-value decoder input and decoder widths 512, 1,024 and 784, the parameter accounting is:"}</Prose>

<CapsuleTable caption={"The stated topology determines these quantities"} headers={['Component', 'Parameters']} rows={[[<>{"First convolution"}</>,<>{"20,992"}</>],[<>{"Primary-capsule convolution"}</>,<>{"5,308,672"}</>],[<>{"Vote transformations"}</>,<>{"1,474,560"}</>],[<>{"Reconstruction decoder"}</>,<>{"1,411,344"}</>],[<>{"Total"}</>,<>{"8,215,568"}</>]]} />

<Prose>{"The primary convolution, not the vote matrices, owns the largest share here. Disabling the decoder removes its parameters. A decoder that receives only the selected 16-vector is another design with different counts; do not mix that count with the masked-160 implementation."}</Prose>

<Prose>{"For historical context, the vector-capsule paper reports .25% ordinary MNIST test error for its three-routing-step reconstruction model. Its 99.23% MNIST accuracy belongs to a different, expanded-canvas model used in the affNIST transfer comparison. Those are not interchangeable results. Matrix-capsule experiments also use smallNORB: photographs of physical toy objects under controlled views and lighting, not rendered 3D objects. Its separation of physical training and test instances is material to interpreting generalization. "}<a href={"https://arxiv.org/pdf/1710.09829"}>{"Vector-capsule experiments"}</a>{", "}<a href={"https://www.cs.toronto.edu/~hinton/absps/EMcapsules.pdf"}>{"matrix-capsule experiments"}</a>{"."}</Prose>

<Prose>{"For "}<InlineMath>{"I"}</InlineMath>{" children, "}<InlineMath>{"J"}</InlineMath>{" parents, child dimension "}<InlineMath>{"d"}</InlineMath>{", parent dimension "}<InlineMath>{"D"}</InlineMath>{" and "}<InlineMath>{"r"}</InlineMath>{" routing steps:"}</Prose>

<ul><li>{"Dense vote parameters and vote products scale with "}<InlineMath>{"IJdD"}</InlineMath>{"."}</li><li>{"Stored votes scale with "}<InlineMath>{"BIJD"}</InlineMath>{", where "}<InlineMath>{"B"}</InlineMath>{" is batch size."}</li><li>{"Weighted sums at all "}<InlineMath>{"r"}</InlineMath>{" steps plus agreements at the first "}<InlineMath>{"r-1"}</InlineMath>{" steps require "}<InlineMath>{"(2r-1)BIJD"}</InlineMath>{" scalar product-and-accumulate terms, excluding softmax, squash and other operations."}</li></ul>

<Prose>{"At batch 32, the classic vote tensor alone occupies 23,592,960 bytes in float32, about 22.5 MiB. Backpropagation stores additional state. Arithmetic counts do not predict latency without measuring memory movement, kernels, hardware and backward computation."}</Prose>

<Prose>{"Naively expanding the original valid-convolution topology to "}<InlineMath>{"224\\times224"}</InlineMath>{" gives a "}<InlineMath>{"104\\times104"}</InlineMath>{" primary grid, or 346,112 children. Fully connecting these to 1,000 parents with dimensions 8→16 would require 44,302,336,000 vote parameters. This is a warning about that particular expansion, not a lower bound for every capsule architecture. Local capsule receptive fields and shared type-to-type transforms change the scaling."}</Prose>

<Prose>{"Matrix multiplication of a "}<InlineMath>{"4\\times4"}</InlineMath>{" pose by a learned "}<InlineMath>{"4\\times4"}</InlineMath>{" relation uses 16 learned parameters per relation. An unrestricted linear map of a flattened 16-vector to another 16-vector uses 256. That parameter reduction imposes structure; it is not a free replacement for every arbitrary vector map."}</Prose>

<Prose>{"To see the restriction, take one row of the pose matrix. Right multiplication applies the same 4×4 relation to that row as to every other row; it does not arbitrarily mix entries from different pose rows. Likewise, sharing a type-to-type transformation across image positions reduces learned parameters, while every position still produces its own votes. Sharing alone does not eliminate the vote tensor's memory cost. Restricting each child to nearby parents is a separate change that also reduces the number of materialized connections."}</Prose>

<Prose>Sharing a transformation across positions raises a new question: how does a parent's vote keep track of the location that generated it? The Matrix Capsules design uses <strong>coordinate addition</strong>. The next constructed 4×4 vote shows two selected entries in its last column; add the scaled receptive-field centre's row and column there.</Prose>
<CapsuleCoordinateAdditionDrawing />
<Prose>In this illustration, last-column entries 0.1 and 0.2 become 0.35 and 0.7 when the scaled centre is (row 0.25, column 0.5). This is a constructed indexing example, not a fitted pose. In the paper's shared class-capsule transforms, the first two entries of the vote's rightmost column receive those scaled image-position coordinates. The local relation can be shared while the vote still identifies its receptive-field centre. Our tiny vector classifier uses location-specific transforms instead; it does not implement this matrix-capsule operation.</Prose>
<Prose>{"Three alternative directions answer different shortcomings:"}</Prose>

<CapsuleTable caption={"Alternative routing designs"} headers={['Direction', 'Mechanism', 'What to examine']} rows={[[<>{"Diagonal EM routing"}</>,<>{"Estimate vote clusters, spread and activation separately"}</>,<>{"Variance floors, negligible mass, log-domain numerics, local sharing"}</>],[<>{"Variational-Bayes routing"}</>,<>{"Maintain approximate uncertainty over mixture parameters and assignments with priors"}</>,<>{"Prior strength, approximation assumptions, whether variance-collapse behavior improves"}</>],[<>{"STAR-Caps"}</>,<>{"Use learned attentive coefficients and binary routing gates with a straight-through gradient estimator"}</>,<>{"Discrete forward choices versus surrogate gradients, actual sparse execution and measured cost"}</>]]} />

<Prose>{"The "}<a href={"https://ojs.aaai.org/index.php/AAAI/article/view/5785"}>{"AAAI 2020 variational-routing paper"}</a>{" and "}<a href={"https://karim-ahmed.github.io/publications/starcaps.pdf"}>{"NeurIPS 2019 STAR-Caps paper"}</a>{" are distinct algorithms, not extra loop counts for the vector-routing function above. STAR-Caps includes ImageNet experiments, so “capsules have never been tried on ImageNet” is incorrect. Historical results should be read with their architecture, data and training conditions, not used as an undated ranking."}</Prose>

<Prose>A prior supplies a distribution of plausible means before seeing votes. The next constructed Gaussian curves compare that prior with the posterior after one or nine identical observations. Their narrowing shows reduced uncertainty; their centre shows the mean estimate moving toward the observations.</Prose>
<CapsulePriorDrawing />
<Prose>{"Two short bridges make those alternatives easier to approach. A point estimate can become overconfident about a parent supported by almost no mass; a distribution over its parameters can keep uncertainty and let a prior matter more when evidence is scarce. As a separate Gaussian illustration, a mean with prior "}<InlineMath>{"N(0,1)"}</InlineMath>{", known observation variance 1 and one observed vote 2 has posterior mean 1 and variance .5. Nine identical observed votes 2 move those to 1.8 and .1. This is not the complete variational capsule algorithm; it shows the role that posterior uncertainty adds beyond one fitted mean and spread. Read the variational paper for its actual priors and factorization."}</Prose>

<Prose>Hard routing gates are a different alternative to repeated fractions. The violet step below is the binary forward decision; the orange dashed curve is a chosen training derivative. They perform different roles, so agreement of a forward value says nothing about the chosen backward estimator.</Prose>
<CapsuleGateDrawing />
<Prose>{"A binary gate has a different problem: its hard forward decision has derivative zero away from its threshold and no ordinary derivative at the jump. A "}<strong>{"straight-through estimator"}</strong>{" deliberately substitutes a surrogate backward derivative so parameters can change. For example, a forward rule "}<InlineMath>{"1[s>0]"}</InlineMath>{" at "}<InlineMath>{"s=1"}</InlineMath>{" returns 1; using a sigmoid derivative in backpropagation gives about .1966 even though the hard rule's true derivative there is 0. That is a generic illustration, not a claim that STAR-Caps uses precisely this surrogate. When reading its estimator, keep three questions separate: which routes are active, which gradient is used to train them, and whether the runtime actually skips inactive work."}</Prose>

<Prose>{"For matrix capsules, "}<strong>{"spread loss"}</strong>{" is another objective:"}</Prose>

<Prose>Spread loss compares the true and wrong activations directly. In this pair the true score 0.6 exceeds the wrong score 0.3 by 0.3, larger than the required margin 0.2. Both marks share 0–1 rulers.</Prose>
<CapsuleMarginDrawing trueLength={.6} wrongLength={.3} spread />
<div className="neural-equation"><MathBlock>{"L=\\sum_{i\\ne t}\\max(0,m-(a_t-a_i))^2."}</MathBlock></div>

<Prose>{"It asks the true activation to exceed each wrong activation by a margin "}<InlineMath>{"m"}</InlineMath>{", often increased during training. Unlike the margin loss's separate thresholds .9 and .1, it penalizes a relative activation gap."}</Prose>

<Prose>{"For "}<InlineMath>{"m=.2"}</InlineMath>{", true/wrong activations (.6,.3) have gap .3 and zero spread penalty, while (.9,.8) have gap .1 and penalty .01. A high true score is therefore insufficient if a competitor is nearly as high. Adding the same .1 to both activations leaves this pairwise penalty unchanged whenever the values remain in range. The earlier separate .9/.1 targets do not have that translation property."}</Prose>

<Prose>{"Applications involving geometric structure or overlapping instances can justify capsule experiments. They still need matched baselines, valid splits and a specific failure hypothesis. Neither an attractive reconstruction nor resistance to one attack proves general robustness. A 3D viewpoint change can reveal or hide surfaces; it is not always an invertible 2D image transform."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice: implement, explain and compare"}</H2>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Sums can cancel"}</H3>

<Prose>{"Three children each send the same vote to every one of three parents: child 1 sends "}<InlineMath>{"(1,0)"}</InlineMath>{", child 2 sends "}<InlineMath>{"(2,0)"}</InlineMath>{" and child 3 sends "}<InlineMath>{"(0,2)"}</InlineMath>{". What is each parent's length after one step? A fourth child then joins and sends "}<InlineMath>{"(-3,-2)"}</InlineMath>{" to every parent. What are the lengths now? A fifth child then sends "}<InlineMath>{"(a,0)"}</InlineMath>{" to every parent. Which positive "}<InlineMath>{"a"}</InlineMath>{" gives every parent length 0.5 after one step?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"With three parents, each child's first share is one third. Add the weighted votes at a parent before applying squash."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Each parent receives "}<InlineMath>{"s=\\tfrac13\\big[(1,0)+(2,0)+(0,2)\\big]=(1,\\tfrac23)"}</InlineMath>{", so "}<InlineMath>{"r^2=\\tfrac{13}{9}"}</InlineMath>{" and the length is "}<InlineMath>{"r^2/(1+r^2)=\\tfrac{13}{22}\\approx.59091"}</InlineMath>{". With the fourth child every parent receives "}<InlineMath>{"\\tfrac13(0,0)=(0,0)"}</InlineMath>{", so every length is 0. The fifth child alone then sets the sum, "}<InlineMath>{"(a/3,0)"}</InlineMath>{". Length 0.5 needs a sum of radius 1, so "}<InlineMath>{"a=3"}</InlineMath>{". A further child adds a vector, not a positive count: opposing votes cancel in the sum."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A positive agreement can still lose share"}</H3>

<Prose>{"A child chooses among three parents and currently has logits "}<InlineMath>{"(0,0,0)"}</InlineMath>{". The next agreements are "}<InlineMath>{"(1,\\;2,\\;0.5)"}</InlineMath>{". Which parents gain coupling and which lose it, although every agreement is positive?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Softmax compares the updated logits within the child's own row. Each share starts at one third."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The new shares are "}<InlineMath>{"e^1,\\;e^2,\\;e^{0.5}"}</InlineMath>{" divided by their total "}<InlineMath>{"e+e^2+e^{0.5}\\approx11.756"}</InlineMath>{": about .23122, .62853 and .14024. Only the second parent rises above one third. The first parent falls although its agreement is 1, and the third falls further. Each update counts only relative to the others in the same row."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Change the loss convention correctly"}</H3>

<Prose>{"A "}<InlineMath>{"12\\times12"}</InlineMath>{" reconstruction uses .0005 times summed squared error. Your API returns mean squared error over pixels. What coefficient gives the same objective? If the true class has length .78, two wrong classes have lengths .24 and .46, and every other wrong length is at most .1, compute the margin loss."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"There are 144 pixels. The true-class shortfall and the two wrong-class excesses use different weights."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Use "}<InlineMath>{".0005\\cdot144=.072"}</InlineMath>{" times pixel MSE. The margin terms are "}<InlineMath>{"(.9-.78)^2+.5(.24-.1)^2+.5(.46-.1)^2=.0144+.0098+.0648=.089"}</InlineMath>{"."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Repair a leaking reconstruction report"}</H3>

<Prose>{"A program decodes every development image ten times, once with each class mask, and reports the smallest of the ten pixel MSEs as its reconstruction error at inference. It never reads the labels. What is wrong with this number, and what should the report contain instead?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Ask what the ten candidates were compared against when one was chosen, and which candidate a deployed model could choose without that comparison."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The choice among the ten masks uses the same pixels that the error is measured against. The minimum can never exceed the error of the mask a deployed model would pick, so it is biased low. At inference the mask must come from the encoder alone: the longest class vector. Report that predicted-mask MSE as the inference number. If the best of ten is useful, label it as an oracle diagnostic, report it beside the predicted-mask MSE, and count how often its chosen class differs from the predicted class. Neither reconstruction changes the classification scores."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Design a new routing comparison"}</H3>

<Prose>{"You want to know whether routing helps with left-shifted digits. The existing table contains only right and downward shifts. Specify a comparison that does not treat those table rows as a new untouched test, then run the comparison and explain its result with the program."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"State which weights are fixed, how pixels leaving the image are handled, which labels remain valid, and what data have already influenced your choices."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Hold each of the six models fixed, shift every development image one pixel left with zero fill, inspect the images whose cropped stroke may no longer show the labelled digit, and compare the paired one-step and three-step models seed by seed. Report the correct counts and the images on which the paired models disagree. The result is exploratory because these images and models have already shaped the lesson's conclusions; a final claim needs a separately reserved evaluation set and a protocol fixed in advance. This solution states no left-shift count: run the program to obtain it, keep the shifted inputs, and explain both the counts and the disagreements."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Disprove an equivariance claim"}</H3>

<Prose>{"An engineer says any learned linear vote map preserves rotation because it is a matrix. Use "}<InlineMath>{"u=(1,0)"}</InlineMath>{", "}<InlineMath>{"W=\\operatorname{diag}(3,1)"}</InlineMath>{" and a "}<InlineMath>{"90^\\circ"}</InlineMath>{" rotation to test the claim. Is there any nonzero "}<InlineMath>{"u"}</InlineMath>{" for which the two orders agree?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Compare transforming before the vote map with transforming afterward."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{""}<InlineMath>{"WRu=W(0,1)=(0,1)"}</InlineMath>{", while "}<InlineMath>{"RWu=R(3,0)=(0,3)"}</InlineMath>{". The two orders differ. For a general "}<InlineMath>{"u=(x,y)"}</InlineMath>{" they give "}<InlineMath>{"(-3y,x)"}</InlineMath>{" and "}<InlineMath>{"(-y,3x)"}</InlineMath>{", which agree only when "}<InlineMath>{"x=y=0"}</InlineMath>{". So no nonzero vector passes. To claim equivariance, specify input and output group actions and constrain "}<InlineMath>{"W\\rho_{\\text{in}}=\\rho_{\\text{out}}W"}</InlineMath>{"; also verify that the encoder, nonlinearities, routing and readout keep the intended transformation contract."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A low-activation child and diagonal EM"}</H3>

<Prose>{"For one parent, two scalar votes are 1 and 4. Both responsibilities are .5; the child activations are .6 and .2. Calculate the effective mass, mean and variance before a variance floor. A faulty loop then updates the weights in place, multiplying the previous round's weights by the activations again instead of recomputing "}<InlineMath>{"aR"}</InlineMath>{". Holding the responsibilities at .5, what mean does it report in round 3, and why is that wrong?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"The correct weights are .3 and .1. In round k the faulty weights are "}<InlineMath>{".5\\,a^k"}</InlineMath>{"."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Mass is .4, the mean is "}<InlineMath>{"(.3\\cdot1+.1\\cdot4)/.4=1.75"}</InlineMath>{", and the variance is "}<InlineMath>{"[.3(.75)^2+.1(2.25)^2]/.4=1.6875"}</InlineMath>{". The faulty round-3 weights are "}<InlineMath>{".5\\cdot.6^3=.108"}</InlineMath>{" and "}<InlineMath>{".5\\cdot.2^3=.004"}</InlineMath>{", so the mean becomes "}<InlineMath>{"(.108+.016)/.112\\approx1.1071"}</InlineMath>{". The second child's relative weight falls from 1/3 to 1/27: the loop raises the activation ratio to the third power instead of applying it once. The specified model multiplies each round's new normalized "}<InlineMath>{"R"}</InlineMath>{" by the fixed "}<InlineMath>{"a"}</InlineMath>{" exactly once."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Test whether decoder edits add up"}</H3>

<Prose>{"Use source 251 and the fixed seed-1 three-step model. Edit two coordinates of the selected class vector at once: add .15 to coordinate 2 and subtract .15 from coordinate 5. Is the decoded change the sum of the two single-coordinate changes? Does doubling both edits double it at every pixel? If someone recomputed class 4's score from the edited vector, what would it be, and would class 4 still have the longest vector?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Decode three edits: each coordinate alone and both together. Compare the joint difference with the sum of the two single differences, then repeat with both edits doubled. A score is the length of a class vector."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"With the frozen weights the largest pixel change is about .0776 for coordinate 2 alone, .0404 for coordinate 5 alone and .1155 for the joint edit. The joint difference departs from the sum of the two single differences by up to about .0082: the decoder's ReLU and sigmoid layers make the effects nearly, but not exactly, additive. Doubling both edits raises the largest pixel change from .1155 to about .2286, and some pixels depart from exactly twice their first change by up to about .0359. The edit moves both coordinates towards zero, so class 4's vector shortens from about .9109 to .8296. The next longest vector is about .1834, so class 4 would still win."}</Prose>

</details>

</div>
<Prose>{""}<strong>{"Readiness:"}</strong>{" you can follow one image through grouping, voting, routing, scoring and reconstruction; explain why routing normalizes over parents for each child; distinguish input-dependent assignments from trained weights; and design a comparison whose conclusion matches the data. For the deeper branch, derive a squash sensitivity, check a transformation identity and trace one EM update."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. Continue and learn another way"}</H2>

<Prose>{"Next in the module is "}<a href={"/learn/path/full-curriculum/rnns-lstms-grus?module=deep-learning-fundamentals"}>{"RNNs, LSTMs and GRUs"}</a>{". We move from repeated assignment refinement for one image to a state updated over observations in time. The connection is repeated computation; the purpose and state lifetime are different."}</Prose>

<H3>Learn another way</H3>

<ul><li>{""}<a href={"https://www.cs.toronto.edu/~saaraa/CapsuleSlides.pdf"}>{"Introduction to Capsules — Sara Sabour's slides"}</a>{". A visual route through coordinate frames, agreement and assignment, especially slides 10–40. Some slides use cosine terminology; the implemented vector-routing agreement in this lesson is the dot product."}</li><li>{""}<a href={"https://www.crcv.ucf.edu/cvpr2019-tutorial/"}>{"Capsule Networks for Computer Vision — UCF CVPR 2019 tutorial"}</a>{". The historical university index links talks and slides (use Sabour's slides above if the index is unavailable), including Sabour's introduction, a survey, video capsules and segmentation. It is historical research teaching, with separate prerequisites for the application sessions."}</li><li><a href="https://sailab.diism.unisi.it/wp-content/uploads/2018/02/Capsule-Networks.pdf">University of Siena capsule lecture</a>. A second visual treatment of capsule components and transform–sum–squash. Compare its images with our exact grouping and routing axes.</li></ul>
<H3>Technical references</H3>
<ul><li>{""}<a href={"https://arxiv.org/abs/1710.09829"}>{"Dynamic Routing Between Capsules — Sabour, Frosst and Hinton"}</a>{". Read the routing procedure with the child/parent axes beside it, then the reconstruction experiment. Its ordinary MNIST result and the separately trained affNIST-transfer model are different protocols; do not merge their scores."}</li><li>{""}<a href={"https://www.cs.toronto.edu/~hinton/absps/EMcapsules.pdf"}>{"Matrix Capsules with EM Routing"}</a>{". Follow the pose/activation distinction and algorithm, then Appendix A for why transforming Gaussian votes differ from fitting an ordinary mixture."}</li><li>{""}<a href={"https://proceedings.mlr.press/v101/paik19a.html"}>{"Capsule Networks Need an Improved Routing Algorithm"}</a>{". An alternative reading centered on controlled comparisons and assignment polarization. Its experiments are evidence under those configurations, not a universal impossibility theorem."}</li><li>{""}<a href={"https://ojs.aaai.org/index.php/AAAI/article/view/5785"}>{"Capsule Routing via Variational Bayes"}</a>{". A deeper probabilistic route; read after the local EM bridge and prior Gaussian-mixture material."}</li><li>{""}<a href={"https://karim-ahmed.github.io/publications/starcaps.pdf"}>{"STAR-Caps"}</a>{". Study the distinction between a discrete routing decision and its straight-through training gradient before attempting to reproduce this architecture."}</li><li><a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.softmax.html">PyTorch softmax</a>, <a href="https://docs.pytorch.org/docs/stable/generated/torch.einsum.html">einsum</a> and <a href="https://docs.pytorch.org/docs/stable/generated/torch.Tensor.detach.html">detach</a>. Use the parent axis, contraction labels and gradient semantics from the implementation walkthrough when reading these APIs.</li></ul>
<H3>Code and data</H3>
<ul><li>{""}<a href={"/learn-assets/capsule-networks/data-provenance.md"}>{"Data and calculation provenance"}</a>{", "}<a href={"/learn-assets/capsule-networks/capsule-learning.py"}>{"complete learning program"}</a>{", "}<a href={"/learn-assets/capsule-networks/capsule-mechanics.py"}>{"constructed mechanics program"}</a>{", its "}<a href={"/learn-assets/capsule-networks/capsule_learning_import.py"}>{"small import helper"}</a>{" and the "}<a href={"/learn-assets/capsule-networks/numpy-reconstruction-check.py"}>{"NumPy reconstruction check"}</a>{". The first trains the offline model; the second computes the exact routing, geometry, derivative and EM examples. No browser lab is required to inspect the underlying arithmetic."}</li><li><a href="/learn-assets/capsule-networks/digits-400.csv" download="digits-400.csv">Offline 400-digit dataset</a>. Save it beside the Python programs. The source IDs and split remain part of the experiment, not new random samples each run.</li></ul></section>
</div>
};
