import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { LineFigure, NetworkFigure, OverlapFigure, PeaksFigure, QuestionsFigure, RecordingsFigure, SqueezeFigure, StripsFigure, TreeFigure, WeighFigure } from '../../components/lesson-labs/speaker-voices-reading-flow/SdFigures.jsx';
import { CutLab, RulesLab, Sounds, ThresholdLab } from '../../components/lesson-labs/speaker-voices-reading-flow/SdLabs.jsx';
import { Table } from '../../components/lesson-labs/speaker-voices-reading-flow/SdShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/speaker-voices/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-three-questions-about-a-voice", "1. Three questions about a voice"], ["2-one-vector-for-each-voice", "2. One vector for each voice"], ["3-learn-what-separates-voices", "3. Learn what separates voices"], ["4-accept-or-refuse", "4. Accept or refuse"], ["5-who-pays-for-a-mistake", "5. Who pays for a mistake"], ["6-what-else-is-in-the-vector", "6. What else is in the vector?"], ["7-cut-then-group", "7. Cut, then group"], ["8-score-who-spoke-when", "8. Score who spoke when"], ["9-two-people-at-once", "9. Two people at once"], ["10-use-it-on-people", "10. Use it on people"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Speaker Diarization & Verification', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="spkv-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Frames, mel bands, pitch and formants, as in Audio Sampling, Spectrograms & Speech Data Pipelines; false positives, false negatives and thresholds, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE); average linkage, as in K-Means & Hierarchical Clustering.">Turn a stretch of speech into a short list of numbers, compare two lists to decide whether they come from the same voice, find out who spoke when in a recording, and work out who pays when the answer is wrong.</LessonIntro>

<Prose opening="route">Two sittings work well, with a break after section 5. A shorter route is sections 1 to 5, the first part of 6, sections 7 and 8, the first part of 9, and section 10. On that route, skip the parts marked deeper. It is enough for all seven practices.</Prose>
<Prose>A residents’ association records its meetings to write the minutes. The recording holds every word, but not one name. Ada and Ben even speak at the same time for half a second. Somebody has to work out who spoke when, and the only evidence is the sound of the voices.</Prose>
<Prose><strong>All voices here are generated.</strong> A program, <a href={files + 'voices.py'}><Id>voices.py</Id></a>, made them from random vowels, hisses and pauses; nobody was recorded. A generated voice keeps its settings for ever. A real one changes with a cold, a mood, a language, age and a telephone line. So the error rates below show how the methods work. They say nothing about real people. You do not need to hear anything: each sound is an extra beside numbers.</Prose>

<H2>{"1. Three questions about a voice"}</H2>
<Prose>“Who is speaking?” can mean three different things:</Prose>
<QuestionsFigure />
<ul><li><strong>Verification</strong>: is this the person they claim to be? One sound is compared with one stored <strong>card</strong>, made from earlier speech of that person.</li>
<li><strong>Identification</strong>: which person in a list is this, if any? One sound is compared with every card.</li>
<li><strong>Diarization</strong>: who spoke when? The answer is a list of times with labels such as “voice 1” and “voice 2”. No names, and no cards.</li></ul>
<Prose>Diarization is what the minutes need. Names come later, from somebody who was there. But “voice 1” is not anonymous: whoever knows the meeting can tell who it is.</Prose>
<Prose>Ada, a member, adds an idea: “Then members could also change their address by phone, with their voice as the key.” That would be verification. We will treat it as a proposal and work out what it would do before anybody builds it.</Prose>
<Prose>All three questions need the same first step: a way to say how alike two pieces of speech are. The <a href={topic('spatial-audio-3d-sound-processing')}>direction</a> a sound comes from can help in a meeting room, but it belongs to a chair. When two people swap seats, it swaps with them.</Prose>

<H2>{"2. One vector for each voice"}</H2>
<Prose>From <a href={topic('audio-sampling-spectrograms-speech-data-pipelines')}>Audio Sampling</a> we have a table: one column for each frame, 10 ms apart, and one row for each mel band. What in it belongs to the speaker?</Prose>
<Prose>Vowels are told apart by their formants, the peaks that the throat and mouth give to the sound. A shorter throat moves all formants up by the same ratio. Another vowel moves them by different ratios:</Prose>
<PeaksFigure />
<Prose>So the speaker is in the table, mixed with what is said. Pitch is mixed in too. It differs between people, but one person also moves it all the time.</Prose>
<Prose>A second problem is length. One clip has 100 frames, another 600, and we want to compare them. The simplest answer is to squeeze time out: keep the <strong>mean</strong> and the <strong>spread</strong> (the standard deviation) of each band.</Prose>
<SqueezeFigure />
<Prose>With 40 bands, a clip of any length becomes 80 numbers. This list is a <strong>speaker vector</strong>. The order of the frames is lost, and that is welcome here: it does not matter in which order the vowels came. Over enough speech, the vowels average out, and what remains is closer to the voice.</Prose>
<Prose>Two vectors are compared by the cosine of the angle between them:</Prose>
<Equation>{"\\cos(\\mathbf{x},\\mathbf{y})=\\frac{\\mathbf{x}\\cdot\\mathbf{y}}{\\lVert\\mathbf{x}\\rVert\\,\\lVert\\mathbf{y}\\rVert}"}</Equation>
<Prose>For <M>{"[0.6, 0.8]"}</M> and <M>{"[0.8, 0.6]"}</M>, both of length 1, it is <M>{"0.48+0.48=0.96"}</M>. We subtract the average vector of the training clips first. Otherwise all vectors point roughly the same way, and every cosine is high.</Prose>
<Prose>Here are three clips from the generator. Two come from one voice, and the third from another. In the first clip voice 1 speaks at a usual pitch of 189 Hz, in the second at 206 Hz; voice 2 at 162 Hz.</Prose>
<Sounds label="Three generated clips" sounds={[['voice-1-first.wav', 'Voice 1, first clip'], ['voice-1-second.wav', 'Voice 1, second clip'], ['voice-2.wav', 'Voice 2']]} />
<Prose>How good is the plain vector? Not good at all, as section 4 will show. Every band counts the same, although many bands say more about the vowel or the microphone than about the voice.</Prose>

