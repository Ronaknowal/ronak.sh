// Recurrent attention: one read, its place in a decoder, and trained spelling models.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { AttentionProgram, AttentionLearningCurves, AttentionWorkedAlignment } from '../../components/lesson-labs/RecurrentAttentionLabs.jsx';
import { AttentionTable, AttentionInformationDrawing, AttentionMemoryDrawing, AttentionLookupDrawing, AttentionDotDrawing, AttentionAdditiveDrawing, AttentionGeneralDrawing, AttentionScheduleDrawing, AttentionTensorDrawing, AttentionTrainingDrawing, AttentionOutputDrawing, AttentionGroupingDrawing, AttentionAmbiguityDrawing, AttentionLocationDrawing, AttentionCoverageDrawing, AttentionPyramidDrawing, AttentionCacheDrawing, AttentionMonotonicLattice } from '../../components/lesson-labs/RecurrentAttentionDrawings.jsx';
import { AttentionQueryLab, AttentionKeyLab, AttentionSharesFigure, AttentionValueLab, AttentionMaskLab, AttentionValidityLab, AttentionLearningFigure, AttentionQueryStepLab, AttentionCancellationFlow, AttentionWindowFlow, AttentionWindowScoreFlow, AttentionCopyFlowLab, AttentionMonotonicFlow, AttentionTemperatureFlow, AttentionFittedSourceLab, AttentionFittedTraceLab, AttentionFittedCoordinateLab, AttentionFittedPrefixLab, AttentionFittedCapLab, AttentionFittedPaddingLab } from '../../components/lesson-labs/RecurrentAttentionFlowLabs.jsx';
export default {
  title: 'Attention Mechanism (Bahdanau, Luong)',
  readTime: '~65 min read + 90 min experiments and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neural-lesson attention-lesson lesson-flow"><LessonIntro prerequisites="Recurrent state updates, encoder–decoder generation and cross-entropy. Queries, vector reads, shapes and masks are introduced here." sections={[["1-the-problem-one-summary-has-to-serve-every-future-question","1. The problem: one summary has to serve every future question"],["2-build-one-read-before-building-the-whole-network","2. Build one read before building the whole network"],["3-bahdanau-and-luong-distinguish-the-score-from-the-schedule","3. Bahdanau and Luong: distinguish the score from the schedule"],["4-put-the-read-into-tensors-and-code","4. Put the read into tensors and code"],["5-learn-which-read-helps-the-output","5. Learn which read helps the output"],["6-does-revisiting-memory-help-on-real-spellings","6. Does revisiting memory help on real spellings?"],["7-connect-a-real-read-to-a-generated-character","7. Connect a real read to a generated character"],["implement-the-read-then-compose-it-into-ordinary-training","Implement the read, then compose it into ordinary training"],["8-deeper-branches-other-reads-and-other-tasks","8. Deeper branches: other reads and other tasks"],["9-practice-calculate-diagnose-and-transfer","9. Practice: calculate, diagnose and transfer"],["10-continue-the-route-and-choose-another-explanation","10. Continue the route and choose another explanation"]]}>Let each output read the input it needs. Follow one memory read by hand, build it from scratch, and look inside trained spelling models.</LessonIntro>
<Prose>{"Imagine changing "}<code>{"walk"}</code>{" into its past tense, "}<code>{"walked"}</code>{", one character at a time. While writing "}<code>{"wal"}</code>{", you need the spelling. After "}<code>{"walk"}</code>{", you need to decide what ending belongs to the requested form. The useful part of the input changes as the answer grows."}</Prose>

<Prose>{"The "}<a href={"/learn/path/full-curriculum/sequence-to-sequence-encoder-decoder?module=deep-learning-fundamentals"}>{"previous encoder–decoder lesson"}</a>{" gave the writer a summary of the input. That can work. But it asks one fixed-size representation to carry everything that any later output might need. What if the writer could return to its reading notes instead?"}</Prose>

<Prose>{""}<strong>{"Attention makes that return possible."}</strong>{" At each output step, the model compares its current need with saved input representations, assigns each a share of the read, and combines the information using those shares. It can read differently when its next task changes. We will build that operation before naming its architectural variants."}</Prose>

<Prose opening="route">{""}<strong>{"First pass:"}</strong>{" follow sections 1–2 to understand one read, section 3 to place it inside a decoder, and section 4 to implement it. In section 5, read the direction-of-learning explanation before the optional derivative. Then inspect the real spelling experiment and its alignment in sections 6–7; run the saved model before a full training run. Exercises 1–5 test that route. The scorer diagnosis and section 8 are deeper branches to return to for local windows, copying, speech and efficiency."}</Prose>

<H2>{"1. The problem: one summary has to serve every future question"}</H2>

<Prose>Can the writer return to information it read earlier? Compare the two source-to-writer routes before following the arithmetic.</Prose>
<AttentionInformationDrawing attentive={false} />
<AttentionInformationDrawing />

<Prose>{"A reader and a writer have different jobs. The "}<strong>{"encoder"}</strong>{" reads the source. Its state after each token is a vector: a list of learned numerical features summarizing what it has seen. The "}<strong>{"decoder"}</strong>{" writes the answer. Its own changing state reflects the output prefix and the information it has received so far."}</Prose>

<Prose>{"With a fixed-context encoder–decoder, information from the source reaches the writer through the final encoder state. A later output cannot directly request an earlier encoder state that was discarded. Attention changes this wiring: save the intermediate states, and let each writing step read a mixture of them."}</Prose>



<Prose>{"Consider two moments in our example. With output prefix "}<code>{"wal"}</code>{", source information about the next letter can help produce "}<code>{"k"}</code>{". With prefix "}<code>{"walk"}</code>{", information about the requested tense can help produce "}<code>{"e"}</code>{". These are useful behaviors we want the network to learn, not handwritten rules telling it which position to select. Training supplies correct output strings, not a manually assigned attention location for each character."}</Prose>

<H3>{"What exactly do we keep?"}</H3>

<Prose>What is a saved state, and what is the whole memory? Call a position’s feature vector hⱼ, with j naming that source position; memory H stacks one vector per position. This drawing keeps walk’s six real source rows and the experiment’s width of 64, showing only eight columns in the memory cutaway.</Prose>
<AttentionMemoryDrawing />

<Prose>{"For the measured example later, switch from walk’s six-token source to the nine-token source "}<code>{"<past> lactate <eos>"}</code>{". The word is less familiar, but the operation is the same: turn a requested spelling into "}<code>{"lactated"}</code>{". EOS means “end of sequence.” Number the source positions from 0. Save the encoder state at each position and call it "}<InlineMath>{"h_j"}</InlineMath>{", where "}<InlineMath>{"j"}</InlineMath>{" is that position."}</Prose>

<AttentionTable cards={16} caption="The nine stored positions for the past form of lactate" headers={['Position', 'Token', 'Memory']} rows={['<past>', 'l', 'a', 'c', 't', 'a', 't', 'e', '<eos>'].map((token, index) => [index, <code>{token}</code>, <InlineMath>{`h_${index}`}</InlineMath>])} />

<Prose>{"The two "}<code>{"a"}</code>{" positions have different notes. A forward recurrent encoder has read a different prefix by the time it reaches the second one. A saved vector is therefore more than a character ID; it may carry information about earlier characters as well."}</Prose>



<Prose>{"We keep both paths: final-state initialization and repeated reads. Attention does not recover information the encoder never represented, and mixing memories can itself lose distinctions. Its benefit is access to several saved representations through shorter, selectable paths."}</Prose>

<Prose>{"A "}<strong>{"bidirectional"}</strong>{" encoder also reads backward, so each saved position can contain information from both sides. Bahdanau's translation system did this; our small experiment uses a forward encoder to keep the preceding lesson's source representation dimensions. Bidirectionality and the rule for reading memory are separate design choices. "}<a href={"https://arxiv.org/pdf/1409.0473"}>{"Bahdanau et al., section 3 and appendix A"}</a>{""}</Prose>

<H2>{"2. Build one read before building the whole network"}</H2>

<Prose>{"First separate finding information from returning it. A weather log might store a time beside each temperature. To ask for the temperature at 14:00, compare your requested time with the saved times, then return the associated temperature. The thing you compare is not the thing you return."}</Prose>

<AttentionLookupDrawing />

<Prose>{"This gives us three names with distinct jobs:"}</Prose>

<ul><li>{"The "}<strong>{"query"}</strong>{" is what we are asking for: the requested time in that lookup, or the decoder's current need in our network."}</li><li>{"A "}<strong>{"key"}</strong>{" is what we compare with the query: a stored time, or a learned description of a source position."}</li><li>{"A "}<strong>{"value"}</strong>{" is what we read back: a temperature, or that position's feature vector."}</li></ul>

<Prose>{"An exact lookup gives one entry weight 1 and all others weight 0. An ordinary average gives every entry the same share. Attention allows the query to determine the shares. Softmax attention with finite scores gives every unmasked entry a positive share mathematically; floating-point underflow can round tiny shares to zero. “Pay attention” does not necessarily mean select just one entry."}</Prose>

<H3>{"Why read a mixture?"}</H3>

<Prose>{"If a winner-takes-all rule chooses A, a tiny score change that leaves A the winner changes nothing about the returned value. That discrete choice is hard to train through using ordinary derivatives. A smooth mixture can shift a little toward B as B's score rises. Output loss can then tell the scoring system whether that shift helped. Section 5 follows that learning signal. Hard selection and sparse reads are possible alternatives, but they need their own mechanisms."}</Prose>

<Prose>{"Our network uses numerical vectors rather than literal times. The decoder state supplies a query "}<InlineMath>{"q"}</InlineMath>{". Encoder features supply keys "}<InlineMath>{"k_j"}</InlineMath>{" for comparison and values "}<InlineMath>{"v_j"}</InlineMath>{" for the returned information. These are "}<strong>{"roles"}</strong>{"; basic recurrent attention often uses the same encoder vector as a value and as the input to a key projection. There need not be separate key and value storage."}</Prose>

<H3>{"Score: how well does each key match this query?"}</H3>

<Prose>For arithmetic we can do by hand, label three memory rows A, B and C and give each key two coordinates. The query q = (1, 0) and the three keys live on the same plane. The thick arrow with an open ring is the query; the dots end the keys. The coordinates were chosen for easy arithmetic and have no linguistic meaning. Turn the query and watch the three scores.</Prose>
<AttentionQueryLab />

<Prose>The table lists the starting numbers used in the rest of this section. Each lab starts from them and changes only its own picture.</Prose>

<AttentionTable cards={22} caption="Three keys, their values and their scores" headers={[<>{"Memory"}</>,<>{"Key "}<InlineMath>{"k_j"}</InlineMath>{""}</>,<>{"Value "}<InlineMath>{"v_j"}</InlineMath>{""}</>,<>{"Score "}<InlineMath>{"q^\\top k_j"}</InlineMath>{", for "}<InlineMath>{"q=(1,0)"}</InlineMath>{""}</>]} rows={[[<>{"A"}</>,<>{"(1,0)"}</>,<>{"(2,0)"}</>,<>{"1"}</>],[<>{"B"}</>,<>{"(0,1)"}</>,<>{"(0,2)"}</>,<>{"0"}</>],[<>{"C"}</>,<>{"(−1,0)"}</>,<>{"(−1,1)"}</>,<>{"−1"}</>]]} />

<AttentionDotDrawing />

<Prose>{"The dot product multiplies corresponding coordinates and adds them. Query "}<InlineMath>{"(1,0)"}</InlineMath>{" reads the first coordinate of each key: A points with it, B contributes zero, and C points against it. For B, "}<InlineMath>{"1\\cdot0+0\\cdot1=0"}</InlineMath>{". A larger score will get a larger share. Scores can be negative; they are not probabilities. Dot products depend on vector length as well as direction."}</Prose>

<Prose>Once a query has been compared with fixed keys, change just one key. Its score changes, but the value it returns does not.</Prose>
<AttentionKeyLab />

<H3>{"Normalize: turn three scores into shares of one read"}</H3>

<Prose>How can three unrestricted scores become shares of one read? Turn them into positive masses, then divide all three by the same total. Name each resulting source share α, the alpha label in the drawing.</Prose>
<AttentionSharesFigure />

<Prose>{"We want nonnegative shares that add to 1. Exponentiating turns each score into a positive number; dividing each by their total gives those shares. For numerical stability, first subtract the largest score. The scores "}<InlineMath>{"(1,0,-1)"}</InlineMath>{" become "}<InlineMath>{"(0,-1,-2)"}</InlineMath>{", their exponentials are approximately "}<InlineMath>{"(1,0.367879,0.135335)"}</InlineMath>{", and the total is 1.503215."}</Prose>



<Prose>{"A's share is "}<InlineMath>{"1/1.503215"}</InlineMath>{", about 0.665241. The complete operation is "}<strong>{"softmax"}</strong>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"\\alpha_j=\\frac{\\exp(e_j-\\max_i e_i)}{\\sum_i\\exp(e_i-\\max_i e_i)},\\qquad\n\\alpha=(0.665241,\\ 0.244728,\\ 0.090031)."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"e_j"}</InlineMath>{" is a score, "}<InlineMath>{"\\alpha_j"}</InlineMath>{" its share, and "}<InlineMath>{"i"}</InlineMath>{" runs over every allowed memory. Subtracting the same maximum cancels between numerator and denominator, so it does not change the answer. Raising B's score changes A and C's shares too: they compete for the same total."}</Prose>

