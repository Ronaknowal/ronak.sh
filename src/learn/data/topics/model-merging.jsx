// Hand-maintained lesson. Measured values come from public/learn-code/model-merging/ (merge_study.py,
// lora_merge.py, gpt2_merge.py, check_lineage.py); the figures read merge-results.json through
// src/learn/data/model-merging-results.js.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { MmPipeline, MmWeightSpace, MmPaths, MmPlane, MmSoup, MmResults, MmLora } from '../../components/lesson-labs/ModelMergingFigures.jsx';
import { MmTies, MmDare, MmSlerp } from '../../components/lesson-labs/ModelMergingLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';

const DIR = '/learn-code/model-merging/';
const Program = ({ file, title, language = 'python' }) => <RemoteCodeBlock source={DIR + file} language={language} title={title || file} filename={file} />;
const Output = ({ file, title, children }) => <CodeBlock language="text" kind="output" filename={file} title={title}>{children}</CodeBlock>;
const L = ({ id, module, children }) => <a href={`/learn/path/full-curriculum/${id}?module=${module}`}>{children}</a>;
const Anchor = ({ id }) => <span id={id} aria-hidden="true" />;
const Task = ({ title, children, hint, solution }) => <section className="mm-practice" data-lesson-exercise>
  <H3>{title}</H3>
  {children}
  <details><summary>Hint</summary>{hint}</details>
  <details><summary>Worked solution</summary>{solution}</details>
</section>;

const STUDY_OUTPUT = `task vectors: cosine 0.1425 | mean |delta| A 0.00451 B 0.00408
model                    setting                  upright   rotated  inverted  (test accuracy)
base                                                0.975     0.672     0.664
fine-tune A (rotated)                               0.936     0.964     0.294
fine-tune B (inverted)                              0.975     0.331     0.975
average                  weights 0.5/0.5            0.969     0.778     0.817
task arithmetic          lambda 0.6                 0.967     0.794     0.861
TIES                     keep 0.2, lambda 0.9       0.950     0.861     0.947
DARE + TIES              drop 0.3, lambda 0.8       0.953     0.864     0.839
SLERP                    t 0.5                      0.969     0.778     0.817
TIES keep 0.2: kept by both 6688 | opposite signs 2576 | mass and count rules disagree on 1148
path A to B (shared base): mean val accuracy at t=0, 0.5, 1 -> 0.742 0.857 0.750
path two independent pretrainings: mean val accuracy at t=0, 0.5, 1 -> 0.753 0.481 0.768
path A to B' (different bases): mean val accuracy at t=0, 0.5, 1 -> 0.742 0.502 0.761
DARE small steps (lr 0.01, 10 epochs), mean |delta| 0.00451: p0.0=0.947 p0.3=0.949 p0.5=0.938 p0.7=0.917 p0.8=0.888 p0.9=0.814 p0.95=0.691 p0.99=0.263
DARE large steps (lr 0.1, 40 epochs), mean |delta| 0.01544: p0.0=0.978 p0.3=0.969 p0.5=0.944 p0.7=0.897 p0.8=0.721 p0.9=0.400 p0.95=0.323 p0.99=0.115
SLERP A,B: tensor cosines 0.975679 to 0.989542 | 0 of 6 tensors fall back to linear
base - 0.5 * tau_A (test): upright 0.956 rotated 0.486 inverted 0.558
base - 1.0 * tau_A (test): upright 0.917 rotated 0.283 inverted 0.425
soups (rotated test): best single 0.9806 | uniform 0.2528 | uniform without lr 0.3 and 0.5 0.9778 | greedy 0.9806 (2 of 8 kept)`;
const LORA_OUTPUT = `adapter A beside the base vs folded into it: largest logit difference 7.63e-06
model                    upright   rotated  inverted  (test accuracy)
base                       0.975     0.672     0.664
adapter A folded           0.528     0.972     0.236
adapter B folded           0.892     0.294     0.953
sum of updates             0.411     0.758     0.603
half of each update        0.814     0.861     0.781
factors averaged           0.900     0.747     0.661
rank of the summed update per layer: [8, 8] (each adapter has rank 4)`;
const LINEAGE_OUTPUT = `gpt2-base  vs  gpt2-sports
  tensors: 148 vs 148
  files match; relative weight distance |B - A| / |A| = 0.0025
gpt2-base  vs  gpt2-random
  tensors: 148 vs 148
  files match; relative weight distance |B - A| / |A| = 1.0119
gpt2-base  vs  bert-base-uncased
  tensors: 148 vs 206
  mismatch: config model_type: 'gpt2' vs 'bert'
  mismatch: config architectures: ['GPT2LMHeadModel'] vs ['BertForMaskedLM']
  mismatch: config vocab_size: 50257 vs 30522
  mismatch: config hidden_size: None vs 768
  mismatch: config n_embd: 768 vs None
  mismatch: config num_hidden_layers: None vs 12
  mismatch: config n_layer: 12 vs None
  mismatch: config num_attention_heads: None vs 12
  mismatch: config n_head: 12 vs None
  mismatch: config max_position_embeddings: None vs 512
  mismatch: config n_positions: 1024 vs None
  mismatch: config tie_word_embeddings: True vs None
  mismatch: parameter names: 354 names appear in only one model
  mismatch: tokenizer vocabularies differ
  do not merge these checkpoints`;
const GPT2_OUTPUT = `task vectors: cosine 0.4513, |tau| / |base| = 0.0070 (sports)
model                  setting                 sports  sci/tech  (test loss, lower is better)
base GPT-2                                     4.3528    4.3679
fine-tune sports                               3.6575    4.1097
fine-tune sci/tech                             3.9759    3.8033
average                                        3.7134    3.8525
task arithmetic        lambda 0.6              3.6960    3.8514
TIES                   keep 0.5, lambda 1.0    3.7008    3.8583`;

