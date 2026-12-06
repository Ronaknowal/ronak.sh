import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/mixture-of-experts-reading-flow/MoeReaderShared.jsx';
import { LayerFigure, BlockFigure, ExpertFigure, BankFigure, ScoresFigure, SharesFigure, MixtureFigure, CreditFigure, BoundaryFigure, InputCreditFigure, MomentumFigure } from '../../components/lesson-labs/mixture-of-experts-reading-flow/MoeRoutingFigures.jsx';
import { DispatchFigure, CapacityFigure, PaddingFigure, DisplacementFigure, ScopeFigure, TotalFigure, SwigluFigure, BankCostFigure, DevicesFigure, ParallelFigure, MatchingFigure, BiasUpdateFigure, NodeFigure, SoftSlotsFigure, UpcyclingFigure, DistillFigure, TaskFigure } from '../../components/lesson-labs/mixture-of-experts-reading-flow/MoeSystemFigures.jsx';
import { PatchFigure, PatchProjectionFigure, PatchNormFigure, ContextFigure, PatchRouterFigure, PatchExpertFigure, PatchReturnFigure, PoolFigure, ClassesFigure, OutcomesFigure, RunsTable } from '../../components/lesson-labs/mixture-of-experts-reading-flow/MoeImageFigures.jsx';
import { ScoreLab, AnswerLab, DirectionLab, CapacityLab, LostRouteLab, BalanceLab, ScaleLab, NoiseLab, BudgetLab, TrafficLab, ChoiceLab, BiasLab } from '../../components/lesson-labs/mixture-of-experts-reading-flow/MoeRoutingLabs.jsx';
import { StageLab, AttentionLab, ImageLab, MixtureLab, CurveLab, DigitRoutesLab } from '../../components/lesson-labs/mixture-of-experts-reading-flow/MoeImageLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/mixture-of-experts-transformers-moe/';
const lesson = { title: 'Mixture-of-Experts Transformers (MoE)', readTime: '~95 min read + experiments and practice', hasIntegratedGuide: true, content: () => <div className="mx-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Transformer attention and FFNs, softmax, vector products and gradients; the lesson works through routing itself step by step." sections={[["1-an-expert-is-a-network-not-a-named-profession","1. An expert is a network, not a named profession"],["2-score-select-weight-combine","2. Score, select, weight, combine"],["3-how-a-discrete-choice-learns","3. How a discrete choice learns"],["4-turn-selected-paths-into-real-computation","4. Turn selected paths into real computation"],["5-train-useful-routes-not-just-attractive-load-bars","5. Train useful routes, not just attractive load bars"],["6-count-parameters-arithmetic-memory-and-communication-separately","6. Count parameters, arithmetic, memory and communication separately"],["7-several-ways-to-decide-who-does-the-work","7. Several ways to decide who does the work"],["8-a-real-model-which-experts-process-image-patches","8. A real model: which experts process image patches?"],["9-reuse-an-existing-model-and-choose-the-right-granularity","9. Reuse an existing model, and choose the right granularity"],["10-diagnose-the-symptom-at-its-actual-source","10. Diagnose the symptom at its actual source"],["11-practice-with-new-inputs","11. Practice with new inputs"],["12-references-and-another-way-to-learn-it","12. References and another way to learn it"]]}>Follow a token to the experts it uses, see what they return, and find out what each choice costs.</LessonIntro>
<Prose opening="exploration">Each lab starts from the example in the text above it. Change one thing, and the drawing and the sentence below it answer at once. In section 8 you can erase parts of a real image and watch its patches choose other experts.</Prose>

<Prose>{"Imagine having several useful ways to transform a piece of information, while paying to run only the few that are useful for this particular input. A mixture-of-experts layer makes that choice inside a neural network. It keeps several small networks, gives each input a score for each network, runs the selected ones, and combines their answers."}</Prose>

<Prose>{"This separates two resources that usually grow together: "}<strong>{"how many parameters the model stores"}</strong>{" and "}<strong>{"how much expert computation one token uses"}</strong>{". The separation creates an opportunity, and also a practical problem: inputs must reach the right parameters, enough inputs must reach each expert to train it, and their results must return to the right place."}</Prose>

<Prose opening="route">Sections 1–3 follow one token through the layer and back through its gradients. Sections 4–7 deal with many tokens at once: limited places, training losses, cost and other ways to choose. Section 8 opens a small trained image model. Sections 9 and 10 cover reuse and troubleshooting.</Prose>

<Prose>{"The preceding "}<a href={"/learn/path/full-curriculum/vision-transformers-vit-deit-swin-dinov2?module=deep-learning-fundamentals"}>{"Vision Transformers"}</a>{" lesson explains turning an image into patch tokens. We use that representation here, but replace a different part of the block: its feed-forward transformation. Review "}<a href={"/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals"}>{"Transformer Block Architecture"}</a>{" if residual connections or normalization are unfamiliar; their roles are refreshed below."}</Prose>

<H2>{"1. An expert is a network, not a named profession"}</H2>

<Prose>{"A feed-forward network, or FFN, transforms a token's feature vector without directly reading other token positions. Attention may already have put contextual information into that vector. Thus an FFN can act on context, even though it works on one position at a time."}</Prose>

<Prose>Here is the whole layer before any arithmetic. Three tokens, T0, T1 and T2, take turns. The same four experts are stored for all of them, but each token runs only two. Dashed experts stay idle.</Prose>
<LayerFigure />
<Prose>The router picks two experts and gives each a weight. The two weighted answers add up, and the sum goes back to the token that asked. The weights in this picture are chosen for illustration; section 2 computes real ones.</Prose>

<Prose><strong>What does one expert actually compute?</strong> Follow the input [1, 2] through a very small expert. Cyan marks inputs, amber marks learned maps and violet marks computed values.</Prose>
<ExpertFigure />
<Prose>Each row of the up map gives one sum. ReLU replaces negative numbers by 0; both sums are positive, so they stay. The down map turns [1, 2] into [2, 0]. These tiny maps keep the arithmetic visible. The image model in section 8 uses larger, trained ones.</Prose>
<BankFigure />
<Prose>The other two experts have the same shape but their own down maps. From the same input they return [0, 3] and [−1, 1].</Prose>
<Prose>Some symbols used from here on: <InlineMath>{"d"}</InlineMath> is the number of features in a token, <InlineMath>{"m"}</InlineMath> the hidden width of an expert, <InlineMath>{"E"}</InlineMath> the number of stored experts, <InlineMath>{"k"}</InlineMath> the number each token runs, and <InlineMath>{"T"}</InlineMath> the number of tokens processed together.</Prose>

<Prose>{"An MoE FFN supplies several alternatives:"}</Prose>

<div className="neural-equation"><MathBlock>{"x\\in\\mathbb R^d\n\\quad\\longrightarrow\\quad\nE_0(x),E_1(x),\\ldots,E_{E-1}(x)\\in\\mathbb R^d."}</MathBlock></div>

<Prose>{"Each expert has its own learned parameters. Equal architecture does not mean equal weights. A "}<strong>{"router"}</strong>{" scores these alternatives; a "}<strong>{"gate"}</strong>{" determines the weights used to combine them. Some writing uses these two names interchangeably, so always inspect both the selection rule and the mixture formula."}</Prose>

<Prose><strong>Where do the experts sit in a Transformer?</strong> Compare two blocks, read from top to bottom. Both start with the same attention step. Layer normalization is left out of the drawing.</Prose>
<BlockFigure />
<Prose>Only the second half differs. The dense block stores one feed-forward network and runs it for every token. The MoE block stores four experts and a router, and runs two experts for this token. Each step keeps its own bypass: the line at the side that carries the token around the step and adds it back.</Prose>

<Prose>{"A pre-normalized Transformer block can use"}</Prose>

<div className="neural-equation"><MathBlock>{"u=x+\\operatorname{Attention}(\\operatorname{LN}(x)),"}</MathBlock><MathBlock>{"x_{\\text{next}}=u+\\operatorname{MoE}(\\operatorname{LN}(u))."}</MathBlock></div>

<Prose>{"Layer normalization rescales features within a token. The residual additions keep a direct path around each step. Replacing the FFN does not remove attention, change its causal mask, or eliminate its cache."}</Prose>

<Prose>{"The name “expert” is historical. Joint training may produce useful differences without giving any branch a clean human interpretation. A routing heatmap shows assignments; proving specialization requires an additional question, such as how an intervention changes predictions on a defined group of inputs. Mixtral's published routing analysis found broadly similar expert distributions across several subject collections, rather than an obvious expert for each subject. "}<a href={"https://arxiv.org/html/2401.04088v1#S5"}>{"Mixtral, §5"}</a>{""}</Prose>

<Prose>{"This also differs from averaging several independently trained complete models. A typical Transformer MoE routes within many layers, shares much of the surrounding network, and trains router and experts together."}</Prose>

<H2>{"2. Score, select, weight, combine"}</H2>

<Prose><strong>How does an input produce three scores?</strong> Multiply the input [1, 2] by the three rows of a router map.</Prose>
<ScoresFigure />
<Prose>The scores are log 4 = 1.386, log 2 = 0.693 and 0. To turn them into shares, subtract the largest score, take exponentials and divide by their sum. Subtracting the largest score first changes nothing in the result and keeps the exponentials small.</Prose>
<SharesFigure />
<Prose>The two largest scores win, so experts 0 and 1 run. If two scores tie, the lower expert number goes first in this lesson.</Prose>

<Prose>{"Let a bias-free router produce "}<InlineMath>{"h=W_rx"}</InlineMath>{", where "}<InlineMath>{"W_r"}</InlineMath>{" has shape "}<InlineMath>{"E\\times d"}</InlineMath>{". Each component is a real-valued "}<strong>{"logit"}</strong>{", a score rather than a probability. A softmax turns scores into positive weights:"}</Prose>

<div className="neural-equation"><MathBlock>{"p_i=\\frac{\\exp(h_i)}{\\sum_{j=0}^{E-1}\\exp(h_j)}."}</MathBlock></div>

<Prose>{"Top-"}<InlineMath>{"k"}</InlineMath>{" selects the indices of the "}<InlineMath>{"k"}</InlineMath>{" largest scores. The selected index set is "}<InlineMath>{"S(x)"}</InlineMath>{". Selecting by softmax probabilities gives the same ranking as selecting by logits, provided the same tie rule is used."}</Prose>

<Prose>{"There are two important combination conventions."}</Prose>

<Table caption="Two ways to weight the chosen experts" headings={['Convention', 'Weight of a chosen expert', 'Sum of the weights']} rows={[['Keep the full softmax probabilities', <InlineMath>{"g_i=p_i"}</InlineMath>, 'Usually less than 1 when k < E'], ['Normalize among the chosen experts', <InlineMath>{"g_i=\\exp(h_i)/\\sum_{j\\in S}\\exp(h_j)"}</InlineMath>, 'Exactly 1']]} />

<Prose>{"Both produce "}<InlineMath>{"y=\\sum_{i\\in S}g_iE_i(x)"}</InlineMath>{". They are different functions. Naming a layer “top-2 MoE” does not specify which one it computes."}</Prose>

<H3>{"Follow one arithmetic example"}</H3>

<Prose>{"Use three expert outputs "}<InlineMath>{"E_0=[2,0]"}</InlineMath>{", "}<InlineMath>{"E_1=[0,3]"}</InlineMath>{", "}<InlineMath>{"E_2=[-1,1]"}</InlineMath>{". Let logits be "}<InlineMath>{"\\log[4,2,1]"}</InlineMath>{", meaning "}<InlineMath>{"[\\log4,\\log2,\\log1]"}</InlineMath>{". Their full-softmax probabilities are "}<InlineMath>{"[4/7,2/7,1/7]"}</InlineMath>{". Select experts 0 and 1."}</Prose>

<MixtureFigure />

<Prose>{"With selected normalization, their weights are "}<InlineMath>{"2/3"}</InlineMath>{" and "}<InlineMath>{"1/3"}</InlineMath>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"y=\\frac23[2,0]+\\frac13[0,3]=[4/3,1]."}</MathBlock></div>