<H3>{"Read: multiply each value by its share, then add"}</H3>

<Prose>What does the read return? Scale each value by its share and add the arrows head to tail. Arrow 1 belongs to A, arrow 2 to B and arrow 3 to C; an arrow too short to number is still added. They end at the violet diamond, the returned vector called the context c. The dotted triangle joins the three values. Change one value below; the query and keys stay fixed.</Prose>
<AttentionValueLab />

<Prose>{"For the first coordinate, A contributes "}<InlineMath>{"0.665241\\times2"}</InlineMath>{", B contributes zero, and C contributes "}<InlineMath>{"0.090031\\times(-1)"}</InlineMath>{". For the second coordinate, B and C contribute. The same three shares apply to both coordinates:"}</Prose>

<div className="neural-equation"><MathBlock>{"c=\\sum_j\\alpha_jv_j\n=0.665241(2,0)+0.244728(0,2)+0.090031(-1,1)\n=(1.240451,\\ 0.579488)."}</MathBlock></div>

<Prose>On the value plane above, the diamond is pulled toward the values with greater shares; it lies inside their triangle because the shares are nonnegative and sum to 1. The contribution table is the same calculation coordinate by coordinate.</Prose>



<Prose>{"We have completed a read: "}<strong>{"query → scores against keys → shared normalization → mixture of values"}</strong>{". It returns information, not yet a character. An output layer will combine that information with the decoder state to choose a character in section 3."}</Prose>



<H2>{"3. Bahdanau and Luong: distinguish the score from the schedule"}</H2>

<Prose>{"A read alone cannot write "}<code>{"walked"}</code>{". It must sit inside a loop: the writer forms a question, reads source information, combines it with what has already been written, and produces a distribution over the next character. The chosen character becomes an input to the following step. The source notes stay fixed while the writer's state changes."}</Prose>

<Prose>{"There are two decisions inside that loop. "}<strong>{"How do we compare a question with a memory?"}</strong>{" That is the scorer. "}<strong>{"Do we read before or after updating the writer?"}</strong>{" That is the schedule. Bahdanau and Luong are historical names associated with particular choices; keeping these two questions separate makes the implementations easier to follow."}</Prose>

<H3>{"Additive scoring"}</H3>

<Prose>How can a question and a memory be compared after learning different feature systems? In the next drawing, learned maps Wq and Wh first transform the query q and memory hA into the same comparison width. Add the two transformed lists, bend each coordinate through tanh, then let a learned scoring row va combine them into one score.</Prose>
<AttentionAdditiveDrawing />

<Prose>{"The query and the stored memory may use different feature systems. A decoder might have 96 coordinates while the encoder has 192. We cannot directly compare unequal lists with a dot product. A learned projection turns each into a shared comparison space, rather like giving two measurements a compatible set of features."}</Prose>



<Prose>In this two-coordinate example, q = (1, 0) maps to (.5, −.5), and hA = (1, 0) maps to (1, .5). Their sum (1.5, 0) bends to (tanh(1.5), 0); the learned row (2, −1) gives score 1.810297. The trained model later compares 32 coordinates instead of two. The memory itself is still the returned value. Repeat the same learned maps at every source position.</Prose>

<Prose>{"An additive score first projects the query and memory into a shared feature width "}<InlineMath>{"d_a"}</InlineMath>{", combines them, applies a nonlinearity, and reduces the result to one number:"}</Prose>

<div className="neural-equation"><MathBlock>{"e_{tj}=v_a^\\top\\tanh(W_q q_t+W_h h_j)."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"W_q"}</InlineMath>{" has shape "}<InlineMath>{"d_a\\times d_s"}</InlineMath>{", "}<InlineMath>{"W_h"}</InlineMath>{" has shape "}<InlineMath>{"d_a\\times d_h"}</InlineMath>{", and "}<InlineMath>{"v_a"}</InlineMath>{" has "}<InlineMath>{"d_a"}</InlineMath>{" entries. Decoder width "}<InlineMath>{"d_s"}</InlineMath>{" and encoder width "}<InlineMath>{"d_h"}</InlineMath>{" can differ. We omit biases in this scoring layer; adding a bias inside the nonlinearity is another valid choice."}</Prose>

<Prose>{"Read the formula from the inside out. "}<InlineMath>{"W_q q_t"}</InlineMath>{" describes the current need; "}<InlineMath>{"W_h h_j"}</InlineMath>{" describes one saved position. Their sum is a comparison feature vector, not an attention weight. Applying "}<InlineMath>{"\\tanh"}</InlineMath>{" bends this combination so the effect of a memory can depend on the current query. Finally "}<InlineMath>{"v_a"}</InlineMath>{" combines the comparison features into one scalar score. Repeat the same scorer for every source position, then use the softmax and weighted read from section 2."}</Prose>

<Prose>{"The word “additive” refers to adding the projected query and memory before the nonlinearity. It does not mean adding the final attention probabilities."}</Prose>

<Prose>{"Writing "}<InlineMath>{"W[q;h]"}</InlineMath>{" inside the same "}<InlineMath>{"\\tanh"}</InlineMath>{" is equivalent: split the columns of "}<InlineMath>{"W"}</InlineMath>{" into "}<InlineMath>{"W_q"}</InlineMath>{" and "}<InlineMath>{"W_h"}</InlineMath>{". Concatenation itself does not make this version more expressive. The nonlinear concat score is explicitly shown in "}<a href={"https://arxiv.org/pdf/1508.04025v5"}>{"Luong et al.'s revised arXiv version, section 3.1"}</a>{"."}</Prose>

<H3>{"Dot and general scoring"}</H3>

<Prose>Could we transform just the memory, then compare it with the query? In this example a learned map turns three memory coordinates into two for the comparison. The value that comes back still has all three.</Prose>
<AttentionGeneralDrawing />

<Prose>{"With equal query and memory widths, use"}</Prose>

<div className="neural-equation"><MathBlock>{"e_{tj}=q_t^\\top h_j\n\\quad\\text{(dot)}."}</MathBlock></div>

<Prose>{"To compare different widths, or learn a transformation before comparison, use"}</Prose>

<div className="neural-equation"><MathBlock>{"e_{tj}=q_t^\\top W_h h_j\n\\quad\\text{(general)}."}</MathBlock></div>

<Prose>{"For general scoring, "}<InlineMath>{"W_h"}</InlineMath>{" has shape "}<InlineMath>{"d_s\\times d_h"}</InlineMath>{". A layer mapping a 192-coordinate memory to a 96-coordinate query space is "}<strong>{"general attention"}</strong>{", even if its last operation is a dot product."}</Prose>

<Prose>{"The parameter comparison depends on dimensions. Without biases, "}<InlineMath>{"d_s=96,d_h=192,d_a=64"}</InlineMath>{" gives 18,496 parameters for additive scoring and 18,432 for general scoring. That is a difference of 64, not a factor of three. Dot scoring adds none when dimensions already match. This count excludes the encoder, decoder and output layers."}</Prose>

<H3>{"Two valid decoder timelines"}</H3>


<Prose>Where does the read sit in one writing step? Name the old decoder state sₜ₋₁ and the new state sₜ. E(yₜ₋₁) is the previous output token’s embedding; at the first step that token is BOS. Both circuits use that token and old state, but differ in which state asks the question.</Prose>
<AttentionScheduleDrawing />
<AttentionScheduleDrawing kind="general" />

<Prose>{"Suppose the already written prefix is "}<code>{"wal"}</code>{". A recurrent state already exists for the preceding step. We also know the most recent output character, "}<code>{"l"}</code>{". To write "}<code>{"k"}</code>{", we can either read using that existing state and then update it with "}<code>{"l"}</code>{" and the read, or first update with "}<code>{"l"}</code>{" and then use the new state to read. Both orders are executable. Asking for the new state before calculating the read, while also requiring that read to calculate the new state, would create a circular dependency."}</Prose>



<Prose>{""}<strong>{"Bahdanau-style order:"}</strong>{""}</Prose>

<ol start={1}><li>{"Query the source using "}<InlineMath>{"s_{t-1}"}</InlineMath>{"."}</li><li>{"Compute weights and context "}<InlineMath>{"c_t"}</InlineMath>{"."}</li><li>{"Update the recurrent state using the previous token and that context:"}</li></ol>

<Prose>{"   "}<InlineMath>{"s_t=\\operatorname{GRU}([E(y_{t-1});c_t],s_{t-1})"}</InlineMath>{"."}</Prose>

<ol start={4}><li>{"Use the new state and context to predict "}<InlineMath>{"y_t"}</InlineMath>{"."}</li></ol>

<Prose>{""}<strong>{"Luong-style order:"}</strong>{""}</Prose>

<ol start={1}><li>{"Update the recurrent state from the previous token:"}</li></ol>

<Prose>{"   "}<InlineMath>{"s_t=\\operatorname{GRU}(E(y_{t-1}),s_{t-1})"}</InlineMath>{"."}</Prose>

<ol start={2}><li>{"Query the source using this new state."}</li><li>{"Combine the state and returned context into an attentional vector:"}</li></ol>

<Prose>{"   "}<InlineMath>{"\\tilde s_t=\\tanh(W_c[s_t;c_t]+b_c)"}</InlineMath>{"."}</Prose>

<ol start={4}><li>{"Apply an output layer and softmax to predict "}<InlineMath>{"y_t"}</InlineMath>{"."}</li></ol>



<Prose>{"Our teaching model uses the same form of attentional output projection in both orders. It uses native GRU cells, not the papers' complete networks: the Bahdanau decoder had a different output network, and Luong's experiments used stacked LSTMs. These simplifications keep the mechanism visible; the program does not reproduce either paper."}</Prose>

<H3>{"Input feeding remembers earlier reads"}</H3>

<Prose>Can the next update remember the last combined read directly? Add a next-step wire carrying the combined vector alongside the previous token.</Prose>
<AttentionScheduleDrawing kind="general" feeding />

<Prose>{"A Luong decoder can feed "}<InlineMath>{"\\tilde s_{t-1}"}</InlineMath>{" alongside the previous token at the next step:"}</Prose>

