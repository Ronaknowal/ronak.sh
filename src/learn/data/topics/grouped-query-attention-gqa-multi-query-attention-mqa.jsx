import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { Table } from '../../components/lesson-labs/grouped-query-reading-flow/GqShared.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { SharingLab, QueryLab, KeyLab, ValueLab, RoutingLab, CacheGrowthLab, MaskLab, PayloadLab, ProjectionSizeLab, StepTimeLab, MeanMemoryLab, SharedKeyLab, GradientLab, FoldingLab } from '../../components/lesson-labs/grouped-query-reading-flow/GqLabs.jsx';
import { NextPointLab, HeadWeightsLab, ModelStripsLab, RolloutLab } from '../../components/lesson-labs/grouped-query-reading-flow/GqForecastLabs.jsx';
import { ProjectionFigure, OpeningReadFigure, CacheContentsFigure, PrefillDecodeFigure, MemoryFigure, OutputMapFigure, GroupedLayoutFigure, CacheSizesFigure, MeanMapFigure, HistoryFigure, PublishedFigure, DevicesFigure, OwnershipFigure } from '../../components/lesson-labs/grouped-query-reading-flow/GqFigures.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';
const lesson = { title: 'Grouped-Query Attention (GQA) & Multi-Query Attention (MQA)', readTime: '~65 min read + 90 min practice', content: () => <div className="gqa-lesson lesson-flow neural-lesson neural-lesson-neutral">

<Prose opening="exploration">Each lab starts from a worked example and changes one thing about it. Near the end, three saved forecasters read the same hand movement, and you can look inside them and let them generate the next points.</Prose>
<Prose>A model has seen a hand move through several positions. To guess the next position, it needs to read the history. Different readers may look for different clues in that same history. Must every reader keep its own copy of the information?</Prose>
<Prose>The <a href="/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals">Self-Attention lesson</a> showed how one numerical question matches stored descriptions and mixes their information. <a href="/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals">Transformer Block Architecture</a> put those reads inside a complete network; <a href="/learn/path/full-curriculum/positional-encodings-sinusoidal-learned-rope-alibi?module=deep-learning-fundamentals">Positional Encodings</a> explained attached positions. We will recover the small attention calculation first, then share its stored descriptions without forcing its readers to ask the same question.</Prose>
<Prose opening="route">The core route follows one read, several readers, a compact cache, implementation and the conversion of a trained model in §§1–6. Section 7 goes deeper into gradients, representational limits, alternative conversion and deployment. Nine exercises then use these ideas in new situations.</Prose>
<H2>{"1. The growing memory behind one prediction"}</H2>
<H3>{"What information does one reader actually use?"}</H3>
<Prose>{"Start with two small feature rows, [1,0] and [0,1]. A feature is one number that describes an input. Trained models have many features; two are enough to show every operation. A projection is a matrix multiplication that makes a new description. Three separate maps make a query (the current question), a key (a description used for matching) and a value (the information a match will write)."}</Prose>
<Prose>{"In this section cyan marks inputs, amber marks learned maps and violet marks computed values. Each lane below multiplies input rows by one map."}</Prose>
<ProjectionFigure/>
<Prose>{"Follow the newest input row [0,1]. Multiplying by the identity query map keeps its current question [0,1]. The two key rows are [1,0] and [0,1]. The value map instead produces [1,1] for the first input and [1,−1] for the second. A map has one row per output number, and each map row computes one dot product with the input. Biases are zero here; ordinary learned maps may also add a bias."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"q_t=W_Qx_t"}</MathBlock><MathBlock>{"k_j=W_Kx_j"}</MathBlock><MathBlock>{"v_j=W_Vx_j."}</MathBlock><MathBlock>{"W_V=\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}."}</MathBlock></div>
<H3>{"How does the question choose information?"}</H3>
<Prose>{"Compare the current query with each key, divide by the square root of the two-coordinate width, turn the scores into positive matching weights with softmax, then multiply each value by its weight and add the writes. Softmax exponentiates each score and divides by the sum of all allowed exponentials; its weights therefore add to one."}</Prose>
<OpeningReadFigure/>
<Prose>{"Read the drawing from the keys. The products are 0×1+1×0=0 for the first key and 0×0+1×1=1 for the second. Dividing by √2 gives scores [0, 0.70710678]. Their normalized exponentials give [0.33023845, 0.66976155]. The written values are [0.33023845, 0.33023845] and [0.66976155,−0.66976155]. Adding them gives [1,−0.33952310]. This is a mixed feature row, not yet a next-point prediction: the surrounding network must interpret it."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"a_j=\\frac{\\exp(s_j)}{\\sum_\\ell\\exp(s_\\ell)}"}</MathBlock><MathBlock>{"s_j=\\frac{q^\\top k_j}{\\sqrt{d_k}}"}</MathBlock><MathBlock>{"o=\\sum_j a_jv_j."}</MathBlock></div>
<Prose>{"Here "}<InlineMath>{"j"}</InlineMath>{" labels a stored record, "}<InlineMath>{"d_k"}</InlineMath>{" is the number of coordinates in a query or key, and "}<InlineMath>{"o"}</InlineMath>{" is the output of one reader. For numerical stability, subtract the largest allowed score from every allowed score before exponentiating. Numerator and denominator gain the same factor, so the weights stay the same while avoidable overflow disappears. The dot products themselves must already be finite."}</Prose>
<H3>{"Why keep the history after this question has been answered?"}</H3>
<Prose>{"The next input will make a new query, but it can still read these old keys and values. Keeping those records is a key/value cache, usually shortened to KV cache. Each record keeps its attached logical position as well as its matching key and information value."}</Prose>
<CacheContentsFigure/>
<Prose>{"The drawing shows position 32 being processed. Its query is matched against every stored key; the values hold the information that can be written. Old queries have already performed their reads and are not needed for this ordinary next-step calculation. Each attention layer has its own cache, because its projections come from that layer’s own input states."}</Prose>
<Prose>{"Suppose a causal decoder has processed positions 0–31 and input 32 arrives. “Causal” means a position can use only itself and earlier inputs. Under fixed weights, input history and position rules, earlier hidden states cannot depend on the new future input. Project the new row once, append its K/V, then let its query read records 0–32. If you correct an old observation or change the model or position rule, those dependency assumptions no longer hold: recompute the affected states rather than reuse a cache belonging to a different history."}</Prose>
<H3>{"Why are the known prefix and generated future different workloads?"}</H3>
<Prose>{"Known input rows can be processed together with a causal permission mask. This initial processing is called prefill. A generated next word or point becomes a new input only after the model produces it; this sequential phase is decode. The drawings show what is known at each pass, not how long a pass takes."}</Prose>
<PrefillDecodeFigure/>
<Prose>{"During prefill every input is already known, but a row still cannot read a later one. During decode, the model’s output feeds the next input; that input was not known before the preceding prediction. Independent requests can still be batched, and speculative systems can verify proposed chunks while respecting their dependencies."}</Prose>
<Prose>{"Many known queries may reuse a K/V block while it stays near the arithmetic units. One new query per request instead repeatedly reads a growing history. Moving those records can be expensive relative to the work on them, which motivates reducing what each position stores. That is a workload-dependent bandwidth argument: weights, feedforward work, communication and scheduling also cost time. Sharing heads will change the stored head axis, without deleting historical positions or turning the sequence into fixed-size recurrent memory."}</Prose>
<H2>{"2. Several questions, fewer stored descriptions"}</H2>
<H3>{"Can several readers use the same description?"}</H3>
<Prose>{"The cache from §1 stores one key and one value per position for each memory head. A head is one separately projected reader. Below, the same eight readers use eight, two or one stored heads. From here on, "}<strong>{"the colour of a reader names the stored head it uses"}</strong>{". Follow one reader through all three."}</Prose>
<SharingLab/>
<Prose>{"All eight readers remain in every drawing. One stored K/V head per reader is ordinary multi-head attention (MHA). Fewer stored heads than readers, but more than one, is grouped-query attention (GQA). One stored head for all readers is multi-query attention (MQA). Sharing the descriptions does not share the questions: different queries can produce different scores, weights and answers from the same records."}</Prose>
<Prose>{"Write "}<InlineMath>{"H_q"}</InlineMath>{" for the number of query heads, "}<InlineMath>{"H_{kv}"}</InlineMath>{" for the number of stored key/value heads and "}<InlineMath>{"R"}</InlineMath>{" for the readers per group. Equal groups need "}<InlineMath>{"H_q"}</InlineMath>{" divisible by "}<InlineMath>{"H_{kv}"}</InlineMath>{". A query and a key both have width "}<InlineMath>{"d_k"}</InlineMath>{", so their dot product is defined; a value has width "}<InlineMath>{"d_v"}</InlineMath>{", which can differ. "}<InlineMath>{"D"}</InlineMath>{" is the width of the surrounding model. The common choice "}<InlineMath>{"d_k=d_v=D/H_q"}</InlineMath>{" is a convention, not a requirement."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"R=H_q/H_{kv}"}</MathBlock><MathBlock>{"g(h)=\\lfloor h/R\\rfloor."}</MathBlock></div>
<Prose>{"The function "}<InlineMath>{"g"}</InlineMath>{" names the stored head that query head "}<InlineMath>{"h"}</InlineMath>{" reads. Four queries and two K/V heads give the wiring [0,0,1,1]; eight queries and two K/V heads give [0,0,0,0,1,1,1,1], as in the GQA drawing. In the GQA paper, “GQA-8” names eight K/V groups, not eight readers per group: 32 queries with eight groups have "}<InlineMath>{"R=4"}</InlineMath>{", while 64 queries with eight groups have "}<InlineMath>{"R=8"}</InlineMath>{"."}</Prose>
<Prose>{"Groups of neighbouring readers make tensor reshaping simple. A different fixed assignment can also define a valid architecture if training, weights and inference agree. Changing the assignment of a trained model generally changes its function. Consistently renaming the groups and moving their stored arrays together preserves it; changing only a connection does not."}</Prose>
<H2>{"3. Calculate the grouped operation"}</H2>
<H3>{"What does a complete shared read look like?"}</H3>
<Prose>{"Now take four readers, two stored heads and three stored positions 0, 1, 2. The newest query is at position 2, so it may read all three. Every vector has two numbers, chosen to keep the arithmetic short, and is already projected."}</Prose>
<MemoryFigure/>
<Prose>{"The four queries point along the two axes, each with length √2. Readers 0 and 1 use stored head 0, with keys [1,0], [0,1], [1,1] and values [2,0], [0,4], [2,2]. Readers 2 and 3 use stored head 1, with keys [1,1], [−1,0], [0,−1] and values [1,3], [−1,2], [3,0]."}</Prose>
<Prose>{"One complete read has two parts: score the keys to get weights, then add up the weighted values. Pick a reader and change its question."}</Prose>
<QueryLab/>
<Prose>{"At the starting values, reader 0 has scores [1,0,1]: the √2 in its query cancels the √2 scale. Softmax turns [e,1,e] into [0.422319, 0.155362, 0.422319]. Its output is the sum of three weighted value rows. Pick reader 1 to see different weights and a different output from exactly the same stored head."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"o_0=\\frac{e[2,0]+[0,4]+e[2,2]}{2e+1}\\approx[1.689275, 1.466087]."}</MathBlock></div>
<Prose>{"These are all four reads at the starting values."}</Prose>
<Table caption={"Scores, weights and outputs of the four readers"} headings={["Reader", "Stored head", "Scores", "Weights", "Output"]} rows={[[<>{"0"}</>,<>{"0"}</>,<>{"[1, 0, 1]"}</>,<>{"[0.422, 0.155, 0.422]"}</>,<>{"[1.689, 1.466]"}</>],[<>{"1"}</>,<>{"0"}</>,<>{"[0, 1, 1]"}</>,<>{"[0.155, 0.422, 0.422]"}</>,<>{"[1.155, 2.534]"}</>],[<>{"2"}</>,<>{"1"}</>,<>{"[−1, 1, 0]"}</>,<>{"[0.090, 0.665, 0.245]"}</>,<>{"[0.159, 1.601]"}</>],[<>{"3"}</>,<>{"1"}</>,<>{"[−1, 0, 1]"}</>,<>{"[0.090, 0.245, 0.665]"}</>,<>{"[1.841, 0.760]"}</>]]}/>

<H3>{"Which part of a read changes when a key changes?"}</H3>
<Prose>{"Keys are used for matching only. Readers 0 and 1 share the three keys in the middle. Change one key and compare their weights."}</Prose>
<KeyLab/>
<Prose>{"Raise record 0’s key from [1,0] to [2,0]. Reader 0’s score for that record grows. Reader 1’s query has no x part, so its score stays the same. Readers 2 and 3 use the other stored head and never see this key."}</Prose>
<H3>{"Which part changes when a value changes?"}</H3>
<Prose>{"Values carry the information that is written after matching. In the plot, the three shared values are the corners of a triangle. Weights are never negative and add up to one, so every output lies inside that triangle: the set of all weighted averages, called the convex hull. If the three values lie on a line, the triangle becomes a segment; if they coincide, it becomes a point."}</Prose>
<ValueLab/>
<Prose>{"Move value 0 from [2,0] to [3,−1]. The weights do not change, because values play no part in matching. Each output moves by its own weight on record 0 times [1,−1], so the two readers move by different amounts."}</Prose>
<H3>{"What if a reader uses a different stored group?"}</H3>
<Prose>{"A reader’s stored head is fixed before any weight is computed. Rewire one reader and leave every number as it is."}</Prose>
<RoutingLab/>
<Prose>{"Any such wiring defines a valid function. The compact reshape below, and the standard GQA call in PyTorch, assume equal groups of neighbouring readers, so they cannot run an arbitrary wiring."}</Prose>
<H3>{"How does the notation describe the pictured operation?"}</H3>
<Prose>{"Let "}<InlineMath>{"B"}</InlineMath>{" be the number of independent examples or requests (called "}<InlineMath>{"N"}</InlineMath>{" in earlier lessons), "}<InlineMath>{"T"}</InlineMath>{" the number of query rows and "}<InlineMath>{"S"}</InlineMath>{" the number of stored rows. In a full pass the queries and stored rows can come from the same input; a decode step often has "}<InlineMath>{"T=1"}</InlineMath>{" and "}<InlineMath>{"S"}</InlineMath>{" equal to the prefix length."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"Q\\in\\mathbb R^{B\\times H_q\\times T\\times d_k}"}</MathBlock><MathBlock>{"K\\in\\mathbb R^{B\\times H_{kv}\\times S\\times d_k}"}</MathBlock><MathBlock>{"V\\in\\mathbb R^{B\\times H_{kv}\\times S\\times d_v}."}</MathBlock></div>
<Prose>{"With equal neighbouring groups, head "}<InlineMath>{"h"}</InlineMath>{" uses stored head "}<InlineMath>{"g(h)=\\lfloor h/R\\rfloor"}</InlineMath>{". The score bias "}<InlineMath>{"b"}</InlineMath>{" can carry a positional bias; it is zero in this example. Normalize only the allowed records. A forbidden record gets a score of negative infinity before softmax: a score of zero would still give it weight."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"s_{h,t,j}=q_{h,t}^{\\top}k_{g(h),j}/\\sqrt{d_k}+b_{h,t,j}"}</MathBlock><MathBlock>{"a_{h,t,:}=\\operatorname{softmax}_{\\rm allowed}(s_{h,t,:})"}</MathBlock><MathBlock>{"o_{h,t}=\\sum_j a_{h,t,j}v_{g(h),j}."}</MathBlock></div>
<H3>{"How do several reads become one model update?"}</H3>
<Prose>{"Concatenation puts the outputs next to each other. A learned output map then turns that wide row into one update of the model’s width. This small output map makes two numbers."}</Prose>
<OutputMapFigure/>
<Prose>{"Four two-number reads become eight numbers. The map’s first row takes reader 0’s first number plus half of reader 2’s first number; its second row takes reader 1’s second number plus half of reader 3’s second number. In general the wide row has "}<InlineMath>{"H_q d_v"}</InlineMath>{" numbers and the update has "}<InlineMath>{"D"}</InlineMath>{". The block then adds its bypass and does its feedforward work, as in Transformer Block Architecture. So the number of stored heads can change while the block’s outside width stays the same."}</Prose>
<H3>{"Can a compact tensor avoid physically repeating stored heads?"}</H3>
<Prose>{"Yes. For the wiring [0,0,1,1], arrange the readers as two groups of two. Each stored block then serves both readers of its row."}</Prose>
<GroupedLayoutFigure/>
<Prose>{"Copying the stored heads with "}<code>{"repeat_interleave"}</code>{" computes the same function but allocates duplicate tensors. Its backward pass correctly adds the contributions of the copies. The grouped form instead keeps Q as "}<code>{"[B, Hkv, R, T, dk]"}</code>{", K as "}<code>{"[B, Hkv, S, dk]"}</code>{" and V as "}<code>{"[B, Hkv, S, dv]"}</code>{", and lets K and V broadcast."}</Prose>
<CodeBlock language="python" filename="grouped_scores.py">{"scores = torch.einsum(\"bgrtd,bgud->bgrtu\", grouped_query, keys) / math.sqrt(dk)\n# Block forbidden keys before softmax.\nweights = scores.masked_fill(~allowed[:, None, None], -torch.inf).softmax(-1)\noutputs = torch.einsum(\"bgrtu,bgue->bgrte\", weights, values)"}</CodeBlock>
<Prose>{"The letters name batch "}<code>{"b"}</code>{", group "}<code>{"g"}</code>{", reader "}<code>{"r"}</code>{", query "}<code>{"t"}</code>{", stored row "}<code>{"u"}</code>{", key coordinate "}<code>{"d"}</code>{" and value coordinate "}<code>{"e"}</code>{". Summing over "}<code>{"d"}</code>{" makes scores; summing over "}<code>{"u"}</code>{" mixes values. This version still creates "}<InlineMath>{"B H_q T S"}</InlineMath>{" scores. Faster kernels compute the same result in tiles without keeping every score, so an einsum alone says nothing about memory traffic or speed."}</Prose>
<H2>{"4. Build the cache and count the savings honestly"}</H2>

<H3>{"Store compact K/V, retain the position contract"}</H3>

<Prose>{"The four readers from §3 can now read a growing cache. When the input at position 2 arrives, it makes four queries but only two new keys and two new values. The rotary rule from Positional Encodings turns each query and each key by its position; values are not turned. The new records fill the next free column."}</Prose>
<CacheGrowthLab/>
<Prose>{"The white outline marks the newest column. Dashed columns are reserved: they take memory but are never read. The four queries are used once and not stored."}</Prose>

<Prose>{"If all copies receive the same position and frequency rule, “rotate then repeat” and “repeat then rotate” are mathematically equivalent. Rotating the unique keys avoids redundant work. What matters is that the cache always stores keys in the same form, turned or not, together with their positions."}</Prose>

<Prose>{"A query tensor with one row can belong to position 32. Its allowed keys are positions 0–32, not only position 0. So the mask has to compare positions. Below, two new queries meet five stored keys."}</Prose>

<MaskLab/>

<Prose>{"At the starting setting, query 3 may read keys 0–3 and query 4 may read all five. Now switch the rule to the upper-left triangle. It allows only the first key and the first two keys. Both masks have a valid 2 × 5 shape; only the first describes this step of the cache."}</Prose>

<Prose>{"Reverse the stored order. Comparing positions still picks the same keys, because each key carries its own position. The triangle looks only at the column number, so it now picks the latest keys. A query with no allowed key at all has no weights: code must reject it or define a separate result."}</Prose>

<H3>{"Bytes come from actual tensor dimensions"}</H3>

<Prose>{"To count storage, start with one request, 80 layers, 32,768 occupied positions, 64 query readers and eight distinct K/V heads. Each key and each value has 128 coordinates, stored using two bytes per coordinate. The rectangle below is as wide as the stored positions and as tall as the stored heads."}</Prose>
<PayloadLab/>
<Prose>{"The area grows with both sides. The other factors multiply it: requests, layers, the numbers in one key plus one value, and bytes per number. The number of query heads does not appear. Formats with fewer bits also need some space for scales and packing."}</Prose>
<Prose>{"For a uniform cache with batch size "}<InlineMath>{"B"}</InlineMath>{", "}<InlineMath>{"L_{\\mathrm{layers}}"}</InlineMath>{" layers, prefix length "}<InlineMath>{"L"}</InlineMath>{", "}<InlineMath>{"H_{kv}"}</InlineMath>{" stored heads and "}<InlineMath>{"s"}</InlineMath>{" bytes per number, the keys and values take"}</Prose>

<div className="neural-equation"><MathBlock>{"C=B L_{\\mathrm{layers}} L H_{kv}(d_k+d_v)s."}</MathBlock></div>

<Prose>{"When "}<InlineMath>{"d_k=d_v=d_h"}</InlineMath>{", this becomes "}<InlineMath>{"2B L_{\\mathrm{layers}} L H_{kv}d_hs"}</InlineMath>{". One factor 2 means “key plus value”; another factor may come from using two-byte FP16/BF16 numbers. Do not merge them and accidentally halve the answer."}</Prose>

<Prose>{"For 80 layers, 64 query heads, width 128 per head, two-byte numbers and 32,768 positions, the three designs need:"}</Prose>

<CacheSizesFigure/>
<Table caption={"The same three caches in other units, for one sequence"} headings={["Stored heads", "Bytes per token", "Binary", "Decimal"]} rows={[[<>{"64 (MHA)"}</>,<>{"2,621,440"}</>,<>{"80 GiB"}</>,<>{"85.899 GB"}</>],[<>{"8 (GQA)"}</>,<>{"327,680"}</>,<>{"10 GiB"}</>,<>{"10.737 GB"}</>],[<>{"1 (MQA)"}</>,<>{"40,960"}</>,<>{"1.25 GiB"}</>,<>{"1.342 GB"}</>]]}/>

<Prose>{"A GiB is "}<InlineMath>{"2^{30}"}</InlineMath>{" bytes; a decimal GB is "}<InlineMath>{"10^9"}</InlineMath>{" bytes. These are the sizes of the key and value tensors alone, not of a whole model."}</Prose>

<Prose>{"The reduction from 64 KV heads to 8 is eightfold; from 8 to 1 is another eightfold; from 64 to 1 is sixty-fourfold. Always say which two designs a ratio compares."}</Prose>

<Prose>{"For variable request lengths and different attention layer types, sum the actual per-request, per-layer terms. An allocated cache may reserve maximum lengths or rounded pages instead of exactly the occupied tokens. Quantized caches also have scales, packing and other metadata; four-bit values do not imply that every stored quantity occupies exactly half a byte. Prefix sharing and distributed replication further distinguish logical tensor payload from physical allocation."}</Prose>

<H3>{"Parameter arithmetic changes too"}</H3>

<Prose>{"The same attention layer has four learned maps. Below, each map is a rectangle: one row per output number and one column per input number. Eight readers are fixed. Change the model width "}<InlineMath>{"D"}</InlineMath>{" and the widths of one head."}</Prose>
<ProjectionSizeLab/>
<Prose>{"Fewer stored heads shrink only the K and V maps. Changing "}<InlineMath>{"D"}</InlineMath>{" alone changes the weights but not what the cache stores per position. These counts cover attention, not the rest of the block."}</Prose>
<Prose>{"Without biases, projections have parameter counts"}</Prose>

<div className="neural-equation"><MathBlock>{"P_Q=DH_qd_k"}</MathBlock><MathBlock>{"P_K=DH_{kv}d_k"}</MathBlock><MathBlock>{"P_V=DH_{kv}d_v"}</MathBlock><MathBlock>{"P_O=DH_qd_v."}</MathBlock></div>

<Prose>{"Their sum is "}<InlineMath>{"D(H_q+H_{kv})(d_k+d_v)"}</InlineMath>{". For the common "}<InlineMath>{"d_k=d_v=D/H_q"}</InlineMath>{" case:"}</Prose>

<div className="neural-equation"><MathBlock>{"P_{\\rm attention}=2D^2\\left(1+\\frac{H_{kv}}{H_q}\\right)."}</MathBlock></div>

<Prose>{"With "}<InlineMath>{"D=512,H_q=8"}</InlineMath>{", MHA has 1,048,576 attention-projection parameters; two-KV-head GQA has 655,360; MQA has 589,824. Biases, norms, feedforward layers and embeddings add their own parameters. The percentage saved in the "}<strong>{"whole model"}</strong>{" depends on that full architecture. It is not always 5%, and optimizer-state memory can also decrease when trainable parameter count decreases."}</Prose>

<H3>{"Which arithmetic remains?"}</H3>

<Prose>{"Ignoring small overheads and counting a multiply-add as two operations, one attention application needs approximately"}</Prose>

<div className="neural-equation"><MathBlock>{"2BH_qTSd_k\\quad\\text{for QK scores}"}</MathBlock><MathBlock>{"2BH_qTSd_v\\quad\\text{for mixing values}."}</MathBlock></div>

<Prose>{"These terms keep "}<InlineMath>{"H_q"}</InlineMath>{", even when K/V are shared. Different queries still form different weighted sums. The K/V "}<strong>{"projection"}</strong>{" arithmetic does decrease with "}<InlineMath>{"H_{kv}"}</InlineMath>{". Thus “all FLOPs stay identical” is too broad; “the dense score and value-mixing arithmetic is unchanged at fixed query heads, widths and lengths” is the useful precise statement."}</Prose>

<Prose>{"For one decode query with equal widths, these attention operations total about "}<InlineMath>{"4BH_qLd_h"}</InlineMath>{". An idealized read-once compact K/V payload is "}<InlineMath>{"2BH_{kv}Ld_hs"}</InlineMath>{", suggesting arithmetic per byte of "}<InlineMath>{"2R/s"}</InlineMath>{". With two-byte elements this is "}<InlineMath>{"R"}</InlineMath>{" operations per byte. This model assumes effective reuse and omits weights, writes, cache hierarchy and other work; it explains why sharing can help a bandwidth-limited kernel without predicting its measured speed."}</Prose>

<Prose>{"Moving fewer bytes speeds up only the part of a step spent moving them. Choose that share and how much faster it becomes. This is arithmetic from two assumptions, not a measurement."}</Prose>
<StepTimeLab/>
<Prose>{"Call the whole step 1 and the affected share "}<InlineMath>{"f"}</InlineMath>{". If that share becomes "}<InlineMath>{"r"}</InlineMath>{" times faster, the new time is "}<InlineMath>{"1-f+f/r"}</InlineMath>{", and the speedup is its reciprocal. A large storage ratio cannot give the same speed ratio while much of the work stays the same."}</Prose>
<Prose>{"If 60% of a step's time were reducible by a factor of 8 and everything else stayed fixed, the total speedup would be"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{1}{0.4+0.6/8}\\approx2.105"}</MathBlock></div>

<Prose>{"not 8. This is an illustrative Amdahl calculation, not an observed decoder timing. Real group counts may also change kernel occupancy, parallelism, batching and communication. Measure the workload before turning a storage ratio into a latency claim."}</Prose>

<H2>{"5. Implement the mechanism and verify a real API contract"}</H2>

<H3>{"A complete transparent NumPy reference"}</H3>

<Prose>{"This program loops over query heads so the assignment is easy to inspect. It does not repeat the stored K/V array. Python and NumPy are sufficient; no trained weights or GPU are needed. The arrays are the example from §3."}</Prose>

<CodeBlock language={"python"} filename="grouped_attention.py">{"import math\nimport numpy as np\n\n\ndef grouped_attention(query, keys, values, query_positions, key_positions,\n                      mapping=None, causal=True):\n    # Q: [B,Hq,T,dk], K: [B,Hkv,S,dk], V: [B,Hkv,S,dv].\n    batch, query_heads, query_length, key_width = query.shape\n    kv_heads = keys.shape[1]\n    if query_heads % kv_heads or keys.shape[:3] != values.shape[:3]:\n        raise ValueError(\"Use equal-size groups and matching K/V head/slot counts.\")\n    if keys.shape[0] != batch or keys.shape[-1] != key_width:\n        raise ValueError(\"Batch and Q/K coordinate widths must agree.\")\n    if mapping is None:\n        mapping = np.arange(query_heads) // (query_heads // kv_heads)\n    mapping = np.asarray(mapping)\n    if (mapping.shape != (query_heads,) or np.any(mapping < 0)\n            or np.any(mapping >= kv_heads)):\n        raise ValueError(\"Each query head must name a valid KV head.\")\n    legal = np.ones((query_length, keys.shape[2]), dtype=bool)\n    if causal:\n        legal = np.asarray(key_positions)[None, :] <= np.asarray(query_positions)[:, None]\n    if not legal.any(-1).all():\n        raise ValueError(\"A query has no legal key.\")\n    outputs, weights = [], []\n    for head, memory_head in enumerate(mapping):\n        scores = query[:, head] @ keys[:, memory_head].swapaxes(-1, -2)\n        scores /= math.sqrt(key_width)\n        scores = np.where(legal, scores, -np.inf)\n        probabilities = np.exp(scores - scores.max(-1, keepdims=True))\n        probabilities /= probabilities.sum(-1, keepdims=True)\n        outputs.append(probabilities @ values[:, memory_head])\n        weights.append(probabilities)\n    return np.stack(outputs, 1), np.stack(weights, 1)\n\n\nq = np.array([[1,0], [0,1], [-1,0], [0,-1]], dtype=float)[None,:,None,:] * math.sqrt(2)\nk = np.array([[[1,0], [0,1], [1,1]], [[1,1], [-1,0], [0,-1]]], dtype=float)[None]\nv = np.array([[[2,0], [0,4], [2,2]], [[1,3], [-1,2], [3,0]]], dtype=float)[None]\noutput, weights = grouped_attention(q, k, v, [2], [0,1,2])\nprint(\"weights:\", np.round(weights[0,:,0], 6))\nprint(\"head outputs:\", np.round(output[0,:,0], 6))\n\n# The same function represented as MHA with tied/repeated K/V heads.\ntied, _ = grouped_attention(q, np.repeat(k, 2, axis=1),\n                           np.repeat(v, 2, axis=1), [2], [0,1,2])\nprint(\"tied MHA agrees:\", np.allclose(output, tied, atol=1e-12))\n\n# For one query at the last slot, a compact prefix plus the new entry agrees.\ncached_keys = np.concatenate((k[:,:,:2], k[:,:,2:]), axis=2)\ncached_values = np.concatenate((v[:,:,:2], v[:,:,2:]), axis=2)\ncached, _ = grouped_attention(q, cached_keys, cached_values, [2], [0,1,2])\nprint(\"compact cache agrees:\", np.allclose(output, cached, atol=1e-12))"}</CodeBlock>
<Prose>{"With Python 3.12.8 and NumPy 2.4.4 it prints:"}</Prose>
<CodeBlock language="output" filename="grouped_attention.txt">{"weights: [[0.422319 0.155362 0.422319]\n [0.155362 0.422319 0.422319]\n [0.090031 0.665241 0.244728]\n [0.090031 0.244728 0.665241]]\nhead outputs: [[1.689275 1.466087]\n [1.155362 2.533913]\n [0.158975 1.600574]\n [1.841025 0.759549]]\ntied MHA agrees: True\ncompact cache agrees: True"}</CodeBlock>

<Prose>{"The outputs match the table in §3. The last check shows that a stored prefix plus the new record gives the same read. The complete model in §6 also checks that feeding points in one at a time gives the same forecasts as one full pass."}</Prose>

<Prose>{"This version refuses a query with no allowed key. Other software may return zeros instead; an application must still know that “nothing to read” is not an ordinary result. Check head counts, widths, masks and finite numbers where data enters."}</Prose>

<H3>{"A vectorized reference and a bounded append buffer"}</H3>
<Prose>{"The head loop makes each reader easy to inspect. For larger arrays, use the grouped axes from §3 to broadcast compact K/V across their readers. The complete program below also supports a different value width, separate positions for each request and padding."}</Prose>
<RemoteCodeBlock source="/learn-code/grouped-query-attention-gqa-multi-query-attention-mqa/grouped-attention-cache.py"/>
<Prose>{"Read grouped_attention as the same two operations drawn earlier: reshape Q into groups/readers; multiply by each compact transposed K; normalize allowed scores; multiply by compact V; reshape back to query heads. The NumPy implementation does not allocate repeated K/V heads, but does materialize dense score and weight arrays. It stops on non-finite inputs or overflowing scores; subtracting a softmax maximum cannot rescue an already infinite dot product."}</Prose>
<Prose>{"ProjectedKVCache allocates a bounded K/V buffer once. Its append method checks capacity, shapes, shared dtype, finite data, integer positions and padding flags before it writes anything. It then writes only the new slice and advances length. “Occupied” counts the valid prefix; “reserved” counts the full capacity. Both byte properties count K/V coordinates only, excluding IDs, masks and headers. It is an inference buffer, not a training autograd cache."}</Prose>
<Prose>{"Its keys must already be projected and turned the way the model expects, while its values remain unrotated for the ordinary RoPE model here. A caller must keep the weights, past inputs and positional rule fixed when reusing it. "}<code>{"reset"}</code>{" forgets the stored length but does not erase the memory."}</Prose>
<Prose>{"The program’s main function compares three routes on two requests, six query heads and two stored heads: this grouped read, PyTorch’s own call and a version with copied stored heads. Outputs and all gradients agree. It also checks appending in two chunks, refused appends, reordered records and what PyTorch does when no key is allowed."}</Prose>
<H3>{"Calling PyTorch SDPA is an explicit choice"}</H3>

<Prose>{"The "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.functional.scaled_dot_product_attention.html"}>{"PyTorch 2.14 documentation"}</a>{" exposes "}<code>{"enable_gqa=True"}</code>{". It is false by default. Fewer K/V heads alone do not switch grouping on."}</Prose>

<Prose>{"For existing tensors Q/K/V with the shapes above, the relevant call is:"}</Prose>

<CodeBlock language={"python"} filename="sdpa_call.py">{"result = torch.nn.functional.scaled_dot_product_attention(\n    query, keys, values,\n    attn_mask=legal_mask,       # True means this key may be read.\n    is_causal=False,           # The mask already blocks later positions.\n    dropout_p=0.0,\n    enable_gqa=True,\n)"}</CodeBlock>

<Prose>{"This call needs tensors; the program below makes them and runs it. On a CPU with PyTorch 2.6.0 and 64-bit numbers, its output and the direct grouped calculation differ by at most "}<InlineMath>{"1.2\\times10^{-16}"}</InlineMath>{". That says nothing about GPU kernels or speed."}</Prose>

<RemoteCodeBlock source="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/grouped-attention-checks.py"/>

<Prose>{"Pay attention to two particularly easy API mismatches. SDPA's boolean mask uses "}<code>{"True"}</code>{" for "}<strong>{"allowed"}</strong>{", whereas "}<code>{"MultiheadAttention"}</code>{"'s key-padding mask uses "}<code>{"True"}</code>{" for "}<strong>{"excluded padding"}</strong>{". Also, SDPA's documented non-square "}<code>{"is_causal=True"}</code>{" aligns a triangle at the "}<strong>{"upper left"}</strong>{". A cached query at the last position needs the offset relation from §4. With one query and three keys, the upper-left mask allows only the first key, so each reader returns the first value instead of a mixture of three."}</Prose>

<Prose>{"The "}<a href={"https://github.com/Dao-AILab/flash-attention#how-to-use-flashattention"}>{"FlashAttention interface documentation"}</a>{" describes a bottom-right-aligned causal convention for its current unequal-length operation. The two libraries use similar names for different masks. Test each call against a mask that compares positions."}</Prose>

<Prose>{"SDPA also applies dropout according to the "}<code>{"dropout_p"}</code>{" argument. Setting a surrounding module to evaluation mode does not automatically override a nonzero argument passed to the functional call. Use zero for deterministic cached inference unless you want random dropout."}</Prose>

<Prose>{"The "}<a href={"https://github.com/huggingface/transformers/blob/v5.17.0/src/transformers/models/llama/modeling_llama.py"}>{"maintained Llama source"}</a>{" provides a useful production reading exercise: inspect smaller K/V projections, native-head RoPE, compact cache update, then attention-backend dispatch. Its eager "}<code>{"repeat_kv"}</code>{" helper is a readable reference; it is not proof that an expand-plus-reshape path always avoids allocation. Inspect the actual storage and backend when that distinction matters."}</Prose>

<Prose>{"In the versioned PyTorch 2.14 documentation, GQA support includes the CUDA Flash, cuDNN, math and memory-efficient paths, with stated grouping and NestedTensor constraints. The checks here run on a CPU, not on those kernels. Test speed and support on the build and device you use."}</Prose>
<H3>{"Make sharing visible to the optimizer"}</H3>

<Prose>{"The program above also checks the gradient that sharing creates. It computes a separate value gradient for each reader and adds the readers’ gradients. The sum equals the gradient of the one shared value. Section 7 draws this."}</Prose>

<Prose>{"To extend the program, use six query heads, two stored heads and a value width that differs from the key width. Change the reshape and the final merge together, and keep the scale "}<InlineMath>{"\\sqrt{d_k}"}</InlineMath>{". Each stored value then receives three contributions; the direct calculation, PyTorch’s call and the summed gradients should still agree."}</Prose>

<H2>{"6. Convert a trained model and observe what survives"}</H2>

<H3>{"Can separate learned descriptions be merged?"}</H3>
<Prose>{"The code from §5 assumes a model that already shares K/V maps. To adapt a trained MHA model, first decide which heads form each group. Keep the query and output maps. Replace each group’s key maps and value maps with their mean, including biases. This gives further training a sensible start. It does not promise the same predictions."}</Prose>
<Prose>{"First see what averaging two maps does to one input, [2,−1]. Both maps and biases get the coefficient one half. The upper route projects twice and mixes; the lower route projects once with the mixed map."}</Prose>
<MeanMapFigure/>
<Prose>{"The two projected rows are [3,−2] and [−2,0]; their mean is [0.5,−1]. The mean map with the mean bias gives the same row. That holds because a map is linear. A complete attention read also normalizes scores and mixes values, so it need not survive averaging."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"\\overline W_K^{(g)}=\\frac1R\\sum_{h:g(h)=g}W_K^{(h)}"}</MathBlock><MathBlock>{"\\overline b_K^{(g)}=\\frac1R\\sum_{h:g(h)=g} b_K^{(h)}"}</MathBlock><MathBlock>{"\\overline W_V^{(g)},\\overline b_V^{(g)}\\text{ likewise.}"}</MathBlock></div>
<H3>{"Why can the averaged attention answer change?"}</H3>
<Prose>{"Take two readers whose query, keys and values are single numbers, so the scale is one. Their queries are 1 and 2. Head 0 stores keys [2,0] and values [1,3]; head 1 stores keys [0,2] and values [5,−1]. Below the two memories and their mean, each line compares a reader’s output from its own memory with its output from the mean."}</Prose>
<MeanMemoryLab/>
<Prose>{"At the starting setting, head 0 has scores [2,0] and output 1.238406; head 1 has scores [0,4] and output −0.892083. The mean keys [1,1] give both readers equal scores and weights [0.5,0.5]. The mean values [3,1] then give 2 for both. Neither old answer survives, and neither does their average."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"o_0=\\frac{e^2+3}{e^2+1}"}</MathBlock><MathBlock>{"o_1=\\frac{5-e^4}{1+e^4}"}</MathBlock><MathBlock>{"\\overline o_0=\\overline o_1=\\tfrac12(3+1)=2."}</MathBlock></div>
<Prose>{"Now lower the difference between the two memories. The gaps do not shrink steadily. At 0.5, reader 1 keeps its answer, but only by coincidence, and at 0.25 its gap is back. Only at zero are both gaps sure to close: when the maps, biases, masks and positions inside a group are identical, the mean is the same memory and every reader keeps its answer."}</Prose>
<H3>{"What exactly does the mean optimize?"}</H3>
<Prose>{"The mean minimizes squared distance to the old numbers. Look at one of them: the key of record 0 is 2 in head 0 and 0 in head 1. Move a shared key and compare the two squares."}</Prose>
<SharedKeyLab/>
<Prose>{"The same holds for a whole group. Write "}<InlineMath>{"W_h"}</InlineMath>{" for each old map (with its bias), "}<InlineMath>{"M"}</InlineMath>{" for a proposed shared map and "}<InlineMath>{"\\overline W"}</InlineMath>{" for the mean. Split "}<InlineMath>{"W_h-M"}</InlineMath>{" into "}<InlineMath>{"(W_h-\\overline W)+(\\overline W-M)"}</InlineMath>{". The cross terms add to zero, because the deviations from the mean do. What remains is the smallest possible distance plus "}<InlineMath>{"R"}</InlineMath>{" times the squared distance from "}<InlineMath>{"M"}</InlineMath>{" to the mean."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"\\sum_h\\|W_h-M\\|_F^2=\\sum_h\\|W_h-\\overline W\\|_F^2+R\\|M-\\overline W\\|_F^2."}</MathBlock></div>
<Prose>{"The subscript "}<InlineMath>{"F"}</InlineMath>{" means: add up the squares of all entries. For the two memories above, the smallest key distance is 4 and the smallest value distance is 16. Moving the shared keys from [1,1] to [2,0] raises the key distance to 8; moving the shared values from [3,1] to [2,4] raises the value distance to 36. The extra amounts are 2×2 and 2×10. A small distance between parameters does not mean a small forecast error."}</Prose>
<Prose>{"Further training lets the network adapt. Ainslie et al. call continued pretraining after conversion uptraining, followed by fine-tuning in their T5 study. The recipe does not promise that every model recovers. Next we convert a small trained forecaster and, for comparison, keep training the MHA model as well."}</Prose>
<H3>{"A real causal forecasting task"}</H3>

<Prose>{"We use the "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"Libras Movement recordings"}</a>{" from the positional lesson and ask: "}<strong>{"given the observed points so far, where will the next point be?"}</strong>{" Each recording has 45 normalized x/y coordinates, with y measured from the top of the picture. Inputs 0–43 predict targets 1–44. The causal mask ensures a prediction cannot read its target or later points. The movement names are used only to split the data evenly."}</Prose>

<Prose>{"The source has 360 rows but 330 distinct trajectories. Drop the 30 exact duplicates and split each movement class at random (seed 73): 220 training, 50 validation and 60 test trajectories. Keep whole trajectories together. Fixed scaling "}<InlineMath>{"2x-1"}</InlineMath>{" prepares inputs and targets; errors are reported in the units of the recording. The data does not say who performed each row, so the test does not measure forecasts for a new person. "}<a href={"/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/data-provenance.md"}>{"Where the data comes from and how it is split"}</a>{"."}</Prose>

<Prose>{"A persistence baseline predicts the latest observed point unchanged. An affine baseline fits "}<InlineMath>{"\\widehat x_{t+1}=A x_t+b"}</InlineMath>{" to training transitions only. These simple models make it harder to mistake smooth motion for impressive architectural learning."}</Prose>

<H3>{"A controlled conversion protocol"}</H3>

<Prose>{"The neural model has a 2-to-24 coordinate projection, one pre-normalized Transformer block, four query heads of width 6, FFN width 48 with GELU, a final LayerNorm and a two-coordinate prediction at every row. It uses full Q/K RoPE with base 10000 and logical positions 0–43, biased maps, epsilon "}<InlineMath>{"10^{-5}"}</InlineMath>{" and no dropout. It predicts coordinates rather than classes or token probabilities."}</Prose>

<Prose>{"First train the MHA model with four K/V heads, using seed 101, 180 full-batch Adam updates at learning rate 0.003. Keep the model with the lowest validation error, which is the one after update 171."}</Prose>

<Prose>{"From that one model, create three branches: continue MHA as it is, convert to two-KV-head GQA by group means, and convert to one-KV-head MQA. Each branch then gets exactly 45 additional full-batch Adam updates at learning rate 0.001 with a fresh optimizer. Again keep the model with the lowest validation error, which may be the one with no extra update. The continued MHA branch shows how much more training helps by itself. No setting changes after the test error is known."}</Prose>

<Prose>{"This is a small conversion study, not a comparison of fully optimized architectures trained from scratch. Different branches have different parameter counts and may require different adaptation schedules. The 45 extra updates are a choice for this small model, not the paper’s 5% of pretraining."}</Prose>

<H3>{"The actual outcomes"}</H3>

<Prose>{"RMSE below is per coordinate, in the units of the recording. Each neural test result averages errors over all 44 prediction slots of the same 60 test trajectories."}</Prose>

<Table caption={"Forecast error (RMSE) on the 60 test trajectories"} headings={["Model", "Weights", "Chosen update", "Before extra training", "After"]} rows={[[<>{"MHA, 4 K/V heads"}</>,<>{"5,042"}</>,<>{"41"}</>,<>{"0.015789"}</>,<>{"0.015617"}</>],[<>{"Converted GQA, 2 K/V heads"}</>,<>{"4,442"}</>,<>{"45"}</>,<>{"0.077182"}</>,<>{"0.018268"}</>],[<>{"Converted MQA, 1 K/V head"}</>,<>{"4,142"}</>,<>{"42"}</>,<>{"0.115174"}</>,<>{"0.025224"}</>],[<>{"Repeat the last point"}</>,<>{"0"}</>,<>{"—"}</>,<>{"—"}</>,<>{"0.026458"}</>],[<>{"Straight-line map"}</>,<>{"6"}</>,<>{"—"}</>,<>{"—"}</>,<>{"0.026222"}</>]]}/>

<Prose>{"Averaging sharply worsens both converted models initially. Further training recovers much of that loss. GQA remains worse than the continued MHA model in this run; MQA is only slightly better than the simple baselines. A smaller cache follows from the shapes; whether quality recovers has to be measured."}</Prose>

<Prose>{"The validation RMSE of the chosen models is 0.015260, 0.018438 and 0.025090 for MHA/GQA/MQA respectively. GQA is best at the last allowed update, so more training might still improve it. Deciding that after looking at the test error would make the test error useless."}</Prose>

<Prose>{"The plot shows the validation error after every extra update. A ring marks the chosen update."}</Prose>
<HistoryFigure/>
<Prose>{"MHA starts low, jumps when the new optimizer takes its first steps and settles back. The converted models start far above it and recover most of the way. Validation error is in scaled units, so it is not directly comparable with the table."}</Prose>

<H3>{"Inspect one real forecast, including the cache"}</H3>

<Prose>{"The example, row 77 of the data file, was chosen before training. The models see points 0–31 and forecast point 32. The actual next point is approximately "}<code>{"[0.593810,0.250000]"}</code>{"."}</Prose>

<Table caption={"Forecast of point 32, and the size of the cache for the 32 observed points"} headings={["Model", "Forecast", "Keys and values"]} rows={[[<>{"MHA"}</>,<>{"[0.600976, 0.258456]"}</>,<>{"6,144 bytes"}</>],[<>{"GQA"}</>,<>{"[0.597412, 0.259018]"}</>,<>{"3,072 bytes"}</>],[<>{"MQA"}</>,<>{"[0.607105, 0.253203]"}</>,<>{"1,536 bytes"}</>]]}/>

<Prose>{"The bytes are those of the K and V tensors, of shape "}<code>{"[1,Hkv,32,6]"}</code>{" each, with four-byte numbers."}</Prose>

<Prose>{"Feeding the same 32 points in one at a time, with the cache, gives "}<strong>{"every"}</strong>{" forecast of the full pass to within "}<InlineMath>{"2.7\\times10^{-7}"}</InlineMath>{" in scaled units. Adding 100 to every position changes the outputs by at most "}<InlineMath>{"2.4\\times10^{-7}"}</InlineMath>{", because rotary positions only compare differences."}</Prose>

<Prose>{"Change an old observation: reflect the x coordinate of point 23 with "}<InlineMath>{"x\\mapsto1-x"}</InlineMath>{". The GQA forecast moves from "}<code>{"[0.597412,0.259018]"}</code>{" to "}<code>{"[0.597468,0.258925]"}</code>{". Predictions made before point 23 stay the same; predictions after it can change much more than the last one does. The old cache belongs to the old history, so the affected records have to be computed again."}</Prose>

<Prose>{"Now move one observed point yourself. All three models forecast the next point from the same path; the cross is where the hand really went."}</Prose>
<NextPointLab/>
<Prose>{"Move point 31, the newest, by 0.1 in x: every forecast moves by more than 0.1. Move point 5 by the same amount: every forecast moves by less than 0.001. Each model can read the whole path but relies mostly on its last few points."}</Prose>
<Prose>{"What does one reader look at? Below are the weights of one reader in one saved model, over the 32 observed points, for the newest query."}</Prose>
<HeadWeightsLab/>
<Prose>{"Switch from MHA to GQA and MQA: readers begin to share a stored head, which the colour shows, but each keeps its own weights. Add a number to every position: the labels change and the weights do not, because rotary matching depends only on position differences."}</Prose>
<Prose>{"Finally, follow the newest row through the whole model. Each strip is a row of numbers: amber cells are positive, blue cells negative, and stronger colour means further from zero. Coloured frames show which stored head a group of six numbers belongs to."}</Prose>
<ModelStripsLab/>
<Prose>{"Read from top to bottom. The normalized row makes queries, keys and values; the keys and values join the cache. The four reads sit side by side and one map turns them into an update. The white line carries the first layer’s row around attention, where it is added back. A second white line does the same around the feedforward step."}</Prose>

<H3>{"One-step evaluation is not a generated rollout"}</H3>

<Prose>{"In the table, each forecast used the real preceding points. This is called teacher-forced evaluation. To forecast several points ahead, feed the model’s own output back as its next input. Errors can then change later inputs and grow."}</Prose>

<Prose>{"Start after point 31 and let each saved model continue on its own."}</Prose>
<RolloutLab/>
<Prose>{"Only the first generated point uses a real newest input. GQA ends closest to the hand here, yet its path bends down while the hand moves up and then levels out. One movement cannot rank the models. The recorded future is shown for comparison and never enters them."}</Prose>
<Prose>{"These are GQA’s five generated points."}</Prose>

<Table caption={"Points generated by GQA, rounded to six decimals"} headings={["Position", "x", "y"]} rows={[[<>{"32"}</>,<>{"0.597412"}</>,<>{"0.259018"}</>],[<>{"33"}</>,<>{"0.590012"}</>,<>{"0.261214"}</>],[<>{"34"}</>,<>{"0.583480"}</>,<>{"0.265978"}</>],[<>{"35"}</>,<>{"0.577641"}</>,<>{"0.272512"}</>],[<>{"36"}</>,<>{"0.571721"}</>,<>{"0.279467"}</>]]}/>

<Prose>{"Nothing forces an output to stay between 0 and 1. If you clip a point, report the clipped path as clipped."}</Prose>

<Prose>{"This distinction connects the earlier sequence-model lessons to serving: caching removes repeated computation of an unchanged history; it does not remove the uncertainty or feedback loop of generation."}</Prose>

<H3>{"Reproduce the complete study"}</H3>

<Prose>{"Download "}<a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/hand-forecast-study.py">{"the complete program"}</a>{" and "}<a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/movement_libras.data">{"the data"}</a>{" into one folder. With Python, NumPy and PyTorch installed, run:"}</Prose>

<CodeBlock language="bash" filename="run-the-study.sh">{"python hand-forecast-study.py"}</CodeBlock>

<Prose>{"It trains on one CPU thread in a minute or two. The numbers on this page come from Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0; other versions can change the last digits. The program contains the model, both simple baselines, all training, the conversion and the cache checks."}</Prose>

<Prose>{"Read "}<code>{"CausalForecaster.forward"}</code>{" next to the strips above: normalize the row; project Q, K and V; turn Q and K; append K, V and their positions; reshape the query-head axis into groups/readers; score and mask; mix values; combine heads; complete the residual/FFN path; forecast the next coordinate. The "}<code>{"convert"}</code>{" function shows exactly which parameters are averaged and which are copied."}</Prose>

<RemoteCodeBlock source="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/hand-forecast-study.py"/>

<Prose>{"The labs above run the three saved models in your browser, without training. Their last digits can differ from PyTorch’s. The "}<a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/forecast-models.json">{"saved weights and internal values"}</a>{" are an optional download."}</Prose>

<H2>{"7. Deeper connections: capacity, optimization and deployment"}</H2>

<H3>{"Sharing ties parameters and accumulates gradients"}</H3>

<Prose>{"For a fixed group, several query heads depend on the same K/V parameters. During training, the shared parameters receive contributions from every use. This is the same chain-rule principle as reusing a function or sharing a convolution kernel across image positions."}</Prose>

<Prose>{"Two readers use one shared value. Each has a weight on it, and each has a signal from the loss at its own output. The dashed orange arrows carry the products back to the value. The two weights belong to different readers, so they need not add up to one."}</Prose>
<GradientLab/>
<Prose>{"Each reader sends its weight times its signal. At the starting setting it sends 0.6 and −1.8, so the shared value receives −1.2. Give the two signals opposite signs and similar products, and they cancel."}</Prose>
<Prose>{"If the loss is "}<InlineMath>{"\\mathcal L"}</InlineMath>{" and the value of group "}<InlineMath>{"g"}</InlineMath>{" at position "}<InlineMath>{"j"}</InlineMath>{" is "}<InlineMath>{"v_{g,j}"}</InlineMath>{", its direct value-path derivative is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial\\mathcal L}{\\partial v_{g,j}}\n=\\sum_{h:g(h)=g}\\sum_t\na_{h,t,j}\\frac{\\partial\\mathcal L}{\\partial o_{h,t}}."}</MathBlock></div>

<Prose>{"Each reader contributes according to how much it used that value and how its output affected the loss. There is no extra automatic average over group size. If the loss itself is averaged across examples or positions, that normalization is already inside the upstream derivatives."}</Prose>

<Prose>{"Keys have a more coupled effect because they alter softmax weights. For one reader/query, the derivative with respect to its scaled score is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial\\mathcal L}{\\partial s_{h,t,j}}\n=a_{h,t,j}\\left(\\frac{\\partial\\mathcal L}{\\partial o_{h,t}}\\right)^\\top\n(v_{g,j}-o_{h,t})."}</MathBlock></div>

<Prose>{"Multiplying by "}<InlineMath>{"q_{h,t}/\\sqrt{d_k}"}</InlineMath>{" and summing over that group's readers/positions gives the shared key's gradient when the key enters scores through this dot product. The subtraction of the current mixture appears because increasing one key's weight decreases other normalized weights. Position transforms add their own chain-rule factors."}</Prose>

<Prose>{"The "}<a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/grouped-attention-checks.py">{"checking program"}</a>{" from §5 tests exactly this: it gives each reader its own copy of the value, adds the copies’ gradients and gets the gradient of the shared value."}</Prose>

<H3>{"What capacity is being restricted?"}</H3>

<Prose>{"At fixed head counts and widths, a grouped model can be represented as an MHA model whose K/V parameters are tied inside each group. MHA allows that tied choice and also permits separate K/V maps. GQA restricts this part of the parameterization and keeps query and output-head diversity."}</Prose>

<Prose>{"This explains a capacity tradeoff, not a theorem that a finite trained MHA model must generalize better. Optimization, data volume, inductive bias and training budgets matter. A restriction can help some tasks, hurt others or make little practical difference. The forecasting table above and the published studies each describe one setting."}</Prose>

<Prose>{"Shared values also do not force all head outputs to be equal: different distributions form different combinations of the same value rows. Before output projection, each head's mixture is in the convex hull of its allowed value vectors when attention is ordinary nonnegative row-softmax without dropout. Distinct heads may choose different points in that hull, and their output projections combine them differently. This geometric interpretation does not impose the same convex-hull restriction on the final residual state or forecast."}</Prose>

<Prose>{"If an MHA checkpoint's heads use different feature bases, naive averaging can be a poor functional merge. Even a function-preserving head permutation changes which heads fall into contiguous groups unless grouping is transformed too. Group selection or learned conversion procedures are meaningful research choices. The mean-initialization recipe is a practical start, not a proof that the existing order gives the best groups."}</Prose>

<H3>{"What the original studies actually establish"}</H3>

<Prose>{"The "}<a href={"https://arxiv.org/html/2305.13245v3#S3"}>{"GQA paper's Table 1"}</a>{" reports this T5-XXL comparison after its specified 5% uptraining and task fine-tuning:"}</Prose>

<PublishedFigure/>
<Prose>{"The vertical axis averages the paper’s task scores; it is not an accuracy. Times are per sample on one TPUv4 chip. Three designs were measured, so no line joins them."}</Prose>
<Table caption={"Scores and times from Table 1"} headings={["Attention", "Average score", "Seconds per sample"]} rows={[[<>{"MHA"}</>,<>{"47.2"}</>,<>{"1.51"}</>],[<>{"MQA"}</>,<>{"46.6"}</>,<>{"0.24"}</>],[<>{"GQA, 8 K/V groups"}</>,<>{"47.1"}</>,<>{"0.28"}</>]]}/>

<Prose>{"The average combines the paper's summarization, translation and question-answering metrics; it is not accuracy on one dataset. The authors optimized parallelization separately and used their stated batching/timing protocol. These rows illustrate their quality/time tradeoff, not a universal GPU speed multiplier. Their Figure 5 varies "}<strong>{"uptraining proportion"}</strong>{"; Figure 6 varies groups and reports "}<strong>{"time"}</strong>{". Neither is a measured seven-point quality curve proving that eight groups are always optimal. The limitations also identify encoder-decoder-only evaluation and the absence of a from-scratch XXL GQA comparison."}</Prose>

<Prose>{"The "}<a href={"https://arxiv.org/pdf/1911.02150"}>{"MQA paper's model-quality section"}</a>{" likewise reports task- and metric-specific differences, including a beam-search translation score where MQA slightly exceeds its MHA baseline. Its comparison widens feedforward layers to match total parameter counts. There is no universal “MQA loses exactly 1%” law. The practical questions are which quality measures matter, what adaptations were performed, and what serving workload was measured."}</Prose>

<H3>{"Five separate ways to reduce attention cost"}</H3>

<Table caption={"What each technique changes, and what it does not"} headings={["Technique", "Changes", "Does not give you"]} rows={[[<>{"GQA/MQA"}</>,<>{"Number of stored K/V heads"}</>,<>{"Fewer stored positions"}</>],[<>{"Sliding or local attention"}</>,<>{"Which positions a query can read"}</>,<>{"The same function as full attention"}</>],[<>{"Tiled exact attention"}</>,<>{"The order of the same arithmetic"}</>,<>{"A smaller K/V cache"}</>],[<>{"Paged cache"}</>,<>{"Where blocks of the cache are kept"}</>,<>{"Narrower keys or values"}</>],[<>{"K/V quantization"}</>,<>{"Bits per stored number"}</>,<>{"Exactly the same outputs"}</>]]}/>

<Prose>{"These can be combined. "}<a href={"https://arxiv.org/html/2310.06825v1#S2"}>{"Mistral 7B's architecture table"}</a>{" gives a concrete published example with 32 query heads and 8 KV heads, combined with sliding-window attention. That is group size 4, not four KV heads. The window and shared heads act on different axes. "}</Prose>

<Prose>{"Paged allocation rounds token storage into blocks and can support sharing identical prefix blocks with appropriate reference management. It does not guarantee that a logical eightfold GQA reduction multiplies another claimed fourfold saving into thirty-twofold throughput. Allocation efficiency, bandwidth, scheduling and computation interact. See the "}<a href={"https://arxiv.org/abs/2309.06180"}>{"PagedAttention paper"}</a>{" for measurements."}</Prose>

<Prose>{"Speculative decoding has another role: a draft proposes several tokens and the target verifies them. GQA can supply the target's attention implementation, but its cache layout must support accepted/rejected prefix updates. The benefit depends on acceptance, batch/length and hardware. Do not assign a fixed extra multiplier just because both techniques are present."}</Prose>

<H3>{"Logical sharing can be replicated across devices"}</H3>
<Prose>{"Does logical sharing also mean one physical copy? Split 32 query heads over eight devices, four per device, with two stored heads. Each device needs the stored head its readers use. The last line in each device gives its readers."}</Prose>
<DevicesFigure/>
<Prose>{"The model has two stored heads, but the eight devices together hold eight copies."}</Prose>

<Prose>{"With MQA the single stored head would again be copied to all eight devices. With eight GQA KV heads, a suitable one-group-per-device partition can avoid that particular replication."}</Prose>

<Prose>{"For this simplified equal partition, aggregate stored-head copies can be "}<InlineMath>{"\\max(H_{kv},P)"}</InlineMath>{" when head counts and the "}<InlineMath>{"P"}</InlineMath>{" partitions are compatible and smaller counts are replicated. This is an example strategy, not a universal distributed-cache formula. A different algorithm might communicate or partition the state differently. Count actual per-device storage and communications; do not divide every cache estimate by the device count automatically. The "}<a href={"https://arxiv.org/html/2305.13245v3#S2.SS2"}>{"GQA method discussion"}</a>{" explicitly motivates grouped heads partly through this sharding issue."}</Prose>

<H3>{"When is this useful beyond chat?"}</H3>
<Prose>{"Which stored records can a new query reuse? A decoder that reads a source, such as a sentence to translate, has two memories. Compare them over three steps."}</Prose>
<OwnershipFigure/>
<Prose>{"The source records are projected once and reused at every step. The decoder’s own memory gains one record per generated item. GQA can shrink both."}</Prose>

<Prose>{""}<strong>{"Streaming trajectories and sensor prediction."}</strong>{" Our point predictor is a small causal example. A long stream would keep adding cached records unless the architecture or application defines a window, reset or another memory mechanism. Shared heads reduce each stored record's width; they do not make indefinite storage finite. A reliable streaming application also needs a policy for missing observations, changed calibration and corrected historical inputs."}</Prose>

<Prose>{""}<strong>{"Encoder-decoder systems."}</strong>{" A decoder can use GQA for self-attention over generated tokens and for cross-attention over fixed encoder outputs. The cross-attention K/V can be projected once from those encoder outputs and reused while decoding. Its source length can differ from the generated-prefix length. If encoder outputs change, their cached projections must be refreshed. GQA is not restricted to decoder-only language models, although its incremental motivation is strongest in particular workloads."}</Prose>

<Prose>{""}<strong>{"Multimodal prefixes."}</strong>{" Image patches or audio features can contribute many positions to an autoregressive model's context. Shared K/V heads can reduce the representation stored for each such position, but positional coordinates, modality boundaries and allowed cross-stream attention remain separate decisions. Later vision and cross-attention lessons cover them."}</Prose>

<Prose>{""}<strong>{"Mixture-of-experts models."}</strong>{" A Transformer may route feedforward computation to experts while keeping a shared attention layer. In that arrangement, expert count does not multiply the attention KV-head count. Read the actual block definition; the phrase “eight experts” does not mean eight independent copies of every attention cache. "}<a href={"/learn/path/full-curriculum/mixture-of-experts-transformers-moe?module=deep-learning-fundamentals"}>{"Mixture-of-Experts Transformers"}</a>{" develops that distinction."}</Prose>

<H3>{"Can query width and model width be chosen separately?"}</H3>
<Prose>{"Yes. The cache depends on the stored heads and their widths; each read and the wide row before the output map depend on "}<InlineMath>{"H_q"}</InlineMath>{" and "}<InlineMath>{"d_v"}</InlineMath>{". The output map can turn a row of "}<InlineMath>{"H_q d_v"}</InlineMath>{" numbers into "}<InlineMath>{"D"}</InlineMath>{" numbers even when the two differ. So more query heads need not mean a larger cache."}</Prose>
<Prose>{"For example, "}<InlineMath>{"D=512"}</InlineMath>{", "}<InlineMath>{"H_q=64"}</InlineMath>{" and "}<InlineMath>{"d_k=d_v=128"}</InlineMath>{" make a wide row of 8,192 numbers. With "}<InlineMath>{"H_{kv}=8"}</InlineMath>{", the four attention maps have 9,437,184 weights without biases, and one request with 80 layers and 32,768 positions still needs 10 GiB of keys and values. Whether the extra query heads help has to be measured."}</Prose>
<Prose><a href="https://arxiv.org/html/2503.09579v1">Cost-Optimal GQA</a> studies query-head, value-dimension and width choices under fixed training and inference budgets. Its search supports treating these as separate design axes; its fitted budget regimes and simplified parameter-based compute proxy do not constitute a universal optimal head count or a prediction for long-context attention work.</Prose>
<H3>{"Can learned map mixing still yield one compact stored head?"}</H3>
<Prose>{"The mean used fixed equal coefficients. Training can also learn one coefficient per old map and reuse it for every position. Such a mixture folds into one map and one bias. Take the two maps from §6 and change their coefficients."}</Prose>
<FoldingLab/>
<Prose>{"At coefficients 0.25 and 0.75, both routes give [−0.75,−0.5]. The folded map is [[0.25,0.75],[−0.75,0.5]] and bias [−0.5,1.5]. The coefficients need not be positive or sum to one: these are map-combination parameters, not the normalized probabilities over token records."}</Prose>
<div className="neural-equation" tabIndex={0} role="region" aria-label="Mathematical statement; scroll horizontally when needed"><MathBlock>{"\\sum_h\\alpha_h(W_hx+b_h)=\\left(\\sum_h\\alpha_hW_h\\right)x+\\sum_h\\alpha_hb_h."}</MathBlock></div>
<Prose><a href="https://arxiv.org/html/2407.10855v1">Weighted GQA</a> develops learned scalar or coordinate-weighted combinations under its T5 conversion experiments. Scalar coefficients fold as above; static coordinate weights also fold into the corresponding map rows and biases. Input-dependent coefficients generally cannot be replaced by one fixed map. Folding shows that inference needs only one map; it does not show that the old answers survive.</Prose>
<H3>{"Choosing or reproducing a configuration"}</H3>

<Prose>{"For a pretrained checkpoint, reproduce its query/KV counts, grouping, widths, positional convention and weights. Changing a configuration field alone is not a conversion. A changed projection shape needs transformed or newly learned parameters and an evaluated adaptation plan."}</Prose>

<Prose>{"For a new model, compare reasonable head counts using the actual task, training budget and serving constraints. A short parallel encoder workload has a different performance profile from long autoregressive decode. Small models can benefit from sharing under suitable contexts, and large models do not all require the same eight groups. Quality, cache capacity, kernel availability and distributed layout jointly determine the choice."}</Prose>

<Prose>{"Measure prefill and decode separately, with stated batch size, sequence lengths, dtype, device, kernels and synchronization. Distinguish latency per request from aggregate tokens per second and account for total model state, not only K/V payload. The programs here are written to be read, not to be fast."}</Prose>

<Prose>{"Finally, the "}<a href={"/learn/path/full-curriculum/multi-head-latent-attention-mla?module=deep-learning-fundamentals"}>{"next topic, Multi-Head Latent Attention"}</a>{", changes a different representation choice: it compresses cache content into a latent representation and carefully handles positional components. Its actual computation cannot be inferred solely from a smaller-looking parameter count. The head/group/cache distinctions here are the prerequisite for understanding that design."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"8. Practice: reason about new inputs and constraints"}</H2>

<Prose>{"Try each question before opening its hint or solution. Questions 6 and 8 build on §7."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Read the head counts from a weight file"}</H3>

<Prose>{"A weight file holds a query map with 640 outputs and a key map with 160 outputs. One head is 16 numbers wide. How many query heads and stored heads does the model have? Which stored head does query head 26 use, and which other query heads use it too? Count from zero."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Divide each number of outputs by the width of one head. Then find how many readers share one stored head."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"There are "}<InlineMath>{"640/16=40"}</InlineMath>{" query heads and "}<InlineMath>{"160/16=10"}</InlineMath>{" stored heads, so four readers share each. Query head 26 uses stored head "}<InlineMath>{"\\lfloor26/4\\rfloor=6"}</InlineMath>{", together with heads 24, 25 and 27."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Work out the stored values from two readers"}</H3>

<Prose>{"One stored head holds two records, each with a single number as its value. Reader A puts weights 0.75 and 0.25 on them and outputs 5. Reader B puts weights 0.25 and 0.75 on them and outputs 9. What are the two stored numbers? A third reader of the same head reports 12. Can that be right?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Write one equation per reader and add them."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Call the values "}<InlineMath>{"v_0"}</InlineMath>{" and "}<InlineMath>{"v_1"}</InlineMath>{". The equations are "}<InlineMath>{"0.75v_0+0.25v_1=5"}</InlineMath>{" and "}<InlineMath>{"0.25v_0+0.75v_1=9"}</InlineMath>{". Adding them gives "}<InlineMath>{"v_0+v_1=14"}</InlineMath>{"; subtracting gives "}<InlineMath>{"v_0-v_1=-8"}</InlineMath>{". So the values are 3 and 11."}</Prose>

<Prose>{"An ordinary reader averages 3 and 11, so its output lies between them. An output of 12 points to a fault, for example dropout left on or weights that do not add up to one."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Fit a cache into a memory budget"}</H3>

<Prose>{"A server sets aside 6 GiB for keys and values. It runs three requests at once on a model with 28 layers and five stored heads. A key has 40 numbers, a value has 72, and each number takes two bytes. How many positions can each request store? The software hands out space in blocks of 512 positions per request. How many positions are usable?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"First find the bytes that one more position costs across all three requests."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"One position costs "}<InlineMath>{"3\\times28\\times5\\times(40+72)\\times2=94{,}080"}</InlineMath>{" bytes. A budget of "}<InlineMath>{"6\\times2^{30}"}</InlineMath>{" bytes holds 68,478 positions per request."}</Prose>

<Prose>{"That is 133 full blocks, so 68,096 positions are usable."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Mask a cache that overwrites its oldest records"}</H3>

<Prose>{"A cache has six columns and overwrites the oldest one when it is full. Its columns now hold positions [8, 9, 4, 5, 6, 7]. Two queries, at positions 7 and 8, are evaluated together. Write the mask, with 1 for a key that may be read. Which mistakes would a triangle aligned to the lower right corner make? That triangle allows the first five columns for the first query and all six columns for the second."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compare the position written in each column with the position of the query."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Query 7 may read [0,0,1,1,1,1]; query 8 may read [1,0,1,1,1,1]."}</Prose>

<Prose>{"The triangle would let query 7 read positions 8 and 9 and would hide position 7. It would let query 8 read position 9. The columns are not in time order, so no triangle fits."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Split a conversion result into its parts"}</H3>

<Prose>{"A team converts a model with 12 stored heads to 3. The error is 0.210 before conversion and 0.390 right after it. After 200 further updates it is 0.224. The unconverted model, trained for the same 200 updates, reaches 0.205. The team reports: “conversion costs 7%”. Correct that figure. How much of the jump was recovered? A colleague also averages the query maps inside each group. What is lost?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compare two models that had the same amount of training. For the colleague’s idea, ask what the readers of one group would then have in common."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Compare 0.224 with 0.205: the cost is "}<InlineMath>{"0.019/0.205"}</InlineMath>{", about 9.3%. The 7% compares with a model that had less training."}</Prose>

<Prose>{"The jump above the trained reference was "}<InlineMath>{"0.390-0.205=0.185"}</InlineMath>{", and "}<InlineMath>{"0.390-0.224=0.166"}</InlineMath>{" of it was recovered, about 90%."}</Prose>

<Prose>{"With averaged query maps, all readers of a group ask the same question of the same records. They return identical outputs, so twelve readers do the work of three."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Update a value with three readers"}</H3>

<Prose>{"Three readers share one stored number, now 40. Their weights on it are 0.5, 0.1 and 0.8, and the signals at their outputs are 2, −6 and 1. Plain gradient descent uses a learning rate of 0.1. What is the new number? A faulty program gives each reader its own copy, updates the copies separately and then averages them. What does it get, and how would you describe the fault?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Find the contribution of each reader first."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The contributions are 1, −0.6 and 0.8, which add up to 1.2. The new number is "}<InlineMath>{"40-0.1\\times1.2=39.88"}</InlineMath>{"."}</Prose>

<Prose>{"The copies become 39.9, 40.06 and 39.92, with mean 39.96. The faulty program takes a step one third as large: it averages the contributions instead of adding them."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Find the limit of a speedup"}</H3>

<Prose>{"One decode step takes 18 ms: 7 ms moving keys and values, 8 ms moving weights and 3 ms of arithmetic. A new design stores one sixth as many K/V heads. Assume that the time to move keys and values falls by the same factor. How long does a step take now? What is the largest speedup that any sharing of K/V heads could give?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"For the second question, imagine that keys and values took no time at all."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The step takes "}<InlineMath>{"7/6+8+3\\approx12.17"}</InlineMath>{" ms, so it is about 1.48 times as fast."}</Prose>

<Prose>{"Without any time for keys and values, 11 ms remain. The limit is "}<InlineMath>{"18/11\\approx1.64"}</InlineMath>{". A measured step may differ, because other parts can change too."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Place stored heads on four devices"}</H3>

<Prose>{"A model has 24 query heads and 6 stored heads. Four devices hold six neighbouring query heads each, and every device keeps the stored heads its readers use. How many stored-head copies exist in total? Now the model is trained with 8 stored heads instead. How does the total change?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"List the query heads of each device and the stored head of each reader. A group can be split between two devices."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Four readers share a stored head. The devices need stored heads 0–1, 1–2, 3–4 and 4–5. That is eight copies for six heads: heads 1 and 4 exist twice."}</Prose>

<Prose>{"With eight stored heads, three readers share each one. The devices need heads 0–1, 2–3, 4–5 and 6–7: still eight copies, and none is repeated. Here two extra stored heads cost no memory."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Repair a cache after a correction"}</H3>

<Prose>{"A forecaster with four attention layers has read 20 points, at positions 0–19, and keeps a cache for every layer. A sensor then corrects the point at position 7. Which cached records are out of date in the first layer? Which are out of date in the later layers? How many records have to be computed again in total?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"A layer’s key and value for one position come from that layer’s input row at the same position. Ask which input rows have changed."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"In the first layer, only the row at position 7 has changed, so one record is out of date."}</Prose>

<Prose>{"The first layer’s outputs at positions 7–19 can all depend on the corrected point. These are the inputs of the second layer, so its 13 records at positions 7–19 are out of date. The same holds for layers three and four."}</Prose>

<Prose>{"In total "}<InlineMath>{"1+3\\times13=40"}</InlineMath>{" records have to be computed again. Records before position 7 can stay."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"What comes next?"}</H2>

<Prose>{"You can now distinguish query diversity from stored-head diversity, trace exact grouping and masks, count compact cache payload and evaluate what conversion actually preserves. Continue to "}<a href={"/learn/path/full-curriculum/multi-head-latent-attention-mla?module=deep-learning-fundamentals"}>{"Multi-Head Latent Attention"}</a>{". It compresses the cached representation through learned latent coordinates, so its score/value reconstruction and rotary components need a new derivation rather than a relabeled head-count diagram."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"References and another way to learn"}</H2>

<H3>Another way to learn</H3>
<ul>
<li><a href="https://sebastianraschka.com/llms-from-scratch/ch04/04_gqa/">Raschka’s illustrated GQA guide</a> and <a href="https://github.com/rasbt/LLMs-from-scratch/tree/main/ch04/04_gqa">complete code chapter</a>: a compact alternate route from shared heads to decoder cache code. Inspect the dynamic append and transient repeated-K/V allocation rather than assuming they are preallocated production storage.</li>
<li><a href="https://www.3blue1brown.com/lessons/attention/">3Blue1Brown’s attention lesson, with video and written adaptation</a>: recover the query, key, softmax and value mechanism visually. Its matrix orientation can use query columns, whereas this lesson uses query rows.</li>
<li><a href="https://aclanthology.org/2023.emnlp-main.298.mp4">The authors’ EMNLP GQA presentation</a>, linked from the <a href="https://aclanthology.org/2023.emnlp-main.298/">ACL paper record</a>: an optional talk alongside the paper.</li>
</ul>
<H3>Technical references and deeper work</H3>
<ul>
<li><a href="https://arxiv.org/pdf/1911.02150">Shazeer, Fast Transformer Decoding: One Write-Head Is All You Need</a>: the MQA computation, batched/incremental bandwidth analysis and task-specific quality comparisons. The equal-total-parameter comparison changes FFN width.</li>
<li><a href="https://arxiv.org/html/2305.13245v3">Ainslie et al., GQA</a>: group construction, mean conversion, uptraining, T5 task results, timing, sharding motivation and limitations.</li>
<li><a href="https://docs.pytorch.org/docs/2.14/generated/torch.nn.functional.scaled_dot_product_attention.html">PyTorch 2.14 SDPA</a>: exact shapes, GQA grouping, boolean masks, dropout, rectangular causal alignment and backend constraints.</li>
<li><a href="https://github.com/huggingface/transformers/blob/v5.17.0/src/transformers/models/llama/modeling_llama.py">Transformers v5.17.0 Llama source</a>: separately inspect native projections, RoPE, cache update, eager repeat and attention-backend dispatch.</li>
<li><a href="https://github.com/Dao-AILab/flash-attention#how-to-use-flashattention">FlashAttention usage/cache documentation</a>: contiguous grouped heads, rotary layout, explicit cache update and bottom-right unequal-length masking. </li>
<li><a href="https://developer.nvidia.com/blog/?p=120729">NVIDIA’s GQA hardware/software co-design discussion</a> and <a href="https://developer.nvidia.com/blog/tuning-flash-attention-for-peak-performance-in-nvidia-cuda-tile/">CUDA Tile FlashAttention implementation</a>: concrete group reuse, tiled reads and hardware-dependent occupancy. Their measured workloads are not timings of our CPU programs.</li>
<li><a href="https://arxiv.org/html/2310.06825v1#S2">Mistral 7B §2</a>: a 32-query/eight-KV configuration combined with a local attention window; the two mechanisms change different axes.</li>
<li><a href="https://arxiv.org/html/2309.06180v1">PagedAttention</a>: logical-to-physical block mapping and partially occupied allocation, distinct from reducing K/V projection width.</li>
<li><a href="https://arxiv.org/html/2503.09579v1">Cost-Optimal GQA</a>: separate query/value-width design decisions under fixed budgets.</li>
<li><a href="https://arxiv.org/html/2407.10855v1">Weighted GQA</a>: learned static map combinations and evaluated conversion protocols, with folding distinguished from token-dependent matching.</li>
</ul>
<H3>Programs, data and measured results</H3>
<ul>
<li><a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/grouped-attention-checks.py" download>grouped-attention-checks.py</a>: the grouped read in NumPy and PyTorch, with gradient checks, and <a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/grouped-attention-checks.json">its results</a>.</li>
<li><a href="/learn-code/grouped-query-attention-gqa-multi-query-attention-mqa/grouped-attention-cache.py" download>grouped-attention-cache.py</a>: a faster grouped read and a cache that grows in reserved memory.</li>
<li><a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/hand-forecast-study.py" download>hand-forecast-study.py</a>: the forecaster, its training, the conversion and the cache checks.</li>
<li><a href="https://archive.ics.uci.edu/dataset/181/libras%2Bmovement">UCI Libras Movement</a>, <a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/movement_libras.data" download>recordings</a>, <a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/movement_libras.names" download>dataset description</a> and <a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/data-provenance.md">where the data comes from and how it is split</a>.</li>
<li><a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/hand-forecast-results.json">All results of the study</a> and <a href="/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/forecast-models.json">the saved models</a>.</li>
</ul></section>
</div> };
export default lesson;