<MixtureFigure full />

<Prose>{"With full-softmax weights, the same selected experts yield"}</Prose>

<div className="neural-equation"><MathBlock>{"y_{\\text{full}}=\\frac47[2,0]+\\frac27[0,3]=[8/7,6/7]."}</MathBlock></div>

<Prose>{"Expert 2 does not run in either case. Its score still affects the full-softmax denominator. Under selected normalization, changing that unselected score has no effect until it crosses the selection boundary."}</Prose>

<Prose>{"A useful algebra check is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{p_i}{\\sum_{j\\in S}p_j}\n=\\frac{\\exp(h_i)}{\\sum_{j\\in S}\\exp(h_j)}."}</MathBlock></div>

<Prose>{"Computing full softmax, selecting and renormalizing is mathematically the same selected-normalized operator, including derivatives away from selection boundaries. It does not merely share the same final training optimum. Floating-point implementations may differ slightly."}</Prose>

<Prose><strong>When does an idle expert take over?</strong> Four experts now have the scores log 1, log 3, log 2 and log 4. Raise the score of expert 2 until it passes expert 1. Then move every score together and check which columns stay the same.</Prose>
<ScoreLab />
<Prose>Only the order of the scores decides who runs. Adding the same amount to every score changes neither the shares nor the gates, because the common factor cancels in the division.</Prose>
<Prose><strong>Does the answer matter as much as the score?</strong> Keep those scores, so experts 3 and 1 run. Each expert’s answer is now a point in the plane of the two output coordinates.</Prose>
<AnswerLab />
<Prose>When the gates add up to 1, the mixture lies on the line between the two answers. With full shares it lies on the same ray from the origin, but closer to 0. Moving an idle expert’s answer does nothing.</Prose>

<H2>{"3. How a discrete choice learns"}</H2>

<Prose>{"Backpropagation cannot ordinarily differentiate the integer identity returned by top-"}<InlineMath>{"k"}</InlineMath>{". But it can differentiate the continuous weights along the currently selected paths. The resulting function is smooth within regions where the selected set stays fixed, with possible discontinuities or derivative changes at route boundaries."}</Prose>

<Prose>First keep the chosen experts fixed. Let <InlineMath>{"J"}</InlineMath> be the number we care about, here the sum of the two output coordinates. Each expert’s answer also has such a sum. The dashed orange arrow runs from <InlineMath>{"J"}</InlineMath> to that sum.</Prose>
<CreditFigure />
<Prose>An expert above <InlineMath>{"J"}</InlineMath> pulls it up when its score grows, and an expert below pulls it down. The pull is the expert’s gate times the distance.</Prose>

<Prose>{"For selected normalization, let "}<InlineMath>{"r=\\partial L/\\partial y"}</InlineMath>{" be the vector describing how the task loss changes with the mixture output. Holding the selected set fixed,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial L}{\\partial h_i}\n=g_i\\,r^T(E_i-y),\\qquad i\\in S."}</MathBlock></div>

<Prose>{"For an unselected logit, this task derivative is zero. To see where the formula comes from, differentiate a selected softmax weight: "}<InlineMath>{"\\partial g_\\ell/\\partial h_i=g_\\ell(\\mathbf1[\\ell=i]-g_i)"}</InlineMath>{". Summing the weighted expert derivatives gives "}<InlineMath>{"\\partial y/\\partial h_i=g_iE_i-g_i\\sum_\\ell g_\\ell E_\\ell=g_i(E_i-y)"}</InlineMath>{". The chain rule then takes its dot product with "}<InlineMath>{"r"}</InlineMath>{". The formula compares an expert's output with the current weighted result, along the direction that matters to the loss. Merely being selected does not guarantee a nonzero derivative."}</Prose>

<Prose>{"For example, use the worked outputs and the scalar "}<InlineMath>{"L=y_1+y_2"}</InlineMath>{", where these subscripts denote the two coordinates. Experts 0 and 1 have output sums 2 and 3. The score derivatives are "}<InlineMath>{"[-2/9,2/9,0]"}</InlineMath>{": increasing the weight on the first reduces this particular scalar. This sum only illustrates the calculus; it is not a loss for training."}</Prose>

<Prose>{"With one selected expert and selected normalization, "}<InlineMath>{"g=1"}</InlineMath>{", so "}<InlineMath>{"y=E_i"}</InlineMath>{" and its task gradient to router scores is zero inside a selection region. This is why normalization matters to the learning mechanism."}</Prose>

<Prose>The choice itself is not smooth. Take the four experts from the labs, hold the other scores fixed and raise the score of expert 2.</Prose>
<BoundaryFigure />
<Prose>At a score of log 3 = 1.099 expert 2 replaces expert 1, and both output coordinates jump. A filled point belongs to the line at that score; a hollow point does not. On each side of the jump the output changes smoothly.</Prose>

<Prose>{"Switch uses a different top-1 rule: the selected expert keeps its full-softmax probability as its gate. Then "}<InlineMath>{"y=p_iE_i"}</InlineMath>{", and changing a score changes the output scale even if the identity remains fixed. For full-softmax masked routing,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial L}{\\partial h_j}\n=p_j\\,r^T\\left(\\mathbf1[j\\in S]E_j-y\\right)."}</MathBlock></div>

<CreditFigure full />
<Prose>With full shares, an idle expert counts as an answer of 0. Expert 2 never runs, but its share of the total still pulls <InlineMath>{"J"}</InlineMath> down, so its score has a derivative.</Prose>

<Prose>{"An unselected expert's "}<strong>{"network"}</strong>{" still does not run, but its "}<strong>{"router logit"}</strong>{" can receive a task derivative through normalization. "}<a href={"https://arxiv.org/html/2101.03961v3#S2.SS1"}>{"Switch Transformers, §2.1"}</a>{""}</Prose>