<H2>{"3. Learn what separates voices"}</H2>
<Prose>Which numbers deserve to count? Take two measurements of three voices, two clips each:</Prose>
<WeighFigure />
<Prose>As measured, clip A1 at (1, 2) is 6.08 away from A’s other clip at (2, 8), but only 3.16 from B’s clip at (4, 3). In all six cases the nearest clip belongs to another voice. Measurement 2 is loud and useless: it changes within every voice.</Prose>
<Prose>Now compare two spreads. <em>Within</em> a voice, measurement 1 varies by 0.5 and measurement 2 by 3. <em>Between</em> the voices’ means, it is 2.45 against 0.82. Divide each measurement by its spread within voices. A1 is now 2.83 from its partner and 6.01 from B, and all six clips have the right neighbour.</Prose>
<Prose>The idea behind this simple step has a full version: <strong>linear discriminant analysis</strong> (LDA). It also handles measurements that move together, and it keeps only the directions in which voices differ most compared with their own variation. It needs many voices with several clips each, to measure both spreads.</Prose>
<Program file="by_hand.py" />
<Output file="by_hand.py output">{`Three frames, two bands -> mean [3. 3.] spread [1.63 1.41]
cosine of [0.6, 0.8] and [0.8, 0.6]: 0.96

Two measurements of three voices, two clips each
voice means [[1.5, 5.0], [4.5, 6.0], [7.5, 4.0]]  spread within voices [0.5 3. ]  between voices [2.45 0.82]
raw: A1 to A2 6.08, A1 to B1 3.16; nearest: A1>B1 A2>B2 B1>A1 B2>A2 C1>B1 C2>B2
divided by the spread within voices: A1 to A2 2.83, A1 to B1 6.01; nearest: A1>A2 A2>A1 B1>B2 B2>B1 C1>C2 C2>C1

Threshold   false rejects   false accepts   of 990 members refused   of 10 impostors let in
     0.42          1 of 5            3 of 10                      198                        3
     0.50          1 of 5            2 of 10                      198                        2
     0.60          1 of 5            1 of 10                      198                        1
     0.70          2 of 5            0 of 10                      396                        0
Searching a list with 0.1% false matches per comparison: 1 people 0.1%, 100 people 9.5%, 1000 people 63.2%

Average linkage on five pieces
join [1] and [2] at 0.200; groups left: 4
join [3] and [4] at 0.250; groups left: 3
join [5] and [1, 2] at 0.350; groups left: 2
join [3, 4] and [5, 1, 2] at 0.767; groups left: 1

Two rows of yes and no: loss as listed 1.163, with the rows exchanged 0.166`}</Output>
<H3>{"A network that learns names, and forgets them"}</H3>
<Prose>LDA starts from means and spreads that we chose. A network can also learn what to look at in the frames before squeezing them:</Prose>
<NetworkFigure />
<Prose>We train it as a classifier: here is a clip, which of the 160 training voices is it? Those names are useless later, because no new person is among them. But to name 160 voices, the layer before the names must hold what separates voices. So after training we throw the last layer away and keep its input. A new person needs no training at all, only a clip.</Prose>
<Prose>This is the design of the <strong>x-vector</strong> (Snyder and others, 2018): frame layers, mean and spread, two more layers, then the training speakers’ names. The authors also added noise and echo to the training speech, and errors fell. <strong>ECAPA-TDNN</strong> (2020) refines the same plan with 192 numbers and 5,994 training speakers. In papers and libraries a speaker vector is called a <em>speaker embedding</em>. <a href={topic('loss-functions-ce-mse-focal-contrastive-triplet')}>Loss Functions</a> shows the other way to train one, with pairs and triplets.</Prose>
<Program file="vectors.py" />
<Program file="train_network.py" />
<Output file="train_network.py output">{`160 voices, 1920 clips, a new microphone for each clip, seed 0, device cpu
step   300  loss 2.256  training voices named correctly since the last line 20%
step   600  loss 0.370  training voices named correctly since the last line 74%
step   900  loss 0.077  training voices named correctly since the last line 95%
step  1200  loss 0.054  training voices named correctly since the last line 99%
saved network-many-0.pt: 168,800 weights, vectors of 64 numbers, 588 s`}</Output>
<Prose>The network has 168,800 weights. Near the end it named 99% of the training clips correctly. That number says nothing about new voices; section 4 has the test that does. On our processor, busy with other work, a training took between 9 and 21 minutes.</Prose>
<H3>{"Deeper: ask for more than the right name"}</H3>
<Prose>Naming training voices is a slightly different goal from “clips of one voice lie close together”. ECAPA-TDNN closes the gap with a <strong>margin</strong>. Each training name has a direction. Suppose a clip’s vector is 40° from the right direction and 70° from one other, and cosines are multiplied by 10 before the softmax. The right name gets probability 0.986, and the loss is 0.014: hardly anything left to learn. Now add 0.2 radians, about 11.5°, to the right angle before computing the loss. The probability drops to 0.943 and the loss rises to 0.058. The network has to bring the clip nearer than the name alone would require.</Prose>

<H2>{"4. Accept or refuse"}</H2>
<Prose>Back to Ada’s proposal. A member speaks for a while once; this is <strong>enrolment</strong>, and the average of the vectors is stored as the card. Later a caller says “I am Ada”. The program compares the caller’s vector with Ada’s card. One such comparison is a <strong>trial</strong>. If the cosine reaches a threshold <M>{"\\tau_v"}</M>, the caller is accepted.</Prose>
<Prose>Take fifteen trials, five with the right person and ten with somebody else:</Prose>
<LineFigure />
<Prose>There are two ways to be wrong. A <strong>false reject</strong> turns the right person away. A <strong>false accept</strong> lets somebody else in. In <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a> these are false negatives and false positives. Moving the threshold trades one for the other:</Prose>
<Table caption="Fifteen trials at four thresholds" headings={['Threshold', 'False rejects', 'False accepts']} rows={[['0.42', '1 of 5', '3 of 10'], ['0.50', '1 of 5', '2 of 10'], ['0.60', '1 of 5', '1 of 10'], ['0.70', '2 of 5', '0 of 10']]} />
<Prose>At 0.50 both rates are 20%. The value where the two rates meet is the <strong>equal error rate</strong>, EER. It sums up a method in one number, so papers like it. It is not advice. On these scores 0.60 is simply better than 0.50: as many false rejects and fewer false accepts. And “0 of 10” at 0.70 does not mean never; ten trials cannot show a rate of 1%.</Prose>
<Prose>One more trap: the EER is read from the very scores it reports on. A working system does not have the answers. It needs a threshold fixed beforehand, on other voices.</Prose>
<H3>{"Three methods on new generated voices"}</H3>
<Prose>We chose LDA’s two settings (12 combinations) and every threshold on 40 development voices. The network had one setting and three training seeds. Then we scored 60 new generated voices once: three clips of 6 seconds for each card, seven clips for testing, each clip through a new random microphone, and clip loudness removed.</Prose>
<Prose>First a check for giveaways. Loudness alone, noise alone and the microphone’s settings alone each give an EER between 48% and 52%, which is guessing. The measured pitch alone gives 34%. For separate clips it is a weak clue, because our speakers move it by about 3 semitones from clip to clip (a semitone is a factor of about 1.06 in pitch; twelve make an octave, a factor of 2). Section 8 shows that it is a much stronger one inside a conversation. Now the three methods:</Prose>
<Table caption="60 new generated voices: 420 trials with the right voice, 24,780 with another. Thresholds from development" headings={['Method', 'False rejects', 'False accepts', 'EER read from the test']} rows={[['plain mean and spread', '38.8%', '36.3%', '37.6%'], ['LDA', '6.2%', '8.3%', '7.2%'], ['network, seed 0', '2.1%', '1.9%', '1.9%'], ['network, seed 1', '1.0%', '1.9%', '1.5%'], ['network, seed 2', '1.7%', '2.3%', '1.9%']]} />
<Prose>The network is ahead of LDA, and LDA is far ahead of the plain vector. The mean EER of the three networks is 3.4 to 7.7 points below LDA’s (95% interval from drawing the 60 voices again and again). The interval covers other test voices. It does not cover other training voices or other settings. All three networks and this LDA learned from one set of 160 voices. LDA trained on four other sets gave 7.4% to 8.8%, so the set shown here is LDA’s best of five; we did not train the network on the others. LDA was not neglected: we tried 12 settings for it and one for the network, and both learned from the same 1,920 clips, LDA from two fixed halves of each and the network from random cuts of 1.5 seconds. LDA chose the smallest shrinkage we offered, 0.01. In a reviewer’s later check, smaller values, with the number of directions chosen again, gave it an EER of 6.7% to 7.4%, which changes nothing here. But this is a result about our generator. Its voices never change, which no real voice can promise.</Prose>
<Prose>The totals hide who is behind them. LDA refused 26 of the 420 right clips. Of the 60 voices, 46 were never refused; one was refused in 5 of its 7 clips. With the first network 53 were never refused.</Prose>
<Prose>A second threshold was set so that at most 1% of the wrong voices got in on development. On the new voices 1.3% to 1.7% got in, with every method. A threshold carries over roughly, not exactly. The price also differs: LDA then refused 25% of the right clips, the networks 2% to 3%.</Prose>
<Program file="verify.py" />
<Output file="verify.py --again output">{`Generated voices with fixed settings: these rates say nothing about real people.
Test: 60 new voices, 420 same-voice trials, 24780 other-voice trials

Not the voice, or only one part of it    equal error rate
level only                                47.9%
noise floor only                          51.7%
measured pitch only                       34.1%
microphone settings only                  49.3%

             threshold for equal error     threshold for 1% false accepts     equal error rate
method       false reject  false accept     false reject  false accept     read from the test
plain              38.8%         36.3%            92.1%         1.36%              37.6%
LDA                 6.2%          8.3%            25.2%         1.49%               7.2%
network 0           2.1%          1.9%             2.9%         1.26%               1.9%
network 1           1.0%          1.9%             1.7%         1.48%               1.5%
network 2           1.7%          2.3%             1.9%         1.67%               1.9%

Equal error rate by length of the test clip
method          0.5 s   1.5 s     3 s     6 s
plain          40.7%   38.3%   36.9%   37.6%
LDA            21.2%   14.0%    9.6%    7.2%
network 0      13.4%    4.0%    2.9%    1.9%
network 1      10.9%    4.3%    2.4%    1.5%
network 2      11.9%    4.5%    2.6%    1.9%
The same, false rejects / false accepts at the threshold fixed for 6 s clips
LDA           77.9 /  1.3%  33.8 /  3.9%  15.5 /  6.2%   6.2 /  8.3%
network 0     81.7 /  0.2%  21.2 /  0.8%   5.7 /  1.4%   2.1 /  1.9%

LDA, equal-error threshold: 26 of 420 own clips refused; 46 of 60 voices never refused
  most refused (voice: times of 7): 19: 5, 30: 4, 48: 3, 1: 2, 55: 2, 56: 2
  others let in: 2046 of 24780; five claimed voices with most:  40: 92 of 413, 36: 87 of 413, 46: 86 of 413, 28: 78 of 413, 56: 77 of 413

network 0, equal-error threshold: 9 of 420 own clips refused; 53 of 60 voices never refused
  most refused (voice: times of 7): 14: 2, 42: 2, 7: 1, 21: 1, 26: 1, 51: 1
  others let in: 459 of 24780; five claimed voices with most:  45: 37 of 413, 36: 32 of 413, 4: 24 of 413, 23: 21 of 413, 46: 18 of 413

95% intervals, 1,000 draws of 60 voices, in points
LDA                        5.0 to   9.5
network, mean of three     1.0 to   2.5
network minus LDA         -7.7 to  -3.4`}</Output>
<Program file="other_training_sets.py" />
<Output file="other_training_sets.py output">{`Generated voices with fixed settings: these rates say nothing about real people.
training voices   equal error rate, 60 test voices   cut from development   DER, 36 test conversations
7101                         7.2%                       0.725                     29.9%   the set used in the lesson
7102                         7.4%                       0.725                     30.5%
7103                         8.5%                       0.800                     31.5%
7104                         8.1%                       0.725                     30.9%
7105                         8.8%                       0.800                     32.6%
range                        7.2 to 8.8%                                          29.9 to 32.6%`}</Output>

