import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/xlstm-reading-flow/XlstmShared.jsx';
import { LstmFigure, CellPairFigure, LedgerFigure, HeadsFigure, ScaleFigure, GateLearningFigure, GateCurveFigure, OuterFigure, MatrixWritesFigure, SignedReadFigure, FloorFigure, ReadGradientFigure, CausalFigure, JoinFigure } from '../../components/lesson-labs/xlstm-reading-flow/XlstmMemoryFigures.jsx';
import { LedgerLab, ScaleLab, ReadLab, ChunkLab, WriteCurveLab, StateSizeLab } from '../../components/lesson-labs/xlstm-reading-flow/XlstmMemoryLabs.jsx';
import { OpeningFigure, ReaderFigure, RolesFigure, ResultsFigure, ResultsTable, ErasedRowsFigure, BlocksFigure, HeadStateFigure, PatchScanFigure, ForecastFigure, MixerFigure, EpisodeFigure } from '../../components/lesson-labs/xlstm-reading-flow/XlstmModelFigures.jsx';
import { TrainingLab, DigitLab, StateLab } from '../../components/lesson-labs/xlstm-reading-flow/XlstmDigitLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/xlstm-extended-lstm/';
const lesson = { title: 'xLSTM (Extended LSTM)', readTime: '~75 min read + experiments and practice', hasIntegratedGuide: true, content: () => <div className="xr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Weighted sums, vectors and basic neural networks; the lesson develops the cell and its state step by step." sections={[["1-start-with-an-ordinary-memory-cell", "1. Start with an ordinary memory cell"], ["2-slstm-as-a-weighted-ledger", "2. sLSTM as a weighted ledger"], ["3-stabilization-changes-the-representation-not-the-answer", "3. Stabilization changes the representation, not the answer"], ["4-mlstm-gives-memory-an-address-space", "4. mLSTM gives memory an address space"], ["5-one-matrix-operation-several-execution-schedules", "5. One matrix operation, several execution schedules"], ["6-put-the-cell-inside-a-trainable-network", "6. Put the cell inside a trainable network"], ["7-read-real-handwritten-digits-one-row-at-a-time", "7. Read real handwritten digits one row at a time"], ["8-distinguish-a-cell-family-from-a-published-model", "8. Distinguish a cell family from a published model"], ["9-useful-applications-beyond-a-text-decoder", "9. Useful applications beyond a text decoder"], ["10-diagnose-the-failure-at-the-right-level", "10. Diagnose the failure at the right level"], ["11-practice-transfer-the-mechanism", "11. Practice: transfer the mechanism"], ["12-references-and-another-way-to-learn", "12. References and another way to learn"]]}>Decide what a recurrent memory stores, how a query reads it, and which state a chunk must pass on.</LessonIntro>
<Prose opening="exploration">{"Each lab starts from the example in the text above it. Change one thing, and the drawing and the sentence below it answer at once. In section 7 you can erase parts of a real digit and watch a trained memory change its mind."}</Prose>

<Prose>{"A handwritten digit is a small grid of brightness measurements. Imagine showing a model one horizontal row at a time, then taking that row away. After the eighth row, it must decide which digit it saw. How can it carry what it learned from earlier rows without storing every row?"}</Prose>

<Prose>{"The drawing follows one real image from top to bottom. Cyan marks inputs, amber marks learned parts and violet marks computed values."}</Prose>

<OpeningFigure />

<Prose>{"The image has eight rows of eight counts between 0 and 16. Dividing a row by 16 gives eight numbers between 0 and 1. The "}<strong>{"state"}</strong>{" is the set of numbers carried from one row to the next. It sums up the rows read so far; it is not a copy of the image. After the last row, a learned classifier turns the result into ten scores, one per digit, and the largest score wins. The true digit is used to teach and test the model. It is never an input."}</Prose>

<Prose>{"In "}<a href="/learn/path/full-curriculum/modern-hopfield-networks?module=deep-learning-fundamentals">{"Modern Hopfield Networks"}</a>{", a query could look through a bank of stored patterns. Here we fold arriving information into one state instead. The "}<a href="/learn/path/full-curriculum/rnns-lstms-grus?module=deep-learning-fundamentals">{"RNNs, LSTMs & GRUs"}</a>{" lesson taught how a recurrent cell updates such a state. We draw its ordinary LSTM once more, then extend it in two directions."}</Prose>

<Prose><strong>{"xLSTM"}</strong>{" means extended long short-term memory. Its scalar version, sLSTM, keeps a weighted total and the weight behind it. Its matrix version, mLSTM, stores associations that a query can look up."}</Prose>

<Prose opening="route">{"Sections 1–4 build the cells with small numbers. Section 5 shows how a matrix memory can process many steps at once. Sections 6 and 7 train a complete digit reader. Sections 8–10 cover published models, other uses and troubleshooting."}</Prose>

<H2>{"1. Start with an ordinary memory cell"}</H2>

<Prose>{"How much old content survives, and how much new content joins it? Read this cell from top to bottom. The memory itself runs along the lower line, from left to right."}</Prose>

<LstmFigure />

<Prose>{"The old content is 0.8. The forget gate "}<M>{"f"}</M>{" keeps half of it, 0.4. The input gate "}<M>{"i"}</M>{" lets in a quarter of the candidate "}<M>{"z=-0.4"}</M>{", which is −0.1. Their sum, 0.3, is the new content. A separate path makes the output: tanh squashes 0.3 to 0.291, and the output gate "}<M>{"o"}</M>{" exposes half of that. So the content the cell keeps and the output it shows are different numbers."}</Prose>

<Prose>{"The white wire matters. The output "}<M>{"h"}</M>{" goes back to the learned maps, so it helps to decide the next gates."}</Prose>

<Prose>{"At step "}<M>{"t"}</M>{" the cell receives an input vector "}<M>{"x_t"}</M>{" and the previous state. The index can mean a text token, a sensor sample or, in our experiment, an image row. It need not be a moment in time. A classical LSTM has two state vectors: the content "}<M>{"c_t"}</M>{" and the output "}<M>{"h_t"}</M>{". Each gate has its own learned map with input weights "}<M>{"W"}</M>{", recurrent weights "}<M>{"R"}</M>{" and a bias "}<M>{"b"}</M>{", and computes "}<M>{"Wx+Rh+b"}</M>{". A "}<strong>{"sigmoid"}</strong>{", written "}<M>{"\\sigma"}</M>{", then turns that score into a number between 0 and 1. The candidate uses "}<strong>{"tanh"}</strong>{", which gives a number between −1 and 1. For one coordinate:"}</Prose>

<div className="neural-equation"><MathBlock>{"c_t=f_t\\,c_{t-1}+i_t\\,z_t"}</MathBlock><MathBlock>{"h_t=o_t\\tanh(c_t)"}</MathBlock></div>

<Prose>{"These operations mix numbers. A forget gate does not delete one whole token from a list. The gates are learned from the task's loss; we set them by hand here only to see the mechanism."}</Prose>

<Prose>{"A sigmoid gate can already make a sharp decision: a write gate near 1 and a forget gate near 0 replace the old content. So overwriting is not what an LSTM lacks. The useful question is narrower: "}<strong>{"which kind of write weight, normalization and storage makes a wanted memory operation easier to learn and to scale?"}</strong></Prose>

<H2>{"2. sLSTM as a weighted ledger"}</H2>

<Prose>{"The ordinary cell mixes content. What if it also kept track of how much weight stands behind that content? Keep two totals: the weighted content "}<M>{"c"}</M>{" and the total weight "}<M>{"n"}</M>{". Their ratio is the current estimate. Follow three writes with candidates 0.2, −0.6 and 0.8 and write weights 1, 3 and 9. Each step keeps half of both old totals."}</Prose>

<LedgerFigure />

<Prose>{"Look at write 2. Half of the old totals, 0.1 and 0.5, survive. The write adds 3 × (−0.6) = −1.8 to the content and 3 to the weight. The estimate is −1.7 ÷ 3.5 = −0.486. Content can be negative, because a candidate can be negative. The total weight is always positive. The output gate, 0.75 here, then decides how much of the estimate is shown as "}<M>{"h"}</M>{"."}</Prose>

<Prose>{"After write 3, the three candidates have surviving weights 0.25, 1.5 and 9. The newest supplies 83.7% of the total, so it dominates although it is an ordinary number between −1 and 1. This is how the cell revises its mind. It also explains interference: one scalar holds a weighted mixture, and the separate observations cannot be recovered from it."}</Prose>

<Prose>{"For one scalar memory, start with "}<M>{"c_0=n_0=0"}</M>{" and use"}</Prose>

<div className="neural-equation"><MathBlock>{"i_t=e^{a_t},\\qquad f_t=\\sigma(b_t)"}</MathBlock><MathBlock>{"c_t=f_t\\,c_{t-1}+i_t\\,z_t"}</MathBlock><MathBlock>{"n_t=f_t\\,n_{t-1}+i_t"}</MathBlock><MathBlock>{"h_t=o_t\\,c_t/n_t"}</MathBlock></div>

<Prose>{"Here "}<M>{"a_t"}</M>{" is the write "}<strong>{"log-weight"}</strong>{" and "}<M>{"b_t"}</M>{" is the score behind the forget gate. A write weight may be larger than 1; only its size relative to the surviving old weight matters. With tanh candidates and a sigmoid output gate, the output never exceeds the largest candidate in size. The totals themselves need not stay small. The original family also allows exponential forget gates. This lesson uses sigmoid ones, which keep the factor between 0 and 1."}</Prose>

<Prose>{"Writing out the recurrence shows the whole history as one average:"}</Prose>

<div className="neural-equation"><MathBlock>{"w_{t,j}=i_j\\prod_{\\ell=j+1}^{t}f_\\ell"}</MathBlock><MathBlock>{"\\frac{c_t}{n_t}=\\frac{\\sum_{j\\le t}w_{t,j}\\,z_j}{\\sum_{j\\le t}w_{t,j}}"}</MathBlock></div>

<Prose>{"A new write is not reduced by its own step's forget gate. That gate acts only on what was already stored. Divided by their sum, the surviving weights are shares that add up to 1, so the estimate always lies between the smallest and the largest candidate. This holds for the scalar memory when it starts empty. It will not hold for the matrix memory."}</Prose>

<Prose>{"How far does one write pull the estimate? The dashed line marks the estimate, and a bigger disc means more surviving weight. Give write 1 a larger weight, or keep less of the old totals."}</Prose>

<LedgerLab />

<Prose>{"Set all three candidates to the same value. The estimate then equals that value, whatever the weights are. All the evidence agrees. With an output gate of 0.8 and three candidates of 0.6, every output is 0.48. Closing the output gate hides the estimate, but it does not erase the content."}</Prose>

<Prose>{"Here is a second case, with a different forget gate at each step. The candidates are −0.4, 0.7 and −0.2, the weights 2, 1 and 5, the kept shares 0.8, 0.6 and 0.4, and the output gate is 0.8. The last output is −0.124. Weaken the last write from 5 to 0.5 and it becomes −0.007, because the earlier positive candidate now counts for more."}</Prose>

<H3>{"Where learning enters"}</H3>

<Prose>{"The learned maps mix channels before the gates act. A "}<strong>{"channel"}</strong>{" is one coordinate of the state, and a "}<strong>{"head"}</strong>{" is a group of channels with its own recurrent weights. The grid shows which old outputs can influence which gate scores in a model with two heads of three channels."}</Prose>

<HeadsFigure />

<Prose>{"Scores 1–3 can use all three outputs of the first head, and none of the second. The later updates of "}<M>{"c"}</M>{" and "}<M>{"n"}</M>{" work on each channel separately, but the cell does not treat channels as independent, because the scores have already mixed them."}</Prose>

<Prose>{"The next gates depend on "}<M>{"h"}</M>{", which depends on the previous gates. So what the cell keeps and adds can depend on everything it has read, not only on a fixed decay of past inputs. Section 5 shows why this matters for parallel training."}</Prose>

<H2>{"3. Stabilization changes the representation, not the answer"}</H2>

<Prose>{"Exponential write weights can make both totals enormous. Can we store smaller numbers and keep the same ratio? Divide both totals by the same factor."}</Prose>

<ScaleFigure />

<Prose>{"At step 2 both totals are divided by 3, and at step 3 by 9. The ratio does not change. The factor must be stored too, because the next write has to be expressed in the same units. Storing its logarithm "}<M>{"m"}</M>{" avoids ever forming a huge number."}</Prose>

<Prose>{"Let "}<M>{"c'_t=e^{-m_t}c_t"}</M>{" and "}<M>{"n'_t=e^{-m_t}n_t"}</M>{". The shared factor cancels in "}<M>{"c'_t/n'_t"}</M>{". Choose the new log-scale"}</Prose>

<div className="neural-equation"><MathBlock>{"m_t=\\max\\{\\log f_t+m_{t-1},\\;a_t\\}"}</MathBlock></div>

<Prose>{"and then compute"}</Prose>

<div className="neural-equation"><MathBlock>{"f'_t=e^{\\log f_t+m_{t-1}-m_t}"}</MathBlock><MathBlock>{"i'_t=e^{a_t-m_t}"}</MathBlock><MathBlock>{"c'_t=f'_t\\,c'_{t-1}+i'_t\\,z_t"}</MathBlock><MathBlock>{"n'_t=f'_t\\,n'_{t-1}+i'_t"}</MathBlock><MathBlock>{"h_t=o_t\\,c'_t/n'_t"}</MathBlock></div>

<Prose>{"Neither exponent is ever positive, and for ordinary finite inputs one of the two factors equals 1. For the same three writes the stored numbers are:"}</Prose>

<Table caption="The stored state at each step" headings={[<>{"Step"}</>, <><M>{"m_t"}</M></>, <><M>{"i'_t"}</M></>, <><M>{"f'_t"}</M></>, <><M>{"c'_t"}</M></>, <><M>{"n'_t"}</M></>, <><M>{"h_t"}</M></>]} rows={[[<>{"1"}</>, <>{"0"}</>, <>{"1"}</>, <>{"0.5"}</>, <>{"0.2"}</>, <>{"1"}</>, <>{"0.150"}</>], [<>{"2"}</>, <>{"ln 3"}</>, <>{"1"}</>, <>{"1/6"}</>, <>{"−0.567"}</>, <>{"1.167"}</>, <>{"−0.364"}</>], [<>{"3"}</>, <>{"ln 9"}</>, <>{"1"}</>, <>{"1/6"}</>, <>{"0.706"}</>, <>{"1.194"}</>, <>{"0.443"}</>]]} />

<Prose>{"The column of ones does not mean that the three writes were equally strong. Each "}<M>{"i'_t"}</M>{" is measured in its own step's units. Nor has the exponential gate turned into a sigmoid."}</Prose>

<Prose>{"What happens if every write weight grows at once? Adding a number to every log-weight multiplies both totals by the same factor."}</Prose>

<ScaleLab />

<Prose>{"This freedom belongs to the scalar ledger when it starts empty. A matrix read has a fixed floor, so it needs more care, as section 4 shows."}</Prose>

<Prose>{"The scale "}<M>{"m"}</M>{" can also fall, when forgetting is strong and the new write is small. It belongs to the memory and must travel with it across a sequence boundary. Resetting only "}<M>{"m"}</M>{", or only "}<M>{"n"}</M>{", gives a different memory."}</Prose>

<Prose>{"Starting with "}<M>{"n_0=1"}</M>{" and "}<M>{"c_0=0"}</M>{" would put one unit of weight on the value 0. That is a possible model, but it is not an empty ledger. An empty ledger gets a positive denominator from its first write, so it needs no small constant in the division. A program still needs a rule for infinite or missing inputs. A small constant added to every formula is not such a rule."}</Prose>

<H3>{"A learned write, one gradient step at a time"}</H3>

<Prose>{"Rescaling keeps an answer. Learning changes it on purpose. How does an error tell a write weight which way to move? Take two candidates, −0.2 and 0.8. Half of the first write survives, so the memory holds content −0.1 and weight 0.5. The second write has log-weight "}<M>{"\\theta"}</M>{", and the target is 0.7."}</Prose>

<GateLearningFigure />

<Prose>{"Read the grey arrows from top to bottom. With "}<M>{"\\theta=0"}</M>{" the write weight is 1, the prediction is 0.7 ÷ 1.5 = 0.467 and the loss is 0.027. The orange dashed line carries the slope back: the loss falls by about 0.052 for each unit of "}<M>{"\\theta"}</M>{". In formulas:"}</Prose>

<div className="neural-equation"><MathBlock>{"y(\\theta)=\\frac{-0.1+0.8e^\\theta}{0.5+e^\\theta}"}</MathBlock><MathBlock>{"\\frac{dy}{d\\theta}=\\frac{0.5e^\\theta}{(0.5+e^\\theta)^2}"}</MathBlock><MathBlock>{"\\frac{dL}{d\\theta}=(y-0.7)\\frac{dy}{d\\theta}"}</MathBlock></div>

<Prose>{"A gradient step with learning rate 0.5 raises "}<M>{"\\theta"}</M>{" to 0.026 and the prediction to 0.472, and lowers the loss from 0.0272 to 0.0259. The target asks for a stronger second write. Repeating the step moves "}<M>{"\\theta"}</M>{" along the loss curve."}</Prose>

<GateCurveFigure />

<Prose>{"In a trained network the same chain rule reaches the matrices that produce the candidates and gates. Rescaling must leave these gradients unchanged. It does not replace the optimizer or gradient clipping."}</Prose>

<H2>{"4. mLSTM gives memory an address space"}</H2>

<Prose>{"One scalar blends every observation into the same total. How can different addresses hold different things? Compare the two cells. They share one layout, read from top to bottom."}</Prose>

<CellPairFigure />

<Prose>{"The mLSTM replaces the candidate "}<M>{"z"}</M>{" with three learned vectors. A "}<strong>{"key"}</strong>{" "}<M>{"k"}</M>{" says where to write, a "}<strong>{"value"}</strong>{" "}<M>{"v"}</M>{" says what to write, and a "}<strong>{"query"}</strong>{" "}<M>{"q"}</M>{" asks the memory for the values whose keys match. Key and value meet in a product, "}<M>{"k\\otimes v"}</M>{", which the input gate "}<M>{"i"}</M>{" scales. The memory is a matrix "}<M>{"C"}</M>{" with a normalizing vector "}<M>{"n"}</M>{". In both cells, "}<M>{"n"}</M>{" is updated with the same gates "}<M>{"f"}</M>{" and "}<M>{"i"}</M>{" as the content. The query reads both, and the output gate "}<M>{"o"}</M>{" scales the result."}</Prose>

<Prose>{"One wire is missing. The sLSTM sends its last output "}<M>{"h"}</M>{" back to the learned maps. The mLSTM does not, so all its keys, values, queries and gates can be computed from the inputs at once. The original paper draws value rows and key columns; this lesson uses key rows and value columns, with the same operation."}</Prose>

<Prose>{"How does one write fill the matrix? Each cell is its row's key number times its column's value number."}</Prose>

<OuterFigure />

<Prose>{"The key [1, 0] puts the value in the first row only. The key [0.5, 1] spreads it over both rows. This grid of products is an "}<strong>{"outer product"}</strong>{". With key width "}<M>{"d_k"}</M>{" and value width "}<M>{"d_v"}</M>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"C_t=f_t\\,C_{t-1}+i_t\\,k_t v_t^\\top"}</MathBlock><MathBlock>{"n_t=f_t\\,n_{t-1}+i_t\\,k_t"}</MathBlock></div>