<Prose><strong>What reaches the input?</strong> In the first worked example, the input helped to make two expert answers and all the scores. Backward signals return along all of those paths and add up.</Prose>
<InputCreditFigure />
<Prose>Expert 0 sends back [4/3, 0] and expert 1 sends back [0, 1/2]. The router path sends back [−(2/9) log 2, 0], about [−0.154, 0].</Prose>
<Prose><strong>Can a weight move when its gradient is zero?</strong> It depends on whether the gradient is zero or missing. Take one weight of 1, plain PyTorch SGD with learning rate 0.1 and momentum 0.9, and a stored velocity of 0.5.</Prose>
<MomentumFigure />
<Prose>When the gradient is None, PyTorch skips the weight. When it is an actual 0, the velocity becomes 0.9 × 0.5 = 0.45, and the weight moves by 0.1 × 0.45 to 0.955. Other optimizers have their own rules.</Prose>

<Prose>{"An expert receives task gradients only from tokens that use its output. Empty or dropped branches have no such contribution on that step. Whether an optimizer changes an unused parameter also depends on implementation details such as absent versus zero gradients, stored momentum and weight decay. “No task gradient” is a more precise statement than “this weight can never change.”"}</Prose>

<Prose><strong>What if the loss cares about another coordinate?</strong> Use the four experts from the labs again and choose which number should rise.</Prose>
<DirectionLab />

<Prose>{"Noise is one way to encourage different selections during training. In the first sparsely gated layer, learned-scale Gaussian noise perturbs scores before top-"}<InlineMath>{"k"}</InlineMath>{". That is one design, not an essential property of every MoE. It also makes it necessary to distinguish noisy training routes from deterministic evaluation routes. "}<a href={"https://arxiv.org/html/1701.06538v1#S2.SS1"}>{"Shazeer et al., §2.1"}</a>{""}</Prose>

<H2>{"4. Turn selected paths into real computation"}</H2>

<Prose>{"Writing a sparse weighted sum is not enough to save work. If code evaluates every expert for every token and multiplies unwanted outputs by zero afterward, it saves nothing."}</Prose>

<Prose>Follow token T2, outlined in white, through the three steps of sparse execution.</Prose>
<DispatchFigure />

<Prose>{"A practical sparse path has four steps:"}</Prose>

<ol start={1}><li>{""}<strong>{"Dispatch:"}</strong>{" gather the token vectors assigned to each expert."}</li><li>{""}<strong>{"Run:"}</strong>{" run each expert on its gathered mini-batch."}</li><li>{""}<strong>{"Weight:"}</strong>{" multiply each returned vector by its selected gate weight."}</li><li>{""}<strong>{"Combine:"}</strong>{" add the weighted answers back into the rows of their tokens."}</li></ol>

<Prose>{"Keep a token ID and a selected-slot ID. A token routed to two experts must receive both contributions. Writing the second answer over the first silently changes the model."}</Prose>

<Prose>The program in section 8 does exactly this. A second version of it computes all four experts and multiplies by a full table of gates. On the saved models the two versions agree in every output and every gradient, up to floating-point rounding. The slower version is useful only as a check.</Prose>

<H3>{"Capacity is a policy about assignments"}</H3>

<Prose>What if every expert has only two places? The same four tokens arrive in order and ask for their two experts.</Prose>
<CapacityFigure />
<Prose>Expert 0 takes tokens 0 and 1 and turns away tokens 2 and 3. Those two still have a place at expert 2. In this example every gate is 0.5, and experts 0, 1 and 2 answer 1, 2 and 3. Tokens 0 and 1 receive 0.5 × 1 + 0.5 × 2 = 1.5, and tokens 2 and 3 receive 0.5 × 3 = 1.5.</Prose>

<Prose>{"Different experts can receive very different loads. A fixed-capacity implementation reserves "}<InlineMath>{"C"}</InlineMath>{" assignment slots per expert. One common top-"}<InlineMath>{"k"}</InlineMath>{" convention is"}</Prose>

<div className="neural-equation"><MathBlock>{"C=\\left\\lceil c\\frac{Tk}{E}\\right\\rceil,"}</MathBlock></div>

<Prose>{"where "}<InlineMath>{"T"}</InlineMath>{" counts tokens in this routing group, "}<InlineMath>{"k"}</InlineMath>{" is assignments per token and "}<InlineMath>{"c"}</InlineMath>{" is a capacity factor. Papers and systems use different conventions, so check whether their formula already includes "}<InlineMath>{"k"}</InlineMath>{"."}</Prose>

<Prose>In the drawing, <InlineMath>{"T=4"}</InlineMath>, <InlineMath>{"k=2"}</InlineMath> and <InlineMath>{"E=3"}</InlineMath>. The tokens make eight requests, four of them for expert 0. Two requests fail, yet no token loses all its experts. <strong>Count lost requests and lost tokens separately.</strong></Prose>

<Prose>{"If every route for a token is dropped, its MoE contribution is zero in a drop-without-reweighting design. Its residual path still carries the token representation. Dropping one route, renormalizing the survivors, rerouting, padding buffers, and allocating variable-size expert batches are different policies with different outputs and costs."}</Prose>

<Prose>Turning nobody away has a price as well. Give every expert four places, or store exactly what is needed.</Prose>
<PaddingFigure />
<Prose>The padded version reserves twelve places for eight requests. The exact version stores eight, but its groups have different sizes, which is harder to compute quickly.</Prose>

<Prose>Limited places also let one token affect another. Here expert 0 has one place and prefers the token with the highest score.</Prose>
<DisplacementFigure />

<Prose>{"Capacity competition can also make an output depend on batch companions or assignment order. A first-come policy may keep a route when a request runs alone and drop it when another request fills the bin. A causal decoder needs care if future positions influence which requests of past positions survive, especially with global priority selection. A causal attention mask alone does not repair a separate noncausal routing operation."}</Prose>

<Prose><strong>Who gets a place?</strong> Five tokens ask for two of four experts. Change the number of places, the arrival order, or the experts one token asks for.</Prose>
<CapacityLab />
<Prose><strong>What does a token receive when one of its experts turns it away?</strong> Expert A answers 1 and expert B answers 3, each with gate 0.5. One of them is full.</Prose>
<LostRouteLab />
<Prose>Keeping the old gate and rescaling it are two different layers. The first makes the update smaller; the second replaces the mixture by a single answer.</Prose>

<Prose>{"Dropless systems avoid discarding assignments; they still need memory management and efficient kernels for varying expert loads. MegaBlocks formulates the work with block-sparse operations to avoid the forced choice between dropping routes and padding every expert to a large uniform size. Its reported speed comparisons belong to its measured setup, not every MoE. "}<a href={"https://proceedings.mlsys.org/paper_files/paper/2023/file/5a54f79333768effe7e8927bcccffe40-Paper-mlsys2023.pdf"}>{"MegaBlocks"}</a>{""}</Prose>

<H2>{"5. Train useful routes, not just attractive load bars"}</H2>

<Prose>{"If a router repeatedly sends inputs to the same few experts, those experts get more practice. Underused branches may remain weak, reinforcing the initial preference. Meanwhile, overloaded devices can delay the rest of the computation. A balancing objective tries to counter those dynamics while the task objective learns useful predictions."}</Prose>

<Prose><strong>What does a balance loss measure?</strong> Four tokens choose among three experts. Thick cells mark the chosen expert of each token. The row <em>work q</em> counts choices; the row <em>mean P</em> averages the shares in each column.</Prose>
<BalanceLab />

<Prose>{"Define, for one routing group,"}</Prose>

<div className="neural-equation"><MathBlock>{"q_i=\\frac{\\text{requests for expert }i}{Tk},"}</MathBlock><MathBlock>{"P_i=\\frac1T\\sum_t p_{t,i}."}</MathBlock></div>

<Prose>{"Both vectors sum to one. A commonly used Switch-style extension to top-"}<InlineMath>{"k"}</InlineMath>{" is"}</Prose>

<div className="neural-equation"><MathBlock>{"L_{\\mathrm{bal}}=E\\sum_i \\operatorname{stopgrad}(q_i)P_i."}</MathBlock></div>

<Prose>{"The count is treated as fixed for backpropagation; the mean soft probabilities supply the derivative. The case with uniform assignments and uniform probabilities gives 1. If instead counts are divided only by "}<InlineMath>{"T"}</InlineMath>{", their sum is "}<InlineMath>{"k"}</InlineMath>{" and the uniform reference becomes "}<InlineMath>{"k"}</InlineMath>{". These conventions change the numerical loss scale; a printed value of 2 is not automatically evidence of severe imbalance."}</Prose>

<Prose>{"Three measurements answer different questions:"}</Prose>

<Table caption="Three things to watch" headings={['Quantity', 'Question it answers']} rows={[['Assignment counts', 'How much work reached each expert?'], ['Mean shares or gates', 'Where did the router put its weight?'], ['Task loss and interventions', 'Was the work useful?']]} />

<Prose>{"The first sparsely gated layer also distinguished importance, based on gate mass, from load, based on how many examples reach an expert. Its coefficient-of-variation penalties are not identical to this bilinear surrogate. "}<a href={"https://arxiv.org/html/1701.06538v1#S4"}>{"Shazeer et al., §4 and Appendix A"}</a>{""}</Prose>

<H3>{"A useful surprise: the balance number is not a distance"}</H3>

<Prose>{"For two experts and four top-1 inputs, let three probability rows be "}<InlineMath>{"[.51,.49]"}</InlineMath>{" and the fourth be "}<InlineMath>{"[.001,.999]"}</InlineMath>{". Then"}</Prose>