<H2>{"5. Who pays for a mistake"}</H2>
<Prose>Suppose the association gets 1,000 calls, and 10 of them come from impostors. Use the rates of the fifteen trials. At 0.50 a fifth of the 990 members are refused: <strong>198 people</strong>. A fifth of the impostors get in: 2. The two percentages are equal, and the two numbers are not alike at all, because honest callers are so many.</Prose>
<Prose>So a threshold needs prices. Say an hour of help for a refused member costs 1, and an address changed by a stranger costs 50:</Prose>
<Table caption="Cost of 1,000 calls with 10 impostors, with the rates of the fifteen trials" headings={['Threshold', 'Members refused', 'Impostors let in', 'Cost']} rows={[['0.50', '198', '2', '198 + 100 = 298'], ['0.60', '198', '1', '198 + 50 = 248'], ['0.70', '396', '0', '396 + 0 = 396']]} />
<Prose>With these prices 0.60 is the best of the three. With other prices another one wins. The formula is the <strong>detection cost</strong> used in NIST’s speaker evaluations: each error rate, times its price, times how common that kind of trial is.</Prose>
<Prose>Now try it on generated voices. The lab shows the scores of the first network (seed 0) for 12 of the 60 test voices, the first twelve, numbered from 0 as in the output above. It opens at the threshold that development chose for equal errors. Move it, and watch the right-hand column as well as the totals: are the refusals spread evenly?</Prose>
<ThresholdLab />
<Prose>They are not. At 0.66, voice 7 is refused in 3 of its 7 clips, and none of the other eleven is refused at all. At 0.80 ten clips are refused, and five of them are voice 7’s. At 0.60 it is also the voice under whose name most others get in: 5 of 77 claims.</Prose>
<H3>{"An average hides people"}</H3>
<Prose>The price of a refusal is not paid by “the members”. It is paid by the same few members, call after call. In a study of an open model on a public benchmark, Hutiri and Ding (2022) kept one threshold for everybody and compared groups with the overall rates:</Prose>
<Table caption="Error rates at one common threshold, as a multiple of the overall rate (VoxCeleb1-H; Hutiri and Ding, 2022, table 5)" headings={['Group, as labelled in the paper', 'Speakers', 'False accepts', 'False rejects']} rows={[['UK, female', '88', '7.9 times', '0.62 times'], ['India, female', '11', '13.0 times', '1.25 times'], ['US, male', '431', '1.0 times', '1.0 times']]} />
<Prose>With 88 speakers, the first row is firmer evidence than the second, with 11. Trials in this test pair people of the same gender and nationality, and nationality was taken from Wikipedia. A high false-accept rate means that such a member’s account is easier to enter for a stranger with a similar voice. So always look at errors by person and by group, and count the people behind each number.</Prose>
<H3>{"Searching is harder than checking"}</H3>
<Prose>If one comparison goes wrong with a chance of 0.1%, a search through 100 cards goes wrong with a chance of <M>{"1-0.999^{100}=9.5\\%"}</M>, and through 1,000 cards 63%. This treats comparisons as independent, which is only roughly true. The direction is certain: the longer the list, the more innocent people it points to.</Prose>
<H3>{"A voice can be copied"}</H3>
<Prose>In February 2023 the journalist Joseph Cox got into their own account at Lloyds Bank with a generated copy of their own voice. The copy was made from about five minutes of speech. The phone line also asked for the date of birth, and several tries failed before one passed. The bank answered that its voice check is optional, that it trusts it more than questions about personal facts, and that it knew of no fraud of this kind against its customers. One case is not a rate. But a voice is not a secret: everyone who has heard you has heard it, and you cannot change it like a password. The organisers of the ASVspoof 5 challenge (2024) report that attacks with generated speech clearly degrade the systems they compared against, and that the entries to the challenge improved substantially on them.</Prose>
<Prose>The proposal therefore looks weak. Any version of it would need the members’ explicit consent, a way in without a voice check that is just as quick, a second proof for risky changes, and deletion on request. We come back to it at the end.</Prose>

