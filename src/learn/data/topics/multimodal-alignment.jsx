import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ClipFigure, DriftFigure, EvidenceFigure, LeaveOutFigure, PairsFigure, ShuffleFigure, SlideFigure, SplitFigure, StatesFigure } from '../../components/lesson-labs/multimodal-alignment-reading-flow/MmFigures.jsx';
import { SlideLab, TrustLab } from '../../components/lesson-labs/multimodal-alignment-reading-flow/MmLabs.jsx';
import { Table } from '../../components/lesson-labs/multimodal-alignment-reading-flow/MmShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/multimodal-alignment/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-one-score-three-ways-to-earn-it", "1. One score, three ways to earn it"], ["2-are-the-pairs-really-pairs", "2. Are the pairs really pairs?"], ["3-are-the-clocks-in-step", "3. Are the clocks in step?"], ["4-split-by-recording", "4. Split by recording"], ["5-what-produces-the-score", "5. What produces the score?"], ["6-when-an-input-is-missing", "6. When an input is missing"], ["7-when-the-inputs-disagree", "7. When the inputs disagree"], ["8-the-plan-and-what-published-tests-showed", "8. The plan, and what published tests showed"], ["9-practice", "9. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Multimodal Dataset Alignment, Missing Modalities & Evaluation', readTime: '~50 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mma-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Baselines, held-out data and leakage, as in ML Problem Formulation, Baselines & Data Leakage. Logistic regression helps to follow the programs; the lesson says in one sentence what it does.">Find out whether a system that watches and listens really uses both, whether its data belong together, and what it should do when one input is gone or contradicts the other.</LessonIntro>

<Prose opening="route">Two sittings work well. First: sections 1, 2, 5 and 6, without the part marked deeper, then practice 1 and 4. Second: sections 3, 4, 7 and 8, then the other practice tasks.</Prose>
<Prose>A system watches a kitchen tap with a camera and listens to it with a microphone. Is the water running? It is right in 97 of 100 clips. Now somebody unplugs the microphone. If the score stays the same, was the system ever listening? And if the score falls, what did the system hear instead of the sound?</Prose>

<H2>{"1. One score, three ways to earn it"}</H2>
<Prose>One <strong>example</strong> in this lesson is a clip: one place, one stretch of time, everything that was measured there, a question, and the answer.</Prose>
<ClipFigure />
<Prose>The camera sees the handle of the tap. The microphone hears the water. We call each of them an <strong>input</strong>; papers say <strong>modality</strong>. A high score can be earned in three ways: by using both inputs, by using only one of them, or by using neither, because the answer could be guessed. The score alone does not say which.</Prose>
<Prose>To tell them apart we need a world whose truth we know, so we made one with a random generator. There was no camera, and nobody was heard or seen. In our kitchen the handle and the water nearly always agree. When they differ, there is a fault:</Prose>
<StatesFigure />
<Prose>In every clip the camera gives one number, the <strong>picture reading</strong>: 0 for a closed handle or 1 for an open one, plus random noise. The <strong>sound reading</strong> is 0 for a quiet tap or 1 for running water, plus random noise. Each noise is typically about 0.35 in size. In 2% of the clips there is a fault. A real system would compute such numbers from pixels and sound; here we skip that part, because the questions of this lesson come afterwards.</Prose>
<Prose>Since we built this kitchen, some results follow from how we built it, and others we had to find out. The text says which is which. No size transfers to a real kitchen. The tests do.</Prose>
<Prose>Most tables below show <strong>20 draws</strong>: twenty times we made new clips, trained again where a model is trained, and tested on clips it had not seen. The settings were fixed on earlier trial draws. Those had scored the same questions, so we knew roughly what to expect. The numbers below come from new draws.</Prose>
<Prose>The word <strong>alignment</strong> has three meanings in this field. Here it means that the data belong together: right pairs, right times. In <a href={topic('clip-language-supervised-visual-learning')}>CLIP</a> it means that a picture and its text get similar lists of numbers. For chat assistants it means that a model does what people want.</Prose>

<H2>{"2. Are the pairs really pairs?"}</H2>
<Prose>Our kitchen system learned from clips with a written note, collected automatically: whatever text stood near the recording was attached to it. Look at one such note.</Prose>
<PairsFigure />
<Prose>One text for many clips gives three kinds of pairs:</Prose>
<ul><li>a <strong>right pair</strong>: the clip shows what the note says;</li>
<li>a <strong>near pair</strong>: same recording, wrong moment. Before the turn there is no water yet;</li>
<li>a <strong>wrong pair</strong>: the note belongs to something else, for example because two lists were joined in different orders.</li></ul>
<Prose>Wrong pairs in the training data teach the wrong thing. Wrong pairs in the test data are worse: a good answer is counted as a mistake. So how many are there?</Prose>
<H3>{"Check fifty, and say how sure you are"}</H3>
<Prose>Nobody can check a million pairs. Draw 50 at random and look at each. <strong>Before</strong> the count, write down whether a near pair counts as wrong. Here it does not, and near pairs get a count of their own. Suppose that 6 of the 50 are wrong. The share in the sample is 12%. The share in the collection may be lower or higher, and the <strong>Wilson interval</strong> gives a range. With <M>{"n=50"}</M> pairs checked, <M>{"p=0.12"}</M> and <M>{"z=1.96"}</M> for 95%:</Prose>
<Equation>{"\\begin{aligned}\\text{divide by}\\quad&1+\\tfrac{z^2}{n}=1.0768\\\\\\text{centre}\\quad&\\frac{p+\\frac{z^2}{2n}}{1.0768}=\\frac{0.12+0.0384}{1.0768}=0.147\\\\\\text{half-width}\\quad&\\frac{z\\sqrt{\\frac{p(1-p)}{n}+\\frac{z^2}{4n^2}}}{1.0768}=0.091\\end{aligned}"}</Equation>
<Prose>So between 5.6% and 23.8% of the pairs are wrong. That is a wide range, but it answers the question that matters first: this is not a clean collection. Had we found no wrong pair at all in 50, the interval would still reach up to 7.1%. <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a> explains such intervals.</Prose>
<H3>{"Two ways to spoil the sample"}</H3>
<Prose><strong>Checking only suspicious pairs.</strong> It finds many errors, which is useful for cleaning. It says nothing about the share. In our program 38 of the 50 most suspicious pairs are wrong, in a collection where 12% are.</Prose>
<Prose><strong>Counting clips when errors come by recording.</strong> If the notes of a recording are shifted, all its clips are wrong together. Ten clips from each of five recordings are then not fifty pieces of evidence, but five. We repeated the audit 2,000 times. An interval that says 95% should contain the true share about 95 times in 100:</Prose>
<Table caption="How often the interval contained the true share of 12%" headings={['Collection', 'Sample of 50', 'Interval was right']} rows={[
  ['errors scattered', '50 random clips', '96%'],
  ['120 of 1,000 recordings wrong', '10 clips from each of 5 recordings', '36%'],
  ['120 of 1,000 recordings wrong', '1 clip from each of 50 recordings', '97%'],
]} />
<Prose>So <strong>draw recordings and count recordings</strong> when errors come that way. If two people should check the same pairs, <a href={topic('data-annotation-labeling')}>Data Annotation</a> shows how to measure whether they agree.</Prose>
<Program file="audit_pairs.py" />
<FlowCheck prompt="Our kitchen recorded for 50 days, and the clocks are set again every morning. One person checks 50 clips from Monday, another checks one clip from each day. Both find no error and print 0% to 7.1%. For which clips does each interval hold?"><Prose>The first one holds for Monday only. If the clocks were set wrongly on Tuesday, all of Tuesday is wrong, and nobody looked. The second one holds for the whole collection, because every day had its chance to be caught.</Prose></FlowCheck>
<Prose>The pairs may be right and still not match in time. That is the next question.</Prose>

