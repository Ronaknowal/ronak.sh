import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { LongContextProgram } from '../../components/lesson-labs/LongContextLabs.jsx';
import { LongContextTrajectoryLab } from '../../components/lesson-labs/LongContextTrajectoryLab.jsx';
import { RetentionFigure, TrajectoryEvidenceFigure, MemoryBudgetsFigure } from '../../components/lesson-labs/LongContextFigures.jsx';
import { PathMeanCollisionFigure } from '../../components/lesson-labs/LongContextIntuitionFigures.jsx';
import { LongMemoryFlowLab, LongRecurrenceFlowLab, LongLatentFlowLab, LongCausalFlowLab, LongPositionPolicyFlowLab, LongMeasuredHistory } from '../../components/lesson-labs/LongContextFlowLabs.jsx';
import { LongEntranceDrawing, LongMemoryObjectsDrawing, LongSegmentDrawing, LongLowerLayerDrawing, LongRetainWriteDrawing, LongLatentArraysDrawing, LongWeightedDrawing, LongShapeDrawing, LongRelativeDrawing, LongRelativeScoreDrawing, LongGateGenerationDrawing, LongGriffinBlockDrawing, LongGriffinHybridDrawing, LongClassifierRoundDrawing, LongLatentProcessDrawing, LongTaggedDrawing, LongOutputQueriesDrawing, LongTrajectoryArchitectureDrawing, LongSplitDrawing, LongDetachDrawing, LongAffineDrawing, LongPositionPolicyDrawing, LongSearchDrawing, LongAdaptationWorkflowDrawing, LongDocumentMaskDrawing, LongSoftmaxDrawing, LongResidualBlockDrawing, LongBudgetArraysDrawing, LongTable } from '../../components/lesson-labs/LongContextDrawings.jsx';
export default {
  title: 'Long-Context Sequence Models (Transformer-XL, Griffin, Perceiver)',
  readTime: '~80 min read + experiments and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neural-lesson long-context-lesson lesson-flow">
    <LessonIntro prerequisites="Basic algebra and the preceding attention lesson help. We rebuild weighted reads, stored state, queries, masks and array shapes through small examples before using them." sections={[["1-three-kinds-of-memory-are-different-objects","1. Three kinds of memory are different objects"],["2-a-small-attention-operation-you-can-calculate","2. A small attention operation you can calculate"],["3-transformer-xl-continue-across-segment-boundaries","3. Transformer-XL: continue across segment boundaries"],["4-griffin-keep-a-recurrent-summary-and-consult-nearby-detail","4. Griffin: keep a recurrent summary and consult nearby detail"],["5-perceiver-put-deep-computation-in-a-smaller-workspace","5. Perceiver: put deep computation in a smaller workspace"],["6-which-perceiver-is-allowed-to-generate-left-to-right","6. Which Perceiver is allowed to generate left to right?"],["7-run-the-mechanisms-then-try-real-movement-data","7. Run the mechanisms, then try real movement data"],["8-deeper-gradients-budgets-and-a-useful-evaluation-plan","8. Deeper: gradients, budgets and a useful evaluation plan"],["9-practice-implement-a-change-and-explain-its-effect","9. Practice: implement a change and explain its effect"],["10-references-another-way-to-learn-it","10. References & another way to learn it"]]}>A model can read a fact and still lose access to it later. Follow what each kind of memory keeps, calculate how it changes, and then build and inspect the mechanisms yourself.</LessonIntro>
<Prose>{"A note at the beginning of a document says, “The backup entrance is on the east side.” Much later, someone asks which entrance to use. A model must carry that earlier information forward or be able to consult it again. Merely accepting the whole document as input does not tell us whether it can answer."}</Prose>

<LongEntranceDrawing />

<Prose>{"Imagine reading the document through a small opening that shows only the last two messages. When the question arrives, the entrance note has disappeared. Reading the visible question more carefully cannot recover the missing direction. A useful system needs a deliberate way to carry information across that boundary."}</Prose>

<Prose>{"Look at what disappeared in the figure: the evidence, not the question. We will compare three ways of preserving useful evidence. "}<strong>{"Transformer-XL"}</strong>{" keeps earlier records available for later consultation. "}<strong>{"Griffin"}</strong>{" combines an updated summary with detailed access to the recent past. "}<strong>{"Perceiver"}</strong>{" reads a large available input into a smaller workspace where most subsequent processing happens. These are architectural choices about information flow; learning determines what each system actually preserves."}</Prose>

<Prose>{"This choice also matters when a hand movement captured on video must be identified as a line, curve or zigzag. Keeping only the path's average location is cheap, but it can erase its shape. Later we will train and inspect a small model on real hand trajectories, so the discussion ends with a concrete decision rather than a list of model names."}</Prose>

<Prose>{""}<strong>{"How to read this lesson."}</strong>{" Sections 1–2 establish the memory objects and a single weighted read. Sections 3–6 explain one architecture at a time: the problem it solves, a small example, the mechanism and then the formal detail. Try each lab after its worked example; changes appear immediately. Section 7 connects those operations to complete scratch and library programs and real data. Section 8 is a second-pass route through gradients, scaling and evaluation. Finish with the problems in section 9. You can take the architecture sections in separate sittings without losing the common question: "}<strong>{"what remains available when the next computation needs it?"}</strong>{""}</Prose>

<Prose>{"The "}<a href={"/learn/path/full-curriculum/attention-mechanism-bahdanau-luong?module=deep-learning-fundamentals"}>{"Bahdanau and Luong attention lesson"}</a>{" introduced attention as a way for a decoder to consult different encoder states. We recalculate that operation here, then change what it can consult. The later "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"self-attention"}</a>{", "}<a href={"/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals"}>{"transformer-block"}</a>{" and "}<a href={"/learn/path/full-curriculum/positional-encodings-sinusoidal-learned-rope-alibi?module=deep-learning-fundamentals"}>{"positional-encoding"}</a>{" lessons develop those building blocks more fully. No knowledge of their implementations is required here."}</Prose>

<H2>{"1. Three kinds of memory are different objects"}</H2>

<H3>{"Keep the record, update a summary, or make working notes"}</H3>

<Prose>{"Start with an ordinary task: record five temperatures and answer questions about them. If the question is “What was the second reading?”, keeping the five readings is a direct solution. If the question is “What is the running average?”, a sum and a count are enough; the individual readings can be discarded. Those two tasks need different kinds of memory."}</Prose>

<Prose>{"Neural models usually store a "}<strong>{"representation"}</strong>{" of an input: a list of feature values used by later computations. Such a list is called a "}<strong>{"vector"}</strong>{". Its entries need not be readable facts like “east”; they are numbers learned for the task. The crucial question is whether each earlier position still has its own accessible vector or has been combined into something else."}</Prose>

<Prose>{"There are three useful arrangements:"}</Prose>

<ul><li>{""}<strong>{"Keep separate records."}</strong>{" The next question can consult different earlier positions separately. A bounded collection of such stored representations is often called a "}<strong>{"cache"}</strong>{"."}</li><li>{""}<strong>{"Update a summary."}</strong>{" Each new input modifies the same fixed-size list of numbers. This repeatedly updated list is the "}<strong>{"recurrent state"}</strong>{". A sum and a count are a simple hand-designed example; a neural state learns what to track."}</li><li>{""}<strong>{"Make a small set of working notes."}</strong>{" Keep the large input available, but collect selected information into a few working vectors. These are "}<strong>{"latents"}</strong>{": internal representations inferred for the task. A collection of them is a latent array. Further computation happens among those vectors, and they may consult the original input again."}</li></ul>

<Prose>What must the next question still be able to address? Replace the message stream with five scalar records [6,1,8,2,0], so we can see exactly what is stored. The same values appear in all three arrangements.</Prose>

<LongMemoryObjectsDrawing />

<Prose>{"The drawing above follows the same five inputs. Under “Update a summary”, watch the state being updated: there is no separate slot from which to retrieve input 0. Under “Make working notes”, notice that the input bank remains available outside the smaller workspace. A latent bottleneck therefore differs from a stream that has already discarded its old inputs."}</Prose>

<H3>{"“Long context” can mean four different things"}</H3>

<Prose>{"Returning to the entrance note, accepting every message is only the first requirement. The answering computation also needs an information path from that note, enough capacity to retain what matters, and learned behavior that uses it. Separate these questions when reading a model description:"}</Prose>

<LongTable caption={"“Long context” can mean four different things"} headers={["Quantity","Question it answers"]} rows={[[<>{"Input length"}</>,<>{"How many positions does a computation receive?"}</>],[<>{"Direct attention span"}</>,<>{"Which earlier positions can this query consult individually at this layer?"}</>],[<>{"State or cache capacity"}</>,<>{"What representations are stored between steps or segments?"}</>],[<>{"Useful dependency length"}</>,<>{"How far back does the model actually use information successfully on this task?"}</>]]} />

<Prose>{"A recurrent model can process an arbitrarily long stream using bounded state while losing a particular early fact. A finite-window attention layer may receive a state that already summarizes older material. A latent model can read all pixels of an image without preserving every detail in its bottleneck. These are mechanisms to evaluate, rather than contradictory claims about a single “context length.”"}</Prose>

<Prose>{"Our document example needs selective recall. A temperature average is naturally compressible into two numbers; many independently requested facts are harder to compress without losing distinctions. This is why there is no single best memory object for every task. Next we need the operation that allows a question to consult the records that remain."}</Prose>

<H2>{"2. A small attention operation you can calculate"}</H2>

<H3>{"First combine the information; then explain how the weights arise"}</H3>

<Prose>{"Attention produces a task-dependent weighted mixture. For the entrance question, the current computation should give more weight to an entrance-related record than to a lunch announcement. The comparison part of a record is its "}<strong>{"key"}</strong>{"; the information it contributes is its "}<strong>{"value"}</strong>{". The request is the "}<strong>{"query"}</strong>{". Separate those roles: a record can be easy to match while carrying a small value, or hard to match while carrying a large one."}</Prose>

<LongWeightedDrawing />

<Prose>{"For a calculation you can follow exactly, replace word features with three scalar readings: 2, 4 and 8. Suppose the query assigns their keys relative supports of 2, 1 and 3. There are six units of support in total. The first reading receives 2/6 of the mixture, the second 1/6 and the third 3/6. Multiply each value by its share and add: (2×2 + 1×4 + 3×8)/6 = 32/6, about 5.333. Larger support means more influence on this read, not a claim that the source is more factually reliable."}</Prose>

<Prose>{"Read the figure from the shares to the contributions. The third reading owns half the mixture, so it contributes 4 to the final answer. The first two together contribute 4/3. This is the whole weighted-read mechanism. Neural attention adds a learned way to choose those shares."}</Prose>

<H3>{"Scores turn a question into a mixture"}</H3>

<Prose>{"An attention query is a vector expressing what information is requested. A learned "}<strong>{"linear projection"}</strong>{" multiplies a representation by a weight matrix to produce its query, key or value vector. The query and each key receive a comparison score. A "}<strong>{"dot product"}</strong>{" computes that score by multiplying matching coordinates and adding them; a larger result favors that key. Softmax then turns all the allowed scores into nonnegative weights summing to one."}</Prose>

<Prose>A score becomes a positive support by exponentiation, written exp(score). Each support then divides by the common total. The picture traces both inputs to every division.</Prose>

<LongSoftmaxDrawing />

<Prose>{"Here is the same recipe in notation, one step at a time: sⱼ is a comparison score; αⱼ is that record's share of the read; o is the resulting mixture. For one query q and available pairs (kⱼ,vⱼ):"}</Prose>

<Prose>{"Here dₖ counts query/key coordinates; bⱼ optionally changes a score using position; and 𝒜 contains the positions the query may use. The square-root factor controls score scale as the number of coordinates changes. For our scalar example dₖ=1, so the factor is 1. The sum sign means “add this term for every allowed record.”"}</Prose>

<div className="neural-equation"><MathBlock>{"s_j=\\frac{q^\\top k_j}{\\sqrt{d_k}}+b_j,\n\\qquad\n\\alpha_j=\\frac{\\exp(s_j)}{\\sum_{r\\in\\mathcal A}\\exp(s_r)},\n\\qquad\no=\\sum_{j\\in\\mathcal A}\\alpha_jv_j."}</MathBlock></div>



<Prose>{"We can now generate exactly the supports in the picture. Let q=1 and use keys ln 2, 0 and ln 3 with no positional bias. The natural logarithm is the inverse of exponentiation, so exp(ln 2)=2, exp(0)=1 and exp(ln 3)=3. Softmax normalizes these supports, giving the weighted read we already calculated:"}</Prose>

<div className="neural-equation"><MathBlock>{"o=\\frac{2(2)+1(4)+3(8)}{2+1+3}=\\frac{16}{3}."}</MathBlock></div>

<H3>{"A forbidden record gets no share at all"}</H3>

<Prose>How should a read handle a future measurement it is not allowed to know? Remove that donor before assigning shares.</Prose>

<LongWeightedDrawing masked />

<Prose>{"Suppose the third reading has not happened yet. A prediction made now may use 2 and 4, but cannot consult the future 8. We remove the third record before assigning shares. The remaining supports total 3; the weights become 2/3 and 1/3, and the answer is 8/3. Setting the third value to zero while keeping its support in the denominator would instead give 4/3. That incorrect answer shows why a "}<strong>{"mask"}</strong>{" must exclude a record from the entire read, not merely erase its visible value."}</Prose>

<LongShapeDrawing />

<Prose>{"For many queries, do one such read for each request. Two questions about five records require ten comparison scores and produce two answers. In a matrix, rows simply keep those questions separate. Arrange queries as Q with shape L×dₖ, keys as K with shape N×dₖ and values as V with shape N×dᵥ. QKᵀ contains L×N scores; weighting V produces L×dᵥ outputs. "}<strong>{"The number of output positions comes from the queries."}</strong>{" The array drawing above is bookkeeping for the individual reads you just followed, not a new operation."}</Prose>

<Prose>{"For next-token prediction, the representation at position i may use inputs through i and predict token i+1. A "}<strong>{"causal mask"}</strong>{" permits j≤i. For a complete-trajectory classification task, all measured points are already available before the classification is requested, so a noncausal read is appropriate. The mask follows the task's information boundary."}</Prose>

<H2>{"3. Transformer-XL: continue across segment boundaries"}</H2>

<H3>{"3.1 Why separate chunks forget"}</H3>

<Prose>{"Processing a long document in chunks is attractive: each chunk fits a manageable amount of work into memory. But imagine a chunk ending “Use the backup entrance on the east…” and the next beginning “…side.” Starting the second chunk with no earlier information has cut a connected thought in two. This is "}<strong>{"context fragmentation"}</strong>{". It can harm understanding even when the needed words are close together."}</Prose>

<Prose>{"The repair is to carry some already-computed records into the next chunk. Transformer-XL calls a chunk a "}<strong>{"segment"}</strong>{". When reading a new segment, its current positions ask questions; earlier stored representations join the current representations as possible donors. A query near the start can now consult the previous segment. The "}<a href={"https://research.google/blog/transformer-xl-unleashing-the-potential-of-attention-models/"}>{"authors' illustrated explanation"}</a>{" makes this segment boundary the central problem; the exact layer construction comes after our small trace below."}</Prose>

<Prose>{"That earlier memory is an additional set of allowed sources. It does not permit a query to look ahead within the new segment. We still apply the causal rule from section 2."}</Prose>

<H3>{"3.2 Follow a complete cache example"}</H3>

<Prose>{"Let the five records have values [6,1,8,2,0]. Record 0 is a strong match for our question: give it relative support 9, compared with support 1 for every other record. With scalar query 1, keys [ln 9,0,0,0,0] produce exactly those supports. This constructed example isolates access to a useful record; it is not a trained text model."}</Prose>

<LongSegmentDrawing />

<Prose>{"Process segments [0,1], [2,3], then [4]. Follow a cache of length 2 through the boundary. After the first segment it holds records 0 and 1. After the second, keeping only the newest two replaces them with records 2 and 3. When query 4 arrives, record 0 is gone even though it was read earlier. Cache length controls what can still be consulted directly."}</Prose>

<Prose>{"At the final query, compare three memory lengths:"}</Prose>

<LongTable caption={"Final-query answers for three memory lengths"} headers={["Old positions kept","Legal values","Output"]} rows={[[<>{"None, M=0"}</>,<>{"Current value 0"}</>,<>{"0"}</>],[<>{"Positions 2 and 3, M=2"}</>,<>{"8, 2, 0 with equal weights"}</>,<>{"10/3"}</>],[<>{"Positions 0–3, M=4"}</>,<>{"6, 1, 8, 2, 0 with weights proportional to 9,1,1,1,1"}</>,<>{"65/13=5"}</>]]} />

<Prose>{"The output is a soft combination, not a lookup returning exactly 6. The larger memory makes the strong matching key available again. With M=4, every query in this five-position example sees the same legal keys as the full causal calculation, so their outputs agree. This equality holds here because the projections and positions are fixed and every required key remains available."}</Prose>

<Prose>The lab below starts at the middle row of that comparison: L=2, M=2 and query 4. Raise M to 4. R0 becomes readable, and the answer moves from 10/3 to 5. Its value stayed 6; only access and the shares changed. Then inspect query 1 and edit a later record: the answer stays the same, because that record is in the future.</Prose>

<Prose>The <strong>Change</strong> menu opens the other questions. A record's key changes its share; its value changes what that share returns. The distance penalty β subtracts β for every step between the query and a record, so a larger β favours recent records. The record list lets you move, add, remove or exclude whole records.</Prose>

<LongMemoryFlowLab />

<H3>{"3.3 Put the cache into a layered model"}</H3>

<Prose>{"A neural "}<strong>{"layer"}</strong>{" turns input representations into new representations. A stack of layers repeats that transformation. The records entering one layer may therefore already contain information gathered by earlier layers. In Transformer-XL, an upper-layer read uses the lower layer's current representations together with stored lower-layer representations from the preceding segment."}</Prose>

<Prose>Which layer supplies the stored rows? The small example fixed its projections. Transformer-XL keeps earlier <em>lower-layer hidden vectors</em> and applies the current layer’s learned projections to them. Follow the row arrays across the segment boundary.</Prose>

<LongLowerLayerDrawing />

<Prose>{"In the diagram, first follow the solid forward path across the segment boundary. It answers “which values can the current computation use?” Then look at the stopped training path. Training can use those old values while treating their earlier creation as outside the current gradient calculation. This operation is called "}<strong>{"detaching"}</strong>{" or "}<code>{"stopgrad"}</code>{"; it changes credit assignment, not the value stored in memory. Section 8 calculates the difference explicitly."}</Prose>

<Prose>{"For layer ℓ in segment s, let Hₛ⁽ℓ⁻¹⁾ contain L current rows of width d and let Mₛ⁽ℓ⁻¹⁾ contain M stored rows of that same width. The following expression is just “put old and current donor rows together; ask questions only for the current rows”:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\widetilde H_s^{(\\ell-1)}\n=[\\operatorname{stopgrad}(M_s^{(\\ell-1)});H_s^{(\\ell-1)}],\n\\quad\nQ=H_s^{(\\ell-1)}W_Q,\n\\quad\nK=\\widetilde H_s^{(\\ell-1)}W_K,\n\\quad\nV=\\widetilde H_s^{(\\ell-1)}W_V."}</MathBlock></div>

<Prose>{"The semicolon joins rows, producing M+L donors. There are still L queries, so attention produces L current outputs. After the segment, retain the latest M appropriate hidden states for the next segment. The W matrices are the learned projections that create the query, key and value roles introduced in section 2."}</Prose>

<Prose>{"The "}<a href={"https://arxiv.org/pdf/1901.02860"}>{"Transformer-XL paper, sections 3.2–3.3"}</a>{" defines this layerwise recurrence and its relative-position construction. Detached memory still affects the current prediction, and parameters projecting that memory into current keys and values still receive gradients; only the history that created the stored tensor is detached."}</Prose>

<Prose>{"A real multilayer Transformer-XL can pass older information through representations that were themselves contextualized. Its indirect dependency paths differ from a single layer's list of visible positions. With the paper's one-segment memory construction, crossing a segment boundary also moves through a layer, giving a depth-dependent receptive field. A finite network and cache do not imply unlimited exact recall."}</Prose>

<Prose>What happens around the read? Attention returns an update to each current row. A <strong>residual</strong> adds that update to the original row, so a direct path remains. Row normalization recenters and rescales its feature coordinates; a feed-forward network then applies learned affine transforms with a nonlinear activation between them, independently at each position. The drawing below shows the parts; it changes a feature width inside the network without inventing extra time positions.</Prose>

<LongResidualBlockDrawing />

<Prose>Trace the two bypasses into their addition marks. The first carries the input row around attention; the second carries the intermediate row around its feature network. The drawing expands 4 features to 8 and returns to 4. The classifier in section 7 goes from 24 to 48 and back to 24, and normalizes before each update. Models differ in both choices.</Prose>

<H3>{"3.4 A reused position needs a coherent address"}</H3>

<Prose>{"Imagine numbering positions within every segment as 0,1,2,3. A cached token from local position 1 and a new token at local position 1 now carry the same absolute-position label. Reusing those labels creates ambiguity about temporal relationships."}</Prose>

<LongRelativeDrawing />

<Prose>The two rulers share an offset even though their absolute addresses change. Keep those addresses on the records when segments change; restarting every segment at zero confuses different locations. The simplest use of an offset is the lab's distance penalty: subtract β times the distance from each score.</Prose>

<Prose>The drawing reads the same five records with all four old rows kept and β=.5. R0 still matches best, but it is four steps away, so its share falls from 9/13 to about .357 and the answer from 5 to 3.4218.</Prose>

<LongSegmentDrawing name="distance-penalty" memory={4} beta={.5} />

<Prose>How can location affect a match in more than one way? Transformer-XL combines a content match with a relative-location match. In the drawing, q is the current query, k is one content key and r is the learned projection of the query-minus-key position row; u and v are shared learned vectors. Each dot product multiplies matching coordinates and sums them.</Prose>

<LongRelativeScoreDrawing />

<Prose>Follow the four branches: q·k asks whether this record matches the current content request; q·r lets this particular request prefer an offset; u·k is a shared content preference; v·r is a shared offset preference. Sum all four, then apply the single scale 1/√d, where d is the number of query/key coordinates. A current query can change its location preference; the scalar −β distance rule cannot express that full behavior.</Prose>

<MathBlock>{String.raw`S_{ij}=\big(q_i^\top k_j+q_i^\top r_{i-j}+u^\top k_j+v^\top r_{i-j}\big)/\sqrt d.`}</MathBlock>

<Prose>The relative rows are indexed by offsets, not by a donor’s segment-local slot. A relative-shift implementation rearranges the computed offset scores so that they line up with the query and key positions. The program in section 7.4 builds that alignment directly, which makes short final segments and masks easy to inspect.</Prose>

<Prose>An attention <strong>head</strong> is one learned set of query/key/value projections; several heads can ask different questions. In the four-term equation, the shared offset preference v is a learned score parameter; returned values vⱼ remain separate donor features.</Prose>

<Prose>{"To separate the two distance terms, temporarily set both content keys to zero. Use a constructed one-coordinate head whose projected distance features are +1 for a near key and −1 for a far key, with global distance parameter v=0.5. Transformer-XL learns its position features; these two are chosen by hand."}</Prose>

<LongTable caption={"Distance scores for two opposite queries"} headers={["Contribution","Near key: r=+1","Far key: r=−1"]} rows={[[<>{"Global distance term v r, for either query"}</>,<>{"+0.5"}</>,<>{"−0.5"}</>],[<>{"Query-dependent distance term q r when q=+1"}</>,<>{"+1"}</>,<>{"−1"}</>],[<>{"Total distance score when q=+1"}</>,<>{"+1.5"}</>,<>{"−1.5"}</>],[<>{"Query-dependent distance term q r when q=−1"}</>,<>{"−1"}</>,<>{"+1"}</>],[<>{"Total distance score when q=−1"}</>,<>{"−0.5"}</>,<>{"+0.5"}</>]]} />

<Prose>{"The global term always favors the near key in this example. Changing the query reverses the other term strongly enough that the far key now wins. This is the benefit of a query-dependent distance preference: the current question can call for different temporal relationships. A fixed recency penalty cannot reverse its preference that way. In the full score, content terms can change the winner again; relative distance alone does not determine attention. "}<a href={"https://arxiv.org/pdf/1901.02860"}>{"Transformer-XL, §3.3"}</a>{""}</Prose>

<Prose>{"The lab and the first program add −β(i−j) to the score. That is a plain recency preference, "}<strong>{"not Transformer-XL's full positional formula"}</strong>{". It shows how recency can compete with a content match. The later positional-encoding lesson explains sinusoidal features, RoPE and other constructions separately."}</Prose>

<H2>{"4. Griffin: keep a recurrent summary and consult nearby detail"}</H2>

<H3>{"4.1 Why ignoring a new input can still erase an old one"}</H3>

<Prose>{"A cache grows by keeping more records. A recurrent model has another option: keep updating the same small workspace. Imagine tracking whether an important event occurred while many uninformative events pass by. A state value of .6 might represent the event's current influence. If each update retains only 80% of the previous state, the next value is .48—even when the new input is zero. Silence does not automatically mean “leave memory alone.”"}</Prose>

<LongRetainWriteDrawing previous={.6} input={0} inputGate={1} retention={.8} simple caption="The ⊗ marks multiply; the ⊕ mark adds. With zero input nothing is written, while the old state still shrinks." />

<Prose>{"Separate the two contributions to an update: "}<strong>{"keep some of the old state, then add some of the new signal"}</strong>{". Write the old state as hₜ₋₁, the incoming number as xₜ and the new state as hₜ. A simple update is"}</Prose>

<div className="neural-equation"><MathBlock>{"h_t=a h_{t-1}+b x_t."}</MathBlock></div>

<Prose>{"Here a controls retention and b controls injection. Start from zero, set a=.8 and b=.6, and send one input of 1 followed by five zeros. The states are .6, .48, .384, .3072, .24576 and .196608. The first event is still influential, but repeated multiplication by .8 has weakened it. Unlike the cache, there is no separate old record to reopen."}</Prose>

<Prose>{"Griffin uses learned controls called "}<strong>{"gates"}</strong>{" to change this behavior. An input gate, written i, controls the new signal; a recurrence gate controls how much old state survives. To distinguish them, keep the current input at zero. Closing its input gate does nothing: the new signal was already zero. Holding the old state requires changing retention instead. Section 4.2 shows how the recurrence gate does that, and then lets you change both gates."}</Prose>

<H3>{"4.2 How the two gates set the update"}</H3>

<Prose>{"Griffin's "}<strong>{"real-gated linear recurrent unit"}</strong>{", or "}<strong>{"RG-LRU"}</strong>{", makes those gates depend on the current input. A sigmoid turns a learned score into a number between 0 and 1. A learned base a between 0 and 1 sets a coordinate's decay behavior; the recurrence gate rₜ changes its effective retention to aₜ=a"}<sup>{"c·rₜ"}</sup>{". The scale c is 8 in the paper. With a=.8 and rₜ=1/8, retention is .8. As rₜ approaches zero, retention approaches 1."}</Prose>

<Prose>{"The incoming multiplier is √(1−aₜ²). Thus keeping more old state also reduces the scale of the injected signal. With retention .8, that multiplier is √(.36)=.6. With retention approaching 1, it approaches zero. These are coupled choices, not two arbitrary coefficients that can both be turned up without consequence."}</Prose>

<LongGateGenerationDrawing />

<Prose>The gate drawing keeps input features separate from state features. The diagonal blocks mix groups of current input coordinates to produce gates; the state update itself multiplies each state coordinate independently. This differs from the hidden-state-dependent gates in the RNN lesson.</Prose>

<Prose>{"We can now write the full vector update. A vector contains several state coordinates; the symbol ⊙ means multiply matching coordinates separately. σ is the sigmoid, W and b are learned gate weights and offsets, and iₜ is the input gate:"}</Prose>

<div className="neural-equation"><MathBlock>{"r_t=\\sigma(W_r x_t+b_r),\\qquad\ni_t=\\sigma(W_i x_t+b_i),\\qquad\na_t=a^{c r_t},"}</MathBlock></div>

<div className="neural-equation"><MathBlock>{"h_t=a_t\\odot h_{t-1}\n+\\sqrt{1-a_t^2}\\odot(i_t\\odot x_t)."}</MathBlock></div>

<Prose>{"Read the last line as two paths meeting: aₜ⊙hₜ₋₁ retains old state; √(1−aₜ²)⊙(iₜ⊙xₜ) admits new signal. The input gate iₜ controls only the signal inside that second path. The recurrence gate rₜ changes both retention and its normalization. This is the update in "}<a href={"https://arxiv.org/pdf/2402.19427"}>{"Griffin, section 2.4"}</a>{"."}</Prose>

<RetentionFigure />

<Prose>{"Follow the two curves above through the zero-input interval. Both start at .6. Their later difference comes entirely from how much old state survives; no later event adds a signal. The lab below computes the same two curves."}</Prose>

<Prose><strong>Why couple the scale this way?</strong> More retention leaves less room for a fresh innovation. The variance calculation below makes that design precise, with assumptions rather than a promise that training preserves a unit-variance distribution.</Prose>

<Prose>Under <em>fixed</em> coefficients and independent zero-mean old state and input, each with variance 1, the write path contributes (1−a²)i² to variance. The simple balance a²+(1−a²)=1 therefore applies when i=1, or when the already gated innovation is independently normalized to variance 1. Learned gates depend on the input: conditioning on their values can break independence and alter the input distribution. This is an explanatory design calculation, not a guarantee of conditional variance preservation in a trained model.</Prose>

<Prose>{"For the six-step impulse above, use r₁=1/8 and r₂…r₆=.001. The final state is about .594668, close to the first state's .6. If we only set the later input gates to zero while leaving rₜ=1/8, the final state remains .196608. The inputs were already zero; stopping input admission did not stop the recurrence from decaying."}</Prose>

<Prose>What does each event leave in the final state? The bars in the lab show the state after every event, and the circuit under them opens one event's update. Select events 2 to 6 one at a time and set r to .001: the final state climbs to .594668. Reset, then set the input gate i of those events to 0 instead: the final state stays .196608.</Prose>

<Prose>Next give one event a negative input. Its write can cancel part of the old state; neither the state nor a contribution is a probability. Under <strong>Start and base</strong>, change the initial state or the learned base. Under <strong>Event order</strong>, reverse the events together with their gates, or add a silent event and watch everything decay once more.</Prose>

<LongRecurrenceFlowLab />

<H3>{"4.3 Give the summary a nearby detailed view"}</H3>

<Prose>{"The recurrence solves one problem—carrying an influence forward in bounded state—but its summary cannot expose every earlier record separately. Griffin combines it with "}<strong>{"local sliding-window attention"}</strong>{": a read that keeps nearby positions individually accessible. Recent exact detail and older compressed influence can therefore take different routes."}</Prose>

<LongGriffinHybridDrawing />

<Prose>{"The published Griffin construction repeats two recurrent blocks followed by one local-attention block; the usual attention window in that study is 1,024 tokens. In the drawing above, follow each old state into its recurrent block and the updated state into its next-token storage, separately from the recent key/value rows. An old event can affect the state without still occupying a directly readable attention slot."}</Prose>

<Prose>{"To connect this memory picture to the implementation, open one recurrent block. It projects each input into two branches. One branch first mixes a few recent timesteps with a "}<strong>{"causal depthwise temporal convolution"}</strong>{": each channel has its own short filter, which uses the present and past rather than the future. RG-LRU then carries that filtered signal through time. The other branch supplies a nonlinear gate. Multiplying the branches controls which processed features pass on; a final projection restores the model width."}</Prose>

<Prose>What is inside either recurrent block? This cutaway follows one current row through the short temporal filter and RG-LRU on one branch, GELU on the other, then their product and a projected residual update. The four temporal slots belong to the convolution; they are not the local attention window.</Prose>

<LongGriffinBlockDrawing />

<Prose>{"Residual connections add a block's update to its incoming representation, normalization controls feature scale, and a gated feed-forward block transforms features at each position. These supporting pieces do not change which earlier records are directly stored. The "}<a href={"https://developers.googleblog.com/gemma-explained-recurrentgemma-architecture/"}>{"official RecurrentGemma walkthrough"}</a>{" illustrates how the branches and dimensions fit together. Its released model settings and Griffin's paper settings should be read separately; “local attention” does not imply one universal window size."}</Prose>

<Prose>{"A local-attention cache is bounded once its window is full. A recurrent block also needs its state and the short convolution history. Dense projection and feed-forward weights remain part of the model. “Memory independent of stream length” refers to the bounded recurrent/cache state under a fixed architecture, not to the entire training computation or arbitrary batch size."}</Prose>

<Prose>{"The next lesson studies state-space models in depth. The Griffin paper does not derive RG-LRU from a continuous-time system, and its update is not the Mamba update, although the diagrams look alike."}</Prose>

<H2>{"5. Perceiver: put deep computation in a smaller workspace"}</H2>

<H3>{"5.1 Why one average can lose the answer"}</H3>

<Prose>{"Sometimes the whole input is already available: an image, a recorded sound or a hand's measured path. There is no need to predict before its later elements arrive. The problem is the amount of computation needed to reason about the full collection repeatedly."}</Prose>

<PathMeanCollisionFigure />

<Prose>{"A tempting shortcut is to replace a path with its average coordinate. But consider five evenly spaced horizontal positions from 0 to 1. In path A, all heights are .5. In path B, the heights are [.5,.75,0,.75,.5]. Both average to (.5,.5), even though one is straight and the other changes direction. If a classifier receives only that average, the lost shape is unavailable to it."}</Prose>

<Prose>{"Look at the path before the center mark. Their centers agree; their geometries do not. This is the reason to learn several selective summaries rather than automatically average everything. It does not prove a particular learned model will succeed—we will test that question on real trajectories in section 7."}</Prose>

<H3>{"5.2 Learn a few questions instead of processing every input pair"}</H3>

<Prose>{"Perceiver makes a smaller working array of learned vectors called "}<strong>{"latents"}</strong>{". Think of each starting latent as a trainable request for information. Its initial numbers are model parameters shared across examples. After it reads an input, its updated numbers depend on that particular example. The model learns useful requests through the training task, not through hand-written names such as “find a curve.”"}</Prose>

<Prose>Here K counts workspace rows in the drawings; the Perceiver papers also write this count as N. A batch of independent examples is a separate axis. None of these row counts is the number of feature coordinates inside one vector.</Prose>

<Prose>{"Each latent asks a query of the original input records, using the attention operation from section 2. If there are N latent queries and T input records, there are N×T comparison scores and N resulting vectors. This is "}<strong>{"cross-attention"}</strong>{" because queries and donor records come from different arrays. The resulting latents can then attend to one another—"}<strong>{"self-attention"}</strong>{" within that N-row workspace—using N×N comparisons."}</Prose>

<LongLatentProcessDrawing />

<Prose>{"The drawing above shows two different activities. Follow a read from the input bank into the workspace; then follow processing among the workspace vectors. The large input bank stays available. After working with the first read, updated latents can ask it another, better-informed question."}</Prose>

<Prose>{"Thus Perceiver has two kinds of depth: processing the current latents and rereading the original input. It often chooses N much smaller than T, so most deep processing happens in the smaller array. Sharing weights across repeated blocks reduces parameter duplication while still doing another computation with updated data. These choices are described in "}<a href={"https://proceedings.mlr.press/v139/jaegle21a/jaegle21a.pdf"}>{"Perceiver, section 3.1"}</a>{". They change the computation performed; they do not promise to reproduce the output of full input-to-input attention."}</Prose>

<H3>{"5.3 Calculate two different summaries"}</H3>

<Prose>{"Use three records tagged earlier, middle and later, with numerical position keys [−1,0,1] and values [2,6,10]. Give the first read a preference for earlier positions: relative supports 4:2:1. Give the second the opposite preference, 1:2:4. Each has seven shares in total. Their weighted summaries are"}</Prose>

<LongLatentArraysDrawing />

<Prose>The two question rows generate two complete weight rows. Multiply each by the same three values; the returned object has two rows, one per question. Here each returned row has a single coordinate so every contribution fits a hand calculation.</Prose>

<div className="neural-equation"><MathBlock>{"z_1=(4\\cdot2+2\\cdot6+1\\cdot10)/7=30/7,\n\\quad\nz_2=(1\\cdot2+2\\cdot6+4\\cdot10)/7=54/7."}</MathBlock></div>

<Prose>{"The first workspace vector summarizes earlier values more strongly; the second summarizes later values more strongly. Their joint representation contains information that a single uniform mean would lose. A learned model can use richer keys and queries; this hand example isolates the read operation."}</Prose>

<Prose>{"Those supports come from ordinary attention, not a new mixing rule. A scalar query −ln 2 multiplied by keys [−1,0,1] gives scores [ln 2,0,−ln 2]. Exponentiation gives [2,1,1/2], whose normalized weights are [4/7,2/7,1/7]. Query +ln 2 reverses the preference. Query zero makes all scores equal, giving the uniform mean. The lab in section 5.4 moves continuously between these behaviors."}</Prose>

<Prose>{"A uniform query gives the mean 6 for both [2,6,10] and [0,6,12]. If a later computation receives only that single mean, it cannot distinguish those two inputs. Once the inputs have collapsed to an identical representation, any deterministic downstream function must give them the same output. This is a concrete bottleneck failure, not a claim that every one-latent nonlinear model is exactly a mean."}</Prose>

<H3>{"5.4 Order must travel with the record"}</H3>

<Prose>{"Suppose the path is stored in a file and you rearrange its rows. If each point keeps its original timestamp, you have changed storage order, not the path. If you give those points new timestamps, you have changed which movement happened when. A model should distinguish those edits."}</Prose>

<Prose>{"If keys and values are permuted together, cross-attention with fixed latent queries produces the same result. The score columns and their corresponding values move together, so the weighted sum is unchanged. This is desirable for a storage reordering, but it means that order must be represented if it matters to the task."}</Prose>

<Prose>{"Perceiver supplies position features alongside input features, commonly Fourier features for spatial or temporal coordinates. In the trajectory program, each point carries a normalized position from −1 to 1."}</Prose>

<LongTaggedDrawing />

<Prose>What can a few question rows tell apart? The lab reads two streams that share the same tags: A=[2,6,10] and B=[0,6,12]. Two opposite questions separate them. Press <strong>One uniform</strong>, and both streams return 6: their difference is lost. Adding rows helps only when the added questions return something different.</Prose>

<Prose>Then use <strong>Record list</strong>. Rotating whole records leaves every answer alone, because each tag travels with its value. Rotating only the values changes the answers. Under <strong>One record</strong>, another tag moves a value to a different place in the order, while another value keeps its place.</Prose>

<LongLatentFlowLab />

<LongTaggedDrawing fourier />

<Prose>{"A Fourier feature expands a coordinate x into sine/cosine measurements at selected frequencies: for example, [x, sin(πx), cos(πx)]. At x=0 this is [0,0,1]; at x=1/2 it is [1/2,1,0]. Adding more frequencies gives the learned projections several spatial scales to combine. The original coordinate helps distinguish positions that a periodic component alone would identify. For d coordinate dimensions and K frequency pairs per coordinate, this concatenation has d(2K+1) entries. It supplies location information; it does not change the paired-permutation argument. Our small classifier uses the raw order tag alone, which keeps its input easy to read."}</Prose>

<H3>{"5.5 Ask for outputs at the places you need them"}</H3>

<Prose>{"Our path task needs one class label. Other tasks need an answer at every location—for example, the motion of each pixel between two images. The number of answers need not equal the size of the internal workspace. "}<strong>{"Perceiver IO"}</strong>{" adds an attention read on the output side: each requested output supplies a query, and the processed latent array supplies the keys and values. Original Perceiver instead aggregated its latents for tasks such as classification."}</Prose>

<LongOutputQueriesDrawing />

<Prose>{"An output query might specify a pixel coordinate, a language position or a desired modality. A coordinate alone does not determine the answer; the query asks the learned decoder to extract the relevant information from the latents. In the drawing above, count the requests, then count the returned rows. Four requests produce four answer vectors even though there are only two latent donors."}</Prose>

<Prose>{"If there are O output queries, the output has O rows. For example, four output-coordinate queries can request four motion vectors from the same two latent vectors. The output size is independent of the number of input rows and of the chosen number of latents. What can be accurately reconstructed still depends on the information those latents retained. "}<a href={"https://arxiv.org/pdf/2107.14795"}>{"Perceiver IO, sections 3.1–3.2"}</a>{"."}</Prose>

<Prose>{"The interesting connection is that attention becomes an "}<strong>{"interface between array sizes"}</strong>{", not only a way to relate words. Input queries move information into a working representation; output queries specify what information to read from it. The later cross-attention-architectures lesson uses this perspective to connect modalities and pretrained systems."}</Prose>

<H2>{"6. Which Perceiver is allowed to generate left to right?"}</H2>

<Prose>{"The movement classifier sees a finished recording before answering. A model generating a sentence has a different job: when predicting the next word, that word must still be unknown to it. This is why we cannot simply reuse an unrestricted full-input latent array for every prediction."}</Prose>

<Prose>{"Original Perceiver uses noncausal attention and can read the whole observed input for classification. If an early language-model output consults a latent that already encoded its future target, the answer has leaked into the computation. Blocking a direct connection to the target does not help if an indirect route remains open. The mask must protect every path to the answer."}</Prose>

<Prose>{""}<strong>{"Perceiver AR"}</strong>{" aligns a smaller number of latents with selected final input positions. A latent corresponding to input position i may cross-attend only to positions j≤i; it predicts token i+1. Latent self-attention also uses the causal order. Both stages must preserve the information boundary."}</Prose>

<Prose>{"For input positions 0,1,2,3,4, take latents aligned with positions 3 and 4. The first may read inputs 0–3 and predict token 4. The second may read inputs 0–4 and predict token 5. During latent self-attention, the first latent cannot read the second: that second latent has already seen input 4, which is the first latent's target."}</Prose>

<Prose>{"In the grid below, check each latent against the inputs it may know. Then follow the route between latents: the earlier one must not consult the later one. The last line of the drawing spells out the detour from input 4 that opens if it does."}</Prose>

<Prose>Every allowed score in the lab is equal, so each read is a plain mean. z₃ may read inputs 0–3 and gets 1.5; z₄ reads all five and gets 2. Clear <strong>Hide z₄ from z₃</strong>, and z₃ returns 1.75 although its own input mask is still correct. Now move input 4: the answer for token 4 follows it.</Prose>

<LongCausalFlowLab />

<Prose><strong>Deeper: what can an autoregressive cache remember indirectly?</strong> Perceiver AR’s Appendix E.3 notes that a reused latent may have absorbed input from a much earlier active bank. When it enters a newer latent, its influence can outlive the current direct window. Repeated activation reuse can therefore create a train/inference reach mismatch. The authors’ strategy periodically recomputes a reduced latent buffer from the active input, then grows it again. This is a different problem from caching fixed input keys and values.</Prose>

<Prose>{"The "}<a href={"https://icml.cc/media/icml-2022/Slides/17886.pdf"}>{"authors' ICML presentation slides, pages 3–10"}</a>{" build this input/query/target alignment incrementally. The "}<a href={"https://proceedings.mlr.press/v162/hawthorne22a/hawthorne22a.pdf"}>{"Perceiver AR paper"}</a>{" describes the architecture and training/inference choices. A latent bottleneck does not make every Perceiver variant a streaming recurrent model: rereading a long input and updating a fixed recurrent state are different ways to run."}</Prose>

<Prose>{"Return to the document question. Transformer-XL may keep the entrance note's vector if it remains in memory, or pass its influence indirectly through later states. Griffin may preserve it in recurrent state while consulting recent text explicitly. A Perceiver read can consult it directly while the input remains available, provided the learned queries and latent capacity preserve what the task needs. Those are testable paths, not guarantees that every trained model will answer correctly."}</Prose>

<H2>{"7. Run the mechanisms, then try real movement data"}</H2>

<H3>{"7.1 The small calculations"}</H3>

<Prose>{"You have now calculated a weighted read, watched records leave a cache, separated retention from injection, and built different latent summaries. The first program turns those same small examples into reusable functions. It is the shortest route from the diagrams to an implementation you can inspect."}</Prose>

<Prose>{"Download "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/sequence_mechanisms.py"}>sequence_<wbr />mechanisms.py</a>{". This complete NumPy program implements attention, a segmented memory trace, the scalar gated recurrence and the latent calculations. It also checks selected "}<strong>{"invariances"}</strong>{": changes to representation, such as jointly reordering keys and values, that should leave the result unchanged."}</Prose>

<Prose>{"Use Python 3.12 or later:"}</Prose>

<CodeBlock language={"text"}>{"python -m venv .venv\npython -m pip install numpy\npython sequence_mechanisms.py"}</CodeBlock>

<Prose>{"Activate that environment before the "}<code>{"python -m pip"}</code>{" command, or use its Python executable explicitly. On Windows the executable is "}<code>{".venv\\Scripts\\python.exe"}</code>{"; on macOS/Linux it is "}<code>{".venv/bin/python"}</code>{". The script writes "}<code>{"checked-results.json"}</code>{" beside itself and prints six results, shown after the program."}</Prose>

<Prose>{"Read the following code as five actions: compare every query with the keys; exclude forbidden records; exponentiate stable scores; divide by the total support; mix the values. The "}<code>{"@"}</code>{" operator performs matrix multiplication, and "}<code>{".T"}</code>{" swaps a matrix's rows and columns. Each row stays one question throughout:"}</Prose>

<CodeBlock language={"python"}>{"scores = query @ keys.T / math.sqrt(keys.shape[1])\nscores = np.where(allowed, scores, -np.inf)\nweights = np.exp(scores - scores.max(axis=-1, keepdims=True))\nweights /= weights.sum(axis=-1, keepdims=True)\noutput = weights @ values"}</CodeBlock>

<Prose>{"Every query must have at least one legal key. Subtracting the row maximum preserves softmax while avoiding unnecessarily large exponentials. The program's reusable function also accepts a positional bias. The memory example fixes its projections and leaves out the rest of a neural network, so you can see exactly which input changed an output."}</Prose>

<LongContextProgram file="sequence_mechanisms.py" title="Attention, segment memory, gated recurrence and latent reads from scratch" />

<Prose>The program prints this with Python 3.12.8 and NumPy 2.4.4:</Prose>

<CodeBlock language={"text"}>{"Final output with memory 0: 0.000000\nFinal output with memory 2: 3.333333\nFinal output with memory 4: 5.000000\nImpulse state after six steps, ordinary decay: 0.196608\nImpulse state after six steps, near-hold gates: 0.594668\nTwo latent outputs: 4.285714, 7.714286"}</CodeBlock>

<Prose>{"These are the hand calculations made executable: 4.285714 and 7.714286 are 30/7 and 54/7 from section 5. Start by changing one value in the latent example. The weights remain fixed because its keys and queries did not change, so the output change equals that value's change multiplied by its attention weight. This gives you a small independent check before modifying the attention function itself."}</Prose>

<H3>{"7.2 A complete trainable latent classifier"}</H3>

<Prose>{"Now ask a real question: "}<strong>{"Can a compact representation of a hand's path identify which of fifteen movement classes it belongs to?"}</strong>{" The UCI Libras Movement dataset has 360 hand trajectories extracted from videos: forty-five ordered two-dimensional positions per trajectory, followed by a class label. Its classes include circles, arcs, straight lines, waves and zigzags. These coordinates describe one hand's movement; they are not a complete representation of sign-language meaning. "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI collection description and CC BY 4.0 license"}</a>{"."}</Prose>

<Prose>{"A point is a measured hand centroid at a selected video frame. The collectors normalized the videos into forty-five sampled positions. We therefore know the point order, but do not infer exact time intervals, hand speed in meters per second or physical distances from these unit-space coordinates. The metadata describes four performers and two sessions; individual rows do not identify performer or session."}</Prose>

<Prose>{"To make the experiment meaningful, give each trajectory one job. "}<strong>{"Fit"}</strong>{" rows change the model's parameters. "}<strong>{"Validation"}</strong>{" rows help choose when to stop fitting. "}<strong>{"Test"}</strong>{" rows assess the resulting choice after those decisions. A copy of the same path must not appear on both sides of that assessment; otherwise apparent recognition could partly be repetition."}</Prose>

<LongSplitDrawing />

<Prose>{"Before splitting, we found thirty duplicate copies of trajectories, all with matching labels. Keeping the first occurrence of each exact coordinate sequence leaves 330 distinct trajectories. Within each class, a fixed NumPy seed of 73 determines a permutation. Reserve the last four trajectories for test; use the first two-thirds, rounded down, for fitting and the rest for validation. This gives "}<strong>{"220 fit, 50 validation and 60 test trajectories"}</strong>{", with no exact coordinate sequence crossing roles. Because rows lack performer/session identifiers, this experiment cannot establish performance on a new performer or recording session."}</Prose>

<Prose>{"These forty-five-point sequences are a practical CPU exercise in latent sequence processing. They let us inspect learned reads and compare ways of preserving shape. They do not measure long-context language-model performance."}</Prose>

<Prose>{"Download "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/movement_libras.data"}>movement_<wbr />libras.data</a>{" and "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/latent_trajectory_classifier.py"}>latent_<wbr />trajectory_<wbr />classifier.py</a>{" into one directory. The "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/data-provenance.md"}>{"data record"}</a>{" gives the attribution, the role of every row, the duplicate handling and the exact transformations. The program runs offline once dependencies are installed:"}</Prose>

<CodeBlock language={"text"}>{"python -m pip install numpy torch scikit-learn\npython latent_trajectory_classifier.py"}</CodeBlock>

<Prose>{"Every result below comes from one run with PyTorch 2.14.0+cpu, NumPy 2.3.5 and scikit-learn 1.9.1. Another version can train slightly different weights: with PyTorch 2.6.0 and NumPy 2.4.4, the N=4, seed 11 fit chose epoch 78 instead of 75 and made 61, 28 and 26 fit, validation and test errors instead of 68, 29 and 28. The other three latent fits matched. The program uses two CPU threads and writes "}<code>{"trajectory-results.json"}</code>{" and "}<code>{"small-fits.npz"}</code>{". The latter stores the small learned arrays and selected read weights."}</Prose>

<Prose>{""}<strong>{"First give simpler methods a fair attempt."}</strong>{" A baseline is a comparison that tells us what the new machinery adds. Transform each coordinate using the fixed rule 2x−1, then average the forty-five x coordinates and forty-five y coordinates. A logistic classifier receives just those two center coordinates. This is the same information loss shown by the straight and zigzag paths in section 5."}</Prose>

<Prose>{"A second logistic classifier receives all ninety coordinates in their original order. It can distinguish shapes that share a center, although its decision function is linear in the coordinates. Both baselines use C=1, fit only the fit rows and use no learned preprocessing across roles. The "}<a href={"/learn/path/full-curriculum/linear-logistic-regression?module=classical-ml"}>{"linear and logistic regression lesson"}</a>{" develops these classifiers; here the comparison asks whether preserving shape matters more than adding a complicated model."}</Prose>

<Prose>{""}<strong>{"Then learn which information to gather."}</strong>{" The latent model appends an ordinal tag running from −1 to 1 to each coordinate pair. Each of the forty-five rows now has three numbers: x, y and order. A learned projection turns each row into 24 features. N learned latent vectors read those features, interact with each other and pass through a feed-forward block. The model repeats that read/process step once with shared weights, averages the final latents and produces fifteen "}<strong>{"logits"}</strong>{"—unrestricted numerical scores, one for each class. Softmax converts them into class probabilities. We compare N=1 and N=4 under the same protocol."}</Prose>

<LongTrajectoryArchitectureDrawing />

<Prose>{"Read the diagram from measured geometry to model features. The ordinal tag tells the model where a point belongs in the movement; it is neither another spatial coordinate nor a measurement of elapsed seconds. Count rows at each transition: forty-five input rows can feed one or four latents while the answer still has fifteen class scores."}</Prose>

<Prose>Inside each processing round, follow the three full-array bypasses and the normalization feeding each update.</Prose>

<LongClassifierRoundDrawing />

<Prose>{"The central loop follows that diagram. "}<code>{"cross"}</code>{" reads input records; "}<code>{"self_attention"}</code>{" lets the working vectors exchange information; "}<code>{"feedforward"}</code>{" transforms each working vector's features. Each "}<code>{"latent + update"}</code>{" is a residual update, preserving a path for the current representation while adding new information:"}</Prose>

<CodeBlock language={"python"}>{"inputs = self.input_projection(frames)\nlatent = self.latent.unsqueeze(0).expand(len(frames), -1, -1)\nfor _ in range(2):\n    update, weights = self.cross(self.cross_norm(latent), inputs, valid)\n    latent = latent + update\n    normalized = self.self_norm(latent)\n    update, _ = self.self_attention(normalized, normalized)\n    latent = latent + update\n    latent = latent + self.feedforward(self.final_norm(latent))\nlogits = self.classifier(latent.mean(dim=1))"}</CodeBlock>

<Prose>{"The complete file defines the projections, attention, normalization, feed-forward block, duplicate handling, data roles, training, metrics and saving. First trace "}<code>{"inputs"}</code>{": it stays available across both rounds. Then trace "}<code>{"latent"}</code>{": it changes after every update. The second round reuses the same learned projection parameters, but its updated queries generally produce different attention weights over the input records. This is a small Perceiver-style classifier with inspectable dimensions, rather than a reproduction of the research model's scale."}</Prose>

<LongContextProgram file="latent_trajectory_classifier.py" title="Read the complete trainable classifier, baselines and evaluation program" />

<Prose>{""}<strong>{"How do the starting queries learn what to ask?"}</strong>{" Training penalizes assigning low probability to the recorded class. For a trajectory with true class c, cross-entropy is −ln p(c). Its derivative with respect to logit k is pₖ−1[k=c], where the indicator is 1 for the correct class and 0 otherwise. At uniform predictions, the correct logit's derivative is −14/15 and each other derivative is +1/15. Subtracting a small multiple of this gradient raises the correct score relative to the others."}</Prose>

<Prose>{"Backpropagation carries that signal through the classifier, latent processing and attention reads to the starting queries and projections. No separate labels say where each latent should look. The classification objective supplies the training signal. Pass logits, not precomputed probabilities, into PyTorch's "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.CrossEntropyLoss.html"}>{"CrossEntropyLoss"}</a>{", which performs the required stable log-softmax internally."}</Prose>

<Prose>{"Train for eighty full-batch epochs with Adam at learning rate .005. Each run keeps the epoch with the lowest validation cross-entropy. The latent counts (1 and 4), the seeds (11 and 29) and the training settings are fixed before any test result is read."}</Prose>

<Prose>What did the selected models achieve? Compare all six on the same paths. A mark farther to the left means fewer errors; validation and test have different totals.</Prose>

<TrajectoryEvidenceFigure />

<LongTable caption={"All six models on the same paths"} headers={["Model","Seed","Stored parameters","Selected epoch","Fit errors /220","Validation errors /50","Test errors /60"]} rows={[[<>{"Mean coordinates + logistic"}</>,<>{"—"}</>,<>{"45"}</>,<>{"—"}</>,<>{"183"}</>,<>{"45"}</>,<>{"54"}</>],[<>{"Ordered coordinates + logistic"}</>,<>{"—"}</>,<>{"1,365"}</>,<>{"—"}</>,<>{"35"}</>,<>{"17"}</>,<>{"22"}</>],[<>{"One latent"}</>,<>{"11"}</>,<>{"7,815"}</>,<>{"80"}</>,<>{"95"}</>,<>{"36"}</>,<>{"32"}</>],[<>{"One latent"}</>,<>{"29"}</>,<>{"7,815"}</>,<>{"68"}</>,<>{"67"}</>,<>{"24"}</>,<>{"25"}</>],[<>{"Four latents"}</>,<>{"11"}</>,<>{"7,887"}</>,<>{"75"}</>,<>{"68"}</>,<>{"29"}</>,<>{"28"}</>],[<>{"Four latents"}</>,<>{"29"}</>,<>{"7,887"}</>,<>{"72"}</>,<>{"90"}</>,<>{"30"}</>,<>{"34"}</>]]} />

<Prose>{"The mean baseline makes 54/60 errors: knowing a path's center is a poor substitute for its shape. The ordered linear model makes 22/60 errors, about 36.7%, and outperforms all four small latent runs here. The latent models improve on the mean baseline, but their 25–34 test errors show that having learnable selective reads is not enough to make fitting reliable on this small sample. Four latents do not consistently beat one."}</Prose>

<Prose>{"This comparison is useful precisely because it separates representational possibility from achieved performance. The models are not parameter-matched; the simple ordered baseline starts with a helpful representation. Two seeds show how much the result can move, not which architecture is better in general."}</Prose>

<Prose>{"How did the loss move while a latent model trained? The plot shows fit and validation loss for each of the four runs. The epoch with the lowest validation loss is the one the table reports."}</Prose>

<LongMeasuredHistory />

<Prose>What does a fitted model read on one path, and which edits change its answer? The lab computes the fitted N=4, seed 29 model in your browser; nothing is trained. The path runs from the white ring to the white square. As in a video frame, y is measured from the top. A larger purple disc means a larger weight in the model's second read. The discs show one latent row at a time; choose another with <strong>Latent row</strong>, under <strong>Path, model</strong>. The bars show the four most probable classes, and a white tick marks each probability on the unedited path.</Prose>

<Prose>Choose <strong>One point</strong> and move point 1 to x=0. The winner changes from class 1 to class 15. Undo the edit and move point 23 to x=0 and y=0: the probabilities shift, but class 1 still wins. A winning label hides every change that stays on its side of the boundary. You can also drag a point, hide it, or pick another of the 50 validation paths.</Prose>

<Prose>Under <strong>Point order</strong>, reversing storage changes nothing, because each point keeps its order tag. Reversing the path hands the tags out the other way round. For this path class 1 still wins; for 43 of the 50 validation paths the predicted class changes.</Prose>

<LongContextTrajectoryLab />

<Prose>A large weight means that a point contributes strongly to that read. It does not prove that the point alone decided the class. An edited path also has no label of its own, so a changed prediction shows how sensitive the model is, not whether it is right. The centre-only model uses just the average position of the visible points; compare it to see whether moving the center explains a change.</Prose>

<Prose>{"Two checks hold for all four fitted models. Reordering complete records, each with its position, leaves the logits the same within floating-point tolerance. So does adding five masked points filled with 1,000. If masked points alter the output, a mask or an earlier operation has admitted information that was supposed to be absent."}</Prose>

<H3>{"7.3 Move from explicit operations to maintained library operators"}</H3>

<Prose>{"Once the small calculations are clear, a maintained operator can provide the same operation more efficiently. The useful question is whether it receives the same tensors, masks and state—not whether its API name resembles the architecture. The bridge program checks matching inputs, outputs and gradients before you substitute operators in a larger system."}</Prose>

<Prose>{"Keep the three files together. "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/sequence_mechanisms.py"}>sequence_<wbr />mechanisms.py</a>{" implements transparent arithmetic. "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/latent_trajectory_classifier.py"}>latent_<wbr />trajectory_<wbr />classifier.py</a>{" adds trainable projections, a learning loop and evaluation. "}<a href={"/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/memory_library_bridge.py"}>memory_<wbr />library_<wbr />bridge.py</a>{" reuses the classifier's "}<code>{"Attention"}</code>{" class and compares its operations with library counterparts. This deliberate import avoids maintaining a second subtly different attention implementation."}</Prose>

<Prose>{""}<strong>{"Segment memory:"}</strong>{" "}<code>{"check_segmented_attention"}</code>{" builds a real K/V cache, appends the current segment, constructs a causal mask using absolute retained positions, then keeps the last four entries. Its written-out scores, softmax and weighted sum are compared with "}<code>{"F.scaled_dot_product_attention"}</code>{" on the same projected values, including a final short segment. In SDPA's Boolean mask, "}<code>{"True"}</code>{" means allowed. Calling "}<code>{"is_causal=True"}</code>{" on a nonsquare query/cache matrix without considering alignment can select the wrong history. Detaching cache tensors cuts gradient history; it does not reset their values or make a stream's cache suitable for another stream."}</Prose>

<Prose>{"This is the segment-memory mechanism described in §3. It is not a complete Transformer-XL checkpoint: the paper also specifies layerwise hidden-state recurrence, relative-position scoring, normalization and a language-model head. The distance penalty and one-layer K/V cache here are simpler than both. The later "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention lesson"}</a>{" builds the full multi-head version."}</Prose>

<Prose>{""}<strong>{"Recurrent memory:"}</strong>{" "}<code>{"rglru_reference"}</code>{" goes beyond the earlier fixed scalar gates. It calculates learned block-diagonal input and retention gates, stable "}<code>{"-expm1(2*log_decay)"}</code>{" injection scale, per-example reset positions and each updated vector state. No recurrent-cell API hides that computation. The optional "}<code>{"check_griffin_component"}</code>{" copies actual DeepMind "}<code>{"RGLRU"}</code>{" parameters, compares outputs and the last cache, continues in two chunks and checks gradients. The package clips an extreme square-root derivative for training stability; the comparison uses moderate decay, where the clipping does nothing. This is the RG-LRU component, not an entire Griffin language model or its short temporal convolution/local-attention schedule. The "}<a href={"https://raw.githubusercontent.com/google-deepmind/recurrentgemma/main/recurrentgemma/torch/layers.py"}>{"official recurrent component source"}</a>{" defines the exact convention."}</Prose>

<Prose>{""}<strong>{"Latent workspace:"}</strong>{" "}<code>{"check_latent_read"}</code>{" reuses the classifier's learned "}<code>{"Attention"}</code>{" class, obtains its projected query/key/value tensors and passes those exact tensors to SDPA. It then applies the same output projection and compares outputs plus gradients for source, latent query and every parameter. The complete classifier alternates this read with latent self-attention and its feed-forward block. Replacing only the matching read leaves the rest of the architecture in place."}</Prose>

<Prose>{"Run "}<code>{"python memory_library_bridge.py"}</code>{" with PyTorch, NumPy and scikit-learn. Adding "}<code>{"--griffin"}</code>{" requires a compatible "}<code>{"recurrentgemma"}</code>{" installation with its Torch dependencies. Without that option the program checks the segment memory and the latent read against PyTorch. The optional comparison has no result shown here."}</Prose>

<LongContextProgram file="memory_library_bridge.py" title="Segment memory, RG-LRU and latent reads compared with library operators" />

<Prose>{"The explicit attention reference materializes query×visible-key scores; the normal SDPA backend can avoid retaining that matrix under supported conditions. A bounded segment of length Q with M retained positions uses O(Q(Q+M)) score cells per head in the reference. RG-LRU streaming retains one width-sized state per example, while training retains its needed history. Latent reads use L×S score cells for L latents and S source positions. No single “linear memory” claim covers all three."}</Prose>

<Prose>{""}<strong>{"Change the stream."}</strong>{" Set the segment length to 10, keep only 3 earlier positions and process 27 inputs. Then reset the recurrence at position 13 without changing any input, and run the comparisons again."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Work out where the last segment starts. Trimming the cache discards old keys; a recurrent reset clears the old state of one example."}</Prose>

</details>

<details>

<summary>Solution and success criteria</summary>

<Prose>{"Build the legal key positions from the stored absolute indices plus the current segment, mask future indices, and trim the cache only after computing that segment's outputs. The last segment holds queries 20–26. Its first query sees indices 17–20, and each later query sees one more. In RG-LRU, set "}<code>{"segment_pos[:,13]=0"}</code>{" and restart its within-document counter; the input at the reset is written at full scale and cannot depend on the earlier cache. Check that outputs before the reset stay the same and the state after it changes."}</Prose>

</details>

<H3>7.4 Build the relative read and a trainable recurrence</H3>

<Prose>The program above caches projected keys and values. The next program implements the different lower-layer hidden-memory route drawn in section 3. Its <code>RelativeMemoryAttention.forward</code> joins detached old rows with current rows, then applies current Q/K/V and relative projections. It constructs all four score terms, masks global causal and document boundaries, computes each weight row and returns bounded detached hidden memory. Capacity 0 uses an empty slice; <code>-0</code> would mistakenly retain everything.</Prose>

<Prose>The indexed route independently constructs every scalar score and value sum. The ordinary SDPA route passes the content dot product to PyTorch and adds the other three terms as an <em>already scaled</em> bias. SDPA applies 1/√d to its own content product, so scaling the bias a second time changes the operator. Boolean masks mean allowed here; dropout is 0 for this comparison. Every query must retain a legal source.</Prose>

<Prose><code>InputGatedRecurrence</code> has block-diagonal learned gate weights and both biases, stable log decay, <code>-expm1</code> injection and the nonzero incoming state. A document reset both suppresses the incoming state and sets injection scale to 1. Half-precision inputs accumulate state in float32. The ordinary differentiable square root has its mathematical backward; DeepMind’s released code caps an extreme square-root derivative at 1000. The optional <code>CappedSqrt</code> has the same forward value and the same slope cap; pass <code>capped_backward=True</code> to train the way the released model does.</Prose>

<Prose>Read the gate contraction as input-coordinate i times <code>W[i,j]</code>, summed over i, producing output-coordinate j. The independent indexed route calculates those same entries separately. The executable checks compare all current-input, nonzero-state, gate-weight, both-bias and decay gradients, then compare uneven chunks 3+3+1. A reset check confirms that earlier inputs and old state cannot influence what follows. The relative head also checks all projection/preference gradients, absence of gradient into stored past creation, global-shift invariance and future exclusion.</Prose>

<CodeBlock language="text">{'python -m pip install torch\npython explicit-memory-operators.py'}</CodeBlock>

<LongContextProgram file="explicit-memory-operators.py" title="Relative attention over hidden rows, and a trainable gated recurrence" />

<Prose>The small <code>output_queries</code> function computes the Perceiver IO output read; <code>causal_latent_masks</code> builds both Perceiver AR masks. A full pretrained LM additionally needs tokenization, many blocks, a task head, fitting and a validated cache lifecycle.</Prose>

<H2>{"8. Deeper: gradients, budgets and a useful evaluation plan"}</H2>

<Prose>{"This section is a deeper route. It makes the architectures' costs and training boundaries precise after their forward mechanisms are familiar."}</Prose>

<H3>{"8.1 Forward memory and gradient memory"}</H3>

<Prose>{"A detached cache illustrates two different graphs: the graph of values used in a prediction, and the graph followed by differentiation. Transformer-XL keeps an old representation in the value graph while cutting its backward connection to its earlier computation. Replacing the cache by zero changes the forward computation; detaching it does not change its forward numbers."}</Prose>

<LongDetachDrawing />

<Prose>{"For a scalar example, let old state m=2w and current prediction y=w·stopgrad(m). At w=3, m=6 and y=18. The detached derivative with respect to the current w is 6. If we differentiate through the original m=2w as well, y=2w² has derivative 12. This difference explains truncated credit assignment. It does not imply the old state was ignored."}</Prose>

<Prose>{"The same distinction matters for recurrent training. Constant inference state does not mean backpropagation stores a constant number of intermediate activations. Training may retain a sequence, recompute activations, use checkpointing or use a specialized scan. State-space and sequence-parallel lessons develop those choices."}</Prose>

<H3>{"8.2 Count the particular resource you mean"}</H3>

<Prose>{"The smaller workspace is motivated by a concrete count: how many question–record pairs must be compared? Two queries reading five records make ten score cells. Applying attention to every pair in a 4,096-position input makes over sixteen million. This count explains why changing the array sizes can matter before considering hardware or implementation speed."}</Prose>

<Prose>{"Let T be input length, L segment length, M stored memory, W local window, N latent count and D the number of latent layers. Hold channel widths and head counts fixed for the following attention-interaction counts:"}</Prose>

<LongTable caption={"How the number of comparisons grows"} headers={["Computation","Leading interaction count","What remains separately important"]} rows={[[<>{"Dense attention on T positions"}</>,<>{"O(T²) per layer"}</>,<>{"Projection/MLP work, causal mask, training activations"}</>],[<>{"Segments of length L with memory M"}</>,<>{"O(T(L+M)) per layer"}</>,<>{"How memory is filled and detached; hidden-state storage"}</>],[<>{"Local attention with window W"}</>,<>{"O(TW) per layer"}</>,<>{"Recurrent blocks and their state in a hybrid"}</>],[<>{"One Perceiver input read plus D latent layers"}</>,<>{"O(TN+DN²)"}</>,<>{"Additional input reads, channel projections, output decoding"}</>],[<>{"Perceiver IO with O output queries"}</>,<>{"Add O(ON)"}</>,<>{"Output features and output-head work"}</>]]} />

<Prose>{"If there are R separate input reads, count R·TN, not just TN. If N grows proportionally to T, the bottleneck no longer gives linear input scaling under fixed depth. The recurrent scalar/vector update is linear in sequence length for fixed state width; obtaining its input projections is additional work."}</Prose>

<LongBudgetArraysDrawing />

<MemoryBudgetsFigure />

<Prose>{"For T=4,096, a dense T×T score array contains 16,777,216 cells. With L=256 and M=128, the rectangular per-segment upper count is 16·256·384=1,572,864 cells across the sequence. Window W=128 gives at most 524,288 score slots. One read to N=32 latents plus eight latent layers gives 4,096·32 + 8·32² = 139,264 cells. These are algebraic score counts under the stated model, not GPU timings or exact complete-model FLOPs."}</Prose>

<Prose>{"Attention computation and persistent key/value cache size have different growth. A full multi-head KV cache for one layer, T positions, total key/value width d and b bytes per stored element uses 2Tdb bytes. With T=4,096, d=64 and b=2, that is 1,048,576 bytes, or 1 MiB. Restricting the retained window to 128 positions gives 32,768 bytes, or 32 KiB. The cache grows linearly with T; the straightforward attention score matrix has quadratic cells. Fused attention can avoid materializing that entire matrix without changing which pairs the operator compares."}</Prose>

<Prose>{"Transformer-XL may cache hidden activations rather than the exact projected KV representation assumed in that formula. Multi-query/grouped-query models change stored KV width. Count what each implementation stores rather than applying the MHA formula to every architecture with “attention” in its name."}</Prose>

<H3>{"8.3 Linear recurrences can have parallel training algorithms"}</H3>



<Prose>Can we combine update instructions before applying them to the state? The picture groups the same three time-ordered affine maps in two ways.</Prose>

<LongAffineDrawing />

<Prose>{"An update can be understood as an instruction such as “multiply the current state by .5, then add 1.” Follow it with “multiply by .4, then add 2.” Together they mean “multiply by .2, then add 2.4.” The pictured third update multiplies by .4 and adds 1.56, so all three together mean “multiply by .08, then add 2.52.” Combining the instructions first gives the same result for every starting state. That ability to combine updates is the entry point to parallel recurrence algorithms."}</Prose>

<Prose>{"For input-dependent coefficients already computed from the input, a recurrent step is an affine map h↦a⊙h+b. Two steps compose to"}</Prose>

<div className="neural-equation"><MathBlock>{"(a_2,b_2)\\circ(a_1,b_1)\n=(a_2\\odot a_1,\\ a_2\\odot b_1+b_2)."}</MathBlock></div>

<Prose>{"Composition is associative. Therefore a parallel prefix algorithm can combine these maps in a tree rather than evaluating every dependency with a serial host-language loop. This preserves the mathematical recurrence, with ordinary floating-point-order differences. It is different from making the gates depend on the previous hidden state, which would prevent precomputing those affine maps in the same way. The next state-space lesson will use this distinction repeatedly."}</Prose>

<H3>8.4 Adapt position rules without confusing a longer address range with better reasoning</H3>

<Prose>The segment diagrams kept global addresses coherent. Rotary position encoding carries an address differently: rotate each pair of query/key coordinates by an angle determined by its position. Locally, a pair (a,b) rotated by angle φ becomes (a cosφ−b sinφ, a sinφ+b cosφ). The later Positional Encodings lesson explains and implements this complete operation; we reuse its frequency and rotation file here.</Prose>

<LongPositionPolicyDrawing caption="The cyan dot is the starting unit vector and the purple dot is where it lands. The dashed circle shows that rotation keeps its length." />

<Prose>In the drawing each pair has its own frequency θ, in radians per position. With width 4 and base 10000, frequencies are [1,.01]. A per-pair extension factor f divides that frequency. LongRoPE also permits an unscaled initial prefix: positions n below its threshold use nθ, while later positions use nθ/f. This is a real per-position branch, not one global frequency vector. For factors [2,4] and prefix threshold 3, position 2 has angles [2,.02]; position 4 has angles [2,.01]. Equal first-pair angles at these two different positions expose why a policy must be assessed on actual model behavior.</Prose>

<Prose>How far apart do positions 2 and 4 turn? Move the prefix threshold past one of them, or change the extension factor. These are angles and matches, not measured model quality.</Prose>

<LongPositionPolicyFlowLab />

<Prose><strong>How are useful factors chosen?</strong> A search evaluates candidate factor arrays on fixed model/data tokens, keeps the candidates with lowest measured loss, then mutates and crosses them to create the next population. Changing the factors changes positional matches; it does not by itself prove that a model can use distant evidence.</Prose>

<LongSearchDrawing />

<Prose>Our complete adaptation program imports the earlier <code>original_frequencies</code>, <code>longrope_frequencies</code> and <code>rotate_adjacent</code> operators. It adds the explicit prefix branch, seeded mutation, crossover and selection, and a token-loss adapter. The demonstration searches a made-up objective, so it tests the algorithm and not a language model. To measure quality, replace that function with the loss of one fixed model on one fixed dataset.</Prose>

<CodeBlock language="text">{'python -m pip install numpy torch transformers==5.17.0\npython context-adaptation.py'}</CodeBlock>

<LongContextProgram file="context-adaptation.py" title="Rotary position policy and a search over its factors" />

<Prose>Keep <code>rotary-frequency-rules.py</code> in the sibling Positional Encodings directory, or pass its exact path to <code>load_frequency_operators</code>. That file defines how coordinates are paired. The factors here are positive; an optional monotone-factor constraint matches a search choice, not a mathematical requirement of rotation. Prefix exceptions can break a single global relative-offset identity, so test actual query/key positions across the boundary.</Prose>

<Prose>What changes after a position policy has been selected? Adapt the learned model on training examples, choose settings using separate validation examples, then keep the chosen checkpoint fixed for short and long assessments. Mixed-length training can keep original position rules for short examples while applying the extended rules to long examples.</Prose>

<LongAdaptationWorkflowDrawing />

<Prose><strong>Research progression.</strong> LongRoPE’s original study searches at intermediate lengths, fine-tunes progressively, searches again for still longer lengths and separately recovers shorter-context behavior. Its published LLaMA2 protocol used searches around 128k/256k and staged 400+600 training steps before the 2M search; those are the study's settings, not results of our program. LongRoPE2 uses needle-focused loss to make rare distant evidence matter in selection and mixes original short-context and extended long-context policies during training. Short documents still need their document boundaries protected. Needle retrieval, general long-document loss and short-context regression remain separate outcomes.</Prose>

<Prose>How do short documents remain separate when examples share storage? Associate every token with its document ID. A token may read a donor only if the IDs agree and the donor is not in its future.</Prose>

<LongDocumentMaskDrawing />

<Prose>In the permission grid, B0 is later in storage than A1, but they belong to different documents, so that connection stays blocked. The explicit relative-memory code uses the same document-equality condition. Selecting which token losses to average is a separate choice: needle-focused search marks eligible target positions, whereas a document mask protects what their forward computation can know. Neither changes the vocabulary support by itself.</Prose>

<Prose>The official LongRoPE release contains the evolutionary search, not the full training workflow. Read its command before using it: the example's target length is 32×1024, although the README around it describes a 128k search.</Prose>

<H3>{"8.5 Evaluate the information claim, not just input acceptance"}</H3>

<Prose>{"For the document task, construct examples with the queried fact at several distances, distractors with similar wording and multiple independent facts. Hold the question and answer format fixed. Compare short recent context, the intended long-context method, and an explicit retrieval baseline that supplies the relevant passage. Track accuracy by distance and number of competing facts, together with actual retained memory and measured latency if performance is being studied."}</Prose>

<Prose>{"A repeated fact at the end is a useful control: it removes the need to remember its early occurrence. An unrelated prefix is another control: extra tokens should not help a task whose answer is entirely local. For summarization, use a different assessment of factual coverage and attribution; success on one isolated “needle” is not a complete test of document understanding."}</Prose>

<Prose>{"For the movement exercise, the held-out unit is a complete trajectory, not a shuffled point. Splitting points would mix parts of the same path across fit and test. Exact duplicate trajectories also belong to one role or must be removed before splitting. A new-performer or new-session claim needs the corresponding identifiers and a grouped protocol, which these public rows do not provide. These decisions determine what “works” means."}</Prose>

<Prose>{"The papers report speedups for their own data and hardware; those numbers do not carry over to the small examples here. In your own comparison, change one thing at a time, keep a credible baseline, and respect what the model may know when it answers."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice: implement a change and explain its effect"}</H2>

<div className="lesson-exercise" data-lesson-exercise=""><H3>1. Repair an answer without rerunning the read</H3>

<Prose>A reading service applied softmax to four records and got weights .25, .15, .4 and .2. Only then did it notice that records 3 and 4 were off limits, so it set their two weights to 0. Records 1 and 2 hold the values 14 and −4, and the service returned 2.9. You no longer have the scores. What is the correct answer, and what one operation turns 2.9 into it?</Prose>

<details><summary>Hint</summary><Prose>How much of the read did the two allowed records receive together?</Prose></details>

<details><summary>Solution</summary><Prose>The allowed records hold .25 + .15 = .4 of the read. Softmax without the other two would keep the ratio between them and make them sum to 1, so divide by .4: 2.9/.4 = 7.25. Check it directly: (.25·14 + .15·(−4))/.4 = 7.25. The repair works only because the surviving total is known and is not 0.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>2. How long does one fact stay readable?</H3>

<Prose>A one-layer reader uses segments of 32 positions and keeps 48 old rows. An address appears at position 100. For which query positions can the layer read it directly? Then find the smallest kept memory that still reaches it from position 220.</Prose>

<details><summary>Hint</summary><Prose>The kept rows are counted back from the start of the query's segment, not from the query. Segments start at 0, 32, 64, 96, 128, and so on.</Prose></details>

<details><summary>Solution</summary><Prose>Position 100 lies in the segment 96–127, so queries 100–127 can read it. The next segment starts at 128 and reaches back to 80, so queries 128–159 can read it too. The segment after that starts at 160 and reaches back only to 112. The address is readable for queries 100–159, then disappears for a whole segment at once. Position 220 lies in the segment that starts at 192, which needs 192 − 100 = 92 kept rows.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>3. Choose a recurrence gate for a long silence</H3>

<Prose>A state coordinate has learned base .9 and c=8. It must keep at least half of its value through 400 silent steps. What is the largest constant recurrence gate r that allows this? With that gate, how strongly does a later input of 1 enter the state when the input gate is fully open?</Prose>

<details><summary>Hint</summary><Prose>After 400 steps the old value is multiplied by .9 raised to the power 8 × 400 × r. Set that to one half.</Prose></details>

<details><summary>Solution</summary><Prose>Solve 3,200 r ln .9 = ln .5, which gives r ≈ .002056. One step then keeps about .998269 of the state, and the write multiplier is √(1−.998269²) ≈ .0588. Remembering for this long leaves each later event only a small say in the state. A gate that depends on the input can avoid the conflict by rising when something worth storing arrives.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>4. Six rows that act like one</H3>

<Prose>A colleague gives a latent classifier six starting rows and sets all six to the same vector. The projections, self-attention and feed-forward network are shared by the rows, there is no dropout, and the final rows are averaged. After forty training steps the loss has fallen, but the six rows still have identical read weights on every path. Why did training not separate them, and what is the smallest change that would?</Prose>

<details><summary>Hint</summary><Prose>Compare what row 1 and row 2 receive at every operation, first going forward and then going backward.</Prose></details>

<details><summary>Solution</summary><Prose>Equal rows ask equal questions, so they receive equal reads. Every later operation treats them identically, and the average gives each of them the same gradient. Equal rows plus equal updates stay equal, so the model has the capacity of one row however long it trains. Start the rows from different small random vectors, as <code>torch.randn</code> does in the classifier. More data or a higher learning rate does not break the tie.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>5. A leak that both masks miss</H3>

<Prose>An autoregressive Perceiver keeps latents aligned with inputs 6, 7 and 8, which predict tokens 7, 8 and 9. Both attention masks pass their tests. To steady training, someone adds a layer that subtracts the average of the three latent rows from each row. Now changing input 8 changes the prediction of token 7. Find the route, say which predictions may change when input 8 changes, and repair the layer.</Prose>

<details><summary>Hint</summary><Prose>The masks control attention. Which rows does the average use?</Prose></details>

<details><summary>Solution</summary><Prose>The average includes the row aligned with input 8, and subtracting it writes that information into the rows aligned with inputs 6 and 7. No attention weight is involved, so no attention mask can stop it. When input 8 changes, only the prediction of token 9 may change. Normalize each row over its own features instead, or average only over that row and the rows before it. The test that found this is worth keeping: edit one input and check every prediction that should not move.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>6. Store hidden rows or keys and values?</H3>

<Prose>A reader has 16 layers of width 640, with 10 heads of width 64, and keeps 1,536 old positions per layer in float16. Calculate the size of its memory when it stores hidden rows, as Transformer-XL does, and when it stores projected keys and values. What does the smaller choice cost at every segment?</Prose>

<details><summary>Hint</summary><Prose>One hidden row has 640 numbers. One stored position with keys and values has two sets of 10 × 64 numbers.</Prose></details>

<details><summary>Solution</summary><Prose>Hidden rows take 16 · 1,536 · 640 · 2 = 31,457,280 bytes, which is 30 MiB. Keys and values take twice that, 60 MiB, because 10 × 64 is again 640 and there are two of them. Storing hidden rows means projecting all 1,536 old rows to keys and values again in every layer for every segment. In return, the current projection weights are always the ones applied.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>7. What does a hidden-points test show?</H3>

<Prose>The fitted one-latent model with seed 29 makes 24 errors on the 50 validation paths. Without training it again, we hid 30 of the 45 points on every path and counted errors once more. Showing points 2, 5, 8, … 44 gave 25 errors. Showing points 1 to 15 gave 42. Both tests keep fifteen points. A teammate writes: “Fifteen points are enough to recognize these movements.” What does the test support, and what experiment would the teammate's claim need?</Prose>

<details><summary>Hint</summary><Prose>Separate three things: how many points were shown, which part of the path they cover, and what the weights were trained on.</Prose></details>

<details><summary>Solution</summary><Prose>The test supports a narrower statement: this fitted model barely notices when it sees an evenly spread third of each path, and fails when it sees only the first third. Coverage mattered, not the count alone. The weights were trained on all 45 points, so the test says nothing about what a model could learn from fifteen, and 24 errors in 50 is not good recognition to begin with. For the claim, train again on fifteen evenly spread points with the same fit, validation and test paths, choose the epoch on validation, use several seeds, and compare with models trained on all 45.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>8. When a stopped gradient points the wrong way</H3>

<Prose>A cached value is m = 5 − w², and the current step computes a loss y = w·stopgrad(m). At w=1.5, find y, the gradient that training sees, and the gradient of y = w(5 − w²) with nothing stopped. Take one descent step of size .1 with each gradient, recompute the cache, and compare the two losses you get.</Prose>

<details><summary>Hint</summary><Prose>For the stopped gradient, treat m as the plain number it has at w=1.5. For the full gradient, expand the product first.</Prose></details>

<details><summary>Solution</summary><Prose>Here m=2.75 and y=4.125. The stopped gradient is 2.75. The full gradient is 5 − 3w² = −1.75, which has the opposite sign. The stopped step moves w to 1.225 and the loss rises to about 4.287. The full step moves w to 1.675 and the loss falls to about 3.676. Stopping the gradient leaves today's value alone, but it can send the weight the wrong way when the same weight also shaped the cache.</Prose></details></div>

<Prose>{"You are ready to continue when you can draw the legal information paths, calculate one attention read and recurrent update, explain a bottleneck collision, and distinguish a stored-state count from a measured performance claim. The next topic is "}<a href={"/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals"}>{"State Space Models (S4, Mamba, Mamba-2)"}</a>{". It develops how a hidden state evolves, when a recurrence becomes a convolution, and why input-dependent selection changes the computation."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. References & another way to learn it"}</H2>

<Prose>{"For a second explanation, choose the source that matches the mechanism you are trying to picture. The creator articles below offer a gentler visual route; the papers give the exact architecture. Their reported benchmarks belong to their publication settings, not a current universal ranking."}</Prose>

<H3>Technical references</H3>

<div className="lesson-resource-list"><ul><li>{""}<a href={"https://arxiv.org/pdf/1901.02860"}>{"Dai and colleagues, Transformer-XL"}</a>{", research paper. Read section 3 with the segment/layer drawing beside you; appendix B is an advanced route to efficient relative-position score construction. The reported model comparisons are from the paper's 2019 setting."}</li><li>{""}<a href={"https://arxiv.org/pdf/2402.19427"}>{"De and colleagues, Griffin"}</a>{", research paper. Section 2 gives the full blocks and RG-LRU equations; appendix A discusses the gate's behavior and stable parameterization. Useful after the scalar recurrence exercise."}</li><li>{""}<a href={"https://proceedings.mlr.press/v139/jaegle21a/jaegle21a.pdf"}>{"Jaegle and colleagues, Perceiver"}</a>{", canonical research paper. Section 3 explains the asymmetric read, latent processing, iterative reads and position features. Start here for the bottleneck architecture."}</li><li>{""}<a href={"https://arxiv.org/pdf/2107.14795"}>{"Jaegle and colleagues, Perceiver IO"}</a>{", research paper. Sections 3.1–3.2 explain output queries; the optical-flow example supplies a concrete setting where the output is an array rather than one class."}</li><li>{""}<a href={"https://proceedings.mlr.press/v162/hawthorne22a/hawthorne22a.pdf"}>{"Hawthorne and colleagues, Perceiver AR"}</a>{", research paper, and "}<a href={"https://icml.cc/virtual/2022/spotlight/17886"}>{"ICML 2022 spotlight with slides and a listed video"}</a>{". The linked "}<a href={"https://icml.cc/media/icml-2022/Slides/17886.pdf"}>{"slide deck"}</a>{" builds the two causal masks step by step. The conference page lists a video; the paper supplies the technical details if playback is unavailable. The slides are also available independently."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.functional.scaled_dot_product_attention.html"}>{"PyTorch attention documentation"}</a>{", API reference for the library read used in section 7.3. Inspect mask semantics and dropout behavior when moving between APIs; a Boolean mask does not have the same meaning in every attention interface."}</li><li>{""}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement"}</a>{", the dataset's documentation. Read the sampling, coordinate layout and recording context before modifying the example."}</li><li><a href="https://arxiv.org/abs/2402.13753">LongRoPE</a>, sections 3–4: dimension factors, prefix exception, progressive extension and short-context recovery; <a href="https://github.com/microsoft/LongRoPE">official search implementation</a> shows what the search needs to run.</li><li><a href="https://arxiv.org/abs/2502.20082">LongRoPE2</a>, sections 2–3: needle-oriented search objective and mixed short/long policy training.</li></ul></div>

<H3>Another way to learn</H3>

<div className="lesson-resource-list"><ul><li>{""}<a href={"https://research.google/blog/transformer-xl-unleashing-the-potential-of-attention-models/"}>{"Google Research, Transformer-XL: Unleashing the Potential of Attention Models"}</a>{", creator article. Start with its context-fragmentation example and segment-recurrence illustrations when it is unclear why a chunk boundary loses information. Then return to our five-record cache trace."}</li><li>{""}<a href={"https://developers.googleblog.com/en/gemma-explained-recurrentgemma-architecture/"}>{"Google Developers, RecurrentGemma architecture"}</a>{", illustrated article. A practical second tour through projections, recurrent layers and local attention. Use the paper for exact mathematical conventions and treat its dimensions as one model's settings."}</li><li>{""}<a href={"https://huggingface.co/blog/perceiver"}>{"Hugging Face, Perceiver IO: a scalable, fully-attentional model that works on any modality"}</a>{", implementation-author tutorial. Its architecture illustrations and shape walkthrough help you track which array supplies queries and which supplies keys and values. Its linked examples are another way to implement the model."}</li><li>{""}<a href={"https://deepmind.google/blog/building-architectures-that-can-handle-the-worlds-data/"}>{"DeepMind, Building architectures that can handle the world's data"}</a>{", creator article with architecture illustrations and linked audiovisual demonstrations. A less algebraic route to input/latent/output roles; the demonstrations come from the authors' systems."}</li><li>{""}<a href={"https://deepmind.google/blog/perceiver-ar-general-purpose-long-context-autoregressive-generation/"}>{"DeepMind, Perceiver AR: general-purpose, long-context autoregressive generation"}</a>{", creator explanation. Its illustrated progression from input positions to aligned latents offers another route through why a generative Perceiver needs causal information paths."}</li><li><a href="https://d2l.ai/chapter_attention-mechanisms-and-transformers/self-attention-and-positional-encoding.html">Dive into Deep Learning: self-attention and position</a> develops the query/key/value array picture and compares interaction paths.</li><li><a href="https://web.stanford.edu/class/cs224n/readings/cs224n-self-attention-transformers-2023_draft.pdf">Stanford CS224N notes</a> give another derivation of self-attention, masks and position.</li></ul></div></section>
  </div>,
};
