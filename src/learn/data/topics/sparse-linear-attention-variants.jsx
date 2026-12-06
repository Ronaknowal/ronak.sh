import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock as ContentMathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Table } from '../../components/lesson-labs/sparse-attention-reading-flow/SlShared.jsx';
import { OpeningReadFigure, PairsFigure, FamiliesFigure, RemovedSourceFigure, WindowRouteFigure, HubFigure, HashFigure, RoutingFigure, MemoryWritesFigure, OuterProductFigure, EluFigure, CollisionFigure, QuadrantFeatureFigure } from '../../components/lesson-labs/sparse-attention-reading-flow/SlFigures.jsx';
import { GaussianSampleFigure, RatioFigure, VarianceFigure, OrthogonalFigure, FixedRadiusFigure, CommonScaleFigure, LengthMapFigure, LandmarkFigure, NystromChainFigure, SegmentsFigure, PartialTileFigure, NsaFigure, DsaFigure, CsaFigure, CandidatePoolFigure, DeltaFigure, GatedDeltaFigure, PackingFigure } from '../../components/lesson-labs/sparse-attention-reading-flow/SlSystems.jsx';
import { SourceLab, ShiftLab, RouteLab, ExtraEdgeLab, MemoryLab, EvictionLab, FeatureCountLab, SampledEditLab, LeakLab, TileLab, GradientLab, BudgetLab } from '../../components/lesson-labs/sparse-attention-reading-flow/SlLabs.jsx';
import { ForecastLab, HeadSharesLab, ModelStripsLab, TrialsLab } from '../../components/lesson-labs/sparse-attention-reading-flow/SlForecastLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';
function MathBlock({ children }) { return <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation; scroll horizontally when needed"><ContentMathBlock>{children}</ContentMathBlock></div>; }
export default {
 title: 'Sparse & Linear Attention Variants',
 readTime: '~90 min read + labs and practice',
 hasIntegratedGuide: true,
 content: () => <div className="sla-lesson neural-lesson neural-lesson-neutral lesson-flow"><LessonIntro prerequisites="Attention weights, vector products, matrix multiplication and a recurrent update; short examples refresh each of them." sections={[["1-locate-the-cost-before-choosing-a-shortcut","1. Locate the cost before choosing a shortcut"],["2-sparse-attention-choose-which-connections-exist","2. Sparse attention: choose which connections exist"],["3-linear-attention-change-the-question-the-memory-can-answer","3. Linear attention: change the question the memory can answer"],["4-approximate-softmax-with-random-features","4. Approximate softmax with random features"],["5-compress-the-sequence-instead-of-its-feature-sums","5. Compress the sequence instead of its feature sums"],["6-make-the-graph-efficient-on-the-actual-machine","6. Make the graph efficient on the actual machine"],["7-compare-three-operators-on-observed-hand-trajectories","7. Compare three operators on observed hand trajectories"],["8-deeper-connections-and-practical-judgment","8. Deeper connections and practical judgment"],["9-practice-and-transfer","9. Practice and transfer"],["10-another-way-to-learn-and-what-comes-next","10. Another way to learn, and what comes next"]]}>Trace what reaches a query, what a memory keeps, and which work an implementation really avoids.</LessonIntro>
<Prose>Each lab starts from a worked example and changes one thing about it. Labs do not affect each other, so you can try anything.</Prose>

<Prose>{"A long conversation contains many earlier tokens, but the next token may need only a few of them. A stream of hand movements has the opposite possibility: many earlier observations may matter collectively, without needing to retrieve any single observation exactly. These suggest two different ways to reduce attention's work: "}<strong>{"read fewer individual records"}</strong>{", or "}<strong>{"maintain a smaller summary that can answer a particular kind of query"}</strong>{"."}</Prose>

<Prose>{"The distinction matters. Removing connections, approximating a similarity function, compressing the sequence, and executing the same calculation more carefully can all reduce a resource cost. They preserve different things. This lesson gives you a way to inspect those choices rather than memorize a ranking of model names."}</Prose>

<Prose opening="route"><strong>First pass:</strong> follow §§1–3 and the opening of §4, the sequence-compression example in §5, and the hand-movement experiment in §7. Then try practices 1, 2, 4 and 5. You should be able to say what information an operator can use, calculate a small output, and tell work apart from stored state. <strong>Deeper pass:</strong> study the random-feature derivation, the other approximations, gradients and current sparse systems in §§4–6 and §8, then the remaining practice. The core story does not depend on them.</Prose>

<Prose>{"We build on "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention & Multi-Head Attention"}</a>{", "}<a href={"/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals"}>{"Transformer Block Architecture"}</a>{", and the immediately preceding "}<a href={"/learn/path/full-curriculum/multi-head-latent-attention-mla?module=deep-learning-fundamentals"}>{"Multi-Head Latent Attention"}</a>{". The refreshers below supply the particular mathematics we need."}</Prose>

<H2>{"1. Locate the cost before choosing a shortcut"}</H2>
<H3>What does one attention read actually do?</H3>
<Prose>Start with one question and three available records. A <strong>query</strong> describes what the receiver wants; a <strong>key</strong> describes each source record; its <strong>value</strong> is the message to return. Queries and keys have just one coordinate here, so you can check every step. The query is 1 and the keys are log 2, 0 and 0.</Prose>
<OpeningReadFigure/>
<Prose>Each score is the query times one key: log 2 ≈ 0.69, 0 and 0. Here log means the natural logarithm, so exponentiating the scores gives the amounts 2, 1 and 1. Dividing each amount by their total, 4, gives the shares 1/2, 1/4 and 1/4. Finally multiply those shares by the messages 2, −1 and 4; the products 1, −1/4 and 1 add to <strong>1.75</strong>. In the drawings cyan marks inputs, violet marks computed values and amber marks learned maps.</Prose>
<Prose>This exponential-then-normalize operation is <strong>softmax</strong>. A share states how much of that source's message enters this read; it is not a probability that the message is correct. With several key coordinates, add their coordinate products to form a <strong>dot product</strong>, then divide by the square root of the key width. This one-coordinate example divides by one.</Prose>
<MathBlock>{"s_{tj}=q_t^Tk_j/\\sqrt{d_k}"}</MathBlock>
<MathBlock>{"p_{tj}=\\frac{e^{s_{tj}}}{\\sum_{u\\in J_t}e^{s_{tu}}}"}</MathBlock>
<MathBlock>{"o_t=\\sum_{j\\in J_t}p_{tj}v_j."}</MathBlock>
<Prose>Here <InlineMath>{"t"}</InlineMath> selects the receiver and <InlineMath>{"j"}</InlineMath> a source, <InlineMath>{"d_k"}</InlineMath> counts key coordinates, and <InlineMath>{"J_t"}</InlineMath> is the set of sources this receiver may read. The superscript T turns a column into a row for the dot product. A <strong>causal</strong> reader may use only current and earlier positions, so its <InlineMath>{"J_t"}</InlineMath> holds positions 0 through <InlineMath>{"t"}</InlineMath>. These are the operations taught in <a href="/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals">Self-Attention</a>; our question is which part of their work can be reduced.</Prose>
<H3>Why does a longer sequence create so much work?</H3>
<Prose>For six causal positions, draw every permitted receiver–source pair before generalizing to a long sequence.</Prose>
<PairsFigure/>
<Prose>Receiver 0 can read one record, receiver 1 can read two, and the last can read six. The filled triangle holds 1+2+3+4+5+6 = 21 pairs. Each pair needs a key comparison and a contribution from its value. The six stored records are a different resource: they stay available for future queries.</Prose>
<MathBlock>{"\\#\\text{causal pairs}=L(L+1)/2"}</MathBlock>
<MathBlock>{"\\text{pair arithmetic}=O(L^2(d_k+d_v))."}</MathBlock>
<Prose><InlineMath>{"L"}</InlineMath> is the sequence length and <InlineMath>{"d_v"}</InlineMath> the value width. The order notation describes growth while the widths stay fixed; it is not a measured time. A simple implementation allocates the entire <InlineMath>{"L\\times L"}</InlineMath> score matrix, including cells it later masks. With one sequence, 32 heads and two bytes per score, that matrix alone takes 4 GiB at <InlineMath>{"L=8192"}</InlineMath> and 64 GiB at <InlineMath>{"L=32768"}</InlineMath>.</Prose>
<Table caption="Four resources that a shortcut may reduce" headings={['Resource','What it pays for','What changes it']} rows={[
['Attention arithmetic','Key comparisons and value accumulation','Fewer edges, fewer summary slots, or a factorable kernel'],
['Temporary storage','Scores, shares and values kept for the backward pass','Tiling, recomputation and fused kernels'],
['State kept during inference','Information stored for future tokens','Sharing, compressing or dropping keys and values; recurrent summaries'],
['The rest of the model','Projections, feedforward layers, routing and communication','Architecture and implementation beyond the read'],
]}/>
<Prose><strong>Exact attention need not allocate that square matrix.</strong> <a href="https://arxiv.org/abs/2205.14135">FlashAttention</a> tiles the same softmax calculation and keeps running totals. It moves and stores less data but still compares every pair. So compare any approximation with a strong exact implementation.</Prose>
<Prose>Why not simply move softmax through the multiplication? Its denominator depends on all allowed scores in a row. In general these two orders are different calculations:</Prose>
<MathBlock>{"\\operatorname{softmax}(QK^T)V\\ne\\operatorname{softmax}(Q)(K^TV)."}</MathBlock>
<H3>What are the main ways to read less?</H3>
<Prose>Here is the map for the rest of the lesson. Each panel shows the same eight records and the same newest query. Look at which records the query reads, and which must stay stored for later queries.</Prose>
<FamiliesFigure/>
<Prose>The first four keep individual records. A <strong>window</strong> reads recent ones. A <strong>global hub</strong> adds one record that has already gathered earlier ones. <strong>Hashed or routed</strong> attention reads records whose content is similar, so any record may be needed later and all of them stay. These are the subject of §2. The last two write records into a small summary and can then drop them. A <strong>feature memory</strong> (§§3–4) adds every record into two running sums. A <strong>length summary</strong> (§5) mixes records into a few slots, and the query reads the slots.</Prose>

<H2>{"2. Sparse attention: choose which connections exist"}</H2>
<H3>What changes when we remove one source?</H3>
<Prose>Keep the three messages from the opening example, but do not let the receiver read the final record.</Prose>
<RemovedSourceFigure/>
<Prose>The source with message 4 is out. Its amount no longer enters the total, so the two remaining shares grow from their dashed outlines to 2/3 and 1/3. Their weighted messages add to <strong>1</strong>. Simply deleting the old contribution would give 0.75, which forgets to renormalize. This is <strong>sparse attention</strong>: ordinary attention over a selected set of individual records.</Prose>
<MathBlock>{"S_t\\subseteq J_t"}</MathBlock>
<MathBlock>{"S_t\\ne\\varnothing"}</MathBlock>
<MathBlock>{"\\tilde o_t=\\sum_{j\\in S_t}\\frac{e^{s_{tj}}}{\\sum_{u\\in S_t}e^{s_{tu}}}v_j."}</MathBlock>
<Prose><InlineMath>{"S_t"}</InlineMath> names the selected source positions. (In §3 a memory matrix is also called S; it is a different object.) This read is exact for the selected connections but generally differs from the dense read. In the example the removed source held a share δ = 1/4 and the output changed by 3/4.</Prose>
<H3>How far can the answer move?</H3>
<Prose>Call the average of the kept messages <InlineMath>{"\\mu_{\\rm keep}"}</InlineMath> and the average of the removed ones <InlineMath>{"\\mu_{\\rm drop}"}</InlineMath>. For 0 &lt; δ &lt; 1, split the original sum into those two groups:</Prose>
<MathBlock>{"o=(1-\\delta)\\mu_{\\rm keep}+\\delta\\mu_{\\rm drop}"}</MathBlock>
<MathBlock>{"o-\\tilde o=\\delta(\\mu_{\\rm drop}-\\mu_{\\rm keep})."}</MathBlock>
<Prose>If every message has length at most <InlineMath>{"R"}</InlineMath>, the error is at most <InlineMath>{"2R\\delta"}</InlineMath>. Here <InlineMath>{"R=4"}</InlineMath>, so the bound is 2 while the actual error is 0.75. Finding the exact removed share can itself require comparing the removed sources, so this is a diagnostic and not a free selection rule.</Prose>
<H3>Do a mask, a score and a message change the answer in the same way?</H3>
<Prose>Four sources send one number each. Choose a source, then remove it, change its score, or change its message. Watch whether the shares move, the messages move, or both.</Prose>
<SourceLab/>
<Prose>Removing a source takes it out of the total and out of the sum. A lower score only shrinks its share. A different message leaves every share alone. If you remove all four there is no total to divide by, so the answer does not exist.</Prose>
<Prose>Source 1 is now removed for good, so the two answers differ. First add the same number to every score. Then let every source send the same message. What happens to the two answers?</Prose>
<ShiftLab/>
<Prose>The shift changes nothing. It multiplies every amount by the same factor, which cancels in the shares. Real implementations use this: they subtract the largest allowed score so the exponentials cannot overflow. When all messages are equal, any set of shares returns that message.</Prose>
<H3>How far can a local window carry information?</H3>
<Prose>A <strong>window</strong> keeps nearby source positions. Here <InlineMath>{"W"}</InlineMath> counts all keys, including the current record. This example has 12 positions and <InlineMath>{"W=3"}</InlineMath>. The top row is the input and each row below is one more layer. Follow the white route.</Prose>
<WindowRouteFigure/>
<Prose>In one layer, position 6 reads positions 4, 5 and 6. A second layer reads what the first layer produced, so information can travel through another connection. Parallel heads in one layer do not add a second step. A residual bypass keeps information already reached; it does not open a path to a missing source.</Prose>
<MathBlock>{"S_t=\\{j:0\\le j\\le t,\\ t-j<W\\}"}</MathBlock>
<MathBlock>{"\\text{farthest source}=D(W-1)."}</MathBlock>
<Prose><InlineMath>{"D"}</InlineMath> is the number of successive attention layers, with only position-by-position operations between them. For <InlineMath>{"L=12"}</InlineMath> and <InlineMath>{"W=3"}</InlineMath>, the first two rows have one and two keys and the next ten have three, 33 in all. In general, with <InlineMath>{"m=\\min(L,W)"}</InlineMath>, the number of connections is:</Prose>
<MathBlock>{"m(m+1)/2+(L-m)m."}</MathBlock>
<Prose>A path makes dependence possible; it does not guarantee that learned weights keep useful information along it. A missing path is certain: the output cannot depend on that source. Below, ten positions start with a window of two. Can position 1 reach position 9?</Prose>
<RouteLab/>
<Prose>With a window of two, each layer moves information one step, so eight layers would be needed. A wider window takes longer steps.</Prose>
<H3>Can one global record connect distant regions?</H3>
<Prose>A <strong>global token</strong>, or hub, gathers and redistributes information. The four graphs below differ only in their hub and direction of reading.</Prose>
<HubFigure/>
<Prose>In a decoder, the hub at position 6 gathers position 2 in the first layer and position 11 reads the hub in the second: 2 → 6 → 11. A hub at position 0 cannot help, because it comes before position 2 and may not read it. In an encoder, positions read both ways, so a hub can also carry information back. Every arrow, including a pooling or routing step, must respect its direction in time.</Prose>
<Prose><a href="https://arxiv.org/html/2004.05150v2">Longformer, §3</a> combines local and global connections, with separate projections for global attention. Dilated windows sample positions farther apart. Return to the lab above and move the global hub: which positions let 1 reach 9 in two layers?</Prose>
<Prose>A single extra connection can do the same job. This graph has three layers and a window of two. Add one connection that lets position 1 reach position 9.</Prose>
<ExtraEdgeLab/>
<Prose>Alternating local and strided layers gives another route. With a stride <InlineMath>{"s"}</InlineMath> around <InlineMath>{"\\sqrt L"}</InlineMath>, local reads of about <InlineMath>{"s"}</InlineMath> keys and strided reads of about <InlineMath>{"L/s"}</InlineMath> keys cost order <InlineMath>{"L\\sqrt L"}</InlineMath>. <a href="https://arxiv.org/html/1904.10509v1">Sparse Transformer, §4–5</a> developed these patterns for sequences including images and audio.</Prose>
<Prose><a href="https://arxiv.org/html/2007.14062v2">BigBird, §2–3</a> combines local, global and random edges. Fixed counts give linear edge growth. Its universality result is an existence theorem for sufficiently expressive networks on a fixed-length compact domain using an appropriate graph containing a global star; it does not guarantee dense-model accuracy for a fixed small architecture. Genomic applications illustrate why distant context can matter alongside local motifs.</Prose>
<H3>Deeper: can content help select the candidates?</H3>
<Prose>A fixed window cannot know that an old variable definition matters now. Content routing groups similar representations before the main comparison. Six records lie on a plane below. The plane is cut into four sectors, and each sector is one group, called a <strong>bucket</strong>.</Prose>
<HashFigure/>
<Prose>A record's bucket is the direction (right, up, left or down) it points along most. Sorting by bucket puts records 0 and 4 side by side, and records 1 and 5. Each record keeps its original number, because the causal rule still applies: record 4 may read record 0, but record 0 may not read record 4. <a href="https://arxiv.org/html/2001.04451v2">Reformer, §2</a> chooses its directions at random with <InlineMath>{"h(x)=\\arg\\max[xR;-xR]"}</InlineMath>, uses the same vectors as queries and keys, splits the sorted list into bounded chunks and repeats the hash several times.</Prose>
<Prose>A bounded chunk can miss members of a large bucket, while comparing all pairs in a large bucket can cost as much as dense attention. Sorting, repeated candidates and gathering are part of the bill. A second approach learns the group centres:</Prose>
<RoutingFigure/>
<Prose>Normalization first subtracts each record's mean and divides by its spread. In two coordinates this moves every record onto one of two points, where the group centres (diamonds) sit. Records 0 and 2 join centre 0; records 1 and 3 join centre 1. <a href="https://aclanthology.org/2021.tacl-1.4.pdf">Routing Transformer, §4.1</a> learns the centres while it trains and gives every group the same number of candidates. With <InlineMath>{"c"}</InlineMath> groups, assignment costs about <InlineMath>{"Lcd"}</InlineMath> and the comparisons <InlineMath>{"L^2d/c"}</InlineMath>. Choosing <InlineMath>{"c"}</InlineMath> near <InlineMath>{"\\sqrt L"}</InlineMath> balances them at order <InlineMath>{"L^{3/2}d"}</InlineMath>.</Prose>
<Prose>Both methods can miss a relevant key. And computing every dense score before zeroing the small shares saves nothing: the comparisons are already paid for.</Prose>

<H2>{"3. Linear attention: change the question the memory can answer"}</H2>
<H3>Can we write a record into a small summary?</H3>
<Prose>Sparse attention keeps individual records and skips reads. Now use all three records but combine them before the query arrives. A <strong>feature map</strong> writes coordinates for a query or key; for this first case, take the key features as given. Two running sums start at zero: <InlineMath>{"z"}</InlineMath> adds up the key features, and <InlineMath>{"S"}</InlineMath> adds up each key feature times the message.</Prose>
<MemoryWritesFigure/>
<Prose>Read the drawing from left to right. Record 0 has features [1,0] and message 2, so it adds [2,0] to <InlineMath>{"S"}</InlineMath>. Record 1 adds [0,−1] and record 2 adds [3,3]. The sums are <InlineMath>{"S=[5,2]"}</InlineMath> and <InlineMath>{"z=[2,2]"}</InlineMath>, written as columns. The query [2,1] reads 2×5 + 1×2 = 12 from <InlineMath>{"S"}</InlineMath> and 2×2 + 1×2 = 6 from <InlineMath>{"z"}</InlineMath>. Dividing gives 2.</Prose>
<Prose>Matching the query against each key gives the same answer: similarities [2,1,3] become shares [1/3,1/6,1/2], and the weighted messages sum to 2. Only the order of operations has changed. For this choice of similarity nothing is approximated.</Prose>
<Prose>For messages with several coordinates, one key feature scales the entire message row. This multiplication is an <strong>outer product</strong>: it makes a small matrix instead of one number.</Prose>
<OuterProductFigure/>
<Prose>Every key feature multiplies every message coordinate. Adding up these small matrices forms the memory <InlineMath>{"S"}</InlineMath>. If the feature map <InlineMath>{"\\phi"}</InlineMath> has <InlineMath>{"m"}</InlineMath> coordinates and messages have <InlineMath>{"d_v"}</InlineMath>, then <InlineMath>{"S"}</InlineMath> has <InlineMath>{"m"}</InlineMath> rows and <InlineMath>{"d_v"}</InlineMath> columns, and <InlineMath>{"z"}</InlineMath> has <InlineMath>{"m"}</InlineMath> coordinates:</Prose>
<MathBlock>{"\\kappa(q,k)=\\phi(q)^T\\phi(k)"}</MathBlock>
<MathBlock>{"S_t=\\sum_{j\\le t}\\phi(k_j)v_j^T"}</MathBlock>
<MathBlock>{"z_t=\\sum_{j\\le t}\\phi(k_j)."}</MathBlock>
<MathBlock>{"o_t^T=\\frac{\\phi(q_t)^TS_t}{\\phi(q_t)^Tz_t}=\\frac{\\sum_{j\\le t}\\phi(q_t)^T\\phi(k_j)v_j^T}{\\sum_{j\\le t}\\phi(q_t)^T\\phi(k_j)}."}</MathBlock>
<Prose>The symbol κ names this <strong>kernel</strong>, a similarity formed by the feature dot product. We choose nonnegative similarities and need a positive denominator for a normalized read. <a href="https://proceedings.mlr.press/v119/katharopoulos20a/katharopoulos20a.pdf">Transformers are RNNs, §3</a> develops this causal recurrence.</Prose>
<H3>Which edit changes the stored memory, and which only reads it differently?</H3>
<Prose>These three records carry two-coordinate messages. Start by changing the query. Then change a record's key features, and then its message. The line under the controls tells you whether S and z changed.</Prose>
<MemoryLab/>
<Prose>A new query reads the same memory differently. New key features change both <InlineMath>{"S"}</InlineMath> and <InlineMath>{"z"}</InlineMath>. A new message changes <InlineMath>{"S"}</InlineMath> only, because <InlineMath>{"z"}</InlineMath> holds matching amounts and no messages.</Prose>
<H3>Can a record be taken out again?</H3>
<Prose>Yes, by subtracting exactly what it added. Here record 0 has already left the same memory. Its key features [1,2] and message [1,−1] had added [[1,−1],[2,−2]] to <InlineMath>{"S"}</InlineMath> and [1,2] to <InlineMath>{"z"}</InlineMath>. Add and remove records and watch the sums.</Prose>
<EvictionLab/>
<Prose>Without record 0 the sums are <InlineMath>{"S=[[3,5],[3,3]]"}</InlineMath> and <InlineMath>{"z=[3,2]"}</InlineMath>, and the query [1,3] gets [12,14] ÷ 9 = [4/3,14/9]. The sums alone cannot say which records they contain. A program that removes records must remember exactly what it wrote.</Prose>
<H3>What does “linear” mean here?</H3>
<Prose>For fixed <InlineMath>{"m"}</InlineMath>, <InlineMath>{"d_k"}</InlineMath> and <InlineMath>{"d_v"}</InlineMath>, each write and each read costs order <InlineMath>{"md_v"}</InlineMath>, plus the feature map. Across <InlineMath>{"L"}</InlineMath> positions that is order <InlineMath>{"Lmd_v"}</InlineMath>, which grows in a straight line with <InlineMath>{"L"}</InlineMath>. One head stores <InlineMath>{"m(d_v+1)"}</InlineMath> numbers however many records arrive. The output is generally not a linear function of the inputs, because of the feature map, the division and the surrounding network.</Prose>
<H3>Does any positive map reproduce softmax?</H3>
<Prose>No. A useful map sends each scaled coordinate through ELU+1: a negative number is exponentiated, while any other number has one added. The eight-wide heads in §7 use this map. Here are three of their possible coordinates.</Prose>
<EluFigure/>
<Prose>Each coordinate is first divided by the fourth root of 8 and then follows the curve on its own. The results are all positive, but their dot product is not the exponential similarity used by softmax. Keys use the same map as queries.</Prose>
<MathBlock>{"\\phi(x)=\\operatorname{ELU}(x)+1=\\begin{cases}x+1&x\\ge0\\\\e^x&x<0.\\end{cases}"}</MathBlock>
<Prose>Strictly positive features always overlap, so a nonempty memory has a positive denominator in exact arithmetic. Features that may be zero can have no overlap at all, and very small exponentials can round to zero. A zero write is valid and adds nothing. Programs often put a small floor under the denominator; where the floor is active, it changes the answer. In §7 the denominator stays far above it.</Prose>
<H3>What distinction can a summary forget?</H3>
<Prose>To isolate the loss, use one feature: every key feature is 1 and the query is 1. Compare two different histories of two messages.</Prose>
<CollisionFigure/>
<Prose>Messages 1 and 3, and messages 2 and 2, both end at <InlineMath>{"S=4"}</InlineMath> and <InlineMath>{"z=2"}</InlineMath>, so both return 2. After the first message their reads were 1 and 2, but the final sums cannot say which came first. More features separate other histories. This is why retrieval must be tested directly and not inferred from a small average error.</Prose>
<Prose>Reordering finished feature and message pairs leaves the final sums unchanged. A whole network can still depend on order: its earlier prefixes differ, and position features change the pairs themselves. Gates and corrective updates change the write itself; §8 draws them.</Prose>

<H3>Deeper: can a deterministic map create more distinguishable addresses?</H3>
<Prose>The collision above asks what a feature space can tell apart. We can enlarge that space without drawing random numbers. Take four two-coordinate keys, one in each quadrant. A <strong>rectifier</strong> <InlineMath>{"r(a)=\\max(a,0)"}</InlineMath> keeps a positive coordinate and replaces a negative one by zero. Multiplying pairs of rectified coordinates gives each quadrant its own feature.</Prose>
<QuadrantFeatureFigure/>
<Prose>Follow the key [−1,1]. Write its coordinates and then their negatives: [−1,1,1,−1]. Rectifying gives <InlineMath>{"u=[0,1,1,0]"}</InlineMath>. The next row shifts every entry one place, with the last wrapping to the first. Multiplying the two rows gives [0,1,0,0]. Each of the other three keys turns on a different feature, so the four feature vectors are perpendicular.</Prose>
<Prose>This is the two-coordinate, one-cyclic-shift example of <strong>deterministic parameter-free projection (DPFP)</strong>, from <a href="https://proceedings.mlr.press/v139/schlag21a/schlag21a.pdf">Schlag, Irie and Schmidhuber, §5.4</a>. “Parameter-free” describes this feature expansion; the surrounding query/key projections can still be learned. With zero-based indices, define the concatenated nonnegative vector u and the new feature map as follows:</Prose>
<MathBlock>{String.raw`u=(r(k_1),r(k_2),r(-k_1),r(-k_2))`}</MathBlock>
<MathBlock>{String.raw`\phi_{\rm DPFP}(k)_i=u_i u_{(i+1)\bmod 4}`}</MathBlock>
<MathBlock>{String.raw`i=0,1,2,3.`}</MathBlock>
<Prose>The modulo notation makes the wrap: the neighbour of entry 3 is entry 0. This similarity works with the same <InlineMath>{"S"}</InlineMath> and <InlineMath>{"z"}</InlineMath>. It does <em>not</em> estimate the exponential kernel. The small program below follows the drawing, rejects input that overflows, and reads four different messages back through the resulting memory.</Prose>
<RemoteCodeBlock source="/learn-code/sparse-linear-attention-variants/deterministic-product-features.py" language="python" title="Four product features and checked reads"/>
<Prose>Wider features do not settle retrieval. The keys [2,0.5] and [1,1] both produce [1,0,0,0], so their messages still combine. If they carry 2 and 6, either one's features return the mean, 4. The key [1,0] produces all zeros; a query with those features overlaps nothing, so its read is undefined. The full method adds more shifted groups of products, controlled by an expansion setting.</Prose>
<Prose>The paper also divides a nonzero feature vector by the sum of its coordinates before its corrective update. That is a different division from the one by total overlap. It also does not give the vector length one: [0.5,0.5] sums to one but its squared length is 0.5.</Prose>

<H2>{"4. Approximate softmax with random features"}</H2>

<Prose><em>The sampled feature mechanism is the core of this section. Its expectation, variance and sampling distribution are a deeper branch, developed from the same read.</em></Prose>

<Prose>{"We can choose a different kernel deliberately, or approximate the existing exponential kernel. These are different experiments."}</Prose>

<Prose>One random feature is one positive number made from a vector. Use the input <InlineMath>{"x=[0.5,-0.25]"}</InlineMath> and one fixed sampled direction <InlineMath>{"\\omega=[0.3,0.8]"}</InlineMath>.</Prose>
<GaussianSampleFigure/>
<Prose>Multiply matching coordinates and add: 0.3×0.5 + 0.8×(−0.25) = −0.05. Half the squared length of <InlineMath>{"x"}</InlineMath> is (0.25+0.0625)/2 = 0.15625. Subtracting gives −0.20625, and exponentiating makes the feature positive: 0.814. Other sampled directions give other features. One direction alone says little about the similarity.</Prose>

<Prose>A <strong>standard Gaussian</strong>, or standard normal, coordinate has mean zero and variance one: most draws are near zero, with progressively less frequent large magnitudes. Here the coordinates of the sampled vector are independent. The identity below averages over that distribution, not over the source records in one sequence.</Prose>

<Prose>{"Set "}<InlineMath>{"x=q/d_k^{1/4}"}</InlineMath>{", "}<InlineMath>{"y=k/d_k^{1/4}"}</InlineMath>{", so "}<InlineMath>{"x^Ty=q^Tk/\\sqrt{d_k}"}</InlineMath>{". Draw a fixed random vector "}<InlineMath>{"\\omega\\sim\\mathcal N(0,I)"}</InlineMath>{", and define"}</Prose>

<MathBlock>{"f_\\omega(x)=\\exp(\\omega^Tx-\\|x\\|^2/2)."}</MathBlock>

<Prose>Why does averaging these features reproduce an exponential dot product? For any fixed vector a, combine the Gaussian density's exponent with the extra dot product by completing the square:</Prose>
<MathBlock>{String.raw`-\|\omega\|^2/2+\omega^Ta=-\|\omega-a\|^2/2+\|a\|^2/2.`}</MathBlock>
<Prose>The first term is the exponent of the same normalized Gaussian density shifted to a. Its integral remains one. The other term does not depend on the sampled vector, so it factors out of the average as exp(‖a‖²/2).</Prose>

<Prose>The completed square gives the identity below. Then use a = x+y in the product of the two features:</Prose>
<MathBlock>{String.raw`\mathbb E[e^{\omega^Ta}]=e^{\|a\|^2/2}.`}</MathBlock>

<MathBlock>{"\\mathbb E[f_\\omega(x)f_\\omega(y)]\n=e^{-\\|x\\|^2/2-\\|y\\|^2/2}e^{\\|x+y\\|^2/2}\n=e^{x^Ty}."}</MathBlock>

<Prose>{"With "}<InlineMath>{"m"}</InlineMath>{" sampled vectors, place "}<InlineMath>{"f_{\\omega_r}(x)/\\sqrt m"}</InlineMath>{" in feature coordinate "}<InlineMath>{"r"}</InlineMath>{". The feature dot product estimates the unnormalized exponential similarity. It can then use the same "}<InlineMath>{"S,z"}</InlineMath>{" recurrence. Positive random features and orthogonal constructions are central to "}<a href={"https://arxiv.org/html/2009.14794v4"}>{"Performer and FAVOR+"}</a>{"."}</Prose>

<Prose>{"The result is exact for the "}<strong>{"sampled feature operator"}</strong>{", approximate for the original softmax operator. Keep the projections fixed during a sequence. A state constructed under one set of random features cannot be read as though it had been constructed under another."}</Prose>

<H3>{"Unbiased similarities do not give an unbiased normalized output"}</H3>

<Prose>An estimate is <strong>unbiased</strong> when its average over repeated independent draws equals the quantity being estimated. A single draw can still differ substantially. The Gaussian identity establishes this equality for the unnormalized similarity, before dividing by the random total.</Prose>

<Prose>The sampled amounts are random. Suppose two draws are equally likely: one gives two sources the amounts 1 and 1, the other gives them 3 and 1. The filled part is the first source.</Prose>
<RatioFigure/>

<Prose>Average the shares of the two draws and you get 5/8. Average the amounts first and you get 2 and 1, whose share is 2/3. The average of a ratio is generally not the ratio of the averages:</Prose>

<MathBlock>{"\\tfrac12(1/2+3/4)=5/8,"}</MathBlock>

<Prose>So an unbiased similarity estimate does not make a finite-feature attention row or output unbiased.</Prose>
<Prose>How can long vectors make the estimate vary so much? Take the scalar case <InlineMath>{"x=y"}</InlineMath> and 64 independent features. The curve below is the exact variance from the formula that follows it. At size 0 the variance is exactly 0, which a logarithmic axis cannot show, so the curve starts at 0.1.</Prose>
<VarianceFigure/>
<Prose>At size 1 the variance is 6.188, for a similarity of <InlineMath>{"e\\approx2.718"}</InlineMath>. At size 2 it is above 100 million.</Prose>

<Prose>{"For the independent Gaussian construction, a single pair has variance"}</Prose>

<MathBlock>{"\\operatorname{Var}(\\widehat\\kappa_m(x,y))\n=\\frac{e^{2x^Ty}}{m}\\left(e^{\\|x+y\\|^2}-1\\right)."}</MathBlock>

<Prose>You can derive this by applying the same Gaussian identity to the square of <InlineMath>{"f_\\omega(x)f_\\omega(y)"}</InlineMath> and subtracting the squared mean. More features reduce the variance as <InlineMath>{"1/m"}</InlineMath>; longer vectors raise it quickly. This is the variance of one similarity, not of the normalized output or the task loss. A single longer draw can still be less accurate than a shorter one.</Prose>

<H3>{"Orthogonal directions still need the right radii"}</H3>

<Prose><strong>Orthogonal</strong> directions meet at a right angle. A radius is the sampled vector's length; its direction and length are separate choices.</Prose>

<Prose>Random directions can cover the space unevenly. Compare two independent directions in a plane with two orthogonal ones. The lengths 2 and 1.5 are chosen for the drawing; a real sampler draws them.</Prose>
<OrthogonalFigure/>
<Prose>Orthogonal directions within a block waste fewer samples. To keep each direction distributed like a standard Gaussian vector, combine a uniformly random orthogonal direction with an independent length, drawn like the length of a <InlineMath>{"d_k"}</InlineMath>-dimensional Gaussian vector. The program in §7 gets its directions from a QR decomposition and then samples the lengths. Several independent blocks allow <InlineMath>{"m>d_k"}</InlineMath>.</Prose>

<Prose>Giving every direction the same length changes the estimate. In one dimension with <InlineMath>{"x=y=1"}</InlineMath>, a fixed length allows only −1 and +1.</Prose>
<FixedRadiusFigure/>
<Prose>The two allowed draws average to <InlineMath>{"e^{-1}\\cosh2\\approx1.384"}</InlineMath>; Gaussian draws average to <InlineMath>{"e\\approx2.718"}</InlineMath>, the similarity we want. The Performer paper also studies a fixed-length version. It is a different kernel and should be named as one.</Prose>

<H3>{"Keep the numerical stabilization consistent"}</H3>

<Prose>Exponentials may overflow, so programs divide all key features by a common factor. What happens when a new key needs a larger factor? In this one-feature example the stored sums are 6 and 3, and the new key makes the common factor <InlineMath>{"e^2"}</InlineMath> times larger.</Prose>
<CommonScaleFigure/>
<Prose>The stored sums shrink first; then the new record is added, and the read is 4.812 ÷ 1.406 = 3.42. Old and new records now use the same units. Skipping the first step would give 10 ÷ 4 = 2.5. Multiplying all features of one <em>query</em> is always harmless, because the factor appears in both parts of that query's fraction.</Prose>

<H3>How much does one fixed random draw change the read?</H3>
<Prose>Four records carry two-coordinate messages. One random draw fixes 64 directions, and the slider decides how many of them are used. Does adding features always bring the sampled shares closer to the exact ones?</Prose>
<FeatureCountLab/>
<Prose>Not in this draw. The relative error is 0.078 with 8 features, 0.062 with 12, and 0.134 with all 64: later directions can pull a good estimate off again. On average more features do help, as §7 will measure. Now keep 16 features and change the data. Which changes move the shares, and which only move the answer?</Prose>
<SampledEditLab/>
<Prose>A query or key edit changes the shares. A message edit leaves them alone. Larger coordinates pull the two sets of shares apart, as the variance curve predicted.</Prose>

<H2>{"5. Compress the sequence instead of its feature sums"}</H2>

<Prose>{"Another strategy replaces many keys and values with fewer summary slots before attention. It deserves its own picture because it is not the same operation as skipping keys or accumulating "}<InlineMath>{"\\phi(k)v^T"}</InlineMath>{"."}</Prose>

<H3>{"Linformer: learned combinations along the length axis"}</H3>

<Prose>A learned mix combines whole records into fewer rows. Here four records become two slots. Each amber row holds one slot's coefficients, lined up under the records they multiply.</Prose>
<LengthMapFigure/>
<Prose>Slot 0 takes half of record 0 and half of record 1. Slot 1 takes record 2 and subtracts half of record 3. The query then compares itself with the two slot keys and never sees the records. A coefficient can be negative or larger than one: these are learned numbers, not shares.</Prose>

<Prose>Let <InlineMath>{"K\\in\\mathbb R^{L\\times d_k}"}</InlineMath> and <InlineMath>{"V\\in\\mathbb R^{L\\times d_v}"}</InlineMath>. Define learned maps <InlineMath>{"E,F\\in\\mathbb R^{r\\times L}"}</InlineMath>. (The drawing uses the same coefficients for both.)</Prose>

<MathBlock>{"\\bar K=EK"}</MathBlock>
<MathBlock>{"\\bar V=FV"}</MathBlock>
<MathBlock>{"O=\\operatorname{softmax}(Q\\bar K^T/\\sqrt{d_k})\\bar V."}</MathBlock>

<Prose>{"Each row of "}<InlineMath>{"E"}</InlineMath>{" combines positions into a key summary; each row of "}<InlineMath>{"F"}</InlineMath>{" combines positions into a value summary. Learned coefficients need not be nonnegative or sum to one. The model attends over "}<InlineMath>{"r"}</InlineMath>{" summaries. With fixed "}<InlineMath>{"r\\ll L"}</InlineMath>{", projection and attention cost order "}<InlineMath>{"Lr(d_k+d_v)"}</InlineMath>{". The original work motivates this using empirical low-rank behavior of attention maps and approximation arguments; it does not establish that every query/key matrix or task has a universally small useful rank. "}<a href={"https://arxiv.org/html/2006.04768v3"}>{"Linformer, §3–4"}</a>{""}</Prose>

<Prose>{"Now inspect causality. With one value-summary row "}<InlineMath>{"F=[0.5,0,0.5]"}</InlineMath>{" and values "}<InlineMath>{"[1,2,9]"}</InlineMath>{", the summary is "}<InlineMath>{"5"}</InlineMath>{". There is only one summary slot, so its softmax weight is one. A query at position 0 would receive "}<InlineMath>{"5"}</InlineMath>{", containing future value 9. Changing that future value to 1 changes the supposedly earlier output to 1. Applying a triangular mask to the single summary slot cannot remove the particular future contribution already mixed into it."}</Prose>



<Prose>{"A causal variant can be constructed, but must define a different prefix-dependent operator. For fixed projection columns "}<InlineMath>{"e_j,f_j\\in\\mathbb R^r"}</InlineMath>{", maintain"}</Prose>

<MathBlock>{"\\bar K_t=\\bar K_{t-1}+e_tk_t^T"}</MathBlock>
<MathBlock>{"\\bar V_t=\\bar V_{t-1}+f_tv_t^T."}</MathBlock>

<Prose>{"The current query attends only to these summaries of positions through "}<InlineMath>{"t"}</InlineMath>{". In the one-slot example, position 0 sees "}<InlineMath>{"0.5"}</InlineMath>{", not the full-sequence 5. The coefficient has not automatically become a prefix-normalized average. Define how unused summary rows participate, how columns are generated beyond the trained length, and whether coefficients depend on future inputs. This construction shows why “the usual full-sequence projection leaks” is precise, while “sequence projection can never be causal” is too strong."}</Prose>

<Prose>Try it on four messages with one slot. Put the query at position 1 and change record 3, which comes later. Which summary notices?</Prose>
<LeakLab/>
<Prose>The full summary changes whenever a later record has a coefficient other than zero. The prefix summary changes only with records up to the query.</Prose>

<H3>{"Nyströmformer: use landmark queries and keys"}</H3>

<Prose>The next construction needs a small middle comparison to connect its landmark reads. An ordinary inverse undoes an invertible map; a <strong>pseudoinverse</strong> undoes what can be undone when some directions cannot be distinguished. It is computed from singular values, as developed in <a href="/learn/path/full-curriculum/matrix-decompositions-svd-qr-cholesky-lu?module=math-foundations">Matrix Decompositions</a>. We will first draw which arrays it acts on.</Prose>

<Prose>Length projection learns arbitrary combinations. A <strong>landmark</strong> instead stands for a group of queries or keys: here it is the mean of two neighbours. Four queries and four keys give two landmarks of each. The grid shows every comparison one could make.</Prose>
<LandmarkFigure/>
<Prose>Only three small blocks are computed: all queries with the landmark keys (F), landmark queries with landmark keys (A), and landmark queries with all keys (B). Every row of a block adds to one. The large block of 16 comparisons is never formed. For long sequences it is by far the largest.</Prose>

<Prose><a href="https://arxiv.org/html/2102.03902v3">Nyströmformer, §3</a> uses this method. Here <InlineMath>{"d"}</InlineMath> is the query and key width, and the symbols <InlineMath>{"F,A,B"}</InlineMath> belong only to this construction:</Prose>
<MathBlock>{"F=\\operatorname{softmax}(Q\\tilde K^T/\\sqrt d)"}</MathBlock>
<MathBlock>{"A=\\operatorname{softmax}(\\tilde Q\\tilde K^T/\\sqrt d)"}</MathBlock>
<MathBlock>{"B=\\operatorname{softmax}(\\tilde QK^T/\\sqrt d)."}</MathBlock>

<Prose>The answer is approximated by <InlineMath>{"FA^+BV"}</InlineMath>, where <InlineMath>{"A^+"}</InlineMath> is the Moore–Penrose pseudoinverse. Computing from the right avoids an <InlineMath>{"L\\times L"}</InlineMath> matrix. The paper finds the inverse by iteration; our program uses a direct pseudoinverse. A decoder would need a separate causal design, because landmarks average over later positions too.</Prose>



<Prose>Here are the three products with the numbers from the grid, starting at the messages.</Prose>
<NystromChainFigure/>
<Prose>First B combines the four messages into two landmark reads. <InlineMath>{"A^+"}</InlineMath> then corrects for how much the landmarks overlap, and F spreads the corrected reads over the four queries. The correction has negative entries, so the combined weights need not be shares between 0 and 1. (Printed numbers are rounded; the products use full precision.)</Prose>
<Prose>When the records do not divide evenly, the groups differ by one. Seven records make groups of three, two and two, and each mean divides by its own count:</Prose>
<SegmentsFigure/>

<Prose>{"For "}<InlineMath>{"r"}</InlineMath>{" landmarks, a straightforward implementation pays order "}<InlineMath>{"Lrd_k+Lrd_v+r^2d_v+r^3"}</InlineMath>{", including an SVD-based pseudoinverse. “Linear in "}<InlineMath>{"L"}</InlineMath>{"” assumes "}<InlineMath>{"r"}</InlineMath>{" is held fixed; increasing landmarks to preserve quality changes that tradeoff. Singular values near zero make the pseudoinverse sensitive, so approximation and numerical error must be examined together."}</Prose>

<H2>{"6. Make the graph efficient on the actual machine"}</H2>

<Prose><em>This section connects the permitted graph to execution work. Section 7 then uses the same three operator families inside complete trained forecasters.</em></Prose>

<H3>{"Eight edges can occupy very different amounts of work"}</H3>

<Prose>A <strong>tile</strong> is a small square of receiver and source cells that a machine processes together. The mask below has eight connections. Compare the diagonal and scattered layouts: both have eight connections, but how many tiles do they touch? Click a cell to add or remove a connection.</Prose>
<TileLab/>
<Prose>With tiles of 2 by 2, the diagonal layout touches four tiles, 16 cells. The scattered layout puts its eight connections in eight tiles, 32 cells. Both use 12.5% of the mask. (This mask is about layout only; some of its sources lie in the future.)</Prose>
<Prose>A tile with one connection is still computed as a whole, and an empty tile can be skipped. Neither count predicts seconds. Gathering, head width, precision, hardware and compilation matter too. And code that first forms <code>{"Q @ K.T"}</code> has computed every cell, whatever the mask says.</Prose>

<Prose>A forbidden cell inside a computed tile must still be masked. In this tile receiver 0 may read source 0 but not source 1:</Prose>
<PartialTileFigure/>
<Prose>The tile has scores for both sources. The permission removes source 1 before the shares are formed, so source 0 gets the whole share and its message 2 returns. A score change only moves a share. A permission decides whether the source takes part at all.</Prose>

<Prose>{"PyTorch's FlexAttention provides a way to express custom score modifications and block masks and compile suitable attention kernels. Its "}<code>{"mask_mod"}</code>{" receives batch, head, query index and key index and returns whether that pair is allowed. A block mask can skip fully masked blocks. This does not mean every arbitrary mask is equally fast, or that an unsupported device will execute the same compiled path. "}<a href={"https://pytorch.org/blog/flexattention/"}>{"FlexAttention introduction and examples"}</a>{", "}<a href={"https://docs.pytorch.org/docs/main/nn.attention.flex_attention.html"}>{"current API"}</a>{""}</Prose>

<H3>{"Modern sparse systems also pay to choose the reads"}</H3>

<Prose>The field has moved beyond fixed patterns. Here are three published designs, each in the version cited.</Prose>
<Prose><strong>Native Sparse Attention (NSA)</strong> reads the past in three ways at once. The drawing shows the same nine records in each row.</Prose>
<NsaFigure/>
<Prose>The first read uses summaries of whole blocks. Its shares (strong violet means a large share) show which parts of the past matter, and they choose which blocks of original records the second read may use. All heads in a group share that choice. The third read is a plain recent window. Each read has its own keys, values and shares. Three <strong>gates</strong>, numbers between 0 and 1 computed from the current input, scale the three answers before they are added; the gates need not add to one. In the drawing, the middle summary has the largest share, so the second read uses records 3 to 5. In the paper, summaries and selected blocks may have different boundaries; the importance of a block is then the sum of the shares of all summaries that overlap it.</Prose>
<Prose>With a fixed compression rate, the first read still grows with the number of records, so a fixed selection budget alone does not make the total work linear. <a href="https://arxiv.org/html/2502.11089v1">NSA, §3</a></Prose>

<Prose><strong>DeepSeek-V3.2-Exp</strong> uses a small indexer instead. It scores every earlier record cheaply, and the highest scores choose which records the main query reads. The scores in the drawing are made up for illustration.</Prose>
<DsaFigure/>
<Prose>The indexer's scores only choose. The main query compares itself again with the chosen records and forms new shares. The indexer adds up head scores of the form <InlineMath>{"w_{tj}\\operatorname{ReLU}((q^I_{tj})^Tk^I_s)"}</InlineMath>. It is first trained to imitate dense attention, then the main model adapts to sparse reading. Choosing the top records is not differentiable, so ordinary backpropagation cannot train the indexer through that choice. The main read costs order <InlineMath>{"Lk"}</InlineMath>, but the indexer still compares all pairs, at a smaller cost each. <a href="https://raw.githubusercontent.com/deepseek-ai/DeepSeek-V3.2-Exp/main/DeepSeek_V3_2.pdf">V3.2-Exp technical report, §1–3</a></Prose>
<Prose><strong>DeepSeek-V4.1's CSA2</strong> also shares work between layers. A layer can build new memory, reuse the memory but choose again, or reuse both.</Prose>
<CsaFigure/>
<Prose>Every layer still has its own query and its own recent records. A choice belongs to one memory: using it with another sequence or model would pick unrelated records.</Prose>
<Prose>Choosing again can be cheaper than the first choice. In the decoder, the first full scan also keeps a pool of promising records, and later layers search only that pool:</Prose>
<CandidatePoolFigure/>
<Prose>The eight scores form four blocks, and the two blocks with the highest best score are kept: records 2 to 5. The scores are again illustrative. A record outside the pool cannot come back in a later layer.</Prose>

<Prose>The model is split into a causal encoder and decoder, and that split decides which layer supplies the shared memory. <a href="https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/DeepSeek_V41_Tech_Report.pdf">V4.1 report, §2.2–2.3</a></Prose>
<Prose>When you compare such systems, count four costs separately: <strong>finding candidates</strong>, <strong>reading the chosen records</strong>, <strong>reading recent records</strong> and <strong>sharing between layers</strong>.</Prose>
<Prose><strong>Stored formats differ between versions (checked 5 October 2026).</strong> <a href="https://github.com/deepseek-ai/FlashMLA">FlashMLA</a> holds the GPU code for these models. An update on 30 September removed its paths for older models and GPUs, and its V4.1 paths store records of 528 and 288 bytes. That layout differs from the simpler cache in the <a href="/learn/path/full-curriculum/multi-head-latent-attention-mla?module=deep-learning-fundamentals">MLA lesson</a>. Match the model, code version, device and stored fields before reusing a cache or a benchmark.</Prose>



<H2>{"7. Compare three operators on observed hand trajectories"}</H2>

<Prose>{"An abstract graph tells us whether an effect is possible. A trained example tells us what a particular learned system actually does. We will forecast the next two-dimensional point of an observed hand movement using the openly licensed "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement dataset"}</a>{", credited to Dias, Peres and Bíscaro, under CC BY 4.0."}</Prose>

<Prose>The source has 360 trajectories of 45 points and 15 movement labels. Thirty rows are exact copies of others. We keep the first copy of each <strong>before splitting</strong>, so identical trajectories never appear on both sides of the test. The remaining 330 are shuffled within each class (seed 73) and split into 220 for training, 50 for validation and 60 for testing. Movement labels only balance the split; the models never see them. Positions 0–43 predict positions 1–44, and coordinates are scaled with <InlineMath>{"2x-1"}</InlineMath>.</Prose>
<Prose>Four performers made the recordings, but the rows do not say who. So this split tests new trajectories, not new people. Earlier lessons use the same dataset; this comparison is not a new benchmark across those lessons.</Prose>

<H3>{"Hold the experiment fixed"}</H3>

<Prose>A next-point error has two coordinates. Square each coordinate error and average them to obtain <strong>mean squared error (MSE)</strong>; its square root is <strong>root mean squared error (RMSE)</strong>. The table reports RMSE in the original coordinate units. The validation set chooses when to stop, and the test set measures the chosen model once.</Prose>
<Prose>Each model has 4,946 learned parameters: a 2→24 input map, fixed sinusoidal positions, one block with three 8-wide heads and a 24→48→24 feedforward layer, a final normalization and a two-coordinate output. Only the attention differs: dense softmax, a softmax window of five keys, or the ELU+1 feature memory. All three start from the same seed (137) and take 160 full-batch Adam updates at learning rate 0.003.</Prose>
<Prose>Each model keeps its update with the lowest validation MSE. All three chose the last one, update 160, so longer training might still help. Two simple baselines join the comparison: "persistence" predicts that the hand stays where it is, and an affine map with six parameters is fitted to the training pairs.</Prose>
<Table caption="Root mean squared error of the next-point forecasts" headings={['Predictor','Training','Validation','Test']} rows={[['Persistence','0.027529','0.026304','0.026458'],['Fitted affine map','0.027334','0.026154','0.026222'],['Dense softmax','0.024152','0.023358','0.023219'],['Window of five keys','0.025147','0.023907','0.024684'],['ELU+1 feature memory','0.026106','0.025327','0.024680']]} />

<Prose>All three learned models beat the simple baselines here, and dense attention has the lowest test error. The window and the feature memory differ by only about 0.000004 on the test set. One split and one seed cannot turn that into a verdict. The table measures errors, not speed.</Prose>
<H3>{"Look at one actual prefix and a controlled edit"}</H3>
<Prose>The example is row 77 of the data file, with its first 32 observed points. The recorded next point is about (0.594, 0.250). Keep the weights fixed and mirror the x coordinate of point 23 around 0.5, so that <InlineMath>{"x"}</InlineMath> becomes <InlineMath>{"1-x"}</InlineMath>. That moves one old point by about −0.284. How far do the forecasts move?</Prose>
<Table caption="Forecasts before and after one old point is mirrored" headings={['Attention','Forecast','Forecast after the edit']} rows={[['Dense','(0.598713, 0.250658)','(0.601801, 0.252266)'],['Window','(0.609244, 0.247768)','(0.609244, 0.247768)'],['Feature memory','(0.601817, 0.248507)','(0.603256, 0.248870)']]} />

<Prose>The window forecast does not move at all. At position 31 its single attention layer reads positions 27–31, and everything else in the model works on one position at a time, so point 23 has no route to the output. The other two models can see the point, yet they move only a little. In all three, outputs before the edited position stay exactly the same, as causality requires.</Prose>
<Prose>Now move any point yourself. The large view follows the end of the path; the small one shows the whole camera frame. In this recording y is measured from the top, so a small y is high up. Move a point inside the last five, then an older one.</Prose>
<ForecastLab/>
<Prose>An old point leaves the window forecast untouched. A recent point moves all three. The recording has no true answer for an edited path: the cross still marks the point that followed the original movement.</Prose>
<Prose>At this 32-point prefix, the stored attention numbers take 6,144 bytes for dense keys and values, 960 for the window and 864 for the feature memory's <InlineMath>{"S"}</InlineMath> and <InlineMath>{"z"}</InlineMath>. These counts leave out weights, positions and temporary work. Feeding the points one at a time gives the same forecasts as feeding them together, to within <InlineMath>{"3\\times10^{-7}"}</InlineMath> in scaled coordinates.</Prose>
<H3>Follow one row through the whole model</H3>
<Prose>Where does the read sit inside the forecaster? Each strip below is the newest row of numbers at one stage, from the scaled point at the top to the forecast at the bottom. Amber cells are positive, blue cells negative, and stronger colour means a larger number. The violet frames mark the three heads.</Prose>
<ModelStripsLab/>
<Prose>The first layer turns two numbers into 24 and adds the position. After normalization, three maps make the queries, keys and values. The head answers also use the keys and values of earlier positions, which the strips do not show. The three head answers sit side by side and one more map turns them into an update, which is added to the saved row. The feedforward layer widens the row to 48 numbers, applies GELU and narrows it again, and its update is added too. A final normalization and a small map give the forecast. The <a href="/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals">Transformer Block lesson</a> works through each of these steps.</Prose>
<Prose>Which positions does the newest query actually use? Compare the three models head by head.</Prose>
<HeadSharesLab/>
<Prose>The window has at most five bars. The feature memory never stores separate records; its shares are recomputed here from the same features, and they are spread widely. A share says how much of a position's message enters, not how important that moment was for the movement.</Prose>

<H3>{"Approximate one trained dense head without retraining it"}</H3>

<Prose>Take the queries, keys and values of the dense model's first head for the same 32 points. Replace its exact softmax by random features: eight draws (seeds 0–7), each used with its first 16, 64 and 256 features. For every run, measure</Prose>
<MathBlock>{"\\text{relative error}=\\frac{\\|\\widehat O-O\\|_F}{\\|O\\|_F}."}</MathBlock>
<Prose>The subscript F denotes the <strong>Frobenius norm</strong>: square every matrix entry, add those squares and take the square root. The top measures how far the head's output moved, and the bottom makes it relative to the output's size.</Prose>
<Table caption="Relative error over the eight draws" headings={['Features','Mean','Smallest to largest']} rows={[['16','0.0433','0.0217 to 0.0771'],['64','0.0311','0.0170 to 0.0424'],['256','0.0170','0.0111 to 0.0227']]} />
<Prose>The mean falls. Does every single draw improve too? Follow one draw at a time.</Prose>
<TrialsLab/>
<Prose>No. Seed 5 gets worse from 16 to 64 features, and seed 6 gets slightly worse from 64 to 256. These runs approximate one trained dense head. They are not results of a model trained with random features.</Prose>

<H3>{"Run the complete teaching programs"}</H3>

<Prose>The programs need Python with NumPy and PyTorch. The results on this page come from Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on one CPU thread. Download the <a href="/learn-code/sparse-linear-attention-variants/movement_libras.data" download>movement data</a> into the same folder as the programs. <a href="/learn-code/sparse-linear-attention-variants/data-provenance.md">About the data</a> says where it comes from.</Prose>
<CodeBlock language="bash" filename="run-the-programs.sh">{"python mechanism-calculations.py\npython forecast-study.py"}</CodeBlock>
<Prose>The first program checks the small calculations of this lesson and takes a second. The second trains the three forecasters, which takes a few minutes, and writes three result files:</Prose>
<CodeBlock language="output" kind="output" title="Output of the forecast study" filename="forecast-study-output.txt">{"dense 160 {'train': 0.02415243349969387, 'validation': 0.023357782512903214, 'test': 0.02321874350309372}\nwindow 160 {'train': 0.025147030130028725, 'validation': 0.023907162249088287, 'test': 0.0246844794601202}\nkernel 160 {'train': 0.02610624022781849, 'validation': 0.025327295064926147, 'test': 0.024680333212018013}\nPASS: three fits, saved forecasts, causal and incremental checks, kernel derivatives, 24 random-feature trials."}</CodeBlock>
<Prose>You can also download the <a href="/learn-code/sparse-linear-attention-variants/forecast-study-results.json" download>training results</a>, the <a href="/learn-code/sparse-linear-attention-variants/forecast-models.json" download>trained models</a> and <a href="/learn-code/sparse-linear-attention-variants/random-feature-results.json" download>all random-feature runs</a> and skip the training.</Prose>
<RemoteCodeBlock source="/learn-code/sparse-linear-attention-variants/forecast-study.py" language="python" title="Train and compare the three forecasters"/>
<RemoteCodeBlock source="/learn-code/sparse-linear-attention-variants/mechanism-calculations.py" language="python" title="Sparse graphs, feature reads and random samplers"/>
<Prose>Other software or hardware can change the last digits. If you change the data, the seed or the training steps, you have a new experiment. During training the program stores the memory after every position so that gradients can flow back; a fixed-size memory at inference does not mean a fixed-size memory during training.</Prose>

<Prose>This short NumPy program is the whole recurrence. Its inputs are already feature vectors, so the feature map stays out of the way.</Prose>

<CodeBlock language="python" title="A streaming feature memory" filename="streaming-feature-memory.py">{"import numpy as np\n\ndef causal_feature_attention(query_features, key_features, values):\n    q = np.asarray(query_features, dtype=float)\n    k = np.asarray(key_features, dtype=float)\n    v = np.asarray(values, dtype=float)\n    if q.ndim != 2 or k.shape != q.shape or v.ndim != 2 or len(v) != len(q):\n        raise ValueError(\"Expected matching (length, features) Q/K and (length, values) V.\")\n    if not all(np.isfinite(x).all() for x in (q, k, v)) or (q < 0).any() or (k < 0).any():\n        raise ValueError(\"Use finite nonnegative features and finite values.\")\n    memory = np.zeros((k.shape[1], v.shape[1]))\n    normalizer = np.zeros(k.shape[1])\n    outputs = []\n    for query, key, value in zip(q, k, v):\n        memory += np.outer(key, value)\n        normalizer += key\n        denominator = query @ normalizer\n        if denominator <= 0:\n            raise ValueError(\"No positive overlap with this prefix.\")\n        outputs.append(query @ memory / denominator)\n    return np.asarray(outputs)\n\nq = [[2, 1], [2, 1], [2, 1]]\nk = [[1, 0], [0, 1], [1, 1]]\nv = [[2], [-1], [3]]\nprint(causal_feature_attention(q, k, v).ravel())\n# [2. 1. 2.]"}</CodeBlock>

<H3>Write a compact streaming memory and test its contract</H3>
<Prose>The next program adds input checks, removal of known records, a reset, clear errors for empty reads, and a step that writes and reads together. It also has a Gaussian feature memory with the common scale of §4, and a window that only computes the keys it needs. It compares all of them with independent NumPy and PyTorch routes.</Prose>
<RemoteCodeBlock source="/learn-code/sparse-linear-attention-variants/sparse-feature-memory.py" language="python" title="Feature memory, gradients and library comparisons"/>
<Prose>Run <code>python sparse-feature-memory.py</code>. It trains nothing and writes no files. With <code>--saved-models</code> it also reloads the three trained forecasters, if <code>forecast-study.py</code>, <code>forecast-models.json</code> and <code>movement_libras.data</code> are in the same folder.</Prose>
<Prose><code>FeatureMemory.append</code> accepts a nonnegative key and a finite message; a zero key is valid and adds nothing. <code>read</code> needs positive overlap. <code>append_and_read</code> checks the result before it saves the new state, so a failed read changes nothing. <code>evict_known</code> trusts you to pass a record that was really written.</Prose>
<Prose><code>GaussianFeatureMemory</code> keeps one set of random directions for its whole life. When a new key raises the common scale, it rescales both sums before adding the record. A stored memory belongs to one feature map, one model, one sequence and one position rule. Change any of them and the memory must be rebuilt.</Prose>
<Prose><code>causal_gradients</code> gives the gradients for the <strong>feature coordinates</strong> of queries and keys, and for the messages. It does not continue back through the feature map or the projections; the trained forecasters use PyTorch for that.</Prose>

<H3>{"Implement the other compression choices, not just name them"}</H3>

<Prose>A third program, <a href="/learn-code/sparse-linear-attention-variants/attention_compression_bridges.py">attention_compression_bridges.py</a>, opens the Linformer and Nyström calculations of §5 and a gathered window. It needs only PyTorch.</Prose>

<RemoteCodeBlock source="/learn-code/sparse-linear-attention-variants/attention_compression_bridges.py" language="python" title="Learned and landmark summaries, and a gathered window"/>
<CodeBlock language="output" kind="output" title="Output of the compression program" filename="compression-bridges-output.txt">{"Linformer API error: 1.1102230246251565e-16\ngathered-window API error: 1.1796119636642288e-16\nall-landmark reconstruction error: 4.440892098500626e-16\nthree-landmark output error: 0.25090964320623854"}</CodeBlock>
<Prose><code>linformer</code> has two learned length maps, E and F. It computes EK and FV first and then attends to those slots. PyTorch's <code>scaled_dot_product_attention</code> gives the same answers and the same gradients on the same arrays. There is <strong>no causal mask</strong>, for the reason §5 gave.</Prose>
<Prose><code>nystrom</code> averages segments into landmarks, builds the three small softmax blocks and multiplies from the message side: <code>{"front @ (pinv(middle) @ (back @ V))"}</code>. It never builds the <InlineMath>{"L\\times L"}</InlineMath> weights. The setting <code>rtol</code> decides when a direction of the middle block is too weak to invert; changing it changes the answer and can make gradients very large. <a href="/learn/path/full-curriculum/matrix-decompositions-svd-qr-cholesky-lu?module=math-foundations">Matrix Decompositions</a> explains the pseudoinverse.</Prose>
<Prose><code>gathered_window</code> scores only the keys inside each window. The comparison uses PyTorch with a dense mask, which checks the answer and says nothing about speed.</Prose>
<Prose>With every position as its own landmark, Nyström attention reproduces dense attention. With three landmarks for seven random positions, the largest output error is 0.251. That is one example, not a general error bound.</Prose>

<Prose>{""}<strong>{"Take control."}</strong>{" Change sequence length to 11, use four landmarks and a window of width 1. Inspect both output and gradient checks. Then reduce "}<code>{"rtol"}</code>{" for nearly duplicate landmarks."}</Prose>

<details><summary>Hint</summary>Width one must return each position's own V. Unequal segment lengths are allowed; the inverse problem remains small.</details>

<details><summary>Solution and success criteria</summary>The window output equals V and has zero Q/K derivative. Linformer's manual/API equality should remain, while approximation quality is a separate measured quantity. Nyström with fewer landmarks need not improve monotonically for each input as count increases. Near duplicate landmarks, record singular values and chosen tolerance before interpreting a large gradient; smaller tolerance is not automatically a better model.</details>

<H2>{"8. Deeper connections and practical judgment"}</H2>

<H3>{"Backpropagation through a recurrent summary"}</H3>

<Prose>The sums are also a route for learning. After a read, each output coordinate receives some <strong>credit</strong>: a gradient that says how the loss would change. The first panel shows one read of the memory from §3. The second shows the same boxes with the credit that flows back to each of them.</Prose>
<GradientLab/>
<Prose>The query gets credit through both routes, the top and the bottom of the fraction. A message only matters through <InlineMath>{"S"}</InlineMath>. A key feature matters through <InlineMath>{"S"}</InlineMath> and <InlineMath>{"z"}</InlineMath>. Changing the credit changes nothing in the forward panel.</Prose>

<Prose>Write <InlineMath>{"a=\\phi(q)"}</InlineMath>, the numerator <InlineMath>{"n=S^Ta"}</InlineMath>, the denominator <InlineMath>{"b=a^Tz>0"}</InlineMath> and the answer <InlineMath>{"o=n/b"}</InlineMath>. If the answer receives the gradient <InlineMath>{"g=\\partial\\mathcal L/\\partial o"}</InlineMath>, the quotient rule gives</Prose>
<MathBlock>{"\\frac{\\partial\\mathcal L}{\\partial S}=\\frac{ag^T}{b}"}</MathBlock>
<MathBlock>{"\\frac{\\partial\\mathcal L}{\\partial z}=-\\frac{a(g^To)}{b}"}</MathBlock>
<MathBlock>{"\\frac{\\partial\\mathcal L}{\\partial a}=\\frac{Sg-z(g^To)}{b}."}</MathBlock>

<Prose>{"In a causal sequence, a write at position "}<InlineMath>{"j"}</InlineMath>{" influences every later state. Its gradient therefore collects contributions from reads "}<InlineMath>{"t\\ge j"}</InlineMath>{", which can be accumulated by a reverse scan. For its direct outer-product contribution, if the accumulated matrix gradient is "}<InlineMath>{"G_j"}</InlineMath>{", then the value gradient includes "}<InlineMath>{"G_j^T\\phi(k_j)"}</InlineMath>{"; the key-feature gradient includes "}<InlineMath>{"G_jv_j"}</InlineMath>{" plus the normalizer contribution. The chain rule then differentiates the feature map and input projections."}</Prose>

<Prose>The layout of this work still matters. A plain <code>cumsum</code> over all writes stores an <InlineMath>{"L\\times m\\times d_v"}</InlineMath> tensor. Recomputing parts of it trades storage for work.</Prose>
<H3>{"Gates and delta updates change the memory, not just its speed"}</H3>
<Prose>An additive state only piles up writes. A <strong>delta update</strong> first reads what the memory already answers for a key, and writes only the correction. In this example the key is [1,0], which has length one, and the correction is written at full strength.</Prose>
<DeltaFigure/>
<Prose>The old answer is [1,−0.5] and the new message is [3,2], so the correction is [2,2.5]. It is added to the first row of <InlineMath>{"S"}</InlineMath>, whose new answer for this key is exactly [3,2]. The other row does not change.</Prose>

<Prose>In equations, the additive update is <InlineMath>{"S_t=S_{t-1}+k_tv_t^T"}</InlineMath>. A decay changes it to <InlineMath>{"S_t=\\gamma_tS_{t-1}+k_tv_t^T"}</InlineMath>, so every old contribution shrinks at each step. The delta update writes the error, scaled by a strength <InlineMath>{"\\beta_t"}</InlineMath>:</Prose>


<MathBlock>{"S_t=S_{t-1}+\\beta_t k_t(v_t-S_{t-1}^Tk_t)^T."}</MathBlock>

<Prose>For a key of length one and <InlineMath>{"\\beta_t=1"}</InlineMath>, the new answer at that key is exactly <InlineMath>{"v_t"}</InlineMath>: the write replaces a stored association instead of adding another copy. With a longer or shorter key this no longer holds.</Prose>
<H3>Deeper: forget each feature at its own rate, then correct</H3>
<Prose>Recent language models combine a decay with a delta write. Gated DeltaNet, used in Qwen3-Next, shrinks the whole memory of a head by one number before the correction. Kimi Delta Attention (KDA), used in Kimi Linear, gives every feature its own number. With separate numbers the order matters. Take one message coordinate, the memory [2,1], the key [0.6,0.8] and the message 3. Forgetting halves the first feature and keeps the second.</Prose>
<GatedDeltaFigure/>
<Prose>In the first lane, forgetting leaves [1,1], which answers 0.6 + 0.8 = 1.4. The correction is 3 − 1.4 = 1.6, and writing it along the key gives [1.96,2.28]. The memory now answers 3, as asked. In the second lane the memory is corrected first and then shrinks, so part of the new message is lost and the answer is 2.22. KDA therefore forgets first:</Prose>
<MathBlock>{"S_t=(I-\\beta_tk_tk_t^T)\\operatorname{Diag}(\\alpha_t)S_{t-1}+\\beta_tk_tv_t^T"}</MathBlock>
<MathBlock>{"o_t=S_t^Tq_t."}</MathBlock>
<Prose>Here <InlineMath>{"\\alpha_t"}</InlineMath> holds one number between 0 and 1 per feature. There is no division by a <InlineMath>{"z"}</InlineMath>; keys and queries are scaled to length one instead. Both models still keep attention over individual records in every fourth layer. <a href="https://arxiv.org/html/2510.26692v1">Kimi Linear, §3–4</a>, <a href="https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct">Qwen3-Next model card</a></Prose>
<Prose><a href="/learn/path/full-curriculum/rwkv-linear-attention-models?module=deep-learning-fundamentals">RWKV & Linear Attention Models</a> and <a href="/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals">State Space Models</a> teach the recurrent relatives of these updates. To place a new model, look at its update, its read and its normalization. None of them becomes exact softmax just because its matrix products can be regrouped.</Prose>

<H3>{"Position and masking are algebraic constraints"}</H3>

<Prose>{"A feature recurrence works when each write can be computed from the current/past information and each read uses the appropriate state. An arbitrary pairwise relative-position bias need not factor into a fixed-size query/key state. Some distance factors do: a scalar exponential decay corresponds to the recurrent weighting above. Other position schemes require extra features or a changed kernel. Rotating vectors before a nonlinear feature map does not establish the same relative-position identity as rotating the dot-product vectors; check the resulting similarity explicitly."}</Prose>

<Prose>Two separate documents must not share one memory. Training often packs them one after the other in storage. The columns show what the memory may hold after each token.</Prose>
<PackingFigure/>
<Prose>Positions restart at 0 for document B, and so do <InlineMath>{"S"}</InlineMath> and <InlineMath>{"z"}</InlineMath>. One running sum over the whole row would leak document A into document B. During decoding, the memory must also agree with training on whether the current token is included and which positions it uses.</Prose>

<H3>Separate state size from comparison work</H3>
<Prose>How do the stored bytes grow? This example has three heads, eight key and value coordinates and four bytes per number.</Prose>
<BudgetLab/>
<Prose>Only the dense memory grows with <InlineMath>{"L"}</InlineMath>. A small memory is not automatically a good one: a window forgets old records, and a narrow feature memory mixes them. Compare quality, work and stored bytes separately.</Prose>
<H3>{"Choose an experiment that can disprove your idea"}</H3>
<Table caption="Match the test to what the task needs" headings={['Task need','Candidate to investigate','A revealing failure test']} rows={[['Predict a locally smooth signal','Window or recurrent summary, alongside simple baselines','Insert a relevant remote change; test new people or places, not copies of old rows'],['Retrieve an earlier exact identifier','Access to individual keys, possibly selected or hybrid','Move the target, add distractors, vary the delay and count missed candidates'],['Classify a complete structured document','Local and global connections, or summaries','Remove structure labels; vary document length and links between sections'],['Compress an existing softmax model','Approximation plus further training, with an exact reference','Measure operator error, final task loss and retraining separately'],['Serve a long causal prompt','Measure prompt reading, decoding, cache and selection costs','Include routing, indexing and batching, not only the kernel']]} />

<Prose>DNA gives an interesting case. A local motif and a distant regulatory region may both matter, so a sparse graph can keep cheap local comparisons and add routes between distant regions. Connections alone do not show biological relevance: the test must keep related sequences out of the training set. A protein's chain is one-dimensional, but distant parts of it touch when it folds. A score for predicting the next letter is not a prediction of that shape.</Prose>
<Prose>Searching for relevant text before the model runs reduces how much enters it; efficient attention changes how the model reads what does enter. A system may use both, and its evaluation should check that the search did not throw away what was needed.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice and transfer"}</H2>

<Prose>Work these problems before opening the hints or solutions.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Count the real connections"}</H3>

<Prose>A weather model reads 26 daily measurements and is causal. Each day may read itself, the five days before it, and always day 0. How many connections does one head have? Three such layers follow each other with only day-by-day operations between them. Can day 8 affect the output for day 25? Can day 12?</Prose>
<details><summary>Hint</summary>
<Prose>Count the windows first, then the extra connections to day 0 that the windows do not already contain. For the second part, ask what day 0 can know.</Prose>
</details>
<details><summary>Solution</summary>
<Prose>The first six days have 1+2+3+4+5+6 = 21 connections and the next 20 days have 6 each, so the windows give 141. Days 6 to 25 each add one connection to day 0: 20 more, <strong>161</strong> in all. Three windows reach back at most 3 × 5 = 15 days, to day 10. Day 12 can therefore affect day 25, though the trained weights may ignore it. Day 8 <strong>cannot</strong>: day 0 comes earlier than day 8 and never reads it.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Compute a summary read"}</H3>

<Prose>Two bus stops report to a feature memory. Stop 0 has key features [1,0,2] and reports a delay of 5 minutes. Stop 1 has key features [2,1,0] and is 3 minutes early, so its message is −3. The query features are [1,2,1]. Find <InlineMath>{"S"}</InlineMath>, <InlineMath>{"z"}</InlineMath>, both shares and the answer. Then double the key features of stop 0 and find the new answer.</Prose>
<details><summary>Hint</summary>
<Prose>The query's similarities with the two keys are 3 and 4.</Prose>
</details>
<details><summary>Solution</summary>
<Prose><InlineMath>{"S=[-1,-3,10]"}</InlineMath> and <InlineMath>{"z=[3,1,2]"}</InlineMath>, as columns. The denominator is 3 + 2 + 2 = 7 and the numerator is −1 − 6 + 10 = 3, so the answer is <strong>3/7 ≈ 0.429</strong> minutes. The shares are 3/7 and 4/7. Doubling stop 0's features makes its similarity 6. Then <InlineMath>{"S=[4,-3,20]"}</InlineMath>, <InlineMath>{"z=[4,1,4]"}</InlineMath>, and the answer is 18/10 = <strong>1.8</strong> minutes. Larger key features give a record a larger share, even though its message is the same.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Diagnose a misleading speed claim"}</H3>

<Prose>A team reads contracts of 10,000 words with hashed attention. Sorting words into buckets takes 40 ms and reading within buckets takes 6 ms. Dense attention takes 30 ms. They report a fivefold speedup. What is wrong? In one contract, 7,000 words fall into a single bucket and every allowed pair in a bucket is compared. What fraction of the dense comparisons is left for that bucket alone?</Prose>
<details><summary>Solution</summary>
<Prose>The report leaves out the sorting. The whole hashed read takes 46 ms, about 1.5 times <strong>longer</strong> than the dense one. A causal bucket of 7,000 words has 7,000 × 7,001 ÷ 2 = 24,503,500 pairs and the dense read has 10,000 × 10,001 ÷ 2 = 50,005,000, so <strong>49%</strong> of the work remains. Limiting the bucket size would bound the work, but some similar words would then never be compared. Report the complete time on typical and on lopsided documents, together with how many useful pairs are missed.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A future value inside a summary"}</H3>

<Prose>Five river gauges report 5, 10, 2.5, 8 and 20. One summary slot mixes them with the coefficients 0.6, −1.2, 2.4, 0 and 0.9. Gauge 2 wants a causal forecast. Compare the full summary with the prefix summary. Later, gauge 4's report is corrected from 20 to 10, and then gauge 3's from 8 to 1. Which summaries change each time?</Prose>
<details><summary>Solution</summary>
<Prose>The products are 3, −12, 6, 0 and 18. The full summary is <strong>15</strong> and the prefix through gauge 2 is <strong>−3</strong>. After the first correction the full summary becomes <strong>6</strong>; the prefix stays at −3. The second correction changes neither, because gauge 3's coefficient is zero. So an unchanged output after one edit does not prove that a summary is causal. Test every later record.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Compare the right memory quantities"}</H3>

<Prose>A translation server has six heads with key width 32 and value width 64, and stores two bytes per number. For one sentence stream of 5,000 tokens, find the bytes needed for dense keys and values, for a window of 200 keys, and for a feature memory with 48 features. How many features would the memory need before it took more space than the window?</Prose>
<details><summary>Solution</summary>
<Prose>Dense: 6 × 5,000 × 96 × 2 = <strong>5,760,000</strong> bytes. Window: 6 × 200 × 96 × 2 = <strong>230,400</strong>. Feature memory: 6 × 48 × 65 × 2 = <strong>37,440</strong>. Each feature costs 6 × 65 × 2 = 780 bytes and 230,400 ÷ 780 ≈ 295.4, so at <strong>296</strong> features the memory is larger. None of these numbers says which one remembers the right words.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Test a random-feature claim"}</H3>

<Prose>A colleague replaces softmax by random features. For one query, the estimated similarities to two sources are equally likely to be (1,3) or (5,3). Their averages, 3 and 3, are the exact similarities. "One run is noisy," she says, "so I will average the first source's share over 1,000 runs." What does that average approach? What is the exact share? What should she change?</Prose>
<details><summary>Solution</summary>
<Prose>The two shares are 1/4 and 5/8, so the average approaches <strong>7/16</strong> = 0.4375. The exact share is 3/6 = <strong>1/2</strong>. More runs only show the wrong value more precisely. She should use more features in each run: then the estimated similarities stay close to 3 and 3, and so do their shares. Or she can average the similarities over the runs first and normalize once.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Repair a streaming feature bug"}</H3>

<Prose>A live captioning program keeps a one-feature memory with a common log scale, as in §4. The scale is 1 and the stored sums are <InlineMath>{"S=10"}</InlineMath> and <InlineMath>{"z=4"}</InlineMath>. The next word needs scale 1.5, and in that scale it adds 2 to <InlineMath>{"S"}</InlineMath> and 1 to <InlineMath>{"z"}</InlineMath>. The program simply adds them. What does it answer, and what should it answer? The word after that needs only scale 0.2. What should happen to the stored sums then?</Prose>
<details><summary>Solution</summary>
<Prose>The program answers 12 ÷ 5 = <strong>2.4</strong>. The old sums should first shrink by <InlineMath>{"e^{-0.5}\\approx0.6065"}</InlineMath>, to 6.065 and 2.426. Adding the new word gives 8.065 ÷ 3.426 = <strong>2.354</strong>. The word that needs only 0.2 changes nothing in the stored sums: keep the scale at 1.5 and write that word's features in it, where they are small. The scale only has to be large enough for the largest key so far.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Explain an exact local null"}</H3>

<Prose>A music model has two causal attention layers. In the first, a note reads itself and the notes 4 and 8 steps earlier. In the second, a note reads itself and the two notes before it. Everything else works note by note. Can note 35 affect the output at note 40? Note 33? Note 30? A test shows that changing note 35 moves the output by 0.0000. What does that tell you?</Prose>
<details><summary>Hint</summary>
<Prose>Start at the output and list what the second layer reads, then what the first layer reads for each of those.</Prose>
</details>
<details><summary>Solution</summary>
<Prose>The second layer reads 38, 39 and 40. The first layer feeds those from 30, 34 and 38; 31, 35 and 39; and 32, 36 and 40. So notes <strong>35 and 30 can</strong> affect the output and note <strong>33 cannot</strong>. The test tells you only that the effect is small after rounding, for this piece of music. To show that a path is missing, check the connections, as you did for note 33.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Design a fair comparison"}</H3>

<Prose>A code assistant gets a new attention with a window of 512 keys in each of its four layers. The team trains it next to the dense version and compares next-token loss on files of about 300 tokens. The two losses are 2.11 and 2.10. "The window is just as good," they report. What did the test measure? How long must a file be before some token cannot reach the last one at all?</Prose>
<details><summary>Hint</summary>
<Prose>Write down which keys each version reads in a file of 300 tokens.</Prose>
</details>
<details><summary>Solution</summary>
<Prose>In a file of 300 tokens every window still holds <strong>all</strong> earlier tokens, so both versions do the same calculation. The test measured two training runs of one operator, and the difference of 0.01 is noise between them. Beyond 512 tokens a single read loses old keys, but four layers can still pass information 4 × 511 = 2,044 positions. Only from <strong>2,046</strong> tokens on is the first token completely out of reach of the last one. A useful test needs files of both lengths in which a late line depends on an early one, and it should score those lines separately.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Interpret a modern indexer's complexity"}</H3>

<Prose>A search assistant's main attention reads 64 chosen records for each query, and each record costs 40 units of work. Its indexer first compares the query with every earlier record, at 1 unit each. From which position on does the indexer cost more than the main read? At position 50,000, three layers could each run the full indexer, or the first could keep a pool of 1,000 candidates for the other two. Compare the indexer work.</Prose>
<details><summary>Solution</summary>
<Prose>The main read costs 64 × 40 = 2,560 units at every position, so the indexer overtakes it after about position <strong>2,560</strong>. Three full scans at position 50,000 cost 150,000 units. With the pool they cost 50,000 + 1,000 + 1,000 = <strong>52,000</strong>, about 2.9 times less. The first scan still grows with the length, so the whole sequence costs order <InlineMath>{"L^2"}</InlineMath>, with a small constant.</Prose>
</details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. Another way to learn, and what comes next"}</H2>

<Prose>{"For a visual explanation of graph connectivity, read Google Research's "}<a href={"https://research.google/blog/constructing-transformers-for-longer-sequences-with-sparse-attention-methods/"}>{"Constructing Transformers for Longer Sequences with Sparse Attention Methods"}</a>{". Its graph, sentence/paragraph and blockification explanations are useful companions to §2 and §6. The 2021 hardware limits and broad performance wording describe that historical setting; use this lesson's explicit causal and cost distinctions when interpreting them."}</Prose>

<Prose>{"For a different view of feature factorization, read the authors' "}<a href={"https://research.google/blog/rethinking-attention-with-performers/"}>{"Rethinking Attention with Performers"}</a>{". Its matrix-association and prefix-sum visuals accompany §3–4, and its protein example provides another application. Read its “unbiased attention” shorthand with the kernel-versus-normalized-ratio distinction developed here. Both articles offer a useful visual companion to the self-contained derivations here."}</Prose>

<Prose>For implementation practice, the <a href="https://pytorch.org/blog/flexattention/">FlexAttention tutorial</a> shows how score changes and block masks become compiled kernels. The <a href="https://docs.pytorch.org/docs/main/nn.attention.flex_attention.html">API reference</a> has the current details.</Prose>
<Prose>For a second window explanation, <a href="https://sebastianraschka.com/faq/docs/sliding-window-attention.html">Raschka's sliding-window treatment</a> contrasts a moving window with separate chunks and discusses which old cache records can be dropped. Check whether its window count includes the current key, as ours does.</Prose>

<Prose>{"Primary reading, by the question it answers:"}</Prose>

<ul><li>{""}<a href={"https://arxiv.org/html/1904.10509v1"}>{"Sparse Transformer"}</a>{": how alternating spatial patterns create routes through layers."}</li><li>{""}<a href={"https://arxiv.org/html/2004.05150v2"}>{"Longformer"}</a>{" and "}<a href={"https://arxiv.org/html/2007.14062v2"}>{"BigBird"}</a>{": local/global graph design and the limits of expressivity claims."}</li><li>{""}<a href={"https://arxiv.org/html/2001.04451v2"}>{"Reformer"}</a>{" and "}<a href={"https://aclanthology.org/2021.tacl-1.4.pdf"}>{"Routing Transformer"}</a>{": candidate discovery by hashing or clustering."}</li><li>{""}<a href={"https://proceedings.mlr.press/v119/katharopoulos20a/katharopoulos20a.pdf"}>{"Transformers are RNNs"}</a>{": feature-state recurrence and causal differentiation."}</li><li><a href="https://proceedings.mlr.press/v139/schlag21a/schlag21a.pdf">Linear Transformers Are Secretly Fast Weight Programmers</a>: deterministic product features, finite-address interference and the distinction between additive and corrective writes.</li><li>{""}<a href={"https://arxiv.org/html/2009.14794v4"}>{"Performer"}</a>{": positive random features, Gaussian versus fixed-radius constructions, and approximation analysis."}</li><li>{""}<a href={"https://arxiv.org/html/2006.04768v3"}>{"Linformer"}</a>{" and "}<a href={"https://arxiv.org/html/2102.03902v3"}>{"Nyströmformer"}</a>{": two distinct routes through a small intermediate dimension."}</li><li>{""}<a href={"https://arxiv.org/html/2502.11089v1"}>{"NSA"}</a>{", "}<a href={"https://raw.githubusercontent.com/deepseek-ai/DeepSeek-V3.2-Exp/main/DeepSeek_V3_2.pdf"}>{"V3.2-Exp report"}</a>{", and "}<a href={"https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/DeepSeek_V41_Tech_Report.pdf"}>{"V4.1 report"}</a>{": current examples where selection, compression and reuse have separate mechanisms and costs."}</li><li>{""}<a href={"https://arxiv.org/html/2009.06732v3"}>{"Efficient Transformers survey"}</a>{": a historical map of families and evaluation issues, not a current exhaustive ranking."}</li></ul>

<Prose>{"You are ready for the next lesson when you can identify the legal input path, explain the stored state, calculate one sparse and one feature-kernel read, and propose a control that would expose a misleading efficiency claim. You do not need to memorize every architecture's acronym."}</Prose>

<Prose>{"The next topic in the module is "}<a href={"/learn/path/full-curriculum/vision-transformers-vit-deit-swin-dinov2?module=deep-learning-fundamentals"}>{"Vision Transformers: ViT, DeiT, Swin and DINOv2"}</a>{". Image patches give the sparse graph a two-dimensional geometry; shifted windows and learned image representations will make the connection concrete. Later "}<a href={"/learn/path/full-curriculum/mixture-of-experts-transformers-moe?module=deep-learning-fundamentals"}>{"Mixture-of-Experts Transformers"}</a>{" sparsify which expert computations run, a different axis from selecting attention edges."}</Prose></section>
 </div>,
};