<H2>{"3. Are the clocks in step?"}</H2>
<Prose>The camera and the microphone have their own clocks. Two things can go wrong. A <strong>shift</strong> is constant: the sound is always 0.4 seconds late, because the recording started late. A <strong>drift</strong> grows: one clock runs faster. Both look like faults of the tap, since the handle is already open while the sound is still quiet.</Prose>
<H3>{"Slide one signal along the other"}</H3>
<Prose>Mark the moments at which the camera sees something happen, and the moments at which the microphone hears something happen. Put both on <strong>one common time step</strong> first. A camera with 30 pictures per second and a sound with 16,000 samples per second cannot be compared position by position. With one list of steps for both, slide the sound along the camera, multiply what meets, and add up:</Prose>
<SlideFigure />
<Table caption="The sum for every lag" headings={['Lag in steps', '−4', '−3', '−2', '−1', '0', '1', '2', '3', '4']} rows={[['Sum', '0', '0', '1', '1', '0', '1', '3', '1', '0']]} />
<Prose>The sum is largest at lag 2. In this lesson a <strong>positive lag means that the sound is late</strong>, as in <a href={topic('spatial-audio-3d-sound-processing', '#9-a-direction-from-a-delay')}>Spatial Audio</a>. If a step is 0.1 seconds, the sound is 0.2 seconds late. Others count the other way, among them the television standard named below, so try your program on a pair with a delay that you made yourself.</Prose>
<Prose>The step also limits the answer. With a true delay of 0.30 seconds, steps of 0.5 seconds gave 0.5 in 17 of 20 draws and 0 in 3. Steps of 0.2 seconds gave 0.2 or 0.4. Steps of 0.05 seconds gave 0.30 in all 20 draws. When a sound frame counts as “at” a time is a question of its own, answered in <a href={topic('audio-sampling-spectrograms-speech-data-pipelines', '#10-keep-the-labels-on-their-frames')}>Audio Sampling</a>.</Prose>
<Prose><strong>How late is the sound?</strong> Find the best shift for the single noises. Then change to the steady drip, where the sound is late by the same amount, and look for it again.</Prose>
<SlideLab />
<Prose>With single noises, five events meet at one shift and at most two at any other. With the drip the best shift is wrong: one drop looks like the next, and one missed drop in each signal is enough to move the winner by a whole beat. We tried this 100 times with a longer recording, 20% missed events and a few false ones:</Prose>
<Table caption="True lag found, out of 100 recordings" headings={['Signal', 'Found']} rows={[
  ['irregular events', '100'], ['steady beat', '42'], ['steady beat, only lags up to half a beat allowed', '100'], ['steady beat with one loud clap', '100'],
]} />
<Prose>So search only as far as the recording can physically be off, or give the recording one event that happens once. This is what the clapper board on a film set is for.</Prose>
<H3>{"A drift needs more than one measurement"}</H3>
<Prose>Some cameras are counted as 30 pictures per second but take 30/1.001. After one hour the two clocks are 3,600 × 0.001 = 3.6 seconds apart. One measurement at the start cannot show this. Measure the lag in several places and draw a line through the results:</Prose>
<DriftFigure />
<Prose>The height of the line at the start is the shift and its slope is the drift. Subtract both. If the points do not lie on a line but jump, pieces of the recording are missing, and each part needs its own shift.</Prose>
<H3>{"What a late sound does"}</H3>
<Prose>Here is one hour of our tap <strong>without a single fault</strong>, cut into 3,600 windows of one second. The tap changes about every 20 seconds, 179 times in the hour on average. A window counts as a fault if handle and water differ for most of it.</Prose>
<Table caption="Windows wrongly flagged as faults, 20 simulated hours" headings={['Sound', 'Mean', 'Lowest to highest']} rows={[
  ['in step', '0', '0'], ['0.25 s late', '45', '32 to 58'], ['1 s late', '169', '134 to 196'], ['4 s late', '585', '490 to 670'],
  ['shift of 0.4 s and drift, nothing corrected', '346', '251 to 414'], ['only the starting shift corrected', '290', '201 to 357'], ['shift and drift corrected', '2', '0 to 7'],
]} />
<Prose>The size is built in. Every change of the tap gives a wrong stretch as long as the delay, so the flags are roughly <em>changes × delay in windows</em>, as long as the delay is shorter than one state of the tap. With 1 second that is 179 × 1, close to the 169 we counted. What we had to find out is whether the correction is good enough: after subtracting the line, 0 to 7 windows remain. Correcting only the start leaves most of them.</Prose>
<Prose>How much delay is too much depends on the use. For viewers of television, <a href="https://www.itu.int/rec/R-REC-BT.1359/en">ITU-R BT.1359-1</a> (1998) says that people notice sound that comes 45 milliseconds early or 125 milliseconds late. That is a limit for eyes and ears, not for models. For ours, decide it from the table: how many false faults can you accept?</Prose>
<Program file="align_clocks.py" />