<H2>{"6. What else is in the vector?"}</H2>
<Prose>Suppose every member enrols at home, always on their own phone. In our test Ada is always recognised. Did the program learn Ada, or Ada’s phone?</Prose>
<Prose>To find out, we made 40 new generated voices speak through the same 8 microphones and built three kinds of trials:</Prose>
<ul><li><strong>across</strong>: every trial compares two different microphones;</li>
<li><strong>hard</strong>: the same voice on two microphones, against different voices on the same one. The microphone now points to the wrong answer;</li>
<li><strong>careless</strong>: the same voice on the same microphone, against different voices on different ones. This is what you get when everybody is tested on their own phone.</li></ul>
<Prose>We also changed the training. In one version every training clip has a new microphone. In the other, every training voice has a single microphone, as if each person had been recorded once, at home.</Prose>
<Table caption="40 new generated voices on the same 8 microphones: EER for one 3-second clip against another. LDA: mean of five sets of training voices. Network: one seed" headings={['Method and its training', 'across', 'hard', 'careless']} rows={[['plain mean and spread', '44.7%', '67.5%', '19.7%'], ['LDA, a new microphone for each clip', '14.6%', '19.1%', '10.7%'], ['LDA, one microphone for each voice', '35.2%', '59.0%', '5.1%'], ['network, a new microphone for each clip', '5.6%', '6.4%', '4.4%'], ['network, one microphone for each voice', '26.1%', '52.4%', '1.2%']]} />
<Prose>Read the last two rows. In the careless test the network trained on one microphone for each voice is the best of all, with 1.2%. In the hard test it is no better than guessing. It had learned the microphone, which was a perfect clue to the name in its training. LDA does the same in all five training sets. An EER above 50% means that the score points the wrong way: a stranger on the same microphone looks more like you than you do on another one.</Prose>
<Prose>So a test on everybody’s own phone cannot answer our question, and it can prefer the worse program. Record people on several devices and days, for training and for testing. If you cannot, test at least “same person, other phone” against “other person, same phone”.</Prose>
<H3>{"Deeper: take the microphone out"}</H3>
<Prose>A microphone multiplies each frequency by a fixed factor. In a logarithmic table that becomes a fixed amount added to each band in every frame. So subtract from each band its own mean over the clip, and a fixed microphone is gone. Noise is not, because it adds before the logarithm.</Prose>
<Prose>The price is easy to see in section 2: the means were half of our vector, and they also carried the voice.</Prose>
<Prose>Without the means, 40 numbers are left. LDA on them gets settings of its own, chosen on development voices by the same rule as LDA on all 80. Every row chose the smallest shrinkage we offered. In a reviewer’s later check with smaller values, taking the means away after good training cost about 5 points instead of 2.4. The directions of the results stayed the same.</Prose>
<Table caption="LDA on the hard trials, 40 generated voices. Means of five sets of training voices, with the lowest and highest set" headings={['Training', 'all 80 numbers', 'means removed, 40 numbers']} rows={[['a new microphone for each clip', '17.6% (16.1 to 18.5)', '20.0% (19.5 to 21.2)'], ['one microphone for each voice', '57.8% (57.2 to 58.2)', '49.5% (47.7 to 50.9)']]} />
<Prose>After good training the repair costs a little, 2.4 points on average. After bad training it helps by 8 points, and the result is still no better than guessing. Both directions hold in each of the five training sets. In this test, varied microphones in the training clips helped far more than the repair.</Prose>
<Prose><strong>This table is a correction.</strong> At first we kept 40 directions in every row, a setting chosen for 80 numbers. With only 40 numbers left, LDA then drops nothing. Those rows gave 32.9% and 48.3% with the means removed, and we wrongly concluded that the repair does great harm. We had seen these results, and a reviewer’s rerun, before we fixed the new rule. The two LDA rows of the earlier table keep the old setting, so they differ slightly from the middle column here.</Prose>
<H3>{"Deeper: what makes a generated voice a voice?"}</H3>
<Prose>Generated voices could also have a giveaway that no real voice has. So we switched off the settings that differ between voices, one group at a time:</Prose>
<Table caption="30 generated voices, EER for one 3-second clip against another, by what differs between the voices. LDA from one set of training voices, the network from one seed" headings={['What differs', 'LDA', 'Network, seed 0']} rows={[['everything', '14.9%', '4.7%'], ['throat length and pitch', '22.0%', '15.3%'], ['everything but the throat length', '21.6%', '8.0%'], ['usual pitch only', '43.8%', '44.3%'], ['nothing', '50.0%', '50.0%']]} />
<Prose>With nothing different, both guess, as they must. No single setting carries the result. Without the throat length, a voice still has its own shifts of the vowels, the tone of its source and its pitch, and the network still reaches 8.0%. Pitch alone is almost useless between these separate clips, where speakers move it by about 3 semitones.</Prose>
<Program file="inside_the_vector.py" />
<Output file="inside_the_vector.py output">{`Generated voices with fixed settings: these rates say nothing about real people.
Equal error rate, one 3 s clip against another, 40 new voices on the same 8 microphones
across:   every trial compares two microphones
hard:     same voice on two microphones, other voices on one
careless: same voice on one microphone, other voices on two

                                                    across    hard   careless
plain                                                44.7%   67.5%     19.7%
plain, each band's mean removed                      45.8%   68.7%     20.9%
LDA, trained on many microphones, mean of 5          14.6%   19.1%     10.7%
     single training sets, hard: 17.5 18.8 19.9 19.0 20.3   careless: 11.3 11.3 10.9 10.0 10.0
LDA, trained on one microphone per voice, mean of 5   35.2%   59.0%      5.1%
     single training sets, hard: 58.7 58.2 59.4 59.3 59.5   careless: 4.7 5.3 4.7 5.6 5.0
network 0, many microphones                           5.6%    6.4%      4.4%
network 0, one microphone per voice                  26.1%   52.4%      1.2%

Which settings differ between the 30 voices        LDA   network 0   (LDA: training voices 7101)
everything                                       14.9%       4.7%
throat and pitch only                            22.0%      15.3%
everything but the throat                        21.6%       8.0%
pitch only                                       43.8%      44.3%
nothing                                          50.0%      50.0%`}</Output>
<Program file="band_means.py" />
<Output file="band_means.py output">{`Generated voices with fixed settings: these rates say nothing about real people.
Settings by the lowest development equal error rate, mean of five training sets
new microphone for each clip, means kept       30 directions, shrinkage 0.01: 6.2%   (40 directions, 0.01: 6.5%)
new microphone for each clip, means removed    20 directions, shrinkage 0.01: 6.8%   (40 directions, 0.01: 10.1%)
one microphone for each voice, means kept      60 directions, shrinkage 0.01: 17.0%   (40 directions, 0.01: 18.3%)
one microphone for each voice, means removed   30 directions, shrinkage 0.01: 15.1%   (40 directions, 0.01: 15.5%)

Settings chosen for each arm
equal error rate, mean of five                across   hard  careless
new microphone for each clip, means kept        14.1%   17.6%     10.7%    hard, by training set: 16.1 17.7 18.2 17.3 18.5
new microphone for each clip, means removed     16.9%   20.0%     13.0%    hard, by training set: 19.6 19.6 20.3 19.5 21.2
one microphone for each voice, means kept       34.1%   57.8%      6.0%    hard, by training set: 57.4 57.2 58.2 58.0 58.2
one microphone for each voice, means removed    28.8%   49.5%      7.9%    hard, by training set: 48.9 47.7 50.9 50.4 49.4

First version: 40 directions, shrinkage 0.01 in every arm
equal error rate, mean of five                across   hard  careless
new microphone for each clip, means kept        14.6%   19.1%     10.7%    hard, by training set: 17.5 18.8 19.9 19.0 20.3
new microphone for each clip, means removed     20.9%   32.9%     11.6%    hard, by training set: 32.0 32.6 33.2 33.8 32.8
one microphone for each voice, means kept       35.2%   59.0%      5.1%    hard, by training set: 58.7 58.2 59.4 59.3 59.5
one microphone for each voice, means removed    28.5%   48.3%      9.7%    hard, by training set: 47.6 46.8 49.8 49.3 48.2`}</Output>

<H2>{"7. Cut, then group"}</H2>
<Prose>Back to the minutes. One recording, several people, and nobody has enrolled. A classic system works in steps:</Prose>
<ol><li>Find the parts with speech.</li><li>Cut them into short <strong>pieces</strong>, and turn each piece into a vector.</li><li>Group the pieces whose vectors are alike. Each group is one voice.</li></ol>
<Prose>We call the time in which one person speaks without a break a <strong>stretch</strong>. How long should a piece be? A long piece gives a steadier vector, but may hold two people. A short one is purer, and says less about the voice:</Prose>
<Table caption="Generated voices: EER when only the test clip gets shorter; the card stays at three clips of 6 seconds" headings={['Test clip', 'LDA', 'Network, three seeds']} rows={[['0.5 s', '21.2%', '10.9 to 13.4%'], ['1.5 s', '14.0%', '4.0 to 4.5%'], ['3 s', '9.6%', '2.4 to 2.9%'], ['6 s', '7.2%', '1.5 to 1.9%']]} />
<Prose>Short clips also have lower cosines. With the threshold fixed for 6-second clips, the first network refuses 2% of the right clips at 6 s, 21% at 1.5 s and 82% at 0.5 s. A threshold belongs to a length.</Prose>
<Prose>We take pieces of 1.5 seconds, a new one every 0.75 seconds.</Prose>
<Prose>Then we group. Here are five pieces with their cosines. <a href={topic('k-means-hierarchical-clustering')}>Average linkage</a> joins the two closest groups again and again; the height of a join is 1 minus the mean cosine between the two groups.</Prose>
<TreeFigure />
<Prose>Pieces 1 and 2 join at <M>{"1-0.80=0.20"}</M>, and 3 and 4 at 0.25. Piece 5 has cosine 0.60 with piece 1 and 0.70 with piece 2, so it joins their group at 0.35. The last join is at 0.77.</Prose>
<Prose>Where you cut the tree decides <strong>how many people were in the room</strong>. At 0.5 there are two, at 0.3 there are three, at 0.8 only one. The data does not decide this alone. If you know the number, cut to get it. If not, choose the cut on other recordings, before you look at this one.</Prose>
<Prose>This is a generated conversation of the kind we test on, 12 seconds of it, with stretches of voice B from 0.5 to 3.6 s, voice C from 3.0 to 7.7 s, voice B again from 6.4 to 11.3 s, and a last short bit of B after a pause:</Prose>
<Sounds label="A generated conversation" sounds={[['conversation.wav', 'Play 12 seconds']]} />
<Prose>In the lab, the network’s vectors are fixed, and you choose the cut for three whole test conversations, numbered 0, 1 and 2. Which cut is right for conversation 0, and does it also suit the other two? The letter beside a group is the true voice it was matched to; a dash means none.</Prose>
<CutLab />
<Prose>Any cut from 0.85 to 1.05 finds the two voices of conversation 0. Conversation 1 needs 0.70 for its three voices, and conversation 2 needs 0.75 for its four. No single cut suits all three. The cut that was best on development, 0.65, finds too many groups in each.</Prose>
<H3>{"Deeper: other ways to group"}</H3>
<Prose>Spectral clustering treats pieces as points joined by their likeness and reads the number of groups from a gap in a list of eigenvalues. VBx, named by the pyannote system of section 10, models the pieces with a hidden Markov model: each voice is a state, and staying is more likely than changing. <a href={topic('hidden-markov-models-hmm')}>Hidden Markov Models (HMM)</a> explains the machinery.</Prose>