<Prose>{"The normalizer follows the same path, without a value."}</Prose>

<H3>{"Three writes, then read an earlier address"}</H3>

<Prose>{"Now write three values: [2, −1], then [0, 3], then [4, 1]. The first and the third use the same key. Each step keeps half of the old matrix."}</Prose>

<MatrixWritesFigure />

<Prose>{"Ask for each value right after it is written. After write 1 the key [1, 0] returns [2, −1], and after write 2 the key [0, 1] returns [0, 3]."}</Prose>

<Prose>{"The third write adds twice [4, 1] to the first row. The older value is still there with weight 0.25, against 2 for the newer one. The second row, written under the other key, only fades. This is not a dictionary assignment: nothing is replaced. Nor does a write first subtract what is already stored there, as a delta rule would. One forget gate per head shrinks every old association together, so it cannot keep one and erase another. Separate heads have separate gates."}</Prose>

<Prose>{"To read, multiply each row by the matching query number, add the rows, and divide by one shared number:"}</Prose>

<div className="neural-equation"><MathBlock>{"r_t=\\frac{C_t^\\top q_t}{\\max\\{|n_t^\\top q_t|,\\,1\\}}"}</MathBlock></div>

<Prose>{"The top has "}<M>{"d_v"}</M>{" numbers and the bottom is one number, shared by all of them."}</Prose>

