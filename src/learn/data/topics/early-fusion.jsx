import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ArrowsFigure, FlipFigure, LogFigure, MeetFigure, OpeningFigure, RateFigure, ResultsFigure, RowsFigure } from '../../components/lesson-labs/early-fusion-reading-flow/EfFigures.jsx';
import { AddLab, AskLab, GrowLab } from '../../components/lesson-labs/early-fusion-reading-flow/EfLabs.jsx';
import { Table } from '../../components/lesson-labs/early-fusion-reading-flow/EfShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/early-fusion/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-when-do-the-two-meet", "1. When do the two meet?"], ["2-when-is-adding-enough", "2. When is adding enough?"], ["3-four-designs-same-weights-same-tuning", "3. Four designs, same weights, same tuning"], ["4-when-scores-grow", "4. When scores grow"], ["5-what-went-wrong-in-training", "5. What went wrong in training"], ["6-what-is-gained-and-what-is-lost", "6. What is gained and what is lost"], ["7-llama-4-and-four-others-from-their-makers-pages", "7. Llama 4 and four others, from their makers’ pages"], ["8-practice", "8. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Early Fusion Multimodality (Llama 4)', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ef-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Rows, queries, keys and softmax, as in Self-Attention & Multi-Head Attention; root mean square normalisation, as in Batch, Layer, Group & RMS Normalization; the pre-norm block, as in Transformer Block Architecture.">Find out where two inputs meet inside a model, which questions need them to meet before the end, why one shared model can become unstable, and what a maker’s words “early fusion” do and do not tell you.</LessonIntro>

<Prose opening="route">Two sittings work well. First: sections 1, 2, 3, 4 and 7, then practice 1 to 4 and 6. Second: sections 5 and 6, then practice 5, 7 and 8.</Prose>
<Prose>A firm keeps an archive of small drawings with short notes. One note says “The bat was repaired.” Something is wrong, but not with the note: a bat for a ball game can be repaired. And not with the drawing: it shows a place outdoors.</Prose>
<OpeningFigure />
<Prose>Only the two together show the mistake. Outdoors, the bat should be an animal, and nobody repairs an animal. A model that checks this archive has to bring note and drawing together somewhere. Must that happen in its first layer, or is the last one early enough?</Prose>

<H2>{"1. When do the two meet?"}</H2>
<Prose>A transformer works on <strong>rows</strong> of numbers. A word becomes a row by looking it up in a table. A drawing becomes rows by cutting it into squares, called patches, and sending the cells of each square through one linear map, as in <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformers</a>. In attention, each row can read other rows. We say that two inputs <strong>meet</strong> in the first layer in which a row of one can read a row of the other. Here are five ways to arrange it. The arrows run from input to answer.</Prose>
<MeetFigure />
<Prose>In <strong>one stream</strong> they meet at once. The second way puts a finished picture encoder in front of a finished language model; how the two are connected is the subject of <a href={topic('vision-language-models-clip-siglip-blip-2', '#7-three-ways-to-connect')}>Vision-Language Models</a>. In a <strong>late join</strong> each input first passes layers of its own. After that, either all rows go on, or one row that has to stand for the whole input. In the last way the inputs never meet: each part gives a score to every answer, and the scores are <strong>added</strong>.</Prose>
<H3>{"Three questions instead of one word"}</H3>
<Prose>Which of these are “early”? Papers disagree. A <a href="https://arxiv.org/abs/1705.09406">survey of 2017</a> calls fusion late when each input has already led to a <em>decision</em>. In its sense only the last way is late. The <a href="https://arxiv.org/abs/2405.09818">Chameleon paper</a> of 2024 calls it late when each input is <em>encoded</em> separately first. In that sense the second way is late too. So ask three questions, and use the words only with their source:</Prose>
<ol><li>In which layer do the two inputs first meet?</li><li>Is there a picture encoder that was trained beforehand?</li><li>Were the shared layers trained on both inputs from the start?</li></ol>
<Prose>When this lesson itself says that inputs <strong>meet early</strong>, it means the first question only: they meet in the first layer. It says nothing about an encoder.</Prose>
<Prose>Llama 4 shows why one word is not enough. On 5 April 2025 <a href="https://ai.meta.com/blog/llama-4-multimodal-intelligence/">Meta wrote</a> two things in the same post. The models come “incorporating early fusion”, with text and picture rows in one model that was trained on both. And the picture encoder was “trained separately in conjunction with a frozen Llama model”; frozen means that the weights of that model did not change. Both can be true: Llama 4 meets early, and its encoder came ready-made. Meta has published no comparison with a late version and no training report that we could find on 24 December 2026. That is why most of the evidence in this lesson comes from other models.</Prose>
<Prose>A last distinction. That rows <em>can</em> read each other in layer 1 does not mean that they do. To meet is a property of the design. To <strong>mix</strong> is what the trained model does, and it must be measured. Section 7 has an example.</Prose>
<FlowCheck prompt="A model reads weather maps and reports. Rows from both enter layer 1 together. The shared layers were taken from a finished text model and then trained further on both. Which of the three questions can you answer?"><Prose>The first: they meet in layer 1. The third: no, the shared layers started from a text model. The second stays open. The text does not say what turns a map into rows. It could be one linear map or a finished encoder.</Prose></FlowCheck>
<Prose>Whether it matters where they meet depends on the question we ask. So look at the questions first.</Prose>