<div className="neural-equation"><MathBlock>{"q=[.75,.25],\\quad P=[.38275,.61725],"}</MathBlock><MathBlock>{"L_{\\mathrm{bal}}=2(.75\\cdot.38275+.25\\cdot.61725)"}</MathBlock><MathBlock>{"=.88275."}</MathBlock></div>

<Prose>{"That is below the uniform reference 1 even though the assignments are unequal. The loss is a training surrogate, not a nonnegative divergence from uniformity with a guaranteed minimum of 1. Inspect actual counts instead of turning this scalar into a “percent balanced” gauge."}</Prose>

<Prose>The group you average over matters too. The colours show where the four tokens of the last lab go at its starting values.</Prose>
<ScopeFigure />

<Prose>{"The group over which balancing is computed matters. A product of microbatch means is generally different from the mean of microbatch products. Balancing each sequence tightly can also restrict useful differences between sequences. Record whether counts and probabilities are per sequence, local group, device or global batch, and how they are aggregated across layers. There is no one scope that every design must use."}</Prose>

<H3>{"Stabilize logits without confusing stability with balance"}</H3>

<Prose>The balance loss ignores the overall size of the scores. Another quantity records it: the logarithm of the summed exponentials. Move every score of one token by the same amount.</Prose>
<ScaleLab />

<Prose>{"ST-MoE introduces a "}<strong>{"router z-loss"}</strong>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"L_z=\\frac1T\\sum_t\\left(\\log\\sum_i e^{h_{t,i}}\\right)^2."}</MathBlock></div>

<Prose>{"It acts on the log-normalizer, while the task loss and balancing loss address different goals. Compute log-sum-exp stably by subtracting the row maximum before exponentiation and adding it back afterward. Selective higher precision for routing can help numerical behavior, but does not replace an evaluation of the complete training system. "}<a href={"https://arxiv.org/html/2202.08906v2#S3.SS3"}>{"ST-MoE, §3.3–3.4"}</a>{""}</Prose>

<Prose>{"Adding the same constant "}<InlineMath>{"a"}</InlineMath>{" to every logit leaves softmax probabilities unchanged, while the log-normalizer increases by "}<InlineMath>{"a"}</InlineMath>{". For logits "}<InlineMath>{"\\log[.99,.01]"}</InlineMath>{", the z-loss is zero despite highly concentrated routing probabilities. Add 3 to both logits and the probabilities remain "}<InlineMath>{"[.99,.01]"}</InlineMath>{", while the z-loss becomes 9. Therefore this penalty is neither entropy maximization nor a promise of equal expert use."}</Prose>

<Prose>{"Floating-point formats also differ. BF16 has a broad exponent range resembling FP32, while FP16's range is much narrower. Treating every 16-bit format as if exponentiation overflows at the same input is incorrect. Stable formulas, parameter initialization, optimizer behavior and precision choices all contribute to numerical reliability; a finite small-model run cannot establish large-model stability."}</Prose>

<Prose>The three losses are added with their own weights. Suppose the task loss is 1.2, the balance loss 1.0125 and the z-loss 9, with weights 0.01 and 0.001 for the last two. These numbers only illustrate the sum.</Prose>
<TotalFigure />
<Prose>The gradients add in the same way. Lowering one term does not have to lower the others.</Prose>

<Prose><strong>Can noise make the load smooth?</strong> Add random noise to one expert’s score. It is chosen if the noisy score beats the threshold set by the other experts, 0.5 here. The shaded area is that probability.</Prose>
<NoiseLab />
<Prose>At the start the threshold lies one noise scale above the score, so the probability is 0.1587. Adding these probabilities over all tokens gives an expected load that changes smoothly with the scores. The first sparsely gated layer penalizes how unequal the expected loads are, using their squared coefficient of variation (variance divided by squared mean). It learns the noise scale as <InlineMath>{"\\log(1+e^a)"}</InlineMath>, which is always positive.</Prose>

<H2>{"6. Count parameters, arithmetic, memory and communication separately"}</H2>

<Prose>From here on, experts use SwiGLU instead of ReLU, as the image model in section 8 does. Read the drawing from top to bottom. To keep it easy to check, the gate map copies the input, the value map multiplies its two numbers by 2 and −1, and the down map gives the sum and the difference of the two products.</Prose>
<SwigluFigure />

<Prose>{"For a bias-free SwiGLU expert with input/output width "}<InlineMath>{"d"}</InlineMath>{" and intermediate width "}<InlineMath>{"m"}</InlineMath>{","}</Prose>

<div className="neural-equation"><MathBlock>{"E(x)=W_{\\mathrm{down}}\\left(\n\\operatorname{SiLU}(W_{\\mathrm{gate}}x)\\odot\nW_{\\mathrm{value}}x\\right)."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"\\operatorname{SiLU}(z)=z/(1+e^{-z})"}</InlineMath>{" acts on each component, and "}<InlineMath>{"\\odot"}</InlineMath>{" multiplies corresponding components. One projected branch therefore modulates another before the final projection. There are three matrices: two "}<InlineMath>{"m\\times d"}</InlineMath>{" projections and one "}<InlineMath>{"d\\times m"}</InlineMath>{" projection. Each expert has "}<InlineMath>{"3dm"}</InlineMath>{" parameters. Evaluating one token requires "}<InlineMath>{"3dm"}</InlineMath>{" matrix multiply-accumulate operations, or MACs, plus elementwise work. Counting one multiplication and one addition separately gives approximately two FLOPs per MAC."}</Prose>

<Prose>Now count. Take <InlineMath>{"d=64"}</InlineMath>, <InlineMath>{"m=128"}</InlineMath>, <InlineMath>{"E=8"}</InlineMath> and <InlineMath>{"k=2"}</InlineMath>. Each rectangle is one stored expert.</Prose>
<BankCostFigure />

<Prose>{"An "}<InlineMath>{"E"}</InlineMath>{"-expert layer stores "}<InlineMath>{"3Edm"}</InlineMath>{" expert parameters and performs "}<InlineMath>{"3kdm"}</InlineMath>{" expert MACs per token. Its dense linear router adds "}<InlineMath>{"dE"}</InlineMath>{" parameters and roughly "}<InlineMath>{"dE"}</InlineMath>{" MACs, plus selection and normalization. Attention, normalization, residuals, embeddings and the output head remain outside this count."}</Prose>

<Prose>{"For the drawn sizes:"}</Prose>

<ul><li>{"One expert stores 24,576 parameters."}</li><li>{"All eight experts store 196,608 parameters."}</li><li>{"One token needs 49,152 expert MACs."}</li><li>{"The router stores 512 parameters and adds 512 score MACs."}</li></ul>

<Prose>{"The layer therefore stores four times as many "}<strong>{"expert"}</strong>{" parameters as it actively uses per token. That does not imply a fourfold whole-model speedup, or a fourfold reduction in the memory needed to load the model."}</Prose>

<Prose>{"At two bytes per expert parameter, these expert weights occupy 393,216 bytes, or 0.375 MiB. The router and all other tensors are additional. Training also needs gradients, optimizer states and saved or recomputed activations, depending on the optimizer and sharding strategy. Inference must make every potentially selected expert available, through device memory, distribution or offloading. Active parameters alone do not describe that storage requirement."}</Prose>

<H3>{"Finer experts change the trade-off again"}</H3>

<Prose>Now split every expert: sixteen experts of width 64, of which four run. The filled area and the total area stay the same.</Prose>
<BankCostFigure fine />

<Prose>Neither the stored expert parameters nor the expert MACs per token change:</Prose>

<div className="neural-equation"><MathBlock>{"8(3d128)=16(3d64),"}</MathBlock><MathBlock>{"2(3d128)=4(3d64)."}</MathBlock></div>

<Prose>{"But the router has twice as many scores and each token travels to twice as many expert branches. Finer granularity creates different possible combinations; it is not automatically free."}</Prose>

<Prose>{"Adding a shared expert that always runs contributes its own parameters and work. It provides a common computational path, but nothing in the formula guarantees that it learns only “common knowledge.”"}</Prose>

<H3>{"Where the vectors travel"}</H3>

<DevicesFigure />

<Prose>{"In "}<strong>{"expert parallelism"}</strong>{", different devices store different experts. Dispatch sends token vectors to the devices that store their experts; combine returns the outputs. Under a simple model where every selected assignment crosses a device boundary, a forward pass moves approximately"}</Prose>

<div className="neural-equation"><MathBlock>{"2Tkd\\,b"}</MathBlock></div>

<Prose>{"payload bytes: one "}<InlineMath>{"d"}</InlineMath>{"-component input and one "}<InlineMath>{"d"}</InlineMath>{"-component output per assignment, with "}<InlineMath>{"b"}</InlineMath>{" bytes per component. For 32 tokens, two routes, width 64 and two-byte components, that is 16,384 bytes. Metadata, protocol overhead, backward traffic and topology are excluded."}</Prose>

<Prose>{"The count depends on active routes, not directly on "}<InlineMath>{"E"}</InlineMath>{". Some routes are local. Several experts on one node can share a transmitted input under an optimized dispatcher. Adding more experts may change placement and traffic patterns even if "}<InlineMath>{"k"}</InlineMath>{" stays fixed."}</Prose>