function ModelMergingLesson() {
  return <div className="lesson-flow mm-flow">
    <section>
      <Prose>
        One pretrained network has been fine-tuned twice. The first copy now reads digits that were scanned sideways; the second reads digits printed in white on black. Each copy got better at its own job and worse at the other one. Can we combine the two sets of weights into one network that does both, without training again and without running two networks for every input?
      </Prose>
      <Prose opening="summary">
        <strong>You will learn to</strong> describe a fine-tune as a task vector added to its base; explain from measured evidence why averaging works between fine-tunes of one base and fails between unrelated networks; build uniform and greedy model soups; apply task arithmetic, TIES, DARE and SLERP from tensor operations; merge LoRA adapters correctly; check two checkpoints before merging; and evaluate a merge without fooling yourself.
      </Prose>
      <Prose opening="prerequisites">
        <strong>Prerequisites:</strong> <L id="transfer-learning-fine-tuning-strategies" module="deep-learning-fundamentals">Transfer Learning &amp; Fine-Tuning Strategies</L> explains what a fine-tune changes in a pretrained network, and <L id="supervised-fine-tuning-sft" module="large-language-models">Supervised Fine-Tuning</L> produces the language-model fine-tunes that people merge in practice. Dot products, norms and angles between vectors come from <L id="vectors-matrices-tensor-operations" module="math-foundations">Vectors, Matrices &amp; Tensor Operations</L>. We refresh each idea where it is used.
      </Prose>
      <Prose opening="route">
        <strong>First pass:</strong> sections 1–9, then practice tasks 1–6. Section 10 (LoRA adapters), section 11 (tools and checkpoint checks) and section 12 (failure modes) are needed for tasks 7–9. The digits programmes run on a laptop CPU in a few minutes; the GPT-2 examples in section 11 are faster with a GPU.
      </Prose>

      <Anchor id="1-start-with-the-problem" />
      <H2>1. One model with both skills</H2>
      <Prose>
        Our running example is small enough to run anywhere and real enough to measure. The 1,797 handwritten digits that ship with scikit-learn are 8 × 8 grey images. We build three versions of every image: <strong>upright</strong> as scanned, <strong>rotated</strong> by 90°, and <strong>inverted</strong> (ink and paper swapped). A network with two hidden layers of 256 units and 85,002 parameters is first trained on the upright images plus a handful of rotated and inverted ones. That is our <strong>base</strong>, a stand-in for a pretrained language model. Fine-tune A continues training the base on rotated images only; fine-tune B continues it on inverted images only.
      </Prose>
      <Prose>
        On held-out test images, the base scores 0.975 upright, 0.672 rotated and 0.664 inverted. Fine-tune A reaches 0.964 on rotated digits but drops to 0.294 on inverted ones; fine-tune B reaches 0.975 on inverted digits and drops to 0.331 on rotated ones. Each specialist forgot part of what the base could do. We want one network that keeps both gains.
      </Prose>
      <Prose>
        There are four ways to get there. We could <strong>serve both</strong> networks and route each input, paying for two models in memory. We could <strong>retrain</strong> one model on both datasets, which needs the data and another training run. We could <strong>ensemble</strong>, running both on every input and combining their outputs, which costs two forward passes per input; <L id="ensemble-methods-stacking" module="classical-ml">Ensemble Methods &amp; Stacking</L> covers that route. Or we can <strong>merge</strong>: compute one new set of weights from the two fine-tunes with arithmetic alone. A merged network has the same architecture and size as one parent, so it costs one model at inference. For language models the memory arithmetic is concrete: two 7-billion-parameter models stored in bfloat16 (2 bytes per parameter) need about 28 GB, one needs about 14 GB.
      </Prose>
      <Prose>
        The drawing below places merging in the workflow. Read it from the top: the shared base, the two fine-tunes, the differences they made, the compatibility checks, the merge, and the validation loop that tunes the merge's settings.
      </Prose>
      <MmPipeline />
      <Prose>
        Two features of this pipeline carry the rest of the lesson. First, every method works on the <em>differences</em> each fine-tune made to the same base, so the base must really be shared. Second, every method has a setting (a weight, a scale, a fraction kept), and those settings are chosen by scoring candidate merges on validation data for each task. The test images are scored once, at the end, so that the reported numbers are not tuned to them.
      </Prose>

      <Anchor id="2-build-the-intuition" />
      <H2>2. Weights as points, fine-tunes as arrows</H2>
      <Prose>
        Write all 85,002 parameters of a network in one long list. That list is a vector <M>{'\\theta'}</M>, a single point in an 85,002-dimensional space. The base is the point <M>{'\\theta_{\\text{base}}'}</M>; the fine-tunes are <M>{'\\theta_A'}</M> and <M>{'\\theta_B'}</M>. The change fine-tuning made is the arrow from the base to the fine-tune, called a <strong>task vector</strong>:
      </Prose>
      <MathBlock>{'\\tau_A = \\theta_A - \\theta_{\\text{base}}, \\qquad \\tau_B = \\theta_B - \\theta_{\\text{base}}'}</MathBlock>
      <Prose>
        Three points always lie in one flat plane, even in 85,002 dimensions. The next drawing is that plane, drawn to scale from the run: the two arrows have the measured lengths and the measured angle between them.
      </Prose>
      <MmWeightSpace />
      <Prose>
        Start at the cyan base point. The blue arrow <M>{'\\tau_A'}</M> ends at fine-tune A and the rose arrow <M>{'\\tau_B'}</M> ends at fine-tune B. The angle between them is close to a right angle: their cosine similarity is 0.142, so the two fine-tunes moved the weights in mostly unrelated directions. The task-arithmetic paper reports the same pattern at much larger scale, that "vectors from different tasks are typically close to orthogonal" (Ilharco et al., section 6).
      </Prose>
      <Prose>
        Every merge in this lesson that only adds multiples of task vectors lands somewhere in this plane. Averaging the two fine-tunes gives <M>{'\\tfrac12(\\theta_A + \\theta_B) = \\theta_{\\text{base}} + \\tfrac12(\\tau_A + \\tau_B)'}</M>, the hollow violet point on the dashed diagonal. The filled violet point at λ = 0.6 is the task-arithmetic merge that section 5 chooses on validation data. Moving further along the diagonal adds more of both arrows: the point marked λ = 1 is the base plus both full task vectors, the corner of the dotted parallelogram. Whether any of these points is a good network is not visible in the geometry; we have to measure it. That is the next question.
      </Prose>

      <H2>3. Why averaging can work: a shared basin</H2>
      <Prose>
        A network's weights are not interchangeable coordinates. Swap two hidden units, along with their incoming and outgoing weights, and the network computes exactly the same function from a very different point. Two networks trained separately from different random starts usually differ by such rearrangements and more, so the average of their weights mixes unrelated units. Two fine-tunes of one base start from the same point and move only a short way; their units still correspond. Research on <strong>linear mode connectivity</strong> asks when the straight line between two trained networks keeps a low error all the way along. Frankle et al. found that standard vision networks become stable in this sense early in training, after which runs that share that early point end in a linearly connected region. Neyshabur et al. found that networks fine-tuned from the same pretrained weights stay in the same basin of the loss landscape and lie close to each other in parameter space.
      </Prose>
      <Prose>
        We can test this on our own models by walking along straight lines and measuring. For two weight vectors <M>{'\\theta_1'}</M> and <M>{'\\theta_2'}</M>, the point at <M>t</M> is <M>{'(1-t)\\,\\theta_1 + t\\,\\theta_2'}</M>. The programme scores 21 points on three such lines: between A and B; between two base networks pretrained identically except for their random initialisation; and between A and a fine-tune B′ that was tuned on inverted digits from that second base.
      </Prose>
      <MmPaths />
      <Prose>
        The violet line, between two fine-tunes of one base, bends <em>upward</em>: its midpoint, the average of A and B, is better on the three domains together than either end. The other two lines sag to about half accuracy in the middle. The second base was trained on the same data with the same recipe; only its random seed differed, which changed both its starting weights and the order of its training batches. That was enough to make averaging fail. This is the measured reason behind the first rule of merging: <strong>merge only models that were fine-tuned from the same base checkpoint</strong>. Matching architecture is necessary and not sufficient.
      </Prose>
      <Prose>
        A straight line tests only one direction. The lab below shows the whole plane from section 2, with every point coloured by its measured validation accuracy. Its question is: along the diagonal <M>{'\\theta_{\\text{base}} + \\lambda(\\tau_A + \\tau_B)'}</M>, where is the best merge for each domain, and how wide is the good region?
      </Prose>
      <MmPlane />
      <Prose>
        With the colour set to the mean of the three domains, a bright region surrounds the base, A, B and the average, and it fades as the coefficients pass about 1. Switch the colour to rotated alone: the good region now stretches toward large <M>a</M>, because adding more of <M>{'\\tau_A'}</M> helps rotated digits, and toward small <M>b</M>. Inverted mirrors that. Slide λ along the diagonal and watch the readout: the domains disagree about the best λ, so the merge is a compromise and its setting must be chosen on validation data for all the tasks you care about. Negative coefficients appear at the left and bottom edges; we return to them under task negation in section 5.
      </Prose>

      <H2>4. Model soups: average many fine-tunes of one task</H2>
      <Prose>
        The first large demonstration of weight averaging did not combine different tasks. Wortsman et al. fine-tuned one pretrained model many times on the same task with different hyperparameters (learning rate, augmentation, training length), then averaged the weights. They called the average a <strong>model soup</strong> and its members ingredients. A <strong>uniform soup</strong> averages every ingredient: <M>{'\\theta_S = \\tfrac{1}{k}\\sum_{i=1}^{k}\\theta_i'}</M>. The paper notes the risk directly: a hyperparameter setting can produce a low-accuracy model "that results in a low accuracy uniform soup".
      </Prose>
      <Prose>
        Their remedy is the <strong>greedy soup</strong> (their Recipe 1). Sort the ingredients by validation accuracy, best first. Start with the best one. Try each next ingredient: average it into the soup and keep it only if the soup's accuracy on held-out validation data is at least as high as before; otherwise leave it out. Because the first ingredient is the best single model, the greedy soup can be no worse than that model on the validation set. On ImageNet, their greedy soup of fine-tuned ViT-G models reached 90.94% top-1 accuracy, a state-of-the-art result at the time. The paper also reports error barriers between fine-tunes trained with high learning rates, which the greedy procedure excludes.
      </Prose>
      <Prose>
        Our programme repeats the procedure on the rotated domain with eight fine-tunes of the base, six with moderate learning rates and two with learning rates of 0.3 and 0.5. The drawing traces the greedy pass.
      </Prose>
      <MmSoup />
      <Prose>
        Follow the tries in order. Try 1 is the best single ingredient, so it starts the soup. Most moderate ingredients lowered the validation accuracy slightly when added, so they were left out; try 5 kept the accuracy level and stayed in. The two high-learning-rate ingredients, tried last, would have pulled the soup down to 0.914 and 0.694, and the greedy rule rejects them. Averaging all eight uniformly gave 0.253 on rotated test images, a collapse caused by those two distant ingredients; the six moderate ones alone averaged to 0.978. On this saturated small task the greedy soup matched the best single model (0.981 test) rather than beating it. The paper's gains come from large pretrained models whose fine-tunes sit in one wide basin, and our run shows the part that transfers everywhere: an unchecked uniform average can be far worse than its ingredients.
      </Prose>

      <Anchor id="3-make-the-idea-precise" />
      <H2>5. Task arithmetic: add, scale and subtract task vectors</H2>
      <Prose>
        Soups average fine-tunes of one task. To combine different tasks, Ilharco et al. treat task vectors as objects to add and scale. The merged model is the base plus a scaled sum:
      </Prose>
      <MathBlock>{'\\theta_{\\text{merged}} = \\theta_{\\text{base}} + \\lambda \\sum_{i=1}^{N} \\tau_i'}</MathBlock>
      <Prose>
        With two fine-tunes, λ = 0.5 gives exactly the average of A and B. Larger λ moves further along the diagonal of the plane lab. The paper chooses λ on held-out validation data, and so do we: the programme tries λ from 0.1 to 1.5 and keeps the value with the best mean validation accuracy over the three domains. It chose λ = 0.6, which scores 0.967 upright, 0.794 rotated and 0.861 inverted on test images, above the plain average on both shifted domains.
      </Prose>
      <Prose>
        A task vector can also be subtracted. <M>{'\\theta_{\\text{base}} - \\lambda\\tau'}</M> moves away from the fine-tune, and the paper uses this <strong>negation</strong> to make a model worse at a task on purpose (for example to reduce unwanted behaviour), choosing λ so that a control task keeps at least 95% of its accuracy. Our run shows the trade-off: subtracting <M>{'0.5\\,\\tau_A'}</M> lowers rotated accuracy from 0.672 to 0.486, and upright accuracy also falls slightly, from 0.975 to 0.956. The paper also defines analogies, <M>{'\\tau_C + (\\tau_B - \\tau_A)'}</M>, which we do not run here.
      </Prose>
      <Prose>
        Task arithmetic adds every entry of every task vector. When two fine-tunes changed the same parameter in opposite directions, the changes cancel; when many tiny changes are added, they blur the large ones. TIES addresses those two effects.
      </Prose>

      <Anchor id="4-from-scratch-implementation" />
      <H2>6. TIES: trim, elect a sign, merge the agreeing entries</H2>
      <Prose>
        Yadav et al. name two sources of interference. <strong>Redundant</strong> entries are parameters that changed during fine-tuning but matter little; the paper reports that keeping only the top 20% of task-vector entries by magnitude gives results comparable to keeping them all. <strong>Sign conflicts</strong> happen when one fine-tune pushed a parameter up and another pushed it down. TIES-Merging has three steps, applied to every parameter position independently:
      </Prose>
      <MathBlock>{'\\begin{aligned}\\hat\\tau_i &= \\operatorname{trim}_k(\\tau_i) \\\\ \\gamma &= \\operatorname{sgn}\\Big(\\sum_i \\hat\\tau_i\\Big) \\\\ \\tau_m^{p} &= \\frac{1}{|A^{p}|}\\sum_{i \\in A^{p}} \\hat\\tau_i^{p}\\end{aligned}'}</MathBlock>
      <Prose>
        <strong>Trim</strong>: in each task vector, keep the k% of entries with the largest magnitude and set the rest to zero. <strong>Elect</strong>: for each parameter <M>p</M>, the elected sign <M>{'\\gamma^p'}</M> is the sign of the sum of the trimmed entries; the paper describes this as choosing "the sign with the highest total magnitude". <strong>Disjoint merge</strong>: <M>{'A^p'}</M> is the set of task vectors whose trimmed entry at <M>p</M> is nonzero and has the elected sign; average only those. Zeros never count toward the average. Finally the merged model is <M>{'\\theta_{\\text{base}} + \\lambda\\,\\tau_m'}</M>, with λ chosen on validation data; without a validation set the paper's recipe is top 20% and λ = 1.
      </Prose>
      <Prose>
        The election uses total magnitude, not a head count. The two rules can disagree: entries +0.01, +0.01 and −0.05 have two positive votes but a negative sum. In the lab below, the four columns on the left are four task vectors over twelve parameters, in units of 0.001. Its question: which entries survive each step, and when does the choice of election rule change the result?
      </Prose>
      <MmTies />
      <Prose>
        At the starting setting each vector keeps its six largest entries; the dashed cells were trimmed. Look at row p11: the kept entries are +5, −10 and +4, and τ<sub>4</sub>&apos;s entry was trimmed. Two of the three votes are positive, but the sum is −1, so the mass rule elects minus and the disjoint mean is −10.0. Switch to the count rule and the same row elects plus and averages +5 and +4 to +4.5. Rose outlines mark kept entries that disagree with the elected sign: TIES drops them rather than letting them cancel the others. Slide the kept count to 12 to see the result without trimming, and to 1 to see how few entries then remain. λ only scales the last column.
      </Prose>
      <Prose>
        On the digits, the programme chose keep 0.2 and λ = 0.9 on validation data. At that trim level, 6,688 parameter positions were kept by both task vectors, 2,576 of those had opposite signs, and the mass and count rules elected different signs at 1,148 positions. TIES scored 0.950 upright, 0.861 rotated and 0.947 inverted on test images, the best rotated-plus-inverted result of the merges here.
      </Prose>

      <H2>7. DARE: drop at random, rescale the rest</H2>
      <Prose>
        Yu et al. asked how much of a fine-tune's change is needed at all. DARE (Drop And REscale) sets each entry of a task vector to zero with probability <M>p</M> and multiplies the survivors by <M>{'1/(1-p)'}</M>:
      </Prose>
      <MathBlock>{'\\tilde\\tau = \\frac{m \\odot \\tau}{1-p}, \\qquad m_j \\sim \\operatorname{Bernoulli}(1-p)'}</MathBlock>
      <Prose>
        The rescaling is the same trick as inverted dropout. An entry <M>{'\\delta'}</M> survives with probability <M>{'1-p'}</M> and is then worth <M>{'\\delta/(1-p)'}</M>, so its expected value is <M>{'(1-p)\\cdot\\delta/(1-p) = \\delta'}</M>. Each single entry becomes noisier: its variance is <M>{'\\delta^2 p/(1-p)'}</M>. The network's output depends on sums of many entries, and the noise in a sum of many independent terms shrinks relative to the sum. After DARE, the sparse task vectors are passed to an ordinary merge such as task arithmetic or TIES; the paper calls DARE "a versatile plug-and-play module".
      </Prose>
      <Prose>
        The lab below uses 24 real entries from the digits task vectors (one row of the second layer). Its question: does a random mask keep the sum on average, and does that make dropping safe for every fine-tune? The lower panel holds measured accuracies from the programme for two fine-tunes on rotated digits: the one used so far, trained with small steps, and a second trained with ten times the learning rate for four times as long.
      </Prose>
      <MmDare />
      <Prose>
        Press "Draw another mask" a few times at p = 0.9. Each mask keeps a different handful of entries and the sum after one mask jumps around, while the average over 20,000 masks stays close to the sum before dropping; the gap that remains is sampling noise, largest at p = 0.99, where each survivor is multiplied by 100. Now read the curves. The small-step fine-tune, with mean <span className="mm-nb">|δ|</span> = 0.0045, keeps most of its rotated accuracy up to p = 0.7 and then declines. The large-step fine-tune, with mean <span className="mm-nb">|δ|</span> = 0.0154, falls much faster: at p = 0.9 it is down to 0.400 from 0.978.
      </Prose>
      <Prose>
        That matches both conditions the paper states. Tolerance grows with model size: "the tolerance of drop rate increases with the sizes of LMs", and WizardMath-70B kept its performance at p = 0.99 where the 7B and 13B versions failed. Our 85,002-parameter network is tiny, so it fails earlier. And deltas must be small: DARE "can work well when the absolute values of SFT delta parameters are relatively small (e.g., within 0.002). Otherwise, DARE may fail"; WizardCoder-Python-13B, whose deltas against Llama-2-13b are “often greater than 0.01” because its backbone went through extra code training, dropped to 0.0 pass@1 when only 10% of deltas were removed. So DARE suits fine-tunes that stayed close to their base, and the drop rate is a setting to validate, not a constant.
      </Prose>
      <Prose>
        For our merge, the programme tried DARE followed by TIES election with p from 0.3 to 0.9 and chose p = 0.3, λ = 0.8 on validation data. It scored 0.953, 0.864 and 0.839: close to TIES on rotated digits and lower on inverted ones. With a different random mask the result would differ somewhat.
      </Prose>

      <H2>8. SLERP: interpolate along an arc</H2>
      <Prose>
        Spherical linear interpolation comes from computer graphics, where Shoemake used it in 1985 to animate rotations. Two vectors <M>a</M> and <M>b</M> make an angle Ω, found from their normalised dot product. SLERP moves between them with sine weights instead of straight-line weights; call its point at position <M>t</M> by the name <M>s(t)</M>:
      </Prose>
      <MathBlock>{'\\begin{aligned}\\Omega &= \\arccos\\frac{a\\cdot b}{\\lVert a\\rVert\\,\\lVert b\\rVert} \\\\ s(t) &= \\frac{\\sin((1-t)\\Omega)}{\\sin\\Omega}\\,a \\\\ &\\quad + \\frac{\\sin(t\\Omega)}{\\sin\\Omega}\\,b\\end{aligned}'}</MathBlock>
      <Prose>
        At <M>t = 0</M> it returns <M>a</M> and at <M>t = 1</M> it returns <M>b</M>. The usual reason given for SLERP is that it does not shrink the vector the way a straight average does. That is true <em>only when the two vectors have equal norms</em>. The lab below holds the angle at 110° and asks: when does the arc keep the norm, and what happens when one parent is longer?
      </Prose>
      <MmSlerp />
      <Prose>
        With the norm ratio at 1, the violet SLERP path follows the dashed circle and its norm in the lower panel stays at 1 for every t, while the straight chord dips toward the centre and its norm sags in the middle. Raise the ratio to 2. Now the SLERP path leaves the circle, and its norm at t = 0.5 is neither parent's norm. The sine weights preserve the norm only when the two norms are equal; applied to vectors of different lengths they give a curve between the two lengths. The straight line is not always shorter than both parents either: at ratio 2 and t near 1 its norm passes the shorter parent's.
      </Prose>
      <Prose>
        Merge tools apply SLERP to each weight tensor separately, not to the whole network as one vector. In mergekit's implementation (commit add55c0), the angle comes from the normalised tensors, the sine weights are then applied to the unnormalised input tensors, and when the normalised dot product exceeds 0.9995 the tool falls back to linear interpolation. Its documentation lists <code>slerp</code> as taking exactly two models, one of them the base model, with <M>t = 0</M> giving the base model. Two points define one arc; with three or more models there is no single arc to follow, which is why SLERP is a two-model method (mergekit offers separate multi-model spherical methods).
      </Prose>
      <Prose>
        On our digits, every weight tensor of A and B has a cosine between 0.976 and 0.990 with its partner, so the angles are small. Over a small angle an arc and its chord nearly coincide, and SLERP at t = 0.5 differs from the plain average by at most 0.0025 in any single weight. Its test accuracies equal the average's to three decimals. That is the common situation for two fine-tunes of one base: SLERP's sine weights barely matter, and its value is a smooth, tunable path between exactly two models.
      </Prose>

      <Anchor id="6-visual-walkthrough" />
      <H2>9. All the merges side by side</H2>
      <Prose>
        Here is every model from the programme on the held-out test images. Each merge's setting was chosen on validation images; the test images were scored once.
      </Prose>
      <MmResults />
      <Prose>
        Read each group of three bars against the faint lines for the base. Both fine-tunes beat the base on their own domain and lose on the other shifted domain. Every merge recovers much of that loss. TIES gives the best combined result on the two shifted domains, at a small cost upright. None of the merges matches each specialist on its own domain: A alone scores 0.964 rotated and B alone 0.975 inverted. A merge trades some of each specialist's peak for one model that is good at both. These conclusions hold for this run; a different seed, network or task can order the methods differently, which is why each merge is checked on validation data.
      </Prose>
      <Prose>
        The complete programmes follow. <code>merging.py</code> holds every method as tensor operations on PyTorch state dicts; <code>digits_tasks.py</code> builds the three domains and the network; <code>merge_study.py</code> trains, merges, chooses settings on validation data and writes <code>merge-results.json</code>, which the drawings on this page read.
      </Prose>
      <Program file="merging.py" title="merging.py — the merge methods" />
      <Prose>
        Each function maps directly to a formula above. <code>trim</code> finds the magnitude of the k-th largest entry over the whole task vector and zeros everything smaller. <code>elect_and_merge</code> stacks the task vectors for one tensor, elects a sign by mass or by count, and divides by the number of agreeing nonzero entries. <code>dare</code> draws its mask from a seeded generator so a run can be repeated. <code>slerp_tensor</code> follows the per-tensor convention described in section 8, including the fallback.
      </Prose>
      <Program file="digits_tasks.py" title="digits_tasks.py — data, network and training" />
      <Prose>
        The split is made once by image, so a test digit is never seen in training in any of its three versions; <code>check_disjoint</code> asserts that no validation or test image equals any training image and that none repeats.
      </Prose>
      <Program file="merge_study.py" title="merge_study.py — the full study" />
      <Output file="merge_study-output.txt" title="Output of merge_study.py (CPU, PyTorch 2.6.0)">{STUDY_OUTPUT}</Output>
      <Prose>
        Two runs on the same machine printed identical output. With a different PyTorch version, thread count or processor, the last digits can change.
      </Prose>

      <H2>10. Merging LoRA adapters</H2>
      <Prose>
        Many fine-tunes are not full copies of the weights. LoRA (Hu et al.) freezes a weight matrix <M>W</M> and learns a low-rank update beside it, <M>{'\\Delta W = \\tfrac{\\alpha}{r} BA'}</M>, where <M>B</M> has <M>r</M> columns and <M>A</M> has <M>r</M> rows. Because the update has the same shape as <M>W</M>, it can be added into the weights after training, so the adapted layer runs at the cost of the unadapted layer. The drawing shows the shapes for one hidden layer of our network with <M>r = 4</M>.
      </Prose>
      <MmLora />
      <Prose>
        A LoRA update is a task vector that happens to be low-rank. So the correct way to combine two adapters is to combine their products <M>{'\\Delta W_A'}</M> and <M>{'\\Delta W_B'}</M>, with any of the methods above. Averaging the factors separately is a different operation: <M>{'\\bar B\\bar A'}</M> includes the cross terms <M>{'B_A A_B'}</M> and <M>{'B_B A_A'}</M>, which pair one adapter's output directions with the other's input directions. <code>lora_merge.py</code> trains two rank-4 adapters on the two hidden layers of the same frozen base and compares the options.
      </Prose>
      <Program file="lora_merge.py" title="lora_merge.py — two adapters, three ways to combine them" />
      <Output file="lora_merge-output.txt" title="Output of lora_merge.py (CPU, PyTorch 2.6.0)">{LORA_OUTPUT}</Output>
      <Prose>
        The first line confirms that folding an adapter into the base gives the same network, up to floating-point rounding. Adding both full updates (λ = 1) overshoots, just as task arithmetic did with large λ; adding half of each update scores 0.814, 0.861 and 0.781. Averaging the factors gives 0.747 on rotated and 0.661 on inverted, below the half-sum on both shifted domains. Two things differ at once: the factor average adds the two cross terms, and it gives each adapter’s own product a weight of ¼ instead of ½. This run does not separate the two effects. The summed update has rank 8 in each layer, so it cannot be stored as a single rank-4 adapter without approximation. PEFT's <code>add_weighted_adapter</code> exposes this choice: its documentation calls the <code>cat</code> and <code>svd</code> combinations precise and describes <code>linear</code> as "a very rough approximation"; it also offers <code>ties</code>, <code>dare_ties</code> and related types with a <code>density</code> setting.
      </Prose>

      <Anchor id="5-production-ecosystem" />
      <H2>11. Tools and the checks before a merge</H2>
      <Prose>
        For full-size language models, the usual tool is mergekit (Goddard et al.). A merge is a YAML file plus one command, <code className="mm-nb">mergekit-yaml</code> <code className="mm-nb">config.yml</code> <code className="mm-nb">./merged</code>; the output directory, here <code className="mm-nb">./merged</code>, is a command-line argument rather than a key in the file. Its documentation lists, among others, <code>linear</code>, <code>slerp</code> (exactly two models with a base), <code>task_arithmetic</code>, <code>ties</code>, <code>dare_ties</code> and <code>dare_linear</code>, plus newer methods such as <code>model_stock</code>, <code>della</code> and <code>breadcrumbs</code>. For TIES and DARE, <code>density</code> is the fraction of each task vector kept, <code>weight</code> scales each model's task vector, and <code>lambda</code> scales the merged task vector. In its source at commit add55c0 (7 December 2026, after release v0.1.5), <code>ties</code> and <code>dare_ties</code> use the paper’s sum (mass) rule for the sign election; the code also contains a count rule, but these methods do not select it. <code>normalize</code> is on by default for <code>ties</code>, and <code>normalize</code> divides by the total weight of the agreeing models, which with weights of 1 is the disjoint mean.
      </Prose>
      <Prose>
        Merging is cheap compared with training. Every method in this lesson makes one pass over the parameters, so its time grows with the number of models times the number of parameters, and no gradients are computed. Memory is the binding cost: loading N parents of d parameters at 2 bytes each needs about 2Nd bytes, which is why tools read one tensor at a time when they can (mergekit has a <code className="mm-nb">--lazy-unpickle</code> option, and <code>check_lineage.py</code> below streams tensors the same way).
      </Prose>
      <Prose>
        Here is a TIES configuration for three checkpoints that share one base. The directories are placeholders for your own checkpoints; mergekit was not installed in the environment used for this lesson, so this file was not run here.
      </Prose>
      <Program file="ties-config.yml" title="ties-config.yml — a mergekit TIES merge (not run here)" language="yaml" />
      <Prose>
        Before any merge, check the two checkpoints. Element-wise arithmetic needs identical parameter names and shapes; a language model also needs the same tokenizer, or the same row of the embedding matrix means different tokens; and settings such as the positional encoding must match. A checkpoint built from a later version of a base can pass all of those and still not be a fine-tune of the base you name, so its difference from that base is not a small task vector. <code>check_lineage.py</code> compares the files and, when they match, the relative distance <M>{'\\lVert\\theta_B - \\theta_A\\rVert / \\lVert\\theta_A\\rVert'}</M>. To have something to compare, <code>make_twins.py</code> saves three GPT-2 checkpoints from the cached model: the base, the base after 60 small fine-tuning steps on sports headlines, and a freshly initialised network with the same configuration.
      </Prose>
      <Program file="check_lineage.py" title="check_lineage.py — compare two checkpoints before merging" />
      <Program file="make_twins.py" title="make_twins.py — three GPT-2 checkpoints to compare" />
      <Output file="check_lineage-output.txt" title="Output: check_lineage.py on gpt2-base against three checkpoints (the sports fine-tune is made on a GPU, so its distance can vary slightly between runs)">{LINEAGE_OUTPUT}</Output>
      <Prose>
        The fine-tune passes the file checks and sits at a relative distance of 0.0025 from its base in this run (a GPU fine-tune, so the last digit can differ in yours). The random twin also passes every file check, and only the distance, above 1, shows that it is not a fine-tune of GPT-2: merging it would fail exactly as the different-base path in section 3 did. BERT fails the file checks immediately. A small distance supports the claim of shared lineage but does not prove it, so read the model cards and training records as well.
      </Prose>
      <Prose>
        To see the methods on a real language model, <code>gpt2_merge.py</code> fine-tunes the cached GPT-2 twice, once on AG News sports headlines and once on science and technology headlines, and merges the two with the functions from <code>merging.py</code>. The score is the mean next-token loss on held-out headlines; lower is better. Settings are chosen on validation headlines that are separate from the test headlines.
      </Prose>
      <Program file="gpt2_merge.py" title="gpt2_merge.py — merge two GPT-2 fine-tunes" />
      <Output file="gpt2_merge-output.txt" title="Output of gpt2_merge.py (RTX 2060 GPU; the last digits vary between runs)">{GPT2_OUTPUT}</Output>
      <Prose>
        Each fine-tune lowers the loss on its own topic and, less, on the other: both are news headlines with a shared style, and their task vectors have cosine 0.45, far from orthogonal, unlike the digits&apos; 0.14. Fine-tuning moved the weights by 0.7% of their norm. The plain average keeps most of both gains (3.713 on sports against the sports specialist&apos;s 3.658, and 3.853 on science and technology against 3.803), and the validated task-arithmetic and TIES merges land within 0.02 of it (on sports 0.017 and 0.013 lower; on science and technology 0.001 lower and 0.006 higher). With two closely related fine-tunes, the simple average is already a strong merge; the sign-aware methods matter more when tasks conflict, as the digits did.
      </Prose>
      <Prose>
        Merge recipes can themselves be searched. Akiba et al. evolve merge configurations against a benchmark, and their approach "operates in both parameter space and data flow space": it tunes how weights are mixed and which layers the data passes through. Their merged Japanese mathematics model reportedly surpassed "models with significantly more parameters". Each candidate needs a full evaluation, so the search costs far more than a single merge. LM-Cocktail (Xiao et al.) uses merging in another direction: it combines a fine-tuned model with its base or with peer models through a weighted average to recover general ability lost during fine-tuning.
      </Prose>

      <Anchor id="9-failure-modes-and-gotchas" />
      <H2>12. When merging fails, and how to evaluate it</H2>
      <Prose>
        Each failure below has appeared earlier in the lesson or follows from the mechanism; the remedy is a check, not a different formula.
      </Prose>
      <ul>
        <li><strong>Different bases.</strong> Models from different pretraining runs are not linearly connected; the midpoint in section 3 fell to about half accuracy. Check lineage, not only architecture.</li>
        <li><strong>Architecture or tokenizer mismatch.</strong> Different shapes make element-wise merging undefined; a different tokenizer or added special tokens make matching embedding rows mean different things. Compare names, shapes and vocabularies first.</li>
        <li><strong>Pervasive sign conflict.</strong> When fine-tunes push many of the same parameters in opposite directions, TIES discards one side at each of them, and the merge can fall below both parents on both tasks.</li>
        <li><strong>Untuned settings.</strong> λ, density, drop rate and t change results substantially: in the plane lab, too much of both task vectors loses accuracy everywhere. Choose them on validation data for every task.</li>
        <li><strong>Large deltas under DARE.</strong> Fine-tunes that moved far from their base, for example after continued pre-training, can fail under random dropping, as the large-step curve showed.</li>
        <li><strong>Redundant ingredients and bad ingredients.</strong> Averaging near-copies adds nothing; averaging a model from a very different hyperparameter regime can wreck a uniform soup. Greedy selection protects against the second.</li>
        <li><strong>Evaluation on the parents' benchmarks only.</strong> A merge can look strong on the tasks its parents were tuned for and be no better than the base elsewhere; it recombines what the parents learned and cannot add skills neither has. Test held-out tasks too.</li>
        <li><strong>Selection on the test set.</strong> Choosing λ by test accuracy makes the reported number optimistic. Keep a separate validation set, as every programme here does.</li>
        <li><strong>Contamination.</strong> If parents were tuned on data overlapping a benchmark's test items, a merge can inherit memorised answers from several of them. Check training-data overlap before crediting a gain to the merge.</li>
        <li><strong>Safety behaviour.</strong> Refusals and other safety behaviour learned by one parent are just another capability that a merge can weaken. Evaluate them explicitly on the merged model.</li>
        <li><strong>Quantised inputs.</strong> Merge weights in a full or half-precision floating format; merging already-quantised integers adds rounding error to every entry. Quantise the merged model afterwards if needed.</li>
        <li><strong>Forgetting is inherited.</strong> If both parents lost a general ability during fine-tuning, the merge has lost it too. Adding a little of the base back, or a model that kept the ability, is the remedy LM-Cocktail studies.</li>
      </ul>
      <Prose>
        The decision itself follows from the evidence rather than a fixed table. Check compatibility first. With two closely related fine-tunes, start with the average and scan λ or t. With several fine-tunes of different tasks, try task arithmetic and TIES and compare on validation data; add DARE when the deltas are small and the model is large enough to tolerate dropping. For several fine-tunes of one task, use a greedy soup. If no setting keeps every task at an acceptable level, merging is the wrong tool: train on the combined data, route between specialists, or consider an architecture that keeps several experts, such as <L id="mixture-of-experts-transformers-moe" module="deep-learning-fundamentals">Mixture of Experts</L>.
      </Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Anchor id="11-self-check-exercises" />
      <H2>13. Practice</H2>
      <Prose>
        Tasks 1–6 use sections 1–9; tasks 7–9 also use sections 10–12. Each task uses new numbers or a new setting. Try it before opening the hint and the worked solution.
      </Prose>

      <Task title="1. Task vectors by hand" hint={<Prose>Subtract the base from each fine-tune entry by entry, then add λ times the sum of the two task vectors back to the base.</Prose>}
        solution={<>
          <Prose>τ<sub>A</sub> = (0.53 − 0.50, −0.26 + 0.20, 0.10 − 0.10) = (0.03, −0.06, 0) and τ<sub>B</sub> = (−0.04, 0.03, 0.06). Their sum is (−0.01, −0.03, 0.06).</Prose>
          <Prose>The average of the fine-tunes is (0.495, −0.215, 0.13). The base plus half the sum is (0.50 − 0.005, −0.20 − 0.015, 0.10 + 0.03) = (0.495, −0.215, 0.13): the same point, because ½(θ<sub>A</sub> + θ<sub>B</sub>) = θ<sub>base</sub> + ½(τ<sub>A</sub> + τ<sub>B</sub>).</Prose>
          <Prose>With λ = 0.8: (0.50 − 0.008, −0.20 − 0.024, 0.10 + 0.048) = (0.492, −0.224, 0.148). Negating A with λ = 1 gives θ<sub>base</sub> − τ<sub>A</sub> = (0.47, −0.14, 0.10), which moves the first two parameters away from what fine-tune A learned.</Prose>
        </>}>
        <Prose>A three-parameter model has base weights (0.50, −0.20, 0.10). Fine-tune A has (0.53, −0.26, 0.10) and fine-tune B has (0.46, −0.17, 0.16). Compute both task vectors, show that the average of A and B equals a task-arithmetic merge for one value of λ, compute the merge with λ = 0.8, and compute the model with A&apos;s task vector subtracted (λ = 1).</Prose>
      </Task>

      <Task title="2. Mass vote or head count" hint={<Prose>Compute the sum of the four entries for the mass rule and the number of positive and negative entries for the count rule. The disjoint mean averages only entries with the elected sign.</Prose>}
        solution={<>
          <Prose>Mass rule: the sum is 0.030 + 0.024 + 0.021 − 0.081 = −0.006, so the elected sign is negative. Only the fourth entry agrees, so τ<sub>m</sub> = −0.081, and λτ<sub>m</sub> = 1.5 × −0.081 = −0.1215. The merged weight is 0.200 − 0.1215 = 0.0785.</Prose>
          <Prose>Count rule: three positive votes against one, so the sign is positive. The disjoint mean is (0.030 + 0.024 + 0.021) / 3 = 0.025, scaled to 0.0375, giving 0.2375.</Prose>
          <Prose>The rules move the weight in opposite directions. The mass rule follows the one fine-tune that changed this parameter strongly; the count rule follows three small changes. The TIES paper uses mass because small entries are more likely to be redundant.</Prose>
        </>}>
        <Prose>After trimming, four fine-tunes have task-vector entries +0.030, +0.024, +0.021 and −0.081 at one parameter whose base value is 0.200. With λ = 1.5, compute the merged parameter under the TIES mass rule and under a count-of-votes rule, and explain why they differ.</Prose>
      </Task>

      <Task title="3. SLERP with unequal norms" hint={<Prose>The vectors are perpendicular, so Ω = 90° and sin Ω = 1. Both sine weights at t = 0.5 are sin 45°.</Prose>}
        solution={<>
          <Prose>Ω = 90°, so each weight is sin(45°)/sin(90°) ≈ 0.7071. SLERP gives 0.7071·(3, 0) + 0.7071·(0, 1) = (2.121, 0.707), with norm √(4.5 + 0.5) = √5 ≈ 2.236. Linear interpolation gives (1.5, 0.5), with norm √2.5 ≈ 1.581.</Prose>
          <Prose>The parents have norms 3 and 1, and SLERP's midpoint has norm 2.236, equal to neither. If b were (0, 3), SLERP would give (2.121, 2.121) with norm 3, the parents' common norm. Norm preservation needs equal norms.</Prose>
        </>}>
        <Prose>Take a = (3, 0) and b = (0, 1). Compute SLERP and linear interpolation at t = 0.5, and their norms. Then repeat SLERP with b = (0, 3). What does the comparison show about norm preservation?</Prose>
      </Task>

      <Task title="4. The cost of one dropped entry" hint={<Prose>The entry is either 0 (probability p) or δ/(1 − p). Use E[X] and E[X²] − E[X]².</Prose>}
        solution={<>
          <Prose>A surviving entry becomes 0.003 / 0.4 = 0.0075, with probability 0.4. The expected value is 0.4 × 0.0075 = 0.003, the entry before dropping. E[X²] = 0.4 × 0.0075² = 0.0000225, so the variance is 0.0000225 − 0.003² = 0.0000135, which matches δ²p/(1 − p) = 0.000009 × 1.5. The standard deviation is about 0.0037, larger than the entry itself.</Prose>
          <Prose>Each entry is unbiased but very noisy. The output of a layer sums many entries, and the relative noise of a sum of many independent terms is small, which is why DARE can work in large layers; with few entries, or large entries, the noise is not averaged away.</Prose>
        </>}>
        <Prose>A task-vector entry is δ = 0.003 and DARE uses p = 0.6. What value does the entry have if it survives? What are its expected value and variance after DARE, and what does that say about when DARE is safe?</Prose>
      </Task>

      <Task title="5. Run a greedy soup by hand" hint={<Prose>Keep an ingredient when the soup's validation accuracy with it is at least the current soup's accuracy. The first ingredient always enters.</Prose>}
        solution={<>
          <Prose>Ingredient 1 enters (soup 83.6%). Ingredient 2: 84.3% ≥ 83.6%, kept (soup 84.3%). Ingredient 3: 84.1% &lt; 84.3%, rejected (soup stays 84.3%). Ingredient 4: 84.7% ≥ 84.3%, kept. The soup is the average of ingredients 1, 2 and 4, with validation accuracy 84.7%.</Prose>
          <Prose>Ingredient 4 is the weakest model alone and still helps: greedy selection judges each ingredient by what it adds to the average, not by its own score. The procedure does not reconsider ingredient 3 after ingredient 4 joins.</Prose>
        </>}>
        <Prose>Four fine-tunes of one task have validation accuracies 83.6%, 82.9%, 82.2% and 79.4%, already in that order. Trying each in turn, the validation accuracy of the current soup plus that ingredient would be 83.6%, 84.3%, 84.1% and 84.7%. Which ingredients end up in the greedy soup, and what is its validation accuracy?</Prose>
      </Task>

      <Task title="6. A merge report to question" hint={<Prose>Ask how λ was chosen, which data the score used, and what else the merged model was tested on.</Prose>}
        solution={<>
          <Prose>First, λ was chosen by test accuracy, so 71.4% is the best of 15 tries on the same test set and is optimistic; λ should be chosen on validation data and the test scored once. Second, a 1.2-point gain over the best parent on one benchmark is small; check whether any parent was trained on data overlapping that benchmark, which would inflate the merge. Third, only the parents' own task was measured: check each parent's task separately, a held-out task neither was tuned on, and safety behaviour, since the merge may have lost some of these.</Prose>
        </>}>
        <Prose>A team merges three instruction-tuned models with TIES. They try 15 values of λ, report the one with the highest test accuracy on a single reasoning benchmark (71.4%, against 70.2% for the best parent), and conclude the merge is better than every parent. List three reasons the conclusion is premature and what to do instead.</Prose>
      </Task>

      <Task title="7. Combine two LoRA updates" hint={<Prose>Each ΔW is a column times a row. For the factor average, average the columns, average the rows, then multiply.</Prose>}
        solution={<>
          <Prose>ΔW<sub>1</sub> = (1, 0)ᵀ(2, 1) = [[2, 1], [0, 0]] and ΔW<sub>2</sub> = (0, 1)ᵀ(1, −1) = [[0, 0], [1, −1]]. Their sum is [[2, 1], [1, −1]], whose determinant is −3, so its rank is 2; half the sum is [[1, 0.5], [0.5, −0.5]].</Prose>
          <Prose>Averaging the factors gives B̄ = (0.5, 0.5)ᵀ and Ā = (1.5, 0), so B̄Ā = [[0.75, 0], [0.75, 0]], rank 1. Expanding, B̄Ā = ¼(B<sub>1</sub>A<sub>1</sub> + B<sub>2</sub>A<sub>2</sub> + B<sub>1</sub>A<sub>2</sub> + B<sub>2</sub>A<sub>1</sub>); the cross terms B<sub>1</sub>A<sub>2</sub> = [[1, −1], [0, 0]] and B<sub>2</sub>A<sub>1</sub> = [[0, 0], [2, 1]] were learned by neither adapter. To store the exact half-sum as one adapter you need rank 2, for example by concatenating the factors.</Prose>
        </>}>
        <Prose>Two rank-1 adapters on a 2 × 2 layer have α/r = 1, B<sub>1</sub> = (1, 0)ᵀ, A<sub>1</sub> = (2, 1), B<sub>2</sub> = (0, 1)ᵀ and A<sub>2</sub> = (1, −1). Compute each update, their half-sum and its rank, and the product of the averaged factors. Which merge is exact, and what extra terms does the other contain?</Prose>
      </Task>

      <Task title="8. Diagnose a refused merge" hint={<Prose>Compare each field. Which differences make element-wise arithmetic undefined, which make it meaningless, and which reveal a different base?</Prose>}
        solution={<>
          <Prose>The vocabularies differ (32,000 against 32,768 tokens), so the embedding and output matrices have different shapes and cannot be merged element-wise; even after resizing, rows would not mean the same tokens. The positional setting differs (rope_theta 10,000 against 1,000,000) and so does the attention window, which shows checkpoint Q was built from a later base version: its difference from P&apos;s base is not a fine-tuning delta. Matching layer counts and hidden sizes do not rescue it. Do not merge; find a fine-tune of the same base version, or fine-tune that base yourself, and confirm lineage with the model cards and a weight-distance check.</Prose>
        </>}>
        <Prose>Checkpoint P and checkpoint Q both claim to be 7-billion-parameter chat fine-tunes of the same model family. Their configurations agree on 32 layers and hidden size 4,096. P has vocabulary size 32,000, rope_theta 10,000 and a sliding attention window of 4,096; Q has vocabulary size 32,768, rope_theta 1,000,000 and no sliding window. Should you merge them with TIES? Explain each mismatch.</Prose>
      </Task>

      <Task title="9. Change the election rule in the programme" hint={<Prose>Load the same base and fine-tunes as <code>merge_study.py</code> (same seeds), then call <code>M.ties</code> with <code>keep=0.5</code>, <code>lam=1.0</code> and each <code>sign_rule</code>, and count correct predictions with <code>(net(x).argmax(1) == y).sum()</code> on each test split.</Prose>}
        solution={<>
          <Prose>Out of 360 test images per domain, the mass rule gets 340 upright, 314 rotated and 337 inverted right; the count rule gets 341, 308 and 247. The count rule is one image better upright, six worse on rotated digits and 90 worse on inverted digits. With only two task vectors, every sign conflict is a one-to-one tie under counting, and this implementation breaks ties toward plus, so the election ignores which fine-tune changed the parameter more. The mass rule keeps the larger change, which is the paper&apos;s argument for it. If your numbers differ in the last digit, check the thread count and PyTorch version; the training seeds must match <code>merge_study.py</code>.</Prose>
        </>}>
        <Prose>Using the functions in <code>merging.py</code> and <code>digits_tasks.py</code>, rebuild the base and the two fine-tunes exactly as <code>merge_study.py</code> does, then merge them with TIES at keep 0.5 and λ = 1.0, once with the mass election rule and once with the count-of-votes rule. Report how many of the 360 test images in each domain each merge classifies correctly, and explain the difference.</Prose>
      </Task>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>14. Further learning</H2>
      <ul>
        <li><a href="https://huggingface.co/docs/peft/developer_guides/model_merging">Hugging Face PEFT, “Model merging”</a> (guide, intermediate): how TIES and DARE are applied to LoRA adapters with <code>add_weighted_adapter</code>, with a worked three-adapter example. Read after section 10. The example downloads models and needs a GPU.</li>
        <li><a href="https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md">mergekit merge-method guide</a> (reference, intermediate): every method's parameters in the configuration file. Read with section 11 before writing your own configuration.</li>
        <li><a href="https://arxiv.org/abs/2203.05482">Wortsman et al., “Model soups”</a> (paper, advanced): section 2 defines uniform and greedy soups; section 3.2 draws error landscapes in the plane through the pretrained starting point and two fine-tunes, the same construction as the plane lab here.</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Anchor id="10-primary-sources" />
      <H2>15. Technical references and files</H2>
      <ul>
        <li><a href="https://arxiv.org/abs/2203.05482">Wortsman et al., ICML 2022</a>: uniform and greedy soups (Recipe 1), the 90.94% ImageNet result, error barriers at high learning rates.</li>
        <li><a href="https://arxiv.org/abs/2212.04089">Ilharco et al., “Editing Models with Task Arithmetic”</a> (arXiv v3, March 2023): task vectors, addition, negation and analogy; λ chosen on validation data; near-orthogonal task vectors (section 6).</li>
        <li><a href="https://arxiv.org/abs/2306.01708">Yadav et al., “TIES-Merging”</a>, NeurIPS 2023: trim, elect sign by total magnitude, disjoint mean, λ; top 20% and λ = 1 without validation data.</li>
        <li><a href="https://arxiv.org/abs/2311.03099">Yu et al., “Language Models are Super Mario”</a> (DARE, arXiv v3, June 2024): drop and rescale, tolerance growing with model size, the small-delta condition and the continued-pre-training failure.</li>
        <li><a href="https://arxiv.org/abs/1912.05671">Frankle et al., “Linear Mode Connectivity and the Lottery Ticket Hypothesis”</a>, ICML 2020, and <a href="https://arxiv.org/abs/2008.11687">Neyshabur et al., “What is being transferred in transfer learning?”</a>, NeurIPS 2020: why fine-tunes of one base can be averaged.</li>
        <li><a href="https://arxiv.org/abs/2106.09685">Hu et al., “LoRA”</a>: low-rank updates that add no inference latency once merged into the weights.</li>
        <li><a href="https://github.com/arcee-ai/mergekit">mergekit</a> (LGPL-3.0) and Goddard et al., <a href="https://arxiv.org/abs/2403.13257">“Arcee's MergeKit”</a>: methods, command line and the per-tensor SLERP and TIES implementations described in sections 8 and 11, read at mergekit commit add55c0 (7 December 2026, after release v0.1.5).</li>
        <li><a href="https://huggingface.co/docs/peft/package_reference/lora">PEFT LoRA reference</a>, v0.22.0: <code>add_weighted_adapter</code> combination types and the sign-election option.</li>
        <li><a href="https://arxiv.org/abs/2403.13187">Akiba et al., “Evolutionary Optimization of Model Merging Recipes”</a>, Nature Machine Intelligence 2025, and <a href="https://arxiv.org/abs/2311.13534">Xiao et al., “LM-Cocktail”</a>.</li>
        <li>Shoemake, “Animating Rotation with Quaternion Curves”, SIGGRAPH 1985: the origin of SLERP.</li>
      </ul>
      <Prose>
        The programmes and their saved results are in one folder: <a href={DIR + 'README.md'}>README.md</a> explains how to run them, <a href={DIR + 'data-provenance.md'}>data-provenance.md</a> describes the digits and AG News data, <a href={DIR + 'merge-results.json'}>merge-results.json</a> holds every measured value drawn on this page, and <a href={DIR + 'requirements.txt'}>requirements.txt</a> lists the versions used.
      </Prose>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>16. Recap and next step</H2>
      <Prose>
        A fine-tune is its base plus a task vector. Fine-tunes of one base sit in a shared basin, so points between them can be good networks, while networks from different starting weights are not connected that way. Soups average fine-tunes of one task, greedily when some are bad. Task arithmetic adds scaled task vectors; TIES trims small entries, elects a sign by total magnitude and averages only agreeing entries; DARE drops entries at random and rescales the rest, which works when deltas are small; SLERP follows an arc between exactly two models and keeps the norm only when the norms are equal. LoRA updates merge as products, not as factors. Every setting is chosen on validation data, and every merge starts with a lineage check.
      </Prose>
      <Prose>
        You are ready to move on if you can take two checkpoints, decide whether they can be merged, write the merge as tensor operations, choose its setting on validation data and explain the measured result. To compress several models into one in a different way, by training a student on their outputs instead of combining weights, continue with <L id="knowledge-distillation-for-llms-deepseek-r1-distill-cot-distillation" module="large-language-models">Knowledge Distillation for LLMs</L>. For running merges and fine-tunes on managed infrastructure, see <L id="llm-fine-tuning-platforms" module="core-frameworks">LLM Fine-Tuning Platforms</L>; for another way to adapt a model with few parameters, see <L id="p-tuning-soft-prompt-methods" module="large-language-models">P-Tuning &amp; Soft Prompt Methods</L>.
      </Prose>
    </section>
  </div>;
}

export default {
  slug: 'model-merging-ties-dare-model-soups-slerp',
  title: 'Model Merging (TIES, DARE, Model Soups, SLERP)',
  readTime: '~70 min read + 60 min practice',
  content: ModelMergingLesson,
};