<H2>{"2. When is adding enough?"}</H2>
<Prose>Adding finished scores is the simplest way to join two models. Each can be trained, repaired and replaced alone. When does it work? We put four kinds of question to our archive. Drawings and notes are invented and drawn by a program. Every drawing shows either a place <strong>outdoors</strong> (tree, waves, flower) or a <strong>workshop</strong> (crate, hammer, gear), with one sign in each corner. Every noun can be an animal or a made thing: bat, crane, mouse, seal.</Prose>
<Table caption="Four kinds of question, asked about a drawing outdoors with a tree at the top left" headings={['Kind', 'Note', 'Question', 'Answer', 'What decides it']} rows={[
  ['Same', '“The crane is asleep.”', 'Alive or made?', 'alive', 'the note alone, or the drawing alone: here they always agree'],
  ['Add up', '“A bat.”', 'Which of eight things?', 'bat, animal', 'the note leaves two things, the drawing leaves four; one is in both'],
  ['Flip', '“The bat was repaired.”', 'Does the note fit?', 'does not fit', 'whether claim and place agree'],
  ['Look up', '“Top left corner?”', 'Which sign is there?', 'tree', 'the note says where to look, the drawing what is there'],
]} />
<Prose>For <strong>Same</strong>, any one input is enough. For <strong>Add up</strong>, let the note give 2 points to both kinds of bat and the drawing 1 point to all four animals. The animal bat gets 3 points, everything else 2 or less. Adding is enough, although “bat” is an ambiguous word and the drawing settles its meaning. <strong>An ambiguous word alone does not prove that the inputs must meet inside the model.</strong></Prose>
<Prose>The condition behind this: each input <em>by itself</em> rules out some answers, and exactly one answer survives both. Then adding works. It fails when the meaning of one input depends on the other, as in Flip. It fails when one input says where to look in the other, as in Look up. And it cannot even start when there is no common list of answers to give points to, as in free text.</Prose>
<H3>{"Why adding cannot do Flip"}</H3>
<Prose>Give points for “the note fits”: <em>a</em> if the drawing is outdoors, <em>b</em> for a workshop, <em>c</em> if the note speaks of something alive, <em>d</em> for something made. The model says “fits” when the sum is above zero.</Prose>
<FlipFigure />
<Prose>Add the two “yes” cases: <M>{"a+c"}</M> and <M>{"b+d"}</M> are both above zero, so <M>{"a+b+c+d>0"}</M>. Add the two “no” cases: <M>{"a+d"}</M> and <M>{"b+c"}</M> are both below zero, so <M>{"a+b+c+d<0"}</M>. Both cannot hold. At least one case is wrong, and if all four are equally common, adding gets <strong>at most 3 of 4</strong>. This is arithmetic. It holds for two small tables and for the scores of two huge networks.</Prose>
<Prose><strong>Can you find four scores that get all four cases right?</strong> Start with the question whether a made thing stands in a workshop. Then change the question to whether the note fits.</Prose>
<AddLab />
<Prose>In <a href={topic('multimodal-dataset-alignment-missing-modalities-evaluation', '#5-what-produces-the-score')}>Multimodal Dataset Alignment</a> you met a question of this kind: a fault was a tap whose handle and water differ, and a model that adds two readings stayed near guessing. There the product of the readings was supplied as an extra column. Now we ask which networks can build such a combination themselves.</Prose>
<Prose>One more limit, for <strong>Look up</strong>. The drawing’s part does not know which corner is asked. If it names the commonest sign of the drawing, it is right in 59.3% of all cases. It can do better by preferring certain signs in certain corners. The best we found with a search is 237 of 324, or 73.1%. That is a search, not a proof. For the drawings of our test set the best we found is 111 of 144, or 77.1%.</Prose>
<Program file="add_two_scores.py" />
<Output file="add_two_scores.py output">{`best number of right answers among four cases, two scores added
  Same 4 of 4, for example with scores (-1, -3, 2, 2)
  Flip 3 of 4, for example with scores (-3, -1, -3, 2)
  Add up 8 of 8 with scores 2 and 1

Look up: right answers when the corner is unknown to the drawing's part
  all 81 layouts of one place: commonest sign 192 of 324 (59.3%), best added score found 237 of 324 (73.1%)
  the 36 test layouts: commonest sign 85 of 144 (59.0%), best added score found 111 of 144 (77.1%)`}</Output>
<FlowCheck prompt="A phone shows an alarm if it hears glass break while the camera sees nobody at home. The microphone’s part and the camera’s part each give points. Is adding enough?"><Prose>Yes. Only one of the four cases asks for an alarm: glass breaks and nobody is home. Give 1 point for breaking glass and −2 for none, 1 for an empty home and −2 for somebody at home. The sums are 2, −1, −1 and −4, so only one is above zero. Each input alone can rule the alarm out.</Prose></FlowCheck>