<Prose>{"Change the question or the third key and follow the read. The lab starts with the query [1, 0], which asks for the first address."}</Prose>

<ReadLab />

<Prose>{"The first answer is [3.78, 0.78], close to the newest value [4, 1]. Set the query to [0, 1] to read the second address instead. A query of [0, 0] returns zeros: the total is 0 and the floor of 1 divides. If all stored values were 0, every read would be 0 too, although the keys and the normalizer would still hold numbers. Reverse the third key to [−1, 0]: the third write now subtracts 2 × [4, 1] from the first row of the matrix instead of adding it, and the read becomes [−4.29, −1.29]."}</Prose>

<Prose>{"Why does a query retrieve anything? Put the stored writes into the formula:"}</Prose>

<div className="neural-equation"><MathBlock>{"C_t^\\top q_t=\\sum_{j\\le t}w_{t,j}\\,v_j\\,(k_j^\\top q_t)"}</MathBlock></div>

<Prose>{"Each value counts in proportion to the match "}<M>{"k_j^\\top q_t"}</M>{" between its key and the query. A key at right angles to the query contributes nothing. Similar keys interfere, because their values are added together. The matrix keeps one sum of products, not a place for every item. In a trained model the query is first divided by "}<M>{"\\sqrt{d_k}"}</M>{", exactly once. The small examples here use queries that are already scaled."}</Prose>

<H3>{"Signed retrieval is not softmax attention"}</H3>

<Prose>{"The scalar estimate was an average with positive weights, so it stayed between the candidates. Does a matrix read stay between its stored values? Try two opposite keys, +1 and −1, with values 2 and −1, and ask with the query +1."}</Prose>

<SignedReadFigure />

<Prose>{"The second match is negative, so it turns −1 into +1. The products add up to 3, but the matches add up to 0. The floor of 1 takes over as divisor, and the read is 3. That lies outside the written values. So these matches are not attention probabilities: they can be negative and need not add up to 1. The floor prevents a division by nearly nothing. It does not keep the read within the stored values. Such a memory is sometimes called covariance-style, but it is not automatically the covariance of the data: its keys and values come from learned maps with biases."}</Prose>

<H3>{"The stabilization detail that changes the answer"}</H3>

<Prose>{"We rescaled the scalar ledger without changing its answer. The matrix read needs one extra step, because its floor of 1 is a fixed number. Take one write with key 0.25, value 4, query 0.5 and log-weight 2. Thick cells mark the larger of match and floor, which divides."}</Prose>

<FloorFigure />

<Prose>{"The stored total and match are "}<M>{"e^2"}</M>{" times smaller than the raw ones, so the floor must shrink by the same factor. Then the read stays 3.695. A floor left at 1 returns 0.5. That is a different operation, not a rounding error. With the same "}<M>{"m"}</M>{" as before:"}</Prose>

<div className="neural-equation"><MathBlock>{"r=\\frac{C'^\\top q}{\\max\\{|n'^\\top q|,\\,e^{-m}\\}}"}</MathBlock></div>

<Prose>{"Two implementations can share this mistake and agree with each other. Test a case in which the floor decides the answer."}</Prose>

<H3>{"Deeper branch: which part of the read receives the gradient?"}</H3>

<Prose>{"The floor changes the answer. How does it change learning? Use "}<M>{"C=[[2,-1],[0.5,3]]"}</M>{", "}<M>{"n=[0.5,0.2]"}</M>{" and a floor of 1, and send a gradient back through the read. Each panel runs from top to bottom."}</Prose>

<ReadGradientFigure />

<Prose>{"Let "}<M>{"u=C^\\top q"}</M>{", "}<M>{"s=n^\\top q"}</M>{" and "}<M>{"d=\\max(|s|,1)"}</M>{", so the read is "}<M>{"r=u/d"}</M>{". The "}<strong>{"upstream derivative"}</strong>{" "}<M>{"p"}</M>{" says how the loss changes with each number of "}<M>{"r"}</M>{". The panels use "}<M>{"p=[1,-0.5]"}</M>{". It could come from a classifier or from another layer. Dividing by "}<M>{"d"}</M>{" gives two backward routes:"}</Prose>

<div className="neural-equation"><MathBlock>{"g_u=p/d"}</MathBlock><MathBlock>{"g_d=-p^\\top u/d^2"}</MathBlock></div>

<Prose>{"If "}<M>{"|s|"}</M>{" is smaller than the floor, a small change in the match leaves "}<M>{"d"}</M>{" alone, so "}<M>{"g_s=0"}</M>{". The query still receives a gradient through "}<M>{"u"}</M>{". If "}<M>{"|s|"}</M>{" is larger, "}<M>{"g_s"}</M>{" is "}<M>{"g_d"}</M>{" times the sign of "}<M>{"s"}</M>{", and both routes count. A negative match flips the sign of that route. The rest follows the rows and columns of the matrix:"}</Prose>

<div className="neural-equation"><MathBlock>{"g_C=q\\,g_u^\\top,\\qquad g_n=q\\,g_s"}</MathBlock><MathBlock>{"g_q=C g_u+n\\,g_s"}</MathBlock></div>

<Prose>{"The first formula spreads each query number along one matrix row. The second sends the match's slope back into the normalizer. The last adds the query's two routes. The floor itself, call it "}<M>{"\\alpha"}</M>{", has slope "}<M>{"g_\\alpha=g_d"}</M>{" when it decides, and 0 otherwise. For a stored floor "}<M>{"\\alpha=e^{-m}"}</M>{", the slope for "}<M>{"m"}</M>{" along this route is "}<M>{"-\\alpha g_\\alpha"}</M>{"."}</Prose>

<Prose>{"At "}<M>{"|s|=1"}</M>{" exactly, the two branches meet and there is no single derivative. Automatic differentiation picks one by convention. A numerical test there cannot confirm both sides, so the program rejects this case. A different "}<M>{"p"}</M>{" changes which numbers of the read the loss cares about. It does not change which branch decides. These lines compute the gradients in NumPy:"}</Prose>