<div className="neural-equation"><MathBlock>{"s_t=\\operatorname{GRU}([E(y_{t-1});\\tilde s_{t-1}],s_{t-1})."}</MathBlock></div>

<Prose>{"Initialize the fed vector to zero. This is an extra connection from the previous "}<strong>{"attentional vector"}</strong>{", not a replacement for the token embedding or a second pass through the source. It gives the state direct access to information from earlier attention decisions. It does not guarantee that each source position is covered once."}</Prose>

<Prose>{"The full program supports this connection as a separate extension. The trained models in section 6 leave it off; switching it on widens the decoder input, so the model must be trained again."}</Prose>

<H3>{"Deeper scorer diagnosis: when the question cancels out"}</H3>

<Prose>{"This branch explains why the nonlinearity matters. You can continue to section 4 after understanding one complete decoder step, then return to this counterexample."}</Prose>

<Prose>Does changing the question actually change the read? Keep scalar keys −.7, .1 and 1.3 fixed. The straight rule scores each key as 2q + k; the bent rule scores it as tanh(2q + k). Each rule answers two questions: q = 0, and the second question you choose. Compare the two straight-rule rows, then the two bent-rule rows.</Prose>
<AttentionCancellationFlow />

<Prose>{"Suppose someone tries to learn the score with a linear layer on the concatenated query and key:"}</Prose>

<div className="neural-equation"><MathBlock>{"e_j=a^\\top q+b^\\top k_j."}</MathBlock></div>

<Prose>{"The first term is the same for every memory. Softmax cancels it:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\exp(a^\\top q+b^\\top k_j)}\n{\\sum_i\\exp(a^\\top q+b^\\top k_i)}\n=\\frac{\\exp(b^\\top k_j)}{\\sum_i\\exp(b^\\top k_i)}."}</MathBlock></div>

<Prose>{"The weights no longer depend on the question. The code can run, gradients can exist elsewhere, and the model can appear to “have attention,” yet this scoring rule cannot change its read according to the query. A nonlinear interaction or a query–key product repairs this particular limitation. This is why the details inside a small scoring formula matter."}</Prose>



<H2>{"4. Put the read into tensors and code"}</H2>

<Prose>{"We have followed one example and one output step. Batching just lays several examples side by side in rectangular arrays; it does not change the meaning of query, memory or read. The bookkeeping matters because an array may contain storage cells that are not real source positions."}</Prose>

<Prose>In tensor code, N and B both name batch size. Source positions, feature coordinates and vocabulary entries are different axes; keep their rectangles separate.</Prose>
<AttentionTensorDrawing />

<Prose>{"Suppose a batch has "}<InlineMath>{"B"}</InlineMath>{" examples, padded source width "}<InlineMath>{"S"}</InlineMath>{", padded target width "}<InlineMath>{"T"}</InlineMath>{", memory width "}<InlineMath>{"d_h"}</InlineMath>{", and decoder width "}<InlineMath>{"d_s"}</InlineMath>{"."}</Prose>

<AttentionTable cards={40} caption="Every array in one padded batch" headers={[<>{"Object"}</>,<>{"Shape"}</>,<>{"Meaning"}</>]} rows={[[<>{"Source IDs"}</>,<>{""}<InlineMath>{"B\\times S"}</InlineMath>{""}</>,<>{"Embedding addresses, including request and source EOS"}</>],[<>{"Source lengths"}</>,<>{""}<InlineMath>{"B"}</InlineMath>{""}</>,<>{"Number of actual tokens in each source"}</>],[<>{"Encoder memory"}</>,<>{""}<InlineMath>{"B\\times S\\times d_h"}</InlineMath>{""}</>,<>{"One feature vector per stored source position"}</>],[<>{"One query"}</>,<>{""}<InlineMath>{"B\\times d_s"}</InlineMath>{""}</>,<>{"One current question per example"}</>],[<>{"One attention row"}</>,<>{""}<InlineMath>{"B\\times S"}</InlineMath>{""}</>,<>{"Distribution over valid source positions"}</>],[<>{"One context"}</>,<>{""}<InlineMath>{"B\\times d_h"}</InlineMath>{""}</>,<>{"Weighted memory read"}</>],[<>{"All attention rows"}</>,<>{""}<InlineMath>{"B\\times T\\times S"}</InlineMath>{""}</>,<>{"One source distribution per decoder step"}</>],[<>{"Output logits"}</>,<>{""}<InlineMath>{"B\\times T\\times V"}</InlineMath>{""}</>,<>{"Scores over output vocabulary, not source positions"}</>]]} />

<Prose>{"Attention and output softmax normalize over different things. A model can put 99% attention on one source position while being uncertain among several output characters."}</Prose>

<H3>{"Source padding, target padding and output constraints do different jobs"}</H3>

<Prose>{"A short source is padded to share a rectangular batch with longer sources. PAD is storage, not another observation. Set invalid source scores to "}<InlineMath>{"-\\infty"}</InlineMath>{" "}<strong>{"before"}</strong>{" softmax. The remaining valid positions receive the full probability mass."}</Prose>

<Prose>Can a storage-only zero change a real read? Keep two observed values fixed, and let the PAD slot enter or leave the score competition.</Prose>
<AttentionMaskLab />

<Prose>{"Imagine two real memories with equal scores and scalar values 2 and 4. Their read is "}<InlineMath>{"(2+4)/2=3"}</InlineMath>{". Add a padding slot with score 0 and value 0, but forget the mask: all three scores are still equal, so the read becomes "}<InlineMath>{"(2+4+0)/3=2"}</InlineMath>{". Nothing about the real observations changed. Their shares shrank because storage entered the competition."}</Prose>



<Prose>{"Setting padded values to zero while leaving their scores valid is insufficient. A zero-valued memory can still steal probability mass and shrink the context. In a bidirectional encoder, processing padding can also change actual backward states; an attention mask cannot undo that earlier contamination. Our program packs actual source lengths before running the encoder, then also masks the attention read."}</Prose>

<Prose>Apply that same rule to our A/B/C read. An excluded donor has zero share; changing its key or value afterward cannot affect this read.</Prose>
<AttentionValidityLab />

<Prose>{"Each source here includes a request token and EOS, so there is always a valid memory position. A general-purpose reader must reject or explicitly handle an all-masked row: ordinary softmax on all "}<InlineMath>{"-\\infty"}</InlineMath>{" values is undefined."}</Prose>

<Prose>Where does the desired answer enter training? Its shifted prefix supplies previous tokens; the next desired token meets the output only at the loss.</Prose>
<AttentionTrainingDrawing />

<Prose>{"Target padding has a separate role. For the reference "}<code>{"cared<EOS>"}</code>{", teacher-forced decoder inputs are "}<code>{"<BOS>cared"}</code>{". Cross-entropy scores each next target, ignores padded target cells, and averages over the remaining target tokens. Source EOS is a memory; target EOS is a predicted stopping decision. BOS and request tokens are not valid generated outputs in this task."}</Prose>



<Prose>{"A source edit invalidates its cache. A decoder-prefix edit can reuse source memory but must recompute the affected decoder suffix. Renaming a display label changes neither."}</Prose>

<H3>{"Implement exactly that read"}</H3>

<Prose>{"This small NumPy program implements one dot-product read. "}<code>{"keys"}</code>{" has one row per source position; "}<code>{"values"}</code>{" may have a different feature width. The validity mask says which rows contain actual source data. The function expects finite arrays whose dimensions fit together. The explicit all-masked check protects the one undefined case in the normalization."}</Prose>

<CodeBlock language={"python"} filename="attention-read.py">{"import numpy as np\n\ndef attention_read(query, keys, values, valid):\n    if not np.any(valid):\n        raise ValueError(\"At least one source position must be valid\")\n    scores = keys @ query\n    scores = np.where(valid, scores, -np.inf)\n    masses = np.exp(scores - np.max(scores))\n    weights = masses / masses.sum()\n    return weights, weights @ values\n\nkeys = np.array([[1., 0.], [0., 1.], [-1., 0.]])\nvalues = np.array([[2., 0.], [0., 2.], [-1., 1.]])\nweights, context = attention_read(\n    np.array([1., 0.]), keys, values, np.array([True, True, True])\n)\nprint(np.round(weights, 6), np.round(context, 6))"}</CodeBlock>

<Prose>{"The output is "}<code>{"[0.665241 0.244728 0.090031] [1.240451 0.579488]"}</code>{", matching section 2. "}<code>{"keys @ query"}</code>{" computes all scores; "}<code>{"weights @ values"}</code>{" computes all context coordinates. Everything between them normalizes only allowed memories. The implementation uses vectorized matrix operations and stores one score row; it does not construct a source-by-source matrix for this one-query operation."}</Prose>

<Prose>{"The library route uses the same operations on tensors: a matrix product for scores, "}<code>{"masked_fill"}</code>{" before "}<code>{".softmax"}</code>{", and a weighted matrix product for the read. PyTorch then differentiates those operations as part of a custom "}<code>{"nn.Module"}</code>{". Section 6 gives the complete trainable model, and the full NumPy version follows section 7. A library multi-head layer changes the architecture, so simply importing it would not reproduce this recurrent decoder."}</Prose>

<H2>{"5. Learn which read helps the output"}</H2>

<Prose>How can output feedback teach a source read? For this question only, use the two context coordinates as two class scores and ask for class 2; the target enters the loss, not memory.</Prose>
<AttentionOutputDrawing />

<Prose>{"Training does not ordinarily come with labels saying which input position to look at. It comes with desired outputs. If a different read would lower the output loss, gradients adjust the encoder, scoring parameters and decoder."}</Prose>

<Prose>{"Think of each source value as proposing information to add to the current mixture. If giving B a little more share would make the desired output more likely, training should raise B's relative score. If the same change would hurt, it should lower it. The feedback depends on what B contains, not just on whether B already has a large weight."}</Prose>

<Prose>The identity head copies the two context coordinates into class scores. Normalizing them over classes, rather than source positions, gives:</Prose>

<div className="neural-equation"><MathBlock>{"p=\\operatorname{softmax}(c)=(0.659477,\\ 0.340523),\\qquad\nL=-\\log p_2=1.077272."}</MathBlock></div>

<Prose>{"The first coordinate currently wins, although we want the second class. A's value "}<InlineMath>{"(2,0)"}</InlineMath>{" favors the first class, so putting more weight there would hurt. B's "}<InlineMath>{"(0,2)"}</InlineMath>{" favors the second; C's "}<InlineMath>{"(-1,1)"}</InlineMath>{" also favors it. Moving share away from A toward B or C therefore moves the output in a useful direction. That is the intuition the derivative below will make precise."}</Prose>



<H3>{"Deeper calculation: follow one gradient all the way back"}</H3>

<Prose>Where does the backward signal go? Name the context’s loss derivative g. Orange dashed arrows carry this credit from the class decision to the context, then to each source score e and the query q that created those scores.</Prose>
<AttentionLearningFigure />

<Prose>{"The sign argument above is enough to follow the training story on a first pass. For implementing or checking the backward pass, this derivation supplies the exact quantities."}</Prose>

<Prose>{"For softmax cross-entropy, the derivative with respect to these logits is"}</Prose>

<div className="neural-equation"><MathBlock>{"g=\\frac{\\partial L}{\\partial c}=p-(0,1)\n=(0.659477,-0.659477)."}</MathBlock></div>

<Prose>{"We want less first-coordinate support and more second-coordinate support. How should a source score change?"}</Prose>

<Prose>The drawing “Credit to the returned values” follows another learnable path: each value receives the context credit scaled by its current share. Holding shares fixed, changing a value changes the context linearly. Thus ∂L/∂vⱼ = αⱼg. The path in “Credit to the scores and the query” must also account for competition among the memories.</Prose>