<H2>{"3. Four designs, same weights, same tuning"}</H2>
<Prose>Now we train. The drawing is cut into 16 squares of 4 × 4 cells, and each square becomes one row. The note gives three rows. One row says which kind of question is asked, and one row is read out at the end to give the answer.</Prose>
<RowsFigure />
<Prose>We compare four of the five designs of section 1. The second one, a finished encoder in front of a finished language model, is left out, because we have no finished parts for this little world. Each design is three layers deep. In the two late joins, two layers belong to one input alone and the third reads both. These two are the same network with the same number of weights. The only difference is what is handed over: all rows, or one vector for each input.</Prose>
<Table caption="Four designs with nearly the same number of weights" headings={['Design', 'Layers', 'Width of a row', 'Weights']} rows={[
  ['one stream', '3 shared', '32', '27,570'], ['late join, all rows', '2 for each input, then 1 shared', '24', '27,634'], ['late join, one vector each', '2 for each input, then 1 shared', '24', '27,634'], ['added', '3 for each input, none shared', '22', '27,522'],
]} />
<Prose>With the same number of weights the rows cannot have the same width: a shared layer is paid for once, two separate ones twice. In our networks every row may read every other row in both directions. The language models of section 7 read words from left to right.</Prose>
<H3>{"What is fixed, and what is built in"}</H3>
<Prose>Each network learns all four kinds of question at once, from 7,776 examples of each kind, with the same 1,500 steps, the same examples in the same order and the same two learning rates. The rate is chosen on separate drawings; then a second training with other starting weights follows. The test has 2,016 examples of each kind, with arrangements of signs that never occur in training. They are close relatives, though: for every test arrangement there are six in the training set that differ in only one corner. All settings were written down before we saw a score.</Prose>
<Prose>Some results follow from how we built the questions, whatever the training does:</Prose>
<Table caption="Built in, and left to find out" headings={['Kind', 'Best with one input', 'Best by adding', 'Left to find out']} rows={[
  ['Same', '100%', '100%', 'whether every design learns it'], ['Add up', '50% from the note, 25% from the drawing', '100%', 'whether every design learns it'], ['Flip', '50%', '75%', 'whether the others learn it, also for new pairs of words'], ['Look up', 'about 59%, by always naming the commonest sign of the drawing', '77.1% is the best we found for the test drawings', 'whether one vector is enough, and whether meeting early helps'],
]} />
<Prose>Look up was made so that adding fails, not so that one stream wins. A place has only 81 arrangements of signs, and a vector of 24 numbers has plenty of room to hold which one it is.</Prose>
<H3>{"Simple methods first"}</H3>
<Prose>Before the networks, some methods without one. Logistic regression reads the place, or the sign in a corner, from the drawing. A table then keeps the commonest answer for each combination. We added the last method of the table after the trainings.</Prose>
<Table caption="Right answers in the test without a network, in percent" headings={['Method', 'Same', 'Add up', 'Flip', 'Look up']} rows={[
  ['always the commonest sign of the drawing', '—', '—', '—', '59.0'], ['better single input, by logistic regression', '100', '50.0', '50.7', '48.6'], ['table by whole note and place', '73.1', '93.8', '72.0', '—'], ['table by one word and place', '96.3', '93.8', '94.6', '—'], ['read all corners, then take the one asked for', '—', '—', '—', '91.7'], ['match the six known shapes, then one of the last two methods', '100', '100', '100', '100'],
]} />
<Prose>For Flip, a table with the right two columns is almost enough. With the whole note as its key it fails on new pairs of known words, such as “bat” with “is asleep”, which it has never seen. These methods had help: we chose the columns, and we told them the place and the signs of every training drawing. The last method was told even more: the exact shapes of the six signs. The networks got only the right answers and had to find the rest.</Prose>
<H3>{"What the networks learned"}</H3>
<ResultsFigure />
<Table caption="Right answers in the test in percent, first and second training" headings={['Design', 'Same', 'Add up', 'Flip', 'Loss on Flip', 'Look up']} rows={[
  ['one stream', '100, 100', '99.9, 100', '100, 99.9', '0.001, 0.002', '59.7, 98.9'], ['late join, all rows', '100, 100', '100, 99.9', '99.9, 100', '0.005, 0.005', '56.4, 55.2'], ['late join, one vector', '100, 100', '100, 99.9', '96.7, 99.9', '0.084, 0.005', '55.9, 56.8'], ['added', '100, 100', '100, 99.8', '52.1, 51.0', '0.695, 0.697', '54.7, 54.9'],
]} />
<Prose><strong>Same and Add up:</strong> every design learns them, adding included. If your questions are of this kind, there is no reason to train one large joint model.</Prose>
<Prose><strong>Flip:</strong> adding stays at guessing, as it must. It does not even reach its limit of 75%, because training lowers the loss and not the number of errors. Always answering “one half” has a loss of 0.693, and no pair of added scores does better here. All three designs in which the inputs meet learn Flip, also for new pairs of words. That is a finding, and so is this: <strong>meeting in the last layer was early enough.</strong> One vector was slightly behind in one training and level in the other.</Prose>
<Prose>That small gap also depends on the learning rate. We tried only two, 0.001 and 0.003. One stream and the added design did better with the larger one, both late joins with the smaller one, so every choice lies at an edge of what we tried. A wider search could help any of them. With 0.003, one vector had 99.9% on Flip in its first training, not 96.7%.</Prose>
<H3>{"One training that would have fooled us"}</H3>
<Prose>Look at Look up. On average one stream leads the late join with all rows by 23.5 points. If we draw the test arrangements again and again, 95% of the leads lie between 20.5 and 26.5. That sounds settled. It is not. The lead is 3.3 points in the first training and 43.7 in the second. One of the two trainings suddenly learned to look up; the other stayed near 59%, which is what always naming the commonest sign gives.</Prose>
<Prose>The interval answers only “what if we had other drawings?”. It does not answer “what if we trained again?”. Of all twelve trainings, exactly one learned Look up. With two trainings for each design, that may be an advantage of one stream or luck. <strong>We cannot tell.</strong> Many more trainings for every design would be needed. We had planned 3,000 steps, or 1,500 if a timing check showed that one training would take over five minutes. It did. Whether more steps would help we did not test.</Prose>
<Prose>By the rule we had set beforehand, this interval would have counted as a difference between the designs. We dropped that reading after seeing the two trainings, because the rule had only new drawings in mind and the two trainings disagree so strongly.</Prose>
<Prose>The drawing holds the answer: the simple methods find it in 91.7% and 100% of the cases. Most of our networks did not, in the steps they had. That a design <em>can</em> do something does not mean that training gets there.</Prose>
<Prose><strong>Where do the designs disagree?</strong> Take Flip and compare the added design with the others. Then take Look up. You see answers from the first training of each design. The last two examples of each kind except Same, where no network was ever wrong, were picked because at least one network is wrong there. So do not count errors here.</Prose>
<AskLab />
<Program file="draw_notes.py" />
<Program file="four_designs.py" />
<Program file="match_signs.py" />
<Output file="match_signs.py output">{`corners read rightly: 100.0%
Same     100.0%
Add up   100.0%
Flip     100.0%
Look up  100.0%`}</Output>
<Program file="compare.py" />
<Output file="compare.py output">{`WITHOUT A NETWORK: right answers in percent
                                   Same   Add up     Flip  Look up
note alone                        100.0     50.0     50.4     16.7
drawing alone                      94.1     24.5     50.7     48.6
better single input               100.0     50.0     50.7     48.6
place read from the drawing        94.1     93.8     94.6        -
table: whole note                  73.1     93.8     72.0     91.7
table: one word                    96.3     93.8     94.6     91.7
  table: whole note: known pairs 96.2 / 93.9, new pairs 50.0 / 50.0 (Same / Flip)
  table: one word: known pairs 96.2 / 93.9, new pairs 96.3 / 95.3 (Same / Flip)

NETWORKS: right answers in percent, and the loss on Flip (always saying 1/2 gives 0.693)
design             rate seed     Same   Add up     Flip  Look up    mean  Flip known    new   loss  validation
one_stream        0.001    0    100.0    100.0     99.7     58.9    89.6        99.6   99.8  0.015        89.2
one_stream        0.003    0    100.0     99.9    100.0     59.7    89.9       100.0  100.0  0.001        89.9  chosen
one_stream        0.003    1    100.0    100.0     99.9     98.9    99.7        99.9   99.9  0.002        99.6  chosen
late_all_rows     0.001    0    100.0    100.0     99.9     56.4    89.1        99.9   99.8  0.005        89.2  chosen
late_all_rows     0.001    1    100.0     99.9    100.0     55.2    88.8       100.0   99.9  0.005        88.8  chosen
late_all_rows     0.003    0    100.0    100.0    100.0     54.6    88.6       100.0  100.0  0.000        88.9
late_one_vector   0.001    0    100.0    100.0     96.7     55.9    88.1        99.8   93.7  0.084        88.8  chosen
late_one_vector   0.001    1    100.0     99.9     99.9     56.8    89.1        99.9   99.8  0.005        89.2  chosen
late_one_vector   0.003    0    100.0     99.8     99.9     55.2    88.7        99.9   99.8  0.003        88.6
added             0.001    0    100.0     99.9     51.3     54.3    76.4        50.5   52.2  0.697        76.0
added             0.003    0    100.0    100.0     52.1     54.7    76.7        51.5   52.7  0.695        76.6  chosen
added             0.003    1    100.0     99.8     51.0     54.9    76.4        49.8   52.3  0.697        76.7  chosen

DIFFERENCES at the chosen rates, mean of two seeds, in points; interval over new sets of 36 layouts
keeping all rows, against one vector
  Same       +0.0   from +0.0 to +0.0   seeds +0.0, +0.0
  Add up     +0.0   from -0.1 to +0.1   seeds +0.0, +0.0
  Flip       +1.6   from +0.9 to +2.3   seeds +3.1, +0.1
  Look up    -0.5   from -1.8 to +0.7   seeds +0.5, -1.6
one stream, against late with all rows
  Same       +0.0   from +0.0 to +0.0   seeds +0.0, +0.0
  Add up     -0.0   from -0.2 to +0.1   seeds -0.1, +0.0
  Flip       +0.0   from -0.0 to +0.1   seeds +0.1, -0.0
  Look up   +23.5   from +20.5 to +26.5   seeds +3.3, +43.7
one stream, against late with one vector
  Same       +0.0   from +0.0 to +0.0   seeds +0.0, +0.0
  Add up     +0.0   from -0.1 to +0.1   seeds -0.0, +0.0
  Flip       +1.7   from +1.0 to +2.4   seeds +3.3, +0.0
  Look up   +22.9   from +20.1 to +25.8   seeds +3.8, +42.1
one stream, against added
  Same       +0.0   from +0.0 to +0.0   seeds +0.0, +0.0
  Add up     +0.1   from -0.0 to +0.2   seeds -0.0, +0.2
  Flip      +48.4   from +46.3 to +50.5   seeds +47.9, +48.9
  Look up   +24.5   from +21.4 to +27.6   seeds +5.0, +44.0`}</Output>