<H2>{"8. Score who spoke when"}</H2>
<Prose>How good is a list of times and labels? The labels themselves do not matter: if the output says “voice 2” wherever Ada speaks, that is fine. So first match the output’s labels to the true speakers, one to one, so that they share as many seconds as possible. Do this once for the whole recording. Then count three kinds of wrong time:</Prose>
<StripsFigure />
<ul><li><strong>missed</strong>: somebody speaks and the output has nobody for it, here 0.5 s of B while A still speaks;</li>
<li><strong>false</strong>: the output has a voice where nobody speaks, 0.5 s at the end;</li>
<li><strong>confused</strong>: a voice is there, but the wrong one, 1 s from 6 to 7.</li></ul>
<Prose>Divide by the time that people really spoke. Where two speak at once, it counts twice, so A’s 6 s and B’s 3.5 s make 9.5 s:</Prose>
<Equation>{"\\begin{aligned}\\text{DER}&=\\frac{\\text{missed}+\\text{false}+\\text{confused}}{\\text{speaker time}}\\\\&=\\frac{0.5+0.5+1}{9.5}=21.1\\%\\end{aligned}"}</Equation>
<Prose>This is the <strong>diarization error rate</strong>. It is not a share that ends at 100%: false speech can push it higher.</Prose>
<H3>{"One output, three scores"}</H3>
<Prose>People who mark speech by hand do not agree to the tenth of a second. Many papers therefore leave out a short time around every true edge. We call it the <strong>tolerance</strong>; papers and tools say <em>collar</em>. Some also leave out all time in which two people speak. Try both, and move the edge that is wrong:</Prose>
<RulesLab />
<Prose>With the edge at 6 s the same output scores 21.1% when everything counts, 17.6% without overlap, and 14.3% with 0.25 s of tolerance. A quarter of a second on each side also swallows the whole overlap here, the hardest part of the recording. So a DER without its rules cannot be compared with anything. Read the tool’s manual, too: in <Id>pyannote.metrics</Id>, the setting <Id>collar=0.5</Id> means 0.25 s on each side.</Prose>
<H3>{"The quiet member"}</H3>
<Prose>Ada speaks for 50 seconds, Ben for 45, Cleo for 5. The output gives Cleo’s words to Ben. The DER is 5%: an excellent score, and Cleo is missing from the minutes. The <strong>Jaccard error rate</strong>, JER, asks for each true speaker separately: what part of the time that they <em>or</em> their matched label cover is not shared? Ada has 0, Ben <M>{"5/50=10\\%"}</M>, Cleo 100%. The mean is 36.7%. DER weighs seconds, and JER weighs people.</Prose>
<Program file="der.py" />
<Output file="der.py output">{`Hand cases                                  DER   expected
only the names are exchanged               0.0%     0.0%
the longest match first would fail        38.5%    38.5%
a second output voice over one speaker    50.0%    50.0%
touching stretches of one speaker          0.0%     0.0%
three speakers, two output voices         37.5%    37.5%
no output at all                         100.0%   100.0%

Ten seconds, one output, three rules     missed  false  confused  speaker time   DER    JER
everything counts                         0.50   0.50     1.00         9.5 s   21.1%  27.6%
overlap left out                          0.00   0.50     1.00         8.5 s   17.6%  27.4%
0.25 s around each true edge left out     0.00   0.25     0.75         7.0 s   14.3%  24.1%

The quiet member is merged into B: DER   5.0%  JER  36.7%
Error by member: {'A': 0.0, 'B': 0.1, 'C': 1.0}
refused: truth is empty: without true speech there is nothing to divide by
refused: truth: a stretch must have 0 <= start < end, not (3, 2, 'A')
refused: truth: a stretch must have 0 <= start < end, not (0, nan, 'A')
refused: truth: a stretch needs a name, not (0, 1, None)
refused: truth: each row must be (start, end, name), not 'A'`}</Output>
<Prose>The first block is a test of the scorer itself. In its second line, a careless program that matches the longest shared time first would report 61.5%.</Prose>
<H3>{"Look at the recordings before the mean"}</H3>
<Prose>We ran the whole chain on generated conversations of one minute with 2, 3 or 4 voices. The cut was chosen on 24 development conversations, and 36 new ones were scored once. No tolerance, overlap counted, and the true speech times were given, so that only the grouping is tested.</Prose>
<RecordingsFigure />
<Prose>Each bar is one conversation, grouped by the first network. The best has a DER of 4%, the worst 54%, and the middle one 20%. All together, 22.7% of the speaker time is wrong. A single number would have hidden that spread.</Prose>
<Prose>What went wrong in the worst ones? We looked afterwards (<Id>look_afterwards.py</Id>, in the folder with the other programs). In recording 17 (numbers as in the output below), with four voices, the tree gave only two groups. In recording 25 it gave seven groups for three voices. In recording 6 it gave two groups for two voices, the right number, and still 45% was wrong: one group took nearly everything. One likely reason is that these two voices are alike. Pieces that hold two voices are the other weak point. 41% of them landed in a wrong group, against 9% of the pieces with one voice.</Prose>
<Table caption="36 generated conversations of 60 s: DER with no tolerance and overlap counted; true speech times given unless stated. A dash: not tried" headings={['Method', 'Cut from development', 'Number of voices given', 'Own speech detector']} rows={[['rule: everything is one voice', '54.2%', '–', '–'], ['rule: two voices take turns after every pause', '52.7%', '–', '–'], ['measured pitch alone (added after scoring)', '39.1%', '37.3%', '–'], ['plain mean and spread', '52.9%', '49.8%', '55.5%'], ['LDA', '29.9%', '26.0%', '36.8%'], ['network, seed 0', '22.7%', '21.2%', '26.3%'], ['network, seed 1', '20.2%', '17.2%', '24.7%'], ['network, seed 2', '20.5%', '17.6%', '24.7%']]} />
<Prose>The first two rows are rules that do not listen at all, and the plain vector does no better than they do. The third row listens to one number only: the measured pitch of each piece, grouped with a cut chosen on development. We added it after the main scores were known. It beats the plain vector clearly, by 9.8 to 17.9 points. So a simple clue can be worth more than 80 unweighted numbers.</Prose>
<Prose>That row is partly a property of our voices. Inside one conversation the generator moves a voice’s pitch by only about 1 semitone from stretch to stretch, against about 3 between separate clips. Livelier speakers would make pitch a weaker clue. LDA is still ahead of it, by 3.2 to 15.5 points, and the networks by 13.1 to 23.2.</Prose>
<Prose>The networks are again ahead of LDA, by 5.6 to 12.1 points. All these ranges are 95% intervals from drawing the 36 recordings again and again. They cover other recordings, not other training voices or settings. LDA trained on the four other sets scored 30.5% to 32.6%, so its row here is again the best of five. Smaller gaps should not be trusted: 36 recordings leave a single DER uncertain by 3 to 5 points either way. Knowing the number of voices lowered the DER for all six, by 1.5 to 3.9 points. That is a consistent direction and too small to be sure of its size. Finding the speech ourselves made all five worse.</Prose>
<Prose>One shortcut failed. If two clips count as the same voice above the threshold of section 4, why not use it as the cut? With it, the networks scored 49.8% to 55.0%, no better than the rules. As a cut, that threshold joins groups only above a mean cosine of about 0.62. The cuts chosen on development join down to 0.30 to 0.375. It was fixed for a 6-second clip against a card of three clips, not for pieces of 1.5 seconds against each other, and it leaves far too many groups.</Prose>
<Program file="diarize.py" />
<Output file="diarize.py --again output">{`Generated voices with fixed settings: these rates say nothing about real people.
36 test conversations of 60 s. Shares of speaker time; overlap counted.

                                                       missed  false  confused   DER   with 0.25 s tolerance   JER
rule, one voice                                         10.4%   0.0%    43.8%   54.2%           52.7%            80.5%
rule, a new voice after every pause                     10.4%   0.0%    64.1%   74.6%           72.6%            75.2%
rule, two voices in turn                                10.4%   0.0%    42.3%   52.7%           51.2%            71.2%
plain, count unknown                                    10.4%   0.0%    42.5%   52.9%           51.5%            77.0%
LDA, count unknown                                      10.4%   0.0%    19.4%   29.9%           25.7%            38.8%
network 0, count unknown                                10.4%   0.0%    12.3%   22.7%           17.4%            28.2%
network 1, count unknown                                10.4%   0.0%     9.8%   20.2%           14.8%            25.1%
network 2, count unknown                                10.4%   0.0%    10.1%   20.5%           15.9%            26.6%
plain, count given                                      10.4%   0.0%    39.4%   49.8%           48.2%            66.5%
LDA, count given                                        10.4%   0.0%    15.6%   26.0%           22.1%            37.3%
network 0, count given                                  10.4%   0.0%    10.8%   21.2%           16.7%            29.1%
network 1, count given                                  10.4%   0.0%     6.7%   17.2%           12.4%            22.5%
network 2, count given                                  10.4%   0.0%     7.2%   17.6%           12.7%            23.2%
plain, threshold reused                                 10.4%   0.0%    42.7%   53.1%           51.8%            75.5%
LDA, threshold reused                                   10.4%   0.0%    43.6%   54.0%           50.0%            55.4%
network 0, threshold reused                             10.4%   0.0%    44.6%   55.0%           49.6%            55.6%
network 1, threshold reused                             10.4%   0.0%    39.4%   49.8%           43.8%            50.1%
network 2, threshold reused                             10.4%   0.0%    41.3%   51.7%           46.0%            51.6%
plain, own detector                                     12.0%   2.0%    41.5%   55.5%           51.8%            77.1%
LDA, own detector                                       12.0%   2.0%    22.8%   36.8%           30.1%            45.3%
network 0, own detector                                 12.0%   2.0%    12.3%   26.3%           18.4%            32.0%
network 1, own detector                                 12.0%   2.0%    10.7%   24.7%           16.7%            29.1%
network 2, own detector                                 12.0%   2.0%    10.7%   24.7%           17.3%            30.5%
plain, own detector, count given                        12.0%   2.0%    38.4%   52.4%           48.7%            67.4%
LDA, own detector, count given                          12.0%   2.0%    15.6%   29.5%           23.1%            39.4%
network 0, own detector, count given                    12.0%   2.0%    10.0%   24.0%           17.1%            30.6%
network 1, own detector, count given                    12.0%   2.0%     7.7%   21.6%           14.2%            27.0%
network 2, own detector, count given                    12.0%   2.0%     8.7%   22.7%           15.4%            28.4%
plain, count given, second voice from the answer         0.0%   0.0%    42.1%   42.1%           43.2%            60.8%
LDA, count given, second voice from the answer           0.0%   0.0%    18.0%   18.0%           16.8%            30.5%
network 0, count given, second voice from the answer     0.0%   0.0%    12.7%   12.7%           11.1%            21.8%
network 1, count given, second voice from the answer     0.0%   0.0%     9.0%    9.0%            7.1%            16.2%
network 2, count given, second voice from the answer     0.0%   0.0%     9.1%    9.1%            7.3%            16.2%

Count unknown, by number of voices     2       3       4     right count
plain                                42.6%   56.3%   60.0%       4 of 36
LDA                                  28.1%   25.7%   35.6%      10 of 36
network 0                            22.2%   18.5%   27.2%      11 of 36
network 1                            16.5%   18.8%   25.3%       9 of 36
network 2                            19.9%   17.7%   23.8%      12 of 36

LDA, count unknown: the six worst recordings hold 31% of the wrong time; middle recording 24.9%
  recording: DER, voices found of true: 6: 67%, 8 of 2; 20: 54%, 2 of 4; 1: 51%, 4 of 3; 25: 49%, 5 of 3; 0: 49%, 7 of 2; 9: 47%, 5 of 2

network 0, count unknown: the six worst recordings hold 34% of the wrong time; middle recording 20.1%
  recording: DER, voices found of true: 25: 54%, 7 of 3; 17: 50%, 2 of 4; 6: 45%, 2 of 2; 5: 41%, 3 of 4; 0: 37%, 6 of 2; 20: 35%, 5 of 4

95% intervals, count unknown, 1,000 draws of recordings within 2, 3 and 4 voices, in points
LDA                       25.1 to  34.8
network, mean of three    18.1 to  24.4
network minus LDA        -12.1 to  -5.6`}</Output>
<Program file="pitch_only.py" />
<Output file="pitch_only.py output">{`Generated voices with fixed settings: these rates say nothing about real people.
Development: best cut 3.5 semitones, DER 32.8%; one step lower 33.0%, higher 33.0%

36 test conversations           missed  confused    DER    JER
pitch alone, count unknown       10.4%     28.6%  39.1%  56.4%
pitch alone, count given         10.4%     26.9%  37.3%  52.5%
by number of voices, count unknown: 2: 34.3%, 3: 34.1%, 4: 48.5%

DER minus that of pitch alone, count unknown, in points: value, 95% interval over recordings
plain                     13.9      9.8 to  17.9
LDA                       -9.2    -15.5 to  -3.2
network, mean of three   -17.9    -23.2 to -13.1`}</Output>