<CodeBlock language="python" filename="read_gradient_excerpt.py" title="The two backward routes">{"numerator_gradient = upstream / denominator\ndenominator_gradient = -float(upstream @ numerator) / denominator**2\nmass_gradient = (denominator_gradient * np.sign(mass)\n                 if abs(mass) > floor else 0.0)\nquery_gradient = cell @ numerator_gradient + normalizer * mass_gradient"}</CodeBlock>

<Prose>{"The complete program in section 6 compares them with PyTorch and with 27 small numerical changes."}</Prose>

<H2>{"5. One matrix operation, several execution schedules"}</H2>

<Prose>{"A read uses all surviving writes. Can we compute many reads at once? Put the weights in a grid: one row for each query, one column for each write. These seven records have three key numbers and two value numbers each."}</Prose>

<CausalFigure />

<Prose>{"Row 5, outlined in white, belongs to the fifth query. Its five numbers say how much each of the first five values counts. A slash marks later writes. Multiplying this grid by the values gives all seven totals in one matrix product, and the row sums give the matches that divide them. The grid assumes a memory that started empty."}</Prose>

<Prose><strong>{"Going deeper."}</strong>{" For the digit reader it is enough to know that memory must be passed from chunk to chunk. The rest of this section shows why training can be parallel while reading step by step needs only the state."}</Prose>

<Prose>{"Each number is a match times the weight that survives:"}</Prose>

<div className="neural-equation"><MathBlock>{"g_{t,j}=i_j\\prod_{\\ell=j+1}^{t}f_\\ell\\quad(j\\le t)"}</MathBlock></div>

<Prose>{"and "}<M>{"g_{t,j}=0"}</M>{" for later writes. For "}<M>{"j=t"}</M>{" the product is empty and equals 1: a write is not forgotten at its own step. With queries, keys and values as the rows of "}<M>{"Q"}</M>{", "}<M>{"K"}</M>{" and "}<M>{"V"}</M>{", the grid is "}<M>{"A=(QK^\\top)\\odot G"}</M>{", and row "}<M>{"t"}</M>{" of "}<M>{"AV"}</M>{" is the raw total. Row "}<M>{"t"}</M>{" is divided by "}<M>{"\\max(|\\sum_j A_{tj}|,1)"}</M>{". This is the same recurrence written all at once, not softmax attention."}</Prose>

<Prose>{"For large weights, work with logarithms and prefix sums:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\log g_{t,j}=a_j+F_t-F_j"}</MathBlock><MathBlock>{"F_t=\\sum_{\\ell=1}^{t}\\log f_\\ell"}</MathBlock></div>

<Prose>{"Set later writes to minus infinity, subtract the largest value in each row before taking exponentials, and scale that row's floor of 1 by the same factor. The full grid has "}<M>{"T\\times T"}</M>{" numbers. For long sequences that defeats the purpose of a small memory, so practical code uses chunks."}</Prose>

<H3>{"A chunk has old memory and new local writes"}</H3>

<Prose>{"What crosses a chunk boundary? Suppose a chunk begins with a memory that is not empty. Its first query collects one contribution from the old memory and one from the new write."}</Prose>

<JoinFigure />

<Prose>{"Add the two contributions column by column, and divide once at the end. Dividing each part on its own and then adding would be a different operation. The matches keep their signs until they are added; only then come the absolute value and the floor. If a chunk starts after time "}<M>{"s"}</M>{", let "}<M>{"p_t"}</M>{" be the product of the forget gates from "}<M>{"s+1"}</M>{" to "}<M>{"t"}</M>{". The raw total is"}</Prose>

<div className="neural-equation"><MathBlock>{"p_t\\,C_s^\\top q_t+\\sum_{j=s+1}^{t}g_{t,j}\\,v_j\\,(k_j^\\top q_t)"}</MathBlock></div>

<Prose>{"At the end of the chunk, all its writes enter the stored matrix together:"}</Prose>

<div className="neural-equation"><MathBlock>{"C_{s+b}=p_{s+b}\\,C_s+\\sum_{j=s+1}^{s+b}g_{s+b,j}\\,k_j v_j^\\top"}</MathBlock></div>

<Prose>{"The normalizer works the same way. A shorter last chunk uses its own length. A scaled implementation also carries "}<M>{"m"}</M>{" and brings both parts to one scale before adding them."}</Prose>

<H3>{"Move a boundary while preserving its history"}</H3>

<Prose>{"Does cutting the sequence change the answers? Circles show one pass over the seven records; crosses show the same records in chunks."}</Prose>

<ChunkLab />

<Prose>{"With the memory passed on, the crosses stay in the circles for every chunk length. Clearing the memory gives the later records a different past. It is a different computation, not a faster one. In both cases, a change to a later record leaves the earlier answers alone."}</Prose>

<Prose>{"Why does the sLSTM not get the same schedule? Its gates depend on the last output, which depends on the gates before it, so they cannot all be computed first. It can still work in parallel over sequences, channels and heads, and an efficient kernel can run its steps quickly one after another. An mLSTM layer computes its gates from its inputs alone, but in a deep network those inputs already contain context from the layers below."}</Prose>

<H2>{"6. Put the cell inside a trainable network"}</H2>

<Prose>{"A correct memory does not yet classify an image. What surrounds it? Read the network from top to bottom. The numbers at the side are the vector widths."}</Prose>

<ReaderFigure />

<Prose>{"A learned map turns the eight pixels into sixteen features. The memory reads them, and its output is added back to what went in. A second step widens the vector to 32, multiplies two branches, and returns to sixteen. It has its own bypass, which starts after the first addition. After the last row, the ten scores are compared with the true digit, and the loss trains every amber part."}</Prose>

<Prose>{"A "}<strong>{"residual addition"}</strong>{" gives information a path around a step. "}<strong>{"RMS normalization"}</strong>{" divides a vector by the square root of its mean square, plus a tiny constant, and applies learned scales. These steps run at every row. The two-branch step is a SwiGLU: one branch passes through SiLU and multiplies the other."}</Prose>

<Prose>{"The ten scores "}<M>{"\\ell"}</M>{", called "}<strong>{"logits"}</strong>{", can be any numbers. They become probabilities with a softmax, "}<M>{"p_c=e^{\\ell_c}/\\sum_j e^{\\ell_j}"}</M>{". For the correct class "}<M>{"y"}</M>{" the cross-entropy is "}<M>{"-\\log p_y"}</M>{", so a confident wrong answer costs a lot. Backpropagation sends this loss through every row. Adam updates the parameters."}</Prose>

<Prose>{"The sLSTM cell computes its four gate scores from the current row and its last output. It stores "}<M>{"h"}</M>{", "}<M>{"c"}</M>{", "}<M>{"n"}</M>{" and "}<M>{"m"}</M>{", sixteen numbers each. The mLSTM cell uses one head with key width 8 and value width 16. It stores an 8 × 16 matrix, eight normalizers and one scale. Its read passes through one more normalization and the output gate, and its write and forget scores are limited smoothly with "}<M>{"15\\tanh(x/15)"}</M>{". These are small one-head cells. Published models add heads, convolutions and more."}</Prose>

<H3>{"Run the complete programs"}</H3>

<Prose>{"Download these files into one folder: "}<a href="/learn-code/xlstm-extended-lstm/row_sequence_models.py" download>{"row_sequence_models.py"}</a>{", "}<a href="/learn-code/xlstm-extended-lstm/memory_mechanisms.py" download>{"memory_mechanisms.py"}</a>{", "}<a href="/learn-code/xlstm-extended-lstm/matrix_read_gradients.py" download>{"matrix_read_gradients.py"}</a>{", "}<a href="/learn-code/xlstm-extended-lstm/digit_edits.py" download>{"digit_edits.py"}</a>{", and the digits "}<a href="/learn-code/xlstm-extended-lstm/optdigits.tra" download>{"optdigits.tra"}</a>{", "}<a href="/learn-code/xlstm-extended-lstm/optdigits.tes" download>{"optdigits.tes"}</a>{" and "}<a href="/learn-code/xlstm-extended-lstm/optdigits.names" download>{"optdigits.names"}</a>{". "}<a href="/learn-code/xlstm-extended-lstm/data-provenance.md">{"About the data"}</a>{" explains where they come from. You need Python with NumPy and PyTorch; a CPU is enough. No program downloads anything."}</Prose>

<CodeBlock language="bash" filename="run-the-programs.sh">{"python memory_mechanisms.py\npython matrix_read_gradients.py\npython row_sequence_models.py\npython digit_edits.py"}</CodeBlock>

<Prose>{"Start with the scalar ledger of section 2. This short program needs nothing but Python:"}</Prose>

<CodeBlock language="python" filename="scalar_ledger.py" title="The three-write ledger">{"import math\n\nvalues = [0.2, -0.6, 0.8]\nwrite_logs = [math.log(weight) for weight in [1.0, 3.0, 9.0]]\ncell = normalizer = log_scale = 0.0\nfor value, write_log in zip(values, write_logs):\n    forget_log = math.log(0.5)\n    new_scale = max(forget_log + log_scale, write_log)\n    retain = math.exp(forget_log + log_scale - new_scale)\n    write = math.exp(write_log - new_scale)\n    cell = retain * cell + write * value\n    normalizer = retain * normalizer + write\n    hidden = 0.75 * cell / normalizer\n    log_scale = new_scale\n    print(f\"{hidden:.6f}\")"}</CodeBlock>