<Prose>These numbers belong to small drawings, 27,600 weights and 1,500 steps. They say nothing about which design a large model should have. <a href={topic('interleaved-cross-attention-architectures', '#6-a-complete-small-image-and-question-experiment')}>Another small study on this site</a>, with real digits, does not settle it either: the best of its three models was a plain network without attention and without rows, given the pixels and the question together. Sections 6 and 7 look at large models.</Prose>
<FlowCheck prompt="A colleague trains two designs once each and tests them on a million pictures. The interval of the difference is tiny and does not contain zero. What do they know, and what not?"><Prose>They know that these two trained networks differ on such pictures. They do not know that the designs differ. Another start might turn the order around, and no number of test pictures can show that. Only more trainings can.</Prose></FlowCheck>

<H2>{"4. When scores grow"}</H2>
<Prose>The one stream has a cost that our small networks hide. Large shared models sometimes break during training. To see one way this can happen, follow a single read by hand. A query <M>{"q=(1,1)"}</M> meets two keys: the note row has <M>{"k_1=(1,0)"}</M>, the drawing row <M>{"k_2=(1,1)"}</M>. As in <a href={topic('self-attention-multi-head-attention', '#2-compute-one-complete-attention-head')}>Self-Attention</a>, a score is the product <M>{"q\\cdot k"}</M> divided by <M>{"\\sqrt2"}</M>, the root of the width. Softmax turns the scores into shares.</Prose>
<ArrowsFigure />
<Prose>At first the scores are 0.71 and 1.41, and the drawing row gets 67.0% of the attention. Queries and keys come from two learned maps. Suppose that during training both maps grow to three times their size. Each arrow is three times as long, so every score is <strong>nine</strong> times as large: 6.36 and 12.73. Now the drawing row gets 99.8%.</Prose>
<Prose>Is that bad? The share itself may even be right. The trouble is how the model can still learn. For two rows, the <strong>slope</strong> of a share <M>{"p"}</M> against its own score is <M>{"p(1-p)"}</M>: how much the share moves when the score moves a little.</Prose>
<Table caption="The same read with larger maps. Bars of the drawing above show the shares." headings={['Change', 'Share of the drawing row', 'Slope']} rows={[
  ['none', '67.0%', '0.221'], ['both maps × 2', '94.4%', '0.053'], ['both maps × 3', '99.83%', '0.0017'], ['both maps × 4', '99.999%', '0.000012'], ['only the drawing’s key × 10', 'over 99.999%', '0.0000015'], ['any of these, normalised', '60.2%', '0.240'],
]} />
<Prose>What reaches the map for the keys is this slope multiplied by the size of the query, which has grown too. That softens the picture but does not save it. At × 2 the signal is still about half as strong as at the start; at × 3 it is 43 times weaker. The row hardly learns to look elsewhere. Also, a small change of a large map now moves the scores a lot, so a single step can throw the attention from one row to another.</Prose>
<H3>{"Does the size of the input matter?"}</H3>
<Prose>One might blame an input with larger numbers, say brightness from 0 to 255 beside word rows near 1. In a <a href={topic('transformer-block-architecture', '#2-read-the-wiring-pre-norm-and-post-norm')}>pre-norm block</a> that is not the main cause: each row is divided by its own size before the maps, so its size is gone. What can still grow is the pair of maps <em>after</em> that step, and with it the length of queries and keys.</Prose>
<H3>{"Normalise queries and keys"}</H3>
<Prose>So the repair goes there. Divide each query and each key by its root mean square, <M>{"\\operatorname{rms}(x)=\\sqrt{\\tfrac1d\\sum_i x_i^2}"}</M>, before they are multiplied. This is <strong>query-key normalisation</strong>; papers write QK-norm. By hand: the query (1, 1) has rms 1 and stays. The note key (1, 0) has rms <M>{"\\sqrt{1/2}=0.707"}</M> and becomes (1.41, 0). The drawing key stays. The scores are 1 and 1.41, the shares 39.8% and 60.2%, and they are the same however large the maps become.</Prose>
<Prose>Now a score cannot exceed <M>{"\\sqrt d"}</M> for rows of width <M>{"d"}</M>: 1.41 here, 8 for width 64. This also takes something away. Only the direction of a key counts, no longer its length, so the shares changed from 67.0% to 60.2%. And with a largest score, attention cannot become arbitrarily sharp, unless a learned factor is put behind the normalisation, as many models do.</Prose>
<Prose><strong>How fast does the slope vanish, and what does normalising change?</strong> Let both maps grow. Then return to × 1 and lengthen only the drawing’s key. At last switch the normalisation on and repeat both.</Prose>
<GrowLab />
<Program file="growing_scores.py" />
<Output file="growing_scores.py output">{` maps  drawing key  normalised           scores   share of drawing       slope
   x1           x1          no    0.707,  1.414           66.9762%    2.21e-01
   x1           x1         yes    1.000,  1.414           60.2098%    2.40e-01
   x2           x1          no    2.828,  5.657           94.4193%    5.27e-02
   x2           x1         yes    1.000,  1.414           60.2098%    2.40e-01
   x3           x1          no    6.364, 12.728           99.8280%    1.72e-03
   x3           x1         yes    1.000,  1.414           60.2098%    2.40e-01
   x4           x1          no   11.314, 22.627           99.9988%    1.22e-05
   x4           x1         yes    1.000,  1.414           60.2098%    2.40e-01
   x1          x10          no    0.707, 14.142           99.9999%    1.46e-06
   x1          x10         yes    1.000,  1.414           60.2098%    2.40e-01
largest difference from PyTorch's attention function: 6e-17`}</Output>
<Prose>The last line compares our arithmetic with PyTorch’s functions <code>scaled_dot_product_attention</code> and <code>rms_norm</code>; they agree. Two limits of this section: a flat slope is not a crash, it means “hardly learns here”. And nothing in it needs two inputs. Whether this is what breaks large models of drawings and text is a question for published reports, which is section 5.</Prose>
<FlowCheck prompt="A colleague normalises only the keys, not the queries. The query map grows to five times its size. What happens to the scores?"><Prose>They still grow, five times. The score is a product, so both factors must be held. Normalising one of them removes one of the two ways to grow.</Prose></FlowCheck>