<H2>{"4. Split by recording"}</H2>
<Prose>Clips from one recording share the room, the light and the hum of the refrigerator. If some of them are in the training data and others in the test, a model can recognise the room and remember its usual answer. So put whole recordings on one side, as <a href={topic('image-classification', '#2-split-by-source-not-by-picture')}>Image Classification</a> and <a href={topic('audio-classification-sound-event-detection', '#9-new-rooms-and-training-that-covers-them')}>Audio Classification</a> show for a single input.</Prose>
<SplitFigure />
<Prose>With two inputs there is one more way to leak, at the bottom of the drawing. If the picture of a clip is a training row and the sound of the same clip a test row, the two rows look different, yet they share the moment and the answer. Give every row the name of its recording, and split by that name.</Prose>
<Prose>How much can it matter? We made 40 recordings of 30 windows. One reading is useful but noisy, four readings describe only the room, and in each recording one answer is the usual one. The model copies the answer of the most similar training window.</Prose>
<Table caption="Share of right answers in percent, mean of 20 draws (lowest to highest)" headings={['Data', 'Split by window', 'Commonest answer, by window', 'Split by recording', 'Commonest answer, by recording']} rows={[
  ['room and useful reading', '76.9 (70.0 to 80.3)', '49.4', '54.8 (37.7 to 71.7)', '40.8'], ['useful reading only', '59.5 (53.7 to 64.3)', '49.4', '58.7 (54.0 to 64.7)', '40.8'], ['room not tied to the answer', '59.7 (54.0 to 66.7)', '49.3', '60.5 (51.0 to 65.3)', '50.3'],
]} />
<Prose>The gap in the first row is 22 points on average, and above zero in all 20 draws. Its size varies a lot, from 5 to 41 points. The other two rows show its cause: take away the room readings, or make the room say nothing about the answer, and the average gap is under 1 point. Split by recording, the commonest answer falls to 40.8, because an answer that is common in the training recordings is rarer in those left for the test. This model learned the room.</Prose>
<Program file="split_by_recording.py" />