<Prose>{"Differentiate the softmax-weighted sum:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial c}{\\partial e_j}=\\alpha_j(v_j-c),\n\\qquad\n\\frac{\\partial L}{\\partial e_j}\n=\\alpha_j\\,g^\\top(v_j-c)."}</MathBlock></div>

<Prose>{"The derivative compares each value with the "}<strong>{"current mixture"}</strong>{", not just its attention weight. Here the three score gradients are"}</Prose>

<div className="neural-equation"><MathBlock>{"(0.587450,\\ -0.429460,\\ -0.157990)."}</MathBlock></div>

<Prose>{"Gradient descent therefore reduces A's score and raises B's and C's. With dot scoring "}<InlineMath>{"e_j=q^\\top k_j"}</InlineMath>{","}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial L}{\\partial q}\n=\\sum_j\\frac{\\partial L}{\\partial e_j}k_j\n=(0.745440,-0.429460)."}</MathBlock></div>

<Prose>{"One learning-rate 0.1 step changes "}<InlineMath>{"q=(1,0)"}</InlineMath>{" to approximately "}<InlineMath>{"(0.925456,0.042946)"}</InlineMath>{". Recomputing the entire read gives loss 1.003220, down from 1.077272. Automatic differentiation and finite differences give the same derivative. A step that is too large need not lower the loss."}</Prose>



<Prose>What does one step do to the whole read? The plane shows the query before and after the step, and the two bars show the loss before and after the read is recomputed. A step of 0.1 is hard to see, so the lab starts at 0.6; set it to 0.1 to find the numbers above.</Prose>
<AttentionQueryStepLab />

<Prose>{"Attention gives a direct weighted path from an output's loss to stored source values. Recurrent dependencies still exist; this additional path does not make vanishing gradients, optimization difficulties or generalization errors impossible."}</Prose>

<Prose>For dot scoring, the corresponding key derivative is (∂L/∂eⱼ)q: the same score credit multiplies the query rather than the key. When one encoder state supplies both a key projection and a returned value, both backward paths add at that state. In additive scoring, continue through the learned scoring row, tanh derivative and the two maps. Native autodiff in the complete program carries those paths; the explicit query calculation is a small check on signs and masking.</Prose>

<H2>{"6. Does revisiting memory help on real spellings?"}</H2>

<Prose>{"Return to the opening problem: can a writer generate an unfamiliar spelling more reliably if it can consult the source again? We can now test that with trained models, rather than infer success from an attractive attention picture. The unit of success is a complete requested word, including a correct stopping decision."}</Prose>