<H2>{"5. What went wrong in training"}</H2>
<Prose><em>Second sitting.</em> A model that reads two inputs in shared layers was trained by Meta’s research group and described in unusual detail: <a href="https://arxiv.org/abs/2405.09818">Chameleon</a> (May 2024). Its pictures come as codes from a fixed list, as in <a href={topic('multimodal-tokenization-visual-audio-video')}>Multimodal Tokenization</a>, and it was trained to predict words and picture codes.</Prose>
<H3>{"What was observed"}</H3>
<Prose>The paper reports that training became unstable above 8 billion weights and 1 trillion tokens, often very late. It also shows a smaller case: their model with 7 billion weights broke down after about 20% of a pass through the data when queries and keys were not normalised. Before the loss moved, the size of the rows had been growing slowly. This is how such a log can look. We <strong>invented</strong> it to practise reading; it is not data from any model.</Prose>
<LogFigure />
<Prose>Whoever watches only the loss sees nothing for ten thousand steps. The largest score climbs all the while. So log it, for every layer.</Prose>
<H3>{"What was changed"}</H3>
<Table caption="Chameleon’s changes, as its paper reports them" headings={['Change', 'What it holds down', 'Used for']} rows={[
  ['queries and keys normalised', 'the scores that go into softmax inside attention', '7B and 34B'],
  ['dropout after attention and after the feed-forward part', 'the growth of rows', '7B; for 34B it was not enough'],
  ['normalising the output of each part instead of its input', 'what each part adds to a row', '34B'],
  ['a small penalty on large output scores (z-loss)', 'the scores that go into softmax at the very end, over the vocabulary', '7B and 34B'],
]} />
<Prose>Softmax stands in two places, and each needs its own remedy. Normalised queries and keys do nothing for the output scores. <a href={topic('mixture-of-experts-transformers-moe', '#5-train-useful-routes-not-just-attractive-load-bars')}>Mixture-of-Experts Transformers</a> explains a penalty of the same form, there on the scores that choose an expert; here it acts on the scores over the vocabulary.</Prose>
<H3>{"What was offered as the reason"}</H3>
<Prose>The authors explain it so: picture codes are harder to predict than words, both share the same weights, and each input gains a little by making its numbers larger. Softmax does not notice a constant that is added to all scores, so nothing stops the growth. One result fits this: with the training on picture <em>output</em> switched off, the same setup did not break down.</Prose>
<Prose>That is an explanation, not a tested cause. The strongest evidence against “two inputs are to blame” comes from a model with <strong>one</strong> input. <a href="https://arxiv.org/abs/2302.05442">ViT-22B</a> (2023) reads pictures only. Near 8 billion weights its training broke down within a few thousand steps. The scores had grown beyond 50,000, nearly all attention went to single rows, and normalised queries and keys stopped it. So two inputs are not needed for this trouble. Whether they make it more likely is open. <a href="https://arxiv.org/abs/2309.14322">Wortsman and others</a> (2023) found that small models show the same growth when their learning rate is high, and that the same remedies help. That makes it possible to study the trouble cheaply.</Prose>
<Prose>And our hand case? It shows a mechanism that could play a part. It does not explain why Chameleon broke down.</Prose>
<FlowCheck prompt="A team trains one model on pictures and text. With queries and keys normalised, the attention scores stay small, and the loss still jumps late. Which place have they not looked at?"><Prose>The scores of the output, which go into the second softmax over the vocabulary. Normalised queries and keys do not limit them. Log the largest output score and the size of the rows as well.</Prose></FlowCheck>

<H2>{"6. What is gained and what is lost"}</H2>
<Prose><em>Second sitting.</em> Suppose training stays stable. Is a model without a picture encoder better? Two studies trained many models from scratch to find out. In both, one design sends the patches through one simple map straight into the shared layers. Shukor and others call it “early-fusion”, Brown and others call it “encoder-free”. The other design has a picture encoder of its own in front. They seem to disagree.</Prose>
<Table caption="Two studies. Right answers to questions about pictures, in percent. The two rows use different tests and must not be compared with each other." headings={['Study', 'With an encoder', 'Without', 'Conditions']} rows={[
  ['Shukor and others, April 2025, version 4', '46.8', '47.6', '1.5 billion weights, 300 billion tokens, then trained on instructions'],
  ['Brown and others, November 2026', '44.4', '39.0', '1.7 billion weights, the same total amount of computing for both'],
]} />
<Prose><a href="https://arxiv.org/abs/2504.07951">Shukor and others</a> trained 457 models of 0.3 to 4 billion weights. They found “no inherent advantage” of the design with an encoder, which they call late fusion, and a small lead for models without an encoder that shrinks as models grow. <a href="https://arxiv.org/abs/2611.17334">Brown and others</a> found the encoder ahead, above all in reading text inside pictures: 38.2 against 25.2. In tasks with text only the two were close, 49.7 and 50.7. Their paper is a preprint, about six weeks old when we read it, and we know of no review of it.</Prose>
<Prose>Brown and others looked for the reason. In the older study the encoder learned at a reduced rate, because that had worked best among the reduced rates its authors tried. The newer study repeated this in its own setup:</Prose>
<RateFigure />
<Prose>At the full rate the encoder leads by 3.8 points. At one hundredth of it, nothing is left. So the learning rate explains <strong>part</strong> of the difference. This comparison was made by the critics, with their data and their models. The studies also differ in captions, in the measure and in how computing was counted.</Prose>
<H3>{"What seems to matter"}</H3>
<ul><li><strong>Weights that only pictures use.</strong> Brown and others moved these weights out of the encoder into the first eight shared layers, where only picture rows pass through them. The result was 45.0, level with the encoder’s 44.4. The two inputs could then meet from the first layer on.</li>
<li><strong>Not a training beforehand.</strong> In their comparison an encoder trained together with everything else, from random weights, did as well as one trained first.</li>
<li><strong>Computing.</strong> Without weights for pictures only, about three times as much was needed for the same result, at every size they tried, from 0.6 to 6.4 billion weights.</li></ul>
<Prose>In this study, then, the label of a design matters less than whether some weights belong to pictures alone. It is one group’s result, for small pictures of 224 pixels during the main training. Neither study shows what happens in models a hundred times as large.</Prose>
<Table caption="What follows from the design itself" headings={['Point', 'One stream', 'Finished parts, joined']} rows={[
  ['Questions like Flip or Look up', 'possible from the first layer on', 'possible after the join, if enough rows are handed over; never by adding scores'],
  ['Start', 'all shared layers are trained on both; no finished text model is reused', 'finished encoder and language model can be reused, only the join is new'],
  ['Exchange a part', 'train again', 'exchange the encoder, train the join again'],
  ['One input is missing', 'must be trained for it', 'added scores can simply leave it out; a joint layer must be trained for it'],
  ['Failure during training', 'costs the whole model', 'costs the join'],
]} />