<H2>{"5. What produces the score?"}</H2>
<Prose>The pairs are right, the clocks agree, the split is fair, and the system scores 97%. Now we ask the opening question: is it using both inputs? There is not one test for this but several, and they answer different questions.</Prose>
<H3>{"Leave an input out and train again"}</H3>
<Prose>First question: <strong>how well can this kind of model do the task without this input?</strong> Remove the input from training and test, train a new model, and compare. We use logistic regression: it gives each reading a weight, adds up, and says yes when the sum is above a border. Always print the <strong>commonest answer</strong> beside it, the score of a system that looks at nothing.</Prose>
<LeaveOutFigure />
<Prose>The first group of bars is surprising if one expects two inputs to be better than one. For “is the water running?” the picture alone is enough for 90.5%, although the camera never sees the water: the handle nearly always gives the answer away. That is built in. Both together reach 97.0%, above the sound alone in 20 of 20 draws, because two noisy readings of nearly the same thing are better than one.</Prose>
<Prose>The third question is of another kind. A fault means that handle and water <em>differ</em>, so neither input can answer alone. Here we made a test set in which half the clips are faults. Each input alone scores 50%, like guessing. Together they reach 86.2%, if the model may compare them: we gave it the product of the two readings as an extra column. Without this column both inputs together give 52% on average, anything from 40% to 66%, because a sum cannot say “different”. With this noise 86% is also the best that any rule can reach.</Prose>
<Prose>Why did we make half of them faults? With the more natural 5%, a system that always says “fine” is right in 95.0% of the clips. Our model scores 96.2%. That sounds nearly the same, so count instead. The model gives every clip a chance of being a fault, and somebody must choose from which chance on it is reported. The usual choice is 50%:</Prose>
<Table caption="1,000 clips with about 50 faults. One model, three cut-offs, mean of 20 draws." headings={['A fault is reported from', 'Faults found', 'False alarms', 'Right answers in percent']} rows={[
  ['a chance of 50%', '19', '7', '96.2'], ['a chance of 20%', '29', '27', '95.2'], ['a chance of 10%', '36', '59', '92.7'], ['never (“always fine”)', '0', '0', '95.0'],
]} />
<Prose>We added the 20% and 10% rows after we had seen the first. With a cut-off of 10% the same model finds about twice as many faults, and its share of right answers falls <em>below</em> the system that looks at nothing. That share counts a missed fault and a false alarm as equally bad. Are they? A flooded kitchen costs more than one look at the tap. So the cut-off follows from what each of the two mistakes costs, and a report names the cut-off and both counts, as in <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a>.</Prose>
<H3>{"Questions that can be guessed"}</H3>
<Prose>There is one more input that is easy to forget: the question. Suppose people wrote questions about our kitchen: is the tap open, is a pan on the stove, is the window shut, is the kettle steaming? People ask about what they see, so for most questions one answer is much commoner. A model that reads <strong>only the question</strong> can learn this.</Prose>
<Table caption="Share of right answers in percent, mean of 20 draws" headings={['Model', 'Test as collected', 'Balanced test: half yes, half no for every question']} rows={[
  ['always yes', '67.3', '50.2'], ['question only', '77.5', '49.8'], ['picture only', '81.8', '77.6'], ['question and picture', '85.5', '73.0'],
]} />
<Prose>The question-only model falls to 50% on the balanced test. That is what balancing means. The other change we found: the model with both inputs was ahead on the collected test, and on the balanced one it is behind the picture alone, in 20 of 20 draws. It had learned the habits of the questions, and they no longer hold.</Prose>
<Prose>This happened to a well-known test, VQA, where people ask questions about photographs. <a href="https://arxiv.org/abs/1612.00837">Goyal and others (2017)</a> report that for questions starting with “Do you see a”, the answer “yes” reached 87% VQA accuracy without looking at the picture. They then collected, for each question, a similar picture with a different answer. A model that reads only the question fell from 48.2% on the old test to 41.4% on the new one, and a model with both inputs from 60.4% to 54.2%. Both had learned from the old questions. The new test is harder to guess, not impossible to guess. <a href={topic('question-answering-reading-comprehension', '#9-what-does-a-score-prove')}>Question Answering</a> has the same test for text.</Prose>
<H3>{"Shuffle an input of the finished model"}</H3>
<Prose>Leaving out needs a new model. Often you want to know something about the model you have: <strong>does this finished model use this input?</strong> Give each clip the sound of another clip and leave the rest as it is. Here are six clips and a rule that says yes when picture plus sound is above 1.</Prose>
<Table caption="Six clips by hand. The sound readings move along by one clip or by two." headings={['Clip', '1', '2', '3', '4', '5', '6', 'Right']} rows={[
  ['water runs', 'yes', 'no', 'yes', 'no', 'yes', 'no', ''], ['picture', '0.9', '0.2', '0.8', '0.1', '1.1', '0.4', ''], ['sound', '1.0', '0.1', '0.7', '0.3', '0.8', '0.0', ''],
  ['sum, real pairs', '1.9', '0.3', '1.5', '0.4', '1.9', '0.4', '6 of 6'], ['sum, moved by one', '0.9', '1.2', '0.9', '0.8', '1.4', '1.2', '2 of 6'], ['sum, moved by two', '1.7', '0.2', '1.8', '0.2', '1.8', '0.7', '6 of 6'],
]} />
<Prose>A rule that looks only at the picture gives the same six answers every time. So if <strong>any</strong> answer changes, the model uses the sound. This is certain for a model that always answers the same input alike, as ours does. Many chat assistants draw their words at random, and their answers change without any shuffle. Ask such a model twice without a shuffle, then once with it, and compare the two rates of change.</Prose>
<Prose>But why is moving by one so much worse than moving by two? Moved by two, each clip gets the sound of a clip with the same handle, and the pair could be real. Moved by one, an open handle meets silence every time. Such pairs hardly exist. Look at our real test clips:</Prose>
<ShuffleFigure />
<Prose>The shuffle makes two new clouds, with an open handle and no sound of water, or the other way round. They lie near the border, where the model was hardly trained. Even the “right answer” is in doubt there: we still count the old one, although handle and sound now tell different stories. So the size of the drop mixes two things:</Prose>
<Table caption="Is the water running? The finished model with both inputs, sound shuffled, mean of 20 draws" headings={['Test pairs', 'Right answers', 'Answers changed']} rows={[
  ['real pairs', '97.0%', '–'], ['sound of any clip', '67.1%', '32.6%'], ['… of these, sound agrees with the handle', '95.4%', '–'], ['… of these, sound contradicts the handle', '38.0%', '–'], ['sound of a clip with the same handle state', '94.7%', '6.2%'],
]} />
<Prose>Half of the shuffled pairs contradict themselves, and nearly the whole drop comes from them. They score below 50%, because this model trusts the sound a little more than the picture and follows the foreign sound. Shuffled only among clips with the same handle, the score falls by 2.3 points instead of 30.0. Which number is right? Both are, for different questions, so <strong>report both</strong>. The large drop says how the model behaves on pairs that hardly exist. The small one may look like “no use”, but 6% of the answers still changed.</Prose>
<H3>{"An order of tests"}</H3>
<Table caption="Four tests, four questions" headings={['Test', 'What it answers', 'What it cannot show']} rows={[
  ['1. Leave out and train again', 'How well can this kind of model do the task without this input?', 'Whether your finished model uses it: a copy of the information may sit in the other input. And another kind of model may do better. Our adding model reached 52% on faults even with both inputs.'],
  ['2. Shuffle, count changed answers', 'Does this model use the input? One changed answer is proof if the model always answers the same input alike. Otherwise compare with asking twice.', 'Whether using it helps. And if no answer changes, the input may still be used: the sum can move without crossing the border.'],
  ['3. Shuffle inside groups that keep pairs possible', 'How much accuracy hangs on the input among realistic pairs?', 'That an input is unused: the groups may already give most of its information.'],
  ['4. Averaging (deeper)', 'Do the right answers depend on the inputs together?', 'Whether each input is used.'],
]} />
<Prose>Start with the first, because it is about the task and compares models that each saw proper data. Never report test 2 alone as “the model needs the sound”.</Prose>
<H3>{"Deeper: the averaging test"}</H3>
<Prose>Does the model <em>combine</em> the inputs, or does it only add up a vote from each? <a href="https://aclanthology.org/2020.emnlp-main.62/">Hessel and Lee (2020)</a> replace the model’s score <M>{"f(v,a)"}</M> for picture <M>{"v"}</M> and sound <M>{"a"}</M> by the best sum of two separate parts:</Prose>
<Equation>{"\\begin{aligned}\\hat f(v_i,a_i)=\\;&\\operatorname{mean}_{j} f(v_i,a_j)\\\\+\\;&\\operatorname{mean}_{j} f(v_j,a_i)\\\\-\\;&\\operatorname{mean}_{j,k} f(v_j,a_k)\\end{aligned}"}</Equation>
<Prose>The first line is the mean score of this picture with every sound, the second that of this sound with every picture. The third, the mean over all pairs, is subtracted because it was counted twice. If the share of right answers stays the same, votes were enough. For water, our model is itself a sum, so nothing changes: 97.0% before and after. That is a check of the program, not a finding. For faults the score falls from 86.2% to 52%, with draws between 38% and 63%. In the paper’s trials the best joint model lost almost nothing on six of seven tasks. The seventh, about pictures in tweets and their texts, did lose. A separate check on a balanced version of VQA, built so that one input alone should not be enough, fell from 70.3% to 40.5%. As with every shuffle, the test uses pairs that may not exist.</Prose>
<Program file="what_produces_the_score.py" />
<FlowCheck prompt="A finished system names birds from a photo and a song. You shuffle the songs among all examples, and not one answer changes. A colleague says: “So it ignores the songs, and songs are useless for this task.” Is either half shown?"><Prose>No. The songs may move the scores a little without changing an answer; print the scores to find out. And even a system that does ignore the songs says nothing about the task. A new system that learned to listen might do better, for example with birds hidden in leaves. For that question, train with and without the songs.</Prose></FlowCheck>

