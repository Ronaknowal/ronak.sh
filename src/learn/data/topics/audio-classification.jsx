import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { AverageFigure, ClockFigure, DayFigure, NetworkFigure, OpeningFigure, PictureFigure, PoolFigure, RunsFigure, ScoringFigure, SplitFigure, ToleranceFigure } from '../../components/lesson-labs/audio-classification-reading-flow/AcFigures.jsx';
import { EventsLab, PoolLab, ScorersLab, Sounds } from '../../components/lesson-labs/audio-classification-reading-flow/AcLabs.jsx';
import { Table } from '../../components/lesson-labs/audio-classification-reading-flow/AcShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/audio-classification/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-what-or-when", "1. What, or when"], ["2-average-first", "2. Average first"], ["3-a-spectrogram-is-not-a-photograph", "3. A spectrogram is not a photograph"], ["4-several-sounds-at-once", "4. Several sounds at once"], ["5-clip-labels-only", "5. Clip labels only"], ["6-from-scores-to-events", "6. From scores to events"], ["7-score-the-list", "7. Score the list"], ["8-listening-all-day-and-to-whom", "8. Listening all day, and to whom"], ["9-new-rooms-and-training-that-covers-them", "9. New rooms, and training that covers them"], ["10-deeper-pretrained-listeners", "10. Deeper: pretrained listeners"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Audio Classification & Sound Event Detection', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="acls-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A log-mel spectrogram and the time of its frames, as in Audio Sampling, Spectrograms & Speech Data Pipelines; Convolution, Pooling & Receptive Fields; Linear & Logistic Regression; and precision, recall, F1 and average precision, as in Evaluation Metrics.">Build a detector that says which sounds a clip holds and when each one starts and ends, score it honestly, and find out what happens when it listens all day.</LessonIntro>

<Prose>A ten-second clip holds a running motor, a knock while the motor runs, and an alarm. “There is an alarm in it” is one kind of answer. “Alarm, from 7.2 to 8.4 seconds” is another. What does each answer need?</Prose>
<Prose opening="route">For a first pass, read sections 1 to 9 without the parts marked deeper. Section 10 is deeper as a whole. Nothing plays by itself; set the volume low before you play the first sound.</Prose>
<OpeningFigure />
<Sounds items={[['clip.wav', 'The clip.', 'Ten seconds: a low hum in the background, a motor with three knocks inside it, then five short high beeps.']]} />
<Prose>In <a href={topic('audio-sampling-spectrograms-speech-data-pipelines')}>Audio Sampling, Spectrograms & Speech Data Pipelines</a> you turned a sound into a table and put given labels on the right columns. Here the labels are what we want to find.</Prose>

<H2>{"1. What, or when"}</H2>
<Prose>The drawing answers three different questions about one clip.</Prose>
<ul><li><strong>One name.</strong> The model must pick exactly one kind of sound. That suits a library of single, trimmed sounds. It has no right answer here, because three kinds are present.</li>
<li><strong>A set of names.</strong> For every kind the model answers yes or no. This is <strong>tagging</strong>. It says what is in the clip, not where.</li>
<li><strong>Names with times.</strong> Each answer is an <strong>event</strong>: a kind, a start and an end in seconds. This is <strong>sound event detection</strong>. Events may overlap, as the knock and the motor do. Papers call the start the onset and the end the offset.</li></ul>
<Prose>The answers need different labels. For tagging, someone listens once and writes down the kinds: a <strong>clip label</strong>. For events, someone must mark every start and end: a <strong>timed label</strong>. Papers call the first kind weak and the second strong. Timed labels cost far more work, so large collections mostly have clip labels. Google’s AudioSet, for example, has <a href="https://research.google.com/audioset/download.html">about two million ten-second clips</a> with clip labels.</Prose>
<Prose>Even a perfect listener needs a rule. Is a row of five beeps one event or five? Both can be right: to count alarms you want one, to study the beeper you may want five. <strong>Write the rule down before anyone labels.</strong> Ours is: beeps or knocks less than half a second apart belong to one event.</Prose>
<H3>{"The sounds in this lesson"}</H3>
<Prose>A program made every sound here. That gives exact times, and lets us change one thing and keep the rest. There are six kinds:</Prose>
<Sounds items={[['knock.wav', 'Knock.', 'Low thumps that die away quickly.'], ['alarm.wav', 'Alarm.', 'Beeps near 3,000 Hz.'], ['timer.wav', 'Timer.', 'The same kind of beeps, lower, near 1,700 Hz.'], ['rising.wav', 'Rising chime.', 'Short tones that glide up.'], ['falling.wav', 'Falling chime.', 'The same tones, gliding down.'], ['motor.wav', 'Motor.', 'A steady buzz with noise.']]} />
<Prose>These files were measured, not judged by ear: their level, their loudest band and their ends were checked by program. The names are ours. A real alarm can sound like our timer.</Prose>
<Prose>Alarm and timer differ only in height. Rising and falling differ only in the direction of time. We built these two pairs to find out what a model can and cannot tell apart. Each clip comes from one of many made-up <strong>homes</strong>. A home has its own background noise, echo, microphone and pitches, and half of the homes are kitchens with a humming refrigerator.</Prose>
<Prose>All scores below are for these sounds. They show how the methods work. <strong>They do not estimate how well anything would work in a real home.</strong> Where we can, we put a published result on real sounds beside ours.</Prose>
<Prose>Before trusting any score, look for giveaways: could something other than the sound itself name it? If alarms were always louder or always came last, a model could win without listening.</Prose>
<Program file="check_giveaways.py" />
<Output file="check_giveaways.py output">{`979 training events, 750 test events from 30 new homes; commonest kind 0.18

name the kind of one event from      right   95% range over homes
level                                 0.17   0.14 to 0.19
length                                0.17   0.14 to 0.19
start                                 0.15   0.13 to 0.17
number of sounds in the clip          0.17   0.14 to 0.19
clip level                            0.17   0.15 to 0.19
clip peak                             0.20   0.18 to 0.23
clip peak minus clip level            0.23   0.21 to 0.25
all of these                          0.23   0.20 to 0.26
background, 64 bands                  0.16   0.14 to 0.18

average precision for each clip tag     knock    alarm    timer   rising  falling    motor
guessing (share of clips)                0.30     0.33     0.35     0.34     0.32     0.30
counting the sounds                      0.46     0.54     0.51     0.51     0.42     0.41
clip level and clip peak                 0.72     0.36     0.37     0.39     0.37     0.31`}</Output>
<Prose>The first table is as it should be. Level, length, start and background name the kind no better than always giving the commonest one. The peak helps a little, because a knock is a sharp spike. That is part of being a knock, so it stays.</Prose>
<Prose>The second table shows two things to remember. It uses <strong>average precision</strong> (AP), which is 1 for a perfect ranking and equals the share of positive clips for guessing. Counting the sounds, without any idea what they are, already beats guessing, since a clip with four sounds is more likely to hold any kind you name. And for knocks, level and peak alone reach 0.72. A high knock score is weak evidence that a model recognises knocks. Whatever we build has to beat these numbers, not just the guessing line.</Prose>

<H2>{"2. Average first"}</H2>
<Prose>Start with the simplest model that could work. A clip is a table with 64 mel bands and 500 frames. Average each band over time, and 64 numbers are left. Feed them to six separate yes/no models, one <a href={topic('linear-logistic-regression')}>logistic regression</a> per kind.</Prose>
<AverageFigure />
<Prose>The picture shows both the idea and its limit. An average forgets the order of what it averages. The two chimes contain the same tones in opposite order, so their averages are the same, up to the noise. No model can read from 64 averages which way the tone went.</Prose>
<Prose>We can add more summaries that are still blind to order: how much each band varies (its spread), how loud it gets, and how fast it changes from frame to frame. A knock hardly moves the average of ten seconds, but it does move the loudest value.</Prose>
<Program file="average_baseline.py" />
<Output file="average_baseline.py output">{`480 training clips from 40 homes, 360 test clips from 30 new homes
average precision, test homes           knock    alarm    timer   rising  falling    motor   rising or falling?
guessing (share of clips)                0.30     0.33     0.35     0.34     0.32     0.30       0.50
mean of each band                        0.33     0.67     0.52     0.44     0.40     0.42       0.55
+ spread, loudest, change                0.87     0.93     0.75     0.60     0.59     0.87       0.54`}</Output>
<Prose>With all four summaries this simple model finds knocks, alarms and motors well. The last column takes clips with exactly one of the two chimes and asks how often a rising clip leans more towards “rising” than a falling clip does. 0.50 is a coin toss, and neither version is far from it. The chimes’ own scores near 0.6 come mostly from hearing that <em>some</em> chime is there.</Prose>
<Prose>Always build this baseline. It takes seconds, and it tells you which part of a later score needed a better model. For the chimes we do. We must keep the time axis.</Prose>