<H2>{"9. Two people at once"}</H2>
<Prose>In our test every method missed 10.4% of the speaker time, although it was told exactly when somebody speaks. The reason is in the design. A piece gets one label, so when two people speak, one of them must be missed:</Prose>
<OverlapFigure />
<Prose>One repair keeps the chain. A detector finds the moments with two voices, and there the second-nearest group is added. To see the most this could give, we took those moments from the truth. With the number of voices given, the three networks went from 21.2%, 17.2% and 17.6% to 12.7%, 9.0% and 9.1%. A real detector of overlap would make its own mistakes and gain less.</Prose>
<Prose>The other repair changes the output. Ask a network, for every short step of time, a yes-or-no question for <em>each</em> voice. Two yeses at once are then normal. Such <strong>end-to-end</strong> models were proposed for diarization by Fujita and others in 2019 under the name EEND.</Prose>
<H3>{"Deeper: which row is whose?"}</H3>
<Prose>Training needs a comparison with the truth, and here a familiar problem returns. The network has no reason to put A in the first row. Take the truth of the drawing, A = [1, 1, 0, 0] and B = [0, 1, 1, 0], and an output whose rows are [0.1, 0.8, 0.9, 0.1] and [0.9, 0.7, 0.2, 0.1]. Compared as listed, the mean loss is 1.163. With the rows exchanged it is 0.166: the output was good, only the order differed. So training uses the order with the smallest loss, as in <a href={topic('source-separation-audio-denoising-demucs-band-split-rnn')}>Source Separation</a>.</Prose>
<Prose>A newer way asks for one class for each <em>combination</em> of voices. With three voices, and at most two at a time, that is silence, three single voices and three pairs: 7 classes, and no threshold to choose (Plaquet and Bredin, 2023).</Prose>
<H3>{"Deeper: a win that turned round"}</H3>
<Prose>In the EEND paper, on simulated mixtures with 27% overlap, the end-to-end network had a DER of 12.28% against 28.77% for a chain with x-vectors. On real telephone calls it had 23.07% against 11.53%. (Both with 0.25 s of tolerance, overlap counted.) The authors point to the difference in overlap: the adapted network had trained on material with 5.8% overlap, and these calls had 11.8%. Simulated speech won the first comparison and did not settle the second. This holds for our generated voices, too.</Prose>
<Prose>End-to-end models also have a limit built in, the number of rows. Long recordings are therefore often cut into windows; the network separates the voices inside each window, and speaker vectors with clustering decide which voice in one window is which in the next. Sections 2 to 7 are still inside.</Prose>