<H2>{"6. When an input is missing"}</H2>
<Prose>Back to the unplugged microphone. The model still wants a number for the sound. <strong>What stands in its place?</strong> The tempting answer is 0. But look at our coding: 0 is the reading of a quiet tap. Writing 0 does not say “I heard nothing”. It says “I heard that there is no water”.</Prose>
<Table caption="Is the water running? No sound arrived. Share of right answers in percent, 20 draws" headings={['In place of the sound', 'Mean', 'Lowest to highest']} rows={[
  ['(sound present, for comparison)', '96.8', '95.8 to 97.7'], ['0', '62.3', '56.4 to 69.8'], ['0.25', '80.5', '75.5 to 85.1'], ['0.5', '90.9', '89.1 to 93.3'], ['0.75', '81.1', '74.0 to 85.0'], ['1', '62.5', '56.7 to 69.0'], ['mean of the training sounds', '90.9', '89.2 to 93.2'], ['the sound of another clip', '66.0', '62.6 to 68.9'],
  ['a second model, trained on pictures only', '90.9', '88.8 to 93.2'], ['one model, trained with missing sounds and a flag', '90.9', '88.8 to 93.1'], ['always the commonest answer', '50.0', '47.8 to 52.8'],
]} />
<Prose>Four rows stand at 90.9, and that is built in. Without the sound, the value 0.5, the training mean, the second model and the model with a flag all come down to one border on the picture reading, and nearly the same one. Their answers differ on average in fewer than 1 of 100 clips.</Prose>
<Prose>With 0 the system notices running water in only 25% of the clips in which it runs. The value 1 is just as bad in the other direction. That 0 misleads follows from the coding; how much it costs, we had to measure. The harm does not come from zero as such, but from a value that means something. A value in the middle does as well as a model that never had a microphone, for a simple model like ours. For a larger model nobody can promise which value is neutral.</Prose>
<Prose>The safer ways say openly that something is missing. The <strong>flag</strong> is an extra input: 1 if no sound arrived. Half of the training clips lose their sound at random, so the model learns to answer in both situations. It also gets a 0 in the place of the sound. Here that does no harm, because it was trained with it and the flag tells the two kinds of 0 apart. With sound present it scores 96.9%, so here the training cost nothing. But a flag only covers the kind of loss seen in training. If microphones in real life fail mostly when a pan boils over, train and test with that.</Prose>
<Prose>Published models suffer too. <a href="https://arxiv.org/abs/2204.05454">Ma and others (2022)</a> tested one transformer on photos of dishes with texts (UPMC Food-101). It had learned from complete pairs. With all texts it was right in 91.9% of cases, with only 30% of the texts present in 65.9%. A model that had only ever seen the photos reached 71.5%. The spare input had become a weakness.</Prose>
<H3>{"Missing, late or broken"}</H3>
<Prose>All this assumes that the system knows that the sound is missing. Check before the model runs:</Prose>
<CodeBlock language="python" filename="from missing_and_conflict.py">{`def state_of(samples, expected, age_seconds, oldest=1.0):
    """What arrived? 'fine', 'missing', 'late' or 'broken'. Decide this before any model runs."""
    if samples is None:
        return "missing"
    try:
        x = np.asarray(samples, dtype=float)
    except (TypeError, ValueError):
        return "broken"
    if x.size == 0:
        return "missing"
    if x.ndim != 1 or len(x) != expected or not np.isfinite(x).all() or x.min() == x.max():
        return "broken"  # wrong length, not a number, or one value repeated
    if isinstance(age_seconds, bool) or not isinstance(age_seconds, (int, float, np.integer, np.floating)) or not isfinite(age_seconds):
        return "broken"
    return "fine" if 0 <= age_seconds <= oldest else "late"`}</CodeBlock>
<Prose>A row of identical values counts as broken, because a real microphone in a quiet room still has a little noise. The function cannot notice a microphone that hangs in the wrong kitchen; only the checks of sections 2 and 3 can. Then decide for every case what the person reads and what the system does:</Prose>
<Table caption="One message and one action for each case" headings={['Case', 'What the person reads', 'What the system does']} rows={[
  ['missing', '“No sound arrived. From the picture alone: the tap is open.”', 'uses the picture model and says that it cannot check for faults'],
  ['late', '“The sound is 4 seconds old. No comparison for this moment.”', 'treats the sound as missing; checks the clocks again'],
  ['broken', '“The microphone sends the same value all the time. Please check it.”', 'uses the picture model, sends one repair notice, not one per clip'],
  ['conflict', '“The handle looks open, but no water is heard. Please look.”', 'gives no answer of its own; next section'],
]} />
<Prose>Note what the first line does not say. The picture model knows about the handle. Whether water runs it can only infer, and a fault it can never see. A system that keeps reporting “no faults” with a dead microphone is wrong in the most dangerous way. So report the score for each situation, with the sound and without it, and the number of clips in each.</Prose>