<H2>{"3. A spectrogram is not a photograph"}</H2>
<Prose>A table with rows, columns and brightness looks like a picture, and picture networks work on it. A <a href={topic('convolution-pooling-receptive-fields')}>convolution</a> looks for small local patterns, such as an edge where a sound starts or a slanted stroke where a tone glides. That carries over. Four habits from photographs do not.</Prose>
<PictureFigure />
<ol><li><strong>Up is not neutral.</strong> A cup higher in the photograph is a cup. Beeps in higher rows have a higher pitch, and here that changes the name from timer to alarm.</li>
<li><strong>Time has a direction.</strong> Mirror a photograph, and the cup is still a cup. Mirror a rising chime, and it falls. Knocks change too: a sharp hit that fades becomes a swell that stops.</li>
<li><strong>Sounds add.</strong> In a photograph the front object hides the one behind it. Two sounds at once both leave their marks. But where one is much stronger, the other can hardly be seen: powers of 100 and 1 in the same cell give 20.04 dB, against 20 dB for the strong one alone.</li>
<li><strong>One sound is spread out.</strong> Neighbouring pixels mostly belong to the same object. The harmonics of one chime lie in rows far apart, with other sounds between them.</li></ol>
<Prose>The first point has a consequence for the network. A convolution uses the same filter in every row, so by itself it does not know how high a pattern is. If you then average over all rows, that knowledge is gone for good. Our network keeps the rows apart at its last layer, so height counts. Some published networks go further and let the filters themselves depend on the row; one such design <a href="https://arxiv.org/abs/2203.15296">improved a detection score by 6.3%</a> on a set of household sounds (Nam and others, 2022).</Prose>
<Prose>Does our trained network behave as the drawing says? Take one clear sound, move its picture, and ask again. (Section 4 describes this network; here only its answers matter.)</Prose>
<Program file="picture_or_sound.py" />
<Output file="picture_or_sound.py output">{`One clear sound per clip, 30 test homes, 3 networks. Share of answers, largest two.

knock
  as it is           knock 1.00
  backwards in time  knock 1.00
  4 rows up          knock 0.70, motor 0.19
  4 rows down        knock 0.96, motor 0.04
  13 rows up         rising 0.46, knock 0.23
  13 rows down       knock 0.72, rising 0.10
  3 seconds later    knock 1.00

alarm
  as it is           alarm 1.00
  backwards in time  alarm 1.00
  4 rows up          alarm 0.68, motor 0.22
  4 rows down        alarm 0.38, motor 0.30
  13 rows up         knock 0.62, falling 0.20
  13 rows down       timer 1.00
  3 seconds later    alarm 1.00

timer
  as it is           timer 1.00
  backwards in time  timer 1.00
  4 rows up          timer 0.46, motor 0.32
  4 rows down        timer 0.56, rising 0.20
  13 rows up         alarm 0.96, knock 0.04
  13 rows down       rising 0.41, timer 0.26
  3 seconds later    timer 1.00

rising
  as it is           rising 1.00
  backwards in time  falling 1.00
  4 rows up          rising 0.92, motor 0.08
  4 rows down        rising 0.99, knock 0.01
  13 rows up         rising 0.32, timer 0.23
  13 rows down       rising 0.62, knock 0.38
  3 seconds later    rising 1.00

falling
  as it is           falling 1.00
  backwards in time  rising 1.00
  4 rows up          falling 0.90, motor 0.10
  4 rows down        falling 1.00
  13 rows up         timer 0.37, falling 0.34
  13 rows down       falling 0.86, knock 0.14
  3 seconds later    falling 1.00

motor
  as it is           motor 1.00
  backwards in time  motor 1.00
  4 rows up          motor 0.98, knock 0.02
  4 rows down        motor 0.99, knock 0.01
  13 rows up         motor 0.48, falling 0.33
  13 rows down       motor 0.83, falling 0.08
  3 seconds later    motor 1.00`}</Output>
<Prose>Backwards, every rising chime is called falling and the other way round. Thirteen rows down, every alarm becomes a timer. Three seconds later, nothing changes: moving a sound in <em>time</em> is the one safe move. Four rows are enough to leave about half of the beeps without their name, because they land where our list has no kind.</Prose>
<Prose>One answer may surprise you. A knock played backwards is still called a knock every time, although it now swells instead of fading. No other kind in the list looks like a backwards knock, so the network was probably never forced to learn the difference. <strong>Do not expect a network to notice a change that its training never asked about.</strong></Prose>
<H3>{"Deeper: moving a mel picture is not even a pitch shift"}</H3>
<Prose>A true pitch shift multiplies every frequency by the same factor. Harmonics at 200, 400 and 600 Hz, raised by a factor of 1.1, become 220, 440 and 660. Moving a mel picture up by whole rows does something else. On the HTK scale a fixed step in mel turns <M>{"f"}</M> into</Prose>
<Equation>{"c\\,f+700\\,(c-1)."}</Equation>
<Prose>With <M>{"c=1.1"}</M> the same three harmonics land at 290, 510 and 730 Hz. They are still 220 apart, but they are no longer multiples of 220. No voice or string makes that sound. If you want another pitch, change the sound and then compute the table.</Prose>