<Prose>{"It prints the three outputs of the ledger drawing:"}</Prose>

<CodeBlock language="output" filename="scalar_ledger_output.txt">{"0.150000\n-0.364286\n0.443023"}</CodeBlock>

<Prose>{"These gates are set by hand; the training program below learns its gates. Keeping the two apart helps you see whether a fault lies in the mathematics, in the code or in what a model has learned."}</Prose>

<Prose>{"The next program holds every memory operation of sections 2–5. Its scalar scan carries two totals and a log-scale. Its matrix scan adds one outer product per write and applies the scaled floor. The grid and chunk functions rearrange the same operation. The chunk function works with unscaled numbers, so keep its log-weights moderate; use the matrix scan for extreme ones. The program also checks itself: the recurrence, the full grid and chunks of 1, 2, 3, 4, 7 and 9 records agree to within rounding, also when the memory does not start empty. These loops are written to be read, not to be fast on a GPU."}</Prose>

<RemoteCodeBlock source={`${files}memory_mechanisms.py`} title="Every memory operation, step by step" />

<Prose>{"The gradient program checks section 4's derivatives on both sides of the floor:"}</Prose>

<RemoteCodeBlock source={`${files}matrix_read_gradients.py`} title="Gradients of a matrix read" />

<CodeBlock language="output" filename="matrix_read_gradients_output.txt">{"floor read [0.45, 0.10000000000000003] query derivative [2.5, -1.0]\nalignment read [3.75, 0.8333333333333334] query derivative [0.6944444444444446, -1.3888888888888888]\nalignment read [-3.75, -0.8333333333333334] query derivative [0.6944444444444446, -1.3888888888888888]\n27 finite-difference coordinates; largest error 3.931e-10; autograd agrees"}</CodeBlock>

<Prose>{"The training program learns its gates from labelled digits. Read its three classes beside the drawings:"}</Prose>

<ul><li><code>{"ScalarMemory.forward"}</code>{" receives a batch of sequences with sixteen numbers per row. Two learned maps produce 64 numbers, split into write, forget, output and candidate scores. It returns the whole state "}<M>{"(h,c,n,m)"}</M>{". Leaving out "}<M>{"h"}</M>{" would change the next gates."}</li><li><code>{"MatrixMemory.forward"}</code>{" computes all queries, keys and values first, then loops over the rows. It divides the queries by "}<M>{"\\sqrt8"}</M>{" here, once. "}<code>{"einsum(\"bkv,bk->bv\", cell, query)"}</code>{" adds up the key rows and leaves one value vector per sequence. One divisor is shared by the whole vector."}</li><li><code>{"DigitReader.forward"}</code>{" adds the surrounding network. Only the last row's scores enter the loss. The LSTM comparison uses "}<code>{"torch.nn.LSTM"}</code>{" in the same network."}</li><li><code>{"main"}</code>{" clears old gradients, computes the loss, sends it back, clips the gradients and lets Adam take a step. Validation runs without gradients and picks the saved version. The test labels only measure it."}</li></ul>

<Prose>{"The gradients come from PyTorch. "}<a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">{"Backpropagation & Automatic Differentiation"}</a>{" builds such an engine from scratch."}</Prose>

<RemoteCodeBlock source={`${files}row_sequence_models.py`} title="Train six digit readers" />

<Prose>{"It writes "}<a href="/learn-code/xlstm-extended-lstm/row-sequence-results.json" download>{"the loss curves and error counts"}</a>{" and "}<a href="/learn-code/xlstm-extended-lstm/row-sequence-fits.npz" download>{"the six trained models"}</a>{". You can download both and skip the training. If you compare a cell from the first program with the trained network, remember that the network adds normalization, an output gate and the layers around the cell."}</Prose>

<H2>{"7. Read real handwritten digits one row at a time"}</H2>

<Prose>{"Which images may train the model, choose a version of it, or judge the result? The bars are drawn to scale."}</Prose>

<RolesFigure />

<Prose>{"The training file holds 3,823 images from thirty people. For each digit, a fixed random order picks 100 images to fit the weights and 30 to choose the best epoch; the rest are unused. The 1,797 test images come from thirteen other people. The files do not say who wrote which training image, so one person may appear in both the fitting and the validation images."}</Prose>

<Prose>{"The images come from the UCI collection "}<a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">{"Optical Recognition of Handwritten Digits"}</a>{". Each of the 64 numbers counts the dark pixels in one 4 × 4 block of a larger image. No two of the 5,620 images have the same 64 numbers. Reading the image by rows is our choice. The rows were not recorded one after another."}</Prose>

<Prose>{"All models train for 150 updates on all 1,000 fitting images, with Adam, learning rate 0.003 and gradients clipped at norm 1. When did each one stop improving on images it was not fitted to?"}</Prose>

<TrainingLab />

<Prose>{"The saved model is the one with the lowest validation loss. Each kind of cell was trained from two random starts, seeds 19 and 43. The seeds were fixed before any result was known. Every model was also tested on images with the order of the rows reversed. No model saw reversed images in training."}</Prose>

<ResultsFigure />

<ResultsTable />

<Prose>{"These are results of the program in section 6, not numbers from a paper. In this setup the sLSTM makes the fewest errors and the narrow, one-head mLSTM makes the most. The two LSTM runs differ a lot from each other. The mLSTM has fewer parameters and a different state, so this experiment does not say which cell is better in general. A wider mLSTM, or other training settings, would be a new experiment with its own validation."}</Prose>

<Prose>{"Reversing the rows hurts every model. A fixed-size state does not make a reader blind to order: later rows are processed on top of what earlier rows left behind. The mLSTM loses the least, but that does not make it more robust: it also started from the weakest result."}</Prose>

<H3>{"Watch evidence arrive, and change it yourself"}</H3>

<Prose>{"Counts hide the mechanism. What does a model believe after each row? Here is the image from the opening, read by the sLSTM with seed 19. On the right, its last three rows are erased."}</Prose>

<ErasedRowsFigure />

<Prose>{"The first five rows are identical, so the first five answers are too. After row 3 the model favours 2, and after row 4 it favours 1. Without the last three rows it ends with 9, which is wrong. The loss used only the answer after row 8, so the earlier answers show what the memory holds. They were never trained to be right. So they are no safe rule for stopping early."}</Prose>

<Prose>{"How does each row change the scores? This lab starts with another image, a handwritten 4. The Validation image slider picks one of the 300 validation images, which chose the saved epoch but were never fitted. Move through the rows, or change a pixel. The yellow frame marks the rows read so far. A cyan ring with dark edges marks the pixel that the ink slider changes, and the slider names its row and column. Click another pixel, or use the arrow keys, to move it."}</Prose>

<DigitLab />

<Prose>{"Erase rows 6–8 and go back to row 5: its scores do not move, because a later row cannot change an earlier answer. Reversing the rows is different: it changes which evidence arrives first. Then blank the image. The model still picks a digit, because its learned biases keep running. A confident answer is not proof that there was any ink."}</Prose>

<Prose>{"What does each model carry from one row to the next? Each square is one stored number. Stronger colour means larger within its own group."}</Prose>

<StateLab />

<Prose>{"Compare the models: 32 numbers for the LSTM, 64 for the sLSTM and 137 for the mLSTM. The count stays the same after one row and after eight."}</Prose>

<Prose>{"All of these numbers are needed to continue. Split the reading after row 3 in the lab above. With carry, the second call starts from the complete state after row 3 and reads rows 4–8: the scores match a single pass up to rounding. With clear, row 4 starts from an empty state and the scores change. For the sLSTM the complete state includes "}<M>{"h"}</M>{", because "}<M>{"h"}</M>{" sets the next gates. Compare the scores and the state, not only the winning digit: here every model still favours 4 after clearing, although its scores move."}</Prose>

<Prose>{"To train on erased or reordered images, create them from the fitting images, choose the settings on the validation images, and measure once on test images you have not used. The test errors above have been seen. If you tune on them, they are no longer a fresh test."}</Prose>

<Prose>{"The last program repeats these edits for both images and all three kinds of cell. Each line lists the digit favoured after rows 1 to 8:"}</Prose>

<RemoteCodeBlock source={`${files}digit_edits.py`} title="Edit two digits and reread them" />