<H2>{"7. When the inputs disagree"}</H2>
<Prose>Both inputs have arrived in time. The picture reading is 0.8, rather open. The sound reading is 0.1, rather quiet. Is the water running?</Prose>
<Prose>Assume first that there are no faults, so handle and water agree and only the noise is to blame. Then each reading gives some <strong>evidence</strong>: how much better does 1 explain it than 0? For a reading <M>{"r"}</M> with random noise of typical size <M>{"s"}</M> (its standard deviation, bell-shaped) the evidence is</Prose>
<Equation>{"\\ln\\frac{\\text{chance of } r \\text{ if the truth is 1}}{\\text{chance of } r \\text{ if the truth is 0}}=\\frac{r-0.5}{s^2}."}</Equation>
<Prose>Above 0.5 it speaks for running water, below 0.5 against. A small <M>{"s"}</M> makes it strong. With <M>{"s=0.35"}</M> for both, <M>{"s^2=0.1225"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\text{picture:}\\quad&(0.8-0.5)/0.1225=+2.45\\\\\\text{sound:}\\quad&(0.1-0.5)/0.1225=-3.27\\\\\\text{sum:}\\quad&-0.82\\\\\\text{chance of water:}\\quad&\\frac{1}{1+e^{0.82}}=0.31\\end{aligned}"}</Equation>
<Prose>Adding is right as long as the two noises have nothing to do with each other. A power cut stops both at once. Both read 0, the sum is −8.16, and the system is almost certain that no water runs, though it knows nothing.</Prose>
<Prose>Now switch off the light. The camera gets noisier, say <M>{"s=1"}</M>, and its evidence shrinks to 0.3. The same two readings now give 5%:</Prose>
<EvidenceFigure />
<Prose>So “which input do we trust?” has no fixed answer. It depends on the condition, and it can be measured. For every condition a person checks 50 clips. The average squared distance between reading and truth estimates <M>{"s^2"}</M>. We did this in four conditions, again without faults:</Prose>
<Table caption="Is the water running? Share of right answers in percent, mean of 20 draws with 1,000 clips each" headings={['Condition', 'Commonest', 'Picture alone', 'Sound alone', 'The single input that looked better in 50 checked clips', 'Both, same trust everywhere', 'Both, trust from 50 checked clips']} rows={[
  ['light, quiet', '50.3', '92.4', '92.3', '92.3', '97.9', '97.8'], ['dark, quiet', '49.6', '69.4', '92.4', '92.4', '83.0', '93.4'], ['light, fan running', '49.7', '92.4', '69.4', '92.4', '83.1', '93.4'], ['dark, fan running', '49.8', '69.1', '68.6', '68.8', '75.9', '75.8'],
]} />
<Prose>The scores of one input alone are built in: they follow from the noise. The joint scores are the interesting part. In the dark, using both with the old trust is worse than the sound alone: 83.0% against 92.4%. Two inputs are not automatically better than one. With trust from checked clips the joint answer beats the fixed one by 10 points, in 20 of 20 draws in the dark and 20 of 20 beside the fan.</Prose>
<Prose>Where do these 10 points come from? The same 50 clips also show which input is less noisy. Using only that one gives 92.4% in both conditions. So about 9 of the 10 points come from <strong>knowing which input to believe</strong>, and only 1 from weighing both; weighing was ahead in 19 of 20 draws in the dark and in 18 beside the fan. Its strength is that it is good in all four conditions. Where both inputs are equally noisy, a single one gives away 5 to 7 points, and equal trust was already right.</Prose>
<Prose>See also what one number would hide. If 85 of 100 clips are light and quiet and 5 come from each other condition, the fixed rule scores 95.3% overall. In the dark it is 83.0%. <strong>Report every condition and every group on its own</strong>, with the number of clips and the commonest answer.</Prose>
<H3>{"Perhaps the disagreement is the news"}</H3>
<Prose>So far a conflict was only noise. But an open handle without water is exactly what a fault looks like. If we know that 2% of the clips have a fault, we can weigh all four states instead of two. For picture 0.8 and sound 0.1 in good conditions:</Prose>
<Table caption="Chance of each state, picture 0.8, sound 0.1" headings={['State', 'water runs', 'no water']} rows={[['handle open', '26%', '14% (fault)'], ['handle closed', '0.05% (fault)', '60%']]} />
<Prose>A fault has a chance of 14%, seven times its usual 2%. The table is the full rule; the sum of evidence above is a shortcut for the case that handle and water always agree. Do not smooth a conflict away: show it.</Prose>
<Prose><strong>Which input is trusted, and when does the system ask?</strong> The system answers only when it is at least 90% sure. Start with the light on and set the readings against each other. Then change light and fan. At last set both readings to 0.5.</Prose>
<TrustLab />
<Prose>Two things to notice. When the light goes off, the system may become <em>more</em> certain, because the reading that objected now counts less. And with 0.5 and 0.5 the evidence is 0: that is a chance of 50%, not an answer.</Prose>
<H3>{"When to ask a person"}</H3>
<Prose>Asking is only useful if the person has time to answer. With the 90% rule our system passes on 7% of the clips in good conditions, but 79% in the dark beside a running fan. No person can look at that many. So plan the number first: how many clips can one person check in an hour? If more come, repair the condition, for example with a lamp, or widen the window of time, instead of sending more questions. And test the rule on the clips it answers itself: there it should be right at least 90% of the time. Ours was right in 99.4% in good conditions and in 94.7% in the worst; the lowest single draw had 88.8%. Such sureness can be measured, see <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a>.</Prose>
<Program file="missing_and_conflict.py" />

<H2>{"8. The plan, and what published tests showed"}</H2>
<Prose>Write the plan before the first score, so that a good number cannot choose the test. Here it is for our kitchen. The last practice task asks you for your own.</Prose>
<Table caption="An evaluation plan on one page" headings={['Question', 'The kitchen']} limit={20} rows={[
  ['What is one example, and what is asked?', 'one kitchen, two seconds, picture and sound; is the water running, is there a fault'],
  ['Are the pairs right?', '50 recordings drawn at random, one clip each; near pairs counted separately; interval printed'],
  ['Are the times right?', 'lag measured in every sixth minute; line subtracted; at most 0.1 s left'],
  ['What stays apart?', 'whole kitchens; the final test is opened once'],
  ['Which simple scores stand beside ours?', 'commonest answer, question only, picture only, sound only'],
  ['Does the model use each input?', 'changed answers after a shuffle; drop among all clips and among clips with the same handle'],
  ['What if an input is missing, late or broken?', 'each tested on purpose; message and action written down'],
  ['What if they disagree?', 'trust from 50 checked clips per condition; below 90% ask, at most 20 clips an hour'],
  ['How is it reported?', 'each condition and each group on its own, with counts and ranges'],
  ['What would change our mind?', 'both inputs less than 1 point ahead of the best single one: remove the microphone'],
]} />
<Prose>The last line is about more than money. A microphone in a kitchen also hears people. If it adds nothing, it should go. If it stays, those who live there must know and agree, and sound that is no longer needed should be deleted.</Prose>
<H3>{"Published cases, with their dates"}</H3>
<Prose>Each of these is about the models and data named, at that time. We read the papers on 24 December 2026.</Prose>
<ul><li><strong>Pairs.</strong> The makers of <a href="https://arxiv.org/abs/1906.03327">HowTo100M</a> (2019), clips from teaching videos with the words spoken in them, looked at 400 of their own pairs, drawn at random. In 51% at least one thing or action that was mentioned could be seen. They trained on it all the same, with success. Noisy pairs may be good enough to learn from, but not to test with.</li>
<li><strong>Guessing.</strong> MMMU is a set of exam questions with pictures. <a href="https://arxiv.org/abs/2403.20330">Chen and others (2024)</a> gave them to Gemini Pro without the pictures: 42.9% right, where random choice gives 22.1%. Two causes are possible: the picture is not needed, or the question was in the training data. This score cannot tell them apart.</li>
<li><strong>A repaired test.</strong> <a href="https://arxiv.org/abs/2409.02813">MMMU-Pro</a> (2024) drops questions that at least three of four text-only models could answer, and offers up to ten answers. It has 1,730 questions, under the Apache 2.0 licence. Its page logs later corrections, so name the version you used.</li>
<li><strong>Conflict.</strong> <a href="https://arxiv.org/abs/2503.02199">Deng and others (2025)</a> gave ten models a picture together with a text that fits, contradicts it or has nothing to do with it. Often the models believed a contradicting text. Qwen2-VL-7B followed it in 29.2% of the cases without an instruction, and still in 27.0% when told to look at the picture. The cases are questions where picture alone and text alone had led it to different answers, and where it then gave one of these two. Test a conflict; do not trust an instruction.</li></ul>
<Prose>A licence belongs to each part of a data set. The answers and questions of VQA are under <a href="https://visualqa.org/terms.html">CC BY 4.0</a>; that page gives no terms for the photographs. Ask about pictures, sounds and texts separately.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"9. Practice"}</H2>
<Prose>Work with paper first. For the last task you may use the programs.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Forty product photos — warm-up"}</H3>
<Prose>You draw 40 products at random from a shop and compare photo and description. 4 are wrong. 3 more show the right product in another colour. The rule written down before says: another colour is near, not wrong. Compute the interval for the share of wrong pairs. The shop says that 3% are wrong. Does this fit? You then learn that the 4 wrong ones all come from the same supplier. What do you do next?</Prose>
<details><summary>Hint</summary><Prose>With 40 pairs, z²/n is 3.8416/40 = 0.0960.</Prose></details>
<details><summary>Solution</summary><Prose>p = 0.10. Divide by 1.0960. Centre: (0.10 + 0.0480)/1.0960 = 0.135. Half-width: 1.96 × √(0.09/40 + 3.8416/6,400)/1.0960 = 0.095. The interval runs from 4.0% to 23.1%, so 3% does not fit well: it lies just outside. Report the near pairs beside it: 3 of 40. If errors come by supplier, the 40 products are not 40 independent pieces of evidence. Draw suppliers at random, check a few products of each, and count suppliers with errors. For repair, look at all products of the supplier you found.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A dashboard camera — core"}</H3>
<Prose>A car records with a camera and a separate microphone. By sliding you find that the sound is 0.2 seconds late at minute 5 and 1.1 seconds late at minute 35. How fast does it drift, how large is the shift at the start, and how late is the sound at minute 60? A colleague corrects everything by 0.2 seconds. What remains at minute 60? Which third measurement would you take, and why?</Prose>
<details><summary>Hint</summary><Prose>Two points give a line. Divide the change in lag by the minutes between them.</Prose></details>
<details><summary>Solution</summary><Prose>0.9 seconds in 30 minutes is 0.03 seconds per minute. At the start: 0.2 − 5 × 0.03 = 0.05 seconds. At minute 60: 0.05 + 60 × 0.03 = 1.85 seconds. After the colleague’s correction 1.65 seconds remain. Two points always lie on a line, so they cannot show a jump. A third one, for example near minute 60 or minute 20, can: if it is far from 1.85 or 0.65, part of the recording is missing or the clock speed changed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Where does the line go? — core"}</H3>
<Prose>Twelve lecturers gave five lectures each. Every clip has one slide and ten seconds of speech; the question is which topic is taught. The same slides often return in several lectures of one person. The system is meant for lecturers it has never heard. A student splits the clips at random and stores slides and speech as separate rows. Name every leak. Then say how you would split, and what the test can and cannot show.</Prose>
<details><summary>Hint</summary><Prose>Ask of each thing that two rows can share: the clip, the slide, the lecture, the person.</Prose></details>
<details><summary>Solution</summary><Prose>Leaks: the slide of a clip in training and its speech in the test; neighbouring clips of one lecture; the same slide in another lecture; the voice and habits of the person. Keep each clip as one row or give both rows the same name, and split by lecturer, for example eight for training, two for choices and two for the final test. Check afterwards that no slide appears on both sides; lecturers may share slides too. With two test lecturers the result says little about lecturers in general. Rotating the groups, so that each lecturer is tested once, uses the data better. If the system were meant for new lectures by the same twelve people, splitting by lecture would be right.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Read five scores — core"}</H3>
<Prose>A system watches and listens to machines and says which of two states they are in. Both states are equally common.</Prose>
<Table caption="Share of right answers in percent" headings={['Test', 'Score']} rows={[['both inputs', '90'], ['trained again without sound', '89'], ['trained again without picture', '62'], ['finished system, picture shuffled', '55'], ['finished system, sound shuffled', '71']]} />
<Prose>A report says: “The sound is important, since the score falls by 19 points without it.” Correct the sentence. Would you remove the microphone? Which result would you still ask for?</Prose>
<details><summary>Hint</summary><Prose>Which two rows speak about the sound, and which question does each answer?</Prose></details>
<details><summary>Solution</summary><Prose>The 19 points come from the shuffle: the finished system uses the sound, and foreign sounds mislead it. Without any sound, a system trained for it loses only 1 point. A correct sentence: “The finished system relies on the sound, but the task can be done almost as well from the picture.” Sound alone gives 62, above the 50 of guessing, so it carries some information, most of which the picture has too. Removing the microphone is a good choice if the 1 point is no more than the spread between draws and the camera is reliable. Keeping it can be right as well, if it helps when the picture is dark. So ask for the scores by condition, the spread, and the shuffle inside groups with the same machine state as seen in the picture.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Car or lorry — core"}</H3>
<Prose>A gate reads 0 for a car and 1 for a lorry, with a camera and a weight sensor in the ground. The camera says 0.9, with noise 0.5. The sensor says 0.2, with noise 0.3. Cars and lorries are equally common, and the errors are independent. How likely is a lorry? In fog the noise of the camera is 0.8. How likely is it now? The gate acts alone when it is 90% sure. What does it do in each case? Section 7 named one worry: a system can become surer when it sees worse. Name another worry about this gate, one that section 7 does not mention, and a test for it.</Prose>
<details><summary>Hint</summary><Prose>Evidence is (reading − 0.5) divided by the squared noise.</Prose></details>
<details><summary>Solution</summary><Prose>Clear: 0.4/0.25 = +1.60 and −0.3/0.09 = −3.33, sum −1.73, chance of a lorry 15%. The gate asks. Fog: 0.4/0.64 = +0.63, sum −2.71, chance 6%. The gate decides “car” on its own. The other worry: every answer is fair that names something the calculation takes for granted and a way to find out. Four examples. A lorry with only one axle on the plate, or two vehicles in one picture, is described by no noise value; drive a known lorry over the plate in several ways. Cars and lorries may not be equally common at night; count them for a week. Letting a lorry onto a weak bridge may cost far more than stopping a car, so 90% should not hold for both; write down both costs. The noise in fog may come from very few vehicles; ask how many, and give its range. One test helps with many of these: count how often camera and sensor disagree, by weather. If it is more often than the noise predicts, noise is not the only cause.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Your own plan — main task"}</H3>
<Prose>Choose a system with two inputs that you use or would like to build. Fill in the ten lines of section 8 for it. Include a message for a missing, a late, a broken and a contradicting input, and the largest number of questions a person gets per hour. Then make two small lists of numbers for it, as our kitchen does, and compute at least two of the simple scores.</Prose>
<details><summary>Hint</summary><Prose>Begin with the last line, “what would change our mind?”. It tells you which comparison you need.</Prose></details>
<details><summary>Solution</summary><Prose>There is no single right plan. One example: product search by photo and text. One example is a photo, a description and the product meant. Pairs: 50 suppliers, one product each. Times: does the description belong to the current version of the product? Compare the dates. Apart: whole suppliers. Simple scores: the most popular product, text only, photo only. Shuffle descriptions among all products and among products of one kind. Missing photo: “We search by your text only.” Late: a price or picture older than a day is marked as old. Broken: “This picture cannot be opened.” Conflict: “Your photo shows a boot, your text says sandal. Which do you mean?” The customer is the person who decides, so ask once per search. Report by kind of product, by language of the text and for photos taken in poor light. Mind changed: if photos add less than 1 point for customers who type a full description, do not ask them for a photo.</Prose>
<Prose>Check your plan with four questions. Could a system that looks at nothing get a good score in it? Does every number have a simple score beside it? Can the same source stand on both sides? Does somebody notice, on the same day, that an input has stopped?</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1612.00837">Goyal and others, Making the V in VQA Matter</a> (2017), free. The introduction and figure 1 show better than any formula how a test can be guessed. Read it after section 5.</li>
<li><a href="https://arxiv.org/abs/1705.09406">Baltrušaitis, Ahuja and Morency, Multimodal Machine Learning: A Survey and Taxonomy</a> (2017), free. Sorts the field into five problems; “alignment” and “fusion” belong to this lesson.</li>
<li><a href="https://arxiv.org/abs/2209.03430">Liang, Zadeh and Morency, Foundations and Trends in Multimodal Machine Learning</a> (2022), free. Longer. Look for what it says about inputs that repeat, add to or change each other.</li>
<li><a href="https://arxiv.org/abs/1803.09010">Gebru and others, Datasheets for Datasets</a>, free. Questions to answer about any data set, among them what is missing and how the data were split.</li>
<li><a href="https://scikit-learn.org/stable/modules/permutation_importance.html">scikit-learn on permutation importance</a>: the shuffle as a library function, with a warning about inputs that repeat each other.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1612.00837">Goyal and others (2017)</a>: guessable questions; table 1 for the scores on the old and the balanced test. The 41.4% and 54.2% are for models trained on the old data.</li>
<li><a href="https://aclanthology.org/2020.emnlp-main.62/">Hessel and Lee (2020)</a>: the averaging test, there called EMAP. Table 4 has the seven tasks, table 2 the separate check on VQA 2.0.</li>
<li><a href="https://arxiv.org/abs/1905.03151">Hooker, Mentch and Zhou</a>: why shuffled inputs ask a model about places it never saw.</li>
<li><a href="https://arxiv.org/abs/1906.03327">Miech and others (2019)</a>: HowTo100M and its check of 400 pairs.</li>
<li><a href="https://arxiv.org/abs/2204.05454">Ma and others (2022)</a>: missing texts, table 1. One model family, ViLT.</li>
<li><a href="https://arxiv.org/abs/2403.20330">Chen and others (2024)</a>, <a href="https://arxiv.org/abs/2409.02813">Yue and others (2024)</a>, <a href="https://arxiv.org/abs/2503.02199">Deng and others (2025)</a>: the cases of section 8. For Deng and others, figure 5, left, the line for “corruption”.</li>
<li><a href="https://www.itu.int/rec/R-REC-BT.1359/en">ITU-R BT.1359-1</a> (1998): timing of sound and picture. Its sign is opposite to ours: positive means that the sound is early.</li>
<li><a href="https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm">NIST handbook on intervals for a share</a>: the Wilson interval.</li>
<li><a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.correlate.html">SciPy</a> for sliding two signals. Its lag sign depends on the order of the two arguments; our program shows the order that fits this lesson.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now check a sample of pairs and give an interval; find a shift and a drift between two clocks; keep one source on one side of a split; say what leaving out, shuffling and averaging each show and do not show; decide what stands in the place of a missing input and what the person reads; weigh two inputs that disagree by how noisy each one is; and write the plan before the first score.</Prose>
<Prose>Related lessons: <a href={topic('clip-language-supervised-visual-learning')}>CLIP & Language-Supervised Visual Learning</a> learns from pairs of pictures and texts, so section 2 is about its data. <a href={topic('multimodal-pre-training-vision-encoders-cross-modal-alignment')}>Multimodal Pre-Training</a> builds models that read pictures and text, and tests them with blank and with shuffled pictures. <a href={topic('video-generation-architectures-training')}>Video Generation Architectures & Training</a> produces picture and sound that must fit together in time.</Prose>
<Prose>Neighbouring lessons: <a href={topic('vision-language-models-clip-siglip-blip-2')}>Vision-Language Models</a>, <a href={topic('multimodal-llms-gpt-4v-gemini-llava-qwen-vl')}>Multimodal LLMs</a> and <a href={topic('early-fusion-multimodality-llama-4')}>Early Fusion Multimodality</a> ask how a large model joins its inputs. The tests of this lesson apply to all of them.</Prose>
</section>
</div> };