<Prose>{"Data parallelism replicates a model over different examples; tensor parallelism splits a matrix operation; pipeline parallelism splits layers; expert parallelism splits branches. They can be combined. Eight experts do not necessarily require eight GPUs."}</Prose>

<ParallelFigure />
<Prose>Each panel shows two devices. A filled square is a weight the device holds. Data parallelism copies the weights; the other three divide them.</Prose>

<Prose>{"Small expert batches, uneven loads, collective startup, matrix dimensions, network bandwidth, memory bandwidth and kernel fusion all influence real latency. Reading a prompt gives the experts many tokens at once; generating gives them only a few, making occupancy and scheduling especially important. A model with less arithmetic can still be slower in a particular deployment."}</Prose>

<Prose><strong>Which numbers cost storage, and which cost work?</strong> Filled rectangles run for one token. Their width is <InlineMath>{"m"}</InlineMath> and their height is <InlineMath>{"d"}</InlineMath>.</Prose>
<BudgetLab />
<Prose>Shared experts, drawn with a white outline, run for every token, whatever the router chooses.</Prose>
<Prose><strong>How much data crosses between devices?</strong> Every route that leaves needs one vector out and one vector back.</Prose>
<TrafficLab />
<Prose>The number of stored experts does not appear in this calculation. Running twice as many experts per token doubles the traffic, even if each expert is half as wide.</Prose>

<Prose>{"For production execution, "}<a href={"https://github.com/databricks/megablocks"}>{"MegaBlocks' implementation"}</a>{" provides block-sparse and grouped-GEMM pathways. Test a real library with the batch and sequence sizes you expect before you choose hardware."}</Prose>

<H2>{"7. Several ways to decide who does the work"}</H2>

<H3>{"Token choice, expert choice and balanced assignment"}</H3>

<Prose>{"So far, each token chooses a fixed number of experts. An alternative reverses the selection: each expert chooses a fixed number of tokens from a routing group. A score matrix makes the difference visible."}</Prose>

<ChoiceLab />
<Prose>A third method limits both sides. Two tokens each need one expert, and each expert has room for one token.</Prose>
<MatchingFigure />
<Prose>There are only two ways to do this. Token 0 would prefer expert 0, but the crossed pairing has the higher total, so a balanced assignment chooses it.</Prose>

<Prose>{"Expert choice controls expert batch sizes directly, while token computation becomes variable. A global assignment method instead solves a constrained matching problem, potentially constraining both sides. These methods change the allocation rule; they are not just different regularization coefficients. Autoregressive use must also respect which tokens are available when the choice is made. "}<a href={"https://research.google/blog/mixture-of-experts-with-expert-choice-routing/"}>{"Expert Choice, explained by its authors"}</a>{""}</Prose>

<H3>{"Separate selection bias from mixture weight"}</H3>

<Prose>Suppose four experts score 0.8, 0.7, 0.6 and 0.1, and expert 2 has been given a bias of 0.3 because it has little work. The bias counts when choosing, but not when weighting.</Prose>
<BiasLab />

<Prose>At the start the totals choose experts 2 and 0. Their gates come from the <strong>scores without biases</strong>, 0.6 and 0.8, so they are <InlineMath>{"3/7"}</InlineMath> and <InlineMath>{"4/7"}</InlineMath>. Dividing the biased totals 0.9 and 0.8 instead would give a different model.</Prose>

<Prose>{"DeepSeek-V3 uses sigmoid affinities, fine-grained routed experts and shared experts. Its load-control biases affect selection, while the affinities without biases determine the mixture weights. The report also keeps a small sequence-wise auxiliary balance term despite the name “auxiliary-loss-free” for its main balancing strategy. "}<a href={"https://arxiv.org/html/2412.19437v2#S2.SS1.SSS2"}>{"DeepSeek-V3, §2.1.2"}</a>{""}</Prose>

<BiasUpdateFigure />

<Prose>{"The bias can be adjusted after a training step: decrease preference for overloaded experts and increase it for underloaded experts. That update is a control rule based on counts, distinct from differentiating the task loss through selected gate weights. Deployment may fix or manage such routing state differently. A reproduction needs the exact scoring, grouping, scaling and update convention, not merely a model name."}</Prose>

<Prose>{"The report also limits the nodes a token may visit to fit its communication design. This is a restriction on feasible assignments, so the independently highest expert scores may not all be eligible. Keep this architecture-specific routing constraint distinct from the unconstrained formula taught in §2."}</Prose>

<Prose>In this small illustration only node 0 is open. Its experts 0 and 1 may be chosen. Expert 2 scores 0.8, more than expert 1, but sits on the closed node. DeepSeek-V3’s own rule for choosing nodes has more steps.</Prose>
<NodeFigure />

<Prose>{"Published models make different choices: Switch runs one expert and weights it by its probability; Mixtral uses two selected FFNs; expert-choice models control expert occupancy; fine-grained/shared designs change the branch decomposition. Their papers report different data, objectives and hardware. They do not form a universal ranking."}</Prose>

<Prose><strong>Deeper: mix tokens instead of choosing them.</strong> Soft MoE gives every expert a mixture of all tokens, called a slot. Take two tokens, [1, 0] and [0, 1], and two slots. Expert 0 returns its slot as it is; expert 1 doubles it.</Prose>
<SoftSlotsFigure />
<Prose>Slot S0 is 0.75 of token 0 and 0.25 of token 1. After the experts, every token mixes the two answers. Both weight tables come from one table of scores: <em>mix in</em> divides by the sum over tokens, and <em>mix out</em> divides by the sum over slots. They happen to be equal here because the scores are symmetric. Every token reads every other token, so this method does not suit a model that must not look ahead.</Prose>
<Prose>The <a href="https://arxiv.org/html/2308.00951v2">Soft MoE paper, §2</a>, extends this to several slots per expert.</Prose>

<H2>{"8. A real model: which experts process image patches?"}</H2>

<Prose>{"A tiny model lets us see routing on real inputs and inspect every answer. Our data come from "}<strong>{"Optical Recognition of Handwritten Digits"}</strong>{", collected by E. Alpaydin and C. Kaynak and hosted by UCI under CC BY 4.0. Each record is an 8×8 grid of counts from 0 to 16. These are aggregated bitmap features, not a pen trajectory. "}<a href={"https://archive.ics.uci.edu/dataset/80/optical%2Brecognition%2Bof%2Bhandwritten%2Bdigits"}>{"UCI data and attribution"}</a>{""}</Prose>

<Prose>The study uses 500 images for training, 150 for validation and 300 for testing, with the same number of every digit. Training and validation images come from the original training file. Test images come from the original test file, which other people wrote. The <a href="/learn-code/mixture-of-experts-transformers-moe/optical-digits.csv">CSV file</a> names the original file and row of every image, and the <a href="/learn-code/mixture-of-experts-transformers-moe/data-provenance.md">data notes</a> explain the selection and licence. No image appears twice.</Prose>

<Prose><strong>What is one token here?</strong> This is a handwritten zero from the validation images (row 1762 of the original training file). It is cut into sixteen patches of 2×2 counts, numbered 0–15 along the rows. We follow patch 2, outlined in yellow.</Prose>
<PatchFigure />

<Prose>{"We divide counts by 16 and project each patch to 16 features. Learned position vectors preserve patch location. One two-head attention layer allows patches to exchange information. The FFN is either a dense SwiGLU of width 32 or four width-16 experts with two chosen per patch. The block uses residuals and LayerNorm; normalized patch outputs are averaged before a ten-class linear classifier."}</Prose>

<Prose><strong>How do four numbers become sixteen?</strong> A learned map gives each of the sixteen coordinates its own four weights and a bias. This is coordinate 0.</Prose>
<PatchProjectionFigure />
<Prose>The position value depends only on where the patch sits. Two patches with equal counts therefore still differ.</Prose>

<Prose>Attention first normalizes each row of sixteen numbers, as in <a href="/learn/path/full-curriculum/batch-layer-group-rms-normalization?module=deep-learning-fundamentals">Normalization</a>. In these grids amber is positive, blue is negative, and numbers are rounded to one decimal.</Prose>
<PatchNormFigure />
<Prose>Each patch uses only its own mean and spread. The gain and offset are learned for each coordinate.</Prose>

<Prose><strong>Which patches does patch 2 read?</strong> Its query is compared with the key of every patch, as in <a href="/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals">Self-Attention &amp; Multi-Head Attention</a>. The sixteen weights are placed where the patches sit in the image.</Prose>
<AttentionLab />
<Prose>The weighted values of both heads are joined and projected. The result adds to the saved row.</Prose>
<ContextFigure />
<Prose>From now on, what patch 2 holds also depends on other patches. A change elsewhere in the image can change which experts it chooses.</Prose>

<Prose><strong>Which experts does patch 2 use?</strong> The row u is normalized once more, with its own mean and spread. The router turns the result into four scores.</Prose>
<PatchRouterFigure />
<Prose>Experts 3 and 2 have the highest scores. Divided by their own total, their shares become the gates 0.593 and 0.407. Now look inside expert 3.</Prose>
<PatchExpertFigure />
<Prose>The gate map and SiLU give one row, the value map gives another, and they multiply coordinate by coordinate. The down map reads the whole product and returns sixteen numbers. Expert 2 does the same with its own maps.</Prose>
<PatchReturnFigure />
<Prose>The two weighted answers add up to the expert update, which adds to the saved row u.</Prose>