<CodeBlock language="output" filename="digit_edits_output.txt">{"image from line 3451, label 1\n  lstm  whole image     8 5 5 8 1 1 1 1\n  lstm  rows 6-8 erased 8 5 5 8 1 7 7 7\n  lstm  rows reversed   8 8 8 8 8 8 1 1\n  lstm  blank           4 4 7 7 7 7 7 7\n  slstm whole image     1 2 2 1 1 1 1 1\n  slstm rows 6-8 erased 1 2 2 1 1 7 9 9\n  slstm rows reversed   1 2 1 1 1 2 1 1\n  slstm blank           9 9 9 9 9 9 9 9\n  mlstm whole image     1 1 1 1 1 1 1 1\n  mlstm rows 6-8 erased 1 1 1 1 1 7 4 4\n  mlstm rows reversed   2 2 1 1 1 1 1 1\n  mlstm blank           4 4 4 4 4 4 4 4\nimage from line 187, label 4\n  lstm  whole image     4 4 1 2 2 8 8 4\n  lstm  rows 6-8 erased 4 4 1 2 2 7 7 7\n  lstm  rows reversed   4 8 2 2 2 8 4 4\n  lstm  blank           4 4 7 7 7 7 7 7\n  slstm whole image     4 1 1 2 2 2 8 4\n  slstm rows 6-8 erased 4 1 1 2 2 9 9 9\n  slstm rows reversed   4 3 2 2 8 8 8 4\n  slstm blank           9 9 9 9 9 9 9 9\n  mlstm whole image     4 4 2 2 3 3 9 4\n  mlstm rows 6-8 erased 4 4 2 2 3 4 4 4\n  mlstm rows reversed   4 3 2 8 8 8 4 4\n  mlstm blank           4 4 4 4 4 4 4 4"}</CodeBlock>

<H2>{"8. Distinguish a cell family from a published model"}</H2>

<Prose>{"Our reader showed the two cells. Is every published xLSTM built around the same block? Compare three blocks, read from top to bottom."}</Prose>

<BlocksFigure />

<Prose>{"The original sLSTM block and the xLSTM-7B block have two steps. Each has its own bypass, and the second bypass starts after the first addition. The original mLSTM block has one step: it widens the vector first, runs the memory on one path and multiplies it by the other. Its queries and keys pass through a short convolution, and its values do not."}</Prose>

<Table caption="Two cells in one family" headings={[<>{"Cell"}</>, <>{"What it stores"}</>, <>{"What sets the next gates"}</>, <>{"How it reads"}</>]} rows={[[<>{"sLSTM"}</>, <>{"One weighted total and one weight per channel"}</>, <>{"The input and the last output, mixed within a head"}</>, <>{"Divides the total by the weight"}</>], [<>{"mLSTM"}</>, <>{"A key-by-value matrix, with a normalizer and a scale"}</>, <>{"The layer's input"}</>, <>{"Matches a query with the stored keys"}</>]]} />

<Prose>{"The name xLSTM covers more than one design, so check the cell equations, the block, the gates and the model's configuration. The 2024 paper mixes both cells. A name such as xLSTM[7:1] gives the ratio of mLSTM blocks to sLSTM blocks. It does not put both cells into every block. "}<a href="https://arxiv.org/html/2405.04517v2">{"Original paper, with cell and block diagrams"}</a>{"."}</Prose>

<Prose>{"xLSTM-7B, released in March 2025, uses 32 mLSTM blocks and no sLSTM blocks. It has embedding width 4,096 and eight heads with key width 256 and value width 512. The two widths need not be equal. Its forget gate is a sigmoid and its write gate is exponential. Inside each memory, every head has its own layer normalization; our small cell uses RMS normalization instead. The paper reports training on 2.3 trillion tokens with a context of 8,192 tokens. These choices describe this release, not every xLSTM. "}<a href="https://arxiv.org/html/2503.13427v1">{"xLSTM-7B paper"}</a>{", "}<a href="https://huggingface.co/NX-AI/xLSTM-7b/blob/main/config.json">{"released configuration"}</a>{"."}</Prose>

<H3>{"Carry state through the released interface"}</H3>

<Prose>{"Our reader took pixel rows. A released language model takes token numbers from its own tokenizer, but the question is the same: read a first part, keep every layer's state, then read the rest. This function uses the official "}<code>{"xLSTMLarge"}</code>{" interface:"}</Prose>

<CodeBlock language="python" filename="continue_tokens.py" title="Read a token sequence in two parts">{"import torch\n\n@torch.inference_mode()\ndef continue_token_sequence(model, token_ids, split):\n    if token_ids.ndim != 2 or not 0 < split < token_ids.shape[1]:\n        raise ValueError(\"Use a batch-by-time tensor and a nonempty prefix/suffix.\")\n    if not model.config.return_last_states:\n        raise ValueError(\"Construct the model with return_last_states=True.\")\n    model.eval()\n    prefix_logits, state = model(token_ids[:, :split], state=None)\n    prefix_snapshot = {\n        layer: tuple(tensor.clone() for tensor in tensors)\n        for layer, tensors in state.items()\n    }\n    suffix_logits, final_state = model(token_ids[:, split:], state=state)\n    return torch.cat((prefix_logits, suffix_logits), dim=1), prefix_snapshot, final_state"}</CodeBlock>

<Prose>{"It needs a loaded 7B model and a suitable kernel, so no output is shown here. The returned dictionary holds each layer's "}<M>{"C"}</M>{", "}<M>{"n"}</M>{" and "}<M>{"m"}</M>{". The model may overwrite these tensors, so the function copies them first. The function returns one score vector per token. Splitting changes how the tokens are grouped, not their order. A new, unrelated text starts with "}<code>{"state=None"}</code>{". Loading the weights and finding a suitable kernel are separate steps; the digit reader is the example you can run in full. "}<a href="https://github.com/NX-AI/xlstm/blob/main/xlstm/xlstm_large/model.py">{"Official implementation"}</a>{"."}</Prose>

<Prose>{"A later version of the matrix memory replaces the exponential write with a sigmoid. When do the two agree?"}</Prose>

<WriteCurveLab />

<Prose>{"For very negative scores the two weights are almost the same. They separate near 0, where the sigmoid levels off. The sigmoid version updates "}<M>{"C=\\sigma(b)\\,C_{\\text{old}}+\\sigma(a)\\,kv^\\top"}</M>{", reads "}<M>{"C^\\top q/\\sqrt{d_k}"}</M>{", normalizes and applies the output gate. It no longer needs "}<M>{"n"}</M>{" and "}<M>{"m"}</M>{". The normalization removes most differences in overall size, as the last line of the lab shows. For very small signals the tiny constant in the normalization matters. The two versions are not interchangeable in a trained model. "}<a href="https://arxiv.org/html/2503.14376v2">{"Tiled Flash Linear Attention, §§4.1–4.2"}</a>{"."}</Prose>

<H3>{"Count state before claiming it is small"}</H3>

<Prose>{"The state has a fixed size. Reading twice as many tokens does not enlarge it. How large is it? This is one head of the 7B model, with the matrix drawn to scale."}</Prose>

<HeadStateFigure />

<Prose>{"One head stores 256 × 512 numbers in "}<M>{"C"}</M>{", 256 in "}<M>{"n"}</M>{" and one scale. With "}<M>{"L"}</M>{" layers, "}<M>{"H"}</M>{" heads and four bytes per number, the matrices take"}</Prose>

<div className="neural-equation"><MathBlock>{"4\\,L\\,H\\,d_k\\,d_v\\ \\text{bytes}"}</MathBlock></div>

<Prose>{"For the 7B model this is 4 × 32 × 8 × 256 × 512 = 134,217,728 bytes, or 128 MiB for each sequence. Adding "}<M>{"n"}</M>{" and "}<M>{"m"}</M>{" gives about 128.25 MiB. Weights, activations and workspace come on top. So do gradients during training. With many sequences at once, even a fixed state adds up."}</Prose>

<Prose>{"An attention model stores keys and values for every token instead. When is the fixed state smaller? The lab compares 32 layers of each. The attention cache has eight heads of width 128, and both use four bytes per number."}</Prose>

<StateSizeLab />

<Prose>{"With the 7B sizes, the cache overtakes the matrix state after 513 tokens. Other head sizes move that point, so \"constant\" alone says little about which is smaller."}</Prose>

<H3>{"Why chunks and kernels still matter"}</H3>

<Prose>{"Reading a sequence of "}<M>{"T"}</M>{" steps with the recurrence costs about "}<M>{"T\\,d_k\\,d_v"}</M>{" operations per head. The full grid of section 5 costs about "}<M>{"T^2(d_k+d_v)"}</M>{" and may store "}<M>{"T^2"}</M>{" numbers. Chunks of length "}<M>{"b"}</M>{" cost about "}<M>{"T\\,b\\,(d_k+d_v)"}</M>{" for the local grids, plus the reads and writes of the matrix. Longer chunks do not make that last part cheaper. Each head carries "}<M>{"d_k d_v+d_k"}</M>{" numbers and a scale."}</Prose>

<Prose>{"Speed also depends on where the data live and what the hardware does well. One token at a time offers little parallel work. Chunks can use fast matrix products, but many stored boundary states use memory bandwidth. Tiled Flash Linear Attention separates large logical chunks from small hardware tiles, and rescales the sums as it adds them up. Its measured speed-ups belong to its own kernels and hardware. Our programs measure no speed. "}<a href="https://arxiv.org/html/2503.14376v2">{"Algorithm"}</a>{", "}<a href="https://github.com/NX-AI/mlstm_kernels">{"official kernels"}</a>{"."}</Prose>

<Prose>{"Compare like with like. One cached attention step looks at "}<M>{"T"}</M>{" stored keys, while dense attention over a whole sequence grows with "}<M>{"T^2"}</M>{". A fixed state is attractive when producing one token at a time, but projections, feed-forward layers, batching and the cost of starting each kernel still count."}</Prose>

