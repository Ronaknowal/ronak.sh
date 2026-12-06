import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/RingAttentionFlowShared.jsx';
import { BufferFigure, ContextApiFigure, DecodeFigure, HeadsFigure, HierarchyFigure, JoinFigure, KvHeadFigure, LocalMaskFigure, LossFigure, OwnerReadFigure, PoolFigure, ReturnPacketFigure, RotaryFigure, StemFigure, TargetFigure, TileCostFigure, TileFigure, TokenBudgetFigure } from '../../components/lesson-labs/RingAttentionFlowFigures.jsx';
import { EmptyBlockLab, GradientReturnLab, MapGradientLab, MergeLab, ProjectionLab, ReadLab, RecordsLab, RescaleLab, RingLab, ScoreCreditLab, StepSizeLab, WrongMaskLab } from '../../components/lesson-labs/RingAttentionFlowLabs.jsx';
import { BytesLab, CrossingLab, MeshLab, ReshardLab, RoundWorkLab, ScalingLab, SwapLab, TimelineLab, WorkGridLab } from '../../components/lesson-labs/RingAttentionFlowSystems.jsx';
import { EditPointLab, ExecutionLab, HandPathLab, PointAttentionLab, RowTraceLab } from '../../components/lesson-labs/RingAttentionFlowStudy.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-assets/ring-attention-sequence-parallelism/';
const lesson = id => `/learn/path/full-curriculum/${id}?module=deep-learning-fundamentals`;
const Eq = ({ lines }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation; scroll sideways if needed">{lines.map(line => <MathBlock key={line}>{line}</MathBlock>)}</div>;
const Hq = () => <span>H<sub>q</sub></span>;
const Hkv = () => <span>H<sub>kv</sub></span>;
const Exercise = ({ title, task, hint, children }) => <div className="lesson-exercise" data-lesson-exercise="">
  <H3>{title}</H3>{task}
  <details><summary>Hint</summary><Prose>{hint}</Prose></details>
  <details><summary>Solution</summary>{children}</details>
</div>;

export default { title: 'Ring Attention & Sequence Parallelism', readTime: '~90 min read + investigations, programs and practice', hasIntegratedGuide: true, content: () => <div className="ring-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Weighted sums, array shapes and gradients; attention is refreshed here before it is distributed.">Trace one attention read, spread it over several devices, and follow both the answer and the returning gradients.</LessonIntro>
<Prose opening="summary">Ring Attention moves blocks between devices and keeps the attention result the same. You will change scores, values, positions and real movement points, and see which changes alter the answer and which only alter where the work happens.</Prose>

<Prose>Suppose four devices must read one long document. Giving each device a different quarter is easy. Letting a word near the end use information from the beginning is harder, because that information now lives on another device.</Prose>
<Prose><strong>Ring Attention keeps each device’s questions in place and passes around the information those questions need.</strong> Step by step, each device builds the same attention result it would get if it held the whole sequence.</Prose>
<Prose>In the <a href={lesson('hyena-long-convolution-models')}>Hyena lesson</a>, the mixing operation itself changed. Here the operation stays ordinary softmax attention, and only its execution is spread out. So there are two things to check: first that the answer is the same, then that the resources improve.</Prose>
<Prose opening="route">On a first pass, follow the ring in §2, the four-record merge in §3, the work grids in §5 and the hand movement in §10. The gradients in §9 and the time and memory calculations in §6 are the deeper route for building or debugging such a system.</Prose>

<H2>1. What is being divided?</H2>
<Prose>Before deciding where to store a position, look at what it has to read. The <a href={lesson('self-attention-multi-head-attention')}>Self-Attention lesson</a> sent the same input row through three learned maps. In this drawing, change one input row and watch all three results change.</Prose>
<ProjectionLab/>
<Prose>The input X has the rows [1, 0] and [0, 1]. A query asks what information a position needs. A key describes a position for that comparison. A value holds the numbers that will be combined. All three come from the same input row, so changing the row changes all three.</Prose>
<Eq lines={['Q=XW_q', 'K=XW_k', 'V=XW_v']}/>
<Prose>How does one query use those rows? Here query [1, 0] may read both keys.</Prose>
<ReadLab/>
<Prose>Follow the drawing from top to bottom. The query is multiplied with each key and the two products are added. Dividing by √2 gives the scores 0.7071 and 0. Softmax turns them into positive weights that add to 1: 0.6698 and 0.3302. Each weight multiplies the value with the same number, and the two products add to the output [1.3395, 0.3210].</Prose>
<Eq lines={['S=QK^T/\\sqrt d', 'A=\\operatorname{softmax}(S+M)', 'O=AV']}/>
<Prose>Here d is the number of query and key channels, and A holds the weights. The mask M is 0 for an allowed pair and −∞ for a forbidden pair, whose weight becomes 0. The letter P is kept for the number of devices.</Prose>
<Prose>What becomes large when the sequence grows? The grid shows every pair that must be scored for eight positions, next to the rows that must be kept.</Prose>
<TileFigure/>
<Prose>For L positions and one head there are L² pairs. Going from 8 to 16 positions makes four times as many. The rows Q, K, V and O grow only in step with L. The scores do not all have to be stored: the outlined 2 × 2 tile can be computed, used and thrown away. <strong>FlashAttention</strong> does this inside one device, keeping short summaries instead of the whole grid (<a href="https://arxiv.org/pdf/2205.14135">FlashAttention, §3 and Appendix B</a>). <strong>Ring Attention</strong> adds several devices, and the two can be combined. Section 3 derives the summaries both need.</Prose>
<Prose>Arrays in this lesson have the shape (N, H, L, d): batch size, heads, positions and channels per head. <Hq/> counts query heads and <Hkv/> counts stored key and value heads. In ordinary multi-head attention they are equal. The <a href={lesson('grouped-query-attention-gqa-multi-query-attention-mqa')}>grouped-query lesson</a> shows how several query heads can share one stored head, which makes the travelling blocks smaller.</Prose>
<Prose>Even without the scores, the rows can be too large for one device. For one sequence of 1,000,000 positions, 8,192 channels in total and 2 bytes per number, the four arrays Q, K, V and O take 65,536,000,000 bytes, or about 61 GiB (1 GiB is 2³⁰ bytes). Weights, optimizer state and other buffers come on top.</Prose>

<H2>2. Keep the queries; move the key/value blocks</H2>
<Prose>We know what a query needs. Now the input rows live on different devices, which we call owners. What does one owner do in one round?</Prose>
<OwnerReadFigure/>
<Prose>Owner 1 keeps queries 2 and 3. A block of keys and values arrives from owner 0. Owner 1 lets its queries read that block and adds what they found to a running result. Then the block moves on. With several owners doing this at once, the blocks travel around a ring.</Prose>
<RingLab/>
<Prose>The drawing has eight positions and four owners. In round 0 every owner reads its own block. In round 1 it reads the block that has just arrived, with the <strong>same queries</strong>. After four rounds it has read every block once. The rows at the bottom fill up as this happens.</Prose>
<Table caption="Which block each owner reads when blocks move to the next owner" headings={['Round', 'Owner 0', 'Owner 1', 'Owner 2', 'Owner 3']} rows={[['0', '0', '1', '2', '3'], ['1', '3', '0', '1', '2'], ['2', '2', '3', '0', '1'], ['3', '1', '2', '3', '0']]}/>
<Prose>P owners need P reads and P − 1 transfers. Some libraries make one more transfer so that every block ends where it started, so count what your own schedule does.</Prose>
<Prose>Keys and values travel together, because a key says which value it belongs to. If the two get out of step, the weights can look fine while they select the wrong information. The position and document of each record must travel with it too.</Prose>
<Prose>Each owner ends with the output rows of its own queries. Put them back in document order, not in order of owner number, before any step that depends on order.</Prose>
<Prose>Now set the drawing to send blocks to the previous owner. Every owner still reads every block, in another order. The exact answer is the same; only tiny rounding differences can appear. Reversing the ring is not a position error. Giving an arriving block the position numbers of the receiving owner is.</Prose>
<Prose>The original design combines this ring with block-by-block computing and transfers that overlap the computing (<a href="https://arxiv.org/html/2310.01889v4">Liu, Zaharia and Abbeel, Ring Attention</a>). Its phrase “near-infinite context” describes how the method scales. It does not mean unlimited memory, or that a model understands unlimited text.</Prose>

<H2>3. A block's answer is not enough</H2>
<Prose>It is tempting to let each block produce its own finished answer and then average the answers. This loses how much weight each block should get. The drawing uses one query, four records and single-number values. Each record’s weight is <span>e<sup>score</sup></span>, before dividing by the total.</Prose>
<MergeLab/>
<Prose>The scores are [0, ln 2, ln 4, 0], so the weights are [1, 2, 4, 1]. The values are [2, 8, 1, −2]. The correct answer divides once, at the end:</Prose>
<Eq lines={['o=\\frac{1(2)+2(8)+4(1)+1(-2)}{1+2+4+1}', 'o=\\frac{20}{8}=2.5']}/>
<Prose>Block A alone gives 18 ÷ 3 = 6. Block B alone gives 2 ÷ 5 = 0.4. Their plain average is 3.2, which is wrong, because the blocks hold 3 and 5 units of weight. Using those amounts gives (3 × 6 + 5 × 0.4) ÷ 8 = 2.5.</Prose>
<Prose>So each block must pass on its weighted sum and its total weight. There is one more problem: <span>e<sup>1000</sup></span> is too large for an ordinary floating-point number. Subtracting the largest score from every score fixes this, because the common factor cancels in the division. But two blocks can have different largest scores. How do we add them?</Prose>
<RescaleLab/>
<Prose>Each block keeps three things: its largest score m, its weight ℓ measured relative to m, and its weighted sum u measured the same way. Before adding, both blocks are brought to the larger maximum, written m*. The factor is <span>e<sup>m − m*</sup></span>, and it applies to ℓ and to u.</Prose>
<Eq lines={['m=\\max_{j} s_j', '\\ell=\\sum_{j} e^{s_j-m}', 'u=\\sum_{j}e^{s_j-m}v_j']}/>
<Prose>The sums run over the records read so far. The answer is u ÷ ℓ. When the next block has maximum b, set m′ to the larger of m and b, let α be <span>e<sup>m − m′</sup></span>, and add the block’s own contributions:</Prose>
<Eq lines={["\\ell'=\\alpha\\ell+\\sum_{\\text{new}}e^{s_j-m'}", "u'=\\alpha u+\\sum_{\\text{new}}e^{s_j-m'}v_j"]}/>
<Prose>Summaries made separately can be merged in any order (<a href="https://arxiv.org/pdf/1805.02867">Milakov and Gimelshein, §3 and §3.1</a>). For the worked case:</Prose>
<Table caption="The running summary of the four records" headings={['Step', 'm', 'ℓ', 'u', 'u ÷ ℓ']} rows={[['After records 0 and 1', 'ln 2', '1.5', '9', '6'], ['Brought to ln 4', 'ln 4', '0.75', '4.5', '6'], ['After records 2 and 3', 'ln 4', '2', '5', '2.5']]}/>
<Prose>The middle row changes the numbers but not the average. Leaving it out gives 9.5 ÷ 2.75 ≈ 3.4545, which is wrong.</Prose>
<Prose>What if a block has no record that this query may read? Switch records on and off.</Prose>
<EmptyBlockLab/>
<Prose>A block without allowed records adds nothing, and it must not erase what was found before. Start with m = −∞, ℓ = 0 and u = 0; the first real block then gets α = 0. If no record is allowed in any block, there is no weighted average at all. The programs below return 0 for such a row and mark its logarithm of the total as −∞, instead of computing 0 ÷ 0.</Prose>

<H2>4. Global meaning must survive local storage</H2>
<Prose>The merge assumed that each query reads the right records. A causal language model lets position q read only keys at positions k ≤ q. When blocks travel, a record’s place in a local array is no longer its position in the document. Owner 2 holds queries 4 and 5, and keys 0 and 1 have just arrived.</Prose>
<LocalMaskFigure/>
<Prose>Both keys come before both queries, so all four pairs are allowed. A program that builds a new triangle for this 2 × 2 block wrongly forbids query 4 to read key 1. Compare document positions, not local array places.</Prose>
<Prose>Several documents are often packed into one sequence. Then a record needs its document number as well:</Prose>
<CodeBlock language="python" filename="record_and_rule.py">{"record = (document_id, position, key_vector, value_vector)\n\nallowed = (key_document == query_document) and (key_position <= query_position)"}</CodeBlock>
<Prose>Padding adds one more condition: the key must be a real record. Without the document condition, the start of one document can read the end of another, even though every position comparison succeeds. Edit a record to see which pairs appear and disappear.</Prose>
<RecordsLab/>
<Prose>The seven records form two documents: records 0 to 2, and records 3 to 6. White outlines mark the row and column of the chosen record. Moving record 4 to document 0 lets it read records 0 to 2, and stops records 5 and 6 from reading it. Each row of the grid is a query and each column a key. Dealing the records out to three owners changes the storage order: it moves rows and columns together and keeps every pair.</Prose>
<Prose>Comparing the ring run with a single-device run does not catch a wrong mask if both use it. In the next drawing the bars show what one query reads under a rule you choose, and the white lines show what it should read.</Prose>
<WrongMaskLab/>
<Prose>With “position only”, query 4 reads from document 0 as well. The two runs still agree almost exactly, because they are wrong in the same way. Check the mask against the document first, then compare the two runs.</Prose>
<Prose>A position number can also be built into the vectors. Rotary encoding turns queries and keys by an angle that grows with position. What happens if an arriving block restarts its positions at zero?</Prose>
<RotaryFigure/>
<Prose>With query position 5 and key position 1, the two arrows are 4 radians apart and their product is cos 4 ≈ −0.654. Restarting the positions at 0 and 1 changes it to cos 1 ≈ 0.540. Moving vectors that were already turned correctly is safe. Turning them with the wrong positions changes the model. The <a href={lesson('positional-encodings-sinusoidal-learned-rope-alibi')}>positional encodings lesson</a> explains why only the difference matters.</Prose>
<Prose>Training adds another boundary. The model learns to predict the next token, so each token points to its neighbour. One of these arrows crosses from owner 0 to owner 1.</Prose>
<TargetFigure/>
<Prose>The targets of [10, 11, 12, 13, 14, 15] are [11, 12, 13, 14, 15, none]. Token 15 has no next token. If each owner shifts only its own half, token 12 loses its target, because token 13 is stored by the other owner. Make the targets first and split afterwards, or let the owners exchange that one token.</Prose>
<Prose>The owners’ losses must also be combined correctly. Here owner 0 has three targets and owner 1 has one.</Prose>
<LossFigure/>
<Prose>Three losses of 2 and one loss of 6 have the mean (3 × 2 + 1 × 6) ÷ 4 = 3. Averaging the two owner means gives 4, because it counts owner 1’s single target as much as three others. The gradients need the same weighting (<a href="https://www.deepspeed.ai/tutorials/ulysses-alst-sequence-parallelism/">DeepSpeed Ulysses integration, “Nuances” and “Loss averaging”</a>).</Prose>

<H2>5. Equal token counts can hide unequal work</H2>
<Prose>Correct position numbers let us store records wherever we like. Does giving each owner the same number of positions also give it the same amount of work?</Prose>
<WorkGridLab/>
<Prose>Each row is a query and each filled cell is a key it may read. Query 0 has one allowed key and query 15 has sixteen. So an owner with four late queries has much more to do than an owner with four early ones. With c = L ÷ P neighbouring positions per owner, owner i has</Prose>
<Eq lines={['W_i=ic^2+\\frac{c(c+1)}2']}/>
<Prose>allowed pairs. The first part counts all blocks before its own, and the second counts the triangle inside its own block. For c = 4 the totals are 10, 26, 42 and 58. The busiest owner has 5.8 times the work of the first.</Prose>
<Prose>Choose “every P-th position”. This is <strong>striping</strong>: owner 0 gets positions 0, 4, 8 and 12, owner 1 gets 1, 5, 9 and 13, and so on. Every owner now has early and late queries:</Prose>
<Eq lines={['W_i=c(i+1)+\\frac{Pc(c-1)}2']}/>
<Prose>The totals become 28, 32, 36 and 40. Only the storage changed; the same pairs are allowed (<a href="https://arxiv.org/html/2311.09431v1">Brandon et al., Striped Attention, §2.2 to §4</a>).</Prose>
<Prose>A <strong>zigzag</strong> layout cuts the sequence into 2P pieces and gives each owner an early piece and the matching late piece. Here the owners get [0, 1, 14, 15], [2, 3, 12, 13], [4, 5, 10, 11] and [6, 7, 8, 9], and each has 34 pairs. PyTorch’s context-parallel work uses this idea (<a href="https://discuss.pytorch.org/t/distributed-w-torchtitan-breaking-barriers-training-long-context-llms-with-1m-sequence-length-in-pytorch-using-context-parallel/215082">PyTorch authors, “Tensor Sharding”</a>).</Prose>
<Prose>Equal totals are still not enough. Hardware computes scores in tiles, and a tile runs in full if any of its cells is allowed.</Prose>
<TileCostFigure/>
<Prose>The same triangle of ten allowed cells costs 10, 12 or 16 cells, depending on the tile size. The owners also finish each round together, so the slowest one sets the length of the round. Try the three layouts with each tile size.</Prose>
<RoundWorkLab/>
<Table caption="Cells of the busiest owner, added over the four rounds" headings={['Layout', '1 × 1 tiles', '2 × 2 tiles', '4 × 4 tiles']} rows={[['Neighbouring', '58', '60', '64'], ['Striped', '40', '48', '64'], ['Zigzag', '34', '36', '64']]}/>
<Prose>With 4 × 4 tiles every layout costs the same 64 cells, because each tile has at least one allowed cell. These counts are exact for this simple rule. They are not GPU times, and a real kernel may treat the diagonal tiles more cleverly.</Prose>
<Prose>Can a small custom change do better than the standard layouts? Exchange two positions, or only rename the owners.</Prose>
<SwapLab/>
<Prose>An exchange keeps four positions per owner and the same 136 pairs, but the busiest owner of a round can change. Renaming the owners leaves the cost as it was, because only the order around the ring matters. Removing the position numbers would be a different thing: it would change which pairs are allowed.</Prose>

<H2>6. Communication can overlap computation, but it takes time</H2>
<Prose>The tiles told us how much an owner computes. Now we ask when its next block is ready.</Prose>
<TimelineLab/>
<Prose>An owner can compute with one block while the next one is on its way. The next round starts only when both are finished. With four owners, C = 4 µs and D = 7 µs, one step after another takes 37 µs, overlapping takes 25 µs, and computing alone would take 16 µs. The dashed gaps show an owner waiting for data. There are three transfers, and none after the last round.</Prose>
<Prose>Overlapping needs two buffers and some discipline. An owner must not read the arriving buffer before the transfer is complete, and it must not overwrite a block that is still being sent. Calling an asynchronous function does not arrange this by itself.</Prose>
<H3>Translate shapes into bytes and time</H3>
<Prose>Where do C and D come from? Start with what an owner has to store. Each head has 64 channels here, and there is one sequence and four owners.</Prose>
<BytesLab/>
<Prose>Queries, running sums and the output grow with the number of query heads. The travelling keys and values grow with the number of stored heads. The score tile stops growing at 128 × 128 per head. A batch of N sequences multiplies every bar by N.</Prose>
<Prose>With c = 1,024, 8 query heads, 2 stored heads and 2 bytes per number, the buffers hold 5,832,704 bytes. This counts the named buffers of the forward pass only. If the output may overwrite the query buffer, the output bar disappears. Fusing steps can lower the total further, and training adds gradients and saved activations.</Prose>
<Prose>Now estimate time. Count only the two matrix products QKᵀ and AV. One block needs about</Prose>
<Eq lines={['F_{\\text{block}}=4c^2H_qd']}/>
<Prose>floating-point operations for one sequence, counting a multiplication and an addition separately. One transfer of keys and values sends</Prose>
<Eq lines={['S_{\\text{KV}}=2cH_{kv}d\\,s']}/>
<Prose>bytes, with s bytes per number. Computing grows with c², and the transfer grows only with c. So larger parts make the transfer easier to hide. Change the three assumed speeds and see where the lines cross.</Prose>
<CrossingLab/>
<Prose>Let F be the computing speed, R the link speed and a the start-up delay. Then <span>C = F<sub>block</sub> ÷ F</span> and <span>D = a + S<sub>KV</sub> ÷ R</span>. With perfect overlap:</Prose>
<Eq lines={['T_{\\text{serial}}=PC+(P-1)D', 'T_{\\text{overlap}}=C+(P-1)\\max(C,D)']}/>
<Prose>If C ≥ D, the transfers cost no extra time in this model. If C &lt; D, the owners wait for the network. Contention, start-up costs, synchronization and unequal work can all make a real run slower.</Prose>
<Table caption="Calculated times in µs for 4 owners, 100 TFLOP/s, 50 GB/s and a 2 µs delay" headings={['Part c', 'Compute C', 'Transfer D', 'One after another', 'Overlapping']} rows={[['128', '0.336', '3.311', '11.274', '10.268'], ['1,024', '21.475', '12.486', '123.357', '85.899'], ['4,096', '343.597', '43.943', '1506.219', '1374.390']]}/>
<Prose>The rows describe sequences of different lengths. They show that the balance shifts from waiting to computing, not that a longer input runs faster.</Prose>

<H2>7. What scales when we add devices?</H2>
<Prose>More devices can finish the same job sooner, or take on a larger job. These are different experiments, so decide first what stays fixed.</Prose>
<ScalingLab/>
<Prose>Start with the whole sequence fixed at L = 4,096. This is called strong scaling. Each owner’s part shrinks as owners are added. Going from 4 to 16 owners does not make the job four times faster: the time only falls from about 85.9 µs to 70.7 µs, because the parts become so small that the owners wait for transfers.</Prose>
<Prose>Now keep each owner’s part c fixed. This is called weak scaling. The sequence grows with the number of owners, and memory per owner stays the same. But every query must read P blocks, so each owner’s attention work grows with P, and the work of all owners together grows with P².</Prose>
<Prose>There is a third question: what if the number of training tokens is fixed?</Prose>
<TokenBudgetFigure/>
<Prose>Both rows hold the same 16 tokens. Four sequences of 4 tokens need 64 pairs, and two sequences of 8 tokens need 128. Doubling the length halves the number of sequences and makes each four times as expensive, so the attention work doubles. The other layers work on single tokens and cost about the same as before.</Prose>
<Prose>Fitting a million tokens in memory does not show that a model has learned to use them. Position encoding, training lengths, data and testing still decide that. Finding one hidden sentence in a long text tests a particular skill, not the understanding of every long document.</Prose>

<H2>8. Ulysses and the overloaded term “sequence parallelism”</H2>
<Prose>The ring leaves every query head on every owner. <strong>Ulysses</strong> does the opposite: it moves head slices, so that each owner sees the whole sequence for some of the heads. Follow one cell through the exchange.</Prose>
<ReshardLab/>
<Prose>Rows are tokens, columns are heads, and the colour shows who stores a cell. At first each owner has L ÷ P tokens and all H heads. One exchange gives it all L tokens for H ÷ P heads. It computes attention for those heads, and a second exchange restores the split by tokens. For L = 8, H = 4 and P = 2:</Prose>
<Table caption="What each owner holds" headings={['Stage', 'Owner 0', 'Owner 1']} rows={[['Before', 'Tokens 0–3, heads 0–3', 'Tokens 4–7, heads 0–3'], ['During attention', 'Tokens 0–7, heads 0–1', 'Tokens 0–7, heads 2–3'], ['After', 'Tokens 0–3, heads 0–3', 'Tokens 4–7, heads 0–3']]}/>
<Prose>Each owner holds 16 cells at every stage, so the whole sequence never has to fit on one device for all heads. Each owner can also use a fast attention kernel for its own heads (<a href="https://arxiv.org/html/2309.14509v2">DeepSpeed-Ulysses, §3 and §4.1</a>). Let two cells change places on the way back: the board still has the right shape, but its content is wrong. Compare contents, not only shapes.</Prose>
<Prose>For equal heads, Q, K, V and O together send <span>4NLHd·s·(P − 1) ÷ P²</span> bytes per owner in the two exchanges. The ring sends <span>2(P − 1)N(L ÷ P)H<sub>kv</sub>d·s</span> bytes per owner. These formulas count bytes, not speed: the two methods use the network in different ways, and large systems can combine them.</Prose>
<Prose>What happens when eight query heads share two stored heads, and there are four owners?</Prose>
<KvHeadFigure/>
<Prose>The query heads split evenly. The two stored heads cannot be split into four parts that each contain something. An implementation can copy stored heads, route them specially, or use fewer owners along this dimension. So it is too strong to say that Ulysses cannot work here, and also wrong to expect the simple exchange to work without changes.</Prose>
<Prose>The names depend on the framework. In Megatron, <strong>sequence parallelism</strong> first meant splitting some activations together with tensor parallelism. <strong>Context parallelism</strong> splits the sequence through the whole network and adds communication for attention. Do not assume that an option called <code>sequence_parallel</code> means a ring of keys and values (<a href="https://docs.nvidia.com/megatron-core/developer-guide/latest/user-guide/features/context_parallel.html">Megatron Core context parallelism overview</a>).</Prose>
<Table caption="Six ways to divide a training job" headings={['Method', 'What is divided', 'What must be combined']} rows={[['Data parallelism (DP)', 'Examples, between copies of the model', 'Parameter gradients'], ['Tensor parallelism (TP)', 'Parts of one layer', 'Partial results of the layer'], ['Pipeline parallelism (PP)', 'Layers, by depth', 'Activations and gradients between stages'], ['Context parallelism (CP)', 'Positions of one sequence', 'Attention between positions, and shared-weight gradients'], ['Expert parallelism', 'Different experts', 'Tokens sent to experts, and their results'], ['FSDP and ZeRO', 'Storage of the model’s weights', 'Weights when needed, and their gradients']]}/>
<Prose>Several of these can be used at once. With two parts along each of DP, TP, PP and CP there are 16 processes. Pick one process and a direction to find its partner.</Prose>
<MeshLab/>
<Prose>The outlined pair shares three of its four coordinates. A CP pair holds different positions of the same sequence, so 16 processes do not mean 16 independent examples. Real frameworks may combine these groups in other ways.</Prose>
<Prose>A cluster could also use both attention methods: a fast exchange of heads inside each machine, and a ring between machines.</Prose>
<HierarchyFigure/>
<Prose>The violet arrows exchange head slices, and the amber arrows pass key and value blocks. This is an example of what must be connected, not a measurement of a real cluster.</Prose>

<H2>9. Training: gradients must get home</H2>
<Prose>So far we checked outputs. Training asks how much each number contributed to the loss. A key on one owner can influence queries on several others, so its gradient cannot come from its own owner alone.</Prose>
<H3>Start with the same four-value read</H3>
<Prose>Take the four records of §3, and suppose the loss rises by one when the answer rises by one. How much credit does each score get?</Prose>
<ScoreCreditLab/>
<Prose>Raising a value moves the answer by that record’s share of the weight. Raising a score moves weight towards that record and away from all others, so its credit is the share times the gap between the record’s value and the answer. For the values [2, 8, 1, −2] the answer is 2.5, the shares are [0.125, 0.25, 0.5, 0.125], and the score credits are [−0.0625, 1.375, −0.75, −0.5625]. They add to 0, because raising all scores together changes nothing.</Prose>
<H3>Reconstruct a probability tile and add every query's contribution</H3>
<Prose>Now use the seven records of §4, with two heads and three channels, stored by three owners. The packet for one record travels around the ring. At each stop, the owner adds the part that comes from its own queries.</Prose>
<GradientReturnLab/>
<Prose>Record 3 belongs to document 1 and is stored by owner 1. Queries on owner 1 and owner 2 may read it, so both add to its gradient. After the last owner the packet makes one more transfer and arrives home with the sum. Queries never travel, so their gradients stay where they are.</Prose>
<Prose>Change owner 2’s loss signal. The gradient stored on owner 1 changes with it. A program that counts only local queries misses this, although its forward result is perfect.</Prose>
<Prose>In general, G is the loss gradient of the output, A holds the weights and S the scores:</Prose>
<Eq lines={['dV=A^TG', 'dA=GV^T', 'dS_{ij}=A_{ij}\\Big(dA_{ij}-\\sum_k A_{ik}dA_{ik}\\Big)', 'dQ=dS\\,K/\\sqrt d', 'dK=dS^TQ/\\sqrt d']}/>
<Prose>The subtraction is the same gap as in the four-record case. The weights A need not be saved. The forward pass keeps one number per query row, <span>z<sub>i</sub> = m<sub>i</sub> + ln ℓ<sub>i</sub></span>, and each tile of weights can be rebuilt from its scores:</Prose>
<Eq lines={['A_{ij}=e^{S_{ij}-z_i}']}/>
<Prose>Forbidden pairs contribute 0. If a query may read nothing, its output is 0 by our rule and its gradients are 0 too.</Prose>
<Prose>You can check a gradient without trusting any of these formulas: move one input number up and down by a small step and see how much the result changes.</Prose>
<StepSizeLab/>
<Prose>Smaller steps first make the estimate better. Then rounding takes over, and the error grows again. So a tiny step is not a safer step. With steps of 10⁻⁵, the study program below finds differences under 2 × 10⁻¹¹, and it agrees with PyTorch’s automatic gradients to about 7 × 10⁻¹⁶.</Prose>
<H3>Carry gradients through the learned maps</H3>
<Prose>So far Q, K and V were given. Their gradients must go on to the learned maps and to the input. Use the maps of §1, and the input rows [1, 0] and [1, 1].</Prose>
<MapGradientLab/>
<Prose>Each shared map collects gradients from every position: the transposed input multiplies the projected gradient.</Prose>
<Eq lines={['dW_q=X^TdQ', 'dW_k=X^TdK', 'dW_v=X^TdV']}/>
<Prose>The input fed all three maps, so it receives three gradients. The second drawing adds them.</Prose>
<Eq lines={['dX=dQ\\,W_q^T+dK\\,W_k^T+dV\\,W_v^T']}/>
<Prose>If two owners each compute part of <span>XᵀdQ</span>, the right gradient is the <strong>sum</strong> of the parts. A library that averages over P owners returns a result that is P times too small unless the loss makes up for it. Averaging over independent copies of the model can still be right. Know which group a collective call works on.</Prose>
<Prose>The next program puts it all together. It projects the input, runs the ring read, sends gradients back through all maps, and compares each one with PyTorch. Save it next to <code>ring-attention-reference.py</code> from §11.</Prose>
<RemoteCodeBlock source={`${files}projected-ring-gradients.py`} language="python" filename="projected-ring-gradients.py" title="Gradients of the shared maps and the input"/>
<Prose>It ran here with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU. In 18 comparisons the largest difference from PyTorch was 8.0 × 10⁻¹⁵. All 92 input and map gradients also matched small steps, with errors under 2.2 × 10⁻⁹.</Prose>
<Prose>Dropout adds one more rule. A rebuilt tile must use the same random mask as the forward pass. If each owner has its own random stream, changing the number of owners changes the computation. The programs here use no dropout.</Prose>

<H2>10. A real attention layer under a different execution plan</H2>
<Prose>Now replace the small arrays with a trained model from the <a href={lesson('self-attention-multi-head-attention')}>Self-Attention lesson</a>. Its input is a hand movement from the Libras data: 45 recorded positions of a hand, each with an x and a y. The model chooses one of 15 kinds of movement. It does not translate sign language.</Prose>
<HandPathLab/>
<Prose>In this data y is measured from the top, as in an image, so a larger y is lower in the drawing. Follow recording 77 point by point. The hand rests for about half of the recording, and then moves anti-clockwise along an arc. That is its recorded class, 4.</Prose>
<H3>Build a feature row from each coordinate pair</H3>
<Prose>The model treats each point separately at first. The drawing shows the sizes of the arrays to scale, with one point’s row marked.</Prose>
<StemFigure/>
<Prose>Each coordinate v becomes 2v − 1, so that 0.5 becomes 0. A learned 24 × 2 map and 24 biases turn the pair into 24 numbers, and tanh keeps them between −1 and 1. There are now 45 rows of 24 features, one row per point.</Prose>
<H3>Project, read and rejoin the two heads</H3>
<Prose>Three learned 24 × 24 maps make the queries, keys and values. Each result splits into two heads of 12 channels.</Prose>
<HeadsFigure/>
<Prose>Each query then reads all 45 points. Which points matter to one query?</Prose>
<PointAttentionLab/>
<Prose>A circle’s area shows how much the query reads from that point. The score is the sum of 12 products of query and key channels, divided by √12. Softmax turns the 45 scores into weights, and the answer is the weighted sum of all 45 values, not only of the point you marked. This model may read in both directions and has no position encoding.</Prose>
<JoinFigure/>
<Prose>The two heads’ answers are placed side by side, giving 24 channels again. One more learned map transforms them, and the saved features of the same point are added. No step so far has mixed different rows except the attention read. The next drawing follows one point’s real numbers through the whole layer.</Prose>
<RowTraceLab/>
<H3>From 45 feature rows to 15 class probabilities</H3>
<Prose>One movement needs one answer, so the rows must be combined.</Prose>
<PoolFigure/>
<Prose>The 45 rows are averaged, channel by channel. A learned 15 × 24 map with 15 biases turns the average into 15 scores, and softmax turns those into probabilities. The model has 2,751 parameters: 72 in the first map, 1,728 in the query, key and value maps, 576 in the output map and 375 in the classifier. You can download <a href={`${files}movement-attention-model.json`}>the saved model</a>, and read <a href={`${files}data-provenance.md`}>where the data comes from and how the model was trained</a>.</Prose>
<H3>Change execution while holding the learned function fixed</H3>
<Prose>Does splitting the 45 points over several owners change the model’s answer? The drawing follows query 22 in head 0 of recording 77.</Prose>
<ExecutionLab/>
<Prose>With four owners the points split as 12, 11, 11 and 11. In the “stripes” layout, each owner gets every fourth point instead. The running answer changes as blocks arrive. After the last round it equals the single-device answer, whatever the number of owners, the layout or the direction.</Prose>
<Table caption="Both ways of running the model, with four owners" headings={['Recording', 'Recorded class', 'Chosen class, both runs', 'Largest difference in the layer’s output']} rows={[['77', '4', '5', '2.2 × 10⁻¹⁵'], ['20', '1', '2', '1.8 × 10⁻¹⁵']]}/>
<Prose>The model is wrong about both recordings. Splitting the work correctly preserves a model’s mistakes as well. For recording 77 it gives class 5, a clockwise arc, a probability of about 0.811.</Prose>
<H3>Change input and distinguish two different comparisons</H3>
<Prose>Now move a point of the path. A larger y moves it down. At the start, point 22 of recording 77 has been moved by 0.1 in x.</Prose>
<EditPointLab/>
<Prose>This move changes a class probability by at most 0.0096. Moving point 9 of recording 20 by −0.15 in x changes one by at most 0.0039. These changes come from the input. The difference between the single-device run and the ring run of the same path stays near 10⁻¹⁶. Keep the two comparisons apart: the first tests the model, the second tests how you ran it. A path you have moved no longer has a recorded class.</Prose>

<H2>11. From a CPU reference to a distributed implementation</H2>
<Prose>Building this takes two steps: get the arithmetic right on one CPU, then move real buffers between processes. The first program does the arithmetic. It needs only NumPy, and it handles parts of unequal size, causal masks and gradients.</Prose>
<RemoteCodeBlock source={`${files}ring-attention-reference.py`} language="python" filename="ring-attention-reference.py" title="Ring attention on one CPU, forward and backward"/>
<Prose>It prints the following here (Python 3.12.8, NumPy 2.4.4):</Prose>
<CodeBlock language="output" filename="ring-attention-reference.txt">{"Dense/ring maximum absolute difference: 2.220446049250313e-16\nBoth directions preserve global causal attention."}</CodeBlock>
<Prose>Read the loops as a list of who holds what. <code>query_ids</code> stay fixed for an owner, and <code>key_ids</code> change in every round. The line with <code>np.ix_(query_ids, key_ids)</code> picks the right part of the document’s mask. At the end the output goes back to its document positions. The program holds all arrays in one process, so it shows correct arithmetic, not lower memory.</Prose>
<Prose>Two more programs make the numbers of this lesson. The first runs the gradient checks and the hand-movement model, and needs PyTorch and the <a href={`${files}movement_libras.data`}>data file</a>. The second counts work, bytes and times.</Prose>
<RemoteCodeBlock source={`${files}attention-partition-study.py`} language="python" filename="attention-partition-study.py" title="Gradient checks and the hand-movement model"/>
<RemoteCodeBlock source={`${files}systems-calculations.py`} language="python" filename="systems-calculations.py" title="Work, bytes and times"/>
<Prose>In a real system you would start from a library. What does a library have to cut in the same place?</Prose>
<ContextApiFigure/>
<Prose>Queries, keys, values and any table that depends on position are all cut along the sequence. Inside PyTorch’s context, supported attention calls communicate for you, and a last step puts the output rows back in order. This feature is <strong>experimental</strong>. Marking a tensor as a <code>DTensor</code> shard does not create a ring by itself. The tutorial needs several GPUs, and it was not run here (<a href="https://docs.pytorch.org/tutorials/unstable/context_parallel.html">PyTorch context-parallel tutorial</a>).</Prose>
<Prose>For your own communication, <code>batch_isend_irecv</code> takes a list of <code>P2POp</code> records and returns request objects to wait for. If every process first sends and only then receives, all of them can wait for each other forever (<a href="https://docs.pytorch.org/docs/stable/distributed.html">PyTorch distributed documentation</a>). The separate ring-flash-attention project offers several layouts, and its README lists numerical limits and unsupported settings. Check them before using it (<a href="https://github.com/zhuzilin/ring-flash-attention">project README and tests</a>).</Prose>
<H3>Move the buffers between real processes</H3>
<Prose>In the next program, each process keeps its own part of Q, K and V, sends K and V to the next process and receives from the previous one. Why does it need two buffers and padding?</Prose>
<BufferFigure/>
<Prose>Parts can have different lengths, but a transfer needs a fixed shape, so shorter parts are padded. Padding is storage, not a key. The program knows each part’s true length and reads only those rows. The arriving block goes into its own buffer, and the two swap only when the read and both transfers are complete.</Prose>
<Prose>The backward pass carries more, and it needs one more transfer.</Prose>
<ReturnPacketFigure/>
<Prose>The forward pass makes P reads and P − 1 transfers. The backward pass makes P reads and <strong>P transfers</strong>. Its packet holds K, V and the two gradient sums, and the last transfer brings the finished sums home.</Prose>
<RemoteCodeBlock source={`${files}distributed_ring.py`} language="python" filename="distributed_ring.py" title="Ring attention between real processes"/>
<Prose>The usual way to start it is <code>torchrun --standalone --nproc-per-node=3 distributed_ring.py</code>. That command failed on the Windows machine used for this lesson (PyTorch 2.6.0), with the error “The connection to the C10d store has failed”. The program itself works there when you start the three processes yourself. This script does that in Git Bash:</Prose>
<CodeBlock language="bash" filename="run-three-processes.sh">{"export USE_LIBUV=0 WORLD_SIZE=3 MASTER_ADDR=127.0.0.1 MASTER_PORT=29517\nfor rank in 0 1 2; do\n  RANK=$rank python distributed_ring.py 2> errors-$rank.txt &\ndone\nwait"}</CodeBlock>
<CodeBlock language="output" filename="run-three-processes.txt">{"rank 1 positions [3, 4] forward maximum error 2.220446049250313e-16\nrank 0 positions [0, 1, 2] forward maximum error 2.220446049250313e-16\nrank 2 positions [5, 6] forward maximum error 3.3306690738754696e-16"}</CodeBlock>
<Prose>The processes print in any order. Each one checked its outputs and its own Q, K and V gradients against PyTorch’s attention and automatic gradients. This shows that the transfers are correct. It says nothing about speed: <code>rotate</code> waits for each transfer, so nothing overlaps here.</Prose>
<Prose>Each process stores its own part, one travelling packet and one block of scores. The arithmetic for the whole sequence stays as large as before. The small test at the end builds full arrays for comparison; they are not part of the method.</Prose>
<Prose><strong>Take control.</strong> Run the program with one, two and three processes. Then set the test length to 8 with three processes. Finally remove only the last backward transfer and see whose gradients each process ends up with. Repair it before you make anything faster.</Prose>
<details><summary>What to look for</summary>
<Prose>One process makes no transfer but still computes a full forward and backward pass. With eight positions, the part lengths and starting positions must change, and padding must stay unread. Without the last transfer, each process holds the finished gradients of a neighbour. Their sum over all processes is still right, so compare each owner’s own rows. For packed documents, the document numbers must travel too.</Prose>
</details>

<H2>12. Long-input applications and one-token decoding</H2>
<Prose>Text is not the only long input. A video gives a long sequence of image patches, an instrument gives a long recording, and a learning agent can read many episodes of observations, actions and rewards. In each case, ask whether distant positions really need to be compared. If not, a cheaper method may be enough.</Prose>
<Prose>Using a trained model has two phases. <strong>Prefill</strong> processes the whole prompt at once, with many queries, as in this lesson. <strong>Decoding</strong> then adds one token at a time. With a single query there is little computing to hide a transfer of the large key and value store. Could the small query travel instead?</Prose>
<DecodeFigure/>
<Prose>The query goes to both shards, and the keys and values stay. First the shards agree on the largest maximum. Then each brings its own ℓ and u to that maximum, and the sums are added. One division at the end gives 2.5, as in §3. It is the same merge with a different plan for what moves. If no shard has an allowed key, the maximum stays −∞, so check for that before computing <span>e<sup>m − m*</sup></span>.</Prose>
<Prose>Splitting the store into pages solves another problem: how its memory is allotted and reused. Scheduling requests and removing old entries are also separate questions. And a product’s advertised context length does not reveal which of these methods it uses.</Prose>

<H2>13. Diagnose a discrepancy before celebrating a speedup</H2>
<Prose>When a distributed run gives a different result, find out which part of the agreement broke before making it faster.</Prose>
<Table caption="From a symptom to a useful test" headings={['Symptom', 'Compare this', 'What it tells you']} rows={[['Outputs differ only after a part boundary', 'Positions, document numbers and targets', 'Whether splitting changed the sequence'], ['Outputs agree, but training goes wrong at once', 'The gradients of Q, K, V and the shared weights', 'Whether every contribution reaches its owner'], ['NaN in early rows of a causal model', 'Blocks in which everything is forbidden', 'Whether an empty block is handled'], ['More owners make it slower', 'Compute time, delay, transfer time and waiting', 'Whether the parts have become too small'], ['Memory is far above L ÷ P', 'Saved activations, buffers and outputs', 'Which storage the estimate left out'], ['A faster layout changes the quality', 'Both runs with the same weights, input and mask', 'Whether it is still the same attention'], ['Results differ with dropout or after a restart', 'The random state used for each position', 'Whether both runs use the same random mask']]}/>
<Prose>For a fair speed test, keep the weights, input lengths, number format and hardware fixed. Warm up first, synchronize the devices before reading the clock, and measure peak memory. Say whether “tokens per second” means one long sequence or several short ones, and report runs that fail. The times in this lesson are calculations, not such measurements.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>14. Practice: repair the computation, not just the labels</H2>

<Exercise title="1. Merge three arriving summaries" hint="Bring every summary to the largest maximum, ln 10. The factor for the first shard is 5 ÷ 10." task={<Prose>One query reads three shards. Each sends back its maximum m, its weight ℓ and a sum u with two channels. Shard X sends m = ln 5, ℓ = 1.6 and u = [4, −2]. Shard Y has no allowed key and sends m = −∞, ℓ = 0 and u = [0, 0]. Shard Z sends m = ln 10, ℓ = 1.2 and u = [5, 7]. What is the output? What would you get if you forgot the factors?</Prose>}>
<Prose>Shard X becomes ℓ = 0.8 and u = [2, −1]. Shard Y adds nothing. The sums are ℓ = 2 and u = [7, 6], so the output is [3.5, 3]. Without the factors, the sums would be ℓ = 2.8 and u = [9, 5], giving about [3.214, 1.786]. The order of arrival does not matter.</Prose></Exercise>

<Exercise title="2. A valid shape, an invalid mask" hint="Give every query its own list. Check the document first, then the position." task={<Prose>An owner holds three queries: document A at positions 40 and 41, then document B at position 0. A block of four key slots arrives: A at 38, A at 41, B at 0, and padding. How many of the twelve pairs are allowed? A program instead allows key slot j for query slot i whenever j ≤ i. Which pairs does it get wrong?</Prose>}>
<Prose>Query A 40 may read A 38. Query A 41 may read A 38 and A 41. Query B 0 may read B 0. That makes four pairs. The program allows six: it also lets the query of document B read both keys of document A. It forbids no allowed pair here, so a test that only looks for missing pairs would pass.</Prose></Exercise>

<Exercise title="3. Balance an audio clip" hint="Query q has q + 1 allowed keys. Add these over each owner’s own positions." task={<Prose>A causal model reads an audio clip of 18 frames on three owners. Count each owner’s allowed pairs for neighbouring parts of six frames, for striping, and for zigzag pieces of three frames. Which total never changes?</Prose>}>
<Prose>Neighbouring parts give 21, 57 and 93 pairs. Striping gives 51, 57 and 63. Zigzag gives the owners [0, 1, 2, 15, 16, 17], [3, 4, 5, 12, 13, 14] and [6, 7, 8, 9, 10, 11], with 57 pairs each. All three layouts have 171 pairs, because the same pairs are allowed. Tile size can still change the cost.</Prose></Exercise>

<Exercise title="4. Diagnose an overlap claim" hint="There is one transfer fewer than there are rounds, and each later round waits for the slower of the two." task={<Prose>Twelve owners each need 30 µs to compute a block, and a transfer takes 42 µs. A slide says: “The calls are asynchronous, so communication is free.” How much time does communication really add with perfect overlap? How fast would a transfer have to be for the slide to be true?</Prose>}>
<Prose>Overlapping takes 30 + 11 × 42 = 492 µs. Computing alone takes 12 × 30 = 360 µs, so communication adds 132 µs. One step after another would take 822 µs, so overlapping helps, but it is not free. A transfer of 30 µs or less would be hidden completely, if nothing else slows it down.</Prose></Exercise>

<Exercise title="5. Check the bytes before choosing a mesh" hint="Count keys and values, the batch, the positions, the stored heads, the channels and the bytes per number." task={<Prose>Three sequences are processed together. Each owner holds 1,500 positions. There are 6 stored heads with 40 channels each, and 2 bytes per number. How many bytes does one transfer send, and how many does an owner send in the forward pass with six owners? Then the same sequences are split over three owners instead. What does each owner send now?</Prose>}>
<Prose>One transfer sends 2 × 3 × 1,500 × 6 × 40 × 2 = 4,320,000 bytes. Five transfers send 21,600,000 bytes. With three owners each part has 3,000 positions, so a transfer sends 8,640,000 bytes. There are only two, which makes 17,280,000 bytes. Fewer owners send less in total, but each one computes and stores more.</Prose></Exercise>

<Exercise title="6. Three wrong gradients" hint="First work out the correct sum. Then ask which step each program left out or changed." task={<Prose>Three owners hold the queries that read one key. The key’s home is owner 0, and blocks move to the next owner. The parts of one gradient number are 0.7 from owner 0, −1.6 from owner 1 and 0.3 from owner 2. All three programs have a correct forward pass. Program A ends with 0.7 at owner 0. Program B ends with −0.6 at owner 2. Program C ends with −0.2 at owner 0. What is wrong with each?</Prose>}>
<Prose>The correct result is 0.7 − 1.6 + 0.3 = −0.6 at owner 0. Program A counts only the queries of the home owner. Program B has the right sum but left out the last transfer, so the packet stopped at the last owner it visited. Program C averaged the three parts instead of adding them. A test with different numbers at each owner can tell the three faults apart.</Prose></Exercise>

<Exercise title="7. Preserve the objective at a boundary" hint="Rebuild the sum of all losses and the number of targets before dividing." task={<Prose>One owner has five targets with a mean loss of 1.2, and another has three with a mean loss of 3.6. What is the mean over all targets? Then a faulty split loses one target of the second owner, whose loss was 5.8. What does the program report now, even if it weights the owners correctly?</Prose>}>
<Prose>The sums are 6 and 10.8, so the mean is 16.8 ÷ 8 = 2.1. Without the lost target the sum is 11 and there are seven targets, so the program reports about 1.571. The loss looks better, although the model has not changed, and the model no longer learns that prediction.</Prose></Exercise>

<Exercise title="8. Test another recording" hint="Call model_inference from attention-partition-study.py. Row 260 of the data file has index 259, and its first 90 numbers are the 45 points." task={<Prose>Use the saved model on recording 260 with five owners. Then add 0.1 to the y of point 30 and run it again. Report the chosen class, the largest change of a class probability, and the largest difference between the single-device run and the ring run. Say what each number tests.</Prose>}>
<Prose>The model chooses class 11 in both cases, which is also the recorded class. The move changes a class probability by at most about 0.0165; this tests how the model reacts to its input. The two ways of running it differ by less than 10⁻¹⁵ in the probabilities; this tests the split. The last digits can differ on your machine. If the second number were as large as the first, look for a fault in the split.</Prose></Exercise>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next" data-lesson-resource-list=""><H2>15. Continue learning</H2>
<Prose>You are ready to move on when you can explain why block answers need their weights, follow a mask through a transfer, count both time and bytes, and say how a distant query reaches a key’s gradient. Next comes <a href={lesson('advanced-optimizers-lion-sophia-prodigy-schedule-free')}>Advanced Optimizers</a>, which asks what to do with a gradient once it is correct.</Prose>
<Prose>For GPU work, run the maintained PyTorch example first, then study fast kernels, network layouts and profiling. For serving, return to the one-query case. For model design, compare this exact method with sparse attention, Hyena and state-space models, which change the computation itself.</Prose>
<ul>
<li><a href="https://arxiv.org/html/2310.01889v4">Ring Attention paper</a>: the method and its experiments. Read §3 next to the merge of this lesson. Appendix A has JAX code.</li>
<li><a href="https://arxiv.org/pdf/1805.02867">Online normalizer calculation</a>: a short derivation of stable merging.</li>
<li><a href="https://arxiv.org/pdf/2205.14135">FlashAttention</a>: §3 explains memory levels and Appendix B derives the tiles. Written for readers who build kernels.</li>
<li><a href="https://arxiv.org/html/2311.09431v1">Striped Attention</a>: causal work grids, and the limits set by tiles in §4.</li>
<li><a href="https://arxiv.org/html/2309.14509v2">DeepSpeed-Ulysses</a>: the head exchange of §8. Start with Figure 2.</li>
<li><a href="https://docs.pytorch.org/tutorials/unstable/context_parallel.html">PyTorch context-parallel tutorial</a>: a GPU starting point. Check the version, because the feature is experimental.</li>
<li><a href="https://cs336.stanford.edu/spring2025/">Stanford CS336, Spring 2025</a> and <a href="https://www.youtube.com/watch?v=l1RJcDjzK8M">its Lecture 7, Parallelism 1</a>: background on the other ways to divide training.</li>
<li><a href="https://archive.ics.uci.edu/dataset/181/libras%2Bmovement">UCI Libras Movement</a>: the source of the hand movements.</li>
</ul>
</section>
</div> };