<H2>{"7. Llama 4 and four others, from their makers’ pages"}</H2>
<Prose>Now put the three questions of section 1 to models whose makers use such words. We read all pages on 24 December 2026. The labels are those of <a href={topic('text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney')}>Text-to-Image Systems</a>: <strong>maker says</strong>, without a check by us; <strong>outsider reports</strong>; <strong>not stated</strong> on the pages we read.</Prose>
<Table caption="Three questions, five models" headings={['Model', 'Meet in the first shared layer?', 'Picture encoder trained beforehand?', 'Shared layers trained on both from the start?', 'Pages read']} rows={[
  ['Llama 4 Scout and Maverick, April 2025', 'Yes, maker says.', 'Yes, maker says: built on MetaCLIP, trained separately beside a frozen Llama model.', 'Maker says: pre-trained jointly on text, pictures and video. From which step on: not stated.', 'launch post, model card, model code'],
  ['Chameleon 7B and 34B, May 2024', 'Yes, maker says.', 'No encoder trained for meaning. A picture tokenizer, trained beforehand to redraw pictures.', 'Yes, maker says.', 'paper'],
  ['NEO 2.2B and 9B, October 2025', 'Yes, maker says.', 'No, maker says.', 'No: built on the finished language models Qwen3-1.7B and Qwen3-8B.', 'paper, version of February 2026'],
  ['Gemma 4 12B, July 2026', 'Yes, maker says: squares of 48 × 48 pixels through one small projection.', 'No, maker says. The other sizes of Gemma 4 have frozen encoders.', 'Maker says “trained from scratch”.', 'technical report'],
  ['Qwen3.5-397B, February 2026', 'Maker says “early fusion training on multimodal tokens”; the layer is not stated.', 'The card names a vision encoder. How it was trained: not stated.', 'Not stated.', 'model card; the maker’s post of 17 February 2026, which says “early text-vision fusion” and nothing on how the encoder was trained'],
]} />
<Prose>Three of the five have no picture encoder trained for meaning. One has it by its maker’s own word, one leaves it open. So <strong>“early fusion” on a model’s page does not say that there is no picture encoder.</strong> For Qwen3.5 the same card says “early fusion training” and “with Vision Encoder”. That could mean Llama 4’s arrangement, with rows of an encoder trained along with words. It could also mean that the encoder was trained in the same run. The card does not decide it.</Prose>
<H3>{"Meeting is not mixing"}</H3>
<Prose>In Gemma 4 12B, picture and text rows can read each other from layer 1. Do they? <a href="https://arxiv.org/abs/2610.24239">Harwath and others</a> (October 2026) put the same picture beside many different texts and watched its rows. Up to layer 12 the rows hardly changed; from there on they did. The first dozen layers seem to work like an encoder that nobody built. In a second model, Inkling-Small, they stayed almost unchanged up to layer 10 and changed only a little after it. That is an outsider’s report about two models. It shows why the first of our three questions does not tell when a model really mixes: the plan meets in layer 1, the trained model mixes later.</Prose>
<H3>{"What is known about Llama 4"}</H3>
<ul><li><strong>Maker says:</strong> pictures and text go in, text and code come out. Both models are mixtures of experts. Pre-training used up to 48 pictures at once. The post reports good results with up to 8 pictures, the <a href="https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md">model card</a> says tested with up to 5.</li>
<li><strong>Maker says, about the training after pre-training:</strong> the biggest challenge with Maverick was to keep a balance between the kinds of input, reasoning and conversation. Meta reports that it removed many easy examples and changed the order and kind of the later training steps.</li>
<li><strong>Two numbers for the training data:</strong> the post speaks of more than 30 trillion tokens for the whole mixture, the card of about 40 trillion for Scout and about 22 trillion for Maverick. We found no page that explains the difference.</li>
<li><strong>Normalised queries and keys:</strong> <a href="https://github.com/meta-llama/llama-models/blob/main/models/llama4/model.py">Meta’s code</a> has a switch for it. A comment in the Transformers library (5.5.4) says that Maverick, the model with 128 experts, does not use it. The settings files of the released models were not opened by us.</li>
<li><strong>Not stated on the pages we read:</strong> how many of the tokens were picture tokens, whether the encoder kept learning in the joint training, whether the model had to predict anything at the places of a picture, any trouble during pre-training, and any comparison with a version that joins later. A search for a technical report by Meta found none.</li></ul>
<Prose>So Llama 4 is a famous example of what its maker calls early fusion, and a poor source of evidence about it. Of the five, Chameleon’s paper teaches most about training. For the comparison of designs, the studies of section 6 teach more than any product page.</Prose>
<Prose><strong>Where this lesson stops.</strong> Every use of a model here ends in an answer in words. Models that also write pictures or sound need another output and another mix of training data; <a href={topic('any-to-any-models-unified-multimodal-generation')}>Any-to-Any Models</a> is about those.</Prose>
<FlowCheck prompt="A maker writes: “Our model fuses modalities early and was trained end to end.” A reviewer concludes that it has no picture encoder. What would you answer?"><Prose>Neither half says so. “Early” may mean that encoder rows enter the first shared layer, as Meta uses it. “End to end” may mean that everything, an encoder included, received gradients in the last phase. Ask the maker what turns a picture into rows and what was trained before.</Prose></FlowCheck>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"8. Practice"}</H2>
<Prose>Work on paper. Tasks 1 to 4 and 6 need the first sitting only.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Three descriptions — warm-up"}</H3>
<Prose>Answer the three questions of section 1 for each model, and say what cannot be decided. (A) “A finished sound encoder with fixed weights feeds a language model, which is then trained on recordings and their transcripts.” (B) “Strips of video and words pass through the same 40 layers from the first training step on. One linear map turns a strip into a row.” (C) “Our assistant is natively multimodal and understands charts.”</Prose>
<details><summary>Hint</summary><Prose>For each question, look for the words that answer it. If you find none, write “not stated”.</Prose></details>
<details><summary>Solution</summary><Prose>(A) The sound rows meet the words in the language model, probably in its first layer, but the text does not name the layer. Encoder trained beforehand: yes. Shared layers trained on both from the start: “a language model, which is then trained” suggests that it was finished first, so probably no; ask. (B) Layer 1; no encoder; yes. (C) Nothing can be decided. “Natively” has no fixed meaning, and understanding charts is a claim about ability, not about design.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Lamp and blind — core"}</H3>
<Prose>One sensor says dark, dim or bright. Another says whether the blind is open or shut. Each gives points, and the lamp goes on when the sum is above zero. Two rules are proposed. Can adding follow each of them in all six cases? Give points, or show which cases stand in the way and how many of the six can be right.</Prose>
<Table caption="When should the lamp be on?" headings={['Light and blind', 'Rule 1', 'Rule 2']} rows={[['dark, open', 'on', 'on'], ['dark, shut', 'on', 'on'], ['dim, open', 'off', 'on'], ['dim, shut', 'on', 'off'], ['bright, open', 'off', 'off'], ['bright, shut', 'off', 'on']]} />
<details><summary>Hint</summary><Prose>Look for two kinds of light and two states of the blind whose four answers form the pattern of Flip.</Prose></details>
<details><summary>Solution</summary><Prose>Rule 1 works, for example with dark 0, dim −2, bright −4, open 1, shut 3. The sums are 1, 3, −1, 1, −3, −1. Many other points work as well. Rule 2 does not. For dim and bright, open and shut change places: on, off, off, on. The two “on” cases together contain each of the four points once, and so do the two “off” cases, so their totals would have to be above and below zero at the same time. At least one of these four is wrong, so at most 5 of 6 are right. Five can be reached, for example with dark −1, dim −3, bright −1, open 4, shut 2. The sums are 3, 1, 1, −1, 3, 1, and only “bright, open” is wrong.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Three rows — core"}</H3>
<Prose>The query is (2, 1). The keys are A = (1, 0), B = (0, 1) and C = (1, 1). Compute the three scores and shares. Then B’s key becomes three times as long. Compute again. At last normalise the query and all keys. What do you get before and after B has grown?</Prose>
<details><summary>Hint</summary><Prose>Divide by √2 in every score. The rms of (2, 1) is √2.5 = 1.581.</Prose></details>
<details><summary>Solution</summary><Prose>Scores 1.41, 0.71 and 2.12; shares 28.4%, 14.0% and 57.6%. With B three times as long its score is 2.12, equal to C: shares 19.8%, 40.1% and 40.1%. B went from last to first place without pointing in a better direction. Normalised, the query is (1.265, 0.632), A = (1.414, 0), B = (0, 1.414) and C stays (1, 1). Scores 1.265, 0.632 and 1.342; shares 38.3%, 20.3% and 41.4%, before and after, because B’s direction did not change.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Read a table of results — core"}</H3>
<Prose>A team answers calls to a repair service from the sound of the voice and from the typed form. All answers are yes or no, and each is right half of the time by guessing. The two designs have the same number of weights and one training each.</Prose>
<Table caption="Right answers in percent" headings={['Question', 'Scores added', 'One stream']} rows={[['Is it urgent? (said and typed)', '98', '96'], ['Does the caller contradict the form?', '51', '88'], ['Is the word marked in the form spoken?', '58', '61']]} />
<Prose>The report says: “Early fusion is better by 13 points on average.” Which difference follows from the task? Which one is a finding? Which would you not call a difference at all? Name the test that is missing before anyone may say “meeting early is what helped”.</Prose>
<details><summary>Hint</summary><Prose>Which row has the form of Flip? And what else distinguishes the two designs besides the layer of the first meeting?</Prose></details>
<details><summary>Solution</summary><Prose>The second row: contradiction is the pattern of Flip, so adding cannot pass 75%, and training usually ends near “always one half”. That adding fails there follows from the task. That one stream reaches 88 is a finding. The gaps of 2 and 3 points come from one training each and may be chance; no order should be drawn from them. The average of 13 depends on which questions were chosen. Two tests are missing: more trainings, and a design in which each input has layers of its own but hands over all its rows. If that design also reaches about 88, not adding was enough, and meeting early was not needed. A table with the form’s answer and the recognised word would be a good simple comparison too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A log from the night — core, section 5"}</H3>
<Prose>One model learns from satellite pictures and reports. Everything ran well for days. This invented log is from last night:</Prose>
<Table caption="An invented log" headings={['Step', 'Loss', 'Largest attention score', 'Learning rate']} rows={[['40,000', '1.92', '14', '0.0002'], ['41,000', '1.91', '15', '0.0002'], ['42,000', '1.95', '55', '0.0006'], ['43,000', '2.60', '310', '0.0006'], ['44,000', '7.10', '2,900', '0.0006']]} />
<Prose>A colleague says: “Pictures and text fight in the shared layers.” Name two other explanations that fit the log. Then name one short run that separates two of the three.</Prose>
<details><summary>Hint</summary><Prose>What changed between step 41,000 and step 42,000?</Prose></details>
<details><summary>Solution</summary><Prose>The learning rate tripled just before the scores began to climb, so a rate that is too high is the first suspect. A second: a bad batch of data arrived at that time, for example empty pictures. The colleague’s explanation fits as well, but nothing in the log points to two inputs. Start again from the state at step 41,000, with the same data and the old rate. If it stays calm, the data alone do not cause the trouble, and the higher rate was needed for it. That does not show that the rate alone would be enough. Another good run: the high rate with text only. If it breaks down as well, two inputs are not needed. A third: the high rate with queries and keys normalised. That tests the remedy, not the cause.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A paragraph from a brochure — core"}</H3>
<Prose>An invented maker writes: “Orla is natively multimodal. Text and picture tokens share one backbone from layer one. In our tests it beats every late-fusion model. An independent lab found that pictures and text begin to interact in layer 9. Training was perfectly stable.” The brochure has no other pages. Give each of the five sentences a label, and write what you would ask.</Prose>
<details><summary>Hint</summary><Prose>Separate three things: who says it, whether it can be checked, and whether it answers one of the three questions.</Prose></details>
<details><summary>Solution</summary><Prose>1: a slogan without a fixed meaning; ask for the three answers. 2: maker says; it answers the first question, not the second. An encoder may still produce the picture tokens. 3: maker says; without names, sizes and tests it cannot be checked. 4: reported by an outsider, but only through the maker; ask for the lab’s own report. It does not contradict sentence 2: meeting in layer 1 and mixing from layer 9 fit together. 5: maker says; ask for the log, the size and what was changed along the way. Not stated at all: whether an encoder was trained beforehand, and whether the shared layers began as a text model.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Settle a dispute — deeper, section 6"}</H3>
<Prose>Two groups study models for sheet music and recordings. Group P finds that a separate encoder for the recordings does not help. Group R finds that it does. P measured the loss on held-out music, R the share of right answers. P’s encoder learned at one twentieth of the usual rate. You may train eight models. Plan them, say what you hold fixed, and write down beforehand which result would convince you of what.</Prose>
<details><summary>Hint</summary><Prose>Two suspects, the rate and the measure. Which of them needs trainings of its own?</Prose></details>
<details><summary>Solution</summary><Prose>The measure needs none: compute both measures for every model. So the trainings go to the rate. One plan: no encoder; encoder at one twentieth; encoder at one fifth; encoder at the full rate; each with two seeds. That makes eight. Fixed: data, number of computing steps or total computing (choose one and say so), size of the shared part, schedule. The model without an encoder gets its own rate chosen with the same care, or you say that it did not. Beforehand: “If the encoder leads on both measures at the full rate and not at one twentieth, the rate explains much of the dispute in our setup. If the lead shows on right answers but not on the loss at the same rate, the measure explains part. If it leads nowhere, R’s result needs another reason, such as its data.” Two seeds are a weak basis; a lead smaller than the distance between seeds settles nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A museum’s archive — main task"}</H3>
<Prose>A museum has 6,000 photographs of tools, each with a card. It owns a good text model and may run ten small trainings. It wants to know: which kind of tool is it; does the card belong to the photograph; and what is written on the label in the lower corner? Choose a design for each question. Say which simple method you try first, what one stream would have to offer, and which result would change your mind.</Prose>
<details><summary>Hint</summary><Prose>Sort the three questions into the kinds of section 2. Then count what 6,000 pairs and ten trainings allow.</Prose></details>
<details><summary>Solution</summary><Prose>There is more than one good answer. The kind of tool: card and photograph each rule kinds out, so adding two scores is a sound start, with the better single input beside it. Does the card belong: this has the form of Flip, so adding is out. Try first a table: read the kind from the photograph, the kind from the card, and compare. If that misses finer mistakes, join late with all rows. The label: it is a matter of reading text in a picture. Cut out the corner in full size and read it with a finished reader; a late join that hands over one vector would be a poor choice. One stream from scratch would give up the text model and learn from only 6,000 pairs, so ten trainings are better spent elsewhere. It would have to offer something the late join with all rows does not. Mind changed: if on held-out tools, split so that one tool stays on one side, the comparison by kind catches few wrong cards and a small joint model catches clearly more, in every one of several trainings.</Prose>
<Prose>Check your answer with three questions. Did each question get a simple method first? Did you say what is built in by the question? Could a result prove you wrong?</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2405.09818">Chameleon</a> (2024), free. Read section 2.3 with its figures after section 5; compare what is shown with what is explained.</li>
<li><a href="https://arxiv.org/abs/2504.07951">Shukor and others, Scaling Laws for Native Multimodal Models</a> (2025) and <a href="https://arxiv.org/abs/2611.17334">Brown and others, Unbundling Multimodal Vision Encoding</a> (2026, preprint), free. Read them as a pair. The first figure of the second shows its three questions.</li>
<li><a href="https://arxiv.org/abs/1705.09406">Baltrušaitis, Ahuja and Morency, Multimodal Machine Learning</a> (2017), free. Section 6.1 has the older meaning of early and late.</li>
<li><a href="https://arxiv.org/abs/2309.14322">Wortsman and others, Small-scale proxies for large-scale Transformer training instabilities</a> (2023), free. For readers who want to study section 4 with real trainings.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://ai.meta.com/blog/llama-4-multimodal-intelligence/">Meta, launch post of Llama 4</a> (5 April 2025), <a href="https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md">model card</a> and <a href="https://github.com/meta-llama/llama-models/blob/main/models/llama4/model.py">model code</a>: all statements about Llama 4.</li>
<li><a href="https://arxiv.org/abs/2405.09818">Chameleon Team</a> (2024), section 2.3: instability, changes and explanation.</li>
<li><a href="https://arxiv.org/abs/2302.05442">Dehghani and others, ViT-22B</a> (2023), section 2 and appendix B: a model of pictures only that broke down.</li>
<li><a href="https://arxiv.org/abs/2504.07951">Shukor and others</a>, version 4 of August 2025: table 4 for 46.8 and 47.6.</li>
<li><a href="https://arxiv.org/abs/2611.17334">Brown and others</a>, preprint of 12 November 2026: table 2 for 44.4 and 39.0, section 5 for weights inside the shared layers, table 22 for the learning rates (1 billion weights, the smaller of its two amounts of training).</li>
<li><a href="https://arxiv.org/abs/2510.14979">NEO</a>, <a href="https://arxiv.org/abs/2607.02770">Gemma 4 report</a>, section 2.3, and <a href="https://huggingface.co/Qwen/Qwen3.5-397B-A17B">Qwen3.5 card</a> and <a href="https://www.alibabacloud.com/blog/602894">post</a>: the table of section 7.</li>
<li><a href="https://arxiv.org/abs/2610.24239">Harwath and others</a> (October 2026), figures 1 and 2: when rows of Gemma 4 12B and Inkling-Small begin to depend on the other input.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now ask three questions about any model that claims early fusion; tell questions that added scores can answer from those they cannot, and prove it for four cases; compare designs with the same weights, the same tuning and simple tables beside them; compute by hand what growing maps do to attention and what normalised queries and keys change; and separate what a report observed from what it offered as the reason.</Prose>
<Prose>Related lessons: <a href={topic('interleaved-cross-attention-architectures', '#6-a-complete-small-image-and-question-experiment')}>Interleaved / Cross-Attention Architectures</a> explains one stream and a separate picture memory. In its experiment with real digits a plain network without attention, given the pixels and the question together, did best. <a href={topic('multimodal-pre-training-vision-encoders-cross-modal-alignment')}>Multimodal Pre-Training</a> shows which positions of a mixed stream carry a loss. <a href={topic('multimodal-dataset-alignment-missing-modalities-evaluation')}>Multimodal Dataset Alignment</a> tests whether a finished model uses both inputs.</Prose>
<Prose>Neighbouring lessons: <a href={topic('vision-language-models-clip-siglip-blip-2')}>Vision-Language Models</a> joins finished parts, <a href={topic('multimodal-llms-gpt-4v-gemini-llava-qwen-vl')}>Multimodal LLMs</a> builds an assistant from them, and <a href={topic('any-to-any-models-unified-multimodal-generation')}>Any-to-Any Models</a> lets one model write several kinds of output.</Prose>
</section>
</div> };