<H2>{"4. Several sounds at once"}</H2>
<Prose>Now to a network that keeps time. It reads the whole table and gives, for every tenth of a second and every kind, a score between 0 and 1.</Prose>
<NetworkFigure />
<Prose>Three small convolution layers shrink the frequency axis from 64 rows to 8. The first layer also moves 5 frames at a time, so 500 frames become 100 places in time, and the later layers keep them. We call each place an <strong>output step</strong> and count it with <M>{"j"}</M>. At every output step, six separate <a href={topic('multi-label-multi-output-learning')}>yes/no outputs</a> give the scores <M>{"p_c[j]"}</M>, one for each kind <M>{"c"}</M>. They are separate because knock and motor can both be true at the same moment; scores forced to sum to 1 could not say that.</Prose>
<Prose>Many published detectors add a recurrent layer or attention over time after the convolutions, so that a step can use what happened seconds earlier. Ours has none. One output step uses 29 frames, a little over half a second of sound, not just its own five.</Prose>
<Prose>To get back to seconds, find the clock of the output steps. With centred frames, frame <M>{"m"}</M> stands at <M>{"mH/f_s"}</M>. Here the hop is <M>{"H=320"}</M> samples at <M>{"f_s=16{,}000"}</M> per second, so frames are 0.02 s apart.</Prose>
<ClockFigure />
<Prose>With <M>{"R"}</M> frames in a step, here 5, output step <M>{"j"}</M> is made for frames <M>{"Rj"}</M> to <M>{"Rj+R-1"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\text{centre:}\\quad&\\left(Rj+\\tfrac{R-1}{2}\\right)\\frac{H}{f_s}\\\\[4pt]\\text{stretch:}\\quad&\\left(Rj-\\tfrac12\\right)\\frac{H}{f_s}\\ \\text{ to }\\ \\left(Rj+R-\\tfrac12\\right)\\frac{H}{f_s}\\end{aligned}"}</Equation>
<Prose>Output step 20 has its centre at 2.04 s, not at 2.00. Reading step <M>{"j"}</M> as <M>{"0.1j"}</M> seconds would be 40 ms early every time. For training, a step gets the label “yes” for a kind if its centre lies inside an event of that kind, by the same rule as for single frames.</Prose>
<Prose>A score becomes a decision with a <strong>threshold</strong> <M>{"\\tau_c"}</M>, one for each kind, because kinds differ in how rare and how hard they are. Choose them on validation clips, never on the test. We take the threshold with the largest F1.</Prose>
<Prose>Trained on timed labels, this small network finds most sounds. But we have just said that timed labels are the expensive ones.</Prose>

<H2>{"5. Clip labels only"}</H2>
<Prose>Suppose all we have is “this clip contains a knock”. The network still produces 100 step scores. To compare them with one label we must make one score out of them. That is <strong>pooling over time</strong>, and the choice decides what the steps learn.</Prose>
<Prose>Take one kind and only six output steps, with scores 0.1, 0.2, 0.9, 0.8, 0.1, 0.1. Three ways to pool:</Prose>
<Equation>{"\\begin{aligned}\\text{max:}\\quad&p=\\max_j p_j\\\\[4pt]\\text{average:}\\quad&p=\\frac1n\\sum_j p_j\\\\[4pt]\\text{linear softmax:}\\quad&p=\\frac{\\sum_j p_j^2}{\\sum_j p_j}\\end{aligned}"}</Equation>
<Prose>Linear softmax is an average in which every step’s weight is its own score, so loud answers count more. For our row it gives 1.52/2.2 = 0.69. The name is from the paper that compared these rules; there is no exponential in it, unlike the usual softmax.</Prose>
<PoolFigure />
<Prose>Training compares <M>{"p"}</M> with the clip label and passes the error back to the steps. Each step is pushed in proportion to the <strong>slope</strong>: how much the clip score changes when that step’s score changes a little. The drawing shows the slopes for a clip whose label is “yes”.</Prose>
<ul><li><strong>Max</strong> teaches one step. The step with 0.8 hears nothing, although the knock is there too. The model learns to find <em>a</em> moment, not the whole event.</li>
<li><strong>Average</strong> pushes every step up equally, the silent ones too.</li>
<li><strong>Linear softmax</strong> has the slope <M>{"(2p_j-p)/\\sum p_j"}</M>. Steps above half the clip score go up, steps below it go down. It sharpens the picture the model already has.</li></ul>
<Prose>If the label is “no”, every push turns round. Then linear softmax lowers the high steps and raises the quiet ones, towards half the clip score. That sounds harmful, but as the high steps fall, so does the clip score, and everything sinks towards zero together.</Prose>
<Prose><strong>What does one clip label tell each step?</strong> Change the rule and the label. Then lower step 2 and watch when its push turns round.</Prose>
<PoolLab />
<Prose>So the theory predicts: max finds too little, average marks too much. Is it so in practice? We trained the same network from clip labels with each rule, and once from timed labels for comparison. Everything was fixed before any network was scored on the test homes (the averaging baseline of section 2 had been): two separate sets of generated homes, three training runs on each, and 600 training steps for all, about 35 seconds each on a laptop processor. A trial on other homes chose the 600: with 1,500 steps no rule’s clip loss fell by more than a tenth. “Attention” is explained in the deeper part below. In the output, <em>clip AP</em> asks whether the right clips get the highest clip scores, and <em>step AP</em> asks the same of single output steps, against the true times. For the network with timed labels, the clip score is its largest step score.</Prose>
<Program file="network.py" />
<Program file="clip_labels.py" />
<Output file="clip_labels.py output">{`
Set A: 360 test clips from 30 homes. One number per training seed.
guessing: clip AP 0.32, step AP 0.08
trained with           clip AP        step AP   threshold from clip labels      threshold from timed labels
                                                step precision, recall          step precision, recall
max             0.96 0.93 0.95 0.47 0.46 0.48   0.91 0.87 0.89, 0.29 0.28 0.30   0.55 0.67 0.65, 0.43 0.42 0.44
average         0.70 0.68 0.63 0.72 0.74 0.60   0.21 0.22 0.20, 0.91 0.92 0.91   0.69 0.72 0.56, 0.67 0.67 0.66
linear softmax  0.93 0.92 0.92 0.78 0.81 0.80   0.81 0.83 0.78, 0.71 0.74 0.74   0.83 0.84 0.84, 0.73 0.75 0.74
attention       0.96 0.94 0.96 0.44 0.53 0.53   0.55 0.63 0.80, 0.36 0.46 0.40   0.49 0.60 0.69, 0.41 0.48 0.47
timed labels    0.93 0.93 0.94 0.86 0.87 0.87   0.80 0.85 0.95, 0.75 0.74 0.72   0.81 0.80 0.83, 0.80 0.80 0.80

F1 over         scoring segments, events      scoring segments, events
max             0.48 0.38 0.50, 0.24 0.24 0.24   0.58 0.54 0.64, 0.31 0.30 0.30
average         0.37 0.36 0.34, 0.06 0.06 0.06   0.71 0.72 0.63, 0.43 0.41 0.41
linear softmax  0.82 0.82 0.81, 0.64 0.63 0.60   0.83 0.82 0.84, 0.68 0.62 0.65
attention       0.52 0.59 0.64, 0.28 0.30 0.37   0.54 0.63 0.71, 0.29 0.33 0.42
timed labels    0.80 0.82 0.85, 0.71 0.73 0.75   0.83 0.83 0.84, 0.71 0.71 0.70

clip AP by kind, mean of seeds     knock    alarm    timer   rising  falling    motor
max                                 0.86     0.99     0.96     0.99     0.98     0.90
average                             0.53     0.85     0.76     0.82     0.63     0.42
linear softmax                      0.84     0.99     0.97     0.99     0.99     0.77
attention                           0.89     1.00     0.97     0.98     0.98     0.91
timed labels                        0.86     0.99     0.98     0.99     0.99     0.77

step AP by kind, mean of seeds     knock    alarm    timer   rising  falling    motor
max                                 0.31     0.72     0.70     0.37     0.38     0.32
average                             0.46     0.90     0.83     0.78     0.69     0.47
linear softmax                      0.69     0.87     0.86     0.90     0.90     0.55
attention                           0.30     0.69     0.68     0.40     0.52     0.40
timed labels                        0.76     0.98     0.96     0.95     0.96     0.59

attention, threshold from clip labels: true steps missed 10623 8981 9960; false steps 4810 4347 1676; of these in clips it rightly calls no 2483 2045 676

linear softmax minus max, event F1, threshold from clip labels: +0.39, 95% over homes +0.35 to +0.43
homes where it is ahead of max: 30 of 30; where timed labels are ahead of it: 27 of 30

Set B: 360 test clips from 30 homes. One number per training seed.
guessing: clip AP 0.32, step AP 0.08
trained with           clip AP        step AP   threshold from clip labels      threshold from timed labels
                                                step precision, recall          step precision, recall
max             0.97 0.96 0.97 0.51 0.50 0.50   0.93 0.92 0.87, 0.29 0.36 0.33   0.63 0.76 0.70, 0.44 0.43 0.44
average         0.74 0.73 0.73 0.79 0.77 0.77   0.22 0.21 0.21, 0.92 0.91 0.93   0.68 0.70 0.68, 0.75 0.75 0.72
linear softmax  0.96 0.95 0.95 0.84 0.78 0.77   0.89 0.89 0.89, 0.76 0.70 0.70   0.89 0.85 0.85, 0.77 0.73 0.72
attention       0.97 0.96 0.97 0.50 0.50 0.47   0.71 0.65 0.69, 0.41 0.43 0.36   0.58 0.60 0.66, 0.45 0.47 0.42
timed labels    0.95 0.96 0.95 0.90 0.91 0.90   0.96 0.97 0.96, 0.76 0.78 0.75   0.93 0.94 0.93, 0.80 0.81 0.79

F1 over         scoring segments, events      scoring segments, events
max             0.55 0.51 0.57, 0.26 0.36 0.31   0.69 0.60 0.68, 0.38 0.41 0.36
average         0.35 0.35 0.35, 0.06 0.05 0.07   0.74 0.74 0.73, 0.41 0.36 0.45
linear softmax  0.86 0.84 0.84, 0.73 0.65 0.64   0.87 0.85 0.85, 0.71 0.61 0.66
attention       0.69 0.64 0.61, 0.40 0.32 0.24   0.69 0.65 0.68, 0.39 0.32 0.31
timed labels    0.87 0.88 0.86, 0.76 0.80 0.78   0.88 0.88 0.87, 0.78 0.80 0.78

clip AP by kind, mean of seeds     knock    alarm    timer   rising  falling    motor
max                                 0.90     0.99     0.99     0.99     0.98     0.94
average                             0.59     0.79     0.81     0.78     0.79     0.63
linear softmax                      0.88     0.99     0.99     0.99     0.98     0.89
attention                           0.90     0.99     0.99     0.99     0.97     0.94
timed labels                        0.88     0.99     0.99     0.99     0.98     0.89

step AP by kind, mean of seeds     knock    alarm    timer   rising  falling    motor
max                                 0.35     0.73     0.71     0.41     0.42     0.40
average                             0.53     0.88     0.89     0.89     0.88     0.62
linear softmax                      0.72     0.89     0.90     0.69     0.89     0.71
attention                           0.33     0.60     0.64     0.44     0.51     0.42
timed labels                        0.81     0.98     0.98     0.97     0.94     0.75

attention, threshold from clip labels: true steps missed 9827 9376 10566; false steps 2784 3881 2656; of these in clips it rightly calls no 1486 1970 1293

linear softmax minus max, event F1, threshold from clip labels: +0.36, 95% over homes +0.33 to +0.39
homes where it is ahead of max: 30 of 30; where timed labels are ahead of it: 26 of 30`}</Output>
<Table caption="The same results in short: test homes, lowest to highest of six runs (two sets, three runs each). The last three columns use a threshold chosen from clip labels, or from step labels for the last row." headings={['Trained with', 'Naming, clip AP', 'Finding, step AP', 'Step precision', 'Step recall', 'Event F1']} rows={[
  ['max', '0.93 to 0.97', '0.46 to 0.51', '0.87 to 0.93', '0.28 to 0.36', '0.24 to 0.36'],
  ['average', '0.63 to 0.74', '0.60 to 0.79', '0.20 to 0.22', '0.91 to 0.93', '0.05 to 0.07'],
  ['linear softmax', '0.92 to 0.96', '0.77 to 0.84', '0.78 to 0.89', '0.70 to 0.76', '0.60 to 0.73'],
  ['attention', '0.94 to 0.97', '0.44 to 0.53', '0.55 to 0.80', '0.36 to 0.46', '0.24 to 0.40'],
  ['timed labels', '0.93 to 0.96', '0.86 to 0.91', '0.80 to 0.94', '0.79 to 0.81', '0.70 to 0.80'],
]} />
<Prose>Read the first two columns against each other. <strong>Max names the clips as well as anything here and is among the worst at finding the moments.</strong> When it marks a step it is nearly always right, but it marks only about three in ten. Average does the opposite: it marks nine of ten true steps, and four of five marked steps are false. Linear softmax never saw a time either, yet it gets much nearer to the network that did. That one is still ahead on events in 27 of 30 homes in set A and in 26 of 30 in set B. The hand-worked slopes predicted all three.</Prose>
<Prose><strong>Do the networks beat the averages of section 2?</strong> We promised to check. Here are the clip scores by kind on the same 360 clips.</Prose>
<Table caption="Average precision for naming, set A, test homes. Networks: mean of three runs." headings={['Kind', 'Level and peak', 'Averages with spread', 'Max', 'Linear softmax', 'Attention', 'Timed labels']} rows={[
  ['knock', '0.72', '0.87', '0.86', '0.84', '0.89', '0.86'],
  ['alarm', '0.36', '0.93', '0.99', '0.99', '1.00', '0.99'],
  ['timer', '0.37', '0.75', '0.96', '0.97', '0.97', '0.98'],
  ['rising', '0.39', '0.60', '0.99', '0.99', '0.98', '0.99'],
  ['falling', '0.37', '0.59', '0.98', '0.99', '0.98', '0.99'],
  ['motor', '0.31', '0.87', '0.90', '0.77', '0.91', '0.77'],
  ['mean', '0.42', '0.77', '0.95', '0.92', '0.95', '0.93'],
]} />
<Prose>For naming knocks, no network differs clearly from logistic regression on averages. For motors it depends on how the network was trained: max and attention reach 0.90 and 0.91, about the same as the averages, while linear softmax and timed labels stay below them. The large gain comes from the other four kinds, above all from the two chimes, which need the order in time. (Average pooling is left out of the table. For knocks and motors it is far worse than the averages with spread.) If all you want is to know whether a clip has a knock or a motor in it, a network gains you little here. What the networks add for those two is the <em>time</em>, which an average over the clip cannot give.</Prose>
<Prose>In both sets linear softmax beats max on events, in every one of the 30 test homes: by 0.39 with an interval of 0.35 to 0.43 in set A, and by 0.36 with 0.33 to 0.39 in set B. The intervals come from drawing test homes again and again. They do not cover other kinds of sound or other networks.</Prose>
<Prose>Look also at the right half of the first tables. If a few validation clips have timed labels, you can choose the threshold on them. This helps average most, whose event F1 rises from about 0.06 to about 0.4. With clip labels only, you do not have this option.</Prose>
<Prose><strong>The distance to timed labels is probably larger than it looks here.</strong> The 600 steps were chosen on clip loss. In that trial, one run per rule on other homes, 1,500 steps raised the step AP with timed labels from 0.84 to 0.89: that network was still improving. Linear softmax did not gain (0.78, then 0.76), so the gap between them grew from 0.06 to 0.13. Average went from 0.70 to 0.72. Max (0.53, then 0.50) and attention (0.53, then 0.49) stayed together at the bottom.</Prose>
<Prose><strong>How far does this carry?</strong> The sounds are made up, the network is small, and every kind has clear edges. On real sounds the paper that compared these rules found smaller gaps. Its error rate over one-second segments (in percent, lower is better) was 84.3 for linear softmax, 84.7 for max, 102.5 for attention and 105.9 for average. The F1 tells the rules apart more clearly: 43.7, 35.4, 40.1 and 41.3. Attention marked too much there; here it mostly misses. And there max was the <em>worst</em> at naming, unlike here (<a href="https://arxiv.org/abs/1810.09050">Wang and others, 2019</a>, Table 2). Its authors recommend linear softmax. What carries over is the habit: <strong>a good tagging score tells you nothing about the times. Check them on a few clips that you label by hand.</strong></Prose>
<H3>{"Deeper: let the network choose the weights"}</H3>
<Prose><strong>Attention pooling</strong> gives each step a share <M>{"a_j"}</M>, computed by a second small layer from the same features. The shares of a kind are positive and sum to 1 over the clip:</Prose>
<Equation>{"p=\\sum_j a_j\\,p_j,\\qquad a_j=\\frac{e^{v_j}}{\\sum_i e^{v_i}}"}</Equation>
<Prose>This is the <a href={topic('attention-mechanism-bahdanau-luong')}>attention</a> you know, with steps in place of words. With shares of 0.05, 0.05, 0.40, 0.40, 0.05, 0.05 our row gives 0.705, and as long as the shares stay fixed, each step is pushed by its share. But the shares are learned too, and nothing ties them to the scores. With shares of 0.05, 0.10, 0.05, 0.05, 0.35, 0.40, which look at the quiet steps, the same row gives 0.185. The clip answer is a correct “no”, while two steps still claim 0.9 and 0.8. The loss is content, and the steps are wrong. <strong>A share says how much a step was used, not that the sound is there.</strong></Prose>
<Program file="pooling_by_hand.py" />
<Output file="pooling_by_hand.py output">{`rule              clip score   slope of the clip score at steps 0 to 5
max                  0.900     +0.00 +0.00 +1.00 +0.00 +0.00 +0.00
average              0.367     +0.17 +0.17 +0.17 +0.17 +0.17 +0.17
linear softmax       0.691     -0.22 -0.13 +0.50 +0.41 -0.22 -0.22
attention            0.705     +0.05 +0.05 +0.40 +0.40 +0.05 +0.05

linear softmax slope from the formula agrees: True
shares that look at quiet steps give 0.185`}</Output>
<Prose>Does this happen in a trained network? In part. In the comparison above attention names clips as well as max does, with a clip AP of 0.94 to 0.97, but its step AP is only 0.44 to 0.53. The last lines of the output look closer. Between 40% and 53% of its false steps lie in clips that it rightly answers “no”, just as in the hand trace. But in all six runs it <em>misses</em> more true steps than it adds false ones, about twice to six times as many. That is the fault of max. If you use attention pooling, check the times before you trust them.</Prose>

<H2>{"6. From scores to events"}</H2>
<Prose>One hundred scores are not yet a list of events. Mark every output step at or above the threshold, and take each unbroken run of marked steps as one event. Real scores flicker, so a few cleaning rules follow. Here are twenty steps of one kind.</Prose>
<RunsFigure />
<ul><li><strong>Threshold.</strong> At 0.5 the row gives four events. One of them is a single step. The dip at step 4 cuts another in two. A higher threshold drops the single step, but it also <em>shortens</em> the events that stay, because scores are lowest at the edges.</li>
<li><strong>Majority of neighbours.</strong> Each step takes the majority among itself and its neighbours. With 3 steps the gap closes and the lonely step goes. With 5 steps the first event loses both its ends as well. On a row of yes and no this is the <strong>median filter</strong>; taking the median of the scores first and the threshold afterwards gives the same runs.</li>
<li><strong>Close short gaps.</strong> If two events are less than some number of steps apart, join them. This is where our rule “beeps less than half a second apart are one event” goes to work.</li>
<li><strong>Drop short events.</strong> Remove whatever is shorter than a minimum.</li></ul>
<Prose>Every rule destroys something: a real single knock goes the way of a flicker, and two real events may be joined. <strong>The order matters too.</strong> Close gaps first, then drop short events, and the first event survives. The other way round, both of its pieces are too short and it is lost.</Prose>
<Prose>Back to seconds: a run from step <M>{"j_1"}</M> to step <M>{"j_2"}</M> starts at the beginning of the first stretch and ends at the end of the last, by the formula of section 4. Steps 14 to 18 become 1.39 to 1.89 s.</Prose>
<Prose><strong>Which rule loses an event, and which one joins two?</strong> These are scores of our network on clips from test homes. Find settings that give the true events, then see whether they also work for the other two rows.</Prose>
<EventsLab />
<Prose>The quiet motor breaks into ten pieces at the start. It becomes one correct event only near a threshold of 0.5 and if gaps of eight or more steps are closed. The two alarms are only 0.8 seconds apart, and closing eight steps makes one of them. So <strong>no setting is right for both rows</strong>. The short knock is safe from the gap rule, but dropping short events removes it. This is why detectors choose these numbers for each kind, on validation clips, just like the thresholds. We picked these three rows because they show the conflict; most rows are easier.</Prose>
<Program file="rules.py" />
<Prose>One threshold does two jobs here: it decides whether an event is there, and how long it is. A method that finds the borders first and only then decides, using one score for the whole event, raised a benchmark score from 0.644 to 0.686 on the systems of a 2023 challenge (<a href="https://arxiv.org/abs/2406.04212">Ebbers and others, 2024</a>).</Prose>

<H2>{"7. Score the list"}</H2>
<Prose>Now we have two lists of events, the true one and ours. Let the truth be the clip from the opening. Suppose a detector returned: motor 1.1 to 4.2, motor 4.5 to 6.1, knock 2.4 to 3.45, timer 7.3 to 8.4, knock 8.8 to 9.1. How good is that? There are two common ways to count.</Prose>
<ScoringFigure />
<Prose><strong>By time.</strong> Cut the clip into blocks of one second, called <strong>scoring segments</strong>. (They exist only for scoring. The network knows nothing about them.) For each kind and segment ask: is the kind there, anywhere in it, in the truth? In the output? That gives 7 correct, 5 false and 2 missed, so precision is 7/12 = 0.58, recall 7/9 = 0.78 and F1 0.67.</Prose>
<Prose>Papers often give an <strong>error rate</strong> from the same squares. In each segment a missed kind and a false kind are paired up as one <em>substitution</em>, here “timer instead of alarm” in seconds 7 and 8. What is left over counts as <em>deletions</em> or <em>insertions</em>. We have 2 substitutions, 0 deletions and 3 insertions against 9 true squares: 5/9 = 0.56. Lower is better, and it can exceed 1.</Prose>
<Prose><strong>By event.</strong> A found event is correct if its kind is right and its start and end are close enough to those of a true event. “Close enough” is the <strong>tolerance</strong>, called a collar in papers. The usual rule is 0.2 s for the start. For the end it is 0.2 s or half the length of the true event, whichever is larger, because sounds often fade out and their ends are hard to place. Each true event can be used only once.</Prose>
<ToleranceFigure />
<Prose>That gives 2 correct, 3 false and 1 missed: precision 0.40, recall 0.67, F1 0.50. Look at the motor. Its first piece ends 1.8 s early and still passes, because half of five seconds is a wide margin. The second piece is then a false event, although a motor was running all the time. The knock ends 0.35 s late and passes too. The timer starts and ends at the right moment, but has the wrong name, so it counts as false and the alarm as missed.</Prose>
<Program file="events_by_hand.py" />
<Output file="events_by_hand.py output">{`threshold 0.5              [(2, 4), (5, 7), (10, 11), (14, 19)]
threshold 0.7              [(2, 4), (5, 6), (15, 18)]
then majority of 3         [(2, 7), (14, 19)]
then majority of 5         [(3, 6), (14, 19)]
close gaps 1, drop under 3 [(2, 7), (14, 19)]
drop under 3, close gaps 1 [(14, 19)]
close gaps of up to 3      [(2, 19)]

scoring segments {'correct': 7, 'false': 5, 'missed': 2, 'substitutions': 2, 'deletions': 0, 'insertions': 3}
precision, recall, F1: 0.58 0.78 0.67
error rate: 0.56
events {'correct': 2, 'false': 3, 'missed': 1}
precision, recall, F1: 0.40 0.67 0.50

300 random lists: the matching equals the best of all pairings
no sound and no detection: undefined undefined undefined | a detection in silence: 0.00 undefined 0.00`}</Output>
<Prose>The last line settles a case that breaks many scripts. With no detections there is no precision; with no true events there is no recall. Print “undefined”, not 0 or 1, and add up the counts over all clips before dividing.</Prose>
<Prose><strong>When do the two ways of scoring disagree?</strong> The knock and the alarm are exact in this lab. Move the end of the found motor, then cut it in two.</Prose>
<ScorersLab />
<Prose>Stopping early costs squares one by one, while the event score does not move until the end leaves its tolerance, and then falls at once. Cutting the motor in two changes no square at all, but the event F1 falls from 1.00 to 0.57 in the opening state: the first piece ends too early and the second starts too late, so there are two false events and a missed one. So choose the score by the use. To add up how many hours a machine ran, count by time. To count alarms, count events. And <strong>never print one without its settings</strong>: “F1 0.67” means nothing without the segment length or the tolerance.</Prose>
<Prose>For real work the library <Id>{"sed_eval"}</Id> does both counts, with these values as <a href="https://tut-arg.github.io/sed_eval/">its defaults</a>. It was not installed here, so we show no output of it. It also counts substitutions between events, which our small program leaves out.</Prose>
<H3>{"Deeper: score by overlap, and over all thresholds"}</H3>
<Prose>Borders are partly a matter of taste: one listener hears three barks, another one long bark. A newer family of scores asks for <strong>overlap</strong> instead. With both limits at 0.7, a found event is accepted if at least 70% of it lies on true events of its kind, and a true event counts as found if accepted events cover at least 70% of it. In our example the two motor pieces together cover 0.92 of the motor, so it is found, cut or not. But only 0.67 of the found knock lies on the knock, so it is rejected, and one event of three is found.</Prose>
<Prose>The <strong>PSDS</strong> (polyphonic sound detection score) builds on this rule. It runs through many thresholds, plots found events against false alarms per hour, and takes the area under the curve, so that no single threshold decides (<a href="https://arxiv.org/abs/1910.08440">Bilen and others, 2020</a>). Its settings change its value, like the settings above.</Prose>

<H2>{"8. Listening all day, and to whom"}</H2>
<Prose>A good score on ten-second clips, each with a sound or two in it, says little about a detector that never sleeps. Suppose it decides once per second and is wrong once in a thousand times. That is 99.9% right, and it is 3.6 false alarms per hour, 86 per day. With one real alarm that day:</Prose>
<DayFigure />
<Prose>Why this ruins precision when the wanted event is rare is explained in <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a>, and what to do about rare kinds during training in <a href={topic('imbalanced-learning-smote-cost-sensitive-learning')}>Imbalanced Learning</a>. New here is the unit. For an always-on detector report <strong>false alarms per hour of listening</strong>, together with the number of hours and of places. Precision on test clips depends on how many events someone put into them. Alarms per hour depend on the sounds of ordinary life, so they must be measured on long, ordinary recordings.</Prose>
<Prose>Ordinary life is full of sounds that nobody labelled. We made 12 new homes and listened to each for 30 minutes. Besides our six kinds there are clinking dishes, an oven beep that lies between timer and alarm, someone humming and a running tap. The network met none of these in training. A false alarm is a found event that touches no true event of its kind.</Prose>
<Program file="all_day.py" />
<Output file="all_day.py output">{`12 new homes, 30 minutes each: 6 hours. In every home: each kind twice, and 20 sounds nobody labelled.

thresholds from validation clips
kind      heard   false alarms   per hour, 95% interval    most in one home
knock    20/24         84       14.00   11.17 to 17.33        14
alarm    23/24          0        0.00   0.00 to 0.50           0
timer    21/24          5        0.83   0.27 to 1.94           4
rising   24/24         54        9.00   6.76 to 11.74         14
falling  23/24         48        8.00   5.90 to 10.61         11
motor    18/24        850       141.67   132.30 to 151.52    650
false alarms by home: 30 28 18 58 665 18 17 43 30 74 38 22
false motors by home: 12 10 10 41 650 7 9 41 6 45 12 7
during silence, by home: 0 6 0 0 612 0 1 0 13 0 1 0
while this sounded:   dish 3, oven beep 3, humming 259, tap 148 | nothing at all 633

stricter thresholds, a tenth of the distance to 1
kind      heard   false alarms   per hour, 95% interval    most in one home
knock    14/24         39        6.50   4.62 to 8.89           8
alarm    20/24          0        0.00   0.00 to 0.50           0
timer    18/24          0        0.00   0.00 to 0.50           0
rising   22/24          4        0.67   0.18 to 1.71           2
falling  20/24         12        2.00   1.03 to 3.49           4
motor     8/24         63       10.50   8.07 to 13.43         11
false alarms by home: 10 17 14 5 13 6 13 3 8 7 14 8
false motors by home: 7 9 6 3 7 1 8 2 4 3 11 2
during silence, by home: 0 0 0 0 0 0 0 0 0 0 0 0
while this sounded:   dish 0, oven beep 0, humming 118, tap 4 | nothing at all 0`}</Output>
<Prose>On ten-second clips this network had an event F1 of about 0.7. Here the motor detector gives 142 false alarms per hour. Before asking why, look at the last column and at the lines by home. <strong>One home, the fifth, gives 650 of the 850 false motors.</strong> It also gives 612 of the 633 false alarms that come while nothing sounds. In its half hour the detector cries “motor” every three seconds.</Prose>
<Prose>So the 142 describes no home at all. The other eleven have 200 false motors in 5.5 hours, which is 36 per hour. That is still far too many, but it is another problem: there, only 21 of 376 false alarms of all kinds come in silence. Most come while someone hums or the tap runs, sounds the network never met in training. The fifth home is a bedroom without a refrigerator hum, and its bare background alone is enough to set the detector off. We did not test what in that background does it.</Prose>
<Prose><strong>Always print the table by home before you explain a total.</strong> An average over homes hid two different faults here: one place where the detector is useless, and unknown sounds that disturb it everywhere.</Prose>
<Prose>The second table uses stricter thresholds: each is moved up until only a tenth of its distance to 1 is left. The fifth home falls from 650 false motors to 7, the other eleven together from 200 to 56, and no false alarm comes in silence. The price is in the first column: 8 of 24 motors are found instead of 18. The kind “alarm” has no false event at either setting, with 23 or 20 of 24 heard. Which setting is right depends on what a miss and a false alarm cost, not on the F1.</Prose>
<Prose>The interval belongs to the count. If separate alarms come at a steady rate, a count of 3 in 6 hours fits true rates from 0.1 to 1.5 per hour. And no alarm at all in 6 hours does not mean none: it still fits a rate of 0.5 per hour, which is 12 a day. Real false alarms come in bunches, and then the truth is less certain than the interval says. Our motors, three quarters of them from one home, are such a case: their interval says little about the next home.</Prose>
<Prose>One technical point. A long recording is processed in blocks. Join the score rows first and make events afterwards. Otherwise an event on a border is counted twice, or lost because each half is too short.</Prose>
<H3>{"A microphone that is always on"}</H3>
<Prose>A detector for alarms also hears conversations, visitors and children. Nobody who enters the room was asked. A false alarm is then not only a nuisance: if the device records or sends sound when it triggers, every false alarm is a recording nobody wanted. In a 2020 study, researchers played 134 hours of television to smart speakers. The devices that woke most often did so by mistake about 0.4 times per hour over all programmes; the highest value, 0.95 per hour, was one device during one programme (<a href="https://moniotrlab.khoury.northeastern.edu/publications/smart-speakers-study-pets20/">Dubois and others, 2020</a>). Those were the devices of that year.</Prose>
<ul><li><strong>Decide on the device,</strong> and let only the event leave it: “alarm, 07:12”, not the sound.</li>
<li><strong>Keep nothing by default.</strong> If clips are needed to improve the model, ask, keep them short and delete them on a date.</li>
<li><strong>Do not call features anonymous.</strong> A log-mel table keeps enough of speech for a recogniser to read words from it; that is what speech recognisers take as input. Removing speech first helps, but not completely. In a <a href="https://arxiv.org/abs/2609.02376">preprint of autumn 2026</a> a recogniser got back 89.0% of the words before the removal and 5.2% after it, with speech 5 dB above the background; chance was 2.2%.</li>
<li><strong>Make it visible:</strong> a light, a switch that really cuts the microphone, and a notice for guests.</li></ul>
<Prose>Rules on recording differ between countries. Check the ones that apply before you record anyone, in your own home too.</Prose>

<H2>{"9. New rooms, and training that covers them"}</H2>
<Prose>A detector is bought for rooms it has never heard. Its test must be like that. If several clips come from one recording, they share the room, the microphone and the neighbour’s fan. Spread them over training and test, and the model may recognise the room.</Prose>
<SplitFigure />
<Prose>So split by the thing a new user will not share with your data: the recording, the home, the city, the device. Keep all clips of one such source on one side. Real collections come with this trap. The authors of UrbanSound8K <a href="https://urbansounddataset.weebly.com/urbansound8k.html">ask you not to reshuffle their folds</a>, because cuts of one recording would land on both sides. ESC-50 keeps the cuts of one source together, but <a href="https://github.com/karolpiczak/ESC-50">its page warns</a> that for some kinds the sources had been limited to a range of frequencies. The missing treble can then give the kind away.</Prose>
<Prose>How much does the choice of the split change a score? <a href="/learn/topic/speech-emotion-recognition-paralinguistics#6-the-split-decides-the-score">Speech Emotion Recognition &amp; Paralinguistics</a> measures it for speakers, sentences and rooms.</Prose>
<Prose>If every clip also has a picture or a text, there is one more way to leak: the two halves of one clip can land on different sides. <a href="/learn/topic/multimodal-dataset-alignment-missing-modalities-evaluation#4-split-by-recording">Multimodal Dataset Alignment</a> shows it.</Prose>
<Prose>Now measure it on our homes, in three parts. First, a simple model tries to name the <em>home</em> from the average of each band. Second, the network trained on timed labels hears new clips of homes it knows, clips of new homes, and new homes through a stranger microphone. Third, we train on homes where alarms sound almost only in kitchens, and look whether the kitchen itself starts to mean “alarm”.</Prose>
<Prose>The program also tries a cheap remedy. A microphone makes some frequencies louder and others quieter, which in a dB table adds one fixed number to every row. So take the <strong>median of each row over the clip and subtract it</strong>. The fixed number is gone, and so is most of the steady background. (The echo stays, because it blurs time.) The network is trained again on tables treated this way, and its thresholds are chosen again on validation clips.</Prose>
<Program file="rooms.py" />
<Output file="rooms.py output">{`1. Name the home (1 of 40) from the average of each band, in clips it never saw
   as it is             right 0.98   guessing 0.03
   own median removed   right 0.46   guessing 0.03

2. Timed-label network, one number per training seed: step AP, then event F1
   as it is
      new clips, known homes       0.92 0.92 0.91    0.78 0.78 0.77
      new homes                    0.86 0.87 0.87    0.71 0.71 0.70
      new homes, other microphone  0.84 0.82 0.83    0.75 0.70 0.68
      share heard, motors under 3 s      0.53 0.57 0.55
      share heard, motors of 5 s or more 0.63 0.62 0.61
   own median removed
      new clips, known homes       0.95 0.94 0.95    0.84 0.82 0.84
      new homes                    0.95 0.96 0.96    0.86 0.86 0.86
      new homes, other microphone  0.95 0.96 0.96    0.86 0.86 0.86
      share heard, motors under 3 s      0.95 0.95 0.96
      share heard, motors of 5 s or more 0.87 0.87 0.87
   event F1 is higher with the medians removed in 28 of 30 new homes
   motors of 5 s or more, share heard by home, as it is 0.43 0.28 1.00 0.91 0.00 0.31 0.64 0.75 1.00 0.96
   motors of 5 s or more, share heard by home, removed  0.01 0.58 0.99 0.93 1.00 0.98 0.98 0.81 0.99 0.90

3. Alarms only in kitchens during training. Mean alarm score of a test clip, one number per seed
   linear softmax, alarms in training: any room
      alarm, kitchen      73 clips   0.92 0.92 0.92
      alarm, bedroom      47 clips   0.88 0.88 0.88
      no alarm, kitchen  143 clips   0.02 0.01 0.03
      no alarm, bedroom   97 clips   0.01 0.01 0.01
   linear softmax, alarms in training: kitchens
      alarm, kitchen      73 clips   0.91 0.86 0.88
      alarm, bedroom      47 clips   0.87 0.84 0.83
      no alarm, kitchen  143 clips   0.02 0.04 0.01
      no alarm, bedroom   97 clips   0.01 0.01 0.02
   timed labels, alarms in training: any room
      alarm, kitchen      73 clips   0.98 0.98 0.96
      alarm, bedroom      47 clips   0.97 0.95 0.96
      no alarm, kitchen  143 clips   0.07 0.08 0.07
      no alarm, bedroom   97 clips   0.08 0.08 0.06
   timed labels, alarms in training: kitchens
      alarm, kitchen      73 clips   0.97 0.96 0.93
      alarm, bedroom      47 clips   0.94 0.93 0.93
      no alarm, kitchen  143 clips   0.04 0.07 0.07
      no alarm, bedroom   97 clips   0.06 0.03 0.05`}</Output>
<Prose><strong>Part 1.</strong> The average of 64 bands names one home out of 40 in 98% of clips. The clue is there for any model that finds it useful. Removing the median brings this down to 46%, still far above guessing. Echo and pitches belong to a home too, and the remedy does not touch them.</Prose>
<Prose><strong>Part 2.</strong> A split by clip would have promised an event F1 of about 0.78. New homes give 0.71. The remedy lifts new homes to 0.86, and it helps in 28 of the 30. The stranger microphone then changes nothing. For three lines of code that is a lot, but remember that our microphones differ by a fixed curve, exactly what the remedy removes. Real ones also differ in noise and distortion.</Prose>
<Prose>The remedy has a price. A sound that fills more than half of the clip <em>is</em> the median, so part of it is subtracted. Short motors gain most: they are heard in 95% of their steps instead of 55%. Motors of 5 seconds or more rise from 62% to 87% on average, but the average hides the damage. They occur in ten of the test homes. In six of these they are heard more, in two there is hardly a change, in one a little less, and in one home its only long motor all but vanishes: from 43% of its steps to 1%. For a pump that never stops, nothing would be left. Take the median over a longer time then, or do without it.</Prose>
<Prose><strong>And it looks ahead.</strong> The median comes from the whole ten-second clip. For a sound at second 1 it uses nine seconds that have not happened yet. That is fair for finished recordings. A detector that listens live must either wait for the clip to end or take the median over past sound only. We tested neither, and the all-day test of section 8 ran without the remedy.</Prose>
<Prose><strong>Part 3.</strong> Here we expected a trap and did not find one. After training with alarms in kitchens, kitchens without an alarm still get alarm scores near zero, 0.07 at most. Alarms themselves score a little lower in most homes, but in kitchens as well as in bedrooms, so this does not point to the room. Probably the beep itself is the easier clue here; we did not test that. With faint or varied sounds the room could win. <strong>You cannot know which without this test,</strong> and it needs clips that break the link: alarms in bedrooms, kitchens without alarms.</Prose>
<Prose>On real devices the gap can be wide. In a 2025 challenge on naming the place of a recording (a street, a park), the baseline was right for 62.8% of clips from the main recorder and for 42.6% from a simulated phone that was not in training (<a href="https://dcase.community/challenge2025/task-low-complexity-acoustic-scene-classification-with-device-information">DCASE 2025, task 1</a>).</Prose>
<H3>{"Deeper: changes that keep the label true"}</H3>
<Prose>You cannot collect every room, but you can change the clips you have, so that training covers more. This is <strong>augmentation</strong>. For sound there is one extra duty: the <em>times</em> must stay true as well as the names. And whether a change is safe depends on the kinds you want to tell apart.</Prose>
<Table caption="Common changes, and what they do to the labels of our six kinds." headings={['Change', 'Names', 'Times', 'Watch out for']} rows={[
  ['Louder or quieter', 'true', 'same', 'A quiet event must stay above the background, a loud one below clipping.'],
  ['Start later', 'true', 'move with the sound', 'If the event leaves the clip, the clip label becomes false.'],
  ['Mix two clips', 'both sets', 'both lists', 'The louder may cover the quieter. Two rooms and two backgrounds are in one clip.'],
  ['Another echo or microphone', 'true', 'same start; the echo blurs the end', 'Use rooms and microphones that could be real.'],
  ['Blank out some rows', 'may be false', 'same', 'An alarm lives in a few rows. Blank those, and nothing is left of it.'],
  ['Blank out a stretch of time', 'may be false', 'cut', 'A short knock can vanish.'],
  ['Stretch in time, same pitch', 'mostly true', 'multiply', 'The rhythm of beeps changes.'],
  ['Play faster or slower', 'depends', 'divide by the speed', 'Pitch moves with speed, so both kinds of harm are possible.'],
  ['Shift the pitch', 'depends on how far', 'same', 'By 5% an alarm mostly stays an alarm. Halved, it lands among the timers. In between, our list has no name for it.'],
  ['Play backwards', 'false for knocks and chimes', 'mirrored', 'Steady beeps and motors survive if there is no echo. For the two chimes, swap their names and the change becomes useful.'],
]} />
<Prose>Blanking rows and stretches is known as SpecAugment and <a href="https://arxiv.org/abs/1904.08779">comes from speech recognition</a>. Mixing is the most natural of all, since sounds add in real rooms too. Whatever you choose, change training clips only, after the split.</Prose>

<H2>{"10. Deeper: pretrained listeners"}</H2>
<Prose>For real sounds you would rarely start from nothing. Large networks trained on AudioSet or on unlabelled sound can be downloaded and adapted with a few hundred clips of your own. <strong>None of them was run here</strong>, because no such weights were on this machine. The numbers are the authors’ own.</Prose>
<Prose>Three routes, by what the network had to do while it learned:</Prose>
<ul><li><strong>Predict clip labels with a convolutional network.</strong> The PANNs of 2020 are trained on 1.9 million AudioSet clips. The best known, CNN14, halves the time axis five times, which brings 100 frames per second down to one step every 0.32 s.</li>
<li><strong>Predict clip labels with a transformer on patches.</strong> The Audio Spectrogram Transformer, AST (2021), cuts the table into squares of 16 bands by 16 frames, one every 10 frames, and treats them like the patches of a <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformer</a>. Its start is borrowed from photographs, and that helps: 0.459 with it, 0.366 without.</li>
<li><strong>Fill in hidden parts, without labels.</strong> BEATs (2022) hides about three quarters of the patches and predicts a code for each. The codes come from a second model that learns to turn a patch into one of a fixed set of sounds. Labels are used only afterwards.</li></ul>
<Table caption="Reported average precision over the 527 AudioSet kinds, one model each, and the time from one output or patch to the next." headings={['Model', 'Reported', 'Step in time', 'Source']} rows={[
  ['CNN14 (PANNs)', '0.431', '0.32 s', <a key="p" href="https://arxiv.org/abs/1912.10211">Kong and others, 2020</a>],
  ['AST', '0.459', '0.10 s, each patch 0.16 s wide', <a key="a" href="https://arxiv.org/abs/2104.01778">Gong and others, 2021</a>],
  ['BEATs', '0.486', '0.16 s', <a key="b" href="https://arxiv.org/abs/2212.09058">Chen and others, 2022</a>],
]} />
<Prose>Read these with care, for two reasons.</Prose>
<ul><li><strong>They are tagging scores.</strong> A model that is best at naming what is in a clip need not be good at saying when. A step of 0.32 s can hardly hit a start within 0.2 s. For events, authors add a finer output or a second training round with timed labels; one such round <a href="https://arxiv.org/abs/2409.09546">helped five different transformers</a> (Schmid and others, 2024).</li>
<li><strong>AudioSet is not one fixed thing.</strong> It is a list of videos, and videos disappear, so every group has its own copy. The OpenBEATs authors tested a released BEATs model reported at 0.480 and got 0.416 on their copy (<a href="https://arxiv.org/abs/2507.14129">2025</a>). Compare models only on the same copy.</li></ul>
<Prose>How to choose: does its time step fit your tolerance? Were its training sounds like yours? May you use it, and does it run on your device? Then test two candidates on your own homes with the split of section 9, next to the averaging baseline. With few clips, start by training only a new output layer. As of December 2026 newer encoders appear every few months, and <a href="https://arxiv.org/abs/2603.25767">a March 2026 comparison</a> found that the breadth and quality of the training labels matter, so read the evidence rather than the date.</Prose>
<Prose>Loading AST with the <Id>{"transformers"}</Id> library looks like this. It is <strong>not run</strong>: no weights here, so no output.</Prose>
<CodeBlock language="python" filename="tag_with_ast.py (not run)">{`import soundfile as sf
import torch
from transformers import ASTForAudioClassification, AutoFeatureExtractor

name = "MIT/ast-finetuned-audioset-10-10-0.4593"
extractor = AutoFeatureExtractor.from_pretrained(name)      # 16,000 Hz, 128 bands, its own mean and spread
model = ASTForAudioClassification.from_pretrained(name).eval()

x, fs = sf.read("clip.wav")                                 # one channel
inputs = extractor(x, sampling_rate=fs, return_tensors="pt")
with torch.no_grad():
    score = torch.sigmoid(model(**inputs).logits[0])        # yes or no for each kind, not a softmax
for v, k in zip(*score.topk(5)):
    print(f"{v:.2f}  {model.config.id2label[k.item()]}")`}</CodeBlock>
<Prose>Pass the sample rate every time. The extractor then refuses a wrong one instead of quietly hearing everything at the wrong pitch.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which answer, which labels? — warm-up"}</H3>
<Prose>For each request choose one name, a set of names, or events, and the cheapest labels that will do. (a) Sort a library of trimmed sound effects. (b) List which bird species sang at a site each morning. (c) Count how many times a night a baby cried. (d) Add up how long a pump ran. (e) Find holiday videos with fireworks in them.</Prose>
<details><summary>Hint</summary><Prose>Ask two things: can more than one kind be right, and does the answer contain a time, a length or a count?</Prose></details>
<details><summary>Solution</summary><Prose>(a) One name; one label per file. (b) A set of names per morning; clip labels. (c) Events, since you must separate one bout from the next, and a written rule for when a pause ends a bout. Clip labels can train the model, but you need timed labels on a test set to check the count. (d) A length: score by time. Again, timed labels at least for the test; the exact borders matter little. Yes/no labels on short pieces, say ten seconds each, are a fair second answer if ten seconds more or less do not matter. (e) One yes/no tag per video; clip labels.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Three bugs in one script — core"}</H3>
<Prose>A detector reads dB tables whose background lies near −60. It uses 16,000 samples per second, centred frames, a hop of 256 and 4 frames per output step. It found a run of steps 30 to 37. When does the event start and end? Then find what is wrong with each line below, and say how you would notice.</Prose>
<CodeBlock language="python" filename="buggy.py">{`mel = np.pad(mel, ((0, 500 - len(mel)), (0, 0)))         # dB table: fill short clips up to 500 frames
start = first_step * 256 / 16000                          # seconds
limit = best_threshold(test_scores, test_labels)          # then report F1 on the test`}</CodeBlock>
<details><summary>Hint</summary><Prose>Use the stretch formula of section 4 for the first and the last step. For the first bug: what does 0 mean on a dB scale when the background lies near −60?</Prose></details>
<details><summary>Solution</summary><Prose>Start: (4 × 30 − ½) × 256/16,000 = 1.912 s. End: (4 × 37 + 4 − ½) × 0.016 = 2.424 s.</Prose>
<Prose>Line 1 fills with 0 dB, which is far <em>louder</em> than any background. Short clips end in a wall of noise, and the model may learn “short clip” as a kind. Fill with the quiet level, or keep the length and ignore the filled steps. Look at one padded clip to see it. Line 2 forgets the 4 frames per step, so it says 0.48 s; times are four times too small and get worse along the clip. A click at a known time finds it. Line 3 tunes on the test, so the F1 is too good. Choose the limit on validation clips.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. One list, two verdicts — core"}</H3>
<Prose>Truth, in a 10 s clip: bark 0.5 to 1.1, bark 2.2 to 2.8, siren 4.0 to 9.0. Output: bark 0.6 to 2.7, siren 4.1 to 6.2, siren 6.6 to 8.9, bark 9.2 to 9.6. Score it by one-second segments and by events with the usual tolerances. Who would be happy with this detector, and who would not?</Prose>
<details><summary>Hint</summary><Prose>For the segments, list for each kind the seconds it touches. For the siren pieces, compare the distance at the end with half of the true length.</Prose></details>
<details><summary>Solution</summary><Prose>Segments. True: bark in 0, 1, 2; siren in 4 to 8; eight in all. Output: bark in 0, 1, 2 and 9; siren in 4 to 8. So 8 correct, 1 false, 0 missed: precision 0.89, recall 1.00, F1 0.94.</Prose>
<Prose>Events. The long bark starts in time but ends 1.6 s late, and 0.3 s is allowed. It does not start near the second bark. The first siren piece ends 2.8 s early, and 2.5 s is allowed. The second piece starts far too late. The last bark matches nothing. So 0 correct, 4 false, 3 missed, F1 0.</Prose>
<Prose>Someone who wants to know in which seconds there was noise is well served. For a total length the answer is rough: 2.5 s of barking were reported for 1.2 s, and squares of one second hide that. Someone who counts barks or sirens gets a wrong number every time. A shorter gap rule would separate the barks, and a longer one would join the siren pieces, so give each kind its own.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Too good to be true — core"}</H3>
<Prose>A team recorded 60 streets for ten minutes each, cut everything into four-second clips, shuffled them, and reports 97% on “tram, bus, truck or none”. In a new city the model is right half the time. What probably happened? Design a test that would have shown it, and one check that finds what the model uses instead.</Prose>
<details><summary>Hint</summary><Prose>How many clips of the same street are on each side? What does the model learn if one street has trams and another has none?</Prose></details>
<details><summary>Solution</summary><Prose>Each street gave 150 clips, so nearly every test clip had neighbours from the same street, minute and microphone in training. A street with a tram line has trams in many clips, so the sound of the place nearly names the kind. Split by street, or better by city, since a new city is what the model must handle, and report the spread over streets. To see what it uses, take clips with <em>no</em> vehicle from tram streets and see whether it still says tram. Or mix a truck into the background of a tram street and see whether the answer follows the truck. Recording trams, buses and trucks in the same streets breaks the link in the data.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Which changes are honest? — needs the deeper part of section 9"}</H3>
<Prose>You want to tell a kettle, whose whistle climbs as it boils, from the steady beeping of a reversing lorry, with timed labels. Judge six changes to training clips: (a) raise the pitch by 3%; (b) play backwards; (c) start two seconds later; (d) mix in a clip of rain; (e) make everything 10% slower at the same pitch; (f) keep only the first two seconds and stretch them to the full length.</Prose>
<details><summary>Hint</summary><Prose>For each, ask first about the name, then about the times. What makes the kettle a kettle here?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Fine for both, times unchanged; devices differ by more than that. (b) Wrong for the kettle: its whistle now sinks. The lorry survives, except for its echo. (c) Fine; add 2 s to every time and cut whatever leaves the clip, together with its label. (d) Fine; if rain is one of your kinds, add its name and times. (e) Fine for the names; divide every time by 0.9. (If you read “10% slower” as “lasts 10% longer”, multiply by 1.1. Write down which you mean.) (f) Dangerous. The first two seconds may hold no whistle yet, so the clip label may be false, and a glide stretched this much hardly climbs any more.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A quiet weekend? — core"}</H3>
<Prose>A glass-break sensor ran in one empty shop for 64 hours. It gave 7 alarms. No glass broke. Give the rate per hour and per day with its interval, and write two honest sentences for the shop’s owner. What do you still not know?</Prose>
<details><summary>Hint</summary><Prose>The function <Id>{"rate"}</Id> in <Id>{"all_day.py"}</Id> gives the interval for a count and a number of hours.</Prose></details>
<details><summary>Solution</summary><Prose>7/64 = 0.11 per hour, or 2.6 per day. For a count of 7 the interval is 2.81 to 14.42, which is 0.044 to 0.23 per hour, or 1.1 to 5.4 per day. For example: “In one closed shop over one weekend the sensor gave 7 false alarms in 64 hours, between 2 and 3 a day; anything from 1 to 5 a day would fit this result. We have not tested whether it hears real breaking glass.” Unknown are the recall, other shops, and opening hours, when dishes, voices and deliveries make more noise. If the seven alarms came within one hour, the interval is too narrow as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Build your own detector — project"}</H3>
<Prose>Use <a href="https://github.com/karolpiczak/ESC-50">ESC-50</a> (2,000 clips of 5 seconds, 50 kinds; its licence allows non-commercial use), or record three or four sounds of your own household. If people can be heard, ask them first. Hand in a page with these parts.</Prose>
<ul><li>A labelling rule, and what counts as one event.</li>
<li>A split by source. For ESC-50 use its own five folds.</li>
<li>A giveaway check and the averaging baseline.</li>
<li>A small network or a pretrained one with a new output layer, over several training seeds.</li>
<li>One long recording, at least an hour, with false alarms per hour and an interval. For ESC-50, mix its test clips into an hour of your own background noise.</li>
<li>Three mistakes you looked at, with their spectrograms, and what you would change.</li></ul>
<details><summary>Hint</summary><Prose>Start from <Id>{"sounds.log_mel"}</Id>, <Id>{"network.py"}</Id> and <Id>{"rules.py"}</Id>. ESC-50 is stored at 44,100 samples per second, so change the rate first, with a filter. Its clips have one label each and no times.</Prose></details>
<details><summary>How to judge your result</summary><ul><li>No source is on both sides, and you can show it with one line of code.</li><li>The network beats the baseline by more than the spread over folds. If it does not, you say so.</li><li>Every F1 stands with its segment length or tolerance, and every threshold comes from validation data.</li><li>The false-alarm rate has a count, hours and an interval.</li><li>The conclusion names the homes and microphones it covers. For comparison, ESC-50’s author reports that people named its clips correctly 81.3% of the time.</li></ul></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2107.05463">Mesaros, Heittola, Virtanen and Plumbley, Sound Event Detection: A Tutorial</a> (2021). The best single next read. It goes through labels, features, networks and scoring with real examples.</li>
<li><a href="https://huggingface.co/learn/audio-course/chapter4/introduction">Hugging Face audio course, unit 4</a>. Load a pretrained model and adapt it to your own kinds, step by step. It goes with section 10.</li>
<li><a href="https://dcase.community/challenge2024/task-sound-event-detection-with-heterogeneous-training-dataset-and-potentially-missing-labels">DCASE 2024, task 4</a>. A full public benchmark for events with mixed labels, with a baseline you can run.</li>
<li><a href="https://research.google.com/audioset/">AudioSet</a>. Browse the 527 kinds and listen to examples. It shows quickly how fuzzy names of sounds are.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Pages were read on 23 December 2026.</Prose>
<ul><li><a href="https://doi.org/10.3390/app6060162">Mesaros, Heittola and Virtanen (2016), Metrics for Polyphonic Sound Event Detection</a>: both ways of counting, the error rate and the tolerances of section 7.</li>
<li><a href="https://arxiv.org/abs/1810.09050">Wang, Li and Metze (2019), A Comparison of Five Multiple Instance Learning Pooling Functions for Sound Event Detection with Weak Labeling</a>: the pooling rules, their slopes and the failure of attention; Table 2 is quoted in section 5.</li>
<li><a href="https://arxiv.org/abs/1910.08440">Bilen and others (2020), A Framework for the Robust Evaluation of Sound Event Detection</a>: scoring by overlap and PSDS.</li>
<li><a href="https://arxiv.org/abs/1912.10211">Kong and others (2020), PANNs</a>, Table I for CNN14’s layers; <a href="https://arxiv.org/abs/2104.01778">Gong and others (2021), AST</a>; <a href="https://arxiv.org/abs/2212.09058">Chen and others (2022), BEATs</a>, with the patch size from <a href="https://github.com/microsoft/unilm/tree/master/beats">its code</a>; <a href="https://arxiv.org/abs/2507.14129">OpenBEATs (2025)</a>, Table 5.</li>
<li><a href="https://huggingface.co/docs/transformers/model_doc/audio-spectrogram-transformer">Transformers documentation, Audio Spectrogram Transformer</a>: the calls and settings in section 10.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; the sounds: <a href={files + 'data-provenance.md'}>how they were made</a>; <a href={files + 'sounds.py'}>the generator</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now choose between a name, tags and events, and the labels each needs; look for giveaways and build a baseline that ignores time; say which picture tricks break a sound’s name; explain what a clip label teaches each step under each pooling rule; turn scores into events and name what every rule destroys; score a list by time and by event by hand; report false alarms per hour with an interval; split by home; and say what an always-on microphone may keep.</Prose>
<Prose>Related lessons: <a href={topic('audio-sampling-spectrograms-speech-data-pipelines')}>Audio Sampling, Spectrograms & Speech Data Pipelines</a> has everything about the table itself. <a href={topic('multi-label-multi-output-learning')}>Multi-Label & Multi-Output Learning</a> goes further with several yes/no answers at once. <a href={topic('semi-supervised-learning-label-propagation-self-training-co-training')}>Semi-Supervised Learning</a> is the next tool when most of your clips have no labels at all.</Prose>
<Prose>Lessons that build on this one: <a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition & Text-to-Speech</a> looks for words instead of kinds. <a href={topic('speaker-diarization-verification')}>Speaker Diarization & Verification</a> asks who spoke when, with a scoring question much like section 7. <a href={topic('source-separation-audio-denoising-demucs-band-split-rnn')}>Source Separation & Audio Denoising</a> pulls overlapping sounds apart instead of naming them.</Prose>
<Prose><strong>In short:</strong> decide whether you need what or when. Average first. Do not treat pitch or time as a photograph’s up and left. Clip labels can teach times, but the pooling rule decides which. Print every score with its settings, count false alarms per hour, and test in homes the model has never heard.</Prose>
</section>
</div> };