<Prose>{"A scaling-law study compares dense Llama-2-style models with xLSTM over a range of sizes and token budgets, at equal compute. It also fits a formula to the losses and accounts for the cost of longer contexts. Its result favours xLSTM for that recipe and range. It does not cover every transformer, task or way of running a model, and a fitted curve may fail far outside the measured runs. "}<a href="https://arxiv.org/html/2510.02228v2">{"Study and released runs"}</a>{"."}</Prose>

<H2>{"9. Useful applications beyond a text decoder"}</H2>

<Prose>{"The digit reader used image rows as its sequence. Other tasks choose another sequence and another output. In each drawing, look for what counts as one step."}</Prose>

<Prose><strong>{"Image patches."}</strong>{" VisionLSTM cuts an image into patches and scans them in one order, then in the opposite order."}</Prose>

<PatchScanFigure />

<Prose>{"The whole image is available from the start, so looking at later patches is allowed. The outputs of the first and the last patch, outlined in white, are joined and classified. The first version averaged the patches instead, and used a causal one-dimensional convolution where the newer one uses a spatial one. Our eight-row reader does not reproduce VisionLSTM. "}<a href="https://nx-ai.github.io/vision-lstm/">{"Author project"}</a>{", "}<a href="https://github.com/NX-AI/vision-lstm">{"official implementation"}</a>{"."}</Prose>

<Prose><strong>{"Time-series patches."}</strong>{" A forecast must run on into steps that have not happened yet. TiRex scales the observations, joins each patch with marks that say which values are known, and turns both into a token."}</Prose>

<ForecastFigure />

<Prose>{"An observed 0 has the mark 1. An unknown value is also stored as 0, but with the mark 0. The sLSTM state runs on through the unknown patches, and the model returns nine quantiles for each future step. It does not feed its own forecast back in. That treats uncertainty differently from a model that feeds back its middle forecast. Whether the quantiles are well calibrated must be tested for each task. Scale a forecast only with values that are known when it is made. Training hides similar stretches of patches. "}<a href="https://arxiv.org/html/2505.23719v2">{"TiRex §2"}</a>{"."}</Prose>

<Prose><strong>{"Variables instead of time steps."}</strong>{" xLSTM-Mixer first normalizes the history of each variable and makes a simple forecast for each with one shared linear map. It then runs the recurrence down the variables."}</Prose>

<MixerFigure />

<Prose>{"Each row is one variable, after a learned prefix row. The columns are learned features of its first forecast, not moments in time. The second view reverses the columns in every row, including the prefix. It reverses neither time nor the variables. The same layers process both views, a learned map combines them, and the normalization is undone at the end. This is a different method from TiRex's unknown patches. "}<a href="https://arxiv.org/html/2410.16928v3">{"xLSTM-Mixer §§3.1–3.3"}</a>{"."}</Prose>

<Prose><strong>{"Decisions in an episode."}</strong>{" A forecast leaves the world alone; an action changes what comes next. Which information exists before each decision?"}</Prose>

<EpisodeFigure />

<Prose>{"LRAM reads the target return, the sensors and earlier rewards, and then picks the action. Earlier actions are not inputs, and one shared output predicts all parts of the action together, each rounded to one of a few levels. Its reward can only influence later decisions. The state is cleared between independent episodes. Good results on recorded data do not show that a real robot is safe in new situations. "}<a href="https://arxiv.org/html/2410.22391v2">{"LRAM §3.2"}</a>{"."}</Prose>

<Prose>{"Each example changes the sequence, the order of reading, the loss or the output on purpose. None shows that one memory is best for every task."}</Prose>

<H2>{"10. Diagnose the failure at the right level"}</H2>

<Prose>{"When a result looks wrong, find the level of the problem before changing the model's size."}</Prose>

<Table caption="Symptoms and first checks" headings={[<>{"Symptom"}</>, <>{"First check"}</>, <>{"What it tells you"}</>]} rows={[[<>{"Raw and scaled ledgers disagree"}</>, <>{"Are "}<M>{"c"}</M>{" and "}<M>{"n"}</M>{" scaled together? Did both start empty?"}</>, <>{"A storage error, or a different starting state"}</>], [<>{"Matrix reads differ only when the match is small"}</>, <>{"Is the floor scaled to "}<M>{"e^{-m}"}</M>{"?"}</>, <>{"A changed operation that ordinary cases hide"}</>], [<>{"The matrix looks transposed"}</>, <>{"Label the key and value sides and trace one write"}</>, <>{"A naming convention, or a wrong product"}</>], [<>{"Changing a later input changes an earlier output"}</>, <>{"Check the mask and the indexing"}</>, <>{"Future information leaks in"}</>], [<>{"Splitting a sequence changes its answer"}</>, <>{"Is every part of the state passed on, in order?"}</>, <>{"A reset at the boundary"}</>], [<>{"The matrix model is worse than the scalar one"}</>, <>{"Check widths, gradients and both loss curves"}</>, <>{"A poor setup, not a law about architectures"}</>], [<>{"A blank input gets a confident class"}</>, <>{"Look at the biases; test its confidence separately"}</>, <>{"A habit of the model, not evidence"}</>], [<>{"A long input runs, but the answer is missing"}</>, <>{"Test recall at that length, with other items in the way"}</>, <>{"Running is not the same as remembering"}</>]]} />