<H2>{"10. Use it on people"}</H2>
<H3>{"What the law calls it"}</H3>
<Prose>In the European Union, data from technical processing of a person’s physical or behavioural traits, which allows or confirms who they are, is <strong>biometric data</strong> (GDPR, Article 4). Processing it <em>to identify somebody uniquely</em> is forbidden unless an exception applies; explicit consent is one (Article 9). The EU’s AI Act separates our first two questions: <em>verification</em> is one-to-one, <em>identification</em> searches a database (Article 3). Its list of high-risk uses includes remote biometric identification and leaves out systems whose sole purpose is to confirm that a person is who they claim to be (Annex III). We read these texts on 24 December 2026. Other countries have other rules, and this is not legal advice.</Prose>
<Prose>Do voice labels without names fall under this? That depends on whether they are used to single somebody out. Treat them as personal data in any case. Everyone in the room can read “voice 2 was against it”.</Prose>
<H3>{"Two current systems"}</H3>
<Table caption="From the makers’ own pages, read on 24 December 2026" headings={['System', 'What it gives', 'Limits stated', 'Scored how']} rows={[['pyannote speaker-diarization-community-1 (CC BY 4.0)', 'stretches with labels; number of speakers can be given, or a smallest and largest number', 'before the download you must log in, accept conditions and share contact details', 'no tolerance, overlap counted'], ['NVIDIA Streaming Sortformer 4spk-v2.1 (NVIDIA Open Model License)', 'yes-or-no chances for each voice every 0.08 s, while people speak', 'at most 4 voices; worse with 5 or more', '0.25 s of tolerance on the two telephone sets, none on the other four; overlap counted']]} />
<Prose>Both pages give results on the same telephone set. You now know why the two columns may not be laid side by side. We did not run either system: the libraries are not installed here. By pyannote’s page, use looks like this:</Prose>
<CodeBlock language="python" filename="library route, not run here">{`from pyannote.audio import Pipeline

pipeline = Pipeline.from_pretrained("pyannote/speaker-diarization-community-1", token="YOUR_TOKEN")
output = pipeline("meeting.wav", num_speakers=3)
for turn, speaker in output.speaker_diarization:
    print(f"{turn.start:.1f} to {turn.end:.1f} s: {speaker}")`}</CodeBlock>