<Prose><strong>How does the whole image get one answer?</strong> Every patch row is normalized a last time. Then the model averages the sixteen rows, column by column.</Prose>
<PoolFigure />
<Prose>The classifier multiplies this one row by ten learned rows, one for each digit, and a softmax turns the ten scores into probabilities.</Prose>
<ClassesFigure />
<Prose>The model is 95.2% sure that this is a 0. The true label is used only to measure the loss; the model never sees it.</Prose>

<Prose><strong>What do the other patches hold?</strong> Pick any patch and any step of this path.</Prose>
<StageLab />

<Prose>{"The dense FFN and the two active sparse experts have equal matrix MACs per patch. The entire models differ: dense has 3,162 parameters; MoE has 4,762, including its router. The small Python dispatcher prioritizes clarity. This comparison makes no GPU speed claim."}</Prose>

<Prose>The study compares four settings: the dense network, and MoE with balance weights 0, 0.01 and 0.1. Each setting runs with the seeds 17, 41 and 73. Each run makes 240 AdamW updates with learning rate 0.003, weight decay 0.001, batches of 64 images and gradients clipped at norm 1. The weights with the lowest validation cross-entropy are kept. The balance loss plays no part in that choice.</Prose>

<RunsTable />

<Prose>{"Cross-entropy is the average negative log-probability assigned to the correct class, using natural logarithms; lower is better. A model that gives every digit the same probability has cross-entropy "}<InlineMath>{"\\log10\\approx2.303"}</InlineMath>{" and gets 10% right on average. The last column is a stress test: the lower four rows of every test image are set to zero, and the label stays the same."}</Prose>

<OutcomesFigure />

<Prose>{"Seed-to-seed variation is visible, and no balancing coefficient consistently improves every result. The most balanced-looking histogram is not automatically the most accurate classifier. These small runs investigate a mechanism under a fixed budget; they do not estimate a large language model's scaling advantage."}</Prose>

<Prose>{"For example, with balance weight 0.01 and seed 17 the test images give the four experts these counts: "}<InlineMath>{"[2277,2266,2731,2326]"}</InlineMath>{". They sum to "}<InlineMath>{"300\\times16\\times2=9600"}</InlineMath>{". The same run gets 236/300 correct. MoE without a balance penalty, seed 17, gives "}<InlineMath>{"[2128,2342,2637,2493]"}</InlineMath>{" and 239/300 correct. The counts are neither a class distribution nor an expert-quality score."}</Prose>

<Prose>How did one of these runs learn?</Prose>
<CurveLab />
<Prose>And where do the patches of one digit go?</Prose>
<DigitRoutesLab />
<Prose>The bars count choices. They do not show what an expert contributes to recognizing the digit.</Prose>

<H3>{"Change a real input and follow the consequence"}</H3>

<Prose>What happens when a whole region disappears? Empty the lower half of the zero, then restore it and empty only patch 0, which holds almost no ink. The small numbers on the second grid are the two experts of each patch; the bars are the ten class probabilities.</Prose>
<ImageLab />

<Prose>With the lower half empty, the predicted class becomes 9. The probability of 0 falls from 0.951716 to 0.008668, and the expert counts change from 0, 1, 15, 16 to 15, 7, 4, 6. Both the patch rows and their routes changed.</Prose>

<Prose>{"The gates can change without any change to the image. A router "}<strong>{"temperature"}</strong>{" "}<InlineMath>{"\\tau>0"}</InlineMath>{" divides every score by "}<InlineMath>{"\\tau"}</InlineMath>{" before softmax. Each column below is one patch, split between its two experts."}</Prose>
<MixtureLab />
<Prose>At temperature 2 every patch keeps its experts, but the gates move closer together. The probability of 0 becomes 0.946955. The predicted class is the same, yet the computation is not.</Prose>
<Prose>Switching off an expert replaces its answer by zero and leaves the other gate as it is. Expert 0 was never chosen for this image, so switching it off changes nothing.</Prose>

<Prose>{"Attention in this image model is bidirectional. A changed patch can affect other patch representations before routing. That is legitimate here. A causal language decoder would require causal attention and routing conventions appropriate to its task."}</Prose>

<H3>{"Reproduce the experiment"}</H3>

<Prose>The complete <a href="/learn-code/mixture-of-experts-transformers-moe/moe_study.py">training program</a> needs Python, NumPy and PyTorch, with the CSV file in the same folder:</Prose>

<CodeBlock language="bash" filename="run-the-study.sh">{"python moe_study.py"}</CodeBlock>

<Prose>It saves the kept weights of all twelve runs and every measurement. The <a href="/learn-code/mixture-of-experts-transformers-moe/moe_calculations.py">calculation program</a> loads those weights and compares the sparse layer with the version that runs every expert. The results in this lesson were made with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 on a CPU. A second run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 kept the same updates and classified the same numbers of images correctly; its losses differ by less than 0.000001.</Prose>

<Prose>The two versions of the layer agree to about <InlineMath>{"10^{-15}"}</InlineMath> in their outputs and gradients. The labs on this page run the saved model in JavaScript; their numbers agree with PyTorch to <InlineMath>{"1.6\\times10^{-6}"}</InlineMath>.</Prose>

<RemoteCodeBlock source={`${files}moe_study.py`} title="Train and test all twelve models" />

<H3>{"Find the implementation boundary before replacing the dispatcher"}</H3>

<Prose>The class <code>DigitTransformer</code> above contains the whole layer: the router scores, the top-2 choice, the softmax over the chosen scores, the gathering of tokens for each expert and the return with <code>index_add_</code>. The experts are ordinary <code>nn.Module</code> objects, so the optimizer and the saved weights include them. In the next program, <code>dense_reference</code> runs every expert. Use it to check a sparse layer, not to replace one.</Prose>

<RemoteCodeBlock source={`${files}moe_calculations.py`} title="Check the arithmetic and the gradients" />

<Prose><strong>A dispatcher that scales better.</strong> The next program sorts all accepted requests by expert once, runs each group, and returns the answers with <code>index_add_</code>. For comparison it also does the same work with PyTorch’s <code>torch.bmm</code>. That version is shorter, but it copies an expert’s weights for every request. The program checks that both versions agree with a layer that runs every expert, including all gradients and one training step.</Prose>
<RemoteCodeBlock source={`${files}moe-routing-dispatch.py`} title="Group the work by expert" />
<Prose>Run it with <code>python moe-routing-dispatch.py</code>. Places are given out in arrival order before the requests are sorted, so sorting cannot change who gets one. Libraries that multiply groups of different sizes on a GPU follow the same steps with faster kernels.</Prose>

<Prose>The image model never turns a request away. The separate function <code>capacity</code> in <code>moe_calculations.py</code> follows the rule from section 4: surviving gates keep their values, and a token can end up without any expert. Expert choice, selection biases and routing across devices are other designs; this model does not use them.</Prose>

<Prose><strong>Something to try:</strong> in a copy of the study, let each patch choose one expert instead of two and keep the softmax over the chosen score. Print the router’s gradient from the task loss and from the balance loss separately, and explain the difference with section 3. Then compare the sparse layer with the version that runs every expert again.</Prose>

<Prose>{"For larger expert counts, the four-expert loop's repeated selection scan becomes a real cost. Group the T×k selected assignments by expert once, gather each contiguous group, and add the answers back at their token indices; sorting takes O(Tk log(Tk)) or a counting/bucket strategy exploits bounded integer expert IDs. Expert work depends on assigned tokens, while router scoring still touches all E experts. A maintained grouped-GEMM/distributed backend changes how the work is done, not these routing equations. Measure its speed, and what it does when an expert is full, on your own workload."}</Prose>

<H2>{"9. Reuse an existing model, and choose the right granularity"}</H2>

<H3>{"Sparse upcycling"}</H3>

<Prose>{"Suppose you already trained a dense Transformer. You can copy one of its FFNs into several expert branches, add a new router, and continue training. This is "}<strong>{"sparse upcycling"}</strong>{". It reuses learned parameters instead of requiring every MoE to start from random weights. The paper explores both vision and language models and treats the architectural transition itself as something to evaluate. "}<a href={"https://arxiv.org/pdf/2212.05055"}>{"Sparse Upcycling"}</a>{""}</Prose>

<UpcyclingFigure />

<Prose>{"There is a revealing exact case. If every copied expert computes the same "}<InlineMath>{"F(x)"}</InlineMath>{", selected weights sum to one, and no route is dropped, then"}</Prose>

<div className="neural-equation"><MathBlock>{"\\sum_{i\\in S}g_iF(x)=F(x)."}</MathBlock></div>

<Prose>{"The new MoE layer therefore starts with the output of the old FFN. Its router task derivative is initially zero because every "}<InlineMath>{"E_i-y"}</InlineMath>{" is zero. Once different routed examples produce different expert updates, the branches can separate and the router can have a useful continuous comparison. If all updates also remain identical, symmetry persists."}</Prose>