<Prose>{"A GPU version with lower precision needs its own number checks. No single safe limit fits every model. The programs here train in float32 and check the mechanisms in float64."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">

<H2>{"11. Practice: transfer the mechanism"}</H2>

<Prose>{"Try each problem before opening its hint or solution. Problems 1–5 calculate with a memory. Problems 6–8 reason about models and data. Problems 9–11 ask you to diagnose a system."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A different scalar history"}</H3>

<Prose>{"A buoy estimates the wave height with one scalar memory, starting empty. The readings are 6, 10, 4 and 12 cm, with write weights 8, 4, 2 and 1. Every step keeps half of the old totals. What is the final estimate, and which reading counts most? Which weight for the last reading would give an estimate of 10 cm?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Find the weight of each reading after the last step. The first reading is halved three times."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"The weights that remain are 8 ÷ 8 = 1, 4 ÷ 4 = 1, 2 ÷ 2 = 1 and 1. All four readings count equally, so the estimate is 32 ÷ 4 = 8 cm. For a last weight "}<M>{"w"}</M>{", the estimate is "}<M>{"(20+12w)/(3+w)"}</M>{". Setting it to 10 gives "}<M>{"20+12w=30+10w"}</M>{", so "}<M>{"w=5"}</M>{"."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A normalization prior"}</H3>

<Prose>{"A new sensor has no readings yet. You want its memory to begin at 0.4 and to trust that value as much as two ordinary writes of weight 1. Which "}<M>{"c_0"}</M>{" and "}<M>{"n_0"}</M>{" do you choose? Nothing is forgotten. What does the memory say after two readings of 1? How many such readings does it take until the starting value holds less than 10% of the weight?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The starting value behaves like a write. Its content is value times weight."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"Choose "}<M>{"n_0=2"}</M>{" and "}<M>{"c_0=2\\times0.4=0.8"}</M>{". After two readings of 1, "}<M>{"c=2.8"}</M>{" and "}<M>{"n=4"}</M>{", so the estimate is 0.7. After "}<M>{"k"}</M>{" readings the starting value holds "}<M>{"2/(2+k)"}</M>{" of the weight. That is below 0.1 when "}<M>{"k>18"}</M>{", so it takes 19 readings."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Stabilize a matrix floor"}</H3>

<Prose>{"Two programs read the same one-write memory. The write has key 0.3, value 5 and weight 8, and the query is 0.4. Program A answers 4.8 and program B answers 0.6. Both store numbers divided by 8. Which one is right, and what did the other one forget? For which larger queries do they agree?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compute the raw total, the raw match and the raw floor. Then divide all three by 8."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"The raw total is 8 × 0.3 × 5 × 0.4 = 4.8 and the match is 0.96. The floor of 1 divides, so A is right. B divides 0.6 by a floor that should have been 1/8 = 0.125. B's mistake disappears only when its scaled match, 0.3 times the query, reaches 1. From a query of about 3.33 on, both answer 5."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Correct one stored code"}</H3>

<Prose>{"A delivery robot keeps two door codes in one mLSTM head: 4 under the key [1, 0] and 7 under the key [0, 1], each written with weight 1. The first code changes to 10. The forget gate stays at 1. Which value must be written under [1, 0] with weight 3, so that the query [1, 0] returns 10? Does the other code survive? What does the writer need to know?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The read is a weighted average of everything written under that key."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"The read would be "}<M>{"(4+3v)/(1+3)"}</M>{". It equals 10 when "}<M>{"v=12"}</M>{". The query [0, 1] still returns 7, because the new key does not match it. The written value is not the new code itself: the writer must know the old code and its weight to aim past the target. A very strong write of 10 would come close without that knowledge."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A chunk-normalization trap"}</H3>

<Prose>{"At one step, the old memory contributes a total of 6 with match 3, and the local chunk contributes a total of −2 with match −2. The floor is 1. What is the correct read? What would you get by dividing the two parts separately and adding the results?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Add the totals, and add the matches, before taking the absolute value."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"Together the total is 4 and the match is 1, so the read is 4. Separately, 6 ÷ 3 = 2 and −2 ÷ 2 = −1, which add up to 1. Where you divide is part of the operation."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. What can an early prediction see?"}</H3>

<Prose>{"A speech model gives different scores for the first second of a recording than it gave live, with the same weights and the same state handling. Before the model, the recording program divides the whole clip by its loudest sample. The live program divides by the loudest sample so far. Take the samples 2, 4, 8. What does the model receive in each case? For which recordings do the two agree?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Ask when the number used for dividing becomes known."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"Live, the model receives 2/2, 4/4 and 8/8, so 1, 1, 1. From the recording it receives 0.25, 0.5 and 1. The early inputs of the recording depend on a later sample. The two agree only when the loudest sample comes first. A fixed divisor would remove the difference. The memory cell is not at fault."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Count two different states"}</H3>

<Prose>{"A phone app keeps one mLSTM state for each open chat. The model has 6 layers with 3 heads, key width 40 and value width 100, and uses two bytes per number. How many chats fit in 10,000,000 bytes? An attention model with the same layers and heads keeps keys and values of width 40. After how many tokens does its cache need more memory than one mLSTM state?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"One head stores the matrix, the normalizer and one scale. One cached token stores two vectors per head."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"One head stores 4,000 + 40 + 1 = 4,041 numbers. Eighteen heads store 72,738 numbers, or 145,476 bytes, so 68 chats fit. One cached token takes 6 × 3 × 2 × 40 × 2 = 2,880 bytes. The cache is larger from the 51st token on."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Improve the weak matrix digit model honestly"}</H3>

<Prose>{"Someone says the mLSTM reader is weak only because it has 2,828 parameters, against 4,074 for the sLSTM. Only its query map and its key map depend on the key width. Each has 16 inputs and one bias per output. Which key width brings the two parameter counts closest? Would the two models then be matched in every way?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Count the parameters that one more key coordinate adds to the two maps."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"One more key coordinate adds 2 × 17 = 34 parameters. A key width of 45 gives 2,828 + 37 × 34 = 4,086, twelve more than the sLSTM. A width of 44 gives 4,052, which is 22 fewer. So choose 45. The states are still very different: 45 × 16 + 45 + 1 = 766 stored numbers against 64. Equal parameter counts do not mean equal memories."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Design a memory test instead of a speed claim"}</H3>

<Prose>{"Two imagined models must recall the value stored under a key. With 4 pairs, model A scores 98%, 97% and 97% after 1,000, 10,000 and 100,000 tokens of delay, and model B scores 99%, 80% and 41%. With a short delay and 4, 32 and 256 pairs, model A scores 98%, 71% and 22%, and model B scores 99%, 98% and 97%. What limits each model? Which one would you use to remember a single setting through a long log, and which for a short address book with many entries?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"One test changes only the delay. The other changes only the number of pairs."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"Model A keeps its content for a long time but confuses many pairs: its stored associations interfere. Model B separates many pairs but loses them with time. Use A for one setting in a long log, and B for the address book. Both models could process every input. Only the recall scores show the difference. To build such a test yourself, use random pairs, keep position and frequency from giving the answer away, and add a condition in which a key receives a new value. Even a good recall test does not stand for every long task."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Episode boundaries in a batch and across files"}</H3>

<Prose>{"A trainer packs two robot episodes of 3 and 5 steps into one batch. After step 3 the first episode ends, and the code sets the state of the whole batch to zero. Separately, a 900-step episode was saved in two files because of a size limit, and the loader starts each file with an empty state. What goes wrong in each case, and what should happen instead?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"For each row of the batch, ask whether its past still belongs to the same episode."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"In the batch, the second episode loses its first three steps although it is still running. Clear only the first row of every state tensor: "}<M>{"h"}</M>{", "}<M>{"c"}</M>{", "}<M>{"n"}</M>{" and "}<M>{"m"}</M>{" for an sLSTM. For the split file, the boundary is an accident of storage. The second file must start with the state that the first one ended with. A reset belongs to the end of an episode, not to the end of a file or a batch."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"11. A restored memory"}</H3>

<Prose>{"A service saves an sLSTM channel as "}<M>{"c'=0.6"}</M>{", "}<M>{"n'=1.5"}</M>{" and "}<M>{"m=\\ln 4"}</M>{". A loading error sets "}<M>{"m"}</M>{" to 0. The next step keeps half of the old totals and writes the candidate −1 with weight 2. What is the new estimate with and without the error? Which way does the error push the memory?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Turn the saved numbers back into raw totals first."}</Prose>

</details>
<details><summary>Solution</summary>

<Prose>{"The raw totals are "}<M>{"c=2.4"}</M>{" and "}<M>{"n=6"}</M>{". After the step, "}<M>{"c=1.2-2=-0.8"}</M>{" and "}<M>{"n=3+2=5"}</M>{", so the estimate is −0.16. With the error, "}<M>{"c=0.3-2=-1.7"}</M>{" and "}<M>{"n=0.75+2=2.75"}</M>{", so the estimate is −0.618. The old totals look four times too small, so the newest write counts for 73% of the weight instead of 40%."}</Prose>

</details></div>

</section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources" data-lesson-resource-list="">

<H2>{"12. References and another way to learn"}</H2>

<ul><li><a href="https://colah.github.io/posts/2015-08-Understanding-LSTMs/">{"Olah's illustrated guide to LSTMs"}</a>{" and "}<a href="https://d2l.ai/chapter_recurrent-modern/lstm.html">{"D2L's LSTM chapter"}</a>{". Start here if gates or the two state vectors still feel unfamiliar."}</li><li><a href="https://arxiv.org/html/2405.04517v2">{"Original xLSTM paper, Beck and colleagues"}</a>{". Read the cell equations first, then the vector forms and block diagrams in its appendix. Its benchmark settings belong to that version, not to later releases."}</li><li><a href="https://arxiv.org/html/2503.13427v1">{"xLSTM-7B paper"}</a>{" with the "}<a href="https://huggingface.co/NX-AI/xLSTM-7b/blob/main/config.json">{"released configuration"}</a>{". They show how a released model differs from the family diagrams."}</li><li><a href="https://github.com/NX-AI/xlstm">{"Official xLSTM code"}</a>{" and the "}<a href="https://huggingface.co/NX-AI/xLSTM-7b">{"7B model card"}</a>{". Use these to load a released model; the card also shows a route through the Transformers library. Check the package version and the NXAI Community License first."}</li><li><a href="https://arxiv.org/html/2503.14376v2">{"Tiled Flash Linear Attention"}</a>{" and its "}<a href="https://github.com/NX-AI/mlstm_kernels">{"kernels"}</a>{". Read the recurrence and the chunks first, then the hardware tiles and the sigmoid version."}</li><li><a href="https://www.youtube.com/watch?v=KjvCtslDJv0">{"Maximilian Beck's presentation"}</a>{", "}<a href="https://maxbeck.ai/resources/talks/2026-03-PhD_Defense_Beck_share_selected.pdf">{"slides from 2026"}</a>{" and "}<a href="https://maxbeck.ai/talks/">{"more talks"}</a>{". An author's own explanation of the memories and kernels."}</li><li><a href="https://arxiv.org/html/2510.02228v2">{"xLSTM scaling-law study"}</a>{" and its "}<a href="https://github.com/NX-AI/xlstm_scaling_laws">{"analysis files"}</a>{". Good practice in telling measured runs from fitted curves and from predictions beyond the data."}</li><li><a href="https://nx-ai.github.io/vision-lstm/">{"VisionLSTM"}</a>{", "}<a href="https://arxiv.org/html/2505.23719v2">{"TiRex"}</a>{", "}<a href="https://arxiv.org/html/2410.16928v3">{"xLSTM-Mixer"}</a>{" and "}<a href="https://arxiv.org/html/2410.22391v2">{"LRAM"}</a>{". Look for the sequence, the information available at each step and the output before the benchmark tables."}</li><li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">{"Optical Recognition of Handwritten Digits"}</a>{", by E. Alpaydin and C. Kaynak, UCI, CC BY 4.0. The digits used here."}</li></ul>

<Prose>{"You are ready to move on when you can trace one scalar and one matrix update, explain why the floor must be scaled, and say what a chunk must pass on."}</Prose>

<Prose>{"The next topic is "}<a href="/learn/path/full-curriculum/hyena-long-convolution-models?module=deep-learning-fundamentals">{"Hyena: Long-Convolution Models"}</a>{". It asks how long filters and gates can mix a sequence without all-pairs attention and without this memory cell. For comparison, revisit "}<a href="/learn/path/full-curriculum/rwkv-linear-attention-models?module=deep-learning-fundamentals">{"RWKV and linear-attention models"}</a>{" and "}<a href="/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals">{"state-space models"}</a>{"."}</Prose>

</section>
</div> };

export default lesson;