<Prose>Live use is harder than our test. Our grouping saw the whole minute before it answered. A live system must label a voice when it first appears, and cannot take the label back once it is on the screen.</Prose>
<H3>{"What we would tell the association"}</H3>
<ul><li><strong>Minutes: yes, with care.</strong> Ask everyone in the room before recording, and offer minutes by hand if one person says no. Give the number of people to the program, since you know it. Let somebody who was there put in the names and correct them. Test on two or three of your own meetings, and look at each person’s errors, the quiet ones first. Then delete the sound and the vectors.</li>
<li><strong>Phone line with a voice as the key: no.</strong> The honest callers pay for most mistakes, some of them again and again; a copy can pass; and nobody can change a stolen voice. A letter with a code to the old address does the job without storing anybody’s voice.</li></ul>
<Prose>The same questions weigh more where labels have consequences: in a call centre that rates its staff, or in court. There, a label is a clue to be checked by listening, and never the proof.</Prose>
<FlowCheck prompt="A vendor says: “We store no names, only voice 1 to voice 6 and their vectors, so no consent is needed.” What is wrong?">
<Prose>The vector is made to recognise the same voice again. Whoever has another recording of a member can match it, and whoever was at the meeting knows the names already. Leaving out the name does not make the voice anonymous.</Prose></FlowCheck>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>All scores and recordings in these tasks are invented.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Which question? — warm-up"}</H3>
<Prose>Say for each product whether it verifies, identifies or diarizes, and whose consent it needs. (a) A banking app unlocks when its owner speaks. (b) A podcast editor gives each guest an own track of times. (c) A shop compares every caller with recordings of people who once complained. (d) A smart speaker opens the calendar of whichever family member asks.</Prose>
<details><summary>Hint</summary><Prose>Count the cards that one sound is compared with. Then ask who can be heard.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Verification, one card; the owner’s consent. (b) Diarization, no cards; everybody who speaks. (c) Identification against a list; every caller is processed, also those not on the list, and nobody has agreed. (d) Identification among a few cards, with “none of them” as a needed answer. The family members must agree, and visitors are heard as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Twelve scores — core"}</H3>
<Prose>Same person: 0.91, 0.83, 0.77, 0.52. Different people: 0.71, 0.55, 0.49, 0.40, 0.31, 0.27, 0.18, 0.05. Find the equal error rate and a threshold that gives it. Then compare that threshold with 0.75 for 3,000 calls, 60 of them from impostors. Which would you use, and what do these twelve scores not tell you?</Prose>
<details><summary>Hint</summary><Prose>With four same-person scores the false-reject rate can only be 0, 25, 50, 75 or 100%. Look for the matching false-accept rate among eight.</Prose></details>
<details><summary>Solution</summary><Prose>Between 0.52 and 0.55, for example at 0.53, one of four is refused and two of eight are accepted: 25% each. With 2,940 members and 60 impostors that is 735 refused and 15 let in. At 0.75 the only member refused is still the one at 0.52, so again 735, and nobody of the eight gets in. On these scores 0.75 is better at no cost. But zero of eight can easily happen when the true rate is 10% or more, so the scores do not show that impostors stay out. They do show that a quarter of the members would be turned away, if four trials can be believed at all.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Four pieces — core"}</H3>
<Prose>The cosines are 0.72 for pieces 1 and 2, 0.30 for 1 and 3, 0.41 for 1 and 4, 0.22 for 2 and 3, 0.50 for 2 and 4, and 0.38 for 3 and 4. Build the tree with average linkage. For which cuts does it say two people? Would you trust that number?</Prose>
<details><summary>Hint</summary><Prose>After the first join, average two cosines for each remaining pair of groups.</Prose></details>
<details><summary>Solution</summary><Prose>1 and 2 join at 0.28. Their group has mean cosine 0.455 with piece 4 and 0.26 with piece 3, and pieces 3 and 4 have 0.38, so piece 4 joins at 0.545. The last join has mean cosine (0.30 + 0.22 + 0.38)/3 = 0.30, height 0.70. Cuts from 0.545 up to just below 0.70 give two groups: 1, 2, 4 and 3. Three cuts can be defended here, for two, three or one person, because the heights rise without a clear gap. A cut from other recordings, or the known number of people, has to decide.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Score a recording — core"}</H3>
<Prose>Truth: A 0 to 6, B 5 to 9, C 10 to 14 seconds. Output: 1 at 0 to 5, 2 at 5 to 10, 1 at 10 to 14. Give the matching, the three kinds of wrong time, DER and JER. Everything counts. Which speaker is worst off, and which of the two scores shows it?</Prose>
<details><summary>Hint</summary><Prose>There are three speakers and two labels, so one speaker stays without a label.</Prose></details>
<details><summary>Solution</summary><Prose>1 is A (5 s shared) and 2 is B (4 s). C has no label of its own. Missed: 1 s, from 5 to 6, where two speak. False: 1 s, from 9 to 10. Confused: 4 s, all of C. Speaker time is 6 + 4 + 4 = 14 s, so DER = 6/14 = 42.9%. For JER: A shares 5 s of the 10 s that A or label 1 covers, so 0.5. B shares 4 of 5, so 0.2. C has 1. The mean is 56.7%. C is lost completely. DER counts C’s four seconds like any others; the list behind JER shows a speaker with 100%.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Two reports — diagnosis"}</H3>
<Prose>Report 1: “With a threshold fixed on other people, our voice key wrongly refuses 0.5% of calls and wrongly accepts 0.5%. Card and test came from different phones and days, and wrong callers had the same sex and language as the person they claimed to be. We tested the 200 of our 230 volunteers for whom a card could be made. A call marked ‘unclear sound’ was repeated, up to five times, and only the last one counted.” Report 2: “Our diarization reaches 9% DER (0.25 s left out around each edge, overlap left out, true speech times given). The rival reaches 17%.” The rival’s page says that nothing is left out and that it finds the speech itself. What did each report measure, and what would you ask for?</Prose>
<details><summary>Hint</summary><Prose>For report 1, look for people and calls that are in no percentage. For report 2, list the kinds of error that cannot appear in the first number.</Prose></details>
<details><summary>Solution</summary><Prose>Report 1: thirty volunteers never got a card. The key does not work for them on any day, and they are 13% of all volunteers, far more than 0.5%. The unclear calls are missing, too: a member who has to speak five times was turned away four times, and a wrong caller gets extra tries. So 0.5% holds for people and calls that the program could already handle. Ask for all 230 people and every call to be counted, with “no card” and “unclear” as their own numbers, and ask who the thirty are. Report 2: 9% contains no missed overlap, hardly any errors at the edges, and no errors in finding speech. The 17% contains all of them. The two numbers cannot be ranked. Ask for both systems on the same recordings with one scorer, once with nothing left out, and by recording.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. The guest list — core"}</H3>
<Prose>A club wants to greet its 40 members by name when they speak at the door. One comparison with a wrong card succeeds in 0.5% of cases. How often is a stranger greeted as a member? Somebody proposes to ask “who are you?” first and to compare with that one card. What changes, for strangers and for members?</Prose>
<details><summary>Hint</summary><Prose>Work out the chance that all 40 comparisons go right.</Prose></details>
<details><summary>Solution</summary><Prose>If comparisons are independent, <M>{"1-0.995^{40}=18\\%"}</M> of strangers are greeted as somebody. With one card it is 0.5% for a stranger who names a random member. A stranger who picks a member with a similar voice does better than that. For members nothing gets worse: their clip still has to match their own card, and it can no longer be taken for another member’s. They do have to say a name. Either way the club stores voice vectors, for a greeting.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. The plan for the minutes — main task"}</H3>
<Prose>Write one page for the association: who agrees to what and when; what the program is told beforehand; which scoring rules you use and why; how many meetings you test, and what you look at first; what happens to a member who is confused in every meeting; what is deleted and when. Then test your score: take the ten-second example of section 8, add a third voice of one second that your output misses, and predict DER and JER before you run <Id>der.py</Id>.</Prose>
<details><summary>Hint</summary><Prose>For the added voice, ask which of missed, false and confused grows, and what happens to the speaker time.</Prose></details>
<details><summary>Solution</summary><Prose>Good plans differ. A strong one asks before the recording starts, and has an answer for a “no” that costs that person nothing; gives the number of voices; counts overlap and uses no tolerance, or a named one; names the people who did the marking by hand; tests at least a few meetings, reports each of them and each speaker, and starts with the worst; gives a member who is often confused minutes corrected by hand, not an apology; and sets a date for deleting sound and vectors, with a person responsible. A plan that enrols members, so that names appear by themselves, can be defended if everybody agrees; it then has to answer the questions of section 5.</Prose>
<Prose>For the score, put the third voice where nobody else speaks and the output is silent, for example at 10.5 to 11.5 s. Then missed grows by 1 s and speaker time by 1 s: DER = 3/10.5 = 28.6%. JER takes the mean of 26.7%, 28.6% and 100%, which is 51.7%. One second moves DER by 7.5 points and JER by 24.</Prose>
<CodeBlock language="python" filename="third_voice.py">{`from der import TEN_SECONDS, score

truth, output = TEN_SECONDS
s = score(truth + [(10.5, 11.5, "C")], output)
print(f"DER {100 * s['der']:.1f}%  JER {100 * s['jer']:.1f}%")`}</CodeBlock>
<Output file="third_voice.py output">{`DER 28.6%  JER 51.7%`}</Output></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://speechprocessingbook.aalto.fi/recognition/speaker-recognition-and-verification">Bäckström and others, Introduction to Speech Processing: speaker recognition</a> and <a href="https://speechprocessingbook.aalto.fi/recognition/speaker-diarization">speaker diarization</a>, free. A second explanation of sections 1 to 8, with the older models GMM, i-vector and PLDA. It was written before networks took over, so read “state of the art” there as history.</li>
<li><a href="https://arxiv.org/abs/2101.09624">Park and others, A Review of Speaker Diarization</a> (2021), free. The whole chain, step by step, and the end-to-end models. Read it after section 9.</li>
<li><a href="https://arxiv.org/abs/2201.09486">Hutiri and Ding, Bias in Automated Speaker Recognition</a> (2022), free. For section 5: where unequal errors enter, from the data to the choice of threshold.</li>
<li><a href="https://pyannote.github.io/pyannote-metrics/reference.html">The reference of pyannote.metrics</a>. Score your own recordings with an established tool and compare with <Id>der.py</Id>.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Pages and papers were read on 24 December 2026, the long papers at the places used here.</Prose>
<ul><li><a href="https://www.danielpovey.com/files/2018_icassp_xvectors.pdf">Snyder and others (2018)</a>: x-vectors, and the gain from added noise and echo.</li>
<li><a href="https://arxiv.org/abs/2005.07143">Desplanques and others (2020)</a>: ECAPA-TDNN, its size, its 5,994 training speakers, margin 0.2.</li>
<li><a href="https://arxiv.org/abs/2201.09486">Hutiri and Ding (2022)</a>, table 5: errors by group. The caption does not say which of the paper’s two open models it describes.</li>
<li><a href="https://www.nist.gov/document/sre24-evaluation-plan">NIST, 2024 Speaker Recognition Evaluation Plan</a>, section 3: the detection cost. For telephone speech without pictures it assumes that 1 trial in 100, or 1 in 200, has the right person.</li>
<li><a href="https://dihardchallenge.github.io/dihard3/docs/third_dihard_eval_plan_v1.2.pdf">Third DIHARD Challenge, evaluation plan</a>, section 4: DER and JER without tolerance.</li>
<li><a href="https://raw.githubusercontent.com/pyannote/pyannote-metrics/master/src/pyannote/metrics/utils.py">pyannote.metrics, the code that removes the collar</a>: half of it before each edge, half after.</li>
<li><a href="https://arxiv.org/abs/1909.05952">Fujita and others (2019)</a>: EEND, simulated mixtures and real calls.</li>
<li><a href="https://arxiv.org/abs/2310.13025">Plaquet and Bredin (2023)</a>: one class for each combination of voices. We read the abstract.</li>
<li><a href="https://huggingface.co/pyannote/speaker-diarization-community-1">pyannote community-1</a> and <a href="https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1">NVIDIA Streaming Sortformer v2.1</a>: the makers’ pages.</li>
<li><a href="https://www.vice.com/en/article/how-i-broke-into-a-bank-account-with-an-ai-generated-voice/">Joseph Cox, Vice (23 February 2023)</a>: the bank call.</li>
<li><a href="https://arxiv.org/abs/2408.08739">Wang and others (2024)</a>: ASVspoof 5. We read the abstract.</li>
<li>GDPR, <a href="https://gdpr-info.eu/art-4-gdpr/">Article 4</a> and <a href="https://gdpr-info.eu/art-9-gdpr/">Article 9</a>; EU AI Act, <a href="https://artificialintelligenceact.eu/article/3/">Article 3</a> and <a href="https://artificialintelligenceact.eu/annex/3/">Annex III</a>.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; <a href={files + 'data-provenance.md'}>where the sounds and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say which of the three questions a product asks; turn speech of any length into one vector and compare two; explain why the names of training voices are thrown away; count false accepts and false rejects at a threshold and say who pays for them; notice a test that rewards the microphone; cut a recording into pieces, group them, and say where the number of people came from; work out DER and JER by hand and refuse to compare two DERs with different rules; and advise somebody not to use a voice as a key.</Prose>
<Prose>Related lessons: <a href={topic('source-separation-audio-denoising-demucs-band-split-rnn')}>Source Separation & Audio Denoising</a> pulls two voices apart, where this lesson only marks them. <a href={topic('speech-emotion-recognition-paralinguistics')}>Speech Emotion Recognition & Paralinguistics</a> asks how something was said, with the same need to test on new speakers. <a href={topic('audio-classification-sound-event-detection')}>Audio Classification & Sound Event Detection</a> finds when a kind of sound happens. <a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition (ASR) & Text-to-Speech (TTS)</a> adds the words to our times. <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> turns scores into chances.</Prose>
<Prose>The other side of this question: <a href={topic('voice-cloning-speaker-adaptation-vall-e-openvoice-xtts')}>Voice Cloning & Speaker Adaptation</a> shows how a copy of a voice is made.</Prose>
</section>
</div> };