<Prose>{"Full-softmax masked weights, route dropping, an added shared expert or altered normalization can break the equality immediately. Copying the expert is therefore not enough on its own."}</Prose>

<Prose>{"Fine-tuning an MoE also involves its route distribution. A narrower new dataset may activate different branches from pretraining, and experts have different amounts of relevant evidence. Inspect task performance and routing together. Freezing experts, training only adapters, changing the router, or training all parameters are experimental choices. There is no universal rule that the dense model's fine-tuning settings will be optimal."}</Prose>

<H3>{"From many experts to a smaller deployment"}</H3>

<DistillFigure />

<Prose>{"Distillation trains a smaller student to reproduce useful behavior of a larger teacher, for example by matching output probabilities as well as labels. Simply deleting several experts from a trained token-routed MoE changes its function and is not automatically equivalent to distillation."}</Prose>

<TaskFigure />

<Prose>{"A more unusual application changes routing granularity before deployment. In task-level MoE for multilingual translation, routes depend on a task identity such as a language pair. A known task can then use its own subset of experts, making extraction of a smaller task-specific subnetwork possible. That differs from discovering after training that a token-routed model sometimes visits many branches. The benefit comes with less token-specific routing freedom. "}<a href={"https://research.google/blog/learning-to-route-by-task-for-efficient-inference/"}>{"TaskMoE, explained by its authors"}</a>{""}</Prose>

<Prose>{"This gives a practical design question: does the decision need to vary per token, patch, sentence, task or request? Finer decisions can adapt more locally; coarser decisions can simplify scheduling and deployment. Match that choice to what information is available and what variation the task needs."}</Prose>

<Prose>{"For images, a patch is a natural routing unit because different regions can require different transformations; our small study shows this. For multilingual tasks, a shared model may distribute learned capacity across varied data, but a language label is not guaranteed to emerge as an expert identity. MoE is also compatible with other token mixers: later "}<a href={"/learn/path/full-curriculum/hybrid-ssm-transformer-architectures-jamba?module=deep-learning-fundamentals"}>{"Jamba"}</a>{" combines state-space/attention choices with expert FFNs. The two decisions answer different questions."}</Prose>

<H2>{"10. Diagnose the symptom at its actual source"}</H2>

<Table caption="Where to look first" headings={["What you see", "Look at", "Why"]} rows={[["Few experts receive most assignments","Counts by layer/group over time, gate probabilities, task metrics","Collapse, data composition and useful uneven specialization are different possibilities"],["Output changes when batch companions change","Capacity, routing priority, group construction, stochastic evaluation","Independent token scores do not imply independent capacity competition"],["All top-1 router task gradients are zero","Gates that add up to 1 versus full-softmax weights","A normalized single gate is exactly one"],["An unselected router logit has a derivative","Full-softmax denominator and auxiliary objectives","Sparse expert execution does not mean every unselected router score is detached"],["Sparse code matches shape but not values","Gather IDs, slot weights and additive return operation","Multiple routes can overwrite or be returned to the wrong token"],["Balanced load but weak predictions","Task loss, input representation, expert outputs and interventions","A count histogram does not measure usefulness"],["NaNs in routing","Stable log-sum-exp/softmax, precision, initialization and optimizer states","“16-bit” is not one numerical format; z-loss is not a universal guarantee"],["Little speed gain despite low active parameter count","Router, expert batch shapes, dispatch, communication, memory and shared blocks","Saved arithmetic is only one component of execution"],["Fine-tuned model loses quality","Validation distribution, routing drift, per-expert exposure and training protocol","A narrowed dataset can change which branches receive training"],["A disabled expert seems to have no effect","Whether any token chose it, and how the probabilities changed","If no token chose it, nothing should change. Compare probabilities, not only the predicted class"]]} />

<Prose>Keep three questions apart: what function does the layer compute, how well did it train, and what does it cost to run? An answer to one does not settle the others.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"11. Practice with new inputs"}</H2>