<Prose>{"Use the same small English inflection extract as the preceding lesson: 1,800 records from 600 selected spellings, with three requested verb forms each. The source is the "}<a href={"https://github.com/unimorph/eng/tree/66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b"}>{"pinned UniMorph English repository"}</a>{". Its README names Wikipedia and licenses the data under "}<a href={"https://creativecommons.org/licenses/by-sa/3.0/"}>{"CC BY-SA 3.0"}</a>{". Its license, source rows and filtering rules are listed in the "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/data-provenance.md"}>{"data notes"}</a>{"."}</Prose>

<Prose>How can we test transfer to unseen spellings rather than leak their answers? Keep each lemma’s requests and shared-form aliases together before assigning groups to partitions.</Prose>
<AttentionGroupingDrawing />

<Prose>{"All requests for the same lemma stay together. Selected lemmas sharing a target form are also grouped together, preventing the demonstrated "}<code>{"work"}</code>{"/"}<code>{"worke"}</code>{" overlap. The final partition has 451 training lemmas/1,353 rows and 149 development lemmas/447 rows, with no shared lemma spelling or target form across those partitions. This is a conservative identity check, not a proof that the lexicon contains no other aliases."}</Prose>

<Prose>{"The previous lesson already compared models on this development set, and this lesson uses it again. It can help compare mechanisms and find errors, but it is no longer an untouched final test."}</Prose>

<H3>{"Keep the task fixed and declare the architecture changes"}</H3>

<Prose>{"Inputs are a request token, lowercase letters and source EOS. Targets are the correct spelling and target EOS. The 32-token vocabulary is the alphabet plus special tokens. Each model uses 24-coordinate embeddings and a 64-coordinate forward GRU encoder. No pretrained downloads or GPU are needed."}</Prose>

<Prose>{"The preceding fixed-context model initializes a 64-coordinate decoder from the final encoder state. The attention models start the same way and add repeated reads:"}</Prose>

<AttentionTable cards={40} caption="Three models and what differs between them" headers={[<>{"Model"}</>,<>{"Query/order"}</>,<>{"Other changes"}</>,<>{"Parameters"}</>]} rows={[[<>{"Fixed context"}</>,<>{"No repeated source read"}</>,<>{"Previous lesson's decoder and linear output head"}</>,<>{"37,408"}</>],[<>{"Additive attention"}</>,<>{"Previous state; read before update"}</>,<>{"32-coordinate scoring layer; context enters GRU; combined output head"}</>,<>{"62,080"}</>],[<>{"General attention"}</>,<>{"New state; read after update"}</>,<>{"Learned 64→64 key map; combined output head; no input feeding"}</>,<>{"49,760"}</>]]} />

<Prose>{"The comparison changes whole architectures, including parameter counts and output heads. So it cannot show that the score function alone causes every difference. Dimensions, data, sampling and training budget do match."}</Prose>

<Prose>{"All neural runs use seeds 1, 2 and 3, Adam learning rate 0.003, 1,200 updates, 64 examples sampled with replacement per update and global gradient clipping at norm 1. The sampling generator is seeded with 100 plus the run seed. The same seed does not imply equal initial parameters across differently shaped networks. Evaluate fixed checkpoints without choosing an early stopping point after seeing them. Decode greedily, allowing at most 16 generated tokens including EOS."}</Prose>

<Prose>{"Keep the simple suffix rules from the previous lesson as a baseline. They handle common "}<code>{"e"}</code>{" and consonant-plus-"}<code>{"y"}</code>{" endings but have no irregular-word lookup or general consonant-doubling rule. A useful model must compete with that task knowledge, not only another neural network."}</Prose>

<H3>{"Actual results"}</H3>

<Prose>{"“Exact” means the spelling listed in the dataset, ended by the model’s own EOS. Character error rate is total insertions, deletions and substitutions divided by total reference characters, excluding EOS. The 447 development references contain 3,490 characters."}</Prose>

<Prose>How did each complete architecture learn under the same budget? Each dot is a measured checkpoint, and the gray line marks the suffix rules.</Prose>
<AttentionLearningCurves />

<Prose>{"Read one comparison first. After the same number of updates, fixed-context seed 1 produces 53 of 447 development forms exactly; additive-attention seed 1 produces 395. Simple suffix rules produce 407. In this experiment, a repeated source read helps the neural model substantially, but does not beat the task-specific rules. The table shows every seed, so that one chosen run does not stand in for the whole result."}</Prose>

<AttentionTable cards={40} caption="Every run: exact forms and character errors" headers={[<>{"Model / seed"}</>,<>{"Training exact /1,353"}</>,<>{"Development exact /447"}</>,<>{"Development character edits"}</>,<>{"Character error rate"}</>]} rows={[[<>{"Suffix rules"}</>,<>{"1,206"}</>,<>{"407"}</>,<>{"57"}</>,<>{"0.01633"}</>],[<>{"Fixed context /1"}</>,<>{"1,328"}</>,<>{"53"}</>,<>{"1,517"}</>,<>{"0.43467"}</>],[<>{"Fixed context /2"}</>,<>{"1,323"}</>,<>{"41"}</>,<>{"1,533"}</>,<>{"0.43926"}</>],[<>{"Fixed context /3"}</>,<>{"1,287"}</>,<>{"52"}</>,<>{"1,475"}</>,<>{"0.42264"}</>],[<>{"Additive /1"}</>,<>{"1,338"}</>,<>{"395"}</>,<>{"86"}</>,<>{"0.02464"}</>],[<>{"Additive /2"}</>,<>{"1,327"}</>,<>{"380"}</>,<>{"108"}</>,<>{"0.03095"}</>],[<>{"Additive /3"}</>,<>{"1,352"}</>,<>{"387"}</>,<>{"97"}</>,<>{"0.02779"}</>],[<>{"General /1"}</>,<>{"1,292"}</>,<>{"345"}</>,<>{"165"}</>,<>{"0.04728"}</>],[<>{"General /2"}</>,<>{"1,353"}</>,<>{"392"}</>,<>{"90"}</>,<>{"0.02579"}</>],[<>{"General /3"}</>,<>{"1,348"}</>,<>{"385"}</>,<>{"101"}</>,<>{"0.02894"}</>]]} />

<Prose>{"The attentive models generalize to many more unseen spellings than the fixed-context runs under this training budget. The rule baseline still has the highest exact-match count and the fewest character edits. That is useful evidence about this task and this amount of data."}</Prose>

<Prose>{"The outcomes also separate fitting from transfer. General seed 2 gets every training form right but misses 55 development forms. Additive seed 3 fits 1,352 training records but does not produce the best development result. Reading the source again helps, while memorizing training outputs remains possible."}</Prose>



<Prose>{"Length is another diagnostic, not a universal capacity threshold. Additive seed 1 gets 145/168 shorter lemmas and 250/279 longer lemmas correct. These groups differ in spelling patterns and examples, not just length. An increase in longer-word accuracy does not mean length is intrinsically easier, just as a decrease would not by itself prove a fixed memory limit."}</Prose>

<H3>{"Run the saved model first"}</H3>

<Prose>{"Download "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/attentive-inflection.py"}>{"attentive-inflection.py"}</a>{", "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/calculated-inputs.json"}>{"calculated-inputs.json"}</a>{" and "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/english-inflections.csv"}>{"english-inflections.csv"}</a>{" into one directory. The JSON file holds the trained parameters and the measured results, so this example trains nothing."}</Prose>

<Prose>{"Use a Python environment with NumPy and CPU PyTorch. The training runs used Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu. Compatible versions can run the program, but numerical kernels and training trajectories can differ. From that directory, save and run this complete small example:"}</Prose>

<CodeBlock language={"python"} filename="saved-inflection.py">{"from pathlib import Path\nimport importlib.util\nimport json\nimport sys\nsys.dont_write_bytecode = True\nimport torch\n\nroot = Path.cwd()\nspec = importlib.util.spec_from_file_location(\"inflection\", root/\"attentive-inflection.py\")\ninflection = importlib.util.module_from_spec(spec)\nspec.loader.exec_module(inflection)\ntorch.set_num_threads(1)\nreport = json.loads((root/\"calculated-inputs.json\").read_text(encoding=\"utf-8\"))\nrun = next(item for item in report[\"runs\"] if item[\"kind\"] == \"additive\" and item[\"seed\"] == 1)\nmodel = inflection.AttentiveInflector(\"additive\")\nshapes = model.state_dict()\nmodel.load_state_dict({\n    name: torch.tensor(value, dtype=shapes[name].dtype)\n    for name, value in run[\"weights\"].items()\n})\nresult = inflection.greedy(model, [{\"lemma\": \"lactate\", \"feature\": \"past\"}])[0]\nprint(result[\"prediction\"], result[\"ended_with_eos\"])"}</CodeBlock>

<Prose>{"It prints "}<code>{"lactated True"}</code>{". Generation receives the lemma and request; it never receives "}<code>{"lactated"}</code>{" as a reference input. Change the request or spelling and inspect how the generated answer changes. An invented spelling has no automatic correctness label just because the model returns something."}</Prose>

<H3>{"Read and optionally run the complete training program"}</H3>

<Prose>{"The full program below creates all inputs, masks, model components, optimizer steps, evaluations and saved parameters. To reproduce training, save it as "}<code>{"attentive-inflection.py"}</code>{" beside the CSV and run "}<code>{"python attentive-inflection.py"}</code>{". It runs six fits and writes "}<code>{"calculated-inputs.json"}</code>{"; keep a copy of the downloaded file under another name if you want to compare your run with it."}</Prose>

<Prose>{"Read "}<code>{"encode"}</code>{" first: it packs real source lengths and returns memory, precomputed keys, a validity mask and an initial state. Then read "}<code>{"step"}</code>{": the two branches put the attention read on different sides of the recurrent update. "}<code>{"forward"}</code>{" feeds reference prefixes for likelihood training; "}<code>{"greedy"}</code>{" feeds generated prefixes. "}<code>{"assess"}</code>{" reports both, so low teacher-forced loss is not silently equated with correct free generation."}</Prose>

<AttentionProgram file="attentive-inflection.py" title="Read the complete CPU training and generation program" />

<H2>{"7. Connect a real read to a generated character"}</H2>

<Prose>{"The opening diagram showed a behavior we wanted: a changing need should lead to a changing read. Now we can inspect actual trained weights. In an alignment picture, each row answers “where did this output step read?” and each column identifies one saved source position. Read across one row before comparing rows; a bright cell is a large source share, not the probability of a correct output. "}<a href="/learn/topic/machine-translation-cross-lingual-transfer#2-which-word-goes-with-which">Machine Translation</a>{" finds such links between the words of two languages by counting, without a network."}</Prose>

<Prose>We now switch from walk to lactate to look inside one trained read. The request is still past tense.</Prose>
<AttentionWorkedAlignment />

<Prose>{"The seed 1 additive model produces "}<code>{"lactated<EOS>"}</code>{" for the worked input. At each step, this source position gets the largest share:"}</Prose>

<AttentionTable cards={22} caption="The largest source share at each output step" headers={[<>{"Output being predicted"}</>,<>{"Highest-weight source position"}</>,<>{"That weight"}</>,<>{"Probability of emitted output"}</>]} rows={[[<>{""}<code>{"l"}</code>{""}</>,<>{"1: "}<code>{"l"}</code>{""}</>,<>{"0.9755"}</>,<>{"0.9998"}</>],[<>{""}<code>{"a"}</code>{""}</>,<>{"2: first "}<code>{"a"}</code>{""}</>,<>{"0.8894"}</>,<>{"0.9994"}</>],[<>{""}<code>{"c"}</code>{""}</>,<>{"3: "}<code>{"c"}</code>{""}</>,<>{"0.9056"}</>,<>{"0.9999"}</>],[<>{""}<code>{"t"}</code>{""}</>,<>{"4: first "}<code>{"t"}</code>{""}</>,<>{"0.9047"}</>,<>{"0.9999"}</>],[<>{""}<code>{"a"}</code>{""}</>,<>{"5: second "}<code>{"a"}</code>{""}</>,<>{"0.6200"}</>,<>{"0.9804"}</>],[<>{""}<code>{"t"}</code>{""}</>,<>{"6: second "}<code>{"t"}</code>{""}</>,<>{"0.8527"}</>,<>{"0.9999"}</>],[<>{""}<code>{"e"}</code>{""}</>,<>{"7: "}<code>{"e"}</code>{""}</>,<>{"0.4830"}</>,<>{"1.0000, rounded"}</>],[<>{""}<code>{"d"}</code>{""}</>,<>{"0: "}<code>{"<past>"}</code>{""}</>,<>{"0.7016"}</>,<>{"0.9998"}</>],[<>{""}<code>{"<eos>"}</code>{""}</>,<>{"6: second "}<code>{"t"}</code>{""}</>,<>{"0.3358"}</>,<>{"1.0000, rounded"}</>]]} />



<Prose>{"The picture is consistent with copying much of the spelling and consulting the request while appending "}<code>{"d"}</code>{". The EOS row is more diffuse and does not peak at source EOS in this model. That does not make its prediction invalid: contextual features and decoder state can supply stopping information in other ways."}</Prose>

<Prose>{"Do not turn that plausible reading into a claim of uniquely discovered linguistic rules. A memory for one position can encode information from other positions. The output also depends on decoder state and previous outputs, and the value vectors matter in addition to their weights."}</Prose>

<Prose>{"Here is an exact counterexample to “the attention distribution uniquely explains the answer”:"}</Prose>

<AttentionAmbiguityDrawing />

<div className="neural-equation"><MathBlock>{"v_1=(1,0),\\quad v_2=(0,1),\\quad v_3=(0.5,0.5)."}</MathBlock></div>

<Prose>{"Both "}<InlineMath>{"\\alpha=(0.4,0.4,0.2)"}</InlineMath>{" and "}<InlineMath>{"\\alpha'=(0.2,0.2,0.6)"}</InlineMath>{" produce "}<InlineMath>{"c=(0.5,0.5)"}</InlineMath>{". Their heatmaps look different, but a downstream calculation receiving only this context and the same other inputs cannot distinguish them. These are valid softmax outcomes: scores equal to their log probabilities would produce them."}</Prose>



<Prose>What changes when the spelling or the requested form changes? This lab runs a trained model on any spelling of 3–8 letters. The additive model reads before its update and the general model reads after. They were trained separately, so switching the model changes every learned number.</Prose>
<AttentionFittedSourceLab />
<Prose>Where does a trained model read at each writing step? Each row below is one output step, as in the picture for lactate, and the white outline marks the step you choose. The table compares that step’s output probabilities with the same step for cash.</Prose>
<AttentionFittedTraceLab />
<Prose>How do those shares become a returned context? The query, the context and the new state each hold 64 coordinates, numbered 0–63 as in the code. The white outline follows one coordinate, and the table shows what each source position adds to it. This lab writes the past form of cash.</Prose>
<AttentionFittedCoordinateLab />
<Prose>What if the first letters of the output had been different? Forced letters, outlined in white, replace the model’s own and become inputs to the later steps. The first step’s probabilities stay the same, because a forced letter only enters the next step.</Prose>
<AttentionFittedPrefixLab />
<Prose>How is stopping different from being cut off? EOS is the model’s own decision to stop. The cap counts emitted tokens, EOS included, and limits the work even when EOS has not come.</Prose>
<AttentionFittedCapLab />
<Prose>Can extra zero storage change this trained model? PAD rows are not observations. The gray bars mask them correctly; the violet bars let the slots you choose compete.</Prose>
<AttentionFittedPaddingLab />

<Prose>{"Letting zero memories compete can change the shares and the probabilities while the written word stays the same. A correct-looking word is not enough to prove the tensor computation is correct. Conversely, two different weights need not imply two different words. Inspect the quantity that your hypothesis actually concerns."}</Prose>

<H2>{"Implement the read, then compose it into ordinary training"}</H2>

<Prose>{"The complete "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/attentive-inflection.py"}>{"attentive-inflection.py"}</a>{" contains additive and general scoring, source masks, normalized weighted reads and the decoder schedule. "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/attention-calculations.py"}>{"attention-calculations.py"}</a>{" opens the small numerical derivatives and local-window/copy calculations, while "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/attention-mechanics.py"}>{"attention-mechanics.py"}</a>{" reconstructs saved weights through NumPy and compares its trace with the native model. You can inspect the scores, weights and context in each program. The normal library route is this custom "}<code>{"nn.Module"}</code>{" composed with "}<code>{"nn.GRU"}</code>{", embeddings, losses and optimizers; "}<code>{"MultiheadAttention"}</code>{" is a different architecture and cannot replace a Bahdanau decoder."}</Prose>

<H3>Compose the trainable mechanism with explicit recurrent gates</H3>
<Prose>We already derived and implemented the r/z/n GRU gates in <a href="/learn/path/full-curriculum/rnns-lstms-grus?module=deep-learning-fundamentals">RNNs, LSTMs and GRUs</a>. The program below reuses those gates and writes out everything else: encoder history, masks, key caching, the source read, both decoder schedules and the likelihood loop. It uses tensor autodiff, ordinary embeddings and linear maps, with no built-in recurrent or attention layer.</Prose>
<Prose>Save <a href="/learn-assets/rnns-lstms-grus/recurrent-cells.py">recurrent-cells.py</a>, attentive-inflection.py and explicit-attentive-inflection.py together; add <a href="/learn-code/attention-mechanism-bahdanau-luong/additive-seed-one.json">additive-seed-one.json</a> for the saved demonstration. attentive-inflection.py provides the vocabulary, the batching and the greedy output loop, not the attention. Decoder cell parameters add the _l0 suffix when mapping native weights; the reset-after, r/z/n equations remain identical.</Prose>
<AttentionProgram file="explicit-attentive-inflection.py" title="Explicit gates composed with locally implemented attention" />
<Prose>Follow encode first: compute source history, zero storage-only memory rows, gather the last real row, and project keys once. Dense padded computation does extra work, while the native packed route avoids it. attend computes scores, masks, source softmax and the weighted read. step places that read on the correct side of the recurrent update and combines state with context. forward repeats it over shifted reference inputs. The output head forbids task-invalid vocabulary entries before likelihood normalization.</Prose>
<Prose>Run on two records, the program prints score shape (2, 7, 32), read shape (2, 7, 6), loss 3.308828684 and a nonzero scorer gradient norm 0.003048249. With the trained parameters loaded, it generates lactated with EOS. The differentiable composition matches the native route in outputs and every parameter gradient, including both recurrent biases and a nonzero initial state; matching a single spelling alone would not establish that.</Prose>
<H3>Inspect the full independent NumPy route</H3>
<Prose>The separate NumPy implementation rebuilds matrix projections, reset-after recurrent updates, both attention schedules and greedy inference without any recurrent or attention layer. Save attention-inference.py and calculated-inputs.json together, then run python attention-inference.py. It generates lactated with EOS from the same parameters. Read gru as the reused mathematical gate mechanism, encode as source-cache construction, and decode as the source read followed by the chosen writing schedule.</Prose>
<AttentionProgram file="attention-inference.py" title="Complete independent NumPy saved-model inference" />
<Prose>The calculation program implements analytic query derivatives, finite-difference checks, Gaussian windows and repeated-word copy aggregation. Its arrays are small examples chosen by hand, not training measurements.</Prose>
<AttentionProgram file="attention-calculations.py" title="Attention derivative, local-window and copy calculations" />
<Prose>For the complete trace comparison, attention-mechanics.py also reads the earlier encoder–decoder calculated-inputs.json. Keep it in a sibling directory named sequence-to-sequence-encoder-decoder; the attention report remains in attention-mechanism-bahdanau-luong. The simpler NumPy inference needs only its own report.</Prose>

<Prose>{"The encoder's projected keys can be cached because the source and scorer parameters stay fixed during one decoding call. Cache them "}<strong>{"after"}</strong>{" the source mask has been paired with that source, and rebuild them after a parameter update or source edit. The decoder query changes every step. For source length S, target length T, memory width H, query width D and scoring width A, project the source once in O(SHA). Each output step costs O(DA + SA + SH) for query projection, scores and value mixing. Cached keys occupy O(SA), beside O(SH) source memory. These costs exclude the recurrent update and vocabulary projection. That is a useful avoided recomputation, not a claim to remove attention's source scan."}</Prose>

<H3>Change how sharply the read competes</H3>
<Prose>Could the same comparisons produce a gentler mixture? A positive scoring temperature divides every score before normalization. For this scalar illustration only, keep scores [0, log(3)] and returned values [2, 10] fixed.</Prose>
<AttentionTemperatureFlow />
<Prose>At temperature 1 the masses are [1, 3], shares [.25, .75], and read 8. At temperature 2 they are [1, √3], so the read is (2 + 10√3)/(1 + √3) ≈ 7.0718. Smaller temperature sharpens competition; it does not guarantee accuracy. The validity mask still excludes storage exactly. Apply temperature before softmax rather than to the already mixed context.</Prose>

<CodeBlock language="python" filename="temperature-read.py">{`if temperature <= 0:
    raise ValueError("Use a positive scoring temperature")
weights = (scores / temperature).masked_fill(~valid, -torch.inf).softmax(-1)
context = weights @ memory`}</CodeBlock>
<Prose>Compare the same source, query and parameters under both routes; a high-valued masked row must still have no effect. Two separately trained models cannot show that two implementations agree.</Prose>

<Prose>{"The extended topics in the next section remain distinct: exact hard-monotonic alignment algorithms, a complete pointer-generator training system and location-sensitive speech models need their own objectives and datasets. The copying and window calculations here are complete small mechanisms, not trained systems."}</Prose>

<H2>{"8. Deeper branches: other reads and other tasks"}</H2>

<Prose>{"This section is optional on the first pass. Each branch changes one part of the source-read idea; it does not add a new requirement before beginning the next core topic."}</Prose>

<H3>{"Global, local and monotonic are different constraints"}</H3>

<Prose>{"If a recording contains thousands of frames but the next character depends mostly on a nearby region, rereading every frame may waste work. A window limits the search. The tradeoff is visible: an excluded memory cannot help, even when it contains the best match. This is a choice about which memories are available, separate from how the allowed ones are scored."}</Prose>

<Prose>{"Global attention considers every valid source position at every target step. For a source of length "}<InlineMath>{"S"}</InlineMath>{" and output of length "}<InlineMath>{"T"}</InlineMath>{", that creates "}<InlineMath>{"S T"}</InlineMath>{" score comparisons."}</Prose>

<Prose>{"Local attention restricts available positions to a window. A window centered at 3 with radius 2 on positions 1–5 contains all five; radius 1 contains only 2, 3 and 4. The decoder cannot consult a distant position outside that window even if it would have received the largest global score."}</Prose>

<Prose>Where are the donors, and how does distance reduce their contributions? A Gaussian is a bell-shaped distance factor: it is 1 at the center and falls toward 0 away from it. Here the radius controls eligibility and also sets the Gaussian standard deviation to radius/2. Normalize the allowed score masses first, multiply by distance factors, then choose explicitly whether to normalize that product again.</Prose>
<AttentionWindowFlow />

<Prose>The shaded interval marks the allowed positions, and the violet bars show the distance factors. The numbers under them are the final weights.</Prose>

<Prose>Which scores can change the read? Keep the window at center 3 with radius 1, so positions 1 and 5 are outside, and change one score. For each position, the outlined bar is its share inside the window and the filled bar is its final weight after the distance factor.</Prose>
<AttentionWindowScoreFlow />

<Prose>{"Luong's local-p predicts a real center from the current state and multiplies its windowed alignment by a Gaussian factor. In the paper's one-based position convention,"}</Prose>

<div className="neural-equation"><MathBlock>{"p_t=S\\,\\sigma(v_p^\\top\\tanh(W_p s_t)),\\qquad\nw_{tj}=\\alpha_{tj}\\exp\\left[-\\frac{(j-p_t)^2}{2(D/2)^2}\\right]."}</MathBlock></div>

<Prose>{"The window clips at source boundaries. Membership changes when the center crosses a boundary; the construction is differentiable almost everywhere, not everywhere. The paper’s equation multiplies by the Gaussian "}<strong>{"without an additional normalization in that displayed formula"}</strong>{". Those resulting weights need not sum to one. "}<a href={"https://arxiv.org/pdf/1508.04025v5"}>{"Revised section 3.2"}</a>{""}</Prose>

<Prose>{"In the window lab above, positions 1–5 have scores "}<InlineMath>{"(0,0.5,1,-0.5,2)"}</InlineMath>{" and scalar values equal to their position numbers. Center 3, radius 2 gives post-Gaussian weights approximately"}</Prose>

<div className="neural-equation"><MathBlock>{"(0.010128,0.074836,0.203425,0.027531,0.074836),"}</MathBlock></div>

<Prose>{"with sum 0.390755 and context 1.254375. Explicitly renormalizing those weights changes the context to 3.210133. Renormalization is a valid alternative design, but it changes the read's magnitude. Label the formula in use."}</Prose>



<Prose>{"A local window can move backward; locality alone does not enforce monotonicity. A monotonic mechanism constrains movement through source order. That can suit speech, while unrestricted reordering is useful in translation. Availability is another condition: a bidirectional encoder or a read of the entire future source cannot become streaming merely because its display uses a narrow window."}</Prose>

<H3>Move through the source without moving backward</H3>
<Prose>How can a reader scan forward instead of rescoring the whole source? Starting at the previous chosen position, test whether to choose each visited position; if not, move on to the next one. A choose probability means a Bernoulli decision: it selects with that probability and passes otherwise.</Prose>
<AttentionMonotonicFlow />
<Prose>With choose probabilities (.5, .5, .5), the first scan reaches position 0 with probability 1. It chooses there with mass .5; the unchosen .5 reaches position 1 and contributes .25 there; .25 reaches position 2 and contributes .125. Remaining mass .125 selects nothing and contributes the zero value. A future scan can choose the same position again; monotonic means nondecreasing, not necessarily strictly advancing.</Prose>
<Prose>Training can differentiate an expectation over these decisions rather than sampling a hard choice. Let αₜ₋₁,ⱼ be the previous choice mass at source position j, and pₜⱼ its current choose probability. Give the arriving mass a new name, reachₜⱼ, so it cannot be confused with the query vector q. The first scan starts with α₀,₀ = 1 and all other entries zero.</Prose>
<Prose>The lattice runs two outputs with choose probability .5 everywhere. Source positions go across and outputs go down. A cell’s reach is the sum of two arrows: the mass that moved on from the cell beside it, and the mass that chose this position for the output above.</Prose>
<AttentionMonotonicLattice />
<MathBlock>{String.raw`\operatorname{reach}_{t,0}=\alpha_{t-1,0},\qquad
\operatorname{reach}_{t,j}=(1-p_{t,j-1})\operatorname{reach}_{t,j-1}+\alpha_{t-1,j},\qquad
\alpha_{t,j}=p_{t,j}\operatorname{reach}_{t,j}.`}</MathBlock>
<Prose>The arriving mass combines paths that continued from j−1 with paths whose previous selection was already j. In the second .5-probability scan, reach is (.5, .5, .375), choice mass (.25, .25, .1875), and no-selection mass .3125. These subnormalized rows must not be silently divided to one: the missing mass has a different meaning. Expected training scans all S positions for each of T output steps; a hard online scan can visit only positions it needs. <a href="https://arxiv.org/abs/1704.00784">Raffel et al., sections 2.1–2.5</a> develops the complete recurrence and implementation.</Prose>
<CodeBlock language="python" filename="expected-monotonic.py">{`import numpy as np

def expected_monotonic(choose_probability, previous):
    probability = np.asarray(choose_probability, dtype=float)
    previous = np.asarray(previous, dtype=float)
    if (probability.ndim != 1 or probability.shape != previous.shape
            or not np.all(np.isfinite(probability)) or not np.all(np.isfinite(previous))
            or np.any((probability < 0) | (probability > 1))
            or np.any(previous < 0) or previous.sum() > 1 + 1e-12):
        raise ValueError("Use aligned choose probabilities and previous mass at most one")
    choice = np.zeros_like(probability)
    reach = 0.0
    for position, p_choose in enumerate(probability):
        reach = (0.0 if position == 0 else
                 (1 - probability[position - 1]) * reach) + previous[position]
        choice[position] = p_choose * reach
    return choice, 1 - choice.sum()

first, missing = expected_monotonic([.5, .5, .5], [1., 0., 0.])
second, missing_next = expected_monotonic([.5, .5, .5], first)
print(first, missing, second, missing_next)`}</CodeBlock>
<Prose>This calculation shows the probability paths; it is not a trained speech recognizer. At inference, sampled Bernoulli choices and deterministic threshold choices are distinct algorithms. Thresholding p at .5 is a deterministic decision, not the expectation shown above. Decide what to do if no source position is selected, and restrict encoder lookahead as well as scanning before claiming streaming latency.</Prose>

<H3>{"Copy a name that the output vocabulary does not contain"}</H3>

<Prose>{"An ordinary output softmax can emit only vocabulary entries. Looking closely at an unfamiliar source name does not automatically create a new output token."}</Prose>

<Prose>How can both Ada occurrences contribute to one output word? Add their source shares first, then mix that word-level copy mass with the vocabulary route. The mixture control is the probability of using the vocabulary route; the remaining probability uses copying. <a href="/learn/topic/text-summarization-extractive-abstractive#7-write-the-summary-word-by-word">Text Summarization, section 7</a>, uses this mixture to bring a name from the source into a summary.</Prose>
<AttentionCopyFlowLab />

<Prose>{"A pointer-generator adds a copying route. Let "}<InlineMath>{"p_{\\mathrm{gen}}"}</InlineMath>{" be the learned probability of using the vocabulary route. Sum attention over "}<strong>{"all occurrences"}</strong>{" of a word to obtain its copy mass, then mix:"}</Prose>

<div className="neural-equation"><MathBlock>{"P(w)=p_{\\mathrm{gen}}P_{\\mathrm{vocab}}(w)\n+(1-p_{\\mathrm{gen}})\\sum_{j:x_j=w}\\alpha_j."}</MathBlock></div>

<Prose>{"For source "}<code>{"Ada met Ada"}</code>{", attention "}<InlineMath>{"(0.2,0.3,0.5)"}</InlineMath>{", vocabulary probabilities "}<code>{"Ada:0.1, met:0.6, left:0.3"}</code>{", and "}<InlineMath>{"p_{\\mathrm{gen}}=0.4"}</InlineMath>{", the final probabilities are "}<code>{"Ada:0.46, met:0.42, left:0.12"}</code>{". Ada's two positions contribute 0.7 copy mass. If Ada were outside the vocabulary, its vocabulary contribution would be zero while its copy route could remain available."}</Prose>



<H3>{"Remember where a speech reader has been"}</H3>

<Prose>{"Imagine transcribing a repeated syllable. Two regions of the recording can have very similar acoustic content. Asking only “does this sound like what I need?” may not distinguish the earlier occurrence from the next occurrence. Remembering where the last read was provides another clue."}</Prose>

<Prose>What local clue remains from the last read? A learned filter looks at neighboring positions of the previous share row before the current scorer makes its next decision.</Prose>
<AttentionLocationDrawing />

<Prose>{"Speech contains repeated and similar acoustic fragments. A content score can be ambiguous when two memories look similar. A location-aware scorer adds features from the previous attention row:"}</Prose>

<div className="neural-equation"><MathBlock>{"f_t=F*\\alpha_{t-1},\\qquad\ne_{tj}=v^\\top\\tanh(W_s s_{t-1}+W_hh_j+W_f f_{tj}+b)."}</MathBlock></div>

<Prose>{"The convolution "}<InlineMath>{"F*\\alpha_{t-1}"}</InlineMath>{" measures local patterns around each position in the previous read. It lets a score depend on both current content and recent location. This differs from permanently labeling one position “already used.” "}<a href={"https://arxiv.org/pdf/1506.07503"}>{"Chorowski et al., section 2.2"}</a>{""}</Prose>



<Prose>{"For example, two acoustic regions can resemble the same vowel. A previous attention peak near the first supplies positional evidence about which occurrence the decoder may be approaching. Learned weights decide how much to use that evidence; the formula alone does not prohibit jumps or guarantee alignment."}</Prose>

<Prose>How can a long recording offer fewer memory positions? Pair adjacent feature vectors before the next recurrent layer; this reduces time resolution without making the backward encoder causal.</Prose>
<AttentionPyramidDrawing />

<Prose>{"Listen, Attend and Spell combines acoustic encoding with character generation. Its pyramidal bidirectional encoder reduces source resolution before reading it, so acoustic frame count need not match output character count. That full-input architecture is not inherently streaming. "}<a href={"https://arxiv.org/pdf/1508.01211"}>{"LAS, sections 3–3.1"}</a>{""}</Prose>

<Prose>What if we need a tally across every read so far? Add past rows coordinate by coordinate; compare today’s share with the tally already accumulated at that position.</Prose>
<AttentionCoverageDrawing />

<Prose>{"A separate "}<strong>{"coverage"}</strong>{" vector "}<InlineMath>{"u_{tj}=\\sum_{\\tau<t}\\alpha_{\\tau j}"}</InlineMath>{" records accumulated reads. It can enter a score, or an overlap penalty "}<InlineMath>{"\\sum_j\\min(\\alpha_{tj},u_{tj})"}</InlineMath>{" can discourage repetition. Requiring exactly one unit per source is inappropriate for tasks such as summarization, where some material should be omitted and a phrase may support several output words. "}<a href={"https://arxiv.org/pdf/1704.04368"}>{"Coverage mechanism, section 2.3"}</a>{""}</Prose>

<Prose>{"Think of coverage as a running tally beside the memory shelf. Every output distributes one unit of attention across the source, so two completed outputs have distributed two units in total. Unlike an individual attention row, the accumulated tally does "}<strong>{"not"}</strong>{" sum to one. Here is a three-position example; the entries are attention mass, not counts of distinct facts already expressed."}</Prose>

<AttentionTable cards={22} caption="Three reads and the running tally, by source position" headers={[<>{"Read or tally"}</>,<>{"Source A"}</>,<>{"Source B"}</>,<>{"Source C"}</>,<>{"Total"}</>]} rows={[[<>{"First completed read"}</>,<>{"0.6"}</>,<>{"0.3"}</>,<>{"0.1"}</>,<>{"1"}</>],[<>{"Second completed read"}</>,<>{"0.2"}</>,<>{"0.5"}</>,<>{"0.3"}</>,<>{"1"}</>],[<>{"Coverage before the third read"}</>,<>{"0.8"}</>,<>{"0.8"}</>,<>{"0.4"}</>,<>{"2"}</>],[<>{"Third read"}</>,<>{"0.1"}</>,<>{"0.2"}</>,<>{"0.7"}</>,<>{"1"}</>],[<>{"Overlap: smaller of current share and old tally"}</>,<>{"0.1"}</>,<>{"0.2"}</>,<>{"0.4"}</>,<>{"0.7"}</>],[<>{"Coverage after the third read"}</>,<>{"0.9"}</>,<>{"1.0"}</>,<>{"1.1"}</>,<>{"3"}</>]]} />

<Prose>{"The third read sends most of its mass to C, which had received less attention. Its first 0.4 at C overlaps the old tally; the remaining 0.3 does not. The penalty is therefore 0.7. At the first read, the old tally is all zero and this overlap penalty is zero, whatever the first attention distribution. A penalty discourages repeated allocation; it does not ban it, prove factual coverage, or identify which meaning has already been verbalized. Location-aware features inspect the "}<strong>{"previous row's shape"}</strong>{"; coverage remembers the "}<strong>{"sum of all earlier rows"}</strong>{". They answer different questions and can coexist."}</Prose>

<H3>{"Cache what is fixed; measure what is expensive"}</H3>

<Prose>Which data belongs to the source, and which belongs to a writing history? Share one immutable source cache while keeping every candidate’s state and previous combined vector separate.</Prose>
<AttentionCacheDrawing />

<Prose>{"The encoder memory stays fixed while generating one output sequence. Cache projected keys once. Additive scoring's cache costs "}<InlineMath>{"O(Sd_hd_a)"}</InlineMath>{". Each read then projects a query in "}<InlineMath>{"O(d_sd_a)"}</InlineMath>{", scores positions in "}<InlineMath>{"O(Sd_a)"}</InlineMath>{", and combines values in "}<InlineMath>{"O(Sd_h)"}</InlineMath>{". General scoring can cache its "}<InlineMath>{"d_h\\to d_s"}</InlineMath>{" projection and use "}<InlineMath>{"O(Sd_s)"}</InlineMath>{" dot products per step."}</Prose>

<Prose>{"Across the output, source–target interactions have an "}<InlineMath>{"S T"}</InlineMath>{" factor. It becomes square only when source and target lengths are identified. Retaining every attention row uses "}<InlineMath>{"O(S T)"}</InlineMath>{" extra storage; sequential inference can keep one row at a time, plus source memory, keys and recurrent state. A heatmap needs that extra history."}</Prose>

<Prose>{"The recurrent state and input feeding still impose sequential decoder dependencies. Caching keys does not make those dependencies parallel. Beam search additionally needs a state, fed vector and prefix history per live candidate; it can share unchanged source memory. A source change requires a new cache, while corrected prefixes require replaying affected decoder states."}</Prose>

<Prose>{"Scaled dot-product attention divides the dot product by "}<InlineMath>{"\\sqrt d"}</InlineMath>{". Under independent, zero-mean, unit-variance query/key coordinates, the unscaled dot product has variance "}<InlineMath>{"d"}</InlineMath>{"; division keeps that variance near one under those assumptions. Learned recurrent states need not satisfy them. Adding scaling to a trained general-attention model changes its output."}</Prose>

<Prose>{"Later multi-head layers add query/key/value projections, several reads and an output projection. A library multi-head module is not a drop-in reproduction of this decoder. Optimized dot-product kernels also do not automatically implement arbitrary additive scorers. Compare math, shapes, masks and outputs before choosing a fast kernel. Benchmark latency at the intended batch sizes, lengths, precision and device rather than inferring it from parameter counts. The "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"later self-attention lesson"}</a>{" develops those components."}</Prose>

<H3>Use the ordinary optimized primitive without changing the mathematics</H3>
<Prose>How can a library kernel implement the dot read we already understand? PyTorch’s scaled_dot_product_attention can perform this score–mask–softmax–value operation. Our single query has axes batch, head, query position, coordinate; keys and values have source position instead of query position. Our dot read has no scaling, so set scale=1. The default scale is 1/√d, which would change the result. Here a boolean True permits a source entry, unlike the boolean padding convention of some higher-level APIs.</Prose>
<CodeBlock language="python" filename="sdpa-read.py">{`import torch
from torch.nn import functional as F

query = torch.tensor([[[[1., 0.]]]], dtype=torch.float64)
keys = torch.tensor([[[[1., 0.], [0., 1.], [-1., 0.]]]], dtype=torch.float64)
values = torch.tensor([[[[2., 0.], [0., 2.], [-1., 1.]]]], dtype=torch.float64)
allowed = torch.tensor([[[[True, True, True]]]])
context = F.scaled_dot_product_attention(
    query, keys, values, attn_mask=allowed, dropout_p=0.0, scale=1.0)
scores = query @ keys.transpose(-2, -1)
manual = scores.masked_fill(~allowed, -torch.inf).softmax(-1) @ values
torch.testing.assert_close(context, manual)
print(context[0, 0, 0])`}</CodeBlock>
<Prose>The returned coordinates are the section-2 context, approximately (1.240451, .579488). Explicit dropout_p=0 keeps this comparison deterministic even when a surrounding module is in evaluation mode. Kernel dispatch, precision and device affect performance and numerical rounding; this match concerns the mathematics, not which kernel is fastest. It implements dot scoring, not the additive tanh scorer. <a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html">Official SDPA reference</a> gives mask, scale, dropout and backend details.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice: calculate, diagnose and transfer"}</H2>

<Prose>{"Attempt each question before opening its hint or solution. Problems 1–5 test the core route; 6–8 use the optional branches."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A museum guide with four rooms"}</H3>

<Prose>{"A museum guide stores one key and one value for each room. Each value lists minutes of audio and the floor number. The visitor’s query is "}<InlineMath>{"q=(2,-1)"}</InlineMath>{" and the scorer is the dot product."}</Prose>

<AttentionTable cards={16} caption="Four stored rooms" headers={['Room', 'Key', 'Value']} rows={[['Atrium', '(1, 2)', '(10, 1)'], ['Coins', '(1, 0)', '(30, 2)'], ['Maps', '(0, −1)', '(20, 3)'], ['Clocks', '(1, 1)', '(40, 1)']]} />

<Prose>{"Find the scores, the shares and the returned pair. Then double the atrium’s key to "}<InlineMath>{"(2,4)"}</InlineMath>{". What happens to the read?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Two rooms tie on score, but their values differ. For the second part, work out the angle between the query and the atrium’s key."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The scores are "}<InlineMath>{"(0,2,1,1)"}</InlineMath>{" and the shares are about "}<InlineMath>{"(0.0723,0.5344,0.1966,0.1966)"}</InlineMath>{". The read is about "}<InlineMath>{"(28.553,1.928)"}</InlineMath>{": 28.6 minutes and floor 1.93, a mixture that matches no single room."}</Prose>

<Prose>{"Doubling the atrium’s key changes nothing. That key is perpendicular to the query, so its score is 0 at any length. Doubling the coins key would raise its score from 2 to 4 and sharpen the read."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A scorer that measures distance"}</H3>

<Prose>{"A thermostat compares a scalar query with two stored temperatures on a normalized scale, "}<InlineMath>{"k_1=1"}</InlineMath>{" and "}<InlineMath>{"k_2=2.5"}</InlineMath>{", using "}<InlineMath>{"e_j=-(q-k_j)^2"}</InlineMath>{". A colleague expands the square and says: “The "}<InlineMath>{"q^2"}</InlineMath>{" term is the same at both positions, so it cancels. This scorer ignores the query.” Is the conclusion right? Find the share of "}<InlineMath>{"k_1"}</InlineMath>{" at "}<InlineMath>{"q=1.5"}</InlineMath>{" and at "}<InlineMath>{"q=2"}</InlineMath>{", and the query that gives equal shares."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Write out all three terms of the expansion. Then look at the difference "}<InlineMath>{"e_1-e_2"}</InlineMath>{"; with two positions it fixes both shares."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The colleague is right that "}<InlineMath>{"-q^2"}</InlineMath>{" cancels, but wrong about the rest. The expansion is "}<InlineMath>{"-q^2+2qk_j-k_j^2"}</InlineMath>{", and the middle term ties the query to each key. Here "}<InlineMath>{"e_1-e_2=5.25-3q"}</InlineMath>{"."}</Prose>

<Prose>{"At "}<InlineMath>{"q=1.5"}</InlineMath>{" the difference is 0.75 and the share of "}<InlineMath>{"k_1"}</InlineMath>{" is "}<InlineMath>{"1/(1+e^{-0.75})\\approx0.6792"}</InlineMath>{". At "}<InlineMath>{"q=2"}</InlineMath>{" it is about 0.3208. The shares are equal at "}<InlineMath>{"q=1.75"}</InlineMath>{", halfway between the two keys."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. The second letter goes wrong"}</H3>

<Prose>{"This writer runs without an error. Its first output matches a trusted program to every digit. Its second output does not."}</Prose>

<CodeBlock language="python" filename="faulty-writer.py">{`def write(state, previous_tokens, memory):
    keys = project_keys(memory)
    query = project_query(state)
    outputs = []
    for token in previous_tokens:
        weights = softmax(score(query, keys))
        context = weights @ memory
        state = gru(concat(embed(token), context), state)
        outputs.append(head(state, context))
    return outputs`}</CodeBlock>

<Prose>{"Which line is in the wrong place, and why can the first output not reveal it? To see the size of the error, use a toy version: the state is one number that starts at "}<InlineMath>{"\\ln 2"}</InlineMath>{", each update only flips its sign, the query equals the state, the keys are "}<InlineMath>{"+1"}</InlineMath>{" and "}<InlineMath>{"-1"}</InlineMath>{", the score is query times key, and the memories hold 30 and 5. Find the first two contexts from the faulty program and from the repaired one."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Make two lists: quantities that depend only on the source, and quantities that depend on what has been written so far."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The "}<code>{"query"}</code>{" line belongs inside the loop, before the weights. It depends on the state, which changes after every token. The "}<code>{"keys"}</code>{" line is fine where it is. At the first step the state has not changed yet, so the stale query is still correct."}</Prose>

<Prose>{"In the toy version the first scores are "}<InlineMath>{"(\\ln 2,-\\ln 2)"}</InlineMath>{", the shares are "}<InlineMath>{"(0.8,0.2)"}</InlineMath>{" and the context is 25. After the sign flip, the repaired program reads with shares "}<InlineMath>{"(0.2,0.8)"}</InlineMath>{" and gets 10. The faulty program returns 25 again."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A mask in the wrong place"}</H3>

<Prose>{"A programmer normalizes the scores first and only then sets the share of every PAD slot to zero. One row has two real positions with scores "}<InlineMath>{"\\ln 3"}</InlineMath>{" and "}<InlineMath>{"\\ln 2"}</InlineMath>{" and values 15 and 5. Its one PAD slot has score "}<InlineMath>{"\\ln 4"}</InlineMath>{" and value 100. Find the correct context and the one this program returns. Two tests are proposed: change PAD’s value to 0, or add a second PAD slot with the same score. Which test exposes the fault?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Follow the denominator. Ask what each test changes in it."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The correct shares are "}<InlineMath>{"3/5"}</InlineMath>{" and "}<InlineMath>{"2/5"}</InlineMath>{", and the context is "}<InlineMath>{"9+2=11"}</InlineMath>{". The program divides by "}<InlineMath>{"3+2+4=9"}</InlineMath>{", so it returns "}<InlineMath>{"(45+10)/9=55/9\\approx6.111"}</InlineMath>{"."}</Prose>

<Prose>{"Changing PAD’s value exposes nothing: its share is already zero, so the result stays at 6.111. Adding a PAD slot raises the denominator to 13 and moves the result to "}<InlineMath>{"55/13\\approx4.231"}</InlineMath>{". A correct read would stay at 11. The result must not depend on how much padding a batch happens to need."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Two other explanations for the gain"}</H3>

<Prose>{"Someone objects to the conclusion of section 6. “Your attention models have more parameters, and their writer gets an extra input at every step. Either could explain the gain. Choosing where to read may not matter.” Design one control model for each objection. Then interpret this invented outcome, out of 447: the first control gets 70 right, the second gets 220, and the additive model gets 395."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Each control should keep the thing the objection points at and remove the thing you believe in. For the second, keep the extra input but take away the choice."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Control 1 is the fixed-context model made wider until it has about 62,000 parameters. It has the size but no repeated read. Control 2 keeps the additive model’s wiring but gives every valid source position the same share at every step. Its writer gets an extra input built from all the source states, but the question cannot change it."}</Prose>

<Prose>{"In the invented outcome, size alone explains little, because 70 is far from 395. An extra summary of all the states helps, reaching 220. Letting the question choose the shares accounts for the rest. Train all three with the same seeds, data and number of updates, and report every seed. The result would still describe this task and budget only."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. When does the copied name win?"}</H3>

<Prose>{"A caption writer reads the source "}<code>{"Ilse and Ilse sang"}</code>{" with attention "}<InlineMath>{"(0.30,0.25,0.30,0.15)"}</InlineMath>{". Its vocabulary route gives "}<code>{"and: 0.5, sang: 0.2, later: 0.3"}</code>{"; it has no entry for "}<code>{"Ilse"}</code>{". For which values of "}<InlineMath>{"p_{\\mathrm{gen}}"}</InlineMath>{" is "}<code>{"Ilse"}</code>{" the most likely next word? What would the answer be if the program kept only the largest single share for each word?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Write each word’s probability as a straight line in "}<InlineMath>{"g=p_{\\mathrm{gen}}"}</InlineMath>{". Only one other word can overtake the name."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The name has probability "}<InlineMath>{"0.6(1-g)"}</InlineMath>{". Its strongest rival, "}<code>{"and"}</code>{", has "}<InlineMath>{"0.5g+0.25(1-g)"}</InlineMath>{". They are equal when "}<InlineMath>{"0.35=0.85g"}</InlineMath>{", so the name wins for "}<InlineMath>{"g<7/17\\approx0.412"}</InlineMath>{"."}</Prose>

<Prose>{"With only the largest single share, the name starts from 0.30 instead of 0.6. It then wins only for "}<InlineMath>{"g<1/11\\approx0.091"}</InlineMath>{", and the probabilities no longer sum to 1."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A distance factor hidden inside the score"}</H3>

<Prose>{"Take the version that normalizes the product of share and Gaussian factor again. Show that one ordinary softmax over adjusted scores gives exactly the same weights, and find the adjustment. Then use it: with window radius "}<InlineMath>{"D=4"}</InlineMath>{", how much higher must the score be at a position 3 steps from the center to tie with the position at the center?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"A product of exponentials is the exponential of a sum. The Gaussian’s standard deviation is "}<InlineMath>{"D/2"}</InlineMath>{"."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Inside the window, share times factor is proportional to "}<InlineMath>{"\\exp(e_j)\\exp(-(j-p)^2/(2\\sigma^2))"}</InlineMath>{". That is "}<InlineMath>{"\\exp\\left(e_j-(j-p)^2/(2\\sigma^2)\\right)"}</InlineMath>{", and the second normalization divides by the sum of these terms. So it is a softmax over scores from which "}<InlineMath>{"(j-p)^2/(2\\sigma^2)"}</InlineMath>{" has been subtracted."}</Prose>

<Prose>{"With "}<InlineMath>{"\\sigma=2"}</InlineMath>{" and distance 3, the subtraction is "}<InlineMath>{"9/8=1.125"}</InlineMath>{", so the far position needs a score 1.125 higher. The version without the second normalization cannot be rewritten this way, because a softmax always sums to 1."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. How fast can live captions be?"}</H3>

<Prose>{"A captioning system receives one audio frame every 10 ms. Its encoder never uses future frames, but it has three layers that each join neighboring pairs. A monotonic reader then scans the resulting memory rows as they are completed. The brochure promises each letter within 10 ms of its sound. Find the earliest time at which any letter can appear after the audio starts. Then find the time if the reader passes over the first two rows and chooses the third."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Ask how many frames must have arrived before one memory row is complete."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Each joining layer halves the number of rows, so one finished row covers "}<InlineMath>{"2^3"}</InlineMath>{" frames, or 80 ms of audio. No letter can appear before 80 ms. The reader can choose the third row only once it exists, at 240 ms. Computing time comes on top of both."}</Prose>

<Prose>{"The promise fails even though nothing looks ahead. A shorter delay needs fewer joining layers, or a reader that may act on rows that are not finished."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. Continue the route and choose another explanation"}</H2>

<Prose>{"You are ready to continue when you can calculate a masked read, trace both decoder schedules, explain how output loss trains a score, and distinguish a changed attention picture from a changed output. Copying and speech can remain optional return points."}</Prose>

<Prose>{"Next is "}<a href={"/learn/path/full-curriculum/long-context-sequence-models-transformer-xl-griffin-perceiver?module=deep-learning-fundamentals"}>{"Long-Context Sequence Models: Transformer-XL, Griffin and Perceiver"}</a>{". It asks how access and computation change when keeping or reading all memory becomes expensive. It introduces additional mechanisms locally; the later "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention & Multi-Head Attention"}</a>{" provides their dedicated treatment."}</Prose>

<Prose>{"Useful alternate routes:"}</Prose>

<ul><li>{""}<strong>{"A visual overview:"}</strong>{" "}<a href={"https://distill.pub/2016/augmented-rnns/"}>{"Olah and Carter, Attention and Augmented Recurrent Neural Networks"}</a>{", especially “Attentional Interfaces,” shows how a changing read connects a reader and writer. Use its pictures to revisit the memory-to-writer connection; consult official documentation for library behavior."}</li><li>{""}<strong>{"Lookup before algebra:"}</strong>{" "}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/queries-keys-values.html"}>{"D2L, Queries, Keys, and Values"}</a>{" starts from retrieval and connects it to weighted pooling. Use it alongside section 2; our weather and vector examples are different."}</li><li>{""}<strong>{"Visual next step into transformers:"}</strong>{" "}<a href={"https://www.3blue1brown.com/lessons/attention/"}>{"3Blue1Brown, Attention in transformers, step-by-step"}</a>{" (2024) explains the desired contextual behavior before the matrix operations, with an accompanying "}<a href={"https://www.youtube.com/watch?v=eMlx5fFNoYc"}>{"video"}</a>{". It teaches transformer self-attention. Return to our decoder timelines when comparing it with Bahdanau or Luong."}</li></ul>

<ul><li>{""}<strong>{"Textbook with tensor code:"}</strong>{" "}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/attention-scoring-functions.html"}>{"D2L 1.0.3, Attention Scoring Functions"}</a>{" covers masks, batch matrix products, dot and additive scores. Use it after section 2 to connect vector calculations with batched code. Its helpers/conventions differ from this program; compare definitions before mixing snippets."}</li><li>{""}<strong>{"Recurrent attention chapter:"}</strong>{" "}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html"}>{"D2L 1.0.3, Bahdanau Attention"}</a>{" connects stored outputs, valid lengths and decoder queries. Its translation experiment is separate from our inflection measurements."}</li><li>{""}<strong>{"Video and notes:"}</strong>{" "}<a href={"https://www.youtube.com/watch?v=XXtpJxZBa2c"}>{"Stanford Online CS224N Lecture 8: Neural Machine Translation, Seq2seq and Attention"}</a>{", with "}<a href={"https://web.stanford.edu/class/cs224n/readings/cs224n-2019-notes06-NMT_seq2seq_attention.pdf"}>{"official 2019 notes"}</a>{". A spoken alternative for following the timelines. Follow the companion notes for notation, then compare the primary equations here for nonlinear concat and exact input-feeding conventions."}</li><li>{""}<strong>{"Where it began:"}</strong>{" "}<a href={"https://arxiv.org/pdf/1409.0473"}>{"Bahdanau, Cho and Bengio"}</a>{", especially sections 3/5 and appendix A. Its historical translation results do not establish a universal input-length boundary."}</li><li>{""}<strong>{"Scorers, windows and input feeding:"}</strong>{" "}<a href={"https://arxiv.org/pdf/1508.04025v5"}>{"Luong, Pham and Manning, arXiv v5"}</a>{", sections 3/4. Use its explicit nonlinear concat formula. Its local-p multiplication differs from our explicitly renormalized alternative."}</li><li>{""}<strong>{"Applications:"}</strong>{" "}<a href={"https://arxiv.org/pdf/1704.04368"}>{"Pointer-generator networks"}</a>{", "}<a href={"https://arxiv.org/pdf/1506.07503"}>{"location-aware speech attention"}</a>{", and "}<a href={"https://arxiv.org/pdf/1508.01211"}>{"Listen, Attend and Spell"}</a>{". Start at the mechanism sections cited above. Their full experimental reproduction is a separate project."}</li></ul>

<Prose>{"To check the numbers on this page, use the "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/data-provenance.md"}>{"data notes"}</a>{", the "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/attentive-inflection.py"}>{"training program"}</a>{", the "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/calculated-inputs.json"}>{"trained parameters and results"}</a>{", the "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/attention-calculations.py"}>{"small worked calculations"}</a>{" and the "}<a href={"/learn-code/attention-mechanism-bahdanau-luong/mechanics-results.json"}>{"trained-model reads"}</a>{"."}</Prose></section>
  </div>,
};