<Prose>Work each question out on paper before you open its solution. The first five use routing and dispatch; the others carry the same ideas to training and design decisions.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>1. Seven weather models</H3>
<Prose>A layer mixes seven small weather models, numbered 0–6. Their scores are <InlineMath>{"\\log[1,2,9,3,4,6,5]"}</InlineMath>, and each forecast runs the best three. Models 2, 5 and 6 answer 10, −22 and 14. Find the mixed forecast when the chosen gates add up to 1, and when full softmax probabilities are kept.</Prose>
<details><summary>Hint</summary><Prose>Divide by 20 in one case and by 30 in the other.</Prose></details>
<details><summary>Solution</summary><Prose>The three largest scores belong to models 2, 5 and 6. With gates 9/20, 6/20 and 5/20 the forecast is 4.5 − 6.6 + 3.5 = 1.4. With probabilities 9/30, 6/30 and 5/30 it is 3 − 4.4 + 2.333 = 0.933. The second answer is the first times 20/30, the total probability of the chosen models.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>2. Which weather model should speak louder?</H3>
<Prose>Use the gates that add up to 1 from question 1. How does the forecast change with each of the seven scores? Then switch to full probabilities and find the derivative for the score of model 3, which does not run.</Prose>
<details><summary>Solution</summary><Prose>With gates that add up to 1, the derivative is the gate times the distance from the forecast. Model 2 gives 0.45 × 8.6 = 3.87, model 5 gives 0.3 × (−23.4) = −7.02 and model 6 gives 0.25 × 12.6 = 3.15. The other four are 0, and the three values add up to 0. With full probabilities, model 3 has probability 3/30 and an answer that counts as 0, so its derivative is 0.1 × (0 − 0.933) = −0.093.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>3. Count the losses of capacity</H3>
<Prose>{"Six tokens each select experts "}<InlineMath>{"[0,1]"}</InlineMath>{". There are three experts and "}<InlineMath>{"k=2"}</InlineMath>{". Under "}<InlineMath>{"C=\\lceil cTk/E\\rceil"}</InlineMath>{", set "}<InlineMath>{"c=1"}</InlineMath>{", use token-order dispatch, and drop excess assignments without reweighting. How many assignments and entire token routes are lost?"}</Prose>
<details><summary>Solution</summary>
<Prose>{"Capacity is "}<InlineMath>{"\\lceil12/3\\rceil=4"}</InlineMath>{" per expert. Experts 0 and 1 each receive six assignments, so each drops two: four assignments total. The last two tokens lose both routes; two tokens therefore have zero MoE contribution. Expert 2 remains empty despite unused capacity. Every token still has its residual path. Raising capacity to six eliminates drops without changing the initial selected identities."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>4. Answers in the wrong inbox</H3>
<Prose>Four messages hold the numbers 3, 5, 2 and 7 and choose experts 1, 0, 1 and 0. Expert 0 doubles its input; expert 1 changes its sign. A program groups the messages by expert, runs expert 0 and then expert 1, and joins the two lists of answers. It writes them back in that order. What does each message receive, and what should it receive? Which extra list repairs the program?</Prose>
<details><summary>Solution</summary><Prose>Expert 0 handles messages 1 and 3 and answers 10 and 14. Expert 1 handles messages 0 and 2 and answers −3 and −2. The program writes 10, 14, −3, −2, but the messages should receive −3, 10, −2, 14. All four are wrong. Keep the list of message numbers in grouped order, 1, 3, 0, 2, and write each answer to the number beside it.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>5. Fit a layer into a small device</H3>
<Prose>A device can store 1,200,000 weights for one MoE layer and can do 180,000 multiply-adds per token in it. Both limits include the linear router. The experts are SwiGLU networks without biases, with <InlineMath>{"d=100"}</InlineMath> and <InlineMath>{"m=250"}</InlineMath>. How many experts fit, and how many can each token run? What changes if one further expert must run for every token?</Prose>
<details><summary>Solution</summary><Prose>One expert has 3 × 100 × 250 = 75,000 weights, and the router adds 100 per expert. Fifteen experts need 1,126,500 weights; sixteen would need 1,201,600, just too many. Each token can run two: 2 × 75,000 + 1,500 = 151,500 multiply-adds. With one expert that always runs, 14 routed experts still fit (14 × 75,100 + 75,000 = 1,126,400 weights), and each token can run only one of them besides the fixed one: 151,400 multiply-adds.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>6. Is this the French expert?</H3>
<Prose>A report calls expert 5 “the French expert”, because 70% of French tokens choose it. The appendix says that 68–72% of the tokens of every language choose it. Switching expert 5 off costs 9 points of accuracy on French, 8 on German and 9 on English. Switching expert 2 off costs 6 points on French and less than 1 on the others; 12% of French tokens choose it. Which expert has the better claim, and what would you still check?</Prose>
<details><summary>Solution</summary><Prose>Expert 2. Expert 5 is busy everywhere and matters about equally for all three languages, so it looks like a general expert. Expert 2 is chosen less often, but removing it hurts mainly French. Still check that the effect repeats on other French texts and with other training seeds, and that it concerns French itself and not, for example, one subject that appears mostly in the French texts.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>7. One constant for two tokens</H3>
<Prose>For two tokens, the logarithms of the summed exponentials are 3 and −1. You may add one constant to every score of both tokens. Which constant makes the mean z-loss smallest, and how small does it get? Do the chosen experts change?</Prose>
<details><summary>Solution</summary><Prose>Adding <InlineMath>{"c"}</InlineMath> moves the two values to 3 + c and −1 + c. Their squares have the smallest mean when the values are equally far from 0, so c = −1. The values become 2 and −2 and the mean z-loss falls from 5 to 4. It cannot reach 0 with one shared constant. The choices and shares stay the same.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>8. Two printouts of one balance loss</H3>
<Prose>Eight tokens each choose two of four experts. The experts receive 8, 4, 2 and 2 requests, and the mean probabilities are 0.4, 0.3, 0.2 and 0.1. One tool prints a balance loss that divides the counts by 16; another divides them by 8. What do they print? The router then moves 0.1 of mean probability from expert 0 to expert 3, and all choices stay the same. What does the first tool print now?</Prose>
<details><summary>Solution</summary><Prose>The first tool computes 4 × (0.5 × 0.4 + 0.25 × 0.3 + 0.125 × 0.2 + 0.125 × 0.1) = 1.25. The second prints twice that, 2.5, for the same router. After the move the first prints 1.25 − 4 × (0.5 − 0.125) × 0.1 = 1.1. The loss fell although the experts do exactly the same work as before.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>9. Correct a biased mixture</H3>
<Prose>{"Affinities are "}<InlineMath>{"[.4,.8,.7]"}</InlineMath>{", biases are "}<InlineMath>{"[.5,0,0]"}</InlineMath>{", and two experts are selected by affinity plus bias but weighted by normalized affinities without biases. Expert scalar outputs are "}<InlineMath>{"[3,-1,2]"}</InlineMath>{". Compute the correct output."}</Prose>
<details><summary>Solution</summary>
<Prose>{"Biased scores are "}<InlineMath>{"[.9,.8,.7]"}</InlineMath>{", selecting experts 0 and 1. Original selected affinities .4 and .8 normalize to "}<InlineMath>{"1/3,2/3"}</InlineMath>{". Output is "}<InlineMath>{"1/3\\cdot3+2/3\\cdot(-1)=1/3"}</InlineMath>{". Weighting by .9 and .8 instead would give "}<InlineMath>{"19/17"}</InlineMath>{", a different operator."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>10. A copied network after its first step</H3>
<Prose>Four experts are copies of one network and all return [2, −3]. A token chooses two of them, with full softmax probabilities 0.3 and 0.5. What does the layer return if it keeps those probabilities, and which single factor repairs it? Next, the gates are made to add up to 1, and a training step changes the answer of the second chosen expert to [2, −2]. Find the output, and how the sum of its coordinates changes with each of the two scores.</Prose>
<details><summary>Solution</summary><Prose>With the probabilities kept, the output is 0.8 × [2, −3] = [1.6, −2.4]; multiplying by 1.25 repairs it. The normalized gates are 0.375 and 0.625. After the step the output is [2, −2.375], whose coordinates add up to −0.375. The second expert’s own sum is 0, so its score has derivative 0.625 × 0.375 = 0.234. The first expert’s sum is −1, so its score has derivative 0.375 × (−0.625) = −0.234.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>11. Two users, one server</H3>
<Prose>A server writes text for Ana and Ben together. Their words are routed in the order Ana 0, Ben 0, Ana 1, Ben 1 and so on. Expert 0 has two places, given in that order. Ana’s words 1 and 3 ask for expert 0, and so does Ben’s word 0. Who gets a place? Ben then changes his word 0 so that it no longer asks for expert 0. What changes for Ana? Does any of Ana’s words depend on a later word of hers?</Prose>
<details><summary>Solution</summary><Prose>Ben’s word 0 and Ana’s word 1 get the two places; Ana’s word 3 is turned away. After Ben’s change, Ana’s words 1 and 3 both get a place, so the output at Ana’s word 3 changes although she changed nothing. None of her words depends on a later one, because places are given in order of time. The layer respects time order but still lets one user’s text affect another’s. Separate groups for each user, or enough places for all requests, would prevent that.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>12. Plan a meaningful comparison</H3>
<Prose>{"You can run two systems: one has twice the experts, the other doubles every expert's width. Design a comparison that would help choose a deployment, rather than producing a misleading “parameters versus accuracy” plot."}</Prose>
<details><summary>Solution</summary>
<Prose>{"Specify the same task/data roles, validation selection, training budget definition, activated branches and shared architecture. Report total parameters, active work, measured task quality and measured latency/throughput at representative batch/sequence shapes. Include memory and dispatch and communication costs, all planned seeds and configurations, numerical precision and backend versions. Distinguish training efficiency from inference efficiency; reserve an assessment set and avoid choosing the displayed configuration from its outcomes. There is no required winner."}</Prose>
</details>

<Prose>{"You are ready to move on when you can explain how one token reaches its experts and gets its answer back, distinguish router and expert derivatives, reason about capacity at the assignment level, and read both cost counts and measured results. Model-family names become useful shorthand only after those mechanisms are clear."}</Prose></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"12. References and another way to learn it"}</H2>
<ul><li>{""}<strong>{"The first sparse layer:"}</strong>{" "}<a href={"https://arxiv.org/html/1701.06538v1"}>{"Shazeer et al., Outrageously Large Neural Networks"}</a>{". Read §2 for noisy selected gates, §3 for expert batch and communication constraints, and §4/Appendix A for importance versus load. Its experiments are old; do not read them as advice on today’s hardware."}</li><li>{""}<strong>{"One selected expert:"}</strong>{" "}<a href={"https://arxiv.org/html/2101.03961v3"}>{"Switch Transformers"}</a>{". §2 connects top-1 probability weighting, capacity and training choices; §5 discusses parallel dimensions. Keep the gate-normalization convention visible when comparing it with this lesson's selected-normalized model."}</li><li>{""}<strong>{"Stability and transfer:"}</strong>{" "}<a href={"https://arxiv.org/html/2202.08906v2"}>{"ST-MoE"}</a>{". A useful deeper route through stability, precision, fine-tuning, routing design and empirical specialization. Its z-loss addresses a different quantity from load balance."}</li><li>{""}<strong>{"A concrete decoder architecture:"}</strong>{" "}<a href={"https://arxiv.org/html/2401.04088v1"}>{"Mixtral"}</a>{". The architecture and routing analysis give a compact example of sparse FFNs inside a shared Transformer; subject-specific expert labels need evidence."}</li><li>{""}<strong>{"Fine-grained and shared experts:"}</strong>{" "}<a href={"https://arxiv.org/html/2412.19437v2"}>{"DeepSeek-V3 Technical Report"}</a>{". Read §2.1.2 closely for affinity, selection bias, selected weights, sequence balance and node restrictions. Follow its exact version rather than replacing the formula with a generic softmax sketch."}</li><li>{""}<strong>{"A different selection direction:"}</strong>{" "}<a href={"https://research.google/blog/mixture-of-experts-with-expert-choice-routing/"}>{"Expert Choice article by its authors"}</a>{". The row-versus-column visual makes assignment constraints easier to see. Treat its performance results as measurements of its reported experiments."}</li><li>{""}<strong>{"Reuse existing weights:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2212.05055"}>{"Sparse Upcycling"}</a>{". §§2–3 explain copying FFNs and adding routing; the transition has its own training choices. Useful after understanding the equality test in §9."}</li><li>{""}<strong>{"A less obvious deployment application:"}</strong>{" "}<a href={"https://research.google/blog/learning-to-route-by-task-for-efficient-inference/"}>{"Task-level routing for translation"}</a>{". Its training-versus-extracted-subnetwork diagrams explain why choosing routes per task can alter serving requirements."}</li><li>{""}<strong>{"From equations to kernels:"}</strong>{" "}<a href={"https://proceedings.mlsys.org/paper_files/paper/2023/file/5a54f79333768effe7e8927bcccffe40-Paper-mlsys2023.pdf"}>{"MegaBlocks paper"}</a>{" and "}<a href={"https://github.com/databricks/megablocks"}>{"official implementation"}</a>{". Read after the gather/scatter and capacity example. Kernel capabilities and recommendations depend on version and hardware."}</li><li>{""}<strong>{"Lecture/video route:"}</strong>{" "}<a href={"https://cs336.stanford.edu/spring2025/#schedule"}>{"Stanford CS336, 2025 MoE lecture materials"}</a>{" and the official course's "}<a href={"https://www.youtube.com/watch?list=PLoROMvodv4rMqXOcazWaTUHhq-yembLCV&v=JuoVZkPBiKk"}>{"2026 recordings playlist"}</a>{". The 2026 schedule places attention alternatives and MoE in lecture 4. This route expects prior Transformer and mathematical fluency."}</li></ul>

<Prose>{"The next topic in this module is "}<a href={"/learn/path/full-curriculum/interleaved-cross-attention-architectures?module=deep-learning-fundamentals"}>{"Interleaved / Cross-Attention Architectures"}</a>{". It asks where information is read from and how different streams connect. Here, the router chose which transformation to apply; next, the architecture chooses how representations meet."}</Prose></section>
</div> };
export default lesson;
